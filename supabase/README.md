# Base de datos de LowKey (Supabase)

Esquema de Postgres para el backend.

**Proyecto en la nube (creado el 2026-10-12):** `lowkey`, organización "Eme", plan Free (US$ 0), región `us-east-1`. Referencia `dtlnzppmxitidamfykhi`, URL de la API `https://dtlnzppmxitidamfykhi.supabase.co`. Ya tiene las migraciones y la semilla aplicadas (18 juegos, 18 ofertas) y se comprobó con la clave pública: solo lee, no escribe. Las claves **secretas** (`service_role`, contraseña de la base) nunca se guardan en el repositorio.

Las migraciones de este directorio son el estado final. En la nube se aplicaron con otros nombres y la 1 y la 2 incluyen un ajuste posterior (`harden_function_search_path`); el contenido final es el mismo.

## Sincronización de precios (Fase 3)

```
functions/_shared/   motor sin dependencias de Deno: tipos, validación, reintentos, ejecutor, acceso a datos, manejador HTTP
functions/sync-source/index.ts   la Edge Function (solo cablea lo anterior)
migrations/…0003_sync_sources.sql   tiendas y fuentes de proveedores, TODAS APAGADAS, y la tabla app_settings
migrations/…0004_scheduler.sql      secreto interno, funciones y tareas de pg_cron
tests/sync.test.ts   37 pruebas del motor contra Postgres real en memoria
```

**Cómo funciona:** cada 30 minutos `pg_cron` llama a `public.invoke_sync_tick()`, que envía una petición a la Edge Function con un secreto generado en la bóveda de la base de datos (nadie lo copia ni lo ve). La función ejecuta solo las fuentes **activas** a las que les toca según su `interval_minutes`. La fuente `manual-editorial` nunca se ejecuta: sus precios los actualizas tú.

**Reglas que cumple el motor (todas probadas):**
- Se empareja por Steam App ID; lo que no está en el catálogo se ignora.
- El descuento se calcula con los importes y solo existe con un precio anterior válido (nunca se confía en el del proveedor).
- Un fallo pasajero (429, 5xx, red) se reintenta con espera creciente y respetando `Retry-After`; si es largo, no se espera: se anota y no se toca nada. **Nunca se borra ni se modifica una oferta por un error.**
- Se rechazan precios no enteros, enlaces sin HTTPS, precio 0 en un juego de pago y bajadas de más del 90 % (quedan sin cambios hasta revisarlas).
- Cada ejecución deja una fila en `sync_runs` (`ok`, `partial`, `error` o `skipped`); las que quedan colgadas se cierran solas.
- Las ofertas que dejan de actualizarse envejecen: pasan a "no verificadas" (`stale_after`) y a los 7 días se ocultan.

**Los 3 adaptadores de proveedores (Green Man Gaming, Fanatical/Awin, GOG) NO están implementados.** Cada uno necesita primero una aprobación o credencial del proveedor y su formato de feed; inventarlo daría precios falsos. Mientras tanto, si alguien los activa, fallan con un mensaje claro (`skipped`) sin tocar nada. Para activar uno: conseguir la aprobación → escribir su adaptador en `functions/_shared/adapters.ts` → probarlo con una muestra real → `update source_configs set enabled = true where id = '…'`.

**Detalle de este proyecto:** la URL de la función está en `app_settings` (`sync_function_url`), porque cambia en cada proyecto. La función se desplegó con `verify_jwt = false` y se protege con ese secreto; con la CLI sería `supabase functions deploy sync-source --no-verify-jwt`.

## Fuente de Steam e historial público (Fase 6)

```
migrations/…0005_steam_source_and_history.sql   fuente `steam-store` (APAGADA), lectura pública de price_history y vista price_lows
functions/_shared/steam.ts                      adaptador de la tienda de Steam
tests/steam.test.ts, tests/history.test.ts      pruebas del adaptador (con la red simulada) y de la seguridad del historial
```

**El adaptador de Steam** pide `store.steampowered.com/api/appdetails` (EE. UU., USD) con **una sola petición por lote de 50 juegos** (`filters=price_overview`). Los juegos que no son de pago y vienen sin precio se confirman con `is_free` antes de publicar un precio 0. Un juego de pago sin precio, una respuesta con `success=false`, otra moneda o un importe que no sea entero se **omiten** (la oferta existente se queda como está y envejece). 429, 403, 5xx y red caída son fallos pasajeros: se reintenta con espera y respetando `Retry-After`; no se toca ninguna oferta. Es un endpoint **no documentado oficialmente**: puede cambiar sin aviso y limita las peticiones (~200 cada 5 min).

**El motor ahora conserva la fecha de fin** (`valid_until`) cuando la fuente no la informa, mientras el precio no cambie y la fecha siga en el futuro (Steam no la publica). Si el precio cambia, la fecha se borra.

**Estado en el proyecto en la nube (2026-10-15):** la migración 0005 está aplicada, la Edge Function `sync-source` está desplegada con el adaptador y la fuente `steam-store` está **encendida** (cada hora). En la primera pasada leyó los 18 juegos y los precios coincidieron con los verificados a mano.

