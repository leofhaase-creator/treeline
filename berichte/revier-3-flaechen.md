# Bericht: Revier 3 – Gutsfelder, Moorfelder, Karte, Preise (Testordner)

- Branch `feature/revier-3-flaechen`, Pull Request nach `entwicklung`.
- **Rückweg:** `entwicklung` = `3990b8f`, `main` = `d90d5a6` (Stand vor diesem Auftrag).
- Der Hauptordner von `main` (echtes Spiel) ist unverändert. `SAVE_V` und `SAVE_MIGR` sind unverändert.
- Testen: https://leofhaase-creator.github.io/treeline/test/?revier=1

## 1. Karte
Kleine Karte, große Karte und Reviertafel zeichnen jetzt mit derselben Funktion (`linien()`).

| Linie | Aussehen |
|---|---|
| Weg | dünn, hell sandfarben (Pirschpfad gepunktet) |
| Landstraße | etwas breiter, hellgrau |
| Deine Grenze | breit, orange, dunkle Kontur, durchgezogen |
| Zu kaufen | gelb, lange Striche |
| Noch nicht zu kaufen | grau, kurze Striche |
| Zwischen zwei eigenen Flächen | nur eine feine Linie |

![Vorher und nachher](bilder_revier3/karte_vorher_nachher.jpg)
![Ohne Farbe](bilder_revier3/karte_grau.jpg)
![Kleine Karte](bilder_revier3/kleine_karte_vorher_nachher.jpg)

(Leere Kacheln im Vorher-Bild: der Testbrowser hatte die Karte noch nicht fertig gezeichnet.)

## 2. Zwei neue Flächen
| Fläche | Größe | Preis | Abstand zum Kartenrand | Grenzt an |
|---|---|---|---|---|
| Gutsfelder | 26,5 ha | 35.000 $ | 294 m | Waldstück, Stadtrand, Rotwild-Wald |
| Moorfelder | 25,1 ha | 28.000 $ | 435 m | Waldstück, Feldflur, Moor, Rotwild-Wald |

- Bis zum Rand der gezeichneten Landschaft (gepunktete Linie) sind es mindestens 87 m und 69 m fremdes Land.
- Jede neue Grenze mit 200 Zufallspunkten geprüft: 0 falsch. Die fünf alten Flächen, Felder, Wege, Wälder und der Ort sind Punkt für Punkt gleich geblieben.
- Reviertafel: eine Zeile je Fläche mit eigenem Kaufknopf, Antippen (auch auf der Karte) klappt die Beschreibung auf. Knöpfe mindestens 44 Punkte hoch.
- Schild „Hier entsteht später deine Jagdlodge“ steht nach dem Kauf der Gutsfelder. Auf dem Grundstück ist kein Hochsitz erlaubt.
- Hochsitz auf den sechs Feldern: 240 von 240 Versuchen auf dem Acker abgelehnt, am Feldrand überall möglich.
- Mit dem Truck auf den Wegen in beide Flächen gefahren: kein Feldschaden.

![Reviertafel](bilder_revier3/tafel.jpg)
![Reviertafel Handy](bilder_revier3/tafel_handy.jpg)
![Schild und Bauer](bilder_revier3/schild_bauer.jpg)

## 3. Wild
Bestand 274 statt 228 Stück (+20 %), höchstens 24 zugleich sichtbar. In alten Ständen kommen einmalig 46 Stück dazu (20 Damwild, 15 Reh, 7 Sauen, 4 Füchse), alle vorhandenen bleiben.

Stücke nach Heimat (Mittel aus 3 neuen Ständen; die Sauen aus einem späteren Lauf mit der endgültigen Verteilung):

| | Mai | August | Oktober |
|---|---|---|---|
| Gutsfelder: Damwild / Reh / Sauen / Fuchs | 19 / 7 / 6 / 1 | 20 / 7 / 7 / 1 | 20 / 7 / 4 / 1 |
| Moorfelder: Reh / Sauen / Fuchs | 13 / 0 / 3 | 13 / 8 / 3 | 8 / 0 / 3 |
| Moor: Sauen | 45 | 34 | 47 |

**Zug der Sauen (August, eine Nacht):** 18 Uhr los, ab 22 Uhr 25–29 Sauen im Mais des Südwestfelds, um 4 Uhr sind die Zieher zurück im Moor. Juni: rund 20 Stück. Januar: nur 4–6. Unterwegs höchstens 1,5 m neben dem Wechsel. Die drei Wechsel sind als schmaler Pfad am Boden und auf der nahen Karte zu sehen. Wer die Sauen stört, treibt sie zurück ins Moor.

**Damwild:** Die starken Schaufler stehen bevorzugt auf den Gutsfeldern. Im Oktober und November sind abends 85 % der dortigen Gruppen auf der stillen Wiese, im Mai und August so gut wie keine. Fünfmal hingegangen, jedes Mal war Damwild da. Es taucht nie direkt vor den Augen auf, deshalb dauert es einige Sekunden.

![Brunftwiese](bilder_revier3/brunft.jpg)

## 4. Preise
Alle Revier-Preise stehen in `werkzeuge/testordner/revier/revier_preise.js`.

