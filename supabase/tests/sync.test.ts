// Pruebas del motor de sincronización: reintentos, validación, "no borrar nunca", registro y programador.
// Usan el mismo SQL que la Edge Function, contra un Postgres real en memoria (PGlite).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ADAPTERS } from '../functions/_shared/adapters';
import { isTransientStatus, parseRetryAfter, retryDelayMs } from '../functions/_shared/backoff';
import { handleRequest, type HandlerDeps } from '../functions/_shared/handler';
import { isDue, runSource, type RunDeps } from '../functions/_shared/runner';
import { createStore, type SqlClient, type Store } from '../functions/_shared/store';
import { NotConfiguredError, PermanentError, TransientError, type Adapter, type OfferRecord, type SourceConfig, type SyncRun } from '../functions/_shared/types';

const root = join(import.meta.dirname, '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8').replace(/\r\n/g, '\n');
const NOW = new Date('2026-10-12T15:00:00.000Z');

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
  await db.exec(read('seed.sql'));
  store = createStore(sql);
});
afterAll(async () => {
  await db.close();
});
beforeEach(async () => {
  await db.exec(`
    delete from sync_runs; delete from price_history;
    delete from offers_current where source_id <> 'manual-editorial';
    update source_configs set enabled = false, backoff_base_seconds = 2, max_retries = 3 where id <> 'manual-editorial';`);
});

const CELESTE = 504230;
const BRAWLHALLA = 291550;
const rec = (over: Partial<OfferRecord> = {}): OfferRecord => ({
  steamAppId: CELESTE, storeId: 'gmg', region: 'US', currency: 'USD', priceCents: 499, oldPriceCents: 1999,
  validUntil: '2026-10-20T00:00:00.000Z', url: 'https://www.greenmangaming.com/games/celeste/', ...over,
});
const returning = (...records: OfferRecord[]): Adapter => ({ fetchOffers: async () => records });
const gmg = async (): Promise<SourceConfig> => (await store.getSource('gmg-feed'))!;
const sleeps: number[] = [];
const run = async (adapter: Adapter, over: Partial<RunDeps> = {}) => {
  sleeps.length = 0;
  return runSource({ source: await gmg(), adapter, store, now: () => NOW, sleep: async (ms) => void sleeps.push(ms), random: () => 0.5, ...over });
};
const offers = () => q<{ game_slug: string; price_cents: number | null; old_price_cents: number | null; discount: number | null; available: boolean; source_id: string }>(
  `select game_slug, price_cents, old_price_cents, discount, available, source_id from offers_current where source_id = 'gmg-feed' order by game_slug`);
const runs = () => q<{ status: string; items_seen: number; items_upserted: number; items_failed: number; http_status: number | null; retry_after_seconds: number | null; error: string | null }>(
  `select status, items_seen, items_upserted, items_failed, http_status, retry_after_seconds, error from sync_runs order by id`);
const insertOffer = (price: number) =>
  db.exec(`insert into offers_current (game_slug, store_id, region, currency, available, price_cents, checked_at, stale_after, source_id, url)
    values ('celeste', 'gmg', 'US', 'USD', true, ${price}, '2026-10-11T00:00:00Z', '2026-10-13T00:00:00Z', 'gmg-feed', 'https://www.greenmangaming.com/games/celeste/')`);

