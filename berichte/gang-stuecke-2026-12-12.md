# Gang des Siegers für alle Stücke + Schwarzwild (12.12.2026)

Auftrag: „Die erste Version ist die beste – bitte übernimm diese Gangart auf alle anderen vom Hirsch kopierten Stücke, ich kontrolliere sie dann und verbessere sie pro Stück, jedoch eine Version. Versuche beim Wildschwein die gleiche Gangart umzusetzen.“

Danach: „Das Einzige, was noch besser gemacht werden muss: Die Wildschweine sollen ihren Kopf gerade halten, wenn sie traben und laufen. Überarbeite das und lade das Update zum Main-Spiel hoch.“

Branch `feature/gang-evolution` → `entwicklung` → `main`.
- Testordner auf `main`: `7fe57af` (Rückweg `ad50101`).
- **Echtes Spiel auf `main`: `41bb6e9`** – nur `js/gangarten.js` und `js/glbassets.js` (dazu dieselben Dateien im Testordner). **Rückweg-Commit: `7fe57af`**. Bei einem Fehler: `git revert 41bb6e9`.
- Andere Änderungen auf `entwicklung` (anderer Auftrag) sind **nicht** mitgekommen.

## Was gebaut wurde
- **Gang des Siegers im Spiel** (`js/gangarten.js`, zuerst nur im Testordner): Runde 2, V1 = „Nur Vorlagen“.
  - Rot-, Reh-, Dam- und Schwarzwild ohne Fußrechnung (`GANG.art.*.ik = false`): Die Läufe folgen nur den Vorlagen (Video-Schritt, Sau-Animation, Trab-/Galoppkurven), der Takt hängt genau am Tempo.
  - Ziehen wie in V1: reifer Hirsch 1,4 m/s (vorher 0,9). Die anderen Stücke im gleichen Verhältnis wie bisher (Wurzel der Größe): Alttier 1,3, Rotkalb 1,1, Damhirsch 1,2, Damtier 1,1, Rehbock/Ricke 1,1, Kitz 0,9 m/s. Trab und Flucht unverändert.
  - Schwarzwild: Die Schrittlänge der eigenen Geh-Animation war zu lang eingetragen (1,492). Neu gemessen: 1,15. Jetzt passt der Takt zum Tempo, und die Schalen rutschen im Schritt nur noch 2–5 cm statt 12 cm.
- **Schwarzwild: Kopf gerade in Trab und Flucht** (`js/glbassets.js`, Wert `GANG.art.sau.kopf` 0,42 rad): Unter den gerechneten Läufen lief die Steh-Animation mit tief gesenktem Kopf, in der Flucht kam das Strecken des Halses dazu. Rüssel-Neigung gemessen (Kopfknochen → Rüsselspitze): Schritt −34°, Trab vorher −58° → jetzt −33°, Flucht vorher −67° → jetzt −30°. Stehen und Schritt unverändert, angeschossene Sauen tragen den Kopf weiter tiefer.
- **Prüfseite „Gang je Stück“** `test/gang-stuecke.html`: Wildart wählen (Rot-, Reh-, Dam-, Schwarzwild), jedes Stück einzeln oder alle zusammen, Stehen/Ziehen/Trab/Flucht/Übergänge, 1×/0,5×/0,25×/Pause, Kamera Seite/Vorn/Mitfahren, Finger und Maus. Anzeige: Gang, Tempo, Takt, timeScale, Clip, Rutschen, Ruck, Fußfolge, „Takt sauber“. Die Seite rechnet mit dem Spiel-Gang selbst (keine eigenen Werte).
- **Videos** je Wildart (alle Stücke untereinander, 16 s: 4 s Ziehen, 4 s Stehen, 4 s Trab, 4 s Flucht): `test/gang-evolution/videos/stuecke/rot.mp4`, `reh.mp4`, `dam.mp4`, `sau.mp4`.
- Regeln für „je Stück eine Version“: `test/gang-evolution/LIESMICH.md`.

## Selbst entschieden
- „Erste Version“ = **V1 aus Runde 2** (der Sieger aus Runde 1, unverändert). Die Änderungen aus V2–V5 (Fuß-IK in Trab/Flucht, sanftes Anhalten) sind deshalb **nicht** dabei.
- Das Tempo beim Ziehen aus V1 (1,4 m/s) gehört zum Gang und wurde übernommen. Folge im Spiel: Die Stücke ziehen schneller als bisher.
- Schwarzwild bekommt denselben Grundsatz (Vorlagen ohne Fußrechnung, Takt am Tempo). Fuchs bleibt wie er war (nicht verlangt).
- Die Prüfseiten der Gang-Evolution (Runde 1/2) rechnen weiter mit ihren eigenen Werten (`gene.js` schaltet die Fußrechnung dort selbst).

