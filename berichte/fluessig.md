# Flüssig & Aufräumen (18.12.2026)

**Kurz:** Der Schuss ruckelt nicht mehr (längstes Bild im Test 70 → 14 ms), die Autofahrt ist leichter (rund ein Drittel weniger Dreiecke, rund 20 % kürzere Bilder), Schlafen kostet 50 $, die blauen Boxen auf den Fahrzeugen und die Holz-Anzeige über dem Bauplatz sind weg. Beim Fuchs gab es schon eine Laufanimation (im Code, nicht im Modell) – ich habe sie geprüft und nur das Anschleichen verbessert.
Branch `feature/fluessig` (von `entwicklung`), Pull Request nach `entwicklung`, **nicht gemerged**. Rückweg-Commit: `main` steht unverändert auf `5d5ca4f` (kein Release in diesem Auftrag). Ein Spielstand-Feld wurde nicht geändert (`SAVE_V` bleibt).

> **Wichtig zu den Zahlen:** Der Testbrowser rechnet die Grafik in Software (SwiftShader). Er zeigt **keine iPad-FPS und keine iPad-Bildzeiten**. Aussagekräftig sind: Rechenzeit der Spiel-Schleife (JS), neu gebaute Shader, Dreiecke/Draw-Calls und der Abstand der Bilder als grobes Verhältnis (vorher/nachher unter gleichen Bedingungen). Die Millisekunden unten sind Testbrowser-Werte, nicht iPad-Werte.

## 1. Schuss ohne Ruckeln
**Messen** (`werkzeuge/browsertests/fluessig/s_schuss.js`, Hirsch 45 m von der Kanzel, 1180×820, zwei Schüsse hintereinander; je Bild JS-Zeit der Schleife, Render-Zeit, neu gebaute Shader):

| | JS Bild 1 | Render Bild 1 | neue Shader | Render Bild 3 | längstes Bild |
|---|---|---|---|---|---|
| Vorher, 1. Schuss (kalt) | 9,1 ms | **60,9 ms** | **3** | **36,5 ms** | ≈ 70 ms |
| Vorher, 2. Schuss | 5,2 ms | 5,6 ms | **1** | 3,4 ms | ≈ 11 ms |
| Nachher, 1. Schuss (kalt) | 9,8 ms | 4,4 ms | **0** | 4,6 ms | ≈ 14 ms |
| Nachher, 2. Schuss | 4,3 ms | 4,1 ms | **0** | 4,4 ms | ≈ 9 ms |

Bilder davor: JS 1 ms, Render 3–4 ms. Auch bei 844×390 (Handy) im Schuss: 0 neue Shader, Bild 1 = 4,2 + 3,1 ms.

**Ursache:** Nicht die Schussanalyse (ANA.shot 1,6–2,3 ms, `resolveShot` insgesamt 8–9 ms kalt, 2–4 ms warm). Der Stau kam aus der **Grafik beim ersten Zeigen der Schweiß-Effekte**:
1. Drei Shader wurden erst beim Schuss gebaut: Schweißlache, Tropfen (beide aus `blood.js`) und die Schweißwolke (Sprite).
2. Die vier Schweiß-Texturen (`blood_splat`, `blood_drops` + Normalen) wurden erst beim ersten Schuss geladen und hochgeladen (Bild 3: 36 ms).
3. Auch **bei jedem weiteren Schuss** baute die Grafik den Wolken-Shader (und bei Fehlschuss den Staub-Shader) neu, weil mit dem letzten Teil auch der Shader wieder freigegeben wurde.
4. Kleinigkeit: Der Schussknall füllte bei jedem Schuss 60 000 Werte mit `Math.pow`.

