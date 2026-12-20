# Trophäe: Schädel wieder flach, Geweih im selben Winkel, saubere Rosenstöcke

Branch `feature/trophaee-schaedel` → Pull Request nach `entwicklung`. **Nur Testordner:** Das echte Spiel (Hauptordner, `main` außerhalb von `test/`) bleibt unverändert; es wird nichts ins echte Spiel gebracht.

**Rückweg-Commit (letzter `main`-Stand vor diesem Stand): `a1de889f1819ea53673e9de70b83e3c33f582417`** (Testordner mit der Trophäe vom 19.12.). Bei einem gemeldeten Fehler: `git revert` des neuen Testordner-Commits auf `main` bringt `test/` auf diesen Stand zurück. `origin/entwicklung` zu Beginn: `d4498d8`.

## Was gebaut wurde
1. **Schädel flach:** Der Schädel liegt wieder so auf dem Eichenschild wie im Scan: Rückseite plan auf dem Brett, Nase nach unten, nichts gekippt (kein Eckpunkt unter dem Schild, Drehung des Schädels = keine). Nur gleichmäßig skaliert wie bisher.
2. **Geweih unverändert im Winkel:** Die Drehung des Geweihs zur Wand ist **genau dieselbe** wie vorher (30° um die Waagerechte; Drehmatrix vorher/nachher identisch, Maßstab 1). Das Geweih wird nur **verschoben**: die Mitte der beiden Rosensitze liegt auf der Mitte der beiden Rosenstock-Ränder des flachen Schädels. Das Geweih-Netz ist unberührt (gleicher Körper wie am lebenden Stück, nie gebogen oder gestaucht).
3. **Rosenstock/Übergang angepasst (nur am Schädel):** Die Rosenstöcke des Scans zeigen gerade nach oben und passen darum nicht zu den gekippten Rosen. Jede Rose bekommt deshalb einen **eigenen kurzen Rosenstock** (Drehkörper in Richtung der Rosenachse, unter der Rose wulstig verbreitert, unten bis auf die Schädelfläche geführt, Knochenfarbe aus der Schädeltextur). Der Scan-Schädel wird nur dort angefasst, wo er in Stange oder Rose hineinragen würde: dort wird er flach unter die Rose gedrückt (keine Dreiecke entfernt, keine Löcher). Der Rosenstock reicht 0,3 rb in den Fuß der Stange hinein (verdeckt), darum zeigt sich keine Lücke.
4. Gilt für Rothirsch, Damhirsch, Rehbock und überall, wo `TBR.bau` benutzt wird: Lodge-Wand, Trophäenansicht (große Ansicht), Trophäenraum (Testordner), Prüfseite `test/trophaee-1219.html`.
5. Prüfseite: Der Regler heißt jetzt „Geweihwinkel“ (er dreht nur das Geweih); der Schalter „Kopf“ zeigt die Kopf-Lage über `TBR.bau(T,{kopf:true})`.

## Geänderte Dateien
`js/trophaeenbrett.js` (Aufbau, neue Funktionen `rosenstock`, `eckLicht`), `js/hirschtrophaeen.js` (nur ein Kommentar), `werkzeuge/testordner/seiten/trophaee-1219.html/.js` (Beschriftung, Kopf-Lage), `werkzeuge/browsertests/trophaeen_schild/wand_test.js` (Schädel wird über `userData.tbr` gezählt, weil der Schädel jetzt je Trophäe eine eigene Geometrie hat), `werkzeuge/browsertests/trophaee_schaedel/` (neu: `ansichten.js`, `rosen_nah.js`, `abstand.js`, `raum.js`, `bildpaar.py`), `CLAUDE.md` (Landkarte), diese Datei und `berichte/trophaee_schaedel/` (Bilder). `test/` wurde auf dem Feature-Branch nicht angefasst; es entsteht durch `werkzeuge/testordner.sh` nach dem Merge.

## Neue Spielstand-Felder
Keine. `SAVE_V` bleibt **12**, `js/save.js` ist unverändert.

## Neue globale Namen
Keine. `rosenstock`, `eckLicht`, `RS_PROFIL` liegen innerhalb von `TBR`. (`TBR.RS_PROFIL` ist nur für den Test sichtbar.)

