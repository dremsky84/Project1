/* Speicher: Einstellungen, gelöste Level, Bestzeiten. Fällt ohne localStorage still auf den Arbeitsspeicher zurück. */
(function (root) {
  'use strict';
  var L = root.L4M, KEY = 'logik4me:v1';
  var data = null;

  function fresh() { return { settings: { dark: null, sound: true, timer: true, errors: true }, levels: {}, best: {} }; }
  function load() {
    if (data) return data;
    data = fresh();
    try {
      var raw = root.localStorage.getItem(KEY);
      if (raw) {
        var d = JSON.parse(raw);
        data.settings = Object.assign(data.settings, d.settings || {});
        data.levels = d.levels || {};
        data.best = d.best || {};
      }
    } catch (e) { /* ohne Speicher weiterspielen */ }
    return data;
  }
  function save() { try { root.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* ignorieren */ } }

  L.store = {
    settings: function () { return load().settings; },
    setSetting: function (k, v) { load().settings[k] = v; save(); },
    /* Schlüssel: Bestzeiten der Variante "Randzahlen" laufen weiter unter "symbols", die übrigen unter "symbols/<variante>". */
    bestKey: function (type, variant) { return type === 'symbols' && variant && variant !== 'counts' ? 'symbols/' + variant : type; },
    levelKey: function (type, variant) { return variant ? type + '/' + variant : type; },
    levelTime: function (type, variant, idx) { return load().levels[L.store.levelKey(type, variant) + ':' + idx] || null; },
    bestTime: function (type, variant, diff) { return load().best[L.store.bestKey(type, variant) + ':' + diff] || null; },
    /* meta: {mode, type, variant, idx}, diff, ms → {isBest, best} */
    recordWin: function (meta, diff, ms) {
      var d = load(), bk = L.store.bestKey(meta.type, meta.variant) + ':' + diff, prev = d.best[bk], isBest = !prev || ms < prev;
      if (isBest) d.best[bk] = ms;
      if (meta.mode === 'level') {
        var lk = L.store.levelKey(meta.type, meta.variant) + ':' + meta.idx;
        if (!d.levels[lk] || ms < d.levels[lk]) d.levels[lk] = ms;
      }
      save();
      return { isBest: isBest, best: d.best[bk] };
    },
    reset: function () { var s = load().settings; data = fresh(); data.settings = s; save(); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