| | vorher | jetzt | im Test abgebucht |
|---|---|---|---|
| Feldflur / Stadtrand / Moor / Rotwild-Wald | teurer | 25.000 / 28.000 / 32.000 / 42.000 | gleich |
| Moorfelder / Gutsfelder | – | 28.000 / 35.000 | gleich |
| Truck (Insel und Revier) | 50.000 | 40.000 | 40.000 |
| Quad / Carry / Winde | 20.000 / 30.000 / 2.500 | gleich | gleich |
| Wildhändler | 45 % | 50 % | Rehbock 249 von 498, Keiler 804 von 1608, Hirsch 923 von 1846, Damhirsch 541 von 1082 |

- Auch der Text in der alten Neuigkeit zu den Fahrzeugen (`login.js`) nennt jetzt 40.000 $.
- Truck-Preis und Wildhändler stehen in `js/` und `shop.html`. Sie gelten im echten Spiel erst mit dem nächsten Release.
- Hinweis: Der Wildhändler zahlt damit genauso viel wie „in der Decke“ im Schlachthaus (50 %).

## 5. Moor
Tempo neben dem Weg und Strecke bis zum Festfahren:

| Fahrzeug | Tempo vorher → jetzt | ruhige Fahrt | Vollgas | beladen |
|---|---|---|---|---|
| Quad | 6,8 → 13,8 km/h | 175 → 202 m | 115 → 119 m | 74 → 84 m |
| Carry | 5,7 → 11,7 km/h | 84 → 95 m | 56 → 62 m | 33 → 37 m |
| Truck | 5,4 → 9,9 km/h | 56 → 66 m | 38 → 42 m | 22 → 24 m |

**Bauer:** „Der Bauer kommt … 30 s“ mit Balken, man bewegt sich frei. Bezahlt wird erst bei der Ankunft.
- Speichern und Laden in der Wartezeit: Restzeit, Geld und Fahrzeug bleiben erhalten.
- Zu wenig Geld (120 $): 120 $ bezahlt, 380 $ Schuld.
- Wer weiter als 25 m weg ist, bleibt, wo er ist. Wer das Fahrzeug selbst befreit, zahlt nichts.
- Die Uhr springt nicht mehr 30 Minuten vor.

## 6. Alte Stände und Messwerte
Stand aus der alten Fassung (Feldflur, Moor, 43.210 $, 333 $ Schuld, 76 m² Reifenspur, zwei Hochsitze, Winde, benannter Rehbock) geladen: alles da, 228 alte Stücke vollständig, 46 neue. Nach erneutem Laden bleibt es bei 274.

| Ort (24 Stück Wild, August) | Aufrufe alt → neu | Dreiecke alt → neu |
|---|---|---|
| Westfeld | 143 → 143 | 1,61 → 1,61 Mio. |
| Moorfelder | 237 → 238 | 1,69 → 1,69 Mio. |
| Am Wechsel | 280 → 281 | 1,75 → 1,76 Mio. |
| Hütte | 244 → 245 | 1,15 → 1,15 Mio. |
| Moor | 212 → 212 | 2,02 → 2,02 Mio. |

Rechenzeit je Bild (ohne Zeichnen, einzeln gemessen, Truck mit Höchsttempo): Mitte 1,9–2,6 ms (alt 1,9–2,8), 99 % unter 5,3 ms (alt 7,5), größter Wert aus zwei Läufen 11 ms (alt, ein Lauf: 9,2). In einem ersten Lauf mit mehreren Browsern zugleich gab es einmal 17,6 ms (alte Fassung dabei: 15,5 ms), als ein Damhirsch erschien. Einzeln gemessen kam das nicht mehr vor.

Insel startet wie vorher, `REVIER` ist dort nicht geladen. Keine Konsolenfehler auf iPad, Handy, PC und Insel.

## 7. Gefundene und behobene Fehler
- Der Zustand des Bauern hieß wie die Funktion dazu. Er wäre dadurch nicht richtig gelaufen.
- Zogen Sauen wegen Störung ab, blieben nicht sichtbare Gruppen im Feld stehen.

## Technik
- Neu: `revier_preise.js` (globaler Name `REVIER_PREISE`), Prüfungen in `werkzeuge/browsertests/revier3/`.
- Geändert: alle Revier-Dateien außer `revier_frucht.js` und `revier_knopf.js`, `testladen.js`, `testordner.sh`, `js/wildkammer.js`, `js/login.js`, `shop.html`.
- Spielstand-Feld `revier`: `z:1` (neues Wild ist schon dazugekommen) und `m.bauer` (`[Fahrzeug, Restsekunden]`). Beide dürfen fehlen.
- Den alten Test `revier2b/moor_bauer.txt` ersetzt `revier3/bauer.txt`.

## Offen
- Auf einem echten iPad und Handy ist nichts geprüft, nur im Testbrowser.
- Die Jagdlodge selbst gibt es noch nicht, nur Grundstück und Schild.
- Der Pfad der Sauen-Wechsel am Boden ist absichtlich unauffällig. Bitte ansehen, ob er deutlich genug ist.

## Vorschlag „Was ist neu“
„Zwei neue Flächen im Revier: Gutsfelder und Moorfelder. Klarere Karte, neue Preise, schnellere Fahrt durchs Moor, und die Sauen ziehen nachts ins Feld.“
