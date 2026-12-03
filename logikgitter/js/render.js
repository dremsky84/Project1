/* Zeichnet das Gitter als SVG. Alle Farben kommen aus CSS-Variablen (Hell/Dunkel). */
(function (root) {
  'use strict';
  var L = root.L4M, P = 100, R = L.render = {};

  function starPoints(cx, cy, ro, ri) {
    var pts = [], k, a, r;
    for (k = 0; k < 10; k++) {
      a = -Math.PI / 2 + k * Math.PI / 5; r = k % 2 ? ri : ro;
      pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1));
    }
    return pts.join(' ');
  }

  /* Symbol für Wert v, zentriert bei (cx, cy). cls: given | mine | bad */
  R.glyph = function (type, v, cx, cy, cls) {
    if (type === 'numbers') return '<text class="num ' + cls + '" x="' + cx + '" y="' + cy + '" dy=".35em">' + v + '</text>';
    if (type === 'symbols') {
      if (v === 3) return '<polygon class="sym-t ' + cls + '" points="' + cx + ',' + (cy - 31) + ' ' + (cx + 32) + ',' + (cy + 25) + ' ' + (cx - 32) + ',' + (cy + 25) + '"/>';
      return v === 1
        ? '<circle class="sym-o ' + cls + '" cx="' + cx + '" cy="' + cy + '" r="30"/>'
        : '<rect class="sym-q ' + cls + '" x="' + (cx - 27) + '" y="' + (cy - 27) + '" width="54" height="54" rx="8"/>';
    }
    return v === 2
      ? '<polygon class="star ' + cls + '" points="' + starPoints(cx, cy, 38, 16) + '"/>'
      : '<circle class="dot ' + cls + '" cx="' + cx + '" cy="' + cy + '" r="8"/>';
  };

  R.label = function (type, v) {
    if (type === 'numbers') return 'Zahl ' + v;
    if (type === 'einstein') return v === 2 ? 'Häkchen' : 'Kreuz';
    if (type === 'symbols') return v === 1 ? 'Kreis' : (v === 2 ? 'Quadrat' : 'Dreieck');
    return v === 2 ? 'Stern' : 'Kein Stern';
  };

  function clueTxt(val, x, y, cls) {
    var unk = val === null || val === undefined;
    return '<text class="clue ' + cls + (unk ? ' unk' : '') + '" x="' + x + '" y="' + y + '" dy=".35em">' + (unk ? '?' : val) + '</text>';
  }
  /* "=" (gleich) oder "×" (verschieden) als Marke auf der Kante zwischen zwei Feldern */
  function signMark(sg, n) {
    var a = sg.a, b = sg.b, x, y;
    if (b === a + 1) { x = (b % n) * P; y = ((a / n) | 0) * P + 50; } else { x = (a % n) * P + 50; y = ((b / n) | 0) * P; }
    return '<g class="sgn" transform="translate(' + x + ' ' + y + ')"><circle r="17"/><path d="' + (sg.e ? 'M-8 -5H8M-8 5H8' : 'M-6 -6L6 6M6 -6L-6 6') + '"/></g>';
  }

  function chevron(a, b, n) {
    /* a < b (Werte). Spitze zeigt auf die kleinere Zahl. */
    var cx, cy, d;
    if (b === a + 1) { cx = (b % n) * P; cy = ((a / n) | 0) * P + 50; d = 'M' + (cx + 7) + ' ' + (cy - 14) + 'L' + (cx - 7) + ' ' + cy + 'L' + (cx + 7) + ' ' + (cy + 14); }
    else if (a === b + 1) { cx = (a % n) * P; cy = ((a / n) | 0) * P + 50; d = 'M' + (cx - 7) + ' ' + (cy - 14) + 'L' + (cx + 7) + ' ' + cy + 'L' + (cx - 7) + ' ' + (cy + 14); }
    else if (b === a + n) { cx = (a % n) * P + 50; cy = ((b / n) | 0) * P; d = 'M' + (cx - 14) + ' ' + (cy + 7) + 'L' + cx + ' ' + (cy - 7) + 'L' + (cx + 14) + ' ' + (cy + 7); }
    else { cx = (a % n) * P + 50; cy = ((a / n) | 0) * P; d = 'M' + (cx - 14) + ' ' + (cy - 7) + 'L' + cx + ' ' + (cy + 7) + 'L' + (cx + 14) + ' ' + (cy - 7); }
    return '<path class="ineq" d="' + d + '"/>';
  }

  /* v: {p, entries, sel, hint, showErrors} */
  R.draw = function (svg, v) {
    var p = v.p, n = p.n, type = p.type, out = [], i, r, c, x, y, cls, val, given, bad, glyphCls, inset, size, m0, m1;
    var vr = p.variant || 'counts';
    if (type === 'symbols') { m0 = (vr === 'balanced' || vr === 'signs') ? 6 : (vr === 'triangle' ? 108 : 70); m1 = 6; } else { m0 = 6; m1 = 6; }
    svg.setAttribute('viewBox', (-m0) + ' ' + (-m0) + ' ' + (n * P + m0 + m1) + ' ' + (n * P + m0 + m1));
    inset = type === 'numbers' ? 12 : 0; size = P - 2 * inset;

    for (i = 0; i < n * n; i++) {
      r = (i / n) | 0; c = i % n; x = c * P + inset; y = r * P + inset;
      val = v.entries[i]; given = p.givens[i] !== 0;
      bad = v.showErrors && L.isError(p, v.entries, i);
      cls = 'cb' + (type === 'stars' ? ' reg' + p.regions[i] : '') + (given ? ' g' : '') + (bad ? ' e' : '') + (v.hint === i ? ' h' : '');
      out.push('<g class="cell" data-i="' + i + '"><rect class="' + cls + '" x="' + x + '" y="' + y + '" width="' + size + '" height="' + size + '" rx="' + (type === 'numbers' ? 14 : 0) + '"/>');
      if (val) {
        glyphCls = bad ? 'bad' : (given ? 'given' : 'mine');
        out.push(R.glyph(type, val, c * P + 50, r * P + 50, glyphCls));
      }
      out.push('</g>');
    }
    if (type === 'numbers') p.ineq.forEach(function (q) { out.push(chevron(q[0], q[1], n)); });
    if (type === 'symbols' && vr !== 'balanced' && vr !== 'signs') {
      var tri = vr === 'triangle', c1 = tri ? 'c1' : 'c0';
      for (i = 0; i < n; i++) {
        out.push(clueTxt(p.colC[i], i * P + 50, tri ? -72 : -35, c1));
        out.push(clueTxt(p.rowC[i], tri ? -72 : -35, i * P + 50, c1));
        if (tri) { out.push(clueTxt(p.colQ[i], i * P + 50, -28, 'c2')); out.push(clueTxt(p.rowQ[i], -28, i * P + 50, 'c2')); }
      }
    }
    if (type !== 'numbers') {
      /* Gitterlinien dünn, Rand und Zonengrenzen dick */
      var lines = [];
      for (i = 1; i < n; i++) lines.push('M' + (i * P) + ' 0V' + (n * P) + 'M0 ' + (i * P) + 'H' + (n * P));
      out.push('<path class="grid" d="' + lines.join('') + '"/>');
      if (type === 'stars') {
        var bd = [];
        for (r = 0; r < n; r++) for (c = 0; c < n; c++) {
          i = r * n + c;
          if (c < n - 1 && p.regions[i] !== p.regions[i + 1]) bd.push('M' + ((c + 1) * P) + ' ' + (r * P) + 'v' + P);
          if (r < n - 1 && p.regions[i] !== p.regions[i + n]) bd.push('M' + (c * P) + ' ' + ((r + 1) * P) + 'h' + P);
        }
        out.push('<path class="zone" d="' + bd.join('') + '"/>');
      }
      out.push('<rect class="frame" x="0" y="0" width="' + (n * P) + '" height="' + (n * P) + '"/>');
    }
    if (type === 'symbols' && p.signs) p.signs.forEach(function (sg) { out.push(signMark(sg, n)); });
    if (v.sel >= 0) {
      r = (v.sel / n) | 0; c = v.sel % n;
      out.push('<rect class="sel" x="' + (c * P + inset + 3) + '" y="' + (r * P + inset + 3) + '" width="' + (size - 6) + '" height="' + (size - 6) + '" rx="' + (type === 'numbers' ? 12 : 2) + '"/>');
    }
    svg.innerHTML = out.join('');
  };
})(typeof window !== 'undefined' ? window : globalThis);
