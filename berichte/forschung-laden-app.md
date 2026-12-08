# Forschungsbaum im Laden, App-Icon/Vollbild, Schaufel-Fassung – Release (08.12.2026)

**Rückweg:** `main` vor diesem Release war **18f824f**. Bei einem Fehler: `git revert <Release-Commit>`.

## Was gebaut wurde
1. **Entdecken im Laden = Forschungsbaum (nur Story-Modus)**
   - Im Story-Modus öffnet „Entdecken“ den Forschungsbaum direkt über dem Laden. Man kann dort erforschen, ohne aus der Lodge zu gehen.
   - Nach dem Schließen zeigt der Laden die neu freigeschalteten Sachen sofort (Test: Remington .222 erforscht → im Laden „Kaufen“).
   - In der Freien Jagd bleibt „Entdecken“ wie bisher (alles ansehen).
2. **App-Icon und Vollbild** aus `feature/app` (30792f2): `manifest.webmanifest`, neue Icons in `img/`, Meta-Tags in `index.html`. Testordner bekommt die eigene App „Treeline TEST“.
3. **Schaufel-Fassung:** Das Spiel nutzt die Cowork-Fassung (`js/damwild_scanschaufel.js`). Die Claude-Code-Fassung war nie im Spiel; ihr Test-Kanal `test-damwild-code/` wurde aus `main` entfernt.

## Geänderte Dateien
`js/modi.js`, `shop.html`, `index.html`, `manifest.webmanifest`, `img/app-192.png`, `img/app-512.png`, `img/app-512-maskable.png`, `img/icon180.png`, `werkzeuge/testordner.sh`, `werkzeuge/testordner/app/`, `test/…`

## Spielstand
Keine neuen Felder, `SAVE_V` bleibt 5.

## Neue globale Namen
Keine neuen (Erweiterung von `TLMODUS_baum`, Feld `TLMODUS.baumLaden`). Im Laden: Funktion `entForschung`. Nachrichten `shop-forschung`, `forschung-zu`.

## Tests
Testbrowser: Story-Modus → Laden → Entdecken öffnet den Baum über dem Laden, erforschen, schließen, Laden aktualisiert; Freie Jagd → Entdecken wie bisher.

## Offene Punkte
- iPhone/iPad: Die Homescreen-App hat einen eigenen Speicher → einmal neu anmelden (Spielstand liegt auf dem Server).

## Vorschlag „Was ist neu“
- Story-Modus: Im Laden über „Entdecken“ direkt erforschen
- Treeline als App: In Safari Teilen → „Zum Home-Bildschirm“ – mit Icon und im Vollbild
