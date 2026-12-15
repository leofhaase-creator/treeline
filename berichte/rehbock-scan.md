# Bericht: Rehbock-Gehörn aus echten 3D-Scans (nur neue Prüfseite)

Branch: `feature/rehbock-scan` (gestartet von `origin/feature/rehbock-stufen`). Im Spiel (`js/`, `shop.html`) wurde **nichts** geändert. Es gibt nur eine neue Prüfseite im Testordner.
**Rückweg-Commit:** `main` steht auf `f71ba98` (letzter Stand vor diesem Auftrag). Es wurde nichts nach `main` geschoben. Bei einem Fehler: `git revert` zurück auf `f71ba98`.
**Neuer Link (nach dem Bauen des Testordners):** `test/rehbock-scan-1215.html`

## Was gebaut wurde

### 1. Die Scans angesehen
- Angehängt waren **vier** GLB-Dateien, im Auftrag standen drei. Ich habe alle vier angesehen und die Frage nicht gestellt: `capreolus`, `p1`, `menconero`, `normand` (Urheber, Links, Lizenz: `werkzeuge/rehbock_scan/QUELLEN.md`). Alle sind CC-BY-4.0 (Sketchfab).
- Bilder (je 6 Ansichten, dazu Rosen im Vergleich): `berichte/bilder_rehbock_scan/quelle_*.png`.
- Urteil je Modell:
  - **capreolus** (Mammal Research Institute PAS): sehr feine Form mit Perlen, schöne lange Stangen, beide Seiten am selben Schädel. **Keine Farbe** (grau).
  - **normand** (Jakob.Normand): Sechser, dunkelbraun mit hellen Perlenspitzen – die schönste Farbe. Dazu Ständer und Brett (nicht verwendet).
  - **menconero** (Sofia Menconero): Sechser, aber blass und die Rose klumpig, beide Rosen berühren sich.
  - **p1** (Dept. of Archaeology Nitra): junger Gabler, kurze Stangen; Rose mit scharfen Perlenzacken.

### 2. Das Gehörn (ein Sechser, rechts und links)
Die Form kommt nur aus den Scans, im Code ist nichts erfunden:
- **Stange, Vorderspross, Hinterspross und Rose: alle aus `capreolus`** (rechte und linke Stange sind die zwei echten Stangen desselben Bocks, darum leicht verschieden – natürlich, nicht gespiegelt).
- **Farbe/Textur: Farbverlauf aus `normand`** (Farbwerte je Höhe und Wölbung aus dessen Textur gemessen, keine Pixel kopiert). Dunkel am Fuß, heller zur Spitze, helle Perlenspitzen.
- **`menconero` und `p1` wurden verglichen, aber nicht verbaut.** Ehrlich gesagt: Ich habe keine Teile aus mehreren Scans zusammengeschweißt. Grund: Eine zweite Rose oder ein zweiter Spross hätte eine Naht zwischen zwei Scans ergeben, und ein Scan (capreolus) war in jedem Teil der beste. Das Zusammenfügen (Rose aus `normand`/`p1`) ist machbar, siehe „Offene Punkte“.
- Ablauf (Skripte in `werkzeuge/rehbock_scan/`): Stange aus dem Schädel schneiden (exakte Ebenenschnitte, an der Rose unten sauber gekappt) → in cm umrechnen → in Stangenrichtung 1,5-fach gestreckt (alle Scans sind dicke, kurze Böcke; so wird die Stange ca. **22,5 cm (rechts) / 23 cm (links)**; bisheriger Sechser 24,5 / 23,7 cm) → Löcher füllen, zu einem **geschlossenen Körper** verschmelzen und glätten (kein Loch, keine Kante, keine Fransen) → auf **7000 Dreiecke je Stange** vereinfachen → UV-Karte (xatlas) → **Farbtextur 1024²** und **Normalenkarte** (die feine Perlung) aus dem Hochnetz gebacken, Ränder aufgefüllt (keine sichtbaren Nähte).
- Ergebnis: `models/trophaeen/rehbock_scan.bin` (196 KB) + `_farbe.jpg` (85 KB) + `_normal.jpg` (164 KB) = **0,44 MB**, zusammen **14.000 Dreiecke** (Grenze 15.000).
- Bilder vom Bau: `bau_stangen_rechts_links_8ansichten.png`, `bau_texturen_farbe_und_normal.jpg`.

### 3. Prüfseite `test/rehbock-scan-1215.html` (+ `.js`, `<base href="../">`)
- Nur der Rehbock (Sechser, 5 Jahre, **gefegt**, Juli). Lädt **nur** `deer.glb.b64.txt`, `reh.json` und die drei Gehörn-Dateien. Kein Schwarzwild, Fuchs, Pflanzen, Wald (im Netzwerkprotokoll geprüft, siehe Tests).
- Drehen mit einem Finger/der Maus, Zoomen mit zwei Fingern/Mausrad. Knöpfe: **Vorher/Nachher** (altes Gehörn aus `rehbock-stufen.js` gegen den Scan), **Kopf nah**, dazu Ansichten Vorn, Seite, Schräg, Von oben, Rose nah.
- Das Gehörn sitzt am Kopfknochen wie das alte. Die Rose liegt flach auf der Haut (Achse = Hautnormale, halb zum alten Gehörn hin gemischt) und steckt 0,3 cm in der Haut. Ein **Hautkragen** (Farbe wie das Fell, passt sich der echten Haut per Strahlenmessung an) füllt den Rest: **kein Spalt, nichts sticht durch**. Der Kragen ist Haut, nicht Gehörn.
- Kleiner Text unten: Urheber, Titel, Link, CC-BY-4.0 und „verändert“ für die beiden verwendeten Modelle.
- Noch nicht drin (nächster Auftrag): Stufen (Spießer/Gabler/Achter) und Bast.
- Einstellungen zum Probieren in der Adresse: `?sink=0.3` (Rose tiefer in die Haut), `?tilt=0.5` (0 = Achse wie früher, 1 = ganz flach auf der Haut), `?kc=734d35` (Farbe des Hautkragens), `?vorher=1`, `?nah=1`.

