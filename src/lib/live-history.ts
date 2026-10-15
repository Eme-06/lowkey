// Historial "en vivo": pide /api/history y /api/lows desde el navegador y valida lo que llega (no se confía en la red).
// Si algo falla devuelve null y la web simplemente no muestra historial: nunca inventa un mínimo.
import type { HistoryPointDto, LowDto } from './history-api';

const isInt = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n);
const isDate = (v: unknown): v is string => typeof v === 'string' && !Number.isNaN(Date.parse(v));

export function isPointDto(x: unknown): x is HistoryPointDto {
  if (typeof x !== 'object' || x === null) return false;
  const p = x as Record<string, unknown>;
  return typeof p.store === 'string' && isInt(p.priceCents) && p.priceCents >= 0 && (p.oldPriceCents === null || isInt(p.oldPriceCents)) && isDate(p.at);
}

export function isLowDto(x: unknown): x is LowDto {
  if (typeof x !== 'object' || x === null) return false;
  const l = x as Record<string, unknown>;
  return (
    typeof l.game === 'string' && typeof l.store === 'string' && isInt(l.lowCents) && l.lowCents >= 0 &&
    isInt(l.highCents) && l.highCents >= l.lowCents && isDate(l.lowAt) && isDate(l.trackedSince)
  );
}

/** Puntos de un juego (del más antiguo al más reciente). null si la respuesta no es válida. */
export function parseHistory(json: unknown, game: string): HistoryPointDto[] | null {
  if (typeof json !== 'object' || json === null) return null;
  const p = json as Record<string, unknown>;
  if (p.game !== game || !Array.isArray(p.points)) return null;
  return p.points.filter(isPointDto);
}

/** Mínimos de todos los juegos. null si la respuesta no es válida. */
export function parseLows(json: unknown): LowDto[] | null {
  if (typeof json !== 'object' || json === null) return null;
  const p = json as Record<string, unknown>;
  return Array.isArray(p.lows) ? p.lows.filter(isLowDto) : null;
}

interface Opts {
  fetch?: typeof fetch;
  timeoutMs?: number;
}

async function getJson(url: string, o: Opts): Promise<unknown> {
  // Separado de `o`: en el navegador y en Cloudflare, llamar a fetch como método de otro objeto falla ("Illegal invocation").
  const doFetch = o.fetch ?? fetch;
  try {
    const res = await doFetch(url, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(o.timeoutMs ?? 6000) });
    if (!res.ok || !(res.headers.get('content-type') ?? '').includes('json')) return null; // p. ej. una página 404 en HTML
    return await res.json();
  } catch {
    return null;
  }
}

export async function fetchGameHistory(game: string, o: Opts = {}): Promise<HistoryPointDto[] | null> {
  return parseHistory(await getJson(`/api/history?game=${encodeURIComponent(game)}&region=US`, o), game);
}

export async function fetchLowsList(o: Opts = {}): Promise<LowDto[] | null> {
  return parseLows(await getJson('/api/lows?region=US', o));
}
