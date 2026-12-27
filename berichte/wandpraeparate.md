# Wandpräparate und Ruckler (Auftrag vom 24.12.2026)
Alles gilt nur im Testordner. Der Hauptordner von `main` (echtes Spiel) bleibt unverändert, kein Release. `SAVE_V` und `SAVE_MIGR` sind unverändert.

**Rückweg:** `entwicklung` = `fb4be50`, `main` = `8729136`.

## Schritt 1: Kopf-Schulter-Präparate
- **Lose Teile weg:** Schalenreste bei Rehbock, Hirsch, Damhirsch und die losen Teile beim Fuchs sind entfernt (vorher 16 Stück, jetzt 0). Augen, Nase, Zähne, Gewaff und Geweih sind geblieben.
- **Sitz:** Die Ansatzfläche sitzt mittig auf einem eigenen Brett, passend zu Art und Größe, Messingschild frei darunter. Das eingebaute Schild des Hauses wird an diesem Platz ausgeblendet.
- **Abschluss:** Hals und Brust laufen glatt und rund zum Brett aus.
- **Geradeaus:** Kopf gerade in den Raum, leicht gesenkt (bei den Sauen 17° angehoben, damit sie nicht zu Boden schauen).
- **Markierung:** Beim Einrichten ein schmaler goldener Rahmen um das Brett. Das Fell bleibt unverfärbt. Im Rack (ohne eigenes Brett) und bei ganzen Stücken ein schwacher goldener Rand.
- **Alter Stand:** Eine eingerichtete Lodge lädt mit denselben Plätzen und Stücken.

Schwein, Fuchs und Hirsch in allen Haltungen, vorher und nachher: `bilder_wandpraeparate/vor1.jpg`, `vor2.jpg` (vorher), `n1.jpg` bis `n4.jpg` (nachher).

![Lodge](bilder_wandpraeparate/lodge_vorher_nachher.jpg)
![Handy](bilder_wandpraeparate/lodge_handy.jpg)

## Schritt 2: Ruckler
### Grafik „Automatisch“ (neuer Standard, `js/grafikauto.js`)
- Acht Stufen: Bildschärfe (2 bis 1), Schatten (jedes bis jedes 12. Bild), Gras und Sichtweite, Bodenbewuchs der Insel. Schrift und Knöpfe bleiben scharf.
- Herunter nach etwa 1 Sekunde, hinauf erst nach 30 ruhigen Sekunden. Nach einem Fehlversuch wird die Stufe gesperrt (5 Minuten, dann länger). Umschalten möglichst beim Blickwechsel, nie beim Zielen.
- Schafft das Gerät keine 50 Bilder, läuft das Spiel fest mit 30. Bei 30 geht es höchstens bis Stufe 5, damit Reserve bleibt.
- Start auf Stufe 3 (mittel). Die letzte gute Stufe merkt sich das Gerät (`treeline-gauto`).
- Alle Spieler stehen einmal auf „Automatisch“ (neues Feld `gfx2`, das alte `gfx` wird nicht mehr gelesen). Feste Stufen: Sparsam, Schonend, Normal, Scharf.
- Der frühere Bildraten-Wächter im Revier ist darin aufgegangen.
- Hinter Karte, Einstellungen und Laden wird die 3D-Welt nur jedes 15. Bild gezeichnet.

### Rechenzeit und Ruckler
- Wild weit weg oder nicht im Bild wird seltener bewegt, hinter der Kamera gar nicht gezeichnet. Solange eine Kugel fliegt, rechnet alles wie bisher.
- Geweihe werden viel schneller angepasst, die Karte wird im Hintergrund in kleineren Häppchen gemalt.
- Jede Wildart wird einmal hinter dem Startbild vorgeladen, die Trefferzonen werden gleich beim Start gebaut.
- Kleines Leck behoben (Staubwolke bei Fehlschüssen).

### Test-Menü
- „Ruckler aufzeichnen“ (an/aus) und „Ergebnis kopieren“.
- „Leistung messen“ misst jetzt auch „Automatisch“, zeigt die Stufe je Stelle und den Hinweis zum Stromsparmodus.

## Messwerte
Rechenzeit je Spielbild in ms ohne Zeichnen, 1180×820. Je Feld: **Mitte / 95 % der Bilder / längstes Bild / Bilder über 50 ms**. „Alt“ = Stand vor dem Auftrag, „fest“ = neuer Stand mit der bisherigen Einstellung (Normal, Mittel), „Auto“ = neuer Standard.

