# Johnny Castaway – Nachbau

## Idee
Ein Nachbau des Sierra-Screensavers „Johnny Castaway“ von 1992: Ein Schiffbrüchiger lebt auf einer winzigen Insel mit einer Palme und erlebt kleine, zufällige Szenen. Es gibt keine Bedienung, es läuft einfach vor sich hin. Der Name „Johnny“ und die Szenen-Auswahl sind angelehnt ans Original; die Sprites werden komplett neu gezeichnet (Vorschlag).

## Zielplattform und Technik
- Eine einzelne HTML-Datei (vom Nutzer gewählt), Canvas + JavaScript ohne Bibliotheken, damit sie auf dem Handy und am PC im Browser läuft.
- Pixelart im Stil des Originals, intern ca. 320×200 Pixel, ganzzahlig hochskaliert (Vorschlag), Sprites als Pixel-Arrays im Code.
- Sound über WebAudio, synthetisch erzeugt (Vorschlag).

## Kernmechaniken
- Szenen-Manager: wählt zufällig die nächste Szene, dazwischen Leerlauf (Johnny sitzt, schaut, kratzt sich) (Vorschlag).
- Szenen (Vorschlag): Angeln, Sandburg bauen, Flaschenpost finden, Möwe ärgert Johnny, Schiff am Horizont (Johnny winkt, wird nicht gesehen), Hai-Flosse, Tauchen, Lagerfeuer, Kokosnuss fällt von der Palme.
- Tageszeit nach echter Uhr: Sonnenaufgang, Tag, Sonnenuntergang, Nacht mit Sternen und Mond (Vorschlag).
- Wetter: sonnig, bewölkt, Regen, Gewitter mit Blitz (Vorschlag).
- Story-Fortschritt: Johnny baut über mehrere Tage ein Floß (gespeichert im localStorage); kurz vor Fertigstellung geht ein Gag schief und die Insel startet neu (Vorschlag).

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
- Insel, Palme, Meer mit Wellen, Johnny mit Idle-Animation.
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
- Soll die Datei `index.html` im Projektordner liegen, oder lieber in einem Unterordner `johnny-castaway/`?
- Reicht dir 0.1 mit 4 Szenen als erster Stand, oder soll das Floß schon drin sein?
