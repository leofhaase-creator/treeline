# Wild-Haltung: liegen und hängen (22.12.2026)

Branch `feature/wild-haltung`, Pull Request nach `entwicklung`. Nur neue Dateien, im Spiel ist noch nichts eingebaut.
Ansehen: https://leofhaase-creator.github.io/treeline/test/haltung/
**Rückweg:** `entwicklung` vorher `ad040b5`, `main` vorher `b875e91`. Zurück geht es auch, indem man nur den Ordner `test/haltung/` löscht.

## Was gebaut wurde
- **Liegen:** fünf Haltungen für alle 12 Wildarten: flach auf der Seite, Läufe lang mit krummem Rücken, Haupt zurückgelegt, zusammengebrochen, dazu die Streckenlage auf der rechten Seite. Jedes Stück legt sich auf den Boden, auch am Hang. Das Geweih wird beim Auflegen mitgerechnet.
- **Zufall mit Gedächtnis:** Haltung, Seite und kleine Unterschiede kommen aus der Nummer des Stücks. Gleiche Nummer und gleicher Ort = gleiche Haltung nach dem Neuladen.
- **Umfallen:** aus dem Stehen in etwa 1,0 s, aus der Flucht in etwa 0,8 s. Erst knicken die Läufe ein, dann kippt der Rumpf, zuletzt sinkt das Haupt.
- **Hängen:** Spreizhaken hinter der Sehne am Sprunggelenk, Schwerpunkt genau unter dem Haken, Pendeln für 4,6 s.
- **Drei Zustände:** mit Decke, aufgebrochen, aus der Decke geschlagen.
- **Prüfseite** mit allen gewünschten Knöpfen und Reglern, im Modell „Schlachthaus Stadt“ (nur geladen, nicht verändert).

Es werden nur Knochen gedreht. Modelle, Fell-Dateien und Geweihe bleiben, wie sie sind. Für den Bauchschnitt bekommt das Fell-Material des einzelnen Stücks einen Zusatz.

## Was von den Fotos übernommen ist
| Foto | Übernommen |
|---|---|
| IMG_4345 (Rotwild im Schnee) | krummer Rücken, Hinterläufe lang nach hinten, Vorderläufe fast gestreckt, Hals zum Rücken → „Läufe lang, Rücken krumm“ |
| IMG_4239 (Rotwild auf der Wiese) | Hals und Haupt zur Rückenseite gelegt, ein Vorderlauf nach vorn → „Haupt zurückgelegt“ |
| IMG_3794 (Damwild auf dem Acker) | flach auf der Seite, runder Rücken, lockere Läufe, Hals nach vorn → „Flach auf der Seite“ |
| IMG_5479 (Rotwild im Schlachthaus) | Hinterläufe fast senkrecht, Vorderläufe schräg zur Bauchseite, Hals etwas zum Rücken, Haupt nach unten, Wedel steht ab |

Unterschied zum Foto IMG_5479: Dort hängen die Hinterläufe eng zusammen, hier etwas gespreizt, weil der Auftrag einen Spreizhaken nennt. „Zusammengebrochen“ und die Streckenlage haben kein Foto als Vorbild.

## Vorher (so ist es jetzt im Spiel)
- **Umfallen:** `knockDown` (`js/animals.js:320`) und die Schleife ab `js/animals.js:386` kippen das ganze Stück in etwa 1 s um 90 Grad. Die Läufe bekommen feste Winkel, die Höhe ist ein fester Wert. Haupt und Läufe treffen den Boden deshalb nur zufällig, der Hang wird nicht beachtet.
- **Haken:** `wkModel(it,'haken')` (`js/wildkammer.js:243`) stellt die Steh-Haltung senkrecht.

## Vorher und nachher je Wildart
**Rehbock**  
![Rehbock](bilder_haltung/rehbock.jpg)

**Ricke**  
![Ricke](bilder_haltung/ricke.jpg)

**Kitz**  
![Kitz](bilder_haltung/kitz.jpg)

