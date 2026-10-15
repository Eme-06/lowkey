# LowKey

_Grandes juegos, pequeños presupuestos._ Web en español para descubrir juegos legales gratis, promociones y ofertas que corren en PCs modestas. Nace en República Dominicana y abre en Estados Unidos / USD.

## Cómo arrancarlo

Requisitos: Node 20 o superior.

```bash
npm install
npm run dev        # desarrollo en http://localhost:3000
npm test           # pruebas (Vitest)
npm run typecheck  # comprobación de tipos
npm run build      # genera el sitio estático en la carpeta out/
```

El resultado de `npm run build` es un sitio 100 % estático (carpeta `out/`), y se publica como un Worker de Cloudflare con archivos estáticos (ver `wrangler.toml`).

## Estructura

```
src/
├─ app/            rutas (App Router): inicio, /ofertas, /gratis, /pc-modesta, /guias, /juego/[slug], legales
├─ components/     interfaz (cabecera, tarjetas, carruseles, listados con filtros, ficha de juego…)
├─ content/        catálogo editable: juegos, guías, tiendas, países, niveles de PC, banner
└─ lib/            lógica pura y probada: tipos, validación (zod), filtros, dinero, fechas
public/juegos/     portadas de los juegos (copia propia, <slug>.jpg)
supabase/          esquema de Postgres (migraciones, RLS, semilla) y sus pruebas: ver supabase/README.md
scripts/           generador de la semilla SQL desde el catálogo (npm run db:seed)
```

## API de ofertas (Fase 4)

`GET /api/offers?region=US` devuelve `{ generatedAt, region, offers[] }` con las ofertas vigentes de un país (por defecto `US`). Es un Worker de Cloudflare (`worker/index.ts`) con la lógica en `src/lib/offers-api.ts`; el resto de rutas las sirve como archivos estáticos desde `out/`.

- Lee la vista `offers_public` de Supabase **solo con la clave pública**; la seguridad por filas decide qué se ve. La clave de servicio no existe en el código web (una prueba lo vigila).
- Caché en el borde: 10 min fresca; de 10 min a 1 h se sirve al instante y se refresca en segundo plano; si Supabase cae, se sirve la última copia buena hasta 24 h. Sin copia, responde 503 y la web usa su copia estática.
- Cabeceras útiles: `x-lowkey-cache` (`HIT`, `MISS` o `STALE`) y `x-generated-at`.
- Configuración pública en `wrangler.toml`; `run_worker_first = ["/api/*"]` hace que solo la API pase por el Worker y las páginas se sirvan como archivos estáticos.
- Se probó con el simulador oficial (`npx wrangler dev`) contra la base de datos real. Esa prueba descubrió un fallo de Cloudflare ("Illegal invocation" al usar `fetch` como método) que ya está corregido y cubierto por una prueba.
- Para verla en local: `npm run build` y luego `npx wrangler dev`.

## Historial de precios y mínimo registrado (Fase 6)

Lo más útil de un comparador de precios: saber si el precio de hoy es bueno comparándolo con el pasado.

- `GET /api/history?game=<slug>&region=US` devuelve cada **cambio** de precio de un juego (los puntos se guardan solo cuando el precio cambia; el precio rige hasta el siguiente punto).
- `GET /api/lows?region=US` devuelve el mínimo registrado de cada juego, su máximo y desde cuándo se vigila (para las etiquetas de los listados).
- Misma caché del borde que `/api/offers` (10 min fresca, 1 h con revalidación, 24 h si Supabase cae) y solo la clave pública. Dos rutas nuevas, sin tocar el resto.
- En la ficha de un juego de pago: etiqueta **"Mínimo registrado"** o **"Cerca del mínimo"** en la caja de compra, un gráfico escalonado, un resumen (mínimo, máximo, desde cuándo se vigila) y una tabla con los cambios (alternativa accesible al gráfico). En las tarjetas, la misma etiqueta.
- **Honestidad:** LowKey solo conoce los precios desde que empezó a vigilar cada juego, así que se habla de *mínimo registrado* y siempre se dice desde cuándo (no es el mínimo de toda la historia de la tienda). Si el precio nunca ha cambiado, no se presume de mínimo: se explica que aún no hay con qué comparar.
- Lógica pura y probada en `src/lib/history.ts` (veredicto, series, geometría del gráfico); la API en `src/lib/history-api.ts`; la web en `src/components/PriceHistory.tsx`.
- **Requiere la migración 0005** (abre `price_history` en solo lectura y crea la vista `price_lows`). Hasta aplicarla, `/api/history` y `/api/lows` responden 503 y la web simplemente no muestra historial.