## Tests
Bilder (JPG, alle unter 150 KB) in `berichte/trophaee_schaedel/`:
- 01–03: Vorher/Nachher **Seite + Schräg** je Art (links alt, rechts neu), 04–06: **Rose nah** je Art (vorher | nachher, Nahaufnahme beider Rosen) – Laptop 1180×820.
- 07–08: **Lodge-Wand** (Rothirsch, Damhirsch), 09: **Trophäen ansehen** und **Trophäenraum** – Laptop.
- 10–12: iPad quer **844×390**: Prüfseite Vorher/Nachher, Rose nah, Lodge-Wand, Trophäen ansehen, Trophäenraum.
- `abstand.js` (60 Stücke: Rothirsch 8 Stufen, Damhirsch 7, Rehbock 5, je 3 Spalten): kleinster Abstand des Geweihs zur Wand **2,44 cm (≥ 0)**, Schädel liegt mit 2,20 cm genau auf dem Schild; Schädel unverdreht; Geweih nur starr gedreht (Drehmatrix = Rx(−30°)·Kopf-Basis, Maßstab 1); kein Eckpunkt des Scan-Schädels steht in die Stange hinein; untere Ringkante jedes Rosenstocks höchstens 0,3 rb von der Schädelfläche entfernt (kein freier Rand). Konsole: keine Fehler.
- `wand_test.js` in beiden Größen (1180×820 und 844×390): alle Punkte OK, „Fehler: keine“. `raum.js` in beiden Größen: 12 Schädel flach auf ihren Schildern, „Fehler: keine“. Prüfseite (`geweih_trophaee/seite.js`): Übersicht, Einzelansicht, Kopf, Variante ohne Fehler.
- Migrationstests `jahreszeiten/migration_v10.js`, `migration_v11.js`, `migration_v12.js`: alle OK.
- Nicht von mir (wie im Bericht vom 19.12.): `fahrzeuge/migration_v7.js` meldet bei fest eingebauten alten Versionsnummern „FEHLER“ (auch mit unverändertem `save.js`); `release/migration_test.js` braucht Test-Spielstände, die nicht im Repo liegen.
- Zeit: ein Bau einer Trophäe dauert im (langsamen) Testbrowser etwa 40 ms.

## Prüfung wie /code-review (Stufe hoch)
- **Wichtig, behoben:** Die Rückseite des Schädels wurde mit den erzeugten Rosenstöcken zusammen gemessen; ein Rosenstock hinter der Rückseite hätte den ganzen Schädel vom Schild gehoben, und der Test hätte es nicht gemerkt. Jetzt zählt nur der Scan-Schädel für die Auflage, die Rosenstock-Eckpunkte werden auf die Rückseite begrenzt, und `abstand.js` prüft beides getrennt.
- Kleinigkeiten behoben: Warnung in der Konsole, falls ein Rosenstock die Schädelfläche nicht erreicht (der Test wertet sie als Fehler); geteilte Texturen (Schädel, Eiche) werden beim Schließen des Trophäenraums nicht mehr freigegeben; `CLAUDE.md`-Zeile zu `hirschtrophaeen.js` berichtigt; Prüfwerkzeuge legen den Bilderordner selbst an.
- Bewusst offen gelassen: kein Zwischenspeicher für die Schädel-Geometrie (ca. 40 ms je Trophäe im langsamen Testbrowser); der Geweihwinkel wird still auf 0–35° begrenzt.

## Offene Punkte
- Der Rosenstock ist eine erzeugte, glatte Form in Knochenfarbe, kein Scan; der Scan-Schädel selbst bleibt rau (Löcher, Fetzen), besonders in Nahaufnahmen und von der Seite.
- Der Geweihwinkel ist auf 0°–35° begrenzt (`TBR.NEIG_MAX`, auch bei `?neigung=`): bei 40° bleibt nur 0,4 cm zur Wand, ab 45° würde das Geweih in die Wand stoßen. Standard ist 30° wie bisher.

## Vorschlag „Was ist neu“ (`login.js`, noch nicht eingetragen)
„Trophäen: Der Schädel liegt jetzt flach auf dem Eichenschild, das Geweih steht im Winkel davor und sitzt sauber auf den Rosenstöcken.“
