// Pruebas de /api/prices: lectura de ids, elección del mejor precio, índice por país, caché del borde y ruta del Worker.
import { describe, expect, it, vi } from 'vitest';
import type { LowDto } from '@/lib/history-api';
import { toDto, type CacheLike, type OfferDto, UpstreamError } from '@/lib/offers-api';
import {
  MAX_IDS,
  buildData,
  loadPriceIndex,
  parseIds,
  pricesFor,
  servePrices,
  toGameRow,
  type PriceIndexEntry,
  type PricesPayload,
} from '@/lib/prices-api';
import { handleApi } from '../../../worker/index';

const offerRow = (over: Record<string, unknown> = {}) => ({
  game_slug: 'celeste', store_id: 'steam', region: 'US', currency: 'USD', price_cents: 499, old_price_cents: 1999, discount: 75,
  regional: null, valid_until: null, checked_at: '2026-10-15T13:00:00+00:00', url: 'https://store.steampowered.com/app/504230/',
  affiliate_url: null, is_stale: false, ...over,
});
const offer = (over: Record<string, unknown> = {}): OfferDto => toDto(offerRow(over))!;
const low = (over: Partial<LowDto> = {}): LowDto => ({
  game: 'celeste', store: 'steam', lowCents: 499, lowAt: '2026-10-12T00:00:00.000Z', highCents: 1999, trackedSince: '2026-10-01T00:00:00.000Z', ...over,
});
const entry = (over: Partial<PriceIndexEntry> = {}): PriceIndexEntry => ({
  game: { steamAppId: 504230, slug: 'celeste', title: 'Celeste' }, offers: [offer()], low: low(), ...over,
});

describe('parseIds', () => {
  it('lee la lista, ignora espacios y huecos y no repite', () => {
    expect(parseIds('504230, 291550,,504230 ')).toEqual({ ok: true, ids: [504230, 291550] });
    expect(parseIds('7')).toEqual({ ok: true, ids: [7] });
  });

  it('exige al menos un id', () => {
    for (const raw of [null, '', '   ', ',', ' , ,']) expect(parseIds(raw), String(raw)).toMatchObject({ ok: false, message: expect.stringContaining('obligatorio') });
  });

  it('rechaza lo que no sea un Steam App ID', () => {
    for (const bad of ['abc', '12a', '-5', '0', '1.5', '2147483648', '99999999999', '1;drop', '../x', '1,abc']) {
      expect(parseIds(bad), bad).toMatchObject({ ok: false });
    }
  });

  it('admite 100 ids y rechaza 101', () => {
    const ids = (n: number) => Array.from({ length: n }, (_, i) => i + 1).join(',');
    expect(parseIds(ids(MAX_IDS))).toMatchObject({ ok: true });
    expect(parseIds(ids(MAX_IDS + 1))).toMatchObject({ ok: false, message: expect.stringContaining('máximo') });
    expect(parseIds('1,'.repeat(2000))).toMatchObject({ ok: false });
  });
});

describe('toGameRow', () => {
  it('convierte filas válidas y descarta las raras', () => {
    expect(toGameRow({ slug: 'celeste', title: 'Celeste', steam_app_id: 504230 })).toEqual({ steamAppId: 504230, slug: 'celeste', title: 'Celeste' });
    for (const bad of [null, 'x', {}, { slug: 'a', title: 'A', steam_app_id: 0 }, { slug: 'a', title: 'A', steam_app_id: 1.5 }, { slug: 1, title: 'A', steam_app_id: 1 }]) {
      expect(toGameRow(bad), JSON.stringify(bad)).toBeNull();
    }
  });
});

