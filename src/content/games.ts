// Catálogo de juegos con datos reales verificados en las páginas oficiales de Steam.
//
// Cómo se verificó: el 11 de octubre de 2026 (6:10 p. m., hora de RD) se leyó la ficha de cada juego en
// la tienda de EE. UU. (en dólares). Los requisitos son los publicados por la tienda para Windows; las
// descripciones están escritas por nosotros. Los nombres de los juegos se usan solo para identificarlos.
//
// Criterio de `gpu` (editorial): 'ninguna' = la tienda no pide gráfica concreta o pide algo básico;
// 'integrada' = pide el nivel de una Intel HD 4000-4600; 'entrada' = tarjeta dedicada de gama baja
// (GTS 450, GTX 650 Ti); 'dedicada' = GTX 670 o superior.
import type { Game, GameImage, Offer, Requirement } from '@/lib/types';
import { IMPORTED_GAMES } from './games.imported.ts';

/** Un juego tal como se escribe aquí: el identificador de Steam y la portada se derivan abajo. */
type GameInput = Omit<Game, 'steamAppId' | 'image'>;

const CHECKED = '2026-10-11T18:10:00-04:00';
/** Steam solo muestra el día de fin ("Offer ends October 22"); se asume el cierre habitual de las 10:00 (hora del Pacífico). */
const endsOct = (day: number) => `2026-10-${String(day).padStart(2, '0')}T10:00:00-07:00`;
const appUrl = (appId: number) => `https://store.steampowered.com/app/${appId}/`;

/** Los precios se escriben en dólares por legibilidad y se guardan como centavos enteros. */
const cents = (usd: number) => Math.round(usd * 100);

const steam = (appId: number, priceUsd: number, sale?: { old: number; disc: number; endDay: number }): Offer => ({
  store: 'steam',
  available: true,
  currency: 'USD',
  region: 'US',
  priceCents: cents(priceUsd),
  ...(sale ? { oldPriceCents: cents(sale.old), discount: sale.disc } : {}),
  validUntil: sale ? endsOct(sale.endDay) : null,
  checkedAt: CHECKED,
  source: 'manual-editorial',
  url: appUrl(appId),
});

/**
 * Portada: copia propia en /juegos/<slug>.jpg (primera opción) y la URL de origen de Steam como respaldo.
 * El permiso de uso lo confirma la persona responsable del sitio; queda registrado en `rights`.
 */
const steamImage = (slug: string, title: string, appId: number): GameImage => ({
  src: `/juegos/${slug}.jpg`,
  remoteUrl: `https://cdn.akamai.steamstatic.com/steam/apps/${appId}/header.jpg`,
  source: 'Steam',
  rights: 'owner-confirmed',
  attribution: `Imagen de ${title} © sus respectivos titulares, vía la ficha oficial de Steam.`,
  checkedAt: CHECKED,
  alt: `Portada de ${title}`,
});

