/* LowKey · prototipo · guías (lista con filtro y página de lectura) */
(function () {
  'use strict';
  var LK = window.LK, icon = LK.icon;
  LK.mount({ active: 'book' });
  var $ = function (id) { return document.getElementById(id); };
  var page = document.body.getAttribute('data-page');

  if (page === 'list') {
    $('ico-s').innerHTML = icon('search', 18);
    var params = new URLSearchParams(location.search);
    var f = { type: params.get('tipo') === 'juego' || params.get('tipo') === 'general' ? params.get('tipo') : 'all', q: '' };
    var TABS = [['all', 'Todas'], ['general', 'Generales'], ['juego', 'De juegos']];
    var renderList = function () {
      $('g-tabs').innerHTML = TABS.map(function (t) { return '<button type="button" class="chip" role="tab" data-t="' + t[0] + '" aria-pressed="' + (f.type === t[0]) + '">' + t[1] + '</button>'; }).join('');
      var q = f.q.trim().toLowerCase();
      var list = LK.GUIDES.filter(function (g) {
        if (f.type !== 'all' && g.type !== f.type) return false;
        var game = LK.guideGame(g);
        return !q || (g.title + ' ' + g.desc + ' ' + (game ? game.title : '')).toLowerCase().indexOf(q) >= 0;
      });
      $('g-count').textContent = 'Mostrando ' + list.length + ' de ' + LK.GUIDES.length + ' guías';
      $('g-grid').innerHTML = list.length ? list.map(LK.guideCard).join('') : '<p class="empty" style="grid-column:1/-1">No encontramos guías con esa búsqueda.</p>';
    };
    $('g-tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (!b) return; f.type = b.getAttribute('data-t'); renderList(); });
    $('q').addEventListener('input', function (e) { f.q = e.target.value; renderList(); });
    document.title = 'Guías · LowKey';
    renderList();
    return;
  }

  /* ----- Página de lectura ----- */
  var slug = new URLSearchParams(location.search).get('g');
  var g = LK.GUIDES.filter(function (x) { return x.slug === slug; })[0] || LK.GUIDES[0];
  var game = LK.guideGame(g);
  document.title = g.title + ' · LowKey';

  function body() {
    return g.body.map(function (s) {
      return '<h2>' + s.h + '</h2><p>' + s.p + '</p>' + (s.list ? '<ul>' + s.list.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>' : '');
    }).join('');
  }
  function render() {
    var more = LK.GUIDES.filter(function (x) { return x.slug !== g.slug; }).sort(function (a, b) { return (b.type === g.type) - (a.type === g.type); }).slice(0, 3);
    $('article-root').innerHTML =
      '<div class="crumbs"><a href="index.html">Inicio</a><span>/</span><a href="guias.html">Guías</a><span>/</span><b>' + g.title + '</b></div>' +
      '<article class="article"><div class="a-meta"><span class="time">' + icon('book', 14) + (game ? 'Guía de juego · ' + game.title : 'Guía') + '</span><span class="fine">' + g.min + ' min de lectura</span></div>' +
      '<h1>' + g.title + '</h1><p class="a-lead">' + g.desc + '</p>' +
      '<div class="art a-art" style="--a:' + g.art[0] + ';--b:' + g.art[1] + '"></div>' +
      '<div class="a-body">' + body() + '</div>' +
      (game ? '<section class="game-ref"><h2>El juego de esta guía</h2><div class="game-ref-card">' + LK.gameCard(game) + '<div class="game-ref-text"><p>Mira la ficha de <b>' + game.title + '</b> para ver los requisitos, comparar el precio en otras tiendas y comprobar si corre en tu PC.</p><a class="btn btn-primary" href="juego.html?g=' + game.slug + '">Ver ficha y comparar precios ' + icon('arrow', 16) + '</a></div></div></section>' : '') +
      '<p class="fine" style="margin-top:28px">Guía de ejemplo del prototipo. Los ajustes y resultados dependen de cada equipo y no sustituyen a los requisitos oficiales.</p></article>' +
      '<section style="padding:40px 0 56px"><div class="section-head"><div><h2>Más guías</h2></div><div class="sec-actions"><a class="see-all" href="guias.html">Ver todo ' + icon('arrow', 16) + '</a></div></div><div class="guides">' + more.map(LK.guideCard).join('') + '</div></section>';
  }
  document.addEventListener('lk:country', render);
  render();
})();
