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
    if (type === 'symbols') return v === 1 ? 'Kreis' : 'Quadrat';
    return v === 2 ? 'Stern' : 'Kein Stern';
  };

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
    if (type === 'symbols') { m0 = 70; m1 = 6; } else { m0 = 6; m1 = 6; }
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
    if (type === 'symbols') {
      for (i = 0; i < n; i++) {
        out.push('<text class="clue" x="' + (i * P + 50) + '" y="-35" dy=".35em">' + p.colC[i] + '</text>');
        out.push('<text class="clue" x="-35" y="' + (i * P + 50) + '" dy=".35em">' + p.rowC[i] + '</text>');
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
    if (v.sel >= 0) {
      r = (v.sel / n) | 0; c = v.sel % n;
      out.push('<rect class="sel" x="' + (c * P + inset + 3) + '" y="' + (r * P + inset + 3) + '" width="' + (size - 6) + '" height="' + (size - 6) + '" rx="' + (type === 'numbers' ? 12 : 2) + '"/>');
    }
    svg.innerHTML = out.join('');
  };
})(typeof window !== 'undefined' ? window : globalThis);