## Importar juegos desde Steam

`node scripts/import-steam.ts --deals 35 --free 5` agranda el catálogo sin escribir cada ficha a mano. Busca en Steam juegos para Windows **con español**, lee la ficha de cada uno, se queda con los que cumplen el criterio, copia su portada a `public/juegos/` y escribe `src/content/games.imported.ts` (archivo generado: no se edita a mano). Después hay que regenerar la semilla (`npm run db:seed`).

- **Criterio (pensado para PCs modestas):** RAM mínima ≤ 8 GB, precio ≤ US$ 15 y con descuento (o gratis), requisitos legibles, sin contenido para adultos y **sin gráfica dedicada potente** (`--max-gpu entrada`). Todo se cambia con opciones (`--max-ram`, `--max-price`, `--max-gpu`, `--scan`, `--dry` para probar sin escribir nada).
- **Nivel de gráfica conservador:** se lee del texto de los requisitos con el criterio de `src/content/games.ts`. Si hay varias tarjetas se toma la más exigente y si no se reconoce ninguna se asume "dedicada": nunca se promete que un juego corre sin tarjeta si los requisitos no lo dejan claro.
- **Las descripciones son un texto factual armado con los datos de la ficha** (género, RAM, disco, español), no el texto de Steam, y cada ficha avisa de que es automática y no se ha probado.
- **Las portadas** se registran como `owner-confirmed`: el responsable del sitio confirmó tener permiso para usarlas. Guarda ese permiso por escrito.
- **Cuidado con Steam:** su API no es oficial y limita las peticiones (~200 cada 5 min). El script va a 1 cada 1,6 s, guarda cada respuesta en `scripts/.cache/` (si se interrumpe, al repetirlo no vuelve a pedir lo ya leído) y espera y reintenta si Steam limita.
- Al terminar actualiza `DATA_AS_OF` (`src/lib/dates.ts`): la validación no acepta fichas con revisión posterior a esa fecha.
- Los juegos importados **no traen fecha de fin de oferta** (Steam no la publica) y se muestran como "Sin fecha".
- **Para publicarlos hay que insertarlos también en la base** (Supabase): si la web recibe ofertas en vivo y un juego no está en la base, no se muestra.
- Código: `scripts/steam-import.ts` (lógica pura y probada) y `scripts/import-steam.ts` (el comando).

## Buscador de juegos

Hay un buscador en la cabecera de todas las páginas (en el móvil, una lupa que abre la barra) y otro en la portada. Al escribir muestra hasta 8 sugerencias con portada, género y precio; **Enter** abre la página de resultados `/buscar/?q=…` con todas las coincidencias, y con las flechas ↑/↓ se recorren las sugerencias.

- **No distingue mayúsculas, acentos ni signos:** `pokemon` encuentra "Pokémon", `halflife` encuentra "Half-Life 2".
- **Busca en el nombre y en el género**, y se pueden combinar palabras (`plataformas celeste`). Cada palabra escrita debe aparecer; lo que coincide con el nombre sale antes que lo que coincide con el género.
- **En la portada**, si se escribe solo un número (`4` o `8 GB`) se entiende como la RAM del PC, como antes.
- **Es la misma regla en todo el sitio:** el filtro de texto de los listados usa el mismo motor.
- Escala bien: la búsqueda se hace en el navegador sobre el catálogo ya cargado (con 5 000 juegos tarda menos de medio segundo). Si el catálogo llegara a decenas de miles de juegos, habría que pasarla al servidor.
- Código: `src/lib/search.ts` (motor), `src/components/GameSearch.tsx` (barra y sugerencias), `src/components/SearchResults.tsx` (página de resultados, no se indexa en buscadores).

## API de precios por Steam App ID

`GET /api/prices?ids=504230,291550&region=US` devuelve, para hasta **100 juegos a la vez**, el mejor precio actual en las tiendas oficiales y el mínimo que LowKey ha registrado. Es pública, de solo lectura y **no necesita clave**: usa los mismos datos públicos que la web. Sirve para que otras apps (extensiones, bots, listas de deseos) consulten precios.

