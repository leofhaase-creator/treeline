# Geweih-Trophäe wie im Foto, ohne Knicke, benannte Tiere bleiben

Branch `feature/geweih-trophaee` → Pull Request nach `entwicklung` (nicht gemergt).
**Nur Testordner:** Das echte Spiel (`main`) bleibt unverändert. Die Änderungen in `js/` liegen auf `entwicklung`; ins echte Spiel kommen sie erst beim Release. Das Benennen ist zusätzlich mit `window.TL_TESTORDNER` abgesperrt, im echten Spiel verhält sich `marken.js` wie vorher.

**Rückweg-Commit (letzter `main`-Stand): `c2a7051d2e37b84a8314ce06686cf31685894221`.** `origin/entwicklung` zu Beginn: `053a9de`.

## Warum die Knicke entstanden
1. Die Funktion `bogen()` in `hirschtrophaeen.js` hat das Geweih zwischen 2 und 34 cm über der Rose zur Wand hin gebogen. Dabei wurde der Körper der Stange verformt, und an den Stellen, wo der Bogen anfängt und aufhört, sieht man einen Knick.
2. Die Stangen wurden an der Achse des Scan-Schädels ausgerichtet. Diese Achse ist nicht dieselbe wie die Kopfhaltung am lebenden Tier. Dadurch saß das Geweih an der Wand anders als im Revier, und die Biegung musste es „zurechtrücken“.

**Lösung:** Der Bogen ist ganz entfernt (`bogen`, `HT.BOGEN` gibt es nicht mehr). Das Geweih auf der Trophäe ist genau derselbe Körper wie am lebenden Tier (Eckpunkte stimmen überein, Unterschied 0). Nur das ganze Stück wird starr gekippt, skaliert und verschoben.

## Was gebaut wurde
- **Neu `js/trophaeenbrett.js` (`TBR`):** Eichenschild in Schildform mit abgeschrägter Kante, flach an der Wand. Schädel gebleicht weiß, schräg auf dem Brett (Nase nach unten am Brett entlang, Stirn nach vorn/oben). Rosen dunkel mit Perlenring (Kreis-Anpassung an den Rosenrand), Stangen dunkelbraun, Spitzen hell. Nichts steckt in der Wand (kleinster Abstand zur Wand 0 cm bei allen 24 Prüfstücken).
- **Gewählter Schädelwinkel: 30°** (`TBR.neigung`, per Adresse `?neigung=45`, auf der Prüfseite mit − / +).
- **Gleiche Daten, gleiche Funktion:** Lebendes Tier, Auswertung, Trophäen-Ansicht, Lodge-Wand und Trophäenraum bauen das Geweih aus denselben Daten über `RWS.paar` (Rothirsch), `DSS`/`DAMSPIEL.trophae` (Damhirsch), `RSC.paar` (Rehbock). In `rotwildscan.js` ist die Lage-Tabelle `LAGE_FEST` neu eingerechnet (Stützstellen je Rosenradius), damit die Stange am Schild dieselbe Lage hat wie am Tier. Rest-Unterschied ≤ 0,3 cm im ungünstigsten Fall, meist 0,0001 cm.
- **Zu große Stücke:** Ein starkes Stück wird als Ganzes kleiner gehängt (`HT.haengen` skaliert nur), nie verformt. An der Lodge-Wand begrenzt `tiefMax` die Auslage auf 55 cm.
- **Neue Prüfseite `test/trophaee-1219.html`** (`<base href="../">`, Aufbau wie `rotwild-scan-1216.html`): Reiter Rothirsch / Damhirsch / Rehbock, „Alle Stücke“ (jede Stufe als Trophäe, schwach/mittel/stark), Antippen → Einzelansicht (drehen/zoomen) mit Vorn, Seite, Schräg, Rose nah, „Neue Varianz“, Umschalter Kopf/Trophäe, Neigung −/+, Lizenzen unten (bei kleiner Höhe zusammengeklappt).
- **Benannte Tiere (nur Testordner):** Im Fernglas Knopf „Benennen“ (am Laptop Taste H). Vorschlag Tierart + Nummer („Rothirsch 12“), eigener Name möglich. Ein benanntes Stück ist im Bestand geschützt:
  - Es verschwindet **nicht** beim Neu-Füllen (`WB.start`), beim Monatswechsel, beim Neustart oder Laden. Fehlt es nach dem Laden im Bestand, wird es mit Name und id aus dem Spielstand wieder eingesetzt (`WB.einfuegen`).
  - Es darf die ganze Karte durchstreifen, bleibt aber auf der Karte.
  - Es geht nur weg durch **Schuss** oder **Altersschwäche**, und die gibt es erst über dem üblichen Höchstalter.
  - **Altersgrenze = Höchstalter der Art + 4 Jahre: Rotwild 22, Damwild 20, Rehwild 17, Schwarzwild 16, Fuchs 13 Jahre.** Danach stirbt es und die Marke bleibt als Erinnerung in der Liste.
  - Der Name steht im Fernglas, in der Auswertung und an der Trophäe, weil er wie bisher der Markenname ist. Im Hege-Fenster steht „GESCHÜTZT bis N Jahre“.
