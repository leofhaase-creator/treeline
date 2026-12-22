# Prüfungen „Revier Version 2“
1. `bash werkzeuge/testordner.sh`, dann `python3 -m http.server 8000` im Hauptordner.
2. Drei Testbrowser im Ordner `../revier`: `for p in 9900 9901 9902; do PORT=$p BILDER=/tmp/bilder/ node daemon.js & done`.
3. `./lauf.sh datei …` startet bis zu drei Prüfungen nebeneinander, jede mit frischem Revier. Werte für eine Prüfung stehen nach dem Doppelpunkt, z. B. `./lauf.sh "b_fahrt.txt:WEGNR=[0,1]"`, `"g_erlegen.txt:ART='s'"`, `'f_last.txt:MON=8,ORTE=[["Moor",180,470]]'`.
- Ohne Browser: `node daten_test.js` (Grenzpunkte, Wege, Plätze). `modelle.html`/`modelle.js` zeigt einzelne Pflanzen.
- a = Kauf, Laden, alter Stand · b = Fahrt auf allen Wegen · c = fremdes Land (Touch, PC) · e = Spuren und Abrechnung · f = Rechenzeit, Last, Speicher · g = Wild, Brunft, Nachsuche · h = Bauen, Schuss über die Grenze · i = Handy.
- `LT=200` vor dem Aufruf verlängert die Zeitgrenze je Prüfung (nötig für `e_abrechnung.txt`).
- Rechenzeit immer allein messen: mehrere Browser zugleich verfälschen die Werte.
- Bilder der Früchte: `../revier/frucht_bilder.py`.
