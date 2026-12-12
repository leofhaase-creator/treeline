// Aufgabe 6 (Futterschale/Salzlecke wie Kirrung), Abbrechen mit Rückfrage, Aufgabe 7 (Speichern → Neustart → alles da)
const {W,spiel,lodge}=require('./b.js');
const VP=JSON.parse(process.env.VP||'{"touch":true}'),TAG=process.env.TAG||'';
const P=JSON.parse(require('fs').readFileSync('/var/tmp/tlpg/platz.json','utf8'));
(async()=>{const {b,pg}=await spiel(VP);try{
 await lodge(pg,['quad','truck']);
 await pg.q(`(()=>{BAU.apply({plaene:['hs_spitzdach','schale','salzlecke','turm'],holz:17,lad:{truck:5},
   obj:[{id:'h1',typ:'hs_spitzdach',x:${P.x},z:${P.z},yaw:0,holz:16},{id:'s1',typ:'schale',x:${P.x},z:${P.z}-40,yaw:0,holz:4},{id:'s2',typ:'salzlecke',x:${P.x}+4,z:${P.z}-38,yaw:0,holz:2},
        {id:'t1',typ:'turm',x:${P.x}+14,z:${P.z},yaw:.26,holz:9}]});BAU.obj.find(o=>o.id==='s2').neu=true;BAU.obj.find(o=>o.id==='s1').neu=true;document.body.classList.remove('pc')})()`);
 await pg.until('KIRRUNG.stellen.length===2&&KIRRUNG.stellen.every(s=>s.S.kir)',120);
 console.log('Futterstellen:',await pg.q(`KIRRUNG.stellen.map(s=>s.name+' ('+s.typ+') Salz '+s.salz).join(' · ')`));
 // Mais in die gebaute Schale (von Hand)
 await pg.q(`(()=>{KIRRUNG.carry={id:'m1',art:'mais',menge:1,kauf:0,bis:wkNow()+14400,ort:'trag'};PL.onFoot=true;PL.x=${P.x};PL.z=${P.z}-38.5;yaw=0;actTarget=null;updateInteract()})()`);
 console.log('an der Schale:',await pg.q('document.getElementById("act").textContent'));await pg.q('doAct()');console.log('  ',await pg.q('document.getElementById("msg").textContent'));
 await pg.q(`(()=>{KIRRUNG.carry={id:'m2',art:'mais',menge:1,kauf:0,bis:wkNow()+14400,ort:'trag'};actTarget=null;updateInteract()})()`);await pg.q('doAct()');
 await pg.q(`(()=>{KIRRUNG.carry={id:'m3',art:'heu',menge:1,kauf:0,bis:wkNow()+14400,ort:'trag'};PL.x=${P.x}+4;PL.z=${P.z}-36.6;actTarget=null;updateInteract()})()`);
 console.log('Heu an der Salzlecke:',await pg.q('(a=>a.style.display==="grid"?a.textContent:"(kein Knopf)")(document.getElementById("act"))'));await pg.q('KIRRUNG.carry=null');
 await pg.q(`(()=>{PL.x=${P.x}+2;PL.z=${P.z}-32;yaw=Math.atan2(-2,6)*0+.15;pitch=-.35;scatterGrass(PL.x,PL.z,52,grassFilter)})()`);await W(2500);await pg.shot('b4_schale'+TAG);
 // Wirkung vom gebauten Hochsitz aus (40 m davor)
 const vorher=await pg.q('tdMaxWild()');
 const L=await pg.q(`(()=>{const o=BAU.obj[0];const v=BAU.objW(o,BAU.TYP[o.typ].ladder);return {x:v.x,z:v.z}})()`);
 await pg.q(`(()=>{PL.x=${L.x};PL.z=${L.z}+1;BAU.aufbaumen(BAU.obj[0])})()`);await pg.until('BAU.sitz',30);
 console.log('Höchstzahl Wild am Boden '+vorher+' → auf dem Hochsitz '+await pg.q('tdMaxWild()'),'· Kirrung-Wirkung:',await pg.q(`KIRRUNG.mit(KIRRUNG.stellen[0],()=>KIRRUNG.amSitz()+' '+JSON.stringify(KIRRUNG.wirkung()))`),'· Salz:',await pg.q(`KIRRUNG.mit(KIRRUNG.stellen[1],()=>KIRRUNG.amSitz()+' '+JSON.stringify(KIRRUNG.wirkung()))`));
 await pg.q('BAU.abbaumen(BAU.obj[0])');await pg.until('PL.onFoot',30);
 // Baustelle Turm abbrechen (Rückfrage)
 await pg.q(`(()=>{PL.x=${P.x}+14;PL.z=${P.z}+4;yaw=0;actTarget=null;updateInteract()})()`);console.log('am Turm:',await pg.q('document.getElementById("act").textContent'));await pg.q('doAct()');await W(400);
 await pg.q(`document.querySelector('#bauOv button[data-a=frage]').click()`);await W(300);await pg.shot('b4_abbrechen'+TAG);
 await pg.q(`document.querySelector('#bauOv button[data-a=weg]').click()`);await W(300);
 console.log('nach Abbrechen:',await pg.q(`'Objekte '+BAU.obj.map(o=>o.typ).join(',')+' · Stapel '+JSON.stringify(BAU.stapel)`));
 // Speichern und neu laden
 const vor=await pg.q(`JSON.stringify({b:BAU.collect(),k:KIRRUNG.collect().stellen})`);
 await pg.q('saveNow("test")');await W(1500);
 await pg.reload();await pg.until('document.getElementById("tlmFrei")||(typeof started!=="undefined"&&started)',400);await W(800);
 await pg.q('(()=>{const f=document.getElementById("tlmFrei");f&&f.click();setTimeout(()=>{const d=document.getElementById("tlmDo");d&&d.click()},300)})()');
 await pg.until('started&&SAVE.gateDone&&HS.ready&&GLBA.ready',400);await W(2500);
 await pg.q('paused=false;if(LODGE.in&&typeof lodgeLeave==="function")lodgeLeave();ISLE.cur=0;ISLE.arrive="lodge";isleSetup()');await pg.until('ISLE.lodge&&WK.ext',120);
 await pg.until('BAU.S.obj.size>=3&&KIRRUNG.stellen.length===2',180);
 const nach=await pg.q(`JSON.stringify({b:BAU.collect(),k:KIRRUNG.collect().stellen})`);
 const a=JSON.parse(vor),c=JSON.parse(nach);
 console.log('nach Neustart gleich:',JSON.stringify(a.b)===JSON.stringify(c.b)?'Bauen ✓':'Bauen ✗ '+nach,'·',JSON.stringify(a.k.map(s=>[s.id,s.trog.length,s.salz]))===JSON.stringify(c.k.map(s=>[s.id,s.trog.length,s.salz]))?'Futterstellen ✓':'Futterstellen ✗');
 console.log('Inhalt:',c.b.plaene.join(','),'· Palette',c.b.holz,'· Truck',JSON.stringify(c.b.lad),'· Objekte',c.b.obj.map(o=>o.typ+' '+o.holz+(o.fertig?' fertig':'')).join(', '),'· Schale',JSON.stringify(c.k[0].trog.map(p=>p.art+' '+p.menge)));
 await pg.q(`(()=>{PL.onFoot=true;document.body.classList.add('walk');PL.x=${P.x}+8;PL.z=${P.z}+14;yaw=Math.atan2(8,14)*0+.5;pitch=-.05;scatterGrass(PL.x,PL.z,52,grassFilter)})()`);await W(2500);await pg.shot('b4_neustart'+TAG);
}catch(e){console.log('FEHLER',e.message);await pg.shot('b4_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
