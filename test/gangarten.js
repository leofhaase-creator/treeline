'use strict';
// ===================== Treeline – Prüfseite „Gangarten“ (nur Testordner) =====================
// Zeigt jedes Stück mit der Gangart-Logik des Spiels (test/js/gangarten.js): Stehen, gehend, laufend, flüchtend und die Übergänge.
// Boden mit 1-m-Raster und kurzen Trittsiegeln: rutscht ein Fuß, wandert er sichtbar aus seinem Abdruck (Anzeige „Rutschen“).
const vmLights=[];   // applyDay() erwartet die Lichter der Waffenansicht
(()=>{
MP=MAPS.mittel;cfg.map='mittel';
scene.fog.near=60;scene.fog.far=260;applyDay(.05);placeSun(0,0);
sun.castShadow=true;renderer.shadowMap.enabled=true;Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:300});
// Damwild/Schmalreh/Schmaltier wie im Spiel (wildgruppen.js wird hier nicht geladen)
if(!KINDS.schmaltier){KINDS.schmaltier={need:5,body:'rot',name:'Schmaltier',s:.79,kg:[55,75],free:yes,yearling:1};GLB_VAR.schmaltier=Object.assign({},GLB_VAR.alttier,{s:GLB_VAR.alttier.s*.9,tint:[1.34,.97,.74]})}
if(!KINDS.schmalreh){KINDS.schmalreh={need:2,body:'reh',name:'Schmalreh',s:.86,kg:[11,15],free:yes,yearling:1};GLB_VAR.schmalreh=Object.assign({},GLB_VAR.ricke,{s:GLB_VAR.ricke.s*.9,tint:[1.06,1,.95]})}
const ARTEN=[
  ['Rehwild',[['rehbock','Rehbock'],['ricke','Ricke'],['schmalreh','Schmalreh'],['kitz','Kitz']]],
  ['Rotwild',[['hirsch','Hirsch'],['alttier','Alttier'],['schmaltier','Schmaltier'],['kalb','Kalb']]],
  ['Damwild',[['damhirsch','Damhirsch'],['damtier','Damtier'],['damschmaltier','Schmaltier'],['damkalb','Kalb']]],
  ['Schwarzwild',[['keiler','Keiler'],['bache','Bache'],['ueberl','Überläufer'],['frischling','Frischling']]],
  ['Fuchs',[['fuchs','Fuchs']]]].map(([n,l])=>[n,l.filter(([k])=>KINDS[k]&&GLB_VAR[k])]).filter(([,l])=>l.length);
const STUFE=['Stehen','gehend','laufend','flüchtend'],UEB=[[0,2.5],[1,4.5],[2,4],[3,4.5],[0,4]];
let a=null,kk='rehbock',stufe=1,zeit=1,ueb=false,uebI=0,uebT=0,hang=false,kreis=false,mit=true,kamA='seite',t0=0;
const cv={yaw:Math.PI/2,pitch:.12,dist:4,tgt:new THREE.Vector3()};
const $g=id=>document.getElementById(id);
// ---------- Boden: 1-m-Raster, wahlweise Hang (Querneigung + Wellen) ----------
let ground=null;
function bodenH(x,z){return hang?.16*x+.55*Math.sin(z*.22)+.25*Math.sin(z*.61+x*.3):0}
function boden(){if(ground){scene.remove(ground);ground.geometry.dispose()}
  heightAt=bodenH;
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#5f6b3c';x.fillRect(0,0,128,128);
  for(let i=0;i<500;i++){x.fillStyle=`rgba(${R(30,80)|0},${R(50,95)|0},${R(20,45)|0},.55)`;x.fillRect(R(0,128),R(0,128),R(1,3),R(1,3))}
  x.fillStyle='rgba(244,239,228,.7)';x.fillRect(0,0,128,2);x.fillRect(0,0,2,128);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(160,160);t.anisotropy=8;
  const g=new THREE.PlaneGeometry(160,160,hang?200:1,hang?200:1);g.rotateX(-Math.PI/2);
  const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,bodenH(p.getX(i),p.getZ(i)));g.computeVertexNormals();
  ground=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:t}));ground.receiveShadow=true;scene.add(ground);
  for(const f of SPUR.splice(0))scene.remove(f.m);rut.length=0;if(a)gangReset(a)}
