# Bericht: Wachsendes Revier, Version 1 (nur Testordner)

Branch `feature/revier-test` → `entwicklung`. Spielbar unter `https://leofhaase-creator.github.io/treeline/test/?revier=1` oder über den grünen Knopf „Revier (Test)“ oben rechts im Testordner.

**Rückweg:** `main` = `94d744a`, `entwicklung` = `7b55eb5` (jeweils Stand vor diesem Auftrag). Das echte Spiel im Hauptordner ist nicht betroffen.

## Was gebaut ist
- **Drei Flächen** (je 400 × 400 m): Waldstück (gehört dir), Feldflur (25.000 $), Stadtrand „Hollerbrück“ (60.000 $, erst nach der Feldflur, weil er dort angrenzt).
- **Kaufen** an der Reviertafel neben der Hütte oder über „Flächen kaufen“ auf der großen Karte. Rückfrage, Hinweis bei zu wenig Geld, wird gespeichert.
- **Grenzen:** Pfähle alle 20 m mit Schild „Nachbarrevier“. Zu Fuß und mit dem Fahrzeug ist dort Schluss, auf Wild im Nachbarrevier wird nicht geschossen. Wild wechselt frei; krankgeschossenes Wild bleibt im eigenen Revier, damit die Nachsuche möglich ist.
- **Kein Meer, kein Kartenrand:** außen Nachbarland mit einfachem Wald, Feldern und Hügeln.
- **Felder** nach Monat: Mais, Weizen, Raps, Stoppel/Acker, zwei Wiesen, dazwischen Grasstreifen, Hecken, Bäume, Feldweg. Hoher Mais (Juli bis September) gibt Wild Deckung.
- **Ort:** Straße mit Leitpfosten, Ortsschild, 10 Häuser in 4 Grundformen, Gärten, Zäune, Hecken, Garagen, Autos ohne Marke. Fenster und Laternen leuchten abends.
- **Wild:** fester Bestand (ca. 160 Stücke) in Gruppen. Weit weg wird nur die Lage mitgerechnet, nah erscheint das Wild in 3D. Benannte Stücke bleiben.
- **Hütte:** Waffenschrank, Bett, Fahrzeuge, Schlachthaus und Schießstand wie an der Lodge.
- **Regeln:** Hochsitze nie auf dem Feld, nicht auf Straße, Weg, im Garten oder auf fremdem Land. Kein Schuss, wenn die Schussbahn in Häuser, Gärten oder über die Straße führt.

## Aufbau
Alles liegt in `werkzeuge/testordner/revier/` (5 Dateien, Landkarte in `CLAUDE.md`), eingebaut nur durch `testordner.sh`. Keine neuen Modelldateien (0 MB): Alle Modelle entstehen im Code.

Eingriff in `js/`: **eine Zeile** in `js/bauen.js` (`gueltig()` fragt `window.REVIER_BAU`, das es im echten Spiel nicht gibt). Außerdem geändert: `werkzeuge/testordner.sh`, `werkzeuge/testordner/testhilfen.js` (Zurücksetzen kennt beide Speicher).

### So sind isIsle(), ISLE, ISL, forestD und heightAt gelöst
| Name | Lösung im Revier |
|---|---|
| `isIsle()` | bleibt wahr. Dadurch laufen Hütte, Fahrzeuge, Bauen, Kirrung, Uhr, Jahreszeit und Nachsuche ohne Kopie. |
| `ISLE` | Hütte und eine Kanzel statt Lodge und drei Kanzeln. Wo die Insel „Kanzel 2“ als Standard nimmt, gilt hier die einzige Kanzel. |
| `ISL` | auf 1000 m gesetzt (Halbmesser für Karte und Wild). |
| `heightAt` | eigene Höhenfunktion, überall lückenlos. |
| `forestD` | eigene Walddichte; hoher Mais zählt als Deckung. |
| `buildIsland` | baut die Kachel-Welt statt der Insel. |
| Stellen mit festen Kanzel-Nummern | `islandforest.js`, `world.js` (Inselaufbau) laufen im Revier nicht; `storytut.js` nicht, weil nur Freie Jagd. |

### Speicher
Aufruf mit `?revier=1` nutzt den Vorsatz `tlrevier:` statt `tltest:`, kein Server. Neues Feld `revier = {v:1, b:[gekaufte Flächen], g:[[x, z, Heimat x, Heimat z, Stück-Nummern …], …]}`. `SAVE_V` und `SAVE_MIGR` sind unverändert.

Neue globale Namen: `REVIER`, `REVIER_BAU`, `TL_REVIER`, `TL_PRAEFIX` (alle nur im Testordner).

## Entscheidungen
- **Kugelfang:** Boden gilt nur bei Einschlag ab ca. 3° als sicher (vom Hochsitz oder gegen einen Hang). Bei flachem Schuss werden 160 m dahinter mitgeprüft. Hinter einer Kuppe darf man also schießen, über flache Wiese in Richtung Gärten nicht. Bei der Straße heißt der Hinweis „Straße hinter dem Wild“.
- Nur Freie Jagd, kein Story-Modus. Startgeld wie im Testordner (100.000 $).
- Kein Rotwild (kommt mit dem Rotwild-Wald in Version 2).
- Vor dem Sitz sollen etwa 7 Stücke zugleich stehen (tags 3, mit passendem Futter bis 9; eine ganze Rotte kann kurz darüber liegen, im Test einmal 10), danach zieht eine Gruppe weiter. Sichtbar insgesamt höchstens 24 wie auf der Insel.

## Messwerte (Testbrowser ohne Grafikkarte)
Gemessen ist die Rechenzeit der Spiellogik, nicht das Zeichnen. Für genug Messpunkte wurde beim Laufen nur jedes 12. Bild gezeichnet.