| Prozessor | Welt, Stand | Alt | Neu, fest | Neu, Auto |
|---|---|---|---|---|
| ungebremst | Revier, neu | 5 / 8 / 312 / 3 von 3440 | – | 4 / 7 / 324 / 2 von 3464 |
| ungebremst | Revier, Jahr 5 | 6 / 9 / 327 / 3 von 3430 | – | 4 / 7 / 305 / 2 von 3294 |
| ungebremst | Insel, neu | 5 / 7 / 223 / 6 von 2494 | – | 3 / 7 / 256 / 3 von 2517 |
| ungebremst | Insel, Jahr 5 | 6 / 9 / 236 / 5 von 2479 | – | 4 / 8 / 57 / 1 von 2530 |
| 4-fach gebremst | Revier, neu | 21 / 37 / 672 / 29 von 1327 | 17 / 30 / 721 / 7 von 1522 | 18 / 32 / 706 / 7 von 1449 |
| 4-fach gebremst | Revier, Jahr 5 | 39 / 60 / 731 / 96 von 868 | 28 / 46 / 813 / 29 von 1120 | 22 / 38 / 732 / 19 von 1327 |
| 4-fach gebremst | Insel, neu | 27 / 41 / 460 / 19 von 880 | 19 / 36 / 906 / 9 von 1088 | 17 / 33 / 544 / 9 von 1018 |
| 4-fach gebremst | Insel, Jahr 5 | 28 / 48 / 315 / 30 von 828 | 20 / 41 / 954 / 17 von 1030 | 19 / 39 / 408 / 4 von 1023 |
| 6-fach gebremst | Revier, neu | 47 / 84 / 1081 / 250 von 598 | – | 37 / 58 / 1091 / 109 von 762 |
| 6-fach gebremst | Revier, Jahr 5 | 57 / 103 / 1244 / 364 von 497 | – | 44 / 78 / 1028 / 224 von 683 |
| 6-fach gebremst | Insel, neu | 49 / 83 / 585 / 207 von 440 | – | 34 / 71 / 1414 / 139 von 580 |
| 6-fach gebremst | Insel, Jahr 5 | 53 / 83 / 177 / 266 von 451 | – | 34 / 80 / 1350 / 128 von 584 |

Die Stellen (Messstrecke, Fahren, erstes Wild, Fernglas, Zielfernrohr mit Schuss, Speichern, Karte, Lodge) laufen nacheinander. Die 24 Stück Wild im Jahr 5 stehen an den Stellen der Messstrecke.

**Ziele:**
- 4-fach gebremst, 95 % unter 33 ms: bei neuen Ständen erreicht (32 bis 33 ms), im Jahr 5 knapp verfehlt (38 bis 39 ms).
- 4-fach gebremst, kein Bild über 50 ms: **nicht erreicht** (4 bis 19 Bilder je Durchgang, vorher 19 bis 96).
- Ungebremst höchstens 8 ms je Bild: bei 95 % erreicht (7 bis 8 ms). Spitzen höchstens 12 ms: **nicht erreicht**, einzelne Bilder dauern bis etwa 300 ms (erstes Ansehen neuer Dinge: Grafik lädt Texturen und Shader).

**Grafik-Aufwand** (Zeichenzeit im Testbrowser, `aufwand.js`): „Sparsam“ gegen „Niedrig“ mit Schärfe „normal“: Wald 1320 statt 2657 ms (50 %), Lodge 699 statt 1281 ms (55 %), Bildpunkte 44 %. Das Umschalten der Stufe kostet höchstens 23 ms.

**30 Spielminuten im Zeitraffer** (`zeitraffer.js`, Jahr 5): Rechenzeit, Geometrien, Texturen und Spielstandgröße (19 → 22 KB) bleiben stabil. Nicht geprüft ist damit: Anschüsse, Blutflecken und Kartenzeichen, denn dabei ist keines entstanden. Der Speicherwert des Browsers ist zu grob, um etwas zu belegen.

**Automatisch mit künstlich langsamen Bildern** (`auto_test.js`): alle Fälle bestanden (starkes, mittleres, plötzlich langsames Gerät, Stromsparmodus stark und schwach, altes Handy; 30er-Begrenzung bei 30, 60 und 120 Hz).

**20 Minuten am Stück** (`dauer.js`, wirklich gezeichnet, Stand vor der unabhängigen Prüfung): 2572 Bilder, keine Fehler. Texturen stiegen von 112 auf 161 (neu gesehene Dinge). „Automatisch“ hat in diesem Lauf nicht umgeschaltet, weil der Testbrowser nur 2 Bilder je Sekunde schafft und so lange Bilder damals nicht zählten. Das ist geändert; dass dann heruntergeschaltet wird, ist in einem kurzen Lauf danach und in `auto_test.js` geprüft. Ein einzelner Hänger beim Laden schaltet nichts um.