describe('backoff', () => {
  it('reconoce los códigos de fallo pasajero', () => {
    for (const s of [408, 425, 429, 500, 502, 503, 504, 599]) expect(isTransientStatus(s), String(s)).toBe(true);
    for (const s of [200, 301, 400, 401, 403, 404, 422]) expect(isTransientStatus(s), String(s)).toBe(false);
  });

  it('lee Retry-After en segundos y como fecha HTTP', () => {
    expect(parseRetryAfter('120', NOW)).toBe(120);
    expect(parseRetryAfter(' 5 ', NOW)).toBe(5);
    expect(parseRetryAfter('Mon, 12 Oct 2026 15:01:00 GMT', NOW)).toBe(60);
    expect(parseRetryAfter('Mon, 12 Oct 2026 14:00:00 GMT', NOW)).toBe(0);
    expect(parseRetryAfter('999999999', NOW)).toBe(86_400);
    for (const bad of [undefined, null, '', 'pronto']) expect(parseRetryAfter(bad as string | undefined, NOW)).toBeUndefined();
  });

  it('la espera se duplica en cada intento y lleva ±20 % de azar', () => {
    const d = (attempt: number, random: number) => retryDelayMs({ attempt, baseSeconds: 2, random: () => random });
    expect([0, 1, 2].map((a) => d(a, 0.5))).toEqual([2000, 4000, 8000]);
    expect(d(0, 0)).toBe(1600);
    expect(d(0, 1)).toBe(2400);
  });

  it('el Retry-After del proveedor nunca se acorta, y si es largo no se espera dentro de la función', () => {
    expect(retryDelayMs({ attempt: 0, baseSeconds: 2, retryAfterSeconds: 10, random: () => 0.5 })).toBe(10_000);
    expect(retryDelayMs({ attempt: 0, baseSeconds: 2, retryAfterSeconds: 1, random: () => 0.5 })).toBe(2000);
    expect(retryDelayMs({ attempt: 0, baseSeconds: 2, retryAfterSeconds: 3600 })).toBeNull();
    expect(retryDelayMs({ attempt: 10, baseSeconds: 30 })).toBeNull();
  });
});

describe('isDue (cuándo le toca a una fuente)', () => {
  const src = (over: Partial<SourceConfig> = {}): SourceConfig => ({
    id: 's', store_id: null, kind: 'api', enabled: true, interval_minutes: 120, stale_after_minutes: 360, max_retries: 3, backoff_base_seconds: 2, config: {}, ...over,
  });
  const last = (over: Partial<SyncRun> = {}): SyncRun => ({
    id: 1, source_id: 's', started_at: new Date(NOW.getTime() - 3 * 3600_000), finished_at: new Date(NOW.getTime() - 3 * 3600_000 + 5000), status: 'ok', retry_after_seconds: null, ...over,
  });
  const ago = (min: number) => new Date(NOW.getTime() - min * 60_000);

  it('nunca para fuentes apagadas ni para la manual', () => {
    expect(isDue(src({ enabled: false }), null, NOW)).toBe(false);
    expect(isDue(src({ kind: 'manual-editorial' }), null, NOW)).toBe(false);
  });
  it('toca si nunca corrió o si pasó su intervalo', () => {
    expect(isDue(src(), null, NOW)).toBe(true);
    expect(isDue(src(), last({ started_at: ago(119), finished_at: ago(118) }), NOW)).toBe(false);
    expect(isDue(src(), last({ started_at: ago(121), finished_at: ago(120) }), NOW)).toBe(true);
  });
  it('respeta el Retry-After de la ejecución anterior', () => {
    const l = last({ status: 'error', started_at: ago(130), finished_at: ago(129), retry_after_seconds: 3 * 3600 });
    expect(isDue(src(), l, NOW)).toBe(false);
    expect(isDue(src(), { ...l, retry_after_seconds: 3600 }, NOW)).toBe(true);
  });
  it('no empieza otra mientras una sigue en curso; si quedó colgada, sí', () => {
    expect(isDue(src(), last({ status: 'running', started_at: ago(3), finished_at: null }), NOW)).toBe(false);
    expect(isDue(src({ interval_minutes: 15 }), last({ status: 'running', started_at: ago(30), finished_at: null }), NOW)).toBe(true);
  });
});

