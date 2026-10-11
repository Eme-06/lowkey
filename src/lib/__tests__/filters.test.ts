import { describe, expect, it } from 'vitest';
import { GAMES } from '@/content/games';
import { TIERS } from '@/content/catalog';
import { getNow } from '@/lib/dates';
import { defaultFilters, filterAndSort, tierGames, type Filters, type ListMode } from '@/lib/filters';

const now = getNow();
const tier = (id: string) => TIERS.find((t) => t.id === id)!;
const run = (mode: ListMode, patch: Partial<Filters> = {}, tierId = 'muy-basica') =>
  filterAndSort(GAMES, { ...defaultFilters(mode, tierId as Filters['tier']), ...patch }, mode, tier(tierId), now).map((g) => g.slug);

describe('listados por tipo', () => {
  it('ofertas solo incluye juegos en oferta', () => {
    const slugs = run('deals');
    expect(slugs).toContain('rally-barrio');
    expect(slugs).not.toContain('neon-drifters');
  });

  it('gratis solo incluye juegos gratis', () => {
    const slugs = run('free');
    expect(slugs).toContain('neon-drifters');
    expect(slugs).not.toContain('rally-barrio');
  });

  it('gratis filtra por tipo', () => {
    expect(run('free', { type: 'temp' }).sort()).toEqual(['caverna-pixel', 'luna-run']);
  });
});

describe('filtros de ofertas', () => {
  it('descuento mínimo del 60 %', () => {
    expect(run('deals', { disc: 60 }).sort()).toEqual(['colmado-rush', 'dragon-byte', 'legado-de-hierro', 'salsa-beat', 'velocidad-total']);
  });

  it('precio máximo usa el mejor precio de las tiendas', () => {
    const slugs = run('deals', { maxDop: 200 });
    expect(slugs.sort()).toEqual(['dragon-byte', 'fortaleza-8bit', 'mini-metro-sur', 'salsa-beat']);
  });

  it('solo nuevos lanzamientos', () => {
    expect(run('deals', { onlyNew: true }).sort()).toEqual(['aurora-strike', 'mar-de-sal']);
  });

  it('filtra por tienda disponible', () => {
    const slugs = run('deals', { stores: ['gog'] });
    expect(slugs).toContain('rally-barrio');
    expect(slugs).not.toContain('dragon-byte');
  });

  it('vence en 3 días o menos', () => {
    const slugs = run('deals', { soon: true });
    expect(slugs).toContain('dragon-byte');
    expect(slugs).toContain('legado-de-hierro');
    expect(slugs).not.toContain('aurora-strike');
  });

  it('busca por título o género', () => {
    expect(run('deals', { q: 'carreras' }).sort()).toEqual(['rally-barrio', 'velocidad-total']);
  });
});

describe('orden', () => {
  it('mayor descuento primero', () => {
    expect(run('deals', { sort: 'desc' })[0]).toBe('legado-de-hierro');
  });

  it('menor precio primero', () => {
    expect(run('deals', { sort: 'precio' })[0]).toBe('fortaleza-8bit');
  });

  it('vence pronto pone antes lo que vence antes y al final lo que no vence', () => {
    const slugs = run('deals', { sort: 'vence' });
    expect(slugs[0]).toBe('dragon-byte');
    expect(slugs.slice(-2).sort()).toEqual(['fortaleza-8bit', 'mini-metro-sur']);
  });
});

describe('niveles de PC', () => {
  it('el nivel muy básico solo incluye lo que corre con 4 GB y gráfica integrada', () => {
    const slugs = run('pc', {}, 'muy-basica');
    expect(slugs).toContain('neon-drifters');
    expect(slugs).not.toContain('caverna-pixel');
    expect(slugs).not.toContain('titan-urbano');
  });

  it('los niveles son acumulativos', () => {
    const a = tierGames(GAMES, tier('muy-basica')).length;
    const b = tierGames(GAMES, tier('basica')).length;
    const c = tierGames(GAMES, tier('intermedia')).length;
    expect(a).toBeLessThan(b);
    expect(b).toBeLessThan(c);
    expect(c).toBe(GAMES.length);
  });

  it('puede mostrar solo gratis o solo ofertas dentro del nivel', () => {
    expect(run('pc', { kind2: 'free' }, 'basica').every((s) => !['rally-barrio', 'dragon-byte'].includes(s))).toBe(true);
    expect(run('pc', { kind2: 'deal' }, 'basica')).toContain('rally-barrio');
  });
});
