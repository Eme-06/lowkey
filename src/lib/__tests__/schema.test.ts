// Pruebas de validación del catálogo.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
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

describe('modelo de ofertas', () => {
  it('todas las ofertas son de EE. UU., en USD, con importes enteros en centavos', () => {
    for (const g of GAMES) {
      for (const o of g.offers) {
        expect(o.region).toBe('US');
        expect(o.currency).toBe('USD');
        expect(Number.isInteger(o.priceCents)).toBe(true);
        if (o.oldPriceCents !== undefined) expect(Number.isInteger(o.oldPriceCents)).toBe(true);
      }
    }
  });

  it('cada juego tiene su número de Steam y coincide con la ficha oficial', () => {
    for (const g of GAMES) expect(g.sourceUrl).toContain(`/app/${g.steamAppId}/`);
  });
});

describe('portadas', () => {
  it('cada juego tiene su copia local, con permiso confirmado y origen HTTPS', () => {
    for (const g of GAMES) {
      expect(existsSync(join(process.cwd(), 'public', g.image.src)), `${g.slug}: falta ${g.image.src}`).toBe(true);
      expect(g.image.rights).not.toBe('pending');
      expect(g.image.remoteUrl.startsWith('https://')).toBe(true);
      expect(g.image.alt.length).toBeGreaterThan(0);
    }
  });

  it('rechaza una imagen sin permiso confirmado', () => {
    const g = deal();
    g.image.rights = 'pending';
    expect(validateGames([g], now).join(' ')).toContain('permiso');
  });

  it('rechaza una copia local fuera de /juegos/', () => {
    const g = deal();
    g.image.src = '/otra/ruta.jpg';
    expect(validateGames([g], now).join(' ')).toContain('/juegos/');
  });
});

describe('validación de fichas', () => {
  it('rechaza un precio negativo', () => {
    const g = deal();
    g.offers[0].priceCents = -500;
    expect(validateGames([g], now).length).toBeGreaterThan(0);
  });

  it('rechaza importes con decimales (deben ser centavos enteros)', () => {
    const g = deal();
    g.offers[0].priceCents = 499.9;
    expect(validateGames([g], now).join(' ')).toContain('entero');
  });

  it('rechaza una oferta repetida para la misma tienda, país y moneda', () => {
    const g = deal();
    g.offers.push(structuredClone(g.offers[0]));
    expect(validateGames([g], now).join(' ')).toContain('oferta repetida');
  });

  it('rechaza un sourceUrl que no corresponde al número de Steam', () => {
    const g = deal();
    g.steamAppId = 1;
    expect(validateGames([g], now).join(' ')).toContain('steamAppId');
  });

  it('rechaza un enlace de afiliado que no es HTTPS', () => {
    const g = deal();
    g.offers[0].affiliateUrl = 'http://afiliado.example.com/';
    expect(validateGames([g], now).join(' ')).toContain('HTTPS');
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
    g.offers[0].oldPriceCents = g.offers[0].priceCents;
    expect(validateGames([g], now).join(' ')).toContain('precio anterior');
  });

  it('rechaza un juego gratis con precio mayor que 0', () => {
    const g = free();
    g.offers[0].priceCents = 500;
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
