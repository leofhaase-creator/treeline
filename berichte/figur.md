# Spielfigur und Kleidung (Testseite, noch nicht im Spiel)

Testseite: `test/figur/` · Branch `feature/figur` · Kein Einbau, keine Änderung an `js/`, `index.html`, `shop.html`, Spielständen.

## Noten je Prüfrunde
Maßstab: `werkzeuge/testordner/figur/massstab.md` (vor dem Bauen geschrieben, nicht geändert). Je Runde ein neuer, getrennter Prüfer.

| Runde | Stand | Körper | Gesicht, Hände | Stoffe | Bewegung | Eigene Sicht | Bedienung | Harte Grenzen durchgefallen |
|---|---|---|---|---|---|---|---|---|
| 1 | c5d7925 | 5 | 4 | 4 | 4 | 4 | 5 | Marke am Quad, Hose durch Stiefel, Konsolenfehler beim Antippen |
| 2 | 1847ced | 5 | 4 | 5 | 4 | 4 | 6 | Emblem am Kühler, Hose durch Jacke in der Hocke |
| 3 | fe98e8a | 5 | 4 | 5 | 4 | 5 | 7 | Hose durch Jacke (Hocke, seitlich) und am Stiefelschaft |
| 4 | 00c6e09 | 5 | 5 | 5 | 5 | 5 | 7 | Haare durch Mützen, Winterhandschuh durch den Ärmelrand |

**Ziel nicht erreicht:** Keine Note ist bei 8. Die Schleife endete nach vier Runden. Bester Stand ist der letzte. In Runde 4 fiel „Nichts ragt durch“ durch. Danach habe ich die zwei Stellen und das Fernglas ohne Gurt nachgebessert (0bc7a2b). Geprüft habe nur ich, kein Prüfer: Haare mit Woll- und Schirmmütze (alle Haare, Mann und Frau, hinten und Seite) und Winterhandschuh mit Wollpullover (Stehen, Laufen, Hocken) zeigten kein Durchragen mehr. Andere Mischungen und Bewegungen sind damit nicht geprüft.

## Bilder
![Umziehen, Gesicht, Eigene Sicht](figur_bilder/figur.jpg)
![Hocke, Anschlag, Quad](figur_bilder/bewegung.jpg)

## Messwerte (`werkzeuge/testordner/figur/pruefung/messen.js`)
| Messung | Ergebnis | Grenze |
|---|---|---|
| Dreiecke, schwerste Kombination (nah / mittel / fern) | 37.635 / 9.281 / 1.614 | 45.000 / 12.000 / 2.000 |
| Zeichenaufrufe der Figur nah (ohne / mit Schatten) | 4 / 7 | 8 |
| Dateien `test/figur/` | 5,7 MB | 10 MB |
| Dazu vorhandenes Quad und Gewehr aus `models/` | zusammen rund 11 MB | zählt nicht zur Figur, hier genannt |
| Figur rechnen je Bild, Prozessor 4-fach gebremst | unter 1 ms | |
| Knöpfe in 1180×820, 844×390, 1920×1080 | mindestens 44 Punkte, keine Überlappung | |
| Auswahl nach Neuladen | bleibt | |
| Konsolenfehler, fehlende Dateien | keine | |
| Fußrutschen eben (Mitte / größtes) | 0–2 mm / 14 mm | |
| Fußrutschen am 33°-Hang | 0–3 mm / 33 mm (Laufen) | |

Online geprüft (https://leofhaase-creator.github.io/treeline/test/figur/) in 1180×820 und 844×390: alle vier Ansichten öffnen, keine Fehler.

Das Fußrutschen oben zählt nur die Zeit, in der der Knöchel unten steht. Abrollen und Abdrücken fehlen darin: Prüfer 3 maß rund 5 cm Rutschen der Sohle beim Abdrücken, Prüfer 4 bis 4,6 cm Versatz je Bild (teils Abrollen).

Die Bildrate auf echtem iPad oder Handy und im Stromsparmodus ist **nicht geprüft** (hier nur Grafik in Software).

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
Aus Runde 4, nicht behoben:
- Körper wirkt noch puppenhaft: runde, breite Schultern, Einschnitt am Ärmelansatz, Jacke liegt in der Hocke eng am Gesäß.
- Haare sehen aus wie ein Helm, lange Haare wie Platten mit Stufe. Finger kurz und dick.
- Regenjacke und Regenhose wirken wie Latex, fast ohne Falten.
- Laufen stampft (Becken bewegt sich 15 cm); bei manchen Übergängen sind beide Füße kurz in der Luft (bis 20 cm, Schleichen → Laufen).
- Anschlag: ein Finger geht durch den Schaft, Auge sitzt neben dem Zielfernrohr. Handy: Finger decken eine Bildschirmecke.
- Eigene Sicht: Beim Startblick sieht man nur die Stiefel, die Brust erst ganz unten; in der Hocke fast nur Hände.
- Die Stiefelspitze steckt am Quad im Rahmen.
- Anschlag: Abzugfinger ist verbogen.
- Eigene Sicht: schwarze Zackenlinien an den Taschen. Das getragene Fernglas ist dort absichtlich ausgeblendet, weil es sonst die Beine verdeckt.
- Handschuhbund zeigt eine zackige Naht, der Wollmützenrand ist hinten zackig, unter der Schirmmütze sind an den Schläfen kahle Stellen.
- Handy quer: Beim Umziehen liegt der Hut hinter der oberen Knopfleiste.

Nächster sinnvoller Schritt wäre ein fertiges, von Hand modelliertes Menschen- und Kleidungsmodell mit CC0-Lizenz. Die rechnerisch erzeugte Kleidung und Haare sind die Grenze dieses Ansatzes.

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
Nach `main` kam nur der neue Ordner `test/figur/`. Zurück: diesen einen Commit auf `main` mit `git revert` zurücknehmen. Stand von `main` davor: `46424c8`.
