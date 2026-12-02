/* Symbol-Gitter: Kreis (1) oder Quadrat (2) je Feld.
   Randzahlen = Anzahl der Kreise je Zeile/Spalte. Nie drei gleiche Symbole in Reihe. */
(function (root) {
  'use strict';
  var L = root.L4M;
  var T = {
    id: 'symbols', name: 'Symbol-Gitter', maxLevel: 1, cycle: true, preferMask: 0,
    reasons: [
      'Drei gleiche Symbole nebeneinander sind verboten. Deshalb bleibt hier nur ein Symbol übrig.',
      'Die Randzahl dieser Zeile oder Spalte legt dieses Feld fest.'
    ]
  };
  T.fullMask = function () { return 6; }; /* Bits 1 (Kreis) und 2 (Quadrat) */
  T.valueCount = function () { return 2; };
  T.rules = function () {
    return 'Die Zahlen am Rand zeigen, wie viele Kreise in der Zeile oder Spalte stehen. Nie mehr als zwei gleiche Symbole direkt nebeneinander.';
  };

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

  T.propagate = function (p, dom, level, once) {
    var n = p.n, N2 = n * n, I = lines(n), changed = true, i, t, k, x, y, z, tr, li, ln, target, fixed, poss, m;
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
      if (level >= 1) {
        for (li = 0; li < 2 * n; li++) {
          ln = I.all[li];
          target = li < n ? p.rowC[li] : p.colC[li - n];
          fixed = 0; poss = 0;
          for (k = 0; k < n; k++) { m = dom[ln[k]]; if (m === 2) fixed++; if (m & 2) poss++; }
          if (fixed > target || poss < target) return false;
          if (poss > fixed) {
            if (fixed === target) {
              for (k = 0; k < n; k++) if (dom[ln[k]] === 6) { dom[ln[k]] = 4; changed = true; }
            } else if (poss === target) {
              for (k = 0; k < n; k++) if (dom[ln[k]] === 6) { dom[ln[k]] = 2; changed = true; }
            }
          }
        }
      }
      if (once) break;
    }
    return true;
  };

  function fill(n, rng) {
    var g = new Array(n * n).fill(0);
    function rec(i) {
      if (i === n * n) return true;
      var r = (i / n) | 0, c = i % n, vals = rng.shuffle([1, 2]), x, v;
      for (x = 0; x < 2; x++) {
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

  /* o: {n, diff, seed}. Randzahlen bleiben immer; Vorgaben werden gestrichen, solange ohne Raten lösbar. */
  T.generate = function (o) {
    var n = o.n, rng = L.makeRng(o.seed), sol = fill(n, rng), r, c, i, k;
    var rowC = [], colC = [];
    for (r = 0; r < n; r++) { rowC.push(0); colC.push(0); }
    for (r = 0; r < n; r++) for (c = 0; c < n; c++) if (sol[r * n + c] === 1) { rowC[r]++; colC[c]++; }
    var p = { type: 'symbols', n: n, diff: o.diff, givens: sol.slice(), rowC: rowC, colC: colC, solution: sol };
    var order = [];
    for (i = 0; i < n * n; i++) order.push(i);
    rng.shuffle(order);
    var target = { easy: 0.45, medium: 0.65, hard: 1 }[o.diff] * n * n, removed = 0, old;
    for (k = 0; k < order.length && removed < target; k++) {
      i = order[k]; old = p.givens[i]; p.givens[i] = 0;
      if (L.solvedByPropagation(p)) removed++; else p.givens[i] = old;
    }
    return p;
  };

  L.register(T);
})(typeof window !== 'undefined' ? window : globalThis);
