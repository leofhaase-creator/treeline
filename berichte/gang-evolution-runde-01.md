# Gang-Evolution Rothirsch – Runde 1 (12.12.2026)

Branch `feature/gang-evolution` (von `origin/entwicklung` d4b5eb1) → `entwicklung` → nur `test/gang-evolution.html`, `test/gang-evolution.js`, `test/gang-evolution/` nach `main`.
**Rückweg-Commit:** `6bff4cb` (letzter `main`-Stand vor dieser Runde). Merge in `entwicklung`: `bcc7be1`. Testordner auf `main`: `63e492c` (nur `test/gang-evolution*`). Bei einem Fehler: `git revert 63e492c`. Das echte Spiel und `test/js` bleiben unverändert.
Prüfen: …/treeline/test/gang-evolution.html (Videos: …/treeline/test/gang-evolution/videos/runde-01/).

## Was gebaut wurde
- **Gang-Erbgut** `test/gang-evolution/gene.js` (`GANG_GEN`): ein Objekt beschreibt den ganzen Gang: Tempo je Gangart, Schrittlänge (Zyklusdauer = Schrittlänge ÷ Tempo), Fußfolge (Aufsetzen je Lauf), Bodenanteil, Schwung, Beugen, Fußhub, Fluchtsprünge, Übertritt des Hinterhufs, Tritte links/rechts gleich, Video-Schritt an/aus und dessen Rumpf-/Kopf-Anteil, Fuß-IK an/aus, Rumpf tiefer, Heben/Senken, Hüftrollen, Gewichtsverlagerung, Rückenwelle, Kopfhaltung und -nicken je Gangart, Kopf-Ausgleich, Geweih-Wiegen, Beschleunigen, Bremsen, Überblenden (crossFade), Mindest-Takt.
  - Der Spiel-Teil wird vor jedem Hirsch in die Tabellen `GANG`/`GEHV` geschrieben → später direkt als Tabelle GANG übernehmbar (`GANG_GEN.zuGANG`).
  - Die Zusatzbewegung (Rumpf, Kopf, Geweih) legt die Prüfseite aufs Skelett, **bevor** die Fußrechnung läuft – die Hufe bleiben fest im Tritt.
- **Runde 1** `test/gang-evolution/runde-01.json` (gebaut aus `werkzeuge/gang_evolution/runde-01.js` mit `bauen.js`):
  - V1 Nur Vorlagen – vorhandene Bewegungen, Takt am Tempo, ohne Fuß-IK
  - V2 Fuß fest – V1 + Fuß-IK, Rumpf tiefer, Schritt etwas kürzer
  - V3 Körper lebt – V2 + kräftige Körperbewegung (Kopf, Rumpf, Hüfte, Geweih)
  - V4 Fußfolge neu – gerechnete Schrittkurve statt Video, Phasen korrigiert, weiche Übergänge
  - V5 Gesamtvorschlag – Video-Schritt + Fuß-IK + maßvolle Körperbewegung, ruhiger Trab, gestreckt in der Flucht
- **Testseite** `test/gang-evolution.html` + `.js`: V1–V5, „Alle 5“ (je eigenes Bild, gleicher Takt, gleiche Kamera), Stehen/Ziehen/Trab/Flucht, „Übergänge“ (Stehen → Ziehen → Trab → Flucht → Stehen), 1×/0,5×/0,25×/Pause, Kamera Seite/Vorn/Mitfahren, Drehen/Zoomen mit Finger und Maus, Rundenauswahl (`?runde=1`), Boden mit 1-m-Raster und Trittsiegeln. Anzeige: Gang, m/s, Takt, timeScale, Zyklus, Clip, Rutschen, Übertritt, Fußfolge, „Takt sauber“.
- **Videos** `test/gang-evolution/videos/runde-01/v1.mp4 … v5.mp4` (1280×720, 12 s: 4 s Ziehen, 4 s Trab, 4 s Flucht) und `vergleich.mp4` (alle 5 untereinander, 1080×1500), H.264.
- **Regeln** für die nächsten Runden: `test/gang-evolution/LIESMICH.md`.

