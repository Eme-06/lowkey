// Tipos del catálogo. Los importes base están en dólares (USD), la moneda real de las tiendas verificadas.
export type GpuLevel = 'ninguna' | 'integrada' | 'entrada' | 'dedicada';
export type GameKind = 'perm' | 'temp' | 'wk' | 'f2p' | 'deal';
export type StoreId = 'steam' | 'gog' | 'epic' | 'itch' | 'studio';
export type CurrencyCode = 'DOP' | 'USD' | 'EUR' | 'MXN' | 'COP' | 'ARS' | 'CLP' | 'PEN';
export type EvidenceLevel = 'publicados' | 'probado' | 'comunidad';
export type TierId = 'muy-basica' | 'basica' | 'intermedia';
export type Regional = Partial<Record<CurrencyCode, number>>;
/** Idioma español declarado por la tienda (no distingue interfaz, audio o subtítulos). */
export type SpanishSupport = 'es' | 'latam' | 'both';

export interface Store {
  id: StoreId;
  name: string;
  letter: string;
  color: string;
  url: string;
}

/** Precio de un juego en una tienda oficial, en dólares (tienda de EE. UU.). */
export interface Offer {
  store: StoreId;
  available: boolean;
  priceUsd?: number;
  oldPriceUsd?: number;
  /** Descuento en %, solo si hay precio anterior. */
  discount?: number;
  /** Precio real de la tienda en otras monedas, cuando se ha verificado. Si falta, se muestra una conversión aproximada. */
  regional?: Regional;
  /** ISO 8601, o null si no vence. */
  validUntil: string | null;
  /** ISO 8601 de la última revisión manual. */
  checkedAt: string;
  /** Enlace oficial (HTTPS). */
  url: string;
}

/** Requisitos de sistema tal como los publica la tienda (Windows). */
export interface Requirement {
  os: string;
  cpu: string;
  ram: string;
  gpu: string;
  disk: string;
}

export interface Game {
  slug: string;
  title: string;
  kind: GameKind;
  genre: string;
  /** RAM mínima publicada, en GB (puede ser menor que 1). */
  ramGb: number;
  /** Nivel de gráfica que pide el mínimo (criterio editorial, ver README). */
  gpu: GpuLevel;
  /** Espacio mínimo en disco, en GB. */
  diskGb: number;
  /** Si se conserva al reclamarlo o comprarlo. */
  keep: boolean;
  evidence: EvidenceLevel;
  /** Colores de la portada de ejemplo (sin imágenes con derechos). */
  art: [string, string];
  blurb: string;
  limits: string[];
  requirements: { min: Requirement; rec?: Requirement };
  spanish?: SpanishSupport;
  /** true si la tienda indica compras dentro del juego. */
  purchases?: boolean;
  /** Página oficial de donde salen los datos. */
  sourceUrl: string;
  tested?: boolean;
  offers: Offer[];
}

export interface Country {
  code: string;
  name: string;
  currency: CurrencyCode;
  currencyName: string;
  symbol: string;
  /** Unidades de esta moneda por 1 USD (tasa del día de la verificación). */
  rate: number;
  decimals: number;
}

export interface Tier {
  id: TierId;
  name: string;
  ramGb: number;
  gpuMax: GpuLevel;
  description: string;
}

export interface GuideSection {
  heading: string;
  text: string;
  list?: string[];
}

export interface Guide {
  slug: string;
  title: string;
  type: 'general' | 'juego';
  gameSlug?: string;
  minutes: number;
  description: string;
  art: [string, string];
  sections: GuideSection[];
}

export interface Banner {
  slug: string;
  tag: string;
  line: string;
}
