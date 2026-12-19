# Trophäen: Brett ohne Löcher, Geweih-Winkel, eine Wand, Schild „Trophäen ansehen“

Branch `feature/trophaeen-schild` (von `origin/entwicklung` = `dd8381d`).
**Rückweg-Commit (letzter `main`-Stand): `e71ab0f97b96b2e00e723278ba74c5e630a383a0`** – bei einem gemeldeten Fehler per `git revert` zurück auf diesen Stand. Nichts wurde ins echte Spiel gebracht (kein `testordner.sh`).

## Was gebaut wurde

1. **Löcher im Brett zu.** Ursache: Das Schädel-Netz hat doppelte Eckpunkte an den Nähten (4390 Stück). Die alte Splitter-Entfernung (`ohneSplitter`) verband nach Nummer statt nach Lage und warf deshalb 11 % aller Dreiecke weg (rund 1031). Jetzt wird nach Lage verbunden; es fällt nur noch der echte Splitter (25 Dreiecke) weg. Gilt für Rothirsch, Damhirsch und Rehbock, an der Wand und in der großen Ansicht (alle benutzen dasselbe Brett-Netz).
2. **Geweih-Winkel.** Die Stangen sitzen jetzt genau auf dem Rand der beiden Rosenstöcke des Brett-Schädels (Rosenstock-Rand wurde am Netz gemessen: Mitte, Richtung, Radius ≈ 3 cm → `HT.ROSEN`). Die Rose sitzt 1,8 cm im Rand (kein Spalt, kein Splitter), die Rosen-Achse liegt auf der Rosenstock-Achse. Danach werden die Stangen sanft zur Wand hin gebogen (`bogen`, ab 2 cm bis 34 cm Höhe, bei kurzen Gehörnen ab 70 % der Länge), bis die Sehne der Stange 21° von der Wandebene absteht.
   - **Ehrlich gesagt: der Winkel ist ein Kompromiss, und die Geweihe stehen jetzt weiter in den Raum als vorher.** Ausladung in den Raum (Trophäen-cm, Rothirsch / Damhirsch / Rehbock): vorher 29–56 / 19–36 / 13–20, jetzt 40–75 / 22–42 / 16–34. Von der Seite sind die Stangen noch deutlich nach oben gerichtet (nur ca. 20° Neigung zur Wand hin). In der Lodge begrenzt die 55-cm-Grenze das: starke Hirsche werden dafür etwas kleiner gezeigt. Bild mit drei Stufen (jetzt 0,36 / 0,7 / ungebogen): `berichte/bilder_trophaeen_schild/varianten_winkel.jpg`. Ausladung Rothirsch (8 Stufen): 0,36 → 40–75 cm, 0,7 → 60–85 cm, ungebogen → 75–110 cm.
   - **Entscheidung:** Ganz „starr“ im Winkel des gekippten Schädels (also genau entlang der Rosenstöcke) würden die Stangen 65–80 cm waagerecht in den Raum ragen (der Schädel liegt flach auf dem Brett, die Rosenstöcke zeigen zum Betrachter). Das sieht an einer Wand falsch aus und würde dem Spieler im Weg sein. Darum: Anfang exakt im Winkel des Rosenstocks, dann Biegung. Der Wert steht in `HT` als `BOGEN.ziel` (sin 0,36); mehr oder weniger Neigung = eine Zahl ändern.
   - Rothirsch: `RWS.brett(T, GEW.bases, ROSEN)` setzt die Scan-Stangen auf die Ränder (die alte Kippung `ZIEL_BRETT` ist entfernt). Damhirsch: Schaufeln aus `DSS` über `rosenDrehung` auf die Rosenstock-Achse. Rehbock: Gehörn-Achse auf die Rosenstock-Achse.
   - Eigene Schattierung der Schaufeln (Eigenschaften `hell`, `scanrgb`) bleibt erhalten (alle Zusatzdaten des Netzes werden mitkopiert).
