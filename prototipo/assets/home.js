/* LowKey · prototipo · portada */
(function () {
  'use strict';
  var LK = window.LK, icon = LK.icon, money = LK.money;
  LK.mount({ active: 'home' });

  var f = { kind: 'all', ram: null, noGpu: false, maxDop: null };
  var $ = function (id) { return document.getElementById(id); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  $('hero-search-ico').innerHTML = icon('search', 20);
  ['ico-free', 'ico-new', 'ico-deals'].forEach(function (id) { $(id).innerHTML = icon('arrow', 16); });
  Array.prototype.forEach.call(document.querySelectorAll('.a-l'), function (el) { el.innerHTML = icon('left', 20); });
  Array.prototype.forEach.call(document.querySelectorAll('.a-r'), function (el) { el.innerHTML = icon('right', 20); });

  var TABS = [['all', 'Todos'], ['perm', 'Para siempre'], ['temp', 'Temporal'], ['wk', 'Fin de semana']];

  function passes(g) {
    if (f.ram != null && g.ram > f.ram) return false;
    if (f.noGpu && g.gpu !== 'ninguna' && g.gpu !== 'integrada') return false;
    return true;
  }
  function bySlug(s) { return LK.GAMES.filter(function (g) { return g.slug === s; })[0]; }
  function seeAll(href, title, sub) {
    return '<a class="see-all-card" href="' + href + '"><span class="circle">' + icon('arrow', 26) + '</span><b>' + title + '</b><span>' + sub + '</span></a>';
  }

  /* ---------- Banner superior ---------- */
  var bIdx = 0, bTimer = null, bPaused = false;
  function slideHtml(b, i, n) {
    var g = bySlug(b.slug), free = g.dop === 0, p = money(g.dop, g.best && g.best.reg);
    return '<article class="slide art' + (i === bIdx ? ' on' : '') + '" style="' + LK.artStyle(g) + '" role="group" aria-roledescription="diapositiva" aria-label="' + (i + 1) + ' de ' + n + '" aria-hidden="' + (i !== bIdx) + '">' +
      '<div class="slide-body"><span class="slide-tag">' + b.tag + '</span><h2>' + g.title + '</h2><p>' + b.line + '</p>' +
      '<div class="facts"><span>' + icon('chip', 16) + 'RAM ' + g.ram + ' GB · ' + LK.GPU[g.gpu] + '</span><span>' + icon('check', 16) + g.store + '</span></div>' +
      '<div class="slide-buy"><span class="big-price">' + p.html + (g.old ? '<span class="old">' + money(g.old, null).text + '</span>' : '') + '</span>' + (g.kind === 'deal' && g.disc ? '<span class="disc">-' + g.disc + '%</span>' : '') + '</div>' +
      '<div class="slide-cta"><a class="btn btn-primary" href="juego.html?g=' + g.slug + '">' + (free ? 'Reclamar' : 'Ver juego') + ' ' + icon('arrow', 16) + '</a>' +
      '<a class="btn btn-ghost" href="' + (free ? 'gratis.html' : 'ofertas.html') + '">' + (free ? 'Ver todos los gratis' : 'Ver todas las ofertas') + '</a></div></div></article>';
  }
  function renderBanner() {
    var n = LK.BANNERS.length;
    $('slides').innerHTML = LK.BANNERS.map(function (b, i) { return slideHtml(b, i, n); }).join('') +
      '<button type="button" class="b-arrow b-prev" data-b="prev" aria-label="Anterior">' + icon('left', 22) + '</button>' +
      '<button type="button" class="b-arrow b-next" data-b="next" aria-label="Siguiente">' + icon('right', 22) + '</button>' +
      '<div class="banner-ctrl"><div class="dots">' + LK.BANNERS.map(function (b, i) { return '<button type="button" class="dot" data-b="' + i + '" aria-label="Ir a la diapositiva ' + (i + 1) + '" aria-current="' + (i === bIdx) + '"></button>'; }).join('') + '</div>' +
      '<button type="button" class="b-pause" data-b="pause" aria-label="' + (bPaused ? 'Reanudar' : 'Pausar') + ' carrusel">' + icon(bPaused ? 'play' : 'pause', 14) + '</button></div>';
  }
  function showSlide(i) {
    var n = LK.BANNERS.length; bIdx = (i + n) % n;
    var sl = document.querySelectorAll('#slides .slide'), dots = document.querySelectorAll('#slides .dot');
    Array.prototype.forEach.call(sl, function (s, k) {
      s.classList.toggle('on', k === bIdx); s.setAttribute('aria-hidden', String(k !== bIdx));
      Array.prototype.forEach.call(s.querySelectorAll('a'), function (a) { a.tabIndex = k === bIdx ? 0 : -1; });
    });
    Array.prototype.forEach.call(dots, function (d, k) { d.setAttribute('aria-current', String(k === bIdx)); });
  }
  function bStart() { bStop(); if (reduceMotion || bPaused) return; bTimer = setInterval(function () { showSlide(bIdx + 1); }, 6500); }
  function bStop() { if (bTimer) { clearInterval(bTimer); bTimer = null; } }
  $('slides').addEventListener('click', function (e) {
    var b = e.target.closest('[data-b]'); if (!b) return;
    var k = b.getAttribute('data-b');
    if (k === 'prev') showSlide(bIdx - 1);
    else if (k === 'next') showSlide(bIdx + 1);
    else if (k === 'pause') { bPaused = !bPaused; renderBanner(); showSlide(bIdx); bPaused ? bStop() : bStart(); return; }
    else showSlide(parseInt(k, 10));
    bStart();
  });
  $('slides').addEventListener('mouseenter', bStop);
  $('slides').addEventListener('mouseleave', bStart);
  $('slides').addEventListener('focusin', bStop);
  $('slides').addEventListener('focusout', bStart);
  var tx = 0;
  $('slides').addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  $('slides').addEventListener('touchend', function (e) { var d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 40) { showSlide(bIdx + (d < 0 ? 1 : -1)); bStart(); } }, { passive: true });

  /* ---------- Resto de la portada ---------- */
  function renderChips() {
    var under = money(300, null).text;
    $('hero-chips').innerHTML =
      '<button type="button" class="chip" data-chip="ram" aria-pressed="' + (f.ram === 4) + '">4 GB de RAM</button>' +
      '<button type="button" class="chip" data-chip="gpu" aria-pressed="' + f.noGpu + '">Sin GPU dedicada</button>' +
      '<button type="button" class="chip" data-chip="free" aria-pressed="false">Gratis</button>' +
      '<button type="button" class="chip" data-chip="under" aria-pressed="' + (f.maxDop === 300) + '">Bajo ' + under + '</button>';
  }
  function renderTiers() {
    $('tiers').innerHTML = LK.TIERS.map(function (t) {
      var n = LK.tierGames(t).length;
      return '<a class="tier" href="pc-modesta.html?nivel=' + t.id + '"><span class="ib">' + icon('chip', 22) + '</span><h3>' + t.name + '</h3><p>' + t.desc + '</p><span class="count">Ver ' + n + ' juegos ' + icon('arrow', 16) + '</span></a>';
    }).join('');
  }
  function renderTabs() {
    $('tabs').innerHTML = TABS.map(function (t) { return '<button type="button" class="chip" role="tab" data-kind="' + t[0] + '" aria-pressed="' + (f.kind === t[0]) + '">' + t[1] + '</button>'; }).join('');
  }
  var upd = {};
  function afterTrack(id, root) { var t = $(id); t.scrollLeft = 0; if (upd[root]) upd[root](); }

  function renderFree() {
    var all = LK.GAMES.filter(function (g) { return g.kind !== 'deal'; });
    var list = all.filter(function (g) { return (f.kind === 'all' || g.kind === f.kind) && passes(g); });
    var note = [];
    if (f.ram != null) note.push('hasta ' + f.ram + ' GB de RAM');
    if (f.noGpu) note.push('sin GPU dedicada');
    $('free-sub').textContent = note.length ? 'Mostrando ' + list.length + ' juego' + (list.length === 1 ? '' : 's') + ' · ' + note.join(' · ') : 'Distinguimos lo que conservas de lo que solo puedes probar.';
    $('free-grid').innerHTML = list.length ? list.map(LK.gameCard).join('') + seeAll('gratis.html', 'Ver todo', all.length + ' juegos gratis') : '<p class="empty" style="flex:1">No hay juegos gratis con esos filtros todavía. Prueba con más RAM o quita un filtro.</p>';
    afterTrack('free-grid', 'free');
  }
  function renderNew() {
    var deals = LK.GAMES.filter(function (g) { return g.kind === 'deal'; });
    var list = deals.filter(function (g) { return g.added <= 2 && passes(g); }).sort(function (a, b) { return a.added - b.added || b.disc - a.disc; });
    $('new-grid').innerHTML = list.length ? list.map(LK.gameCard).join('') + seeAll('ofertas.html?orden=nuevos', 'Ver todo', deals.length + ' ofertas') : '<p class="empty" style="flex:1">No hay novedades con esos filtros.</p>';
    afterTrack('new-grid', 'new');
  }
  function renderDeals() {
    var cap = f.maxDop || 500;
    $('deals-title').textContent = 'Ofertas bajo ' + money(cap, null).text;
    $('deals-all').setAttribute('href', 'ofertas.html' + (f.maxDop ? '?max=' + f.maxDop : '?max=500'));
    var all = LK.GAMES.filter(function (g) { return g.kind === 'deal'; });
    var list = all.filter(function (g) { return g.dop <= cap && passes(g); }).sort(function (a, b) { return b.disc - a.disc; });
    $('deals').innerHTML = list.length ? list.map(LK.gameCard).join('') + seeAll('ofertas.html' + (f.maxDop ? '?max=' + f.maxDop : '?max=500'), 'Ver todo', 'más ofertas con filtros') : '<p class="empty" style="flex:1">No hay ofertas con esos filtros todavía.</p>';
    afterTrack('deals', 'deals');
  }
  function renderStatic() {
    $('trust').innerHTML = [
      ['shield', 'Fuente y fecha siempre visibles', 'Cada precio muestra de dónde viene y cuándo lo revisamos. Si no se puede verificar, lo retiramos.'],
      ['globe', 'Región y moneda claras', 'Te avisamos cuando el precio final puede cambiar en tu tienda o en tu país.'],
      ['chip', 'Publicado no es probado', 'Separamos los requisitos oficiales de las pruebas propias, con el equipo y los ajustes usados.']
    ].map(function (t) { return '<div><div class="ib">' + icon(t[0], 22) + '</div><h3>' + t[1] + '</h3><p>' + t[2] + '</p></div>'; }).join('');
    $('ico-guides').innerHTML = icon('arrow', 16);
    $('guides').innerHTML = LK.GUIDES.slice(0, 3).map(LK.guideCard).join('');
  }

  function renderAll() { renderChips(); renderTiers(); renderTabs(); renderFree(); renderNew(); renderDeals(); var i = bIdx; renderBanner(); bIdx = i; showSlide(bIdx); }
  function scrollTo(id) { var el = $(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

  $('ram-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var n = parseInt($('ram-input').value, 10);
    if (isFinite(n) && n > 0) { location.href = 'pc-modesta.html?nivel=' + (n <= 4 ? 'muy-basica' : n <= 8 ? 'basica' : 'intermedia'); return; }
    f.ram = null; renderAll(); scrollTo('gratis');
  });
  $('hero-chips').addEventListener('click', function (e) {
    var b = e.target.closest('[data-chip]'); if (!b) return;
    var k = b.getAttribute('data-chip');
    if (k === 'ram') { f.ram = f.ram === 4 ? null : 4; $('ram-input').value = f.ram ? String(f.ram) : ''; }
    if (k === 'gpu') f.noGpu = !f.noGpu;
    if (k === 'under') f.maxDop = f.maxDop === 300 ? null : 300;
    renderAll();
    if (k === 'free') scrollTo('gratis'); else if (k === 'under') scrollTo('ofertas');
  });
  $('tabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-kind]'); if (!b) return;
    f.kind = b.getAttribute('data-kind'); renderTabs(); renderFree();
  });
  document.addEventListener('lk:country', renderAll);

  renderStatic();
  renderBanner();
  renderAll();
  upd.free = LK.carousel($('car-free-root'));
  upd.new = LK.carousel($('car-new-root'));
  upd.deals = LK.carousel($('car-deals-root'));
  bStart();
})();