## Geänderte / neue Dateien
- Neu: `werkzeuge/testordner/seiten/rehbock-scan-1215.html` + `.js` (Quelle), Kopie `test/rehbock-scan-1215.html` + `.js`
- Neu: `models/trophaeen/rehbock_scan.bin`, `rehbock_scan_farbe.jpg`, `rehbock_scan_normal.jpg` (+ Kopie in `test/models/trophaeen/`)
- Geändert: `werkzeuge/testordner.sh` (eine Zeile: Gehörn-Dateien nach `test/models/trophaeen/`)
- Neu: `werkzeuge/rehbock_scan/` (Betrachter, Schnitt, Verschmelzen, Export; `QUELLEN.md`), `werkzeuge/browsertests/rehbock_scan/` (`aufbau.sh`, `pruefen.js`, `bilder.sh`), `berichte/bilder_rehbock_scan/`
- **Nicht** angefasst: `js/`, `shop.html`, `index.html`, `test/js/` (siehe Offene Punkte). Die GLB-Quelldateien liegen nur in der Arbeitsumgebung, nicht im Repo.

## Neue Spielstand-Felder
Keine. `SAVE_V` bleibt 10, kein Eingriff in `js/save.js`.

## Neue globale Namen
Nur auf der Prüfseite: `RS` (Prüfhilfen) und `vmLights` (das braucht `applyDay`, wie bei `fell-bast-1215`). Im Spiel: keine. Beim Start gab es keinen Namens-Konflikt.

## Tests
- Testbrowser (Playwright + Chrome, SwiftShader), `werkzeuge/browsertests/rehbock_scan/`: `aufbau.sh` baut `/tmp/dev` wie `testordner.sh`, `bilder.sh` macht alle Bilder, `pruefen.js` ist die Prüfung.
- **1180×820 (Maus) und 844×390 (Touch):** Seite lädt, keine Konsolenfehler; Vorher/Nachher schaltet, Kopf nah schaltet, Ziehen dreht die Kamera. Bilder vorher|nachher: `berichte/bilder_rehbock_scan/pruef_*_vorher_nachher.png` (Vorn, Seite, Schräg, Von oben, Kopf nah, Rose nah; Touch: ganz und Kopf nah).
- **Netzwerkprotokoll:** nur `deer.glb.b64.txt`, `reh.json`, `rehbock_scan.bin`, `_farbe.jpg`, `_normal.jpg` (keine Dateien von Schwarzwild, Fuchs, Pflanzen, Wald, Gras).
- Rose: in den Nahbildern kein Spalt, kein Durchstoßen, ebenso beim Wechsel Vorher/Nachher.
- Nicht nötig: Migrationstests (kein Spielstand-Feld, nichts im Spiel geändert).
- **Nicht getestet:** auf dem echten iPad (nur Testbrowser, der sehr langsam ist).

## Offene Punkte
1. **Nur ein Scan liefert die Form.** Wenn ihr echte „Mischung“ aus mehreren Scans wollt (z. B. Rose von `normand`/`p1`, die schärfere Perlen haben), ist das der nächste Schritt (Naht verschmelzen). Die Rose des Scans ist eher zart – man sieht sie vor allem als leichte Verdickung mit Perlen.
2. Die Farbe ist aus `normand` abgeleitet, nicht abgemalt: die Vorlage `capreolus` hat keine. Wer die Farbe ändern will, braucht nur `export_lauf.py` neu laufen zu lassen (`GAIN`, Palette).
3. Die Rose steht mit halber Hautnormale (`tilt 0.5`). Die Stangen stehen dadurch etwas steiler/weiter nach außen als früher; das lässt sich per Adresse ausprobieren.
4. Die Seite braucht den **gebauten Testordner** (`test/js/…`, u. a. `jahreszeit_werte.js`, `jahreslauf.js`, `wildbestand.js`, `geweihfell.js`). Auf diesem Branch ist `test/js/` noch alt (wie bei `fell-bast-1215`); auf `main` und nach `werkzeuge/testordner.sh` stimmt alles. Die Seite lädt `boar3d.js` nur als Programmcode (Schwarzwild-Modelle werden nicht geladen).
5. UV-Karte hat viel Leerraum zwischen den Streifen; 1024² reicht trotzdem. Kein sichtbarer Fehler in den Nahbildern.
6. Der Text unten nennt nur die zwei verwendeten Modelle. Kommt später ein Teil aus `menconero` oder `p1` dazu, müssen Urheber und Link dort ebenfalls rein (Angaben in `QUELLEN.md`).

## Vorschlag „Was ist neu“
„Neue Prüfseite: Rehbock-Gehörn aus echten 3D-Scans. Der Bock trägt jetzt ein Gehörn, das wie ein echtes aussieht (Perlung, Gabelungen, natürlicher Farbverlauf), und man kann es mit ‚Vorher/Nachher‘ mit dem bisherigen vergleichen. Noch nicht im Spiel.“
