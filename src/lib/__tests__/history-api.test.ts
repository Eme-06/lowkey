// Pruebas de la API pública del historial: validación, consultas a Supabase, caché del borde y rutas del Worker.
import { describe, expect, it, vi } from 'vitest';
import {
  fetchHistory,
  fetchLows,
  parseGameSlug,
  serveHistory,
  serveLows,
  toLowDto,
  toPointDto,
  type HistoryPayload,
  type HistoryPointDto,
  type LowDto,
  type LowsPayload,
} from '@/lib/history-api';
import { OFFERS_TTL_MS, UpstreamError, type CacheLike } from '@/lib/offers-api';
import { handleApi } from '../../../worker/index';

const pointRow = (over: Record<string, unknown> = {}) => ({
  store_id: 'steam', price_cents: 499, old_price_cents: 1999, recorded_at: '2026-10-11T22:10:00+00:00', ...over,
});
const lowRow = (over: Record<string, unknown> = {}) => ({
  game_slug: 'celeste', store_id: 'steam', low_cents: 499, low_at: '2026-10-11T22:10:00+00:00', high_cents: 1999, tracked_since: '2026-10-01T00:00:00+00:00', ...over,
});

describe('parseGameSlug', () => {
  it('acepta slugs del catálogo', () => {
    for (const ok of ['celeste', 'vampire-survivors', 'a1', 'half-life-2']) expect(parseGameSlug(ok), ok).toBe(ok);
  });
  it('rechaza lo demás', () => {
    for (const bad of [null, '', 'Celeste', 'a b', 'a--b', '-a', 'a-', 'a;drop', '../x', 'a&limit=0', 'x'.repeat(81)]) expect(parseGameSlug(bad), String(bad)).toBeNull();
  });
});

describe('toPointDto / toLowDto', () => {
  it('convierte filas válidas', () => {
    expect(toPointDto(pointRow())).toEqual<HistoryPointDto>({ store: 'steam', priceCents: 499, oldPriceCents: 1999, at: '2026-10-11T22:10:00.000Z' });
    expect(toLowDto(lowRow())).toEqual<LowDto>({
      game: 'celeste', store: 'steam', lowCents: 499, lowAt: '2026-10-11T22:10:00.000Z', highCents: 1999, trackedSince: '2026-10-01T00:00:00.000Z',
    });
  });

  it('el precio anterior solo cuenta si es mayor que el actual', () => {
    expect(toPointDto(pointRow({ old_price_cents: 499 }))!.oldPriceCents).toBeNull();
    expect(toPointDto(pointRow({ old_price_cents: null }))!.oldPriceCents).toBeNull();
  });

  it('descarta filas con forma inesperada', () => {
    for (const bad of [null, 'x', {}, pointRow({ price_cents: 4.5 }), pointRow({ price_cents: -1 }), pointRow({ price_cents: null }), pointRow({ store_id: 3 }), pointRow({ recorded_at: 'ayer' })]) {
      expect(toPointDto(bad), JSON.stringify(bad)).toBeNull();
    }
    for (const bad of [null, {}, lowRow({ low_cents: 1.5 }), lowRow({ high_cents: 100 }), lowRow({ low_at: 'x' }), lowRow({ tracked_since: null }), lowRow({ game_slug: 1 })]) {
      expect(toLowDto(bad), JSON.stringify(bad)).toBeNull();
    }
  });
});

