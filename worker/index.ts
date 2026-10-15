// Cloudflare Worker de LowKey. Sirve:
//   · GET /api/offers?region=US              → ofertas vigentes con caché en el borde (lógica en src/lib/offers-api.ts)
//   · GET /api/history?game=<slug>&region=US → cambios de precio de un juego (src/lib/history-api.ts)
//   · GET /api/lows?region=US                → mínimo registrado de cada juego (src/lib/history-api.ts)
//   · GET /api/prices?ids=1,2&region=US      → mejor precio y mínimo registrado por Steam App ID (src/lib/prices-api.ts)
//   · todo lo demás                          → el sitio estático de la carpeta out/ (binding ASSETS)
// Solo usa la clave PÚBLICA de Supabase (variables en wrangler.toml); la clave secreta de servicio no existe aquí.
import { fetchHistory, fetchLows, parseGameSlug, serveHistory, serveLows } from '../src/lib/history-api';
import { errorResponse, fetchOffers, parseRegion, serveOffers, type CacheLike } from '../src/lib/offers-api';
import { loadPriceIndex, parseIds, pricesError, servePrices } from '../src/lib/prices-api';

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  SUPABASE_URL: string;
  SUPABASE_PUBLISHABLE_KEY: string;
}

interface Ctx {
  waitUntil(promise: Promise<unknown>): void;
}

const ROUTES = ['/api/offers', '/api/history', '/api/lows', '/api/prices'];

export async function handleApi(request: Request, env: Env, ctx: Ctx, cache: CacheLike, now: () => number = Date.now): Promise<Response> {
  const { pathname, searchParams } = new URL(request.url);
  const route = pathname.replace(/\/+$/, '');
  if (!ROUTES.includes(route)) return errorResponse(404, 'No encontrado');
  if (request.method !== 'GET' && request.method !== 'HEAD') return errorResponse(405, 'Método no permitido');

  // /api/prices tiene su propia forma de error ({ success: false, data: { message, code } }), por eso se atiende aparte.
  if (route === '/api/prices') {
    const ids = parseIds(searchParams.get('ids'));
    if (!ids.ok) return pricesError(400, ids.message);
    const priceRegion = parseRegion(searchParams.get('region'));
    if (!priceRegion) return pricesError(400, 'region debe ser un código de país de 2 letras (por ejemplo US)');
    if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) return pricesError(500, 'La API no está configurada');
    // Se separa `fetch` de cualquier objeto: en Cloudflare, llamarlo como método falla con "Illegal invocation".
    const src = { supabaseUrl: env.SUPABASE_URL, key: env.SUPABASE_PUBLISHABLE_KEY, fetch };
    return servePrices(ids.ids, priceRegion, new URL(request.url).origin, {
      cache,
      now,
      waitUntil: (p) => ctx.waitUntil(p),
      loadIndex: (r) => loadPriceIndex({ ...src, region: r }),
    });
  }

  const region = parseRegion(searchParams.get('region'));
  if (!region) return errorResponse(400, 'region debe ser un código de país de 2 letras (por ejemplo US)');
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) return errorResponse(500, 'La API no está configurada');

  // Se separa `fetch` de cualquier objeto: en Cloudflare, llamarlo como método falla con "Illegal invocation".
  const source = { supabaseUrl: env.SUPABASE_URL, key: env.SUPABASE_PUBLISHABLE_KEY, fetch };
  const common = { cache, now, waitUntil: (p: Promise<unknown>) => ctx.waitUntil(p) };

  if (route === '/api/history') {
    const game = parseGameSlug(searchParams.get('game'));
    if (!game) return errorResponse(400, 'game debe ser el identificador del juego (por ejemplo celeste)');
    return serveHistory(game, region, { ...common, fetchHistory: (g, r) => fetchHistory({ ...source, game: g, region: r }) });
  }
  if (route === '/api/lows') {
    return serveLows(region, { ...common, fetchLows: (r) => fetchLows({ ...source, region: r }) });
  }
  return serveOffers(region, { ...common, fetchOffers: (r) => fetchOffers({ ...source, region: r }) });
}

export default {
  async fetch(request: Request, env: Env, ctx: Ctx): Promise<Response> {
    if (new URL(request.url).pathname.startsWith('/api/')) {
      return handleApi(request, env, ctx, (caches as unknown as { default: CacheLike }).default);
    }
    return env.ASSETS.fetch(request);
  },
};
