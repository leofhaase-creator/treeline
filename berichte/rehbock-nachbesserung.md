# Bericht: Nachbesserung – Rehbock-Form, Rotwild-Farben, lebendige Augen, Rosenstöcke

Branch: `feature/rehbock-stufen` (gleicher Pull Request #5, weiter gebaut, nichts neu angelegt). Beide Branches waren noch nicht in `entwicklung`.
**Rückweg-Commit:** `main` steht weiter auf `d2b89f8` (Testordner-Update vom Rehbock-Stufen-Bericht, davor `802714a`). In dieser Runde wurde **nichts nach `main` geschoben**.
Bei einem gemeldeten Fehler: `git revert` zurück auf `d2b89f8`.
**Wichtig:** Der Link auf `main` (`test/fell-bast-1215.html`) zeigt die Verbesserungen erst, wenn der Pull Request gemergt ist und der Hauptchat danach `werkzeuge/testordner.sh` aus frischem `origin/entwicklung` laufen lässt. Bis dahin sieht man auf dem Link noch den alten Stand.
Der Pull Request lässt sich sauber in `entwicklung` mergen (geprüft, keine Konflikte).

## Was gebaut wurde

### 1. Rehbock-Form: der alte Sechser ist wieder die Grundform
- Das Gehörn aus dem Stand **vor** dem Stufen-Update (`GLBA.roeAnt`, Modell `models/reh.json`) wurde vermessen: Mittellinie und Dicke von Stange, Vorderspross und Hinterspross, **für jede Seite einzeln** (links und rechts sind im alten Modell nicht gespiegelt). Diese Werte stehen jetzt fest in `rehbock-stufen.js` (`SKH`).
- Alle Stufen entstehen nur daraus: **Spießer** = nur die untere Stange (oben gekappt), **Vordergabler** = Stange + Vorderspross, **Hintergabler** = Stange + Hinterspross, **Sechser** = beide Sprossen, **Achter** = Sechser + Vorderspross oben noch einmal gegabelt, **zurückgesetzter alter Bock** = gekürzt und dünner. Dazu nur leichtes Kürzen/Dehnen und Verdünnen nach Stärke und Seed. Keine neue Form erfunden.
- Das Vorher/Nachher-Bild zeigt, dass der Umriss jetzt dem alten Sechser entspricht (Bilder unten).
- Geblieben aus dem letzten Update: Stufen-Regeln nach Alter, Stärke und Seed (Regel-Test läuft durch), Abwechslung je Seed (Spreizung, Länge der Sprossen), Rotwild-Geweihtextur, Perlung (am Fuß stärker, oben ruhig), kräftige ausgefranste Rose, Bastwachstum und Fegen. Die Perlen am Rosenrand zeigen jetzt waagerecht nach außen und hängen nicht mehr wie Zähne nach unten.
- Maße angepasst, damit der mittlere Sechser etwa so groß ist wie der alte (Stangenlänge Sechser 19–29 cm, Gabler 15,5–19,5 cm).
- Achter: die Gabel sitzt auf dem Vorderspross, nach vorn und außen, mit dickem Ansatz.

### 2. Rotwild-Fellfarben zurück
- Die Grundfarben kommen wieder aus dem Spiel (`geweihfell.js`, vor fell-bast), nicht neu geschätzt. Foto-Farben (#b8927b usw.), dunkle Mähne und der Foto-Knopf sind aus der Seite entfernt.
- Sommer/Winter-Wechsel und Kälberflecken bleiben (Kalb im Juli: Flecken sichtbar; Winter: Winterfell). Damwild und Rehwild unverändert.

### 3. Lebendige Augen (Rotwild, Damwild, Rehwild, Schwarzwild, Fuchs)
- Nur Material/Shader, keine neue Textur: glatte, feuchte Augenoberfläche (kleine Rauheit, leichte Wölbung) und ein heller Glanzpunkt. Der Glanzpunkt sitzt fest im Auge (oben links) und bleibt bei jeder Blickrichtung sichtbar.
- Gilt im Spiel (`js/glbassets.js`, `js/damwild.js`, Ersatzaugen in `js/animals.js`, `js/boar3d.js`) und auf der Testseite. Auf der Testseite kann man mit `?augen=alt` die alten Augen zum Vergleich sehen.
- Nahbilder vorher/nachher: Rothirsch, Rehbock, Keiler (dazu Damhirsch und Fuchs).

### 4. Rosenstöcke ohne Lücke
- **Rehbock am Stück (Testseite):** Die Rose sitzt jetzt senkrecht zur Stange auf der schrägen Kopfhaut, darunter ein kurzer Rosenstock (Hautkegel), der Rose und Haut verbindet. Nichts sticht durch, keine Luft.
- **Damwild am Stück (im Spiel, `js/damwild.js`):** Der Rosenboden liegt jetzt unter der Haut (`ROSE_EIN`), vorher schwebte die Rose über der Haut, weil die Haut nach außen abfällt.
- **Rothirsch am Stück:** geprüft, kein Spalt (Rosenboden liegt schon unter der Haut), keine Änderung.
- **Wand:** Rothirsch-Wand: Rosenstock auf dem Brett jetzt länger und breiter (`js/hirschtrophaeen.js`), sitzt tiefer im Schädel. Rehbock-Wand (`js/trophaeen.js`): der Rosenstock am Schädel war dünner als die Stange, die Rose hing frei darüber. Jetzt läuft er breit unter die Rose. Damhirsch-Wand (`js/damwild_trophaeen.js`): Rosenstock passt zur Rose.
- Hinweis: `trophaeen.js` und `damwild_trophaeen.js` laden nur Prüfseiten in `test/`, nicht das Spiel (siehe CLAUDE.md, Landkarte). Die Hirsch-Wand ist die einzige Wand im Spiel.

### 5. Testseite
- Gleiche Seite `test/fell-bast-1215.html`, gleicher Link, gleicher Jahresverlauf und Monatsregler. Neu in der Liste: „Weitere Wildarten“ (Keiler, Bache, Fuchs, Ricke) zum Ansehen der Augen.

## Geänderte Dateien
- Spiel (`js/`): `glbassets.js`, `damwild.js`, `animals.js`, `boar3d.js`, `hirschtrophaeen.js`; nur über Prüfseiten: `trophaeen.js`, `damwild_trophaeen.js`.
- Testseite: `werkzeuge/testordner/seiten/fell-bast-1215.html`, `fell-bast-1215.js`, `rehbock-stufen.js` (und die Kopien in `test/`).
- Neu: dieser Bericht, `berichte/bilder_rehbock_nachbesserung/` (JPG, je unter 150 KB).
- Keine Test-Hilfen im echten Spiel; nichts in `shop.html`.

## Neue Spielstand-Felder
Keine. `SAVE_V` bleibt 10, `js/save.js` unverändert (Migrationstests deshalb nicht neu gelaufen, da kein Spielstand-Code berührt wurde).

## Neue globale Namen
- `EYE_GLOSS`, `eyeGloss` (in `js/glbassets.js`), vorher im Code gesucht, keine Kollision.
- `window.TL_AUGEN_ALT` (nur Testseite, Schalter für das Vorher-Bild).
- `RBS.Z0` (Teil des bestehenden `RBS`). `ROSE_EIN` und `SKH` liegen innerhalb von `DAM` bzw. `RBS`, nicht global.

## Tests
- `node werkzeuge/browsertests/rehbock_stufen_regeln.js`: ALLES OK (Stufen, Achter 1 von 64, Rückgang alter Böcke).
- `werkzeuge/browsertests/rehbock_stufen/pruefen.js` (1180×820 und 844×390, Touch): Konsole ohne Fehler.
- `werkzeuge/browsertests/fell_bast/pruefen.js` (Schritte fell, dam): Konsole ohne Fehler.
- Nahbilder im Testbrowser (Chrome, SwiftShader), je Schritt angesehen.

## Offene Punkte
- Die Augen sind im Testbrowser geprüft, aber **nicht auf dem iPad** und nicht im angemeldeten Spiel (kein Zugang zu Supabase hier). Der Shader ist klein (eine Maske, keine Textur); bitte beim ersten Test auf dem iPad auf Ruckeln achten.
- Rehbock am Stück **im Spiel** trägt weiter das alte Modell-Gehörn (die Stufen gibt es nur auf der Testseite, wie bisher). Der neue Rosenstock gilt deshalb auf der Testseite.
- Das neue Gehörn ist im Bast und beim Fegen nur über die Prüf-Läufe (Konsole) und Stichproben angesehen, nicht Bild für Bild.
- Die Oberfläche des neuen Gehörns ist etwas „bambusartig“ gegliedert (Texturkachel), der alte Sechser war glatter. Falls das stört: Textur-Ausschnitt tauschen.
- Rehbock-Wand-Schädel (Prüfseite) sieht von vorn sehr schmal aus; nicht Teil dieses Auftrags.

## Vorschlag „Was ist neu“
- Rehböcke tragen wieder das vertraute Gehörn: vom Spießer über Gabler und Sechser bis zum seltenen Achter, je nach Alter und Stärke.
- Die Augen von Hirsch, Reh, Wildschwein und Fuchs glänzen feucht und haben einen Lichtpunkt.
- Rosenstöcke sitzen fest auf dem Kopf, keine Lücke mehr unter der Rose.
- Rotwild hat wieder sein gewohntes Fell (Sommer-/Winterwechsel und Kälberflecken bleiben).

## Bilder (`berichte/bilder_rehbock_nachbesserung/`)
- Rehbock-Form: `reh_vorher_nachher_seite.jpg`, `_vorn.jpg`, `_schraeg.jpg` (links alt, rechts neu); `reh_stufen_seite.jpg`, `reh_stufen_vorn.jpg` (Spießer, Vordergabler, Hintergabler, Sechser, Achter, zurückgesetzter Bock).
- Augen: `augen_rothirsch.jpg`, `augen_rehbock.jpg`, `augen_keiler.jpg`, dazu `augen_damhirsch.jpg`, `augen_fuchs.jpg` (links vorher, rechts nachher).
- Rosenstock: `rosenstock_{hirsch,dam,reh}_{stueck,wand}.jpg`.
