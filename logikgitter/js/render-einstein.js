/* Einsteinrätsel-Oberfläche (HTML): Hinweisliste, Block-Übersicht (Treppe) und der gewählte Block als Gitter. */
(function (root) {
  'use strict';
  var L = root.L4M;
  var CHK = '<svg viewBox="0 0 100 100" aria-hidden="true"><path class="chk" d="M20 54 L42 76 L80 26"/></svg>';
  var CRS = '<svg viewBox="0 0 100 100" aria-hidden="true"><path class="crs{A}" d="M25 25 L75 75 M75 25 L25 75"/></svg>';

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function lab(cat, it) {
    return (it.color ? '<i class="dot" style="background:' + it.color + '"></i>' : '') + esc(it.lab);
  }

  /* v: {p, entries, blk, hint, showErrors, struck} */
  L.renderE = {
    draw: function (el, v) {
      var p = v.p, n = p.n, k = p.k, T = L.types.einstein, blocks = T.blocks(p), nn = n * n, html = [], i, a, b, bi, r, c;

      /* Hinweise */
      html.push('<ol class="clues" aria-label="Hinweise">');
      p.clues.forEach(function (cl, ci) {
        html.push('<li data-clue="' + ci + '"' + (v.struck[ci] ? ' class="struck"' : '') + '>' + esc(cl.text) + '</li>');
      });
      html.push('</ol>');

      /* Block-Übersicht: eine Treppe aus Kategorie-Paaren */
      html.push('<div class="stair" style="grid-template-columns:56px repeat(' + (k - 1) + ',1fr)" role="group" aria-label="Blöcke">');
      html.push('<span></span>');
      for (b = 1; b < k; b++) html.push('<span class="hd">' + esc(p.cats[b].name) + '</span>');
      for (a = 0; a < k - 1; a++) {
        html.push('<span class="hd">' + esc(p.cats[a].name) + '</span>');
        for (b = 1; b < k; b++) {
          if (b <= a) { html.push('<span></span>'); continue; }
          bi = blocks.findIndex(function (x) { return x[0] === a && x[1] === b; });
          var done = 0, bad = false;
          for (i = bi * nn; i < (bi + 1) * nn; i++) {
            if (v.entries[i] === 2) done++;
            if (v.showErrors && L.isError(p, v.entries, i)) bad = true;
          }
          html.push('<button class="sb' + (bi === v.blk ? ' on' : '') + (done === n && !bad ? ' ok' : '') + (bad ? ' bad' : '') +
            '" data-blk="' + bi + '" aria-label="' + esc(p.cats[a].name + ' mit ' + p.cats[b].name) + ', ' + done + ' von ' + n + '">' + done + '/' + n + '</button>');
        }
      }
      html.push('</div>');

      /* Gewählter Block */
      var bl = blocks[v.blk], ca = p.cats[bl[0]], cb = p.cats[bl[1]], base = v.blk * nn;
      html.push('<div class="btitle">' + esc(ca.name) + ' × ' + esc(cb.name) + '</div>');
      html.push('<div class="egrid" style="grid-template-columns:64px repeat(' + n + ',1fr)">');
      html.push('<span class="eh"></span>');
      for (c = 0; c < n; c++) html.push('<span class="eh">' + lab(cb, cb.items[c]) + '</span>');
      for (r = 0; r < n; r++) {
        html.push('<span class="eh row">' + lab(ca, ca.items[r]) + '</span>');
        for (c = 0; c < n; c++) {
          i = base + r * n + c;
          var val = v.entries[i], auto = T.autoX(p, v.entries, i), bad2 = v.showErrors && L.isError(p, v.entries, i);
          var cls = 'ecell' + (bad2 ? ' e' : '') + (v.hint === i ? ' h' : '');
          var inner = val === 2 ? CHK : (val === 1 ? CRS.replace('{A}', '') : (auto ? CRS.replace('{A}', ' auto') : ''));
          html.push('<button class="' + cls + '" data-i="' + i + '" aria-label="' + esc(ca.items[r].lab + ' und ' + cb.items[c].lab) + '">' + inner + '</button>');
        }
      }
      html.push('</div>');
      el.innerHTML = html.join('');
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
