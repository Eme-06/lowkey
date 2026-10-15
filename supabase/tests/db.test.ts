// Pruebas del esquema de Supabase contra un Postgres real en memoria (PGlite):
// migraciones, semilla, restricciones de datos y reglas de seguridad (RLS y permisos).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { STORES } from '../../src/content/catalog';
import { GAMES } from '../../src/content/games';
import { buildSeedSql } from '../../scripts/seed-sql';

const root = join(import.meta.dirname, '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8').replace(/\r\n/g, '\n');

let db: PGlite;

/** Ejecuta una consulta con el rol indicado (como lo haría la API de Supabase) y vuelve a superusuario. */
async function as(role: 'anon' | 'authenticated' | 'service_role', sql: string) {
  await db.exec(`set role ${role}`);
  try {
    return await db.query<Record<string, unknown>>(sql);
  } finally {
    await db.exec('reset role');
  }
}
const count = async (sql: string) => Number((await db.query<{ n: number }>(`select count(*)::int as n from (${sql}) t`)).rows[0].n);

beforeAll(async () => {
  db = new PGlite();
  // En Supabase estos roles ya existen; aquí se crean para poder probar los permisos.
  await db.exec(`
    create role anon nologin;
    create role authenticated nologin;
    create role service_role nologin bypassrls;
    grant usage on schema public to anon, authenticated, service_role;
  `);
  // La migración del programador necesita pg_cron, pg_net y vault, que PGlite no trae: se verifica en el proyecto real.
  for (const f of readdirSync(join(root, 'migrations')).sort().filter((n) => !n.includes('scheduler'))) await db.exec(read(`migrations/${f}`));
  await db.exec(read('seed.sql'));
});

afterAll(async () => {
  await db.close();
});

describe('semilla', () => {
  it('el seed.sql guardado coincide con el catálogo actual (si falla: npm run db:seed)', () => {
    expect(read('seed.sql')).toBe(buildSeedSql(GAMES, Object.values(STORES)));
  });

  it('carga los 18 juegos, sus ofertas y la fuente manual', async () => {
    expect(await count('select 1 from games')).toBe(GAMES.length);
    expect(await count('select 1 from offers_current')).toBe(GAMES.reduce((n, g) => n + g.offers.length, 0));
    expect(await count(`select 1 from source_configs where id = 'manual-editorial' and enabled`)).toBe(1);
  });

  it('solo Steam está activa y no hay keyshops', async () => {
    expect(await count(`select 1 from stores where enabled`)).toBe(1);
    expect(await count(`select 1 from stores where category = 'keyshop'`)).toBe(0);
  });

  it('es idempotente: ejecutarla otra vez no duplica nada', async () => {
    await db.exec(read('seed.sql'));
    expect(await count('select 1 from games')).toBe(GAMES.length);
    expect(await count('select 1 from offers_current')).toBe(GAMES.length);
  });

  it('los importes se guardan como centavos enteros', async () => {
    const r = await db.query<{ price_cents: number; old_price_cents: number }>(
      `select price_cents, old_price_cents from offers_current where game_slug = 'celeste'`,
    );
    expect(r.rows[0]).toEqual({ price_cents: 499, old_price_cents: 1999 });
    const types = await db.query<{ data_type: string }>(
      `select data_type from information_schema.columns
       where table_name = 'offers_current' and column_name in ('price_cents', 'old_price_cents')`,
    );
    expect(types.rows.map((t) => t.data_type)).toEqual(['integer', 'integer']);
  });
});

