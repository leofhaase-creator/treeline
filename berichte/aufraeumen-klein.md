# Aufräumen klein (15.12.2026)

**Kurz:** Das Spiel hat sich nicht verändert. Entfernt wurde nur der alte Test-Kanal `test-damwild/` auf `main` (Pull Request offen). Die drei alten Prüfseiten-Dateien aus den Baustellen wurden **nicht** gelöscht, weil `test/` sie noch lädt. Die Archiv-Tags konnten **nicht** gepusht werden (Zugriff verweigert).

## 1. Tags (Archiv) – Problem
- Lokal gesetzt: `archiv/vor-aufraeumen-2026-12-15-main` (= `9d8678f`, origin/main) und `archiv/vor-aufraeumen-2026-12-15-entwicklung` (= `4a290e4`, origin/entwicklung).
- `git push origin <tag>` ergibt in dieser Sitzung **HTTP 403** (auch über die GitHub-Schnittstelle). Branches pushen geht. Die Tags liegen also nur lokal in der Sitzung und sind **nicht** auf GitHub.
- Die Stände bleiben trotzdem erhalten: `9d8678f` und `4a290e4` sind Commits in `main` bzw. `entwicklung`. Wiederherstellen geht deshalb auch mit dem Hash (siehe Abschnitt 6).
- **Bitte einmal am eigenen Rechner ausführen:**
  `git fetch origin && git tag archiv/vor-aufraeumen-2026-12-15-main 9d8678f && git tag archiv/vor-aufraeumen-2026-12-15-entwicklung 4a290e4 && git push origin archiv/vor-aufraeumen-2026-12-15-main archiv/vor-aufraeumen-2026-12-15-entwicklung`

## 2. Suche: Wer lädt die drei Dateien? (Schritt 3)
Gesucht in `entwicklung` (Dateien, die Skripte laden oder `TRO`, `DTRO`, `DSCH` aufrufen):

| Datei | index.html | shop.html | lab.html | netz.html | test/ |
|---|---|---|---|---|---|
| `js/trophaeen.js` (`TRO`) | nein | nein | nein | nein | **ja**: `test/trophaeen.html:84`, `test/hirsch_scan.html:31`, `test/damwild_stufen.html:62` |
| `js/damwild_schaufel.js` (`DSCH`) | nein | nein | nein | nein | **ja**: `test/damwild_stufen.html:63` |
| `js/damwild_trophaeen.js` (`DTRO`) | nein | nein | nein | nein | **ja**: `test/damwild_stufen.html:65` |

Weitere Treffer: `werkzeuge/testordner/seiten/damwild_stufen.html` (Quelle der Testordner-Seite) und `test-damwild/index.html`, `test-damwild/schaufeln.html`. In `js/` selbst nur Kommentare und die Abfrage `typeof DTRO!=='undefined'` in `damwild_scanschaufel.js` (läuft ohne `DTRO` einfach weiter).
Außerdem kopiert `werkzeuge/testordner.sh` bei jedem Lauf `js/*.js` nach `test/js/`. Würde man die Dateien aus `js/` löschen, fehlen sie beim nächsten Testordner-Bau, und die Seiten brechen.

**Ergebnis:** Deine Bedingung („nur wenn auch `test/` sie nicht lädt“) trifft nicht zu. Deshalb: **nichts gelöscht**. Das Spiel selbst (index.html, shop.html, lab.html, netz.html) braucht sie nicht.
Vorschlag: Erst die Prüfseiten `test/trophaeen.html`, `test/hirsch_scan.html`, `test/damwild_stufen.html` abschalten (Entscheidung bei dir), danach können die drei Dateien ins Archiv.

## 3. Was geändert wurde
- **Pull Request nach `main`** (Branch `feature/aufraeumen-main`, Commit `022e4f1`): nur der Ordner `test-damwild/` (10 Dateien, 1316 Zeilen) entfernt. `git diff origin/main` zeigt ausschließlich Pfade unter `test-damwild/`. `test/` und der Hauptordner sind unverändert. Auf `main` verweist nichts auf `test-damwild/`, außer zwei Kommentare in `damwild_stufen.js`.
- **Pull Request nach `entwicklung`** (Branch `feature/aufraeumen-klein`): nur `CLAUDE.md` (Landkarte genauer, neuer Abschnitt „Archiv“), dieser Bericht und die Vergleichsbilder. Keine Spiel-Datei.
- Nicht gemerged, nichts am echten Spiel geändert.

## 4. Prüfung im Testbrowser (1180×664)
Geprüft wurde `test/index.html` (Start ohne Anmeldung, Freie Jagd) einmal aus `origin/main` (vorher) und einmal aus `feature/aufraeumen-main` (nachher). Ablauf: Lodge → Trophäenwand (3 Testtrophäen, Wand wird gebaut) → Hochsitz → Fernglas → Damhirsch im Fernglas.
- Konsole: vorher **keine** Fehler, nachher **keine** Fehler. Keine Netzwerkfehler (HTTP ≥ 400) in beiden Läufen.
- Bilder: `berichte/bilder_aufraeumen/vergleich_*.png` (links vorher, rechts nachher).
  - Lodge und Trophäenwand: fast gleich (Abweichung unter 0,3 % der Pixel).
  - Hochsitz, Fernglas, Damwild: kleine Unterschiede, die aus dem Zufall kommen (Wind 1,4 gegen 2,5 m/s, Gräser, Kopfhaltung des Hirsches). Gleiche Szene, gleiche Geweihstufe, gleiche Bedienung.
- Hinweis: Eine Prüfung der Löschung der drei Dateien gab es nicht, weil sie nicht gelöscht wurden.

## 5. Neue Spielstand-Felder, neue globale Namen
Keine.

## 6. Zurückholen
- `test-damwild/` (auf main): `git checkout archiv/vor-aufraeumen-2026-12-15-main -- test-damwild`, ohne Tag: `git checkout 9d8678f -- test-damwild`. Oder den Pull Request zurücknehmen (`git revert` des Merge-Commits).
- Rückweg-Commit für `main`: `9d8678f`.

## 7. Offene Punkte
- Tags auf GitHub setzen (Abschnitt 1).
- `test-damwild/` liegt auf `entwicklung` noch. Beim Zusammenführen von `entwicklung` nach `main` kommt der Ordner sonst wieder zurück, wenn er dort nicht ebenfalls entfernt wird – bitte entscheiden.
- Entscheidung über die drei Prüfseiten in `test/` (Abschnitt 2).

## Vorschlag „Was ist neu“
Kein Eintrag nötig (nichts im Spiel geändert).
