# Finale Verbesserungen (Auftrag vom 23.12.2026)
Alles gilt nur im Testordner. Der Hauptordner von `main` (echtes Spiel) bleibt unverändert, kein Release.

**Rückweg vor dem ganzen Auftrag:** `entwicklung` = `c00393e`, `main` = `02bcb2d`.

| Schritt | Stand |
|---|---|
| 1 Röntgen-Ansicht | fertig |
| 2 Lodge drehen, Bett und Schrank | fertig |
| 3 Anschüsse verschwinden | fertig |
| 4 Sichtweite, Felder, Gras | fertig |
| 5 Durchspielen | fertig |

Wird die Sitzung unterbrochen: beim ersten offenen Schritt weitermachen.

## Schritt 1: Neue Organe in der Röntgen-Ansicht (`feature/final-1-roentgen`)
- Der fertige Zweig `feature/roentgen-organe` (Pull Request 36) ist geprüft und übernommen.
- **Am Haken und beim Zerwirken** waren noch die alten Knochen zu sehen, sobald ein Teilstück ab ist. Dort hängen jetzt die neuen. Organe sind dort keine zu sehen.
- Am lebenden Stück bleiben die alten Formen, nur sie zählen für Treffer.

![Haken](bilder_final/1_haken.jpg)

**Geprüft**
- 209 Zufallsschüsse auf 10 Wildarten, alt gegen neu, neu mit geöffneter Auswertung dazwischen: Trefferzone, Weg, Tiefe und Wildbret-Verlust überall gleich.
- Röntgen-Ansicht mit Rehbock, Hirsch, Keiler, Fuchs. Haken im Revier mit Rehbock, Hirsch, Keiler, Alttier: 23 neue Knochen, 0 alte, 0 Organe. Keine Konsolenfehler.
- Das erste Abziehen je Wildart rechnet einmal 0,15 bis 0,2 s (vorher 0,27 bis 0,4 s, Testbrowser).

## Schritt 2: Lodge (`feature/final-2-lodge`)
Rückweg davor: `entwicklung` = `add5a06`, `main` = `27248d5`.
- Die Vorderseite schaut jetzt zur Landstraße. Zufahrt, Tor, Schild, Paletten, Fernansicht, Karte, Schnellreise und Schutz vor Schnee drehen mit. Die drei Stellplätze liegen links vor dem Eingang.
- Unten im Kaminzimmer steht das Bett mit Nachttisch und Lampe, in der Halle gleich beim Eingang der Waffenschrank mit Glastüren. Beides ist Teil des Hauses (Licht neu gebacken). Auf der Galerie sind beide weg, samt Hindernissen.
- Die 45 Plätze sind Zahl für Zahl gleich geblieben, eingerichtete Stücke behalten ihren Platz.
- Fahrzeuge, abgelegtes Wild und der Spieler werden nach dem Laden vor das Haus gesetzt, wenn sie sonst im Haus stünden.

![Lodge](bilder_final/2_lodge.jpg)

**Entscheidungen**
- Zwischen Straße und Lodge steht kein Wald mehr, sonst sieht man sie nicht.
- Im Kaminzimmer sind das hintere Sofa und eine Stehlampe weggefallen, dort steht das Bett. Der linke Türflügel liegt an der Wand, damit der Schrank Platz hat.
- Hochsitze konnten auf dem Lodge-Grundstück noch nie gebaut werden (Bauregel). Dort ist also keiner im Weg.

**Geprüft** (Testbrowser, 844×390 und 1180×820)
- 47 Wegpunkte im Haus erreichbar, Zufallslauf mit 660 Schritten ohne Hängenbleiben. Schlafen, Schrank, Reise hin und zurück.
- Quad, Carry und Truck fahren von der Straße auf ihren Platz und rückwärts wieder weg.
- Alle vier Baustufen, Fahrten 5/7/12, alter Stand mit fertiger und halb gebauter Lodge, 41 belegte Plätze nach dem Neuladen da.
- Volles Haus: höchstens 259 Zeichenaufrufe und 2,35 Mio. Dreiecke. Keine Konsolenfehler.

## Schritt 3: Anschüsse verschwinden (`feature/final-3-anschuesse`)
Rückweg davor: `entwicklung` = `994ea03`, `main` = `b3b6ae1`.
- Der Fleck am Anschuss und sein Zeichen auf den Karten werden nach einem Monat blass („Alter Anschuss“) und sind nach zwei Monaten weg, Wundbetten ebenso. Mitternacht, Schlafen und der Test-Sprung zählen gleich.
- Schweiß auf der Fährte verschwindet weiter nach 3 Spielstunden, mit „Spuren lesen“ nach bis zu 8.
- Eine offene Nachsuche bleibt mit Anschuss, Fährte und krankem Stück, auch über das Schlafen. Vorher war das kranke Stück nach dem Schlafen weg und nach 10 Minuten kam trotzdem die Strafe. Das ist behoben.
- Im Tutorial verschwindet nichts, auch keine Aufbrüche.

