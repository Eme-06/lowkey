// Ayudas para leer un juego: mejor oferta, ofertas vigentes y formatos.
import { SHOW_KEYSHOPS, STORES } from '@/content/catalog';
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

/** A las 48 h sin revisar, una oferta se muestra como "no verificada" (igual que en el servidor). */
export const STALE_AFTER_MS = 48 * 60 * 60 * 1000;

/** ¿La oferta está sin verificar? Manda la marca de la API; en la copia estática se calcula por antigüedad. */
export function isOfferStale(o: Offer, now: Date): boolean {
  return o.stale ?? now.getTime() - Date.parse(o.checkedAt) > STALE_AFTER_MS;
}

/** Una tienda se muestra si es oficial, o si es keyshop y los keyshops están activados (apagados por defecto). */
export function isStoreVisible(o: Offer): boolean {
  return STORES[o.store].category === 'oficial' || SHOW_KEYSHOPS;
}

/** Una oferta está vigente si su tienda es visible, tiene precio y todavía no venció (si se indica `now`). */
export function isActive(o: Offer, now?: Date): boolean {
  if (!isStoreVisible(o) || !o.available || o.priceCents === undefined) return false;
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
  return pool.reduce((a, b) => (b.priceCents! < a.priceCents! ? b : a));
}

/** Diferencia de una oferta frente a la mejor, en la moneda elegida y en %. Los importes son centavos enteros. */
export function offerDiff(o: Offer, best: Offer, country: Country): { money: Money; pct: number } {
  const pct = Math.round(((o.priceCents! - best.priceCents!) / best.priceCents!) * 100);
  const cur = country.currency;
  const a = o.regional?.[cur];
  const b = best.regional?.[cur];
  const regional = a != null && b != null ? { [cur]: a - b } : undefined;
  return { money: formatMoney(o.priceCents! - best.priceCents!, country, regional), pct };
}

/** Enlace que se abre al salir: el de afiliado si existe, si no el oficial. */
export const outboundUrl = (o: Offer): string => o.affiliateUrl ?? o.url;
/** Los enlaces de afiliado llevan `sponsored`, como piden los buscadores y las redes de afiliación. */
export const outboundRel = (o: Offer): string => (o.affiliateUrl ? 'sponsored noopener noreferrer' : 'noopener noreferrer');

/** "512 MB", "2,5 GB", "10 GB". */
export function formatGb(gb: number): string {
  if (gb < 1) return `${Math.round(gb * 1024)} MB`;
  return `${String(gb).replace('.', ',')} GB`;
}
