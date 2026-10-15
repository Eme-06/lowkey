// Pruebas del adaptador de Steam: lectura de la respuesta, lotes, errores y su integración con el motor y el historial.
// La red se simula: ninguna prueba toca Steam de verdad.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ADAPTERS } from '../functions/_shared/adapters';
import { runSource } from '../functions/_shared/runner';
import { BATCH_SIZE, readIsFree, readPriceOverview, steamStoreAdapter } from '../functions/_shared/steam';
import { createStore, type SqlClient, type Store } from '../functions/_shared/store';
import { PermanentError, TransientError, type AdapterContext, type GameRef, type SourceConfig } from '../functions/_shared/types';

const root = join(import.meta.dirname, '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8').replace(/\r\n/g, '\n');
const NOW = new Date('2026-10-15T12:00:00.000Z');

const CELESTE: GameRef = { steamAppId: 504230, slug: 'celeste', kind: 'deal' };
const BRAWLHALLA: GameRef = { steamAppId: 291550, slug: 'brawlhalla', kind: 'f2p' };

const priced = (final: number, initial = final, currency = 'USD') => ({
  success: true,
  data: { price_overview: { currency, initial, final, discount_percent: initial > final ? Math.round((1 - final / initial) * 100) : 0 } },
});
const noPrice = { success: true, data: [] };
const json = (body: unknown, init: ResponseInit = {}) => new Response(JSON.stringify(body), { status: 200, ...init });

/** Un `fetch` falso: responde según el filtro pedido y guarda las URL que recibió. */
function fakeSteam(handlers: { price?: (ids: number[]) => unknown; basic?: (id: number) => unknown }) {
  const calls: string[] = [];
  const fn = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    calls.push(url);
    const u = new URL(url);
    const ids = (u.searchParams.get('appids') ?? '').split(',').map(Number);
    if (u.searchParams.get('filters') === 'price_overview') return json(handlers.price?.(ids) ?? {});
    return json(handlers.basic?.(ids[0]) ?? {});
  }) as unknown as typeof fetch;
  return { fetch: fn, calls };
}

const source: SourceConfig = {
  id: 'steam-store', store_id: 'steam', kind: 'api', enabled: true, interval_minutes: 60, stale_after_minutes: 240,
  max_retries: 2, backoff_base_seconds: 1, config: {},
};
const ctx = (f: typeof fetch, games: GameRef[] = [CELESTE, BRAWLHALLA]): AdapterContext => ({ source, now: NOW, fetch: f, games });

describe('readPriceOverview', () => {
  it('lee precio final y anterior en centavos', () => {
    expect(readPriceOverview(priced(499, 1999))).toEqual({ kind: 'price', finalCents: 499, initialCents: 1999 });
  });

  it('sin descuento no hay precio anterior', () => {
    expect(readPriceOverview(priced(1999, 1999))).toEqual({ kind: 'price', finalCents: 1999, initialCents: null });
  });

  it('"data: []" significa que no hay precio', () => {
    expect(readPriceOverview(noPrice)).toEqual({ kind: 'no-price' });
  });

  it('no se fía de respuestas raras', () => {
    for (const bad of [undefined, null, 'x', { success: false }, { success: true, data: { price_overview: 'x' } },
      priced(499, 1999, 'EUR'), priced(4.5, 1999), priced(-1, 1999), priced('499' as unknown as number, 1999)]) {
      expect(readPriceOverview(bad), JSON.stringify(bad)).toMatchObject({ kind: 'skip' });
    }
  });
});

describe('readIsFree', () => {
  it('solo true cuenta', () => {
    expect(readIsFree({ '291550': { success: true, data: { is_free: true } } }, 291550)).toBe(true);
    for (const bad of [{ '291550': { success: true, data: { is_free: false } } }, { '291550': { success: false } }, { '291550': { success: true, data: [] } }, {}, null, 'x']) {
      expect(readIsFree(bad, 291550), JSON.stringify(bad)).toBe(false);
    }
  });
});

