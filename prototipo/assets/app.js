/* LowKey · prototipo. Tema, país/moneda, datos de ejemplo y estructura común (cabecera, pie, menú móvil). */
(function () {
  'use strict';

  var SLOGAN = 'Grandes juegos, pequeños presupuestos';
  var KEYS = { theme: 'lowkey-theme', country: 'lowkey-country' };
  var storage = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento: se usa el valor por defecto */ } }
  };

  /* ---------- Países y monedas (tasas de EJEMPLO, no reales) ---------- */
  var COUNTRIES = [
    { code: 'DO', name: 'República Dominicana', cur: 'DOP', curName: 'Peso dominicano', sym: 'RD$', rate: 1, dec: 0 },
    { code: 'US', name: 'Estados Unidos', cur: 'USD', curName: 'Dólar estadounidense', sym: 'US$', rate: 1 / 59.2, dec: 2 },
    { code: 'EU', name: 'Eurozona (España y más)', cur: 'EUR', curName: 'Euro', sym: '€', rate: 1 / 64.5, dec: 2 },
    { code: 'MX', name: 'México', cur: 'MXN', curName: 'Peso mexicano', sym: 'MX$', rate: 0.3, dec: 0 },
    { code: 'CO', name: 'Colombia', cur: 'COP', curName: 'Peso colombiano', sym: 'COL$', rate: 66, dec: 0 },
    { code: 'AR', name: 'Argentina', cur: 'ARS', curName: 'Peso argentino', sym: 'AR$', rate: 23.5, dec: 0 },
    { code: 'CL', name: 'Chile', cur: 'CLP', curName: 'Peso chileno', sym: 'CLP$', rate: 15.6, dec: 0 },
    { code: 'PE', name: 'Perú', cur: 'PEN', curName: 'Sol peruano', sym: 'S/', rate: 0.063, dec: 2 },
    { code: 'PA', name: 'Panamá', cur: 'USD', curName: 'Dólar estadounidense', sym: 'US$', rate: 1 / 59.2, dec: 2 }
  ];

  var state = {
    theme: storage.get(KEYS.theme) === 'light' ? 'light' : 'dark', // oscuro por defecto
    country: COUNTRIES[0]
  };
  var savedCode = storage.get(KEYS.country);
  COUNTRIES.forEach(function (c) { if (c.code === savedCode) state.country = c; });

  /* ---------- Datos de ejemplo (juegos ficticios) ---------- */
  var GPU = { ninguna: 'sin GPU dedicada', integrada: 'GPU integrada', entrada: 'GPU de entrada', dedicada: 'GPU dedicada' };
  var S = {
    steam: { n: 'Steam', l: 'S', col: '#2563eb' }, gog: { n: 'GOG', l: 'G', col: '#7c3aed' },
    epic: { n: 'Epic Games', l: 'E', col: '#475569' }, itch: { n: 'itch.io', l: 'i', col: '#e11d48' }, studio: { n: 'Sitio del estudio', l: 'R', col: '#0f766e' }
  };
  function st(key, dop, old, disc, d, reg) {
    var s = { n: S[key].n, l: S[key].l, col: S[key].col, dop: dop, old: old, disc: disc, d: d, vig: d == null ? 'Sin fecha' : 'Vence en ' + d + ' d' };
    if (reg) s.reg = reg;
    return s;
  }
  var NA = { n: S.studio.n, l: S.studio.l, col: S.studio.col, na: true, vig: 'No disponible en tu región' };

  var GAMES = [
    /* ----- Gratis ----- */
    { slug: 'neon-drifters', title: 'Neon Drifters', kind: 'perm', genre: 'Carreras arcade', store: 'Steam', ram: 4, gpu: 'integrada', disk: 3, dop: 0, keep: true, exp: 'Sin fecha de vencimiento', tone: 'muted', days: null, added: 1, rev: 'hoy 9:40 a. m.', ev: 'Probado por LowKey', art: ['#16a34a', '#0e7490'],
      blurb: 'Un juego de carreras arcade pensado para equipos modestos: corre con gráfica integrada, tiene partidas de 3 minutos y se instala en un par de minutos. Es gratis de forma permanente y no necesita comprar nada para disfrutarlo completo.',
      limits: ['Requiere conexión para guardar el progreso.', 'Los gráficos bajan a calidad mínima en gráficas integradas.'], tested: true },
    { slug: 'caverna-pixel', title: 'Caverna Pixel', kind: 'temp', genre: 'Aventura', store: 'Epic Games', ram: 8, gpu: 'entrada', disk: 6, dop: 0, old: 899, keep: true, exp: 'Vence en 1 d 6 h', tone: 'amber', days: 1.25, added: 0, rev: 'hoy 8:15 a. m.', ev: 'Requisitos publicados', art: ['#f97316', '#7c2d12'],
      blurb: 'Exploración de cuevas con acertijos y ritmo tranquilo. Mientras dure la promoción lo reclamas gratis y lo conservas para siempre.', limits: ['La promoción termina pronto: reclámalo antes de que venza.'] },
    { slug: 'isla-cero', title: 'Isla Cero', kind: 'wk', genre: 'Supervivencia', store: 'Steam', ram: 6, gpu: 'integrada', disk: 8, dop: 0, keep: false, exp: 'Termina dom 11:59 p. m.', tone: 'cyan', days: 2, added: 1, rev: 'ayer 7:30 p. m.', ev: 'Reportado por la comunidad', art: ['#0ea5a4', '#1e3a8a'],
      blurb: 'Supervivencia en una isla pequeña. El fin de semana gratis permite probarlo completo, pero al terminar tendrías que comprarlo para seguir jugando.', limits: ['Es solo para probar: no se conserva al terminar el fin de semana.'] },
    { slug: 'tower-bytes', title: 'Tower Bytes', kind: 'f2p', genre: 'Estrategia', store: 'itch.io', ram: 2, gpu: 'ninguna', disk: 1, dop: 0, keep: true, exp: 'Sin fecha de vencimiento', tone: 'muted', days: null, added: 5, rev: 'hace 2 d', ev: 'Requisitos publicados', art: ['#ec4899', '#4c1d95'],
      blurb: 'Defensa de torres minimalista que corre hasta en equipos muy viejos. Gratis para jugar, sin necesidad de gráfica dedicada.', limits: [] },
    { slug: 'pixel-chef', title: 'Pixel Chef', kind: 'perm', genre: 'Simulación', store: 'Epic Games', ram: 4, gpu: 'integrada', disk: 2, dop: 0, keep: true, exp: 'Sin fecha de vencimiento', tone: 'muted', days: null, added: 3, rev: 'hoy 7:50 a. m.', ev: 'Requisitos publicados', art: ['#f59e0b', '#9a3412'],
      blurb: 'Cocina platos contra reloj en una cocina de píxeles. Ligero, rápido de aprender y gratis para siempre.', limits: [] },
    { slug: 'luna-run', title: 'Luna Run', kind: 'temp', genre: 'Plataformas', store: 'GOG', ram: 4, gpu: 'integrada', disk: 2, dop: 0, old: 360, keep: true, exp: 'Vence en 4 d', tone: 'amber', days: 4, added: 2, rev: 'ayer 5:10 p. m.', ev: 'Requisitos publicados', art: ['#6366f1', '#0f172a'],
      blurb: 'Plataformas nocturnas con salto doble y música relajada. Gratis por tiempo limitado en GOG: lo conservas si lo reclamas a tiempo.', limits: ['Promoción temporal: reclámalo antes de que venza.'] },
    { slug: 'bosque-antiguo', title: 'Bosque Antiguo', kind: 'wk', genre: 'Aventura', store: 'Steam', ram: 8, gpu: 'entrada', disk: 9, dop: 0, keep: false, exp: 'Termina dom 11:59 p. m.', tone: 'cyan', days: 2, added: 4, rev: 'ayer 7:30 p. m.', ev: 'Reportado por la comunidad', art: ['#15803d', '#052e16'],
      blurb: 'Un bosque lleno de secretos para explorar. El fin de semana gratis sirve para probarlo, pero no se conserva.', limits: ['Es solo para probar: no se conserva.'] },
    { slug: 'arena-mini', title: 'Arena Mini', kind: 'f2p', genre: 'Acción', store: 'Steam', ram: 4, gpu: 'integrada', disk: 4, dop: 0, keep: true, exp: 'Sin fecha de vencimiento', tone: 'muted', days: null, added: 8, rev: 'hace 3 d', ev: 'Requisitos publicados', art: ['#06b6d4', '#164e63'],
      blurb: 'Combates por equipos de 5 minutos. Free-to-play con compras opcionales cosméticas.', limits: ['Incluye compras dentro del juego (cosméticos).'] },

    /* ----- Ofertas ----- */
    { slug: 'colmado-rush', title: 'Colmado Rush', kind: 'deal', genre: 'Gestión', ram: 4, gpu: 'integrada', disk: 2, keep: true, added: 6, rev: 'hoy 9:40 a. m.', ev: 'Requisitos publicados', art: ['#eab308', '#b45309'],
      blurb: 'Gestiona un colmado de barrio contra reloj. Partidas cortas y muy ligero.', limits: [],
      stores: [st('steam', 270, 899, 70, 3, { USD: 4.49 }), st('gog', 340, 899, 62, 6)] },
    { slug: 'rally-barrio', title: 'Rally Barrio', kind: 'deal', genre: 'Carreras', ram: 6, gpu: 'integrada', disk: 12, keep: true, added: 4, rev: 'hoy 9:40 a. m.', ev: 'Requisitos publicados', art: ['#10b981', '#065f46'],
      blurb: 'Un juego de carreras por barrios con mucho color y partidas cortas. Corre con gráfica integrada, se instala rápido y a este precio ofrece más horas de juego que muchas opciones gratuitas.', limits: [],
      stores: [st('gog', 420, 930, 55, 5, { USD: 7.49 }), st('steam', 560, 930, 40, 3, { USD: 9.99 }), st('epic', 650, 930, 30, 7, { USD: 11.99 }), NA] },
    { slug: 'mini-metro-sur', title: 'Mini Metro Sur', kind: 'deal', genre: 'Estrategia', ram: 2, gpu: 'ninguna', disk: 1, keep: true, added: 9, rev: 'hoy 8:50 a. m.', ev: 'Requisitos publicados', art: ['#6366f1', '#1e1b4b'],
      blurb: 'Diseña la red de metro de una ciudad con trazos simples. Funciona en prácticamente cualquier PC.', limits: [],
      stores: [st('steam', 180, 300, 40, null)] },
    { slug: 'dragon-byte', title: 'Dragon Byte', kind: 'deal', genre: 'Acción RPG', ram: 8, gpu: 'entrada', disk: 10, keep: true, added: 7, rev: 'ayer 6:20 p. m.', ev: 'Requisitos publicados', art: ['#ef4444', '#7f1d1d'],
      blurb: 'Acción con dragones y mazmorras. Exige un poco más, pero corre bien en una gráfica de entrada.', limits: ['Pide 8 GB de RAM: no recomendable en equipos muy básicos.'],
      stores: [st('epic', 150, 750, 80, 1)] },
    { slug: 'aurora-strike', title: 'Aurora Strike', kind: 'deal', isNew: true, genre: 'Acción', ram: 8, gpu: 'entrada', disk: 25, keep: true, added: 0, rev: 'hoy 9:00 a. m.', ev: 'Requisitos publicados', art: ['#7c3aed', '#0ea5e9'],
      blurb: 'Nuevo lanzamiento de acción espacial con partidas rápidas y modo cooperativo. Descuento de lanzamiento de 10 %.', limits: ['Es un lanzamiento reciente: el precio puede cambiar pronto.'],
      stores: [st('steam', 1299, 1443, 10, 9, { USD: 21.99 }), st('epic', 1349, 1443, 7, 9, { USD: 22.99 })] },
    { slug: 'legado-de-hierro', title: 'Legado de Hierro', kind: 'deal', genre: 'Estrategia', ram: 6, gpu: 'integrada', disk: 14, keep: true, added: 1, rev: 'hoy 8:30 a. m.', ev: 'Requisitos publicados', art: ['#dc2626', '#1c1917'],
      blurb: 'Una superoferta de estrategia por turnos con campañas largas. A este precio es de lo mejor que puedes llevarte esta semana.', limits: [],
      stores: [st('steam', 210, 1400, 85, 2, { USD: 3.49 }), st('gog', 260, 1400, 81, 2)] },
    { slug: 'velocidad-total', title: 'Velocidad Total', kind: 'deal', genre: 'Carreras', ram: 8, gpu: 'entrada', disk: 18, keep: true, added: 2, rev: 'hoy 7:40 a. m.', ev: 'Requisitos publicados', art: ['#f97316', '#1e3a8a'],
      blurb: 'Carreras de coches con pistas urbanas. Oferta del fin de semana en dos tiendas.', limits: ['Pide gráfica de entrada para jugar con fluidez.'],
      stores: [st('epic', 420, 1400, 70, 3, { USD: 7.09 }), st('steam', 480, 1400, 66, 3, { USD: 8.09 })] },
    { slug: 'salsa-beat', title: 'Salsa Beat', kind: 'deal', genre: 'Ritmo', ram: 2, gpu: 'ninguna', disk: 1, keep: true, added: 5, rev: 'ayer 4:00 p. m.', ev: 'Requisitos publicados', art: ['#d946ef', '#701a75'],
      blurb: 'Juego de ritmo con merengue, salsa y bachata. Casi no pide nada de tu PC.', limits: [],
      stores: [st('steam', 120, 300, 60, 4)] },
    { slug: 'cazadores-de-marea', title: 'Cazadores de Marea', kind: 'deal', genre: 'Aventura', ram: 6, gpu: 'integrada', disk: 7, keep: true, added: 3, rev: 'hoy 6:55 a. m.', ev: 'Requisitos publicados', art: ['#0284c7', '#0c4a6e'],
      blurb: 'Aventura marina con exploración y pesca. Ritmo calmado y gráficos estilizados.', limits: [],
      stores: [st('gog', 360, 720, 50, 6)] },
    { slug: 'fortaleza-8bit', title: 'Fortaleza 8-bit', kind: 'deal', genre: 'Plataformas', ram: 2, gpu: 'ninguna', disk: 1, keep: true, added: 10, rev: 'hace 2 d', ev: 'Requisitos publicados', art: ['#84cc16', '#365314'],
      blurb: 'Plataformas retro con niveles cortos y mucho reto. Corre en cualquier equipo.', limits: [],
      stores: [st('itch', 90, 180, 50, null)] },
    { slug: 'ciudad-minima', title: 'Ciudad Mínima', kind: 'deal', genre: 'Gestión', ram: 4, gpu: 'integrada', disk: 3, keep: true, added: 8, rev: 'ayer 5:45 p. m.', ev: 'Requisitos publicados', art: ['#14b8a6', '#134e4a'],
      blurb: 'Construye una ciudad pequeña sin prisas. Muy ligero y relajante.', limits: [],
      stores: [st('steam', 330, 660, 50, 5), st('epic', 360, 660, 45, 5)] },
    { slug: 'mar-de-sal', title: 'Mar de Sal', kind: 'deal', isNew: true, genre: 'Aventura', ram: 4, gpu: 'integrada', disk: 6, keep: true, added: 0, rev: 'hoy 9:20 a. m.', ev: 'Requisitos publicados', art: ['#38bdf8', '#312e81'],
      blurb: 'Nuevo lanzamiento: aventura narrativa en alta mar. Funciona con gráfica integrada.', limits: ['Es un lanzamiento reciente: el precio puede cambiar pronto.'],
      stores: [st('steam', 540, 600, 10, 12, { USD: 9.09 })] },
    { slug: 'titan-urbano', title: 'Titán Urbano', kind: 'deal', genre: 'Acción', ram: 12, gpu: 'dedicada', disk: 45, keep: true, added: 3, rev: 'hoy 8:05 a. m.', ev: 'Requisitos publicados', art: ['#475569', '#0f172a'],
      blurb: 'Acción en una ciudad enorme, con gráficos exigentes. Pide una PC intermedia con gráfica dedicada.', limits: ['Exige gráfica dedicada y 12 GB de RAM.'],
      stores: [st('steam', 780, 1560, 50, 4, { USD: 13.19 }), st('epic', 830, 1560, 47, 4)] },
    { slug: 'abismo-rojo', title: 'Abismo Rojo', kind: 'deal', genre: 'Acción RPG', ram: 16, gpu: 'dedicada', disk: 70, keep: true, added: 5, rev: 'ayer 3:30 p. m.', ev: 'Requisitos publicados', art: ['#be123c', '#1e1b4b'],
      blurb: 'Un RPG de mundo abierto de gran tamaño. Es de los más exigentes de la lista: solo para PC intermedia o mejor.', limits: ['Exige 16 GB de RAM, gráfica dedicada y 70 GB libres.'],
      stores: [st('epic', 990, 1980, 50, 6), st('gog', 1040, 1980, 47, 6)] }
  ];
  GAMES.forEach(function (g) {
    if (g.kind === 'deal') {
      var av = g.stores.filter(function (s) { return !s.na; });
      g.best = av.reduce(function (a, b) { return b.dop < a.dop ? b : a; });
      g.store = g.best.n;
      g.dop = g.best.dop; g.old = g.best.old; g.disc = g.best.disc; g.exp = g.best.vig; g.tone = 'amber';
      g.days = g.best.d == null ? null : g.best.d;
    } else {
      g.stores = [{ n: g.store, l: g.store.charAt(0), col: '#2563eb', dop: g.dop, vig: g.exp }];
    }
  });
  /* Niveles de PC: "corre en tu PC" = RAM y gráfica iguales o menores (acumulativo) */
  var RANK = { ninguna: 0, integrada: 1, entrada: 2, dedicada: 3 };
  var TIERS = [
    { id: 'muy-basica', name: 'Muy básica', ram: 4, gpuMax: 'integrada', desc: 'Hasta 4 GB de RAM · gráfica integrada' },
    { id: 'basica', name: 'Básica', ram: 8, gpuMax: 'entrada', desc: 'Hasta 8 GB de RAM · GPU de entrada' },
    { id: 'intermedia', name: 'Intermedia', ram: 16, gpuMax: 'dedicada', desc: '12–16 GB de RAM · GPU dedicada' }
  ];
  function tierGames(t) { return GAMES.filter(function (g) { return g.ram <= t.ram && RANK[g.gpu] <= RANK[t.gpuMax]; }); }
  var BANNERS = [
    { slug: 'aurora-strike', tag: 'Nuevo lanzamiento', line: 'Acción espacial con partidas rápidas y cooperativo. Descuento de lanzamiento por tiempo limitado.' },
    { slug: 'legado-de-hierro', tag: 'Superoferta · -85%', line: 'Estrategia por turnos con campañas largas, a precio de colmado. Solo hasta que se acabe la oferta.' },
    { slug: 'caverna-pixel', tag: 'Gratis por tiempo limitado', line: 'Reclámalo gratis y consérvalo para siempre. Corre en equipos modestos.' },
    { slug: 'velocidad-total', tag: 'Oferta del fin de semana · -70%', line: 'Carreras urbanas en dos tiendas: compara y llévate el mejor precio.' }
  ];

  /* ---------- Guías (generales y de un juego) ---------- */
  var GUIDES = [
    { slug: 'como-saber-si-tu-pc-corre-un-juego', title: 'Cómo saber si tu PC corre un juego', type: 'general', min: 5, desc: 'CPU, RAM, GPU y disco explicados paso a paso.', art: ['#16a34a', '#0ea5e9'],
      body: [
        { h: '1. Mira cuánta RAM tienes', p: 'En Windows pulsa Ctrl + Shift + Esc, abre la pestaña Rendimiento y entra en Memoria. Arriba a la derecha verás la RAM total, por ejemplo 4 GB u 8 GB.' },
        { h: '2. Revisa tu procesador y tu gráfica', p: 'En la misma ventana, entra en CPU para ver el modelo del procesador y en GPU para ver la gráfica. Si solo aparece una (por ejemplo Intel HD o UHD Graphics), tu PC usa gráfica integrada.' },
        { h: '3. Comprueba el espacio libre', p: 'Abre Este equipo y mira cuánto espacio libre tiene el disco donde instalarás el juego. Deja siempre unos GB de margen.' },
        { h: '4. Compara con los requisitos', p: 'En la ficha de cada juego separamos los mínimos y los recomendados. Si cumples los mínimos, el juego debería abrir; con los recomendados tendrás una experiencia más fluida.', list: ['Cumples los mínimos: probablemente corre, a calidad baja.', 'Cumples los recomendados: debería correr con más fluidez.', 'No cumples los mínimos: no lo recomendamos.'] },
        { h: '5. Recuerda: mínimos no es lo mismo que FPS', p: 'Los requisitos publicados indican si el juego abre, no cuántos fotogramas por segundo tendrás. Por eso, cuando probamos un juego, publicamos el equipo y los ajustes usados.' }
      ] },
    { slug: 'ajustes-neon-drifters', title: 'Neon Drifters en una PC de 4 GB: ajustes que funcionan', type: 'juego', game: 'neon-drifters', min: 6, desc: 'Cómo configurar Neon Drifters para jugar fluido con gráfica integrada.', art: ['#16a34a', '#0e7490'],
      body: [
        { h: 'Antes de empezar', p: 'Neon Drifters pide 4 GB de RAM y gráfica integrada. Cierra el navegador y otros programas antes de jugar: con poca RAM es lo que más se nota.' },
        { h: 'Ajustes recomendados', p: 'Estos ajustes de ejemplo suelen dar el mejor equilibrio en equipos modestos:', list: ['Resolución: 1280 × 720.', 'Calidad gráfica: mínima; sombras desactivadas.', 'Límite de FPS: 30 si notas tirones.', 'Modo ventana sin bordes desactivado (pantalla completa).'] },
        { h: 'Si sigue yendo lento', p: 'Actualiza el controlador de la gráfica desde la web del fabricante y desactiva las aplicaciones que arrancan con Windows. Si aun así no corre bien, prueba un juego más ligero de nuestra lista de PC muy básica.' },
        { h: 'Nota importante', p: 'Estos ajustes son una guía de ejemplo. Los resultados cambian según tu equipo y no sustituyen a los requisitos oficiales.' }
      ] },
    { slug: 'rally-barrio-primeras-carreras', title: 'Rally Barrio: tus primeras carreras y cómo ahorrar al comprarlo', type: 'juego', game: 'rally-barrio', min: 7, desc: 'Controles básicos, consejos para ganar y dónde está más barato.', art: ['#10b981', '#065f46'],
      body: [
        { h: 'Controles básicos', p: 'Acelera y frena con las flechas o con W y S, y usa el freno de mano para las curvas cerradas de los barrios.' },
        { h: 'Consejos para ganar', p: 'Practica cada pista con calma antes de buscar tiempo:', list: ['Frena antes de la curva, no en la curva.', 'Usa el impulso solo en rectas largas.', 'Repite las pistas cortas para ganar monedas rápido.'] },
        { h: 'Dónde comprarlo', p: 'Rally Barrio está en varias tiendas oficiales con precios distintos. En su ficha comparamos GOG, Steam y Epic Games y marcamos el mejor precio para tu país.' },
        { h: 'Si tu PC es modesta', p: 'Corre con gráfica integrada. Baja la resolución a 720p y la calidad de efectos si ves tirones.' }
      ] },
    { slug: 'gratis-para-siempre-free-to-play-o-fin-de-semana', title: 'Gratis para siempre, free-to-play o fin de semana gratis', type: 'general', min: 4, desc: 'Qué conservas y qué solo puedes probar.', art: ['#10b981', '#1e3a8a'],
      body: [
        { h: 'Gratis para siempre', p: 'El juego no tiene costo y lo puedes jugar completo sin pagar nada, sin fecha de vencimiento.' },
        { h: 'Gratis por tiempo limitado', p: 'La tienda lo regala durante unos días. Si lo reclamas a tiempo, lo conservas para siempre aunque la promoción termine.' },
        { h: 'Fin de semana gratis', p: 'Puedes jugarlo gratis durante el fin de semana, pero al terminar tendrías que comprarlo para seguir jugando. Es para probar, no para conservar.' },
        { h: 'Free-to-play', p: 'Es gratis jugar, pero puede incluir compras opcionales dentro del juego. Fíjate en las limitaciones que indicamos en cada ficha.' }
      ] },
    { slug: 'colmado-rush-consejos', title: 'Colmado Rush: 6 consejos para ganar más rápido', type: 'juego', game: 'colmado-rush', min: 5, desc: 'Cómo organizar tu colmado y subir de nivel sin perder clientes.', art: ['#eab308', '#b45309'],
      body: [
        { h: 'Organiza antes de abrir', p: 'Coloca los productos más vendidos cerca del mostrador: cada segundo de espera cuenta.' },
        { h: 'Seis consejos rápidos', p: 'Lo que más ayuda en las primeras partidas:', list: ['Atiende primero a los clientes con prisa.', 'Mejora la nevera antes que la decoración.', 'No acumules fiado: baja tu caja.', 'Repón los productos antes de que se acaben.', 'Aprovecha la hora pico de la tarde.', 'Guarda monedas para el siguiente mejoramiento.'] },
        { h: 'Es ligero', p: 'Corre con 4 GB de RAM y gráfica integrada, así que no necesitas ajustes especiales.' }
      ] },
    { slug: 'tiendas-oficiales-y-claves-dudosas', title: 'Cómo reconocer tiendas oficiales y evitar claves dudosas', type: 'general', min: 6, desc: 'Señales de alerta antes de pagar.', art: ['#f43f5e', '#4c1d95'],
      body: [
        { h: 'Compra siempre en la tienda oficial', p: 'LowKey no vende claves ni aloja instaladores. Siempre te enviamos a la ficha oficial del juego en tiendas como Steam, GOG, Epic Games o itch.io.' },
        { h: 'Señales de alerta', p: 'Desconfía si ves alguna de estas cosas:', list: ['Un precio mucho más bajo que en todas las tiendas oficiales.', 'Una página que pide descargar un programa para “activar” el juego.', 'Pagos solo por transferencia o criptomonedas.', 'Vendedores desconocidos que ofrecen “claves” sueltas.'] },
        { h: 'Antes de pagar', p: 'Comprueba la dirección web, que el pago se haga dentro de la tienda y que el juego quede en tu cuenta. Si dudas, no compres.' }
      ] }
  ];
  function guideGame(g) { return g.game ? GAMES.filter(function (x) { return x.slug === g.game; })[0] : null; }

  /* ---------- Iconos ---------- */
  var P = {
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    out: '<path d="M7 17L17 7M9 7h8v8"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    chip: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4"/>',
    shield: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    left: '<path d="M15 6l-6 6 6 6"/>',
    right: '<path d="M9 6l6 6-6 6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
    alert: '<path d="M12 3l10 18H2L12 3z"/><path d="M12 10v5M12 18v.01"/>',
    book: '<path d="M5 4h10a4 4 0 014 4v12H9a4 4 0 01-4-4V4z"/><path d="M5 16a4 4 0 014-4h10"/>',
    home: '<path d="M4 11l8-7 8 7v9H4z"/>',
    gift: '<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M12 9v12M3 13h18"/><path d="M12 9c-2-4-6-4-5-1 .5 1.5 3 1 5 1zM12 9c2-4 6-4 5-1-.5 1.5-3 1-5 1z"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    play: '<path d="M7 5l12 7-12 7z"/>'
  };
  function icon(name, size) {
    size = size || 18;
    return '<svg class="ico" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[name] + '</svg>';
  }
  var LOGO = '<svg class="logo-mark" width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><rect x="0" y="0" width="8" height="8" rx="2" fill="var(--primary)"/><rect x="0" y="11" width="8" height="8" rx="2" fill="var(--primary)"/><rect x="0" y="22" width="8" height="8" rx="2" fill="var(--primary)"/><rect x="11" y="22" width="8" height="8" rx="2" fill="var(--primary)"/><rect x="22" y="22" width="8" height="8" rx="2" fill="var(--accent)"/></svg>';

  /* ---------- Dinero ---------- */
  var LOC = { DOP: 'en-US', USD: 'en-US', EUR: 'es-ES', MXN: 'es-MX', COP: 'es-CO', ARS: 'es-AR', CLP: 'es-CL', PEN: 'es-PE' };
  function money(dop, regional) {
    var c = state.country, v = dop, approx = false;
    if (dop !== 0) {
      if (c.cur === 'DOP') v = dop;
      else if (regional && regional[c.cur] != null) v = regional[c.cur];
      else { v = dop * c.rate; approx = true; }
    }
    var text = c.sym + ' ' + (dop === 0 ? '0' : v.toLocaleString(LOC[c.cur] || 'es', { useGrouping: true, minimumFractionDigits: c.dec, maximumFractionDigits: c.dec }));
    return { text: text, approx: approx, html: (approx ? '<span class="approx" title="Conversión aproximada con tasa de ejemplo">≈</span>' : '') + text };
  }
  function regionLabel() { return state.country.code + ' · ' + state.country.sym; }

  /* ---------- Tema ---------- */
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', state.theme === 'light' ? '#f5f8f6' : '#0b0f0d');
    var btns = document.querySelectorAll('[data-theme-set]');
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute('aria-pressed', String(btns[i].getAttribute('data-theme-set') === state.theme));
  }
  function setTheme(t) { state.theme = t === 'light' ? 'light' : 'dark'; storage.set(KEYS.theme, state.theme); applyTheme(); }

  /* ---------- País ---------- */
  function emit() { document.dispatchEvent(new CustomEvent('lk:country')); }
  function setCountry(code) {
    COUNTRIES.forEach(function (c) { if (c.code === code) state.country = c; });
    storage.set(KEYS.country, state.country.code);
    refreshCountryUI();
    emit();
  }
  function refreshCountryUI() {
    var l = document.getElementById('country-label');
    if (l) l.textContent = regionLabel();
    var q = (document.getElementById('cp-q') || {}).value || '';
    renderCountryList(q);
  }
  function renderCountryList(q) {
    var list = document.getElementById('cp-list');
    if (!list) return;
    q = q.trim().toLowerCase();
    var rows = COUNTRIES.filter(function (c) { return !q || (c.name + ' ' + c.curName + ' ' + c.cur + ' ' + c.code).toLowerCase().indexOf(q) !== -1; });
    list.innerHTML = rows.length ? rows.map(function (c) {
      return '<button type="button" class="cp-row" data-code="' + c.code + '" aria-current="' + (c.code === state.country.code) + '"><span class="cp-code">' + c.code + '</span><span class="cp-name"><b>' + c.name + '</b><span>' + c.curName + ' (' + c.cur + ')</span></span><span class="cp-sym">' + c.sym + '</span>' + (c.code === state.country.code ? icon('check', 18) : '') + '</button>';
    }).join('') : '<p class="cp-empty">No encontramos ese país. Prueba con el nombre o el código de la moneda.</p>';
  }

  /* ---------- Estructura común ---------- */
  function mount(opts) {
    opts = opts || {};
    var active = opts.active || 'home';
    var hdr = document.getElementById('site-header');
    if (hdr) hdr.innerHTML =
      '<header class="site-header"><div class="container bar">' +
      '<a class="logo" href="index.html" aria-label="LowKey, inicio">' + LOGO + '<span class="logo-text">Low<b>Key</b></span></a>' +
      '<nav class="nav" id="nav" aria-label="Principal"><a href="gratis.html"' + (active === 'gift' ? ' aria-current="page"' : '') + '>Juegos gratis</a><a href="ofertas.html"' + (active === 'tag' ? ' aria-current="page"' : '') + '>Ofertas</a><a href="pc-modesta.html"' + (active === 'chip' ? ' aria-current="page"' : '') + '>PC modesta</a><a href="guias.html"' + (active === 'book' ? ' aria-current="page"' : '') + '>Guías</a></nav>' +
      '<div class="actions">' +
      '<a class="pill search-pill" href="index.html#buscar">' + icon('search', 16) + 'Buscar un juego</a>' +
      '<button type="button" class="pill" id="country-btn" aria-haspopup="dialog" aria-expanded="false" aria-controls="country-panel" title="País y moneda">' + icon('globe', 16) + '<span id="country-label">' + regionLabel() + '</span>' + icon('down', 14) + '</button>' +
      '<div class="theme-toggle" role="group" aria-label="Tema de color"><button type="button" data-theme-set="light" aria-label="Modo claro" title="Modo claro">' + icon('sun', 17) + '</button><button type="button" data-theme-set="dark" aria-label="Modo oscuro" title="Modo oscuro">' + icon('moon', 17) + '</button></div>' +
      '<button type="button" class="icon-btn" id="menu-btn" aria-label="Abrir menú" aria-expanded="false" aria-controls="nav">' + icon('menu', 22) + '</button>' +
      '</div></div></header>' +
      '<div class="backdrop" id="backdrop"></div>' +
      '<div class="country-panel" id="country-panel" role="dialog" aria-label="País y moneda">' +
      '<div class="cp-head"><span>País y moneda</span><button type="button" class="cp-close" id="cp-close" aria-label="Cerrar">' + icon('close', 18) + '</button></div>' +
      '<label class="cp-search">' + icon('search', 18) + '<input id="cp-q" type="search" placeholder="Buscar país o moneda" autocomplete="off"></label>' +
      '<div class="cp-label">MÁS USADOS</div><div class="cp-list" id="cp-list"></div>' +
      '<div class="cp-note">' + icon('info', 16) + '<span>Mostramos el precio de tienda de ese país cuando existe. Si la tienda no tiene precio regional, verás una conversión aproximada (≈) con una tasa de ejemplo. El precio final lo confirma la tienda oficial.</span></div>' +
      '</div>';
    var ftr = document.getElementById('site-footer');
    if (ftr) ftr.innerHTML =
      '<footer class="site-footer"><div class="container"><div class="foot-row"><div class="foot-brand"><a class="logo" href="index.html" aria-label="LowKey">' + LOGO + '<span class="logo-text">Low<b>Key</b></span></a><span class="tagline">' + SLOGAN + '</span></div>' +
      '<div class="foot-links"><a href="gratis.html">Juegos gratis</a><a href="ofertas.html">Ofertas</a><a href="pc-modesta.html">PC modesta</a><a href="guias.html">Guías</a><a href="#">Sobre LowKey</a><a href="#">Contacto</a><a href="#">Privacidad</a><a href="#">Cookies</a><a href="#">Términos</a></div></div>' +
      '<p class="fine">LowKey no aloja instaladores ni vende claves: siempre te llevamos a la tienda oficial. Los precios pueden variar según tu país; confirma en el sitio oficial. Prototipo con datos de ejemplo.</p></div></footer>';
    if (!opts.hideTabs) {
      var tabs = document.getElementById('mobile-tabs');
      if (tabs) tabs.innerHTML =
        '<nav class="mobile-tabs" aria-label="Navegación inferior">' +
        [['home', 'Inicio', 'index.html'], ['gift', 'Gratis', 'gratis.html'], ['tag', 'Ofertas', 'ofertas.html'], ['chip', 'Mi PC', 'pc-modesta.html'], ['book', 'Guías', 'guias.html']].map(function (t) {
          return '<a href="' + t[2] + '"' + (t[0] === active ? ' class="on"' : '') + '>' + icon(t[0], 22) + t[1] + '</a>';
        }).join('') + '</nav>';
    }
    bind();
    applyTheme();
    refreshCountryUI();
  }

  function bind() {
    var panel = document.getElementById('country-panel'), back = document.getElementById('backdrop'), btn = document.getElementById('country-btn');
    function open() { panel.classList.add('open'); back.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); var q = document.getElementById('cp-q'); q.value = ''; renderCountryList(''); setTimeout(function () { q.focus(); }, 30); }
    function close() { panel.classList.remove('open'); back.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    btn.addEventListener('click', function () { panel.classList.contains('open') ? close() : open(); });
    back.addEventListener('click', close);
    document.getElementById('cp-close').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('open')) close(); });
    document.getElementById('cp-q').addEventListener('input', function (e) { renderCountryList(e.target.value); });
    document.getElementById('cp-list').addEventListener('click', function (e) {
      var row = e.target.closest('.cp-row'); if (!row) return;
      setCountry(row.getAttribute('data-code')); close();
    });
    var tb = document.querySelectorAll('[data-theme-set]');
    for (var i = 0; i < tb.length; i++) tb[i].addEventListener('click', function (e) { setTheme(e.currentTarget.getAttribute('data-theme-set')); });
    var mb = document.getElementById('menu-btn'), nav = document.getElementById('nav');
    mb.addEventListener('click', function () { var o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', String(o)); });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') { nav.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); } });
  }

  /* ---------- Carrusel (desplazamiento horizontal con flechas) ---------- */
  function carousel(root) {
    var track = root.querySelector('.track'), prev = root.querySelector('[data-prev]'), next = root.querySelector('[data-next]');
    if (!track) return;
    function step() { return Math.max(240, track.clientWidth * 0.9); }
    function update() {
      if (prev) prev.disabled = track.scrollLeft <= 4;
      if (next) next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    }
    if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    setTimeout(update, 50);
    return update;
  }

  /* ---------- Componentes compartidos ---------- */
  var BADGE = { perm: 'Gratis para siempre', temp: 'Gratis por tiempo limitado', wk: 'Fin de semana gratis', f2p: 'Free-to-play', deal: 'Oferta' };
  function badge(g) {
    var txt = g.kind === 'deal' ? (g.isNew ? 'Nuevo · -' + g.disc + '%' : 'Oferta · -' + g.disc + '%') : BADGE[g.kind];
    return '<span class="badge badge-' + (g.isNew ? 'new' : g.kind) + '">' + txt + '</span>';
  }
  function artStyle(g) { return '--a:' + g.art[0] + ';--b:' + g.art[1]; }
  function expRow(g) {
    var tone = g.tone || 'muted';
    return '<div class="row-i exp-' + tone + '">' + icon('clock', 16) + '<span>' + g.exp + '</span></div>';
  }
  function gameCard(g) {
    var p = money(g.dop, g.best && g.best.reg);
    var free = g.dop === 0;
    var keepHtml = g.kind === 'deal' ? (g.disc ? '<span class="disc">-' + g.disc + '%</span>' : '') : '<span class="keep ' + (g.keep ? 'yes' : 'no') + '">' + icon(g.keep ? 'check' : 'clock', 14) + (g.keep ? 'Lo conservas' : 'Solo para probar') + '</span>';
    var old = g.old ? '<span class="old">' + money(g.old, null).text + '</span>' : '';
    return '<article class="card"><a class="art" href="juego.html?g=' + g.slug + '" style="' + artStyle(g) + '" aria-label="Ver ' + g.title + '">' + badge(g) + '</a>' +
      '<div class="card-body"><h3><a href="juego.html?g=' + g.slug + '">' + g.title + '</a></h3>' +
      '<p class="meta"><b>' + g.store + '</b> · ' + regionLabel() + '</p>' +
      '<div class="row-i">' + icon('chip', 16) + '<span>RAM ' + g.ram + ' GB · ' + GPU[g.gpu] + '</span></div>' + expRow(g) +
      '<div class="price-row"><span class="price' + (free ? ' free' : '') + '">' + p.html + old + '</span>' + keepHtml + '</div>' +
      '<a class="btn btn-outline btn-sm btn-block" href="juego.html?g=' + g.slug + '">Ver y comparar ' + icon('arrow', 16) + '</a>' +
      '<p class="fine">Revisado ' + g.rev + ' · ' + g.ev + '</p></div></article>';
  }

  function guideCard(g) {
    var game = guideGame(g);
    var tag = game ? 'Guía de juego · ' + game.title : 'Guía';
    return '<article class="guide"><a class="art" href="guia.html?g=' + g.slug + '" style="--a:' + g.art[0] + ';--b:' + g.art[1] + '" aria-label="' + g.title + '"></a><div class="guide-body"><span class="time">' + icon('book', 14) + tag + ' · ' + g.min + ' min</span><h3><a href="guia.html?g=' + g.slug + '">' + g.title + '</a></h3><p>' + g.desc + '</p></div></article>';
  }

  window.LK = { GUIDES: GUIDES, guideGame: guideGame, guideCard: guideCard, SLOGAN: SLOGAN, COUNTRIES: COUNTRIES, GAMES: GAMES, BANNERS: BANNERS, TIERS: TIERS, tierGames: tierGames, RANK: RANK, GPU: GPU, state: state, icon: icon, money: money, regionLabel: regionLabel, mount: mount, badge: badge, artStyle: artStyle, gameCard: gameCard, expRow: expRow, setTheme: setTheme, carousel: carousel };
})();
