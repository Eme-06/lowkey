export type GpuLevel = 'ninguna' | 'integrada' | 'entrada' | 'dedicada';
export type GameKind = 'perm' | 'temp' | 'wk' | 'f2p' | 'deal';
export type StoreId = 'steam' | 'gog' | 'epic' | 'itch' | 'studio';
export type CurrencyCode = 'DOP' | 'USD' | 'EUR' | 'MXN' | 'COP' | 'ARS' | 'CLP' | 'PEN';
export type EvidenceLevel = 'publicados' | 'probado' | 'comunidad';
export type TierId = 'muy-basica' | 'basica' | 'intermedia';
export type Regional = Partial<Record<CurrencyCode, number>>;

export interface Store {
  id: StoreId;
  name: string;
  letter: string;
  color: string;
  url: string;
}

/** Precio de un juego en una tienda oficial. Los importes base están en pesos dominicanos (DOP). */
export interface Offer {
  store: StoreId;
  available: boolean;
  priceDop?: number;
  oldPriceDop?: number;
  /** Descuento en %, solo si hay precio anterior. */
  discount?: number;
  /** Precio real de la tienda en otras monedas, cuando existe. Si falta, se muestra una conversión aproximada. */
  regional?: Regional;
  /** ISO 8601, o null si no vence. */
  validUntil: string | null;
  /** ISO 8601 de la última revisión manual. */
  checkedAt: string;
  /** Enlace oficial (HTTPS). */
  url: string;
}

export interface Game {
  slug: string;
  title: string;
  kind: GameKind;
  genre: string;
  ramGb: number;
  gpu: GpuLevel;
  diskGb: number;
  /** Si se conserva para siempre al reclamarlo/comprarlo. */
  keep: boolean;
  isNew?: boolean;
  addedAt: string;
  evidence: EvidenceLevel;
  /** Colores de la portada de ejemplo (sin imágenes con derechos). */
  art: [string, string];
  blurb: string;
  limits: string[];
  tested?: boolean;
  offers: Offer[];
}

export interface Country {
  code: string;
  name: string;
  currency: CurrencyCode;
  currencyName: string;
  symbol: string;
  /** Tasa de EJEMPLO: cuántas unidades de esta moneda equivalen a 1 DOP. */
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
