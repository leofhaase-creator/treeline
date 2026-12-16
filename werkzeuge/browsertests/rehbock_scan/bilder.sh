#!/bin/bash
# Bilder für den Bericht: Vorher/Nachher in 1180×820 (Maus) und 844×390 (Touch). Erwartet den Server auf :8801 (siehe aufbau.sh).
cd "$(dirname "$0")"; export OUT=${OUT:-/tmp/rs_bilder}
node pruefen.js 1180 820 0 nachher ansicht:vorn ansicht:seite ansicht:schraeg ansicht:oben nah:1 ansicht:rose
node pruefen.js 1180 820 0 vorher vn:0 ansicht:vorn ansicht:seite ansicht:schraeg ansicht:oben nah:1 ansicht:rose
node pruefen.js 844 390 1 tnachher ansicht:vorn nah:1 klick:#bVN klick:#bVN
node pruefen.js 844 390 1 tvorher vn:0 ansicht:vorn nah:1
