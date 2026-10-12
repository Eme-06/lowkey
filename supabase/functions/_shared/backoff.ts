// Reintentos con espera creciente. Respeta siempre el encabezado Retry-After del proveedor.

/** Máximo que la función espera por sí sola; si hay que esperar más, se deja para la siguiente pasada. */
export const MAX_WAIT_MS = 20_000;

/** Códigos que indican un fallo pasajero del proveedor. */
export function isTransientStatus(status: number): boolean {
  return status === 408 || status === 425 || status === 429 || (status >= 500 && status <= 599);
}

/** Retry-After puede ser segundos ("120") o una fecha HTTP. Devuelve segundos (0 a 24 h) o undefined. */
export function parseRetryAfter(header: string | null | undefined, now: Date): number | undefined {
  const v = header?.trim();
  if (!v) return undefined;
  let seconds: number;
  if (/^\d+$/.test(v)) {
    seconds = Number(v);
  } else {
    const t = Date.parse(v);
    if (Number.isNaN(t)) return undefined;
    seconds = Math.ceil((t - now.getTime()) / 1000);
  }
  return Math.min(Math.max(seconds, 0), 86_400);
}

interface DelayInput {
  /** Número de intento ya fallido, desde 0. */
  attempt: number;
  baseSeconds: number;
  retryAfterSeconds?: number;
  random?: () => number;
  maxWaitMs?: number;
}

/**
 * Milisegundos que hay que esperar antes del siguiente intento: base × 2^intento con ±20 % de azar.
 * El Retry-After del proveedor nunca se acorta. Devuelve null si la espera supera el máximo
 * (entonces no se espera: se anota y se reintenta en una pasada posterior).
 */
export function retryDelayMs(o: DelayInput): number | null {
  const max = o.maxWaitMs ?? MAX_WAIT_MS;
  const random = o.random ?? Math.random;
  const own = o.baseSeconds * 1000 * 2 ** o.attempt * (1 + (random() * 0.4 - 0.2));
  const wanted = o.retryAfterSeconds != null ? Math.max(o.retryAfterSeconds * 1000, own) : own;
  return wanted > max ? null : Math.round(wanted);
}
