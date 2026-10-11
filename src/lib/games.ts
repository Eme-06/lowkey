// Ayudas para leer un juego: mejor oferta, ofertas vigentes y formatos.
import type { Country, Game, GpuLevel, Offer } from './types';
import { formatMoney, type Money } from './money';

export const GPU_RANK: Record<GpuLevel, number> = { ninguna: 0, integrada: 1, entrada: 2, dedicada: 3 };
export const GPU_LABEL: Record<GpuLevel, string> = {
  ninguna: 'sin GPU dedicada',
  integrada: 'GPU integrada',
  entrada: 'GPU de entrada',
  dedicada: 'GPU dedicada',
};

export const isDeal = (g: Game) => g.kind === 'deal';

/** Una oferta está vigente si tiene precio y todavía no venció (si se indica `now`). */
export function isActive(o: Offer, now?: Date): boolean {
  if (!o.available || o.priceUsd === undefined) return false;
  if (!now || !o.validUntil) return true;
  return Date.parse(o.validUntil) > now.getTime();
}

export function availableOffers(g: Game, now?: Date): Offer[] {
  return g.offers.filter((o) => isActive(o, now));
}

export function hasActiveOffer(g: Game, now: Date): boolean {
  return availableOffers(g, now).length > 0;
}

/** La oferta de menor precio. Con `now`, ignora las vencidas (si todas vencieron, usa la última conocida). */
export function bestOffer(g: Game, now?: Date): Offer {
  const active = availableOffers(g, now);
  const pool = active.length ? active : availableOffers(g);
  return pool.reduce((a, b) => (b.priceUsd! < a.priceUsd! ? b : a));
}

/** Diferencia de una oferta frente a la mejor, en la moneda elegida y en %. */
export function offerDiff(o: Offer, best: Offer, country: Country): { money: Money; pct: number } {
  const pct = Math.round(((o.priceUsd! - best.priceUsd!) / best.priceUsd!) * 100);
  const cur = country.currency;
  const a = o.regional?.[cur];
  const b = best.regional?.[cur];
  const regional = a != null && b != null ? { [cur]: Number((a - b).toFixed(2)) } : undefined;
  return { money: formatMoney(Number((o.priceUsd! - best.priceUsd!).toFixed(2)), country, regional), pct };
}

/** "512 MB", "2,5 GB", "10 GB". */
export function formatGb(gb: number): string {
  if (gb < 1) return `${Math.round(gb * 1024)} MB`;
  return `${String(gb).replace('.', ',')} GB`;
}
