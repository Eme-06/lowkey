/* LowKey · prototipo · páginas de listado con filtros (ofertas, juegos gratis y PC modesta) */
(function () {
  'use strict';
  var LK = window.LK, icon = LK.icon, money = LK.money;
  var attr = document.body.getAttribute('data-list');
  var mode = attr === 'free' || attr === 'pc' ? attr : 'deals';
  LK.mount({ active: mode === 'deals' ? 'tag' : mode === 'free' ? 'gift' : 'chip' });
  var $ = function (id) { return document.getElementById(id); };

  var BASE = LK.GAMES.filter(function (g) { return mode === 'pc' ? true : mode === 'deals' ? g.kind === 'deal' : g.kind !== 'deal'; });
  var NOUN = mode === 'deals' ? ['oferta', 'ofertas'] : mode === 'free' ? ['juego gratis', 'juegos gratis'] : ['juego', 'juegos'];
  var SORTS = mode === 'deals'
    ? [['desc', 'Mayor descuento'], ['precio', 'Menor precio'], ['precio-desc', 'Mayor precio'], ['vence', 'Vence pronto'], ['nuevos', 'Más nuevos']]
    : mode === 'free'
      ? [['recientes', 'Más recientes'], ['vence', 'Vence pronto'], ['az', 'Nombre A–Z'], ['ram', 'Menos RAM']]
      : [['recientes', 'Más recientes'], ['precio', 'Menor precio'], ['desc', 'Mayor descuento'], ['vence', 'Vence pronto'], ['az', 'Nombre A–Z']];
  var TYPES = [['all', 'Todos'], ['perm', 'Para siempre'], ['temp', 'Temporal'], ['wk', 'Fin de semana'], ['f2p', 'Free-to-play']];
  var KINDS = [['all', 'Todos'], ['free', 'Gratis'], ['deal', 'En oferta']];
  var DISCS = [[0, 'Todos'], [20, '20 %+'], [40, '40 %+'], [60, '60 %+'], [80, '80 %+']];
  var PRICES = [null, 150, 300, 500, 1000];
  var RAMS = [2, 4, 6, 8, 12, 16];

  var f = { q: '', stores: [], genres: [], disc: 0, maxDop: null, ram: null, noGpu: false, onlyNew: false, soon: false, type: 'all', kind2: 'all', tier: LK.TIERS[0].id, sort: SORTS[0][0] };
  var params = new URLSearchParams(location.search);
  if (params.get('max')) f.maxDop = parseInt(params.get('max'), 10) || null;
  if (params.get('ram')) f.ram = parseInt(params.get('ram'), 10) || null;
  if (params.get('nuevo') === '1') f.onlyNew = true;
  if (params.get('tipo') && TYPES.some(function (t) { return t[0] === params.get('tipo'); })) f.type = params.get('tipo');
  if (params.get('orden') && SORTS.some(function (s) { return s[0] === params.get('orden'); })) f.sort = params.get('orden');
  if (params.get('nivel') && LK.TIERS.some(function (t) { return t.id === params.get('nivel'); })) f.tier = params.get('nivel');
  if (params.get('clase') && KINDS.some(function (k) { return k[0] === params.get('clase'); })) f.kind2 = params.get('clase');

  function tierObj() { return LK.TIERS.filter(function (t) { return t.id === f.tier; })[0]; }
  function pageTitle() { return mode === 'deals' ? 'Todas las ofertas' : mode === 'free' ? 'Juegos gratis' : 'PC ' + tierObj().name.toLowerCase(); }
  document.title = pageTitle() + ' · LowKey';
  $('ico-s').innerHTML = icon('search', 18);
  $('ico-f').innerHTML = icon('filter', 18);

  function uniq(list) { return list.filter(function (v, i) { return list.indexOf(v) === i; }).sort(); }
  var STORES = uniq([].concat.apply([], BASE.map(function (g) { return g.stores.filter(function (s) { return !s.na; }).map(function (s) { return s.n; }); })));
  var GENRES = uniq(BASE.map(function (g) { return g.genre; }));

  function runsOnTier(g, t) { return g.ram <= t.ram && LK.RANK[g.gpu] <= LK.RANK[t.gpuMax]; }
  function match(g) {
    var q = f.q.trim().toLowerCase();
    if (q && (g.title + ' ' + g.genre).toLowerCase().indexOf(q) < 0) return false;
    if (f.stores.length && !g.stores.some(function (s) { return !s.na && f.stores.indexOf(s.n) >= 0; })) return false;
    if (f.genres.length && f.genres.indexOf(g.genre) < 0) return false;
    if (mode === 'pc') {
      if (!runsOnTier(g, tierObj())) return false;
      if (f.kind2 === 'free' && g.kind === 'deal') return false;
      if (f.kind2 === 'deal' && g.kind !== 'deal') return false;
      if (f.maxDop != null && g.dop > f.maxDop) return false;
    } else if (mode === 'deals') {
      if (f.disc && (g.disc || 0) < f.disc) return false;
      if (f.maxDop && g.dop > f.maxDop) return false;
      if (f.onlyNew && !g.isNew) return false;
    } else if (f.type !== 'all' && g.kind !== f.type) return false;
    if (mode !== 'pc') {
      if (f.ram != null && g.ram > f.ram) return false;
      if (f.noGpu && g.gpu !== 'ninguna' && g.gpu !== 'integrada') return false;
    }
    if (f.soon && !(g.days != null && g.days <= 3)) return false;
    return true;
  }
  function days(g) { return g.days == null ? 1e9 : g.days; }
  function sorter(a, b) {
    switch (f.sort) {
      case 'desc': return (b.disc || 0) - (a.disc || 0) || a.dop - b.dop;
      case 'precio': return a.dop - b.dop;
      case 'precio-desc': return b.dop - a.dop;
      case 'vence': return days(a) - days(b);
      case 'nuevos': case 'recientes': return a.added - b.added;
      case 'az': return a.title.localeCompare(b.title, 'es');
      case 'ram': return a.ram - b.ram || a.title.localeCompare(b.title, 'es');
    }
    return 0;
  }

  /* ---------- Filtros ---------- */
  function chipGroup(key, opts, cur) {
    return '<div class="f-chips">' + opts.map(function (o) {
      var v = o[0] == null ? '' : o[0];
      return '<button type="button" class="chip" data-f="' + key + '" data-v="' + v + '" data-fid="' + key + ':' + v + '" aria-pressed="' + (String(cur == null ? '' : cur) === String(v)) + '">' + o[1] + '</button>';
    }).join('') + '</div>';
  }
  function checks(key, items, sel, countFn) {
    return '<div class="f-opts">' + items.map(function (v) {
      return '<label class="check"><input type="checkbox" data-f="' + key + '" data-v="' + v + '" data-fid="' + key + ':' + v + '"' + (sel.indexOf(v) >= 0 ? ' checked' : '') + '>' + v + (countFn ? '<small>' + countFn(v) + '</small>' : '') + '</label>';
    }).join('') + '</div>';
  }
  function flag(key, label, on) {
    return '<label class="check"><input type="checkbox" data-f="' + key + '" data-fid="' + key + '"' + (on ? ' checked' : '') + '>' + label + '</label>';
  }
  function priceChips() { return chipGroup('maxDop', PRICES.map(function (p) { return [p, p == null ? 'Sin límite' : 'Hasta ' + money(p, null).text]; }), f.maxDop); }
  function renderFilters(count) {
    var html = '<div class="f-head"><span>Filtros</span><button type="button" class="cp-close" id="f-close" aria-label="Cerrar filtros">' + icon('close', 18) + '</button></div>';
    if (mode === 'deals') {
      html += '<div class="f-group"><h3>Descuento mínimo</h3>' + chipGroup('disc', DISCS, f.disc) + '</div>';
      html += '<div class="f-group"><h3>Precio máximo</h3>' + priceChips() + '</div>';
    } else if (mode === 'pc') {
      html += '<div class="f-group"><h3>Qué mostrar</h3>' + chipGroup('kind2', KINDS, f.kind2) + '</div>';
      html += '<div class="f-group"><h3>Precio máximo</h3>' + priceChips() + '</div>';
    } else {
      html += '<div class="f-group"><h3>Tipo</h3>' + chipGroup('type', TYPES, f.type) + '</div>';
    }
    html += '<div class="f-group"><h3>Tienda</h3>' + checks('stores', STORES, f.stores, function (s) { return BASE.filter(function (g) { return g.stores.some(function (x) { return !x.na && x.n === s; }); }).length; }) + '</div>';
    html += '<div class="f-group"><h3>Género</h3>' + checks('genres', GENRES, f.genres) + '</div>';
    if (mode !== 'pc') {
      html += '<div class="f-group"><h3>Mi PC</h3><label class="field" style="margin-bottom:12px">RAM disponible<select class="select" data-f="ram" data-fid="ram"><option value="">Cualquiera</option>' + RAMS.map(function (r) { return '<option value="' + r + '"' + (f.ram === r ? ' selected' : '') + '>Hasta ' + r + ' GB</option>'; }).join('') + '</select></label>' + flag('noGpu', 'Sin GPU dedicada', f.noGpu) + '</div>';
    }
    html += '<div class="f-group"><h3>Más</h3><div class="f-opts">' + (mode === 'deals' ? flag('onlyNew', 'Solo nuevos lanzamientos', f.onlyNew) : '') + flag('soon', 'Vence en 3 días o menos', f.soon) + '</div></div>';
    html += '<button type="button" class="f-clear" id="f-clear">Limpiar todos los filtros</button>';
    html += '<button type="button" class="btn btn-primary f-apply" id="f-apply">Ver ' + count + ' ' + (count === 1 ? NOUN[0] : NOUN[1]) + '</button>';
    $('filters').innerHTML = html;
  }

  function activeList() {
    var a = [];
    if (f.q.trim()) a.push(['q', '', '“' + f.q.trim() + '”']);
    f.stores.forEach(function (s) { a.push(['stores', s, s]); });
    f.genres.forEach(function (s) { a.push(['genres', s, s]); });
    if (mode === 'deals' && f.disc) a.push(['disc', '', f.disc + ' % o más']);
    if (mode !== 'free' && f.maxDop) a.push(['maxDop', '', 'Hasta ' + money(f.maxDop, null).text]);
    if (mode === 'free' && f.type !== 'all') a.push(['type', '', TYPES.filter(function (t) { return t[0] === f.type; })[0][1]]);
    if (mode === 'pc' && f.kind2 !== 'all') a.push(['kind2', '', KINDS.filter(function (k) { return k[0] === f.kind2; })[0][1]]);
    if (mode !== 'pc' && f.ram != null) a.push(['ram', '', 'Hasta ' + f.ram + ' GB de RAM']);
    if (mode !== 'pc' && f.noGpu) a.push(['noGpu', '', 'Sin GPU dedicada']);
    if (f.onlyNew) a.push(['onlyNew', '', 'Nuevos lanzamientos']);
    if (f.soon) a.push(['soon', '', 'Vence pronto']);
    return a;
  }

  /* ---------- Selector de nivel (solo PC modesta) ---------- */
  function renderTierSwitch() {
    var box = $('tier-switch'); if (!box) return;
    box.innerHTML = LK.TIERS.map(function (t) {
      return '<button type="button" class="tier" data-tier="' + t.id + '" data-fid="tier:' + t.id + '" aria-pressed="' + (t.id === f.tier) + '"><span class="ib">' + icon('chip', 22) + '</span><h3>' + t.name + '</h3><p>' + t.desc + '</p><span class="count">' + LK.tierGames(t).length + ' juegos</span></button>';
    }).join('');
    var t = tierObj();
    $('pc-title').textContent = 'Juegos para una PC ' + t.name.toLowerCase();
    $('pc-desc').textContent = 'Todo lo que corre con ' + t.desc.charAt(0).toLowerCase() + t.desc.slice(1) + ', según los requisitos publicados. Los mínimos no garantizan FPS estables en tu equipo.';
  }

  function update(focusId) {
    var list = BASE.filter(match).sort(sorter);
    var act = activeList();
    renderFilters(list.length);
    renderTierSwitch();
    $('sort').value = f.sort;
    $('f-count').textContent = act.length ? '(' + act.length + ')' : '';
    $('active-f').innerHTML = act.length ? act.map(function (a) {
      return '<button type="button" data-clear="' + a[0] + '" data-v="' + a[1] + '" aria-label="Quitar filtro ' + a[2] + '">' + a[2] + icon('close', 14) + '</button>';
    }).join('') : '';
    var total = mode === 'pc' ? LK.tierGames(tierObj()).length : BASE.length;
    $('results-bar').innerHTML = '<span>Mostrando <b>' + list.length + '</b> de ' + total + ' ' + NOUN[1] + (mode === 'pc' ? ' que corren en este nivel' : '') + '</span><span>' + (act.length ? '' : 'Sin filtros activos') + '</span>';
    $('results').innerHTML = list.length ? list.map(LK.gameCard).join('') :
      '<p class="empty" style="grid-column:1/-1">No hay ' + NOUN[1] + ' con esos filtros. Prueba a subir el precio máximo, quitar una tienda o limpiar los filtros.</p>';
    if (focusId) { var el = document.querySelector('[data-fid="' + focusId + '"]'); if (el) el.focus(); }
  }

  function clearOne(k, v) {
    if (k === 'q') { f.q = ''; $('q').value = ''; }
    else if (k === 'stores' || k === 'genres') f[k] = f[k].filter(function (x) { return x !== v; });
    else if (k === 'disc') f.disc = 0;
    else if (k === 'maxDop') f.maxDop = null;
    else if (k === 'type') f.type = 'all';
    else if (k === 'kind2') f.kind2 = 'all';
    else if (k === 'ram') f.ram = null;
    else f[k] = false;
  }
  function clearAll() { f.q = ''; $('q').value = ''; f.stores = []; f.genres = []; f.disc = 0; f.maxDop = null; f.ram = null; f.noGpu = false; f.onlyNew = false; f.soon = false; f.type = 'all'; f.kind2 = 'all'; }

  /* ---------- Eventos ---------- */
  function openDrawer() { $('filters').classList.add('open'); $('f-backdrop').classList.add('open'); }
  function closeDrawer() { $('filters').classList.remove('open'); $('f-backdrop').classList.remove('open'); }

  $('filters').addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('#f-close') || t.closest('#f-apply')) { closeDrawer(); return; }
    if (t.closest('#f-clear')) { clearAll(); update(); return; }
    var b = t.closest('button.chip[data-f]'); if (!b) return;
    var k = b.getAttribute('data-f'), v = b.getAttribute('data-v');
    if (k === 'disc') f.disc = parseInt(v, 10) || 0;
    if (k === 'maxDop') f.maxDop = v === '' ? null : parseInt(v, 10);
    if (k === 'type') f.type = v;
    if (k === 'kind2') f.kind2 = v;
    update(b.getAttribute('data-fid'));
  });
  $('filters').addEventListener('change', function (e) {
    var t = e.target, k = t.getAttribute('data-f'); if (!k) return;
    var v = t.getAttribute('data-v');
    if (k === 'stores' || k === 'genres') { var i = f[k].indexOf(v); if (t.checked && i < 0) f[k].push(v); if (!t.checked && i >= 0) f[k].splice(i, 1); }
    else if (k === 'ram') f.ram = t.value ? parseInt(t.value, 10) : null;
    else f[k] = t.checked;
    update(t.getAttribute('data-fid'));
  });
  $('active-f').addEventListener('click', function (e) {
    var b = e.target.closest('[data-clear]'); if (!b) return;
    clearOne(b.getAttribute('data-clear'), b.getAttribute('data-v')); update();
  });
  if ($('tier-switch')) $('tier-switch').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tier]'); if (!b) return;
    f.tier = b.getAttribute('data-tier');
    try { history.replaceState(null, '', '?nivel=' + f.tier); } catch (err) { /* sin historial: no pasa nada */ }
    document.title = pageTitle() + ' · LowKey';
    update(b.getAttribute('data-fid'));
  });
  $('q').addEventListener('input', function (e) { f.q = e.target.value; update(); });
  $('sort').innerHTML = SORTS.map(function (s) { return '<option value="' + s[0] + '">' + s[1] + '</option>'; }).join('');
  $('sort').addEventListener('change', function (e) { f.sort = e.target.value; update(); });
  $('open-filters').addEventListener('click', openDrawer);
  $('f-backdrop').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });
  document.addEventListener('lk:country', function () { update(); });

  update();
})();