**Para activar la fuente de Steam en otro proyecto:**
1. Aplicar la migración 0005 (SQL Editor o `supabase db push`). Es solo aditiva: una fuente apagada, una política de lectura y una vista.
2. Desplegar la Edge Function `sync-source` (lleva el adaptador): `supabase functions deploy sync-source --no-verify-jwt`.
3. Encender la fuente: `update source_configs set enabled = true where id = 'steam-store';` y esperar al siguiente tick (cada 30 min), o forzar una ejecución con `{ "source_id": "steam-store", "force": true }`.
4. Comprobar `select * from sync_runs order by id desc limit 5;` y que `offers_current.source_id` de los juegos de Steam pase a `steam-store`.

**Para apagarla**: `update source_configs set enabled = false where id = 'steam-store';`. Las ofertas guardadas se quedan; envejecen y se marcan "no verificadas".

**Historial público.** La migración abre `price_history` en solo lectura para `anon`/`authenticated`: solo las columnas `game_slug, store_id, region, currency, price_cents, old_price_cents, recorded_at` (sin `id`), solo filas con precio y de tiendas activas. Sigue sin existir política de insert, update ni delete. La vista `price_lows` (`security_invoker`) da el mínimo, el máximo y desde cuándo se vigila cada juego, por país y moneda.

## Qué hay aquí

```
migrations/   SQL en orden: 1) tablas y restricciones, 2) seguridad (RLS y permisos)
seed.sql      datos iniciales GENERADOS desde src/content (18 juegos y sus ofertas). No se edita a mano
tests/        pruebas con un Postgres real en memoria (PGlite): npm test
```

| Tabla / vista | Para qué sirve | ¿Quién la lee? |
|---|---|---|
| `games` | ficha editorial: requisitos, descripción, portada (ruta + permiso) | público |
| `stores` | tiendas y su categoría (`oficial` / `keyshop`); `enabled` es el interruptor | público (solo activas) |
| `offers_current` | un precio por juego + tienda + país + moneda, en centavos | solo `service_role` (el público usa la vista) |
| `offers_public` | vista de ofertas vigentes con `is_stale` | público |
| `source_configs` | cada fuente de datos: apagada por defecto, frecuencia, cuándo se considera vieja | solo `service_role` |
| `sync_runs` | registro de cada sincronización | solo `service_role` |
| `price_history` | cambios de precio (solo cuando cambian, para cuidar los 500 MB) | público **solo lectura** desde la migración 0005 (sin `id`, solo precios de tiendas activas); escribe solo `service_role` |
| `price_lows` | vista: mínimo, máximo y "vigilado desde" por juego, país y moneda | público (desde la migración 0005) |

## Reglas de seguridad (probadas)

- Todas las tablas tienen RLS activada. **No existe ninguna política de insert, update ni delete**: con la clave pública nadie puede escribir.
- `anon` y `authenticated` solo leen. No ven `source_id`, `sync_runs` ni `source_configs`; de `price_history` solo ven las columnas públicas listadas arriba (migración 0005).
- La API pública solo devuelve ofertas con precio, no vencidas, de tiendas activas y revisadas en los últimos 7 días. Pasada la hora `stale_after` se marcan `is_stale = true` ("no verificada").
- Escribir solo puede `service_role`. **Esa clave es secreta**: va únicamente en variables de entorno del servidor (la Edge Function), nunca en el frontend ni en el repositorio.
- Una oferta no puede guardarse con descuento sin precio anterior válido, con precio con decimales, con enlace que no sea HTTPS o con vigencia anterior a la revisión. Un juego no puede tener imagen sin permiso confirmado.

## Cómo aplicarlo en otro proyecto (por ejemplo, uno nuevo o de pruebas)

1. En [supabase.com](https://supabase.com) crea un proyecto (plan Free). Anota la región y guarda la contraseña de la base de datos.
2. En el proyecto abre **SQL Editor** y ejecuta, en este orden, el contenido de:
   1. `migrations/20261012000001_core_schema.sql`
   2. `migrations/20261012000002_rls_and_grants.sql`
   3. `seed.sql`
3. En **Table Editor** comprueba: 18 juegos y 18 ofertas. En **Authentication → Policies** debe verse RLS activada en las seis tablas.
4. Cuando tengamos la API (Fase 4) te diré qué claves copiar: la *publishable/anon* y la *service_role*.

Si prefieres la línea de comandos: instala la [CLI de Supabase](https://supabase.com/docs/guides/cli), ejecuta `supabase init`, `supabase link --project-ref <ref>` y `supabase db push`.

## Cómo cambiar el catálogo

1. Edita `src/content/games.ts`.
2. `npm run db:seed` regenera `supabase/seed.sql`.
3. `npm test` falla si `seed.sql` quedó desfasado del catálogo.
4. Ejecuta `seed.sql` otra vez en Supabase (es idempotente: actualiza lo que existe y no duplica).

## Límites del plan Free que conviene recordar

- 500 MB de base de datos, 5 GB de transferencia al mes, 500 000 invocaciones de funciones.
- El proyecto se **pausa tras 1 semana sin actividad** y **no incluye copias de seguridad**. La Fase 8 añade una rutina de respaldo y un aviso.
