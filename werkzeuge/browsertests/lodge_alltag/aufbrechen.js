// Lodge-Alltag: Aufbrechen ist Pflicht (Hinweis, Knopf „Aufbrechen“, danach Auswertung), Ausnahmen (Fuchs, alte Stücke), Haupt-ansehen-Knopf.
// Vorher: bash werkzeuge/browsertests/wild_trophaeen/prep.sh && (cd /tmp/play && python3 -m http.server 8000 &)
// Aufruf: BILDER=berichte/bilder_lodge_alltag/ VP='{"w":844,"h":390}' TAG=_844 node werkzeuge/browsertests/lodge_alltag/aufbrechen.js
const {W,spiel,draussen}=require('../update/u.js');
const fs=require('fs');process.env.BILDER=process.env.BILDER||'berichte/bilder_lodge_alltag/';fs.mkdirSync(process.env.BILDER,{recursive:true});
let bad=0;const c=(n,f)=>{if(!f)bad++;console.log((f?'OK    ':'FEHLER ')+n)};
(async()=>{const {b,pg}=await spiel(JSON.parse(process.env.VP||'{}'));const T=process.env.TAG||'';
 try{await draussen(pg);
 await pg.q('shopLoad();SH.money=2000;shopSave();renderHud()');
 // Stück 70 m vor der Kanzel, echter Schuss (wie release/spiel.js)
 await pg.q(`(()=>{let a=makeAnimal('rehbock');a.g.userData.animal=a;scene.add(a.g);animals.push(a);
    for(const x of animals)if(x!==a&&x.g.position.y>-100)x.g.position.y-=500;
    const f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();const p=cam.position.clone().addScaledVector(f,70);p.y=heightAt(p.x,p.z);
    a.g.position.copy(p);a.g.rotation.set(0,Math.atan2(f.x,f.z)+Math.PI/2,0);a.v=0;a.state='stand';a.wait=999;a.g.updateMatrixWorld(true);window._ta=a;return a.kk})()`);
 await pg.q("optWant='scope'");await W(2500);
 const schuss=()=>pg.q(`(()=>{const a=window._ta,fr=bodyFrame(a);const t=new THREE.Vector3(0,fr.yB+.42*(fr.yT-fr.yB),fr.zf-.22*(fr.zf-fr.zr));a.g.localToWorld(t);
    const dx=t.x-cam.position.x,dz=t.z-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(t.y-cam.position.y,Math.hypot(dx,dz));cam.lookAt(t);cam.updateMatrixWorld();cool=0;boltT=1;relT=-1;fire();return mag})()`);
 await schuss();await W(7000);let st=await pg.q('window._ta.state');
 if(st!=='down'){await pg.q('window._ta.wait=999');await schuss();await W(7000);st=await pg.q('window._ta.state')}
 c('Rehbock liegt nach dem Schuss',st==='down');
 await pg.q("optWant=null");await W(800);
 // zu Fuß ans Stück
 await pg.q(`(()=>{const a=window._ta;PL.onFoot=true;PL.x=a.g.position.x+1.6;PL.z=a.g.position.z+1.2;document.body.classList.add('walk');updatePirsch(.016);updateInteract();return 1})()`);await W(2500);
 const lab=await pg.q("(()=>{const b=document.getElementById('harvest');return b.style.display+'|'+b.textContent})()");console.log('Knopf:',lab);
 c('Knopf „Stück ansehen“ sichtbar',/grid\|Stück ansehen/.test(lab));
 await pg.shot('1_knopf'+T);
 // 1) Drücken ohne Aufbrechen → Hinweis, keine Auswertung
 await pg.q('harvest()');await W(700);
 const h1=await pg.q(`({hinw:getComputedStyle(document.getElementById('wkHinw')).display,rev:revOpen,geb:window._ta.harvested,auf:!!window._ta.aufgebrochen,btn:document.getElementById('wkAufB').textContent})`);console.log(JSON.stringify(h1));
 c('Hinweis erscheint (display flex) mit Knopf „Aufbrechen“',h1.hinw==='flex'&&/Aufbrechen$/.test(h1.btn));
 c('Noch keine Auswertung, Stück nicht geborgen',!h1.rev&&!h1.geb&&!h1.auf);
 await pg.shot('2_hinweis'+T);
 // direkte Wege sind ebenfalls gesperrt: Aufnehmen, Verkaufen
 const g0=await pg.q('SH.money');await pg.q("wkPickup(window._ta,'trag')");await W(300);
 const p1=await pg.q('({carry:!!WK.carry,geb:window._ta.harvested})');c('Aufnehmen (E / wkPickup) ohne Aufbrechen blockiert',!p1.carry&&!p1.geb);
 await pg.q('wkSellField(window._ta)');await W(300);const g1=await pg.q('({g:SH.money,geb:window._ta.harvested})');c('Verkaufen ohne Aufbrechen blockiert (Geld gleich, nicht geborgen)',g1.g===g0&&!g1.geb);
 // E-Taste (Laptop) geht über harvest(): gleicher Hinweis
 await pg.q("document.getElementById('wkHinw').style.display='none'");await pg.keyboard.press('e');await W(500);
 c('Laptop: echte Taste E gibt ebenfalls den Hinweis',await pg.q("getComputedStyle(document.getElementById('wkHinw')).display==='flex'"));
 // „Später“ schließt
 await pg.q("document.getElementById('wkHinwZu').click()");await W(300);c('„Später“ schließt den Hinweis',await pg.q("getComputedStyle(document.getElementById('wkHinw')).display==='none'"));
 // Laptop mit gesperrter Maus: der Hinweis gibt die Maus frei (sonst träfe ein Klick den Schuss statt den Knopf); Esc = Später
 await pg.q("window.__ul=0;{const _u=pcUnlock;pcUnlock=function(){window.__ul++;return _u.apply(this,arguments)}}");
 await pg.q("PC.on=true;PC.locked=true;harvest()");await W(400);
 c('Laptop: Hinweis gibt die gesperrte Maus frei (pcUnlock)',await pg.q('window.__ul')>=1&&await pg.q("getComputedStyle(document.getElementById('wkHinw')).display==='flex'"));
 c('Laptop: Knöpfe zeigen die Tasten („Enter · Aufbrechen“, „Esc · Später“)',await pg.q("document.body.classList.contains('pc')&&/^Enter/.test(document.getElementById('wkAufB').textContent)&&/^Esc/.test(document.getElementById('wkHinwZu').textContent)"));
 await pg.keyboard.press('Escape');await W(300);
 c('Laptop: Esc schließt den Hinweis (ohne Menü)',await pg.q("getComputedStyle(document.getElementById('wkHinw')).display==='none'&&!PC.menu&&!window._ta.aufgebrochen"));
 await pg.q("PC.locked=false");
 // 2) Aufbrechen → danach Auswertung
 await pg.q('harvest()');await W(500);await pg.q("document.getElementById('wkAufB').click()");await W(600);
 const dur=await pg.q('({lauf:WK.aufbrLauf,auf:window._ta.aufgebrochen,hinw:getComputedStyle(document.getElementById("wkHinw")).display})');c('Aufbrechen läuft, Hinweis weg',dur.lauf&&dur.auf&&dur.hinw==='none');
 await pg.q('harvest()');await W(300);c('Während des Aufbrechens: kein zweiter Hinweis, keine Auswertung',await pg.q("getComputedStyle(document.getElementById('wkHinw')).display==='none'&&!revOpen"));
 await pg.shot('3_aufbrechen'+T);
 await pg.until('!WK.aufbrLauf&&revOpen',120);await W(4500);
 c('Nach dem Aufbrechen öffnet sich die Auswertung von selbst',await pg.q('revOpen'));
 await pg.shot('4_auswertung'+T);
 // 3) Haupt-ansehen-Knopf: Lage und Farbe
 const hk=await pg.q(`(()=>{const h=document.getElementById('revHaupt'),z=document.getElementById('revClose'),bar=document.getElementById('revBar');const r=h.getBoundingClientRect(),q=z.getBoundingClientRect(),cs=getComputedStyle(h);
   return {text:h.textContent,inBar:bar.contains(h),nachbar:h.nextElementSibling===z,rechts:Math.round(q.left-r.right),selbeReihe:Math.abs((r.top+r.bottom)/2-(q.top+q.bottom)/2)<8,bg:cs.backgroundColor,rand:cs.borderTopColor,disp:cs.display,hoehe:Math.round(r.height),rechtsRand:Math.round(innerWidth-q.right),
     leiste:[...bar.querySelectorAll('button')].map(b=>b.textContent)}})()`);console.log(JSON.stringify(hk));
 c('„Haupt ansehen“ steht unmittelbar vor „Zurück“, nicht mehr in der Leiste links',hk.text==='Haupt ansehen'&&hk.nachbar&&!hk.inBar&&!hk.leiste.includes('Haupt'));
 c('Knopf orange (wie Trophäe präparieren: #5a3a1c / #e0a060)',hk.bg==='rgb(90, 58, 28)'&&hk.rand==='rgb(224, 160, 96)');
 c('Abstand zu „Zurück“ klein, gleiche Reihe, display ausdrücklich',hk.rechts<=14&&hk.selbeReihe&&/^(block|inline-block|flex)$/.test(hk.disp));
 const orb0=await pg.q('JSON.stringify([orb.yaw,orb.dist])');await pg.q("document.getElementById('revHaupt').click()");await W(3500);
 const orb1=await pg.q('JSON.stringify([orb.yaw,orb.dist])');c('Klick fliegt die Kamera zum Kopf',orb0!==orb1&&await pg.q('HAUPT.fliegt||true'));
 await pg.shot('5_haupt'+T);
 // 4) weiter: Aufnehmen aus der Auswertung
 const akt=await pg.q('JSON.stringify([...document.querySelectorAll("#revActX button")].map(b=>b.textContent))');console.log('Knöpfe in der Auswertung',akt);
 c('Auswertung bietet Aufnehmen/Verkaufen, aber kein Aufbrechen mehr',/Aufnehmen|laden/.test(akt)&&/verkaufen/.test(akt)&&!/Aufbrechen/.test(akt));
 await pg.q('(()=>{const b=[...document.querySelectorAll("#revActX button")].find(b=>/Aufnehmen/.test(b.textContent));b&&b.click()})()');await W(1500);
 c('Aufnehmen klappt nach dem Aufbrechen (trägt das Stück)',await pg.q('!!WK.carry&&WK.carry.aufg===true'));
 // 5) Verkauf an den Wildhändler: zweites Stück, aufbrechen, in der Auswertung verkaufen
 await pg.q(`(()=>{WK.carry=null;WK.items.length=0;let a=makeAnimal('rehbock');a.g.userData.animal=a;scene.add(a.g);animals.push(a);const p=cam.position;a.g.position.set(PL.x+2,heightAt(PL.x+2,PL.z),PL.z);knockDown(a,'fold');a.fall=1;a.state='down';window._tb=a;a.rep={p:5,usd:100,pend:true,how:'Test',name:'Rehbock'};harvestA=a;return 1})()`);
 await pg.q("window._tb.rec=recordShot?null:null");
 // Stück ohne Schuss-Auswertung: Wahlfenster (wkWahl) erst nach dem Aufbrechen
 await pg.q('harvest()');await W(500);c('Zweites Stück (ohne Auswertung): Hinweis zuerst',await pg.q("getComputedStyle(document.getElementById('wkHinw')).display==='flex'&&!document.getElementById('wkWahl')||getComputedStyle(document.getElementById('wkWahl')).display==='none'"));
 await pg.q("document.getElementById('wkAufB').click()");await pg.until('!WK.aufbrLauf',120);await W(800);
 const wahl=await pg.q(`(()=>{const w=document.getElementById('wkWahl');return {vis:!!w&&getComputedStyle(w).display==='flex',knoepfe:w?[...w.querySelectorAll('button')].map(b=>b.textContent):[]}})()`);console.log(JSON.stringify(wahl));
 c('Danach Auswahlfenster mit Aufnehmen und Verkaufen',wahl.vis&&wahl.knoepfe.some(t=>/Aufnehmen/.test(t))&&wahl.knoepfe.some(t=>/verkaufen/.test(t)));
 await pg.shot('6_wahl'+T);
 const gv=await pg.q('SH.money');await pg.q('(()=>{const b=[...document.querySelectorAll("#wkWahl button")].find(b=>/verkaufen/.test(b.textContent));b&&b.click()})()');await W(800);
 const gn=await pg.q('({g:SH.money,geb:window._tb.harvested})');console.log('Verkauf: Geld',gv,'→',gn.g);c('Verkauf an den Wildhändler nach dem Aufbrechen: Geld kommt, Stück geborgen',gn.g>gv&&gn.geb);
 // 6) Ausnahmen: Fuchs, altes Stück (schon aufgenommen, z. B. aus altem Spielstand)
 await pg.q(`(()=>{let a=makeAnimal('fuchs');a.g.userData.animal=a;scene.add(a.g);animals.push(a);a.g.position.set(PL.x+2,heightAt(PL.x+2,PL.z),PL.z);knockDown(a,'fold');a.fall=1;a.state='down';window._tf=a;harvestA=a;
   document.getElementById('wkWahl')&&(document.getElementById('wkWahl').style.display='none');return 1})()`);
 await pg.q('harvest()');await W(500);
 c('Fuchs: kein Hinweis, Auswahlfenster gleich',await pg.q("getComputedStyle(document.getElementById('wkHinw')).display==='none'&&getComputedStyle(document.getElementById('wkWahl')).display==='flex'"));
 await pg.q(`(()=>{document.getElementById('wkWahl').style.display='none';for(const x of animals.slice())if(x.state==='down'){scene.remove(x.g);animals.splice(animals.indexOf(x),1)}harvestA=null;const it={id:'alt1',kk:'rehbock',name:'Rehbock',age:'alt',kg:18,s:1,musLoss:{},balgLoss:0,erlegt:wkNow(),kuehl:null,abzug:0,skinned:false,cuts:{},ort:'feld',haken:-1,aufg:false,x:PL.x+3,z:PL.z+3,ry:0};
   WK.items.push(it);const a=wkSpawnField(it);window._tg=a;harvestA=a;return !!a})()`);await W(500);
 await pg.q('harvest()');await W(500);
 const alt=await pg.q(`({hinw:getComputedStyle(document.getElementById('wkHinw')).display,wahl:getComputedStyle(document.getElementById('wkWahl')).display,knoepfe:[...document.querySelectorAll('#wkWahl button')].map(b=>b.textContent)})`);console.log(JSON.stringify(alt));
 c('Altes Stück (schon in der Wildkammer-Liste, nicht aufgebrochen): nie blockiert, Aufbrechen nur als Angebot',alt.hinw==='none'&&alt.wahl==='flex'&&alt.knoepfe.some(t=>/^Aufbrechen/.test(t)));
 }catch(e){console.log('FEHLER',e.stack||e.message);bad++;await pg.shot('aufbrechen_fehler'+T)}
 console.log('Konsole:',pg.fehler().slice(0,8).join(' | ')||'keine Fehler');if(pg.fehler().length)bad++;
 console.log(bad?bad+' FEHLER':'alle OK');await b.close();process.exit(bad?1:0)})();
