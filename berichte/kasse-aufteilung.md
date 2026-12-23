# Kasse am Werkstoffhof neu aufgeteilt

Rückweg: `main` = `02bcb2d` (auf `main` ist von diesem Auftrag noch nichts).

## Was gebaut
Altes Aussehen, neue Aufteilung: statt fünf Reitern alles auf einer Seite in drei Spalten.
- Links „Deine Baustellen“ mit „Alles Fehlende kaufen“
- Mitte Holz, Baumaterial, Futter und Salz
- Rechts Baupläne und Jagdlodge

![iPad](kasse-aufteilung/ipad.jpg)
![Handy](kasse-aufteilung/handy.jpg)

## Geänderte Dateien
`werkzeuge/testordner/revier/revier_kasse.js`, `revier_lodge.js`. Keine Spielstand-Felder, keine neuen globalen Namen (nur `REVIER.KASSE.zeile`).

## Getestet (Testbrowser)
1180×820, 1180×740, 1366×768: alles ohne Scrollen sichtbar, Knöpfe mindestens 44 Punkte. 844×390: man muss scrollen.
Holz, Steine, Mais, Bauplan und „Alles Fehlende“ kaufen geht, keine Seitenfehler. Echtes iPad nicht geprüft.

## Entscheidungen und offene Punkte
- Bei den Bauplänen steht nur noch, was man an Material braucht; die kurzen Beschreibungssätze sind weg, damit alles auf eine Seite passt.
- `browsertests/revier4/bilder_ui.txt` klickt noch auf die alten Reiter (macht nur Bilder, bricht nicht ab).
- Die Laden-Testseite `test/laden/` bleibt stehen, bis sie nicht mehr gebraucht wird.

## Was ist neu (Vorschlag)
Die Kasse am Werkstoffhof zeigt jetzt alles auf einer Seite.
