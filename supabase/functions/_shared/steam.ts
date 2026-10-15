// Adaptador de la tienda de Steam: lee el precio de cada juego del catálogo en la tienda de EE. UU. (USD).
//
// Usa el endpoint público que alimenta la propia tienda de Steam: `store.steampowered.com/api/appdetails`.
// OJO: no está documentado oficialmente, puede cambiar sin aviso y tiene un límite de peticiones (unas 200 cada 5 min).
// Por eso: una sola petición por lote de juegos, reintentos con espera si Steam limita (429/403) y, ante cualquier
// respuesta rara, NO se toca ninguna oferta (el motor deja que envejezcan hasta "no verificada").
//
// Qué devuelve para cada juego:
//   · con precio       → precio actual y, si hay descuento, el precio anterior (el descuento lo calcula el motor);
//   · sin precio       → si el juego no es de pago (gratis para jugar) y Steam lo marca `is_free`, precio 0;
//   · no disponible o respuesta incompleta → nada (la oferta existente se queda como está).
// La fecha de fin de la oferta NO la publica Steam: el motor conserva la conocida mientras el precio no cambie.
import { isTransientStatus, parseRetryAfter } from './backoff.ts';
import { PermanentError, TransientError, type Adapter, type AdapterContext, type GameRef, type OfferRecord } from './types.ts';

export const STEAM_STORE_ID = 'steam';
const ENDPOINT = 'https://store.steampowered.com/api/appdetails';
const REGION = 'US';
const CURRENCY = 'USD';
/** Juegos por petición. Steam solo admite varios a la vez con `filters=price_overview`. */
export const BATCH_SIZE = 50;
const TIMEOUT_MS = 10_000;

const isCents = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0;
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

async function getJson(ctx: AdapterContext, url: string): Promise<unknown> {
  // Separado de `ctx` a propósito: llamar a `fetch` como método de otro objeto falla en Cloudflare ("Illegal invocation").
  const doFetch = ctx.fetch;
  let res: Response;
  try {
    res = await doFetch(url, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (e) {
    throw new TransientError(`Steam: no se pudo conectar (${message(e)})`);
  }
  // Steam limita las peticiones con 429 y, a veces, con 403: ambos se tratan como pasajeros.
  if (res.status === 403 || isTransientStatus(res.status)) {
    throw new TransientError(`Steam respondió ${res.status}`, res.status, parseRetryAfter(res.headers.get('retry-after'), ctx.now));
  }
  if (!res.ok) throw new PermanentError(`Steam respondió ${res.status}`, res.status);
  try {
    return await res.json();
  } catch {
    throw new TransientError('Steam devolvió una respuesta que no es JSON');
  }
}

const urlFor = (ids: number[], filters: 'price_overview' | 'basic') =>
  `${ENDPOINT}?appids=${ids.join(',')}&cc=${REGION.toLowerCase()}&l=english&filters=${filters}`;

export type PriceRead =
  | { kind: 'price'; finalCents: number; initialCents: number | null }
  | { kind: 'no-price' } // existe pero sin precio: gratis para jugar, aún sin salir, o retirado
  | { kind: 'skip'; reason: string }; // no se puede confiar en la respuesta

/** Interpreta la entrada de un juego en la respuesta de `filters=price_overview`. */
export function readPriceOverview(entry: unknown): PriceRead {
  if (!isRecord(entry)) return { kind: 'skip', reason: 'sin entrada en la respuesta' };
  if (entry.success !== true) return { kind: 'skip', reason: 'Steam no devolvió datos (success=false)' };
  // Sin precio, Steam devuelve `data: []` (una lista vacía) en lugar de un objeto.
  if (!isRecord(entry.data) || entry.data.price_overview === undefined) return { kind: 'no-price' };
  const p = entry.data.price_overview;
  if (!isRecord(p)) return { kind: 'skip', reason: 'price_overview inesperado' };
  if (p.currency !== CURRENCY) return { kind: 'skip', reason: `moneda inesperada (${String(p.currency)})` };
  if (!isCents(p.final)) return { kind: 'skip', reason: `precio final inválido (${String(p.final)})` };
  const initial = isCents(p.initial) && p.initial > p.final ? p.initial : null;
  return { kind: 'price', finalCents: p.final, initialCents: initial };
}

/** ¿Steam marca este juego como gratis? Solo `true` cuenta: ante la duda, no se publica un precio 0. */
export function readIsFree(json: unknown, appId: number): boolean {
  if (!isRecord(json)) return false;
  const entry = json[String(appId)];
  return isRecord(entry) && entry.success === true && isRecord(entry.data) && entry.data.is_free === true;
}

const chunk = <T>(items: T[], size: number): T[][] => Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, (i + 1) * size));
const storeUrl = (appId: number) => `https://store.steampowered.com/app/${appId}/`;

export const steamStoreAdapter: Adapter = {
  async fetchOffers(ctx) {
    const games: GameRef[] = ctx.games ?? [];
    if (!games.length) return [];
    const records: OfferRecord[] = [];
    const maybeFree: GameRef[] = [];

    for (const batch of chunk(games, BATCH_SIZE)) {
      const json = await getJson(ctx, urlFor(batch.map((g) => g.steamAppId), 'price_overview'));
      if (!isRecord(json)) throw new TransientError('Steam devolvió una respuesta inesperada');
      for (const game of batch) {
        const read = readPriceOverview(json[String(game.steamAppId)]);
        if (read.kind === 'price') {
          records.push({
            steamAppId: game.steamAppId, storeId: STEAM_STORE_ID, region: REGION, currency: CURRENCY,
            priceCents: read.finalCents, oldPriceCents: read.initialCents, url: storeUrl(game.steamAppId),
          });
        } else if (read.kind === 'no-price' && game.kind !== 'deal') {
          maybeFree.push(game); // un juego de pago sin precio (retirado, sin salir) no se publica
        }
      }
    }

    // Los gratis no traen precio: se confirma con `is_free`, de uno en uno (son pocos).
    for (const game of maybeFree) {
      const json = await getJson(ctx, urlFor([game.steamAppId], 'basic'));
      if (readIsFree(json, game.steamAppId)) {
        records.push({
          steamAppId: game.steamAppId, storeId: STEAM_STORE_ID, region: REGION, currency: CURRENCY,
          priceCents: 0, oldPriceCents: null, url: storeUrl(game.steamAppId),
        });
      }
    }
    return records;
  },
};
