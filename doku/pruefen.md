# Prüfen

Prüfen im Testbrowser: `werkzeuge/prep_play.sh`, `python3 -m http.server` in `/tmp/play`, Ersatz-Server `werkzeuge/ersatz_server.py` (PostgreSQL mit `supabase/treeline_teil1.sql`), Playwright + Chrome mit `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`. Der Testbrowser ist sehr langsam: auf Zustände warten, Klicks per `element.click()`, Zeitabläufe direkt über Funktionen prüfen. Jeden Schritt mit Bildern prüfen, bevor der Auftraggeber ihn bekommt. Beispiele: `werkzeuge/browsertests/release/`.

- Bildgrößen: iPad quer 1180×664 (oder 1180×820) mit Touch, PC 1600×900; bei Bedarf Handy 844×390.
- Testordner zum Prüfen nur in einer Kopie des Repos bauen, damit `test/` auf dem Feature-Branch nicht mitgeändert wird (außer der Auftrag verlangt es). Einige ältere `LIESMICH.md` bauen direkt im Hauptordner: dort genauso in einer Kopie arbeiten.
- Bilder in Berichten als JPG, möglichst unter 150 KB pro Bild.

## Nur im Testordner

- **Nur Test** (`werkzeuge/testordner/`, `testordner.sh` baut sie ein, nie in `js/`): `testhilfen.js` (Start ohne Anmeldung, 100.000 $, Knopf „Test“ mit Testmenü: Zeit und Wetter, Wild herbeiholen, Teleportieren, Baupläne gratis, Geld und Level, Leistung und Fehler; neue Test-Knöpfe in einen dieser Bereiche, Ruckler-/Leistungs-Knöpfe nach `#tlmLeistung`. Gratis-Pläne: `tFreiEinbau()` aus `testende.js`, beim Speichern/Laden sieht das Spiel nur Gekauftes), `testende.js` (Speicher ohne Konto, lädt ganz zum Schluss), `trophaeenraum.js` (`TRR.open()`), `hegetest.js` (`HEGE.…`), `ruckler.js`, `leistung_messen.js` und `lodge_material.js` (werden an Markierungen in die Testkopie eingesetzt), `testladen.js`, Seiten `seiten/`, vier Laden-Vorschläge in `test/laden/`.
- **Ruckler aufzeichnen:** **nur Test** (`werkzeuge/testordner/ruckler.js`): zwei Knöpfe im Test-Menü („Ruckler aufzeichnen“, „Ergebnis kopieren“): jedes Bild über 50 ms mit Uhrzeit, Ort, Grafikstufe und was lief, dazu Bilder je Sekunde pro Minute; das letzte Ergebnis bleibt, bis die neue Aufzeichnung eine Minute hat – `RUCKLER`.

## Vorhandene Prüfungen

- Spielstand: `werkzeuge/browsertests/einbau/migration_v14.js`
- Handy, Kleidung, Kreis-Knöpfe, Wildkameras: `werkzeuge/browsertests/einbau/` (`richtung_1…3.txt` Steuerung, `revier.txt`, `leistung.txt`, `migration_v14.js`)
- Konto und Modi: `werkzeuge/browsertests/release_haasen/` (`konto.js b c d`, `zwei.js`, `angriffe.js`)
- Prüfungen zum Auftrag „Wandpräparate und Ruckler“: `werkzeuge/browsertests/wandpraeparate/` (`lodge.js` echte Lodge alt/neu, `lose_teile.py`, `perf.js` Rechenzeit, `aufwand.js` Grafik je Stufe, `auto_test.js` Grafik „Automatisch“ ohne Browser, `zeitraffer.js`).
- Prüfungen zum Auftrag „Haasenbrück“: `werkzeuge/browsertests/haasen/` (Start wie in `../revier/LIESMICH.md`). Prüfungen zum Auftrag „Finale Verbesserungen“ (Röntgen, Lodge, Anschüsse, Sichtweite, ganzer Ablauf): `werkzeuge/browsertests/final/`.
- Prüfungen zum Auftrag „Weihnachts-Update“ (Nebel, Wärmebild, Karte, Wald, Wild, Lodge, Modi, Messstrecke): `werkzeuge/browsertests/weihnachten/` (`LIESMICH.md` dort).
- Trophäen-Prüfungen (Wand, Brett, Geweih-Winkel, Ansicht): `werkzeuge/browsertests/trophaeen_schild/` (`wand_test.js`, `ansicht.js`, `blatt.py`) und `werkzeuge/browsertests/wild_trophaeen/` (Abstandsprüfung zur Wand), `werkzeuge/browsertests/geweih_trophaee/` (Bilder der Trophäe, Revier-gegen-Trophäe-Vergleich, Prüfseite `seite.js`).
- Revier (aus der Landkarte): `werkzeuge/browsertests/revier4/` (Gebäude, Metzger, Bauen, alter Stand, siehe `LIESMICH.md` dort), `werkzeuge/browsertests/revier3/` (sieben Flächen, Preise, Zug, Bauer, alter Stand, siehe `LIESMICH.md` dort), `werkzeuge/browsertests/revier2b/` (Hütte, Karte, Moor, Testknopf, Wildbestand), `werkzeuge/browsertests/revier2/` (Version 2, siehe `LIESMICH.md` dort), `werkzeuge/browsertests/revier/` (Testbrowser und Version 1; Stellen der alten Karte passen nicht mehr).
