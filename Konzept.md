# Konzept: Logik4Me

## Idee
Ein ruhiges, minimalistisches Rätselspiel mit Logikrätseln im Raster. Der Spieler löst Gitter allein durch Schlussfolgern, ohne Raten. Der Name ist "Logik4Me" (von dir festgelegt). Der Spielstil ist ruhig und entspannt, mit wenig Ablenkung.

## Zielplattform und Technik
- Plattform: Web (HTML), im Handy-Browser spielbar. Das hast du so gewählt.
- Ordner: Das Spiel liegt in einem eigenen Unterordner `logikgitter/` (von dir gewählt). Die vorhandenen Charakter-Sheets und GIFs bleiben unberührt.
- Technik (Vorschlag): reines HTML, CSS und JavaScript ohne Framework, in kleinen Dateien (Gitter-Logik, Generator, Oberfläche, Speicherstand). Grund: kein Build nötig, läuft überall, leicht zu testen.
- Speicherung (Vorschlag): Fortschritt, Bestzeiten und Einstellungen im `localStorage` des Browsers.
- Grafik (Vorschlag): Das Gitter besteht aus SVG und CSS. Mit Hugging Face erzeugte Bilder nur für Titelbild, App-Symbol und Level-Paket-Motive, nicht für das Gitter selbst (Grund: scharfe Linien bleiben bei jeder Größe sauber).
- Optik: Farbstimmung "warmes Papier" (von dir gewählt). Vorschlag: cremefarbener Hintergrund, dunkelbraune Linien, gedämpfte Akzente (Terrakotta, Salbeigrün). Im Dunkelmodus ein warmes, dunkles Braun statt reinem Schwarz (Vorschlag).

## Kernmechaniken
- Alle drei Rätseltypen sind in Version 0.1 enthalten (von dir gewählt):
  1. Zahlen-Gitter (Vorschlag): jede Zahl pro Zeile und Spalte einmal, mit Zusatzhinweisen (Größer/Kleiner-Zeichen). Gitter 4x4 bis 6x6.
  2. Symbol-Gitter (Vorschlag): Felder mit Kreis oder Quadrat füllen, Randzahlen und Regel "nie drei gleiche in Reihe".
  3. Bereichs-Gitter (Vorschlag): farbige Zonen, genau ein Stern pro Zeile, Spalte und Zone, Sterne berühren sich nicht.
- Rätsel entstehen auf zwei Wegen (von dir gewünscht): handgemachte Level-Reihe mit Lernkurve und ein Zufallsmodus mit automatisch erzeugten Rätseln.
- Der Generator garantiert, dass jedes Rätsel genau eine Lösung hat (Vorschlag).
- Schwierigkeitsstufen: Leicht, Mittel, Schwer (Vorschlag).
- Hilfen (gewünscht): Fehler werden sofort markiert, ein Hinweis-Button zeigt den nächsten logischen Schritt, Rückgängig nimmt Züge zurück.
- Timer (gewünscht): optional einblendbar, Bestzeiten pro Rätseltyp und Stufe.

## Steuerung
Touch zuerst (gewünscht): Feld antippen, dann Wert aus einer Leiste unten wählen. Erneutes Antippen wechselt oder löscht den Wert (Vorschlag). Große Tippflächen. Maus und Tastatur funktionieren zusätzlich (Vorschlag: Pfeiltasten, Zifferntasten, Strg+Z).

## Bildschirme
- Titelbild / Hauptmenü
- Levelauswahl mit drei Paketen (Zahlen, Symbole, Bereiche) und Häkchen für gelöste Level (Vorschlag)
- Zufallsmodus mit Auswahl von Typ, Gittergröße und Stufe (Vorschlag)
- Spielbildschirm mit Gitter, Eingabeleiste, Hinweis, Rückgängig, optionalem Timer
- Gelöst-Bildschirm mit Zeit und Bestzeit
- Einstellungen: Dunkelmodus, Sound an/aus, Timer an/aus, Fortschritt zurücksetzen
- Bestzeiten (Vorschlag: eigener Abschnitt in der Levelauswahl)

## Build und Auslieferung
- Du arbeitest am Handy, hier gibt es keine lokale Toolchain für ein Android-Paket. Das Spiel braucht als Web-Seite aber keinen Build.
- Ich entwickle und teste in dieser Cloud-Umgebung (Node, Python und ein Headless-Browser sind vorhanden).
- Auslieferung (von dir gewählt): Die Dateien liegen im Repository `dremsky84/Project1` im Ordner `logikgitter/`, auf dem Entwicklungsbranch. Ein Link über GitHub Pages ist nicht Teil dieser Version.
- Ein Android-APK ist nicht Teil von 0.1. Später möglich über einen GitHub-Build (Vorschlag: Capacitor).
- Schritte, die nur am PC gehen, gibt es in dieser Version nicht.

## Umfang Version 0.1
Mittlerer Umfang (gewünscht). Vorschlag für den ersten spielbaren Stand:
- Alle drei Rätseltypen, dafür je 6 handgemachte Level (Vorschlag) und ein Zufallsmodus mit zwei Gittergrößen und drei Stufen.
- Fehleranzeige, Hinweis, Rückgängig, optionaler Timer mit Bestzeiten.
- Speicherstand im Browser.
- Hell und Dunkel, ruhige Sounds (abschaltbar).
- Grafik: minimalistisch in SVG, dazu Titelbild und Symbol über Hugging Face.

## Annahmen
- Die Oberfläche ist auf Deutsch (Annahme).
- Das Spiel braucht keinen Account und keine Verbindung nach dem Laden (Annahme).
- Keine Werbung, keine Käufe (Annahme).
- Die Hugging-Face-Bilder erstelle ich mit den dort verfügbaren Bildmodellen. Sie sind nur Zierde.
- Ein Hinweis zeigt einen logisch herleitbaren Schritt, keine bloße Lösung (Annahme).
- Ohne GitHub Pages öffnest du das Spiel am Handy über die Datei im Repository. Ob das direkt im Browser sauber läuft, prüfe ich beim Bau (Annahme).

## Offene Fragen
Keine. Es fehlt nur deine Freigabe, damit ich mit Version 0.1 beginne.
