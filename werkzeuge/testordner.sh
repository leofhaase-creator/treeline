#!/bin/bash
# Baut den Testordner test/ aus dem aktuellen Spiel (Seite: …/treeline/test/).
# Eigener Speicher (Präfix tltest:), kein Server, Start ohne Anmeldung, 100.000 $ Startgeld, Testgeld-Trick, ein Knopf „Test“.
# Die Test-Hilfen liegen NICHT in js/ (also nie im echten Spiel), sondern in werkzeuge/testordner/ und kommen nur hier dazu:
#   testhilfen.js → test/index.html (Gast-Start, Startgeld, Testgeld-Trick, Knopf „Test“)
#   trophaeenraum.js, hegetest.js → test/index.html (Trophäenraum mit allen präparierten Trophäen; Hege-Test: Nächster Monat, Gebiet leeren, echte Marken herbeirufen)
#   testladen.js  → test/shop.html  (Startgeld, Testgeld-Trick im Laden) – als Text ans Ende des Laden-Skripts, weil S/save/render dort gekapselt sind
#   revier/       → test/index.html (Spielart „Revier Haasenbrück“: nur bei test/?revier=1, eigener Speicher tlrevier:; Wechsel über moduswahl.js)
# Modelle, Bilder und three.js kommen aus dem Hauptordner (<base href="../">).
set -e
cd "$(dirname "$0")/.."
# Nur die Spiel-Kopie ersetzen – Prüfseiten anderer Aufträge (test/organe.html, test/trophaeen.html …) bleiben.
rm -rf test/js test/index.html test/shop.html test/app && mkdir -p test/js
cp js/*.js test/js/
cp werkzeuge/testordner/testhilfen.js werkzeuge/testordner/trophaeenraum.js werkzeuge/testordner/hegetest.js werkzeuge/testordner/schneefrei.js werkzeuge/testordner/haus_basis.js werkzeuge/testordner/insel_haus.js werkzeuge/testordner/monate.js werkzeuge/testordner/spurenalter.js werkzeuge/testordner/moduswahl.js werkzeuge/testordner/praeparieren.js werkzeuge/testordner/ruckler.js werkzeuge/testordner/sitznamen.js test/js/
cp werkzeuge/testordner/revier/*.js test/js/
# Wild-Haltung (liegen, umfallen, hängen): Insel und Revier
cp werkzeuge/testordner/haltung/*.js test/js/
# Aufbrechen (Hände, Organe, Aufbruch): Insel und Revier; seite.js/vorher.js gehören nur zur Testseite test/aufbrechen/
cp werkzeuge/testordner/aufbrechen/aufbruch*.js test/js/
# Gebäude-Modelle fürs Revier: nur Lader, Daten und Texturen (ohne bau/ und pruefung/)
mkdir -p test/js/gebaeude && cp -r werkzeuge/testordner/revier/gebaeude/gebaeude.js werkzeuge/testordner/revier/gebaeude/daten werkzeuge/testordner/revier/gebaeude/texturen test/js/gebaeude/
# Jagdlodge: Haus, Texturen, Wildmodelle für die Präparate (ohne bau/)
mkdir -p test/js/lodge && cp -r werkzeuge/testordner/revier/lodge/daten test/js/lodge/
rm -rf test/app && cp -r werkzeuge/testordner/app test/app
SHIM='<base href="../"><script>window.TL_TESTORDNER=true;window.TL_REVIER=/[?&]revier=1(&|$)/.test(location.search);try{if(!window.TL_REVIER&&window.parent!==window&&window.parent.TL_REVIER)window.TL_REVIER=true}catch(e){}window.TL_PRAEFIX=window.TL_REVIER?"tlrevier:":"tltest:";(function(){var P=window.TL_PRAEFIX,S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem;S.getItem=function(k){return g.call(this,P+k)};S.setItem=function(k,v){return s.call(this,P+k,v)};S.removeItem=function(k){return r.call(this,P+k)};if(window.top===window)addEventListener("DOMContentLoaded",function(){var b=document.createElement("div");b.textContent=window.TL_REVIER?"TEST · REVIER":"TEST";b.style.cssText="position:fixed;left:50%;top:4px;transform:translateX(-50%);z-index:99999;background:#c8461f;color:#fff;font:700 11px sans-serif;padding:2px 8px;border-radius:8px;pointer-events:none;opacity:.85";document.body.appendChild(b)})})();</script>'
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
if f=='index.html':
    # Revier (nur bei ?revier=1): Landschaft, Modelle und Welt direkt nach world.js, damit Lodge, Kanzel und Grenzen für alle Skripte stimmen
    rev=lambda *n:'<script>if(window.TL_REVIER)document.write('+'+'.join("'<script src=\"test/js/"+k+".js\"><\\/script>'" for k in n)+')</script>\n'
    insel=lambda k:rev(k).replace("if(window","if(!window",1)
    w='<script src="test/js/world.js"></script>'
    assert s.count(w)==1
    s=s.replace(w,w+'\n'+rev('revier_preise','revier_daten','revier_sitze','revier_modelle','revier_frucht','revier_schilf','revier_ferne','revier_welt'),1)
    j=s.rindex('</body>')
    # testhilfen.js zuerst; Trophäenraum und Hege-Test brauchen das fertige Spiel (HT, WB) und kommen danach
    s=s[:j]+'<script src="test/js/testhilfen.js"></script>\n<script src="test/js/ruckler.js"></script>\n<script src="test/js/trophaeenraum.js"></script>\n<script src="test/js/hegetest.js"></script>\n'+''.join('<script src="test/js/'+k+'.js"></script>\n' for k in ('haltung','haltung_haken','haltung_zustand','haltung_spiel','aufbruch_teile','aufbruch_organe','aufbruch_knochen','aufbruch_haende','aufbruch_bauch','aufbruch','aufbruch_spiel','aufbruch_roentgen','schneefrei','monate','spurenalter','praeparieren','gebaeude/gebaeude','haus_basis'))+insel('insel_haus')+rev('revier_flur','revier_spiel','revier_moor','revier_karte','revier_haus','revier_handel','revier_kasse','revier_bauholz','revier_praep','revier_parkplatz','revier_lodge','revier_modus','revier_grafik')+'<script src="test/js/sitznamen.js"></script>\n<script src="test/js/moduswahl.js"></script>\n'+s[j:]
else:
    ende='\n}\n</script>'   # Ende des gekapselten Laden-Skripts
    j=s.rindex(ende)
    s=s[:j]+'\n'+open('werkzeuge/testordner/revier/revier_preise.js',encoding='utf-8').read()+open('werkzeuge/testordner/testladen.js',encoding='utf-8').read()+s[j:]
open('test/'+f,'w',encoding='utf-8').write(s)
PY
done
# Neue Modelle, die das echte Spiel noch nicht hat (Gras, Damhirsch-Schaufeln): Kopie in test/models/
rm -rf test/models && mkdir -p test/models/trophaeen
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
echo "test/ gebaut: $(ls test/js | wc -l) Skripte"