describe('adaptador de Steam', () => {
  it('pide el precio de los juegos en la tienda de EE. UU. con una sola petición por lote', async () => {
    const steam = fakeSteam({ price: () => ({ '504230': priced(499, 1999), '291550': noPrice }), basic: () => ({ '291550': { success: true, data: { is_free: true } } }) });
    const records = await steamStoreAdapter.fetchOffers(ctx(steam.fetch));
    const first = new URL(steam.calls[0]);
    expect(first.origin + first.pathname).toBe('https://store.steampowered.com/api/appdetails');
    expect(first.searchParams.get('appids')).toBe('504230,291550');
    expect(first.searchParams.get('cc')).toBe('us');
    expect(first.searchParams.get('filters')).toBe('price_overview');
    expect(records).toEqual([
      { steamAppId: 504230, storeId: 'steam', region: 'US', currency: 'USD', priceCents: 499, oldPriceCents: 1999, url: 'https://store.steampowered.com/app/504230/' },
      { steamAppId: 291550, storeId: 'steam', region: 'US', currency: 'USD', priceCents: 0, oldPriceCents: null, url: 'https://store.steampowered.com/app/291550/' },
    ]);
  });

  it('divide los juegos en lotes', async () => {
    const games = Array.from({ length: BATCH_SIZE * 2 + 1 }, (_, i) => ({ steamAppId: 1000 + i, slug: `g${i}`, kind: 'deal' }));
    const steam = fakeSteam({ price: (ids) => Object.fromEntries(ids.map((id) => [id, priced(999)])) });
    const records = await steamStoreAdapter.fetchOffers(ctx(steam.fetch, games));
    expect(steam.calls).toHaveLength(3);
    expect(records).toHaveLength(games.length);
  });

  it('sin juegos en el catálogo no hace ninguna petición', async () => {
    const steam = fakeSteam({});
    expect(await steamStoreAdapter.fetchOffers(ctx(steam.fetch, []))).toEqual([]);
    expect(await steamStoreAdapter.fetchOffers({ ...ctx(steam.fetch), games: undefined })).toEqual([]);
    expect(steam.calls).toEqual([]);
  });

  it('un juego de pago sin precio no se publica, y uno gratis sin "is_free" tampoco', async () => {
    const steam = fakeSteam({ price: () => ({ '504230': noPrice, '291550': noPrice }), basic: () => ({ '291550': { success: true, data: { is_free: false } } }) });
    expect(await steamStoreAdapter.fetchOffers(ctx(steam.fetch))).toEqual([]);
    expect(steam.calls.filter((u) => u.includes('filters=basic'))).toHaveLength(1); // solo se confirma el que no es de pago
  });

  it('un juego que Steam no devuelve (success=false) o con otra moneda se omite sin afectar al resto', async () => {
    const other: GameRef = { steamAppId: 1, slug: 'otro', kind: 'deal' };
    const steam = fakeSteam({ price: () => ({ '504230': priced(499, 1999), '1': { success: false }, '291550': priced(100, 100, 'EUR') }) });
    const records = await steamStoreAdapter.fetchOffers(ctx(steam.fetch, [CELESTE, other, BRAWLHALLA]));
    expect(records.map((r) => r.steamAppId)).toEqual([504230]);
  });

  describe('errores', () => {
    const failWith = (status: number, headers: Record<string, string> = {}) => vi.fn(async () => new Response('x', { status, headers })) as unknown as typeof fetch;
    const run = (f: typeof fetch) => steamStoreAdapter.fetchOffers(ctx(f));

    it('429 y 5xx son pasajeros y respetan Retry-After', async () => {
      const e = await run(failWith(429, { 'retry-after': '120' })).catch((x) => x);
      expect(e).toBeInstanceOf(TransientError);
      expect(e).toMatchObject({ status: 429, retryAfterSeconds: 120 });
      expect(await run(failWith(503)).catch((x) => x)).toBeInstanceOf(TransientError);
    });

    it('403 (así limita Steam a veces) también es pasajero', async () => {
      expect(await run(failWith(403)).catch((x) => x)).toBeInstanceOf(TransientError);
    });

    it('otros errores 4xx son permanentes', async () => {
      expect(await run(failWith(404)).catch((x) => x)).toBeInstanceOf(PermanentError);
    });

    it('red caída, cuerpo que no es JSON o respuesta inesperada son pasajeros', async () => {
      const down = vi.fn(async () => { throw new TypeError('fetch failed'); }) as unknown as typeof fetch;
      expect(await run(down).catch((x) => x)).toBeInstanceOf(TransientError);
      const html = vi.fn(async () => new Response('<html>', { status: 200 })) as unknown as typeof fetch;
      expect(await run(html).catch((x) => x)).toBeInstanceOf(TransientError);
      const nul = vi.fn(async () => json(null)) as unknown as typeof fetch;
      expect(await run(nul).catch((x) => x)).toBeInstanceOf(TransientError);
    });
  });

  it('está registrado como el adaptador de la fuente steam-store', () => {
    expect(ADAPTERS['steam-store']).toBe(steamStoreAdapter);
  });
});

