# Pelle Strandgut – eigener Insel-Bildschirmschoner

## Idee
Ein eigenständiger Bildschirmschoner, inspiriert von der Grundidee „Schiffbrüchiger auf winziger Insel“, aber mit eigenem Namen, eigener Figur und eigener Grafik: Pelle Strandgut, ein Einsiedler mit oranger Mütze, grauem Bart und rot gestreiftem Pulli, lebt auf einer winzigen Insel mit einer Palme und erlebt kleine, zufällige Szenen. Es gibt keine Bedienung, es läuft einfach vor sich hin. Es ist bewusst keine Kopie von „Johnny Castaway“ (Sierra, urheberrechtlich geschützt); Figur, Szenen und Grafik sind neu.

## Zielplattform und Technik
- Eine einzelne HTML-Datei (vom Nutzer gewählt), Canvas + JavaScript ohne Bibliotheken, damit sie auf dem Handy und am PC im Browser läuft.
- Pixelart im Retro-Look der 90er, intern ca. 320×200 Pixel, ganzzahlig hochskaliert (Vorschlag), Sprites als Pixel-Arrays im Code.
- Sound über WebAudio, synthetisch erzeugt (Vorschlag).

## Kernmechaniken
- Szenen-Manager: wählt zufällig die nächste Szene, dazwischen Leerlauf (Pelle sitzt, schaut, kratzt sich) (Vorschlag).
- Szenen (Vorschlag): Angeln, Sandburg bauen, Flaschenpost finden, Möwe ärgert Pelle, Schiff am Horizont (Pelle winkt, wird nicht gesehen), Hai-Flosse, Tauchen, Lagerfeuer, Kokosnuss fällt von der Palme.
- Tageszeit nach echter Uhr: Sonnenaufgang, Tag, Sonnenuntergang, Nacht mit Sternen und Mond (Vorschlag).
- Wetter: sonnig, bewölkt, Regen, Gewitter mit Blitz (Vorschlag).
- Story-Fortschritt: Pelle baut über mehrere Tage ein Floß (gespeichert im localStorage); kurz vor Fertigstellung geht ein Gag schief und die Insel startet neu (Vorschlag).

## Steuerung
- Keine Pflichtsteuerung, reiner Screensaver.
- Tippen/Klick: Vollbild an/aus (Vorschlag). Taste M oder Tippen oben rechts: Ton an/aus (Vorschlag). Taste D: Debug-Menü zum Szenen-Test (Vorschlag).

## Bildschirme
- Startbildschirm „Tippen zum Starten“ (nötig, weil Browser Ton und Vollbild nur nach Geste erlauben) (Vorschlag).
- Hauptbildschirm: die Insel-Animation.

## Build und Auslieferung
- Kein Build nötig, es ist eine einzige `index.html`.
- Du arbeitest am Handy: Ich committe die Datei auf den Branch `claude/optimistic-dirac-b7ax68` und veröffentliche sie zusätzlich als Artifact, dann kannst du sie per Link am Handy öffnen (Vorschlag).
- Hinweis: Ein echter Windows-Bildschirmschoner (.scr) wäre nur am PC baubar; hier nicht enthalten.
- In dieser Umgebung gibt es Node, Python und Java, aber kein Godot oder Android-SDK; das wird für HTML nicht gebraucht.

## Umfang Version 0.1
- Insel, Palme, Meer mit Wellen, Pelle mit Idle-Animation.
- Tag/Nacht-Zyklus nach Uhrzeit.
- 4 Szenen: Angeln, Möwe, Schiff am Horizont, Kokosnuss (Vorschlag).
- Wetter: Regen und Gewitter.
- Sound: Wellenrauschen und Szenen-Effekte.
- Danach (Version 0.2): restliche Szenen und Floß-Story.

## Annahmen
- Du willst eigene Grafik und keine Original-Assets von Sierra/Dynamix (urheberrechtlich geschützt).
- Texte und Kommentare im Code deutsch, keine Sprechblasen im Spiel.
- Das Projektverzeichnis enthält bereits andere Dateien (Character Sheets, GIF-Skripte); ich lege nur `index.html` und `Konzept.md` neu an und ändere nichts davon.

## Offene Fragen
- Entschieden: `index.html` direkt im Projektordner.
- Reicht dir 0.1 mit 4 Szenen als erster Stand, Entschieden: Floß-Geschichte ist schon in Version 0.1 enthalten.
