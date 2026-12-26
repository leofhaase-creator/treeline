# Release „Revier Haasenbrück“ ins echte Spiel (läuft noch)

**Rückweg:** `main` vor dem Release = `0a8edc05db626495f9f3cc8034ae532f18e12088` (Branch `archiv/2026-12-26-main`).
Zurückdrehen: den Release-Merge auf `main` mit `git revert -m 1 <merge-commit>` rückgängig machen.

## Stand (zum Weitermachen)
- [x] Schritt 0: Rückweg, Branch `feature/release-haasenbrueck`
- [x] Schritt 1: Wind (`js/wind.js`, Spielstand v13 Feld `wind`)
- [x] Schritt 2: Konto (`js/modusstand.js`, `js/revier/start.js`)
- [x] Schritt 3: Teile nach `js/` und `models/` verschoben
- [x] Schritt 4: Moduswahl bei jedem Öffnen (noch offen: „Was ist neu“)
- [ ] Schritt 5: Prüfungen
- [ ] Schritt 6: Veröffentlichen

## Prüfungen bisher
- Wind, 1000 Spieltage: Insel 15,8–17,2 % schlechte Tage je Sitz, Revier 15,8–18,8 %, kein Tag ohne guten Sitz; mit nur dem Start-Sitz im Revier 0,5 %.
- Zwei Geräte gleichzeitig (`release_haasen/zwei.js`): bestanden.

## Hinweise
- Gefunden und behoben: (1) ein Insel-Stand ohne Änderungszeit galt bei jedem Revier-Speichern als neu gespielt; (2) speicherte ein zweites Gerät zwischen Abgleich und Hochladen, wurde das erste dauerhaft gesperrt.
- Am Server (SQL) wurde nichts geändert.