**Lösung:** neue Datei `js/schusswarm.js` (`SCHWARM`): Kurz nach Start der Jagd (und wieder, wenn sich Licht/Nebel/Schatten der Szene ändern) werden in fünf kleinen Schritten alle Schweiß-Texturen hochgeladen und je ein Teil (Tropfen, Lache, Wolke, Staubkugel) ein Bild lang **versteckt unter dem Boden** mitgezeichnet; die Teile bleiben danach im Speicher, damit die Grafik die Shader nicht wieder wegwirft. (`renderer.compile` reicht nicht: es kennt die Schatten der Szene nicht, der Shader wäre ein anderer.) Außerdem baut `noise()` in `player.js` den Rauschpuffer je Dauer/Kurve nur noch einmal. Keine Zeitlupe, kein Verzögern der Wirkung.
Das einmalige Aufwärmen kostet im Testbrowser ein Bild mit etwa 30–50 ms (Texturen), die weiteren Schritte < 1 ms JS plus ein normales Bild.


![Fahrt im Handy-Format](bilder_fluessig/fahrt_handy.jpg)

## 2. Weniger Lag beim Autofahren
**Messen** (`d_fahren.js`: Carry im Wald vor Kanzel 1, schon 30 km/h, 60 s Messfenster; Testbrowser, 1180×820):

| | vorher | nachher |
|---|---|---|
| Dreiecke je Bild | 2 549 391 | **1 808 725** (−29 %) |
| Draw-Calls | 161 | 139 |
| Abstand der Bilder (Software-Grafik, grobes Verhältnis) | 3165 ms | **2522 ms** (−20 %) |
| JS je Bild, Mittel | 5,7 ms | **3,4 ms** |
| `glbUpdateAll` (Wild) | 4,3 ms | **1,6 ms** |

Zweite Messung an der Lodge (Beschleunigen): 44 → 62 Bilder im selben Fenster (+41 %), Dreiecke 2,61 → 1,57 Mio.
Mit Tasten (W, PC) und bei 844×390 gefahren: läuft, keine Fehler.

**Ursachen und Maßnahmen** (alles in `js/islandforest.js` und `js/glbassets.js`):
1. **Größter Fund (auch zu Fuß):** Beim Nachsortieren von Bäumen/Gras (alle 4 m, 0,09 rad oder 0,7 s) wurde der **ganze** Instanz-Puffer zur Grafikkarte geschickt – rund **19 MB** bei nur ein paar hundert sichtbaren Teilen. Jetzt geht nur noch der benutzte Teil (`updateRange`). Messung (`d_upload.js`, Render + Hochladen): vorher 7–19 ms, mit Ausreißern um 1 s; nachher 2–4 ms. **Das Aussehen ändert sich nicht**, zu Fuß wie im Auto.
2. **Nur beim Fahren** (`FZ.driving`): Bäume/Büsche höchstens bis 340 m (zu Fuß: je Sorte die normale Weite), Ausdünnen ab 115/200 m statt 165/290 m, Bodenbewuchs (Gras, Steine …) nur auf 60 % der Weite, Nachsortieren erst nach 7 m / 0,16 rad / 1,4 s statt 4 m / 0,09 rad / 0,7 s. Beim Aussteigen springt alles sofort auf die volle Sicht zurück (zu Fuß keine Änderung).
3. **Nur beim Fahren:** Wild weiter als 90 m wird nur jedes 3. Bild neu gestellt (mit aufgelaufenem Zeitschritt) – aus dem Auto nicht zu sehen. Wild, das liegt, und alles nahe bleibt jedes Bild.
Nicht angefasst: Physik (`vehStep` 0,2 ms, kein Engpass), Nachladen von Gras/Bäumen (gibt es nicht – alles wird einmal gebaut und nur sortiert).

## 3. Schlafen 50 $

![Schlaf-Dialog](bilder_fluessig/schlafen_dialog.jpg)
`SLEEP_COST=50` in `js/island.js`; Texte in Dialog, Knopf, Tutorial (`storytut.js`), Hilfe (`login.js`) angepasst. Geprüft: Dialog „Kosten immer 50 $“, Knopf „Schlafen · 50 $“, 100 000 → 99 950 $; mit 30 $ ist der Knopf grau und es wird nichts abgebucht. (Die Uhrzeit-Einstellung in `thermal.js` für 100 $ ist ein anderes Ding und bleibt.)

