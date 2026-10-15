// API pública de precios por Steam App ID: para hasta 100 juegos a la vez devuelve el mejor precio actual en las tiendas
// oficiales y el mínimo que LowKey ha registrado. Es de solo lectura y no necesita clave: usa los mismos datos públicos que la web.
//
//   GET /api/prices?ids=504230,291550&region=US
//   → { success: true, generatedAt, region, data: { "504230": { title, url, prices: { … } } | null } }
//
// Diseño:
//  · un id que no está en el catálogo devuelve null (no un error);
//  · los importes son cadenas en unidades de la moneda ("4.99") y null cuando no hay dato;
//  · "recorded" es el mínimo que LowKey ha visto desde que vigila el juego (`trackedSince`): no es el mínimo de toda la historia;
//  · se cachea el ÍNDICE COMPLETO de un país (3 consultas a Supabase, pidan 1 o 100 ids) y cada petición solo lo filtra.
import { verdictFor } from './history';
import { fetchLows, type LowDto } from './history-api';
import { fetchOffers, fetchRows, serveCached, type CacheLike, type FetchRowsOptions, type OfferDto } from './offers-api';

export const MAX_IDS = 100;
const MAX_STEAM_ID = 2_147_483_647;
const MAX_RAW_LENGTH = 3000;
const CURRENCY = 'USD';
export const PRICES_UNAVAILABLE = 'Los precios no están disponibles ahora mismo';

export interface GameRow {
  steamAppId: number;
  slug: string;
  title: string;
}

/** Todo lo que se sabe de un juego en un país: su ficha, sus ofertas vigentes en dólares y su mínimo registrado. */
export interface PriceIndexEntry {
  game: GameRow;
  offers: OfferDto[];
  low: LowDto | null;
}

export interface PricesDto {
  currency: string;
  /** Precio más bajo ahora mismo entre las tiendas oficiales. */
  currentRetail: string | null;
  /** Precio antes del descuento, si lo hay. */
  regularRetail: string | null;
  discount: number | null;
  currentStore: string | null;
  checkedAt: string | null;
  /** true si la oferta lleva demasiado sin verificarse. */
  stale: boolean | null;
  /** Mínimo que LowKey ha registrado (no es el mínimo histórico de la tienda). */
  recordedLowRetail: string | null;
  recordedLowStore: string | null;
  recordedLowAt: string | null;
  recordedHighRetail: string | null;
  /** Desde cuándo vigila LowKey este juego. */
  trackedSince: string | null;
  /** true si hoy está en su mínimo registrado; null si el precio nunca ha cambiado (no hay con qué comparar). */
  isRecordedLow: boolean | null;
}

export interface GamePricesDto {
  title: string;
  url: string;
  prices: PricesDto;
}

export interface PricesPayload {
  success: true;
  generatedAt: string;
  region: string;
  data: Record<string, GamePricesDto | null>;
}

export type ParsedIds = { ok: true; ids: number[] } | { ok: false; message: string };

/** Lee `ids=1,2,3`: números enteros positivos, sin repetir, hasta 100. Los huecos entre comas se ignoran. */
export function parseIds(raw: string | null): ParsedIds {
  const needed = 'ids es obligatorio: Steam App ID separados por comas (por ejemplo 504230,291550)';
  if (raw === null || raw.trim() === '') return { ok: false, message: needed };
  if (raw.length > MAX_RAW_LENGTH) return { ok: false, message: `ids es demasiado largo (máximo ${MAX_IDS} ids)` };
  const seen = new Set<number>();
  for (const part of raw.split(',')) {
    const p = part.trim();
    if (p === '') continue;
    if (!/^\d{1,10}$/.test(p) || Number(p) < 1 || Number(p) > MAX_STEAM_ID) return { ok: false, message: `"${p.slice(0, 20)}" no es un Steam App ID válido` };
    seen.add(Number(p));
  }
  if (seen.size === 0) return { ok: false, message: needed };
  if (seen.size > MAX_IDS) return { ok: false, message: `máximo ${MAX_IDS} ids por petición` };
  return { ok: true, ids: [...seen] };
}

const isInt = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n);

export function toGameRow(row: unknown): GameRow | null {
  if (typeof row !== 'object' || row === null) return null;
  const r = row as Record<string, unknown>;
  if (typeof r.slug !== 'string' || typeof r.title !== 'string' || !isInt(r.steam_app_id) || r.steam_app_id < 1) return null;
  return { steamAppId: r.steam_app_id, slug: r.slug, title: r.title };
}

export async function fetchGames(o: FetchRowsOptions): Promise<GameRow[]> {
  const rows = await fetchRows(o, 'games?select=slug,title,steam_app_id&order=steam_app_id.asc&limit=1000');
  return rows.map(toGameRow).filter((g): g is GameRow => g !== null);
}

