# Treeline als App auf dem Homescreen (PWA) – 08.12.2026

**Rückweg-Commit (main vor diesem Auftrag):** `1e621e3`

## Was gebaut
- Treeline lässt sich über „Zum Home-Bildschirm“ als App mit eigenem Icon installieren und startet ohne Safari-Leiste.
- Neues Icon: Logo auf dunklem Holzbraun mit leichtem Abendschein (vorher durchsichtiger Hintergrund, auf dem Homescreen schwarz).
- Testordner bekommt eine eigene App „Treeline TEST“ (Icon mit orangem TEST-Band, startet in `test/`). So liegen echtes Spiel und Test getrennt auf dem Homescreen.
- **Bewusst kein Service Worker (Offline-Speicher):** Bei fast täglichen Updates würde er alte Spielstände des Codes ausliefern, und Anmeldung/Spielstände brauchen ohnehin Internet.

## Geänderte / neue Dateien
- `manifest.webmanifest` (neu) – Name, Icons, Vollbild, Querformat
- `img/app-192.png`, `img/app-512.png`, `img/app-512-maskable.png` (neu), `img/icon180.png` (neues Icon)
- `index.html` – Manifest-Link + Meta-Tags für Vollbild (`apple-mobile-web-app-capable`, Titel, Farbe)
- `werkzeuge/testordner/app/` (neu) – Test-Manifest + Test-Icons
- `werkzeuge/testordner.sh` – kopiert `test/app/`, setzt im Test Manifest, Icon und Titel „Treeline TEST“

## Spielstand / globale Namen
- Keine neuen Spielstand-Felder, `SAVE_V` bleibt 5. Keine neuen globalen Namen.

## Tests
- Chrome (Playwright): Manifest fehlerfrei gelesen, `getInstallabilityErrors` leer – für `/` und `/test/`. Alle Icons laden (200).
- Testordner startet normal (Ladebild geprüft).

## Offene Punkte / Hinweise
- iOS: Die Homescreen-App hat einen **eigenen Speicher**, getrennt von Safari. Im echten Spiel einmal neu anmelden (Spielstand liegt auf dem Server, geht nicht verloren). Im Testordner (nur lokaler Speicher) beginnt der Test-Fortschritt in der App neu.
- iOS beachtet `orientation` nicht – das Spiel dreht sich wie bisher selbst.
- Nach OK: `index.html`, `manifest.webmanifest`, `img/` nach `main`.

## Vorschlag „Was ist neu“
Treeline gibt es jetzt als App: In Safari auf Teilen → „Zum Home-Bildschirm“ – mit eigenem Icon und im Vollbild.
