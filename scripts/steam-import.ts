// Lógica pura de la importación de juegos desde la tienda de Steam. La usa scripts/import-steam.ts y se prueba aparte
// (scripts/__tests__/steam-import.test.ts). No hace ninguna petición ni toca archivos.
//
// Criterio general: ante la duda, NO se publica o se elige la opción más exigente. Es preferible dejar un juego fuera
// (o marcarlo como que pide gráfica dedicada) que prometer que "corre en tu PC" y que no sea verdad.
import type { Game, GpuLevel, Requirement, SpanishSupport } from '../src/lib/types.ts';

/** Lo que usamos de la respuesta de `store.steampowered.com/api/appdetails`. */
export interface SteamDetails {
  type?: string;
  name?: string;
  is_free?: boolean;
  required_age?: number | string;
  supported_languages?: string;
  header_image?: string;
  genres?: Array<{ id?: string; description: string }>;
  categories?: Array<{ id: number; description: string }>;
  platforms?: { windows?: boolean };
  /** Sin requisitos, Steam devuelve una lista vacía en lugar de un objeto. */
  pc_requirements?: { minimum?: string; recommended?: string } | unknown[];
  price_overview?: { currency: string; initial: number; final: number; discount_percent: number };
  content_descriptors?: { ids?: number[] };
}

// ---------------------------------------------------------------- texto

const ENTITIES: Record<string, string> = { '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&reg;': '', '&trade;': '', '&copy;': '' };