## 4. Blaue Boxen auf den Fahrzeugen
Es waren keine Modell-Teile (das Modell hat nur Karosserie, Räder, Glas), sondern ein **blauer Rahmen + blaue Fläche**, den `fzInfo()` in `js/bauen.js` auf die leere Ladefläche legte, sobald Holz auf der Palette oder ein Stapel in der Nähe lag, dazu ein Schild „Holz 0/10“. Beides ist weg; das Schild „Holz 8/10“ erscheint nur noch, wenn wirklich Holz geladen ist. Geprüft mit Holz auf der Palette, Quad/Carry/Truck davor: vorher blaue Boxen (Bild `fahrzeug_vorher.jpg`), nachher sauber (`fahrzeug_nachher.jpg`). Funktion geprüft: „Holz aufladen“ (Carry 0 → 10, Palette 20 → 10) und Wild laden (`WK.ql` 0 → 1, Platz 1/5) gehen weiter.


![Vorher](bilder_fluessig/fahrzeug_vorher.jpg) ![Nachher](bilder_fluessig/fahrzeug_nachher.jpg)
![Carry mit Holz](bilder_fluessig/carry_holz_vorher_nachher.jpg)

## 5. Bauplatz ohne Holz-Anzeige
Das Schild über der Baustelle („Name · Holz x/y“, `etikett()` in `bauen.js`) ist entfernt. Das Baumenü („Baustelle ansehen (x/y)“, Liste der Baustellen) bleibt. Geprüft: Baustelle mit 6 Holz – vorher 1 Schild-Sprite, nachher 0 (`bauplatz_vorher_nachher.jpg`).

![Bauplatz](bilder_fluessig/bauplatz_vorher_nachher.jpg)

## 6. Fuchs-Laufanimation
**Prüfung:** Das Fuchs-Modell (`fox.glb`) hat genau einen Clip („Animation“, 8,4 s): nur Schwanz, Ohren, Hals bewegen sich, die Läufe praktisch nicht (Ausschlag 0,04). Einen Geh-/Trab-Zyklus gibt es im Modell **nicht**. Die Läufe werden aber schon im Spiel per Knochen animiert (`gangarten.js`: `fgeh` Schritt, `schnueren` Trab, `fgalopp` Flucht, Füße in der Standphase fest am Boden). Das gilt auch auf `main`.
**Messungen:** Bildreihen aus dem Spiel-Renderer bei 0,8 / 2,2 / 7 m/s (`fuchs_schritt.jpg`, `fuchs_trab.jpg`, `fuchs_flucht.jpg`): Läufe wechseln sauber. Fußrutschen in der Standphase im Spiel-Ablauf: höchstens 1,2 cm je Bild. Lange Simulation mit echter KI (6 Füchse, 20 000 Bilder, Schritt/Flucht/Stehen/Äsen): nur ~0,5 % der bewegten Bilder ohne Beinbewegung – alle beim Losgehen/Anschleichen unter 0,1 m/s.
**Änderung:** Beim Fuchs laufen die Beine jetzt schon ab 0,035 m/s (statt 0,1; Weiterlaufen ab 0,02 statt 0,05) – kein Gleiten beim Anschleichen. Andere Wildarten unverändert.
**Offen:** Ich konnte ein Gleiten im Testbrowser sonst nicht nachstellen. Wenn Leopold es noch sieht: bitte sagen, **wo** (Entfernung, Kirrung, Wärmebild, Tempo), dann gezielt nachmessen.

![Schritt](bilder_fluessig/fuchs_schritt.jpg) ![Trab](bilder_fluessig/fuchs_trab.jpg) ![Flucht](bilder_fluessig/fuchs_flucht.jpg)

