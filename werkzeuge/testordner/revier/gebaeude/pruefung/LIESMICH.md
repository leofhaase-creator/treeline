# Prüfungen der Gebäude-Modelle
Vorher im Hauptordner: `python3 -m http.server 8123`. Dann mit `NODE_PATH=$(npm root -g)`:
- `node foto.js huette [a,i1]` – Bilder nach `/tmp/b_<name>_<bild>.jpg`, Kameras in `sicht_<name>.json`.
- `node tuer.js [namen]` – durch jede Tür hin und zurück, geschlossene Tür hält auf, von außen erreichbare Bodenflächen offen/zu.
- `node flacker.js name …` – Kamera 2 mm verschieben, Klumpen stark geänderter Bildpunkte zählen.
- `node seite.js [adresse]` – Ansichtsseite auf iPad quer, Handy quer und PC bedienen.