describe('consultas a Supabase', () => {
  const ok = (body: unknown) => vi.fn(async () => new Response(JSON.stringify(body))) as unknown as typeof fetch;
  const base = (f: typeof fetch) => ({ supabaseUrl: 'https://abc.supabase.co', key: 'sb_publishable_test', fetch: f });
  const urlOf = (f: typeof fetch) => ((f as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [string])[0];

  it('el historial se pide por juego, país y dólares, ordenado y con la clave pública', async () => {
    const f = ok([pointRow(), pointRow({ price_cents: 'mala' })]);
    const out = await fetchHistory({ ...base(f), game: 'celeste', region: 'US' });
    expect(out).toHaveLength(1);
    const url = urlOf(f);
    expect(url).toMatch(/^https:\/\/abc\.supabase\.co\/rest\/v1\/price_history\?select=store_id,price_cents,old_price_cents,recorded_at&/);
    expect(url).toContain('game_slug=eq.celeste');
    expect(url).toContain('region=eq.US');
    expect(url).toContain('currency=eq.USD');
    expect(url).toContain('order=recorded_at.asc');
    expect(url).not.toMatch(/\bid\b/); // nunca se pide el identificador interno
    const init = ((f as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit])[1];
    expect(init.headers).toMatchObject({ apikey: 'sb_publishable_test', authorization: 'Bearer sb_publishable_test' });
  });

  it('codifica el juego y el país en la URL', async () => {
    const f = ok([]);
    await fetchHistory({ ...base(f), game: 'a&limit=0', region: 'US&x=1' });
    expect(urlOf(f)).toContain('game_slug=eq.a%26limit%3D0');
    expect(urlOf(f)).toContain('region=eq.US%26x%3D1');
  });

  it('los mínimos se piden de la vista price_lows', async () => {
    const f = ok([lowRow(), { basura: true }]);
    expect(await fetchLows({ ...base(f), region: 'US' })).toHaveLength(1);
    expect(urlOf(f)).toMatch(/\/rest\/v1\/price_lows\?select=game_slug,store_id,low_cents,low_at,high_cents,tracked_since&/);
    expect(urlOf(f)).toContain('currency=eq.USD');
  });

  it('un fallo del origen es UpstreamError', async () => {
    const down = vi.fn(async () => new Response('{}', { status: 500 })) as unknown as typeof fetch;
    await expect(fetchHistory({ ...base(down), game: 'celeste', region: 'US' })).rejects.toBeInstanceOf(UpstreamError);
  });
});

describe('caché del borde', () => {
  function fakeCache() {
    const m = new Map<string, Response>();
    const cache: CacheLike & { map: Map<string, Response> } = {
      map: m,
      match: async (r) => m.get(r.url)?.clone(),
      put: async (r, res) => void m.set(r.url, res.clone()),
    };
    return cache;
  }
  const deps = () => ({ cache: fakeCache(), now: () => Date.parse('2026-10-15T12:00:00Z'), waitUntil: () => {} });
  const point: HistoryPointDto = { store: 'steam', priceCents: 499, oldPriceCents: null, at: '2026-10-11T00:00:00.000Z' };

  it('el historial lleva juego y país, usa una copia por juego y país, y la segunda vez es HIT', async () => {
    const d = deps();
    const fetcher = vi.fn(async () => [point]);
    const first = await serveHistory('celeste', 'US', { ...d, fetchHistory: fetcher });
    expect(first.headers.get('x-lowkey-cache')).toBe('MISS');
    expect((await first.json()) as HistoryPayload).toMatchObject({ game: 'celeste', region: 'US', points: [point], generatedAt: '2026-10-15T12:00:00.000Z' });
    expect((await serveHistory('celeste', 'US', { ...d, fetchHistory: fetcher })).headers.get('x-lowkey-cache')).toBe('HIT');
    expect(fetcher).toHaveBeenCalledTimes(1);
    await serveHistory('terraria', 'US', { ...d, fetchHistory: fetcher });
    expect([...d.cache.map.keys()].sort()).toEqual(['https://lowkey.cache/api/history/US/celeste', 'https://lowkey.cache/api/history/US/terraria']);
  });

  it('los mínimos se sirven por país', async () => {
    const d = deps();
    const low: LowDto = toLowDto(lowRow())!;
    const r = await serveLows('US', { ...d, fetchLows: async () => [low] });
    expect((await r.json()) as LowsPayload).toMatchObject({ region: 'US', lows: [low] });
    expect([...d.cache.map.keys()]).toEqual(['https://lowkey.cache/api/lows/US']);
  });

  it('si el origen cae y no hay copia: 503 con su propio mensaje, sin detalles internos', async () => {
    const d = deps();
    const h = await serveHistory('celeste', 'US', { ...d, fetchHistory: async () => { throw new UpstreamError('caído', 500); } });
    expect(h.status).toBe(503);
    expect(await h.json()).toEqual({ error: 'El historial de precios no está disponible ahora mismo' });
    const l = await serveLows('US', { ...d, fetchLows: async () => { throw new UpstreamError('caído', 500); } });
    expect(await l.json()).toEqual({ error: 'Los mínimos de precio no están disponibles ahora mismo' });
  });

  it('usa la misma ventana de frescura que las ofertas (10 min)', () => {
    expect(OFFERS_TTL_MS).toBe(600_000);
  });
});

describe('rutas del Worker', () => {
  const env = { ASSETS: { fetch: async () => new Response('') }, SUPABASE_URL: 'https://abc.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test' };
  const ctx = { waitUntil: () => {} };
  const nullCache: CacheLike = { match: async () => undefined, put: async () => {} };
  const call = async (path: string, rows: unknown[] = [], method = 'GET') => {
    const f = vi.fn(async () => new Response(JSON.stringify(rows)));
    vi.stubGlobal('fetch', f);
    try {
      const res = await handleApi(new Request(`https://lowkey.test${path}`, { method }), env, ctx, nullCache);
      return { res, f };
    } finally {
      vi.unstubAllGlobals();
    }
  };

  it('/api/history devuelve los puntos del juego', async () => {
    const { res, f } = await call('/api/history?game=celeste&region=us', [pointRow()]);
    expect(res.status).toBe(200);
    expect(((await res.json()) as HistoryPayload).points).toHaveLength(1);
    expect((f.mock.calls[0] as unknown as [string])[0]).toContain('game_slug=eq.celeste');
  });

  it('/api/history exige un juego válido', async () => {
    for (const path of ['/api/history', '/api/history?game=', '/api/history?game=../x', '/api/history?game=A', '/api/history?game=celeste&region=USA']) {
      const { res, f } = await call(path);
      expect(res.status, path).toBe(400);
      expect(f).not.toHaveBeenCalled();
    }
  });

  it('/api/lows devuelve los mínimos y acepta la barra final', async () => {
    const { res } = await call('/api/lows/?region=US', [lowRow()]);
    expect(res.status).toBe(200);
    expect(((await res.json()) as LowsPayload).lows).toHaveLength(1);
  });

  it('solo GET/HEAD y solo las rutas conocidas', async () => {
    expect((await call('/api/history?game=celeste', [], 'POST')).res.status).toBe(405);
    expect((await call('/api/otra')).res.status).toBe(404);
  });
});
