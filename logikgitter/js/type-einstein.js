/* Einsteinrätsel: n Häuser, k = n Kategorien (Kategorie 0 = Hausposition).
   Zuordnungsgitter aus Blöcken je Kategorienpaar. Feldwerte: 1 = Kreuz (gehört nicht zusammen), 2 = Häkchen (gehört zusammen). */
(function (root) {
  'use strict';
  var L = root.L4M, YES = 4, NO = 2;
  var T = {
    id: 'einstein', name: 'Einsteinrätsel', maxLevel: 2, cycle: true, tapCycles: true, noMove: true, preferMask: YES,
    reasons: [
      'In dieser Zeile oder Spalte ist nur noch ein Feld frei, oder ein Häkchen schließt die anderen aus.',
      'Aus zwei Feldern in anderen Blöcken folgt dieses Feld: Wenn A zu B und B zu C gehört, gehört auch A zu C.',
      'Ein Hinweis liefert hier den nächsten Schritt.'
    ]
  };
  T.fullMask = function () { return 6; };
  T.valueCount = function () { return 2; };
  T.cellCount = function (p) { return (p.k * (p.k - 1) / 2) * p.n * p.n; };
  T.rules = function () {
    return 'Jedes Haus hat aus jeder Kategorie genau eine Eigenschaft, keine kommt zweimal vor. Tippe ein Feld: Kreuz heißt „gehört nicht zusammen“, Häkchen heißt „gehört zusammen“. Ein Häkchen setzt in seiner Zeile und Spalte automatisch helle Kreuze.';
  };
  T.label = function (v) { return v === 2 ? 'Häkchen' : 'Kreuz'; };

  /* ---------- Struktur je (n, k) ---------- */
  var cache = {};
  function info(n, k) {
    var key = n + 'x' + k, I = cache[key];
    if (I) return I;
    var off = [], cnt = 0, a, b, c, i, j, l, units = [], tri = [], blocks = [], u;
    for (a = 0; a < k; a++) off.push([]);
    for (a = 0; a < k - 1; a++) for (b = a + 1; b < k; b++) { off[a][b] = cnt; blocks.push([a, b]); cnt += n * n; }
    function cell(a, i, b, j) { return a < b ? off[a][b] + i * n + j : off[b][a] + j * n + i; }
    for (a = 0; a < k - 1; a++) for (b = a + 1; b < k; b++) {
      for (i = 0; i < n; i++) { u = []; for (j = 0; j < n; j++) u.push(off[a][b] + i * n + j); units.push(u); }
      for (j = 0; j < n; j++) { u = []; for (i = 0; i < n; i++) u.push(off[a][b] + i * n + j); units.push(u); }
    }
    for (a = 0; a < k - 2; a++) for (b = a + 1; b < k - 1; b++) for (c = b + 1; c < k; c++)
      for (i = 0; i < n; i++) for (j = 0; j < n; j++) for (l = 0; l < n; l++)
        tri.push(cell(a, i, b, j), cell(b, j, c, l), cell(a, i, c, l));
    I = { n: n, k: k, off: off, cell: cell, units: units, tri: tri, blocks: blocks, total: cnt };
    cache[key] = I;
    return I;
  }
  T.blocks = function (p) { return info(p.n, p.k).blocks; };
  T.cellBlock = function (p, i) { return Math.floor(i / (p.n * p.n)); };
  T.cellName = function (p, i) {
    var nn = p.n * p.n, bl = info(p.n, p.k).blocks[Math.floor(i / nn)], r = Math.floor((i % nn) / p.n), c = i % p.n;
    function nm(ci, it) { return (ci === 0 ? '' : p.cats[ci].name + ' ') + p.cats[ci].items[it].lab; }
    return nm(bl[0], r) + ' und ' + nm(bl[1], c);
  };
  /* Helles Auto-Kreuz: ein Häkchen in Zeile oder Spalte desselben Blocks (nur wenn das Feld selbst leer ist). */
  T.autoX = function (p, entries, i) {
    if (entries[i] !== 0) return false;
    var n = p.n, nn = n * n, base = Math.floor(i / nn) * nn, r = Math.floor((i - base) / n), c = (i - base) % n, t;
    for (t = 0; t < n; t++) {
      if (t !== c && entries[base + r * n + t] === 2) return true;
      if (t !== r && entries[base + t * n + c] === 2) return true;
    }
    return false;
  };
  T.skipCell = function (p, entries, i) { return T.autoX(p, entries, i); };
  T.tapValue = function (p, entries, i) {
    var cur = T.autoX(p, entries, i) ? 1 : entries[i];
    return cur === 0 ? 1 : (cur === 1 ? 2 : 0);
  };
  /* Gelöst: nichts Falsches und alle Häkchen der Blöcke mit der Hausposition gesetzt. */
  T.isSolved = function (p, entries) {
    var i, nn = p.n * p.n, posCells = (p.k - 1) * nn;
    for (i = 0; i < entries.length; i++) if (entries[i] !== 0 && entries[i] !== p.solution[i]) return false;
    for (i = 0; i < posCells; i++) if (p.solution[i] === 2 && entries[i] !== 2) return false;
    return true;
  };

  /* ---------- Hinweise als Regeln ---------- */
  /* Rückgabe: -1 Widerspruch, 0 keine Änderung, 1 geändert */
  function applyClue(I, dom, c) {
    var n = I.n, ch = 0, h, j, x, x1, x2, A, B, cat, pc;
    function pos(ct, it, hh) { return I.cell(0, hh, ct, it); }
    function can(ct, it, hh) { return (dom[pos(ct, it, hh)] & YES) !== 0; }
    function force(idx) { if (dom[idx] !== YES) { dom[idx] &= YES; if (!dom[idx]) return false; ch = 1; } return true; }
    function drop(idx) { if (dom[idx] & YES) { dom[idx] &= ~YES; if (!dom[idx]) return false; ch = 1; } return true; }
    function any(ct, it, from, to) { for (var t = from; t <= to; t++) if (can(ct, it, t)) return true; return false; }
    A = c.a; B = c.b;
    switch (c.t) {
      case 'same': if (!force(I.cell(A[0], A[1], B[0], B[1]))) return -1; break;
      case 'at': if (!force(pos(A[0], A[1], c.h))) return -1; break;
      case 'next':
        for (h = 0; h < n; h++) {
          if (can(A[0], A[1], h) && !any(B[0], B[1], h - 1, h - 1) && !any(B[0], B[1], h + 1, h + 1) && !drop(pos(A[0], A[1], h))) return -1;
          if (can(B[0], B[1], h) && !any(A[0], A[1], h - 1, h - 1) && !any(A[0], A[1], h + 1, h + 1) && !drop(pos(B[0], B[1], h))) return -1;
        }
        break;
      case 'left1': /* A steht direkt links von B */
        for (h = 0; h < n; h++) {
          if (can(A[0], A[1], h) && !(h + 1 < n && can(B[0], B[1], h + 1)) && !drop(pos(A[0], A[1], h))) return -1;
          if (can(B[0], B[1], h) && !(h > 0 && can(A[0], A[1], h - 1)) && !drop(pos(B[0], B[1], h))) return -1;
        }
        break;
      case 'left': /* A steht irgendwo links von B */
        for (h = 0; h < n; h++) {
          if (can(A[0], A[1], h) && !any(B[0], B[1], h + 1, n - 1) && !drop(pos(A[0], A[1], h))) return -1;
          if (can(B[0], B[1], h) && !any(A[0], A[1], 0, h - 1) && !drop(pos(B[0], B[1], h))) return -1;
        }
        break;
      case 'either':
        for (j = 0; j < n; j++) if (j !== c.js[0] && j !== c.js[1] && !drop(I.cell(A[0], A[1], c.c2, j))) return -1;
        x1 = I.cell(A[0], A[1], c.c2, c.js[0]); x2 = I.cell(A[0], A[1], c.c2, c.js[1]);
        if (dom[x1] === NO && !force(x2)) return -1;
        if (dom[x2] === NO && !force(x1)) return -1;
        break;
    }
    return ch;
  }

  /* Ebenen: 0 = Zeile/Spalte je Block, 1 = + Übertragung zwischen Blöcken, 2 = + Hinweise */
  T.propagate = function (p, dom, level, once) {
    var I = info(p.n, p.k), n = p.n, U = I.units, TR = I.tri, changed = true, u, q, k, m, ycnt, cand, last, x, y, z, sx, sy, sz, yes, no, unk, ci, r;
    function st(d) { return d === YES ? 2 : (d === NO ? 1 : 0); }
    while (changed) {
      changed = false;
      for (u = 0; u < U.length; u++) {
        q = U[u]; ycnt = 0; cand = 0; last = -1;
        for (k = 0; k < n; k++) {
          m = dom[q[k]];
          if (m === 0) return false;
          if (m === YES) ycnt++;
          if (m & YES) { cand++; last = q[k]; }
        }
        if (ycnt > 1 || cand === 0) return false;
        if (ycnt === 1) {
          for (k = 0; k < n; k++) if (dom[q[k]] !== YES && (dom[q[k]] & YES)) { dom[q[k]] &= ~YES; changed = true; }
        } else if (cand === 1) { dom[last] = YES; changed = true; }
      }
      if (level >= 1) {
        for (q = 0; q < TR.length; q += 3) {
          x = TR[q]; y = TR[q + 1]; z = TR[q + 2];
          sx = st(dom[x]); sy = st(dom[y]); sz = st(dom[z]);
          yes = (sx === 2) + (sy === 2) + (sz === 2); no = (sx === 1) + (sy === 1) + (sz === 1); unk = 3 - yes - no;
          if (yes === 2) {
            if (no === 1) return false;
            if (unk === 1) { m = sx === 0 ? x : (sy === 0 ? y : z); dom[m] = YES; changed = true; }
          } else if (yes === 1 && no === 1 && unk === 1) {
            m = sx === 0 ? x : (sy === 0 ? y : z); dom[m] = NO; changed = true;
          }
        }
      }
      if (level >= 2) {
        for (ci = 0; ci < p.clues.length; ci++) {
          r = applyClue(I, dom, p.clues[ci]);
          if (r < 0) return false;
          if (r > 0) changed = true;
        }
      }
      if (once) break;
    }
    return true;
  };

  /* Hinweis-Leiter, Stufe 2: Welcher einzelne Hinweis bringt den nächsten Schritt? */
  T.hintWithClues = function (p, good, entries, once, wantMask) {
    var base = L.initDomains(p, good), I = info(p.n, p.k), N = base.length, c, d, i;
    if (!T.propagate(p, base, 1, false)) return null;
    for (c = 0; c < p.clues.length; c++) {
      d = base.slice();
      if (applyClue(I, d, p.clues[c]) < 0) continue;
      if (!T.propagate(p, d, 1, !once ? false : true)) continue;
      for (i = 0; i < N; i++) {
        if (entries[i] === 0 && !T.autoX(p, entries, i) && L.isSingle(d[i]) && !L.isSingle(base[i]) && (!wantMask || d[i] === wantMask)) {
          return { cell: i, value: L.lowBit(d[i]), level: 2, clue: c, reason: 'Hinweis ' + (c + 1) + ' liefert hier den nächsten Schritt.' };
        }
      }
    }
    return null;
  };

  /* ---------- Texte ---------- */
  function R_(it) { return it.o + ' ' + it.v; }
  function S_(it) { return 'Wer ' + R_(it); }
  function P_(it) { return it.v + ' ' + it.o; }
  function ord(h, n) {
    if (h === 0) return 'ersten';
    if (h === n - 1) return 'letzten';
    if (n % 2 === 1 && h === (n - 1) / 2) return 'mittleren';
    return ['', 'zweiten', 'dritten', 'vierten'][h];
  }
  function clueText(cats, n, c) {
    var A = cats[c.a[0]].items[c.a[1]], B = c.b ? cats[c.b[0]].items[c.b[1]] : null, X, Y;
    switch (c.t) {
      case 'same': return c.rev ? S_(B) + ', ' + P_(A) + '.' : S_(A) + ', ' + P_(B) + '.';
      case 'at': return S_(A) + ', wohnt im ' + ord(c.h, n) + ' Haus.';
      case 'next': return c.rev ? S_(B) + ', wohnt neben dem, der ' + R_(A) + '.' : S_(A) + ', wohnt neben dem, der ' + R_(B) + '.';
      case 'left1': return c.rev ? S_(B) + ', wohnt direkt rechts von dem, der ' + R_(A) + '.' : S_(A) + ', wohnt direkt links von dem, der ' + R_(B) + '.';
      case 'left': return c.rev ? S_(B) + ', wohnt irgendwo rechts von dem, der ' + R_(A) + '.' : S_(A) + ', wohnt irgendwo links von dem, der ' + R_(B) + '.';
      default:
        X = cats[c.c2].items[c.js[0]]; Y = cats[c.c2].items[c.js[1]];
        return S_(A) + ', ' + X.v + ' entweder ' + X.o + ' oder ' + Y.o + '.';
    }
  }

  var CFG = {
    easy:   { types: ['same', 'at'], need: [['same'], ['at']] },
    medium: { types: ['same', 'at', 'next', 'left1'], need: [['same'], ['at'], ['next', 'left1']] },
    hard:   { types: ['same', 'at', 'next', 'left1', 'left', 'either'], need: [['same'], ['at'], ['next', 'left1'], ['left'], ['either']] }
  };

  /* o: {n, diff, seed}. Lösung würfeln, wahre Hinweise sammeln, so lange ergänzen bis ohne Raten lösbar,
     dann Hinweise streichen, solange es lösbar bleibt (Pflicht-Hinweisarten der Stufe bleiben erhalten). */
  T.generate = function (o) {
    var n = o.n, k = n, cfg = CFG[o.diff], attempt;
    for (attempt = 0; attempt < 20; attempt++) {
      var p = build(n, k, cfg, o.diff, o.seed + attempt * 7919);
      if (p) return p;
    }
    throw new Error('Einsteinrätsel konnte nicht erzeugt werden');
  };

  function build(n, k, cfg, diff, seed) {
    var rng = L.makeRng(seed), W = L.words, order = [], i, c, h, j, a, b;
    for (i = 0; i < W.length; i++) order.push(i);
    rng.shuffle(order);
    var cats = [{ name: 'Haus', items: [] }], itemAt = [null], hpos = [null];
    var posItems = [];
    for (h = 0; h < n; h++) cats[0].items.push({ lab: 'Haus ' + (h + 1) });
    for (c = 1; c < k; c++) {
      var w = W[order[c - 1]], pick = [];
      for (i = 0; i < w.items.length; i++) pick.push(i);
      rng.shuffle(pick);
      var items = pick.slice(0, n).map(function (x) { return w.items[x]; });
      cats.push({ name: w.name, house: !!w.house, uniform: w.uniform, items: items });
      var perm = []; for (h = 0; h < n; h++) perm.push(h);
      rng.shuffle(perm);
      itemAt[c] = perm; /* Haus h → Eintrag perm[h] */
      hpos[c] = []; for (h = 0; h < n; h++) hpos[c][perm[h]] = h;
    }
    hpos[0] = []; for (h = 0; h < n; h++) hpos[0][h] = h;

    /* Lösung als Feldwerte */
    var I = info(n, k), sol = new Array(I.total).fill(1);
    I.blocks.forEach(function (bl, bi) {
      for (i = 0; i < n; i++) for (j = 0; j < n; j++) if (hpos[bl[0]][i] === hpos[bl[1]][j]) sol[bi * n * n + i * n + j] = 2;
    });

    /* wahre Hinweise */
    var cands = [], ok = {}, t;
    cfg.types.forEach(function (x) { ok[x] = true; });
    function add(cl) { if (ok[cl.t]) cands.push(cl); }
    var c1, c2, i1, i2, hA, hB, T_, o2;
    for (c1 = 1; c1 < k; c1++) {
      for (h = 0; h < n; h++) {
        if (c1 + 1 < k) for (c2 = c1 + 1; c2 < k; c2++) add({ t: 'same', a: [c1, itemAt[c1][h]], b: [c2, itemAt[c2][h]], rev: rng.next() < 0.5 });
        if (!cats[c1].house) add({ t: 'at', a: [c1, itemAt[c1][h]], h: h });
      }
      for (i1 = 0; i1 < n; i1++) {
        for (c2 = c1 + 1; c2 < k; c2++) for (i2 = 0; i2 < n; i2++) {
          hA = hpos[c1][i1]; hB = hpos[c2][i2];
          if (Math.abs(hA - hB) === 1) add({ t: 'next', a: [c1, i1], b: [c2, i2], rev: rng.next() < 0.5 });
          if (hB === hA + 1) add({ t: 'left1', a: [c1, i1], b: [c2, i2], rev: rng.next() < 0.5 });
          if (hA === hB + 1) add({ t: 'left1', a: [c2, i2], b: [c1, i1], rev: rng.next() < 0.5 });
          if (hA < hB) add({ t: 'left', a: [c1, i1], b: [c2, i2], rev: rng.next() < 0.5 });
          if (hA > hB) add({ t: 'left', a: [c2, i2], b: [c1, i1], rev: rng.next() < 0.5 });
        }
        for (c2 = 1; c2 < k; c2++) {
          if (c2 === c1 || !cats[c2].uniform) continue;
          T_ = itemAt[c2][hpos[c1][i1]];
          for (o2 = 0; o2 < n; o2++) if (o2 !== T_) add({ t: 'either', a: [c1, i1], c2: c2, js: rng.shuffle([T_, o2]) });
        }
      }
    }
    rng.shuffle(cands);

    var p = { type: 'einstein', n: n, k: k, diff: diff, cats: cats, clues: [], givens: new Array(I.total).fill(0), solution: sol };
    function solvable() {
      var dom = L.initDomains(p), q;
      if (!T.propagate(p, dom, 2, false)) return false;
      for (q = 0; q < dom.length; q++) if (!L.isSingle(dom[q])) return false;
      return true;
    }
    var picked = [];
    cfg.need.forEach(function (grp) {
      for (var q = 0; q < cands.length; q++) if (grp.indexOf(cands[q].t) >= 0 && picked.indexOf(cands[q]) < 0) { picked.push(cands[q]); break; }
    });
    p.clues = picked.slice();
    var idx = 0;
    while (!solvable()) {
      if (idx >= cands.length) return null;
      if (p.clues.indexOf(cands[idx]) < 0) p.clues.push(cands[idx]);
      idx++;
    }
    function needOk(list) {
      return cfg.need.every(function (grp) { return list.some(function (cl) { return grp.indexOf(cl.t) >= 0; }); });
    }
    var tryOrder = rng.shuffle(p.clues.slice()), q, rest;
    for (q = 0; q < tryOrder.length; q++) {
      rest = p.clues.filter(function (cl) { return cl !== tryOrder[q]; });
      if (!needOk(rest)) continue;
      var keep = p.clues; p.clues = rest;
      if (!solvable()) p.clues = keep;
    }
    rng.shuffle(p.clues);
    p.clues.forEach(function (cl) { cl.text = clueText(cats, n, cl); delete cl.rev; });
    return p;
  }

  L.register(T);
})(typeof window !== 'undefined' ? window : globalThis);
