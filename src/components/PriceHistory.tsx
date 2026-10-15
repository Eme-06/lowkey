'use client';
// Historial de precios de un juego: mínimo registrado, gráfico escalonado y tabla de cambios.
// También exporta la etiqueta "Mínimo registrado" que usan las tarjetas y la caja de compra.

import { useEffect, useMemo, useRef, useState } from 'react';
import { STORES } from '@/content/catalog';
import { TIME_ZONE, formatDay } from '@/lib/dates';
import { buildChart, buildSeries, type HistorySummary, type Verdict } from '@/lib/history';
import type { HistoryPointDto } from '@/lib/history-api';
import { fetchGameHistory } from '@/lib/live-history';
import { formatUsd } from '@/lib/money';
import { Icon } from './Icon';

export type HistoryState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; points: HistoryPointDto[] };

/** Pide el historial de un juego a la API de LowKey. Con `null` no pide nada (juegos gratis: no hay precio que comparar). */
export function usePriceHistory(slug: string | null): HistoryState {
  const [state, setState] = useState<HistoryState>({ status: 'loading' });
  useEffect(() => {
    if (slug === null) return;
    let cancelled = false;
    setState({ status: 'loading' });
    fetchGameHistory(slug).then((points) => {
      if (!cancelled) setState(points ? { status: 'ready', points } : { status: 'error' });
    });
    return () => {
      cancelled = true;
    };
  }, [slug]);
  return state;
}

const VERDICT_LABEL: Partial<Record<Verdict, string>> = { low: 'Mínimo registrado', 'near-low': 'Cerca del mínimo registrado' };

/** Etiqueta para tarjetas y caja de compra. No muestra nada si no hay un mínimo del que hablar. */
export function LowTag({ summary }: { summary: HistorySummary | null }) {
  const label = summary ? VERDICT_LABEL[summary.verdict] : undefined;
  if (!summary || !label) return null;
  return (
    <span className={`lowtag ${summary.verdict}`} title={`Vigilado desde el ${formatDay(summary.trackedSince)}`}>
      <Icon name="tag" size={13} />
      {label}
    </span>
  );
}

/** Etiqueta corta del eje vertical: dólares enteros sin decimales ("US$ 20"), el resto como siempre ("US$ 2.50"). */
const axisUsd = (cents: number) => (cents % 100 === 0 ? `US$ ${cents / 100}` : formatUsd(cents));

const shortDay = (t: number) => new Intl.DateTimeFormat('es-DO', { day: 'numeric', month: 'short', timeZone: TIME_ZONE }).format(new Date(t)).replace('.', '');

