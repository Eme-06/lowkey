// Acceso a la base de datos. Solo usa SQL a través de un cliente mínimo (`SqlClient`), para que el mismo código
// corra en la Edge Function (postgres.js) y en las pruebas (PGlite).
import type { OfferRow, RunStatus, SourceConfig, SyncRun } from './types.ts';
import { offerKey, type ExistingOffer, type GameInfo } from './validate.ts';

export interface SqlClient {
  query(text: string, params?: unknown[]): Promise<Record<string, unknown>[]>;
}

export interface FinishRun {
  status: RunStatus;
  items_seen: number;
  items_upserted: number;
  items_failed: number;
  http_status?: number | null;
  retry_after_seconds?: number | null;
  error?: string | null;
}

export interface UpsertResult {
  upserted: number;
  failed: Array<{ row: OfferRow; error: string }>;
}

export interface Store {
  listSources(): Promise<SourceConfig[]>;
  getSource(id: string): Promise<SourceConfig | null>;
  lastRun(sourceId: string): Promise<SyncRun | null>;
  startRun(sourceId: string): Promise<number>;
  finishRun(runId: number, result: FinishRun): Promise<void>;
  /** Marca como error las ejecuciones que quedaron "running" (la función se cayó a medias). */
  failStuckRuns(olderThanMinutes: number): Promise<number>;
  loadGames(): Promise<Map<number, GameInfo>>;
  loadStoreIds(): Promise<Set<string>>;
  loadExisting(sourceId: string): Promise<Map<string, ExistingOffer>>;
  upsertOffers(rows: OfferRow[]): Promise<UpsertResult>;
}

const toDate = (v: unknown): Date => (v instanceof Date ? v : new Date(String(v)));
const SOURCE_COLS = 'id, store_id, kind, enabled, interval_minutes, stale_after_minutes, max_retries, backoff_base_seconds, config';

const mapSource = (r: Record<string, unknown>): SourceConfig => ({
  id: String(r.id),
  store_id: r.store_id == null ? null : String(r.store_id),
  kind: r.kind as SourceConfig['kind'],
  enabled: Boolean(r.enabled),
  interval_minutes: Number(r.interval_minutes),
  stale_after_minutes: Number(r.stale_after_minutes),
  max_retries: Number(r.max_retries),
  backoff_base_seconds: Number(r.backoff_base_seconds),
  config: (typeof r.config === 'string' ? JSON.parse(r.config) : r.config ?? {}) as Record<string, unknown>,
});

/**
 * Inserta o actualiza ofertas por juego + tienda + país + moneda. Nunca borra.
 * El lote viaja como TEXTO (`$1::text::jsonb`): con `$1::jsonb`, postgres.js (Edge Function) lo vuelve a codificar como JSON
 * y la base recibe una cadena en vez de una lista ("cannot call jsonb_to_recordset on a non-array"). PGlite no lo reproduce.
 */
const UPSERT_SQL = `
insert into public.offers_current
  (game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, valid_until, checked_at, stale_after, source_id, url, affiliate_url)
select game_slug, store_id, region, currency, available, price_cents, old_price_cents, discount, valid_until, checked_at, stale_after, source_id, url, affiliate_url
from jsonb_to_recordset($1::text::jsonb) as x(
  game_slug text, store_id text, region text, currency text, available boolean, price_cents int, old_price_cents int,
  discount smallint, valid_until timestamptz, checked_at timestamptz, stale_after timestamptz, source_id text, url text, affiliate_url text)
on conflict (game_slug, store_id, region, currency) do update set
  available = excluded.available, price_cents = excluded.price_cents, old_price_cents = excluded.old_price_cents,
  discount = excluded.discount,
  -- Si la fuente no informa de la fecha de fin (Steam no la publica), se conserva la conocida mientras el precio no cambie y siga en el futuro.
  valid_until = coalesce(excluded.valid_until,
    case when offers_current.price_cents is not distinct from excluded.price_cents and offers_current.valid_until > excluded.checked_at
         then offers_current.valid_until end),
  checked_at = excluded.checked_at,
  stale_after = excluded.stale_after, source_id = excluded.source_id, url = excluded.url, affiliate_url = excluded.affiliate_url`;