describe('restricciones de datos', () => {
  type Over = Partial<Record<'currency' | 'available' | 'price' | 'old' | 'disc' | 'valid' | 'checked' | 'stale' | 'url', string>>;
  /** INSERT de una oferta válida de Celeste; cada prueba cambia solo un campo para romper una regla. */
  const insertOffer = (over: Over = {}) => {
    const v = {
      currency: `'ZZZ'`, available: 'true', price: '500', old: 'null', disc: 'null', valid: 'null',
      checked: 'now()', stale: `now() + interval '1 day'`, url: `'https://store.steampowered.com/app/504230/'`, ...over,
    };
    return `insert into offers_current (game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, valid_until, checked_at, stale_after, source_id, url)
      values ('celeste', 'steam', 'US', ${v.currency}, ${v.available}, ${v.price}, ${v.old}, ${v.disc}, ${v.valid}, ${v.checked}, ${v.stale}, 'manual-editorial', ${v.url})`;
  };

  it('acepta una oferta válida', async () => {
    await db.exec(insertOffer({ currency: `'ABC'` }));
    expect(await count(`select 1 from offers_current where currency = 'ABC'`)).toBe(1);
    await db.exec(`delete from offers_current where currency = 'ABC'`);
  });

  it.each([
    ['un precio negativo', { price: '-1' }],
    ['una oferta disponible sin precio', { price: 'null' }],
    ['una oferta no disponible con precio', { available: 'false' }],
    ['un descuento sin precio anterior', { disc: '50' }],
    ['un precio anterior menor o igual al actual', { old: '500', disc: '10' }],
    ['un descuento que no cuadra con los importes', { old: '1000', disc: '10' }],
    ['un enlace que no es HTTPS', { url: `'http://store.example.com/'` }],
    ['una vigencia anterior a la revisión', { valid: `now() - interval '1 day'` }],
    ['una moneda con formato inválido', { currency: `'usd'` }],
    ['una marca de no verificada anterior a la revisión', { stale: `now() - interval '1 day'` }],
  ] as Array<[string, Over]>)('rechaza %s', async (_name, over) => {
    await expect(db.exec(insertOffer(over))).rejects.toThrow(/check constraint/i);
  });

  it('rechaza una oferta repetida (juego + tienda + país + moneda)', async () => {
    await db.exec(insertOffer({ currency: `'DUP'` }));
    await expect(db.exec(insertOffer({ currency: `'DUP'` }))).rejects.toThrow(/duplicate key|unique/i);
    await db.exec(`delete from offers_current where currency = 'DUP'`);
  });

  it('rechaza un juego con imagen sin permiso confirmado', async () => {
    await expect(db.exec(`update games set image_rights_status = 'pending' where slug = 'celeste'`)).rejects.toThrow(/check constraint/i);
  });

  it('rechaza un juego cuya ficha no corresponde a su número de Steam', async () => {
    await expect(db.exec(`update games set steam_app_id = 1 where slug = 'celeste'`)).rejects.toThrow(/check constraint/i);
  });

  it('rechaza una ruta de imagen fuera de /juegos/', async () => {
    await expect(db.exec(`update games set image_path = '/otra/x.jpg' where slug = 'celeste'`)).rejects.toThrow(/check constraint/i);
  });
});

describe('historial de precios', () => {
  it('guarda un registro al crear la oferta y otro solo cuando el precio cambia', async () => {
    await db.exec(`delete from price_history`);
    await db.exec(`
      insert into offers_current (game_slug, store_id, region, currency, available, price_cents, checked_at, stale_after, source_id, url)
      values ('celeste', 'steam', 'DO', 'DOP', true, 30000, now(), now() + interval '1 day', 'manual-editorial', 'https://store.steampowered.com/app/504230/')`);
    expect(await count(`select 1 from price_history where region = 'DO'`)).toBe(1);

    await db.exec(`update offers_current set url = 'https://store.steampowered.com/app/504230/?x=1' where region = 'DO'`);
    expect(await count(`select 1 from price_history where region = 'DO'`)).toBe(1);

    await db.exec(`update offers_current set price_cents = 25000 where region = 'DO'`);
    expect(await count(`select 1 from price_history where region = 'DO'`)).toBe(2);
    await db.exec(`delete from offers_current where region = 'DO'`);
  });
});

describe('seguridad: lectura pública', () => {
  beforeAll(async () => {
    // Datos de prueba relativos a "ahora" para que el resultado no dependa de la fecha en que se ejecuta.
    await db.exec(`
      delete from offers_current;
      insert into stores (id, name, letter, color, url, category, enabled)
        values ('kshop', 'Keyshop de prueba', 'K', '#111111', 'https://keys.example.com/', 'keyshop', false);
      insert into offers_current (game_slug, store_id, region, currency, available, price_cents, valid_until, checked_at, stale_after, source_id, url) values
        ('celeste', 'steam', 'US', 'USD', true, 499, null,                     now() - interval '1 hour', now() + interval '47 hours', 'manual-editorial', 'https://store.steampowered.com/app/504230/'),
        ('celeste', 'steam', 'US', 'EUR', true, 450, null,                     now() - interval '3 days', now() - interval '1 day',    'manual-editorial', 'https://store.steampowered.com/app/504230/'),
        ('celeste', 'steam', 'US', 'MXN', true, 900, null,                     now() - interval '8 days', now() - interval '6 days',   'manual-editorial', 'https://store.steampowered.com/app/504230/'),
        ('celeste', 'steam', 'US', 'DOP', true, 300, now() - interval '1 day', now() - interval '2 days', now() + interval '1 day',    'manual-editorial', 'https://store.steampowered.com/app/504230/'),
        ('celeste', 'kshop', 'US', 'USD', true, 100, null,                     now() - interval '1 hour', now() + interval '47 hours', 'manual-editorial', 'https://keys.example.com/celeste');
    `);
  });

  it.each(['anon', 'authenticated'] as const)('%s lee el catálogo de juegos', async (role) => {
    expect((await as(role, 'select slug from games')).rows).toHaveLength(GAMES.length);
  });

  it.each(['anon', 'authenticated'] as const)('%s ve solo ofertas vigentes, de tiendas activas y revisadas en los últimos 7 días', async (role) => {
    const r = await as(role, `select currency, is_stale from offers_public order by currency`);
    expect(r.rows).toEqual([
      { currency: 'EUR', is_stale: true }, // pasada su marca: visible pero "no verificada"
      { currency: 'USD', is_stale: false },
    ]);
  });

  it('una tienda desactivada (keyshop) no aparece; al activarla, sí', async () => {
    expect((await as('anon', `select id from stores order by id`)).rows).toEqual([{ id: 'steam' }]);
    await db.exec(`update stores set enabled = true where id = 'kshop'`);
    expect((await as('anon', `select store_id from offers_public where currency = 'USD' order by store_id`)).rows).toEqual([
      { store_id: 'kshop' },
      { store_id: 'steam' },
    ]);
    await db.exec(`update stores set enabled = false where id = 'kshop'`);
  });

  it('la vista pública no expone la fuente interna', async () => {
    const cols = (await as('anon', `select * from offers_public limit 1`)).fields.map((f) => f.name);
    expect(cols).not.toContain('source_id');
    expect(cols).toContain('is_stale');
  });

  it('anon no puede leer toda la tabla de ofertas (columnas internas) ni las tablas privadas', async () => {
    await expect(as('anon', 'select * from offers_current')).rejects.toThrow(/permission denied/);
    await expect(as('anon', 'select source_id from offers_current')).rejects.toThrow(/permission denied/);
    for (const t of ['source_configs', 'sync_runs', 'price_history']) {
      await expect(as('anon', `select * from ${t}`)).rejects.toThrow(/permission denied/);
      await expect(as('authenticated', `select * from ${t}`)).rejects.toThrow(/permission denied/);
    }
  });
});

