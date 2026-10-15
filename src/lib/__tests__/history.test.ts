// Pruebas de la lógica del historial: series, mínimo registrado, veredicto y geometría del gráfico.
import { describe, expect, it } from 'vitest';
import type { HistoryPointDto } from '@/lib/history-api';
import { NEAR_LOW_PCT, buildChart, buildSeries, niceMax, summarize, summaryFromLow, verdictFor } from '@/lib/history';

const DAY = 86_400_000;
const T0 = Date.parse('2026-10-01T12:00:00Z');
const iso = (days: number) => new Date(T0 + days * DAY).toISOString();
const pt = (days: number, priceCents: number, store = 'steam'): HistoryPointDto => ({ store, priceCents, oldPriceCents: null, at: iso(days) });

describe('buildSeries', () => {
  it('agrupa por tienda, ordena por fecha y quita los puntos que repiten el precio', () => {
    const series = buildSeries([pt(5, 499), pt(0, 1999), pt(3, 1999), pt(1, 1999, 'gog'), pt(2, 1799, 'gog')]);
    expect(series.map((s) => s.store).sort()).toEqual(['gog', 'steam']);
    expect(series.find((s) => s.store === 'steam')!.points).toEqual([{ t: T0, cents: 1999 }, { t: T0 + 5 * DAY, cents: 499 }]);
    expect(series.find((s) => s.store === 'gog')!.points.map((p) => p.cents)).toEqual([1999, 1799]);
  });

  it('ignora fechas inválidas y devuelve vacío sin datos', () => {
    expect(buildSeries([])).toEqual([]);
    expect(buildSeries([{ store: 'steam', priceCents: 100, oldPriceCents: null, at: 'ayer' }])).toEqual([]);
  });
});

describe('verdictFor', () => {
  const low = { lowCents: 500, highCents: 2000 };
  it('mínimo, cerca del mínimo y por encima', () => {
    expect(verdictFor(500, low)).toBe('low');
    expect(verdictFor(400, low)).toBe('low'); // más barato que lo registrado
    expect(verdictFor(500 * (1 + NEAR_LOW_PCT / 100), low)).toBe('near-low');
    expect(verdictFor(551, low)).toBe('above');
    expect(verdictFor(2000, low)).toBe('above');
  });

  it('si el precio nunca ha cambiado no hay con qué comparar (no se presume de mínimo)', () => {
    expect(verdictFor(1999, { lowCents: 1999, highCents: 1999 })).toBe('unknown');
  });

  it('un juego que fue gratis tiene el mínimo en 0', () => {
    expect(verdictFor(0, { lowCents: 0, highCents: 1999 })).toBe('low');
    expect(verdictFor(1, { lowCents: 0, highCents: 1999 })).toBe('above');
  });
});

describe('summarize', () => {
  const NOW = T0 + 10 * DAY;
  it('encuentra el mínimo, el máximo y desde cuándo se vigila', () => {
    const s = summarize([pt(0, 1999), pt(4, 499), pt(8, 1999)], 1999, NOW)!;
    expect(s).toMatchObject({ lowCents: 499, lowAt: iso(4), lowStore: 'steam', highCents: 1999, trackedSince: iso(0), trackedDays: 10, verdict: 'above' });
  });

  it('con el mismo mínimo varias veces, conserva la más reciente', () => {
    expect(summarize([pt(0, 1999), pt(2, 499), pt(5, 1999), pt(7, 499)], 499, NOW)!.lowAt).toBe(iso(7));
  });

  it('el precio de hoy en el mínimo es "low"', () => {
    expect(summarize([pt(0, 1999), pt(4, 499)], 499, NOW)!.verdict).toBe('low');
  });

  it('un solo precio: verdict unknown; sin puntos: null', () => {
    expect(summarize([pt(0, 1999)], 1999, NOW)!.verdict).toBe('unknown');
    expect(summarize([], 1999, NOW)).toBeNull();
  });

  it('summaryFromLow cuenta los días vigilados y no baja de 0', () => {
    const low = { game: 'celeste', store: 'steam', lowCents: 499, lowAt: iso(4), highCents: 1999, trackedSince: iso(0) };
    expect(summaryFromLow(low, 499, NOW)).toMatchObject({ trackedDays: 10, verdict: 'low' });
    expect(summaryFromLow(low, 499, T0 - DAY).trackedDays).toBe(0);
  });
});

describe('niceMax', () => {
  it('redondea hacia arriba a un techo legible', () => {
    expect(niceMax(1999)).toBe(2000);
    expect(niceMax(499)).toBe(500);
    expect(niceMax(2999)).toBe(3000);
    expect(niceMax(5999)).toBe(6000);
    expect(niceMax(0)).toBe(100);
  });
});

describe('buildChart', () => {
  const series = buildSeries([pt(0, 1999), pt(4, 499), pt(8, 1999)]);
  const chart = buildChart(series, { nowMs: T0 + 10 * DAY })!;

  it('dibuja un trazo escalonado que llega hasta hoy', () => {
    expect(chart.lines).toHaveLength(1);
    const d = chart.lines[0].d;
    expect(d.startsWith('M')).toBe(true);
    expect(d.match(/V/g)).toHaveLength(2); // dos cambios de precio
    expect(chart.lines[0].end.x).toBe(chart.plot.right);
  });

  it('todo cae dentro de la zona de dibujo y el precio alto queda arriba', () => {
    const { plot } = chart;
    for (const t of [...chart.xTicks, chart.low!]) {
      expect(t.x).toBeGreaterThanOrEqual(plot.left);
      expect(t.x).toBeLessThanOrEqual(plot.right);
    }
    for (const t of chart.yTicks) {
      expect(t.y).toBeGreaterThanOrEqual(plot.top);
      expect(t.y).toBeLessThanOrEqual(plot.bottom);
    }
    expect(chart.yTicks.map((t) => t.cents)).toEqual([0, 1000, 2000]);
    expect(chart.yTicks[0].y).toBe(plot.bottom);
    expect(chart.low!.y).toBeGreaterThan(chart.lines[0].end.y); // 499 se dibuja más abajo que 1999
  });

  it('marca el mínimo (el más reciente si hay empate)', () => {
    expect(chart.low).toMatchObject({ cents: 499, t: T0 + 4 * DAY });
    const tie = buildChart(buildSeries([pt(0, 1999), pt(2, 499), pt(5, 1999), pt(7, 499)]), { nowMs: T0 + 9 * DAY })!;
    expect(tie.low!.t).toBe(T0 + 7 * DAY);
  });

  it('un único instante tiene ancho (no divide entre cero) y sin datos no hay gráfico', () => {
    const one = buildChart(buildSeries([pt(0, 1999)]), { nowMs: T0 })!;
    expect(Number.isFinite(one.lines[0].end.x)).toBe(true);
    expect(one.lines[0].d).not.toContain('NaN');
    expect(buildChart([], { nowMs: T0 })).toBeNull();
  });

  it('con varias tiendas hay una línea por tienda', () => {
    const two = buildChart(buildSeries([pt(0, 1999), pt(0, 1899, 'gog')]), { nowMs: T0 + DAY })!;
    expect(two.lines.map((l) => l.store).sort()).toEqual(['gog', 'steam']);
  });
});
