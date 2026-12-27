# Hochsitze in allen Flächen und Benennen (Auftrag vom 26.12.2026)
Alles gilt nur im Testordner. Der Hauptordner von `main` (echtes Spiel) bleibt unverändert, kein Release. `SAVE_V` und `SAVE_MIGR` sind unverändert.

**Rückweg:** `entwicklung` = `dfa6ed0`, `main` = `41b05db`.

## Schritt 1: Sechs fertige Hochsitze im Revier
| Fläche | Ort im Foto | endgültiger Ort | Bauart | Abstand |
|---|---|---|---|---|
| Gutsfelder | -175 / -320 | -175 / -320 | Hochsitz Spitzdach | 0 m |
| Stadtrand | 441 / -295 | 441 / -295 | Ansitz Wellblech | 0 m |
| Rotwild-Wald | -445 / 76 | -450 / 73,5 | Hochsitz Spitzdach | 5,6 m (weg vom Weg) |
| Moorfelder | -374 / 257 | -374 / 262 | Ansitz Wellblech | 5 m (weg von der Grenze) |
| Feldflur | 420 / 65 | 420 / 65 | Hoher Ansitzturm | 0 m |
| Moor | 287 / 427 | 287 / 427 | Hoher Ansitzturm | 0 m |

- Modelle, Maße, Aufbaumen, Sitzen und Wildverhalten kommen unverändert aus `js/bauen.js`. Die Sitze stehen in einer eigenen festen Liste (`BAU.fest`), nicht bei den eigenen Bauten. `ISLE.kanz` ist nicht erweitert.
- Im Schussfeld fehlen nur einzelne Bäume und Büsche in einem schmalen Kegel bis 38 m vor dem Sitz.
- **Alter Stand:** Steht dort schon etwas Eigenes, rückt der neue Sitz daneben. Der Ort wird einmal gesucht und gemerkt.
- **Fremde Fläche:** hinauf ja, Waffe bleibt eingesteckt, Fernglas geht. Nach dem Kauf gilt es sofort, auch im Sitz.
- Ab 85 m wird nur eine einfache Form gezeichnet (ein Netz je Sitz, ohne Bilder), im Fernglas das volle Modell.

![Von außen](bilder_hochsitze/aussen.jpg)
![Blick von oben](bilder_hochsitze/oben.jpg)
![Foto und Karte](bilder_hochsitze/karte_vergleich.jpg)

## Schritt 2: Karte
Alle Sitze stehen mit Kanzel-Zeichen auf der großen Karte, der kleinen Karte und der Reviertafel, auch selbst gebaute. Fremde sind blasser. Antippen zeigt Name, Bauart und Fläche, dazu „Wegpunkt“ und „Umbenennen“. Namen weichen einander aus; passt einer nicht, bleibt nur das Zeichen. Beim Herauszoomen stehen nur die Zeichen da.

![Karte](bilder_hochsitze/karte.jpg)

## Schritt 3: Benennen
Fenster „Wie soll dieser Hochsitz heißen?“ beim ersten Betreten, je Sitz einmal, auch bei „Später“. Gilt für die sechs neuen, alle Kanzeln und jeden eigenen Hochsitz, in allen drei Modi. Das Spiel steht solange. Enter speichert, Esc heißt „Später“. Höchstens 24 Zeichen, immer nur Text. Im Tutorial erscheint es nicht. Doppelte Vorschläge bei eigenen Sitzen bekommen eine Nummer („Hochsitz Feldflur 2“).

![Fenster](bilder_hochsitze/fenster.jpg)
![Handy](bilder_hochsitze/handy.jpg)

## Schritt 4: Ruckler aufzeichnen
Das letzte Ergebnis bleibt beim Aus- und Einschalten, bis die neue Aufzeichnung eine Minute hat. „Ergebnis kopieren“ sagt dazu, wenn es noch das alte ist. Der Knopf zeigt „läuft seit 4 min“. Beim Ausschalten zählt die angefangene Minute mit.

