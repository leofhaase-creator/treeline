# Bericht: Revier Version 2, Teil 1 – Welt (nur Testordner)

Branch `feature/revier-2-welt` → `entwicklung`. Spielbar unter `https://leofhaase-creator.github.io/treeline/test/?revier=1`.

**Rückweg:** `main` = `906a0c1`, `entwicklung` = `5e61e05` (Stand vor diesem Auftrag). Das echte Spiel im Hauptordner ist nicht betroffen, in `js/` wurde nichts geändert.

## Was gebaut ist
- **Fünf Flächen, 123 ha:** Waldstück 16 ha (gehört dir), Feldflur 28 ha (25.000 $), Stadtrand 19 ha (60.000 $), Moor 26 ha (90.000 $), Rotwild-Wald 35 ha (150.000 $). Unregelmäßige Umrisse, Nachbarn teilen sich dieselbe Linie. Kaufbar ist, was an eine eigene Fläche grenzt.
- **Fremdes Land** darf man betreten und durchfahren. Die Waffe ist dort eingesteckt, das Fernglas geht. Schluss ist erst am Rand der Karte.
- **Wege** von der Hütte zu allen Flächen, nach Hollerbrück und zu den drei freigehaltenen Plätzen.
- **Moor:** dunkle Wasserlöcher mit Schilf, Wollgras, Birken, Morgennebel (ab 4 Uhr, am dichtesten um 6 Uhr). Zu Fuß langsamer, Fahrzeuge nur auf dem Damm.
- **Rotwild:** Hirsche, Alttiere, Schmaltiere, Kälber. Im September und Oktober zieht es abends auf die Waldwiese.
- **Neue Pflanzen:** Mais, Weizen, Raps, Zuckerrüben und Stoppeln mit je drei Varianten und Wuchsstufen nach Monat, dazu Gras, Mohn, Disteln, Brennnesseln, Schafgarbe. Bäume aus Version 1 sind unverändert.
- **Platt fahren:** Pflanzen knicken in den Reifenspuren um und bleiben bis zur Ernte liegen. Bei der Ernte rechnet der Bauer ab.

![Karte](bilder_revier2/karte.jpg)

## Vorher und nachher
| Frucht | Bilder |
|---|---|
| Mais | ![Mais](bilder_revier2/frucht_mais.jpg) |
| Weizen | ![Weizen](bilder_revier2/frucht_weizen.jpg) |
| Raps | ![Raps](bilder_revier2/frucht_raps.jpg) |
| Zuckerrüben (vorher dort: andere Frucht) | ![Rüben](bilder_revier2/frucht_rueben.jpg) |
| Stoppeln | ![Stoppeln](bilder_revier2/frucht_stoppel.jpg) |

Die Felder liegen auf der neuen Karte woanders. Die Bilder zeigen deshalb dieselbe Frucht aus ähnlicher Entfernung, nicht denselben Ort.

![Flächen am Tag](bilder_revier2/flaechen_tag.jpg)
![Flächen am Abend](bilder_revier2/flaechen_abend.jpg)
![Reifenspuren](bilder_revier2/spur.jpg)
![Abrechnung](bilder_revier2/abrechnung.jpg)

## Entscheidungen
- **Preisstufen:** Die höheren Preise gelten nur für die Quadratmeter der jeweiligen Stufe, wie bei Steuerstufen. Beispiel 12 % platt: 2–5 % zu 1 $, 5–10 % zu 2 $, 10–12 % zu 4 $. So springt der Betrag nicht plötzlich. Die Werte stehen oben in `revier_flur.js`.
- **Ernte:** Weizen und Raps im August, Mais im Oktober, Rüben im November.
- **Raster 0,25 m** je Feld, damit beide Reifenspuren getrennt zu sehen sind.
- **Alter Stand v:1:** Karte, Wild, Hochsitze, Wegpunkte und alles weit weg von der Hütte beginnen neu. Geld, Waffen, Trophäen und Vorräte an der Hütte bleiben. Benannte Stücke der alten Karte sind mit dem alten Bestand weg.
- **Hütte und Kanzeln** werden ab 420 m Entfernung nicht mehr gezeichnet.
- Der Prozentwert zählt nur stehende Frucht. Fahrgassen und Feldränder zählen nicht.

## Messwerte (Testbrowser ohne Grafikkarte)
Rechenzeit der Spielschleife ohne das Zeichnen, einzeln gemessen, Höchsttempo 15 m/s:

| Fahrt | Mitte | 99 % der Bilder unter | Höchstwert |
|---|---|---|---|
| durch Mais, dabei erscheinen 3 Damhirsche | 2,2 ms | 8,4 ms | 15,1 ms |
| durch Weizen | 2,0 ms | 4,3 ms | 5,0 ms |
| über die Flächengrenze am Stadtrand | 3,0 ms | 6,5 ms | 9,7 ms |

Der höchste Wert entsteht, wenn Damhirsche im Sommer erscheinen, weil ihr Bast-Geweih berechnet wird. Diese Arbeit verteilt das Revier jetzt auf mehrere Bilder. Eigene Messung mit 21 Erscheinungen: höchstens 11 ms, vorher bis 24 ms. `js/geweihwuchs.js` ist unverändert.

