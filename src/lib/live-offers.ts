// Ofertas "en vivo": convierte lo que devuelve /api/offers en ofertas de la web y las mezcla con el catálogo estático.
//
// Reglas:
//  · La web arranca SIEMPRE con la copia estática (primer pintado, sin parpadeo ni dependencia de la red).
//  · Si la API responde con al menos una oferta válida, manda ella: un juego sin oferta en vivo desaparece de los listados
//    (la API ya oculta lo vencido, de tiendas apagadas o sin revisar hace más de 7 días).
//  · Si la API falla o viene vacía, se queda la copia estática y se avisa de que son datos guardados.
//  · Solo se aceptan importes en USD: el resto de la web interpreta los centavos como dólares.
import { STORES } from '@/content/catalog';
import type { OfferDto } from './offers-api';
import type { Game, Offer, StoreId } from './types';

export type LiveStatus = 'loading' | 'live' | 'snapshot';

export interface LiveOffers {
  offers: OfferDto[];
  generatedAt: string;
}

const isHttps = (u: unknown): u is string => typeof u === 'string' && /^https:\/\/\S+$/.test(u);
const isInt = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n);

/** Revisa una oferta recibida de la API (no se confía en lo que llega por la red). */
export function isOfferDto(x: unknown): x is OfferDto {
  if (typeof x !== 'object' || x === null) return false;
  const o = x as Record<string, unknown>;
  return (
    typeof o.game === 'string' && typeof o.store === 'string' && typeof o.region === 'string' && typeof o.currency === 'string' &&
    isInt(o.priceCents) && o.priceCents >= 0 && (o.oldPriceCents === null || isInt(o.oldPriceCents)) &&
    (o.discount === null || isInt(o.discount)) && (o.validUntil === null || typeof o.validUntil === 'string') &&
    typeof o.checkedAt === 'string' && !Number.isNaN(Date.parse(o.checkedAt)) && isHttps(o.url) &&
    (o.affiliateUrl === null || isHttps(o.affiliateUrl)) && typeof o.isStale === 'boolean'
  );
}

/** Valida la respuesta completa. null si no es una respuesta válida de la API. */
export function parseLiveOffers(json: unknown): LiveOffers | null {
  if (typeof json !== 'object' || json === null) return null;
  const p = json as Record<string, unknown>;
  if (!Array.isArray(p.offers) || typeof p.generatedAt !== 'string' || Number.isNaN(Date.parse(p.generatedAt))) return null;
  return { generatedAt: p.generatedAt, offers: p.offers.filter(isOfferDto) };
}

/** Oferta de la API → oferta de la web. null si la tienda o la moneda no son soportadas todavía. */
export function offerFromDto(d: OfferDto): Offer | null {
  if (!(d.store in STORES) || d.currency !== 'USD') return null;
  return {
    store: d.store as StoreId,
    available: true,
    currency: 'USD',
    region: d.region,
    priceCents: d.priceCents,
    ...(d.oldPriceCents !== null && d.discount !== null ? { oldPriceCents: d.oldPriceCents, discount: d.discount } : {}),
    ...(d.regional ? { regional: d.regional } : {}),
    validUntil: d.validUntil,
    checkedAt: d.checkedAt,
    source: 'api',
    url: d.url,
    ...(d.affiliateUrl ? { affiliateUrl: d.affiliateUrl } : {}),
    stale: d.isStale,
  };
}

/** Mezcla las ofertas en vivo con el catálogo. Sin ofertas en vivo, devuelve el catálogo tal cual (copia estática). */
export function mergeLiveOffers(games: Game[], live: OfferDto[]): Game[] {
  if (!live.length) return games;
  const byGame = new Map<string, Offer[]>();
  for (const dto of live) {
    const offer = offerFromDto(dto);
    if (offer) byGame.set(dto.game, [...(byGame.get(dto.game) ?? []), offer]);
  }
  if (!byGame.size) return games; // ninguna oferta utilizable: mejor la copia estática que una web vacía
  return games.flatMap((g) => {
    const offers = byGame.get(g.slug);
    return offers?.length ? [{ ...g, offers }] : [];
  });
}

/** Pide las ofertas a la API de LowKey. null ante cualquier fallo (el llamador usa la copia estática). */
export async function fetchLiveOffers(opts: { fetch?: typeof fetch; timeoutMs?: number; url?: string } = {}): Promise<LiveOffers | null> {
  // Separado de `opts`: en el navegador y en Cloudflare, llamar a fetch como método de otro objeto falla ("Illegal invocation").
  const doFetch = opts.fetch ?? fetch;
  try {
    const res = await doFetch(opts.url ?? '/api/offers?region=US', { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(opts.timeoutMs ?? 6000) });
    if (!res.ok) return null;
    const type = res.headers.get('content-type') ?? '';
    if (!type.includes('json')) return null; // p. ej. una página 404 en HTML
    return parseLiveOffers(await res.json());
  } catch {
    return null;
  }
}
