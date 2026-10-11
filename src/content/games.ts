import type { Game, Offer, Regional, StoreId } from '@/lib/types';
import { DATA_AS_OF } from '@/lib/dates';
import { STORES } from './catalog';

/*
 * Catálogo de EJEMPLO: juegos ficticios y precios inventados para el prototipo.
 * Antes de publicar, cada dato real se registra a mano con su fuente y fecha de revisión.
 * Fechas relativas a DATA_AS_OF (viernes 9 de octubre de 2026, hora de RD, UTC-4).
 */
const HOUR = 3_600_000;
const asOf = Date.parse(DATA_AS_OF);

/** Fecha ISO de "hace N días a las hh:mm" (hora de RD). */
const ago = (days: number, hour: number, minute = 0) => new Date(Date.UTC(2026, 9, 9 - days, hour + 4, minute)).toISOString();
/** Fecha ISO de "dentro de N días (+ horas)" respecto a DATA_AS_OF. */
const inDays = (days: number, extraHours = 0) => new Date(asOf + (days * 24 + extraHours) * HOUR).toISOString();
const WEEKEND_END = '2026-10-11T23:59:00-04:00';

interface OfferOpts {
  old?: number;
  disc?: number;
  until?: string | null;
  reg?: Regional;
}
const offer = (store: StoreId, checkedAt: string, priceDop: number, o: OfferOpts = {}): Offer => ({
  store,
  available: true,
  priceDop,
  ...(o.old !== undefined ? { oldPriceDop: o.old } : {}),
  ...(o.disc !== undefined ? { discount: o.disc } : {}),
  ...(o.reg ? { regional: o.reg } : {}),
  validUntil: o.until ?? null,
  checkedAt,
  url: STORES[store].url,
});
const unavailable = (store: StoreId, checkedAt: string): Offer => ({ store, available: false, validUntil: null, checkedAt, url: STORES[store].url });

