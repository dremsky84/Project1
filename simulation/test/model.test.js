// Ausführen: node --test simulation/test/model.test.js
const test = require('node:test');
const assert = require('node:assert');
const M = require('../../docs/js/model.js');

const DEFAULTS = {
  size: 40, plants: 200, animals: 30, breedRate: 0.4,
  deathRate: 0.02, food: 5, plantGrowth: 0.03, competition: 1
};

function check(w) {
  const cells = w.size * w.size;
  let plants = 0;
  let animals = 0;
  for (let i = 0; i < cells; i++) {
    const k = w.kind[i];
    assert.ok(k === 0 || k === 1 || k === 2, 'unbekannter Typ ' + k);
    if (k === 1) plants++;
    if (k === 2) {
      animals++;
      assert.ok(Number.isFinite(w.energy[i]), 'Energie ist keine Zahl');
    }
  }
  const c = M.counts(w);
  assert.strictEqual(c.plants, plants);
  assert.strictEqual(c.animals, animals);
  assert.ok(plants + animals <= cells);
}

test('Startwerte werden korrekt platziert', () => {
  const w = M.createWorld(DEFAULTS, M.mulberry32(1));
  const c = M.counts(w);
  assert.strictEqual(c.plants, 200);
  assert.strictEqual(c.animals, 30);
  check(w);
});

test('Startanzahl wird auf freie Felder begrenzt', () => {
  const w = M.createWorld({ ...DEFAULTS, size: 20, plants: 500, animals: 500 }, M.mulberry32(2));
  const c = M.counts(w);
  assert.ok(c.plants + c.animals <= 400);
  check(w);
});

test('Invarianten bleiben über viele Schritte erhalten', () => {
  const w = M.createWorld(DEFAULTS, M.mulberry32(3));
  for (let t = 0; t < 300; t++) {
    M.step(w);
    check(w);
  }
  assert.strictEqual(w.tick, 300);
  assert.strictEqual(w.history.length, 301);
});

test('Gleicher Seed ergibt denselben Verlauf', () => {
  const a = M.createWorld(DEFAULTS, M.mulberry32(42));
  const b = M.createWorld(DEFAULTS, M.mulberry32(42));
  for (let t = 0; t < 100; t++) {
    M.step(a);
    M.step(b);
  }
  assert.deepStrictEqual(a.history, b.history);
});

test('Ohne Pflanzenwachstum und Vermehrung nehmen Pflanzen nie zu', () => {
  const w = M.createWorld({ ...DEFAULTS, plantGrowth: 0, breedRate: 0 }, M.mulberry32(4));
  let prev = M.counts(w).plants;
  for (let t = 0; t < 200; t++) {
    M.step(w);
    const now = M.counts(w).plants;
    assert.ok(now <= prev, 'Pflanzen sind gewachsen ohne Wachstum');
    prev = now;
  }
});

test('Ohne Nahrung sterben die Pflanzenfresser aus', () => {
  const w = M.createWorld({ ...DEFAULTS, plants: 0, plantGrowth: 0 }, M.mulberry32(5));
  for (let t = 0; t < 400; t++) M.step(w);
  assert.strictEqual(M.counts(w).animals, 0);
});

test('Standardwerte: beide Arten überleben 600 Schritte', () => {
  for (const seed of [1, 2, 3]) {
    const w = M.createWorld(DEFAULTS, M.mulberry32(seed));
    for (let t = 0; t < 600; t++) M.step(w);
    const last = w.history[w.history.length - 1];
    assert.ok(last.plants > 0 && last.animals > 0, 'Seed ' + seed + ': Art ausgestorben');
  }
});
