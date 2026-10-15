// Seguridad y datos del historial público: qué ve la clave pública y qué no, y el cálculo de la vista price_lows.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

const root = join(import.meta.dirname, '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8').replace(/\r\n/g, '\n');

let db: PGlite;

async function as(role: 'anon' | 'authenticated' | 'service_role', sql: string) {
  await db.exec(`set role ${role}`);
  try {
    return await db.query<Record<string, unknown>>(sql);
  } finally {
    await db.exec('reset role');
  }
}
const count = async (role: 'anon' | 'authenticated' | 'service_role', sql: string) => (await as(role, sql)).rows.length;

/** Inserta un cambio de precio directamente (la tabla solo la escribe el sistema). */
const hist = (store: string, price: number | null, at: string, game = 'celeste', region = 'US', currency = 'USD') =>
  `insert into price_history (game_slug, store_id, region, currency, price_cents, recorded_at)
   values ('${game}', '${store}', '${region}', '${currency}', ${price === null ? 'null' : price}, '${at}')`;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    grant usage on schema public to anon, authenticated, service_role;`);
  for (const f of readdirSync(join(root, 'migrations')).sort().filter((n) => !n.includes('scheduler'))) await db.exec(read(`migrations/${f}`));
  await db.exec(read('seed.sql'));
});
afterAll(async () => {
  await db.close();
});
beforeEach(async () => {
  await db.exec(`delete from price_history`);
});

describe('lectura pública del historial', () => {
  it('la clave pública lee los cambios de precio de tiendas activas', async () => {
    await db.exec(hist('steam', 1999, '2026-10-01T00:00:00Z'));
    await db.exec(hist('steam', 499, '2026-10-05T00:00:00Z'));
    const rows = (await as('anon', `select price_cents, store_id from price_history order by recorded_at`)).rows;
    expect(rows).toEqual([{ price_cents: 1999, store_id: 'steam' }, { price_cents: 499, store_id: 'steam' }]);
    expect(await count('authenticated', `select 1 from price_history`)).toBe(2);
  });

  it('no ve el identificador interno (permiso por columnas)', async () => {
    await db.exec(hist('steam', 1999, '2026-10-01T00:00:00Z'));
    await expect(as('anon', `select id from price_history`)).rejects.toThrow(/permission denied/);
    await expect(as('anon', `select * from price_history`)).rejects.toThrow(/permission denied/);
  });

  it('no ve tiendas apagadas ni filas sin precio', async () => {
    await db.exec(hist('steam', 1999, '2026-10-01T00:00:00Z'));
    await db.exec(hist('gog', 999, '2026-10-02T00:00:00Z')); // GOG está apagada
    await db.exec(hist('steam', null, '2026-10-03T00:00:00Z')); // dejó de estar disponible
    expect(await count('anon', `select 1 from price_history`)).toBe(1);
    expect(await count('service_role', `select 1 from price_history`)).toBe(3);
  });

  it('nadie con la clave pública puede escribir ni borrar', async () => {
    await db.exec(hist('steam', 1999, '2026-10-01T00:00:00Z'));
    for (const role of ['anon', 'authenticated'] as const) {
      await expect(as(role, hist('steam', 1, '2026-10-02T00:00:00Z'))).rejects.toThrow(/permission denied|row-level security/);
      await expect(as(role, `update price_history set price_cents = 1`)).rejects.toThrow(/permission denied/);
      await expect(as(role, `delete from price_history`)).rejects.toThrow(/permission denied/);
    }
    expect(await count('service_role', `select 1 from price_history`)).toBe(1);
  });
});

describe('vista price_lows', () => {
  it('calcula el mínimo, el máximo y desde cuándo se vigila', async () => {
    await db.exec(hist('steam', 1999, '2026-10-01T00:00:00Z'));
    await db.exec(hist('steam', 499, '2026-10-05T00:00:00Z'));
    await db.exec(hist('steam', 1999, '2026-10-09T00:00:00Z'));
    const [row] = (await as('anon', `select * from price_lows where game_slug = 'celeste'`)).rows;
    expect(row).toMatchObject({ game_slug: 'celeste', region: 'US', currency: 'USD', store_id: 'steam', low_cents: 499, high_cents: 1999 });
    expect(new Date(row.low_at as string).toISOString()).toBe('2026-10-05T00:00:00.000Z');
    expect(new Date(row.tracked_since as string).toISOString()).toBe('2026-10-01T00:00:00.000Z');
  });

  it('con el mismo mínimo varias veces, devuelve la más reciente', async () => {
    await db.exec(hist('steam', 499, '2026-10-01T00:00:00Z'));
    await db.exec(hist('steam', 1999, '2026-10-03T00:00:00Z'));
    await db.exec(hist('steam', 499, '2026-10-07T00:00:00Z'));
    const [row] = (await as('anon', `select low_at from price_lows`)).rows;
    expect(new Date(row.low_at as string).toISOString()).toBe('2026-10-07T00:00:00.000Z');
  });

  it('un precio que nunca cambió tiene mínimo igual a máximo', async () => {
    await db.exec(hist('steam', 1999, '2026-10-01T00:00:00Z'));
    const [row] = (await as('anon', `select low_cents, high_cents from price_lows`)).rows;
    expect(row).toEqual({ low_cents: 1999, high_cents: 1999 });
  });

  it('separa juegos y países, y no cuenta tiendas apagadas', async () => {
    await db.exec(hist('steam', 1999, '2026-10-01T00:00:00Z'));
    await db.exec(hist('steam', 799, '2026-10-02T00:00:00Z', 'terraria'));
    await db.exec(hist('steam', 100, '2026-10-02T00:00:00Z', 'celeste', 'DO'));
    await db.exec(hist('gog', 1, '2026-10-02T00:00:00Z')); // apagada: no debe aparecer como mínimo
    const rows = (await as('anon', `select game_slug, region, low_cents from price_lows order by game_slug, region`)).rows;
    expect(rows).toEqual([
      { game_slug: 'celeste', region: 'DO', low_cents: 100 },
      { game_slug: 'celeste', region: 'US', low_cents: 1999 },
      { game_slug: 'terraria', region: 'US', low_cents: 799 },
    ]);
  });

  it('el mínimo puede ser 0 (juego que estuvo gratis)', async () => {
    await db.exec(hist('steam', 1999, '2026-10-01T00:00:00Z'));
    await db.exec(hist('steam', 0, '2026-10-02T00:00:00Z'));
    expect((await as('anon', `select low_cents from price_lows`)).rows).toEqual([{ low_cents: 0 }]);
  });
});
