// Filtros y orden de los listados (puros, sin React, con pruebas).
import type { Game, StoreId, Tier, TierId } from './types';
import { GPU_RANK, bestOffer, hasActiveOffer } from './games';
import { daysLeft } from './dates';
import { matchesQuery } from './search';

export type ListMode = 'deals' | 'free' | 'pc';
export type SortKey = 'desc' | 'precio' | 'precio-desc' | 'vence' | 'az' | 'ram';
export type FreeType = 'all' | 'perm' | 'temp' | 'wk' | 'f2p';
export type KindFilter = 'all' | 'free' | 'deal';

export interface Filters {
  q: string;
  stores: StoreId[];
  genres: string[];
  /** Descuento mínimo (%). */
  disc: number;
  /** Precio máximo en USD. */
  maxUsd: number | null;
  /** RAM disponible (GB). */
  ram: number | null;
  noGpu: boolean;
  soon: boolean;
  type: FreeType;
  kind2: KindFilter;
  tier: TierId;
  sort: SortKey;
}

/** El primer orden de cada lista es el predeterminado. */
export const SORTS: Record<ListMode, Array<[SortKey, string]>> = {
  deals: [['desc', 'Mayor descuento'], ['precio', 'Menor precio'], ['precio-desc', 'Mayor precio'], ['vence', 'Vence pronto']],
  free: [['az', 'Nombre A–Z'], ['ram', 'Menos RAM'], ['vence', 'Vence pronto']],
  pc: [['precio', 'Menor precio'], ['desc', 'Mayor descuento'], ['vence', 'Vence pronto'], ['az', 'Nombre A–Z']],
};

export function defaultFilters(mode: ListMode, tier: TierId = 'muy-basica'): Filters {
  return {
    q: '', stores: [], genres: [], disc: 0, maxUsd: null, ram: null, noGpu: false, soon: false,
    type: 'all', kind2: 'all', tier, sort: SORTS[mode][0][0],
  };
}

/** Juegos que forman el listado de cada página. Con `now`, se omiten los que ya no tienen ninguna oferta vigente. */
export function gamesForMode(games: Game[], mode: ListMode, now?: Date): Game[] {
  const byMode = mode === 'pc' ? games : games.filter((g) => (mode === 'deals' ? g.kind === 'deal' : g.kind !== 'deal'));
  return now ? byMode.filter((g) => hasActiveOffer(g, now)) : byMode;
}

/** "Corre en tu PC" = RAM y gráfica iguales o menores que las del nivel (acumulativo). */
export function runsOnTier(g: Game, tier: Tier): boolean {
  return g.ramGb <= tier.ramGb && GPU_RANK[g.gpu] <= GPU_RANK[tier.gpuMax];
}

export function tierGames(games: Game[], tier: Tier): Game[] {
  return games.filter((g) => runsOnTier(g, tier));
}

export function matchGame(g: Game, f: Filters, mode: ListMode, tier: Tier, now: Date): boolean {
  if (!matchesQuery(g, f.q)) return false; // sin acentos ni mayúsculas; cada palabra debe estar en el nombre o el género
  if (f.stores.length && !g.offers.some((o) => o.available && f.stores.includes(o.store))) return false;
  if (f.genres.length && !f.genres.includes(g.genre)) return false;

  const best = bestOffer(g, now);
  if (mode === 'pc') {
    if (!runsOnTier(g, tier)) return false;
    if (f.kind2 === 'free' && g.kind === 'deal') return false;
    if (f.kind2 === 'deal' && g.kind !== 'deal') return false;
    if (f.maxUsd != null && best.priceCents! > f.maxUsd * 100) return false;
  } else if (mode === 'deals') {
    if (f.disc && (best.discount ?? 0) < f.disc) return false;
    if (f.maxUsd != null && best.priceCents! > f.maxUsd * 100) return false;
  } else if (f.type !== 'all' && g.kind !== f.type) {
    return false;
  }
  if (mode !== 'pc') {
    if (f.ram != null && g.ramGb > f.ram) return false;
    if (f.noGpu && GPU_RANK[g.gpu] > GPU_RANK.integrada) return false;
  }
  if (f.soon) {
    const d = daysLeft(best.validUntil, now);
    if (!(d != null && d <= 3)) return false;
  }
  return true;
}

export function sortGames(list: Game[], sort: SortKey, now: Date): Game[] {
  const days = (g: Game) => daysLeft(bestOffer(g, now).validUntil, now) ?? Number.POSITIVE_INFINITY;
  const price = (g: Game) => bestOffer(g, now).priceCents!;
  const disc = (g: Game) => bestOffer(g, now).discount ?? 0;
  const out = [...list];
  out.sort((a, b) => {
    switch (sort) {
      case 'desc': return disc(b) - disc(a) || price(a) - price(b);
      case 'precio': return price(a) - price(b) || a.title.localeCompare(b.title, 'es');
      case 'precio-desc': return price(b) - price(a);
      case 'vence': return days(a) - days(b) || a.title.localeCompare(b.title, 'es');
      case 'az': return a.title.localeCompare(b.title, 'es');
      case 'ram': return a.ramGb - b.ramGb || a.title.localeCompare(b.title, 'es');
    }
  });
  return out;
}

export function filterAndSort(games: Game[], f: Filters, mode: ListMode, tier: Tier, now: Date): Game[] {
  return sortGames(gamesForMode(games, mode, now).filter((g) => matchGame(g, f, mode, tier, now)), f.sort, now);
}