![Anschuss frisch und nach einem Monat](bilder_final/3_anschuss.jpg)

**Entscheidungen**
- Offen ist eine Suche, bis der Jäger beim liegenden Stück war (7 m) oder das Stück weg ist. Verdirbt es beim Schlafen (davor warnt das Schlaf-Fenster), ist die Suche ohne Strafe vorbei.
- Bei offener Suche werden die Tropfen nach der Zeit aus „Spuren lesen“ kleiner, verschwinden aber nicht. So lohnt sich der Skill weiter.
- Anschüsse und kranke Stücke stehen wie bisher nicht im Spielstand. Nach dem Neuladen ist nichts davon da, auch keine offene Suche.

**Geprüft** auf Insel und Revier: krankes, verschwundenes und verendetes Stück über Mitternacht, 1 Monat, 2 Monate und 1 Jahr Schlaf, Stück gefunden, Tutorial, Neuladen. Keine Strafe, keine Konsolenfehler.

## Schritt 4: Sichtweite, Felder und Gras (`feature/final-4-sichtweite`)
Rückweg davor: `entwicklung` = `d81ecbf`, `main` = `312f1ca`.
- **Gras:** drei Stufen wie beim Schilf auf festen Plätzen: feine Halme, einfache Halme bis 60 m, Büschel als Bild bis 270 m. Mit Rispen, trockenen Halmen, Farbflecken und Wind. Boden und Gras rechnen dieselbe Farbe.
- **Felder:** Büschel aus den echten Pflanzen, ausgefranster Rand, Fahrgassen und platt gefahrene Bahnen auch in der Ferne. Erst dahinter die Decke mit Struktur.
- **Büsche und Hecken** sind bis 430 m zu sehen (vorher 200 m). Baumbilder blenden weich ein.
- **Einstellung** Grafik → „Sichtweite und Gras“: Niedrig, Mittel (Start), Hoch. Unter 28 Bildern je Sekunde über mehr als 5 Sekunden schaltet das Spiel eine Stufe herunter und meldet es.
- **Test-Menü:** „Leistung messen“ (60 Sekunden, erst alt, dann neu, „Ergebnis kopieren“) und „Darstellung: neu/alt“.

![Vorher und nachher](bilder_final/4_vergleich.jpg)

**Messwerte im Juli mit 24 Stück Wild, vorher → Mittel** (Zeichenzeit im Testbrowser ohne Grafikkarte, nur zum Vergleich)

| Blickpunkt | Aufrufe | Tsd. Dreiecke | Zeichenzeit ms |
|---|---|---|---|
| Mais | 165 → 151 | 2071 → 1830 | 596 → 596 |
| Weizen | 168 → 166 | 2070 → 1526 | 528 → 468 |
| Gutsfelder | 190 → 188 | 1864 → 1560 | 586 → 552 |
| Rübenfeld | 177 → 171 | 1997 → 1533 | 519 → 488 |
| Moor | 146 → 140 | 1767 → 1446 | 467 → 424 |
| Moorfelder | 187 → 176 | 2153 → 1568 | 556 → 491 |
| Wald | 163 → 162 | 1388 → 1294 | 773 → 772 |
| Brunftwiese | 180 → 176 | 1911 → 1498 | 560 → 543 |
| Stadt | 285 → 279 | 2464 → 2200 | 426 → 407 |
| Lodge | 242 → 233 | 2760 → 2140 | 676 → 615 |
| Turm | 187 → 186 | 1564 → 1273 | 592 → 582 |
| Zielfernrohr | 122 → 114 | 1725 → 1542 | 454 → 437 |

- Grafikspeicher 429 → 435 MB (+1,5 %). „Niedrig“ ist überall sparsamer als vorher. „Hoch“ bleibt unter 280 Aufrufen und 2,8 Mio. Dreiecken.
- Rechenzeit bei Fahrt mit dem Truck (Mitte / 95 %): 0,9 / 1,9 bis 1,3 / 4,8 vorher, 0,9 / 2,5 bis 0,9 / 3,3 jetzt. Kein Bild über 16 ms.
- Wild, gezählte Bildpunkte: stehend auf jeder Stufe etwa gleich (−8 bis +9 %), liegend etwas besser zu sehen als vorher.
- Platt gefahrene Bahn, niedergetretenes Gras, Monat und Jahr springen, Einstellung gemerkt: geprüft. Keine Konsolenfehler.