describe('sincronización: guardado y validación', () => {
  it('guarda ofertas válidas, calcula el descuento y deja el registro y el historial', async () => {
    const s = await run(returning(rec()));
    expect(s).toMatchObject({ status: 'ok', seen: 1, upserted: 1, failed: 0 });
    expect(await offers()).toEqual([{ game_slug: 'celeste', price_cents: 499, old_price_cents: 1999, discount: 75, available: true, source_id: 'gmg-feed' }]);
    expect(await runs()).toEqual([expect.objectContaining({ status: 'ok', items_seen: 1, items_upserted: 1, items_failed: 0 })]);
    expect(await q(`select 1 from price_history where store_id = 'gmg'`)).toHaveLength(1);
  });

  it('actualiza la misma oferta en lugar de duplicarla (juego + tienda + país + moneda)', async () => {
    await run(returning(rec()));
    await run(returning(rec({ priceCents: 399 })));
    expect(await offers()).toEqual([expect.objectContaining({ price_cents: 399, discount: 80 })]);
    expect(await q(`select 1 from price_history where store_id = 'gmg'`)).toHaveLength(2);
  });

  it('empareja por Steam App ID e ignora los juegos que no están en el catálogo (sin contarlos como fallo)', async () => {
    const s = await run(returning(rec({ steamAppId: 999_999_999 }), rec({ steamAppId: BRAWLHALLA, priceCents: 0, oldPriceCents: null, validUntil: null })));
    expect(s).toMatchObject({ status: 'ok', upserted: 1, ignored: 1, failed: 0 });
    expect((await offers()).map((o) => o.game_slug)).toEqual(['brawlhalla']);
  });

  it('el descuento solo existe con un precio anterior válido: se descarta si no lo hay o es menor', async () => {
    await run(returning(rec({ oldPriceCents: 100 })));
    expect(await offers()).toEqual([expect.objectContaining({ price_cents: 499, old_price_cents: null, discount: null })]);
    await run(returning(rec({ oldPriceCents: null })));
    expect(await offers()).toEqual([expect.objectContaining({ old_price_cents: null, discount: null })]);
  });

  it('rechaza datos malos y guarda el resto (estado partial)', async () => {
    const s = await run(returning(
      rec({ steamAppId: BRAWLHALLA, priceCents: 0, oldPriceCents: null, validUntil: null }),
      rec({ priceCents: 499.5 }),
      rec({ url: 'http://inseguro.example.com/' }),
    ));
    expect(s).toMatchObject({ status: 'partial', upserted: 1, failed: 2 });
    expect(s.errors.join(' ')).toMatch(/entero de centavos/);
    expect(s.errors.join(' ')).toMatch(/HTTPS/);
    expect(await runs()).toEqual([expect.objectContaining({ status: 'partial', items_failed: 2 })]);
  });

  it('una fuente solo puede escribir en su propia tienda', async () => {
    const s = await run(returning(rec({ storeId: 'steam' })));
    expect(s).toMatchObject({ status: 'error', upserted: 0, failed: 1 });
    expect(s.errors[0]).toMatch(/solo puede escribir en gmg/);
  });

  it('rechaza precio 0 en un juego de pago y ofertas con fecha inválida', async () => {
    const s = await run(returning(rec({ priceCents: 0, oldPriceCents: null }), rec({ validUntil: 'mañana' })));
    expect(s.failed).toBe(2);
    expect(s.errors.join(' ')).toMatch(/precio 0/);
    expect(s.errors.join(' ')).toMatch(/fecha de vencimiento inválida/);
    expect(await offers()).toEqual([]);
  });

  it('ignora una oferta que ya venció', async () => {
    const s = await run(returning(rec({ validUntil: '2026-10-01T00:00:00.000Z' })));
    expect(s).toMatchObject({ status: 'ok', upserted: 0, ignored: 1 });
  });

  it('una bajada sospechosa (más de 90 %) queda sin cambios hasta revisarla', async () => {
    await run(returning(rec({ priceCents: 1000, oldPriceCents: null })));
    const s = await run(returning(rec({ priceCents: 50, oldPriceCents: null })));
    expect(s.errors[0]).toMatch(/bajada sospechosa/);
    expect(await offers()).toEqual([expect.objectContaining({ price_cents: 1000 })]);
  });

  it('un enlace de afiliado inválido se descarta, pero la oferta se guarda', async () => {
    const s = await run(returning(rec({ affiliateUrl: 'http://malo.example.com/' })));
    expect(s.status).toBe('ok');
    expect(await q<{ affiliate_url: string | null }>(`select affiliate_url from offers_current where source_id = 'gmg-feed'`)).toEqual([{ affiliate_url: null }]);
    await run(returning(rec({ affiliateUrl: 'https://track.example.com/?id=1' })));
    expect(await q<{ affiliate_url: string }>(`select affiliate_url from offers_current where source_id = 'gmg-feed'`)).toEqual([{ affiliate_url: 'https://track.example.com/?id=1' }]);
  });

  it('marca como no disponible una oferta que el proveedor ya no vende', async () => {
    await run(returning(rec()));
    await run(returning(rec({ priceCents: null })));
    expect(await offers()).toEqual([expect.objectContaining({ available: false, price_cents: null, discount: null })]);
  });

  it('nunca borra: lo que el proveedor no menciona se queda como estaba', async () => {
    await run(returning(rec(), rec({ steamAppId: BRAWLHALLA, priceCents: 0, oldPriceCents: null, validUntil: null })));
    await run(returning(rec({ priceCents: 450 })));
    expect((await offers()).map((o) => [o.game_slug, o.price_cents])).toEqual([['brawlhalla', 0], ['celeste', 450]]);
  });

  it('marca stale_after según la configuración de la fuente', async () => {
    await run(returning(rec()));
    const r = await q<{ checked_at: Date; stale_after: Date }>(`select checked_at, stale_after from offers_current where source_id = 'gmg-feed'`);
    expect(r[0].stale_after.getTime() - r[0].checked_at.getTime()).toBe(360 * 60_000);
    expect(r[0].checked_at.toISOString()).toBe(NOW.toISOString());
  });
});