describe('pricesFor', () => {
  it('da el precio actual, el anterior, el descuento y el mínimo registrado como cadenas', () => {
    expect(pricesFor(entry())).toEqual({
      currency: 'USD', currentRetail: '4.99', regularRetail: '19.99', discount: 75, currentStore: 'steam', checkedAt: '2026-10-15T13:00:00.000Z', stale: false,
      recordedLowRetail: '4.99', recordedLowStore: 'steam', recordedLowAt: '2026-10-12T00:00:00.000Z', recordedHighRetail: '19.99',
      trackedSince: '2026-10-01T00:00:00.000Z', isRecordedLow: true,
    });
  });

  it('con varias tiendas elige la más barata', () => {
    const e = entry({ offers: [offer({ store_id: 'gog', price_cents: 799 }), offer({ price_cents: 599 }), offer({ store_id: 'epic', price_cents: 999 })] });
    expect(pricesFor(e)).toMatchObject({ currentRetail: '5.99', currentStore: 'steam' });
  });

  it('prefiere una oferta verificada aunque cueste más; si todas están viejas usa la más barata y lo avisa', () => {
    const mixed = entry({ offers: [offer({ price_cents: 299, is_stale: true }), offer({ store_id: 'gog', price_cents: 599 })] });
    expect(pricesFor(mixed)).toMatchObject({ currentRetail: '5.99', currentStore: 'gog', stale: false });
    const allOld = entry({ offers: [offer({ price_cents: 299, is_stale: true }), offer({ store_id: 'gog', price_cents: 599, is_stale: true })] });
    expect(pricesFor(allOld)).toMatchObject({ currentRetail: '2.99', stale: true });
  });

  it('sin descuento no hay precio anterior; un juego gratis cuesta "0.00"', () => {
    expect(pricesFor(entry({ offers: [offer({ price_cents: 1999, old_price_cents: null, discount: null })] }))).toMatchObject({ regularRetail: null, discount: null, currentRetail: '19.99' });
    expect(pricesFor(entry({ offers: [offer({ price_cents: 0, old_price_cents: null, discount: null })], low: null }))).toMatchObject({ currentRetail: '0.00' });
  });

  it('sin ofertas vigentes devuelve nulos pero conserva el mínimo registrado', () => {
    expect(pricesFor(entry({ offers: [] }))).toMatchObject({ currentRetail: null, regularRetail: null, discount: null, currentStore: null, stale: null, recordedLowRetail: '4.99', isRecordedLow: null });
  });

  it('sin historial no hay mínimo ni veredicto', () => {
    expect(pricesFor(entry({ low: null }))).toMatchObject({ recordedLowRetail: null, recordedHighRetail: null, trackedSince: null, isRecordedLow: null });
  });

  it('si el precio nunca ha cambiado no presume de mínimo (null), y por encima del mínimo es false', () => {
    expect(pricesFor(entry({ low: low({ lowCents: 499, highCents: 499 }) }))).toMatchObject({ isRecordedLow: null });
    expect(pricesFor(entry({ offers: [offer({ price_cents: 1299, old_price_cents: 1999, discount: 35 })] }))).toMatchObject({ isRecordedLow: false });
  });
});

describe('buildData', () => {
  const index = [entry(), entry({ game: { steamAppId: 291550, slug: 'brawlhalla', title: 'Brawlhalla' }, offers: [offer({ game_slug: 'brawlhalla', price_cents: 0, old_price_cents: null, discount: null })], low: null })];

  it('devuelve una entrada por id pedido, con su enlace, y null para los que no existen', () => {
    const data = buildData(index, [504230, 1, 291550], 'https://lowkey.test');
    expect(Object.keys(data).sort()).toEqual(['1', '291550', '504230']);
    expect(data['1']).toBeNull();
    expect(data['504230']).toMatchObject({ title: 'Celeste', url: 'https://lowkey.test/juego/celeste/', prices: { currentRetail: '4.99' } });
    expect(data['291550']).toMatchObject({ title: 'Brawlhalla', prices: { currentRetail: '0.00' } });
  });
});

