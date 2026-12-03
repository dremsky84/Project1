/* Symbol-Gitter mit fünf Varianten. Werte: 1 = Kreis, 2 = Quadrat, 3 = Dreieck (nur Variante "triangle").
   Grundregel aller Varianten: nie mehr als zwei gleiche Symbole in Reihe ("three").
   Weitere Regeln je Variante: count (Zählen), sign (=/×-Zeichen), dup (keine gleichen Zeilen/Spalten). */
(function (root) {
  'use strict';
  var L = root.L4M;
  var VARIANTS = [
    { id: 'counts', name: 'Randzahlen' }, { id: 'balanced', name: 'Ausgeglichen' }, { id: 'signs', name: 'Zeichen' },
    { id: 'hidden', name: 'Verdeckt' }, { id: 'triangle', name: 'Dreieck' }
  ];
  /* Reihenfolge = Regelstufen der Hinweis-Leiter (einfachste zuerst) */
  var RULES = {
    counts: ['three', 'count'], hidden: ['three', 'count'], triangle: ['three', 'count'],
    balanced: ['three', 'count', 'dup'], signs: ['three', 'sign', 'count', 'dup']
  };
  var T = { id: 'symbols', name: 'Symbol-Gitter', cycle: true, preferMask: 0, variants: VARIANTS, maxLevel: 1 };
  function V(p) { return p.variant || 'counts'; }
  function K(p) { return V(p) === 'triangle' ? 3 : 2; }
  T.variantName = function (id) { return VARIANTS.filter(function (x) { return x.id === (id || 'counts'); })[0].name; };
  T.maxLevelFor = function (p) { return RULES[V(p)].length - 1; };
  T.fullMask = function (p) { return K(p) === 3 ? 14 : 6; };
  T.valueCount = K;

  var REASON = {
    three: 'Drei gleiche Symbole nebeneinander sind verboten. Deshalb bleibt hier nur ein Symbol übrig.',
    sign: 'Das Zeichen zwischen den Feldern legt dieses Feld fest: „=“ heißt gleiches Symbol, „×“ heißt verschiedene Symbole.',
    dup: 'Zwei Zeilen oder zwei Spalten dürfen nicht gleich sein. Deshalb bleibt hier nur ein Symbol übrig.'
  };
  function countReason(v) {
    if (v === 'balanced' || v === 'signs') return 'In jeder Zeile und Spalte stehen gleich viele Kreise und Quadrate. Daraus folgt dieses Feld.';
    if (v === 'triangle') return 'Die Randzahlen für Kreise und Quadrate legen dieses Feld fest. Alle übrigen Felder sind Dreiecke.';
    return 'Die Randzahl dieser Zeile oder Spalte legt dieses Feld fest.';
  }
  T.reasonsFor = function (p) {
    var v = V(p);
    return RULES[v].map(function (r) { return r === 'count' ? countReason(v) : REASON[r]; });
  };
  T.rules = function (p) {
    var v = V(p), three = 'Nie mehr als zwei gleiche Symbole direkt nebeneinander.';
    if (v === 'balanced') return 'In jeder Zeile und jeder Spalte stehen gleich viele Kreise und Quadrate. ' + three + ' Keine zwei Zeilen und keine zwei Spalten sind gleich.';
    if (v === 'signs') return 'In jeder Zeile und Spalte stehen gleich viele Kreise und Quadrate. ' + three + ' Keine zwei Zeilen oder Spalten sind gleich. Ein „=“ zwischen zwei Feldern heißt gleiches Symbol, ein „×“ verschiedene Symbole.';
    if (v === 'hidden') return 'Die Zahlen am Rand zeigen, wie viele Kreise in der Zeile oder Spalte stehen. Ein Fragezeichen heißt: Diese Zahl ist unbekannt. ' + three;
    if (v === 'triangle') return 'Die Zahlen in Terrakotta zählen die Kreise, die in Grün die Quadrate in der Zeile oder Spalte. Alle übrigen Felder sind Dreiecke. ' + three;
    return 'Die Zahlen am Rand zeigen, wie viele Kreise in der Zeile oder Spalte stehen. ' + three;
  };
  T.label = function (v) { return v === 1 ? 'Kreis' : (v === 2 ? 'Quadrat' : 'Dreieck'); };

  var cache = {};
  function lines(n) {
    if (cache[n]) return cache[n];
    var rows = [], cols = [], r, c, k, trip = [], all;
    for (r = 0; r < n; r++) {
      var row = [], col = [];
      for (c = 0; c < n; c++) { row.push(r * n + c); col.push(c * n + r); }
      rows.push(row); cols.push(col);
    }
    all = rows.concat(cols);
    all.forEach(function (ln) { for (k = 0; k + 2 < n; k++) trip.push([ln[k], ln[k + 1], ln[k + 2]]); });
    return (cache[n] = { all: all, trip: trip });
  }

  /* Soll-Anzahl je Zeile/Spalte und Symbol; -1 = unbekannt */
  function targets(p) {
    var n = p.n, v = V(p), out = [], li, t, C, Q;
    for (li = 0; li < 2 * n; li++) {
      t = [0, -1, -1, -1];
      if (v === 'balanced' || v === 'signs') { t[1] = t[2] = n / 2; }
      else {
        C = li < n ? p.rowC[li] : p.colC[li - n];
        if (C !== null && C !== undefined) {
          t[1] = C;
          if (v === 'triangle') { Q = li < n ? p.rowQ[li] : p.colQ[li - n]; t[2] = Q; t[3] = n - C - Q; } else t[2] = n - C;
        }
      }
      out.push(t);
    }
    return out;
  }

  function single(m) { return m !== 0 && (m & (m - 1)) === 0; }

  /* Keine zwei gleichen Zeilen/Spalten. Rückgabe -1 Widerspruch, 0 nichts, 1 geändert. */
  function dupRule(n, dom, group) {
    var ch = 0, a, b, k, A, B, ok, U, dA, dB, need1, need2, x, y;
    for (a = 0; a < group.length; a++) {
      A = group[a]; ok = true;
      for (k = 0; k < n; k++) if (!single(dom[A[k]])) { ok = false; break; }
      if (!ok) continue;
      for (b = 0; b < group.length; b++) {
        if (a === b) continue;
        B = group[b]; U = []; ok = true;
        for (k = 0; k < n; k++) {
          dA = dom[A[k]]; dB = dom[B[k]];
          if (dB === dA) continue;
          if ((dB & dA) === 0) { ok = false; break; }
          U.push(k);
        }
        if (!ok) continue;
        if (U.length === 0) return -1;
        if (U.length === 1) {
          k = U[0]; dom[B[k]] &= ~dom[A[k]];
          if (!dom[B[k]]) return -1;
          ch = 1;
        } else if (U.length === 2) {
          need1 = n / 2; need2 = n / 2;
          for (k = 0; k < n; k++) { if (dom[B[k]] === 2) need1--; else if (dom[B[k]] === 4) need2--; }
          x = dom[A[U[0]]]; y = dom[A[U[1]]];
          if (need1 === 1 && need2 === 1 && x !== y) {
            dom[B[U[0]]] &= ~x; dom[B[U[1]]] &= ~y;
            if (!dom[B[U[0]]] || !dom[B[U[1]]]) return -1;
            ch = 1;
          }
        }
      }
    }
    return ch;
  }

  T.propagate = function (p, dom, level, once) {
    var n = p.n, N2 = n * n, I = lines(n), rules = RULES[V(p)], K_ = K(p), TG = targets(p), signs = p.signs || [];
    var useSign = rules.indexOf('sign') >= 0 && rules.indexOf('sign') <= level;
    var useCount = rules.indexOf('count') <= level;
    var useDup = rules.indexOf('dup') >= 0 && rules.indexOf('dup') <= level;
    var changed = true, i, t, k, x, y, z, tr, li, ln, v, bit, tgt, fixed, poss, m, q, a, b, r;
    while (changed) {
      changed = false;
      for (i = 0; i < N2; i++) if (dom[i] === 0) return false;
      for (t = 0; t < I.trip.length; t++) {
        tr = I.trip[t];
        for (k = 0; k < 3; k++) {
          x = tr[k]; y = tr[(k + 1) % 3]; z = tr[(k + 2) % 3];
          if ((dom[x] & (dom[x] - 1)) === 0 && dom[x] === dom[y] && (dom[z] & dom[x])) {
            dom[z] &= ~dom[x];
            if (!dom[z]) return false;
            changed = true;
          }
        }
      }
      if (useSign) {
        for (q = 0; q < signs.length; q++) {
          a = signs[q].a; b = signs[q].b;
          if (signs[q].e) {
            m = dom[a] & dom[b];
            if (!m) return false;
            if (m !== dom[a]) { dom[a] = m; changed = true; }
            if (m !== dom[b]) { dom[b] = m; changed = true; }
          } else {
            if (single(dom[a]) && (dom[b] & dom[a])) { dom[b] &= ~dom[a]; if (!dom[b]) return false; changed = true; }
            if (single(dom[b]) && (dom[a] & dom[b])) { dom[a] &= ~dom[b]; if (!dom[a]) return false; changed = true; }
          }
        }
      }
      if (useCount) {
        for (li = 0; li < 2 * n; li++) {
          ln = I.all[li];
          for (v = 1; v <= K_; v++) {
            tgt = TG[li][v];
            if (tgt < 0) continue;
            bit = 1 << v; fixed = 0; poss = 0;
            for (k = 0; k < n; k++) { m = dom[ln[k]]; if (m === bit) fixed++; if (m & bit) poss++; }
            if (fixed > tgt || poss < tgt) return false;
            if (poss > fixed) {
              if (fixed === tgt) {
                for (k = 0; k < n; k++) if ((dom[ln[k]] & bit) && dom[ln[k]] !== bit) { dom[ln[k]] &= ~bit; if (!dom[ln[k]]) return false; changed = true; }
              } else if (poss === tgt) {
                for (k = 0; k < n; k++) if ((dom[ln[k]] & bit) && dom[ln[k]] !== bit) { dom[ln[k]] = bit; changed = true; }
              }
            }
          }
        }
      }
      if (useDup) {
        r = dupRule(n, dom, I.all.slice(0, n)); if (r < 0) return false; if (r > 0) changed = true;
        r = dupRule(n, dom, I.all.slice(n)); if (r < 0) return false; if (r > 0) changed = true;
      }
      if (once) break;
    }
    return true;
  };

  /* ---------- Erzeugung ---------- */
  function fillNoThree(n, Kv, rng) {
    var g = new Array(n * n).fill(0);
    function rec(i) {
      if (i === n * n) return true;
      var r = (i / n) | 0, c = i % n, vals = [], x, v;
      for (v = 1; v <= Kv; v++) vals.push(v);
      rng.shuffle(vals);
      for (x = 0; x < vals.length; x++) {
        v = vals[x];
        if (c >= 2 && g[i - 1] === v && g[i - 2] === v) continue;
        if (r >= 2 && g[i - n] === v && g[i - 2 * n] === v) continue;
        g[i] = v;
        if (rec(i + 1)) return true;
      }
      g[i] = 0;
      return false;
    }
    rec(0);
    return g;
  }

  /* Ausgeglichen: je Zeile/Spalte n/2 Kreise, nie drei gleiche, keine zwei gleichen Zeilen/Spalten */
  function fillBalanced(n, rng) {
    var rows = [], half = n / 2;
    (function gen(i, row, c1) {
      if (i === n) { if (c1 === half) rows.push(row.slice()); return; }
      for (var v = 1; v <= 2; v++) {
        if (i >= 2 && row[i - 1] === v && row[i - 2] === v) continue;
        row[i] = v; gen(i + 1, row, c1 + (v === 1 ? 1 : 0));
      }
    })(0, [], 0);
    var g = [], c1s = new Array(n).fill(0), c2s = new Array(n).fill(0);
    function same(a, b) { for (var k = 0; k < n; k++) if (a[k] !== b[k]) return false; return true; }
    function rec(r) {
      var c, cand, x, row, ok, q;
      if (r === n) {
        for (c = 0; c < n; c++) for (q = c + 1; q < n; q++) {
          var eq = true;
          for (x = 0; x < n; x++) if (g[x][c] !== g[x][q]) { eq = false; break; }
          if (eq) return false;
        }
        return true;
      }
      cand = rng.shuffle(rows.slice());
      for (x = 0; x < cand.length; x++) {
        row = cand[x]; ok = true;
        for (q = 0; q < r && ok; q++) if (same(g[q], row)) ok = false;
        for (c = 0; c < n && ok; c++) {
          if (r >= 2 && g[r - 1][c] === row[c] && g[r - 2][c] === row[c]) ok = false;
          if (row[c] === 1 ? c1s[c] + 1 > half : c2s[c] + 1 > half) ok = false;
        }
        if (!ok) continue;
        for (c = 0; c < n; c++) { if (row[c] === 1) c1s[c]++; else c2s[c]++; }
        g[r] = row;
        if (rec(r + 1)) return true;
        for (c = 0; c < n; c++) { if (row[c] === 1) c1s[c]--; else c2s[c]--; }
      }
      return false;
    }
    rec(0);
    return [].concat.apply([], g);
  }

  var FRAC_G = { easy: 0.45, medium: 0.65, hard: 1 };   /* Anteil der Vorgaben, der gestrichen werden darf */
  var FRAC_S = { easy: 0.5, medium: 0.7, hard: 1 };     /* bei "Zeichen": Anteil aller Hinweise */
  var FRAC_H = { easy: 0.25, medium: 0.5, hard: 0.75 }; /* bei "Verdeckt": Anteil verdeckter Randzahlen */

  /* o: {n, diff, seed, variant}. Vorgaben (und Zeichen) streichen, solange ohne Raten lösbar. */
  T.generate = function (o) {
    var n = o.n, v = o.variant || 'counts', rng = L.makeRng(o.seed), i, k, r, c;
    var sol = (v === 'balanced' || v === 'signs') ? fillBalanced(n, rng) : fillNoThree(n, v === 'triangle' ? 3 : 2, rng);
    var p = { type: 'symbols', variant: v, n: n, diff: o.diff, givens: sol.slice(), solution: sol };
    if (v === 'counts' || v === 'hidden' || v === 'triangle') {
      p.rowC = []; p.colC = [];
      if (v === 'triangle') { p.rowQ = []; p.colQ = []; }
      for (r = 0; r < n; r++) { p.rowC.push(0); p.colC.push(0); if (v === 'triangle') { p.rowQ.push(0); p.colQ.push(0); } }
      for (r = 0; r < n; r++) for (c = 0; c < n; c++) {
        i = sol[r * n + c];
        if (i === 1) { p.rowC[r]++; p.colC[c]++; }
        if (i === 2 && v === 'triangle') { p.rowQ[r]++; p.colQ[c]++; }
      }
    }
    var order = [];
    for (i = 0; i < n * n; i++) order.push(i);
    var old, removed = 0, target;

    if (v === 'hidden') {
      var cnt = []; for (i = 0; i < 2 * n; i++) cnt.push(i);
      rng.shuffle(cnt);
      for (k = 0; k < Math.round(FRAC_H[o.diff] * 2 * n); k++) { if (cnt[k] < n) p.rowC[cnt[k]] = null; else p.colC[cnt[k] - n] = null; }
    }

    if (v === 'signs') {
      var all = [];
      for (r = 0; r < n; r++) for (c = 0; c < n; c++) {
        i = r * n + c;
        if (c < n - 1) all.push({ a: i, b: i + 1, e: sol[i] === sol[i + 1] });
        if (r < n - 1) all.push({ a: i, b: i + n, e: sol[i] === sol[i + n] });
      }
      var keep = all.map(function () { return true; });
      var rebuild = function () { p.signs = all.filter(function (_, q) { return keep[q]; }); };
      rebuild();
      var clues = [];
      for (i = 0; i < n * n; i++) clues.push({ g: i });
      for (k = 0; k < all.length; k++) clues.push({ q: k });
      rng.shuffle(clues);
      target = FRAC_S[o.diff] * clues.length;
      for (k = 0; k < clues.length && removed < target; k++) {
        if (clues[k].g !== undefined) {
          old = p.givens[clues[k].g]; p.givens[clues[k].g] = 0;
          if (L.solvedByPropagation(p)) removed++; else p.givens[clues[k].g] = old;
        } else {
          keep[clues[k].q] = false; rebuild();
          if (L.solvedByPropagation(p)) removed++; else { keep[clues[k].q] = true; rebuild(); }
        }
      }
      return p;
    }

    rng.shuffle(order);
    target = FRAC_G[o.diff] * n * n;
    for (k = 0; k < order.length && removed < target; k++) {
      i = order[k]; old = p.givens[i]; p.givens[i] = 0;
      if (L.solvedByPropagation(p)) removed++; else p.givens[i] = old;
    }
    return p;
  };

  L.register(T);
})(typeof window !== 'undefined' ? window : globalThis);
