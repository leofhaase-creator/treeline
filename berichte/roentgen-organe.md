# Neue Organe und Knochen in der Röntgen-Ansicht

Branch `feature/roentgen-organe`. Rückweg: `entwicklung` = `c00393e`, `main` = `02bcb2d` (Stand beim Schreiben; `main` vor dem Bau des Testordners neu notieren).

## Was gebaut
- Die Auswertung nach dem Schuss zeigt im Testordner (Insel und Revier) die neuen Organe und Knochen vom Aufbrechen, bei allen Wildarten, auch beim Fuchs.
- Die Knöpfe „Fell“, „Organe“, „Knochen“ und „Muskeln“ arbeiten wie bisher. Schusskanal und Splitter bleiben gleich.
- Der Schädel ist leicht durchsichtig, damit das Gehirn zu sehen ist.
- Die Farben der Legende passen zu den neuen Organen.
- Die Trefferberechnung ist unverändert: Getauscht wird nur in der Kopie, die die Auswertung zeigt. Am Stück selbst hängen weiter die alten Formen.

Oben Rehbock, unten Keiler. Links alt, Mitte neu, rechts beide übereinander (alt in Blau):

![](bilder_aufbrechen/roentgen_vergleich.jpg)

## Dateien
- Neu: `werkzeuge/testordner/aufbrechen/aufbruch_roentgen.js`, `werkzeuge/testordner/aufbrechen/pruefung/roentgen.js`
- Geändert: `werkzeuge/testordner.sh` (Ladeliste), `CLAUDE.md` (Landkarte). In `js/` nichts.
- Neue Spielstand-Felder: keine. Neue globale Namen: keine (`AUFBRUCH._.roentgen`).

## Tests
- 17 Wildarten: Trefferzone, Weg, Länge und Wildbret-Verlust desselben Schusses sind vor und nach dem Öffnen gleich, am Stück hängen danach weiter die alten Formen. Je Art wurde ein Schuss auf die Brust geprüft.
- Lage: Die Mitte jedes neuen Teils liegt höchstens 8 % der Körperlänge neben der alten. Am größten ist das beim Schädel, weil die alte Form hinten weit über den Kopf hinausging. Für Rehbock, Hirsch, Keiler und Fuchs auch mit Bildern übereinander geprüft.
- Bilder in 1180×820 (Insel und Revier) und 844×390 (Revier), keine Fehler in der Konsole. Das Aufbrechen läuft weiter (Rehbock, Insel).
- Das erste Öffnen einer Auswertung dauert im Testbrowser etwa 0,4–0,8 s statt 0,3–0,45 s, weil mehr Punkte hinter die Haut gesetzt werden.

## Offen
- Auf dem iPad nicht gemessen.
- Der Schuss wurde in der Prüfung direkt berechnet, nicht im Spiel abgegeben.
- Beim Fuchs haben die Hinterläufe eine kleine Lücke. Die war schon in der alten Form da.

## Vorschlag „Was ist neu“
Die Auswertung zeigt jetzt echte Organe und Knochen statt einfacher Formen.