```json
{
  "success": true,
  "generatedAt": "2026-10-15T14:27:45.218Z",
  "region": "US",
  "data": {
    "504230": {
      "title": "Celeste",
      "url": "https://<tu-sitio>/juego/celeste/",
      "prices": {
        "currency": "USD",
        "currentRetail": "4.99", "regularRetail": "19.99", "discount": 75,
        "currentStore": "steam", "checkedAt": "2026-10-15T13:18:08.549Z", "stale": false,
        "recordedLowRetail": "4.99", "recordedLowStore": "steam", "recordedLowAt": "2026-10-11T22:10:00.000Z",
        "recordedHighRetail": "4.99", "trackedSince": "2026-10-11T22:10:00.000Z", "isRecordedLow": null
      }
    },
    "1": null
  }
}
```

- **`data` lleva una entrada por cada id pedido.** Un id que no está en el catálogo da `null` (no es un error). Los importes son **cadenas** en unidades de la moneda (`"4.99"`, `"0.00"` si es gratis) y `null` cuando no hay dato.
- **`currentRetail`** es el precio más bajo entre las ofertas verificadas. Si todas están viejas se usa la más barata y `stale` es `true`.
- **`recordedLow*` no es el mínimo histórico de la tienda:** es el más bajo que LowKey ha visto desde `trackedSince`. `isRecordedLow` es `true` si hoy está en ese mínimo, `false` si no, y **`null` si el precio nunca ha cambiado** (todavía no hay con qué comparar).
- **Errores:** `{ "success": false, "data": { "message": "…", "code": 400 } }`. `400` si falta `ids`, no son números, hay más de 100 o `region` no son 2 letras; `405` si no es GET/HEAD; `503` si Supabase no responde y no hay copia guardada.
- **CORS abierto** (`access-control-allow-origin: *`) para poder llamarla desde otros sitios.
- **Caché:** la misma del resto de la API (10 min fresca, 1 h con revalidación, 24 h si Supabase cae). Se guarda el índice completo de un país, no cada combinación de ids: da igual pedir 1 o 100, siempre son 3 consultas a Supabase por refresco.
- **No hay límite de uso propio.** Si hace falta, se añade una regla de límite de peticiones en el panel de Cloudflare.
- Código: `src/lib/prices-api.ts`; ruta en `worker/index.ts`.

## Cómo añadir o cambiar un juego

1. Edita `src/content/games.ts`: copia una ficha existente y cambia sus datos.
2. Cada precio lleva su tienda, `checkedAt` (cuándo lo revisaste), `validUntil` (cuándo vence, o `null`) y el enlace oficial (HTTPS).
3. Ejecuta `npm test`: la validación avisa si falta algo (precio negativo, enlace sin HTTPS, vigencia anterior a la revisión, oferta sin descuento…).
4. Escribe los precios en dólares (`steam(appId, 4.99, …)`): el helper los guarda como **centavos enteros** (`priceCents`), con `currency: 'USD'` y `region: 'US'`.
5. La portada se deriva sola: `steamAppId` sale de `sourceUrl` (`/app/<id>/`) y la imagen se espera en `public/juegos/<slug>.jpg`. Para descargarla: `https://cdn.akamai.steamstatic.com/steam/apps/<id>/header.jpg`. La prueba `portadas` falla si falta el archivo.
6. `art` (dos colores) es el degradado de respaldo si la portada no carga.

## Decisiones