**Unabhängige Prüfung** (eigener Agent): a, b, c und e bestätigt, im selten gerechneten Wild kein Fehler. Gefunden und behoben: Herunterschalten summierte sich beim Zielen, vorgemerktes Hinaufschalten verfiel nicht, Umschalten auf 30 beim Zielen, Gerät blieb zu leicht auf 30 hängen, „Leistung messen“ maß Alt und Neu auf wechselnder Stufe.

## Was nur ein echtes iPad zeigen kann
- Der Testbrowser hat keine Grafikkarte. Die Rechenzeit oben ist ohne das Zeichnen gemessen.
- Ob die 30 Bilder im Stromsparmodus wirklich ruhig laufen, wie warm das Gerät wird, wie lange Shader in Safari laden und wie scharf Stufe 3 wirkt.
- Bitte messen: Stromsparmodus an, Test → „Leistung messen“ und „Ruckler aufzeichnen“, Ergebnis kopieren und schicken.

## Neue globale Namen und Speicher
`treeline-gauto` und `treeline-ruckler` sind eigene Schlüssel nur für das einzelne Gerät (kein Spielstand), wie schon `treeline-ferne`.

`GAUTO` (`js/grafikauto.js`), `RUCKLER` (Test), `glbRuhe`, `glbSicht`, `glbImBlick`, `glbWeg`, `glbBild`, `glbImBild` (`js/glbassets.js`). Neues Einstellungsfeld `gfx2`; Geräte-Schlüssel `treeline-gauto`, `treeline-ruckler`. Keine neuen Spielstand-Felder.

## Hinweis für ein späteres Release
Die Änderungen in `js/` (Automatisch, Wild, Geweihe, Karte, Vorladen) liegen jetzt auf `entwicklung`. Ins echte Spiel kommen sie erst beim nächsten Release.

## Geänderte Dateien
- `CLAUDE.md`
- `index.html`
- `js/anatomie.js`
- `js/glbassets.js`
- `js/grafikauto.js`
- `js/island.js`
- `js/islandforest.js`
- `js/rehbockscan.js`
- `js/rotwildscan.js`
- `js/schusswarm.js`
- `js/steuerung.js`
- `js/ui.js`
- `js/world.js`
- `werkzeuge/browsertests/wandpraeparate/aufwand.js`
- `werkzeuge/browsertests/wandpraeparate/auto_test.js`
- `werkzeuge/browsertests/wandpraeparate/blatt.py`
- `werkzeuge/browsertests/wandpraeparate/dauer.js`
- `werkzeuge/browsertests/wandpraeparate/liste_einzel.json`
- `werkzeuge/browsertests/wandpraeparate/liste_rack.json`
- `werkzeuge/browsertests/wandpraeparate/lodge.js`
- `werkzeuge/browsertests/wandpraeparate/lose_teile.py`
- `werkzeuge/browsertests/wandpraeparate/perf.js`
- `werkzeuge/browsertests/wandpraeparate/prof_wild.js`
- `werkzeuge/browsertests/wandpraeparate/shot.js`
- `werkzeuge/browsertests/wandpraeparate/viewer.html`
- `werkzeuge/browsertests/wandpraeparate/zeitraffer.js`
- `werkzeuge/testordner.sh`
- `werkzeuge/testordner/revier/lodge/bau/praep_haupt.py`
- `werkzeuge/testordner/revier/revier_ferne.js`
- `werkzeuge/testordner/revier/revier_grafik.js`
- `werkzeuge/testordner/revier/revier_karte.js`
- `werkzeuge/testordner/revier/revier_praep.js`
- `werkzeuge/testordner/ruckler.js`
- `werkzeuge/testordner/revier/lodge/daten/stk/` (Körper-Dateien und `stuecke.json`)

## Offene Punkte
- Einzelne sehr lange Bilder bleiben, am deutlichsten beim ersten Betreten der Lodge (im Test bis 900 ms bei 4-fach gebremstem Prozessor, vorher ähnlich) und beim ersten Ankommen an einer Stelle der Insel.
- Wald und Lodge sind nur über die Stufen günstiger geworden (Schatten, Gras, Auflösung). Die Geometrie der Lodge und die durchsichtigen Flächen im Wald sind nicht umgebaut.
- Abstände zu Nachbarbrettern bei neu belegten, eng benachbarten Plätzen sind gerechnet, aber nicht im Bild geprüft.
- Ein Versuch, Texturen vorab zu laden, brachte in der Messung nichts und ist wieder entfernt.
- Im Jahr 5 mit viel Wild liegt die Rechenzeit bei 4-fach gebremstem Prozessor noch knapp über dem Ziel.

## Vorschlag „Was ist neu“
- Die Präparate an der Wand sitzen jetzt sauber auf ihrem Brett.
- Die Grafik stellt sich von selbst ein und läuft ruhiger, auch im Stromsparmodus.
