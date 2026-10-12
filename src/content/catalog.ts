// Datos fijos del sitio: tiendas, países y monedas, niveles de PC y banner.
import type { Banner, Country, EvidenceLevel, Store, StoreId, Tier } from '@/lib/types';

export const SITE_NAME = 'LowKey';
export const SLOGAN = 'Grandes juegos, pequeños presupuestos';
/** Dirección pública del sitio. Con un dominio propio, define NEXT_PUBLIC_SITE_URL al compilar. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://lowkey.emedelaros.workers.dev').replace(/\/+$/, '');

/** Tiendas. Hoy solo hay precios verificados de Steam; el resto está listo para cuando se aprueben las fuentes. */
export const STORES: Record<StoreId, Store> = {
  steam: { id: 'steam', name: 'Steam', letter: 'S', color: '#2563eb', url: 'https://store.steampowered.com/', category: 'oficial' },
  gog: { id: 'gog', name: 'GOG', letter: 'G', color: '#7c3aed', url: 'https://www.gog.com/', category: 'oficial' },
  epic: { id: 'epic', name: 'Epic Games', letter: 'E', color: '#475569', url: 'https://store.epicgames.com/', category: 'oficial' },
  itch: { id: 'itch', name: 'itch.io', letter: 'i', color: '#e11d48', url: 'https://itch.io/', category: 'oficial' },
  studio: { id: 'studio', name: 'Sitio del estudio', letter: 'R', color: '#0f766e', url: 'https://example.com/', category: 'oficial' },
};

/**
 * Los keyshops (reventa de claves) van aparte de las tiendas oficiales y siguen apagados hasta que haya
 * 1 o 2 fuentes aprobadas. Al encenderlos, solo se muestran tiendas de la lista blanca con etiqueta propia.
 */
export const SHOW_KEYSHOPS = false;

/** Día y fuente de las tasas de cambio (ExchangeRate-API, datos del 11 de octubre de 2026). */
export const RATES_AS_OF = '2026-10-11';
export const RATES_SOURCE = 'ExchangeRate-API (open.er-api.com)';

/** Tasas reales por 1 USD del día de la verificación. Sirven solo para mostrar equivalentes aproximados. */
export const COUNTRIES: Country[] = [
  { code: 'US', name: 'Estados Unidos', currency: 'USD', currencyName: 'Dólar estadounidense', symbol: 'US$', rate: 1, decimals: 2 },
  { code: 'DO', name: 'República Dominicana', currency: 'DOP', currencyName: 'Peso dominicano', symbol: 'RD$', rate: 60.523185, decimals: 0 },
  { code: 'EU', name: 'Eurozona (España y más)', currency: 'EUR', currencyName: 'Euro', symbol: '€', rate: 0.892438, decimals: 2 },
  { code: 'MX', name: 'México', currency: 'MXN', currencyName: 'Peso mexicano', symbol: 'MX$', rate: 18.304854, decimals: 0 },
  { code: 'CO', name: 'Colombia', currency: 'COP', currencyName: 'Peso colombiano', symbol: 'COL$', rate: 3236.681829, decimals: 0 },
  { code: 'AR', name: 'Argentina', currency: 'ARS', currencyName: 'Peso argentino', symbol: 'AR$', rate: 1515.8766, decimals: 0 },
  { code: 'CL', name: 'Chile', currency: 'CLP', currencyName: 'Peso chileno', symbol: 'CLP$', rate: 978.602338, decimals: 0 },
  { code: 'PE', name: 'Perú', currency: 'PEN', currencyName: 'Sol peruano', symbol: 'S/', rate: 3.442249, decimals: 2 },
  { code: 'PA', name: 'Panamá', currency: 'USD', currencyName: 'Dólar estadounidense', symbol: 'US$', rate: 1, decimals: 2 },
];
/** Todos los visitantes empiezan en EE. UU. y USD; el país se cambia a mano. No se detecta por IP. */
export const DEFAULT_COUNTRY = COUNTRIES[0];

export const TIERS: Tier[] = [
  { id: 'muy-basica', name: 'Muy básica', ramGb: 4, gpuMax: 'integrada', description: 'Hasta 4 GB de RAM · gráfica integrada' },
  { id: 'basica', name: 'Básica', ramGb: 8, gpuMax: 'entrada', description: 'Hasta 8 GB de RAM · GPU de entrada' },
  { id: 'intermedia', name: 'Intermedia', ramGb: 16, gpuMax: 'dedicada', description: '12–16 GB de RAM · GPU dedicada' },
];

export const EVIDENCE_LABEL: Record<EvidenceLevel, string> = {
  publicados: 'Requisitos publicados',
  probado: 'Probado por LowKey',
  comunidad: 'Reportado por la comunidad',
};

export const BANNERS: Banner[] = [
  { slug: 'lost-in-play', tag: 'Mayor descuento ahora · -80%', line: 'Aventura de puzles dibujada a mano, con español disponible. Consulta cuándo termina la oferta.' },
  { slug: 'celeste', tag: 'Superoferta · -75%', line: 'Plataformas de precisión que pide solo una gráfica integrada (Intel HD 4000), según la tienda.' },
  { slug: 'terraria', tag: 'Oferta · -50%', line: 'Exploración y construcción en 2D. Pide solo 2,5 GB de RAM, según la tienda.' },
  { slug: 'brawlhalla', tag: 'Gratis para jugar', line: 'Peleas multijugador gratuitas que piden 2 GB de RAM. Tiene compras opcionales dentro del juego.' },
];
