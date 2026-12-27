# Laden-Designs (Testseite)
Seite: `index.html` (läuft in jedem Ordner, braucht keine Spieldateien und speichert nichts).
`laden.js` = gemeinsamer Kern (`LADEN.oeffnen`), `theke.js` · `katalog.js` · `kacheln.js` · `werkbank.js` = Designs, `seite.js` = Testleiste mit Spielgeld.
`waren.js` ist erzeugt: `node bau/waren.js <daten.json>`. Bilder in `bild/` sind aus den Spielmodellen gerendert (`bau/snap.js`, `bau/bilder_*.js`, im Testbrowser mit laufendem Revier).
Prüfen: `node bau/pruefen.js <URL> <Bildordner>` (alle Ansichten) und `node bau/bedienen.js <URL> <Bildordner>` (Kaufen, Ausrüsten, Tasten).
Hinweis: `bau/bilder_*.js` enthalten feste Pfade aus der Bau-Sitzung (Zielordner); vor neuem Rendern anpassen. `bild/*_k.webp` = beschnittene Standbilder für das Regal der „Theke“ (mit Pillow auf den sichtbaren Teil zugeschnitten).
