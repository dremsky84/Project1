/* Logik4Me – Kern: Zufall, Löser-Hilfen, Hinweis-Leiter.
   Jeder Rätseltyp liefert: fullMask, propagate, generate, reasons, maxLevel. */
(function (root) {
  'use strict';
  var L = root.L4M = root.L4M || {};
  L.types = {};
  L.register = function (t) { L.types[t.id] = t; };

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  L.makeRng = function (seed) {
    var f = mulberry32(seed);
    return {
      next: f,
      int: function (n) { return Math.floor(f() * n); },
      shuffle: function (arr) {
        for (var i = arr.length - 1; i > 0; i--) {
          var j = Math.floor(f() * (i + 1)), t = arr[i];
          arr[i] = arr[j]; arr[j] = t;
        }
        return arr;
      }
    };
  };

  /* Bitmasken: Wert v (1..K) steht für Bit (1 << v). */
  L.popcount = function (m) { var c = 0; while (m) { m &= m - 1; c++; } return c; };
  L.isSingle = function (m) { return m !== 0 && (m & (m - 1)) === 0; };
  L.lowBit = function (m) { return 31 - Math.clz32(m & -m); };
  L.highBit = function (m) { return 31 - Math.clz32(m); };

  /* Regelstufen und Hinweistexte dürfen je Rätsel (Variante) verschieden sein. */
  L.maxLevel = function (p) { var t = L.types[p.type]; return t.maxLevelFor ? t.maxLevelFor(p) : t.maxLevel; };
  L.reasons = function (p) { var t = L.types[p.type]; return t.reasonsFor ? t.reasonsFor(p) : t.reasons; };

  L.cellCount = function (p) { var t = L.types[p.type]; return t.cellCount ? t.cellCount(p) : p.n * p.n; };

  L.initDomains = function (p, fixed) {
    var t = L.types[p.type], full = t.fullMask(p), dom = [], i, v;
    for (i = 0; i < L.cellCount(p); i++) {
      v = p.givens[i] || (fixed ? fixed[i] : 0);
      dom.push(v ? (1 << v) : full);
    }
    return dom;
  };

  /* Wahr, wenn das Rätsel allein durch logisches Folgern lösbar ist (ohne Raten). */
  L.solvedByPropagation = function (p) {
    var t = L.types[p.type], dom = L.initDomains(p), i;
    if (!t.propagate(p, dom, L.maxLevel(p), false)) return false;
    for (i = 0; i < dom.length; i++) if (!L.isSingle(dom[i])) return false;
    return true;
  };

  /* Zählt Lösungen per Suche (bis limit). Gibt Wertelisten zurück. */
  L.findSolutions = function (p, limit) {
    var t = L.types[p.type], out = [], N2 = L.cellCount(p);
    function rec(dom) {
      if (out.length >= limit) return;
      if (!t.propagate(p, dom, L.maxLevel(p), false)) return;
      var best = -1, bc = 99, i, c, v, d2;
      for (i = 0; i < N2; i++) {
        c = L.popcount(dom[i]);
        if (c > 1 && c < bc) { bc = c; best = i; }
      }
      if (best < 0) { out.push(dom.map(function (m) { return L.lowBit(m); })); return; }
      for (v = 0; v < 31; v++) {
        if ((dom[best] >> v) & 1) {
          d2 = dom.slice(); d2[best] = 1 << v;
          rec(d2);
          if (out.length >= limit) return;
        }
      }
    }
    rec(L.initDomains(p));
    return out;
  };

  L.isError = function (p, entries, i) { return entries[i] !== 0 && entries[i] !== p.solution[i]; };

  L.isSolved = function (p, entries) {
    var t = L.types[p.type], i;
    if (t.isSolved) return t.isSolved(p, entries);
    for (i = 0; i < p.n * p.n; i++) {
      if (entries[i] === p.solution[i]) continue;
      if (t.preferMask && entries[i] === 0 && (1 << p.solution[i]) !== t.preferMask) continue; /* Stern-Rätsel: leere Nicht-Stern-Felder zählen */
      return false;
    }
    return true;
  };

  /* Hinweis-Leiter: sucht den einfachsten nächsten Schritt.
     1) einzelne Schlussfolgerung je Regelstufe, 2) Kette mehrerer Schlüsse, 3) Notlösung. */
  L.findHint = function (p, entries) {
    var t = L.types[p.type], N2 = L.cellCount(p), good = [], i, level, pass, chain, dom, hc, maxL = L.maxLevel(p), rs = L.reasons(p);
    for (i = 0; i < N2; i++) good.push(entries[i] && entries[i] === p.solution[i] ? entries[i] : 0);
    for (chain = 0; chain < 2; chain++) {
      for (pass = 0; pass < 2; pass++) {
        if (pass === 0 && !t.preferMask) continue;
        for (level = 0; level <= maxL; level++) {
          if (level === maxL && t.hintWithClues) {
            hc = t.hintWithClues(p, good, entries, chain === 0, pass === 0 ? t.preferMask : 0);
            if (hc) return hc;
            if (chain === 0) continue;
          }
          dom = L.initDomains(p, good);
          if (!t.propagate(p, dom, level, chain === 0)) continue;
          for (i = 0; i < N2; i++) {
            if (entries[i] === 0 && !(t.skipCell && t.skipCell(p, entries, i)) && L.isSingle(dom[i]) && (pass === 1 || dom[i] === t.preferMask)) {
              return {
                cell: i, value: L.lowBit(dom[i]), level: level,
                reason: chain === 0 ? rs[level] : 'Erst durch mehrere Schlussfolgerungen nacheinander bleibt hier nur ein Wert übrig.'
              };
            }
          }
        }
      }
    }
    for (i = 0; i < N2; i++) {
      if (entries[i] === 0 && !(t.skipCell && t.skipCell(p, entries, i)) && (!t.preferMask || (1 << p.solution[i]) === t.preferMask)) {
        return { cell: i, value: p.solution[i], level: -1, reason: 'Hier hilft einfaches Schlussfolgern nicht weiter. Probiere eine Annahme und prüfe, ob sie zu einem Widerspruch führt.' };
      }
    }
    return null;
  };

  L.generate = function (type, opts) { return L.types[type].generate(opts); };
})(typeof window !== 'undefined' ? window : globalThis);