/** Junta fichas, ofertas y mínimos de un país con 3 consultas en paralelo. La seguridad por filas (RLS) decide qué se ve. */
export async function loadPriceIndex(o: FetchRowsOptions & { region: string }): Promise<PriceIndexEntry[]> {
  const [games, offers, lows] = await Promise.all([fetchGames(o), fetchOffers(o), fetchLows(o)]);
  const bySlug = new Map<string, OfferDto[]>();
  for (const offer of offers) {
    if (offer.currency === CURRENCY) bySlug.set(offer.game, [...(bySlug.get(offer.game) ?? []), offer]);
  }
  const lowBySlug = new Map(lows.map((l) => [l.game, l]));
  return games.map((game) => ({ game, offers: bySlug.get(game.slug) ?? [], low: lowBySlug.get(game.slug) ?? null }));
}

/** Centavos enteros → "4.99". */
const money = (cents: number) => (cents / 100).toFixed(2);

/** Precios de un juego. Entre las ofertas verificadas elige la más barata; si todas están viejas, usa la más barata y lo avisa. */
export function pricesFor(e: PriceIndexEntry): PricesDto {
  const fresh = e.offers.filter((o) => !o.isStale);
  const pool = fresh.length ? fresh : e.offers;
  const best = pool.reduce<OfferDto | null>((a, o) => (a === null || o.priceCents < a.priceCents ? o : a), null);
  const verdict = best && e.low ? verdictFor(best.priceCents, e.low) : 'unknown';
  return {
    currency: CURRENCY,
    currentRetail: best ? money(best.priceCents) : null,
    regularRetail: best?.oldPriceCents != null ? money(best.oldPriceCents) : null,
    discount: best?.discount ?? null,
    currentStore: best?.store ?? null,
    checkedAt: best?.checkedAt ?? null,
    stale: best ? best.isStale : null,
    recordedLowRetail: e.low ? money(e.low.lowCents) : null,
    recordedLowStore: e.low?.store ?? null,
    recordedLowAt: e.low?.lowAt ?? null,
    recordedHighRetail: e.low ? money(e.low.highCents) : null,
    trackedSince: e.low?.trackedSince ?? null,
    isRecordedLow: verdict === 'unknown' ? null : verdict === 'low',
  };
}

/** `data` de la respuesta: una entrada por id pedido, null si LowKey no tiene ese juego. */
export function buildData(index: PriceIndexEntry[], ids: number[], origin: string): Record<string, GamePricesDto | null> {
  const byId = new Map(index.map((e) => [e.game.steamAppId, e]));
  return Object.fromEntries(
    ids.map((id) => {
      const e = byId.get(id);
      return [String(id), e ? { title: e.game.title, url: `${origin}/juego/${e.game.slug}/`, prices: pricesFor(e) } : null];
    }),
  );
}

const CORS = { 'access-control-allow-origin': '*' };

/** Error con la forma `{ success: false, data: { message, code } }`. */
export function pricesError(status: number, message: string): Response {
  return new Response(JSON.stringify({ success: false, data: { message, code: status } }), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...CORS },
  });
}

export interface ServePricesDeps {
  cache: CacheLike;
  loadIndex: (region: string) => Promise<PriceIndexEntry[]>;
  now: () => number;
  waitUntil: (p: Promise<unknown>) => void;
}

interface CachedIndex {
  generatedAt: string;
  entries: PriceIndexEntry[];
}

export async function servePrices(ids: number[], region: string, origin: string, d: ServePricesDeps): Promise<Response> {
  // Se cachea el índice del país, no cada combinación de ids: así no se fragmenta la caché ni crece la carga sobre Supabase.
  const res = await serveCached<PriceIndexEntry[]>(`https://lowkey.cache/api/prices-index/${region}`, {
    cache: d.cache,
    load: () => d.loadIndex(region),
    toPayload: (entries, generatedAt): CachedIndex => ({ generatedAt, entries }),
    now: d.now,
    waitUntil: d.waitUntil,
    unavailableMessage: PRICES_UNAVAILABLE,
  });
  if (!res.ok) {
    let message = 'Error interno';
    try {
      const body = (await res.json()) as { error?: unknown };
      if (typeof body.error === 'string') message = body.error;
    } catch {
      /* se deja el mensaje genérico */
    }
    return pricesError(res.status, message);
  }

  const cached = (await res.json()) as CachedIndex;
  if (!Array.isArray(cached.entries)) return pricesError(503, PRICES_UNAVAILABLE);
  const payload: PricesPayload = { success: true, generatedAt: cached.generatedAt, region, data: buildData(cached.entries, ids, origin) };
  const headers = new Headers({ 'content-type': 'application/json; charset=utf-8', ...CORS });
  for (const h of ['cache-control', 'x-lowkey-cache', 'x-generated-at']) {
    const v = res.headers.get(h);
    if (v) headers.set(h, v);
  }
  return new Response(JSON.stringify(payload), { status: 200, headers });
}
