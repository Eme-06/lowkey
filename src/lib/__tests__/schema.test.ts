import { describe, expect, it } from 'vitest';
import { GAMES } from '@/content/games';
import { getNow } from '@/lib/dates';
import { validateGames } from '@/lib/schema';
import type { Game } from '@/lib/types';

const now = getNow();
const base = () => structuredClone(GAMES.find((g) => g.slug === 'rally-barrio')!) as Game;
const free = () => structuredClone(GAMES.find((g) => g.slug === 'neon-drifters')!) as Game;

describe('catálogo de ejemplo', () => {
  it('cumple todas las reglas de validación', () => {
    expect(validateGames(GAMES, now)).toEqual([]);
  });
});

describe('validación de fichas', () => {
  it('rechaza un precio negativo', () => {
    const g = base();
    g.offers[0].priceDop = -5;
    expect(validateGames([g], now).length).toBeGreaterThan(0);
  });

  it('rechaza enlaces que no son HTTPS', () => {
    const g = base();
    g.offers[0].url = 'http://store.example.com/';
    expect(validateGames([g], now).join(' ')).toContain('HTTPS');
  });

  it('rechaza una vigencia anterior a la revisión', () => {
    const g = base();
    g.offers[0].validUntil = '2020-01-01T00:00:00Z';
    expect(validateGames([g], now).join(' ')).toContain('vigencia');
  });

  it('rechaza una oferta sin descuento', () => {
    const g = base();
    delete g.offers[0].discount;
    expect(validateGames([g], now).join(' ')).toContain('descuento');
  });

  it('rechaza un precio anterior menor o igual al actual', () => {
    const g = base();
    g.offers[0].oldPriceDop = g.offers[0].priceDop;
    expect(validateGames([g], now).join(' ')).toContain('precio anterior');
  });

  it('rechaza un juego gratis con precio mayor que 0', () => {
    const g = free();
    g.offers[0].priceDop = 100;
    expect(validateGames([g], now).join(' ')).toContain('gratis debe costar 0');
  });

  it('exige fecha de vencimiento en promociones temporales', () => {
    const g = GAMES.find((x) => x.slug === 'caverna-pixel')!;
    const copy = structuredClone(g) as Game;
    copy.offers[0].validUntil = null;
    expect(validateGames([copy], now).join(' ')).toContain('fecha de vencimiento');
  });

  it('rechaza una revisión con fecha futura', () => {
    const g = base();
    g.offers[0].checkedAt = '2030-01-01T00:00:00Z';
    expect(validateGames([g], now).join(' ')).toContain('fecha futura');
  });

  it('rechaza slugs repetidos', () => {
    expect(validateGames([base(), base()], now).join(' ')).toContain('slug repetido');
  });
});
