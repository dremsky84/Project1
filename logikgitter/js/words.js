/* Wortvorrat für das Einsteinrätsel. Jede Eigenschaft hat ein Verb (v) und ein Objekt (o):
   "Wer Kakao trinkt, wohnt im roten Haus."  →  Wer {o} {v}, {v} {o}.
   uniform = alle Einträge teilen dasselbe Verb (nötig für "entweder … oder").
   house = Hausfarbe (wird nie als Subjekt bei "im ersten Haus" verwendet). */
(function (root) {
  'use strict';
  var L = root.L4M = root.L4M || {};
  function mk(v, rows) {
    return rows.map(function (r) { return { lab: r[0], v: v, o: r[1], color: r[2] || null }; });
  }
  L.words = [
    { name: 'Farbe', house: true, uniform: true, items: mk('wohnt', [
      ['rot', 'im roten Haus', '#c0503a'], ['blau', 'im blauen Haus', '#4f7fa8'], ['grün', 'im grünen Haus', '#6f8f72'],
      ['gelb', 'im gelben Haus', '#d8b34a'], ['weiß', 'im weißen Haus', '#f4efe4'], ['lila', 'im lila Haus', '#8e6aa8'],
      ['orange', 'im orangen Haus', '#d98a3d']]) },
    { name: 'Getränk', uniform: true, items: mk('trinkt', [
      ['Minztee', 'Pfefferminztee'], ['Kamille', 'Kamillentee'], ['Früchte', 'Früchtetee'], ['Kakao', 'Kakao'],
      ['Kaffee', 'Kaffee'], ['Saft', 'Apfelsaft'], ['Milch', 'Milch']]) },
    { name: 'Gebäck', uniform: true, items: mk('backt', [
      ['Kuchen', 'Apfelkuchen'], ['Zimt', 'Zimtschnecken'], ['Kekse', 'Kekse'], ['Brot', 'Brot'],
      ['Muffins', 'Muffins'], ['Waffeln', 'Waffeln'], ['Brezeln', 'Brezeln']]) },
    { name: 'Hobby', uniform: false, items: [
      { lab: 'Krimis', v: 'liest', o: 'Krimis' }, { lab: 'Stricken', v: 'strickt', o: 'Schals' },
      { lab: 'Malen', v: 'malt', o: 'Aquarelle' }, { lab: 'Schach', v: 'spielt', o: 'Schach' },
      { lab: 'Muscheln', v: 'sammelt', o: 'Muscheln' }, { lab: 'Chor', v: 'singt', o: 'im Chor' },
      { lab: 'Vögel', v: 'fotografiert', o: 'Vögel' }].map(function (x) { x.color = null; return x; }) },
    { name: 'Tier', uniform: true, items: mk('hat', [
      ['Katze', 'eine Katze'], ['Hund', 'einen Hund'], ['Hase', 'einen Hasen'], ['Sittich', 'einen Wellensittich'],
      ['Igel', 'einen Igel'], ['Fisch', 'einen Goldfisch'], ['Pony', 'ein Pony']]) },
    { name: 'Blume', uniform: true, items: mk('pflanzt', [
      ['Rosen', 'Rosen'], ['Tulpen', 'Tulpen'], ['Lavendel', 'Lavendel'], ['Sonnenbl.', 'Sonnenblumen'],
      ['Mohn', 'Mohn'], ['Veilchen', 'Veilchen'], ['Dahlien', 'Dahlien']]) }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
