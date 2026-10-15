// Pruebas de la importación desde Steam: lectura de requisitos, nivel de gráfica (criterio conservador) y fichas generadas.
import { describe, expect, it } from 'vitest';
import { validateGames } from '@/lib/schema';
import {
  artColors,
  buildGame,
  classifyGpu,
  fmtSize,
  parseRequirements,
  parseSizeGb,
  parseSpanish,
  pickGenre,
  slugify,
  stripHtml,
  type SteamDetails,
} from '../steam-import.ts';

const NOW = '2026-10-15T14:00:00.000Z';

const reqHtml = (items: Record<string, string>, heading = 'Mínimo:') =>
  `<strong>${heading}</strong><br><ul class="bb_ul">${Object.entries(items).map(([k, v]) => `<li><strong>${k}:</strong> ${v}<br></li>`).join('')}</ul>`;

const MIN = reqHtml({ 'SO *': 'Windows 7 or newer, 64-bit', Procesador: 'Intel Core i3-6100 / AMD FX-8350', Memoria: '4 GB de RAM', 'Gráficos': 'Intel HD 4000', DirectX: 'Versión 11', Almacenamiento: '4 GB de espacio disponible' });
const REC = reqHtml({ SO: 'Windows 10', Procesador: 'Intel Core i5', Memoria: '8 GB de RAM', 'Gráficos': 'GTX 1050', Almacenamiento: '6 GB de espacio disponible' }, 'Recomendado:');

const details = (over: Partial<SteamDetails> = {}): SteamDetails => ({
  type: 'game', name: 'Juego de Prueba', is_free: false, required_age: 0,
  supported_languages: 'Inglés, Español de España, Español de Hispanoamérica',
  header_image: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1/header.jpg?t=123',
  genres: [{ description: 'Indie' }, { description: 'Aventura' }],
  categories: [{ id: 2, description: 'Un jugador' }],
  platforms: { windows: true },
  pc_requirements: { minimum: MIN, recommended: REC },
  price_overview: { currency: 'USD', initial: 1999, final: 499, discount_percent: 75 },
  content_descriptors: { ids: [] },
  ...over,
});

const opts = (over: Partial<Parameters<typeof buildGame>[1]> = {}) => ({ appId: 1, nowIso: NOW, maxRamGb: 8, maxPriceCents: 1500, maxGpu: 'dedicada' as const, takenSlugs: new Set<string>(), ...over });
const reason = (d: SteamDetails, o = opts()) => {
  const r = buildGame(d, o);
  return r.ok ? 'ok' : r.reason;
};

