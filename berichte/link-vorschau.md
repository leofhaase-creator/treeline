# Link-Vorschau und Google (Dezember 2026)

**Rückweg-Commit (letzter `main`-Stand davor):** `66c87ff`

## Was gebaut wurde
- Wenn jemand den Treeline-Link teilt (WhatsApp, iMessage, Discord, TikTok-Bio) oder googelt, zeigt die Vorschau jetzt Bild, Titel und Beschreibung.
- Echte Adresse geprüft (GitHub-Pages-Eintrag des Repos): `https://leofhaase-creator.github.io/treeline/` – alle Adressen in den Tags sind absolut.
- Vorschaubild `og-image.jpg` (1200×630, 190 KB): aus dem Spiel gerendert (Insel, Kanzel 1, Abendlicht), Hirsch, Alttier und Kalb auf der Lichtung, Hochsitz am Waldrand, Spiel-Logo als Schriftzug in der Mitte (bleibt auch bei quadratischem Zuschnitt sichtbar).

## Geänderte / neue Dateien
- `index.html` – nur `<head>`: Titel, Beschreibung, canonical, Open Graph, Twitter-Card, Icon-Adressen absolut. Am Spiel selbst nichts geändert.
- `og-image.jpg` (neu), `robots.txt` (neu), `sitemap.xml` (neu)
- `berichte/link-vorschau.md`, `berichte/bilder/link-vorschau-anmeldung.png`

## Neue Spielstand-Felder / globale Namen
- Keine.

## Tests
- Echtes Spiel im Testbrowser geladen: Seite lädt, Anmeldung erscheint, keine Fehler im Browser. Alle neuen Tags im Browser ausgelesen.
- `og-image.jpg`, `robots.txt`, `sitemap.xml` werden ausgeliefert, sitemap ist gültiges XML.

## Offene Punkte
- `js/hud2.js` setzt beim Laden den Tab-Titel auf „Treeline“. Für Link-Vorschauen egal (die lesen nur das HTML). Google zeigt evtl. den kurzen Titel. Wenn gewünscht: eine Zeile in `hud2.js` ändern (das wäre eine Spiel-Datei, darum nicht gemacht).
- `robots.txt` wirkt bei Google nur im Hauptordner der Domain (`leofhaase-creator.github.io/robots.txt`), nicht im Unterordner `/treeline/`. Darum die Sitemap einmal in der Google Search Console einreichen.
- `test/index.html` bekommt die neuen Tags erst beim nächsten Lauf von `testordner.sh` (canonical zeigt dann aufs echte Spiel – gewollt).

## Vorschlag „Was ist neu“
- Teilst du den Treeline-Link, erscheint jetzt eine Vorschau mit Bild vom Abendansitz.