**Rothirsch**  
![Rothirsch](bilder_haltung/hirsch.jpg)

**Alttier**  
![Alttier](bilder_haltung/alttier.jpg)

**Kalb**  
![Kalb](bilder_haltung/kalb.jpg)

**Damhirsch**  
![Damhirsch](bilder_haltung/damhirsch.jpg)

**Damtier**  
![Damtier](bilder_haltung/damtier.jpg)

**Keiler**  
![Keiler](bilder_haltung/keiler.jpg)

**Bache**  
![Bache](bilder_haltung/bache.jpg)

**Frischling**  
![Frischling](bilder_haltung/frischling.jpg)

**Fuchs**  
![Fuchs](bilder_haltung/fuchs.jpg)

## Schnittstelle (ein globaler Name: `HALTUNG`)
Laden nach `glbassets.js` und `anatomie.js`, in dieser Reihenfolge: `haltung.js`, `haltung_haken.js`, `haltung_zustand.js`.

| Aufruf | Wirkung |
|---|---|
| `HALTUNG.liegen(tier, nummer, boden, opt)` | legt das Stück hin. `boden` = Funktion (x,z)→Höhe, Zahl oder leer (dann `heightAt`). `opt.lage` = Name oder Nummer (`'strecke'`), `opt.ort` = {x,z}, `opt.ry` |
| `HALTUNG.fallen(tier, nummer, von, opt)` | `von` = `'stehen'` oder `'flucht'`, `opt.v` = Tempo, `opt.fertig` = Funktion am Ende |
| `HALTUNG.tick(dt)` | einmal je Bild; bewegt nur, was gerade fällt oder pendelt |
| `HALTUNG.haengen(tier, nummer, {x,y,z,ry}, opt)` | hängt auf, Punkt = Öse des Spreizhakens. `opt.schwung` pendelt gleich |
| `HALTUNG.anstossen(tier, kraft)` | pendelt kurz |
| `HALTUNG.zustand(tier, 'decke' / 'auf' / 'ohne')` | Aussehen |
| `HALTUNG.nachLook(tier)` | nach `wkLook` aufrufen (siehe unten) |
| `HALTUNG.masse(art)` | Platzbedarf in Metern. Überläufer, Damschmaltier, Damkalb und Schmalwild nehmen die Werte der nächstgrößeren Art |
| `HALTUNG.geweihNeu(tier, boden)` | wenn das Geweih erst nach dem Hinlegen geladen wurde: legt das Haupt neu auf |

**Zum Speichern** reichen `tier.haltung.nummer`, `.ort` und `.ry`. Achtung: `tier.g.position` ist nach dem Hinlegen ein anderer Punkt als `ort`.
**Ruhe:** Liegt oder hängt ein Stück, wird sein Skelett nicht mehr gerechnet. Wird es als Ganzes bewegt (Fahrzeug), geht es richtig mit. Wer danach selbst Knochen dreht, ruft vorher `HALTUNG.wach(tier)`.

## Platzbedarf
„Haken ab“ = kleinste Höhe der Öse über dem Boden, „Abstand“ = von Haken zu Haken bei gleicher Blickrichtung. „Über Haken“ = so weit ragen die Hinterläufe nach oben. Alles in Metern, gemessen an vielen Stücken bis zur stärksten Stufe.

