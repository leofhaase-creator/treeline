'use strict';
// ===================== Gesundheit der Stücke & Anschuss =====================
// Jedes Stück hat 100 % Gesundheit. Ein Treffer zieht sofort etwas ab, danach sinkt die Gesundheit weiter –
// je besser der Schuss, desto schneller. Bei schlechten Schüssen bleibt sie irgendwann bei einem Endwert stehen.
// Liegt dieser Endwert unter 40 %, verendet das Stück langsam (Wundbett); darüber kann es entkommen.
const HP_DEATH=40;
// Sofortschaden %, Abnahme %/s, Endwert % (bei Kaliber genau auf Bedarf)
const HP_ZONE={herz:[70,30,0],lunge:[45,14,0],leber:[35,10,0],niere:[50,30,0],neck:[40,8,0],head:[60,20,0],
  pansen:[25,1.5,25],body:[25,1.5,25],keule:[20,.8,55],leg:[15,.6,70],muskel:[10,.4,82],krell:[8,.3,88],vital:[45,14,0]};
const hpOf=a=>a.health==null?100:a.health;
// Treffer: Gesundheit-Verlauf setzen (m = Kaliber-Überschuss gegen den Bedarf des Stücks)
function hpHit(a,zone,m,deathSec){
  const z=HP_ZONE[zone]||HP_ZONE.body,k=clamp(1+.08*m,.6,1.5);
  a.health=Math.max(0,hpOf(a)-z[0]*k);
  let floor=z[2]>0?clamp(z[2]/k,5,95):0,rate=z[1]*k;
  // mehrere Treffer: der schlimmere Verlauf zählt
  if(a.hpFloor!=null)floor=Math.min(floor,a.hpFloor);if(a.hpRate!=null)rate=Math.max(rate,a.hpRate);
  if(deathSec)rate=Math.max(rate,a.health/Math.max(.5,deathSec));
  a.hpFloor=floor;a.hpRate=rate;a.hpZone=zone;
}
function hpDown(a){a.health=0;a.hpRate=0;a.hpFloor=0}
function updateHealth(dt){
  for(const a of animals){
    if(a.state==='down'){if(a.health!=null)a.health=0;continue}
    if(a.hpRate==null)continue;
    const hp=hpOf(a);
    if(hp>a.hpFloor)a.health=Math.max(a.hpFloor,hp-a.hpRate*dt);
    // Endwert erreicht: unter der Grenze geht es langsam weiter bis zum Verenden
    else if(a.hpFloor<HP_DEATH&&a.hpFloor>0){a.hpFloor=0;a.hpRate=.8}
    // todkrank: wird langsamer und tut sich nieder, bei 20 % verendet es im Wundbett
    if(a.wounded&&a.hpFloor<HP_DEATH&&a.health<35&&a.state==='flee'){a.state='stand';a.wait=1e9;a.after='stand'}
    if(a.wounded&&a.hpFloor===0&&a.health<=20)a.health=0;
    if(a.health<=0&&a.wounded&&a.state!=='down'&&a.state!=='deathrun'){
      knockDown(a,'run');if(typeof bloodPool==='function')bloodPool(a);
      const tail=bagIt(a,'Verendet im Wundbett ('+(a.hitWhat||'krank')+')',a.k.pts*.7);
      if(!(typeof isIsle==='function'&&isIsle()))msg(a.k.name+' ist im Wundbett verendet '+tail,3.5)}
  }
  // Fluchtrichtung am Anschuss festhalten (Lage des Stücks gut 3 s nach dem Schuss)
  for(const s of ANSCHUSS)if(s.dir==null&&s.a&&time-s.t>3.2){const p=s.a.g.position,dx=p.x-s.x,dz=p.z-s.z;s.dir=Math.hypot(dx,dz)>1.5?Math.atan2(-dx,-dz):null;s.dirDone=true}
}
// ---------- Anschüsse ----------
const ANSCHUSS=[];
const SCHWEISS={herz:'Hellroter, kräftiger Schweiß in großen Spritzern',lunge:'Hellroter, schaumiger Schweiß mit Bläschen (Lungenschweiß)',
  leber:'Dunkelroter, satter Schweiß (Leberschweiß)',niere:'Dunkelroter Schweiß, reichlich',pansen:'Wenig, wässrig-bräunlicher Schweiß mit Panseninhalt',
  body:'Wenig, wässrig-bräunlicher Schweiß mit Panseninhalt',keule:'Mittelroter Schweiß in Tropfen',leg:'Wenig dunkler Schweiß, einzelne Tropfen',
  muskel:'Wenig mittelroter Schweiß',krell:'Kaum Schweiß',neck:'Hellroter Schweiß',head:'Hellroter Schweiß, Spritzer',wirbel:'Mittelroter Schweiß',vital:'Hellroter Schweiß'};
const ZEICHEN={herz:'Schnitthaar von der Brust, helle Rippensplitter',lunge:'Schnitthaar, kleine hellrosa Lungenstückchen',leber:'Schnitthaar, dunkle Leberstückchen',
  niere:'Schnitthaar vom Rücken, kleine Nierenstückchen',pansen:'Schnitthaar vom Bauch, grüner Panseninhalt (Äsungsbrei)',body:'Schnitthaar vom Bauch, Panseninhalt',
  keule:'Schnitthaar, Wildbretfetzen',leg:'Schnitthaar, Röhrenknochensplitter',muskel:'Schnitthaar, kleine Wildbretfetzen',krell:'Schnitthaar vom Rücken',
  neck:'Schnitthaar vom Hals',head:'Schnitthaar, Knochensplitter',wirbel:'Schnitthaar, Knochensplitter',vital:'Schnitthaar'};
