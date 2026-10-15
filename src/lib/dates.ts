/**
 * Momento de la última verificación de los datos del catálogo. Lo actualiza solo scripts/import-steam.ts al importar;
 * si se edita a mano una ficha, hay que ponerlo al momento de esa revisión (la validación no acepta revisiones posteriores).
 * Se usa para el primer pintado de la página; ya en el navegador, las fechas relativas usan el reloj real.
 */
export const DATA_AS_OF = '2026-10-15T15:57:59.880Z';
export const TIME_ZONE = 'America/Santo_Domingo';

/** "11 de octubre de 2026" */
export function formatDay(iso: string): string {
  return new Intl.DateTimeFormat('es-DO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: TIME_ZONE }).format(new Date(iso));
}

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const clean = (s: string) => s.replace(/[  ]/g, ' ');

/** "Ahora" para mostrar etiquetas. Con datos de ejemplo es fijo; con datos reales será el reloj. */
export function getNow(): Date {
  return new Date(DATA_AS_OF);
}

export function formatTime(d: Date): string {
  return clean(
    new Intl.DateTimeFormat('es-DO', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: TIME_ZONE }).format(d),
  );
}

function weekday(d: Date): string {
  return clean(new Intl.DateTimeFormat('es-DO', { weekday: 'short', timeZone: TIME_ZONE }).format(d)).replace('.', '');
}

function dayKey(d: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

/** Días que faltan (con decimales). null si no vence. Negativo si ya venció. */
export function daysLeft(validUntil: string | null, now: Date): number | null {
  if (!validUntil) return null;
  return (new Date(validUntil).getTime() - now.getTime()) / DAY;
}

export function expiryLabel(
  validUntil: string | null,
  now: Date,
  opts: { weekend?: boolean; noDate?: string } = {},
): string {
  if (!validUntil) return opts.noDate ?? 'Sin fecha de vencimiento';
  const end = new Date(validUntil);
  const ms = end.getTime() - now.getTime();
  if (ms <= 0) return 'Vencida';
  if (opts.weekend) return `Termina ${weekday(end)} ${formatTime(end)}`;
  const hours = Math.floor(ms / HOUR);
  const d = Math.floor(hours / 24);
  const r = hours % 24;
  if (d === 0) return `Vence en ${Math.max(hours, 1)} h`;
  if (d < 2 && r > 0) return `Vence en ${d} d ${r} h`;
  return `Vence en ${d} d`;
}

export type ExpiryTone = 'amber' | 'cyan' | 'muted';

export function expiryTone(validUntil: string | null, weekend: boolean): ExpiryTone {
  if (!validUntil) return 'muted';
  return weekend ? 'cyan' : 'amber';
}

/** "hoy 9:40 a. m." | "ayer 7:30 p. m." | "hace 3 d" */
export function checkedLabel(iso: string, now: Date): string {
  const t = new Date(iso);
  const key = dayKey(t);
  const today = dayKey(now);
  if (key === today) return `hoy ${formatTime(t)}`;
  if (key === dayKey(new Date(now.getTime() - DAY))) return `ayer ${formatTime(t)}`;
  const diff = Math.round((new Date(today).getTime() - new Date(key).getTime()) / DAY);
  return `hace ${diff} d`;
}