| Wildart | liegend lang × breit | unter Haken | über Haken | Haken ab | Abstand | nach vorn/hinten |
|---|---|---|---|---|---|---|
| Rehbock | 1,50 × 0,95 | 1,46 | 0,22 | 1,56 | 0,57 | 0,54 |
| Ricke | 1,36 × 0,93 | 1,41 | 0,21 | 1,51 | 0,53 | 0,52 |
| Kitz | 0,93 × 0,60 | 0,96 | 0,12 | 1,06 | 0,40 | 0,37 |
| Rothirsch | 2,61 × 2,18 | 2,60 | 0,42 | 2,70 | 1,70 | 1,25 |
| Alttier | 2,28 × 1,48 | 2,23 | 0,34 | 2,33 | 0,76 | 0,78 |
| Kalb | 1,55 × 1,02 | 1,55 | 0,24 | 1,65 | 0,55 | 0,57 |
| Damhirsch | 2,06 × 1,48 | 2,03 | 0,31 | 2,13 | 0,99 | 0,99 |
| Damtier | 1,64 × 1,11 | 1,68 | 0,25 | 1,78 | 0,60 | 0,60 |
| Keiler | 1,99 × 1,06 | 2,03 | 0,16 | 2,13 | 0,69 | 0,70 |
| Bache | 1,66 × 0,92 | 1,78 | 0,14 | 1,88 | 0,63 | 0,63 |
| Frischling | 0,90 × 0,48 | 0,97 | 0,04 | 1,07 | 0,41 | 0,35 |
| Fuchs | 0,80 × 0,47 | 0,69 | 0,04 | 0,79 | 0,36 | 0,36 |

- **Schlachthaus Stadt** (Haken 2,45 m über dem Boden, 1,10 m Abstand): passt für alles außer dem Rothirsch. Der hängt auf der Prüfseite direkt unter der Rohrbahn, mit 1,75 m Abstand und 35 Grad gedreht, damit die Hinterläufe an der Bahn vorbeigehen.
- **Eigenes Schlachthaus** (Bahn etwa 2,3 m hoch, 0,95 m Abstand): zu niedrig für Rothirsch und Alttier, sehr knapp für Damhirsch und Keiler. Die Bahn müsste höher.
- **Jetzige Wildkammer** (Haken 2,52 m, Decke 2,87 m, Abstand 1,35 m): zu niedrig für den Rothirsch, beim Alttier reichen die Hinterläufe fast an die Decke.

## Muskel- und Knochenteile aus `wkLook`
Sie folgen der neuen Haltung **nicht**: Jedes Teil hängt starr an einem Knochen, bei gestreckten Hinterläufen klaffen Lücken. **Gelöst:** `haltung_zustand.js` baut das Wildbret aus der Hautform neu, mit denselben Namen der Teilstücke. `wkLook` kann sie weiter verstecken und färben. Danach muss einmal `HALTUNG.nachLook(tier)` laufen, sonst fehlen Fleischfarbe und Verformung. Knochen sind erst zu sehen, wenn ein Teilstück ausgelöst ist. Der erste Aufbau je Wildart dauerte im Testbrowser 0,3 bis 0,5 s, danach ist er fertig gemerkt.

## Stellen für den Einbau (noch nicht gemacht)
1. **Umfallen:** `knockDown` (`animals.js:320`, dazu `health.js:34`, `player.js:404`, `storytut.js:178`) ruft `HALTUNG.fallen`. Die Schleife ab `animals.js:386` überspringt Stücke mit `a.haltung`.
2. **Skelett:** `glbUpdateAll`/`glbPose` (`glbassets.js:265`) müssen Stücke mit `a.haltung` überspringen, sonst setzen sie die Knochen in jedem Bild zurück.
3. **Schleife:** `HALTUNG.tick(dt)` einmal in `loop()` (`ui.js`).
4. **Abgelegtes Wild:** `wkSpawnField` (`wildkammer.js:210`) ruft `HALTUNG.liegen` mit gespeichertem Ort. Rothirsch-Geweihe kommen im Spiel etwas später dazu (`htAttach`), danach `HALTUNG.geweihNeu` aufrufen.
5. **Haken:** `wkHooksBuild` (`wildkammer.js:358`): `haengen`, dann `wkLook`, dann `nachLook`. Die Rechnung mit `wkBox` entfällt.
6. **Quad, Carry, Truck:** `wkQuadLook` (`:220`) und `wkFzLook` (`:236`) nehmen jetzt `wkModel(it,'quer')`. Dort `liegen(tier, nummer, Höhe der Ladefläche, {lage:'strecke'})`. Auf dem Gepäckträger des Quads ragen Läufe und Haupt über; dafür wäre eine eigene Haltung besser.
7. **Tragen:** Beim Tragen wird bisher kein Modell gezeigt, dort ist nichts zu ändern.

