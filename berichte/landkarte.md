# Bericht: Landkarte in CLAUDE.md

**Was gebaut:** In `CLAUDE.md` neuer Abschnitt „## Landkarte“ (88 Zeilen): Seiten und Ordner, pro `js/`-Datei eine Zeile (Aufgabe + wichtigste globale Namen), „Wo kommt Neues hin?“, „Bekannte Baustellen“. Dazu neue Regel: Wer eine Datei anlegt, löscht, umbenennt oder ihre Aufgabe ändert, aktualisiert die Landkarte im selben Commit.

**Geänderte Dateien:** `CLAUDE.md`, `berichte/landkarte.md`. Kein Spiel-Code geändert.

**Neue Spielstand-Felder / globale Namen:** keine.

**Tests:** keine nötig (nur Text). Zeilenzahl, Dateinamen und Ladereihenfolge gegen `index.html`/`shop.html` geprüft.

**Aufgefallen (offene Punkte):**
- `CLAUDE.md` nennt oben noch `SAVE_V` 7 und „v1–v7“. Im Code gilt **10** (`js/save.js`). Ich habe den alten Satz nicht angefasst, nur in der Landkarte die richtige Zahl genannt. Vorschlag: oben auf 10 ändern.
- `trophaeen.js`, `damwild_trophaeen.js`, `damwild_schaufel.js`, `lab.js` werden von `index.html` nicht geladen (nur Prüfseiten bzw. `lab.html`).
- `test/` wiegt ca. 100 MB, `.git` ca. 176 MB.
- Nichts gelöscht, alles nur in „Bekannte Baustellen“ aufgelistet.

**Vorschlag „Was ist neu“:** keiner (nichts für Spieler sichtbar).

**Rückweg-Commit:** nicht nötig (kein Release, `main` unverändert).