/** El número de Steam está en la ficha oficial (/app/<id>/); de ahí sale `steamAppId`. */
function withSteamData(g: GameInput): Game {
  const appId = Number(/\/app\/(\d+)\//.exec(g.sourceUrl)?.[1]);
  if (!Number.isInteger(appId)) throw new Error(`${g.slug}: sourceUrl sin número de Steam`);
  return { ...g, steamAppId: appId, image: steamImage(g.slug, g.title, appId) };
}

const req = (os: string, cpu: string, ram: string, gpu: string, disk: string): Requirement => ({ os, cpu, ram, gpu, disk });
const NA = 'No indica';

const CATALOG: GameInput[] = [
  /* ----- Gratis para jugar ----- */
  {
    slug: 'brawlhalla', title: 'Brawlhalla', kind: 'f2p', genre: 'Acción', ramGb: 2, gpu: 'ninguna', diskGb: 0.8, keep: true, evidence: 'publicados',
    art: ['#16a34a', '#0e7490'], spanish: 'both', purchases: true, sourceUrl: appUrl(291550),
    blurb: 'Juego de peleas multijugador gratuito, con partidas cortas y personajes que se desbloquean jugando. Es de los más ligeros de la lista.',
    limits: ['Tiene compras opcionales dentro del juego (paquetes de leyendas y cosméticos).'],
    requirements: { min: { os: NA, cpu: NA, ram: '2 GB', gpu: NA, disk: '800 MB' }, rec: { os: NA, cpu: NA, ram: '4 GB (y conexión de banda ancha)', gpu: NA, disk: '2 GB' } },
    offers: [steam(291550, 0)],
  },
  {
    slug: 'team-fortress-2', title: 'Team Fortress 2', kind: 'f2p', genre: 'Acción', ramGb: 0.5, gpu: 'ninguna', diskGb: 15, keep: true, evidence: 'publicados',
    art: ['#ea580c', '#7c2d12'], spanish: 'both', purchases: true, sourceUrl: appUrl(440),
    blurb: 'Shooter por equipos con clases de personajes muy distintas. Es gratuito y pide muy poca memoria, aunque ocupa bastante disco.',
    limits: ['Tiene compras dentro del juego, incluidas cajas con resultado aleatorio.'],
    requirements: {
      min: req('Windows 7 (32/64 bits), Vista o XP', '1,7 GHz o mejor', '512 MB', NA, '15 GB'),
      rec: req('Windows 7 (32/64 bits)', 'Pentium 4 a 3,0 GHz o mejor', '1 GB', NA, '15 GB'),
    },
    offers: [steam(440, 0)],
  },
  {
    slug: 'dota-2', title: 'Dota 2', kind: 'f2p', genre: 'Estrategia', ramGb: 4, gpu: 'integrada', diskGb: 60, keep: true, evidence: 'publicados',
    art: ['#b91c1c', '#1c1917'], spanish: 'both', purchases: true, sourceUrl: appUrl(570),
    blurb: 'MOBA competitivo por equipos de cinco, gratuito. Es exigente en tiempo de aprendizaje y en disco: la tienda pide 60 GB libres.',
    limits: ['Ocupa 60 GB de disco.', 'Tiene compras dentro del juego.'],
    requirements: { min: req('Windows 7 o superior', 'Doble núcleo Intel o AMD a 2,8 GHz', '4 GB', 'GeForce 8600/9600GT o Radeon HD 2600/3600', '60 GB') },
    offers: [steam(570, 0)],
  },
  {
    slug: 'unturned', title: 'Unturned', kind: 'f2p', genre: 'Supervivencia', ramGb: 8, gpu: 'ninguna', diskGb: 4, keep: true, evidence: 'publicados',
    art: ['#65a30d', '#1a2e05'], purchases: true, sourceUrl: appUrl(304930),
    blurb: 'Supervivencia en mundo abierto contra zombis, gratuita. Visualmente simple, pero la tienda pide 8 GB de RAM como mínimo.',
    limits: ['Solo está en inglés.', 'Tiene compras dentro del juego, incluidas algunas con resultado aleatorio.'],
    requirements: {
      min: req('Windows 7 SP1 o superior', '3 GHz', '8 GB', 'DirectX 10', '4 GB'),
      rec: req('Windows 10 de 64 bits', '4 GHz', '16 GB', 'DirectX 11', '6 GB'),
    },
    offers: [steam(304930, 0)],
  },

  /* ----- Ofertas ----- */
  {
    slug: 'terraria', title: 'Terraria', kind: 'deal', genre: 'Supervivencia', ramGb: 2.5, gpu: 'ninguna', diskGb: 0.2, keep: true, evidence: 'publicados',
    art: ['#16a34a', '#14532d'], spanish: 'es', sourceUrl: appUrl(105600),
    blurb: 'Aventura de exploración y construcción en 2D: cavas, fabricas herramientas y te enfrentas a jefes. Pide muy poco de tu PC.',
    limits: [],
    requirements: {
      min: req('Windows XP, Vista, 7, 8/8.1 o 10', '2,0 GHz', '2,5 GB', '128 MB de memoria de vídeo, Shader Model 2.0 o superior', '200 MB'),
      rec: req('Windows 7, 8/8.1 o 10', 'Doble núcleo a 3,0 GHz', '4 GB', '256 MB de memoria de vídeo, Shader Model 2.0 o superior', '200 MB'),
    },
    offers: [steam(105600, 4.99, { old: 9.99, disc: 50, endDay: 15 })],
  },
  {
    slug: 'celeste', title: 'Celeste', kind: 'deal', genre: 'Plataformas', ramGb: 2, gpu: 'integrada', diskGb: 1.2, keep: true, evidence: 'publicados',
    art: ['#7c3aed', '#1e1b4b'], spanish: 'es', sourceUrl: appUrl(504230),
    blurb: 'Plataformas de precisión en píxeles sobre escalar una montaña. Exige habilidad, no hardware: corre con una gráfica integrada.',
    limits: [],
    requirements: { min: req('Windows 7 o superior', 'Intel Core i3 M380', '2 GB', 'Intel HD 4000', '1200 MB') },
    offers: [steam(504230, 4.99, { old: 19.99, disc: 75, endDay: 24 })],
  },
  {
    slug: 'vampire-survivors', title: 'Vampire Survivors', kind: 'deal', genre: 'Acción', ramGb: 1, gpu: 'ninguna', diskGb: 2.5, keep: true, evidence: 'publicados',
    art: ['#9f1239', '#2e1065'], spanish: 'es', sourceUrl: appUrl(1794680),
    blurb: 'Supervivencia por oleadas en la que tu personaje ataca solo y tú eliges las mejoras. Partidas cortas y requisitos mínimos.',
    limits: [],
    requirements: { min: req('Windows 10 de 64 bits', 'Arquitectura x64 con SSE2', '1 GB', 'Compatible con DX11/DX12', '2500 MB') },
    offers: [steam(1794680, 3.74, { old: 4.99, disc: 25, endDay: 25 })],
  },
  {
    slug: 'the-henry-stickmin-collection', title: 'The Henry Stickmin Collection', kind: 'deal', genre: 'Aventura', ramGb: 4, gpu: 'integrada', diskGb: 1, keep: true, evidence: 'publicados',
    art: ['#0ea5e9', '#7c2d12'], sourceUrl: appUrl(1089980),
    blurb: 'Colección de aventuras de humor en las que eliges el camino y los finales cambian. Se juega con pocas teclas y casi sin exigencias.',
    limits: ['Solo está en inglés.'],
    requirements: {
      min: req('Windows 7 SP1 o superior', 'Doble núcleo a 2,3 GHz', '4 GB', 'Intel HD 4000', '1 GB'),
      rec: req('Windows 10', 'Doble núcleo a 2,3 GHz', '8 GB', 'Gráfica dedicada', '1 GB'),
    },
    offers: [steam(1089980, 5.99, { old: 14.99, disc: 60, endDay: 22 })],
  },
  {
    slug: 'a-short-hike', title: 'A Short Hike', kind: 'deal', genre: 'Aventura', ramGb: 2, gpu: 'integrada', diskGb: 0.4, keep: true, evidence: 'publicados',
    art: ['#38bdf8', '#065f46'], spanish: 'latam', sourceUrl: appUrl(1055540),
    blurb: 'Aventura relajada de exploración: subes una montaña, hablas con otros personajes y descubres secretos a tu ritmo.',
    limits: [],
    requirements: { min: req('Windows 7 SP1 o superior', 'Doble núcleo Intel o AMD a 2 GHz o mejor', '2 GB', 'Intel Graphics 4400 o mejor', '400 MB') },
    offers: [steam(1055540, 4.39, { old: 7.99, disc: 45, endDay: 17 })],
  },
  {
    slug: 'katana-zero', title: 'Katana ZERO', kind: 'deal', genre: 'Acción', ramGb: 1, gpu: 'integrada', diskGb: 0.2, keep: true, evidence: 'publicados',
    art: ['#e11d48', '#1c1917'], spanish: 'es', sourceUrl: appUrl(460950),
    blurb: 'Acción rápida en píxeles con un samurái: cada nivel se resuelve con reflejos y probando una y otra vez. Muy ligero.',
    limits: [],
    requirements: {
      min: req('Windows 7, 8, 8.1 o 10 (x64)', 'Intel Pentium E2180 o equivalente', '1 GB', 'GeForce 7600 GT (256 MB)', '200 MB'),
      rec: req('Windows 7, 8, 8.1 o 10 (x64)', 'Intel Core i3-3240 o equivalente', '2 GB', 'GeForce 8800 GTS (512 MB)', '200 MB'),
    },
    offers: [steam(460950, 8.99, { old: 14.99, disc: 40, endDay: 15 })],
  },
  {
    slug: 'neon-white', title: 'Neon White', kind: 'deal', genre: 'Acción', ramGb: 6, gpu: 'entrada', diskGb: 6, keep: true, evidence: 'publicados',
    art: ['#f43f5e', '#0f172a'], spanish: 'both', sourceUrl: appUrl(1533420),
    blurb: 'Plataformas en primera persona basadas en la velocidad: completas niveles lo más rápido posible usando cartas como armas y saltos.',
    limits: ['Pide una tarjeta dedicada de gama baja y 6 GB de RAM.'],
    requirements: {
      min: req('Windows 10 de 64 bits', 'Intel Core 2 Duo E6750 (2,66 GHz) o AMD Phenom II X3 720', '6 GB', 'GeForce GTS 450 (1 GB) o Radeon HD 5750 (1 GB)', '6 GB'),
      rec: req('Windows 10 de 64 bits', 'Intel Core i3-2100 (3,1 GHz) o AMD Phenom II X4 965', '6 GB', 'GeForce GTX 750 Ti (2 GB) o Radeon HD 7850 (2 GB)', '6 GB'),
    },
    offers: [steam(1533420, 9.99, { old: 24.99, disc: 60, endDay: 22 })],
  },
  {
    slug: 'lost-in-play', title: 'Lost in Play', kind: 'deal', genre: 'Puzles', ramGb: 4, gpu: 'ninguna', diskGb: 3, keep: true, evidence: 'publicados',
    art: ['#f59e0b', '#7c2d12'], spanish: 'both', sourceUrl: appUrl(1328840),
    blurb: 'Aventura de puzles dibujada a mano que sigue a dos hermanos por mundos de fantasía, con acertijos sin texto.',
    limits: ['La tienda no indica la gráfica mínima.'],
    requirements: {
      min: req('Windows 7 o superior', 'Intel i3 7100 o mejor', '4 GB', NA, '3 GB'),
      rec: req('Windows 10', 'Intel i5 o mejor', '8 GB', NA, '4 GB'),
    },
    offers: [steam(1328840, 3.99, { old: 19.99, disc: 80, endDay: 15 })],
  },
  {
    slug: 'little-big-adventure-2', title: 'Little Big Adventure 2', kind: 'deal', genre: 'Aventura', ramGb: 1, gpu: 'ninguna', diskGb: 1.01, keep: true, evidence: 'publicados',
    art: ['#0d9488', '#1e3a8a'], spanish: 'es', sourceUrl: appUrl(398000),
    blurb: 'Clásico de aventura y acción con exploración libre. Sus requisitos son mínimos, pero la tienda lo lista para versiones antiguas de Windows.',
    limits: ['La tienda lo indica para Windows XP, Vista y 7; comprueba en su página si funciona en tu sistema.'],
    requirements: { min: req('Windows XP, Vista o 7', '1,8 GHz', '1 GB', NA, '1010 MB') },
    offers: [steam(398000, 2.99, { old: 9.99, disc: 70, endDay: 22 })],
  },
  {
    slug: 'stray', title: 'Stray', kind: 'deal', genre: 'Aventura', ramGb: 8, gpu: 'entrada', diskGb: 10, keep: true, evidence: 'publicados',
    art: ['#f97316', '#0c4a6e'], spanish: 'both', sourceUrl: appUrl(1332010),
    blurb: 'Aventura atmosférica en la que controlas a un gato callejero en una ciudad futurista. Es de las más exigentes de esta lista.',
    limits: ['Pide 8 GB de RAM, una gráfica dedicada y 10 GB libres.'],
    requirements: {
      min: req('Windows 10', 'Intel Core i5-2300 o AMD FX-6350', '8 GB', 'GeForce GTX 650 Ti (2 GB) o Radeon R7 360 (2 GB)', '10 GB'),
      rec: req('Windows 10', 'Intel Core i5-8400 o AMD Ryzen 5 2600', '8 GB', 'GeForce GTX 780 (3 GB) o Radeon R9 290X (4 GB)', '10 GB'),
    },
    offers: [steam(1332010, 14.99, { old: 29.99, disc: 50, endDay: 22 })],
  },
  {
    slug: 'wobbledogs', title: 'Wobbledogs', kind: 'deal', genre: 'Simulación', ramGb: 8, gpu: 'integrada', diskGb: 2, keep: true, evidence: 'publicados',
    art: ['#ec4899', '#4c1d95'], spanish: 'es', sourceUrl: appUrl(1424330),
    blurb: 'Simulador tranquilo y con humor: crías perros extraños que mutan y evolucionan dentro de una casa.',
    limits: ['Pide 8 GB de RAM aunque la gráfica mínima es integrada.'],
    requirements: { min: req('Windows 7', 'Intel Core i5', '8 GB', 'Intel HD Graphics 4600', '2 GB') },
    offers: [steam(1424330, 4.99, { old: 19.99, disc: 75, endDay: 22 })],
  },
  {
    slug: 'gorogoa', title: 'Gorogoa', kind: 'deal', genre: 'Puzles', ramGb: 0.5, gpu: 'ninguna', diskGb: 0.68, keep: true, evidence: 'publicados',
    art: ['#a16207', '#1e293b'], spanish: 'es', sourceUrl: appUrl(557600),
    blurb: 'Puzle visual dibujado a mano: combinas escenas para descubrir cómo se conectan. Pide muy poco de tu PC.',
    limits: [],
    requirements: { min: req('Windows 10', '1 GHz', '512 MB', 'GeForce 6 o Radeon X1000', '680 MB') },
    offers: [steam(557600, 3.74, { old: 14.99, disc: 75, endDay: 22 })],
  },
  {
    slug: 'just-shapes-and-beats', title: 'Just Shapes & Beats', kind: 'deal', genre: 'Ritmo', ramGb: 8, gpu: 'integrada', diskGb: 1, keep: true, evidence: 'publicados',
    art: ['#d946ef', '#0f172a'], spanish: 'both', sourceUrl: appUrl(531510),
    blurb: 'Juego de ritmo y esquiva: sigues la música mientras evitas formas que llegan al compás. Tiene modo cooperativo.',
    limits: ['Pide 8 GB de RAM y una gráfica compatible con DirectX 11.'],
    requirements: {
      min: req('Windows 7', 'Intel Core i3 a 3,0 GHz (64 bits)', '8 GB', 'Gráfica compatible con DirectX 11 y al menos 512 MB de vídeo', '1 GB'),
      rec: req('Windows 10', 'Intel Core i5 a 3,5 GHz (64 bits)', '8 GB', 'Gráfica compatible con DirectX 11 y al menos 1024 MB de vídeo', '1 GB'),
    },
    offers: [steam(531510, 11.99, { old: 19.99, disc: 40, endDay: 25 })],
  },
  {
    slug: 'totally-accurate-battle-simulator', title: 'Totally Accurate Battle Simulator', kind: 'deal', genre: 'Simulación', ramGb: 8, gpu: 'dedicada', diskGb: 4, keep: true, evidence: 'publicados',
    art: ['#facc15', '#9a3412'], spanish: 'es', sourceUrl: appUrl(508440),
    blurb: 'Sandbox de batallas con muñecos tambaleantes: armas ejércitos y los pones a pelear. Es el que más exige de las ofertas.',
    limits: ['Pide gráfica dedicada (GTX 670 o equivalente), 8 GB de RAM y 4 GB libres.'],
    requirements: {
      min: req('Windows 7', 'Intel Core i5-2400 (3,1 GHz) o AMD FX-6300 (3,5 GHz) o equivalente', '8 GB', 'GeForce GTX 670 o Radeon R9 270 (2 GB, Shader Model 5.0)', '4 GB'),
      rec: req('Windows 10', 'Intel Core i7-4770 (3,4 GHz) o AMD Ryzen 5 1600 (3,2 GHz) o equivalente', '8 GB', 'GeForce GTX 970 o Radeon R9 290X (4 GB, Shader Model 5.0)', '6 GB'),
    },
    offers: [steam(508440, 6.79, { old: 19.99, disc: 66, endDay: 22 })],
  },
];

/** Fichas escritas y verificadas a mano. */
export const CURATED_GAMES: Game[] = CATALOG.map(withSteamData);

/** Catálogo completo: las fichas a mano y las importadas de Steam (scripts/import-steam.ts). */
export const GAMES: Game[] = [...CURATED_GAMES, ...IMPORTED_GAMES];

export const getGame =(slug: string): Game | undefined => GAMES.find((g) => g.slug === slug);
