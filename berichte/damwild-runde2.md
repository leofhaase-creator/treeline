# Damwild – Runde 2: Damhirsch-Schaufeln aus den Rotwild-Scan-Stangen

Branch `feature/damwild` (Neben-Chat). Noch **nicht im Spiel** – nur die neue Prüfseite `test-damwild/schaufeln.html`.
Die bisherige Ansichtsseite (`test-damwild/`, Runde 1) bleibt unverändert.

## Was gebaut wurde

**Bauweise (Stück für Stück aus dem Scan, kein freies Abstandsfeld mehr):**
- **Stange, Augspross, Mittelspross** = echtes Scan-Stück aus `hirsch_stufen.bin` (Rotwild-Stufe Sechser/Achter/Zehner je nach Stärke),
  gedreht, auf DTRO-Maße skaliert. Zwischen Augspross und Mittelspross wird die Stange etwas gestreckt (beim Damhirsch sitzt der Mittelspross höher).
- **Schaufelenden und Daumen** = Kopien echter Sprossen-Spitzen aus dem Scan (Bibliothek aus 8 Spitzen), abgeflacht und runder gemacht.
- **Schaufelplatte** dazwischen: leicht gewölbt (Mulde nach innen), längs gebogen und leicht verdreht, Rand dünn, Mitte dicker.
- **Spießer**: Rotwild-Spieß, oben mit einer echten Sprossen-Spitze aus dem Scan, unten kräftige Rose + Knolle.
- **Rose**: Ring mit Perlung auf der Schnittebene der Rotwild-Rosen-Tabelle (dieselbe Ebene wie im Spiel).
- Alles wird in **ein** gemeinsames Feld geschrieben und einmal neu vernetzt → eine geschlossene Haut.
  Übergang Stange → Schaufel: beide Felder werden auf der Achse ineinander überblendet (kein Wulst, keine Stufe).
  Danach vereinfacht (ca. 38 % der Dreiecke) und auf Löcher geprüft.

**Nicht wiederholt (aus treeline-trophaeen 19.0 „ging nicht“):** kein Herausschneiden + Ring, keine Flächenstücke über Rand-Schleifen,
keine kurzen Übergangsstücke.

**Stufen (wie DTRO):** Spießer, Knieper, geringer, mittlerer, guter, starker, kapitaler Schaufler. Je Stufe 2–3 fertige Stangen;
ein Stück nimmt je Seite eine (meist verschiedene) Stange, dazu leichter Zufall (Länge ±3 %, Auslage, Neigung).
Maße kommen aus der Geometrie (× Zufall), Wertung über `DTRO.cic` (Medaillen wie DTRO: Bronze 160, Silber 170, Gold 180).

| Stufe | Stangen | Länge | Aug | Mittel | Schaufel L × B | Enden je Schaufel | Rose |
|---|---|---|---|---|---|---|---|
| Spießer | 2 | 19–24 | – | – | – | – | 12–13 |
| Knieper | 2 | 32–33 | 6 | 6,5 | 11,5 × 4,7 | 2–3 | 13 |
| gering | 3 | 48–52 | 9–10 | 8–11 | 27 × 8,5–9,8 | 3 | 15–16 |
| mittel | 3 | 54–55 | 10–12 | 10–11 | 29–31 × 10,4–11 | 5–6 | 17 |
| gut | 3 | 59–60 | 13 | 11–12 | 34–35 × 13 | 5–8 | 18,5 |
| stark | 3 | 65–68 | 14,5–15 | 13 | 38–39 × 15–15,5 | 8–9 | 20 |
| kapital | 3 | 75–80 | 17–18 | 15–16 | 43–45 × 17–19 | 8–11 | 21–23 |

(cm, ohne den Zufall je Stück. Beispiel kapital: 25 Enden, 4,1 kg, 199,98 CIC = Gold.)

**Textur:** `hirsch_geweih.jpg` weiter benutzt – ein Ausschnitt mit Rinden-Rillen, gespiegelt gekachelt und von drei Seiten projiziert
(keine Nähte). Darüber die Farbe: unten dunkel, Mitte heller, Enden und Schaufelrand hell.
Drei Vorschläge zum Umschalten (gewählt: Farbe 1): **Farbe 1 Grau-braun**, **Farbe 2 Hell (fast grau)**, **Farbe 3 Warm-braun**.

**Ansatzpunkt:** je Stange ein orangener Zapfen am Rosenboden Richtung Schädel (Knopf „Ansatz“ an/aus).
Daten: in der Datei je Stange `ansatz:{pos:[0,0,0], dir:[…]}` (Stangen-Raum, cm), im Stück nach dem Aufstellen
`T.ansatz = [{seite:'rechts', pos, dir}, {seite:'links', pos, dir}]` (Raum des Stücks). Die Seite zeigt die Werte rechts unten.

