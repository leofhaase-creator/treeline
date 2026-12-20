#!/bin/bash
# Hilfs-Skripte in die laufende Prüfseite laden (Treiber aus wild_trophaeen/treiber.js muss laufen)
cd "$(dirname "$0")/.."
for f in wild_trophaeen/hilfe.js wild_trophaeen/ts_helfer.js trophaeen_schild/ansicht.js; do
python3 - "$f" <<'PY' | curl -s -m 60 --data-binary @- localhost:9100/q; echo
import json,sys
print("(0,eval)("+json.dumps(open(sys.argv[1]).read())+");1")
PY
done
