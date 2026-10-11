/* LowKey · prototipo · ficha de juego con comparador de precios */
(function () {
  'use strict';
  var LK = window.LK, icon = LK.icon, money = LK.money;
  LK.mount({ hideTabs: true });
  document.body.classList.add('has-sticky');

  var params = new URLSearchParams(location.search);
  var slug = params.get('g') || 'rally-barrio';
  var g = LK.GAMES.filter(function (x) { return x.slug === slug; })[0] || LK.GAMES.filter(function (x) { return x.slug === 'rally-barrio'; })[0];
  document.title = g.title + ' · LowKey';

  var RANK = { ninguna: 0, integrada: 1, entrada: 2, dedicada: 3 };
  var chk = { ram: 4, gpu: 'integrada', disk: 10 };
  var $ = function (id) { return document.getElementById(id); };

  function diffText(s, best) {
    var c = LK.state.country, pct = Math.round((s.dop - best.dop) / best.dop * 100), reg = null;
    if (s.reg && best.reg && s.reg[c.cur] != null && best.reg[c.cur] != null) { reg = {}; reg[c.cur] = +(s.reg[c.cur] - best.reg[c.cur]).toFixed(2); }
    return '+' + money(s.dop - best.dop, reg).text + ' (+' + pct + '%)';
  }

  function storeLogo(s) { return '<span class="store-logo" style="background:' + s.col + '">' + s.l + '</span>'; }

  function comparator() {
    var c = LK.state.country;
    if (g.kind !== 'deal') {
      return '<section aria-labelledby="cmp-t"><div class="cmp-head"><h2 class="h3-title" id="cmp-t">Compara precios en otras tiendas</h2></div>' +
        '<div class="note"><span>' + icon('info', 18) + '</span><span><b>Gratis en ' + g.store + '</b>Este juego no se vende en otras tiendas, así que no hay nada que comparar. ' +
        (g.kind === 'perm' || g.kind === 'f2p' ? 'Es gratis de forma permanente.' : 'La promoción es temporal: revisa la fecha de vencimiento.') + '</span></div></section>';
    }
    var best = g.best, rows = g.stores.map(function (s) {
      if (s.na) {
        return '<div class="cmp-row na"><div class="store">' + storeLogo(s) + '<div><b>' + s.n + '</b><small class="off">' + s.vig + '</small></div></div><span class="diff" style="grid-column:2 / -1">' + icon('info', 16) + 'Sin precio para tu región</span></div>';
      }
      var isBest = s === best, p = money(s.dop, s.reg);
      return '<div class="cmp-row' + (isBest ? ' best' : '') + '">' +
        '<div class="store">' + storeLogo(s) + '<div><b>' + s.n + '</b><small>' + icon('clock', 12) + ' ' + s.vig + '</small></div></div>' +
        '<div class="pr"><strong>' + p.html + '</strong><span class="old">' + money(s.old, null).text + '</span></div>' +
        '<div><span class="disc">-' + s.disc + '%</span></div>' +
        '<span class="diff' + (isBest ? ' best' : '') + '">' + (isBest ? icon('check', 16) + 'Mejor precio' : diffText(s, best)) + '</span>' +
        '<a class="btn ' + (isBest ? 'btn-primary' : 'btn-outline') + ' btn-sm" href="#">' + (isBest ? 'Ir a ' + s.n : 'Ver oferta') + ' ' + icon('out', 14) + '</a></div>';
    }).join('');
    return '<section aria-labelledby="cmp-t"><div class="cmp-head"><h2 class="h3-title" id="cmp-t">Compara precios en otras tiendas</h2>' +
      '<button type="button" class="pill" data-open-country>' + icon('globe', 16) + c.name + ' · ' + c.sym + icon('down', 14) + '</button></div>' +
      '<p class="cmp-intro">Precios de tienda para la región elegida, verificados a mano (' + g.rev + '). Si una tienda no tiene precio regional, mostramos una conversión aproximada (≈).</p>' +
      '<div class="cmp"><div class="cmp-row head"><span>Tienda</span><span>Precio</span><span>Descuento</span><span>Diferencia</span><span></span></div>' + rows + '</div>' +
      '<div class="note"><span>' + icon('info', 18) + '</span><span><b>¿Otra moneda? Cambia el país arriba.</b>Los precios y las ofertas cambian por país y por hora. El precio final lo confirma siempre la tienda oficial. Tasa de ejemplo: 1 US$ = RD$ 59.2 (11 oct 2026). Prototipo con datos de ejemplo.</span></div></section>';
  }

  function requirements() {
    var cpuMin = g.ram <= 2 ? 'Intel Core 2 Duo E6550' : g.ram <= 4 ? 'Intel Core i3-6100' : 'Intel Core i3-8100';
    var cpuRec = g.ram <= 4 ? 'Intel Core i5-6400' : 'Intel Core i5-8400';
    var gpuName = { ninguna: 'Sin GPU dedicada', integrada: 'Intel HD 530 (integrada)', entrada: 'GTX 750 Ti', dedicada: 'GTX 1060' };
    var recGpu = { ninguna: 'Intel HD 530 (integrada)', integrada: 'GTX 750 Ti', entrada: 'GTX 1060', dedicada: 'RTX 2060' };
    var rows = [['SO', 'Windows 10 (64 bits)', 'Windows 10 / 11'], ['CPU', cpuMin, cpuRec], ['RAM', g.ram + ' GB', (g.ram * 2) + ' GB'], ['GPU', gpuName[g.gpu], recGpu[g.gpu]], ['Disco', g.disk + ' GB libres', g.disk + ' GB (SSD)']];
    return '<section><h2 class="h3-title">Requisitos</h2><div class="evidence"><span class="tagev">' + g.ev + '</span><span>Fuente: página oficial de la tienda · revisado ' + g.rev + '</span></div>' +
      '<div class="req"><div class="req-row head"><span>-</span><span>Mínimos</span><span>Recomendados</span></div>' +
      rows.map(function (r) { return '<div class="req-row"><span>' + r[0] + '</span><span>' + r[1] + '</span><span>' + r[2] + '</span></div>'; }).join('') + '</div>' +
      (g.tested ? '<div class="tested"><span class="tagev">Probado por LowKey</span><br>Equipo de prueba: Intel Core i3-8100 · 8 GB RAM · Intel UHD 630 · 1080p, ajustes bajos. Resultado aproximado en nuestro equipo; no generalizable a otras PC.</div>' : '') + '</section>';
  }

  function checkerHtml() {
    function opts(list, sel, fmt) { return list.map(function (v) { return '<option value="' + v + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + fmt(v) + '</option>'; }).join(''); }
    return '<section class="checker" aria-labelledby="chk-t"><div><h2 class="h3-title" id="chk-t">¿Corre en tu PC?</h2><p class="sub">Compara tu equipo con los requisitos publicados. No es una prueba de rendimiento.</p></div>' +
      '<div class="fields">' +
      '<label class="field">RAM<select id="chk-ram">' + opts([2, 4, 6, 8, 12, 16], chk.ram, function (v) { return v + ' GB'; }) + '</select></label>' +
      '<label class="field">Tarjeta gráfica<select id="chk-gpu">' + opts(['ninguna', 'integrada', 'entrada', 'dedicada'], chk.gpu, function (v) { return { ninguna: 'Ninguna / muy antigua', integrada: 'Integrada', entrada: 'De entrada', dedicada: 'Dedicada' }[v]; }) + '</select></label>' +
      '<label class="field">Espacio libre<select id="chk-disk">' + opts([5, 10, 20, 50], chk.disk, function (v) { return v + ' GB o más'; }) + '</select></label></div>' +
      '<div id="chk-result"></div></section>';
  }

  function checkResult() {
    var lacks = [];
    if (chk.ram < g.ram) lacks.push('RAM (necesitas ' + g.ram + ' GB)');
    if (RANK[chk.gpu] < RANK[g.gpu]) lacks.push('gráfica (necesitas ' + LK.GPU[g.gpu] + ')');
    if (chk.disk < g.disk) lacks.push('espacio en disco (necesitas ' + g.disk + ' GB)');
    var ok = !lacks.length;
    $('chk-result').innerHTML = '<div class="result' + (ok ? '' : ' warn') + '">' + icon(ok ? 'check' : 'alert', 20) + '<div><b>' + (ok ? 'Probablemente sí' : 'Probablemente no') + '</b><span>' +
      (ok ? 'Cumples los mínimos publicados. Esto no garantiza FPS estables en tu equipo.' : 'Te faltaría: ' + lacks.join(', ') + '. Los mínimos publicados no son una prueba de rendimiento.') + '</span></div></div>';
  }

  function buybox() {
    var c = LK.state.country, free = g.dop === 0, p = money(g.dop, g.best && g.best.reg);
    var avail = g.stores.filter(function (s) { return !s.na; }).length;
    var line = g.kind === 'deal'
      ? (avail > 1 ? 'Mejor precio entre ' + avail + ' tiendas' : 'Precio verificado en ' + g.store)
      : (g.keep ? 'Lo conservas para siempre' : 'Solo para probar: no se conserva');
    var lineIc = g.kind !== 'deal' && !g.keep ? 'clock' : 'check';
    var html = '<div class="buybox">' + LK.badge(g) +
      '<div class="big-price' + (free ? ' free' : '') + '">' + p.html + (g.old ? '<span class="old">' + money(g.old, null).text + '</span>' : '') + (g.kind === 'deal' ? '<span class="disc">-' + g.disc + '%</span>' : '') + '</div>' +
      '<div class="best-line"' + (lineIc === 'clock' ? ' style="color:var(--amber)"' : '') + '>' + icon(lineIc, 18) + line + '</div>' +
      '<div class="kv"><div><span>Tienda</span><b>' + g.store + '</b></div><div><span>Región</span><b>' + c.name + '</b></div><div><span>Moneda</span><b>' + c.sym + ' (' + c.cur + ')</b></div><div><span>Vigencia</span><b>' + g.exp + '</b></div><div><span>Revisado</span><b>' + g.rev + '</b></div></div>' +
      '<a class="btn btn-primary btn-block" href="#">Ir a ' + g.store + ' (tienda oficial) ' + icon('out', 16) + '</a>' +
      '<a class="btn btn-outline btn-sm btn-block" href="#">' + icon('alert', 16) + ' Reportar precio o enlace vencido</a>' +
      '<p class="fine">El precio final puede variar en la tienda según tu país. Confirma siempre en el sitio oficial. Prototipo con datos de ejemplo.</p></div>';
    if (g.kind === 'deal') {
      var others = g.stores.filter(function (s) { return !s.na && s !== g.best; });
      if (others.length) html += '<div class="others"><h3>El mismo juego en otras tiendas</h3>' + others.map(function (s) {
        return '<div class="o">' + storeLogo(s) + '<div>' + s.n + '<small>' + diffText(s, g.best) + '</small></div><strong>' + money(s.dop, s.reg).html + '</strong></div>';
      }).join('') + '</div>';
    }
    return html;
  }

  function render() {
    var deal = g.kind === 'deal';
    var similar = LK.GAMES.filter(function (x) { return x.slug !== g.slug && (x.kind === 'deal') === deal; }).slice(0, 3);
    var facts = [['Launcher', g.store === 'Steam' ? 'Steam' : g.store === 'Epic Games' ? 'Epic Games Launcher' : g.store], ['Cuenta', 'Requerida (gratis)'], ['Anticheat', 'Ninguno'], ['Disco', g.disk + ' GB'], ['Conexión', g.slug === 'neon-drifters' ? 'Solo en línea' : 'Puede jugarse sin conexión'], ['Compras dentro del juego', g.kind === 'f2p' || g.slug === 'neon-drifters' ? 'Sí (cosméticos)' : 'No']];
    $('detail-root').innerHTML =
      '<div class="crumbs"><a href="index.html">Inicio</a><span>/</span><a href="' + (deal ? 'ofertas' : 'gratis') + '.html">' + (deal ? 'Ofertas' : 'Juegos gratis') + '</a><span>/</span><b>' + g.title + '</b></div>' +
      '<div class="detail"><div class="detail-main">' +
      '<div class="d-head"><h1>' + g.title + '</h1><div class="tags"><span class="tag">' + g.genre + '</span><span class="tag">Español</span><span class="tag">Windows</span><span class="tag">1 jugador</span></div></div>' +
      '<div class="art hero-art" style="' + LK.artStyle(g) + '">' + LK.badge(g) + '</div>' +
      comparator() +
      '<section><h2 class="h3-title">Por qué lo recomendamos</h2><p class="prose">' + g.blurb + '</p>' +
      (g.limits && g.limits.length ? '<div class="callout"><b>' + icon('alert', 16) + 'Limitaciones que detectamos</b><ul>' + g.limits.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul></div>' : '') + '</section>' +
      requirements() + checkerHtml() +
      '<section><h2 class="h3-title">Antes de instalar</h2><div class="facts-grid">' + facts.map(function (x) { return '<div class="fact"><small>' + x[0] + '</small><b>' + x[1] + '</b></div>'; }).join('') + '</div></section>' +
      '</div><aside class="aside" aria-label="Precio y compra">' + buybox() + '</aside></div>' +
      '<section style="padding-bottom:40px"><div class="section-head"><div><h2>Más juegos para PC modestas</h2></div></div><div class="cards" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">' + similar.map(LK.gameCard).join('') + '</div></section>';

    var p = money(g.dop, g.best && g.best.reg);
    $('sticky-buy').innerHTML = '<div class="sticky-buy"><div class="p"><strong>' + p.html + '</strong><small>' + (deal && g.stores.length > 1 ? 'Mejor precio · ' + g.store : (g.keep ? 'Lo conservas' : 'Solo para probar')) + '</small></div><a class="btn btn-primary" href="#">Ir a ' + g.store + ' ' + icon('out', 16) + '</a></div>';
    checkResult();
  }

  document.addEventListener('change', function (e) {
    if (e.target.id === 'chk-ram') chk.ram = parseInt(e.target.value, 10);
    if (e.target.id === 'chk-gpu') chk.gpu = e.target.value;
    if (e.target.id === 'chk-disk') chk.disk = parseInt(e.target.value, 10);
    if (/^chk-/.test(e.target.id)) checkResult();
  });
  document.addEventListener('click', function (e) { if (e.target.closest('[data-open-country]')) { var b = document.getElementById('country-btn'); if (b) b.click(); } });
  document.addEventListener('lk:country', render);

  render();
})();