**Unabhängiger Test:** ein Prüfer, der nicht mitgebaut hat, hat zweimal gemessen und Bilder verglichen, ohne zu wissen, welche Fassung neu ist. Sein Urteil: die neue ist klar schöner und sparsamer (19 bis 40 % weniger Dreiecke bei Fahrten).
- Behoben: Löcher im Maisrand, Wild vom Weizenrand verdeckt, Gras auf den Stellplätzen der Lodge, weiße Halme im Winterwald, gelbe Klötzchen am Weizenrand, Büschel nach einem Monatswechsel erst nach 9 m Bewegung nachgefüllt, Weizenkante ohne Halme.
- Offen, klein: von oben (über 20 m) wirkt fernes Gras etwas gestrichelt und die Wiese wolkig. Kahle Hecken in der Ferne sehen im Winter klotzig aus. Ferne Rüben stehen in lichten Reihen. Ganz dicht am Weizen mit leichtem Zoom sind es 3,1 Mio. Dreiecke (vorher 3,5).
- Zeichenaufrufe in der Stadt: 279 ohne Waffe im Bild. Mit Waffe im Bild und 24 Stück Wild hat der Prüfer 302 gemessen (vorher 305). Diese Grenze war dort schon vorher überschritten.

**Entscheidungen**
- Zwei alte Grasbüschel („wiese_gross“ und „trocken“) entfallen in der neuen Darstellung, die neuen Halme ersetzen sie. Das spart die Zeit, die das dichtere Gras braucht.
- Gras wird auf den höheren Stufen etwas niedriger, damit dichteres Gras nicht mehr Wild verdeckt.
- Die Einstellung liegt im eigenen Test-Schlüssel `treeline-ferne`. Neuer Name: `REVIER.FERNE`, `REVIER.GRAFIK` (keine neuen globalen Namen).

## Schritt 5: Alles einmal durchspielen (`feature/final-5-durchspielen`)
Rückweg davor: `entwicklung` = `25e7763`, `main` = `efd5f3b`.

**Gefunden und behoben**
- **Lodge:** In der Fernansicht fehlten zwei Streifen im Dach (die Verkleinerung hielt sie für „innen“). Weil der Schutz vor Schnee dieselbe Form nutzt, schneite es dort auch ins Haus. `lodge/bau/fern.py` verbessert, `fern.bin` neu erzeugt.
- **Handy:** Der Knopf unter der Urkunde lag unter dem Bildrand, jetzt bleibt er unten sichtbar. „Ablegen“ und „Wildhändler“ an der Trage-Leiste sind jetzt 44 Punkte hoch.
- Prüfskripte: fester Pfad und längere Wartezeiten für den langsamen Testbrowser.

![Urkunde](bilder_final/5_urkunde.jpg)

**Geprüft** (Testbrowser, ohne Konsolenfehler)
- Beide Tutorials mit echtem Ablauf bis zur Urkunde, mit dem neuen Aufbrechen und Neuladen dazwischen. Die Texte stimmen noch.
- Rehbock, Hirsch und Keiler: Schuss, Anschuss, Aufbrechen, Röntgen-Ansicht, Aufnehmen bzw. Aufladen auf den Truck. Danach mit eigenen Teststücken: Metzger mit Quad, Carry, Truck und getragen (immer 75 %), am eigenen Haken aufhängen. Zerwirkt und verkauft wurde der Rehbock.
- Bauen mit jedem Fahrzeug über Kasse und Hof (Hochsitze, Türme, Salzlecke, Futterschale, Schlachthaus); Lodge-Pläne und Fahrten (5/7/12). Schlafen, Schrank, Schnellreise, Einrichten.
- Alte Stände: Baustellen und Ladung nach zweimal Neuladen gleich, Stand ohne Level kommt auf Level 5, halb gebaute und fertige Lodge.
- Wechsel Revier, Story, Freie Jagd: Das Revier behält sein Geld. Winter: im Haus kein Schnee, draußen schon.
- 1180×820, 844×390 und 1440×900: Spiel, Einstellungen, Moduswahl, Schlafen und Einrichten ohne Knopf unter 44 Punkten, Metzger im Bild nur auf 844×390 angesehen. PC: Laufen mit Tasten und Taste E.

**Nicht ganz echt geprüft**
- Den Weg entlang der Fährte bin ich nicht gelaufen, das Prüfskript stellt sich ans Stück. In den Tutorials lief die Nachsuche mit.
- Auf dem PC bin ich im langsamen Testbrowser nur wenige Schritte weit gekommen.
- Kein echtes iPad oder Handy.
