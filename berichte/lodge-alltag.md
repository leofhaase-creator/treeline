# Bericht: Lodge-Alltag (Haupt ansehen · Schlafen · Aufbrechen Pflicht)

Branch `feature/lodge-alltag` (von `origin/entwicklung` dd8381d). Nichts im echten Spiel und nichts im Testordner `test/` geändert – nur Quellcode in `js/`. Zum Ausprobieren muss der Stand erst mit `werkzeuge/testordner.sh` in den Testordner.

**Rückweg-Commit (letzter `main`-Stand): `e71ab0f`** (`origin/main`, unverändert). Bei einem gemeldeten Fehler nach einem späteren Release: `git revert` zurück auf diesen Stand.

## Was gebaut

**1. „Haupt ansehen“ (Auswertung)**
- Der Knopf heißt jetzt „Haupt ansehen“, ist orange (gleiche Farben wie „Trophäe präparieren lassen“: `#5a3a1c`, Rand `#e0a060`), 44 px hoch, und steht unten rechts **direkt vor „Zurück“** (Abstand 6 px).
- Aus der Leiste unten links ist er weg (Leiste: ◀ ▶ Einschuss Ausschuss Oben Fell Organe Knochen Muskeln).
- Er sitzt in `#revAct`, nicht in `#revActX` (das wird bei jedem Aufbau der Auswertung geleert).

**2. Schlafen (Bett in der Lodge)**
- Der Regler ist weg. Das Fenster zeigt zwei große Karten im Milchglas-Stil:
  - **1 Monat schlafen · 100 $** mit vier Knöpfen: Morgen, Mittag, Abend, Nacht – jeweils mit Uhrzeit. Ein Tipp auf einen Knopf schläft sofort.
  - **1 Jahr schlafen · 1000 $** – Aufwachen am Morgen (mit Uhrzeit, Monat und Jahr).
- Das Spiel geht **genau einen Monat** (ein Mal `tdNewDay()`) bzw. **genau zwölf Monate** weiter, egal wie spät es beim Einschlafen ist. Bei jedem Schritt laufen Monat/Jahr (`JL`), Jahreszeit und der Wildbestand (`WB.monat()`) sauber durch (getestet: 1× bzw. 12× `WB.monat`, Tageszähler +1 bzw. +12).
- Aufwachzeiten richten sich nach Sonnenauf- und -untergang des **Zielmonats** (`JL.SONNE`): Morgen = Sonnenaufgang, Mittag = Mitte, Abend = 30 min vor Sonnenuntergang, Nacht = ab 23:00 (im Sommer etwas später). Geprüft für alle 12 Monate mit `tdPhaseOf`: jede Zeit liegt in der richtigen Tageszeit.
- Wild: Beim Aufwachen verschwindet alles Lebende, neue Gruppen kommen aus dem fortgeschriebenen Bestand (Alter, Setzzeit, Verluste). Geprüft: nach 60 s Spielzeit stehen wieder Tiere da, alle mit gültiger Nummer im Bestand.
- Zu wenig Geld: Knopf wird grau, Tippen gibt die Meldung „Zu wenig Geld: … kostet …“, im Fenster steht, wie viel fehlt. Es wird nichts abgebucht.
- **Wildbret verdirbt**, wenn es nicht gekühlt und nicht abgegeben ist: getragen, auf einem Fahrzeug, im Revier abgelegt, oder erlegt und nie aufgenommen. **Bleibt:** Stücke an den Haken im Schlachthaus (gekühlt), Teilstücke im Kühlhaus, präparierte Trophäen.
- **Warnung vor dem Schlafen:** Im Fenster steht in einem orangen Kasten, welche Stücke verderben („4 Stücke verderben: Rehbock (16 kg) – du trägst es; …“). Der erste Tipp auf einen Schlaf-Knopf fragt dann noch einmal nach (Kasten wird rot, Knopf bleibt markiert), erst der zweite schläft wirklich. Nach dem Aufwachen nennt die Meldung, wie viele Stücke verdorben sind.
- Offene Anschüsse und Nachsuchen sind nach dem Schlafen vorbei (gleiche Funktion wie „Alle Anschüsse löschen“, ohne Strafe).
- Im Jagdschein-Tutorial wird nicht geschlafen („Heute noch nicht – erst den Jagdschein machen“), das Fenster dort zeigt keine Warnung.
- Das Fenster blendet jetzt die Bildschirm-Knöpfe aus (`sleepOv` kam in die Liste für `body.menu` in `range.js`). Vorher lagen Minikarte und Knöpfe über dem Fenster (am iPad-Format gut zu sehen).
- `SLEEP_COST` (früher die Zahl 50) ist jetzt `{monat:100, jahr:1000}`.