describe('loadPriceIndex', () => {
  const supabase = (routes: Record<string, unknown[]>) =>
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      const hit = Object.entries(routes).find(([k]) => url.includes(`/rest/v1/${k}?`));
      return new Response(JSON.stringify(hit ? hit[1] : []), { status: hit ? 200 : 404 });
    }) as unknown as typeof fetch;

  const opts = (f: typeof fetch) => ({ supabaseUrl: 'https://abc.supabase.co', key: 'sb_publishable_test', region: 'US', fetch: f });
  const games = [{ slug: 'celeste', title: 'Celeste', steam_app_id: 504230 }, { slug: 'terraria', title: 'Terraria', steam_app_id: 105600 }];
  const lows = [{ game_slug: 'celeste', store_id: 'steam', low_cents: 499, low_at: '2026-10-12T00:00:00Z', high_cents: 1999, tracked_since: '2026-10-01T00:00:00Z' }];

  it('une fichas, ofertas y mínimos con 3 consultas y la clave pública', async () => {
    const f = supabase({ games, offers_public: [offerRow(), offerRow({ currency: 'EUR', price_cents: 1 })], price_lows: lows });
    const index = await loadPriceIndex(opts(f));
    const urls = (f as unknown as ReturnType<typeof vi.fn>).mock.calls.map((c) => String(c[0]));
    expect(urls).toHaveLength(3);
    expect(urls.some((u) => u.includes('/rest/v1/games?select=slug,title,steam_app_id'))).toBe(true);
    expect(urls.some((u) => u.includes('/rest/v1/offers_public?') && u.includes('region=eq.US'))).toBe(true);
    expect(urls.some((u) => u.includes('/rest/v1/price_lows?') && u.includes('currency=eq.USD'))).toBe(true);
    const init = (f as unknown as ReturnType<typeof vi.fn>).mock.calls[0][1] as RequestInit;
    expect(init.headers).toMatchObject({ apikey: 'sb_publishable_test' });

    expect(index.map((e) => e.game.slug)).toEqual(['celeste', 'terraria']);
    expect(index[0].offers).toHaveLength(1); // la oferta en euros no se mezcla
    expect(index[0].low).toMatchObject({ lowCents: 499 });
    expect(index[1]).toMatchObject({ offers: [], low: null });
  });

  it('si Supabase falla, el error sube (no se inventan precios)', async () => {
    const down = vi.fn(async () => new Response('{}', { status: 500 })) as unknown as typeof fetch;
    await expect(loadPriceIndex(opts(down))).rejects.toBeInstanceOf(UpstreamError);
  });
});

describe('servePrices (caché del borde)', () => {
  function fakeCache() {
    const m = new Map<string, Response>();
    const cache: CacheLike & { map: Map<string, Response> } = {
      map: m,
      match: async (r) => m.get(r.url)?.clone(),
      put: async (r, res) => void m.set(r.url, res.clone()),
    };
    return cache;
  }
  const deps = (loadIndex: (r: string) => Promise<PriceIndexEntry[]>) => ({ cache: fakeCache(), loadIndex, now: () => Date.parse('2026-10-15T13:30:00Z'), waitUntil: () => {} });
  const body = async (r: Response) => (await r.json()) as PricesPayload;

  it('filtra por ids, abre el acceso a cualquier origen y marca la caché', async () => {
    const r = await servePrices([504230, 1], 'US', 'https://lowkey.test', deps(async () => [entry()]));
    expect(r.status).toBe(200);
    expect(r.headers.get('access-control-allow-origin')).toBe('*');
    expect(r.headers.get('x-lowkey-cache')).toBe('MISS');
    expect(r.headers.get('cache-control')).toContain('s-maxage=600');
    const p = await body(r);
    expect(p).toMatchObject({ success: true, region: 'US', generatedAt: '2026-10-15T13:30:00.000Z' });
    expect(p.data['504230']?.prices.currentRetail).toBe('4.99');
    expect(p.data['1']).toBeNull();
  });

  it('cualquier combinación de ids comparte la misma copia: una sola carga al origen', async () => {
    const load = vi.fn(async () => [entry()]);
    const d = deps(load);
    await servePrices([504230], 'US', 'https://lowkey.test', d);
    const second = await servePrices([504230, 999], 'US', 'https://lowkey.test', d);
    expect(second.headers.get('x-lowkey-cache')).toBe('HIT');
    expect(load).toHaveBeenCalledTimes(1);
    expect([...d.cache.map.keys()]).toEqual(['https://lowkey.cache/api/prices-index/US']);
  });

  it('la copia guardada no depende de los ids pedidos (no se filtra lo que otro pidió)', async () => {
    const d = deps(async () => [entry(), entry({ game: { steamAppId: 105600, slug: 'terraria', title: 'Terraria' }, offers: [], low: null })]);
    const first = await body(await servePrices([504230], 'US', 'https://lowkey.test', d));
    expect(Object.keys(first.data)).toEqual(['504230']);
    const second = await body(await servePrices([105600], 'US', 'https://lowkey.test', d));
    expect(Object.keys(second.data)).toEqual(['105600']);
    expect(second.data['105600']?.title).toBe('Terraria');
  });

  it('si el origen cae y no hay copia: 503 con la forma de error y sin detalles internos', async () => {
    const r = await servePrices([1], 'US', 'https://lowkey.test', deps(async () => { throw new UpstreamError('postgres://u:clave@h/db', 500); }));
    expect(r.status).toBe(503);
    expect(r.headers.get('access-control-allow-origin')).toBe('*');
    const text = await r.text();
    expect(JSON.parse(text)).toEqual({ success: false, data: { message: 'Los precios no están disponibles ahora mismo', code: 503 } });
    expect(text).not.toContain('postgres');
  });
});

