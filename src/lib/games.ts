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

export function availableOffers(g: Game): Offer[] {
  return g.offers.filter((o) => o.available && o.priceDop !== undefined);
}

/** La oferta de menor precio entre las tiendas disponibles. */
export function bestOffer(g: Game): Offer {
  return availableOffers(g).reduce((a, b) => (b.priceDop! < a.priceDop! ? b : a));
}

export function priceDop(g: Game): number {
  return bestOffer(g).priceDop!;
}

/** Diferencia de una oferta frente a la mejor, en la moneda elegida y en %. */
export function offerDiff(o: Offer, best: Offer, country: Country): { money: Money; pct: number } {
  const pct = Math.round(((o.priceDop! - best.priceDop!) / best.priceDop!) * 100);
  const cur = country.currency;
  const a = o.regional?.[cur];
  const b = best.regional?.[cur];
  const regional = a != null && b != null ? { [cur]: Number((a - b).toFixed(2)) } : undefined;
  return { money: formatMoney(o.priceDop! - best.priceDop!, country, regional), pct };
}
