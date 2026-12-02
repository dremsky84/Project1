/* Spielzustand: Eingaben, Rückgängig, Hinweis, Timer, Gewinnerkennung. Kein DOM-Zugriff. */
(function (root) {
  'use strict';
  var L = root.L4M, S = null;
  var G = L.game = { onChange: null, onTick: null, onWin: null };

  function now() { return Date.now(); }
  function change() { if (G.onChange) G.onChange(); }
  function tick() { if (G.onTick && S) G.onTick(G.elapsed()); }
  function type() { return L.types[S.p.type]; }
  function isGiven(i) { return S.p.givens[i] !== 0; }

  G.state = function () { return S; };
  G.elapsed = function () { return S ? S.acc + (S.t0 ? now() - S.t0 : 0) : 0; };

  G.start = function (p, meta) {
    G.stop();
    S = { p: p, meta: meta, entries: p.givens.slice(), sel: -1, blk: 0, struck: [], hist: [], hint: null, msg: '', acc: 0, t0: now(), done: false, timer: setInterval(tick, 250) };
    change(); tick();
  };
  G.stop = function () { if (S && S.timer) clearInterval(S.timer); S = null; };
  G.restart = function () {
    if (!S) return;
    var p = S.p, meta = S.meta;
    G.start(p, meta);
  };
  G.pause = function () { if (S && S.t0) { S.acc += now() - S.t0; S.t0 = null; } };
  G.resume = function () { if (S && !S.done && S.t0 === null) S.t0 = now(); };

  function place(i, v) {
    var p = S.p;
    S.hist.push({ i: i, from: S.entries[i] });
    S.entries[i] = v; S.hint = null; S.msg = '';
    if (v && L.isError(p, S.entries, i) && L.store.settings().errors) L.audio.play('bad'); else L.audio.play('tap');
    if (L.isSolved(p, S.entries)) finish();
    change();
  }

  function finish() {
    S.done = true; S.sel = -1;
    if (S.t0) { S.acc += now() - S.t0; S.t0 = null; }
    clearInterval(S.timer);
    var ms = S.acc, rec = L.store.recordWin(S.meta, S.p.diff, ms);
    L.audio.play('win');
    if (G.onWin) G.onWin({ ms: ms, isBest: rec.isBest, best: rec.best, meta: S.meta, p: S.p });
  }

  G.tap = function (i) {
    if (!S || S.done) return;
    var same = S.sel === i;
    S.sel = i;
    if (type().tapCycles) { if (!isGiven(i)) place(i, type().tapValue(S.p, S.entries, i)); else change(); return; }
    if (same && type().cycle && !isGiven(i)) place(i, (S.entries[i] + 1) % (type().valueCount(S.p) + 1));
    else change();
  };

  G.setValue = function (v) {
    if (!S || S.done || S.sel < 0 || isGiven(S.sel)) return;
    if (S.entries[S.sel] === v) v = 0;
    if (S.entries[S.sel] === v) return;
    place(S.sel, v);
  };

  G.undo = function () {
    if (!S || S.done || !S.hist.length) return;
    var h = S.hist.pop();
    S.entries[h.i] = h.from; S.sel = h.i; S.hint = null; S.msg = '';
    change();
  };

  G.setBlock = function (b) { if (S && !S.done) { S.blk = b; change(); } };
  G.toggleClue = function (c) { if (S) { S.struck[c] = !S.struck[c]; change(); } };

  G.move = function (dr, dc) {
    if (!S || S.done || type().noMove) return;
    var n = S.p.n, r, c;
    if (S.sel < 0) { S.sel = 0; change(); return; }
    r = Math.min(n - 1, Math.max(0, ((S.sel / n) | 0) + dr));
    c = Math.min(n - 1, Math.max(0, (S.sel % n) + dc));
    S.sel = r * n + c; change();
  };

  /* Erster Druck: Feld markieren und Regel nennen. Zweiter Druck auf denselben Hinweis: Wert nennen. */
  G.hint = function () {
    if (!S || S.done) return;
    var p = S.p, i, wrong = -1;
    for (i = 0; i < L.cellCount(p); i++) if (L.isError(p, S.entries, i)) { wrong = i; break; }
    if (wrong >= 0) {
      S.hint = { cell: wrong, reveal: false }; S.sel = wrong;
      if (type().cellBlock) S.blk = type().cellBlock(p, wrong);
      S.msg = 'Dieses Feld ist falsch. Korrigiere es zuerst.';
      L.audio.play('hint'); change(); return;
    }
    if (S.hint && S.hint.value && !S.hint.reveal) {
      S.hint.reveal = true;
      S.msg = 'Gesucht: ' + L.render.label(p.type, S.hint.value) + '. ' + S.hint.reason + where(S.hint.cell);
      change(); return;
    }
    var h = L.findHint(p, S.entries);
    if (!h) return;
    S.hint = { cell: h.cell, value: h.value, reason: h.reason, reveal: false };
    S.sel = h.cell;
    if (type().cellBlock) S.blk = type().cellBlock(p, h.cell);
    S.msg = h.reason + where(h.cell) + ' (Nochmal „Hinweis“ tippen verrät den Wert.)';
    L.audio.play('hint'); change();
  };

  function where(i) { return type().cellName ? ' Feld: ' + type().cellName(S.p, i) + '.' : ''; }

  G.view = function () {
    return S && { p: S.p, entries: S.entries, sel: S.sel, blk: S.blk, struck: S.struck, hint: S.hint ? S.hint.cell : -1, showErrors: L.store.settings().errors, msg: S.msg, done: S.done, canUndo: S.hist.length > 0 };
  };
})(typeof window !== 'undefined' ? window : globalThis);
