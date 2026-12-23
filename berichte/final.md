# Finale Verbesserungen (Auftrag vom 23.12.2026)
Alles gilt nur im Testordner. Der Hauptordner von `main` (echtes Spiel) bleibt unverändert, kein Release.

**Rückweg vor dem ganzen Auftrag:** `entwicklung` = `c00393e`, `main` = `02bcb2d`.

| Schritt | Stand |
|---|---|
| 1 Röntgen-Ansicht | fertig |
| 2 Lodge drehen, Bett und Schrank | fertig |
| 3 Anschüsse verschwinden | offen |
| 4 Sichtweite, Felder, Gras | offen |
| 5 Durchspielen | offen |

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
