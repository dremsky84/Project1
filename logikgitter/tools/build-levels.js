/* Erzeugt js/levels-data.js: 6 feste Level je Typ (feste Seeds, geprüft).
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
  symbols: [[4, 'easy'], [6, 'easy'], [6, 'medium'], [6, 'hard'], [8, 'medium'], [8, 'hard']],
  stars:   [[5, 'easy'], [5, 'medium'], [6, 'easy'], [6, 'medium'], [7, 'medium'], [7, 'hard']],
  einstein: [[3, 'easy'], [3, 'easy'], [4, 'medium'], [4, 'medium'], [5, 'hard'], [5, 'hard']]
};
var out = {};
Object.keys(SPEC).forEach(function (type) {
  out[type] = SPEC[type].map(function (sp, idx) {
    for (var seed = 100 + idx * 17; seed < 100 + idx * 17 + 500; seed++) {
      var p = L.generate(type, { n: sp[0], diff: sp[1], seed: seed });
      if (L.findSolutions(p, 2).length === 1 && L.solvedByPropagation(p)) {
        p.id = type + '-' + (idx + 1);
        return p;
      }
    }
    throw new Error('Kein geeignetes Level: ' + type + ' ' + idx);
  });
});
var file = path.join(__dirname, '..', 'js', 'levels-data.js');
fs.writeFileSync(file, '/* Automatisch erzeugt von tools/build-levels.js – nicht von Hand ändern. */\nwindow.L4M_LEVELS = ' + JSON.stringify(out) + ';\n');
console.log('Geschrieben:', file, '(' + fs.statSync(file).size + ' Bytes)');