| Rundumblick mit 24 Stück Wild | Zeichenaufrufe | Dreiecke |
|---|---|---|
| Insel (gleiche Messung) | 279–283 | 2,6–2,9 Mio. |
| Revier: Feld, Mais, Weizen, Stadt, Moor | 219–271 | 0,8–2,2 Mio. |
| Revier: Waldstück / Waldwiese | 283 / 183 | 1,7 / 1,9 Mio. |

Die Waldwiese ist nach dem Ausblenden der fernen Hütte neu gemessen (vorher 289), die übrigen Stellen davor. Das Waldstück liegt mit 283 Aufrufen gleichauf mit der Insel, aber etwas über den gewünschten 270.

Speicher nach zehnmal quer durch alle Flächen: 410 MB am Anfang und am Ende, Geometrien 355 → 364, Texturen 119 → 125. Neue Dateien: 240 kB Skripte, keine Modelldateien.

## Prüfungen
| Punkt | Ergebnis |
|---|---|
| a) Kaufen, neu laden, alter Stand | alle fünf Flächen bleiben, v:1 startet neu mit Hinweis |
| b) Fahrt mit dem Truck auf allen Fahrwegen | überall angekommen, 0 m² Schaden |
| c) Fremdes Land | Touch und PC: kein Schuss, kein Zielen, kein Nachladen, Fernglas geht. Zurück: Waffe da |
| d) Grenzen | 3 × 200 Grenzpunkte und 60.000 Zufallspunkte ohne Fehler |
| e) Schaden | 1 % = 0 $, 4 % = 523 $, 12 % = 7.962 $, nachgerechnet. Nach einem Jahr 19 Felder, 19 Abrechnungen. Spuren nach dem Laden gleich |
| f) Rechenzeit und Speicher | siehe oben |
| g) Wild | Brunft: im Schnitt 27–31 Stück Rotwild auf der Wiese statt 2–3 im Juni. Sau und Alttier erlegt und geborgen, Wundbett immer im eigenen Revier, benanntes Stück nach dem Laden da |
| h) Hochsitz | auf allen 19 Äckern abgelehnt, am Rand der eigenen Felder erlaubt, auf den drei Plätzen abgelehnt |
| i) Insel | startet ohne Fehler, `js/` und Hauptordner unverändert |

Das Wild auf der Brunftwiese ist in der Mitrechnung gezählt, sichtbar sind höchstens 24 Stück zugleich. Auf dem echten iPad habe ich nicht getestet.

## Plätze für Teil 2 (`REVIER.PLAETZE` in `revier_daten.js`)
| Platz | Mitte (x, z) | Größe |
|---|---|---|
| Lodge-Grundstück am Waldrand, Zufahrt von der Landstraße | −34, −432 | 60 × 50 m |
| Schlachthaus-Grundstück in Hollerbrück | 594, −463 | 35 × 30 m |
| Bauplatz neben der Hütte | −85, 98 | 15 × 12 m |

Das Lodge-Grundstück liegt auf fremdem Land, zu keiner der fünf Flächen gehörend. Teil 2 muss festlegen, wie man es bekommt.

## Technik
Geändert: `werkzeuge/testordner.sh`, `werkzeuge/testordner/revier/` (neu: `revier_frucht.js`, `revier_flur.js`), `werkzeuge/browsertests/revier/` (Port wählbar, `frucht_bilder.py`), neu `werkzeuge/browsertests/revier2/`, `CLAUDE.md`. Neue Spielstand-Felder nur im Feld `revier`: `v:2`, `f` (Spuren, Schulden, Abrechnungen). `SAVE_V` und `SAVE_MIGR` sind unverändert. Neue globale Namen: keine (alles unter `REVIER`).

## Offene Punkte
- Flüssigkeit auf dem iPad prüfen, vor allem im Mais und im August.
- Zeichenaufrufe im Waldstück: 283 statt 270 (siehe Messwerte).
- Prüfskripte aus Version 1 mit festen Stellen (02, 04–07, 10, 11, 14, 15, 17, 19) passen nicht zur neuen Karte und sind durch `revier2/` ersetzt.

## Vorschlag „Was ist neu“
„Dein Revier wächst: fünf Flächen mit Moor und Rotwild-Wald, neue Felder mit echten Feldfrüchten. Fahr nicht durchs Korn – der Bauer rechnet bei der Ernte ab!“

## Eigene Prüfung des Codes
Selbst durchgelesen, kein zweiter Prüfer. Behoben: Spuren konnten verloren gehen, wenn im Ladebild gespeichert wurde. Beim alten Stand blieben Wegpunkte und Fahrzeuge an Stellen der alten Karte, und der Hinweis wurde von einer anderen Meldung verdeckt. Damhirsche konnten ein Bild über 16 ms halten. Offen gelassen (klein): Springt das Test-Menü mehr als 24 Monate auf einmal, gibt es dafür keine Abrechnung.
