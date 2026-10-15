// Tipos compartidos de la sincronización de precios.
// Sin dependencias de Deno ni de Node: se prueban con Vitest y se despliegan como Edge Function.

export type SourceKind = 'manual-editorial' | 'feed' | 'api';
export type RunStatus = 'running' | 'ok' | 'partial' | 'error' | 'skipped';

/** Fila de `source_configs`. */
export interface SourceConfig {
  id: string;
  store_id: string | null;
  kind: SourceKind;
  enabled: boolean;
  interval_minutes: number;
  stale_after_minutes: number;
  max_retries: number;
  backoff_base_seconds: number;
  config: Record<string, unknown>;
}

/** Fila de `sync_runs` (solo lo que usa el programador). */
export interface SyncRun {
  id: number;
  source_id: string;
  started_at: Date;
  finished_at: Date | null;
  status: RunStatus;
  retry_after_seconds: number | null;
}

/**
 * Lo que entrega un adaptador, ya normalizado. El juego se identifica por su número de Steam.
 * `priceCents: null` significa "ya no está disponible en esta tienda".
 */
export interface OfferRecord {
  steamAppId: number;
  storeId: string;
  region: string;
  currency: string;
  priceCents: number | null;
  /** Precio anterior (centavos). El descuento no se toma del proveedor: se calcula con los dos importes. */
  oldPriceCents?: number | null;
  validUntil?: string | null;
  url: string;
  affiliateUrl?: string | null;
}

/** Fila lista para `offers_current`. */
export interface OfferRow {
  game_slug: string;
  store_id: string;
  region: string;
  currency: string;
  available: boolean;
  price_cents: number | null;
  old_price_cents: number | null;
  discount: number | null;
  valid_until: string | null;
  checked_at: string;
  stale_after: string;
  source_id: string;
  url: string;
  affiliate_url: string | null;
}

/** Un juego del catálogo, tal como lo ve un adaptador (para saber qué pedirle al proveedor). */
export interface GameRef {
  steamAppId: number;
  slug: string;
  kind: string;
}

export interface AdapterContext {
  source: SourceConfig;
  now: Date;
  fetch: typeof fetch;
  /** Juegos del catálogo. Los adaptadores que consultan por Steam App ID piden solo estos. */
  games?: GameRef[];
}

export interface Adapter {
  fetchOffers(ctx: AdapterContext): Promise<OfferRecord[]>;
}

/** Fallo pasajero (429, 5xx, red caída, tiempo agotado): se reintenta y NUNCA se borra nada. */
export class TransientError extends Error {
  constructor(
    message: string,
    public status?: number,
    public retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = 'TransientError';
  }
}

/** Fallo permanente (credencial inválida, formato inesperado): no tiene sentido reintentar. */
export class PermanentError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message);
    this.name = 'PermanentError';
  }
}

/** La fuente existe pero aún no tiene credenciales, permiso o formato documentado. */
export class NotConfiguredError extends PermanentError {
  constructor(message: string) {
    super(message);
    this.name = 'NotConfiguredError';
  }
}