## Geänderte Dateien
`js/schusswarm.js` (neu), `index.html` (1 Zeile), `CLAUDE.md` (Landkarte: `schusswarm.js` nachträglich eingetragen), `js/player.js`, `js/islandforest.js`, `js/glbassets.js`, `js/gangarten.js`, `js/bauen.js`, `js/island.js`, `js/storytut.js`, `js/login.js`; Prüfskripte `werkzeuge/browsertests/fluessig/` (`mess.js`, `s_schuss.js`, `d_fahren.js`, `d_upload.js`, `d_tris.js`, `d_bytes.js`, `a_boxen.js`, `a_schlafen.js`, `f_fuchs_*.js`); Bilder `berichte/bilder_fluessig/`. `test/` ist **nicht** Teil des Pull Requests (Testordner wird wie üblich separat mit `werkzeuge/testordner.sh` gebaut).
## Neue Spielstand-Felder
Keine. `SAVE_V` unverändert.
## Neue globale Namen
`SCHWARM` (`schusswarm.js`), `ISF_FAHR`, `isfFahrt` (`islandforest.js`), `glbBild` (`glbassets.js`), `noiseBuf` (`player.js`). Vorher im Code gesucht: keine Kollision.
## Tests
Alle im Testbrowser (Testordner, Chromium + SwiftShader), 1180×820 und 844×390, ohne Konsolenfehler: Schuss (`s_schuss.js`), Fahrt (`d_fahren.js`, auch mit W-Taste), Puffer-Upload (`d_upload.js`), Fahrzeuge/Bauplatz (`a_boxen.js`), Schlafen (`a_schlafen.js`), Fuchs (`f_fuchs_reihe.js`, `f_fuchs_slip.js`, `f_fuchs_lang.js`).
## Risiken
- Das Teil-Hochladen der Instanz-Puffer (`updateRange`) läuft auch **zu Fuß** und betrifft alle Spieler. Im Test sieht alles gleich aus, aber es ist die tiefste Änderung. Bei Fehlern (Bäume fehlen/flackern) diese eine Stelle in `isfUpdate` zurücknehmen.
- Beim Fahren sind Bäume jenseits 340 m abgeschnitten und das ferne Wild bewegt sich nur jedes 3. Bild – Aufpoppen möglich (nur im Fahrzeug).
- Die Aufwärm-Teile von `schusswarm.js` bleiben dauerhaft unter dem Boden im Speicher (4 winzige Objekte); wird die Szene neu gebaut (Reisen), wärmt es neu.
- Rückweg-Commit: `main` = `5d5ca4f` (unverändert, kein Release).

## Offene Punkte
- iPad-Werte stehen aus: bitte auf dem iPad den Schuss (auch den ersten nach dem Start) und eine Fahrt durch den Wald prüfen. Falls Fahren noch ruckelt: Bäume haben noch kein Detail-Stufenmodell (LOD) – das wäre der nächste Schritt.
- Neu auftauchendes Wild (erste Hirsch-/Reh-Sorte der Sitzung) baut ebenfalls Shader beim ersten Zeigen (3 Shader beim Erscheinen gemessen). Das gehört zum Bereich Wild-Spawn (anderer Auftrag) und wurde nicht angefasst; das Aufwärmen aus `schusswarm.js` ließe sich dafür erweitern.
- Beim Fahren sehen Bäume jenseits 340 m erst nach dem Aussteigen; bei Nebel 120–660 m fällt das kaum auf, ist aber eine sichtbare Änderung (nur im Fahrzeug).
## Vorschlag „Was ist neu“
- Der Schuss ruckelt nicht mehr – auch der erste nach dem Start.
- Autofahren läuft ruhiger (beim Fahren wird die ferne Landschaft sparsamer gezeichnet).
- Schlafen kostet nur noch 50 $.
- Keine blauen Kästen mehr auf Quad, Carry und Truck; über Bauplätzen steht keine Holz-Zahl mehr.
- Der Fuchs setzt die Beine schon beim langsamen Anschleichen.
