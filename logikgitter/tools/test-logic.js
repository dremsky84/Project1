/* Logiktest: node tools/test-logic.js
   Prüft je Typ/Größe/Stufe: genau eine Lösung, Lösbarkeit ohne Raten, Zeit, Hinweis-Leiter. */
require('../js/core.js');
require('../js/words.js');
require('../js/type-einstein.js');
require('../js/type-numbers.js');
require('../js/type-symbols.js');
require('../js/type-stars.js');
var L = globalThis.L4M;

var cases = [
  ['numbers', 4], ['numbers', 5], ['numbers', 6],
  ['symbols', 4, null, 'counts'], ['symbols', 6, null, 'counts'], ['symbols', 8, null, 'counts'],
  ['symbols', 4, null, 'balanced'], ['symbols', 6, null, 'balanced'], ['symbols', 8, null, 'balanced'],
  ['symbols', 4, null, 'signs'], ['symbols', 6, null, 'signs'], ['symbols', 8, null, 'signs'],
  ['symbols', 4, null, 'hidden'], ['symbols', 6, null, 'hidden'], ['symbols', 8, null, 'hidden'],
  ['symbols', 4, null, 'triangle'], ['symbols', 6, null, 'triangle'], ['symbols', 8, null, 'triangle'],
  ['stars', 5], ['stars', 6], ['stars', 7],
  ['einstein', 3, 'easy'], ['einstein', 4, 'medium'], ['einstein', 5, 'hard']
];
var diffs = ['easy', 'medium', 'hard'];
var RUNS = +process.argv[2] || 6, fail = 0;

cases.forEach(function (cs) {
  (cs[2] ? [cs[2]] : diffs).forEach(function (d) {
    var maxMs = 0, noGuess = 0, hintFall = 0, clues = 0;
    for (var s = 1; s <= RUNS; s++) {
      var t0 = Date.now();
      var p = L.generate(cs[0], { n: cs[1], diff: d, seed: 1000 * s + cs[1], variant: cs[3] });
      var ms = Date.now() - t0; if (ms > maxMs) maxMs = ms;
      var sols = L.findSolutions(p, 2);
      if (sols.length !== 1) { console.log('FEHLER: nicht eindeutig', cs, d, s, sols.length); fail++; continue; }
      if (sols[0].join() !== p.solution.join()) { console.log('FEHLER: Lösung stimmt nicht', cs, d, s); fail++; continue; }
      if (L.solvedByPropagation(p)) noGuess++;
      clues += cs[0] === 'einstein' ? p.clues.length : p.givens.filter(Boolean).length;
      /* Hinweis-Leiter: wiederholt Hinweis geben und eintragen, bis gelöst */
      var entries = p.givens.slice(), guard = 0;
      while (!L.isSolved(p, entries) && guard++ < 500) {
        var h = L.findHint(p, entries);
        if (!h) { console.log('FEHLER: kein Hinweis', cs, d, s); fail++; break; }
        if (h.value !== p.solution[h.cell]) { console.log('FEHLER: falscher Hinweis', cs, d, s); fail++; break; }
        if (h.level < 0) hintFall++;
        entries[h.cell] = h.value;
      }
      if (guard >= 500) { console.log('FEHLER: Hinweis-Schleife', cs, d, s); fail++; }
    }
    console.log((cs[0] + (cs[3] ? '/' + cs[3] : '')).padEnd(18), cs[1], d.padEnd(6), 'ohne Raten', noGuess + '/' + RUNS,
      '| Vorgaben/Hinweise Ø', (clues / RUNS).toFixed(1), '| max', maxMs + ' ms', '| Notfall-Hinweise', hintFall);
  });
});
console.log(fail ? 'FEHLGESCHLAGEN: ' + fail : 'ALLES OK');
process.exit(fail ? 1 : 0);
