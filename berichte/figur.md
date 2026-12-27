# Spielfigur und Kleidung (Testseite, noch nicht im Spiel)

Testseite: `test/figur/` · Branch `feature/figur` · Kein Einbau, keine Änderung an `js/`, `index.html`, `shop.html`, Spielständen.

## Noten je Prüfrunde
Maßstab: `werkzeuge/testordner/figur/massstab.md` (vor dem Bauen geschrieben, nicht geändert). Je Runde ein neuer, getrennter Prüfer.

| Runde | Stand | Körper | Gesicht, Hände | Stoffe | Bewegung | Eigene Sicht | Bedienung | Harte Grenzen durchgefallen |
|---|---|---|---|---|---|---|---|---|
| 1 | c5d7925 | 5 | 4 | 4 | 4 | 4 | 5 | Marke am Quad, Hose durch Stiefel, Konsolenfehler beim Antippen |
| 2 | 1847ced | 5 | 4 | 5 | 4 | 4 | 6 | Emblem am Kühler, Hose durch Jacke in der Hocke |
| 3 | fe98e8a | 5 | 4 | 5 | 4 | 5 | 7 | Hose durch Jacke (Hocke, seitlich) und am Stiefelschaft |
RUNDEN_REST

## Bilder
![Umziehen, Gesicht, Eigene Sicht](figur_bilder/figur.jpg)
![Hocke, Anschlag, Quad](figur_bilder/bewegung.jpg)

## Messwerte (`werkzeuge/testordner/figur/pruefung/messen.js`)
MESSWERTE

## Was drin ist
- Körper mit 57 Knochen, Mann 1,80 m und Frau 1,69 m, je drei Gesichter, Hauttöne, Haare, Bart beim Mann, Blinzeln, fünf bewegliche Finger.
- Kopf, 6 Jacken, 5 Hosen, Handschuhe, 3 Paar Stiefel, Rucksack, Fernglas; fünf fertige Sätze; Balken Tarnung und Leise (alle Werte in `test/figur/werte.js`, 50 = wie bisher).
- 13 Bewegungen plus „Gewehr bereit“ für die Eigene Sicht; vier Ansichten; „So sieht dich das Wild“.
- Schnittstelle: globaler Name `FIGUR` mit `bauen`, `anziehen`, `bewegung`, `werte`. Haltung „handy“ mit Platzhalter ist vorbereitet.

## Quellen und Lizenzen
- Grundkörper, Formziele und Gewichte: MakeHuman (https://github.com/makehumancommunity/makehuman), Daten unter **CC0** (`LICENSE.md` Abschnitt C, `LICENSE.ASSETS.md`; Skelett `default.mhskel` und `default_weights.mhw` CC0). Kein Programmcode von MakeHuman (AGPL) übernommen.
- Kleidung, Haare, Stoffe, Hütte, Landschaft: selbst erzeugt. Gesichter erfunden.
- Gewehr und Quad: vorhandene Modelle aus `models/`. Auf dem Quad stand Herstellerschrift; die Testseite übermalt sie beim Laden, das Modell ist unverändert.
- Verkleinern der Netze: meshoptimizer (MIT), nur beim Bauen.

## Offene Mängel
MAENGEL

## Für den Einbau ins Spiel nötig
- Dateien: `werte.js`, `stoff.js`, `bewegen.js`, `figur.js`, `daten/`. `welt.js` und `seite.js` sind nur Testseite.
- `FIGUR.objekt` in die Szene hängen, `FIGUR.update(dt, kamera)` je Bild rufen.
- Arme: Knochennamen wie in `models/arms.json`; Unterarm 0,4 bis 0,5 cm kürzer als dort, beim Umstellen die Griffe prüfen.
- Gewehrgriffe: `daten/griffe.json` neu erzeugen (`bau/griffe.js`), wenn neue Waffen dazukommen.
- Spielstand: optionales neues Feld `figur` (Auswahl wie `FIGUR.auswahl`), fehlt = Standard. Die Testseite nutzt nur den Geräteschlüssel `figur-auswahl`.
- Werte Tarnung/Leise an die Wildsinne anschließen (50 = heutiges Verhalten).
- Das vorhandene Quad-Modell trägt Herstellerschrift in der Textur; im Spiel prüfen.
- Vorschlag „Was ist neu“: „Dein Jäger hat jetzt einen Körper und einen Kleiderschrank.“
- Vorschlag Landkarte (CLAUDE.md wurde nicht geändert): „Spielfigur und Kleidung: `test/figur/`, Bauskripte `werkzeuge/testordner/figur/`.“

## Entscheidungen
- MakeHuman-Grundkörper (CC0) statt Eigenbau, weil Proportionen und Gesicht so deutlich natürlicher sind.
- Armlängen an die vorhandenen Arme angeglichen, deshalb ist der Unterarm eher lang.

## Rückweg
RUECKWEG
