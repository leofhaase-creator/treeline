# Prüfungen „Hochsitze in allen Flächen und Benennen“
1. Testordner in einer Kopie bauen (`bash werkzeuge/testordner.sh`), `python3 -m http.server 8000` im Hauptordner der Kopie.
2. `BILDER=/tmp/bilder/ node daemon.js 9901 1180x820 "" 1 &` (Port, Größe, Touch 1/0) startet den Testbrowser. Danach `./r.sh 9901 < datei`.
- `00_neu.txt` Revier frisch laden (Helfer `zuFuss`) · `10_kauf_im_sitz.txt` Tippen im Fenster, Sperren auf fremdem Land, Kauf im Sitz, Schuss · `20_alter_stand.txt` alter Stand mit Eigenem auf drei der sechs Punkte, Ausweichen, eigene Namen, Abbau (mit gespeichertem Stand starten) · `30_pc_benennen.txt` Insel am PC (Port mit Touch 0)
- `40_taste_minikarte.txt` gehaltene Taste, eine Meldung, Namen auf der kleinen Karte
- `node ansitz.js guts,stadt,…` Abendansitz im Zeitraffer, zählt freie Stücke bis 220 m im Blickfeld und vergleicht den Bestand.
- Messstrecke: `../wandpraeparate/perf.js`. Alt und neu gleichzeitig messen und die Startreihenfolge tauschen: Wer zuerst startet, ist etwa 10–20 % schneller.
