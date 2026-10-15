// Importa juegos de la tienda de Steam al catálogo de LowKey.
//
//   node scripts/import-steam.ts --deals 35 --free 5
//
// Qué hace: busca en Steam juegos para Windows con español (en oferta y gratis), lee la ficha de cada uno, se queda con los que
// cumplen el criterio (RAM mínima, precio, sin contenido para adultos, requisitos legibles…), descarga su portada a
// public/juegos/ y escribe src/content/games.imported.ts. Después hay que regenerar la semilla (npm run db:seed).
//
// Opciones: --deals N (35) · --free N (5) · --max-ram GB (8) · --max-price USD (15) · --scan N (candidatos máximos por tipo, 160)
//           --max-gpu ninguna|integrada|entrada|dedicada (entrada: LowKey es para PCs modestas, no entran juegos que piden tarjeta potente)
//           --delay ms (1600) · --dry (no descarga portadas ni escribe nada: solo cuenta y muestra)
//
// Cuidado con Steam: su API no es oficial y limita las peticiones (~200 cada 5 min). Por eso va a 1 petición cada 1,6 s, guarda cada
// respuesta en scripts/.cache/ (si se interrumpe, al repetirlo no vuelve a pedir lo ya leído) y, si Steam limita, espera y reintenta.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CURATED_GAMES } from '../src/content/games.ts';
import type { Game, GpuLevel } from '../src/lib/types.ts';
import { buildGame, type SteamDetails } from './steam-import.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = join(root, 'scripts', '.cache', 'steam');
const OUT = join(root, 'src', 'content', 'games.imported.ts');
const IMAGES = join(root, 'public', 'juegos');
const UA = 'Mozilla/5.0 (compatible; LowKeyImporter/1.0)';

// ---------------------------------------------------------------- opciones

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(`--${name}`);
const opt = (name: string, fallback: number): number => {
  const i = args.indexOf(`--${name}`);
  const v = i >= 0 ? Number(args[i + 1]) : Number.NaN;
  return Number.isFinite(v) && v >= 0 ? v : fallback;
};
const WANT_DEALS = opt('deals', 35);
const WANT_FREE = opt('free', 5);
const MAX_RAM = opt('max-ram', 8);
const MAX_PRICE = opt('max-price', 15);
const SCAN = opt('scan', 160);
const DELAY = opt('delay', 1600);
const DRY = flag('dry');
const gpuArg = args[args.indexOf('--max-gpu') + 1];
const MAX_GPU: GpuLevel = (['ninguna', 'integrada', 'entrada', 'dedicada'] as const).find((g) => g === gpuArg) ?? 'entrada';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const log = (...a: unknown[]) => console.log(...a);

// ---------------------------------------------------------------- red (con espera y reintentos si Steam limita)

let lastCall = 0;
async function politeFetch(url: string): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    const wait = lastCall + DELAY - Date.now();
    if (wait > 0) await sleep(wait);
    lastCall = Date.now();
    let res: Response | null = null;
    try {
      res = await fetch(url, { headers: { 'user-agent': UA, accept: 'application/json,text/html,image/*' }, signal: AbortSignal.timeout(20_000) });
    } catch (e) {
      if (attempt >= 3) throw new Error(`sin conexión con Steam: ${e instanceof Error ? e.message : String(e)}`);
    }
    if (res && res.ok) return res;
    const status = res?.status ?? 0;
    if (res && ![403, 429, 500, 502, 503, 504].includes(status)) throw new Error(`Steam respondió ${status} para ${url}`);
    if (attempt >= 3) throw new Error(`Steam sigue limitando las peticiones (${status || 'sin respuesta'}). Espera unos minutos y repite: lo ya leído está en caché.`);
    const pause = 60_000 * (attempt + 1);
    log(`   ⏳ Steam respondió ${status || 'sin respuesta'}; espero ${pause / 1000} s y reintento…`);
    await sleep(pause);
  }
}

async function searchIds(kind: 'deals' | 'free', start: number): Promise<number[]> {
  const base = 'https://store.steampowered.com/search/results/?query&count=100&category1=998&os=win&supportedlang=spanish&cc=us&l=english&infinite=1';
  const filter = kind === 'deals' ? `&specials=1&maxprice=${MAX_PRICE}` : '&maxprice=free';
  const res = await politeFetch(`${base}${filter}&start=${start}`);
  const json = (await res.json()) as { results_html?: string };
  const ids = [...(json.results_html ?? '').matchAll(/data-ds-appid="(\d+)"/g)].map((m) => Number(m[1])); // los paquetes llevan "123,456": se descartan
  return [...new Set(ids)];
}

async function getDetails(id: number): Promise<SteamDetails | null> {
  const file = join(CACHE, `${id}.json`);
  let raw: unknown;
  if (existsSync(file)) raw = JSON.parse(readFileSync(file, 'utf8'));
  else {
    const res = await politeFetch(`https://store.steampowered.com/api/appdetails?appids=${id}&cc=us&l=spanish`);
    raw = await res.json();
    mkdirSync(CACHE, { recursive: true });
    writeFileSync(file, JSON.stringify(raw));
  }
  const entry = (raw as Record<string, { success?: boolean; data?: SteamDetails }> | null)?.[String(id)];
  return entry?.success ? (entry.data ?? null) : null;
}

