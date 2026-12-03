# Konzept: Symbol-Gitter mit Varianten für Logik4Me (Version 0.3)

## Idee
Das Symbol-Gitter macht dir am meisten Spaß, deshalb bekommt es mehr Inhalt: vier neue Regelvarianten neben der heutigen, und jede Variante mit 20 festen Leveln. Das Spielgefühl bleibt ruhig und minimalistisch. Die Varianten sind Abwandlungen derselben Grundidee: Symbole im Raster verteilen, ohne zu raten.

## Zielplattform und Technik
- Plattform: Web (HTML), wie bisher, im Ordner `logikgitter/`. Es kommt kein neuer Rätseltyp im Menü dazu. Die Varianten leben innerhalb des Symbol-Gitters (von dir gewählt).
- Technik (Vorschlag): Der bestehende Typ `symbols` bekommt ein Feld `variant`. Löser, Generator und Zeichnung lesen die Regeln der Variante. Die drei anderen Typen bleiben unverändert.
- Erzeugung (Vorschlag): Wie bisher werden Vorgaben (und wo es passt Randzahlen) so lange gestrichen, wie das Rätsel noch ohne Raten lösbar ist. Damit gibt es immer genau eine Lösung.
- Neue Löserregeln (Vorschlag): Für "keine zwei gleichen Zeilen" und für die Zeichen zwischen Feldern kommen eigene Regelstufen und eigene Hinweistexte dazu. Der Hinweis-Button erklärt also auch bei den Varianten die Regel, nach der das Feld folgt.

## Kernmechaniken
Alle Varianten teilen die Grundregel "nie mehr als zwei gleiche Symbole in Reihe" (Vorschlag). Sie unterscheiden sich darin, was zusätzlich gilt.

1. **Randzahlen** (die heutige Variante, Vorschlag für den Namen): Randzahlen zeigen, wie viele Kreise in der Zeile oder Spalte stehen.
2. **Ausgeglichen** (von dir gewählt, Vorschlag für den Namen): In jeder Zeile und Spalte stehen gleich viele Kreise und Quadrate. Keine zwei Zeilen und keine zwei Spalten sind gleich. Es gibt keine Randzahlen. Gittergrößen sind gerade: 4×4, 6×6, 8×8.
3. **Zeichen** (von dir gewählt als "Gleich- und Ungleich-Zeichen"): Zwischen manchen Nachbarfeldern steht ein "=" (gleiches Symbol) oder ein "×" (verschiedene Symbole). Grundlage sind die Regeln der Variante "Ausgeglichen" (Vorschlag).
4. **Verdeckt** (von dir gewählt als "Verdeckte Randzahlen"): Wie "Randzahlen", aber nur ein Teil der Randzahlen ist sichtbar, die anderen zeigen ein Fragezeichen (Vorschlag: Je schwerer die Stufe, desto mehr sind verdeckt).
5. **Dreieck** (von dir gewählt, Empfehlung siehe unten): Drei Symbole: Kreis, Quadrat und Dreieck.
   - Empfehlung (Vorschlag): Am Rand stehen Zahlen für Kreise und Quadrate, die Dreiecke ergeben sich daraus. Die Zahlen sind in den Farben der Symbole gesetzt, damit man sie sofort zuordnet. Dazu gilt "nie mehr als zwei gleiche in Reihe".
   - Gründe: Es bleibt nahe am heutigen Spiel, es geht mit jeder Gittergröße (nicht nur 6×6 und 9×9), und die Randzahlen geben dem Löser sichere Anhaltspunkte. Die Variante "gleich viele von jeder Art" wäre eleganter, passt aber nur zu zwei Größen und liefe fast ohne Zahlen, das macht sie schwer zu balancieren. "Nur nie drei in Reihe" ergäbe ohne Zählen sehr viele mögliche Lösungen und damit viele Vorgaben.
   - Ich prüfe vor dem Bau mit dem Generator, ob die Empfehlung gut lösbare Rätsel liefert, und sage dir Bescheid, falls nicht.
- Level (von dir gewählt): 20 feste Level je Variante, also 100 Level. Aufbau (Vorschlag): Level 1 bis 6 leicht, 7 bis 13 mittel, 14 bis 20 schwer. Die Größen steigen dabei von 4×4 über 6×6 bis 8×8.
- Die Level sind wie bisher frei wählbar (von dir gewählt), ohne Freischaltung.
- Jede Variante bleibt für sich (von dir gewählt), es gibt keine Mischformen.

