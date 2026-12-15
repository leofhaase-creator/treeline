# Aufräumen klein (15.12.2026)

**Kurz:** Das Spiel hat sich nicht verändert. Entfernt wurde nur der alte Test-Kanal `test-damwild/` auf `main` (Pull Request #3, inzwischen gemerged). Die drei alten Prüfseiten-Dateien aus den Baustellen wurden **nicht** gelöscht, weil `test/` sie noch lädt. Archiv-Tags ließen sich **nicht** pushen (Zugriff verweigert); stattdessen gibt es jetzt die Archiv-Branches `archiv/2026-12-15-main` und `archiv/2026-12-15-entwicklung`.

## 1. Archiv-Branches (statt Tags)
- Tags ließen sich nicht pushen (`git push origin <tag>` ergab **HTTP 403**). Deshalb gibt es Archiv-Branches (nachträglich angelegt und gepusht): `archiv/2026-12-15-main` (= `9d8678f`, Stand `main`) und `archiv/2026-12-15-entwicklung` (= `4a290e4`, Stand `entwicklung`).
- Regel für die Zukunft: siehe `CLAUDE.md`, Abschnitt „Archiv“. Diese Branches nie löschen oder ändern.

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
- `test-damwild/` zurückholen, je Branch ein Archiv-Branch:
  - `main`: `git checkout archiv/2026-12-15-main -- test-damwild` (zweiter Rückweg mit dem Hash: `git checkout 9d8678f -- test-damwild`).
  - `entwicklung`: `git checkout archiv/2026-12-15-entwicklung -- test-damwild` (zweiter Rückweg: `git checkout 4a290e4 -- test-damwild`). `4a290e4` ist der Stand von `entwicklung` vor Pull Request #2; `test-damwild/` ist dort identisch mit dem Stand beim Entfernen.
- Rückweg-Commit für `main`: `9d8678f`.

## 7. Offene Punkte
- Entschieden (15.12.2026): `test-damwild/` wird auch auf `entwicklung` entfernt (Pull Request `feature/regeln-review`), damit er beim Release nicht auf `main` zurückkommt. Gesichert in `archiv/2026-12-15-entwicklung`.
- Entscheidung über die drei Prüfseiten in `test/` (Abschnitt 2).

## Vorschlag „Was ist neu“
Kein Eintrag nötig (nichts im Spiel geändert).
