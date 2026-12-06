# Treeline – Regeln für diesen Auftrag (Spielmodi)

- Spiel „Treeline“: 3D-Jagdspiel im Browser (three.js r128 in `lib/`). Gespielt wird auf dem iPad im Querformat, Freunde spielen am Laptop.
- Antworten auf Deutsch, ohne Gendern, in einfacher Sprache – der Auftraggeber programmiert nicht selbst.
- GitHub Pages zeigt `main`. Der Hauptordner ist das echte Spiel, `test/` ist der Testordner des Hauptchats. **Beides nie ändern.**
- Dieser Auftrag hat einen eigenen Test-Kanal `test-modi/`. In `main` wird ausschließlich der Ordner `test-modi/` committet. Gearbeitet wird auf dem Branch `feature/spielmodi`.
- Test-Kanal bauen mit `werkzeuge/testkanal.sh` (wie `werkzeuge/testordner.sh`: Kopie von `js/`, `index.html`, `shop.html` mit `<base href="../">`), aber Ordner `test-modi/`, Schalter `window.TL_TESTKANAL='modi'`, localStorage-Präfix `tlmodi:`, Start als Gast ohne Anmeldung und ohne Server, Schild „TEST MODI“. Den Testgeld-Trick des Testordners hier **nicht** benutzen.
- Spielstand: `js/save.js` mit `SAVE_V` und `SAVE_MIGR`. Neue Felder → `SAVE_V` erhöhen + Migration, im Bericht auflisten (der Hauptchat gleicht das beim Zusammenführen an).
- Vor neuen globalen Namen im Code suchen (Kollisionen gab es schon). Neue Oberflächen im Milchglas-Stil (dunkel, halbdurchsichtig, dünner Rand).
- CSS: `display=''` fällt auf `display:none` aus dem Stylesheet zurück → immer `flex`/`grid`/`block` ausdrücklich setzen.
- Prüfen im Testbrowser: `werkzeuge/prep_play.sh`, `python3 -m http.server`, Playwright + Chrome mit `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`. Der Testbrowser ist sehr langsam: auf Zustände warten, Klicks per `element.click()`, Zeitabläufe direkt über Funktionen prüfen. Jeden Schritt mit Bildern prüfen, bevor der Auftraggeber ihn bekommt.
- Am Ende jedes Auftrags: Bericht in `berichte/spielmodi.md` im Branch (was gebaut, geänderte/neue Dateien, neue Spielstand-Felder, neue globale Namen, Tests, offene Punkte, mögliche Konflikte, Vorschlag „Was ist neu“).
