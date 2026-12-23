# Prüfungen „Revier Haasenbrück“
Start der Testbrowser wie in `../revier/LIESMICH.md` (Daemon mit `PORT` und `BILDER`), aufrufen aus `../revier/`:
`PORT=9900 ./r.sh < 00_start.txt` (Revier) oder `12_insel.txt` (Insel), dann `../revier4/helfer.txt`, dann die Datei.
- Block 1: Dateien mit 1… (Haltung, Schnee)
- Block 2: `21_kasse` · `22_karte` · `23_fahrten` (alle Bauten × alle Fahrzeuge) · `24_karte_kauf` · `25_alt_1`, dann `25_alt_2` (zweimal, muss gleich bleiben) · `26_holz` (Bilder) · `27_hof` (844×390) · `28_sack` (vorher einen Mais-Sack bestellen) · `29_insel_reste` (Insel)
- Block 3: `31_wahl`, dann `32_tut_1` … `36_tut_7` der Reihe nach (vorher `renderer.setPixelRatio(.3)`, der Browser ist sonst zu langsam; `30_neu` lädt neu) · `37_modi`, `37_modi_b` · `38_alt`, `38_alt_b` · `39_zurueck`, `39_zurueck_b`