const LAGE={herz:['Herzschuss','Das Stück liegt nach sehr kurzer Flucht – der Fährte folgen.'],lunge:['Lungenschuss','Das Stück liegt meist nach 30–80 m – der Fährte folgen.'],
  leber:['Leberschuss','Das Stück liegt nach kurzer Flucht – der Fährte folgen.'],niere:['Nierenschuss','Das Stück liegt nach wenigen Metern.'],
  pansen:['Weidwundschuss','Das Stück zieht langsam weiter und tut sich bald nieder – Ruhe lassen, dann nachsuchen.'],body:['Weidwundschuss','Ruhe lassen, dann nachsuchen.'],
  keule:['Keulenschuss','Das Stück kann weit gehen – nur gute Hunde finden es.'],leg:['Laufschuss','Das Stück kann sehr weit flüchten.'],
  muskel:['Streifschuss an der Brustwand','Kammer verfehlt – das Stück überlebt wahrscheinlich.'],krell:['Krellschuss (zu hoch)','Das Stück überlebt wahrscheinlich.'],
  neck:['Trägerschuss','Das Stück liegt meist schnell.'],head:['Kopfschuss','Gefährlich: Kieferschüsse heilen nicht.'],wirbel:['Wirbelsäule','Das Stück liegt.'],vital:['Kammerschuss','Das Stück liegt nach kurzer Flucht.']};
function addAnschuss(a,x,z,zone){ANSCHUSS.push({a,x,z,zone,t:time,dir:null,done:false});if(ANSCHUSS.length>30)ANSCHUSS.shift()}
function clearAnschuss(){ANSCHUSS.length=0;$('ansCard').style.display='none'}
const DIR8=['Norden','Nordosten','Osten','Südosten','Süden','Südwesten','Westen','Nordwesten'];
function dirText(y){const deg=((-y*180/Math.PI)%360+540)%360;return DIR8[Math.round(deg/45)%8]}
// Anschuss ansehen (zu Fuß): kurz suchen, dann Karte
let searching=null;
function anschussTarget(o,d){
  let best=null;
  for(const s of ANSCHUSS){const p=new THREE.Vector3(s.x,heightAt(s.x,s.z)+.05,s.z),v=p.sub(o),dist=v.length();if(dist>4.5)continue;v.normalize();
    const ang=Math.acos(clamp(v.x*d.x+v.y*d.y+v.z*d.z,-1,1));if(ang<.45&&(!best||ang<best.ang))best={s,ang}}
  return best&&best.s;
}
function searchAnschuss(s){
  if(searching)return;searching={s,t:0};$('ansSearch').style.display='grid';
}
function updateSearch(dt){
  if(!searching)return;searching.t+=dt;const q=Math.min(1,searching.t/2.6);$('ansBar').style.width=(q*100).toFixed(0)+'%';
  if(q>=1){const s=searching.s;searching=null;$('ansSearch').style.display='none';showAnschuss(s)}
}
function showAnschuss(s){
  s.done=true;const z=s.zone,hp=s.a?Math.round(hpOf(s.a)):null,lage=LAGE[z]||LAGE.vital;
  $('ansT').textContent='Anschuss: '+(s.a?s.a.k.name:'Stück');
  const rows=[['Schweiß',SCHWEISS[z]||'Schweiß'],['Pirschzeichen',ZEICHEN[z]||'Schnitthaar'],['Vermutlich',lage[0]+' – '+lage[1]],
    ['Fluchtrichtung',s.dir==null?(s.dirDone?'Kaum geflüchtet – das Stück muss in der Nähe sein':'Noch unklar'):'nach '+dirText(s.dir)]];
  const box=$('ansRows');box.textContent='';
  for(const [k,v] of rows){const d=document.createElement('div');const b=document.createElement('b');b.textContent=k;d.appendChild(b);d.appendChild(document.createTextNode(v));box.appendChild(d)}
  const hb=$('ansHp');hb.style.display=hp==null?'none':'block';
  if(hp!=null){$('ansHpV').textContent=(s.a.state==='down'?'0':hp)+' %';$('ansHpBar').style.width=(s.a.state==='down'?0:hp)+'%';$('ansHpBar').style.background=hp<HP_DEATH?'var(--bad)':hp<70?'#e2a43a':'var(--ok)'}
  // Pfeil in Fluchtrichtung, relativ zur Blickrichtung
  const ar=$('ansArrow');if(s.dir!=null){ar.style.display='block';ar.style.transform='rotate('+(-90-(s.dir-yaw)*180/Math.PI).toFixed(0)+'deg)'}else ar.style.display='none';
  $('ansCard').style.display='block';
}
// Gesundheit ohne Optik: kleine Anzeige unter dem Punkt, wenn ein Stück angeschaut wird
let hpLookT=0;
function updateHpTag(dt){
  const el=$('hpTag');if((hpLookT-=dt)>0)return;hpLookT=.15;
  if(!started||ended||paused||(optKind&&optP>.5)){el.style.display='none';return}
  cam.updateMatrixWorld();const o=cam.position,d=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion),h=animalHit(o,d);
  const a=h&&h.distance<180?rootAnimal(h.object):null;
  if(!a||a.harvested){el.style.display='none';return}
  const hp=a.state==='down'?0:Math.round(hpOf(a));el.textContent=(a.known?a.k.name:'Stück')+' · Gesundheit '+hp+' %';el.style.color=hp<HP_DEATH?'#ff8a6a':hp<100?'#ffd28a':'#e8f5d8';el.style.display='block';
}