describe('sincronización: fallos del proveedor (nunca se borra nada)', () => {
  it('reintenta con espera creciente y luego guarda', async () => {
    let calls = 0;
    const flaky: Adapter = { fetchOffers: async () => { if (++calls < 3) throw new TransientError('503', 503); return [rec()]; } };
    const s = await run(flaky);
    expect(s.status).toBe('ok');
    expect(calls).toBe(3);
    expect(sleeps).toEqual([2000, 4000]);
  });

  it('un 429 con Retry-After largo no espera, no toca las ofertas y lo anota para la siguiente pasada', async () => {
    await insertOffer(1000);
    const s = await run({ fetchOffers: async () => { throw new TransientError('Too Many Requests', 429, 3600); } });
    expect(s.status).toBe('error');
    expect(sleeps).toEqual([]);
    expect(await runs()).toEqual([expect.objectContaining({ status: 'error', http_status: 429, retry_after_seconds: 3600, error: expect.stringContaining('No se modificó ninguna oferta') })]);
    expect(await offers()).toEqual([expect.objectContaining({ price_cents: 1000 })]);
  });

  it('si agota los reintentos, deja las ofertas intactas', async () => {
    await insertOffer(1000);
    let calls = 0;
    const s = await run({ fetchOffers: async () => { calls++; throw new TransientError('503', 503); } });
    expect(s.status).toBe('error');
    expect(calls).toBe(4); // 1 intento + 3 reintentos
    expect(sleeps).toEqual([2000, 4000, 8000]);
    expect(await offers()).toEqual([expect.objectContaining({ price_cents: 1000 })]);
  });

  it('trata un error de red inesperado como pasajero', async () => {
    let calls = 0;
    const s = await run({ fetchOffers: async () => { if (++calls === 1) throw new TypeError('fetch failed'); return [rec()]; } });
    expect(s.status).toBe('ok');
    expect(sleeps).toHaveLength(1);
  });

  it('un error permanente no se reintenta y se registra', async () => {
    await insertOffer(1000);
    const s = await run({ fetchOffers: async () => { throw new PermanentError('API key inválida', 401); } });
    expect(s.status).toBe('error');
    expect(sleeps).toEqual([]);
    expect(await runs()).toEqual([expect.objectContaining({ status: 'error', http_status: 401, error: 'API key inválida' })]);
    expect(await offers()).toEqual([expect.objectContaining({ price_cents: 1000 })]);
  });

  it('una fuente sin configurar queda como "skipped" y no toca nada', async () => {
    const s = await run({ fetchOffers: async () => { throw new NotConfiguredError('falta credencial'); } });
    expect(s.status).toBe('skipped');
    expect(await offers()).toEqual([]);
  });

  it('los tres adaptadores de proveedores siguen pendientes y lo dicen claramente (solo Steam es real)', async () => {
    expect(Object.keys(ADAPTERS).sort()).toEqual(['fanatical-awin', 'gmg-feed', 'gog-feed', 'steam-store']);
    const s = await run(ADAPTERS['gmg-feed']);
    expect(s.status).toBe('skipped');
    expect(s.errors[0]).toMatch(/adaptador pendiente/);
  });

  it('si la base rechaza el lote, aísla la fila mala y guarda las buenas', async () => {
    const real = createStore(sql);
    const picky: Store = {
      ...real,
      upsertOffers: (rows) => real.upsertOffers([{ ...rows[0], price_cents: -5 }, ...rows.slice(1)]), // -5 viola el CHECK de la base
    };
    const s = await run(returning(rec(), rec({ steamAppId: BRAWLHALLA, priceCents: 0, oldPriceCents: null, validUntil: null })), { store: picky });
    expect(s).toMatchObject({ status: 'partial', upserted: 1, failed: 1 });
    expect((await offers()).map((o) => o.game_slug)).toEqual(['brawlhalla']);
  });
});

