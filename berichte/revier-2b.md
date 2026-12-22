# Bericht: Revier 2b – Fehler, Moor, Karte (nur Testordner)

- Branch `feature/revier-2b`, Pull Request nach `entwicklung`.
- **Rückweg:** `entwicklung` = `7686bdb`, `main` = `8a77d7a` (Stand vor diesem Auftrag).
- Das echte Spiel (Hauptordner von `main`) ist unverändert. `SAVE_V` und `SAVE_MIGR` sind unverändert.
- Testen: https://leofhaase-creator.github.io/treeline/test/?revier=1

## 1. Fehler – Ursache und Lösung
| Fehler | Ursache | Lösung |
|---|---|---|
| Jagdhütte innen unsichtbar | `fernBauten()` blendete alles aus, was über 420 m entfernt liegt; der Innenraum liegt technisch weit weg | Innenräume (Hütte, Schlachthaus) sind ausgenommen |
| Hütte lange nicht betretbar | Die Einrichtung lud spät und am Stück | Sie lädt früher in kleinen Schritten, Schrank und Bett zuerst. Fehlt ein Möbelstück, kommt man trotzdem hinein. Im Revier heißt es überall „Jagdhütte“ |
| Blaue Punkte an Laternen | Aufgesetzte Leuchtpunkte und Lichtflecken | Entfernt. Der Lampenkopf leuchtet selbst, Straße und Gehweg bekommen weiches, warmes Licht, nur bei Dunkelheit |
| Absehen grau | Linien dünner als ein Bildpunkt | Alles voll deckend schwarz, mindestens 2 echte Bildpunkte, Balken bis zum Rand, auch im Laden |
| Kompass verdreht | Vorzeichenfehler in `compass()` | −z = N, +x = O. Wind und Wild rechnen nicht mit dem Kompass und sind unverändert |
| Spieler falsch auf der Karte | Mehrere Ursachen: Das Kartenbild war 50 m nach Westen und 100 m nach Norden verschoben. Im Fahrzeug zählte die Kamera hinter dem Fahrzeug, im Schlachthaus die Hüttentür. Die Mitte des Pfeils lag auf dem Ort, nicht die Spitze (kleine Karte: 18 m daneben) | Kartenbild richtig gelegt, echter Standort, Pfeilspitze = Standort. Die kleine Karte wird bei jedem Zeichnen neu ausgerichtet, der 12-m-Versatz entfällt |
| Karte ins Leere schiebbar | Die Grenze nutzte die Größe der Insel | Grenze ist das Revier mit etwas Rand |
| Kleines | – | Im Ort und auf fremdem Land keine Jagd-Meldungen. „Fremdes Revier“ erst beim Aussteigen. Blüten haben echte Form und verschwinden in der Ferne. Der Monat bricht nicht um, der Text unten links ist frei |

![Straße](bilder_revier2b/strasse.jpg)
![Hütte](bilder_revier2b/huette.jpg)
![Absehen](bilder_revier2b/absehen.jpg)

## 2. Testknöpfe
Ein Knopf „Test“ (Revier und Insel): +10.000 $, + Erfahrung (Story +1000 XP, sonst ausgegraut mit Grund), 1 Monat, 1 Jahr, Zurücksetzen mit Rückfrage. Alte Funktionen gibt es nur noch für automatische Prüfungen. Beim Springen läuft jeder Monat einzeln durch. Ungekühltes Wildbret verdirbt wie beim Schlafen.

## 3. Moor
- Zwei neue Wege mit wechselnder Breite und 17 Stücken Knüppeldamm. Kein Feld, keine Straße, kein Haus und kein alter Weg wurde verändert.
- Neben dem Weg höchstens 5–7 km/h, tiefe Spuren, Schlamm. Wasserlöcher bleiben gesperrt.
- 184 Eichenpfosten; 500 Zufallsstellen: höchstens 33,4 m bis zum nächsten Pfosten oder Baum.
- Winde: 2.500 $ je Fahrzeug, 40 m Seil. Bauer: 500 $, 30 Spielminuten, der Rest wird zur Schuld.

| Zeit bis festgefahren | ruhig | Vollgas | Stillstand | beladen |
|---|---|---|---|---|
| Quad | 143 s | 76 s | 85 s | 65 s |
| Carry | 54 s | 31 s | 49 s | 28 s |
| Truck | 38 s | 22 s | 35 s | 20 s |

(Gemessen auf Dauerrunden über weichen Boden; Hindernisse auf der Strecke verkürzen die Zeiten. Ohne jedes Hindernis bei Vollgas: Carry 45 s, Truck 32 s.)

![Moor](bilder_revier2b/moor.jpg)

## 4. Karte
Luftbild aus den eigenen Weltdaten: jede Baumkrone steht dort, wo im Spiel der Baum steht. Gezeichnet wird in Kacheln mit 5 Zoomstufen, höchstens 110 feine Kacheln bleiben im Speicher.

![Ganze Karte](bilder_revier2b/karte_ganz.jpg)
![Nah](bilder_revier2b/karte_nah.jpg)
![Reviertafel](bilder_revier2b/tafel.jpg)
![Jahreszeiten und Handy](bilder_revier2b/jahreszeiten.jpg)

## 5. Wild je Gebiet (August, Mittel aus 3 neuen Ständen, zusammen 228 Stück wie vorher)
| | Rehwild | Damwild | Rotwild | Sauen | Fuchs |
|---|---|---|---|---|---|
| Waldstück | 17 | 0 | 0 | 3 | 4 |
| Feldflur | 20 | 20 | 0 | 10 (Mai 2, Oktober 3) | 2 |
| Stadtrand | 32 | 0 | 0 | 0 | 8 |
| Moor | 2 | 0 | 0 | 39 (Mai 45) | 2 |
| Rotwild-Wald | 3 | 6 | 38 | 2 | 0 |
| fremdes Land ringsum | 13 | 0 | 0 | 4 | 2 |