## Selbst entschieden
- Das Hirsch-Modell hat **keine Lauf-Clips**, nur `Deer_Idle`. „Clip“ = Bewegungsvorlage (Video-Schritt bzw. gerechnete Beinkurven), timeScale = Takt ÷ Nenntakt.
- **Befund:** Der Video-Schritt des Spiels macht Zwischentritte (Hufe heben zu früh ab, setzen zu spät auf) – bei 1,4 m/s ca. 1,3 Tritte je Lauf, auch im Spiel heute bei 0,9 m/s gemessen (`test/gangarten.html`). Ursache: Die Läufe reichen knapp nicht. V2/V3/V5 haben deshalb den Rumpf beim Ziehen ca. 9 cm tiefer und Schritt 1,38 m statt 1,45 m. Für das Spiel noch nicht geändert.
- Hüftrollen und Rückenwelle in der Richtung, die die Fußfolge nicht stört (gemessen).
- Alle Hirsche haben genau Größe 1,1 (sonst zufällig ±5 %), damit der Vergleich fair ist.
- Den Hochsitz der Spielwelt auf der Prüfseite ausgeblendet.

## Geänderte / neue Dateien
- neu: `test/gang-evolution.html`, `test/gang-evolution.js`, `test/gang-evolution/gene.js`, `runde-01.json`, `runden.json`, `LIESMICH.md`, `videos/runde-01/*.mp4`
- neu: `werkzeuge/gang_evolution/bauen.js`, `runde-01.js`; `werkzeuge/browsertests/gang_evolution/e1_pruefung.js … e5_video.js`
- nicht angefasst: `js/`, `test/js/`, `SAVE_V`, `SAVE_MIGR`, `TL_NEWS`, Hauptordner von `main`

## Neue Spielstand-Felder
Keine. `SAVE_V` bleibt 7.

## Neue globale Namen
`GANG_GEN` (vorher gesucht: nicht vorhanden). Die Prüfseite selbst ist gekapselt (nach außen nur `GEVO` für die Tests, `vmLights` wie auf `test/gangarten.html`).

## Tests (Playwright + Chrome, swiftshader)
`e1_pruefung.js` (je Gangart 5 s anlaufen, 2 s messen), keine Fehler im Browser:

| | Ziehen 1,4 m/s | Trab 4 m/s | Flucht 12 m/s |
|---|---|---|---|
| V1 | Rutschen 2,7 cm, Fußfolge richtig | Rutschen 14,5 cm | Rutschen 21,7 cm |
| V2 | 0 cm, Takt sauber (0,3 %), Übertritt +11 cm | 1,5 cm | 1,4 cm |
| V3 | 0 cm, 0,3 %, +14 cm | 0,1 cm | 1,2 cm |
| V4 | 1,0 cm, 0,4 %, +16 cm | 0 cm | 1,8 cm |
| V5 | 0 cm, 0,3 %, +17 cm | 0,2 cm | 0,8 cm |

Alle: Schritt Viertakt lateral (HL → VL → HR → VR), Trab diagonal, Galopp Quergalopp, 1,0 Tritte je Lauf und Schrittfolge.
`e4_layout.js`: iPad quer 1180×664 und Handy 844×390, einzeln und „Alle 5“: keine Knöpfe überlappend oder außerhalb. Bilder geprüft (Seitenansicht in 8 Schritten je Gangart, 5er-Ansicht, Videobild).

## Offene Punkte
- Zwischentritte im Video-Schritt des echten Spiels (siehe oben) – wird mit dem Sieger behoben, wenn „fertig“.
- Der Hinterhuf tritt im Schritt bei allen Varianten etwas vor den Vordertritt (+11 … +17 cm); näher an 0 wäre ruhiger. Für Runde 2 als Stellschraube `fuss.uebertritt`.
- Hang und Kurven sind auf dieser Seite nicht dabei (nur gerade Bahn, wie verlangt).

## Vorschlag „Was ist neu“ (erst wenn der Sieger im Spiel ist)
„Der Rothirsch geht jetzt natürlicher: sauberer Schritt ohne Zwischentritte, ruhiger Trab und gestreckte Flucht.“