- Hege-Fenster (Testordner) neu: „+ 1 Jahr“, „Bestand neu füllen“.

## Geänderte Dateien
`js/trophaeenbrett.js` (neu), `js/hirschtrophaeen.js`, `js/rotwildscan.js`, `js/rehbockscan.js`, `js/wildbestand.js`, `js/marken.js`, `js/save.js`, `index.html` (lädt `trophaeenbrett.js`), `werkzeuge/testordner/hegetest.js`, `werkzeuge/testordner/trophaeenraum.js` (nur Aufräumzeile), `werkzeuge/testordner/seiten/trophaee-1219.html/.js` (neu), `werkzeuge/browsertests/geweih_trophaee/` (neu), `werkzeuge/browsertests/jahreszeiten/migration_v11.js` (allgemeiner gemacht), `migration_v12.js` (neu), `werkzeuge/browsertests/trophaeen_schild/wand_test.js`, `CLAUDE.md` (Landkarte), diese Datei und die Bilder in `berichte/geweih_trophaee/`.
`test/` wurde auf dem Feature-Branch **nicht** angefasst; es entsteht erst durch `werkzeuge/testordner.sh` nach dem Merge.

## Neue Spielstand-Felder
`SAVE_V` jetzt **12**. Neues Feld `benannt`: Liste der benannten Stücke, je `[id, code, geburt, stärke, mutter, seed, jungtiere, letzterWurf, markennummer, name]`. Migration `SAVE_MIGR[11]` (setzt `benannt:null`, auch in `modusAblage`), `saveNormalize` prüft die Zeilen (Name höchstens 24 Zeichen, kaputte Zeilen fliegen raus). Alte Stände v1–v11 kommen vollständig an. **Hinweis:** Ohne Anmeldung (Gast, `SAVE.code` leer) werden nur die alten Felder gespeichert, `marken` und `benannt` nur mit Anmeldecode; so war es schon bei den Marken.

## Neue globale Namen
`TBR` (`trophaeenbrett.js`), `TP` (Prüfseite, nur Testordner). Neue Funktionen an bestehenden Objekten: `HT.geteilt`, `WB.setSchutz/beiTod/nach/einfuegen/zeileVon/grenzeJahre`, `MARKE.benennen/sichern/packenBenannt/ladenBenannt/geschuetzt/vorschlag/geschuetztIds`. Vorher nach `TBR`, `TP` gesucht: keine Kollision.

