# Konzept: Lebenssimulation (Web)

## Idee
Eine minimalistische Simulation, in der Pflanzen und Pflanzenfresser auf einem Spielfeld leben, sich vermehren und um begrenztes Futter konkurrieren. Der Spieler stellt vor dem Start die Werte ein und beobachtet, wie sich die Populationen entwickeln. Ziel ist Beobachten und Experimentieren, nicht Gewinnen (Vorschlag).

## Zielplattform und Technik
- **Web-Browser, HTML + JavaScript ohne Framework** (Vorschlag). Begründung: läuft auf Handy und PC ohne Installation, braucht keine Build-Kette, lässt sich leicht teilen.
- Spielfeld wird mit Canvas gezeichnet (Vorschlag).
- Alles läuft lokal im Browser. Kein Server, keine Konten.
- Test im Container mit Headless-Chromium.

## Kernmechaniken
- **Spielfeld:** Raster aus Feldern (Standard 40 × 40, Vorschlag). Jedes Feld hat höchstens ein Lebewesen.
- **Pflanzen:** Bewegen sich nicht. Sie wachsen auf freien Feldern in der Nachbarschaft bestehender Pflanzen nach (Wahrscheinlichkeit siehe Variable *Pflanzenwachstum*).
- **Pflanzenfresser:** Bewegen sich zufällig auf ein Nachbarfeld. Liegt dort eine Pflanze, wird sie gefressen und Energie gewonnen.
- **Energie:** Jedes Tier verliert pro Schritt Energie. Bei 0 Energie stirbt es.
- **Vermehrung:** Hat ein Pflanzenfresser genug Energie und ein freies Nachbarfeld, entsteht mit der Vermehrungsrate ein Nachkomme. Der Elternteil gibt dafür Energie ab (Vorschlag).
- **Sterberate:** Zusätzlich stirbt jeder Pflanzenfresser pro Schritt mit dieser kleinen Wahrscheinlichkeit. Pflanzen sterben nur, wenn sie gefressen werden (Vorschlag).
- **Konkurrenz:** Pflanzen und Futter sind begrenzt. Je mehr Pflanzenfresser in den acht Nachbarfeldern eines Tieres leben, desto mehr Energie verbraucht es pro Schritt. Die Konkurrenzstärke bestimmt, wie stark dieser Effekt ist (Vorschlag).

## Steuerung
- **Handy (Touch):** Große Knöpfe für Start/Pause, Tempo (Schieberegler), Zurücksetzen. Tippen auf ein Feld zeigt die Werte dieses Feldes (Vorschlag).
- **PC:** Gleiche Knöpfe per Klick, zusätzlich Leertaste für Pause (Vorschlag).

## Bildschirme
1. **Einstellungen (Start):** Alle Variablen mit Standardwert, Knopf *Starten*.
2. **Simulation:** Spielfeld mit Punkten, darunter Zähler (Anzahl Pflanzen und Pflanzenfresser), Knopfleiste für Pause, Tempo und Zurück zu den Einstellungen.
- Keine Spielstände. Die Simulation startet bei jedem Start neu (Vorschlag).

## Build und Auslieferung
- **Umgebung:** Im Container lässt sich die Web-Version vollständig bauen und mit Headless-Chromium testen. Eine APK oder Godot-Build ist hier nicht Teil des Plans.
- **Ablage:** Spiel-Dateien im Ordner `docs/` (dort liest GitHub Pages sie), Konzept und Tests unter `simulation/`.
- **Ausprobieren auf dem Handy:** Dafür müsste GitHub Pages im Repository aktiviert werden. Das kann ich nicht selbst einstellen, du müsstest es in den Repo-Einstellungen tun (Vorschlag, optional).
- **Nicht von mir geprüft:** Das Verhalten auf deinem echten Handy. Das prüfst du nach dem ersten Stand.

## Umfang Version 0.1
- Einstellungsbildschirm mit allen Variablen aus dem Interview
- Spielfeld mit Pflanzen und Pflanzenfressern, Vermehrung, Energie, Sterben
- Gemeinsames Futter als einzige Konkurrenzform
- Kleines Diagramm unter dem Spielfeld (Pflanzen und Pflanzenfresser über die Zeit)
- Start, Pause, Tempo, Zurücksetzen, Tippen auf ein Feld zeigt seinen Inhalt
- Deutsche Oberfläche
- Nicht in 0.1: Speichern, Sounds, weitere Arten

## Variablen (Standardwerte sind Vorschläge)
| Variable | Bedeutung | Bereich | Standard |
|---|---|---|---|
| Startanzahl Pflanzen | Anfangsbestand Pflanzen | 50 – 500 | 200 |
| Startanzahl Pflanzenfresser | Anfangsbestand Tiere | 5 – 100 | 30 |
| Vermehrungsrate | Chance auf Nachkommen, wenn Bedingungen stimmen | 1 – 100 % | 40 % |
| Sterberate | Zufalls-Tod der Pflanzenfresser pro Schritt | 0 – 20 % | 2 % |
| Nahrungsmenge | Energie pro gefressener Pflanze (Vorschlag: Bedeutung so festgelegt) | 1 – 10 | 5 |
| Pflanzenwachstum | Chance, dass eine Pflanze pro Schritt neben einer Pflanze nachwächst | 0 – 10 % | 3 % |
| Lebensraumgröße | Kantenlänge des Spielfeldes | 20 – 80 | 40 |
| Konkurrenzstärke | Energieverlust durch Gedränge | 0 – 5 | 1 |

## Annahmen
- Gerät: Handy ist der Hauptweg. Die Oberfläche funktioniert auch mit Maus.
- Keine Gewinnbedingung, reine Sandbox.
- Bewegung der Tiere ist zufällig, Pflanzen sind unbeweglich.
- Bedeutung der Variablen *Nahrungsmenge*, *Pflanzenwachstum* und *Konkurrenzstärke* ist von mir festgelegt, wie oben beschrieben.
- Keine Speicherung, keine Konten, kein Server.

## Offene Fragen
- Die Bedeutungen der drei Werte (*Nahrungsmenge*, *Pflanzenwachstum*, *Konkurrenzstärke*) sind wie oben umgesetzt. Bitte beim Ausprobieren prüfen, ob sie verständlich sind.
- Die Dynamik mit den Standardwerten ist nur grob abgestimmt. Im Test wachsen die Pflanzen anfangs schnell und die Populationen schwingen danach. Wenn dir das zu schnell oder zu wild ist, passen wir die Werte an.
