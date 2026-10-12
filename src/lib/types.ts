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

/** `oficial` = tienda del editor o distribuidor; `keyshop` = reventa de claves (separada y apagada por defecto). */
export type StoreCategory = 'oficial' | 'keyshop';
/** De dónde viene el precio. Hoy solo la verificación editorial a mano. */
export type OfferSource = 'manual-editorial' | 'feed' | 'api';
/** Estado del permiso para usar la imagen. */
export type ImageRights = 'owner-confirmed' | 'licensed' | 'pending';

export interface Store {
  id: StoreId;
  name: string;
  letter: string;
  color: string;
  url: string;
  category: StoreCategory;
}

/** Portada de un juego. Nunca se guarda en la base de datos: solo su ruta, origen y permiso. */
export interface GameImage {
  /** Copia servida por el propio sitio (ruta pública, p. ej. /juegos/celeste.jpg). */
  src: string;
  /** URL de origen en la tienda (HTTPS). Sirve de respaldo y para añadir otras tiendas. */
  remoteUrl: string;
  /** Tienda u origen de la imagen. */
  source: string;
  rights: ImageRights;
  /** Crédito que se guarda en el registro de derechos. */
  attribution: string;
  /** ISO 8601 de la última comprobación del archivo y su permiso. */
  checkedAt: string;
  /** Texto alternativo para accesibilidad. */
  alt: string;
}

/**
 * Precio de un juego en una tienda. Los importes son enteros en centavos (1/100 de la unidad) de `currency`.
 * Una oferta se identifica por juego + tienda + país + moneda.
 */
export interface Offer {
  store: StoreId;
  available: boolean;
  /** Moneda ISO 4217 de los importes de esta oferta. */
  currency: CurrencyCode;
  /** País de la tienda donde se verificó el precio (ISO 3166-1 alfa-2). */
  region: string;
  priceCents?: number;
  oldPriceCents?: number;
  /** Descuento en %, solo si hay precio anterior. */
  discount?: number;
  /** Precio real de la tienda en otras monedas, en centavos, cuando se ha verificado. Si falta, se muestra una conversión aproximada. */
  regional?: Regional;
  /** ISO 8601, o null si no vence. */
  validUntil: string | null;
  /** ISO 8601 de la última revisión. */
  checkedAt: string;
  source: OfferSource;
  /** Enlace oficial (HTTPS). */
  url: string;
  /** Enlace de afiliado, solo cuando la red lo haya aprobado. Si existe, es el que se abre y se marca como patrocinado. */
  affiliateUrl?: string;
  /** Solo en ofertas leídas de la API: true si pasó su plazo de verificación ("no verificada"). */
  stale?: boolean;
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
  /** Identificador del juego en Steam. Las ofertas de otras tiendas se emparejan con este número. */
  steamAppId: number;
  image: GameImage;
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
  /** Colores del degradado que se ve si la portada no carga. */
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
  /** Etiqueta sin cifras: el descuento se añade en la web desde la oferta real, para que nunca quede desfasado. */
  tag: string;
  line: string;
}
