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
- a) Migration v1 → v13 (`jahreszeiten/migration_v13.js`), auch volle v12-Stände mit Freier Jagd und Story Feld für Feld: bestanden.
- b) drei Modi, zweites Gerät, altes Lesezeichen (`release_haasen/konto.js b`): bestanden.
- c) offline, zwei Geräte, Schließen beim Speichern, zwei Konten (`konto.js c`): bestanden.
- d) alte Fassung speichert, zurück und wieder vor, alter Tab offen (`konto.js d`): bestanden.
- f) Kompass, Windpfeil, Witterung aus acht Richtungen, 60 Minuten höchstens 0,5°/s (`windschau.js`): bestanden.
- Zwei Geräte, Wettlauf und verlorene Server-Antwort (`zwei.js`): bestanden.
- Größe: frisch mit drei Modi rund 37 KB; alle Listen randvoll 449 KB → Chronik wird gekürzt, danach 281 KB (Grenze 300 000).

## Hinweise
- Gefunden und behoben: (1) ein Insel-Stand ohne Änderungszeit galt bei jedem Revier-Speichern als neu gespielt; (2) speicherte ein zweites Gerät zwischen Abgleich und Hochladen, wurde das erste dauerhaft gesperrt.
- Am Server (SQL) wurde nichts geändert.
- Nur mit Mail-Konto geprüft. Neue Codes mit PIN lassen sich im echten Spiel nicht mehr anlegen (seit 05.12.); Code-Stände laufen über die Übernahme ins Konto.
- Ein Tab der alten Fassung, der nach dem Update noch offen ist, kann den Revier-Stand auf dem Server mit seinem älteren Abbild überschreiben. Das Gerät, das im Revier gespielt hat, stellt ihn beim nächsten Öffnen aus seiner Sicherung wieder her.
