# Revier 4: Gebäude einbauen und Nachbesserungen
Branch `feature/revier-4-gebaeude`. Alles gilt nur im Testordner unter `test/?revier=1`. Insel und echtes Spiel bleiben, wie sie sind.

**Rückweg:** `entwicklung` = `2e3eef0`, `main` = `83c01d5` (Stand mit der Prüfseite Wild-Haltung, vor Revier 4).

## 1. Was gebaut ist
**Nachbesserungen**
- Karte: eigene Grenze 1,5 breit mit hauchdünner Kontur, zu kaufende Flächen höchstens 1,3. Farben und Strichmuster wie vorher.
- Moor: Der Carry sinkt zuerst ein, dann der Truck, das Quad kommt am weitesten (Werte unten).
- Schilf: rund 109.000 m² in Gürteln und großen Flächen, höher als ein Mensch, grün im Sommer und golden im Spätherbst. Wege, Dämme und Wechsel sind frei. Auch auf der Karte zu sehen.
- Giebel der Hütte: echte Hirsch-Trophäe (Scan-Geweih, Eichenschild). Zählt nicht zu deinen Trophäen.

**Gebäude**
- Jagdhütte: ohne Ladebild durch die offene Tür. Schrank, Bett, Fernseher, Trophäenwand und Hintertür stehen an ihren Plätzen. Drinnen ist die Waffe weg, abends brennt Licht. Futter liegt im Futterlager neben dem Schuppen, die Fahrzeuge parken daneben.
- Metzger in Hollerbrück: vorfahren oder ein Stück tragen, „Wild abgeben“, Liste mit Wert, bestätigen, Geld sofort. Danach gibt es kostenlos Schlachtreste.
- Baustoffhandel in Hollerbrück: Baumaterial, Holz für Hochsitze, alle Baupläne. Gekauftes steht als Palette auf dem Hof.
- Eigenes Schlachthaus: bis zu drei, mit „Planen“ gesetzt, wächst mit jeder Fuhre. Eigene Haken und eigenes Kühlhaus je Haus.

![Karte vorher und nachher](bilder_revier4/karte_vorher_nachher.jpg)
![Moor vorher und nachher](bilder_revier4/moor_vorher_nachher.jpg)
![Hütte](bilder_revier4/huette.jpg)
![Metzger und Baustoffhandel](bilder_revier4/stadt.jpg)
![Eigenes Schlachthaus](bilder_revier4/schlachthaus.jpg)
![Fenster am Handy](bilder_revier4/fenster_handy.jpg)

## 2. Preise (`revier_preise.js`)
| Was | Preis |
|---|---|
| Metzger / Wildhändler / eigenes Schlachthaus | 75 % / 50 % / 100 % vom höchsten Ertrag |
| Bauplan Schlachthaus | 1.000 $ einmal für alle drei |
| Steine / Balken / Dachziegel | 100 / 50 / 50 $ je Paket, je 20 pro Haus = 4.000 $ |
| Holz für Hochsitze | 5 = 120 $, 10 = 220 $, 20 = 400 $ (wie vorher) |
| Pakete je Fahrt | Carry 12, Truck 9, Quad 5 |

## 3. Messwerte
| Moor neben dem Weg | ruhig | Vollgas | beladen |
|---|---|---|---|
| Carry vorher → nachher | 47 s / 100 m → 31 s / 64 m | 62 → 41 m | 36–40 → etwa 23 m |
| Truck vorher → nachher | 36 s / 66 m → 53 s / 97 m | 42 → 61 m | 22–24 → etwa 38 m |
| Quad vorher → nachher | 78 s / 190 m → 78 s / 188–202 m | 119 → 117–122 m | 72–83 → 68–83 m |

Fünf Läufe je Fahrzeug und Fahrweise. In der **Zeit** war die Reihenfolge immer Carry, Truck, Quad. Bei der **Strecke** gab es zwei Ausreißer, beide beladen und ruhig (einmal Carry 3 m, einmal Truck 5 m): Vermutlich setzt der Test das Fahrzeug dabei immer wieder um, bevor es anrollt; einzeln nachgestellt habe ich das nicht. 18 zusätzliche Läufe beladen mit Vollgas waren gleichmäßig (Carry 16–18 m, Truck 26–27 m).

| Last mit 24 Stück Wild | Revier 3 | jetzt | Grenze |
|---|---|---|---|
| Moor / Schilf | 212 Aufrufe, 2,02 Mio. Dreiecke | 168, 1,51 Mio. | 280, 2,8 Mio. |
| Hütte | 245, 1,15 Mio. | 225, 1,76 Mio. | 280, 2,8 Mio. |
| Metzger / Handel | – | 217, 1,78 Mio. / 201, 1,59 Mio. | 280, 2,8 Mio. |

Rechenzeit je Bild (alles zusammen, ohne Zeichnen, Truck mit Vollgas): Mitte 1–4 ms, Spitze 16,0 ms; alte Fassung ebenso 16,0 ms. In einem ersten Lauf im Schilf gab es ein einzelnes Bild mit 23,5 ms. In drei weiteren Läufen dort (596, 132 und 398 Bilder) kam es nicht wieder vor (höchstens 14,5 ms), die Ursache ist nicht geklärt. Die Insel zeichnet wie vorher (263–269 Aufrufe).

