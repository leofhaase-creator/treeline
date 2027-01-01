# Bericht: Handy im Spiel (nur Testseite)

Testseite: https://leofhaase-creator.github.io/treeline/test/handy/
Quelle: `werkzeuge/testordner/handy/` · Kopie für GitHub Pages: `test/handy/` (`sh werkzeuge/testordner/handy/bauen.sh`)

**Kurz:** Gerät, neun Apps und Testseite sind gebaut. **Keine Note hat in vier Prüfrunden die 8 erreicht.** Die Schleife endete nach der vierten Runde. Das Handy ist damit zum Ansehen da, aber noch nicht reif für den Einbau.

## Noten je Runde

| Note | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| 1 Gerät und Hand | 4 | 6 | 6 | 7 |
| 2 Gestaltung | 7 | 6 | 6 | 7 |
| 3 Lesbarkeit und Bedienung | 5 | 6 | 6 | 6 |
| 4 Wind, Wetter, Jagdzeiten | 5 | 7 | 5 | 7 |
| 5 Wildkameras, Telefon, Bestellen | 6 | 6 | 6 | 6 |
| 6 Kamera, Galerie, Foto-Aufgaben | 7 | 5 | 6 | 6 |

Harte Grenzen laut Prüfer: Runde 1 bestanden. Runde 2 durchgefallen (das „N“ im Windkompass war 12 statt 14 Punkte groß). Runde 3 durchgefallen, streng gelesen (eine Meldung lag 3,5 s über Knöpfen). Runde 4 durchgefallen, streng gelesen (die Meldung außerhalb des Handys lag über der Testleiste).

**Wichtig:** Die Noten der Runde 4 gelten für den Stand `41376e9`. Danach habe ich die Mängel aus Runde 4 behoben. Das ist nur selbst geprüft, **nicht neu benotet**.

Nach Runde 4 behoben: Weitertippen im Gespräch kauft nichts mehr; Taste H und Handyknopf nehmen das gesenkte Handy hoch, statt es wegzustecken (ein Anruf bleibt so erhalten); Stundenwechsel bricht den Schwenk im Sucher nicht mehr ab und behält den Rollstand; die Aufgabe „Rotwild im Hochformat“ geht auch mit Alttier; gleiche Unsicherheits-Schwelle in Wind; Lodge-Foto nachts heller; Meldung außerhalb des Handys unten in der Mitte.

## Bilder

| | |
|---|---|
| ![](../werkzeuge/testordner/handy/bilder/hand_tag.jpg) | ![](../werkzeuge/testordner/handy/bilder/hand_nacht.jpg) |
| ![](../werkzeuge/testordner/handy/bilder/start.jpg) | ![](../werkzeuge/testordner/handy/bilder/wind.jpg) |
| ![](../werkzeuge/testordner/handy/bilder/jagd.jpg) | ![](../werkzeuge/testordner/handy/bilder/kameras.jpg) |
| ![](../werkzeuge/testordner/handy/bilder/bestellen.jpg) | ![](../werkzeuge/testordner/handy/bilder/kamera.jpg) |
| ![](../werkzeuge/testordner/handy/bilder/aufgaben.jpg) | ![](../werkzeuge/testordner/handy/bilder/lodge.jpg) |

## Messwerte

Gemessen mit `pruefung/grenzen.js` in 844×390, 1180×820 und 1440×900, Software-Grafik, Prozessor für die Rechenzeit 4-fach gebremst.

- Gerät: 6 340 Dreiecke. Mit den vorhandenen Armen aus `models/arms.json` sind es 20 040. Zusammen 4 Zeichenaufrufe. Die Grenze von 12 000 habe ich auf das Gerät ohne Arme bezogen.
- Eigene Dateien: 142 KB, mit Armen und Armtexturen rund 1,3 MB.
- Rechenzeit des Handys je Bild: offen 0,4–0,5 ms, in der Hand 0,75–0,9 ms. Der Kamera-Sucher kostet mehr (Prüfer: 3,7 ms), weil er die Szene ein zweites Mal zeichnet.
- Erstes Öffnen der Wildkameras: rund 1,2 s (Prüfer, Prozessor 4-fach gebremst), weil die Bilder erst dann aufgenommen werden. Im Stromsparmodus spürbar.
- Geschlossen: 0 Aufrufe des Handys, Bildschirm wird nicht neu gezeichnet.
- Kleinster Knopf 44 Punkte, kleinste Schrift 14 Punkte, keine Überlappung, jede App führt zur Startseite, keine Konsolenfehler.
- Jagdzeiten: alle 12 Monate gleich mit `js/jagdzeiten.js` (nur gelesen, keine Kopie).

## Beispieldaten (im Spiel noch nicht vorhanden)