describe('seguridad: escritura', () => {
  const writes = [
    `insert into games (slug) values ('x')`,
    `update games set title = 'hack' where slug = 'celeste'`,
    `delete from games where slug = 'celeste'`,
    `update offers_current set price_cents = 1`,
    `delete from offers_current`,
    `insert into stores (id, name, letter, color, url) values ('x', 'x', 'x', '#000000', 'https://x.com/')`,
    `update stores set enabled = true`,
    `insert into sync_runs (source_id) values ('manual-editorial')`,
    `insert into source_configs (id, kind) values ('x', 'api')`,
    `insert into price_history (game_slug, store_id, region, currency) values ('celeste', 'steam', 'US', 'USD')`,
  ];

  it.each(['anon', 'authenticated'] as const)('%s no puede escribir en ninguna tabla', async (role) => {
    for (const sql of writes) await expect(as(role, sql), `${role}: ${sql}`).rejects.toThrow(/permission denied|row-level security/);
  });

  it('service_role sí puede escribir (así sincroniza la Edge Function)', async () => {
    await as('service_role', `insert into sync_runs (source_id, status) values ('manual-editorial', 'ok')`);
    expect(await count(`select 1 from sync_runs`)).toBe(1);
    await as('service_role', `update offers_current set price_cents = 480 where currency = 'USD' and store_id = 'steam'`);
    expect(await count(`select 1 from offers_current where price_cents = 480`)).toBe(1);
  });

  it('las funciones internas fijan su search_path (sin esquema mutable)', async () => {
    const r = await db.query<{ proname: string; proconfig: string[] | null }>(
      `select p.proname, p.proconfig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public' and p.proname in ('set_updated_at', 'record_price_change') order by p.proname`,
    );
    expect(r.rows.map((x) => x.proname)).toEqual(['record_price_change', 'set_updated_at']);
    for (const row of r.rows) expect(row.proconfig, row.proname).toContain('search_path=""');
  });

  it('las funciones internas no son ejecutables por anon ni authenticated', async () => {
    for (const role of ['anon', 'authenticated']) {
      for (const fn of ['public.set_updated_at()', 'public.record_price_change()']) {
        const r = await db.query<{ ok: boolean }>(`select has_function_privilege('${role}', '${fn}', 'execute') as ok`);
        expect(r.rows[0].ok, `${role} → ${fn}`).toBe(false);
      }
    }
  });
});

describe('seguridad: estructura', () => {
  it('todas las tablas de public tienen RLS activada', async () => {
    const r = await db.query<{ relname: string }>(
      `select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity`,
    );
    expect(r.rows).toEqual([]);
  });

  it('no existe ninguna política de insert, update ni delete', async () => {
    const r = await db.query<{ cmd: string }>(`select distinct cmd from pg_policies where schemaname = 'public'`);
    expect(r.rows.map((x) => x.cmd)).toEqual(['SELECT']);
  });

  it('anon y authenticated no tienen permisos de escritura sobre ninguna tabla ni vista', async () => {
    const r = await db.query<{ relname: string; role: string; priv: string }>(
      `select c.relname, r.role, p.priv
       from pg_class c
       join pg_namespace n on n.oid = c.relnamespace
       cross join unnest(array['anon', 'authenticated']) as r(role)
       cross join unnest(array['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER']) as p(priv)
       where n.nspname = 'public' and c.relkind in ('r', 'v') and has_table_privilege(r.role, c.oid, p.priv)`,
    );
    expect(r.rows).toEqual([]);
  });
});
