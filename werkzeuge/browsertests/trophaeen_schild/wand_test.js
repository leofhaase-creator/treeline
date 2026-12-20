// Trophäenwand (ein Hirsch), Schild „Trophäen ansehen“, Ansicht. Aufruf: node wand_test.js <name> [breite] [höhe] [touch|pc]
// Vorher: bash ../wild_trophaeen/prep.sh && (cd /tmp/play && python3 -m http.server 8000 &)
const {W,start,spiel,speichern,LODGEBILD}=require('../wild_trophaeen/basis.js');
const name=process.argv[2]||'wt',w=+process.argv[3]||1180,h=+process.argv[4]||820,art=process.argv[5]||'touch';
const ok=(c,t)=>{console.log((c?'OK   ':'FEHLT ')+t);if(!c)process.exitCode=1};
(async()=>{const b=await start();const {ctx,pg}=await spiel(b,{w,h,touch:art==='touch'});
 await pg.until('HT.ready&&typeof RWS!=="undefined"&&RWS.ready&&RSC.ready&&DSS.ready&&LODGE.int',300);
 const E=(id,kk,p,extra)=>Object.assign({id,kk,seed:777,n:'Test '+id,e:[7,7],p,m:'silber',alter:'alt',gew:140,tag:3,t:+id.slice(1)},extra);
 const setze=l=>pg.q(`SH.trophaeen=${JSON.stringify(l)};HT.wall();HT.wandStueck()?HT.wandStueck().id:null`);
 await pg.q('lodgeEnter(true)');await pg.until('LODGE.in',60);await W(3500);
 // 1) leere Wand
 ok(await setze([])===null,'ohne Trophäe: kein Stück an der Wand');
 const leer=await pg.q('LODGE.int.children.filter(o=>o.geometry&&o.geometry.type==="CylinderGeometry"&&Math.abs(o.position.y-1.85)<.01&&Math.abs(o.position.z+3)<.01&&o.visible).length');ok(leer===3,'leere Wand: die 3 runden Platzhalter sichtbar ('+leer+')');
 speichern(await pg.q(LODGEBILD('2.3,1.8,-.8','2.3,1.5,-3',60)),name+'_leer');
 // 2) Rehbock zählt nicht, Hirsch mit den meisten Punkten gewinnt, Damhirsch zählt mit
 const L=[E('a1','hirsch',200,{st:5,kg:.6,alt:0}),E('a2','rehbock',300,{st:5,seed:3240188032,jahre:5,staerke:.6,e:[6,0],en:6}),E('a3','damhirsch',250,{tier:4,seed:7,e:[8,8]}),E('a4','hirsch',150,{st:3,kg:.5,alt:0,seed:99})];
 ok(await setze(L)==='a3','Damhirsch (250) schlägt Rothirsch (200); Rehbock (300) hängt nicht');
 await W(2500);
 const n1=await pg.q('(()=>{let n=0;LODGE.int.traverse(o=>{if(o.isMesh&&o.userData.tbr==="schaedel")n++});return n})()');ok(n1===1,'genau ein Schädel an der Wand ('+n1+')');
 for(const [k,p,t] of [['front','2.3,1.8,-.8','2.3,1.85,-3'],['schraeg','.2,1.9,-1.2','2.3,1.6,-3'],['seite','3.6,1.7,-1.4','2.3,1.7,-3']])speichern(await pg.q(LODGEBILD(p,t,60)),name+'_dam_'+k);
 L[0].p=400;ok(await setze(L)==='a1','Rothirsch mit 400 löst den Damhirsch ab');await W(2500);
 for(const [k,p,t] of [['front','2.3,1.8,-.8','2.3,1.85,-3'],['schraeg','.2,1.9,-1.2','2.3,1.6,-3'],['seite','3.6,1.7,-1.4','2.3,1.7,-3']])speichern(await pg.q(LODGEBILD(p,t,60)),name+'_rot_'+k);
 // 3) Schild + Antippen
 speichern(await pg.q(LODGEBILD('2.3,1.5,-.6','2.3,1.3,-3',70)),name+'_schild');
 await pg.q('paused=false;PL.x=LODGE.IX+2.3;PL.z=LODGE.IZ-1.4;PL.onFoot=true;yaw=0;pitch=0');
 await pg.until('actTarget&&actTarget.k==="isle_troph"',30).catch(()=>{});
 const lab=await pg.q('actTarget&&actTarget.label');
 ok(lab==='Trophäen ansehen','vor der Wand erscheint der Knopf „'+lab+'“');
 ok(await pg.q('getComputedStyle(document.getElementById("act")).display')!=='none','Knopf sichtbar');
 await pg.shot(name+'_knopf');
 // Antippen bzw. E (Laptop) öffnet die Ansicht
 if(art==='touch'){const r=await pg.q('(()=>{const r=document.getElementById("act").getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()');await pg.touchscreen.tap(r[0],r[1])}else await pg.keyboard.press('e');
 await pg.until('document.body.classList.contains("htOv")',20).catch(()=>{});
 ok(await pg.q('document.body.classList.contains("htOv")'),(art==='touch'?'Antippen':'Taste E')+' öffnet die Ansicht');await W(2500);
 await pg.shot(name+'_ansicht_wand');
 if(art==='pc'){await pg.keyboard.press('Escape');await W(500);ok(await pg.q('!document.body.classList.contains("htOv")&&!PC.menu&&paused===false'),'Esc schließt die Ansicht (kein Pausenmenü, Spiel läuft weiter)')}
 else{const r=await pg.q('(()=>{const r=document.getElementById("htX").getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()');await pg.touchscreen.tap(r[0],r[1]);await W(500);ok(await pg.q('!document.body.classList.contains("htOv")'),'Antippen von „Zurück in die Lodge“ schließt')}
 await pg.q('HT.ansicht({liste:HT.sorted()})');await W(1500);
 ok(await pg.q('LODGE.spots.find(s=>s.k==="troph").label')==='Trophäen ansehen','Ort heißt „Trophäen ansehen“');
 // 4) Ansicht
 ok(await pg.q('HT.ansicht({liste:HT.sorted()})')===true,'Ansicht öffnet');await W(2500);
 ok(await pg.q('document.body.classList.contains("htOv")&&getComputedStyle(document.getElementById("htOv")).display==="block"'),'Ansicht sichtbar');
 ok(await pg.q('document.querySelectorAll("#htL button.it").length')===4,'Liste: 4 präparierte Trophäen');
 await pg.shot(name+'_ansicht');
 await pg.q('document.querySelectorAll("#htL button.it")[2].click()');await W(2500);
 ok(await pg.q('HT.sorted().length')===4,'Auswahl wechselt');await pg.shot(name+'_ansicht2');
 await pg.q('document.getElementById("htX").click()');await W(500);
 ok(await pg.q('!document.body.classList.contains("htOv")&&getComputedStyle(document.getElementById("htOv")).display==="none"'),'„Zurück in die Lodge“ schließt');
 ok(await pg.q('paused===false'),'Spiel läuft danach weiter');
 // 4b) nur ein Rothirsch ohne Wertung: er hängt trotzdem (Wand nicht leer); Rehbock allein: Wand leer
 ok(await setze([E('u1','hirsch',null,{st:1,kg:.4,alt:0,seed:5,m:'none'})])==='u1','nur ein Rothirsch ohne Wertung hängt an der Wand');
 ok(await setze([E('u2','rehbock',150,{st:5,seed:3240188032,jahre:5,staerke:.6,e:[6,0],en:6})])===null,'nur ein Rehbock: Wand bleibt leer');
 // 5) Liste ohne Trophäen
 await setze([]);ok(await pg.q('HT.ansicht({liste:HT.sorted()})')===false,'leere Liste: Ansicht öffnet nicht (Hinweis)');
 console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})().catch(e=>{console.error('FEHLER',e.message);process.exit(1)});
