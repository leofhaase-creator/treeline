# Bericht: Gebäude-Modelle (nur Ansichtsseite, noch nicht im Spiel)

- Branch `feature/gebaeude-modelle`, Pull Request nach `entwicklung`.
- **Rückweg:** `entwicklung` = `3990b8f`, `main` = `d90d5a6` (Stand vor diesem Auftrag).
- Ansehen: https://leofhaase-creator.github.io/treeline/test/gebaeude/
- Es gibt nur neue Dateien. Echtes Spiel, `testordner.sh`, `CLAUDE.md` und `revier_*.js` sind unverändert. Keine neuen Spielstand-Felder.

## 1. Was gebaut ist
Alles selbst gebaut (Formen, Texturen, Licht), keine fremden Modelle, keine Namen oder Logos aus den Fotos.

| Modell | Dreiecke nah (Richtwert) | Zeichenaufrufe | Datei | fern: Dreiecke / Aufrufe |
|---|---|---|---|---|
| Jagdhütte mit Veranda | ca. 119.400 (120.000) | 10 | 607 KB | 254 / 5 |
| Holzschuppen | 12.254 | 5 | 108 KB | 76 / 2 |
| Schlachthaus Stadt | 93.494 (120.000) | 12 | 499 KB | 438 / 5 |
| Eigenes Schlachthaus | 30.878 (50.000) | 15, im Bau bis 16 | 203 KB | 238 / 4 |
| Baustoffhandel | 78.804 (80.000) | 8 | 515 KB | 566 / 5 |
| 6 Paletten, 2 Pakete | je 500–6.400 | je 1–3 | zusammen 112 KB | – |

Texturen (Farbe + Normalen) zusammen 1,4 MB. **Alles zusammen etwa 3,4 MB** (erlaubt 15 MB).

![Hütte](bilder_gebaeude/huette.jpg)
![Schlachthaus Stadt](bilder_gebaeude/schlachthaus.jpg)
![Eigenes Schlachthaus, unten zwei Bauabschnitte](bilder_gebaeude/eigenes.jpg)
![Baustoffhandel](bilder_gebaeude/handel.jpg)
![Schuppen und Material](bilder_gebaeude/schuppen_material.jpg)
![links nah, rechts Fern-Fassung](bilder_gebaeude/fern.jpg)

## 2. Schnittstelle `GEBAEUDE` (three.js r128)
`gebaeude.js` laden; `daten/` und `texturen/` liegen daneben (sonst `GEBAEUDE.basis = 'pfad/'`). Namen: `huette`, `schuppen`, `schlachthaus`, `eigenes`, `handel` (`GEBAEUDE.liste`), Material in `GEBAEUDE.materialListe`.

```js
await GEBAEUDE.laden('huette');            // oder GEBAEUDE.huette.laden(); ohne Namen: alles
const g = GEBAEUDE.huette.bauen({schatten:true, tore:{haustuer:1}, licht:0});  // THREE.Group
scene.add(g); const A = g.userData.gebaeude;
const f = GEBAEUDE.huette.fern();          // einfache Fassung für die Ferne
```
Nach `laden()` stehen an `GEBAEUDE.<name>` (Meter, im eigenen Koordinatensystem, Vorderseite = +z):
- `masse` {breite, tiefe, hoehe} mit Dachüberstand. Bei der Hütte zählt der Feuerkorb mit, beim Schlachthaus der Kran.
- `grundflaeche` {x0, z0, x1, z1}
- `hindernisse` [{x0, z0, x1, z1, y0, y1, tuer?, offen?}]; `tuer` gilt nur bei geschlossener Tür, mit `offen:1` nur bei offener.
- `boeden` [{x0, z0, x1, z1, y}] begehbare Flächen, auch Stufen
- `stellen` {name: {x, y, z, r}} zum Antippen:
  - Hütte: bett, schrank, fernseher, tisch, kachelofen, herd, trophaeenwand, trophaeenwand_links, haustuer, hintertuer, feuerkorb, bank_draussen
  - Schuppen: brennholz, hackklotz
  - Schlachthaus Stadt: haken1–4, tor, anbau_tuer, innentuer, kuehlraum, kuehlraum_verkauf, zerlegetisch, waage, theke, kranhaken, ablage_kisten
  - Eigenes: haken1–4, tor, zerlegetisch, kuehlschrank, waschbecken, kranhaken
  - Baustoffhandel: einfahrt, verkauf, buero_tuer, abholplatz, holz, steine, ziegel