**Seite `test-damwild/schaufeln.html`:** links die 7 Stufen, Mitte das Geweih (ein Finger dreht, zwei zoomen, Mausrad am Laptop),
rechts Stufe, Enden (L/R), Hauptmaße, Gewicht, CIC mit Medaille, „Wertung im Einzelnen“, Ansatz-Daten.
Unten: Beide / Links / Rechts · Ansatz · Farbe 1/2/3 · 🎲 Neu · + Rotwild (die Scan-Stange, aus der gebaut wurde, gleich gedreht daneben) · + Runde 1 (alte Fassung daneben).

## Geänderte / neue Dateien (Branch)
- neu `js/damwild_scanschaufel.js` – lädt die Schaufeln, würfelt ein Stück, baut es auf, Material mit Farbvorschlägen. **Neuer globaler Name: `DSS`** (vorher gesucht, frei).
- neu `models/trophaeen/damhirsch_schaufeln.bin` – 19 Stangen, gzip, 2,5 MB (Format „TDS1“; wird im Browser mit `DecompressionStream` entpackt).
- neu `werkzeuge/damwild/seite/schaufeln.html`, `schaufeln.js` – die Prüfseite.
- geändert `werkzeuge/damwild/bauen.sh` – baut jetzt auch Schaufel-Seite und Daten in `test-damwild/`.
- neu `werkzeuge/scan/damschaufel.py` (Bauen), `geo.py`, `lese.py` (Scan lesen), `qem.py` (Vereinfachen), `pruefe_bin.py` (Löcher-Prüfung), `probe.py`/`zeig.py` (schnelle Vorschau).
- neu `werkzeuge/damwild/schaufel_bilder.py`, `schaufel_nah.py`, `schaufel_knoepfe.py` (Prüfbilder).
- `main`: nur Ordner `test-damwild/` (neu: `schaufeln.html`, `schaufeln.js`, `js/damwild_scanschaufel.js`, `daten/damhirsch_schaufeln.bin`).

Neu bauen: `cd werkzeuge/scan && python3 damschaufel.py ../../models/trophaeen/damhirsch_schaufeln.bin 0,1,2,3,4,5,6 3` (ca. 7 Min.), dann `sh werkzeuge/damwild/bauen.sh`.

Spielstand: keine neuen Felder. Spiel-Dateien (`js/` außer der neuen Datei, `shop.html` usw.) nicht angefasst.

## Tests
- Alle 19 Stangen geschlossen: 0 offene Kanten, 0 mehrfach benutzte Kanten, 0 entartete Dreiecke, Euler-Zahl 2 (= keine Löcher, keine Tunnel) – `pruefe_bin.py`.
- Bilder 1180 × 664 mit Touch (Playwright, Chrome/SwiftShader): jede Stufe von vorn, von der Seite, schräg; Nahbilder Übergang
  Stange → Schaufel (Seite, vorn, hinten), Zacken (außen, innen), Rose (`berichte/bilder_damwild2/`).
- Alle Knöpfe per Finger-Tipp durchgeklickt, Drehen (ein Finger) und Zoomen (zwei Finger) über echte Touch-Ereignisse: geht.
- Konsole: keine Fehler (nur Leistungshinweise des Test-Grafiktreibers).

## Offene Punkte
- Einzelne kurze Enden (v. a. Knieper) laufen noch stumpf aus.
- Unten am Rand der Schaufel sitzen teils kleine Höcker (sehr kurze Enden) – kommt bei echten Schaufeln auch vor, lässt sich aber abschalten.
- Rose bei starken Stufen eher als Wulst als als deutlicher Perlenkranz.
- Augspross ist bei manchen Stangen recht lang und stark gebogen (Rotwild-Form übernommen, wie gewünscht „grob“).
- `DecompressionStream` braucht Safari 16.4 oder neuer (iPad seit 2023 normal). Sonst Meldung auf der Seite.
- Ins Spiel noch nicht eingehängt (nächste Runde: `DSS` statt `DSCH` in `DTRO.build` / `TRO.mountOnHead` mit den Ansatz-Daten).

## Nachbesserung 08.12. (nach Rückmeldung)
- **Farbe 1 Grau-braun** bleibt Standard (Farbe 2/3 weiter zum Vergleich auf der Seite).
- **Enden spitz:** nur noch Sprossen-Spitzen aus dem Scan, die wirklich in einem Punkt enden (stumpfe aus der Bibliothek entfernt, 5 von 8 bleiben), gerade gerichtet (die Rotwild-Kronenenden sind gebogen). Enden länger und am Ansatz breiter. Einschnitte schneiden nur noch die Platte, nicht die Enden. Zwei Enden dürfen sich nicht berühren (sonst entsteht ein Ring): erst kürzen, notfalls das Ende weglassen.
- **Schaufel gekrümmt:** Mulde nach innen (Ränder biegen zur Innenseite), stärkere Längskrümmung und oben eingerollt (die große Fläche oben biegt nach innen). Die Enden folgen der Krümmung.
- Danach alle 19 Stangen neu gebaut und wieder geprüft (geschlossen, Euler 2). Hat ein Stück doch einen Tunnel, baut das Werkzeug es selbst mit anderem Zufall neu (4× nötig gewesen).
- Seite: startet mit der stärksten vorhandenen Stufe, falls die Datei nur einzelne Stufen enthält (für schnelle Tests).

