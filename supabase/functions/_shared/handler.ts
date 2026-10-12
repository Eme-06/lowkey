// Manejador HTTP de la Edge Function `sync-source`, sin dependencias de Deno (se prueba con Vitest).
//
// POST con el encabezado `x-sync-secret` (el secreto vive en la base de datos y lo envía el cron; nadie lo copia a mano):
//   { "tick": true }                       → ejecuta las fuentes activas a las que les toca
//   { "source_id": "...", "force": true }  → ejecuta esa fuente ahora, aunque no le toque (debe estar activa)
import { runSource, isDue, STUCK_RUN_MINUTES, type RunSummary } from './runner.ts';
import type { Store } from './store.ts';
import type { Adapter } from './types.ts';

export interface HandlerDeps {
  verifySecret: (secret: string) => Promise<boolean>;
  store: Store;
  adapters: Record<string, Adapter>;
  now: () => Date;
  sleep: (ms: number) => Promise<void>;
  random?: () => number;
  fetch?: typeof fetch;
  /** Tiempo máximo para empezar fuentes nuevas dentro de una misma pasada. */
  budgetMs?: number;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export async function handleRequest(req: Request, d: HandlerDeps): Promise<Response> {
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);

  const secret = req.headers.get('x-sync-secret');
  if (!secret || !(await d.verifySecret(secret))) return json({ error: 'No autorizado' }, 401);

  let body: { tick?: boolean; source_id?: string; force?: boolean };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Cuerpo JSON inválido' }, 400);
  }

  const run = async (sourceId: string): Promise<RunSummary> => {
    const source = (await d.store.getSource(sourceId))!;
    const adapter = d.adapters[source.id];
    if (!adapter) {
      // Fuente activa sin adaptador: se deja constancia en lugar de fallar en silencio.
      const runId = await d.store.startRun(source.id);
      const msg = `La fuente ${source.id} está activa pero no tiene adaptador registrado.`;
      await d.store.finishRun(runId, { status: 'skipped', items_seen: 0, items_upserted: 0, items_failed: 0, error: msg });
      return { runId, sourceId: source.id, status: 'skipped', seen: 0, upserted: 0, failed: 0, ignored: 0, errors: [msg] };
    }
    return runSource({ source, adapter, store: d.store, now: d.now, sleep: d.sleep, random: d.random, fetch: d.fetch });
  };

  if (body.source_id) {
    const source = await d.store.getSource(body.source_id);
    if (!source) return json({ error: 'Fuente desconocida' }, 404);
    if (source.kind === 'manual-editorial') return json({ error: 'La fuente manual no se sincroniza automáticamente' }, 400);
    if (!source.enabled) return json({ error: 'La fuente está desactivada' }, 409);
    if (!body.force && !isDue(source, await d.store.lastRun(source.id), d.now())) return json({ skipped: 'todavía no toca', source_id: source.id });
    return json({ results: [await run(source.id)] });
  }

  if (body.tick) {
    const started = d.now().getTime();
    const stuck = await d.store.failStuckRuns(STUCK_RUN_MINUTES);
    const results: RunSummary[] = [];
    for (const source of await d.store.listSources()) {
      if (d.now().getTime() - started > (d.budgetMs ?? 100_000)) break;
      if (!isDue(source, await d.store.lastRun(source.id), d.now())) continue;
      results.push(await run(source.id));
    }
    return json({ stuck_runs_closed: stuck, results });
  }

  return json({ error: 'Indica { "tick": true } o { "source_id": "..." }' }, 400);
}
