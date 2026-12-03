/* Erzeugt js/levels-data.js: feste Level (feste Seeds, geprüft).
   Aufruf: node tools/build-levels.js */
var fs = require('fs'), path = require('path');
require('../js/core.js');
require('../js/words.js');
require('../js/type-einstein.js');
require('../js/type-numbers.js');
require('../js/type-symbols.js');
require('../js/type-stars.js');
var L = globalThis.L4M;

var SPEC = {
  numbers: [[4, 'easy'], [4, 'medium'], [5, 'easy'], [5, 'medium'], [6, 'medium'], [6, 'hard']],
  stars:   [[5, 'easy'], [5, 'medium'], [6, 'easy'], [6, 'medium'], [7, 'medium'], [7, 'hard']],
  einstein: [[3, 'easy'], [3, 'easy'], [4, 'medium'], [4, 'medium'], [5, 'hard'], [5, 'hard']]
};
/* Symbol-Gitter: 40 Level je Variante (zweimal 6 leicht, 7 mittel, 7 schwer; Größen 4 → 6 → 8) */
var SYM1 = [].concat(
  [4, 4, 4, 6, 6, 6].map(function (n) { return [n, 'easy']; }),
  [6, 6, 6, 6, 8, 8, 8].map(function (n) { return [n, 'medium']; }),
  [6, 6, 8, 8, 8, 8, 8].map(function (n) { return [n, 'hard']; }));
/* 40 Level: dieselbe Staffel zweimal (die ersten 20 bleiben unverändert, damit gelöste Level gültig bleiben) */
var SYM = SYM1.concat(SYM1);
var VARIANTS = ['counts', 'balanced', 'signs', 'hidden', 'triangle'];
function build(type, sp, idx, variant, tag) {
  for (var seed = 100 + idx * 17; seed < 100 + idx * 17 + 500; seed++) {
    var p = L.generate(type, { n: sp[0], diff: sp[1], seed: seed, variant: variant });
    if (L.findSolutions(p, 2).length === 1 && L.solvedByPropagation(p)) { p.id = tag + '-' + (idx + 1); return p; }
  }
  throw new Error('Kein geeignetes Level: ' + tag + ' ' + idx);
}
var out = { symbols: {} };
VARIANTS.forEach(function (v) { out.symbols[v] = SYM.map(function (sp, i) { return build('symbols', sp, i, v, 'symbols-' + v); }); });
Object.keys(SPEC).forEach(function (type) { out[type] = SPEC[type].map(function (sp, i) { return build(type, sp, i, undefined, type); }); });
var file = path.join(__dirname, '..', 'js', 'levels-data.js');
fs.writeFileSync(file, '/* Automatisch erzeugt von tools/build-levels.js – nicht von Hand ändern. */\nwindow.L4M_LEVELS = ' + JSON.stringify(out) + ';\n');
console.log('Geschrieben:', file, '(' + fs.statSync(file).size + ' Bytes)');
