// API pública del historial de precios. Lee `price_history` y la vista `price_lows` de Supabase con la clave PÚBLICA
// y las sirve con la misma caché de tres capas que las ofertas (ver offers-api.ts).
//
//   GET /api/history?game=<slug>&region=US → cada cambio de precio del juego (para el gráfico)
//   GET /api/lows?region=US                → el mínimo registrado de cada juego (para las etiquetas de los listados)
//
// Solo se guardan los CAMBIOS de precio (para cuidar el límite de la base de datos): un precio se mantiene hasta el siguiente punto.
// Solo dólares: es la moneda real de las tiendas verificadas y la única que interpreta la web.
import { fetchRows, serveCached, type CacheLike, type FetchRowsOptions } from './offers-api';

export const HISTORY_CURRENCY = 'USD';
const MAX_POINTS = 2000;
const MAX_SLUG_LENGTH = 80;

export interface HistoryPointDto {
  store: string;
  priceCents: number;
  /** Precio anterior (tachado) que mostraba la tienda en ese momento, si había descuento. */
  oldPriceCents: number | null;
  /** ISO 8601: desde cuándo rige este precio. */
  at: string;
}

export interface HistoryPayload {
  generatedAt: string;
  game: string;
  region: string;
  /** Ordenados del más antiguo al más reciente. */
  points: HistoryPointDto[];
}

export interface LowDto {
  game: string;
  /** Tienda donde se registró el mínimo. */
  store: string;
  lowCents: number;
  /** La última vez que el precio bajó a ese mínimo. */
  lowAt: string;
  /** Precio más alto registrado: si es igual al mínimo, el precio nunca ha cambiado. */
  highCents: number;
  /** Desde cuándo se vigila este juego. */
  trackedSince: string;
}

export interface LowsPayload {
  generatedAt: string;
  region: string;
  lows: LowDto[];
}

const isInt = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n);
const isDate = (v: unknown): v is string => typeof v === 'string' && !Number.isNaN(Date.parse(v));
const iso = (v: string) => new Date(v).toISOString();

/** Slug de juego válido (minúsculas, números y guiones). null si no lo es: evita meter basura en la consulta y en la caché. */
export function parseGameSlug(raw: string | null): string | null {
  if (raw == null || raw.length === 0 || raw.length > MAX_SLUG_LENGTH) return null;
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(raw) ? raw : null;
}

export function toPointDto(row: unknown): HistoryPointDto | null {
  if (typeof row !== 'object' || row === null) return null;
  const r = row as Record<string, unknown>;
  if (typeof r.store_id !== 'string' || !isInt(r.price_cents) || r.price_cents < 0 || !isDate(r.recorded_at)) return null;
  const old = isInt(r.old_price_cents) && r.old_price_cents > r.price_cents ? r.old_price_cents : null;
  return { store: r.store_id, priceCents: r.price_cents, oldPriceCents: old, at: iso(r.recorded_at) };
}

export function toLowDto(row: unknown): LowDto | null {
  if (typeof row !== 'object' || row === null) return null;
  const r = row as Record<string, unknown>;
  if (typeof r.game_slug !== 'string' || typeof r.store_id !== 'string') return null;
  if (!isInt(r.low_cents) || r.low_cents < 0 || !isInt(r.high_cents) || r.high_cents < r.low_cents) return null;
  if (!isDate(r.low_at) || !isDate(r.tracked_since)) return null;
  return { game: r.game_slug, store: r.store_id, lowCents: r.low_cents, lowAt: iso(r.low_at), highCents: r.high_cents, trackedSince: iso(r.tracked_since) };
}

export interface FetchHistoryOptions extends FetchRowsOptions {
  game: string;
  region: string;
}

export async function fetchHistory(o: FetchHistoryOptions): Promise<HistoryPointDto[]> {
  const q = `game_slug=eq.${encodeURIComponent(o.game)}&region=eq.${encodeURIComponent(o.region)}&currency=eq.${HISTORY_CURRENCY}`;
  const rows = await fetchRows(o, `price_history?select=store_id,price_cents,old_price_cents,recorded_at&${q}&order=recorded_at.asc&limit=${MAX_POINTS}`);
  return rows.map(toPointDto).filter((p): p is HistoryPointDto => p !== null);
}

export async function fetchLows(o: FetchRowsOptions & { region: string }): Promise<LowDto[]> {
  const q = `region=eq.${encodeURIComponent(o.region)}&currency=eq.${HISTORY_CURRENCY}`;
  const rows = await fetchRows(o, `price_lows?select=game_slug,store_id,low_cents,low_at,high_cents,tracked_since&${q}&order=game_slug.asc&limit=1000`);
  return rows.map(toLowDto).filter((l): l is LowDto => l !== null);
}

export interface ServeHistoryDeps {
  cache: CacheLike;
  fetchHistory: (game: string, region: string) => Promise<HistoryPointDto[]>;
  now: () => number;
  waitUntil: (p: Promise<unknown>) => void;
}

export function serveHistory(game: string, region: string, d: ServeHistoryDeps): Promise<Response> {
  return serveCached<HistoryPointDto[]>(`https://lowkey.cache/api/history/${region}/${game}`, {
    cache: d.cache,
    load: () => d.fetchHistory(game, region),
    toPayload: (points, generatedAt): HistoryPayload => ({ generatedAt, game, region, points }),
    now: d.now,
    waitUntil: d.waitUntil,
    unavailableMessage: 'El historial de precios no está disponible ahora mismo',
  });
}

export interface ServeLowsDeps {
  cache: CacheLike;
  fetchLows: (region: string) => Promise<LowDto[]>;
  now: () => number;
  waitUntil: (p: Promise<unknown>) => void;
}

export function serveLows(region: string, d: ServeLowsDeps): Promise<Response> {
  return serveCached<LowDto[]>(`https://lowkey.cache/api/lows/${region}`, {
    cache: d.cache,
    load: () => d.fetchLows(region),
    toPayload: (lows, generatedAt): LowsPayload => ({ generatedAt, region, lows }),
    now: d.now,
    waitUntil: d.waitUntil,
    unavailableMessage: 'Los mínimos de precio no están disponibles ahora mismo',
  });
}
