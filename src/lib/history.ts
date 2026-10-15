// Lógica del historial de precios, sin React: series por tienda, mínimo registrado, veredicto de "buen precio" y geometría del gráfico.
//
// Honestidad por diseño: LowKey solo conoce los precios desde que empezó a vigilarlos (`trackedSince`). Por eso se habla de
// "mínimo registrado" y se muestra siempre desde cuándo; y si el precio nunca ha cambiado no se dice que sea un mínimo.
import type { HistoryPointDto, LowDto } from './history-api';

const DAY_MS = 86_400_000;
/** Hasta qué % por encima del mínimo registrado se considera "cerca del mínimo". */
export const NEAR_LOW_PCT = 10;

export interface StepPoint {
  /** Milisegundos desde 1970. */
  t: number;
  cents: number;
}

export interface StoreSeries {
  store: string;
  points: StepPoint[];
}

/** Agrupa por tienda, ordena por fecha y elimina los puntos que repiten el precio anterior. */
export function buildSeries(points: HistoryPointDto[]): StoreSeries[] {
  const byStore = new Map<string, StepPoint[]>();
  for (const p of points) {
    const t = Date.parse(p.at);
    if (Number.isNaN(t)) continue;
    byStore.set(p.store, [...(byStore.get(p.store) ?? []), { t, cents: p.priceCents }]);
  }
  return [...byStore].map(([store, list]) => {
    const sorted = list.sort((a, b) => a.t - b.t);
    return { store, points: sorted.filter((p, i) => i === 0 || p.cents !== sorted[i - 1].cents) };
  });
}

export type Verdict = 'low' | 'near-low' | 'above' | 'unknown';

export interface HistorySummary {
  lowCents: number;
  /** ISO 8601: la última vez que el precio bajó a ese mínimo. */
  lowAt: string;
  lowStore: string;
  highCents: number;
  /** ISO 8601: desde cuándo se vigila el juego. */
  trackedSince: string;
  trackedDays: number;
  verdict: Verdict;
}

/**
 * ¿Cómo está el precio actual frente al historial?
 *  · unknown  → el precio nunca ha cambiado: todavía no hay con qué comparar.
 *  · low      → igual o por debajo del mínimo registrado.
 *  · near-low → hasta un 10 % por encima del mínimo.
 *  · above    → más caro que eso.
 */
export function verdictFor(currentCents: number, low: { lowCents: number; highCents: number }): Verdict {
  if (low.highCents <= low.lowCents) return 'unknown';
  if (currentCents <= low.lowCents) return 'low';
  if (currentCents <= low.lowCents * (1 + NEAR_LOW_PCT / 100)) return 'near-low';
  return 'above';
}

const days = (fromIso: string, nowMs: number) => Math.max(0, Math.floor((nowMs - Date.parse(fromIso)) / DAY_MS));

/** Resumen a partir de la fila de `/api/lows` (para los listados). */
export function summaryFromLow(low: LowDto, currentCents: number, nowMs: number): HistorySummary {
  return {
    lowCents: low.lowCents, lowAt: low.lowAt, lowStore: low.store, highCents: low.highCents,
    trackedSince: low.trackedSince, trackedDays: days(low.trackedSince, nowMs),
    verdict: verdictFor(currentCents, low),
  };
}

/** Resumen a partir de todos los puntos de un juego (para su ficha). null si no hay historial. */
export function summarize(points: HistoryPointDto[], currentCents: number, nowMs: number): HistorySummary | null {
  if (!points.length) return null;
  let low = points[0];
  let high = points[0].priceCents;
  let first = points[0].at;
  for (const p of points) {
    // En un empate gana el punto más reciente: es la última vez que el precio llegó a ese mínimo.
    if (p.priceCents < low.priceCents || (p.priceCents === low.priceCents && Date.parse(p.at) > Date.parse(low.at))) low = p;
    if (p.priceCents > high) high = p.priceCents;
    if (Date.parse(p.at) < Date.parse(first)) first = p.at;
  }
  return summaryFromLow({ game: '', store: low.store, lowCents: low.priceCents, lowAt: low.at, highCents: high, trackedSince: first }, currentCents, nowMs);
}

// ---------------------------------------------------------------- gráfico

export interface ChartLine {
  store: string;
  /** Trazo escalonado: el precio se mantiene hasta el siguiente cambio. */
  d: string;
  /** Último punto (precio de hoy). */
  end: { x: number; y: number };
}

export interface ChartModel {
  width: number;
  height: number;
  /** Zona de dibujo dentro del lienzo. */
  plot: { left: number; right: number; top: number; bottom: number };
  lines: ChartLine[];
  yTicks: Array<{ y: number; cents: number }>;
  xTicks: Array<{ x: number; t: number }>;
  /** Punto del mínimo registrado (el más reciente en caso de empate). */
  low: { x: number; y: number; cents: number; t: number } | null;
}

/** Techo "redondo" para el eje vertical (1999 → 2000, 499 → 500). */
export function niceMax(cents: number): number {
  if (cents <= 0) return 100;
  const step = 10 ** Math.floor(Math.log10(cents)) / 2;
  return Math.ceil(cents / step) * step;
}

const r = (n: number) => Math.round(n * 10) / 10;

export function buildChart(series: StoreSeries[], opts: { nowMs: number; width?: number; height?: number }): ChartModel | null {
  const all = series.flatMap((s) => s.points);
  if (!all.length) return null;
  const width = opts.width ?? 640;
  const height = opts.height ?? 240;
  const plot = { left: 64, right: width - 16, top: 16, bottom: height - 32 };

  const xMin = Math.min(...all.map((p) => p.t));
  let xMax = Math.max(opts.nowMs, ...all.map((p) => p.t));
  if (xMax <= xMin) xMax = xMin + DAY_MS; // un solo instante: se abre un día para que el trazo tenga ancho
  const yMax = niceMax(Math.max(...all.map((p) => p.cents)));
  const x = (t: number) => r(plot.left + ((t - xMin) / (xMax - xMin)) * (plot.right - plot.left));
  const y = (c: number) => r(plot.bottom - (c / yMax) * (plot.bottom - plot.top));

  const lines = series.map((s): ChartLine => {
    const [first, ...rest] = s.points;
    const d = [`M${x(first.t)} ${y(first.cents)}`, ...rest.map((p) => `H${x(p.t)} V${y(p.cents)}`), `H${x(xMax)}`].join(' ');
    const last = s.points[s.points.length - 1];
    return { store: s.store, d, end: { x: x(xMax), y: y(last.cents) } };
  });

  let lowPoint: StepPoint | null = null;
  for (const p of all) if (!lowPoint || p.cents < lowPoint.cents || (p.cents === lowPoint.cents && p.t > lowPoint.t)) lowPoint = p;

  const yTicks = [0, yMax / 2, yMax].map((cents) => ({ y: y(cents), cents }));
  const xTicks = [xMin, xMin + (xMax - xMin) / 2, xMax].map((t) => ({ x: x(t), t }));
  return { width, height, plot, lines, yTicks, xTicks, low: lowPoint && { x: x(lowPoint.t), y: y(lowPoint.cents), cents: lowPoint.cents, t: lowPoint.t } };
}
