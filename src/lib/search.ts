// Búsqueda de juegos por nombre o género. Pura (sin React): la usan el buscador de la cabecera, el de la portada,
// la página de resultados y el filtro de los listados, para que todos encuentren lo mismo.
//
// Reglas:
//  · no distingue mayúsculas ni acentos ni signos: "pokemon" encuentra "Pokémon: Rojo", "half life" encuentra "Half-Life";
//  · cada palabra escrita debe aparecer en el nombre o en el género (se pueden combinar: "plataformas celeste");
//  · se ordena por relevancia: primero las palabras que empiezan igual que el nombre, luego las que están dentro, luego el género.
import { availableOffers } from './games';
import type { Game } from './types';

/** Juegos que se pueden mostrar con precio: con al menos una oferta vigente (sin ella ni las tarjetas ni los listados pueden pintarlos). */
export const withOffers = (games: Game[]): Game[] => games.filter((g) => availableOffers(g).length > 0);

/** "4", "4 GB" u "8gb" → 4 u 8 (en la portada, un número solo se entiende como la RAM del PC). Otra cosa → null. */
export function parseRam(text: string): number | null {
  const m = /^\s*(\d{1,2})\s*(?:gb|g)?\s*$/i.exec(text);
  const n = m ? Number(m[1]) : Number.NaN;
  return n > 0 ? n : null;
}

/** Minúsculas, sin acentos ni signos: "Pokémon: Rojo" → "pokemon rojo". */
export function normalizeText(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

const WORD_START = 100;
const IN_TITLE = 60;
const IN_COMPACT_TITLE = 50;
const IN_GENRE = 30;
const TITLE_STARTS_WITH_QUERY = 50;
const TITLE_IS_QUERY = 100;

interface Prepared {
  title: string;
  words: string[];
  compact: string;
  genre: string;
}

const prepare = (g: Game): Prepared => {
  const title = normalizeText(g.title);
  return { title, words: title.split(' '), compact: title.replace(/ /g, ''), genre: normalizeText(g.genre) };
};

/** Puntos de una palabra de la búsqueda contra un juego; 0 si no aparece en ningún sitio. */
function scoreToken(t: string, p: Prepared): number {
  if (p.words.some((w) => w.startsWith(t))) return WORD_START;
  if (p.title.includes(t)) return IN_TITLE;
  if (p.compact.includes(t)) return IN_COMPACT_TITLE; // "halflife" encuentra "Half-Life 2"
  if (p.genre.includes(t)) return IN_GENRE;
  return 0;
}

/** Puntos de un juego para una búsqueda ya normalizada; 0 si no coincide. */
function scoreGame(g: Game, q: string, tokens: string[]): number {
  const p = prepare(g);
  let total = 0;
  for (const t of tokens) {
    const s = scoreToken(t, p);
    if (s === 0) return 0; // todas las palabras deben aparecer
    total += s;
  }
  if (p.title === q) total += TITLE_IS_QUERY;
  else if (p.title.startsWith(q)) total += TITLE_STARTS_WITH_QUERY;
  return total;
}

/** Juegos que coinciden con la búsqueda, del más al menos relevante. Con búsqueda vacía no devuelve nada. */
export function searchGames(games: Game[], query: string, limit = Number.POSITIVE_INFINITY): Game[] {
  const q = normalizeText(query);
  if (!q) return [];
  const tokens = q.split(' ');
  return games
    .map((game) => ({ game, score: scoreGame(game, q, tokens) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.game.title.localeCompare(b.game.title, 'es'))
    .slice(0, limit)
    .map((r) => r.game);
}

/** ¿Este juego coincide con la búsqueda? (para los filtros de los listados; una búsqueda vacía coincide con todo). */
export function matchesQuery(g: Game, query: string): boolean {
  const q = normalizeText(query);
  return !q || scoreGame(g, q, q.split(' ')) > 0;
}
