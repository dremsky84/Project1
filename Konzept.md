# Konzept: Logikgitter-Spiel

## Idee
Ein ruhiges, minimalistisches Rätselspiel mit Logikrätseln im Raster. Der Spieler löst Gitter allein durch Schlussfolgern, ohne Raten. Der Spielname ist noch offen (Vorschlag: "Gitterruhe"). Der Spielstil ist ruhig und entspannt, mit wenig Ablenkung.

## Zielplattform und Technik
- Plattform: Web (HTML), im Handy-Browser spielbar. Das hast du so gewählt.
- Technik (Vorschlag): reines HTML, CSS und JavaScript ohne Framework, in kleinen Dateien (Gitter-Logik, Generator, Oberfläche, Speicherstand). Grund: kein Build nötig, läuft überall, leicht zu testen.
- Speicherung (Vorschlag): Fortschritt, Bestzeiten und Einstellungen im `localStorage` des Browsers.
- Grafik (Vorschlag): Das Spiel besteht hauptsächlich aus SVG und CSS. Mit Hugging Face erzeugte Bilder nur für Titelbild, App-Symbol und evtl. Level-Pakete-Motive, nicht für das Gitter selbst (Grund: scharfe Linien bleiben bei jeder Größe sauber).

## Kernmechaniken
- Mix aus Rätseltypen als Level-Pakete (Vorschlag):
  1. Zahlen-Gitter: jede Zahl pro Zeile und Spalte einmal, mit Zusatzhinweisen (Größer/Kleiner-Zeichen). Gitter 4x4 bis 6x6 (Vorschlag).
  2. Symbol-Gitter: Felder mit Kreis oder Quadrat füllen, Randzahlen und Regel "nie drei gleiche in Reihe" (Vorschlag).
  3. Bereichs-Gitter: farbige Zonen, genau ein Stern pro Zeile, Spalte und Zone, Sterne berühren sich nicht (Vorschlag).
- Rätsel entstehen auf zwei Wegen: handgemachte Level-Reihe mit Lernkurve und ein Zufallsmodus mit automatisch erzeugten Rätseln (beides gewünscht).
- Der Generator muss garantieren, dass jedes Rätsel genau eine Lösung hat (Vorschlag).
- Schwierigkeitsstufen: Leicht, Mittel, Schwer (Vorschlag).
- Hilfen (gewünscht): Fehler werden sofort markiert, ein Hinweis-Button zeigt den nächsten logischen Schritt, Rückgängig nimmt Züge zurück.
- Timer (gewünscht): optional einblendbar, Bestzeiten pro Rätseltyp und Stufe.

## Steuerung
Touch zuerst (gewünscht): Feld antippen, dann Wert aus einer Leiste unten wählen. Erneutes Antippen wechselt oder löscht den Wert (Vorschlag). Große Tippflächen. Maus und Tastatur funktionieren zusätzlich (Vorschlag: Pfeiltasten, Zifferntasten, Strg+Z).

## Bildschirme
- Titelbild / Hauptmenü
- Levelauswahl mit Paketen (Zahlen, Symbole, Bereiche) und Sternen/Häkchen für gelöste Level
- Zufallsmodus mit Auswahl von Typ, Gittergröße und Stufe (Vorschlag)
- Spielbildschirm mit Gitter, Eingabeleiste, Hinweis, Rückgängig, optionalem Timer
- Gelöst-Bildschirm mit Zeit und Bestzeit
- Einstellungen: Dunkelmodus, Sound an/aus, Timer an/aus, Fortschritt zurücksetzen
- Bestzeiten (Vorschlag: Teil der Einstellungen oder Levelauswahl)

## Build und Auslieferung
- Du arbeitest am Handy, hier gibt es keine lokale Toolchain für ein Android-Paket. Das Spiel braucht als Web-Seite aber keinen Build.
- Ich entwickle und teste in dieser Cloud-Umgebung (Node, Python und ein Headless-Browser sind vorhanden) und lege die Dateien in `/home/user/Project1` ab.
- Auslieferung (Vorschlag): Veröffentlichung über GitHub Pages aus dem Repository `dremsky84/project1`, damit du das Spiel per Link auf dem Handy öffnen kannst. Das aktivieren und prüfen wir nach deiner Freigabe.
- Ein Android-APK ist nicht Teil dieser Version. Später möglich über einen GitHub-Build (Vorschlag: Capacitor), nicht jetzt.
- Schritte, die nur am PC gehen, gibt es in dieser Version nicht.

## Umfang Version 0.1
Mittlerer Umfang (gewünscht). Vorschlag für den ersten spielbaren Stand:
- Zwei Rätseltypen: Zahlen-Gitter und Symbol-Gitter. Das Bereichs-Gitter folgt in 0.2.
- Je 10 handgemachte Level und ein Zufallsmodus mit zwei Gittergrößen und drei Stufen.
- Fehleranzeige, Hinweis, Rückgängig, optionaler Timer mit Bestzeiten.
- Speicherstand im Browser.
- Hell und Dunkel, ruhige Sounds (abschaltbar).
- Grafik: minimalistisch in SVG, dazu ein Titelbild und Symbol über Hugging Face.

## Annahmen
- Die Spielsprache der Oberfläche ist Deutsch (Annahme).
- Das Spiel braucht keinen Account und keine Verbindung nach dem Laden (Annahme).
- Keine Werbung, keine Käufe (Annahme).
- Die Hugging-Face-Bilder erstelle ich mit den dort verfügbaren Bildmodellen. Sie sind nur Zierde.
- Ein Hinweis zeigt einen logisch herleitbaren Schritt, keine bloße Lösung (Annahme).

## Offene Fragen
1. Welchen Namen soll das Spiel tragen (oder darf es "Gitterruhe" bleiben)?
2. Soll in Version 0.1 wirklich das Bereichs-Gitter fehlen, oder lieber alle drei Typen mit weniger Levels?
3. Soll das Spiel zuerst über GitHub Pages erreichbar sein, oder reicht dir zunächst die Datei im Repository?
4. Welche Farbstimmung gefällt dir (z. B. warmes Papier, kühles Blau, Pastell)?
5. Der Projektordner enthält Charakter-Sheets und GIFs aus einem anderen Projekt. Sollen sie unberührt bleiben und das Spiel in einen eigenen Unterordner (Vorschlag: `logikgitter/`)?