| Längste Rechenzeit in einem Bild | vorher | nachher |
|---|---|---|
| Damhirsch erscheint | 186 ms | 13 ms beim ersten, danach 3–8 ms |
| Grenze Wald → Feld, Kacheln | 10,8 ms | 4,1 ms |
| Grenze Wald → Feld, Wild | – | 10,1 ms |
| Grenze Feld → Stadt, Kacheln / Wild | – | 2,4 ms / 9,5 ms |
| Kauf, größter Einzelschritt | – | 1,1 ms |
| Große Karte zum ersten Mal öffnen | 1.209 ms | 8 ms |

„Vorher“ ist der erste Stand dieses Auftrags. Der Damhirsch-Wert entsteht auf der Insel genauso (Geweih-Vorbereitung in `geweihwuchs.js`), dort habe ich nichts geändert.

| Rundumblick mit 20 Stück Wild | Zeichenaufrufe | Dreiecke |
|---|---|---|
| Insel (Hof, zwei Kanzeln) | höchstens 270 | höchstens 2,78 Mio. |
| Revier (Wald, Feld, Stadt) | höchstens 265 | höchstens 2,21 Mio. |

Speicher nach elfmal Hin- und Herlaufen: Geometrien pendeln bei 341–349, Texturen bei 118–125 (vorher stetig wachsend von 113 auf 134).

## Eigene Prüfung (wie /code-review)
Drei Runden, alle Funde waren „important“ und sind behoben:
1. Sechs Funde: Bäume ohne Stamm nach dem Schießstand, Felder im falschen Monat nach „1 Jahr schlafen“, große Rotten erschienen nie mehr, krankes Wild rannte an der Grenze auf der Stelle, „Herbeirufen“ ging im Revier nicht, Futter an der Kirrung lockte nichts Passendes an.
2. Sieben Folgefunde in diesen Korrekturen (Randfälle bei Futter, Rotten teilen, Wundbett, Herbeirufen bei vollem Gebiet).
3. Ein Folgefund: tödlich krankes Wild konnte an der Grenze stehen bleiben.

Nachgeprüft: Stämme nach dem Schießstand wieder da; nach 12 Monatswechseln Felder im richtigen Monat; nach 3 weiteren Jahren größte Gruppe 9 Stücke, kein Stück ohne Gruppe; 200 Wundbetten nahe der Grenze alle im eigenen Revier; Mais zieht mehr Sauen, Schlachtreste mehr Füchse.

## Prüfungen
| | Ergebnis |
|---|---|
| a) Start, Kauf beider Flächen, neu laden | alles noch da (Flächen, Geld, Bestand) |
| b) Rechenzeit, Zeichenlast, Speicher | siehe oben, Ziele erreicht |
| c) Hochsitz | Mais, Weizen, Raps, Stoppel abgelehnt; am Feldrand gebaut und bestiegen |
| d) Schuss | Richtung Gärten verhindert, weg vom Ort erlegt; aufgebrochen, Auswertung, zu Fuß geborgen und im Schlachthaus aufgehängt |
| e) Benanntes Stück | nach Entladen und Neuladen am selben Platz |
| f) Insel und Hauptordner | keine Konsolenfehler, Hauptordner ohne Revier-Knopf (geprüft bis zur Anmeldung) |
| g) Bilder | Tag und Abend je Fläche, 1180×820, 844×390 und Laptop (E, Esc, W) |

Der Holztransport wurde im Test übersprungen (Baustelle direkt fertig gesetzt), er ist unveränderter Code. Laden am Waffenschrank (richtiger Speicher), Schlafen mit Monatswechsel, Schießstand und Quad bis an die Grenze sind geprüft. Das Aufladen von Wild auf ein Fahrzeug wurde im Revier nicht eigens durchgespielt. Skripte: `werkzeuge/browsertests/revier/`.

![Karte](bilder_revier/karte.jpg)
![Wald am Tag](bilder_revier/wald_tag.jpg)
![Wald am Abend](bilder_revier/wald_abend.jpg)
![Feld am Tag](bilder_revier/feld_tag.jpg)
![Feld am Abend](bilder_revier/feld_abend.jpg)
![Feldrand nah](bilder_revier/feldrand_nah.jpg)
![Stadtrand am Tag](bilder_revier/stadt_tag.jpg)
![Stadtrand am Abend](bilder_revier/stadt_abend.jpg)
![Grenze](bilder_revier/grenze.jpg)
![Hochsitz auf dem Feld abgelehnt](bilder_revier/hochsitz_feld.jpg)
![Blick aus der Kanzel](bilder_revier/kanzel.jpg)

## Offene Punkte
- **Bildrate auf dem iPad** ist nicht gemessen. Der Testbrowser hat keine Grafikkarte, das kann nur ein Test auf dem Gerät zeigen.
- Mitten im hohen Mais hat man Blätter direkt vor den Augen. Das ist gewollt, kann aber stören.
- Schilder und Knöpfe in der Hütte sprechen teils noch von „Lodge“.
- Im Revier stehen auch die anderen Testknöpfe (Hege, Trophäenraum); sie sind dort nicht einzeln geprüft.

## Vorschlag für Version 2
1. Weitere Felder mit **Fruchtfolge** (jedes Jahr eine andere Frucht, Ernte mit Mähdrescher sichtbar).
2. **Rotwild-Wald**: großer Altwald mit Brunftplatz.
3. **Moor**: Nebel, Wasserlöcher, schwieriger Boden, Sauen.
4. **Altes Gut** mit großer Jagdlodge und Trophäenzimmer als teuerste Fläche.

## Vorschlag „Was ist neu“
Neu im Testordner: ein eigenes Revier auf dem Festland. Starte im Waldstück und kaufe Feldflur und Stadtrand dazu.
