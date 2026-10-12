// Cloudflare Worker de LowKey. Sirve:
//   · GET /api/offers?region=US  → ofertas vigentes con caché en el borde (lógica en src/lib/offers-api.ts)
//   · todo lo demás              → el sitio estático de la carpeta out/ (binding ASSETS)
// Solo usa la clave PÚBLICA de Supabase (variables en wrangler.toml); la clave secreta de servicio no existe aquí.
import { errorResponse, fetchOffers, parseRegion, serveOffers, type CacheLike } from '../src/lib/offers-api';

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  SUPABASE_URL: string;
  SUPABASE_PUBLISHABLE_KEY: string;
}

interface Ctx {
  waitUntil(promise: Promise<unknown>): void;
}

export async function handleApi(request: Request, env: Env, ctx: Ctx, cache: CacheLike, now: () => number = Date.now): Promise<Response> {
  const { pathname, searchParams } = new URL(request.url);
  if (pathname.replace(/\/+$/, '') !== '/api/offers') return errorResponse(404, 'No encontrado');
  if (request.method !== 'GET' && request.method !== 'HEAD') return errorResponse(405, 'Método no permitido');

  const region = parseRegion(searchParams.get('region'));
  if (!region) return errorResponse(400, 'region debe ser un código de país de 2 letras (por ejemplo US)');
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) return errorResponse(500, 'La API no está configurada');

  return serveOffers(region, {
    cache,
    fetchOffers: (r) => fetchOffers({ supabaseUrl: env.SUPABASE_URL, key: env.SUPABASE_PUBLISHABLE_KEY, region: r, fetch }),
    now,
    waitUntil: (p) => ctx.waitUntil(p),
  });
}

export default {
  async fetch(request: Request, env: Env, ctx: Ctx): Promise<Response> {
    if (new URL(request.url).pathname.startsWith('/api/')) {
      return handleApi(request, env, ctx, (caches as unknown as { default: CacheLike }).default);
    }
    return env.ASSETS.fetch(request);
  },
};
