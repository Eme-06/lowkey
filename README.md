# LowKey

_Grandes juegos, pequeños presupuestos._ Web en español para descubrir juegos legales gratis, promociones y ofertas que corren en PCs modestas. Empieza por República Dominicana.

## Cómo arrancarlo

Requisitos: Node 20 o superior.

```bash
npm install
npm run dev        # desarrollo en http://localhost:3000
npm test           # pruebas (Vitest)
npm run typecheck  # comprobación de tipos
npm run build      # genera el sitio estático en la carpeta out/
```

El resultado de `npm run build` es un sitio 100 % estático (carpeta `out/`), listo para Cloudflare Pages u otro hosting de archivos.

## Estructura

```
src/
├─ app/            rutas (App Router): inicio, /ofertas, /gratis, /pc-modesta, /guias, /juego/[slug], legales
├─ components/     interfaz (cabecera, tarjetas, carruseles, listados con filtros, ficha de juego…)
├─ content/        catálogo editable: juegos, guías, tiendas, países, niveles de PC, banner
└─ lib/            lógica pura y probada: tipos, validación (zod), filtros, dinero, fechas
prototipo/         prototipo HTML original (referencia visual; ya no se usa)
```

## Cómo añadir o cambiar un juego

1. Edita `src/content/games.ts`: copia una ficha existente y cambia sus datos.
2. Cada precio lleva su tienda, `checkedAt` (cuándo lo revisaste), `validUntil` (cuándo vence, o `null`) y el enlace oficial (HTTPS).
3. Ejecuta `npm test`: la validación avisa si falta algo (precio negativo, enlace sin HTTPS, vigencia anterior a la revisión, oferta sin descuento…).
4. Las portadas son colores de ejemplo (`art`). No añadas imágenes sin derechos confirmados.

## Decisiones

- **Next.js + TypeScript con exportación estática.** Sin servidor ni base de datos: el catálogo vive en archivos versionados.
- **Estilos en CSS propio** (`src/app/globals.css`) con variables para el tema claro/oscuro. El plan original mencionaba Tailwind; se migraría solo si hace falta.
- **Tema oscuro por defecto**, con opción de claro. La elección se guarda en el navegador.
- **Moneda base: dólares (USD).** Las tiendas verificadas cobran en USD. Los pesos dominicanos y otras monedas se muestran como equivalente aproximado (≈) con tasas reales del día de la verificación (`RATES_AS_OF` en `src/content/catalog.ts`). Si algún día se verifica un precio regional real, se guarda en `regional` y se muestra sin ≈.
- **Sin APIs de terceros ni scraping.** Los precios se registran a mano con fuente y fecha, como pide el plan de negocio.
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
- Pruebas de accesibilidad y recorrido E2E en móvil.
- Correo de contacto y canal para reportar precios vencidos.
