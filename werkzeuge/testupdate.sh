#!/bin/bash
# Baut den Test-Kanal test-update/ (Seite: …/treeline/test-update/) aus dem aktuellen Stand – genau wie testordner.sh den Ordner test/ baut,
# aber mit eigenem Speicher-Präfix tlupdate: (echte Spielstände und der Testordner test/ bleiben unberührt) und Hinweis „TEST-UPDATE“.
# Test-Hilfen (Start ohne Anmeldung, Testgeld, Test-Menü) kommen wie im Testordner aus werkzeuge/testordner/ dazu.
# Modelle, Bilder und three.js kommen aus dem Hauptordner (<base href="../">).
set -e
cd "$(dirname "$0")/.."
O=test-update
rm -rf $O && mkdir -p $O/js
cp js/*.js $O/js/
cp werkzeuge/testordner/testhilfen.js $O/js/
# Testordner-Pfade auf den eigenen Ordner umbiegen (Laden-Seite, Speicher-Präfix beim Zurücksetzen)
sed -i "s#SHOP_DIR=window.TL_TESTORDNER?'test/'#SHOP_DIR=window.TL_TESTORDNER?'$O/'#" $O/js/ui.js
sed -i "s#'tltest:')===0)raw.push(k.slice(7))#'tlupdate:')===0)raw.push(k.slice(9))#;s#'tltest:')===0)rs.push(k.slice(7))#'tlupdate:')===0)rs.push(k.slice(9))#" $O/js/testhilfen.js
grep -q "'$O/'" $O/js/ui.js && ! grep -q "tltest:" $O/js/testhilfen.js
SHIM='<base href="../"><script>window.TL_TESTORDNER=true;window.TL_TESTUPDATE=true;(function(){var P="tlupdate:",S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem;S.getItem=function(k){return g.call(this,P+k)};S.setItem=function(k,v){return s.call(this,P+k,v)};S.removeItem=function(k){return r.call(this,P+k)};if(window.top===window)addEventListener("DOMContentLoaded",function(){var b=document.createElement("div");b.textContent="TEST-UPDATE";b.style.cssText="position:fixed;left:50%;top:4px;transform:translateX(-50%);z-index:99999;background:#1f6fc8;color:#fff;font:700 11px sans-serif;padding:2px 8px;border-radius:8px;pointer-events:none;opacity:.85";document.body.appendChild(b)})})();</script>'
for f in index.html shop.html; do
  python3 - "$f" "$SHIM" "$O" <<'PY'
import sys
f,shim,O=sys.argv[1],sys.argv[2],sys.argv[3]
s=open(f,encoding='utf-8').read()
i=s.index('<head>')+len('<head>')
s=s[:i]+shim+s[i:]
s=s.replace('src="js/','src="'+O+'/js/')
s=s.replace('<title>','<title>TEST-UPDATE – ',1)
if f=='index.html':
    j=s.rindex('</body>')
    s=s[:j]+'<script src="'+O+'/js/testhilfen.js"></script>\n'+s[j:]
else:
    ende='\n}\n</script>'
    j=s.rindex(ende)
    s=s[:j]+'\n'+open('werkzeuge/testordner/testladen.js',encoding='utf-8').read()+s[j:]
open(O+'/'+f,'w',encoding='utf-8').write(s)
PY
done
echo "$O/ gebaut: $(ls $O/js | wc -l) Skripte"
