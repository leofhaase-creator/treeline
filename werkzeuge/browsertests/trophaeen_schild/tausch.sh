#!/bin/bash
# Geänderte js-Dateien in die laufende Prüfseite tauschen (ohne Neustart). Aufruf: tausch.sh   (kopiert js/ nach /tmp/play und tauscht HT, RWS)
D=$(cd "$(dirname "$0")/../../.." && pwd)
cp "$D"/js/*.js /tmp/play/test/js/
Q="$D/werkzeuge/browsertests/wild_trophaeen/q.sh"
python3 - <<'PY' | curl -s -m 300 --data-binary @- localhost:9100/q; echo
import json
src=open('/home/user/treeline/werkzeuge/browsertests/trophaeen_schild/ansicht.js').read()
print("(0,eval)("+json.dumps(src)+");(async()=>{const a=await Z2.tausch('test/js/rotwildscan.js','RWS',null,'laden');const b=await Z2.tausch('test/js/hirschtrophaeen.js','HT','// ===================== Einbau ins Spiel','load');return [a,b]})()")
PY
