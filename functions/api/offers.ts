// Cloudflare Pages Function: GET /api/offers?region=US
// Sirve las ofertas vigentes con caché en el borde. Solo usa la clave PÚBLICA de Supabase (variables en wrangler.toml);
// la clave de servicio no existe en este proyecto web y nunca debe añadirse aquí. La lógica está en src/lib/offers-api.ts.
import { errorResponse, fetchOffers, parseRegion, serveOffers, type CacheLike } from '../../src/lib/offers-api';

interface Env {
  SUPABASE_URL: string;
  SUPABASE_PUBLISHABLE_KEY: string;
}

interface Context {
  request: Request;
  env: Env;
  waitUntil(promise: Promise<unknown>): void;
}

export const onRequestGet = async ({ request, env, waitUntil }: Context): Promise<Response> => {
  const region = parseRegion(new URL(request.url).searchParams.get('region'));
  if (!region) return errorResponse(400, 'region debe ser un código de país de 2 letras (por ejemplo US)');
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) return errorResponse(500, 'La API no está configurada');

  const cache = (caches as unknown as { default: CacheLike }).default;
  return serveOffers(region, {
    cache,
    fetchOffers: (r) => fetchOffers({ supabaseUrl: env.SUPABASE_URL, key: env.SUPABASE_PUBLISHABLE_KEY, region: r, fetch }),
    now: Date.now,
    waitUntil,
  });
};

/** Cualquier otro método devuelve 405. */
export const onRequest = async (): Promise<Response> => errorResponse(405, 'Método no permitido');