## Neue Felder, Namen, Dateien
- **Spielstand (beide dürfen fehlen):** `sitznamen` = `{Kennung: Name}`; im Revier `revier.s` = `{Fläche: [x,z]}`.
- **Globale Namen:** `SITZNAME` (nur Testordner). Dazu `REVIER.SITZE`, `BAU.fest`, `BAU.nameVon`, `BAU.gruss`.
- **Neu:** `werkzeuge/testordner/sitznamen.js`, `werkzeuge/testordner/revier/revier_sitze.js`, `werkzeuge/browsertests/hochsitze/`.
- **Geändert:** `js/bauen.js`, `js/island.js`, `js/hochsitzscan.js`, `js/marken.js`, `js/kirrung.js` (kleine Abfragen, ohne Testordner ohne Wirkung), `revier_spiel.js`, `revier_welt.js`, `revier_ferne.js`, `revier_schilf.js`, `schneefrei.js`, `ruckler.js`, `testordner.sh`, `CLAUDE.md`.

## Messwerte
Rechenzeit je Bild auf der Messstrecke (Revier, Jahr 5, Grafik „Automatisch“, fest auf 30 Bilder wie im Stromsparmodus), alt / neu:
| Prozessor | Durchgang 1 | Durchgang 2 |
|---|---|---|
| normal | 10,1 / 10,3 ms | 10,4 / 10,7 ms |
| 4-fach gebremst | 45,4 / 46,3 ms | 65,5 / 58,4 ms |

Alles innerhalb der Schwankung. Die Stelle „Feldflur“ wurde gebremst sechsmal nachgemessen: Der Stand, der zuerst startet, ist schneller, egal ob alt oder neu (alt zuerst: 80 / 96, 64 / 73 ms; neu zuerst: 61 / 50, 75 / 65, 79 / 67 ms). Die neuen Zeichen auf der kleinen Karte kosten 0,01 ms je Bild.

## Abendansitz im Zeitraffer (Oktober, 16:51 bis 19:30, freie Stücke bis 220 m im Blickfeld)
| Sitz | gesehen | zugleich |
|---|---|---|
| Gutsfelder | 7 · 0 | 6 · 0 |
| Stadtrand | 6 · 15 | 4 · 8 |
| Rotwild-Wald | 7 | 6 |
| Moorfelder | 1 · 0 · 8 · 5 · 4 | 1 · 0 · 6 · 4 · 4 |
| Feldflur | 17 | 14 |
| Moor | 8 | 6 |

Mehrere Zahlen = mehrere Abende. Leere Abende kommen vor wie bei gebauten Hochsitzen. Wild je Fläche und die Obergrenze (24) waren vorher und nachher gleich.

## Prüfung
- 1180×820, 844×390 und PC (1280×720). Keine Konsolenfehler, nur ein harmloser Hinweis des Browsers zum Kartenbild.
- Alle sechs Sitze von außen und oben, hinauf und hinunter, Sperren vor dem Kauf, Kauf im Sitzen. Benennen in allen drei Modi mit leeren, langen und Sonderzeichen-Namen, Umbenennen, Neuladen.
- Alter Stand: eigener Turm genau auf dem Punkt der Feldflur, Baustelle bei den Gutsfeldern, Holzstapel im Moor. Eigenes blieb unverändert, die neuen Sitze rückten 4 bis 8 m daneben und blieben nach erneutem Laden dort.
- Beide Tutorials bis zur Urkunde, ohne Namensfenster.
- Ein eigener Prüf-Agent hat a) bis e) wiederholt und unter anderem jede Leiter aus sechs Richtungen erlaufen (36 von 36). Seine Funde sind behoben: Namen fehlten auf der kleinen Karte, eine gehaltene Taste schrieb ins Namensfeld, die Meldung auf fremdem Land kam doppelt.

## Offene Punkte
- Fertige eigene Hochsitze lassen sich im Spiel bisher nicht abbauen. Das Löschen des Namens ist vorbereitet und per Funktion geprüft.
- Ein neuer Sitz weicht auch dem letzten gespeicherten Ort eines Fahrzeugs aus, obwohl es beim Laden wieder an der Hütte parkt. Er steht dann ein paar Meter weiter, sonst ohne Folgen.
- Moorfelder und Gutsfelder: An manchen Abenden kommt nichts in Sicht. Ab 20 m vor dem Sitz der Moorfelder steht im Sommer und Herbst hoher Mais, dann sieht man weniger.
- Startet man das Tutorial neu, nennt sein erster Text die Kanzel weiter mit dem alten Namen.
- Tastatur und Mausfangen auf echten Geräten waren im Testbrowser nicht prüfbar; das Feld sitzt auf dem Handy bei 43 bis 87 von 390 Punkten.

## Vorschlag „Was ist neu“
„In jeder Fläche steht jetzt ein fertiger Hochsitz. Gib deinen Hochsitzen eigene Namen, sie stehen auch auf der Karte.“