- **Next.js + TypeScript con exportación estática.** Sin servidor ni base de datos: el catálogo vive en archivos versionados.
- **Estilos en CSS propio** (`src/app/globals.css`) con variables para el tema claro/oscuro. El plan original mencionaba Tailwind; se migraría solo si hace falta.
- **Tema oscuro por defecto**, con opción de claro. La elección se guarda en el navegador.
- **Moneda base: dólares (USD), importes en centavos enteros.** Las tiendas verificadas cobran en USD. El país por defecto es **Estados Unidos / USD** para todos los visitantes (no se detecta por IP; solo cambia con el selector). Los pesos dominicanos y otras monedas se muestran como **estimado** (≈) con tasas reales del día de la verificación (`RATES_AS_OF` en `src/content/catalog.ts`). Si algún día se verifica un precio regional real, se guarda en `regional` (en centavos) y se muestra sin ≈.
- **Una oferta = juego + tienda + país + moneda** (`Offer` en `src/lib/types.ts`), con `source`, `checkedAt` y, cuando una red lo apruebe, `affiliateUrl` (se abre con `rel="sponsored"` y la leyenda "Enlace de afiliado").
- **Tiendas oficiales vs. keyshops.** `Store.category` los separa; `SHOW_KEYSHOPS` (`catalog.ts`) está en `false` hasta tener 1 o 2 fuentes aprobadas.
- **Portadas.** Cada juego guarda `image {src, remoteUrl, rights, attribution, checkedAt, alt}`. Se sirve la copia local (`public/juegos/`); si falla, la URL de la tienda; si falla, el degradado. `rights` = `owner-confirmed`: el responsable del sitio confirmó tener permiso. Guarda ese permiso por escrito. Los archivos viven en el sitio, **no** en la base de datos.
- **Páginas de confianza.** `/metodologia/` (cómo se verifican los precios) y `/afiliados/` (aviso de afiliados), exigidas por las redes de afiliación.
- **Precios: a mano o desde la API de la propia tienda de Steam.** Hasta ahora todo se registraba a mano con fuente y fecha. La Fase 6 añade un adaptador de Steam (`supabase/functions/_shared/steam.ts`) que lee el endpoint público `store.steampowered.com/api/appdetails` (EE. UU., USD). **Es una decisión que cambia la regla anterior de "sin APIs de terceros ni scraping"**: el endpoint no está documentado oficialmente, puede cambiar sin aviso y limita las peticiones (~200 cada 5 min). Por eso va con reintentos, con una petición por lote y sin tocar nada si la respuesta es rara. Nace **apagado** (ver `supabase/README.md`). No hay scraping de páginas HTML. Steam no publica la fecha de fin de la oferta: el motor conserva la conocida mientras el precio no cambie.
- **Precarga de enlaces desactivada** (`prefetch={false}`): con esta versión de Next y la exportación estática generaba 404 de precarga.

## De dónde salen los datos

El catálogo actual (18 juegos de Steam) se verificó **a mano el 11 de octubre de 2026** leyendo la ficha oficial de cada juego en la tienda de EE. UU.: precio, descuento, fecha de fin de la oferta, requisitos mínimos y recomendados para Windows, idiomas y compras dentro del juego. Las descripciones están escritas por nosotros. Cada ficha guarda su `sourceUrl`, y cada precio su `checkedAt`.

- Steam solo muestra el **día** en que termina una oferta; se asume el cierre habitual de las 10:00 (hora del Pacífico).
- El nivel de gráfica (`gpu`) es un criterio editorial, explicado al inicio de `src/content/games.ts`.
- No se usaron APIs ni raspado automático. Epic Games bloquea la lectura automática y GOG no muestra los precios de forma fiable, así que por ahora solo hay precios verificados de Steam.
- Las ofertas vencidas se ocultan solas de los listados (con el reloj real del visitante). Aun así, **el catálogo hay que revisarlo y actualizarlo con frecuencia**: un precio que cambió y nadie corrigió es el mayor riesgo del sitio.
- Las guías generales son texto editorial. La guía de Brawlhalla solo usa datos de la tienda y consejos generales: **no hay pruebas propias de LowKey** (por eso no hay fichas con "Probado por LowKey").

## Pendiente antes de publicar

- Más tiendas (GOG, Epic, itch.io) y juegos gratis para conservar o por tiempo limitado, verificados uno a uno.
- Revisión legal de privacidad, cookies y términos (hoy son borradores).
- Dominio y hosting compatible con uso comercial; definir `NEXT_PUBLIC_SITE_URL`.
- Publicar en Cloudflare: proyecto tipo **Worker** conectado a este repositorio, nombre `lowkey`, comando de compilación `npm run build`, comando de despliegue `npx wrangler deploy` (el valor por defecto) y variable `NODE_VERSION` = `22`.
- **Revisar los precios a diario mientras sean manuales:** a las 48 h sin revisar pasan a "no verificados" y a los 7 días la API los oculta. Se acaba con esto activando la fuente `steam-store` (ver `supabase/README.md`): aplicar la migración 0005, desplegar la Edge Function y encender la fuente.
- Pruebas de accesibilidad y recorrido E2E en móvil.
- Correo de contacto y canal para reportar precios vencidos.
