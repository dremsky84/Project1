/*
 * Lebenssimulation: reine Logik ohne DOM.
 * Läuft im Browser (window.LebensSim) und in Node-Tests (module.exports).
 */
(function (root) {
  'use strict';

  var EMPTY = 0;
  var PLANT = 1;
  var ANIMAL = 2;

  var BASE_COST = 0.2;     // Energieverbrauch pro Schritt (Vorschlag)
  var CROWD_COST = 0.25;   // Zusatzkosten je Tier in den 8 Nachbarfeldern, mal Konkurrenzstärke
  var START_ENERGY = 8;
  var BREED_ENERGY = 12;   // ab dieser Energie kann ein Tier Nachkommen bekommen
  var CHILD_ENERGY = 5;    // Energie, die der Nachkomme vom Elternteil erhält

  var N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  var N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

  /** Kleiner, seedbarer Zufallsgenerator (für reproduzierbare Tests). */
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(arr, rng) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  /** Zählt Felder um idx herum (Offsets), die den gesuchten Typ haben. */
  function countKind(w, idx, offsets, kind) {
    var n = w.size;
    var x = idx % n;
    var y = (idx - x) / n;
    var c = 0;
    for (var k = 0; k < offsets.length; k++) {
      var nx = x + offsets[k][0];
      var ny = y + offsets[k][1];
      if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue;
      if (w.kind[ny * n + nx] === kind) c++;
    }
    return c;
  }

  /** Wählt zufällig ein Nachbarfeld (N4) mit dem gesuchten Typ, sonst -1. */
  function pickNeighbor(w, idx, kind, rng) {
    var n = w.size;
    var x = idx % n;
    var y = (idx - x) / n;
    var found = [];
    for (var k = 0; k < N4.length; k++) {
      var nx = x + N4[k][0];
      var ny = y + N4[k][1];
      if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue;
      if (w.kind[ny * n + nx] === kind) found.push(ny * n + nx);
    }
    if (found.length === 0) return -1;
    return found[Math.floor(rng() * found.length)];
  }

  function counts(w) {
    var plants = 0;
    var animals = 0;
    for (var i = 0; i < w.kind.length; i++) {
      if (w.kind[i] === PLANT) plants++;
      else if (w.kind[i] === ANIMAL) animals++;
    }
    return { plants: plants, animals: animals };
  }

  function record(w) {
    var c = counts(w);
    w.history.push({ tick: w.tick, plants: c.plants, animals: c.animals });
  }

  /**
   * params: { size, plants, animals, breedRate (0-1), deathRate (0-1),
   *           food (1-10), plantGrowth (0-1), competition (0-5) }
   */
  function createWorld(params, rng) {
    var size = Math.max(2, Math.floor(params.size));
    var cells = size * size;
    var w = {
      size: size,
      params: params,
      rng: rng || Math.random,
      kind: new Uint8Array(cells),
      energy: new Float32Array(cells),
      tick: 0,
      history: []
    };

    var order = [];
    for (var i = 0; i < cells; i++) order.push(i);
    shuffle(order, w.rng);

    var plants = Math.min(Math.floor(params.plants), cells);
    var animals = Math.min(Math.floor(params.animals), cells - plants);
    var k;
    for (k = 0; k < plants; k++) {
      w.kind[order[k]] = PLANT;
    }
    for (k = plants; k < plants + animals; k++) {
      w.kind[order[k]] = ANIMAL;
      w.energy[order[k]] = START_ENERGY;
    }

    record(w);
    return w;
  }

  /** Ein Simulationsschritt. */
  function step(w) {
    var p = w.params;
    var kind = w.kind;
    var energy = w.energy;
    var rng = w.rng;
    var n = w.size;
    var cells = n * n;
    var i;

    // 1. Pflanzen wachsen neben bestehenden Pflanzen nach.
    //    Erst sammeln, dann setzen, damit alle Pflanzen im selben Schritt entstehen.
    var grow = [];
    for (i = 0; i < cells; i++) {
      if (kind[i] === EMPTY && countKind(w, i, N4, PLANT) > 0 && rng() < p.plantGrowth) {
        grow.push(i);
      }
    }
    for (i = 0; i < grow.length; i++) {
      kind[grow[i]] = PLANT;
    }

    // 2. Pflanzenfresser handeln in zufälliger Reihenfolge.
    var animals = [];
    for (i = 0; i < cells; i++) {
      if (kind[i] === ANIMAL) animals.push(i);
    }
    shuffle(animals, rng);

    var done = new Uint8Array(cells);
    for (var a = 0; a < animals.length; a++) {
      var pos = animals[a];
      if (kind[pos] !== ANIMAL || done[pos]) continue;

      // Energieverbrauch: Grundkosten plus Gedränge durch Nachbartiere.
      var crowd = countKind(w, pos, N8, ANIMAL);
      energy[pos] -= BASE_COST + p.competition * CROWD_COST * crowd;

      // Bewegung: zufällige Richtung. Pflanze auf dem Zielfeld wird gefressen.
      var d = N4[Math.floor(rng() * 4)];
      var x = pos % n;
      var y = (pos - x) / n;
      var nx = x + d[0];
      var ny = y + d[1];
      if (nx >= 0 && ny >= 0 && nx < n && ny < n) {
        var t = ny * n + nx;
        if (kind[t] === EMPTY || kind[t] === PLANT) {
          var gain = kind[t] === PLANT ? p.food : 0;
          var e = energy[pos] + gain;
          kind[t] = ANIMAL;
          energy[t] = e;
          kind[pos] = EMPTY;
          energy[pos] = 0;
          pos = t;
        }
      }
      done[pos] = 1;

      // Vermehrung: genug Energie, Zufall und freies Nachbarfeld nötig.
      if (energy[pos] >= BREED_ENERGY && rng() < p.breedRate) {
        var free = pickNeighbor(w, pos, EMPTY, rng);
        if (free >= 0) {
          kind[free] = ANIMAL;
          energy[free] = CHILD_ENERGY;
          energy[pos] -= CHILD_ENERGY;
          done[free] = 1;
        }
      }

      // Tod: keine Energie mehr oder Zufall (Sterberate).
      if (energy[pos] <= 0 || rng() < p.deathRate) {
        kind[pos] = EMPTY;
        energy[pos] = 0;
      }
    }

    w.tick++;
    record(w);
    return w;
  }

  var API = {
    EMPTY: EMPTY,
    PLANT: PLANT,
    ANIMAL: ANIMAL,
    mulberry32: mulberry32,
    createWorld: createWorld,
    step: step,
    counts: counts
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  } else {
    root.LebensSim = API;
  }
})(typeof window !== 'undefined' ? window : this);
