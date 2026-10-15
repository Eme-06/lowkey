// Ejecuta la sincronización de UNA fuente: pide los datos con reintentos, valida, guarda y deja registro.
// Regla de oro: un fallo pasajero (429, 5xx, red) NUNCA borra ni modifica ofertas. Las ofertas viejas envejecen
// solas (`stale_after`) y se marcan como "no verificadas"; solo una respuesta correcta puede cambiarlas.
import { retryDelayMs } from './backoff.ts';
import type { Store } from './store.ts';
import {
  NotConfiguredError,
  PermanentError,
  TransientError,
  type Adapter,
  type OfferRecord,
  type OfferRow,
  type RunStatus,
  type SourceConfig,
  type SyncRun,
} from './types.ts';
import { normalizeRecord } from './validate.ts';

export interface RunDeps {
  source: SourceConfig;
  adapter: Adapter;
  store: Store;
  now: () => Date;
  sleep: (ms: number) => Promise<void>;
  random?: () => number;
  fetch?: typeof fetch;
}

export interface RunSummary {
  runId: number;
  sourceId: string;
  status: RunStatus;
  seen: number;
  upserted: number;
  failed: number;
  ignored: number;
  errors: string[];
}

/** Una ejecución "running" más antigua que esto se considera caída. */
export const STUCK_RUN_MINUTES = 10;

/** ¿Le toca correr a esta fuente? Respeta su frecuencia, el Retry-After anterior y las ejecuciones en curso. */
export function isDue(source: SourceConfig, last: SyncRun | null, now: Date): boolean {
  if (!source.enabled || source.kind === 'manual-editorial') return false;
  if (!last) return true;
  if (last.status === 'running' && now.getTime() - last.started_at.getTime() < STUCK_RUN_MINUTES * 60_000) return false;
  if (last.retry_after_seconds != null && last.finished_at) {
    if (last.finished_at.getTime() + last.retry_after_seconds * 1000 > now.getTime()) return false;
  }
  return now.getTime() - last.started_at.getTime() >= source.interval_minutes * 60_000;
}

const errMessage = (e: unknown) => (e instanceof Error ? e.message : String(e));

export async function runSource(d: RunDeps): Promise<RunSummary> {
  const { source, adapter, store } = d;
  const runId = await store.startRun(source.id);
  const empty = { runId, sourceId: source.id, seen: 0, upserted: 0, failed: 0, ignored: 0 };

  // 1) Pedir los datos. Los fallos pasajeros se reintentan con espera creciente; si no hay forma, se anota y no se toca nada.
  const games = await store.loadGames();
  const gameRefs = [...games].map(([steamAppId, g]) => ({ steamAppId, slug: g.slug, kind: g.kind }));
  let records: OfferRecord[];
  for (let attempt = 0; ; attempt++) {
    try {
      records = await adapter.fetchOffers({ source, now: d.now(), fetch: d.fetch ?? fetch, games: gameRefs });
      break;
    } catch (e) {
      if (e instanceof NotConfiguredError) {
        await store.finishRun(runId, { status: 'skipped', items_seen: 0, items_upserted: 0, items_failed: 0, error: errMessage(e) });
        return { ...empty, status: 'skipped', errors: [errMessage(e)] };
      }
      if (e instanceof PermanentError) {
        await store.finishRun(runId, { status: 'error', items_seen: 0, items_upserted: 0, items_failed: 0, http_status: e.status ?? null, error: errMessage(e) });
        return { ...empty, status: 'error', errors: [errMessage(e)] };
      }
      const t = e instanceof TransientError ? e : new TransientError(errMessage(e));
      const delay = attempt < source.max_retries ? retryDelayMs({ attempt, baseSeconds: source.backoff_base_seconds, retryAfterSeconds: t.retryAfterSeconds, random: d.random }) : null;
      if (delay === null) {
        await store.finishRun(runId, {
          status: 'error', items_seen: 0, items_upserted: 0, items_failed: 0,
          http_status: t.status ?? null, retry_after_seconds: t.retryAfterSeconds ?? null,
          error: `Fallo pasajero tras ${attempt + 1} intento(s): ${t.message}. No se modificó ninguna oferta.`,
        });
        return { ...empty, status: 'error', errors: [t.message] };
      }
      await d.sleep(delay);
    }
  }

  // 2) Validar y normalizar.
  const [knownStores, existing] = await Promise.all([store.loadStoreIds(), store.loadExisting(source.id)]);
  const now = d.now();
  const rows: OfferRow[] = [];
  const errors: string[] = [];
  let ignored = 0;
  for (const rec of records) {
    const out = normalizeRecord(rec, { source, games, existing, knownStores, now });
    if (out.kind === 'row') rows.push(out.row);
    else if (out.kind === 'ignored') ignored++;
    else errors.push(out.reason);
  }

  // 3) Guardar (nunca se borra nada).
  const saved = await store.upsertOffers(rows);
  for (const f of saved.failed) errors.push(`${f.row.game_slug}/${f.row.store_id}: ${f.error}`);
  const failed = errors.length;
  const status: RunStatus = failed === 0 ? 'ok' : saved.upserted > 0 ? 'partial' : 'error';

  await store.finishRun(runId, {
    status,
    items_seen: records.length,
    items_upserted: saved.upserted,
    items_failed: failed,
    error: errors.length ? errors.slice(0, 5).join(' | ') : null,
  });
  return { runId, sourceId: source.id, status, seen: records.length, upserted: saved.upserted, failed, ignored, errors };
}