3. **Wand = ein Hirsch.** Es hängt nur der präparierte Rot- oder Damhirsch mit den meisten CIC-Punkten, mittig (x 2,3). Rehböcke hängen nicht an der Wand (stehen aber in der Ansicht). Ein Hirsch ohne Wertung zählt als letzter, hängt aber, wenn er der einzige ist. Ohne Hirsch-Trophäe bleibt die Wand leer; die drei runden Platzhalter-Schilder sind dann sichtbar; sobald ein Hirsch hängt, sind sie weg. Das Stück ragt höchstens 55 cm in den Raum (`haengen(…, tiefMax)`), davor ist ein kleines Sperrfeld (`LODGE.obst`), damit man nicht in den Geweihen steht.
4. **Schild „TROPHÄEN ANSEHEN / Antippen oder E“** unter der Trophäenwand (Lodge-Schilder-Stil, `signTex`). Der Ort `troph` heißt jetzt „Trophäen ansehen“; Antippen des Knopfs oder Taste E öffnet die vorhandene Ansicht (Liste links, 3D mitte, Werte rechts, Wischen, zwei Finger zoomen, „Zurück in die Lodge“). Die Liste enthält nur präparierte Trophäen (Spiel-Liste `SH.trophaeen` enthält nur solche). Ohne Trophäe kommt der bekannte Hinweis. **Die Ansicht ist eine eigene Funktion**, nicht an die Wand gekoppelt: `HT.ansicht({liste, start, zurueck, text})` – ein späteres Trophäenhaus ruft sie mit eigener Liste, eigener Rückkehr-Funktion (`zurueck`) und eigener Beschriftung des Knopfs (`text`) auf. Am Laptop wird die Maus freigegeben (Liste und Knopf klickbar), Esc schließt die Ansicht (kein Pausenmenü), nach dem Schließen läuft das Spiel weiter.
5. Zwei Texte angepasst, die sonst falsch wären: „…hängt jetzt an der Trophäenwand“ → „…du findest sie in der Lodge unter „Trophäen ansehen““ (Meldung nach dem Präparieren und Kasten in der Auswertung).

## Geänderte Dateien
- `js/hirschtrophaeen.js` – Löcher, `ROSEN`, `rosenDrehung`, `fussMitte`, `bogen`, `BOGEN`, Brett für Rot/Dam/Reh, Wand (ein Hirsch), `HT.ansicht`, `haengen(…, tiefMax)`, Texte
- `js/rotwildscan.js` – `brett(T, bases, rosen)` einfacher (Rosenstock-Rand, keine eigene Kippung)
- `js/island.js` – Schild, Ort `troph` (Name, Aktion), Sperrfeld `LODGE.obst`
- `CLAUDE.md` – Landkarte (hirschtrophaeen.js, island.js, neue Prüf-Ordner)
- `werkzeuge/browsertests/trophaeen_schild/` (neu): `ansicht.js` (feste Kamera, Abstandsprüfung, Rosen-Nahaufnahme), `blatt.py` (Front|Seite|Schräg-Blätter), `lade.sh`, `tausch.sh`, `rosenrand.js` (Messung des Rosenstock-Rands), `wand_test.js` (Wand, Schild, Ansicht)
- `berichte/bilder_trophaeen_schild/` – Bilder (JPG)

## Neue Spielstand-Felder
Keine. `SAVE_V` bleibt 10, `js/save.js` unverändert (die Trophäen-Liste `SH.trophaeen` ist unverändert).

## Neue globale Namen
Keine neuen. Alles liegt in `HT`: neu `HT.ROSEN`, `HT.rosenDrehung`, `HT.fussMitte`, `HT.BOGEN`, `HT.ansicht`, `HT.wandStueck`. `HT.open(i)`, `HT.show`, `HT.sorted`, `HT.full`, `HT.wall` bleiben (der Trophäenraum im Testordner nutzt sie). `haengen` hat einen neuen, letzten, freiwilligen Wert `tiefMax`.

