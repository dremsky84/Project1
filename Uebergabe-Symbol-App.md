# Übergabe: eigene App nur mit Symbol-Gitter-Rätseln

Stand: Logik4Me Version 0.3 + 40 Symbol-Level je Variante. Alles ist committet und gepusht.
Repository `dremsky84/Project1`, Branch `ccr-d81d5fbb-9huu14`, Ordner `logikgitter/`.

## Auftrag für die neue Sitzung

Eine **eigene, neue App**, die ausschließlich Symbol-Gitter-Rätsel enthält. Basis ist der vorhandene Code aus Logik4Me. Die Rätselarten Zahlen, Sterne und Einstein entfallen.

Arbeitsweise (Wunsch der Nutzerin bzw. des Nutzers):
- Immer auf **Deutsch** antworten, kurz und knapp.
- **Erst Interview, dann Konzept, Code erst nach Freigabe.** Das Konzept-Dokument nutzt die Überschriften Idee / Zielplattform und Technik / Kernmechaniken / Steuerung / Bildschirme / Build und Auslieferung / Umfang Version X / Annahmen / Offene Fragen, mit "(Vorschlag)"-Markierungen.
- Entwicklung am Handy-Gefühl ausrichten: ruhig, minimalistisch, touch-first, Stil "warmes Papier" mit Dunkelmodus.
- Auslieferung als **eine einzelne HTML-Datei** (läuft von `file://`, keine ES-Module).

## Offene Entscheidungen (im Interview klären)

- Name der App und Titelbild/Icon. Die vorhandenen Bilder gehören zu "Logik4Me" (`assets/titelbild.webp`, Icons) und sollten neu erzeugt werden (Hugging Face war dafür freigegeben).
- Zielplattform: weiter reine Web-App, oder zusätzlich Android-APK / PWA?
- Menüstruktur ohne die anderen Rätselarten: Variante direkt auf dem Startbildschirm wählen?
- Fortschritts-Schlüssel: neue Speicher-Schlüssel wählen oder die von Logik4Me übernehmen (siehe unten)?
- Weitere Varianten, mehr Level, Tageslevel, Statistiken usw.

## Spielinhalt (Symbol-Gitter)

Grundregeln: Jedes Feld enthält ein Symbol. Nie mehr als zwei gleiche Symbole direkt nebeneinander (weder waagerecht noch senkrecht). Werte: 1 = Kreis, 2 = Quadrat, 3 = Dreieck (nur Variante Dreieck).

| Variante | Id | Besonderheit |
|---|---|---|
| Randzahlen | `counts` | Zahlen am Rand: so viele Kreise bzw. Quadrate in der Zeile/Spalte |
| Ausgeglichen | `balanced` | Gleich viele Kreise und Quadrate je Zeile/Spalte, keine zwei identischen Zeilen/Spalten |
| Zeichen | `signs` | "=" und "×" zwischen Feldern (gleich/verschieden), plus Ausgeglichen-Regeln |
| Verdeckt | `hidden` | Randzahlen, aber ein Teil ist mit "?" verdeckt |
| Dreieck | `triangle` | Drei Symbolarten, Randzahlen für Kreise (terrakotta) und Quadrate (grün), der Rest sind Dreiecke |

Level: 40 feste Level je Variante (Staffel 6 leicht / 7 mittel / 7 schwer, zweimal; Größen 4×4 → 6×6 → 8×8), insgesamt 200. Alle frei wählbar. Zusätzlich Zufallsmodus (Variante wählbar oder "Überraschung", Größe 6×6/8×8, Stufe), Bestzeiten je Variante und Stufe.

## Code, den man mitnimmt

Alles ohne Build-Werkzeug, klassische Skripte, globaler Namensraum `window.L4M`. Die Logikdateien laufen auch unter Node.

Behalten (Kern):
- `js/core.js` – Zufall (mulberry32 mit Seed), Bitmasken-Helfer, Löser (`solvedByPropagation`, `findSolutions`), Hinweis-Leiter (`findHint`). Hilfen `L.maxLevel(p)` und `L.reasons(p)` erlauben variantenabhängige Regelstufen.
- `js/type-symbols.js` – die gesamte Symbol-Logik mit allen 5 Varianten: `propagate`, `generate({n, diff, seed, variant})`, `rules`, `reasonsFor`, `variants`, `variantName`.
- `js/game.js` – Spielzustand, Rückgängig, Hinweis, Timer, Gewinnerkennung (ohne DOM).
- `js/render.js` – SVG-Gitter (Kreis, Quadrat, Dreieck, Randzahlen, Zeichen-Marken, Fehler- und Hinweis-Markierung).
- `js/storage.js`, `js/audio.js`, `js/app.js`, `index.html`, `css/style.css`.
- `tools/build-levels.js` (erzeugt `js/levels-data.js` mit festen Seeds), `tools/test-logic.js`, `tools/test-ui.js` (Playwright, Handy-Viewport 390×844), `tools/bundle.js` (inlinet CSS/JS/Bilder zu einer HTML-Datei).