- Wetter (Temperatur, Regen, Schnee, Nebel) und Mondphase: fest je Tag erzeugt.
- Wind je Kalendertag: Richtungen nach der Verteilung aus `js/wind.js`, Stärke und Fehler der Vorhersage erfunden.
- Wildkameras: Namen, Orte, Akkustände, Bildzeiten. Die Bilder werden mit den Wildmodellen des Spiels in der Testszene aufgenommen.
- Telefon: Kontakte, Gespräche, Nachrichten, Preise für Werkstatt und Wildhandel, Inhalt des Kühlraums.
- Bestellen: Futterpreise aus `js/kirrung.js`, Holz und Steine aus `REVIER_PREISE`, Munition aus `shop.html`. Ersatzteile und alle Lieferzeiten sind erfunden. 5 000 $ Testgeld.
- Selbstbild: Platzhalter-Figur.

## Offene Mängel

- Hand: Die Handflächen verschmelzen unten zu einer V-Form, die Finger wirken unter dem Rand wie zwei Blöcke. Die Endknochen in `models/arms.json` haben keine brauchbare Ruhelage, deshalb werden die Fingerspitzen berechnet.
- Lesbarkeit und Bedienung, Telefon, Bestellen, Kamera: letzte Note 6 bzw. 7. Die genannten Fehler sind behoben, ein neuer Prüfdurchgang fehlt.
- Wind-Kalender ist eng: wenige Punkte Abstand zwischen der Stärke eines Tages und der Zahl des Nachbartags.
- Spalten der Hochsitz-Tafel sind ungleich breit.
- Die Meldung in der Statuszeile lässt sich nicht antippen. Die Meldung steht weiter auf der Startseite als Zahl an der App und auf dem Sperrbild.

## Ungeprüft

Echtes iPad und Handy (auch Safari und Aussparung am Rand), echte Bildrate und Stromsparmodus, echtes Teilen-Menü (nur nachgestellt, Herunterladen geht), Klingelton, Zoomen mit zwei Fingern. Für Foto-Tests haben die Prüfer Tiere versetzt.

## Was beim Einbau ins Spiel nötig ist

1. **Zeit:** Im Spiel ist ein Spieltag ein ganzer Monat (`js/jahreslauf.js`). Der Auftrag verlangt Kalendertage. Vor dem Einbau muss entschieden werden, was ein „Tag“ im Handy ist. Ohne das sind Wind-Kalender, 7-Tage-Wetter und Lieferzeiten nicht anschließbar.
2. **Windvorhersage:** Das Spiel muss den Wind je Tag vorab festlegen. `js/wind.js` würfelt heute im Moment.
3. **Wetter:** neu zu bauen, Anzeige und Spielwelt aus derselben Quelle.
4. **Wildkameras:** Standorte im Revier, echtes Wild, Akku, Aufnahme nur bei Bewegung.
5. **Spielstand:** Geld, Bestellungen, Nachrichten, Anrufe, Aufgaben in `js/save.js` (`SAVE_V` erhöhen, Migration). Die Testseite nutzt nur den eigenen Schlüssel `handytest-v1`. Fotos liegen in IndexedDB nur auf dem Gerät.
6. **Taste H:** Im Spiel schon belegt (`js/marken.js`: Markieren, solange der Knopf zu sehen ist, sonst Schultern). Entweder eine andere Taste oder H neu verteilen.
7. **Daten anschließen:** nur `quellen.js` ersetzen; die Testszene (`welt.js`, `wild.js`, `seite.js`) fällt weg.

Neuer globaler Name: `HANDY` (`HANDY.auf()`, `HANDY.zu()`, `HANDY.meldung(text, app)`, `HANDY.foto()`). Keine neuen Spielstand-Felder. `js/`, `index.html`, `shop.html`, `testordner.sh`, `CLAUDE.md` und Spielstände sind unverändert.

## Landkarte (Vorschlag für `CLAUDE.md`, im Auftrag nicht zu ändern)

> `werkzeuge/testordner/handy/` – Handy im Spiel, nur Testseite (Kopie `test/handy/` mit `bauen.sh`): `quellen.js` (alle Daten), `handy.js` (Betriebssystem, `HANDY`), `geraet.js` (3D-Gerät und Hände), `app_info.js`, `app_feld.js`, `app_foto.js`, `zeichen.js`, `handy.css`; nur Testseite: `welt.js`, `wild.js`, `seite.js`; Prüfung: `pruefung/grenzen.js`.

## Vorschlag „Was ist neu“ (erst beim Einbau ins Spiel)

„Neu: dein Handy. Wind, Wetter, Jagdzeiten, Wildkameras und Fotos – direkt im Revier.“

## Stand im Repo

- Branch `feature/handy`, Pull Request #55 nach `entwicklung` (nicht zusammengeführt).
- `main`: nur `test/handy/`, Commits `d91de87` und `b68470e`. **Rückweg:** `775929d` (letzter Stand davor); zum Entfernen beide zurücknehmen, den neueren zuerst: `git revert b68470e d91de87`.
- Online geprüft (27.12.2026): Seite, Handy, Wind, Jagdzeiten, Wildkameras, Bestellen und Kamera im Testbrowser in 844×390 ohne Konsolenfehler und ohne fehlende Dateien.
