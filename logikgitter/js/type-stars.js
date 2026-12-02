/* Bereichs-Gitter: In jeder Zeile, Spalte und Zone genau ein Stern; Sterne berühren sich nicht.
   Feldwerte: 1 = kein Stern, 2 = Stern. */
(function (root) {
  'use strict';
  var L = root.L4M;
  var STAR = 4, NO = 2;
  var T = {
    id: 'stars', name: 'Bereichs-Gitter', maxLevel: 2, cycle: true, preferMask: STAR,
    reasons: [
      'Rund um die schon gesetzten Sterne bleibt hier nur noch eine Möglichkeit.',
      'In einer Zeile, Spalte oder Zone passt der Stern nur noch in dieses Feld.',
      'Mehrere Zonen, Zeilen oder Spalten teilen sich dieselben Felder. Daraus folgt dieses Feld.'
    ]
  };
  T.fullMask = function () { return 6; };
  T.valueCount = function () { return 2; };
  T.rules = function () {
    return 'In jeder Zeile, jeder Spalte und jeder farbigen Zone steht genau ein Stern. Sterne berühren sich nie, auch nicht diagonal. Mit dem Punkt markierst du Felder ohne Stern.';
  };

  var cache = new WeakMap();
  function info(p) {
    var I = cache.get(p);
    if (I) return I;
    var n = p.n, cells = [[], [], []], unitOf = [[], [], []], nb = [], f, u, i, r, c, dr, dc;
    for (f = 0; f < 3; f++) for (u = 0; u < n; u++) cells[f].push([]);
    for (i = 0; i < n * n; i++) {
      r = (i / n) | 0; c = i % n;
      unitOf[0][i] = r; unitOf[1][i] = c; unitOf[2][i] = p.regions[i];
      cells[0][r].push(i); cells[1][c].push(i); cells[2][p.regions[i]].push(i);
      nb[i] = [];
      for (dr = -1; dr <= 1; dr++) for (dc = -1; dc <= 1; dc++) {
        if ((dr || dc) && r + dr >= 0 && r + dr < n && c + dc >= 0 && c + dc < n) nb[i].push((r + dr) * n + c + dc);
      }
    }
    I = { cells: cells, unitOf: unitOf, nb: nb };
    cache.set(p, I);
    return I;
  }

  /* Wenn k Einheiten der Art A ihre Sterne nur in k Einheiten der Art B haben können,
     dürfen in diesen B-Einheiten keine anderen Felder einen Stern tragen. */
  function pigeon(I, dom, n) {
    var changed = 0, A, B, u, S, b, k, j, m, un, sz, uc, cells, touch;
    for (A = 0; A < 3; A++) for (B = 0; B < 3; B++) {
      if (A === B) continue;
      touch = [];
      for (u = 0; u < n; u++) {
        m = 0; cells = I.cells[A][u];
        for (k = 0; k < cells.length; k++) if (dom[cells[k]] & STAR) m |= 1 << I.unitOf[B][cells[k]];
        touch.push(m);
      }
      for (S = 1; S < (1 << n); S++) {
        un = 0; sz = 0;
        for (u = 0; u < n; u++) if ((S >> u) & 1) { un |= touch[u]; sz++; }
        uc = L.popcount(un);
        if (uc < sz) return -1;
        if (uc === sz) {
          for (b = 0; b < n; b++) {
            if (!((un >> b) & 1)) continue;
            cells = I.cells[B][b];
            for (k = 0; k < cells.length; k++) {
              j = cells[k];
              if (!((S >> I.unitOf[A][j]) & 1) && (dom[j] & STAR)) {
                dom[j] &= ~STAR;
                if (!dom[j]) return -1;
                changed = 1;
              }
            }
          }
        }
      }
    }
    return changed;
  }

  T.propagate = function (p, dom, level, once) {
    var I = info(p), n = p.n, N2 = n * n, changed = true, i, j, k, f, u, cells, cnt, last, res;
    while (changed) {
      changed = false;
      for (i = 0; i < N2; i++) {
        if (dom[i] === 0) return false;
        if (dom[i] !== STAR) continue;
        for (k = 0; k < I.nb[i].length; k++) {
          j = I.nb[i][k];
          if (dom[j] & STAR) { dom[j] &= ~STAR; if (!dom[j]) return false; changed = true; }
        }
        for (f = 0; f < 3; f++) {
          cells = I.cells[f][I.unitOf[f][i]];
          for (k = 0; k < cells.length; k++) {
            j = cells[k];
            if (j !== i && (dom[j] & STAR)) { dom[j] &= ~STAR; if (!dom[j]) return false; changed = true; }
          }
        }
      }
      if (level >= 1) {
        for (f = 0; f < 3; f++) for (u = 0; u < n; u++) {
          cells = I.cells[f][u]; cnt = 0; last = -1;
          for (k = 0; k < cells.length; k++) if (dom[cells[k]] & STAR) { cnt++; last = cells[k]; }
          if (cnt === 0) return false;
          if (cnt === 1 && dom[last] !== STAR) { dom[last] = STAR; changed = true; }
        }
      }
      if (level >= 2) {
        res = pigeon(I, dom, n);
        if (res < 0) return false;
        if (res > 0) changed = true;
      }
      if (once) break;
    }
    return true;
  };

  function perm(n, rng) {
    var cols = [], used = [];
    function rec(r) {
      if (r === n) return true;
      var order = [], x, c;
      for (x = 0; x < n; x++) order.push(x);
      rng.shuffle(order);
      for (x = 0; x < n; x++) {
        c = order[x];
        if (used[c] || (r > 0 && Math.abs(c - cols[r - 1]) < 2)) continue;
        used[c] = true; cols[r] = c;
        if (rec(r + 1)) return true;
        used[c] = false;
      }
      return false;
    }
    rec(0);
    return cols;
  }

  function grow(n, cols, rng) {
    var reg = new Array(n * n).fill(-1), ids = [], i, r, c, left = n * n - n, cand, nbr, pick;
    for (i = 0; i < n; i++) ids.push(i);
    rng.shuffle(ids);
    for (r = 0; r < n; r++) reg[r * n + cols[r]] = ids[r];
    function neighbours(i) {
      var rr = (i / n) | 0, cc = i % n, out = [];
      if (rr > 0 && reg[i - n] >= 0) out.push(reg[i - n]);
      if (rr < n - 1 && reg[i + n] >= 0) out.push(reg[i + n]);
      if (cc > 0 && reg[i - 1] >= 0) out.push(reg[i - 1]);
      if (cc < n - 1 && reg[i + 1] >= 0) out.push(reg[i + 1]);
      return out;
    }
    while (left > 0) {
      cand = [];
      for (i = 0; i < n * n; i++) if (reg[i] < 0 && neighbours(i).length) cand.push(i);
      pick = cand[rng.int(cand.length)];
      nbr = neighbours(pick);
      reg[pick] = nbr[rng.int(nbr.length)];
      left--;
    }
    return reg;
  }

  /* o: {n, diff, seed}. Zonen-Layout so lange würfeln, bis es genau eine Lösung hat
     (bevorzugt eine, die ohne Raten lösbar ist). Leichtere Stufen bekommen Start-Sterne. */
  T.generate = function (o) {
    var n = o.n, rng = L.makeRng(o.seed), attempt, cols, p, sol, fallback = null, i, r;
    for (attempt = 0; attempt < 30000; attempt++) {
      cols = perm(n, rng);
      p = { type: 'stars', n: n, diff: o.diff, givens: new Array(n * n).fill(0), regions: grow(n, cols, rng), solution: null };
      sol = L.findSolutions(p, 2);
      if (sol.length !== 1) continue;
      p.solution = sol[0];
      if (L.solvedByPropagation(p)) { fallback = p; break; }
      if (!fallback) fallback = p;
      if (attempt >= 800) break;
    }
    p = fallback;
    var stars = [];
    for (i = 0; i < n * n; i++) if (p.solution[i] === 2) stars.push(i);
    rng.shuffle(stars);
    var give = { easy: 2, medium: 1, hard: 0 }[o.diff];
    for (r = 0; r < give; r++) p.givens[stars[r]] = 2;
    return p;
  };

  L.register(T);
})(typeof window !== 'undefined' ? window : globalThis);
