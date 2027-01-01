# Einbau: Handy, Kleidung, Kreis-Knöpfe, Wildkameras

Branch `feature/einbau-handy-kleidung` (Basis `entwicklung` = `a1c4965`). Nur der Testordner wird gebaut, das echte Spiel bleibt unverändert.

**Rückweg:** letzter Stand von `main` vor diesem Auftrag: `b68470e`.

## Was gebaut ist

1. **Steuerung:** wie im heutigen Spiel. In der Handy-Kamera kann man weiter laufen (Laufknopf links unten, Tasten W A S D), die Fahrbedienung bleibt sichtbar. Alle Karten folgen dem Finger.
2. **Kreis-Knöpfe:** „Rucksack“ (Handy, Taschenlampe, Waffe wechseln, Wildkamera aufhängen), „Haltung“, „Locken“. PC: U = Rucksack, I = Handy, Q = Locken.
3. **Locken:** Reh, Rotwild, Damwild, Fuchs, je eigener Ton, Wirkung nach Monat, gemeinsame Wartezeit, schlechter Wind und zu oft vergrämen.
4. **Wetter:** je Monat Temperatur mit Tagesgang, Nebel, Schnee; für diesen und den nächsten Monat fest im Spielstand.
5. **Handy:** Wind-Karte mit ziehenden Strichen, Wetter, Jagdzeiten, Wildkameras, Telefon (Bauer im Revier, Förster), Bestellen mit Palette, Kamera, Galerie, Foto-Aufgaben. Ohne Wildhändler, Munition, Werkstatt, Ersatzteile. Das Gerät kommt ohne sichtbare Finger ins Bild.
6. **Kleidung:** Kleiderschrank in Jagdhütte und großer Lodge (Halle, links neben der Tür zum Kaminzimmer). Ärmel und Handschuhe passen zur Kleidung. Tarnung und Leise wirken aufs Wild (50 = wie früher), Wärme macht bei starkem Unterschied bis 15 % langsamer. Die Figur sieht man im Schrank, auf dem Quad/Carry von außen und auf Selbstbildern.
7. **Wildkameras:** eigenes Modell (ca. 1.660 Dreiecke nah, Gurt um den Stamm), 150 $ im Laden unter Extras (Story/Revier mit Forschungsknoten), höchstens 6. Aufnahmen nur von echtem Wild, tags farbig, nachts grau, höchstens 20 je Kamera. Bilder nur auf dem Gerät.

## Geänderte und neue Dateien

Neu: `js/kreise.js`, `js/locken.js`, `js/wetter.js`, `js/handy_start.js`, `js/handy/`, `js/bestellung.js`, `js/kleidung.js`, `js/figur/`, `models/figur/`, `js/wildkamera.js`, `werkzeuge/browsertests/einbau/`.
Geändert: `index.html`, `shop.html`, `js/save.js`, `js/wind.js`, `js/animals.js`, `js/player.js`, `js/modi.js`, `js/desktop.js`, `js/ui.js`, `js/steuerung.js`, `js/bauen.js`, `js/jahreslauf.js`, `js/revier/revier_handel.js`, `js/revier/revier_lodge.js`, `js/revier/revier_spiel.js`, `js/revier/revier_welt.js`, `werkzeuge/testordner.sh`, `werkzeuge/browsertests/revier/daemon.js`, `CLAUDE.md`.

## Spielstand

`SAVE_V` 13 → **14**. Neue Felder: `wetter`, `kleidung`, `wkam`, `bestell`, `handy`; im Laden-Teil `wkam` (Anzahl gekaufter Kameras). Alte Stände bleiben vollständig, Kleidung startet passend zum Monat.

## Neue globale Namen

`KREIS`, `LOCKEN`, `WETTER`, `HANDY`, `BESTELL`, `KLEIDUNG`, `FIGUR`, `FIGUR_WERTE`, `FIGUR_STOFF`, `FIGUR_BEWEGEN`, `WKAM`.

## Tests (Testbrowser)

- Migration v14: alle OK.
- Richtungs-Test mit dem Finger (20 Prüfungen, alle OK): Handy-Kamera, Laufen, Tasten, Windkarte, Bestellkarte, Kleiderschrank.
- Maus am PC (`maus.txt`): Handy-Kamera dreht genau wie das Spiel, ein Klick allein dreht nichts. Echtes Fangen der Maus geht im Testbrowser nicht.
- Kreis-Knöpfe, Apps, Bestellung bis Palette mit Neuladen, Säcke gestapelt, Umziehen, Kälte und Hitze, Selbstbild, Fahrer auf Quad und im Carry.
- Alle vier Lockrufe in gutem und falschem Monat.
- Wildkamera: im Laden kaufen, aufhängen, Bild bei Tag und Nacht, Bild nach Monatswechsel, umbenennen, abnehmen.
- Rechenzeit bei 4-fach gebremstem Prozessor: neue Dateien zusammen 0,05 %.

## Prüfer-Runde (1)

Ein getrennter Prüfer fand unter anderem: Windrichtung im Handy verkehrt herum, Jäger auf dem Selbstbild unsichtbar, schwarzer Himmel in der Handy-Kamera, Knöpfe übereinander (kleiner Bildschirm), PC-Taste I und Maus, Hände auf dem Quad. Diese Punkte sind behoben.

## Offene Punkte

- Nicht auf einem echten iPad oder Laptop geprüft. Am Laptop bitte ausprobieren: Kommt die Maus nach dem Schließen von Handy oder Kreis von selbst zurück? Sonst wie bisher Esc und „Weiterjagen“.
- Wildkamera: Das Wild steht im Bild immer vor dem Hintergrund, auch wenn in echt ein Ast davor wäre. Der Hintergrund stammt vom Aufhängen oder vom letzten Besuch in diesem Monat.
- Kleiderschrank auf kleinem Bildschirm (844×390): der Satz „Angenehm um … °C“ ist nicht zu sehen, nur die Balken.
- Im Fahrzeug gibt es die Kreis-Knöpfe nicht, das Handy also erst nach dem Aussteigen.
- Höchstens 48 Säcke Futter je Bestellung.
- Nicht im Browser geprüft: alter Spielstand in den drei Modi (nur Migrationstest), Forschungsknoten der Wildkamera in Story und Revier, Kamerabild „in Galerie sichern“, Palette im Revier direkt an der Baustelle nutzen und aufs Fahrzeug verladen, Monatswechsel durch Schlafen (geprüft nur der Monatssprung).
- Carry: am Radkasten kann eine Schuhspitze leicht durchscheinen.
- Die Figur wirkt etwas puppenhaft (siehe `berichte/figur.md`).

## Testordner

Gebaut und nach `main` gebracht (zuletzt `20ed32e`, nur `test/`), online geprüft: https://leofhaase-creator.github.io/treeline/test/ – geänderte Dateien online gleich, Seite startete ohne Fehler. Pull Request #56 ist offen und nicht gemergt. Wird der Testordner vorher neu aus `entwicklung` gebaut, verschwinden die neuen Sachen dort wieder.

## Vorschlag „Was ist neu“

„Neu: Dein Handy mit Windkarte, Wetter und Bestellungen. Dein Jäger hat einen Kleiderschrank. Und du kannst Wildkameras aufhängen.“
