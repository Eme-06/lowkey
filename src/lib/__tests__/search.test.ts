// Pruebas del buscador: normalización (acentos, signos), relevancia, combinación de palabras y límites.
import { describe, expect, it } from 'vitest';
import { GAMES } from '@/content/games';
import { matchGame, defaultFilters } from '@/lib/filters';
import { matchesQuery, normalizeText, parseRam, searchGames, withOffers } from '@/lib/search';
import type { Game } from '@/lib/types';
import { TIERS } from '@/content/catalog';

const base = GAMES[0];
const fake = (title: string, genre: string, over: Partial<Game> = {}): Game => ({ ...base, slug: normalizeText(title).replace(/ /g, '-'), title, genre, ...over });

const titles = (games: Game[]) => games.map((g) => g.title);

describe('normalizeText', () => {
  it('quita mayúsculas, acentos y signos', () => {
    expect(normalizeText('Pokémon: Rojo')).toBe('pokemon rojo');
    expect(normalizeText('Half-Life 2')).toBe('half life 2');
    expect(normalizeText('  ÑANDÚ   Acción!! ')).toBe('nandu accion');
    expect(normalizeText('KATANA ZERO')).toBe('katana zero');
  });

  it('conserva letras y números de otros alfabetos', () => {
    expect(normalizeText('ゲーム 2')).toContain('2');
    expect(normalizeText('Ωmega')).toBe('ωmega');
  });

  it('un texto sin letras ni números queda vacío', () => {
    expect(normalizeText('  -- ¿? ')).toBe('');
  });
});

describe('parseRam', () => {
  it('entiende un número solo como RAM', () => {
    expect(parseRam('4')).toBe(4);
    expect(parseRam(' 8 GB ')).toBe(8);
    expect(parseRam('16gb')).toBe(16);
    expect(parseRam('2 g')).toBe(2);
  });

  it('no confunde un nombre con la RAM', () => {
    for (const t of ['', '0', 'celeste', '4 gigas', '4 celeste', '123', 'half life 2', '4.5']) expect(parseRam(t), t).toBeNull();
  });
});

describe('searchGames con el catálogo real', () => {
  it('encuentra por nombre completo, parcial y sin importar mayúsculas', () => {
    for (const q of ['celeste', 'CELESTE', 'Celest', 'leste', '  celeste  ']) expect(titles(searchGames(GAMES, q)), q).toContain('Celeste');
  });

  it('encuentra "Vampire Survivors" con guion, sin espacio o con una sola palabra', () => {
    for (const q of ['vampire survivors', 'vampire-survivors', 'vampiresurvivors', 'survivors', 'vamp']) {
      expect(titles(searchGames(GAMES, q)), q).toContain('Vampire Survivors');
    }
  });

  it('una búsqueda vacía o solo de signos no devuelve nada', () => {
    for (const q of ['', '   ', '-', '¿?']) expect(searchGames(GAMES, q), q).toEqual([]);
  });

  it('algo que no existe no devuelve nada', () => {
    expect(searchGames(GAMES, 'zzzzzz')).toEqual([]);
    expect(searchGames(GAMES, 'celeste zzzzzz')).toEqual([]); // todas las palabras deben aparecer
  });

  it('el nombre exacto sale primero', () => {
    expect(searchGames(GAMES, 'celeste')[0].title).toBe('Celeste');
  });

  it('cada juego del catálogo se encuentra buscando su propio nombre', () => {
    for (const g of GAMES) expect(titles(searchGames(GAMES, g.title)), g.title).toContain(g.title);
  });
});