## Steuerung
- Bei den Varianten mit zwei Symbolen bleibt alles wie heute: Feld antippen, Symbol aus der Leiste wählen, erneutes Antippen wechselt (leer, Kreis, Quadrat, leer).
- Bei "Dreieck" hat die Leiste drei Symbole, und erneutes Antippen wechselt leer, Kreis, Quadrat, Dreieck, leer (Vorschlag).
- Hinweis-Button, Rückgängig, Fehleranzeige, Timer und Töne gelten für alle Varianten.

## Bildschirme
- **Level-Reihe:** Das Symbol-Gitter bekommt eine Reihe Variantenwahl über dem Level-Raster (Vorschlag: fünf Auswahlfelder). Darunter stehen die 20 Level der gewählten Variante, mit Fortschrittsanzeige "gelöst von 20" (Vorschlag).
- **Zufallsrätsel:** Beim Symbol-Gitter erscheint eine Zeile für die Variante. Sie ist wählbar und hat zusätzlich die Auswahl "Überraschung", die eine Variante würfelt (von dir gewählt: beides). Die geltenden Regeln stehen unter dem Rätsel.
- **Bestzeiten:** Je Variante und Stufe eine Zeile (Vorschlag). Die vorhandenen Bestzeiten für das heutige Symbol-Gitter gehören danach zur Variante "Randzahlen".
- **Spielbildschirm:** wie bisher. Die Regeltexte unter dem Gitter passen sich der Variante an.
- Zeichnung der neuen Elemente (Vorschlag): Gleich-/Ungleich-Zeichen als kleine runde Marken auf der Kante zwischen zwei Feldern. Verdeckte Randzahlen als Fragezeichen in Grau. Dreiecke in einem dritten Farbton neben Terrakotta und Salbeigrün.

## Build und Auslieferung
- Ohne Build-Schritt, wie bisher. Entwicklung und Test laufen in der Cloud mit einem Headless-Browser im Handy-Format.
- Auslieferung: Dateien im Repository `dremsky84/Project1` im Ordner `logikgitter/` auf dem Entwicklungsbranch, dazu eine neu gebaute Einzeldatei `Logik4Me.html`, die ich dir zusenden kann.
- Die Einzeldatei wächst durch die 100 Symbol-Level etwas (Vorschlag: auf rund 250 KB geschätzt).
- Schritte, die nur am PC gehen, gibt es in dieser Version nicht.

## Umfang Version 0.3
- Fünf Varianten im Symbol-Gitter (Randzahlen, Ausgeglichen, Zeichen, Verdeckt, Dreieck).
- 20 feste Level je Variante, jedes eindeutig lösbar und ohne Raten lösbar.
- Zufallsmodus mit Variantenwahl und "Überraschung".
- Variantenwahl in der Level-Reihe, Bestzeiten je Variante.
- Löserregeln und Hinweistexte für alle Varianten.
- Erweiterte Tests für Logik und Oberfläche. Die anderen drei Rätseltypen werden erneut getestet.
- Nicht enthalten: Mischformen aus Varianten, Freischaltung von Leveln, neue Gittergrößen ab 10×10.

## Annahmen
- Die Namen der Varianten sind Arbeitsnamen und lassen sich leicht ändern.
- Die heutigen 6 Symbol-Level werden durch die neuen 20 Level der Variante "Randzahlen" ersetzt. Gelöst-Markierungen der alten Level entfallen dadurch. Die Bestzeiten je Stufe bleiben erhalten.
- Alle Varianten benutzen dieselben Stufen Leicht, Mittel und Schwer.
- Die Einstellungen (Dunkelmodus, Töne, Timer, Fehleranzeige) gelten für alle Varianten.

## Offene Fragen
1. Bist du mit meiner Empfehlung für das Dreieck einverstanden (Randzahlen für Kreise und Quadrate, Dreiecke folgen daraus)?
2. Dürfen die alten 6 Symbol-Level durch die neuen 20 ersetzt werden, auch wenn dadurch die Gelöst-Markierungen der alten Level wegfallen?
3. Passt die Aufteilung der Level in 6 leichte, 7 mittlere und 7 schwere (Vorschlag), oder soll es mehr leichte geben?
4. Passen die Namen "Randzahlen", "Ausgeglichen", "Zeichen", "Verdeckt" und "Dreieck", oder hast du bessere?
