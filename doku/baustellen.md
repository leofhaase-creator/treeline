# Bekannte Baustellen (nur gelistet, nichts gelöscht)

Stand 01.01.2027.

- Doppelte Kleinstwerkzeuge in vielen Dateien: `clamp`, `rng`, `lerp`, `vnoise`/`fbm`, `gunzip` (`gras2.js` und `damwild_scanschaufel.js`), `hash`. Jede Datei hat ihre eigene Fassung (Kollisionsgefahr, siehe oben).
- Zwei Trophäen-Welten: `trophaeen.js` (`TRO`, Reh/Rothirsch/Keiler, alt) und `hirschtrophaeen.js` (`HT`, Scan). `index.html` lädt nur `hirschtrophaeen.js`; `damwild_scanschaufel.js` fragt `DTRO` nur ab, wenn es da ist. Im Spiel werden sie nicht gebraucht; nur `test/trophaeen.html`, `test/hirsch_scan.html` und `test/damwild_stufen.html` hängen daran (Prüfung 15.12.2026, siehe `berichte/aufraeumen-klein.md`). Erst diese Prüfseiten abschalten, dann können die Dateien ins Archiv.
- Zwei Damhirsch-Geweihe: `damwild_schaufel.js` (`DSCH`, aus Formen im Code) und `damwild_scanschaufel.js` (`DSS`, Scan). Das Spiel nutzt nur den Scan; `DSCH`/`DTRO` hängen nur noch an `test/damwild_stufen.html`.
- Zwei Schießstand-Dateien: `range.js` (Revier) und `schiessstand.js` (Üben); zwei Tutorials: `tutorial.js` und `storytut.js`; zwei Gehen-Dateien: `gangarten.js` und `gehen.js`.
- Migrationstests liegen verstreut in `werkzeuge/browsertests/` (`release/`, `jahreszeiten/` mit `migration_v10.js`, `migration_v11.js` und `migration_v12.js`, `migration_v13.js`, `einbau/migration_v14.js`, `fahrzeuge/`, außerdem `bauen/`, `liste3/`, `kirrung3/`; Geweih-Prüfungen in `geweihe/`).
- Sehr große Dateien: `anatomie.js` (68 KB), `kirrung.js`, `bauen.js`, `island.js`, `storytut.js`, `modi.js`, `wildkammer.js` (alle 40–60 KB), `revier_welt.js` (83 KB), `revier_spiel.js` (67 KB), `revier_praep.js` (58 KB), `shop.html` (60 KB), `index.html` (42 KB, CSS + Skript in einer Datei). `player.js` (Spielzustand, Ton, Schuss) und `ui.js` (HUD, Schleife) sammeln vieles ohne klare Grenze.
- `models/*.b64.txt` (je 4–5 MB, zusammen ca. 39 MB) halten das Spiel beim ersten Laden schwer; `test/` wiegt ca. 160 MB (davon `gang-evolution` 75 MB, `models` 24 MB).
- Alte Test-Kanäle, vermutlich entbehrlich (`test-damwild/` ist schon entfernt, siehe Archiv): `test/gehen_20.html`, `gehen_neu.html`, `gehen_ruhig.html`, `gehen_video.html`, `gang-evolution*`, `gang-stuecke*`, `damhirsch_scan*`, `hirsch_scan*`, `test/*.bin`, `lab.html` + `js/lab.js`, `werkzeuge/vendor/` (zweite Kopie von `lib/`; `prep_play.sh` und zwei Prüfskripte benutzen sie noch).
- Ohne `'use strict'` (ältere Teile): `animals.js`, `player.js`, `ui.js`, `lampe.js`, `schiessstand.js`, `tageslauf.js`, `zweitwaffe.js`, `revier/revier_preise.js`.
