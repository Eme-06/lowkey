// Pruebas de la API pública de ofertas: validación, llamada a Supabase, caché del borde y seguridad de claves.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import {
  OFFERS_STALE_IF_ERROR_MS,
  OFFERS_SWR_MS,
  OFFERS_TTL_MS,
  UpstreamError,
  fetchOffers,
  parseRegion,
  serveOffers,
  toDto,
  type CacheLike,
  type OfferDto,
  type OffersPayload,
} from '@/lib/offers-api';
import worker, { handleApi } from '../../../worker/index';

const row = (over: Record<string, unknown> = {}) => ({
  game_slug: 'celeste', store_id: 'steam', region: 'US', currency: 'USD', price_cents: 499, old_price_cents: 1999, discount: 75,
  regional: null, valid_until: '2026-10-24T17:00:00+00:00', checked_at: '2026-10-11T22:10:00+00:00',
  url: 'https://store.steampowered.com/app/504230/', affiliate_url: null, is_stale: false, ...over,
});

describe('parseRegion', () => {
  it('usa EE. UU. por defecto y normaliza a mayúsculas', () => {
    expect(parseRegion(null)).toBe('US');
    expect(parseRegion('')).toBe('US');
    expect(parseRegion('do')).toBe('DO');
  });
  it('rechaza lo que no sea un código de 2 letras', () => {
    for (const bad of ['USA', 'U', '1S', 'US;drop', '../x', 'U S']) expect(parseRegion(bad), bad).toBeNull();
  });
});

describe('toDto', () => {
  it('convierte una fila válida al formato público', () => {
    expect(toDto(row())).toEqual<OfferDto>({
      game: 'celeste', store: 'steam', region: 'US', currency: 'USD', priceCents: 499, oldPriceCents: 1999, discount: 75, regional: null,
      validUntil: '2026-10-24T17:00:00+00:00', checkedAt: '2026-10-11T22:10:00.000Z', url: 'https://store.steampowered.com/app/504230/',
      affiliateUrl: null, isStale: false,
    });
  });

  it('descarta filas con forma inesperada', () => {
    for (const bad of [null, 'x', 5, {}, row({ price_cents: 4.5 }), row({ price_cents: -1 }), row({ price_cents: '499' }), row({ url: 'http://x.com/' }),
      row({ game_slug: 7 }), row({ checked_at: 'ayer' }), row({ region: null })]) {
      expect(toDto(bad), JSON.stringify(bad)).toBeNull();
    }
  });

  it('el descuento solo se muestra con un precio anterior válido', () => {
    expect(toDto(row({ old_price_cents: null }))).toMatchObject({ oldPriceCents: null, discount: null });
    expect(toDto(row({ old_price_cents: 499 }))).toMatchObject({ oldPriceCents: null, discount: null });
    expect(toDto(row({ discount: 150 }))).toMatchObject({ discount: null });
  });

  it('filtra precios regionales inválidos y respeta la marca de no verificada y el enlace de afiliado', () => {
    expect(toDto(row({ regional: { MXN: 8900, COP: 1.5, ARS: -3 } }))?.regional).toEqual({ MXN: 8900 });
    expect(toDto(row({ regional: { MXN: 0 } }))?.regional).toBeNull();
    expect(toDto(row({ is_stale: true }))?.isStale).toBe(true);
    expect(toDto(row({ affiliate_url: 'https://track.example.com/?a=1' }))?.affiliateUrl).toBe('https://track.example.com/?a=1');
    expect(toDto(row({ affiliate_url: 'http://malo.example.com/' }))?.affiliateUrl).toBeNull();
  });
});

