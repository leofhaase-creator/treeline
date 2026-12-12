// Aufgaben 2, 5, 6: Holz nicht tragen, mit Quad (2 Fuhren) und Truck zur Baustelle, verbauen, wächst sichtbar, fertig, aufbaumen, schießen
const {W,spiel,lodge}=require('./b.js');
const VP=JSON.parse(process.env.VP||'{"touch":true}'),TAG=process.env.TAG||'';
const P=JSON.parse(require('fs').readFileSync('/var/tmp/tlpg/platz.json','utf8'));
(async()=>{const {b,pg}=await spiel(VP);try{
 await lodge(pg,['quad','truck']);
 await pg.q(`(()=>{BAU.apply({plaene:['hs_spitzdach'],holz:20,obj:[{id:'t1',typ:'hs_spitzdach',x:${P.x},z:${P.z},yaw:0,holz:0}]});document.body.classList.remove('pc')})()`);await pg.until('BAU.S.obj.size>0',90);
 const act=async()=>pg.q(`(()=>{actTarget=null;updateInteract();const a=document.getElementById('act');return a.style.display==='grid'?a.textContent:'(kein Knopf)'})()`);
 const fz=async(id,x,z,h)=>pg.q(`(()=>{const f=FZ.by['${id}'];f.x=${x};f.z=${z};f.h=${h||0};f.v=0;vehPose(1,f)})()`);
 const pal=await pg.q('BAU.palW()');
 // ohne Fahrzeug an der Palette (Fahrzeuge weit weg)
 await fz('quad',pal.x+40,pal.z+40);await fz('truck',pal.x+48,pal.z+40);
 await pg.q(`(()=>{PL.onFoot=true;PL.x=${pal.x};PL.z=${pal.z}+2;yaw=0})()`);
 console.log('ohne Fahrzeug:',await act());await pg.q('doAct()');console.log('  Meldung:',await pg.q('document.getElementById("msg").textContent'));
 // Fuhre 1 und 2 mit dem Quad
 for(let i=1;i<=2;i++){await fz('quad',pal.x+1,pal.z+4.5,Math.PI);await pg.q(`(()=>{PL.x=${pal.x};PL.z=${pal.z}+2;yaw=0})()`);
   console.log('Fuhre '+i+' Palette:',await act());await pg.q('doAct()');
   if(i===1){await pg.q(`(()=>{PL.x=${pal.x}+4;PL.z=${pal.z}+8;yaw=Math.atan2(4,4);pitch=-.3})()`);await W(1500);await pg.shot('b3_quad_holz'+TAG)}
   await fz('quad',P.x+3,P.z+6,0);await pg.q(`(()=>{PL.x=${P.x}+1;PL.z=${P.z}+4.2;yaw=0})()`);
   console.log('Fuhre '+i+' Baustelle:',await act());await pg.q('doAct()');await W(400);console.log('  ',await pg.q('document.getElementById("msg").textContent'))}
 await pg.until('BAU.obj[0].pv>=.49',90);await pg.q(`(()=>{PL.x=${P.x}+5;PL.z=${P.z}+10;yaw=Math.atan2(5,10);pitch=.05;scatterGrass(PL.x,PL.z,52,grassFilter)})()`);await W(2000);
 await pg.shot('b3_halb'+TAG);
 // andere Ladung blockiert: Futtersack auf den Truck, dann Holz versuchen
 await fz('truck',pal.x+1,pal.z+5.5,Math.PI);await pg.q(`(()=>{KIRRUNG.ql.push({id:'fx',art:'mais',menge:1,kauf:0,bis:1e9,fz:'truck',ort:'quad'});PL.x=${pal.x};PL.z=${pal.z}+2;yaw=0})()`);
 console.log('Truck mit Futter:',await act());await pg.q('doAct()');console.log('  ',await pg.q('document.getElementById("msg").textContent'));
 await pg.q(`KIRRUNG.ql=KIRRUNG.ql.filter(i=>i.id!=='fx')`);
 console.log('Truck leer:',await act());await pg.q('doAct()');console.log('  ',await pg.q('document.getElementById("msg").textContent'));
 console.log('Wild auf den Truck mit Holz:',await pg.q(`(()=>{const f=FZ.by.truck;return 'fzPlatz '+fzPlatz(f,'wild')+' · Futter: '+(KIRRUNG.quadPasst?KIRRUNG.quadPasst({art:'mais',menge:1}):'')})()`));
 await fz('quad',pal.x+60,pal.z+60);await fz('truck',P.x+3,P.z+7,0);await pg.q(`(()=>{PL.x=${P.x}+1;PL.z=${P.z}+4.2;yaw=0})()`);
 console.log('Truck Baustelle:',await act());await pg.q('doAct()');await W(400);console.log('  ',await pg.q('document.getElementById("msg").textContent'),'· Rest auf dem Truck:',await pg.q('BAU.lad.truck||0'));
 await pg.until('BAU.obj[0].fertig',120);console.log('fertig:',await pg.q('BAU.obj[0].fertig'));
 // Rest vom Truck auf den Boden abladen
 await pg.q(`(()=>{const f=FZ.by.truck;PL.x=f.x+3.2;PL.z=f.z;yaw=Math.PI/2})()`);console.log('Rest abladen:',await act());await pg.q('doAct()');console.log('  Stapel:',await pg.q('JSON.stringify(BAU.stapel)'));
 await fz('truck',pal.x+48,pal.z+40);
 // aufbaumen
 const L=await pg.q(`(()=>{const o=BAU.obj[0];const v=BAU.objW(o,BAU.TYP[o.typ].ladder);return {x:v.x,z:v.z}})()`);
 await pg.q(`(()=>{PL.x=${L.x}+.3;PL.z=${L.z}+1.2;yaw=0;pitch=0})()`);await W(1500);await pg.shot('b3_fertig'+TAG);
 console.log('an der Leiter:',await act());await pg.q('doAct()');await pg.until('!PL.onFoot&&BAU.sitz',30);await W(1500);
 console.log('sitzt:',await pg.q(`(()=>{const z=isleSeatZone();return 'Augenhöhe '+(cam.position.y-heightAt(cam.position.x,cam.position.z)).toFixed(2)+' m · Wild-Zone '+z.x.toFixed(0)+','+z.z.toFixed(0)+' r '+z.rx+' · ISLE.cur '+ISLE.cur})()`));
 await pg.q('pitch=-.12');await W(2000);await pg.shot('b3_sitz'+TAG);
 // Schuss vom gebauten Hochsitz (nicht von einer Kanzelwand blockiert)
 console.log('Schuss:',await pg.q(`(()=>{const n0=typeof shotsFired!=='undefined'?shotsFired:null;const o=cam.position.clone(),d=lookDir();const bl=hsShotBlocked(o,d);let ok='?';try{fire();ok='abgegeben'}catch(e){ok='Fehler '+e.message}return 'blockiert: '+(bl?'ja':'nein')+' · '+ok})()`));
 await W(1500);
 pg.q('pitch=-.6');await W(300);console.log('nach unten schauen:',await act());await pg.q('doAct()');await pg.until('PL.onFoot',30);console.log('abgebaumt, ISLE.cur',await pg.q('ISLE.cur'),'sitz',await pg.q('BAU.sitz'));
}catch(e){console.log('FEHLER',e.message);await pg.shot('b3_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
