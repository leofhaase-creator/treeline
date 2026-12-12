# Gang-Evolution Rothirsch – Runde 2 (12.12.2026)

Sieger aus Runde 1: **V1 „Nur Vorlagen“**. Anmerkung des Auftraggebers: „Gehen passt so. Beim Trab und Galopp rutscht das Stück noch, und beim Übergang gehend → stehend bewegen sich die Läufe zu ruckartig.“

Branch `feature/gang-evolution` → `entwicklung` → nur `test/gang-evolution.html`, `test/gang-evolution.js`, `test/gang-evolution/` nach `main`.
**Rückweg-Commit:** `63e492c` (letzter `main`-Stand vor dieser Runde). Merge in `entwicklung`: `1ed2a6d`. Testordner auf `main`: `ad50101` (nur `test/gang-evolution*`). Bei einem Fehler: `git revert ad50101`. Das echte Spiel und `test/js` bleiben unverändert.
Prüfen: …/treeline/test/gang-evolution.html?runde=2 (Videos: …/treeline/test/gang-evolution/videos/runde-02/).

## Was gebaut wurde
- **Runde 2** `test/gang-evolution/runde-02.json` (aus `werkzeuge/gang_evolution/runde-02.js`):
  - **V1 Sieger R1** – unverändert zum Vergleich.
  - **V2 Fest + sanft** – Ziehen wie der Sieger; Trab und Flucht mit Fuß-IK (Hufe fest, Rumpf 4/6 cm tiefer); Ruck-Bremse beim Anhalten 700 °/s, im Trab 1400 °/s; sanft auslaufen (0,8 m/s²), nur 0,4 Schrittfolgen nachtreten.
  - **V3 Noch weicher** – wie V2, Auslaufen −20 % (0,65 m/s²), Nachtritt −20 %, Überblenden in den Stand +20 %, Ruck-Bremse beim Anhalten −20 % (560 °/s).
  - **V4 Ruhiger Takt** – wie V2, kleinster Takt beim Anhalten −20 % (0,72), Überblenden +20 %, Steh-Animation läuft beim Laufen nicht mehr unter den Läufen mit.
  - **V5 Fester Tritt** – wie V2, Rumpf in Trab/Flucht 20 % tiefer, Ruck-Bremse 20 % lockerer (840/1680 °/s), Auslaufen etwas zügiger (0,95 m/s²), Überblenden in den Stand +20 %.
- **Neue Stellschrauben im Erbgut** (`gene.js`, im Sieger aus): Fuß-IK je Gangart (`ik.ziehen/trab/flucht`), `uebergang.ruckGrenze` (Ruck-Bremse, auch `anhalten`), `uebergang.stehen` (Bremsen beim Anhalten), `uebergang.nachtritt`, `uebergang.stehAnim`. `zuGANG` gibt die Fuß-IK je Gangart mit aus.
- **Testseite**: neue Anzeige „Ruck“ (schnellste Laufknochen-Drehung, °/s); die Ruck-Bremse wirkt nur, solange der Hirsch stehen bleiben soll, und 0,5 s lang beim Umschalten der Fuß-IK (Ziehen → Trab).
- **Videos** `videos/runde-02/v1.mp4 … v5.mp4` (1280×720) und `vergleich.mp4` (alle 5 untereinander), jetzt **16 s: 4 s Ziehen, 4 s Stehen, 4 s Trab, 4 s Flucht**, damit das Anhalten zu sehen ist.

## Selbst entschieden
- **Das Gehen bleibt in allen Varianten genau wie beim Sieger** (Video-Schritt, ohne Fuß-IK, gleiche Werte). Gemessen: in V1–V5 dasselbe Rutschen (2,7 cm) und derselbe Übertritt.
- Eine Ruck-Bremse im gleichmäßigen Schritt hätte das Gehen verändert (Hufe rutschen 24 cm) – deshalb nur beim Anhalten.
- Die neuen Stellschrauben sind neue Werte (im Sieger „aus“); die ±20 %-Regel gilt bei V3–V5 gegenüber V2.
- Das Video zeigt zusätzlich 4 s Stehen (Runde 1: 12 s ohne Stehen).

## Geänderte / neue Dateien
- geändert: `test/gang-evolution.html` (Anzeige Ruck, Versionsnummer), `test/gang-evolution.js`, `test/gang-evolution/gene.js`, `runden.json`, `LIESMICH.md`
- neu: `test/gang-evolution/runde-02.json`, `videos/runde-02/*.mp4`, `werkzeuge/gang_evolution/runde-02.js`, `werkzeuge/browsertests/gang_evolution/e6_uebergang.js`, `e7_stopp_bilder.js`
- erweitert: `e1_pruefung.js` (Runde wählbar), `e5_video.js` (Ablauf mit Stehen)
- nicht angefasst: `js/`, `test/js/`, `SAVE_V`, `SAVE_MIGR`, `TL_NEWS`, Hauptordner von `main`; Runde 1 unverändert

## Neue Spielstand-Felder
Keine. `SAVE_V` bleibt 7.

## Neue globale Namen
Keine (nur `GANG_GEN` aus Runde 1).

## Tests (Playwright + Chrome, swiftshader)
`e1_pruefung.js 2` (Rutschen in cm) und `e6_uebergang.js` (Ruck in °/s: Ziehen 5 s → Stehen 3 s → Ziehen → Trab → Flucht), keine Fehler im Browser:

| | Ziehen Rutschen / Übertritt | Ruck beim Anhalten | Trab Rutschen | Flucht Rutschen |
|---|---|---|---|---|
| V1 | 2,7 cm / +25 cm | 2610 | 14,5 | 21,6 |
| V2 | 2,7 / +25 | 700 | 0,1 | 0,1 |
| V3 | 2,7 / +25 | 560 | 0,1 | 0,1 |
| V4 | 2,9 / +25 | 700 | 0,5–3 | 0,4 |
| V5 | 2,7 / +25 | 840 | 0 | 0,1 |

Fußfolge überall richtig (Schritt lateral, Trab diagonal, Galopp), 1,0 Tritte je Lauf, Takt sauber. Anhalten V2: läuft in ca. 2,3 s aus, Schritte werden kürzer, kein Trippeln mehr (Bilderfolge geprüft). Bilder Trab/Flucht geprüft: Hufe fest, die Läufe greifen weiter aus als beim Sieger. `e4_layout.js`: iPad quer und Handy quer, einzeln und „Alle 5“: nichts überlappt, nichts außerhalb. Videos: Kontrollbild V2 geprüft (Ziehen, Auslaufen, Stand, Trab, Flucht).

## Offene Punkte
- Mit Fuß-IK strecken sich die Läufe in Trab und Flucht deutlich weiter nach hinten als beim Sieger – bitte im Video beurteilen.
- Der Video-Schritt hat selbst kurze schnelle Laufbewegungen (bis ca. 2700 °/s für ein Bild beim Aufsetzen). Laut Anmerkung passt das Gehen – deshalb nicht verändert.
- V4: ohne Steh-Animation rutscht der Trab etwas mehr (bis 3 cm).

## Vorschlag „Was ist neu“ (erst wenn der Sieger im Spiel ist)
„Der Rothirsch setzt im Trab und auf der Flucht die Hufe fest auf und bleibt beim Anhalten ruhig stehen statt zu trippeln.“