describe('fetchOffers', () => {
  const opts = (f: typeof fetch) => ({ supabaseUrl: 'https://abc.supabase.co/', key: 'sb_publishable_test', region: 'US', fetch: f });
  const ok = (body: unknown, status = 200) => vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

  it('pide la vista pública del país con la clave pública y devuelve las filas válidas', async () => {
    const f = ok([row(), row({ price_cents: 'mala' }), row({ game_slug: 'terraria' })]);
    const out = await fetchOffers(opts(f));
    expect(out.map((o) => o.game)).toEqual(['celeste', 'terraria']);
    const [url, init] = (f as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/^https:\/\/abc\.supabase\.co\/rest\/v1\/offers_public\?select=/);
    expect(url).toContain('region=eq.US');
    expect(url).not.toContain('//rest');
    expect(init.headers).toMatchObject({ apikey: 'sb_publishable_test', authorization: 'Bearer sb_publishable_test' });
  });

  it('llama a fetch sin `this` (en Cloudflare, usarlo como método falla con "Illegal invocation")', async () => {
    let usedThis: unknown = 'sin llamar';
    const strict = function (this: unknown) { usedThis = this; return Promise.resolve(new Response('[]')); } as unknown as typeof fetch;
    await fetchOffers(opts(strict));
    expect(usedThis).toBeUndefined();
  });

  it('codifica el país en la URL', async () => {
    const f = ok([]);
    await fetchOffers({ ...opts(f), region: 'US&limit=0' });
    expect(((f as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [string])[0]).toContain('region=eq.US%26limit%3D0');
  });

  it('convierte los fallos del origen en UpstreamError', async () => {
    await expect(fetchOffers(opts(ok({ message: 'no' }, 500)))).rejects.toMatchObject({ name: 'UpstreamError', status: 500 });
    await expect(fetchOffers(opts(ok({ message: 'no' }, 401)))).rejects.toBeInstanceOf(UpstreamError);
    await expect(fetchOffers(opts(ok({ no: 'es lista' })))).rejects.toThrow(/inesperada/);
    await expect(fetchOffers(opts((async () => new Response('<html>', { status: 200 })) as unknown as typeof fetch))).rejects.toThrow(/no válida/);
    await expect(fetchOffers(opts((async () => { throw new TypeError('fetch failed'); }) as unknown as typeof fetch))).rejects.toThrow(/No se pudo contactar/);
  });
});

describe('serveOffers (caché del borde)', () => {
  /** Caché en memoria que imita la Cache API: devuelve copias independientes. */
  function fakeCache() {
    const m = new Map<string, Response>();
    const cache: CacheLike & { puts: number; map: Map<string, Response> } = {
      puts: 0,
      map: m,
      match: async (r) => m.get(r.url)?.clone(),
      put: async (r, res) => { cache.puts++; m.set(r.url, res.clone()); },
    };
    return cache;
  }
  const dto = (price: number): OfferDto => toDto(row({ price_cents: price, old_price_cents: null, discount: null }))!;
  function setup(prices: number[] = [499]) {
    const cache = fakeCache();
    let clock = Date.parse('2026-10-12T15:00:00Z');
    let i = 0;
    const calls = { n: 0 };
    const waits: Promise<unknown>[] = [];
    let failing = false;
    const deps = {
      cache,
      now: () => clock,
      waitUntil: (p: Promise<unknown>) => void waits.push(p),
      fetchOffers: vi.fn(async (_region: string) => { calls.n++; if (failing) throw new UpstreamError('caído', 503); return [dto(prices[Math.min(i++, prices.length - 1)])]; }),
    };
    return { cache, deps, calls, waits, advance: (ms: number) => { clock += ms; }, fail: (v: boolean) => { failing = v; } };
  }
  const body = async (r: Response) => (await r.json()) as OffersPayload;

  it('la primera petición va al origen (MISS), guarda la copia y envía las cabeceras de caché', async () => {
    const s = setup();
    const r = await serveOffers('US', s.deps);
    expect(r.status).toBe(200);
    expect(r.headers.get('x-lowkey-cache')).toBe('MISS');
    expect(r.headers.get('cache-control')).toBe('public, max-age=60, s-maxage=600, stale-while-revalidate=3600, stale-if-error=86400');
    expect(r.headers.get('content-type')).toContain('application/json');
    const p = await body(r);
    expect(p).toMatchObject({ region: 'US', generatedAt: '2026-10-12T15:00:00.000Z' });
    expect(p.offers).toEqual([expect.objectContaining({ game: 'celeste', priceCents: 499 })]);
    expect(s.calls.n).toBe(1);
    expect(s.cache.puts).toBe(1);
  });

  it('dentro de los 10 minutos sirve la copia (HIT) sin tocar el origen', async () => {
    const s = setup();
    await serveOffers('US', s.deps);
    s.advance(OFFERS_TTL_MS - 1000);
    const r = await serveOffers('US', s.deps);
    expect(r.headers.get('x-lowkey-cache')).toBe('HIT');
    expect(s.calls.n).toBe(1);
  });

  it('pasados los 10 minutos sirve la copia vieja al instante y refresca en segundo plano', async () => {
    const s = setup([499, 399]);
    await serveOffers('US', s.deps);
    s.advance(OFFERS_TTL_MS + 1000);
    const r = await serveOffers('US', s.deps);
    expect(r.headers.get('x-lowkey-cache')).toBe('STALE');
    expect((await body(r)).offers[0].priceCents).toBe(499); // todavía la vieja
    await Promise.all(s.waits);
    expect(s.calls.n).toBe(2);
    const next = await serveOffers('US', s.deps);
    expect(next.headers.get('x-lowkey-cache')).toBe('HIT');
    expect((await body(next)).offers[0].priceCents).toBe(399); // ya la nueva
  });

  it('si el refresco en segundo plano falla, la copia vieja sigue sirviéndose', async () => {
    const s = setup();
    await serveOffers('US', s.deps);
    s.advance(OFFERS_TTL_MS + 1000);
    s.fail(true);
    const r = await serveOffers('US', s.deps);
    await Promise.all(s.waits);
    expect(r.status).toBe(200);
    expect(r.headers.get('x-lowkey-cache')).toBe('STALE');
  });

  it('pasada la ventana de revalidación, refresca antes de responder (MISS)', async () => {
    const s = setup([499, 299]);
    await serveOffers('US', s.deps);
    s.advance(OFFERS_TTL_MS + OFFERS_SWR_MS + 1000);
    const r = await serveOffers('US', s.deps);
    expect(r.headers.get('x-lowkey-cache')).toBe('MISS');
    expect((await body(r)).offers[0].priceCents).toBe(299);
  });

  it('si el origen cae, sigue sirviendo la última copia buena hasta 24 h, con caché corta', async () => {
    const s = setup();
    await serveOffers('US', s.deps);
    s.advance(OFFERS_TTL_MS + OFFERS_SWR_MS + 1000);
    s.fail(true);
    const r = await serveOffers('US', s.deps);
    expect(r.status).toBe(200);
    expect(r.headers.get('x-lowkey-cache')).toBe('STALE');
    expect(r.headers.get('cache-control')).toBe('public, max-age=30');
    expect((await body(r)).offers[0].priceCents).toBe(499);
  });

  it('si el origen cae y no hay copia (o es de más de 24 h), responde 503 sin cachear', async () => {
    const none = setup();
    none.fail(true);
    const a = await serveOffers('US', none.deps);
    expect(a.status).toBe(503);
    expect(a.headers.get('cache-control')).toBe('no-store');
    expect((await a.json()) as { error: string }).toEqual({ error: 'Las ofertas no están disponibles ahora mismo' });

    const old = setup();
    await serveOffers('US', old.deps);
    old.advance(OFFERS_STALE_IF_ERROR_MS + 1000);
    old.fail(true);
    expect((await serveOffers('US', old.deps)).status).toBe(503);
  });

  it('no filtra detalles internos del error', async () => {
    const s = setup();
    s.deps.fetchOffers.mockRejectedValueOnce(new Error('postgres://user:clave@host/db'));
    const r = await serveOffers('US', s.deps);
    expect(r.status).toBe(503);
    expect(await r.text()).not.toContain('postgres');
  });

  it('cada país tiene su propia copia', async () => {
    const s = setup();
    await serveOffers('US', s.deps);
    const r = await serveOffers('DO', s.deps);
    expect(r.headers.get('x-lowkey-cache')).toBe('MISS');
    expect(s.calls.n).toBe(2);
    expect([...s.cache.map.keys()].sort()).toEqual(['https://lowkey.cache/api/offers/DO', 'https://lowkey.cache/api/offers/US']);
  });

  it('una copia con la marca de tiempo dañada se trata como ausente', async () => {
    const s = setup();
    s.cache.map.set('https://lowkey.cache/api/offers/US', new Response('{"offers":[]}', { headers: { 'x-generated-at': 'basura' } }));
    const r = await serveOffers('US', s.deps);
    expect(r.headers.get('x-lowkey-cache')).toBe('MISS');
  });
});

describe('seguridad de claves', () => {
  const root = join(import.meta.dirname, '..', '..', '..');
  const files = (dir: string): string[] =>
    readdirSync(join(root, dir), { recursive: true })
      .map((f) => join(dir, String(f)))
      .filter((f) => statSync(join(root, f)).isFile() && !/__tests__|\.(jpg|png|webp|ico)$/.test(f));
  const webFiles = [...files('src'), ...files('worker'), ...files('public'), 'wrangler.toml'];

  it('el código web no menciona ni contiene la clave de servicio', () => {
    for (const f of webFiles) {
      const text = readFileSync(join(root, f), 'utf8');
      expect(text, f).not.toMatch(/service[_-]?role/i);
      expect(text, f).not.toMatch(/sb_secret_/);
    }
  });

  it('ningún JWT del código web tiene el rol service_role', () => {
    for (const f of webFiles) {
      for (const jwt of readFileSync(join(root, f), 'utf8').match(/eyJ[\w-]+\.[\w-]+\.[\w-]+/g) ?? []) {
        const payload = JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString('utf8')) as { role?: string };
        expect(payload.role, f).not.toBe('service_role');
      }
    }
  });

  it('wrangler.toml solo trae la clave pública y apunta al proyecto de LowKey', () => {
    const t = readFileSync(join(root, 'wrangler.toml'), 'utf8');
    expect(t).toMatch(/SUPABASE_PUBLISHABLE_KEY = "sb_publishable_/);
    expect(t).toMatch(/SUPABASE_URL = "https:\/\/[a-z0-9]+\.supabase\.co"/);
  });

  it('el Worker publica la carpeta out/ y solo pasa por /api/* antes que los archivos estáticos', () => {
    const t = readFileSync(join(root, 'wrangler.toml'), 'utf8');
    expect(t).toMatch(/^main = "worker\/index\.ts"/m);
    expect(t).toMatch(/directory = "\.\/out"/);
    expect(t).toMatch(/binding = "ASSETS"/);
    expect(t).toMatch(/run_worker_first = \["\/api\/\*"\]/);
    expect(t).not.toMatch(/pages_build_output_dir/);
  });
});

describe('Worker (worker/index.ts)', () => {
  const env = { ASSETS: { fetch: async () => new Response('estatico') }, SUPABASE_URL: 'https://abc.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test' };
  const ctx = { waitUntil: () => {} };
  const cache = () => {
    const m = new Map<string, Response>();
    return { match: async (r: Request) => m.get(r.url)?.clone(), put: async (r: Request, res: Response) => void m.set(r.url, res.clone()) };
  };
  const call = (path: string, init?: RequestInit, e: typeof env = env) => handleApi(new Request(`https://lowkey.test${path}`, init), e, ctx, cache());

  it('responde la API con las ofertas del origen y las cabeceras de caché', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify([row()]), { status: 200 })));
    const r = await call('/api/offers');
    expect(r.status).toBe(200);
    expect(r.headers.get('x-lowkey-cache')).toBe('MISS');
    expect(((await r.json()) as OffersPayload).offers).toHaveLength(1);
    const barra = await call('/api/offers/?region=us');
    expect(barra.status).toBe(200);
    vi.unstubAllGlobals();
  });

  it('valida el país, el método y la ruta', async () => {
    expect((await call('/api/offers?region=USA')).status).toBe(400);
    expect((await call('/api/offers', { method: 'POST' })).status).toBe(405);
    expect((await call('/api/otra-cosa')).status).toBe(404);
  });

  it('avisa si falta la configuración pública', async () => {
    expect((await call('/api/offers', undefined, { ...env, SUPABASE_URL: '' })).status).toBe(500);
  });

  it('si Supabase falla y no hay copia, responde 503', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('x', { status: 500 })));
    expect((await call('/api/offers')).status).toBe(503);
    vi.unstubAllGlobals();
  });

  it('el resto de rutas las sirve el sitio estático', async () => {
    const res = await worker.fetch(new Request('https://lowkey.test/ofertas/'), env, ctx);
    expect(await res.text()).toBe('estatico');
  });
});