## Geänderte / neue Dateien
- geändert: `js/gangarten.js`, `js/glbassets.js` (→ `test/js/` über `testordner.sh`), `test/gang-evolution/gene.js`, `test/gang-evolution/LIESMICH.md`
- neu: `test/gang-stuecke.html`, `test/gang-stuecke.js`, `test/gang-evolution/videos/stuecke/*.mp4`, `werkzeuge/browsertests/gang_evolution/e8_stuecke.js`, `e9_stuecke_layout.js`, `e10_stuecke_video.js`
- nicht angefasst: `SAVE_V`, `SAVE_MIGR`, `TL_NEWS` (Text für „Was ist neu“ siehe unten, noch nicht eingetragen)

## Neue Spielstand-Felder
Keine. `SAVE_V` bleibt 7.

## Neue globale Namen
Keine im Spiel (`ik` ist ein neues Feld in `GANG.art`). Die Prüfseite ist gekapselt, nach außen nur `GSTK` (für die Tests) und `vmLights` (wie auf den anderen Prüfseiten).

## Tests (Playwright + Chrome, swiftshader)
`e8_stuecke.js`, alle 14 Stücke, keine Fehler im Browser. Überall timeScale 1,00 (Takt genau am Tempo), 1,0 Tritte je Lauf, richtige Fußfolge.

| Stück | Ziehen m/s · Rutschen | Trab · Rutschen | Flucht · Rutschen |
|---|---|---|---|
| Rothirsch | 1,40 · 2,8 cm | 4,2 · 15 cm | 12,3 · 21 cm |
| Alttier / Rotkalb | 1,30 / 1,08 · 2–3 cm | 3,9 / 3,3 · 9–13 cm | 11,9 / 10,8 · 13–17 cm |
| Rehbock / Ricke / Kitz | 1,08 / 1,06 / 0,87 · 1–1,4 cm | 3,0 / 3,0 / 2,4 · 5–8 cm | 11,0 / 11,0 / 9,9 (Sprünge) · 7–17 cm |
| Damhirsch / -tier / -schmaltier / -kalb | 1,24–0,96 · 1,4–2,1 cm | 4,4–3,4 · 7–13 cm | 12,6–11,1 · 6–18 cm |
| Keiler / Bache / Überläufer / Frischling | 1,03–0,69 · 2–4,5 cm | 3,1–2,1 · 5–11 cm | 10,2–8,3 · 4–13 cm |

- Der Rothirsch rechnet genau wie V1 auf der Evolutions-Seite (Ziehen 2,7 / Trab 14,5 / Flucht 21,6 cm).
- Echter Spielablauf im Testordner (`gehen_spiel/s3_spiel_bild.js`): Rot-, Dam- und Rehwild ziehen übers Revier, 0 Verstöße bei 6704 Prüfungen, keine Fehler. Bild: Hirsch mit allen Läufen am Boden.
- Echtes Spiel (`main`, Hauptordner) im Testbrowser gestartet: Anmeldung erscheint, keine Fehler, neue Werte geladen (Rotwild ohne Fußrechnung, Sau-Kopf 0,42, Sau-Schritt 1,15). Ein Spiel mit Konto über den Ersatz-Server habe ich nicht gestartet; der Spielablauf ist derselbe Code wie im Testordner (dort geprüft).
- `e9_stuecke_layout.js`: iPad quer und Handy quer, einzeln und „Alle“: nichts überlappt, nichts außerhalb.

## Offene Punkte
- Ohne Fußrechnung rutschen die Hufe in Trab und Flucht sichtbar (wie in V1). Am Hang stehen die Läufe nicht genau auf dem Boden (so war es bisher nur bei weit entfernten Stücken).
- Die alte Prüfseite `test/gangarten.html` (Gangart-Labor) zeigt die Fußrechnung für diese Arten nicht mehr.
- Je Stück eine Version: Anmerkungen bitte so schicken: „Stück X: …“.

## Vorschlag „Was ist neu“ (erst wenn es ins echte Spiel kommt)
„Rot-, Reh-, Dam- und Schwarzwild bewegen sich jetzt natürlicher: Schritt, Trab und Flucht laufen genau im Takt ihres Tempos, Sauen tragen den Kopf auf der Flucht gerade.“
