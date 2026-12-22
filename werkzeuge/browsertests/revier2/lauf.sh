#!/bin/bash
# Prüfungen nebeneinander in den Browsern 9900, 9901, 9902:  lauf.sh datei[:VARIABLE=wert] …   (jede startet das Revier frisch)
# LT=… Zeitgrenze je Prüfung in Sekunden
cd "$(dirname "$0")/../revier"; i=0
for t in "$@"; do P=$((9900+i)); d=${t%%:*}; v=""; [[ $t == *:* ]] && v="const ${t#*:};"
st=00_start.txt; [[ $d == *pc.txt ]] && st=00_start_pc.txt; [[ $d == *handy.txt ]] && st=00_start_handy.txt
( a=$(PORT=$P T=90 ./r.sh < $st | grep -o 'fehler.*\|ERR.*\|FEHLER.*'); PORT=$P T=60 ./r.sh < 01_helfer.txt >/dev/null; echo "== $t $a
$( (echo "$v"; cat ../revier2/$d) | PORT=$P T=${LT:-115} ./r.sh)" )& i=$((i+1)); done; wait
