# Konzept: Einsteinrätsel für Logik4Me (Version 0.2)

## Idee
Ein weiterer Rätseltyp für Logik4Me: das Einsteinrätsel. Mehrere Häuser stehen in einer Reihe, jedes hat Eigenschaften (zum Beispiel Farbe, Getränk, Gebäck, Hobby). Aus kurzen Hinweissätzen findet der Spieler heraus, welche Eigenschaften zu demselben Haus gehören. Der Ton ist gemütlich und passt zum Papier-Stil (von dir gewünscht). Der Typ heißt im Spiel "Einsteinrätsel" (Vorschlag).

## Zielplattform und Technik
- Plattform: Web (HTML), wie bisher, im selben Ordner `logikgitter/`. Das Einsteinrätsel wird als vierter Rätseltyp ins bestehende Spiel eingebaut.
- Darstellung: klassisches Zuordnungsgitter mit Kreuzen und Häkchen (von dir gewünscht).
- Technik (Vorschlag): Das Gitter wird nicht als einzelnes SVG gezeichnet, sondern als HTML-Tabelle mit großen Tippflächen. Grund: Es enthält Text, mehrere Blöcke und scrollbare Hinweislisten.
- Anpassung am Kern (Vorschlag): Bisher hat jedes Rätsel n×n Felder und eine Wertepalette. Das Einsteinrätsel hat mehrere Blöcke, drei Feldzustände und eine Hinweisliste. Dafür wird der Spielkern so verallgemeinert, dass jeder Typ seine eigene Feldanzahl und Oberfläche mitbringt. Die drei vorhandenen Typen müssen danach unverändert funktionieren und werden erneut getestet.
- Rätsel-Erzeugung (Vorschlag): Der Generator würfelt eine Lösung, erzeugt wahre Hinweise und streicht so lange Hinweise, wie das Rätsel noch ohne Raten lösbar ist. Damit gibt es immer genau eine Lösung, wie bei den anderen Typen.
- Texte (Vorschlag): Jede Eigenschaft hat ein Verb und ein Objekt (zum Beispiel "trinkt" und "Pfefferminztee"). Daraus entstehen grammatisch saubere Sätze der Form "Wer Pfefferminztee trinkt, wohnt im roten Haus." Es gibt keine Vornamen, Grund: Namen brauchen eine andere Satzform als "Wer …".

## Kernmechaniken
- Größe und Kategorien (von dir gewünscht: bis zum Klassiker 5×5). Vorschlag:
  - Leicht: 3 Häuser, 3 Kategorien
  - Mittel: 4 Häuser, 4 Kategorien
  - Schwer: 5 Häuser, 5 Kategorien (der Klassiker, siehe offene Frage 1)
  - Die Hausposition (Haus 1 bis n, von links nach rechts) zählt als eine der Kategorien.
- Hinweisarten (von dir gewünscht: Direkt, Nachbarn, Links/Rechts, fester Platz und Entweder-oder). Vorschlag für die Zuordnung zu den Stufen:
  - Leicht: Direkt ("Wer Kakao trinkt, wohnt im roten Haus") und fester Platz ("… wohnt im mittleren Haus").
  - Mittel: zusätzlich Nachbarn ("… wohnt neben dem, der eine Katze hat") und direkt links oder rechts von.
  - Schwer: zusätzlich irgendwo links oder rechts von und Entweder-oder ("… trinkt entweder Kakao oder Kaffee").
  - Die Stufen unterscheiden sich damit in Größe und Hinweisarten (von dir gewünscht).
- Wortvorrat (Vorschlag): sechs gemütliche Kategorien mit je sieben Einträgen, zum Beispiel Hausfarbe, Getränk (Tees, Kakao), Gebäck, Hobby, Haustier, Blume. Jedes Rätsel nimmt zufällig passende Kategorien und Einträge daraus.
- Hinweise abhaken (von dir gewünscht): Jeder Hinweis lässt sich antippen und wird durchgestrichen, wenn er verbraucht ist. Der Haken wird gespeichert, solange das Rätsel offen ist (Vorschlag).
- Fehler sofort anzeigen (von dir gewünscht, abschaltbar wie bisher): Ein Häkchen auf einem falschen Feld und ein Kreuz auf einem richtigen Feld werden rot markiert.
- Hinweis-Button (von dir gewünscht): Er nennt den nächsten logischen Schritt, die Nummer des Hinweises, aus dem er folgt, und markiert das betroffene Feld. Ein zweiter Druck verrät das Ergebnis, wie bei den anderen Typen (Vorschlag).
- Rückgängig (von dir gewünscht): nimmt den letzten Feldwechsel zurück.
- Gewinn (Vorschlag): Das Rätsel gilt als gelöst, wenn alle Häkchen in den Blöcken mit der Hausposition stimmen. Alles andere folgt daraus. Kreuze sind Hilfsmarken und werden nicht verlangt.
- Timer und Bestzeiten gibt es wie bei den anderen Typen, pro Typ und Stufe.

