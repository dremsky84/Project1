/*
 * Oberfläche: Einstellungen, Spielfeld, Diagramm, Steuerung.
 * Die Logik liegt in model.js (window.LebensSim).
 */
(function () {
  'use strict';

  var M = window.LebensSim;
  var $ = function (id) { return document.getElementById(id); };

  // Einstellungen. scale: Umrechnung vom Anzeigewert in den Modellwert.
  var SETTINGS = [
    { key: 'plants', label: 'Startanzahl Pflanzen', min: 50, max: 500, step: 10, value: 200, unit: '',
      hint: 'Wie viele Pflanzen zu Beginn auf dem Feld stehen.' },
    { key: 'animals', label: 'Startanzahl Pflanzenfresser', min: 5, max: 100, step: 1, value: 30, unit: '',
      hint: 'Wie viele Tiere zu Beginn auf dem Feld stehen.' },
    { key: 'breedRate', label: 'Vermehrungsrate', min: 1, max: 100, step: 1, value: 40, unit: ' %', scale: 0.01,
      hint: 'Wie oft ein satter Pflanzenfresser einen Nachkommen bekommt.' },
    { key: 'deathRate', label: 'Sterberate', min: 0, max: 20, step: 0.5, value: 2, unit: ' % pro Schritt', scale: 0.01,
      hint: 'Wie oft ein Pflanzenfresser zufällig stirbt.' },
    { key: 'food', label: 'Nahrungsmenge', min: 1, max: 10, step: 1, value: 5, unit: ' Energie',
      hint: 'Wie viel Energie ein Pflanzenfresser pro gefressener Pflanze bekommt.' },
    { key: 'plantGrowth', label: 'Pflanzenwachstum', min: 0, max: 10, step: 0.5, value: 3, unit: ' % pro Schritt', scale: 0.01,
      hint: 'Chance, dass eine freie Stelle neben einer Pflanze neu bewachsen wird.' },
    { key: 'size', label: 'Lebensraumgröße', min: 20, max: 80, step: 1, value: 40, unit: ' × Felder',
      hint: 'Kantenlänge des Spielfeldes. Größer heißt mehr Platz.' },
    { key: 'competition', label: 'Konkurrenzstärke', min: 0, max: 5, step: 0.5, value: 1, unit: '',
      hint: 'Wie stark Gedränge die Tiere Energie kostet.' }
  ];

  var COLORS = {
    plant: '#4f9a3a',
    animal: '#e0822b',
    empty: '#ffffff',
    grid: '#eeece6',
    axis: '#b9b6ad',
    text: '#6b6f74'
  };

  var world = null;
  var running = true;
  var speed = 8;
  var acc = 0;
  var lastTs = 0;
  var selected = -1;
  var lastParams = null;

  // ---------- Einstellungen ----------

  function formatValue(s, v) {
    var shown = Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ',');
    return shown + s.unit;
  }

  function buildSettings() {
    var box = $('settings');
    SETTINGS.forEach(function (s) {
      var wrap = document.createElement('div');
      wrap.className = 'setting';

      var head = document.createElement('div');
      head.className = 'setting-head';
      var label = document.createElement('span');
      label.textContent = s.label;
      var out = document.createElement('span');
      out.className = 'setting-value';
      head.appendChild(label);
      head.appendChild(out);

      var hint = document.createElement('div');
      hint.className = 'setting-hint';
      hint.textContent = s.hint;

      var input = document.createElement('input');
      input.type = 'range';
      input.min = s.min;
      input.max = s.max;
      input.step = s.step;
      input.value = s.value;
      input.id = 'in-' + s.key;

      function update() {
        out.textContent = formatValue(s, parseFloat(input.value));
      }
      input.addEventListener('input', update);
      update();

      wrap.appendChild(head);
      wrap.appendChild(hint);
      wrap.appendChild(input);
      box.appendChild(wrap);
    });
  }

  function readParams() {
    var p = {};
    SETTINGS.forEach(function (s) {
      var v = parseFloat($('in-' + s.key).value);
      p[s.key] = v * (s.scale || 1);
    });
    return p;
  }

  // ---------- Bildschirme ----------

  function showScreen(name) {
    $('screen-setup').hidden = name !== 'setup';
    $('screen-sim').hidden = name !== 'sim';
    window.scrollTo(0, 0);
  }

  function startWorld(params) {
    lastParams = params;
    world = M.createWorld(params, Math.random);
    acc = 0;
    selected = -1;
    $('info').textContent = 'Tippe auf ein Feld, um es zu sehen.';
  }

  // ---------- Zeichnen ----------

  function fitCanvas(canvas, cssH) {
    var dpr = window.devicePixelRatio || 1;
    var cssW = canvas.clientWidth;
    if (cssH === undefined) cssH = canvas.clientHeight;
    var w = Math.round(cssW * dpr);
    var h = Math.round(cssH * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: cssW, h: cssH };
  }

  function drawField() {
    var c = $('field');
    var f = fitCanvas(c);
    var ctx = f.ctx;
    var n = world.size;
    var cell = f.w / n;

    ctx.fillStyle = COLORS.empty;
    ctx.fillRect(0, 0, f.w, f.w);

    for (var i = 0; i < n * n; i++) {
      var k = world.kind[i];
      if (k === M.EMPTY) continue;
      var x = i % n;
      var y = (i - x) / n;
      if (k === M.PLANT) {
        ctx.fillStyle = COLORS.plant;
        ctx.fillRect(x * cell + cell * 0.1, y * cell + cell * 0.1, cell * 0.8, cell * 0.8);
      } else {
        ctx.fillStyle = COLORS.animal;
        ctx.beginPath();
        ctx.arc((x + 0.5) * cell, (y + 0.5) * cell, cell * 0.36, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (selected >= 0) {
      var sx = selected % n;
      var sy = (selected - sx) / n;
      ctx.strokeStyle = '#222426';
      ctx.lineWidth = 2;
      ctx.strokeRect(sx * cell + 1, sy * cell + 1, cell - 2, cell - 2);
    }
  }

  function drawChart() {
    var c = $('chart');
    var f = fitCanvas(c);
    var ctx = f.ctx;
    var W = f.w;
    var H = f.h;
    var pad = { l: 34, r: 8, t: 10, b: 20 };
    var plotW = W - pad.l - pad.r;
    var plotH = H - pad.t - pad.b;

    ctx.clearRect(0, 0, W, H);

    var h = world.history;
    var maxY = 10;
    h.forEach(function (r) {
      if (r.plants > maxY) maxY = r.plants;
      if (r.animals > maxY) maxY = r.animals;
    });
    maxY = Math.ceil(maxY / 10) * 10;

    // Achsen und Hilfslinien
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = COLORS.text;
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    [0, 0.5, 1].forEach(function (frac) {
      var y = pad.t + plotH - frac * plotH;
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(W - pad.r, y);
      ctx.stroke();
      ctx.fillText(String(Math.round(maxY * frac)), 4, y + 4);
    });
    ctx.strokeStyle = COLORS.axis;
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t + plotH);
    ctx.lineTo(W - pad.r, pad.t + plotH);
    ctx.stroke();

    // Linien: bei vielen Punkten nur jeden n-ten Wert zeichnen
    var stride = Math.max(1, Math.ceil(h.length / plotW));
    var lastTick = h.length ? h[h.length - 1].tick : 0;

    function line(key, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      var first = true;
      for (var i = 0; i < h.length; i += stride) {
        var x = pad.l + (i / Math.max(1, h.length - 1)) * plotW;
        var y = pad.t + plotH - (h[i][key] / maxY) * plotH;
        if (first) { ctx.moveTo(x, y); first = false; } else { ctx.lineTo(x, y); }
      }
      if (h.length) {
        var lx = pad.l + plotW;
        var ly = pad.t + plotH - (h[h.length - 1][key] / maxY) * plotH;
        ctx.lineTo(lx, ly);
      }
      ctx.stroke();
    }
    line('plants', COLORS.plant);
    line('animals', COLORS.animal);

    ctx.fillStyle = COLORS.text;
    ctx.fillText('Schritt ' + lastTick, pad.l, H - 5);
  }

  function updateStats() {
    var c = M.counts(world);
    $('stat-tick').textContent = String(world.tick);
    $('stat-plants').textContent = String(c.plants);
    $('stat-animals').textContent = String(c.animals);
  }

  function render() {
    if (!world) return;
    drawField();
    drawChart();
    updateStats();
  }

  // ---------- Schleife ----------

  function frame(ts) {
    if (!lastTs) lastTs = ts;
    var dt = Math.min((ts - lastTs) / 1000, 0.25);
    lastTs = ts;

    if (running && world && !$('screen-sim').hidden) {
      acc += dt * speed;
      var steps = 0;
      while (acc >= 1 && steps < 30) {
        M.step(world);
        acc -= 1;
        steps++;
      }
      if (acc >= 1) acc = 0;
    }

    if (!$('screen-sim').hidden) render();
    window.requestAnimationFrame(frame);
  }

  // ---------- Eingaben ----------

  function describeCell(i) {
    var n = world.size;
    var x = i % n;
    var y = (i - x) / n;
    var k = world.kind[i];
    var what;
    if (k === M.PLANT) what = 'Pflanze';
    else if (k === M.ANIMAL) what = 'Pflanzenfresser, Energie ' + world.energy[i].toFixed(1).replace('.', ',');
    else what = 'leer';
    return 'Feld ' + (x + 1) + ' / ' + (y + 1) + ': ' + what;
  }

  function bindEvents() {
    $('btn-start').addEventListener('click', function () {
      startWorld(readParams());
      running = true;
      $('btn-toggle').textContent = 'Pause';
      showScreen('sim');
    });

    $('btn-back').addEventListener('click', function () {
      running = false;
      $('btn-toggle').textContent = 'Weiter';
      showScreen('setup');
    });

    $('btn-reset').addEventListener('click', function () {
      if (!lastParams) return;
      startWorld(lastParams);
      running = true;
      $('btn-toggle').textContent = 'Pause';
    });

    $('btn-toggle').addEventListener('click', function () {
      running = !running;
      $('btn-toggle').textContent = running ? 'Pause' : 'Weiter';
    });

    $('speed').addEventListener('input', function () {
      speed = parseInt(this.value, 10);
      $('speed-out').textContent = String(speed);
    });

    $('field').addEventListener('pointerdown', function (e) {
      if (!world) return;
      var rect = this.getBoundingClientRect();
      var n = world.size;
      var cx = Math.floor((e.clientX - rect.left) / rect.width * n);
      var cy = Math.floor((e.clientY - rect.top) / rect.height * n);
      if (cx < 0 || cy < 0 || cx >= n || cy >= n) return;
      selected = cy * n + cx;
      $('info').textContent = describeCell(selected);
    });

    document.addEventListener('keydown', function (e) {
      if (e.code === 'Space' && !$('screen-sim').hidden && e.target.tagName !== 'BUTTON') {
        e.preventDefault();
        $('btn-toggle').click();
      }
    });
  }

  buildSettings();
  bindEvents();
  showScreen('setup');
  window.requestAnimationFrame(frame);
})();
