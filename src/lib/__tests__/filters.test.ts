// Pruebas de filtros, orden y niveles de PC.
import { describe, expect, it } from 'vitest';
// Las pruebas usan SOLO las fichas escritas a mano: son un conjunto fijo y conocido, y el catálogo importado crece.
import { CURATED_GAMES as GAMES } from '@/content/games';
import { TIERS } from '@/content/catalog';
import { defaultFilters, filterAndSort, tierGames, type Filters, type ListMode } from '@/lib/filters';
import { bestOffer } from '@/lib/games';

// Momento fijo (el de la verificación de las fichas a mano): la más reciente cambia cada vez que se importan juegos.
const now = new Date('2026-10-11T18:10:00-04:00');
const tier = (id: string) => TIERS.find((t) => t.id === id)!;
const run = (mode: ListMode, patch: Partial<Filters> = {}, tierId = 'muy-basica', at: Date = now) =>
  filterAndSort(GAMES, { ...defaultFilters(mode, tierId as Filters['tier']), ...patch }, mode, tier(tierId), at).map((g) => g.slug);

describe('listados por tipo', () => {
  it('ofertas solo incluye juegos en oferta', () => {
    const slugs = run('deals');
    expect(slugs).toHaveLength(14);
    expect(slugs).toContain('terraria');
    expect(slugs).not.toContain('brawlhalla');
  });

  it('gratis solo incluye juegos gratis', () => {
    expect(run('free').sort()).toEqual(['brawlhalla', 'dota-2', 'team-fortress-2', 'unturned']);
  });

  it('gratis filtra por tipo', () => {
    expect(run('free', { type: 'temp' })).toEqual([]);
    expect(run('free', { type: 'f2p' })).toHaveLength(4);
  });
});

describe('filtros de ofertas', () => {
  it('descuento mínimo del 75 %', () => {
    expect(run('deals', { disc: 75 }).sort()).toEqual(['celeste', 'gorogoa', 'lost-in-play', 'wobbledogs']);
  });

  it('precio máximo en dólares', () => {
    expect(run('deals', { maxUsd: 4 }).sort()).toEqual(['gorogoa', 'little-big-adventure-2', 'lost-in-play', 'vampire-survivors']);
  });

  it('filtra por tienda disponible', () => {
    expect(run('deals', { stores: ['steam'] })).toHaveLength(14);
    expect(run('deals', { stores: ['gog'] })).toEqual([]);
  });

  it('vence en 3 días o menos depende del momento', () => {
    expect(run('deals', { soon: true })).toEqual([]);
    const later = new Date('2026-10-13T00:00:00Z');
    expect(run('deals', { soon: true }, 'muy-basica', later).sort()).toEqual(['katana-zero', 'lost-in-play', 'terraria']);
  });

  it('las ofertas vencidas desaparecen del listado', () => {
    const after = new Date('2026-10-16T00:00:00Z');
    const slugs = run('deals', {}, 'muy-basica', after);
    expect(slugs).not.toContain('terraria');
    expect(slugs).not.toContain('katana-zero');
    expect(slugs).toContain('celeste');
  });

  it('busca por título o género', () => {
    expect(run('deals', { q: 'puzles' }).sort()).toEqual(['gorogoa', 'lost-in-play']);
  });
});

describe('orden', () => {
  it('mayor descuento primero', () => {
    expect(run('deals', { sort: 'desc' })[0]).toBe('lost-in-play');
  });

  it('menor precio primero', () => {
    expect(run('deals', { sort: 'precio' })[0]).toBe('little-big-adventure-2');
  });

  it('vence pronto ordena por fecha y desempata por nombre', () => {
    expect(run('deals', { sort: 'vence' }).slice(0, 3)).toEqual(['katana-zero', 'lost-in-play', 'terraria']);
  });

  it('el mejor precio es el de la oferta vigente más barata', () => {
    expect(bestOffer(GAMES.find((g) => g.slug === 'celeste')!, now).priceCents).toBe(499);
  });
});

describe('niveles de PC', () => {
  it('muy básica incluye lo que corre con 4 GB y gráfica integrada', () => {
    const slugs = run('pc', { sort: 'az' }, 'muy-basica');
    expect(slugs).toContain('brawlhalla');
    expect(slugs).toContain('terraria');
    expect(slugs).not.toContain('stray');
    expect(slugs).not.toContain('unturned');
  });

  it('los niveles son acumulativos', () => {
    const a = tierGames(GAMES, tier('muy-basica')).length;
    const b = tierGames(GAMES, tier('basica')).length;
    const c = tierGames(GAMES, tier('intermedia')).length;
    expect([a, b, c]).toEqual([12, 17, 18]);
  });

  it('puede mostrar solo gratis o solo ofertas dentro del nivel', () => {
    expect(run('pc', { kind2: 'free' }, 'basica').sort()).toEqual(['brawlhalla', 'dota-2', 'team-fortress-2', 'unturned']);
    expect(run('pc', { kind2: 'deal' }, 'basica')).not.toContain('brawlhalla');
  });
});
