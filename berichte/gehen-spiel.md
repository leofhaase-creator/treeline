# Gehen aus Video im Spiel – für alles Wild aus dem Hirsch-Modell, mit den neuen Damschaufeln (11.12.2026)

Branch `feature/gehen-spiel` (von `origin/entwicklung` 2e9e6bc, dazu `feature/damwild-scan` und `feature/gehen-video`) → `entwicklung` → `main` (echtes Spiel und Testordner).
**Rückweg-Commit:** `a590db2` (letzter `main`-Stand vor diesem Release). Branch-Commits `2783e33`, `56a5929`; Release-Merge auf `main`: `174f90c`. Bei einem Fehler: `git revert -m 1 174f90c` → zurück auf den Stand von `a590db2`.

## Was gebaut wurde
- **Video-Schritt im Spiel:** Rotwild (Hirsch, Alttier, Schmaltier, Kalb), Rehwild (Bock, Ricke, Schmalreh, Kitz) und Damwild (Damhirsch, Damtier, Schmaltier, Kalb) gehen jetzt mit der Bewegung aus dem Reh-Video (wie auf der Prüfseite `test/gehen_20.html`).
  - Unterarm, Röhre, Fessel und Huf kommen aus dem Video. Schulter und Oberarm bzw. Oberschenkel und Unterschenkel rechnet die Zwei-Gelenk-Rechnung, das Gelenk zeigt immer nach vorn.
  - Rumpf und Kopf bewegen sich mit **20 %** der Bewegung aus dem Video.
  - Die Hufe bleiben in der Standphase fest am Boden (Tritt-Logik aus `gangarten.js`), auch in Kurven, am Hang, beim Anlaufen, Stehenbleiben und Umtreten.
  - Weit entfernte Stücke (über 110 m, z. B. durchs Zielfernrohr) gehen genauso, nur ohne Tritt-Rechnung.
- **Tempo und Schrittlänge wie im Video** (gleiche Froude-Zahl wie das Video-Reh):
  - Schritt je Schrittfolge 1,32 m × Größe des Stücks (Hirsch 1,45 m).
  - Gehtempo: Rotwild 0,9 m/s (vorher 1,4), Rehwild 0,72 m/s (vorher 1,2), Damwild 0,76 m/s (vorher 1,4).
  - Takt beim Hirsch ca. 0,65 Schrittfolgen/s (1,5 s je Schrittfolge, wie im Video).
  - **Das Wild zieht dadurch langsamer über die Fläche als bisher.**
- **Trab, Galopp und Fluchtsprünge bleiben** wie in den Gangarten. Gehen und Trab werden weich überblendet, der Huf bleibt dabei auf dem Tritt.
- **Mit im Release:**
  - die **Gangarten** (gehend · laufend · flüchtend ohne Rutschen, bisher nur im Testordner),
  - die **neuen Damhirsch-Schaufeln aus dem Scan** (`feature/damwild-scan`, siehe `berichte/damwild-scan.md`).

## Geänderte Dateien
- `js/gehen.js` (neu): Video-Daten, Messung des Modells, Anatomie-Prüfung, Pose je Lauf (`bein`), weit weg (`fern`), Rumpf (`koerper`) und Kopf (`kopf`).
- `js/gangarten.js`:
  - Gehtempo und Schritt aus dem Video; `geh` mit Bodenanteil 0,68.
  - Fußpunkt beim Hirsch-Modell ist das Hufgelenk (`Digit11`).
  - Aufrufe von `GEHV`.
  - Bodenanteil je Lauf (vorn 0,64 / hinten 0,73).
  - Ruhiger Mindest-Takt beim Gehen.
  - Schritt nicht länger als im Video.
  - Letztes Schwungbild schon am Tritt.
  - Früheres Abheben, wenn der Lauf nicht mehr reicht.
- `js/glbassets.js`: Beim Gehen wird die Steh-Animation (Deer_Idle) ausgeblendet, damit Schulter und Hüfte wie im Video stehen.
- `index.html`: `js/gehen.js` nach `js/gangarten.js` geladen.
- Testordner:
  - `test/` neu gebaut mit `werkzeuge/testordner.sh`.
  - `test/gangarten.html` lädt `gehen.js` (mit Versionsnummern gegen alte Stände im Zwischenspeicher).
  - In `test/gangarten.js` zeigt der Messwert „Schritt (aus dem Video)“.
- Aus den zusammengeführten Branches:
  - `js/damwild_scanschaufel.js`
  - `models/trophaeen/damhirsch_schaufeln.bin`
  - `models/damwild_scan/`
  - Prüfseiten `test/gehen_*.html`, `test/damhirsch_scan.html`, `test/damwild_stufen.html`