## Prüfung (Testbrowser, `werkzeuge/testordner/haltung/pruefung/pruefen.js`)
- **Auflage:** 12 Arten × 5 Haltungen × 3 Stücke, eben und bei 15 Grad, alle Hautpunkte: tiefster Punkt 1,7 cm im Boden, Rumpf höchstens 0,1 cm und Haupt höchstens 0,5 cm darüber.
- **Umfallen:** 0,79 bis 1,05 s, keine Sprünge, die Endlage ist nach dem Neuladen gleich.
- **4 Stücke nebeneinander:** engster Abstand 19 cm, auch beim Pendeln. Keine Berührung mit Boden, Wand oder Tisch.
- **Ruhe:** Die Seite zeichnet nichts, solange sich nichts ändert.
- **Bedienung:** 1180×820 und 844×390, Finger, zwei Finger und Maus; Knöpfe mindestens 44 Punkte, nichts überlappt, keine Konsolenfehler.
- **Bilder:** zwei Runden. Runde 1 brachte unter anderem: Läufe im Boden, geknickte Fuchspfoten, Wedel nach oben. Runde 2: fehlender Bauchschnitt bei Reh- und Damwild, Lunte beim Umfallen im Boden, Falte am Halsansatz.
- **Eigene Durchsicht des Codes:** 9 Fehler gefunden und behoben (z. B. Stück wanderte bei erneutem Hinlegen, spät geladenes Geweih, verdorbenes Wildbret sah frisch aus). Dafür gibt es jetzt eigene Prüfungen.
- **Nicht geprüft:** echtes iPad und echtes Handy, Safari, Einbau im Spiel. `wkLook` wurde mit einer Abschrift geprüft, nicht mit der laufenden Wildkammer.

## Entscheidungen und offene Punkte
- Commits nicht je Wildart: Ein Rechenweg gilt für alle 12 Arten, deshalb ein Commit je Baustein.
- Sauen haben im Modell einen kurzen, steifen Hals. Ihre Haltungen unterscheiden sich weniger, der Hals liegt bis zu 9 cm hohl (das Haupt liegt auf).
- Bei „Zusammengebrochen“ liegt auch beim Rotwild der Hals teils bis 9 cm über dem Boden.
- Beim Umfallen taucht das Geweih starker Hirsche für einen Augenblick bis 4 cm in den Boden. Am Hang (15 Grad) sinken einzelne Stellen während des Umfallens kurz bis 6 cm ein. Am Ende liegt alles sauber.
- Fuchs aus der Decke geschlagen: Der Ansatz der Lunte ist etwas ausgefranst. Im Spiel wird der Fuchs bisher nicht zerwirkt.

## Für CLAUDE.md (Landkarte, noch nicht eingetragen)
- **Wild-Haltung (Test):** `werkzeuge/testordner/haltung/` – `haltung.js` (liegen, umfallen, Ruhe), `haltung_haken.js` (Spreizhaken, pendeln, `masse`), `haltung_zustand.js` (aufgebrochen, Wildbret) – `HALTUNG`; `seite/` = Prüfseite, von Hand nach `test/haltung/` kopiert (`testordner.sh` fasst den Ordner nicht an); `pruefung/pruefen.js`.

**Neue Dateien:** die oben genannten, dieser Bericht, `berichte/bilder_haltung/`. **Geänderte Dateien:** keine.
**Neue globale Namen:** `HALTUNG`; nur auf der Prüfseite `SEITE`, `VORHER`.
**Neue Spielstand-Felder:** keine. Beim Einbau: Stücke in der Wildkammer haben schon eine Nummer (`it.id`), beim Schuss gibt es sie noch nicht. Vorschlag: beim Schuss eine Nummer vergeben und als `haltNr` mitspeichern (optional, fehlt = `it.id`).
**Vorschlag „Was ist neu“:** „Erlegtes Wild liegt jetzt natürlich im Gelände und hängt in der Wildkammer richtig am Haken.“
