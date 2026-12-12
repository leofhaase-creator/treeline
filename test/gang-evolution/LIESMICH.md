# Gang-Evolution Rothirsch – Regeln

Ziel: Der Gang des reifen Rothirsches soll so echt wie möglich aussehen – **Ziehen** (Schritt, ca. 1,4 m/s), **Trab** (ca. 4 m/s), **Flucht** (Galopp, ca. 12 m/s).
Vorgehen wie eine Evolution: je Runde 5 Varianten, der Auftraggeber nennt den Sieger, aus dem Sieger entstehen die nächsten 5.

## Dateien
- `test/gang-evolution.html` + `test/gang-evolution.js` – Testseite (`?runde=N`, `&v=1…5`, `&alle=1`; `&video=1` nur für Aufnahmen)
- `test/gang-evolution/gene.js` – Aufbau des Erbguts (alle Parameter mit Erklärung), Ausgangs-Erbgut `BASIS` = Gang des Spiels 12/2026
- `test/gang-evolution/runde-NN.json` – vollständiges Erbgut der 5 Varianten einer Runde, dazu je Variante `anders` (was ist anders als beim Sieger) und `aenderung` (nur die geänderten Werte)
- `test/gang-evolution/runden.json` – Liste der Runden (Auswahl oben links auf der Testseite)
- `test/gang-evolution/videos/runde-NN/` – `v1.mp4` … `v5.mp4` (je 12 s: 4 s Ziehen, 4 s Trab, 4 s Flucht) und `vergleich.mp4` (alle 5 untereinander, gleicher Takt)
- `werkzeuge/gang_evolution/runde-NN.js` – Beschreibung einer Runde (Ausgang + Änderungen je Variante); `node werkzeuge/gang_evolution/bauen.js N` schreibt daraus `runde-NN.json` und `runden.json`
- `werkzeuge/browsertests/gang_evolution/` – Prüfungen: `e1_pruefung.js` (Rutschen, Fußfolge, Takt, Übertritt), `e2_suche.js` (Werte ausprobieren), `e3_bilder.js` (8 Bilder je Schrittfolge), `e4_layout.js` (iPad/Handy), `e5_video.js` (Videos)

## Ablauf einer neuen Runde
Nachricht des Auftraggebers: **„Runde N: Sieger Vx, Anmerkung …“**

1. `werkzeuge/gang_evolution/runde-NN.js` anlegen mit `ausgang:{runde:N-1,sieger:'Vx'}` und `anmerkung:'…'`.
2. **V1 = Sieger unverändert** (`erbgut:{}`), zum Vergleich.
3. **V2–V5 = Abwandlungen des Siegers**, die die Anmerkung umsetzen:
   - **Runde 2–3:** Änderungen um ca. **±15–20 %** an **2–4 Parametern** je Variante.
   - **ab Runde 4:** nur noch **±5–10 %** an **1–2 Parametern** (Feinschliff).
   - Varianten sollen sich untereinander unterscheiden (verschiedene Wege, die Anmerkung umzusetzen).
4. Jede Variante bekommt einen Satz **„was ist anders als beim Sieger“** (`anders`), dazu `name`, `kurz`, `text`.
5. `node werkzeuge/gang_evolution/bauen.js N` → `runde-NN.json`, `runden.json`.
6. Prüfen: `e1_pruefung.js` (Rutschen ≤ 2 cm mit Fuß-IK, Fußfolge richtig, „Takt sauber“ Streuung < 3 %, 1,0 Tritte je Lauf), Bilder ansehen (`e3_bilder.js`), dann Videos (`e5_video.js`) nach `videos/runde-NN/`.
7. **Alte Runden bleiben** (Dateien nie löschen oder überschreiben).
8. Abschluss wie in Runde 1: Push `feature/gang-evolution`, Merge in `entwicklung`, Testordner bauen und nur `test/gang-evolution.html`, `test/gang-evolution.js`, `test/gang-evolution/` nach `main`; Antwort mit Links.

Erst wenn der Auftraggeber **„fertig“** schreibt, wird der Sieger als **Tabelle GANG für den Rothirsch** ins Spiel (zuerst Testordner) übernommen: `GANG_GEN.zuGANG(erbgut)` liefert die GANG-Teile (`art.rot`, `g.geh/trab/galopp`, `schritt.deer`, `beschl`, `einblend`, `takt0`); die Zusatzbewegung (`koerper`, `kopf`, `video`-Anteile, `fuss.uebertritt`, `fuss.mittig`) muss dafür in `js/gangarten.js` / `js/gehen.js` eingebaut werden.

## Was die Anzeigen bedeuten (Testseite)
- **Tempo** – echte Geschwindigkeit; **Takt** – Schrittfolgen je Sekunde und Schrittlänge
- **timeScale** – Takt ÷ Nenntakt (1,00 = die Bewegungsvorlage läuft genau so schnell, wie das Tempo verlangt)
- **Clip** – Bewegungsvorlage: Das Hirsch-Modell hat nur eine eigene Animation (Deer_Idle, Stehen). Ziehen kommt aus dem Reh-Video (`gehen.js`) oder aus der gerechneten Schrittkurve, Trab und Galopp aus gerechneten Beinkurven.
- **Rutschen** – größte Bewegung eines Hufs gegen seinen Tritt in der Stützphase (grün < 1,5 cm)
- **Übertritt** – Hinterhuf gegen den Tritt des Vorderhufs derselben Seite im Schritt (+ = davor, um 0 = in der Fährte)
- **Fußfolge** – die letzten vier Tritte (HL = hinten links, VR = vorne rechts …); **Takt sauber** – Streuung der Aufsetz-Zeitpunkte und Tritte je Lauf und Schrittfolge (grün: < 3 % und 1,0)

## Wichtige Erkenntnisse (Runde 1)
- Der Video-Schritt des Spiels macht bei 1,4 m/s (und auch bei 0,9 m/s im Spiel heute) **Zwischentritte**: Die Läufe reichen knapp nicht, Hufe heben zu früh ab und setzen zu spät auf. Abhilfe: Rumpf beim Ziehen ca. 8 cm (× Größe) tiefer (`koerper.tiefer`) und Schritt 1,25 statt 1,32 (× Größe).
- **Hüftrollen** und **Rückenwelle** nur in der gemessenen Richtung (positiv = Hüfte des schwingenden Laufs tiefer bzw. Rücken in der Schwebe gestreckt), sonst gerät die Fußfolge durcheinander.
- Längere Fluchtsprünge (> 4,25) oder mehr Bodenanteil im Galopp (> 0,2) lassen die Hufe rutschen, weil die Läufe nicht reichen.
- Das Modell steht im Ruhebild schief (linker Hinterlauf 36 cm weiter hinten): `fuss.mittig` gleicht die Tritte links und rechts an (wirkt bei Trab, Galopp und der gerechneten Schrittkurve).