**3. Aufbrechen ist Pflicht**
- Drückt man bei einem noch nicht aufgebrochenen Stück „Stück ansehen“ / „Aufnehmen“ (Bildschirm-Knopf oder Taste E), erscheint ein Hinweis („Das Stück (Rehbock) ist noch nicht aufgebrochen. Erst aufbrechen – dann kannst du es ansehen, aufnehmen oder verkaufen …“) mit den Knöpfen **Aufbrechen** und **Später**.
- Nach „Aufbrechen“ läuft die Animation, danach geht es **von selbst weiter**: Auswertung (wenn es Schüsse gibt) oder Auswahlfenster. Während des Aufbrechens ist ein zweiter Druck gesperrt („Einen Moment …“).
- Auch die direkten Wege sind gesperrt (`wkPickup`, `wkSellField`), nicht nur der Knopf.
- **Ausnahmen:** Fuchs (wie bisher) und jedes Stück, das schon einmal aufgenommen wurde (`a.wkItem`). Das sind alle Stücke aus **alten Spielständen**, die in der Wildkammer, auf dem Fahrzeug oder abgelegt im Revier liegen – sie werden nie blockiert, „Aufbrechen“ bleibt für sie nur ein Angebot. Ein frisch erlegtes Stück wird nie gespeichert, darum braucht es **kein neues Spielstand-Feld**.
- **Jagdschein (Story):** Schritt „bergen“ hat neuen Text („… Das Kitz muss erst aufgebrochen werden … Tippe dort auf ‚Aufbrechen‘ …“), die Blase zeigt auf „Aufbrechen“, sobald der Hinweis offen ist. Im Tutorial rückt der Hinweis nach links, damit sich Hinweis und Blase nicht verdecken. Texte der Schritte „bett“ und „bettZu“ (kein 50 $, kein Regler mehr) angepasst. Schrittnummern unverändert (kein neuer Schritt), alte gespeicherte Jagdschein-Stände laufen weiter.
- **Wildhändler:** „An Wildhändler verkaufen“ (Revier) geht nach dem Aufbrechen wie bisher (+ Geld, Stück geborgen).

## Geänderte Dateien
`js/hauptansicht.js`, `js/island.js` (Schlafen), `js/wildkammer.js` (Pflicht, Hinweis, `WK.verdirbt`), `js/storytut.js` (Texte, Blase), `js/jahreslauf.js` (alter Schlaf-Zusatz entfernt), `js/range.js` (ein Wort), `CLAUDE.md` (Landkarte), `werkzeuge/browsertests/lodge_alltag/*` (neue Tests), `werkzeuge/browsertests/spielmodi/s4.js` (Test-Schritt „knoepfe“ ergänzt), dieser Bericht, `berichte/bilder_lodge_alltag/`.

## Neue Spielstand-Felder
Keine. `SAVE_V` bleibt 10. Es gibt keine neue Migration.

