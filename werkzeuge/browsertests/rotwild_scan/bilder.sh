#!/bin/bash
# Bilder für den Bericht: Vorher/Nachher in 1180×820 (Maus) und 844×390 (Touch), Übersicht, Nahbilder. Erwartet den Server auf :8801 (siehe aufbau.sh).
cd "$(dirname "$0")"; export OUT=${OUT:-/tmp/rw_bilder}
node pruefen.js 1180 820 0 nachher ansicht:vorn ansicht:seite ansicht:schraeg ansicht:oben nah:1 ansicht:rose drag:120,30 rad:-300
node pruefen.js 1180 820 0 vorher vn:0 ansicht:vorn ansicht:seite ansicht:schraeg nah:1
node pruefen.js 844 390 1 tnachher ansicht:vorn nah:1 ansicht:rose klick:#bVN klick:#bVN
node pruefen.js 844 390 1 tvorher vn:0 ansicht:vorn nah:1
node alle.js 1180 820 0 alle
VAR=1 node alle.js 844 390 1 talle
node nah.js 1180 820 0 n
python3 blatt.py "$OUT" n