## Tests (Testbrowser, SwiftShader)
- **Vorher/Nachher** (feste Kamera, je Front | Seite | Schräg): `berichte/bilder_trophaeen_schild/vorher_nachher_rot.jpg`, `…_dam.jpg`, `…_reh.jpg`; Lodge-Wand: `vorher_nachher_lodge_front.jpg`, `…_schraeg.jpg`, `…_seite.jpg` (Vorher = alte Wand mit 3 Trophäen).
- **Löcher:** Brett auf allen Bildern geschlossen; Dreiecke: 9585 → 9560 (nur echter Splitter weg).
- **Rosen nicht vergraben:** Seitliche Nahaufnahme je Art (`rosen_nahaufnahme.jpg`): der Rosenkranz (Burr) sitzt sichtbar auf dem Rand des Rosenstocks, nichts schaut als Spalt heraus. Die Rose ist 1,8 cm in den Rand versenkt.
- **Abstand zur Wand** (alle 24 Stücke: je 8 Stufen Rothirsch, Damhirsch, Rehbock): tiefster Punkt immer **+0,3 cm vor der Wand** (nichts steckt in der Wand). Abstandsklotz (Wandhalter) vorher bis 21 cm (Rothirsch), jetzt höchstens 2,3 cm (alle anderen 0,1 cm = nur Minimalklotz). Ausladung in den Raum (in Trophäen-cm): Rothirsch 40–75, Damhirsch 22–42, Rehbock 16–34. An der Wand wird zusätzlich auf 55 cm in der Lodge begrenzt.
- **Wand + Schild + Ansicht** (`wand_test.js`, 1180×820 Tablet-Touch, 844×390 Touch, 1180×820 Laptop mit Taste E/Esc): leere Wand; Damhirsch 250 schlägt Rothirsch 200; Rehbock 300 hängt nicht; Rothirsch 400 löst Damhirsch ab; genau ein Schädel an der Wand; Knopf „Trophäen ansehen“ erscheint vor der Wand; Antippen / E öffnet; Liste zeigt 4 präparierte; Auswahl wechselt; „Zurück in die Lodge“ bzw. Esc schließt, Spiel läuft weiter; leere Liste → Hinweis. Dazu: nur ein Rothirsch ohne Wertung hängt; nur ein Rehbock → Wand leer; Esc/Zurück: Spiel läuft danach weiter. Alle Prüfungen OK (Laptop und 844×390 nach der letzten Änderung noch einmal gelaufen), **keine Konsolenfehler**. Bilder: `wand_leer_und_mit_hirsch.jpg`, `ansicht_1180x820.jpg`, `ansicht_844x390.jpg`, `knopf_844x390.jpg`, `knopf_pc_1180x820.jpg`.
- Die Abstandsprüfung der früheren Wand-Aufgabe („Wand-Tiefe, 24 Stücke: kleinster Eckpunkt +0,3 cm“ in `berichte/wild-trophaeen.md`) war kein eigenes Skript im Repo, sondern eine Einzelprüfung. Ich habe sie als `Z2.abstand()` in `werkzeuge/browsertests/trophaeen_schild/ansicht.js` nachgebaut (gleiche Regel wie `wandFit`: alle Eckpunkte ohne Abstandsklotz) und mit allen 24 Stücken neu gelaufen: bestanden.
- Spielstand: `save.js` unverändert; `jahreszeiten/migration_v10.js js/save.js` → alle OK. `release/migration_test.js` braucht Test-Spielstände, die nicht im Repo liegen (nicht gelaufen).

## Offene Punkte / Risiken
- **Winkel – Frage an Leo:** Welche Variante soll es sein? 0,36 (jetzt: flach an der Wand, Stangen von der Seite noch recht steil), 0,7 (Stangen mehr im Winkel des Schädels, 60–85 cm in den Raum, in der Lodge dann kleiner gezeigt) oder ungebogen (genau im Winkel des Schädels, 75–110 cm in den Raum, nur als sehr kleine Trophäe an der Wand sinnvoll). Umstellen = eine Zahl (`HT.BOGEN.ziel`).
- Damhirsch-Schaufeln wirken von vorn kürzer (Neigung nach vorn ≈ 20°).
- Die Ansicht in der Lodge dreht sich selbst langsam (wie bisher); die alte Reihenfolge in der Liste (nach Punkten) ist unverändert.
- Neue Sperrfeld-Zone vor der Wand (`LODGE.obst`, 1,4 m breit, bis 15 cm vor die Wand + Rand): Man kommt vor dem Brett etwas weniger nah heran.

## Vorschlag „Was ist neu“
**Trophäen:** Das Trophäenbrett hat keine Löcher mehr. Das Geweih wächst jetzt sauber aus den Rosenstöcken des Schädels. An der Lodge-Wand hängt dein stärkster Hirsch (Rot- oder Damhirsch). Mit dem neuen Schild „Trophäen ansehen“ (antippen oder E) siehst du alle präparierten Trophäen in groß.