## Tests (Bilder in `berichte/geweih_trophaee/`, alle JPG unter 150 KB)
- Größen 1180×820 (Laptop) und 844×390 (iPad quer): Prüfseite, Lodge-Wand, Trophäen-Ansicht. Konsole: „Fehler: keine“.
- **Vorher/Nachher** (links alt, rechts neu): Bilder 01–03. **Rose nah** und **Nahtstellen** (Stufen 4–6, Gabeln, Krone, kein Knick, keine Lücke): 04–07.
- **Revier gegen Trophäe** (3 verschiedene Hirsche: links im Revier, daneben als Trophäe): 08–10. Zusätzlich Zahlenvergleich der Eckpunkte: Stangen identisch, Lage ≤ 0,3 cm.
- **Lodge-Wand, Ansicht, Trophäenraum:** 11–14 (Laptop), 24–25 (iPad quer 844×390). `wand_test.js` in beiden Größen: alle Punkte OK, „Fehler: keine“.
- **Neue Prüfseite:** 15–18 (Laptop; Rothirsch, Damhirsch, Rehbock oben und unten), 19–21 (iPad quer). Beim Wechsel des Reiters springt die Liste jetzt nach oben.
- **Benennen:** Dialog (22); Hege-Fenster mit „GESCHÜTZT“ nach dem Laden (23). Sauberer Neulade-Test: erwachsener Hirsch (10 J. 8 M.) benannt, gespeichert (Anmeldecode), Seite neu geladen, Stand mit anderem Bestand überladen: Bestand (259 Stücke, 11 Stichproben `id`+`seed`), Datum, Name, Schutz und die **ursprüngliche id** des Hirsches kommen identisch zurück. Zweiter Fall: Zeile des Hirsches aus dem gespeicherten Bestand gelöscht, dann geladen: er wird aus `benannt` mit gleicher id wieder eingesetzt. Name steht im Fernglas (Titel „«Rothirsch 2»“), in der Auswertung (`MARKE.titel`) und an der Trophäe (`MARKE.name`). Weiter geprüft: 4 Jahre vorgespult, „Bestand neu füllen“, „Gebiet leeren“ + Monatswechsel (Stück bleibt, bekommt bei Neu-Füllen eine neue id, Marke wird mitgeführt); mit 21 J. 4 M. überlebt es den Monat, mit 22 J. 2 M. stirbt es an Altersschwäche und der Schutz endet.
- Bilder 01–03: links alter Aufbau (Stand vor dem Umbau, Stück `Z2.STUECK.rot`), rechts neuer Aufbau mit denselben Stückdaten; Kamera und Maßstab sind nicht Pixel-genau gleich, darum wirkt das Geweih links größer.
- Migration: `jahreszeiten/migration_v10.js`, `migration_v11.js`, `migration_v12.js`: alle OK.
- **Nicht grün, aber nicht von mir:** `fahrzeuge/migration_v7.js` meldet 12 „FEHLER“-Zeilen, genauso mit dem unveränderten `save.js` von `entwicklung` (fest eingebaute alte Versionsnummern). `release/migration_test.js` braucht echte Test-Spielstände, die nicht im Repo liegen; nicht gelaufen.

## Offene Punkte
- Der Scan-Schädel ist rau (kleine Löcher/Flächen, gut sichtbar nur in der Nahaufnahme „Rose nah“); die Tinten-Zeichnung auf der Stirn stammt aus der Scan-Textur.
- Lebende Tiere merken sich die Kopfhaltung vom ersten Tier einer Sitzung; dadurch kann die Lage der Stange gegen die Trophäe um bis etwa 3 mm schwanken. Nicht sichtbar, aber nicht auf null.
- Ohne Anmeldung merkt sich das Spiel keine benannten Stücke (siehe oben).
- Für das echte Spiel müsste beim Release `BEN` in `marken.js` und `hegetest.js` bewusst freigeschaltet werden (heute nur Testordner).
- Der Test-Link `https://leofhaase-creator.github.io/treeline/test/trophaee-1219.html` geht erst nach Merge und `werkzeuge/testordner.sh`.

## Vorschlag „Was ist neu“ (`login.js`, noch nicht eingetragen)
„Trophäen hängen jetzt auf einem Eichenschild, wie im Foto: der Schädel schräg, das Geweih unverbogen. Benannte Tiere bleiben im Revier, bis sie erlegt werden oder sehr alt sind.“
