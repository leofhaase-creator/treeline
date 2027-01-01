# Archiv: entfernte Dateien

Die Regel dazu steht in `CLAUDE.md` (Abschnitt „Archiv“).

**Aufräumen 15.12.2026 (klein)**
- `test-damwild/` (alter Test-Kanal: Seiten `index.html`, `schaufeln.html`, eigene Kopie von `js/` und `daten/`) – von `main` entfernt (Pull Request #3, `feature/aufraeumen-main`) und von `entwicklung` entfernt (Pull Request `feature/regeln-review`). Archiv-Branch `archiv/2026-12-15-main` = Commit `9d8678f`. Zurückholen: `git checkout archiv/2026-12-15-main -- test-damwild`. Gesichert auch in `archiv/2026-12-15-entwicklung` = Commit `4a290e4` (`git checkout archiv/2026-12-15-entwicklung -- test-damwild`). Achtung: `4a290e4` ist der Stand von `entwicklung` vor Pull Request #2, nicht der letzte Stand davor; `test-damwild/` ist dort identisch.
- Nicht entfernt: `js/trophaeen.js`, `js/damwild_trophaeen.js`, `js/damwild_schaufel.js` – sie werden von `test/trophaeen.html`, `test/hirsch_scan.html` und `test/damwild_stufen.html` geladen (siehe Baustellen).

**Aufräumen 01.01.2027**
- `werkzeuge/testupdate.sh` (baute den früheren Test-Kanal `test-update/`, den es nicht mehr gibt). Archiv-Branch `archiv/2027-01-01-entwicklung` = Commit `a1c4965`. Zurückholen: `git checkout archiv/2027-01-01-entwicklung -- werkzeuge/testupdate.sh`.