- Tests: `werkzeuge/browsertests/gehen_spiel/` (`s1_pruefung.js`, `s2_bilder.js`, `s3_spiel_bild.js`, `s4_echtes_spiel.js`).

## Neue Spielstand-Felder
Keine. `SAVE_V` bleibt 7.

## Neue globale Namen
`GEHV` (vorher gesucht: nicht vorhanden). Neue Felder am Stück (`a.gang`): `vid`, `vw`, je Lauf `vb`, `vs`, `u`.

## Tests (Playwright + Chrome, swiftshader, 1180×664, 60 Bilder/s)
- **`s1_pruefung.js`** (Prüfseite mit dem Spiel-Code), alle 12 Stücke:
  - **Gelenk-Regeln:** 0 Verstöße in über 45 000 Prüfungen (gerade, Kreis, Hang, Übergänge, weit weg). Geprüft: Schulter vorn, Ellbogen hinten, Vorderfußwurzel nie überstreckt, Knie vorn, Sprunggelenk hinten, Fessel −110…65°.
  - **Rutschen beim Gehen** (Hufgelenk gegen den Tritt, waagerecht und senkrecht): gerade 0–10 mm, Kreis bis 8 mm, Hang bis 15 mm.
  - **Rutschen in Übergängen**, solange überwiegend gegangen wird: bis 3 cm.
  - Galopp und Flucht unverändert. Gleiche Messung mit dem alten Stand: Übergänge 16–33 cm (Galopp), Hang 6,5 cm (jetzt 1,5 cm).
  - Keine Fehler im Browser.
- **`s2_bilder.js`:** Seitenansicht in 8 Schritten für Hirsch, Rehbock und Damhirsch. Die Posen stimmen mit der Prüfseite „Gehen aus Video“ überein:
  - `bilder_gehen_spiel/gitter_hirsch.jpg`
  - `bilder_gehen_spiel/gitter_rehbock.jpg`
  - `bilder_gehen_spiel/gitter_damhirsch.jpg`
- **`s3_spiel_bild.js`** (echter Spielablauf im Testordner):
  - Hirsch, Alttier, Damhirsch, Damtier, Rehbock und Ricke ziehen mit der Spiel-Logik.
  - 0 Verstöße bei 9 608 Prüfungen.
  - Bild: `bilder_gehen_spiel/spiel_hirsch_dam_reh.jpg` (Damhirsch mit Scan-Schaufeln).
- **`s4_echtes_spiel.js`** (echtes Spiel im Hauptordner, neues Konto über den Ersatz-Server mit PostgreSQL):
  - Keine Test-Knöpfe, kein Testordner.
  - `GEHV` und Gangarten geladen, Scan-Schaufeln geladen, Lizenz in `#credits`.
  - Hirsch, Damhirsch und Rehbock gehen mit dem Video-Schritt: 0 Verstöße bei 2 756 Prüfungen, keine Fehler.
- **`gangarten/g1_spiel.js`** (Revier 180 s, Rudel, Kurzflucht, Kirrung):
  - Keine Fehler. Rudel bleibt zusammen, Kurzflucht 54–67 m, danach stehen 7/7, Kirrung frisst.
  - Rutschen im groben 20-Bilder/s-Ablauf 6,2 cm (alter Stand 6,3 cm).
- **Rechenzeit je Stück und Bild:** 0,18 ms nah / 0,07 ms weit (alter Stand 0,17 / 0,09 ms).

## Offene Punkte
- Junge Stücke (Kalb, Kitz, Damkalb) gehen im Spiel mit dem Tempo der Alten. Sie liegen dadurch knapp über ihrer Gehgrenze und mischen ein wenig Trab bei (ca. 1–3 %). Das war schon vorher so.
- Am Ende der Standphase hebt der Huf bei langen Schritten bis ca. 1 cm früher ab (kaum sichtbar).
- Lizenz der Damschaufeln: CC BY-NC 4.0 (Kent MORI). Die Namensnennung wird beim Laden an `#credits` angehängt. Das Spiel darf damit kein Geld verdienen (gilt schon für das Sau-Modell).
- Bei „zu langsam“: Gehtempo in `js/gangarten.js` (`GANG.art.*.geh`) wieder anheben. Die Schritte werden dann schneller, nicht länger.

## Vorschlag „Was ist neu“
„Rot-, Reh- und Damwild gehen jetzt wie echte Tiere: Die Schrittbewegung stammt aus einem Video eines ziehenden Rehs. Das Wild zieht ruhiger und langsamer, die Hufe bleiben fest am Boden. Trab und Flucht ohne Rutschen. Neue Damhirsch-Schaufeln aus einem echten Scan.“
