# Weihnachts-Update (Auftrag vom 24.12.2026)
Alles gilt nur im Testordner. Der Hauptordner von `main` (echtes Spiel) bleibt unverändert, kein Release. `SAVE_V` und `SAVE_MIGR` sind unverändert.

**Rückweg:** `entwicklung` = `9069b01`, `main` = `b002f2e`.

| Schritt | Stand |
|---|---|
| 1 Nebel im Moor | fertig |
| 2 Wärmebild | fertig |
| 3 Lodge: Parkplatz, Schrank, Tempo | fertig, Bilder je Sekunde bitte am iPad messen |
| 4 Land kaufen auf der Karte, Preise | fertig |
| 5 Wald offener | fertig |
| 6 Mehr Wild auf der Startfläche | fertig |
| 7 Modi | geprüft, kein Fehler gefunden, Hinweis ergänzt |
| 8 „Leistung messen“ | fertig |

Einen Zweig oder Pull Request „nebel-leistung“ gibt es nicht.

## Schritt 1: Nebel
- Die Nebelflächen sind weg. Dunst entsteht nur noch dadurch, dass Farben mit der Entfernung blasser werden. Seine Farbe kommt vom Himmel am Horizont, nachts ist er dunkel.
- Er kommt beim Betreten des Moors langsam und ist um 9 Uhr weg. Am dichtesten Punkt um 6 Uhr ist ein Hirsch auf 200 m noch zu erkennen. Im Dezember ist es um 6 Uhr noch Nacht.
- Safari-Schutz: Schweißwolke, Schatten der Wundbetten, Spuren und Wolken bekommen ihre Durchsichtigkeit jetzt aus einem eigenen Graubild (`deckTex`). Pinke Ränder sollten so nicht mehr entstehen, bitte am iPad ansehen, einen echten Safari hat der Testbrowser nicht. Ein Rauch-Bild gibt es im Spiel nicht. Die übrigen Leinwand-Bilder sind deckend oder Schrift mit harten Kanten.

![Nebel](bilder_weihnachten/1_nebel.jpg)

## Schritt 2: Wärmebild
- Was normal unsichtbar ist, bleibt unsichtbar, die Kugeln sind weg. Der Rumpf ist gleichmäßig warm, Haupt, Lauscher und Läufe sind heller, das Geweih ist kühl. Schnee, Lampen und helle Wände leuchten nicht mehr.
- 209 Zufallsschüsse auf alle Wildarten, alt gegen neu: 0 Unterschiede.
- Der Dunst trübt nur die Umgebung zu etwa einem Fünftel, das Wild selbst gar nicht.

![Wärmebild](bilder_weihnachten/2_waerme.jpg)

## Schritt 3: Lodge
- Kiesplatz mit Fahrspuren, Gras, Natursteinen, Rundholzzaun, Holzstapel und alter Laterne, die abends warm leuchtet. Quad, Carry und Truck fahren hin und wieder weg.
- Der Waffenschrank steht im Kaminzimmer an der Rückwand neben dem Fenster, beim Bett. In der Halle ist er samt Stelle und Hindernis weg, der Türflügel steht wieder offen. Das Glasregal, das dort im Kaminzimmer hing, ist weggefallen, eine Wandlampe ist ein Stück gerückt.
- Die 45 Plätze sind Zahl für Zahl gleich. Stände mit Baustufe 0 bis 4 laden mit Material und Einrichtung.
- Einsparung: Von außen werden nur noch die Teile des Hauses gezeichnet, die man sehen kann. Aus der Entfernung schließen dunkle (abends leuchtende) Scheiben das Haus.
- Voll eingerichtet (41 Plätze belegt): höchstens 252 Zeichenaufrufe und 2,0 Mio. Dreiecke, vorher 243 und 2,1 Mio. Der Schrank ist auch dann frei und erreichbar.

![Lodge](bilder_weihnachten/3_parkplatz.jpg)

## Schritt 4: Land kaufen
- Rückfrage, „Zu wenig Geld“ und „Noch nicht möglich“ stehen über der offenen Karte. Nach dem Kauf bleibt die Karte offen und zeigt die Fläche als eigene. Ein Doppeltipp zahlt einmal, nach dem Neuladen gehört die Fläche dir. Auch die Fenster des Reviers (`#rvOv`) waren bei offenen Menüs versteckt, das ist mitbehoben.
- Preise: Feldflur 15.000, Stadtrand 18.000, Moorfelder 20.000, Moor 23.000, Gutsfelder 26.000, Rotwild-Wald 30.000. Alle sechs mit dem abgebuchten Geld verglichen. Keine Rückzahlung für schon Gekauftes.

![Karte](bilder_weihnachten/4_karte.jpg)

## Schritt 5: Wald
- Waldstück: Eichenlichtung im Westen (von der Kanzel Waldlichtung aus zu sehen) und Birkenlichtung im Osten, dazu zwei Schneisen. Rotwild-Wald: Hirschlichtung und zwei lange Schneisen. Die Waldwiese ist unverändert.
- Alle übrigen Bäume stehen genau wie vorher, nur die auf den neuen Flächen sind weg. Um bisherige Bauplätze bleiben 5 m frei.

![Wald](bilder_weihnachten/5_wald.jpg)

## Schritt 6: Wild
Mittel aus 5 neuen Ständen (Oktober):