## Nachbesserung 08.12. (zweite Rückmeldung) + Geweihe auf den Stücken
- **Knubbel weg:** Augspross und Mittelspross endeten im Scan mit einem Knubbel. Jetzt wird das letzte Drittel abgeschnitten und eine gerade, spitze Sprossen-Spitze aus dem Scan in passender Dicke aufgesetzt. Daumen schlanker und länger (endet spitz).
- **Querstummel am Knieper weg:** kamen von falschen Innen/Außen-Entscheidungen am Scan. Innen/Außen wird jetzt per Flutfüllung bestimmt (außen = alles, was mit dem Rand verbunden ist); offene Schnitte werden dafür kurz zugedeckelt. Die Überblend-Zone reicht nie mehr bis ans Ende des Scans.
- **Geweihe auf den Stücken:** Die Damwild-Ansicht (`test-damwild/`) setzt jetzt die neuen Schaufeln (DSS) auf Spießer, Knieper und die vier Schaufler (Farbe 1, ohne orangen Zapfen). „Nur Schaufel“ zeigt sie auf dem Schädel. Die alte Fassung gibt es mit `test-damwild/?runde=1`.
- Alle 19 Stangen neu gebaut, geschlossen (Euler 2). Bild: `bilder_damwild2/stuecke_mit_schaufeln.jpg`.

## Nachbesserung 08.12. (dritte Rückmeldung)
- **Schaufel als Mulde:** Die ganze Schaufelfläche ist jetzt deutlich gewölbt wie eine Schale; alle Ränder biegen zur Innenseite (zum anderen Geweih), Tiefe ca. ein Viertel der Schaufelbreite (kapital ca. 3–4 cm). Die Enden folgen der Wölbung. Ablage weiter in `test-damwild/` (so gewünscht).

## Vorschlag „Was ist neu“
Damhirsch-Schaufeln neu: jetzt aus echten Scan-Stangen gebaut – sieben Stufen vom Spießer bis zum kapitalen Schaufler, mit gewölbten Schaufeln, runden Enden und CIC-Wertung.

## Gras und Damwild im Testordner (08.12.)
- **Gras (neu):** aus „Grass.glb“ (vom Auftraggeber) 12 Sommer-Arten übernommen (Wiesenbüschel, Grasbüschel, kurzes Gras, Doppelhalme, Trockengras, hohes Trockengras, Klee, Rotklee, Margeriten, Löwenzahn, Kraut) – Winter-, Kies- und Schnee-Teile weggelassen. Werkzeug `werkzeuge/gras/gras_export.py` → `models/gras2.bin` (1,3 MB) + `models/gras2/` (Texturen verkleinert, 0,6 MB). `js/gras2.js` (globaler Name `GRAS2`): echte Halme mit Textur, Wind wie das alte Gras. Ersetzt die alten Grasbüschel auf der Insel (Nahbereich 18–32 m je nach Art, leichte Arten häufiger) und im Revier „Mittel“. Sichtbar an der Kanzel ca. 0,46 Mio. Dreiecke Gras (Rest 0,8 Mio.).
- **Damwild im Spiel:** `js/damwild_spiel.js` (globaler Name `DAMSPIEL`), dazu `damwild.js` und `damwild_scanschaufel.js` im Spiel geladen. Neue Wildarten `damhirsch` (Spießer … kapitaler Schaufler nach Alter/Gewicht, Schaufeln aus den Scan-Stangen auf dem Kopf), `damtier` (führend → Kalb vor Alttier), `damschmaltier`, `damkalb`. Rudel 3–8 Stück, Hirsche einzeln oder zu 2–3. Fell normal/dunkler/sehr dunkel. Nur auf Insel und „Mittel“ (echte Modelle). Fernglas zeigt die Stufe, Wertung mit CIC und Medaille, Wildkammer behält Fell und Schaufeln (`it.dam`), Preise/XP/Teilstücke wie Rotwild-Gruppe.
- **Testordner:** `werkzeuge/testordner.sh` kopiert die neuen Modelle nach `test/models/` (das echte Spiel hat sie noch nicht). Branch vorher mit `entwicklung` (ab70907) zusammengeführt, damit der Testordner den aktuellen Stand behält.
- **Noch offen:** Damhirsch-Trophäe präparieren / Trophäenwand (bisher nur Rothirsch); Leistung auf dem iPad mit dem dichteren Gras prüfen.
