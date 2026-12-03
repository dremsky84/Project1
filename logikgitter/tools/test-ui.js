/* UI-Test mit Playwright: node tools/test-ui.js [pfad/zur/index.html] [screenshot-ordner] */
var path = require('path'), fs = require('fs');
var chromium = require('playwright').chromium;
var file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
var shots = process.argv[3] || null;
if (shots) fs.mkdirSync(shots, { recursive: true });
var errors = [], fails = 0;
function check(ok, msg) { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if (!ok) fails++; }

(async function () {
  var browser = await chromium.launch();
  var ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  var page = await ctx.newPage();
  page.on('console', function (m) { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', function (e) { errors.push(String(e)); });
  page.on('dialog', function (d) { d.accept(); });
  await page.goto('file://' + file);
  async function toMenu() { while (await page.locator('#btn-back').isVisible()) await page.click('#btn-back'); }
  async function shot(n) { if (shots) await page.screenshot({ path: path.join(shots, n + '.png') }); }
  await shot('01-menue');

  /* Level-Reihe zeigt 6+40+6+6 Level (Symbol-Gitter: 40 der gewählten Variante) */
  await page.click('[data-go=levels]');
  check(await page.locator('.lv').count() === 58, 'Level-Reihe zeigt 58 Level');
  check(await page.locator('#vchips button').count() === 5, 'fünf Varianten-Schalter');
  await shot('02-levels');

  /* je Typ ein Level öffnen, Eingaben prüfen, per Hinweis lösen */
  var types = ['numbers', 'symbols', 'stars', 'einstein'];
  var runs = [['numbers'], ['symbols', 'counts'], ['symbols', 'balanced'], ['symbols', 'signs'], ['symbols', 'hidden'], ['symbols', 'triangle'], ['stars'], ['einstein']];
  for (var t = 0; t < runs.length; t++) {
    var ty = runs[t][0], vr = runs[t][1], lbl = ty + (vr ? '/' + vr : '');
    await toMenu(); await page.click('[data-go=levels]');
    if (vr) await page.click('#vchips button[data-var="' + vr + '"]');
    await page.click('.lv[data-t=' + ty + '][data-i="0"]');
    check(await page.locator(ty === 'einstein' ? '#einstein .ecell' : '#board .cell').count() > 0, lbl + ': Gitter wird gezeichnet');
    await shot('10-' + ty + '-start');

    /* Hinweis: markiert Feld und nennt Regel */
    await page.click('#act-hint');
    check((await page.textContent('#msg')).length > 10, lbl + ': Hinweis nennt eine Regel');
    check(await page.locator(ty === 'einstein' ? '.ecell.h' : '.cb.h').count() === 1, lbl + ': Hinweis-Feld hervorgehoben');
    await shot('11-' + ty + '-hinweis');

    var E = ty === 'einstein', ERR = E ? '.ecell.e' : '.cb.e';
    /* Einsteinrätsel: Feld antippen, bis der gewünschte Wert eingetragen ist (leer → Kreuz → Häkchen) */
    async function tapUntil(cell, value) {
      var blk = await page.evaluate(function (c) { return window.L4M.types.einstein.cellBlock(window.L4M.game.state().p, c); }, cell);
      await page.click('#einstein .sb[data-blk="' + blk + '"]');
      for (var t = 0; t < 4; t++) {
        var cur = await page.evaluate(function (c) { return window.L4M.game.state().entries[c]; }, cell);
        if (cur === value) return;
        await page.click('#einstein .ecell[data-i="' + cell + '"]');
      }
    }

    /* absichtlich falschen Wert setzen → Fehleranzeige → Rückgängig */
    var st = await page.evaluate(function () {
      var s = window.L4M.game.state(), i, wrong;
      if (s.p.type === 'einstein') { i = s.p.solution.indexOf(1); return { i: i, wrong: 2 }; }
      i = s.p.givens.indexOf(0);
      wrong = s.p.solution[i] % window.L4M.types[s.p.type].valueCount(s.p) + 1;
      return { i: i, wrong: wrong };
    });
    if (E) { await tapUntil(st.i, st.wrong); }
    else { await page.click('#board .cell[data-i="' + st.i + '"]'); await page.click('.pal[data-v="' + st.wrong + '"]'); }
    check(await page.locator(ERR).count() === 1, lbl + ': falsche Eingabe wird rot markiert');
    await shot('12-' + ty + '-fehler');
    await page.click('#act-undo');
    if (E) { await page.click('#act-undo'); }
    check(await page.locator(ERR).count() === 0, lbl + ': Rückgängig entfernt den Fehler');

    /* Lösen: Hinweis zweimal tippen (Regel, Wert), Wert eintragen */
    var guard = 0;
    while (guard++ < 400 && !(await page.evaluate(function () { return window.L4M.game.state().done; }))) {
      await page.click('#act-hint');
      await page.click('#act-hint');
      var h = await page.evaluate(function () { var s = window.L4M.game.state(); return s.hint && s.hint.value ? { cell: s.hint.cell, value: s.hint.value } : null; });
      if (!h) break;
      /* Der Hinweis hat das Feld bereits markiert; erneutes Antippen würde den Wert durchschalten. */
      if (E) await tapUntil(h.cell, h.value); else await page.click('.pal[data-v="' + h.value + '"]');
    }
    await page.waitForSelector('#win:not([hidden])', { timeout: 3000 });
    check(true, lbl + ': Level 1 gelöst (' + guard + ' Hinweise)');
    await shot('13-' + ty + '-geloest');
    check((await page.textContent('#win-time')).match(/^\d\d:\d\d$/) !== null, lbl + ': Zeit im Gelöst-Fenster');
    await page.click('#win-list');
  }

  /* Speicherstand: drei gelöste Level markiert, Bestzeiten gefüllt */
  check(await page.locator('.lv.done').count() === 4, 'gelöste Level sind markiert (Zahlen, Dreieck, Sterne, Einstein)');
  check(await page.locator('.best td:not(:first-child)').filter({ hasText: /\d\d:\d\d/ }).count() >= 8, 'Bestzeiten werden angezeigt');
  await shot('20-levels-nach-loesen');

  /* Zufallsrätsel für jeden Typ */
  for (var k = 0; k < types.length; k++) {
    await toMenu(); await page.click('[data-go=random]');
    await page.click('#rnd-type button[data-k="' + k + '"]');
    if (types[k] === 'symbols') { await page.click('#rnd-var button[data-k="5"]'); check(await page.locator('#rnd-var button').count() === 6, 'Zufall: 5 Varianten + Überraschung'); }
    if (types[k] !== 'einstein') await page.click('#rnd-size button[data-k="1"]');
    await page.click('#rnd-diff button[data-k="2"]');
    await page.click('#rnd-go');
    await page.waitForSelector('#screen-game:not([hidden])', { timeout: 15000 });
    check(await page.locator(types[k] === 'einstein' ? '#einstein .ecell' : '#board .cell').count() > 0, types[k] + ': Zufallsrätsel groß/schwer erzeugt');
  }
  await shot('30-zufall');

  /* Einstellungen: Dunkelmodus, Timer */
  await toMenu(); await page.click('[data-go=settings]');
  await page.check('#set-dark');
  check(await page.getAttribute('html', 'data-theme') === 'dark', 'Dunkelmodus schaltet um');
  await shot('40-einstellungen-dunkel');
  await toMenu(); await page.click('[data-go=levels]'); await page.click('.lv[data-t=stars][data-i="2"]');
  await shot('41-stars-dunkel');
  check(await page.locator('#timer').isVisible(), 'Timer sichtbar');
  await toMenu(); await page.click('[data-go=settings]');
  await page.uncheck('#set-timer');
  await toMenu(); await page.click('[data-go=levels]'); await page.click('.lv[data-t=symbols][data-i="2"]');
  check(await page.locator('#timer').isHidden(), 'Timer abschaltbar');

  /* Seite neu laden: Fortschritt bleibt */
  await page.reload(); await page.click('[data-go=levels]');
  check(await page.locator('.lv.done').count() === 4, 'Fortschritt bleibt nach Neuladen erhalten');

  /* Kein horizontales Scrollen */
  var sw = await page.evaluate(function () { return document.documentElement.scrollWidth <= window.innerWidth; });
  check(sw, 'kein horizontales Scrollen am Handy');

  check(errors.length === 0, 'keine Konsolenfehler' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close();
  console.log(fails ? 'FEHLGESCHLAGEN: ' + fails : 'ALLES OK');
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.error(e); process.exit(1); });
