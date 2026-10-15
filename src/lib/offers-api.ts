// API pública de ofertas: lee la vista `offers_public` de Supabase con la clave PÚBLICA (nunca la de servicio) y la sirve
// con caché en el borde. Es lógica pura (sin tipos de Cloudflare) para poder probarla; el cableado está en functions/api/offers.ts.
//
// Caché (tres capas):
//   · hasta 10 min: se sirve la copia guardada (HIT) sin tocar Supabase;
//   · de 10 min a 1 h: se sirve la copia vieja al instante y se refresca en segundo plano (stale-while-revalidate);
//   · más de 1 h: se intenta refrescar; si Supabase falla, se sigue sirviendo la última copia buena hasta 24 h (stale-if-error).

export interface OfferDto {
  /** Slug del juego (el mismo de src/content/games.ts). */
  game: string;
  store: string;
  region: string;
  currency: string;
  priceCents: number;
  oldPriceCents: number | null;
  discount: number | null;
  /** Precios reales de la tienda en otras monedas, en centavos. */
  regional: Record<string, number> | null;
  validUntil: string | null;
  checkedAt: string;
  url: string;
  affiliateUrl: string | null;
  /** true cuando la oferta pasó su plazo de verificación ("no verificada"). */
  isStale: boolean;
}

export interface OffersPayload {
  generatedAt: string;
  region: string;
  offers: OfferDto[];
}

export const OFFERS_TTL_MS = 10 * 60_000;
export const OFFERS_SWR_MS = 60 * 60_000;
export const OFFERS_STALE_IF_ERROR_MS = 24 * 60 * 60_000;
export const DEFAULT_REGION = 'US';

/** Error del origen (Supabase). */
export class UpstreamError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message);
    this.name = 'UpstreamError';
  }
}

/** País pedido: por defecto EE. UU. Devuelve null si no es un código de 2 letras. */
export function parseRegion(raw: string | null): string | null {
  if (raw == null || raw === '') return DEFAULT_REGION;
  const r = raw.toUpperCase();
  return /^[A-Z]{2}$/.test(r) ? r : null;
}

const isInt = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n);
const isHttps = (u: unknown): u is string => typeof u === 'string' && /^https:\/\/\S+$/.test(u);
const strOrNull = (v: unknown): string | null => (typeof v === 'string' ? v : null);

/** Convierte una fila de la vista en el formato público. Descarta filas con forma inesperada (defensa en profundidad). */
export function toDto(row: unknown): OfferDto | null {
  if (typeof row !== 'object' || row === null) return null;
  const r = row as Record<string, unknown>;
  if (typeof r.game_slug !== 'string' || typeof r.store_id !== 'string') return null;
  if (typeof r.region !== 'string' || typeof r.currency !== 'string') return null;
  if (!isInt(r.price_cents) || r.price_cents < 0) return null;
  if (!isHttps(r.url)) return null;
  if (typeof r.checked_at !== 'string' || Number.isNaN(Date.parse(r.checked_at))) return null;
  const old = isInt(r.old_price_cents) && r.old_price_cents > r.price_cents ? r.old_price_cents : null;
  const regional =
    r.regional && typeof r.regional === 'object'
      ? Object.fromEntries(Object.entries(r.regional as Record<string, unknown>).filter(([, v]) => isInt(v) && v > 0)) as Record<string, number>
      : null;
  return {
    game: r.game_slug,
    store: r.store_id,
    region: r.region,
    currency: r.currency,
    priceCents: r.price_cents,
    oldPriceCents: old,
    // El descuento solo se muestra si hay un precio anterior válido.
    discount: old !== null && isInt(r.discount) && r.discount >= 1 && r.discount <= 99 ? r.discount : null,
    regional: regional && Object.keys(regional).length ? regional : null,
    validUntil: strOrNull(r.valid_until),
    checkedAt: new Date(r.checked_at).toISOString(),
    url: r.url,
    affiliateUrl: isHttps(r.affiliate_url) ? r.affiliate_url : null,
    isStale: r.is_stale === true,
  };
}

const COLUMNS = 'game_slug,store_id,region,currency,price_cents,old_price_cents,discount,regional,valid_until,checked_at,url,affiliate_url,is_stale';

export interface FetchRowsOptions {
  supabaseUrl: string;
  /** Clave pública (publishable/anon). Nunca la de servicio. */
  key: string;
  fetch: typeof fetch;
  timeoutMs?: number;
}

export interface FetchOffersOptions extends FetchRowsOptions {
  region: string;
}

