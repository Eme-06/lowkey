// Genera supabase/seed.sql desde el catálogo editorial. Uso: npm run db:seed
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STORES } from '../src/content/catalog.ts';
import { GAMES } from '../src/content/games.ts';
import { buildSeedSql } from './seed-sql.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'supabase', 'seed.sql');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, buildSeedSql(GAMES, Object.values(STORES)), 'utf8');
console.log(`Semilla escrita en ${out}: ${GAMES.length} juegos, ${GAMES.reduce((n, g) => n + g.offers.length, 0)} ofertas.`);