Am gebauten Haus (`A`):
- `A.licht(0…1)` Tag bis Abend (nur die Lampen des Hauses; Sonne und Himmel macht das Spiel)
- `A.tor(name, 0…1)`, `A.torStand(name)`, `A.tore` – Türen: haustuer, hintertuer / tor_links, tor_rechts, anbau_tuer, innentuer / buero_tuer
- `A.hindernisse()` = die gerade gültigen Hindernisse
- `A.fortschritt(steine, holz, ziegel)` je 0…1, nur `eigenes`. Tor, Fenster und Einrichtung erscheinen, wenn alle drei auf 1 stehen.
- `A.schatten(an)`: `true`, wenn das Spiel echte Schatten zeichnet; `false` nimmt die vorberechneten Sonnenschatten.
- `A.weg()` gibt den Speicher frei.

Hilfen: `GEBAEUDE.schieben(A, {x,z}, radius, y)` (aus Hindernissen schieben), `GEBAEUDE.bodenHoehe(A, x, z, y)`; beide im Koordinatensystem des Hauses.

## 3. Dateien (alle neu)
- `werkzeuge/testordner/revier/gebaeude/gebaeude.js`, `daten/`, `texturen/`
- `…/seite/` Ansichtsseite, `…/pruefung/` Prüfskripte
- `…/bau/` Werkzeug zum Erzeugen (Python und ein kleines C-Programm für das Licht). Wird nur gebraucht, wenn ein Modell geändert wird.
- `berichte/gebaeude-modelle.md`, `berichte/bilder_gebaeude/`
- auf `main` nur der neue Ordner `test/gebaeude/`
- Globale Namen: `GEBAEUDE`; `ANSICHT` nur auf der Ansichtsseite.

## 4. Geprüft (Testbrowser)
- Jedes Gebäude außen von zwei Seiten; Hütte, beide Schlachthäuser und Büro innen; Abend außen bei Hütte, Schlachthäusern und Baustoffhandel, innen bei Hütte und Schlachthaus Stadt. Hütte und Schlachthaus Stadt neben die Fotos gelegt und nachgebessert.
- Jede Tür in beide Richtungen durchlaufen. Geschlossene Türen halten auf, durch keine Wand kommt man nach innen. Das ist über die Lauf-Funktion gerechnet; mit Finger und Tastatur ist nur das Laufen vor den Schlachthäusern getestet.
- Flackern: Kamera 2 mm verschoben und Bilder verglichen. Es bleiben nur einzelne Stellen an Kanten und dicht vor der Kamera.
- Ansichtsseite auf iPad quer, Handy quer (Berührung) und PC: keine Konsolenfehler.
- Behoben: durchscheinende Mauerstücke im eigenen Schlachthaus, offene Bohlenfugen an der Hütte, flackernde Ecke am Anbau, Regler verdeckte die Laufzone.

## 5. Entscheidungen
- Der Kranbalken steht beim Schlachthaus Stadt neben der Tormitte, damit das Tor frei bleibt.
- Das Tor des Baustoffhandels ist immer offen (Einfahrt für Fahrzeuge). Das Schild hängt nur an der Halle.
- Der zweite Raum im Schlachthaus Stadt ist ein kleiner Verkaufsraum mit Theke.

## 6. Offene Punkte
- **Bildrate auf dem echten iPad und Handy ist nicht gemessen**, der Testbrowser taugt dafür nicht. Bitte dort einmal ansehen.
- Der Modus ohne echte Schatten (`A.schatten(false)`) ist eingebaut, aber nicht mit Bildern geprüft.
- Die Hüttenwände innen sind etwas streifiger als auf dem Foto, die Halle des Baustoffhandels ist tagsüber hinten recht dunkel.
- Braucht einen Browser mit `DecompressionStream` (iPadOS ab 16.4), wie schon `gras2.js`.
- Für den Einbau ins Revier: `testordner.sh` muss den Ordner `gebaeude/` mitnehmen.

## 7. Text für `CLAUDE.md` (Landkarte, bei „Revier (Test)“) – noch nicht eingetragen
> - `gebaeude/` – Gebäude-Modelle (Jagdhütte, Schuppen, Schlachthaus Stadt, eigenes Schlachthaus mit Baufortschritt, Baustoffhandel, Paletten), ein globaler Name `GEBAEUDE` in `gebaeude.js`. `daten/*.bin` und `texturen/*.jpg` sind **erzeugt** (`bau/*.py`, `bau/backen.c`) – nie von Hand ändern. Ansichtsseite `seite/` → `test/gebaeude/` (von Hand kopiert, nicht über `testordner.sh`). Prüfungen in `pruefung/`. Noch nicht im Spiel. Schnittstelle: `berichte/gebaeude-modelle.md`.

## 8. Vorschlag „Was ist neu“
Erst beim Einbau: „Neue Jagdhütte, ein Schlachthaus in der Stadt und ein Baustoffhandel. Dein eigenes Schlachthaus baust du Stück für Stück selbst.“