| | vorher | nachher |
|---|---|---|
| Waldstück Rehwild | 17 | 30 |
| Waldstück Sauen | 5 bis 6 | 8 bis 9 |
| Waldstück Füchse | 4 | 8 |
| davon reife Böcke | 2 | 4 |
| andere Flächen | gleich | gleich |
| zusammen | 274 | 296 |

- Alter Stand viermal geladen: Die neuen Stücke kommen genau einmal dazu, kein Stück fehlt.
- Acht Abendansitze im Zeitraffer: 4, 4, 1, 1, 5, 3, 2, 4 Stück, also sechs von acht im Ziel. Vor der Kanzel Waldlichtung ist die Zahl begrenzt, sonst wären es mit mehr Wild bis zu 25 geworden.

## Schritt 7: Modi
Runde Revier → Story → Freie Jagd → Story → Freie Jagd → Revier: Geld, Level und Fahrzeuge blieben getrennt, präparierte Stücke waren überall da.

## Schritt 8: Leistung messen
Mitte und schlechteste Stelle werden gleich gerechnet (Bilder geteilt durch Zeit), jede Stelle steht einzeln da. Vor der Messung und bevor der Wächter eingreift, prüft das Spiel 14 Bilder lang, ob das Gerät auf 30 begrenzt ist. Dann steht es im Ergebnis und die Grenze ist 24.

## Messwerte (Dezember, Hoch, ohne Wild, Testbrowser)
| Stelle | Dreiecke vorher | nachher | Aufrufe vorher | nachher |
|---|---|---|---|---|
| Feldflur | 0,23 Mio. | 0,24 | 78 | 77 |
| Gutsfelder | 0,60 | 0,63 | 99 | 104 |
| Moor | 0,79 | 0,73 | 83 | 74 |
| Wald | 0,52 | 0,84 | 100 | 111 |
| Lodge | 1,50 | 0,96 | 170 | 168 |
| Eichenlichtung | 0,65 | 1,03 | 118 | 129 |
| Lodge ganz nah | 1,42 | 1,26 | 167 | 195 |

Die Stadt ist nicht dabei: Dort schwankt schon der alte Stand zwischen 0,62 und 1,50 Mio. Zeichenzeit im Testbrowser: Lodge 568 → 456 ms, Wald 795 → 772 ms. Der Testbrowser hat keine Grafikkarte, die Zeiten taugen nur zum Vergleichen. Wild rechnen: meist unter 2,5 ms je Bild, dazu seltene Spitzen im langsamen Testbrowser (vorher bis 25 ms, nachher einmal 48 ms).

## Weitere Prüfungen
- Revier-Tutorial bis zur Urkunde.
- Keine Konsolenfehler.

## Unabhängiger Prüfer
Ein eigener Agent, der nicht mitgebaut hat, hat a) bis e) mit eigenen Skripten nachgeprüft. Alle fünf Punkte bestanden, keine schweren Funde.
- Behoben: Der Dunst sprang neben dem Moor (West- und Ostrand) noch einmal hoch. Er richtet sich jetzt nach dem echten Abstand zum Moor und ist nach 70 m weg.
- Behoben: Beim Doppeltipp auf „Kaufen“ traf der zweite Tipp die Karte dahinter und wählte eine andere Fläche.
- Behoben: Am Handy ragte das Flächen-Fenster unten aus der Karte.
- Seine Zählung: Rehwild im Waldstück 17 → 30,7, Sauen 5 → 8,8, Füchse 4 → 8. Alter Stand mit 4 benannten Stücken: 274 → 296, nach zwei weiteren Ladungen gleich, alle benannten da.
- 16 Abendansitze: 11-mal zwei bis fünf Stück, dreimal 0 oder 1, zweimal 7 bis 9.
- Nicht geprüft: echtes iPad und Ton. Dunst und Parkplatz im Handyformat (844×390) und am PC habe ich danach selbst angesehen, beides in Ordnung.

## Spielstand, Namen, Dateien
- Spielstand: kein neues Feld. `revier.z` ist jetzt 2 (zusätzliches Wild ist schon da).
- Neuer globaler Name: `deckTex` in `js/world.js`. Neu im Revier: `REVIER.PARKPLATZ`.
- Neu: `revier_parkplatz.js`, `werkzeuge/browsertests/weihnachten/`. Geändert in `js/`: `world`, `blood`, `nachsuche`, `schusswarm`, `steuerung`, `thermal`; dazu `index.html`. Diese kommen erst mit dem nächsten Release ins echte Spiel.
- Haus neu erzeugt: `lodge/bau/geo.js`, `pack.py`, `lodge/daten/haus.*`.

## Offene Punkte
- Bilder je Sekunde an der Lodge und die Farben in Safari kann nur ein echtes iPad zeigen. Bitte „Leistung messen“ (Hoch, scharf, Dezember) wiederholen.
- Bis das Haus geladen ist, sieht man aus der Nähe kurz das grobe Fernmodell. Das war vorher schon so.

## Vorschlag „Was ist neu“
- Ruhiger, grauer Morgendunst im Moor
- Wärmebild zeigt den echten Umriss
- Kiesplatz an der Lodge, Waffenschrank beim Bett
- Land direkt auf der Karte kaufen, neue Preise
- Neue Lichtungen und Schneisen, mehr Rehwild, Sauen und Füchse im Waldstück