## Neue globale Namen
(vorher mit `git grep` gesucht: alle frei)
- `island.js`: `SLEEP_PHASEN`, `sleepZeiten`, `sleepZiel`, `sleepWarn`, `sleepWahl` (`SLEEP_COST` gibt es schon, jetzt ein Objekt). **Entfernt:** `sleepTarget`, `sleepQuick`.
- `wildkammer.js`: `wkHinweis`, `wkWeiter`, `wkPflicht`; neue Eigenschaften `WK.mussAuf`, `WK.verdirbt`, `WK.aufbrA`, `WK.hinwA`.
- Neue HTML-Namen (ids): `wkHinw`, `wkHinwT`, `wkHinwZu`, `wkAufB`, `slCards`, `slMonat`, `slMonatT`, `slMonatS`, `slJahr`, `slJahrT`, `slJahrS`, `slQuick2`, `slWarn`, `slKurz`, `slInfo`. Entfernt: `slRange`, `slTime`, `slDay`, `slDur`, `slGo`. Geblieben (andere Dateien brauchen sie): `sleepOv`, `sleepNo`, `slQuick`, `slHint`, `slFadeT`.

## Tests
Testbrowser (Chrome mit SwiftShader), Testordner als Gast, Bilder in `berichte/bilder_lodge_alltag/`. Alle Tests in `werkzeuge/browsertests/lodge_alltag/`; Vorbereitung `bash werkzeuge/browsertests/wild_trophaeen/prep.sh` und `python3 -m http.server 8000` in `/tmp/play`. Jeder Test lief in **1180×820** (Laptop, mit echter Taste E) und **844×390** (iPad-Format, Touch); Konsole jeweils ohne Fehler.
- `schlafen.js` – 20 Prüfungen: Fenster ohne Regler, Titel/Preise, vier Uhrzeiten, alle 12 Monate haben richtige Tageszeiten, 1 Monat (Monat +1, genau 1× `WB.monat`, Tageszähler +1, −100 $, Mittag im Zielmonat), 1 Jahr (+12, −1000 $, Morgen), Wild kommt neu aus dem Bestand, Geld knapp (300 $: Jahr grau; 50 $: alles grau, nichts passiert, Meldung). **Alle OK.**
- `verderben.js` – 11 Prüfungen: Warnliste (4 Stücke, Haken und Lager nicht dabei), Nachfrage beim ersten Druck, danach weg: getragen, Fahrzeug, Revier, nicht aufgenommen; geblieben: Haken (Frische unverändert), Kühlhaus-Teilstück, Trophäe; Meldung; ohne Wildbret keine Warnung. **Alle OK.**
- `aufbrechen.js` – 22 Prüfungen: Hinweis statt Auswertung, Aufnehmen/Verkaufen/Taste E gesperrt, „Später“, Sperre während des Aufbrechens, Auswertung öffnet von selbst, „Haupt ansehen“ (Lage, Farbe, Abstand, Flug), Aufnehmen und Verkauf an den Wildhändler nach dem Aufbrechen (Geld 2000 → 2255), Fuchs ohne Hinweis, altes Stück nie blockiert. **Alle OK.**
- Jagdschein: `release/tutorial.js` (komplett, Kopie in `lodge_alltag/tutorial.js`) lief durch Abschnitt 1–4 inkl. „bergen“ (Hinweis → Aufbrechen → Auswertung → Aufnehmen → geborgen, XP) und Neuladen. `tutorial_ende.js` spielt „Weg zur Lodge“ bis zur **Urkunde** durch (Bett-Schritte mit neuem Fenster, „Doch nicht“, Fernseher, Forschung) – **bestanden**. `tutorial_bergen.js` prüft, dass sich Hinweis-Fenster und Blase nicht verdecken, das Schlafen im Tutorial gesperrt ist – **OK** (beide Größen).
- Nur Rechnen ohne Browser: `jahreszeiten/migration_v10.js` – alle OK (`save.js` unverändert).

