// Edge Function de Supabase (Deno): sincroniza los precios de las fuentes activas.
// Es solo el cableado; la lógica vive en ../_shared (sin dependencias de Deno) y se prueba con Vitest.
// Se invoca desde el cron de la base de datos (public.invoke_sync_tick) con el encabezado x-sync-secret.
import postgres from 'npm:postgres@3.4.5';
import { ADAPTERS } from '../_shared/adapters.ts';
import { handleRequest } from '../_shared/handler.ts';
import { createStore, type SqlClient } from '../_shared/store.ts';

// SUPABASE_DB_URL lo inyecta Supabase en todas las Edge Functions; no hay que configurar ninguna clave.
const sql = postgres(Deno.env.get('SUPABASE_DB_URL')!, { max: 1, prepare: false, idle_timeout: 20 });

const client: SqlClient = {
  query: async (text, params = []) => (await sql.unsafe(text, params as never[])) as unknown as Record<string, unknown>[],
};
const store = createStore(client);

Deno.serve((req: Request) =>
  handleRequest(req, {
    verifySecret: async (secret) => (await client.query('select public.verify_sync_secret($1) as ok', [secret]))[0]?.ok === true,
    store,
    adapters: ADAPTERS,
    now: () => new Date(),
    sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  }),
);