export const GAMES: Game[] = [
  /* ----- Gratis ----- */
  {
    slug: 'neon-drifters', title: 'Neon Drifters', kind: 'perm', genre: 'Carreras arcade', ramGb: 4, gpu: 'integrada', diskGb: 3, keep: true,
    addedAt: ago(1, 8), evidence: 'probado', tested: true, art: ['#16a34a', '#0e7490'],
    blurb: 'Un juego de carreras arcade pensado para equipos modestos: corre con gráfica integrada, tiene partidas de 3 minutos y se instala en un par de minutos. Es gratis de forma permanente y no necesita comprar nada para disfrutarlo completo.',
    limits: ['Requiere conexión para guardar el progreso.', 'Los gráficos bajan a calidad mínima en gráficas integradas.'],
    offers: [offer('steam', ago(0, 9, 40), 0)],
  },
  {
    slug: 'caverna-pixel', title: 'Caverna Pixel', kind: 'temp', genre: 'Aventura', ramGb: 8, gpu: 'entrada', diskGb: 6, keep: true,
    addedAt: ago(0, 8), evidence: 'publicados', art: ['#f97316', '#7c2d12'],
    blurb: 'Exploración de cuevas con acertijos y ritmo tranquilo. Mientras dure la promoción lo reclamas gratis y lo conservas para siempre.',
    limits: ['La promoción termina pronto: reclámalo antes de que venza.'],
    offers: [offer('epic', ago(0, 8, 15), 0, { old: 899, until: inDays(1, 6) })],
  },
  {
    slug: 'isla-cero', title: 'Isla Cero', kind: 'wk', genre: 'Supervivencia', ramGb: 6, gpu: 'integrada', diskGb: 8, keep: false,
    addedAt: ago(1, 8), evidence: 'comunidad', art: ['#0ea5a4', '#1e3a8a'],
    blurb: 'Supervivencia en una isla pequeña. El fin de semana gratis permite probarlo completo, pero al terminar tendrías que comprarlo para seguir jugando.',
    limits: ['Es solo para probar: no se conserva al terminar el fin de semana.'],
    offers: [offer('steam', ago(1, 19, 30), 0, { until: WEEKEND_END })],
  },
  {
    slug: 'tower-bytes', title: 'Tower Bytes', kind: 'f2p', genre: 'Estrategia', ramGb: 2, gpu: 'ninguna', diskGb: 1, keep: true,
    addedAt: ago(5, 8), evidence: 'publicados', art: ['#ec4899', '#4c1d95'],
    blurb: 'Defensa de torres minimalista que corre hasta en equipos muy viejos. Gratis para jugar, sin necesidad de gráfica dedicada.',
    limits: [],
    offers: [offer('itch', ago(2, 10), 0)],
  },
  {
    slug: 'pixel-chef', title: 'Pixel Chef', kind: 'perm', genre: 'Simulación', ramGb: 4, gpu: 'integrada', diskGb: 2, keep: true,
    addedAt: ago(3, 8), evidence: 'publicados', art: ['#f59e0b', '#9a3412'],
    blurb: 'Cocina platos contra reloj en una cocina de píxeles. Ligero, rápido de aprender y gratis para siempre.',
    limits: [],
    offers: [offer('epic', ago(0, 7, 50), 0)],
  },
  {
    slug: 'luna-run', title: 'Luna Run', kind: 'temp', genre: 'Plataformas', ramGb: 4, gpu: 'integrada', diskGb: 2, keep: true,
    addedAt: ago(2, 8), evidence: 'publicados', art: ['#6366f1', '#0f172a'],
    blurb: 'Plataformas nocturnas con salto doble y música relajada. Gratis por tiempo limitado en GOG: lo conservas si lo reclamas a tiempo.',
    limits: ['Promoción temporal: reclámalo antes de que venza.'],
    offers: [offer('gog', ago(1, 17, 10), 0, { old: 360, until: inDays(4) })],
  },
  {
    slug: 'bosque-antiguo', title: 'Bosque Antiguo', kind: 'wk', genre: 'Aventura', ramGb: 8, gpu: 'entrada', diskGb: 9, keep: false,
    addedAt: ago(4, 8), evidence: 'comunidad', art: ['#15803d', '#052e16'],
    blurb: 'Un bosque lleno de secretos para explorar. El fin de semana gratis sirve para probarlo, pero no se conserva.',
    limits: ['Es solo para probar: no se conserva.'],
    offers: [offer('steam', ago(1, 19, 30), 0, { until: WEEKEND_END })],
  },
  {
    slug: 'arena-mini', title: 'Arena Mini', kind: 'f2p', genre: 'Acción', ramGb: 4, gpu: 'integrada', diskGb: 4, keep: true,
    addedAt: ago(8, 8), evidence: 'publicados', art: ['#06b6d4', '#164e63'],
    blurb: 'Combates por equipos de 5 minutos. Free-to-play con compras opcionales cosméticas.',
    limits: ['Incluye compras dentro del juego (cosméticos).'],
    offers: [offer('steam', ago(3, 11), 0)],
  },

  /* ----- Ofertas ----- */
  {
    slug: 'colmado-rush', title: 'Colmado Rush', kind: 'deal', genre: 'Gestión', ramGb: 4, gpu: 'integrada', diskGb: 2, keep: true,
    addedAt: ago(6, 8), evidence: 'publicados', art: ['#eab308', '#b45309'],
    blurb: 'Gestiona un colmado de barrio contra reloj. Partidas cortas y muy ligero.', limits: [],
    offers: [
      offer('steam', ago(0, 9, 40), 270, { old: 899, disc: 70, until: inDays(3), reg: { USD: 4.49 } }),
      offer('gog', ago(0, 9, 40), 340, { old: 899, disc: 62, until: inDays(6) }),
    ],
  },
  {
    slug: 'rally-barrio', title: 'Rally Barrio', kind: 'deal', genre: 'Carreras', ramGb: 6, gpu: 'integrada', diskGb: 12, keep: true,
    addedAt: ago(4, 8), evidence: 'publicados', art: ['#10b981', '#065f46'],
    blurb: 'Un juego de carreras por barrios con mucho color y partidas cortas. Corre con gráfica integrada, se instala rápido y a este precio ofrece más horas de juego que muchas opciones gratuitas.',
    limits: [],
    offers: [
      offer('gog', ago(0, 9, 40), 420, { old: 930, disc: 55, until: inDays(5), reg: { USD: 7.49 } }),
      offer('steam', ago(0, 9, 40), 560, { old: 930, disc: 40, until: inDays(3), reg: { USD: 9.99 } }),
      offer('epic', ago(0, 9, 40), 650, { old: 930, disc: 30, until: inDays(7), reg: { USD: 11.99 } }),
      unavailable('studio', ago(0, 9, 40)),
    ],
  },
  {
    slug: 'mini-metro-sur', title: 'Mini Metro Sur', kind: 'deal', genre: 'Estrategia', ramGb: 2, gpu: 'ninguna', diskGb: 1, keep: true,
    addedAt: ago(9, 8), evidence: 'publicados', art: ['#6366f1', '#1e1b4b'],
    blurb: 'Diseña la red de metro de una ciudad con trazos simples. Funciona en prácticamente cualquier PC.', limits: [],
    offers: [offer('steam', ago(0, 8, 50), 180, { old: 300, disc: 40 })],
  },
  {
    slug: 'dragon-byte', title: 'Dragon Byte', kind: 'deal', genre: 'Acción RPG', ramGb: 8, gpu: 'entrada', diskGb: 10, keep: true,
    addedAt: ago(7, 8), evidence: 'publicados', art: ['#ef4444', '#7f1d1d'],
    blurb: 'Acción con dragones y mazmorras. Exige un poco más, pero corre bien en una gráfica de entrada.',
    limits: ['Pide 8 GB de RAM: no recomendable en equipos muy básicos.'],
    offers: [offer('epic', ago(1, 18, 20), 150, { old: 750, disc: 80, until: inDays(1) })],
  },
  {
    slug: 'aurora-strike', title: 'Aurora Strike', kind: 'deal', isNew: true, genre: 'Acción', ramGb: 8, gpu: 'entrada', diskGb: 25, keep: true,
    addedAt: ago(0, 8), evidence: 'publicados', art: ['#7c3aed', '#0ea5e9'],
    blurb: 'Nuevo lanzamiento de acción espacial con partidas rápidas y modo cooperativo. Descuento de lanzamiento de 10 %.',
    limits: ['Es un lanzamiento reciente: el precio puede cambiar pronto.'],
    offers: [
      offer('steam', ago(0, 9), 1299, { old: 1443, disc: 10, until: inDays(9), reg: { USD: 21.99 } }),
      offer('epic', ago(0, 9), 1349, { old: 1443, disc: 7, until: inDays(9), reg: { USD: 22.99 } }),
    ],
  },
  {
    slug: 'legado-de-hierro', title: 'Legado de Hierro', kind: 'deal', genre: 'Estrategia', ramGb: 6, gpu: 'integrada', diskGb: 14, keep: true,
    addedAt: ago(1, 8), evidence: 'publicados', art: ['#dc2626', '#1c1917'],
    blurb: 'Una superoferta de estrategia por turnos con campañas largas. A este precio es de lo mejor que puedes llevarte esta semana.',
    limits: [],
    offers: [
      offer('steam', ago(0, 8, 30), 210, { old: 1400, disc: 85, until: inDays(2), reg: { USD: 3.49 } }),
      offer('gog', ago(0, 8, 30), 260, { old: 1400, disc: 81, until: inDays(2) }),
    ],
  },
  {
    slug: 'velocidad-total', title: 'Velocidad Total', kind: 'deal', genre: 'Carreras', ramGb: 8, gpu: 'entrada', diskGb: 18, keep: true,
    addedAt: ago(2, 8), evidence: 'publicados', art: ['#f97316', '#1e3a8a'],
    blurb: 'Carreras de coches con pistas urbanas. Oferta del fin de semana en dos tiendas.',
    limits: ['Pide gráfica de entrada para jugar con fluidez.'],
    offers: [
      offer('epic', ago(0, 7, 40), 420, { old: 1400, disc: 70, until: inDays(3), reg: { USD: 7.09 } }),
      offer('steam', ago(0, 7, 40), 480, { old: 1400, disc: 66, until: inDays(3), reg: { USD: 8.09 } }),
    ],
  },
  {
    slug: 'salsa-beat', title: 'Salsa Beat', kind: 'deal', genre: 'Ritmo', ramGb: 2, gpu: 'ninguna', diskGb: 1, keep: true,
    addedAt: ago(5, 8), evidence: 'publicados', art: ['#d946ef', '#701a75'],
    blurb: 'Juego de ritmo con merengue, salsa y bachata. Casi no pide nada de tu PC.', limits: [],
    offers: [offer('steam', ago(1, 16), 120, { old: 300, disc: 60, until: inDays(4) })],
  },
  {
    slug: 'cazadores-de-marea', title: 'Cazadores de Marea', kind: 'deal', genre: 'Aventura', ramGb: 6, gpu: 'integrada', diskGb: 7, keep: true,
    addedAt: ago(3, 8), evidence: 'publicados', art: ['#0284c7', '#0c4a6e'],
    blurb: 'Aventura marina con exploración y pesca. Ritmo calmado y gráficos estilizados.', limits: [],
    offers: [offer('gog', ago(0, 6, 55), 360, { old: 720, disc: 50, until: inDays(6) })],
  },
  {
    slug: 'fortaleza-8bit', title: 'Fortaleza 8-bit', kind: 'deal', genre: 'Plataformas', ramGb: 2, gpu: 'ninguna', diskGb: 1, keep: true,
    addedAt: ago(10, 8), evidence: 'publicados', art: ['#84cc16', '#365314'],
    blurb: 'Plataformas retro con niveles cortos y mucho reto. Corre en cualquier equipo.', limits: [],
    offers: [offer('itch', ago(2, 10), 90, { old: 180, disc: 50 })],
  },
  {
    slug: 'ciudad-minima', title: 'Ciudad Mínima', kind: 'deal', genre: 'Gestión', ramGb: 4, gpu: 'integrada', diskGb: 3, keep: true,
    addedAt: ago(8, 8), evidence: 'publicados', art: ['#14b8a6', '#134e4a'],
    blurb: 'Construye una ciudad pequeña sin prisas. Muy ligero y relajante.', limits: [],
    offers: [
      offer('steam', ago(1, 17, 45), 330, { old: 660, disc: 50, until: inDays(5) }),
      offer('epic', ago(1, 17, 45), 360, { old: 660, disc: 45, until: inDays(5) }),
    ],
  },
  {
    slug: 'mar-de-sal', title: 'Mar de Sal', kind: 'deal', isNew: true, genre: 'Aventura', ramGb: 4, gpu: 'integrada', diskGb: 6, keep: true,
    addedAt: ago(0, 8), evidence: 'publicados', art: ['#38bdf8', '#312e81'],
    blurb: 'Nuevo lanzamiento: aventura narrativa en alta mar. Funciona con gráfica integrada.',
    limits: ['Es un lanzamiento reciente: el precio puede cambiar pronto.'],
    offers: [offer('steam', ago(0, 9, 20), 540, { old: 600, disc: 10, until: inDays(12), reg: { USD: 9.09 } })],
  },
  {
    slug: 'titan-urbano', title: 'Titán Urbano', kind: 'deal', genre: 'Acción', ramGb: 12, gpu: 'dedicada', diskGb: 45, keep: true,
    addedAt: ago(3, 8), evidence: 'publicados', art: ['#475569', '#0f172a'],
    blurb: 'Acción en una ciudad enorme, con gráficos exigentes. Pide una PC intermedia con gráfica dedicada.',
    limits: ['Exige gráfica dedicada y 12 GB de RAM.'],
    offers: [
      offer('steam', ago(0, 8, 5), 780, { old: 1560, disc: 50, until: inDays(4), reg: { USD: 13.19 } }),
      offer('epic', ago(0, 8, 5), 830, { old: 1560, disc: 47, until: inDays(4) }),
    ],
  },
  {
    slug: 'abismo-rojo', title: 'Abismo Rojo', kind: 'deal', genre: 'Acción RPG', ramGb: 16, gpu: 'dedicada', diskGb: 70, keep: true,
    addedAt: ago(5, 8), evidence: 'publicados', art: ['#be123c', '#1e1b4b'],
    blurb: 'Un RPG de mundo abierto de gran tamaño. Es de los más exigentes de la lista: solo para PC intermedia o mejor.',
    limits: ['Exige 16 GB de RAM, gráfica dedicada y 70 GB libres.'],
    offers: [
      offer('epic', ago(1, 15, 30), 990, { old: 1980, disc: 50, until: inDays(6) }),
      offer('gog', ago(1, 15, 30), 1040, { old: 1980, disc: 47, until: inDays(6) }),
    ],
  },
];

export const getGame = (slug: string): Game | undefined => GAMES.find((g) => g.slug === slug);