describe('searchGames: acentos, relevancia y combinaciones', () => {
  const pool = [
    fake('Pokémon: Rojo', 'Aventura'),
    fake('Plataformas Extremas', 'Acción'),
    fake('Salto', 'Plataformas'),
    fake('Half-Life 2', 'Acción'),
    fake('Ñandú Veloz', 'Carreras'),
  ];

  it('no distingue acentos, en ningún sentido', () => {
    expect(titles(searchGames(pool, 'pokemon'))).toEqual(['Pokémon: Rojo']);
    expect(titles(searchGames(pool, 'pokémon'))).toEqual(['Pokémon: Rojo']);
    expect(titles(searchGames(pool, 'accion'))).toEqual(['Half-Life 2', 'Plataformas Extremas']);
    expect(titles(searchGames(pool, 'nandu'))).toEqual(['Ñandú Veloz']);
  });

  it('"halflife" encuentra "Half-Life 2" aunque el nombre lleve guion', () => {
    expect(titles(searchGames(pool, 'halflife'))).toEqual(['Half-Life 2']);
    expect(titles(searchGames(pool, 'half life'))).toEqual(['Half-Life 2']);
  });

  it('el nombre pesa más que el género', () => {
    // "plataformas" está en el NOMBRE de uno y en el GÉNERO de otro: gana el nombre.
    expect(titles(searchGames(pool, 'plataformas'))).toEqual(['Plataformas Extremas', 'Salto']);
  });

  it('se pueden combinar palabras del nombre y del género', () => {
    expect(titles(searchGames(pool, 'salto plataformas'))).toEqual(['Salto']);
    expect(titles(searchGames(pool, 'half accion'))).toEqual(['Half-Life 2']);
  });

  it('respeta el límite y ordena alfabéticamente los empates', () => {
    const many = ['Beta Uno', 'Alfa Uno', 'Gamma Uno', 'Delta Uno'].map((t) => fake(t, 'Aventura'));
    expect(titles(searchGames(many, 'uno'))).toEqual(['Alfa Uno', 'Beta Uno', 'Delta Uno', 'Gamma Uno']);
    expect(titles(searchGames(many, 'uno', 2))).toEqual(['Alfa Uno', 'Beta Uno']);
  });

  it('no modifica la lista original', () => {
    const copy = [...pool];
    searchGames(pool, 'a');
    expect(pool).toEqual(copy);
  });

  it('escala: 5 000 juegos se buscan al instante', () => {
    const big = Array.from({ length: 5000 }, (_, i) => fake(`Juego número ${i} de prueba`, i % 2 ? 'Acción' : 'Aventura'));
    const t0 = performance.now();
    const found = searchGames(big, 'numero 4999');
    expect(performance.now() - t0).toBeLessThan(500);
    expect(titles(found)).toContain('Juego número 4999 de prueba');
  });
});

describe('matchesQuery y el filtro de los listados', () => {
  it('una búsqueda vacía coincide con todo', () => {
    expect(matchesQuery(base, '')).toBe(true);
    expect(matchesQuery(base, '   ')).toBe(true);
  });

  it('coincide por nombre o género sin acentos', () => {
    const g = fake('Pokémon: Rojo', 'Acción');
    expect(matchesQuery(g, 'pokemon')).toBe(true);
    expect(matchesQuery(g, 'ACCION')).toBe(true);
    expect(matchesQuery(g, 'zelda')).toBe(false);
  });

  it('el filtro de texto de los listados usa la misma regla (ya no distingue acentos)', () => {
    const g = fake('Pokémon: Rojo', 'Acción', { kind: 'deal' });
    const f = { ...defaultFilters('deals'), q: 'pokemon' };
    expect(matchGame(g, f, 'deals', TIERS[0], new Date('2026-10-15T12:00:00Z'))).toBe(true);
    expect(matchGame(g, { ...f, q: 'zelda' }, 'deals', TIERS[0], new Date('2026-10-15T12:00:00Z'))).toBe(false);
  });
});

describe('withOffers', () => {
  it('quita los juegos sin ninguna oferta con precio (no se pueden pintar)', () => {
    const sin = fake('Sin ofertas', 'Acción', { offers: [] });
    expect(titles(withOffers([base, sin]))).toEqual([base.title]);
  });
});