describe('manejador HTTP y programador', () => {
  const deps = (over: Partial<HandlerDeps> = {}): HandlerDeps => ({
    verifySecret: async (s) => s === 'secreto', store, adapters: ADAPTERS, now: () => new Date(), sleep: async () => {}, random: () => 0.5, ...over,
  });
  const post = (body: unknown, secret: string | null = 'secreto', raw?: string) =>
    new Request('https://x.test/sync', { method: 'POST', headers: { 'content-type': 'application/json', ...(secret ? { 'x-sync-secret': secret } : {}) }, body: raw ?? JSON.stringify(body) });
  const call = async (req: Request, d = deps()) => { const r = await handleRequest(req, d); return { status: r.status, body: await r.json() as Record<string, any> }; };
  const enable = (id: string) => db.exec(`update source_configs set enabled = true where id = '${id}'`);

  it('rechaza lo que no sea POST, sin secreto o con secreto incorrecto', async () => {
    expect((await call(new Request('https://x.test/sync', { method: 'GET' }))).status).toBe(405);
    expect((await call(post({ tick: true }, null))).status).toBe(401);
    expect((await call(post({ tick: true }, 'otro'))).status).toBe(401);
    expect(await runs()).toEqual([]);
  });

  it('valida el cuerpo y la fuente pedida', async () => {
    expect((await call(post(null, 'secreto', '{no json'))).status).toBe(400);
    expect((await call(post({}))).status).toBe(400);
    expect((await call(post({ source_id: 'no-existe' }))).status).toBe(404);
    expect((await call(post({ source_id: 'manual-editorial' }))).status).toBe(400);
    expect((await call(post({ source_id: 'gmg-feed' }))).status).toBe(409);
  });

  it('en cada pasada solo corre lo activo y lo que toca; la siguiente no repite', async () => {
    await enable('gmg-feed');
    const first = await call(post({ tick: true }));
    expect(first.body.results).toEqual([expect.objectContaining({ sourceId: 'gmg-feed', status: 'skipped' })]);
    const second = await call(post({ tick: true }));
    expect(second.body.results).toEqual([]);
    expect(await runs()).toHaveLength(1);
  });

  it('"force" ejecuta una fuente activa aunque no le toque', async () => {
    await enable('gmg-feed');
    await call(post({ tick: true }));
    expect((await call(post({ source_id: 'gmg-feed' }))).body.skipped).toBe('todavía no toca');
    expect((await call(post({ source_id: 'gmg-feed', force: true }))).body.results).toHaveLength(1);
    expect(await runs()).toHaveLength(2);
  });

  it('deja constancia si una fuente activa no tiene adaptador', async () => {
    await enable('gog-feed');
    const r = await call(post({ tick: true }), deps({ adapters: {} }));
    expect(r.body.results[0]).toMatchObject({ status: 'skipped' });
    expect(r.body.results[0].errors[0]).toMatch(/no tiene adaptador/);
  });

  it('el vigilante cierra las ejecuciones que quedaron colgadas', async () => {
    await db.exec(`insert into sync_runs (source_id, started_at, status) values ('gmg-feed', now() - interval '1 hour', 'running')`);
    const r = await call(post({ tick: true }));
    expect(r.body.stuck_runs_closed).toBe(1);
    expect(await runs()).toEqual([expect.objectContaining({ status: 'error', error: expect.stringContaining('Interrumpida') })]);
  });

  it('una pasada sin fuentes activas no hace nada', async () => {
    const r = await call(post({ tick: true }));
    expect(r).toEqual({ status: 200, body: { stuck_runs_closed: 0, results: [] } });
  });

  it('la fuente manual sigue activa y el motor nunca la ejecuta', async () => {
    expect(await q(`select 1 from source_configs where id = 'manual-editorial' and enabled`)).toHaveLength(1);
    const spy = vi.fn();
    await call(post({ tick: true }), deps({ adapters: new Proxy({}, { get: (_, k) => { spy(k); return undefined; } }) as Record<string, Adapter> }));
    expect(spy).not.toHaveBeenCalledWith('manual-editorial');
  });
});