/** Pide filas a la API REST de Supabase (`path` = tabla o vista + consulta, ya codificada). La seguridad por filas (RLS) decide qué se ve. */
export async function fetchRows(o: FetchRowsOptions, path: string): Promise<unknown[]> {
  const url = `${o.supabaseUrl.replace(/\/+$/, '')}/rest/v1/${path}`;
  let res: Response;
  try {
    // Se separa de `o` a propósito: en Cloudflare, llamar a `fetch` como método de un objeto falla con "Illegal invocation".
    const doFetch = o.fetch;
    res = await doFetch(url, {
      headers: { apikey: o.key, authorization: `Bearer ${o.key}`, accept: 'application/json' },
      signal: AbortSignal.timeout(o.timeoutMs ?? 8000),
    });
  } catch (e) {
    throw new UpstreamError(`No se pudo contactar con Supabase: ${e instanceof Error ? e.message : String(e)}`);
  }
  if (!res.ok) throw new UpstreamError(`Supabase respondió ${res.status}`, res.status);
  let body: unknown;
  try {
    body = await res.json();
  } catch {
    throw new UpstreamError('Respuesta de Supabase no válida');
  }
  if (!Array.isArray(body)) throw new UpstreamError('Respuesta de Supabase inesperada');
  return body;
}

/** Pide a Supabase las ofertas vigentes de un país. */
export async function fetchOffers(o: FetchOffersOptions): Promise<OfferDto[]> {
  const rows = await fetchRows(o, `offers_public?select=${COLUMNS}&region=eq.${encodeURIComponent(o.region)}&order=game_slug.asc,store_id.asc&limit=1000`);
  return rows.map(toDto).filter((d): d is OfferDto => d !== null);
}

/** Lo mínimo de la Cache API que usamos (compatible con `caches.default` de Cloudflare). */
export interface CacheLike {
  match(request: Request): Promise<Response | undefined>;
  put(request: Request, response: Response): Promise<void>;
}

export interface ServeDeps {
  cache: CacheLike;
  fetchOffers: (region: string) => Promise<OfferDto[]>;
  now: () => number;
  waitUntil: (p: Promise<unknown>) => void;
}

const CLIENT_CACHE = 'public, max-age=60, s-maxage=600, stale-while-revalidate=3600, stale-if-error=86400';

function respond(body: string, generatedAt: number, label: 'HIT' | 'MISS' | 'STALE', cacheControl = CLIENT_CACHE): Response {
  return new Response(body, {
    status: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': cacheControl,
      'x-lowkey-cache': label,
      'x-generated-at': String(generatedAt),
    },
  });
}

export function errorResponse(status: number, message: string): Response {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export interface CachedDeps<T> {
  cache: CacheLike;
  /** Pide los datos al origen (Supabase). */
  load: () => Promise<T>;
  /** Da forma a lo que se envía y se guarda. */
  toPayload: (data: T, generatedAt: string) => unknown;
  now: () => number;
  waitUntil: (p: Promise<unknown>) => void;
  /** Texto del 503 cuando el origen cae y no hay ninguna copia buena. */
  unavailableMessage: string;
}

/**
 * Sirve una respuesta JSON con la caché de tres capas descrita arriba. `cacheKey` solo debe depender de los parámetros
 * que cambian el resultado: otros parámetros de la URL no fragmentan la caché.
 */
export async function serveCached<T>(cacheKey: string, d: CachedDeps<T>): Promise<Response> {
  const key = new Request(cacheKey);

  const refresh = async (): Promise<{ body: string; at: number }> => {
    const data = await d.load();
    const at = d.now();
    const body = JSON.stringify(d.toPayload(data, new Date(at).toISOString()));
    // La copia guardada vive 25 h; la frescura se decide con x-generated-at, no con la caducidad de la caché.
    await d.cache.put(key, new Response(body, { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=90000', 'x-generated-at': String(at) } }));
    return { body, at };
  };

  const cached = await d.cache.match(key);
  let cachedBody: string | null = null;
  let cachedAt = 0;
  if (cached) {
    cachedBody = await cached.text();
    cachedAt = Number(cached.headers.get('x-generated-at'));
  }
  const age = cachedBody !== null && Number.isFinite(cachedAt) ? d.now() - cachedAt : Number.POSITIVE_INFINITY;

  if (cachedBody !== null && age < OFFERS_TTL_MS) return respond(cachedBody, cachedAt, 'HIT');

  if (cachedBody !== null && age < OFFERS_TTL_MS + OFFERS_SWR_MS) {
    d.waitUntil(refresh().catch(() => undefined)); // refresca en segundo plano; si falla, la copia sigue valiendo
    return respond(cachedBody, cachedAt, 'STALE');
  }

  try {
    const fresh = await refresh();
    return respond(fresh.body, fresh.at, 'MISS');
  } catch (e) {
    console.error('api: no se pudo refrescar', cacheKey, e instanceof Error ? `${e.name}: ${e.message}` : String(e)); // solo en el registro del servidor
    if (cachedBody !== null && age < OFFERS_STALE_IF_ERROR_MS) return respond(cachedBody, cachedAt, 'STALE', 'public, max-age=30');
    return errorResponse(503, e instanceof UpstreamError ? d.unavailableMessage : 'Error interno');
  }
}

export async function serveOffers(region: string, d: ServeDeps): Promise<Response> {
  return serveCached<OfferDto[]>(`https://lowkey.cache/api/offers/${region}`, {
    cache: d.cache,
    load: () => d.fetchOffers(region),
    toPayload: (offers, generatedAt): OffersPayload => ({ generatedAt, region, offers }),
    now: d.now,
    waitUntil: d.waitUntil,
    unavailableMessage: 'Las ofertas no están disponibles ahora mismo',
  });
}
