// Pruebas de validación del catálogo.
import { describe, expect, it } from 'vitest';
import { GAMES } from '@/content/games';
import { getNow } from '@/lib/dates';
import { validateGames } from '@/lib/schema';
import type { Game } from '@/lib/types';

const now = getNow();
const deal = () => structuredClone(GAMES.find((g) => g.slug === 'terraria')!) as Game;
const free = () => structuredClone(GAMES.find((g) => g.slug === 'brawlhalla')!) as Game;

describe('catálogo real', () => {
  it('cumple todas las reglas de validación', () => {
    expect(validateGames(GAMES, now)).toEqual([]);
  });

  it('todos los enlaces son HTTPS y apuntan a la tienda oficial', () => {
    for (const g of GAMES) {
      expect(g.sourceUrl.startsWith('https://store.steampowered.com/app/')).toBe(true);
      g.offers.forEach((o) => expect(o.url.startsWith('https://store.steampowered.com/app/')).toBe(true));
    }
  });
});

describe('validación de fichas', () => {
  it('rechaza un precio negativo', () => {
    const g = deal();
    g.offers[0].priceUsd = -5;
    expect(validateGames([g], now).length).toBeGreaterThan(0);
  });

  it('rechaza precios con más de 2 decimales', () => {
    const g = deal();
    g.offers[0].priceUsd = 4.999;
    expect(validateGames([g], now).join(' ')).toContain('2 decimales');
  });

  it('rechaza enlaces que no son HTTPS', () => {
    const g = deal();
    g.offers[0].url = 'http://store.example.com/';
    expect(validateGames([g], now).join(' ')).toContain('HTTPS');
  });

  it('rechaza una vigencia anterior a la revisión', () => {
    const g = deal();
    g.offers[0].validUntil = '2020-01-01T00:00:00Z';
    expect(validateGames([g], now).join(' ')).toContain('vigencia');
  });

  it('rechaza una oferta sin descuento', () => {
    const g = deal();
    delete g.offers[0].discount;
    expect(validateGames([g], now).join(' ')).toContain('descuento');
  });

  it('rechaza un descuento que no cuadra con los precios', () => {
    const g = deal();
    g.offers[0].discount = 10;
    expect(validateGames([g], now).join(' ')).toContain('no coincide');
  });

  it('rechaza un precio anterior menor o igual al actual', () => {
    const g = deal();
    g.offers[0].oldPriceUsd = g.offers[0].priceUsd;
    expect(validateGames([g], now).join(' ')).toContain('precio anterior');
  });

  it('rechaza un juego gratis con precio mayor que 0', () => {
    const g = free();
    g.offers[0].priceUsd = 5;
    expect(validateGames([g], now).join(' ')).toContain('gratis debe costar 0');
  });

  it('exige fecha de vencimiento en promociones temporales', () => {
    const g = free();
    g.kind = 'temp';
    expect(validateGames([g], now).join(' ')).toContain('fecha de vencimiento');
  });

  it('rechaza una revisión con fecha futura', () => {
    const g = deal();
    g.offers[0].checkedAt = '2030-01-01T00:00:00Z';
    expect(validateGames([g], now).join(' ')).toContain('fecha futura');
  });

  it('rechaza slugs repetidos', () => {
    expect(validateGames([deal(), deal()], now).join(' ')).toContain('slug repetido');
  });

  it('exige requisitos y fuente', () => {
    const g = deal() as unknown as Record<string, unknown>;
    delete g.requirements;
    delete g.sourceUrl;
    expect(validateGames([g as unknown as Game], now).length).toBeGreaterThan(0);
  });
});
