import type { Game, StoreId, Tier, TierId } from './types';
import { GPU_RANK, bestOffer } from './games';
import { daysLeft } from './dates';

export type ListMode = 'deals' | 'free' | 'pc';
export type SortKey = 'desc' | 'precio' | 'precio-desc' | 'vence' | 'nuevos' | 'recientes' | 'az' | 'ram';
export type FreeType = 'all' | 'perm' | 'temp' | 'wk' | 'f2p';
export type KindFilter = 'all' | 'free' | 'deal';

export interface Filters {
  q: string;
  stores: StoreId[];
  genres: string[];
  /** Descuento mínimo (%). */
  disc: number;
  /** Precio máximo en DOP. */
  maxDop: number | null;
  /** RAM disponible (GB). */
  ram: number | null;
  noGpu: boolean;
  onlyNew: boolean;
  soon: boolean;
  type: FreeType;
  kind2: KindFilter;
  tier: TierId;
  sort: SortKey;
}

export const SORTS: Record<ListMode, Array<[SortKey, string]>> = {
  deals: [['desc', 'Mayor descuento'], ['precio', 'Menor precio'], ['precio-desc', 'Mayor precio'], ['vence', 'Vence pronto'], ['nuevos', 'Más nuevos']],
  free: [['recientes', 'Más recientes'], ['vence', 'Vence pronto'], ['az', 'Nombre A–Z'], ['ram', 'Menos RAM']],
  pc: [['recientes', 'Más recientes'], ['precio', 'Menor precio'], ['desc', 'Mayor descuento'], ['vence', 'Vence pronto'], ['az', 'Nombre A–Z']],
};

export function defaultFilters(mode: ListMode, tier: TierId = 'muy-basica'): Filters {
  return {
    q: '', stores: [], genres: [], disc: 0, maxDop: null, ram: null, noGpu: false, onlyNew: false, soon: false,
    type: 'all', kind2: 'all', tier, sort: SORTS[mode][0][0],
  };
}

/** Juegos que forman el listado de cada página. */
export function gamesForMode(games: Game[], mode: ListMode): Game[] {
  if (mode === 'pc') return games;
  return games.filter((g) => (mode === 'deals' ? g.kind === 'deal' : g.kind !== 'deal'));
}

/** "Corre en tu PC" = RAM y gráfica iguales o menores que las del nivel (acumulativo). */
export function runsOnTier(g: Game, tier: Tier): boolean {
  return g.ramGb <= tier.ramGb && GPU_RANK[g.gpu] <= GPU_RANK[tier.gpuMax];
}

export function tierGames(games: Game[], tier: Tier): Game[] {
  return games.filter((g) => runsOnTier(g, tier));
}

export function matchGame(g: Game, f: Filters, mode: ListMode, tier: Tier, now: Date): boolean {
  const q = f.q.trim().toLowerCase();
  if (q && `${g.title} ${g.genre}`.toLowerCase().indexOf(q) < 0) return false;
  if (f.stores.length && !g.offers.some((o) => o.available && f.stores.includes(o.store))) return false;
  if (f.genres.length && !f.genres.includes(g.genre)) return false;

  const best = bestOffer(g);
  if (mode === 'pc') {
    if (!runsOnTier(g, tier)) return false;
    if (f.kind2 === 'free' && g.kind === 'deal') return false;
    if (f.kind2 === 'deal' && g.kind !== 'deal') return false;
    if (f.maxDop != null && best.priceDop! > f.maxDop) return false;
  } else if (mode === 'deals') {
    if (f.disc && (best.discount ?? 0) < f.disc) return false;
    if (f.maxDop != null && best.priceDop! > f.maxDop) return false;
    if (f.onlyNew && !g.isNew) return false;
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
  const days = (g: Game) => daysLeft(bestOffer(g).validUntil, now) ?? Number.POSITIVE_INFINITY;
  const price = (g: Game) => bestOffer(g).priceDop!;
  const disc = (g: Game) => bestOffer(g).discount ?? 0;
  const added = (g: Game) => Date.parse(g.addedAt);
  const out = [...list];
  out.sort((a, b) => {
    switch (sort) {
      case 'desc': return disc(b) - disc(a) || price(a) - price(b);
      case 'precio': return price(a) - price(b);
      case 'precio-desc': return price(b) - price(a);
      case 'vence': return days(a) - days(b);
      case 'nuevos':
      case 'recientes': return added(b) - added(a);
      case 'az': return a.title.localeCompare(b.title, 'es');
      case 'ram': return a.ramGb - b.ramGb || a.title.localeCompare(b.title, 'es');
    }
  });
  return out;
}

export function filterAndSort(games: Game[], f: Filters, mode: ListMode, tier: Tier, now: Date): Game[] {
  return sortGames(gamesForMode(games, mode).filter((g) => matchGame(g, f, mode, tier, now)), f.sort, now);
}