- Die stärksten Keiler stehen im Moor (von den fünf stärksten im Schnitt 4,9, geprüft an 8 neuen Ständen). Am Stadtrand liegen tags 11–19 % der Plätze offen, in der Dämmerung alle.
- Bei der Ernte verlässt das Wild das Feld (Sauen in der Feldflur in 8 neuen Ständen: Juni 0–5, August 11–12, Oktober 1–6).
- Rotwild bemerkt den Spieler 1,7-mal so schnell.
- Alte Stände: Gruppen ziehen einmal um, kein Stück verschwindet, benannte Stücke bleiben in ihrem Gebiet.
- Nebenbei behoben: Durch ein falsch gesetztes `else` suchte Wild auch tags offene Felder statt Deckung.

## Messwerte
Alte und neue Fassung im selben Testbrowser, 24 Stück Wild, 12 feste Blickrichtungen, Höchstwerte (Zeichenaufrufe / Dreiecke):

| Ort | vorher | nachher |
|---|---|---|
| Wald | 245 / 1,01 Mio. | 242 / 0,94 Mio. |
| Mais | 252 / 1,77 Mio. | 250 / 1,77 Mio. |
| Moor | 180 / 2,55 Mio. | 218 / 2,07 Mio. |
| Wiese | 197 / 1,88 Mio. | 196 / 1,87 Mio. |
| Feld | 236 / 1,22 Mio. | 148 / 1,22 Mio. |
| Ort | 197 / 1,59 Mio. | 181 / 1,55 Mio. |

Im Moor sind es mehr Aufrufe als vorher am selben Ort (Damm, Spuren, Pfosten), aber weniger als der alte Höchstwert von 252.
Rechenzeit je Bild ohne Zeichnen, höchstens: Moor 6,7 ms, Mais 3,9 ms, offene Karte 11,4 ms.

## Geprüft (Testbrowser, ohne Konsolenfehler)
- Hütte: Tür, Schrank, Bett und Schlafen, Fernseher, Trophäen, Schießstand und zurück, Verlassen, Schlachthaus, nach weiter Entfernung.
- Straße bei Tag, Dämmerung, Nacht, nah und fern. 11 Absehen × 3 Bildschirme × 2 Hintergründe.
- Pfeil an 32 Orten auf beiden Karten: Abweichung 0,00 m; auch im Quad, auf der Kanzel, in der Hütte, nach Schlafen, Neuladen, Zoomen, Drehen und in 4 Auflösungen. Kompass in 8 Richtungen.
- Moor: alle drei Wege mit allen Fahrzeugen, festfahren, warnen, Winde an Baum und Pfosten, abbrechen, Bauer mit und ohne Geld, Speichern im festgefahrenen Zustand.
- Testmenü: 1 Jahr mit richtiger Abrechnung (1.267 m² Weizen, 245 $, genau einmal), Story +1000 XP, Zurücksetzen.
- Ein echter v:2-Stand aus der alten Fassung lädt mit Geld, Fläche, Spuren und allen 228 Stück.
- Insel im Testordner, PC (WASD, Maus, Mausrad), Handy 844×390.

## Entscheidungen
- Winden ohne Forschungsbaum, weil das Revier immer Freie Jagd ist.
- Moorspuren werden nicht gespeichert, der Boden schließt sich. Feldspuren bleiben.
- Abgestellte Fahrzeuge sinken halb so schnell ein.
- Die Legende ist ein Knopf unten links, damit sie nichts verdeckt. Rund um das Revier zeigt die Karte nur Wald.
- Der Leuchtpunkt im Absehen bleibt rot.

## Dateien, Spielstand, Namen
- Neu: `werkzeuge/testordner/revier/revier_moor.js`, `revier_karte.js`, Prüfungen in `werkzeuge/browsertests/revier2b/`.
- Geändert: `revier_daten.js`, `revier_modelle.js`, `revier_welt.js`, `revier_spiel.js`, `testhilfen.js`, `testladen.js`, `hegetest.js`, `trophaeenraum.js`, `testordner.sh`, `CLAUDE.md`.
- In `js/` nur Absehen und Kompass (`ui.js`, `optik.js`) sowie das Absehen in `shop.html`. **Kommt mit dem nächsten Release ins echte Spiel.**
- Spielstand: `revier.m` (festgefahrene Fahrzeuge, darf fehlen), `ausruestung.extras` kennt `winde_quad`, `winde_carry`, `winde_truck`. Neuer globaler Name: keiner (`REVIER.MOOR`, `REVIER.KARTENBILD`).

## Eigene Prüfung vor dem Merge
Behoben: Warnzeile „Wild äugt zu dir“ im Ort; benannte Keiler wurden beim Monatswechsel ins Moor umgesetzt; Baumkronen alter Monate blieben im Speicher; Sauen zogen im Sommer nicht verlässlich in den Mais; Moorpfosten wurden auch weit weg vom Moor gezeichnet.

## Offen
- Auf einem echten iPad nicht geprüft: Schärfe der Karte, Laternenlicht, Bildrate.
- Einzelne Zeichenschritte der Karte brauchten im langsamen Testbrowser einmalig bis 31 ms, vor allem beim Laden.

## Vorschlag „Was ist neu“
Absehen tiefschwarz und scharf, Kompass zeigt richtig.
