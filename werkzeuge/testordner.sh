#!/bin/bash
# Baut den Testordner test/ aus dem aktuellen Spiel (Seite: …/treeline/test/).
# Eigener Speicher (Präfix tltest:, Revier tlrevier:), kein Server, Start ohne Anmeldung, 100.000 $ Startgeld, Testgeld-Trick, ein Knopf „Test“.
# Das Spiel selbst ist js/ (samt Unterordnern). Nur im Test dazu kommen aus werkzeuge/testordner/:
#   testhilfen.js      Gast-Start, Startgeld, Testgeld-Trick, Knopf „Test“ (Zeit springen, Level, Geld)
#   ruckler.js, trophaeenraum.js, hegetest.js    Ruckler aufzeichnen, Trophäenraum, Hege-Test
#   testende.js        Speicher ohne Konto (Trophäen aller Modi, Präparate, Moduswechsel)
#   leistung_messen.js, lodge_material.js        werden in die Testkopie der Revier-Dateien eingesetzt (Leistung messen, alte Darstellung; Lodge-Material)
#   testladen.js       Startgeld und Testgeld-Trick im Laden – als Text ans Ende des Laden-Skripts, weil S/save/render dort gekapselt sind
# Modelle, Bilder und three.js kommen aus dem Hauptordner (<base href="../">).
set -e
cd "$(dirname "$0")/.."
# Nur die Spiel-Kopie ersetzen – Prüfseiten anderer Aufträge (test/organe.html, test/laden/, test/kasse/, test/aufbrechen/ …) bleiben.
rm -rf test/js test/index.html test/shop.html test/app && mkdir -p test/js
cp -r js/. test/js/
W=werkzeuge/testordner
cp $W/testhilfen.js $W/ruckler.js $W/trophaeenraum.js $W/hegetest.js $W/testende.js test/js/
python3 - <<'PY'
for ziel,marke,quelle in [('test/js/revier/revier_grafik.js','// (Test-Einschub „Leistung messen“)\n','leistung_messen.js'),('test/js/revier/revier_lodge.js','// (Test-Einschub „Lodge-Material“)\n','lodge_material.js')]:
    s=open(ziel,encoding='utf-8').read();assert marke in s,ziel
    open(ziel,'w',encoding='utf-8').write(s.replace(marke,open('werkzeuge/testordner/'+quelle,encoding='utf-8').read(),1))
PY
# Alter Ort für Testseiten anderer Aufträge (test/laster/ lädt test/js/haltung.js)
cp js/haltung/haltung.js test/js/haltung.js
rm -rf test/app && cp -r $W/app test/app
SHIM='<base href="../"><script>window.TL_TESTORDNER=true;window.TL_BASIS="test/";window.TL_REVIER=/[?&]revier=1(&|$)/.test(location.search);try{if(!window.TL_REVIER&&window.parent!==window&&window.parent.TL_REVIER)window.TL_REVIER=true}catch(e){}window.TL_ZIEL=window.TL_REVIER?null:(/[?&]modus=(frei|story)(&|$)/.exec(location.search)||[])[1]||null;window.TL_PRAEFIX=window.TL_REVIER?"tlrevier:":"tltest:";(function(){var P=window.TL_PRAEFIX,S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem;S.getItem=function(k){return g.call(this,P+k)};S.setItem=function(k,v){return s.call(this,P+k,v)};S.removeItem=function(k){return r.call(this,P+k)};if(window.TL_REVIER)try{window.TL_BOOT=JSON.parse(localStorage.getItem("treeline-gast")||"null")}catch(e){}if(window.top===window)addEventListener("DOMContentLoaded",function(){var b=document.createElement("div");b.textContent=window.TL_REVIER?"TEST · REVIER":"TEST";b.style.cssText="position:fixed;left:50%;top:4px;transform:translateX(-50%);z-index:99999;background:#c8461f;color:#fff;font:700 11px sans-serif;padding:2px 8px;border-radius:8px;pointer-events:none;opacity:.85";document.body.appendChild(b)})})();</script>'
for f in index.html shop.html; do
  python3 - "$f" "$SHIM" <<'PY'
import sys
f,shim=sys.argv[1],sys.argv[2]
s=open(f,encoding='utf-8').read()
i=s.index('<head>')+len('<head>')
s=s[:i]+shim+s[i:]
s=s.replace('src="js/','src="test/js/')
s=s.replace('<title>','<title>TEST – ',1)
if f=='index.html':
    # Eigene Test-App auf dem Homescreen (Icon mit TEST-Band, startet in test/)
    s=s.replace('href="manifest.webmanifest"','href="test/app/manifest.webmanifest"',1)
    s=s.replace('href="img/icon180.png"','href="test/app/icon180.png"',1)
    s=s.replace('content="Treeline">','content="Treeline TEST">',1)
    # testhilfen.js zuerst; Trophäenraum und Hege-Test brauchen das fertige Spiel (HT, WB); testende.js ganz zum Schluss
    m='<script src="test/js/haltung/haltung.js"></script>'
    assert s.count(m)==1
    s=s.replace(m,''.join('<script src="test/js/'+k+'.js"></script>\n' for k in ('testhilfen','ruckler','trophaeenraum','hegetest'))+m,1)
    j=s.rindex('</body>')
    s=s[:j]+'<script src="test/js/testende.js"></script>\n'+s[j:]
else:
    ende='\n}\n</script>'   # Ende des gekapselten Laden-Skripts
    j=s.rindex(ende)
    s=s[:j]+'\n'+open('werkzeuge/testordner/testladen.js',encoding='utf-8').read()+s[j:]
open('test/'+f,'w',encoding='utf-8').write(s)
PY
done
# Neue Modelle, die das echte Spiel noch nicht hat (Gras, Damhirsch-Schaufeln): Kopie in test/models/
rm -rf test/models && mkdir -p test/models/trophaeen
cp -r models/figur test/models/   # Figur und Kleidung (js/figur/)
[ -f models/gras2.bin ] && cp -r models/gras2.bin models/gras2 test/models/
[ -f models/trophaeen/damhirsch_schaufeln.bin ] && cp models/trophaeen/damhirsch_schaufeln.bin test/models/trophaeen/
# Rehbock-Stufen aus Scans (Prüfseite rehbock-scan-1215): je Stufe Form (TLR2) + Farb- und Normalentextur
[ -d models/trophaeen/rehbock_stufen ] && cp -r models/trophaeen/rehbock_stufen test/models/trophaeen/
# Rotwild-Geweihe aus Scans (Prüfseite rotwild-scan-1216): je Stufe Form (TLH1) + Farb- und Normalentextur
[ -d models/trophaeen/rotwild_stufen ] && cp -r models/trophaeen/rotwild_stufen test/models/trophaeen/
# Damhirsch-Scan: Scan-Hirsch, alte Schaufeln (für ?alt=1) und die Prüfseiten damhirsch_scan / damwild_stufen
[ -d models/damwild_scan ] && cp -r models/damwild_scan test/models/
for f in werkzeuge/testordner/seiten/*; do [ -f "$f" ] && cp "$f" test/; done
# Kirrung-Update: Schlachthaus-Hütte, Futtersack, Futtertrog, Pfahl (Salzleckstein)
[ -d models/kirrung ] && cp -r models/kirrung test/models/
# Bauen-Update: Hochsitze, Futterschale, Salzlecke, Holz
[ -d models/bauen ] && cp -r models/bauen test/models/
echo "test/ gebaut: $(find test/js -name '*.js' | wc -l) Skripte"