## 4. Prüfungen
- **Hütte:** alle fünf Gegenstände erreichbar und benutzbar. 120 Zufallswege: nie durch die Wand; 8- bis 10-mal nur an einer Wand gestoppt. Geweih gegen das Holz gerechnet: 0 Berührungen. Ort nach Schießstand und Schlafen richtig.
- **Neuer Spieler ohne Fahrzeug:** Ricke erlegt, Wildhändler 224 $, stimmt.
- **Metzger:** 18 Abgaben (3 Fahrzeuge × Rehbock, Keiler, Hirsch × guter und schlechter Treffer) und eine getragene, alle auf den Dollar 75 %.
- **Bauen:** Carry 5, Truck 7, Quad 12 Fahrten. Erstes Haus genau 5.000 $, jedes weitere 4.000 $. Viertes Haus abgelehnt, falsche Plätze mit Grund. An 6.000 Zufallsstellen kamen alle Gründe vor (Acker, Moor, Weg, Straße, Wasser, Grundstück, Bäume, zu steil, kein Fahrzeug kommt ans Tor, andere Bauten).
- **Neuladen:** leere Baustelle, halb fertig, fertig mit Wild am Haken, beladene Fahrzeuge, Material auf dem Hof: Daten vorher und nachher gleich.
- **Alter Stand:** Rehbock 419 $, Keiler 1.714 $ und Hirschteile 1.101 $ ausgezahlt, Fenster und Geld genau einmal. Holz, Ladung, Futter, Flächen, Hochsitz und Wild vollständig.
- **Hochsitz** (12 Holz) und **Kirrung** gehen. Laden: Quad 4, Carry 10, Truck 16.
- Handy 844×390, iPad 1180×820, Laptop mit Tasten: Fenster passen, keine Konsolenfehler. Am Laptop wurde der Weg in Teilstücken geprüft (Stufen, innen in alle Richtungen, Taste E am Bett), nicht in einem Zug.

**Dabei gefunden und behoben:** Mein Fenster hieß wie die Reviertafel; die Waffe blieb am Schießstand versteckt; das Tutorial wäre bei „Lodge betreten“ hängen geblieben; ein alter Hochsitz konnte auf dem Platz des Baustoffhandels stehen.

## 5. Feste Plätze neben der Hütte und wie sie ersetzt sind
| Datei | was fest war | jetzt im Revier |
|---|---|---|
| `wildkammer.js` | `WK_HAUS`, `WK_FOOT`, `wkDoorW` | abgeschaltet; `WK.hooks` und `WK.lager` zeigen auf das nächste eigene Haus (`revier_handel.js`) |
| `bauen.js` | `PAL`, `palW` | Verkauf beim Handel; die alte Palette bleibt, solange dort Holz liegt |
| `kirrung.js` | `K.palette`, `K.lager`, `K.plaetze` | neue Werte am Schuppen, vorhandenes Futter zieht um |
| `island.js`, `islandforest.js` | `lodgeFoot`, `lodgeFootW` | ersetzt durch die Grundrisse der neuen Gebäude |
| `vehicle.js` | `FZ_PARK` | Parkplätze neben dem Futterlager |
| `revier_karte.js`, `revier_welt.js`, `revier_daten.js` | Dächer, Plätze | aus `REVIER.HAUS`, Höfe eben |

## 6. Technik
- Neu: `revier_schilf.js`, `revier_haus.js` (`REVIER.HAUS`), `revier_handel.js` (`REVIER.HANDEL`), Prüfungen in `werkzeuge/browsertests/revier4/`.
- Geändert: die übrigen `revier_*.js`, `gebaeude/bau/huette.py` mit neu erzeugten Hütten-Daten, `testordner.sh` (nimmt `gebaeude/` ohne `bau/`, `pruefung/`, `seite/` mit).
- Anschlüsse in `js/`: `aktionen.js` (`window.REVIER_AKT`), `bauen.js` (Text für Material, Steilheit je Bau, drei Ausfuhren), `island.js` und `islandforest.js` (je ein `const` → `let`). Ohne Revier ändert sich nichts.
- Neue globale Namen: `GEBAEUDE`, `window.REVIER_AKT`, beide nur im Testordner.
- Spielstand: nur Feld `revier.h` (`plan, holz, mat, lad, reste, haus, zettel, next`), darf fehlen. `SAVE_V` und `SAVE_MIGR` unverändert.

## 7. Entscheidungen
- Steht ein alter Hochsitz auf dem Platz des Baustoffhandels, zieht der Handel an dieselbe Straße ein Stück weiter. Der Hochsitz bleibt.
- Auf dem Hof des Handels ist Platz für 60 Pakete je Art und 40 Holz.
- Sehr große Hirsche hängen im eigenen Schlachthaus etwas kleiner, damit sie nicht auf dem Boden liegen.
- Abreißen geht auch nicht, solange noch Teile im Kühlhaus liegen.

## 8. Offene Punkte
- Auf einem echten iPad noch nicht gemessen, nur im Testbrowser.
- Am Handy muss man im Fenster „Baumaterial“ für „Voll laden“ ein kleines Stück wischen.
- Vor der Veranda gibt es zusätzlich den Knopf „Jagdhütte betreten“ als Abkürzung.

## 9. Vorschlag „Was ist neu“
„Neue Jagdhütte zum Hineingehen, ein Metzger und ein Baustoffhandel in Hollerbrück. Dein eigenes Schlachthaus baust du Fuhre für Fuhre selbst. Im Moor steht jetzt richtig viel Schilf.“