/** Ancho disponible del contenedor, para dibujar el gráfico a su tamaño real (así el texto no se encoge en el móvil). */
function useWidth(initial = 640) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Ancho útil (sin el relleno del contenedor). Se mide al montar y cada vez que cambia el tamaño.
    const measure = () => {
      const cs = getComputedStyle(el);
      const inner = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (inner > 0) setWidth(Math.max(280, Math.min(900, Math.round(inner))));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

function verdictText(s: HistorySummary, currentCents: number): string {
  switch (s.verdict) {
    case 'low':
      return 'Está en su mínimo registrado.';
    case 'near-low':
      return 'Está a menos de un 10 % por encima de su mínimo registrado.';
    case 'above': {
      const pct = s.lowCents > 0 ? Math.round((currentCents / s.lowCents - 1) * 100) : null;
      return pct !== null ? `Está un ${pct} % por encima de su mínimo registrado.` : 'Está por encima de su mínimo registrado.';
    }
    default:
      return 'El precio no ha cambiado desde que lo vigilamos, así que todavía no podemos decir si es buen momento para comprar.';
  }
}

function Chart({ points, title, summary }: { points: HistoryPointDto[]; title: string; summary: HistorySummary | null }) {
  const [ref, width] = useWidth();
  // Solo se monta después de recibir los datos (en el navegador), así que leer el reloj aquí no afecta a la hidratación.
  const [nowMs] = useState(() => Date.now());
  const chart = useMemo(() => buildChart(buildSeries(points), { nowMs, width, height: 230 }), [points, nowMs, width]);
  if (!chart) return null;
  const { plot, low } = chart;
  const lowAnchor = low && low.x > plot.right - 90 ? 'end' : low && low.x < plot.left + 70 ? 'start' : 'middle';
  const lowAbove = low ? low.y > plot.bottom - 26 : false;
  const aria = summary
    ? `Gráfico de precios de ${title}. Mínimo registrado ${formatUsd(summary.lowCents)} el ${formatDay(summary.lowAt)}; máximo ${formatUsd(summary.highCents)}.`
    : `Gráfico de precios de ${title}.`;

  return (
    <div ref={ref} className="hist-chart">
      <svg viewBox={`0 0 ${chart.width} ${chart.height}`} width={chart.width} height={chart.height} role="img" aria-label={aria}>
        {chart.yTicks.map((t) => (
          <g key={t.cents}>
            <line className="hist-grid" x1={plot.left} x2={plot.right} y1={t.y} y2={t.y} />
            <text className="hist-axis" x={plot.left - 8} y={t.y + 4} textAnchor="end">
              {axisUsd(t.cents)}
            </text>
          </g>
        ))}
        {chart.xTicks.map((t, i) => (
          <text key={i} className="hist-axis" x={t.x} y={chart.height - 10} textAnchor={i === 0 ? 'start' : i === chart.xTicks.length - 1 ? 'end' : 'middle'}>
            {shortDay(t.t)}
          </text>
        ))}
        {chart.lines.map((l) => (
          <path key={l.store} className="hist-line" d={l.d} stroke={(STORES as Record<string, { color: string }>)[l.store]?.color ?? 'var(--accent)'} />
        ))}
        {low && (
          <g>
            <circle className="hist-low" cx={low.x} cy={low.y} r={5} />
            <text className="hist-lowlabel" x={low.x} y={lowAbove ? low.y - 11 : low.y + 20} textAnchor={lowAnchor}>
              {formatUsd(low.cents)}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

export function PriceHistory({ title, state, summary, currentCents }: { title: string; state: HistoryState; summary: HistorySummary | null; currentCents: number }) {
  const points = state.status === 'ready' ? state.points : [];
  const rows = useMemo(() => [...points].sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, 30), [points]);

  return (
    <section aria-labelledby="hist-t">
      <h2 className="h3-title" id="hist-t">
        Historial de precios
      </h2>
      {state.status === 'loading' && <p className="cmp-intro">Cargando el historial…</p>}
      {state.status === 'error' && (
        <div className="note">
          <Icon name="info" size={18} />
          <span>
            <b>No se pudo cargar el historial</b>
            Inténtalo de nuevo en unos minutos. El precio actual de arriba no se ve afectado.
          </span>
        </div>
      )}
      {state.status === 'ready' && !summary && (
        <div className="note">
          <Icon name="info" size={18} />
          <span>
            <b>Todavía no hay historial de este juego</b>
            Empezamos a registrar sus precios hace poco. Aquí aparecerá cada cambio.
          </span>
        </div>
      )}
      {state.status === 'ready' && summary && (
        <>
          <p className="cmp-intro">{verdictText(summary, currentCents)}</p>
          <div className="facts-grid">
            <div className="fact">
              <small>Mínimo registrado</small>
              <b>
                {formatUsd(summary.lowCents)} · {formatDay(summary.lowAt)}
              </b>
            </div>
            <div className="fact">
              <small>Precio más alto registrado</small>
              <b>{formatUsd(summary.highCents)}</b>
            </div>
            <div className="fact">
              <small>Vigilado desde</small>
              <b>
                {formatDay(summary.trackedSince)} ({summary.trackedDays} {summary.trackedDays === 1 ? 'día' : 'días'})
              </b>
            </div>
          </div>
          <Chart points={points} title={title} summary={summary} />
          <details className="hist-table">
            <summary>Ver los cambios de precio</summary>
            <table>
              <thead>
                <tr>
                  <th scope="col">Desde</th>
                  <th scope="col">Tienda</th>
                  <th scope="col">Precio</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p, i) => (
                  <tr key={`${p.store}-${p.at}-${i}`}>
                    <td>{formatDay(p.at)}</td>
                    <td>{(STORES as Record<string, { name: string }>)[p.store]?.name ?? p.store}</td>
                    <td>
                      {formatUsd(p.priceCents)}
                      {p.oldPriceCents ? <span className="old"> {formatUsd(p.oldPriceCents)}</span> : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
          <p className="fine" style={{ marginTop: 10 }}>
            LowKey solo conoce los precios desde que empezó a vigilar este juego (fecha de arriba): no es el mínimo de toda la historia de la tienda. Precios en dólares de la tienda de EE. UU.
          </p>
        </>
      )}
    </section>
  );
}
