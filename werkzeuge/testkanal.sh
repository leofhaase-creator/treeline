#!/bin/bash
# Baut den Test-Kanal test-modi/ (Auftrag Spielmodi) aus dem aktuellen Stand dieses Branches (Seite: …/treeline/test-modi/).
# Wie werkzeuge/testordner.sh, aber: eigener Ordner, Schalter window.TL_TESTKANAL='modi', eigener Speicher (Präfix tlmodi:),
# Start als Gast ohne Anmeldung und ohne Server, Schild „TEST MODI“. KEIN Testgeld-Trick, normales Startgeld.
# Modelle, Bilder und three.js kommen aus dem Hauptordner (<base href="../">).
set -e
cd "$(dirname "$0")/.."
rm -rf test-modi && mkdir -p test-modi/js
cp js/*.js test-modi/js/
SHIM='<base href="../"><script>window.TL_TESTKANAL="modi";(function(){var P="tlmodi:",S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem;S.getItem=function(k){return g.call(this,P+k)};S.setItem=function(k,v){return s.call(this,P+k,v)};S.removeItem=function(k){return r.call(this,P+k)};if(window.top===window)addEventListener("DOMContentLoaded",function(){var b=document.createElement("div");b.textContent="TEST MODI";b.style.cssText="position:fixed;left:50%;top:4px;transform:translateX(-50%);z-index:99999;background:#2f6fb0;color:#fff;font:700 11px sans-serif;padding:2px 8px;border-radius:8px;pointer-events:none;opacity:.85";document.body.appendChild(b)})})();</script>'
for f in index.html shop.html; do
  python3 - "$f" "$SHIM" <<'PY'
import sys
f,shim=sys.argv[1],sys.argv[2]
s=open(f,encoding='utf-8').read()
i=s.index('<head>')+len('<head>')
s=s[:i]+shim+s[i:]
s=s.replace('src="js/','src="test-modi/js/')
s=s.replace('<title>','<title>TEST MODI – ',1)
open('test-modi/'+f,'w',encoding='utf-8').write(s)
PY
done
echo "test-modi/ gebaut: $(ls test-modi/js | wc -l) Skripte"
