# Finale Verbesserungen (Auftrag vom 23.12.2026)
Alles gilt nur im Testordner. Der Hauptordner von `main` (echtes Spiel) bleibt unverändert, kein Release.

**Rückweg vor dem ganzen Auftrag:** `entwicklung` = `c00393e`, `main` = `02bcb2d`.

| Schritt | Stand |
|---|---|
| 1 Röntgen-Ansicht | fertig |
| 2 Lodge drehen, Bett und Schrank | offen |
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