describe('texto', () => {
  it('stripHtml quita etiquetas y entidades', () => {
    expect(stripHtml('<b>Hola</b>&nbsp;mundo<br>&amp; más &reg;')).toBe('Hola mundo & más');
    expect(stripHtml(null)).toBe('');
  });

  it('parseSizeGb entiende GB, MB y decimales', () => {
    expect(parseSizeGb('4 GB de RAM')).toBe(4);
    expect(parseSizeGb('512 MB')).toBe(0.5);
    expect(parseSizeGb('1,5 GB de espacio')).toBe(1.5);
    expect(parseSizeGb('2.5GB')).toBe(2.5);
    expect(parseSizeGb('1 TB')).toBe(1024);
    for (const bad of ['', 'Mucha', '8', undefined, '0 GB']) expect(parseSizeGb(bad), String(bad)).toBeUndefined();
  });

  it('fmtSize da el formato del catálogo', () => {
    expect(fmtSize(0.5)).toBe('512 MB');
    expect(fmtSize(4)).toBe('4 GB');
    expect(fmtSize(2.5)).toBe('2,5 GB');
  });

  it('slugify quita acentos y signos y acorta nombres largos', () => {
    expect(slugify('Pokémon: Rojo & Azul!')).toBe('pokemon-rojo-azul');
    expect(slugify('  --Half-Life 2--  ')).toBe('half-life-2');
    expect(slugify('日本語')).toBe('');
    expect(slugify('Un nombre larguísimo '.repeat(8)).length).toBeLessThanOrEqual(60);
    expect(slugify('Un nombre larguísimo '.repeat(8))).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('pickGenre salta las etiquetas genéricas', () => {
    expect(pickGenre([{ description: 'Indie' }, { description: 'Aventura' }])).toBe('Aventura');
    expect(pickGenre([{ description: 'Indie' }, { description: 'Casual' }])).toBe('Indie');
    expect(pickGenre([])).toBe('Variado');
    expect(pickGenre(undefined)).toBe('Variado');
  });

  it('parseSpanish distingue España, Latinoamérica y ambos', () => {
    expect(parseSpanish('Inglés, Español de España')).toBe('es');
    expect(parseSpanish('Español de Hispanoamérica')).toBe('latam');
    expect(parseSpanish('Español de España<strong>*</strong>, Español de Hispanoamérica')).toBe('both');
    expect(parseSpanish('Inglés, Francés')).toBeUndefined();
    expect(parseSpanish(undefined)).toBeUndefined();
  });
});

describe('parseRequirements', () => {
  it('lee los cinco campos en español', () => {
    expect(parseRequirements(MIN)).toEqual({
      os: 'Windows 7 or newer, 64-bit', cpu: 'Intel Core i3-6100 / AMD FX-8350', ram: '4 GB de RAM', gpu: 'Intel HD 4000', disk: '4 GB de espacio disponible',
    });
  });

  it('lee las etiquetas en inglés y variantes', () => {
    const r = parseRequirements(reqHtml({ OS: 'Windows 10', Processor: 'i5', Memory: '8 GB RAM', Graphics: 'GTX 970', Storage: '10 GB available space' }));
    expect(r).toMatchObject({ os: 'Windows 10', cpu: 'i5', ram: '8 GB RAM', gpu: 'GTX 970', disk: '10 GB available space' });
    expect(parseRequirements(reqHtml({ 'Tarjeta de vídeo': 'Intel HD', 'Espacio en disco': '1 GB' }))).toMatchObject({ gpu: 'Intel HD', disk: '1 GB' });
  });

  it('sin lista devuelve vacío, y solo los campos que encuentra', () => {
    expect(parseRequirements(undefined)).toEqual({});
    expect(parseRequirements('')).toEqual({});
    expect(parseRequirements('<strong>Mínimo:</strong> texto suelto')).toEqual({});
    expect(parseRequirements(reqHtml({ Memoria: '2 GB de RAM' }))).toEqual({ ram: '2 GB de RAM' });
  });
});

describe('classifyGpu (criterio conservador)', () => {
  const cases: Array<[string, string]> = [
    ['Intel HD 4000', 'integrada'],
    ['Intel UHD Graphics 620', 'integrada'],
    ['Gráfica integrada', 'integrada'],
    ['GTX 650 Ti', 'entrada'],
    ['GeForce GT 730', 'entrada'],
    ['Radeon HD 7770', 'entrada'],
    ['GeForce 9800 GT', 'entrada'],
    ['GTX 670 o Radeon R9 270', 'dedicada'],
    ['GeForce GTX 1060', 'dedicada'],
    ['RTX 2060', 'dedicada'],
    ['AMD Radeon RX 580', 'dedicada'],
    ['NVIDIA GTX 1050 Ti or AMD Radeon RX 580', 'dedicada'],
    ['GTX 580 / AMD HD 7870', 'dedicada'], // se toma la más exigente
    ['Intel HD 4000 o GTX 1060', 'dedicada'],
    ['DirectX 9 compatible con 256 MB', 'integrada'],
    ['No se requiere', 'ninguna'],
    ['Una tarjeta moderna con 2 GB de VRAM', 'dedicada'],
    ['', 'dedicada'],
    ['No indica', 'dedicada'],
  ];
  it.each(cases)('«%s» → %s', (text, expected) => {
    expect(classifyGpu(text)).toBe(expected);
  });

  it('algo irreconocible se asume dedicada (nunca se promete de más)', () => {
    expect(classifyGpu('Procesador gráfico potente')).toBe('dedicada');
    expect(classifyGpu(undefined)).toBe('dedicada');
  });
});

describe('artColors', () => {
  it('son dos colores hexadecimales válidos y siempre los mismos para un juego', () => {
    const [a, b] = artColors('celeste');
    expect(a).toMatch(/^#[0-9a-f]{6}$/);
    expect(b).toMatch(/^#[0-9a-f]{6}$/);
    expect(artColors('celeste')).toEqual([a, b]);
    expect(artColors('terraria')).not.toEqual([a, b]);
  });
});

describe('buildGame: fichas que entran', () => {
  it('una oferta con requisitos legibles genera una ficha válida', () => {
    const r = buildGame(details(), opts());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const g = r.game;
    expect(g).toMatchObject({
      slug: 'juego-de-prueba', title: 'Juego de Prueba', steamAppId: 1, kind: 'deal', genre: 'Aventura', ramGb: 4, diskGb: 4, gpu: 'integrada', spanish: 'both',
      keep: true, evidence: 'publicados', sourceUrl: 'https://store.steampowered.com/app/1/',
    });
    expect(g.offers).toEqual([
      { store: 'steam', available: true, currency: 'USD', region: 'US', priceCents: 499, oldPriceCents: 1999, discount: 75, validUntil: null, checkedAt: NOW, source: 'api', url: 'https://store.steampowered.com/app/1/' },
    ]);
    expect(g.requirements.min).toMatchObject({ ram: '4 GB', disk: '4 GB', gpu: 'Intel HD 4000' });
    expect(g.requirements.rec).toMatchObject({ ram: '8 GB', gpu: 'GTX 1050' });
    expect(g.image).toMatchObject({ src: '/juegos/juego-de-prueba.jpg', rights: 'owner-confirmed', source: 'Steam' });
    expect(g.image.remoteUrl).not.toContain('?'); // sin parámetros de caché
  });

  it('la ficha pasa EXACTAMENTE la misma validación que el catálogo escrito a mano', () => {
    const games = [
      buildGame(details(), opts()),
      buildGame(details({ name: 'Otro Juego', is_free: true, price_overview: undefined }), opts({ appId: 2 })),
      buildGame(details({ name: 'Tercero', pc_requirements: { minimum: reqHtml({ Memoria: '512 MB', Almacenamiento: '300 MB', 'Gráficos': 'GTX 1060' }) } }), opts({ appId: 3 })),
    ].map((r) => {
      if (!r.ok) throw new Error(`no entró: ${r.reason}`);
      return r.game;
    });
    expect(validateGames(games, new Date('2026-10-15T15:00:00Z'))).toEqual([]);
  });

  it('un juego gratis es f2p con precio 0, sin descuento', () => {
    const r = buildGame(details({ is_free: true, price_overview: undefined }), opts());
    expect(r.ok && r.game.kind).toBe('f2p');
    expect(r.ok && r.game.offers[0]).toMatchObject({ priceCents: 0 });
    expect(r.ok && 'discount' in r.game.offers[0]).toBe(false);
  });

  it('marca las compras dentro del juego y la falta de español', () => {
    const r = buildGame(details({ categories: [{ id: 35, description: 'Compras dentro del juego' }], supported_languages: 'Inglés' }), opts());
    expect(r.ok && r.game.purchases).toBe(true);
    expect(r.ok && r.game.spanish).toBeUndefined();
    expect(r.ok && r.game.limits.join(' ')).toContain('no indica español');
  });

  it('avisa en la ficha si pide gráfica dedicada', () => {
    const r = buildGame(details({ pc_requirements: { minimum: reqHtml({ Memoria: '4 GB de RAM', 'Gráficos': 'GTX 1060', Almacenamiento: '1 GB' }) } }), opts());
    expect(r.ok && r.game.gpu).toBe('dedicada');
    expect(r.ok && r.game.limits.join(' ')).toContain('gráfica dedicada');
  });

  it('sin requisitos recomendados completos, no inventa la columna', () => {
    const r = buildGame(details({ pc_requirements: { minimum: MIN, recommended: reqHtml({ Memoria: '8 GB' }, 'Recomendado:') } }), opts());
    expect(r.ok && r.game.requirements.rec).toBeUndefined();
  });

  it('la descripción es un texto propio con datos de la ficha y no lleva cifras de precio (se desfasarían)', () => {
    const r = buildGame(details(), opts());
    expect(r.ok && r.game.blurb).toMatch(/pide como mínimo 4 GB de RAM y 4 GB de espacio en disco/);
    expect(r.ok && r.game.blurb).not.toMatch(/US\$|%/);
  });

  it('si el nombre ya existe, añade el número de Steam para no repetir el slug', () => {
    const r = buildGame(details(), opts({ takenSlugs: new Set(['juego-de-prueba']) }));
    expect(r.ok && r.game.slug).toBe('juego-de-prueba-1');
  });
});

describe('buildGame: fichas que NO entran (y por qué)', () => {
  const cases: Array<[string, SteamDetails, string]> = [
    ['no es un juego', details({ type: 'dlc' }), 'no es un juego'],
    ['sin nombre', details({ name: '  ' }), 'no es un juego'],
    ['sin Windows', details({ platforms: { windows: false } }), 'sin versión para Windows'],
    ['para mayores de 18', details({ required_age: 18 }), 'contenido para adultos'],
    ['contenido sexual', details({ content_descriptors: { ids: [3] } }), 'contenido para adultos'],
    ['sin precio', details({ price_overview: undefined }), 'sin precio'],
    ['otra moneda', details({ price_overview: { currency: 'EUR', initial: 1000, final: 500, discount_percent: 50 } }), 'moneda inesperada'],
    ['sin descuento', details({ price_overview: { currency: 'USD', initial: 499, final: 499, discount_percent: 0 } }), 'sin descuento'],
    ['descuento del 100 % (precio de 1 centavo)', details({ price_overview: { currency: 'USD', initial: 999, final: 1, discount_percent: 100 } }), 'descuento fuera de rango'],
    ['más caro del límite', details({ price_overview: { currency: 'USD', initial: 5999, final: 2999, discount_percent: 50 } }), 'precio mayor del límite'],
    ['precio con decimales', details({ price_overview: { currency: 'USD', initial: 1999, final: 499.5, discount_percent: 75 } }), 'precio inválido'],
    ['pide mucha RAM', details({ pc_requirements: { minimum: reqHtml({ Memoria: '16 GB de RAM', Almacenamiento: '1 GB' }) } }), 'pide más RAM del límite'],
    ['sin RAM legible', details({ pc_requirements: { minimum: reqHtml({ Almacenamiento: '1 GB' }) } }), 'sin RAM legible en los requisitos'],
    ['sin requisitos (lista vacía)', details({ pc_requirements: [] }), 'sin RAM legible en los requisitos'],
    ['sin disco legible', details({ pc_requirements: { minimum: reqHtml({ Memoria: '2 GB' }) } }), 'sin espacio en disco legible'],
    ['sin portada', details({ header_image: undefined }), 'sin portada'],
    ['portada no HTTPS', details({ header_image: 'http://x.test/a.jpg' }), 'sin portada'],
  ];

  it.each(cases)('%s', (_name, d, expected) => {
    expect(reason(d)).toBe(expected);
  });

  it('LowKey es para PCs modestas: con el límite en "entrada" no entra un juego que pide tarjeta potente', () => {
    const heavy = details({ pc_requirements: { minimum: reqHtml({ Memoria: '8 GB de RAM', 'Gráficos': 'GTX 1060', Almacenamiento: '50 GB' }) } });
    expect(reason(heavy, opts({ maxGpu: 'entrada' }))).toBe('pide gráfica dedicada');
    expect(reason(heavy, opts({ maxGpu: 'dedicada' }))).toBe('ok');
    const light = details({ pc_requirements: { minimum: reqHtml({ Memoria: '4 GB de RAM', 'Gráficos': 'GTX 650 Ti', Almacenamiento: '2 GB' }) } });
    expect(reason(light, opts({ maxGpu: 'entrada' }))).toBe('ok');
    expect(reason(light, opts({ maxGpu: 'integrada' }))).toBe('pide gráfica dedicada');
  });

  it('un juego gratis no necesita precio ni descuento', () => {
    expect(reason(details({ is_free: true, price_overview: undefined }))).toBe('ok');
  });
});