## Steuerung
- Antippen wechselt ein Feld: leer, Kreuz (nein), Häkchen (ja), wieder leer (von dir gewünscht).
- Setzt der Spieler ein Häkchen, kommen in derselben Zeile und Spalte desselben Blocks automatisch Kreuze dazu (Vorschlag). Automatische Kreuze sind heller dargestellt und verschwinden wieder, wenn das Häkchen entfernt oder rückgängig gemacht wird.
- Schlüsse über mehrere Blöcke (A gehört zu B, B gehört zu C, also A zu C) macht der Spieler selbst. Das ist der Kern des Rätsels (Vorschlag).
- Blöcke (Vorschlag): Das Gitter besteht aus einem Block je Kategorienpaar. Am Handy ist immer ein Block groß zu sehen, mit großen Tippflächen. Über Reiter wechselt der Spieler zwischen den Blöcken. Eine kleine Übersicht zeigt, in welchen Blöcken noch etwas offen ist (siehe offene Frage 2).
- Die Hinweisliste steht über dem Gitter und ist scrollbar (Vorschlag).
- Tastatur und Maus funktionieren zusätzlich (Vorschlag).

## Bildschirme
- Hauptmenü: unverändert.
- Level-Reihe: bekommt eine vierte Gruppe "Einsteinrätsel" mit 6 Leveln. Die Bestzeiten-Tabelle bekommt eine vierte Zeile.
- Zufallsrätsel: der Typ erscheint als vierte Auswahl. Bei diesem Typ entfällt die Größenwahl, die Größe folgt der Stufe (Vorschlag, siehe offene Frage 4).
- Spielbildschirm: Hinweisliste, Blockreiter, Gitter, Aktionsleiste mit Rückgängig, Hinweis und Neustart. Die Regeln stehen darunter.
- Gelöst-Fenster, Einstellungen: unverändert.

## Build und Auslieferung
- Du arbeitest am Handy. Es gibt keinen Build-Schritt, die Seite besteht aus Dateien. Ich entwickle und teste in der Cloud-Umgebung mit einem Headless-Browser im Handy-Format.
- Auslieferung wie bisher: Dateien im Repository `dremsky84/Project1` im Ordner `logikgitter/` auf dem Entwicklungsbranch, dazu eine neu gebaute Einzeldatei `Logik4Me.html`, die ich dir zusenden kann.
- Schritte, die nur am PC gehen, gibt es in dieser Version nicht.

## Umfang Version 0.2
- Vierter Rätseltyp "Einsteinrätsel" mit drei Stufen (Leicht 3×3, Mittel 4×4, Schwer 5×5).
- 6 feste Level (je 2 pro Stufe, Vorschlag) und Zufallsmodus mit Stufenwahl.
- Hinweise abhaken, Fehleranzeige, Hinweis-Button, Rückgängig, Timer und Bestzeiten.
- Die drei bisherigen Typen bleiben unverändert spielbar und werden erneut getestet.
- Nicht enthalten: Vornamen, Bilder oder Symbole für die Eigenschaften, automatische Schlüsse über mehrere Blöcke.

## Annahmen
- Die Oberfläche bleibt auf Deutsch.
- Wortlisten und Satzbausteine schreibe ich selbst. Ich lasse sie von dir nicht vorab prüfen, du kannst sie nach dem ersten Spiel ändern lassen.
- Jedes Rätsel hat genau eine Lösung und ist ohne Raten lösbar. Der Hinweis-Button zeigt nur Schritte, die sich aus ein oder zwei Hinweisen ergeben.
- Die bisherigen Einstellungen (Dunkelmodus, Töne, Timer, Fehleranzeige) gelten auch für diesen Typ.

## Offene Fragen
1. Wie groß soll der Klassiker sein? Ich hatte vorher "150 Felder" genannt, das war falsch.
   - Variante A (Vorschlag): 5 Häuser, 5 Kategorien einschließlich der Hausposition, also 4 Eigenschaften. Das sind 10 Blöcke mit zusammen 250 Feldern.
   - Variante B: wie im Original, 5 Eigenschaften plus Hausposition. Das sind 15 Blöcke mit zusammen 375 Feldern, deutlich mehr Tippen am Handy.
2. Wie soll das Gitter am Handy aufgebaut sein?
   - Reiter mit einem Block je Ansicht (Vorschlag), oder alle Blöcke untereinander zum Scrollen, oder ein großes Treppengitter zum Zoomen.
3. Reicht es, dass das Rätsel gelöst ist, sobald alle Häkchen in den Blöcken mit der Hausposition stimmen (Vorschlag)? Oder sollen alle Blöcke komplett ausgefüllt sein?
4. Soll der Zufallsmodus beim Einsteinrätsel nur die Stufe abfragen, weil Größe und Stufe zusammenhängen (Vorschlag)?
5. Dürfen die Eigenschaften ohne Bilder auskommen, nur als Text und bei der Hausfarbe mit einem Farbpunkt (Vorschlag)?