async function downloadImage(url: string, dest: string): Promise<boolean> {
  if (existsSync(dest)) return true;
  try {
    const res = await politeFetch(url);
    if (!(res.headers.get('content-type') ?? '').includes('image/jpeg')) return false;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 2_000 || buf.length > 800_000) return false;
    writeFileSync(dest, buf);
    return true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------- selección

const reasons = new Map<string, number>();
const reject = (r: string) => reasons.set(r, (reasons.get(r) ?? 0) + 1);

async function collect(kind: 'deals' | 'free', want: number, taken: Set<string>, takenIds: Set<number>): Promise<Game[]> {
  const found: Game[] = [];
  let scanned = 0;
  const nowIso = new Date().toISOString();
  log(`\n▶ ${kind === 'deals' ? 'Ofertas' : 'Juegos gratis'}: busco ${want} (máx. ${SCAN} candidatos)`);
  for (let start = 0; found.length < want && scanned < SCAN; start += 100) {
    const ids = await searchIds(kind, start);
    if (!ids.length) break;
    for (const id of ids) {
      if (found.length >= want || scanned >= SCAN) break;
      if (takenIds.has(id)) continue;
      scanned++;
      const details = await getDetails(id);
      if (!details) { reject('Steam no devolvió la ficha'); continue; }
      const res = buildGame(details, { appId: id, nowIso, maxRamGb: MAX_RAM, maxPriceCents: MAX_PRICE * 100, maxGpu: MAX_GPU, takenSlugs: taken });
      if (!res.ok) { reject(res.reason); continue; }
      found.push(res.game);
      taken.add(res.game.slug);
      takenIds.add(id);
      process.stdout.write(`   ✓ ${String(found.length).padStart(2)}/${want}  ${res.game.title}  (${scanned} revisados)\n`);
    }
  }
  return found;
}

// ---------------------------------------------------------------- salida

function writeCatalog(games: Game[]) {
  const header = [
    '// GENERADO por scripts/import-steam.ts. No editar a mano: vuelve a ejecutar el script.',
    `// ${games.length} juegos leídos de las fichas oficiales de Steam (tienda de EE. UU., dólares). Las descripciones son un texto`,
    '// factual armado con los datos de la ficha; el nivel de gráfica se calcula con un criterio conservador (ver scripts/steam-import.ts).',
    "import type { Game } from '@/lib/types';",
    '',
    'export const IMPORTED_GAMES: Game[] = ',
  ].join('\n');
  writeFileSync(OUT, `${header}${JSON.stringify(games, null, 2)};\n`, 'utf8');
}

/** `DATA_AS_OF` (src/lib/dates.ts) es el momento de la última verificación: debe ser igual o posterior a la revisión de cada ficha. */
function touchDataAsOf(iso: string) {
  const file = join(root, 'src', 'lib', 'dates.ts');
  const src = readFileSync(file, 'utf8');
  const next = src.replace(/export const DATA_AS_OF = '[^']*';/, `export const DATA_AS_OF = '${iso}';`);
  if (next === src && !src.includes(iso)) throw new Error('No encontré DATA_AS_OF en src/lib/dates.ts');
  writeFileSync(file, next, 'utf8');
}

async function main() {
  const curatedIds = new Set(CURATED_GAMES.map((g) => g.steamAppId));
  const taken = new Set(CURATED_GAMES.map((g) => g.slug));
  const takenIds = new Set(curatedIds);
  log(`Importación desde Steam${DRY ? ' (SIN escribir nada: --dry)' : ''}: ${WANT_DEALS} ofertas + ${WANT_FREE} gratis · RAM ≤ ${MAX_RAM} GB · gráfica ≤ ${MAX_GPU} · precio ≤ US$ ${MAX_PRICE}`);

  const deals = await collect('deals', WANT_DEALS, taken, takenIds);
  const free = await collect('free', WANT_FREE, taken, takenIds);
  let games = [...deals, ...free];

  if (!DRY) {
    mkdirSync(IMAGES, { recursive: true });
    log(`\n▶ Descargando ${games.length} portadas…`);
    const kept: Game[] = [];
    for (const g of games) {
      if (await downloadImage(g.image.remoteUrl, join(IMAGES, `${g.slug}.jpg`))) kept.push(g);
      else reject('portada no descargable');
    }
    games = kept;
    writeCatalog(games);
    touchDataAsOf(new Date().toISOString());
  }

  log('\n──────── Resumen ────────');
  log(`Aceptados: ${games.length} (${games.filter((g) => g.kind === 'deal').length} ofertas, ${games.filter((g) => g.kind === 'f2p').length} gratis)`);
  const gpus = new Map<string, number>();
  for (const g of games) gpus.set(g.gpu, (gpus.get(g.gpu) ?? 0) + 1);
  log(`Nivel de gráfica: ${[...gpus].map(([k, v]) => `${k} ${v}`).join(' · ')}`);
  log(`Con español: ${games.filter((g) => g.spanish).length}/${games.length}`);
  log('Descartados por motivo:');
  for (const [r, n] of [...reasons].sort((a, b) => b[1] - a[1])) log(`  ${String(n).padStart(4)}  ${r}`);
  if (!DRY) log(`\nEscrito: ${OUT}\nSiguiente paso: npm run db:seed y revisar las fichas.`);
}

main().catch((e) => {
  console.error(`\n✗ ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
});