describe('ruta /api/prices del Worker', () => {
  const env = { ASSETS: { fetch: async () => new Response('') }, SUPABASE_URL: 'https://abc.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test' };
  const ctx = { waitUntil: () => {} };
  const nullCache: CacheLike = { match: async () => undefined, put: async () => {} };
  const routes: Record<string, unknown[]> = {
    games: [{ slug: 'celeste', title: 'Celeste', steam_app_id: 504230 }],
    offers_public: [offerRow()],
    price_lows: [{ game_slug: 'celeste', store_id: 'steam', low_cents: 499, low_at: '2026-10-12T00:00:00Z', high_cents: 1999, tracked_since: '2026-10-01T00:00:00Z' }],
  };
  const call = async (path: string, method = 'GET') => {
    const f = vi.fn(async (input: RequestInfo | URL) => {
      const hit = Object.entries(routes).find(([k]) => String(input).includes(`/rest/v1/${k}?`));
      return new Response(JSON.stringify(hit ? hit[1] : []));
    });
    vi.stubGlobal('fetch', f);
    try {
      return { res: await handleApi(new Request(`https://lowkey.test${path}`, { method }), env, ctx, nullCache), f };
    } finally {
      vi.unstubAllGlobals();
    }
  };

  it('devuelve los precios de los ids pedidos', async () => {
    const { res } = await call('/api/prices?ids=504230,1&region=us');
    expect(res.status).toBe(200);
    const p = (await res.json()) as PricesPayload;
    expect(p.data['504230']).toMatchObject({ title: 'Celeste', url: 'https://lowkey.test/juego/celeste/', prices: { currentRetail: '4.99', isRecordedLow: true } });
    expect(p.data['1']).toBeNull();
  });

  it('por defecto usa EE. UU.', async () => {
    const { res } = await call('/api/prices?ids=504230');
    expect(((await res.json()) as PricesPayload).region).toBe('US');
  });

  it('errores de entrada: 400 con la forma de error, con CORS y sin tocar Supabase', async () => {
    for (const path of ['/api/prices', '/api/prices?ids=', '/api/prices?ids=abc', '/api/prices?ids=1&region=USA', `/api/prices?ids=${Array.from({ length: 101 }, (_, i) => i + 1).join(',')}`]) {
      const { res, f } = await call(path);
      expect(res.status, path).toBe(400);
      expect(res.headers.get('access-control-allow-origin')).toBe('*');
      expect(await res.json()).toMatchObject({ success: false, data: { code: 400, message: expect.any(String) } });
      expect(f).not.toHaveBeenCalled();
    }
  });

  it('solo GET/HEAD', async () => {
    expect((await call('/api/prices?ids=1', 'POST')).res.status).toBe(405);
  });
});
