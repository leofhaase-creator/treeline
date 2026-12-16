# Bericht: Rehbock-Stufen aus den echten Scans (nur Prüfseite)

Branch `feature/rehbock-scan-stufen` (von `origin/feature/rehbock-scan`). Im Spiel (`js/`, `shop.html`) ist **nichts** geändert. Auf `main` kam nur der Testordner (siehe unten).
**Rückweg-Commit:** `dc204f1` (main vor diesem Auftrag). Auf `main` kam nur der Testordner: Commit `83b7160` (nur `test/rehbock-scan-1215.*` und `test/models/trophaeen/rehbock_stufen/`). Bei einem Fehler: `git revert 83b7160`.

## Was gebaut wurde
- **7 Gehörn-Dateien** in `models/trophaeen/rehbock_stufen/` (zusammen 2,1 MB), alles nur aus den 4 Scans:
  Spießer = p1 (Spitze weich gerundet) · Vordergabler = p1 + Vorderspross aus menconero · Hintergabler = p1 + Hinterspross aus **normand** · Sechser capreolus / menconero / normand (drei echte Sechser, Ständer entfernt) · Achter = menconero + Gabel (echte Sprossspitze) aus normand · Farbe überall aus normand.
- **Alter zurückgesetzter Bock** und **schwach/mittel/stark** (±15 % Länge, Masse, Perlung, Auslage) und die Seed-Streuung (±5 %) entstehen beim Anzeigen durch Verformen derselben Datei. `RBS.stufe` (Alter, Stärke, Erbanlage, Seed) wählt weiter Stufe und Stärke, der Seed einen der drei Sechser.
- **Ansetzen ohne Naht:** Der Spross wird ab seinem Austritt aus der Spenderstange genommen (weiche Mittelfläche statt Schnitt), quer so dick wie die neue Stange, längs gestreckt, mit großem Übergang verschmolzen. Nahbilder: keine Kante, kein Loch, keine Flosse.
- **Rose:** Radius jetzt robust gemessen (vorher zählte der weiteste Perlenzacken → Kragen viel zu groß, mit Platten). Hautkragen läuft rasch auf die Haut und darunter aus. Kein Spalt zur Haut.
- **Prüfseite** `test/rehbock-scan-1215.html`: Knopf **„Alle Stücke“** (8 Zeilen × schwach/mittel/stark, je Name, Stärke, Scan, Alter, Höhe; einfacher Kopf statt ganzem Bock), Antippen → große drehbare Einzelansicht, **„Neue Varianz“** würfelt neue Seeds. Lizenztext mit allen 4 Scans.
- Abweichungen: p1 ist in Wahrheit ein **Spießer** (keine Sprosse) – darum Gabler = p1 + angesetzter Spross. Hinterspross von capreolus ist nur ≈1,5 cm, darum aus normand. Achter auf menconero, weil die capreolus-Sprosse zu kurz sind.

## Maße und Zahlen (mittel)
Spießer ≈ 11 cm · Gabler ≈ 17 · Sechser ≈ 23 · Achter ≈ 24–25 · alter Bock ≈ 19–20. Dreiecke je Stufe (beide Stangen): 7.000 / 10.000 / 10.000 / 14.000 / 15.000 (Grenze 15.000).

## Geänderte Dateien
Neu: `models/trophaeen/rehbock_stufen/*` (+ Kopie `test/models/…`), Werkzeuge `werkzeuge/rehbock_scan/{quellen_M,raus2,quellen_raus,messen,skelett,stufen_lib,vol0,stufen_bau,stufen_export,palette,rtest,rose_mass}.py`, `werkzeuge/browsertests/rehbock_scan/{stufen_bilder.js,klein.py}`. Geändert: `werkzeuge/testordner/seiten/rehbock-scan-1215.{html,js}` (+ Kopie in `test/`), `werkzeuge/testordner.sh` (kopiert `rehbock_stufen/`), `werkzeuge/rehbock_scan/{bock,bau,feld}.py`, `QUELLEN.md`. Entfernt: alte Einzeldatei `models/trophaeen/rehbock_scan.*` (ersetzt).
Neue Spielstand-Felder: keine. Neue globale Namen: keine (nur `RS` erweitert).

## Tests
Playwright + Chrome (swiftshader), 1180×820 und 844×390 (Touch): alle 24 Zellen gemalt, Antippen öffnet Einzelansicht, Drehen geht, „Neue Varianz“ ändert Maße, **Konsole ohne Fehler**. Bilder (alle JPG < 150 KB) in `berichte/bilder_rehbock_scan_stufen/`: `*_alle_ganz`, `*_zeile_<stufe>`, `*_nah_{vorderspross,hinterspross,achtergabel,spiesserkappe}_{R,L}`, `*_rose_<stufe>`, `*_einzel_alt`.

## Offene Punkte
- Bast fehlt noch. Ins Spiel (`rehbock-stufen.js`) ist nichts eingebaut.
- Spießer aus p1 ist an der Spitze leicht hakig (so ist der Scan).
- Auf dem Handy passt in „Alle Stücke“ nur eine Zeile auf den Schirm (Liste scrollt).

## Vorschlag „Was ist neu“
Rehböcke bekommen echte Gehörne aus 3D-Scans – vom Spießer bis zum Achter, jeweils schwach, mittel oder stark.
