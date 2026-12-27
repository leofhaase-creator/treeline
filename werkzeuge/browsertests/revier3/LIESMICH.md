# Prüfungen „Revier 3“ (sieben Flächen)
Testbrowser starten wie in `../revier2/LIESMICH.md`, dann im Ordner `../revier`: `PORT=9900 T=90 ./r.sh < 00_start.txt`, danach `PORT=9900 T=90 ./r.sh < ../revier3/<datei>`. Höchstens drei Browser zugleich, ein kleines Fenster (420×290) ist viel schneller.
- `kauf.txt` alle Flächen über die Tafel kaufen (andere Reihenfolge: `const REIHE=[…];` davor), danach `neu_laden.txt`
- `alter_stand_1.txt` + `alter_stand_2.txt` echter Stand der Fassung davor (Port 8001 = Checkout von vor Revier 3) in die neue Fassung laden
- `bauen.txt` Hochsitz: Acker, Feldrand, Lodge-Grundstück · `schuss.txt` Schuss über die neuen Grenzen (vorher `01_helfer.txt`)
- `wild.txt` Wild je Fläche in Mai, August, Oktober · `zug.txt` Zug der Sauen über eine Nacht · `brunft.txt` echt hingehen
- `moor_tempo.txt` Tempo, Zeit und Strecke bis zum Festfahren (alt und neu) · `bauer.txt` Bauer mit Wartezeit (ersetzt `../revier2b/moor_bauer.txt`)
- `preise.txt` Fahrzeuge, Winden, Wildhändler (Insel und Revier) · `tafel.txt` Reviertafel je Gerät (`const GERAET='handy';`) · `karte.txt` Kartenbilder · `orte.txt` Bilder an festen Orten
- Grenzpunkte ohne Browser: `node ../revier2/daten_test.js`
