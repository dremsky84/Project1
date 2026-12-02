/* Ruhige, kurze Töne mit Web Audio. Startet erst nach der ersten Berührung. */
(function (root) {
  'use strict';
  var L = root.L4M, ctx = null;

  function tone(freq, start, dur, vol) {
    var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + start;
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  var SOUNDS = {
    tap:  function () { tone(440, 0, 0.12, 0.05); },
    bad:  function () { tone(196, 0, 0.22, 0.06); },
    hint: function () { tone(523, 0, 0.18, 0.05); tone(659, 0.12, 0.2, 0.04); },
    win:  function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, i * 0.16, 0.5, 0.06); }); }
  };

  L.audio = {
    play: function (name) {
      if (!L.store.settings().sound) return;
      try {
        if (!ctx) { var AC = root.AudioContext || root.webkitAudioContext; if (!AC) return; ctx = new AC(); }
        if (ctx.state === 'suspended') ctx.resume();
        SOUNDS[name]();
      } catch (e) { /* Ton ist optional */ }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