/** HTML de Steam → texto plano en una sola línea. */
export function stripHtml(html: string | undefined | null): string {
  return (html ?? '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, (e) => ENTITIES[e.toLowerCase()] ?? ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

type ReqKey = 'os' | 'cpu' | 'ram' | 'gpu' | 'disk';

function labelKey(label: string): ReqKey | null {
  if (/^(so|sistema operativo|os)\b/.test(label)) return 'os';
  if (/procesador|processor|cpu/.test(label)) return 'cpu';
  if (/memoria|memory|\bram\b/.test(label)) return 'ram';
  if (/gr[aá]ficos?|graphics|v[ií]deo|video|tarjeta/.test(label)) return 'gpu';
  if (/almacenamiento|storage|espacio|disco|hard drive|hdd|disk/.test(label)) return 'disk';
  return null;
}

/** Lee la lista de requisitos ("<li><strong>Memoria:</strong> 4 GB de RAM</li>…"). Solo devuelve los campos que encuentra. */
export function parseRequirements(html: string | undefined | null): Partial<Record<ReqKey, string>> {
  const out: Partial<Record<ReqKey, string>> = {};
  for (const li of (html ?? '').split(/<li[^>]*>/i).slice(1)) {
    const m = /<strong>([\s\S]*?)<\/strong>([\s\S]*)/i.exec(li);
    if (!m) continue;
    const label = stripHtml(m[1]).replace(/[:*]/g, '').trim().toLowerCase();
    const value = stripHtml(m[2]).slice(0, 220);
    const key = labelKey(label);
    if (key && value && !out[key]) out[key] = value;
  }
  return out;
}

/** "4 GB de RAM" → 4; "512 MB" → 0.5; "1,5 GB" → 1.5; sin tamaño → undefined. */
export function parseSizeGb(text: string | undefined): number | undefined {
  const m = /(\d+(?:[.,]\d+)?)\s*(tb|gb|mb|gib|mib)\b/i.exec(text ?? '');
  if (!m) return undefined;
  const n = parseFloat(m[1].replace(',', '.'));
  const unit = m[2].toLowerCase();
  const gb = unit === 'tb' ? n * 1024 : unit.startsWith('m') ? n / 1024 : n;
  return gb > 0 ? Math.round(gb * 100) / 100 : undefined;
}

/** 0.5 → "512 MB"; 4 → "4 GB"; 2.5 → "2,5 GB". */
export function fmtSize(gb: number): string {
  return gb < 1 ? `${Math.round(gb * 1024)} MB` : `${String(Math.round(gb * 100) / 100).replace('.', ',')} GB`;
}

export function parseSpanish(languagesHtml: string | undefined): SpanishSupport | undefined {
  const t = stripHtml(languagesHtml).toLowerCase();
  const es = /espa[nñ]ol de espa[nñ]a|spanish - spain/.test(t);
  const latam = /hispanoam[eé]rica|latinoam[eé]rica|latin america/.test(t);
  if (es && latam) return 'both';
  if (latam) return 'latam';
  return es ? 'es' : undefined;
}

/** Género principal en español: el primero que no sea una etiqueta genérica de Steam. */
export function pickGenre(genres: SteamDetails['genres']): string {
  const generic = new Set(['indie', 'casual', 'acceso anticipado', 'early access', 'gratuito', 'free to play', 'multijugador masivo', 'massively multiplayer', 'utilidades', 'diseño e ilustración']);
  const names = (genres ?? []).map((g) => g.description.trim()).filter(Boolean);
  return names.find((n) => !generic.has(n.toLowerCase())) ?? names[0] ?? 'Variado';
}

export function slugify(title: string): string {
  const s = title
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return s.length > 60 ? s.slice(0, 60).replace(/-[^-]*$/, '') || s.slice(0, 60) : s;
}

// ---------------------------------------------------------------- gráfica (criterio editorial, conservador)

const GPU_RANK: Record<GpuLevel, number> = { ninguna: 0, integrada: 1, entrada: 2, dedicada: 3 };

/**
 * Nivel de gráfica que pide el mínimo, con el criterio de src/content/games.ts:
 *   integrada = Intel HD / gráfica integrada · entrada = tarjeta dedicada de gama baja (hasta GTX 650 Ti, HD 77xx)
 *   dedicada  = GTX 660/670 o superior, RTX, RX, R7/R9, Arc…
 * Si el texto menciona varias tarjetas se toma la MÁS exigente, y si no se reconoce ninguna se asume 'dedicada':
 * nunca se promete que un juego corre sin tarjeta dedicada si los requisitos no lo dejan claro.
 */
export function classifyGpu(text: string | undefined): GpuLevel {
  const t = (text ?? '').toLowerCase();
  if (!t.trim() || /no indica|^n\/?a$/.test(t.trim())) return 'dedicada';
  const found: GpuLevel[] = [];

  if (/\brtx\b|\barc\s*a\d|\brx\s*\d|\br9\b|\br7\b|\bvega\s*(56|64)\b/.test(t)) found.push('dedicada');
  for (const m of t.matchAll(/\b(?:gtx|gts|gt)\s*(\d{3,4})\b/g)) {
    const n = Number(m[1]);
    found.push(n <= 659 || (n >= 700 && n <= 749) ? 'entrada' : 'dedicada');
  }
  // "Intel HD 4000" no es una Radeon HD 4000: se quitan las menciones de Intel antes de buscar tarjetas Radeon.
  const withoutIntel = t.replace(/intel\s*(?:\(r\)\s*)?(?:hd|uhd|iris)(?:\s*graphics)?\s*\d{0,4}/g, ' ');
  for (const m of withoutIntel.matchAll(/\bhd\s*(\d{4})\b/g)) {
    const n = Number(m[1]);
    found.push(n >= 2000 && n <= 6999 ? 'entrada' : n >= 7000 && n <= 7799 ? 'entrada' : 'dedicada');
  }
  if (/\bgeforce\s*(?:9|8)\d{3}\b/.test(t)) found.push('entrada');
  if (/intel\s*(?:\(r\)\s*)?(?:hd|uhd|iris|graphics)|\bgma\b|integrad|integrated|vega\s*(?:3|6|8|10|11)\b/.test(t)) found.push('integrada');

  if (!found.length) {
    // Requisitos genéricos y antiguos, sin tarjeta concreta: se asume lo más básico que sigue siendo una gráfica.
    if (/no se requiere|not required|none|\bany\b|cualquier/.test(t) && !/gb|vram/.test(t)) return 'ninguna';
    if (/directx\s*(?:8|9)|opengl\s*(?:1|2)|shader model\s*[23]|\b(?:64|128|256|512)\s*mb/.test(t)) return 'integrada';
    return 'dedicada';
  }
  return found.reduce((a, b) => (GPU_RANK[b] > GPU_RANK[a] ? b : a));
}

// ---------------------------------------------------------------- colores de respaldo de la portada

function hash(s: string): number {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h;
}

function hslToHex(h: number, s: number, l: number): string {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * c).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/** Degradado de respaldo (si la portada no carga): dos tonos que salen del nombre, siempre los mismos para un juego. */
export function artColors(slug: string): [string, string] {
  const h = hash(slug) % 360;
  return [hslToHex(h, 55, 38), hslToHex((h + 40) % 360, 60, 14)];
}

// ---------------------------------------------------------------- ficha completa

export interface BuildOptions {
  appId: number;
  /** Momento de la revisión (ISO 8601). */
  nowIso: string;
  /** RAM mínima máxima, en GB. */
  maxRamGb: number;
  /** Precio máximo en centavos de dólar (solo para juegos de pago). */
  maxPriceCents: number;
  /** Nivel de gráfica máximo que puede pedir el mínimo. LowKey es para PCs modestas: por defecto, 'entrada'. */
  maxGpu: GpuLevel;
  /** Slugs ya usados (fichas a mano y ya importadas): se evitan los repetidos. */
  takenSlugs: Set<string>;
}

export type BuildResult = { ok: true; game: Game } | { ok: false; reason: string };

const ADULT_DESCRIPTORS = new Set([1, 3, 4]); // desnudez o contenido sexual
const IN_APP_PURCHASES = 35;

/** Convierte la ficha de Steam en una ficha de LowKey, o explica por qué no entra. */
export function buildGame(d: SteamDetails, o: BuildOptions): BuildResult {
  const no = (reason: string): BuildResult => ({ ok: false, reason });
  const title = (d.name ?? '').trim();
  if (d.type !== 'game' || !title) return no('no es un juego');
  if (!d.platforms?.windows) return no('sin versión para Windows');
  if (Number(d.required_age ?? 0) >= 18 || (d.content_descriptors?.ids ?? []).some((id) => ADULT_DESCRIPTORS.has(id))) return no('contenido para adultos');

  const free = d.is_free === true;
  const p = d.price_overview;
  let priceCents = 0;
  let oldPriceCents: number | undefined;
  let discount: number | undefined;
  if (!free) {
    if (!p) return no('sin precio');
    if (p.currency !== 'USD') return no('moneda inesperada');
    priceCents = p.final;
    if (!Number.isInteger(p.final) || !Number.isInteger(p.initial) || p.final <= 0) return no('precio inválido');
    if (p.initial <= p.final) return no('sin descuento');
    discount = Math.round((1 - p.final / p.initial) * 100);
    if (discount < 1 || discount > 99) return no('descuento fuera de rango');
    if (p.final > o.maxPriceCents) return no('precio mayor del límite');
    oldPriceCents = p.initial;
  }

  const reqs = d.pc_requirements;
  const min = parseRequirements(Array.isArray(reqs) ? undefined : reqs?.minimum);
  const ramGb = parseSizeGb(min.ram);
  if (ramGb === undefined) return no('sin RAM legible en los requisitos');
  if (ramGb > o.maxRamGb) return no('pide más RAM del límite');
  const diskGb = parseSizeGb(min.disk);
  if (diskGb === undefined) return no('sin espacio en disco legible');

  const image = (d.header_image ?? '').split('?')[0];
  if (!image.startsWith('https://')) return no('sin portada');

  let slug = slugify(title) || `juego-${o.appId}`;
  if (o.takenSlugs.has(slug)) slug = `${slug}-${o.appId}`;
  if (o.takenSlugs.has(slug)) return no('nombre repetido');

  const gpu = classifyGpu(min.gpu);
  if (GPU_RANK[gpu] > GPU_RANK[o.maxGpu]) return no('pide gráfica dedicada');
  const spanish = parseSpanish(d.supported_languages);
  const purchases = (d.categories ?? []).some((c) => c.id === IN_APP_PURCHASES);
  const genre = pickGenre(d.genres);

  const toReq = (r: Partial<Record<ReqKey, string>>, ram: number, disk: number): Requirement => ({
    os: r.os ?? 'No indica',
    cpu: r.cpu ?? 'No indica',
    ram: fmtSize(ram),
    gpu: r.gpu ?? 'No indica',
    disk: fmtSize(disk),
  });
  const rec = parseRequirements(Array.isArray(reqs) ? undefined : reqs?.recommended);
  const recRam = parseSizeGb(rec.ram);
  const recDisk = parseSizeGb(rec.disk);
  const hasRec = recRam !== undefined && recDisk !== undefined && rec.os && rec.cpu && rec.gpu;

  const limits = ['Ficha automática: los datos salen de la tienda y no hemos probado el juego.'];
  if (gpu === 'dedicada') limits.push('Según los requisitos publicados, pide tarjeta gráfica dedicada.');
  if (gpu === 'entrada') limits.push('Según los requisitos publicados, pide una tarjeta gráfica dedicada de gama baja.');
  if (!spanish) limits.push('La tienda no indica español.');

  const blurb =
    `${title} es un juego de ${genre.toLowerCase()} para Windows.` +
    (free ? ' Es gratis para jugar.' : '') +
    ` En la ficha de la tienda pide como mínimo ${fmtSize(ramGb)} de RAM y ${fmtSize(diskGb)} de espacio en disco.` +
    (spanish ? ' Tiene textos en español, según la tienda.' : '');

  const game: Game = {
    slug,
    title,
    steamAppId: o.appId,
    image: {
      src: `/juegos/${slug}.jpg`,
      remoteUrl: image,
      source: 'Steam',
      rights: 'owner-confirmed',
      attribution: `Imagen de ${title} © sus respectivos titulares, vía la ficha oficial de Steam.`,
      checkedAt: o.nowIso,
      alt: `Portada de ${title}`,
    },
    kind: free ? 'f2p' : 'deal',
    genre,
    ramGb,
    gpu,
    diskGb,
    keep: true,
    evidence: 'publicados',
    art: artColors(slug),
    blurb,
    limits,
    requirements: { min: toReq(min, ramGb, diskGb), ...(hasRec ? { rec: toReq(rec, recRam, recDisk) } : {}) },
    ...(spanish ? { spanish } : {}),
    ...(purchases ? { purchases: true } : {}),
    sourceUrl: `https://store.steampowered.com/app/${o.appId}/`,
    offers: [
      {
        store: 'steam',
        available: true,
        currency: 'USD',
        region: 'US',
        priceCents,
        ...(oldPriceCents !== undefined && discount !== undefined ? { oldPriceCents, discount } : {}),
        validUntil: null,
        checkedAt: o.nowIso,
        source: 'api',
        url: `https://store.steampowered.com/app/${o.appId}/`,
      },
    ],
  };
  return { ok: true, game };
}
