# Prüfungen „Revier (Test)“
1. `bash werkzeuge/testordner.sh`, dann `python3 -m http.server 8000` im Hauptordner.
2. `BILDER=/tmp/bilder/ node daemon.js &` startet den Testbrowser (Port 9900).
3. `./r.sh < 00_start.txt` öffnet das Revier, `./r.sh < 01_helfer.txt` lädt die Helfer, danach die Prüfungen 02–11 einzeln (`05` braucht den Helfer `__ziel` aus `04`).
`v.py name:x:z:blick:neigung:höhe` macht Bilder an festen Stellen. `12`/`13` prüfen die Insel, `14` misst das Revier.
