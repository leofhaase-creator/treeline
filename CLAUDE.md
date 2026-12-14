# Treeline – Regeln (Stand: Release 12/2026)

- Spiel „Treeline“: 3D-Jagdspiel im Browser (three.js r128 in `lib/`). Gespielt wird auf dem iPad im Querformat, Freunde spielen am Laptop.
- Antworten auf Deutsch, ohne Gendern, in einfacher Sprache – der Auftraggeber programmiert nicht selbst.
- GitHub Pages zeigt `main`. Der Hauptordner ist das **echte Spiel** (Anmeldung mit Mail, Spielstände auf Supabase), `test/` ist der **Testordner**.
- Gearbeitet wird auf `entwicklung` (Hauptchat) bzw. auf `feature/…`-Branches. Neue Stände kommen erst in den Testordner (`werkzeuge/testordner.sh`, nur `test/` nach `main`), erst nach dem OK des Auftraggebers ins echte Spiel.
- Den Rückweg-Commit (letzter `main`-Stand vor einem Release) immer im Bericht notieren. Bei einem gemeldeten Fehler: `git revert` zurück auf diesen Stand.
- **Keine Abkürzungen im echten Spiel:** Test-Menü, +XP, Forschung freischalten, Testgeld, Start ohne Anmeldung gibt es nur im Testordner. Dafür liegen sie in `werkzeuge/testordner/` (`testhilfen.js`, `testladen.js`) und werden nur von `testordner.sh` eingebaut – nie in `js/` oder `shop.html` schreiben.
- Spielstand: `js/save.js` mit `SAVE_V` (jetzt 10, Jahreszeiten) und `SAVE_MIGR`. Neue Felder → `SAVE_V` erhöhen + Migration + `saveNormalize`. Alte Stände (v1–v10) müssen immer vollständig ankommen; ein unlesbarer Stand wird gesichert (`saveKaputt`), nie gelöscht. Prüfen mit `werkzeuge/browsertests/release/migration_test.js` und `werkzeuge/browsertests/jahreszeiten/migration_v10.js` (Nachfolger von `fahrzeuge/migration_v7.js`).
- Spielmodi: `js/modi.js` (Freie Jagd / Story, XP, Forschungsbaum), `js/storytut.js` (Jagdschein). Neue Ladenartikel brauchen `buyBtnL(LOCK(…))` in `shop.html` und einen Knoten im Forschungsbaum, sonst sind sie im Story-Modus sofort kaufbar.
- Vor neuen globalen Namen im Code suchen (Kollisionen gab es schon). Neue Oberflächen im Milchglas-Stil (dunkel, halbdurchsichtig, dünner Rand).
- CSS: `display=''` fällt auf `display:none` aus dem Stylesheet zurück → immer `flex`/`grid`/`block` ausdrücklich setzen.
- Prüfen im Testbrowser: `werkzeuge/prep_play.sh`, `python3 -m http.server` in `/tmp/play`, Ersatz-Server `werkzeuge/ersatz_server.py` (PostgreSQL mit `supabase/*.sql`), Playwright + Chrome mit `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`. Der Testbrowser ist sehr langsam: auf Zustände warten, Klicks per `element.click()`, Zeitabläufe direkt über Funktionen prüfen. Jeden Schritt mit Bildern prüfen, bevor der Auftraggeber ihn bekommt. Beispiele: `werkzeuge/browsertests/release/`.
- Am Ende jedes Auftrags: Bericht in `berichte/` (was gebaut, geänderte Dateien, neue Spielstand-Felder, neue globale Namen, Tests, offene Punkte, Vorschlag „Was ist neu“).
