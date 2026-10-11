import type { Banner, Country, EvidenceLevel, Store, StoreId, Tier } from '@/lib/types';

export const SITE_NAME = 'LowKey';
export const SLOGAN = 'Grandes juegos, pequeños presupuestos';
/** Dirección pública del sitio. Se define con NEXT_PUBLIC_SITE_URL al publicar. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://lowkey.example';

/** Tiendas oficiales. Los enlaces de ejemplo apuntan a la portada de cada tienda. */
export const STORES: Record<StoreId, Store> = {
  steam: { id: 'steam', name: 'Steam', letter: 'S', color: '#2563eb', url: 'https://store.steampowered.com/' },
  gog: { id: 'gog', name: 'GOG', letter: 'G', color: '#7c3aed', url: 'https://www.gog.com/' },
  epic: { id: 'epic', name: 'Epic Games', letter: 'E', color: '#475569', url: 'https://store.epicgames.com/' },
  itch: { id: 'itch', name: 'itch.io', letter: 'i', color: '#e11d48', url: 'https://itch.io/' },
  studio: { id: 'studio', name: 'Sitio del estudio', letter: 'R', color: '#0f766e', url: 'https://example.com/' },
};

/** Tasas de EJEMPLO (no reales). */
export const COUNTRIES: Country[] = [
  { code: 'DO', name: 'República Dominicana', currency: 'DOP', currencyName: 'Peso dominicano', symbol: 'RD$', rate: 1, decimals: 0 },
  { code: 'US', name: 'Estados Unidos', currency: 'USD', currencyName: 'Dólar estadounidense', symbol: 'US$', rate: 1 / 59.2, decimals: 2 },
  { code: 'EU', name: 'Eurozona (España y más)', currency: 'EUR', currencyName: 'Euro', symbol: '€', rate: 1 / 64.5, decimals: 2 },
  { code: 'MX', name: 'México', currency: 'MXN', currencyName: 'Peso mexicano', symbol: 'MX$', rate: 0.3, decimals: 0 },
  { code: 'CO', name: 'Colombia', currency: 'COP', currencyName: 'Peso colombiano', symbol: 'COL$', rate: 66, decimals: 0 },
  { code: 'AR', name: 'Argentina', currency: 'ARS', currencyName: 'Peso argentino', symbol: 'AR$', rate: 23.5, decimals: 0 },
  { code: 'CL', name: 'Chile', currency: 'CLP', currencyName: 'Peso chileno', symbol: 'CLP$', rate: 15.6, decimals: 0 },
  { code: 'PE', name: 'Perú', currency: 'PEN', currencyName: 'Sol peruano', symbol: 'S/', rate: 0.063, decimals: 2 },
  { code: 'PA', name: 'Panamá', currency: 'USD', currencyName: 'Dólar estadounidense', symbol: 'US$', rate: 1 / 59.2, decimals: 2 },
];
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
  { slug: 'aurora-strike', tag: 'Nuevo lanzamiento', line: 'Acción espacial con partidas rápidas y cooperativo. Descuento de lanzamiento por tiempo limitado.' },
  { slug: 'legado-de-hierro', tag: 'Superoferta · -85%', line: 'Estrategia por turnos con campañas largas, a precio de colmado. Solo hasta que se acabe la oferta.' },
  { slug: 'caverna-pixel', tag: 'Gratis por tiempo limitado', line: 'Reclámalo gratis y consérvalo para siempre. Corre en equipos modestos.' },
  { slug: 'velocidad-total', tag: 'Oferta del fin de semana · -70%', line: 'Carreras urbanas en dos tiendas: compara y llévate el mejor precio.' },
];