## Offene Punkte / Aufgefallen
1. **Zeitdauer „1 Monat“:** Ein Monat ist genau ein Mitternachts-Wechsel. Je nach Einschlafzeit und Wunsch-Aufwachzeit vergehen dabei zwischen etwa 5 und 47 Spielstunden (zum Beispiel 23:50 → „Morgen“: knapp 8 h; 00:10 → „Nacht“: fast 47 h). Wildbret ist dabei so oder so weg, wenn es nicht gekühlt ist.
2. **Trophäe eines verdorbenen Stücks:** Das Stück verschwindet, aber die Auswertung (Fernseher in der Lodge) bleibt – dort kann man die Trophäe noch präparieren lassen. Ich habe das so gelassen („Trophäen bleiben“), aber nicht eigens geprüft. Bitte bei Bedarf entscheiden, ob das so sein soll.
3. Der alte Test `fluessig/a_schlafen.js` passt nicht mehr (Regler weg) – ersetzt durch `lodge_alltag/schlafen.js`. `fahrzeuge/migration_v7.js` meldet 11 Fehler, weil er noch `SAVE_V` 7 erwartet (war schon vorher so, `save.js` ist unverändert). `release/tutorial.js`/`spielmodi/s4.js` kannten den Schritt „knoepfe“ nicht (lief in Zeitüberschreitung) – in `s4.js` ergänzt.
4. Im Jagdschein-Schritt „bettZu“ deckt die Blase (wie schon vorher) einen Teil des Fensters ab. Die Zeit-Knöpfe sind dort ohnehin ohne Wirkung.
5. Nur im Testbrowser geprüft, nicht auf einem echten iPad.
6. **Alte Tests, die noch den alten Ablauf erwarten** (Hinweis „Aufbrechen“ kommt jetzt zuerst, bevor die Auswertung aufgeht): `release/tutorial.js`, `spielmodi/full.js`, `spielmodi/s3.js`, `geweihe/t3_jagd.js` und `release/spiel.js` (rufen `harvest()` auf und warten gleich auf die Auswertung). `release/spiel.js` habe ich beim Schlafen auf `sleepGo("monat","morgen")` umgestellt, den Rest nicht. Der neue Jagdschein-Durchlauf liegt in `lodge_alltag/tutorial.js`.
7. **Laptop-Maus:** Der Aufbrechen-Hinweis gibt die gesperrte Maus frei (sonst wäre der Knopf nicht klickbar). Zusätzlich gilt Enter = Aufbrechen, Esc = Später (Knöpfe zeigen die Tasten nur am Laptop).
8. `CLAUDE.md` nennt oben noch „SAVE_V jetzt 7 / Stände v1–v7“ – im Code gilt 10 (war schon so, nicht angefasst).

## Vorschlag „Was ist neu“
> **Lodge-Alltag**
> - Dein Spielstand bleibt komplett erhalten.
> - Schlafen: Am Bett wählst du jetzt „1 Monat schlafen“ (100 $, du suchst die Aufwachzeit aus: Morgen, Mittag, Abend oder Nacht) oder „1 Jahr schlafen“ (1000 $). Der Regler ist weg. Wildbret, das nicht gekühlt im Schlachthaus hängt, verdirbt dabei – das Spiel warnt dich vorher.
> - Aufbrechen ist jetzt Pflicht: Erst aufbrechen, dann kannst du ein Stück ansehen, aufnehmen oder verkaufen. Der Fuchs ist ausgenommen.
> - In der Auswertung steht „Haupt ansehen“ jetzt orange unten rechts neben „Zurück“.

## Bilder (`berichte/bilder_lodge_alltag/`)
`schlafen_fenster(_844)`, `8_nachfrage(_844)` (Warnung), `schlafen_geld_knapp(_844)`, `schlafen_nach_jahr`, `9_aufgewacht`, `2_hinweis(_844)`, `LB_2_hinweis(_844)` (Hinweis mit Tutorial-Blase), `4_auswertung(_844)`, `5_haupt(_844)`, `6_wahl_844`, `LE_e4_schlafen` (Tutorial am Bett).