describe('integración con el motor y el historial', () => {
  let db: PGlite;
  let store: Store;
  const sql: SqlClient = { query: async (text, params) => (await db.query<Record<string, unknown>>(text, params as unknown[])).rows };
  const q = async <T = Record<string, unknown>>(text: string) => (await db.query<T>(text)).rows;

  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`
      create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
      grant usage on schema public to anon, authenticated, service_role;`);
    for (const f of readdirSync(join(root, 'migrations')).sort().filter((n) => !n.includes('scheduler'))) await db.exec(read(`migrations/${f}`));
    store = createStore(sql);
  });
  afterAll(async () => {
    await db.close();
  });
  beforeEach(async () => {
    await db.exec(`delete from sync_runs; delete from price_history; delete from offers_current;`);
    await db.exec(read('seed.sql'));
    await db.exec(`delete from price_history`);
  });

  const sync = async (f: typeof fetch) =>
    runSource({ source: (await store.getSource('steam-store'))!, adapter: steamStoreAdapter, store, now: () => NOW, sleep: async () => {}, random: () => 0.5, fetch: f });
  const celeste = async () => (await q<{ price_cents: number; old_price_cents: number | null; discount: number | null; valid_until: Date | null; source_id: string }>(
    `select price_cents, old_price_cents, discount, valid_until, source_id from offers_current where game_slug = 'celeste'`))[0];
  /** Steam con todos los juegos del catálogo al mismo precio salvo Celeste. */
  const steamWith = (celestePrice: ReturnType<typeof priced>) =>
    fakeSteam({
      price: (ids) => Object.fromEntries(ids.map((id) => [id, id === CELESTE.steamAppId ? celestePrice : priced(999)])),
      basic: () => ({}),
    }).fetch;

  it('el lote de ofertas viaja como texto (`$1::text::jsonb`): con `$1::jsonb`, postgres.js lo codifica dos veces y la base lo rechaza', async () => {
    const seen: string[] = [];
    const spy: SqlClient = { query: async (text, params) => { seen.push(text); return sql.query(text, params); } };
    const row = { game_slug: 'celeste', store_id: 'steam', region: 'US', currency: 'USD', available: true, price_cents: 499, old_price_cents: 1999, discount: 75,
      valid_until: null, checked_at: NOW.toISOString(), stale_after: new Date(NOW.getTime() + 3_600_000).toISOString(), source_id: 'steam-store',
      url: 'https://store.steampowered.com/app/504230/', affiliate_url: null };
    expect(await createStore(spy).upsertOffers([row])).toMatchObject({ upserted: 1 });
    expect(seen[0]).toContain('jsonb_to_recordset($1::text::jsonb)');
    expect(seen[0]).not.toMatch(/\$1::jsonb/);
  });

  it('la fuente existe en la base, apagada y ligada a la tienda de Steam', async () => {
    expect(await q(`select enabled, store_id, kind from source_configs where id = 'steam-store'`)).toEqual([{ enabled: false, store_id: 'steam', kind: 'api' }]);
  });

  it('guarda el precio nuevo, calcula el descuento y la oferta pasa a ser de esta fuente', async () => {
    const s = await sync(steamWith(priced(299, 1999)));
    expect(s.status === 'ok' || s.status === 'partial', JSON.stringify(s)).toBe(true);
    expect(await celeste()).toMatchObject({ price_cents: 299, old_price_cents: 1999, discount: 85, source_id: 'steam-store' });
  });

  it('conserva la fecha de fin conocida mientras el precio no cambie, y la borra cuando cambia', async () => {
    const before = await celeste();
    expect(before.valid_until).toBeInstanceOf(Date); // la semilla trae la fecha publicada por Steam
    await sync(steamWith(priced(before.price_cents, before.old_price_cents ?? before.price_cents)));
    expect((await celeste()).valid_until?.toISOString()).toBe(before.valid_until!.toISOString());
    await sync(steamWith(priced(before.price_cents + 100, 1999)));
    expect((await celeste()).valid_until).toBeNull();
  });

  it('no conserva una fecha de fin que ya pasó', async () => {
    await db.exec(`update offers_current set valid_until = '2026-10-14T00:00:00Z', checked_at = '2026-10-13T00:00:00Z', stale_after = '2026-10-16T00:00:00Z' where game_slug = 'celeste'`);
    const price = (await celeste()).price_cents;
    await sync(steamWith(priced(price)));
    expect((await celeste()).valid_until).toBeNull();
  });

  it('cada cambio de precio deja una fila en el historial', async () => {
    await sync(steamWith(priced(299, 1999)));
    await sync(steamWith(priced(1999)));
    const rows = await q<{ price_cents: number }>(`select price_cents from price_history where game_slug = 'celeste' order by id`);
    expect(rows.map((r) => r.price_cents).slice(-2)).toEqual([299, 1999]);
  });

  it('si Steam limita las peticiones (429) no se toca ninguna oferta y queda anotado', async () => {
    const before = await q(`select game_slug, price_cents, source_id from offers_current order by game_slug`);
    const limited = vi.fn(async () => new Response('', { status: 429, headers: { 'retry-after': '3600' } })) as unknown as typeof fetch;
    const s = await sync(limited);
    expect(s.status).toBe('error');
    expect(await q(`select game_slug, price_cents, source_id from offers_current order by game_slug`)).toEqual(before);
    expect(await q(`select status, retry_after_seconds from sync_runs`)).toEqual([{ status: 'error', retry_after_seconds: 3600 }]);
  });

  it('una bajada de más del 90 % queda sin aplicar hasta revisarla', async () => {
    await sync(steamWith(priced(1999)));
    const s = await sync(steamWith(priced(50, 1999)));
    expect(s.status).toBe('partial');
    expect((await celeste()).price_cents).toBe(1999);
  });
});
