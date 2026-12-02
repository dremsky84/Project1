/* Zahlen-Gitter (Futoshiki): Zahlen 1..n je Zeile/Spalte einmal, dazu Ungleichheitszeichen. */
(function (root) {
  'use strict';
  var L = root.L4M, hi = L.highBit, lo = L.lowBit;
  var T = {
    id: 'numbers', name: 'Zahlen-Gitter', maxLevel: 2, cycle: false, preferMask: 0,
    reasons: [
      'Alle anderen Zahlen stehen schon in der Zeile oder Spalte dieses Feldes.',
      'In einer Zeile oder Spalte kann eine bestimmte Zahl nur noch in diesem Feld stehen.',
      'Die Ungleichheitszeichen lassen für dieses Feld nur eine Zahl zu.'
    ]
  };
  T.fullMask = function (p) { return (1 << (p.n + 1)) - 2; };
  T.valueCount = function (p) { return p.n; };
  T.rules = function (p) {
    return 'Jede Zahl von 1 bis ' + p.n + ' steht in jeder Zeile und Spalte genau einmal. Die Spitze eines Zeichens zeigt auf die kleinere Zahl.';
  };

  T.propagate = function (p, dom, level, once) {
    var n = p.n, N2 = n * n, changed = true, i, j, k, m, r, c, u, v, bit, cnt, last, q, a, b;
    while (changed) {
      changed = false;
      for (i = 0; i < N2; i++) {
        m = dom[i];
        if (m === 0) return false;
        if ((m & (m - 1)) === 0) {
          r = (i / n) | 0; c = i % n;
          for (k = 0; k < n; k++) {
            j = r * n + k;
            if (j !== i && (dom[j] & m)) { dom[j] &= ~m; if (!dom[j]) return false; changed = true; }
            j = k * n + c;
            if (j !== i && (dom[j] & m)) { dom[j] &= ~m; if (!dom[j]) return false; changed = true; }
          }
        }
      }
      if (level >= 1) {
        for (u = 0; u < 2 * n; u++) {
          for (v = 1; v <= n; v++) {
            bit = 1 << v; cnt = 0; last = -1;
            for (k = 0; k < n; k++) {
              j = u < n ? u * n + k : k * n + (u - n);
              if (dom[j] & bit) { cnt++; last = j; }
            }
            if (cnt === 0) return false;
            if (cnt === 1 && dom[last] !== bit) { dom[last] = bit; changed = true; }
          }
        }
      }
      if (level >= 2) {
        for (q = 0; q < p.ineq.length; q++) {
          a = p.ineq[q][0]; b = p.ineq[q][1]; /* Wert a < Wert b */
          if (!dom[a] || !dom[b]) return false;
          m = dom[a] & ((1 << hi(dom[b])) - 1);
          if (m !== dom[a]) { dom[a] = m; changed = true; }
          if (!dom[a]) return false;
          m = dom[b] & ~((2 << lo(dom[a])) - 1);
          if (m !== dom[b]) { dom[b] = m; changed = true; }
          if (!dom[b]) return false;
        }
      }
      if (once) break;
    }
    return true;
  };

  function latin(n, rng) {
    var g = new Array(n * n).fill(0);
    function rec(i) {
      if (i === n * n) return true;
      var r = (i / n) | 0, c = i % n, vals = [], v, k, ok;
      for (v = 1; v <= n; v++) vals.push(v);
      rng.shuffle(vals);
      for (var x = 0; x < vals.length; x++) {
        v = vals[x]; ok = true;
        for (k = 0; k < c; k++) if (g[r * n + k] === v) { ok = false; break; }
        if (ok) for (k = 0; k < r; k++) if (g[k * n + c] === v) { ok = false; break; }
        if (!ok) continue;
        g[i] = v;
        if (rec(i + 1)) return true;
      }
      g[i] = 0;
      return false;
    }
    rec(0);
    return g;
  }

  /* o: {n, diff, seed}. Alle Hinweise vorgeben, dann zufällig streichen, solange ohne Raten lösbar. */
  T.generate = function (o) {
    var n = o.n, rng = L.makeRng(o.seed), sol = latin(n, rng), all = [], i, r, c, k;
    for (r = 0; r < n; r++) for (c = 0; c < n; c++) {
      i = r * n + c;
      if (c < n - 1) all.push(sol[i] < sol[i + 1] ? [i, i + 1] : [i + 1, i]);
      if (r < n - 1) all.push(sol[i] < sol[i + n] ? [i, i + n] : [i + n, i]);
    }
    var keep = all.map(function () { return true; });
    var p = { type: 'numbers', n: n, diff: o.diff, givens: sol.slice(), ineq: all.slice(), solution: sol };
    function rebuild() { p.ineq = all.filter(function (_, q) { return keep[q]; }); }
    var clues = [];
    for (i = 0; i < n * n; i++) clues.push({ g: i });
    for (k = 0; k < all.length; k++) clues.push({ q: k });
    rng.shuffle(clues);
    var target = { easy: 0.5, medium: 0.7, hard: 1 }[o.diff] * clues.length, removed = 0, cl, old;
    for (k = 0; k < clues.length && removed < target; k++) {
      cl = clues[k];
      if (cl.g !== undefined) {
        old = p.givens[cl.g]; p.givens[cl.g] = 0;
        if (L.solvedByPropagation(p)) removed++; else p.givens[cl.g] = old;
      } else {
        keep[cl.q] = false; rebuild();
        if (L.solvedByPropagation(p)) removed++; else { keep[cl.q] = true; rebuild(); }
      }
    }
    return p;
  };

  L.register(T);
})(typeof window !== 'undefined' ? window : globalThis);
