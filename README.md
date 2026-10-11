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
- **Precios regionales:** se muestra el precio real de la tienda cuando existe; si no, una conversión aproximada (≈) con tasas de ejemplo.
- **Sin APIs de terceros ni scraping.** Los precios se registran a mano con fuente y fecha, como pide el plan de negocio.
- **Precarga de enlaces desactivada** (`prefetch={false}`): con esta versión de Next y la exportación estática generaba 404 de precarga.

## Datos de ejemplo

Los juegos, precios, fechas y tasas de cambio actuales son **ficticios**. La hora de referencia está en `src/lib/dates.ts` (`DATA_AS_OF`). Antes de publicar hay que sustituirlos por datos reales verificados y pasar `getNow()` a usar el reloj real.

## Pendiente antes de publicar

- Catálogo real de 20 fichas verificadas (fuente, fecha, región, moneda).
- Revisión legal de privacidad, cookies y términos (hoy son borradores).
- Dominio y hosting compatible con uso comercial; definir `NEXT_PUBLIC_SITE_URL`.
- Pruebas de accesibilidad y recorrido E2E en móvil.
- Correo de contacto y canal para reportar precios vencidos.