Entfernen: `js/type-numbers.js`, `js/type-stars.js`, `js/type-einstein.js`, `js/render-einstein.js`, `js/words.js`, der Einstein-Teil in `app.js`/`index.html`/`game.js`/`core.js` (Hinweis `hintWithClues`, `skipCell`, `preferMask` werden nur von Stern- bzw. Einstein-Rätseln gebraucht und können bleiben oder wegfallen), alle Verweise in `app.js` auf `TYPES`, `INFO`, `E_SIZE`, `sizeLabel` für Einstein, sowie in den Tests und in `build-levels.js` die anderen Rätselarten.

## Wichtige technische Zusicherungen

- Jedes erzeugte Rätsel hat **genau eine Lösung** und ist **allein durch Folgern lösbar** (kein Raten). Der Generator entfernt Vorgaben gierig, solange das gilt. Die Schwierigkeit entsteht über Größe und Anteil der Vorgaben.
- Generierung ist schnell (Symbol-Gitter höchstens wenige Millisekunden). `node tools/test-logic.js 6` prüft das für alle Varianten, Größen und Stufen und muss "ALLES OK" ausgeben.
- Die Hinweis-Leiter nennt zuerst die einfachste Regel, dann eine Kette von Schlüssen. Notfall-Hinweise ("probiere eine Annahme") kamen bei Symbol-Varianten in den Tests nicht vor.
- Feste Level: Die ersten 20 je Variante sind seed-stabil. Wer die Staffel in `tools/build-levels.js` ändert, verändert die Level und entwertet gespeicherte "gelöst"-Marken.

## Speicher (localStorage)

Schlüssel `logik4me:v1`. Inhalt: `{settings:{dark,sound,timer,errors}, levels:{...}, best:{...}}`.
- Level: `symbols/<variante>:<index>` → Zeit in ms.
- Bestzeiten: Variante `counts` unter `symbols:<stufe>`, alle anderen unter `symbols/<variante>:<stufe>`.
- Eine neue App sollte einen **eigenen Schlüssel** verwenden, damit sich nichts mit Logik4Me mischt, und die Bestzeit-Schlüssel vereinheitlichen (`symbols/<variante>` auch für `counts`).

## Bekannte Stolpersteine

- SVG-Elemente ignorieren die Eigenschaft `.hidden` (stattdessen `style.display`).
- Antippen eines bereits gewählten Feldes schaltet den Wert weiter, der Hinweis wählt das Feld schon aus (nicht erneut antippen).
- Bei Dreieck liegen Randzahlen oben/links in zwei Zeilen/Spalten (Rand 108 px), bei Ausgeglichen/Zeichen gibt es keinen Rand.
- GitHub zeigt HTML nicht an, daher die Einzeldatei `Logik4Me.html` als Auslieferung (per `node tools/bundle.js`).
- `git rm` kann leere Ordner (`assets/`) entfernen, danach neu anlegen.
- Playwright ist in der Cloud-Umgebung vorinstalliert; lokal ggf. `npm i -D playwright` und `npx playwright install chromium`.

## Vorschlag für die ersten Schritte

1. Neuen Ordner/Repository anlegen, Logik4Me-Stand per `git clone` bzw. Kopie von `logikgitter/` übernehmen.
2. Kurzes Interview (Name, Plattform, Menü, Umfang) und Konzept schreiben, Freigabe abwarten.
3. Nicht benötigte Rätselarten entfernen, Tests anpassen, alle Tests grün halten.
4. Startbildschirm mit Variantenwahl, Titelbild und Icon neu gestalten.
5. Bundle bauen, auf dem Handy testen, Rückmeldung einholen.

## Stand der Tests (zuletzt)

- `node tools/test-logic.js`: ALLES OK
- `node tools/test-ui.js index.html` und `... Logik4Me.html`: ALLES OK (58 Level in der Reihe: 6 Zahlen + 40 Symbol der gewählten Variante + 6 Sterne + 6 Einstein)