// ---------- Trittsiegel ----------
const SPUR=[],spGeo=new THREE.CircleGeometry(1,10);spGeo.rotateX(-Math.PI/2);
function tritt(x,z,s,front){const m=new THREE.Mesh(spGeo,new THREE.MeshBasicMaterial({color:front?0x2a1a10:0x3a2416,transparent:true,opacity:.75,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
  m.scale.set(.045*s,1,.07*s);m.position.set(x,heightAt(x,z)+.012,z);if(a)m.rotation.y=a.g.rotation.y;scene.add(m);SPUR.push({m,t:0});if(SPUR.length>160)scene.remove(SPUR.shift().m)}
// ---------- Stück wählen ----------
function waehle(k){kk=k;const neu=!a;if(a){scene.remove(a.g);animals.length=0}
  a=makeAnimal(kk);a.state='stand';a.v=0;a.g.position.set(0,0,kreis?0:-30);a.g.rotation.y=0;a.aware=0;scene.add(a.g);animals.push(a);
  kreisW=0;rut.length=0;for(const f of SPUR.splice(0))scene.remove(f.m);knoepfe();messText();if(!neu){glbPose(a,0);kamPreset()}}
let kreisW=0;const KR=14;
function knoepfe(){const ar=$g('arten'),st=$g('stufen');ar.innerHTML='';st.innerHTML='';
  const grp=ARTEN.find(([,l])=>l.some(([k])=>k===kk))||ARTEN[0];
  for(const [n,l] of ARTEN){const b=document.createElement('button');b.textContent=n;b.classList.toggle('on',grp[0]===n);b.onclick=()=>waehle(l[0][0]);ar.appendChild(b)}
  for(const [k,n] of grp[1]){const b=document.createElement('button');b.textContent=n;b.classList.toggle('on',k===kk);b.onclick=()=>waehle(k);st.appendChild(b)}
  document.querySelectorAll('#tempo [data-t]').forEach(b=>b.classList.toggle('on',+b.dataset.t===stufe&&!ueb));$g('ueb').classList.toggle('on',ueb);
  try{history.replaceState(null,'','test/gangarten.html?art='+kk)}catch(e){}}
document.querySelectorAll('#tempo [data-t]').forEach(b=>b.onclick=()=>{stufe=+b.dataset.t;ueb=false;knoepfe()});
$g('ueb').onclick=()=>{ueb=!ueb;uebI=0;uebT=0;knoepfe()};
document.querySelectorAll('#zeit button').forEach(b=>b.onclick=()=>{zeit=+b.dataset.z;document.querySelectorAll('#zeit button').forEach(x=>x.classList.toggle('on',x===b))});
document.querySelectorAll('#kam button').forEach(b=>b.onclick=()=>{kamA=b.dataset.k;kamPreset();document.querySelectorAll('#kam button').forEach(x=>x.classList.toggle('on',x===b))});
$g('mit').onclick=()=>{mit=!mit;$g('mit').classList.toggle('on',mit)};
$g('hang').onclick=()=>{hang=!hang;$g('hang').classList.toggle('on',hang);boden()};
$g('kreis').onclick=()=>{kreis=!kreis;$g('kreis').classList.toggle('on',kreis);if(a){a.g.position.set(0,0,kreis?0:-30);kreisW=0;a.g.rotation.y=0;gangReset(a);rut.length=0}};
$g('messen').onclick=()=>{const m=$g('mess'),on=m.style.display!=='block';m.style.display=on?'block':'none';$g('messen').classList.toggle('on',on);messText()};
function kamPreset(){const h=a&&a.gang?a.gang.hh*a.s:.6;cv.dist=.7+h*4.4;
  if(kamA==='seite'){cv.yaw=Math.PI/2;cv.pitch=.1}else if(kamA==='vorn'){cv.yaw=0;cv.pitch=.14}else{cv.yaw=Math.PI/2;cv.pitch=1.35}}
// ---------- Messwerte (Weg pro Schrittfolge) ----------
const GN={geh:'Schritt',fgeh:'Schritt',sauclip:'Schritt (Geh-Clip)',trab:'Trab',schnueren:'Schnüren',galopp:'Galopp',sprung:'Fluchtsprünge',sgalopp:'Galopp',fgalopp:'Galopp'};
function messText(){const m=$g('mess');if(m.style.display!=='block'||!a||!a.glb)return;
  const b=makeAnimal(kk),src=b.glb.src,L=['Weg pro Schrittfolge, Modellgröße 1:'];b.g.scale.setScalar(1);b.s=1;
  for(const gn of gangTempo(b).A.gaits){const tab=GANG.schritt[src][gn];if(gn==='geh'&&src==='deer'&&typeof GEHV!=='undefined'){L.push('Schritt (aus dem Video): '+de(tab,2)+' m');continue}
    const r=gangMessen(b,gn);if(!r)continue;
    L.push(GN[gn]+': gemessen '+de(r.S,2)+' m · Tabelle '+de(tab,2)+' m')}
  const T=gangTempo(a);L.push('Dieses Stück (Größe '+de(a.s,2)+'): gehend bis '+de(T.geh*1.1,1)+' · Trab ab '+de(T.lauf*.8,1)+' · Galopp ab '+de(T.lauf*1.9,1)+' m/s');
  m.textContent=L.join('\n')}
// ---------- Kamera: Finger und Maus ----------
const el=renderer.domElement,P=new Map();let pinch0=0,dist0=0;
el.addEventListener('pointerdown',e=>{P.set(e.pointerId,{x:e.clientX,y:e.clientY});el.setPointerCapture(e.pointerId);if(P.size===2){const [p,q]=[...P.values()];pinch0=Math.hypot(p.x-q.x,p.y-q.y);dist0=cv.dist}});
el.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;
  if(P.size===1){cv.yaw-=(e.clientX-o.x)*.006;cv.pitch=clamp(cv.pitch+(e.clientY-o.y)*.005,-.05,1.5)}
  o.x=e.clientX;o.y=e.clientY;if(P.size===2){const [p,q]=[...P.values()],d=Math.hypot(p.x-q.x,p.y-q.y);if(pinch0>0)cv.dist=clamp(dist0*pinch0/d,1,40)}});
const up=e=>{P.delete(e.pointerId);pinch0=0};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
el.addEventListener('wheel',e=>{e.preventDefault();cv.dist=clamp(cv.dist*Math.exp(e.deltaY*.0012),1,40)},{passive:false});
// ---------- Bewegung wie im Spiel ----------
const rut=[];let rutMax=0;
function schritt(dt){
  if(ueb){uebT+=dt;if(uebT>UEB[uebI][1]){uebT=0;uebI=(uebI+1)%UEB.length}if(stufe!==UEB[uebI][0]){stufe=UEB[uebI][0];document.querySelectorAll('#tempo [data-t]').forEach(b=>b.classList.toggle('on',+b.dataset.t===stufe))}}
  const t=a.t,g=a.g,run=stufe===3,sp=[0,t.walk,t.trot||t.walk*2.2,t.run][stufe],f=Math.min(1,dt*4);
  a.state=sp>0?(run?'flee':'walk'):'stand';
  if(sp>0){const dv=(sp-a.v)*Math.min(1,dt*(run?2.4:1.4)),B=GANG.beschl;a.v+=clamp(dv,-B.brems*dt,(run?B.flucht:sp>2?3:B.geh)*dt)}
  else a.v=Math.max(0,a.v-dt*Math.min(GANG.beschl.brems,1.5+a.v*.8));
  const st=a.v*dt;let yaw0=g.rotation.y;
  if(kreis){kreisW+=st/KR;g.position.x=KR*Math.sin(kreisW)-0;g.position.z=KR*Math.cos(kreisW)-KR;g.rotation.y=kreisW+Math.PI/2}
  else{g.position.z+=st;if(g.position.z>60){g.position.z=-60}}
  const yr=Math.atan2(Math.sin(g.rotation.y-yaw0),Math.cos(g.rotation.y-yaw0))/Math.max(dt,1e-4);a.yawRate+=(yr-a.yawRate)*Math.min(1,dt*5);
  const gm=animateGait(a,dt);animateDetails(a,dt,a.v>.1);
  if(sp>0){lerp(a.hp.rotation,'x',(run?t.tilt+.22:t.tilt)+gm.nod,Math.min(1,dt*6))}else{lerp(a.hp.rotation,'x',t.tilt-.3,Math.min(1,dt*3));idleLegs(a,f)}
  lerp(a.hd.rotation,'x',t.headTilt,f);lerp(a.hp.rotation,'y',0,f);
  const L=a.t.len*a.s*.5,sy=Math.sin(g.rotation.y),cy=Math.cos(g.rotation.y);
  g.position.y=heightAt(g.position.x,g.position.z);lerp(g.rotation,'x',-Math.atan2(heightAt(g.position.x+sy*L,g.position.z+cy*L)-heightAt(g.position.x-sy*L,g.position.z-cy*L),L*2),f);
  g.rotation.z=clamp(-a.yawRate*.05*clamp(a.v/5,0,1),-.25,.25);
  const prev=a.gang?a.gang.legs.map(l=>l.st):null;
  glbPose(a,dt);
  // Trittsiegel beim Aufsetzen, Rutschen der Standbeine messen
  const N=a.gang;if(!N)return;let mx=0;
  N.legs.forEach((l,j)=>{if(l.plant&&N.w>.5){if(prev&&!prev[j])tritt(l.plant.x,l.plant.z,a.s*(a.glb.src==='fox'?.6:1),l.front);
      l.ft.getWorldPosition(_v);const u=((N.phase+N.off[j])%1+1)%1/N.duty;mx=Math.max(mx,Math.hypot(_v.x-l.plant.x,_v.z-l.plant.z),u>.15&&u<.85?Math.abs(_v.y-l.plant.y):0)}});
  rut.push([t0,mx]);while(rut.length&&rut[0][0]<t0-1.5)rut.shift();rutMax=rut.reduce((m,r)=>Math.max(m,r[1]),0);
}
const _v=new THREE.Vector3(),_c=new THREE.Vector3();
const clock=new THREE.Clock();let anz=0;
function frame(){requestAnimationFrame(frame);
  const rdt=Math.min(clock.getDelta(),.05),dt=rdt*zeit;
  if(a&&dt>0){t0+=dt;windU.value=t0;skyU.time.value=t0;schritt(dt);
    for(let i=SPUR.length-1;i>=0;i--){const f=SPUR[i];f.t+=dt;f.m.material.opacity=.75*(1-smooth(5,9,f.t));if(f.t>9){scene.remove(f.m);SPUR.splice(i,1)}}}
  if(a){const g=a.g,h=(a.gang?a.gang.hh*a.s:.5)*.75;
    _c.set(mit?g.position.x:0,(mit?g.position.y:heightAt(0,0))+h,mit?g.position.z:0);cv.tgt.lerp(_c,mit?1:.1);
    const yaw=cv.yaw+(mit?g.rotation.y:0),cp=Math.cos(cv.pitch);
    cam.position.set(cv.tgt.x+Math.sin(yaw)*cp*cv.dist,cv.tgt.y+Math.sin(cv.pitch)*cv.dist,cv.tgt.z+Math.cos(yaw)*cp*cv.dist);cam.lookAt(cv.tgt);
    sun.position.set(g.position.x+20,g.position.y+40,g.position.z+12);sun.target.position.copy(g.position);
    if((anz-=rdt)<=0){anz=.15;zeige()}}
  renderer.clear();renderer.render(scene,cam)}
const de=(x,n)=>Number(x).toLocaleString('de-DE',{minimumFractionDigits:n,maximumFractionDigits:n});
function zeige(){const N=a.gang;$g('iArt').textContent=a.k.name+(a.ageLabel?' · '+a.ageLabel:'');
  if(!N){$g('iGang').textContent='–';return}
  const nm=x=>GN[x]||x,gang=N.w<.05?'steht':N.mixW<.05?nm(N.gA):N.mixW>.95?nm(N.gB):nm(N.gA)+' → '+nm(N.gB);
  $g('iGang').textContent=STUFE[stufe]+' · '+gang+(N.settle>0&&N.settle<1&&N.w>.05?' (tritt nach)':'');
  $g('iV').textContent=de(N.vr,2)+' m/s';
  $g('iF').textContent=de(N.f,2)+'/s · '+de(N.S*N.amp||0,2)+' m';
  $g('iTs').textContent=a.glb.src==='boar'&&N.wc*N.w>.05?de(N.ts,2)+' (Geh-Clip)':'– (Beine gerechnet)';
  $g('iClip').textContent=N.clip||'–';
  const r=rutMax*100;$g('iRut').textContent=de(r,1)+' cm';$g('iRut').style.color=r<1.5?'#9fd38a':r<4?'#e2c13a':'#ff6a4a'}
// ---------- Start ----------
boden();
const q=new URLSearchParams(location.search).get('art');if(q&&KINDS[q]&&GLB_VAR[q])kk=q;
const qs=new URLSearchParams(location.search).get('tempo');if(qs!=null)stufe=clamp(+qs|0,0,3);
loadGLBAssets(t=>{$g('load').textContent=t},{noPlants:true}).then(ok=>{
  if(!ok){$g('load').textContent='Die Tiermodelle konnten nicht geladen werden.';return}
  $g('load').style.display='none';waehle(kk);glbPose(a,0);kamPreset();frame()});
window.GANGTEST={get a(){return a},waehle,set stufe(v){stufe=v;ueb=false;knoepfe()},schritt,boden,set hang(v){hang=v;boden()},set kreis(v){if(kreis!==v)$g('kreis').click()},zeige,get rut(){return rutMax},kam:k=>{kamA=k;kamPreset()},cv,set zeit(v){zeit=v}};
})();
