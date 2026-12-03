/* App: Bildschirme, Menüs, Einstellungen, Eingabe. */
(function () {
  'use strict';
  var L = window.L4M, G = L.game, R = L.render, S = L.store;
  function $(id) { return document.getElementById(id); }

  var TYPES = ['numbers', 'symbols', 'stars', 'einstein'];
  var INFO = { numbers: { sizes: [4, 6] }, symbols: { sizes: [6, 8] }, stars: { sizes: [5, 7] }, einstein: { sizes: null } };
  var E_SIZE = { easy: 3, medium: 4, hard: 5 };
  function sizeLabel(p) { return p.type === 'einstein' ? p.n + ' Häuser' : p.n + '×' + p.n; }
  var DIFFS = [['easy', 'Leicht'], ['medium', 'Mittel'], ['hard', 'Schwer']];
  var DIFF_LABEL = { easy: 'Leicht', medium: 'Mittel', hard: 'Schwer' };
  var DOTS = { easy: '●○○', medium: '●●○', hard: '●●●' };
  var TITLES = { menu: 'Logik4Me', levels: 'Level-Reihe', random: 'Zufallsrätsel', settings: 'Einstellungen', game: '' };
  var cur = 'menu', ctx = null, rnd = { type: 'numbers', size: 0, diff: 'easy', variant: 0 }, symV = 'counts';
  var VARS = L.types.symbols.variants; /* [{id,name}] */
  function levelsOf(type, variant) { var d = window.L4M_LEVELS[type]; return type === 'symbols' ? d[variant || 'counts'] : d; }
  function vname(id) { return L.types.symbols.variantName(id); }
  function fullName(type, variant) { return type === 'symbols' && variant ? name(type) + ' · ' + vname(variant) : name(type); }

  function fmt(ms) {
    var s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = s % 60;
    function z(x) { return (x < 10 ? '0' : '') + x; }
    return (h ? h + ':' + z(m) : z(m)) + ':' + z(r);
  }
  function name(type) { return L.types[type].name; }

  /* ---------- Theme & Einstellungen ---------- */
  function isDark() {
    var d = S.settings().dark;
    if (d === null) d = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    return d;
  }
  function applyTheme() {
    var d = isDark();
    document.documentElement.setAttribute('data-theme', d ? 'dark' : 'light');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', d ? '#241d1a' : '#f3e8d3');
  }
  function syncSettings() {
    var s = S.settings();
    $('set-dark').checked = isDark(); $('set-sound').checked = s.sound;
    $('set-timer').checked = s.timer; $('set-errors').checked = s.errors;
  }

  /* ---------- Navigation ---------- */
  function show(screen) {
    cur = screen;
    ['menu', 'levels', 'random', 'game', 'settings'].forEach(function (n) { $('screen-' + n).hidden = n !== screen; });
    $('btn-back').hidden = screen === 'menu';
    $('timer').hidden = !(screen === 'game' && S.settings().timer);
    $('bar-title').textContent = screen === 'game' ? name(ctx.type) : TITLES[screen];
    if (screen === 'levels') renderLevels();
    if (screen === 'random') renderRandom();
    if (screen === 'settings') syncSettings();
    window.scrollTo(0, 0);
  }
  function back() {
    if (cur === 'game') { G.stop(); $('win').hidden = true; show(ctx.mode === 'level' ? 'levels' : 'random'); }
    else show('menu');
  }

  /* ---------- Level-Reihe ---------- */
  function levelGrid(t, variant, cls) {
    var html = '<div class="lv-grid' + (cls ? ' ' + cls : '') + '">';
    levelsOf(t, variant).forEach(function (p, i) {
      var tm = S.levelTime(t, variant, i);
      html += '<button class="lv' + (tm ? ' done' : '') + '" data-t="' + t + '"' + (variant ? ' data-v="' + variant + '"' : '') + ' data-i="' + i + '">' +
        '<span class="ln">' + (i + 1) + '</span><span class="ls">' + sizeLabel(p) + '</span>' +
        '<span class="ld" aria-label="' + DIFF_LABEL[p.diff] + '">' + DOTS[p.diff] + '</span>' +
        (tm ? '<span class="lt">✓ ' + fmt(tm) + '</span>' : '') + '</button>';
    });
    return html + '</div>';
  }
  function renderLevels() {
    var html = '';
    TYPES.forEach(function (t) {
      html += '<div class="lv-title">' + name(t) + '</div>';
      if (t === 'symbols') {
        html += '<div class="vchips" id="vchips">' + VARS.map(function (v) {
          return '<button data-var="' + v.id + '" aria-pressed="' + (v.id === symV) + '">' + v.name + '</button>';
        }).join('') + '</div>';
        var lv = levelsOf(t, symV), n = lv.filter(function (p, i) { return S.levelTime(t, symV, i); }).length;
        html += '<p class="vprog">' + vname(symV) + ': ' + n + ' von ' + lv.length + ' gelöst</p>' + levelGrid(t, symV, 'g4');
      } else html += levelGrid(t, null);
    });
    $('level-list').innerHTML = html;
    var tb = '<table class="best"><tr><th></th>' + DIFFS.map(function (d) { return '<th>' + d[1] + '</th>'; }).join('') + '</tr>';
    TYPES.forEach(function (t) {
      (t === 'symbols' ? VARS.map(function (v) { return v.id; }) : [null]).forEach(function (v) {
        tb += '<tr><td>' + (v ? vname(v) : name(t)) + '</td>' + DIFFS.map(function (d) { var b = S.bestTime(t, v, d[0]); return '<td>' + (b ? fmt(b) : '–') + '</td>'; }).join('') + '</tr>';
      });
    });
    $('best-table').innerHTML = tb + '</table>';
  }

  /* ---------- Zufallsrätsel ---------- */
  function seg(id, items, selected, onPick) {
    var el = $(id);
    el.innerHTML = items.map(function (it, i) { return '<button data-k="' + i + '" aria-pressed="' + (i === selected) + '">' + it + '</button>'; }).join('');
    el.onclick = function (e) { var b = e.target.closest('button'); if (b) onPick(+b.getAttribute('data-k')); };
  }
  function renderRandom() {
    seg('rnd-type', TYPES.map(name), TYPES.indexOf(rnd.type), function (k) { rnd.type = TYPES[k]; rnd.size = 0; renderRandom(); });
    $('rnd-var-h').hidden = $('rnd-var').hidden = rnd.type !== 'symbols';
    if (rnd.type === 'symbols') seg('rnd-var', VARS.map(function (v) { return v.name; }).concat(['Überraschung']), rnd.variant, function (k) { rnd.variant = k; renderRandom(); });
    var sizes = INFO[rnd.type].sizes;
    $('rnd-size-h').hidden = $('rnd-size').hidden = !sizes;
    if (sizes) seg('rnd-size', sizes.map(function (n) { return n + '×' + n; }), rnd.size, function (k) { rnd.size = k; renderRandom(); });
    seg('rnd-diff', DIFFS.map(function (d) { return d[1]; }), DIFFS.map(function (d) { return d[0]; }).indexOf(rnd.diff), function (k) { rnd.diff = DIFFS[k][0]; renderRandom(); });
  }
  function startRandom() {
    var btn = $('rnd-go'), type = rnd.type, diff = rnd.diff, variant = null, n = INFO[type].sizes ? INFO[type].sizes[rnd.size] : E_SIZE[diff];
    btn.disabled = true; btn.textContent = 'Wird erzeugt …';
    setTimeout(function () {
      if (type === 'symbols') variant = rnd.variant < VARS.length ? VARS[rnd.variant].id : VARS[Math.floor(Math.random() * VARS.length)].id;
      var p = L.generate(type, { n: n, diff: diff, seed: Math.floor(Math.random() * 4294967296), variant: variant });
      btn.disabled = false; btn.textContent = 'Rätsel erzeugen';
      startGame(p, { mode: 'random', type: type, variant: variant, n: n, diff: diff });
    }, 30);
  }

  /* ---------- Spiel ---------- */
  function startGame(p, meta) {
    ctx = meta;
    $('win').hidden = true;
    $('game-title').textContent = meta.mode === 'level' ? 'Level ' + (meta.idx + 1) : 'Zufallsrätsel';
    $('game-sub').textContent = (p.variant ? vname(p.variant) + ' · ' : '') + sizeLabel(p) + ' · ' + DIFF_LABEL[p.diff];
    var isE = p.type === 'einstein';
    $('board').style.display = isE ? 'none' : ''; $('einstein').hidden = !isE; $('palette').hidden = isE;
    $('rules').textContent = L.types[p.type].rules(p);
    buildPalette(p);
    show('game');
    G.start(p, meta);
  }
  function buildPalette(p) {
    var t = L.types[p.type], html = '', v;
    for (v = 1; v <= t.valueCount(p); v++) {
      html += '<button class="pal" data-v="' + v + '" aria-label="' + R.label(p.type, v) + '">' +
        (p.type === 'numbers' ? v : '<svg viewBox="0 0 100 100" aria-hidden="true">' + R.glyph(p.type, v, 50, 50, 'given') + '</svg>') + '</button>';
    }
    html += '<button class="pal" data-v="0" aria-label="Feld leeren">⌫</button>';
    $('palette').innerHTML = html;
  }
  function redraw() {
    var v = G.view();
    if (!v) return;
    if (v.p.type === 'einstein') L.renderE.draw($('einstein'), v); else R.draw($('board'), v);
    $('msg').textContent = v.msg;
    $('act-undo').disabled = !v.canUndo || v.done;
    $('act-hint').disabled = v.done;
  }
  G.onChange = redraw;
  G.onTick = function (ms) { $('timer').textContent = fmt(ms); };
  G.onWin = function (r) {
    setTimeout(function () {
      $('win-time').textContent = fmt(r.ms);
      $('win-best').textContent = r.isBest ? 'Neue Bestzeit für ' + fullName(r.p.type, r.p.variant) + ' · ' + DIFF_LABEL[r.p.diff] + '!' : 'Bestzeit: ' + fmt(r.best);
      var isLevel = r.meta.mode === 'level', hasNext = isLevel && r.meta.idx + 1 < levelsOf(r.meta.type, r.meta.variant).length;
      $('win-next').hidden = !hasNext; $('win-again').hidden = isLevel;
      $('win-list').textContent = isLevel ? 'Zur Level-Reihe' : 'Andere Einstellungen';
      $('win').hidden = false;
    }, 450);
  };

  /* ---------- Ereignisse ---------- */
  document.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-go')); }); });
  $('btn-back').addEventListener('click', back);
  $('level-list').addEventListener('click', function (e) {
    var c = e.target.closest('[data-var]');
    if (c) { symV = c.getAttribute('data-var'); var y = window.scrollY; renderLevels(); window.scrollTo(0, y); return; }
    var b = e.target.closest('.lv'); if (!b) return;
    openLevel(b.getAttribute('data-t'), b.getAttribute('data-v'), +b.getAttribute('data-i'));
  });
  function openLevel(t, v, i) {
    var p = levelsOf(t, v)[i];
    startGame(p, { mode: 'level', type: t, variant: v || null, idx: i, diff: p.diff });
  }
  $('rnd-go').addEventListener('click', startRandom);
  $('board').addEventListener('click', function (e) { var g = e.target.closest('[data-i]'); if (g) G.tap(+g.getAttribute('data-i')); });
  $('einstein').addEventListener('click', function (e) {
    var c = e.target.closest('[data-i]'), b = e.target.closest('[data-blk]'), q = e.target.closest('[data-clue]');
    if (c) G.tap(+c.getAttribute('data-i')); else if (b) G.setBlock(+b.getAttribute('data-blk')); else if (q) G.toggleClue(+q.getAttribute('data-clue'));
  });
  $('palette').addEventListener('click', function (e) { var b = e.target.closest('.pal'); if (b) G.setValue(+b.getAttribute('data-v')); });
  $('act-undo').addEventListener('click', G.undo);
  $('act-hint').addEventListener('click', G.hint);
  $('act-restart').addEventListener('click', function () { if (confirm('Rätsel von vorn beginnen?')) G.restart(); });
  $('win-next').addEventListener('click', function () {
    openLevel(ctx.type, ctx.variant, ctx.idx + 1);
  });
  $('win-again').addEventListener('click', function () { $('win').hidden = true; startRandom(); });
  $('win-list').addEventListener('click', back);
  $('win-menu').addEventListener('click', function () { G.stop(); $('win').hidden = true; show('menu'); });

  function bindSetting(id, key, after) {
    $(id).addEventListener('change', function (e) { S.setSetting(key, e.target.checked); if (after) after(); });
  }
  bindSetting('set-dark', 'dark', applyTheme); bindSetting('set-sound', 'sound'); bindSetting('set-timer', 'timer'); bindSetting('set-errors', 'errors');
  $('set-reset').addEventListener('click', function () { if (confirm('Alle gelösten Level und Bestzeiten löschen?')) S.reset(); });

  document.addEventListener('visibilitychange', function () { if (document.hidden) G.pause(); else G.resume(); });
  document.addEventListener('keydown', function (e) {
    var st = G.state();
    if (cur !== 'game' || !st || !$('win').hidden) return;
    var k = e.key;
    if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'z') { G.undo(); e.preventDefault(); return; }
    if (k === 'ArrowUp') G.move(-1, 0); else if (k === 'ArrowDown') G.move(1, 0);
    else if (k === 'ArrowLeft') G.move(0, -1); else if (k === 'ArrowRight') G.move(0, 1);
    else if (k === 'Backspace' || k === 'Delete' || k === '0') G.setValue(0);
    else if (k === ' ' || k === 'Enter') { if (st.sel >= 0) G.tap(st.sel); }
    else if (k === 'h' || k === 'H') G.hint();
    else if (/^[1-9]$/.test(k)) { if (+k <= L.types[st.p.type].valueCount(st.p)) G.setValue(+k); }
    else return;
    e.preventDefault();
  });

  applyTheme();
  show('menu');
})();