export function createStore(sql: SqlClient): Store {
  return {
    async listSources() {
      return (await sql.query(`select ${SOURCE_COLS} from public.source_configs order by id`)).map(mapSource);
    },

    async getSource(id) {
      const rows = await sql.query(`select ${SOURCE_COLS} from public.source_configs where id = $1`, [id]);
      return rows[0] ? mapSource(rows[0]) : null;
    },

    async lastRun(sourceId) {
      const rows = await sql.query(
        `select id, source_id, started_at, finished_at, status, retry_after_seconds
         from public.sync_runs where source_id = $1 order by started_at desc, id desc limit 1`,
        [sourceId],
      );
      const r = rows[0];
      if (!r) return null;
      return {
        id: Number(r.id),
        source_id: String(r.source_id),
        started_at: toDate(r.started_at),
        finished_at: r.finished_at == null ? null : toDate(r.finished_at),
        status: r.status as RunStatus,
        retry_after_seconds: r.retry_after_seconds == null ? null : Number(r.retry_after_seconds),
      };
    },

    async startRun(sourceId) {
      const rows = await sql.query(`insert into public.sync_runs (source_id) values ($1) returning id`, [sourceId]);
      return Number(rows[0].id);
    },

    async finishRun(runId, r) {
      await sql.query(
        `update public.sync_runs set finished_at = now(), status = $2, items_seen = $3, items_upserted = $4, items_failed = $5,
           http_status = $6, retry_after_seconds = $7, error = $8 where id = $1`,
        [runId, r.status, r.items_seen, r.items_upserted, r.items_failed, r.http_status ?? null, r.retry_after_seconds ?? null, r.error ? r.error.slice(0, 1000) : null],
      );
    },

    async failStuckRuns(olderThanMinutes) {
      const rows = await sql.query(
        `update public.sync_runs set status = 'error', finished_at = now(), error = 'Interrumpida: la función dejó de responder'
         where status = 'running' and started_at < now() - make_interval(mins => $1::int) returning id`,
        [olderThanMinutes],
      );
      return rows.length;
    },

    async loadGames() {
      const rows = await sql.query(`select steam_app_id, slug, kind from public.games`);
      return new Map(rows.map((r) => [Number(r.steam_app_id), { slug: String(r.slug), kind: String(r.kind) }]));
    },

    async loadStoreIds() {
      return new Set((await sql.query(`select id from public.stores`)).map((r) => String(r.id)));
    },

    async loadExisting(sourceId) {
      const rows = await sql.query(
        `select game_slug, store_id, region, currency, price_cents from public.offers_current where source_id = $1`,
        [sourceId],
      );
      return new Map(
        rows.map((r) => [
          offerKey(String(r.game_slug), String(r.store_id), String(r.region), String(r.currency)),
          { price_cents: r.price_cents == null ? null : Number(r.price_cents) },
        ]),
      );
    },

    async upsertOffers(rows) {
      if (!rows.length) return { upserted: 0, failed: [] };
      try {
        await sql.query(UPSERT_SQL, [JSON.stringify(rows)]);
        return { upserted: rows.length, failed: [] };
      } catch {
        // Si la base rechaza el lote, se prueba fila por fila para aislar la mala sin perder las buenas.
        const failed: UpsertResult['failed'] = [];
        let upserted = 0;
        for (const row of rows) {
          try {
            await sql.query(UPSERT_SQL, [JSON.stringify([row])]);
            upserted++;
          } catch (e) {
            failed.push({ row, error: e instanceof Error ? e.message : String(e) });
          }
        }
        return { upserted, failed };
      }
    },
  };
}
