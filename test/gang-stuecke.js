'use strict';
// ===================== Treeline – Prüfseite „Gang je Stück“ (nur Testordner) =====================
// Jedes Stück mit dem Gang des Spiels (Tabelle GANG aus test/js/gangarten.js, Stand: Sieger der Gang-Evolution „Nur Vorlagen“):
// Rotwild, Rehwild, Damwild, Schwarzwild – Tempo je Stück wie im Spiel (gangTempo), keine Fußrechnung, Takt am Tempo.
// Boden mit 1-m-Raster und Trittsiegeln. Adresse: test/gang-stuecke.html?art=rot&s=hirsch (&alle=1: alle Stücke der Wildart,
// &video=1: Aufnahme ohne Knöpfe, Takt von außen über GSTK.tick). Nach außen nur GSTK (für die Tests) und vmLights.
const vmLights=[];   // applyDay() erwartet die Lichter der Waffenansicht
(()=>{
MP=MAPS.mittel;cfg.map='mittel';
scene.fog.near=70;scene.fog.far=300;applyDay(.05);placeSun(0,0);
sun.castShadow=true;renderer.shadowMap.enabled=true;Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:300});
const Q=new URLSearchParams(location.search),VIDEO=Q.has('video');
const $g=id=>document.getElementById(id);
const de=(x,n)=>Number(x).toLocaleString('de-DE',{minimumFractionDigits:n,maximumFractionDigits:n});
const fr=x=>x-Math.floor(x),TAU=Math.PI*2;
const ARTEN=[
  {id:'rot',name:'Rotwild',st:[['hirsch','Rothirsch'],['alttier','Alttier'],['kalb','Rotkalb']]},
  {id:'reh',name:'Rehwild',st:[['rehbock','Rehbock'],['ricke','Ricke'],['kitz','Kitz']]},
  {id:'dam',name:'Damwild',st:[['damhirsch','Damhirsch'],['damtier','Damtier'],['damschmaltier','Damschmaltier'],['damkalb','Damkalb']]},
  {id:'sau',name:'Schwarzwild',st:[['keiler','Keiler'],['bache','Bache'],['ueberl','Überläufer'],['frischling','Frischling']]}];
const STUFE=['Stehen','Ziehen','Trab','Flucht'],UEB=[[0,2.5],[1,4.5],[2,4],[3,4.5],[0,4]];
const GNAME={geh:'Ziehen (Schritt)',sauclip:'Ziehen (Schritt)',trab:'Trab',galopp:'Flucht (Galopp)',sprung:'Flucht (Sprünge)',sgalopp:'Flucht (Galopp)'};
const CLIP={sauclip:'Sau-Lauf (Modell-Animation)',trab:'Trabkurve',galopp:'Galoppkurve',sprung:'Sprungkurve',sgalopp:'Galoppkurve (Sau)'};
const WRAP=150;
let ART=ARTEN.find(x=>x.id===Q.get('art'))||ARTEN[0],STK=[],sel=0,alle=Q.has('alle'),stufe=1,zeit=1,ueb=false,uebI=0,uebT=0,mit=true,kamA='seite',t0=0,manuell=false;
const cv={yaw:Math.PI/2,pitch:.08,dist:3.8,tgt:new THREE.Vector3()};
if(VIDEO)document.body.classList.add('video');
// ---------- Boden: 1-m-Raster ----------
heightAt=()=>0;if(typeof hochsitz!=='undefined')hochsitz.visible=false;
{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#5f6b3c';x.fillRect(0,0,128,128);
  for(let i=0;i<500;i++){x.fillStyle=`rgba(${R(30,80)|0},${R(50,95)|0},${R(20,45)|0},.55)`;x.fillRect(R(0,128),R(0,128),R(1,3),R(1,3))}
  x.fillStyle='rgba(244,239,228,.75)';x.fillRect(0,0,128,2);x.fillRect(0,0,2,128);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(400,400);t.anisotropy=8;
  const g=new THREE.PlaneGeometry(400,400);g.rotateX(-Math.PI/2);
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:t}));m.receiveShadow=true;scene.add(m)}
// ---------- Trittsiegel ----------
const spGeo=new THREE.CircleGeometry(1,10);spGeo.rotateX(-Math.PI/2);
const spMat=[new THREE.MeshBasicMaterial({color:0x24160c,transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),
  new THREE.MeshBasicMaterial({color:0x6a3a1c,transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})];
function tritt(D,x,z,front){const m=new THREE.Mesh(spGeo,spMat[front?0:1]);m.scale.set(.045*D.a.s,1,.07*D.a.s);m.position.set(x,.012,z);D.spur.add(m);
  if(D.spur.children.length>120)D.spur.remove(D.spur.children[0])}
function spurWeg(D){while(D.spur.children.length)D.spur.remove(D.spur.children[0])}
// ---------- Stücke anlegen (Größe fest = Grundgröße des Stücks, sonst zufällig ±5 %) ----------
function neuesStueck([kk,name],i){
  const a=makeAnimal(kk),s=GLB_VAR[kk]?GLB_VAR[kk].s:a.s;a.g.scale.setScalar(s);a.s=s;a.state='stand';a.v=0;a.aware=0;a.phase=0;
  a.g.position.set(0,0,-WRAP+20);a.g.rotation.y=0;scene.add(a.g);animals.push(a);
  const D={a,kk,name,i,spur:new THREE.Group(),rut:[],rutMax:0,td:[],st:null,ruckL:[],ruckMax:0};scene.add(D.spur);
  if(a.glb)gangInit(a);
  return D}
// ---------- Bewegung (wie im Spiel: Anfahren/Bremsen nach GANG.beschl, Kopf wie animals.js) ----------
const _v=new THREE.Vector3();
function bewege(D,dt){const a=D.a,g=a.g,T=gangTempo(a),B=GANG.beschl;
  const sp=[0,T.geh,T.lauf,T.flucht][stufe];
  a.state=sp>0?(stufe===3?'flee':'walk'):'stand';
  if(sp>0){const acc=stufe===3?B.flucht:stufe===2?3:B.geh,dv=(sp-a.v)*Math.min(1,dt*2.4);a.v+=clamp(dv,-B.brems*dt,acc*dt)}
  else a.v=Math.max(0,a.v-dt*Math.min(B.brems,1.5+a.v*.8));
  g.position.z+=a.v*dt;
  if(g.position.z>WRAP){g.position.z-=2*WRAP;gangReset(a);spurWeg(D);D.st=null}
  g.position.y=0;g.rotation.x=0;g.rotation.z=0;
  animateDetails(a,dt,a.v>.1);
  // Kopf: wie im Spiel (animals.js) – gestreckt in der Flucht, Kopfnicken aus dem Takt; im Stehen gehoben
  const gm=animateGait(a,dt),t=a.t,k=Math.min(1,dt*6);
  a.hp.rotation.x+=((stufe===0&&a.v<.3?t.tilt-.3:(stufe===3?t.tilt+.22:t.tilt)+gm.nod)-a.hp.rotation.x)*k;a.hp.rotation.y=0;
  a.hd.rotation.x+=(t.headTilt-a.hd.rotation.x)*k;
  glbPose(a,dt);
  ruck(D,dt);
  // Stützphase je Lauf aus der Phase der Vorlage (keine Fußrechnung): Trittsiegel, Rutschen, Fußfolge
  const N=a.gang;if(!N||!N.legs)return;let mx=0;if(!D.st)D.st=N.legs.map(()=>({st:false,anker:null}));
  N.legs.forEach((l,j)=>{const S=D.st[j];l.ft.getWorldPosition(_v);const du=N.vid&&N.vw?N.duty+(N.vid[j].duty-N.duty)*N.vw:N.duty,u=fr(N.phase+N.off[j])/du;
    const st=N.w>.5&&N.f>0&&(l.plant?true:u<1);
    if(st&&!S.st){S.anker=l.plant?{x:l.plant.x,y:l.plant.y,z:l.plant.z}:{x:_v.x,y:_v.y,z:_v.z};tritt(D,S.anker.x,S.anker.z,l.front);
      D.td.push({j,t:t0,p:N.phase,g:N.gA===N.gB||N.mixW<.05?N.gA:''});if(D.td.length>48)D.td.shift()}
    S.st=st;if(!st)return;const A=S.anker;
    if(u<.85)mx=Math.max(mx,Math.hypot(_v.x-A.x,_v.z-A.z),u>.15?A.y-_v.y:0,u>.15&&u<.6?_v.y-A.y:0)});
  D.rut.push([t0,mx]);while(D.rut.length&&D.rut[0][0]<t0-1.5)D.rut.shift();D.rutMax=D.rut.reduce((m,r)=>Math.max(m,r[1]),0)}
// Ruck: schnellste Drehung eines Laufknochens (Grad/s) in den letzten 1,5 s
function ruck(D,dt){const N=D.a.gang;if(!N||!N.legs||!(dt>0))return;
  if(!D.lb){const B=new Set();N.legs.forEach(l=>{B.add(l.up);B.add(l.low);(l.vb||[]).forEach(b=>B.add(b))});D.lb=[...B].filter(Boolean).map(b=>({b,q:b.quaternion.clone()}))}
  let mx=0;for(const o of D.lb){const d=Math.min(1,Math.abs(o.q.dot(o.b.quaternion)));mx=Math.max(mx,2*Math.acos(d)/dt*180/Math.PI);o.q.copy(o.b.quaternion)}
  D.ruckL.push([t0,mx]);while(D.ruckL.length&&D.ruckL[0][0]<t0-1.5)D.ruckL.shift();D.ruckMax=D.ruckL.reduce((m,r)=>Math.max(m,r[1]),0)}
const LN=['VR','VL','HR','HL'];
function fussfolge(D){const N=D.a.gang;if(!N||!(N.f>0))return null;const g=N.gA,T=D.td.filter(x=>x.g===g&&x.t>t0-Math.min(5,5/N.f));if(T.length<8)return null;
  let sd=0,n=0,je=0;for(let j=0;j<4;j++){const L=T.filter(x=>x.j===j),P=L.map(x=>x.p);if(P.length<3)continue;
    let c=0,s=0;for(const p of P){c+=Math.cos(TAU*p);s+=Math.sin(TAU*p)}const Rr=Math.min(1,Math.hypot(c,s)/P.length);sd+=Math.sqrt(-2*Math.log(Math.max(1e-9,Rr)))/TAU;
    je+=(P.length-1)/Math.max(1e-3,(L[L.length-1].t-L[0].t)*N.f);n++}
  return n?{folge:T.slice(-4).map(x=>LN[x.j]).join(' → '),streu:sd/n*100,je:je/n}:null}
function tick(dt){if(!STK.length)return;t0+=dt;windU.value=t0;skyU.time.value=t0;
  if(ueb){uebT+=dt;if(uebT>UEB[uebI][1]){uebT=0;uebI=(uebI+1)%UEB.length}if(stufe!==UEB[uebI][0]){stufe=UEB[uebI][0];knoepfe()}}
  for(const D of STK)bewege(D,dt)}
// ---------- Kamera: Finger und Maus ----------
const el=renderer.domElement,P=new Map();let pinch0=0,dist0=0;
el.addEventListener('pointerdown',e=>{P.set(e.pointerId,{x:e.clientX,y:e.clientY});el.setPointerCapture(e.pointerId);if(P.size===2){const [p,q]=[...P.values()];pinch0=Math.hypot(p.x-q.x,p.y-q.y);dist0=cv.dist}});
el.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;
  if(P.size===1){cv.yaw-=(e.clientX-o.x)*.006;cv.pitch=clamp(cv.pitch+(e.clientY-o.y)*.005,-.05,1.5)}
  o.x=e.clientX;o.y=e.clientY;if(P.size===2){const [p,q]=[...P.values()],d=Math.hypot(p.x-q.x,p.y-q.y);if(pinch0>0)cv.dist=clamp(dist0*pinch0/d,1.2,40)}});
const up=e=>{P.delete(e.pointerId);pinch0=0};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
el.addEventListener('wheel',e=>{e.preventDefault();cv.dist=clamp(cv.dist*Math.exp(e.deltaY*.0012),1.2,40)},{passive:false});
// Abstand und Höhe nach Größe des Stücks (Hirsch 3,8 m; Sauen und kleine Stücke näher)
function kamPreset(){if(kamA==='seite'){cv.yaw=Math.PI/2;cv.pitch=.08;cv.k=1}else{cv.yaw=0;cv.pitch=.12;cv.k=1.1}cv.dist=3.8*cv.k}
const fest=new THREE.Vector3(0,0,0);
function kamera(D,asp){const a=D.a,g=a.g,N=a.gang,gs=Math.max(.35,a.glb&&a.glb.src==='boar'?a.s/.85*.72:a.s/1.1),c=N&&N.fz!=null?(N.fz+N.bz)/2*a.s:0,h=.95*gs;
  const tx=mit?g.position.x+Math.sin(g.rotation.y)*c:fest.x,tz=mit?g.position.z+Math.cos(g.rotation.y)*c:fest.z,cp=Math.cos(cv.pitch),d=cv.dist*gs;
  cam.aspect=asp;cam.updateProjectionMatrix();
  cam.position.set(tx+Math.sin(cv.yaw)*cp*d,h+Math.sin(cv.pitch)*d,tz+Math.cos(cv.yaw)*cp*d);cam.lookAt(tx,h*.8,tz);
  sun.position.set(g.position.x+20,40,g.position.z+12);sun.target.position.copy(g.position);sun.target.updateMatrixWorld()}
// ---------- Zeichnen: ein Stück oder alle der Wildart (je eigenes Bild) ----------
function zellen(){const W=innerWidth,H=innerHeight,n=STK.length;
  if(VIDEO)return STK.map((D,i)=>({x:0,y:i*H/n,w:W,h:H/n}));   // Video: untereinander
  const y0=Math.ceil($g('top').getBoundingClientRect().bottom)+4,y1=Math.floor(Math.min(...[...document.querySelectorAll('#bottom .bar')].map(b=>b.getBoundingClientRect().top)))-4;
  const c=W>=H?(n>3?3:2):2,r=Math.ceil((n+1)/c),w=W/c,h=(y1-y0)/r;return Array.from({length:n+1},(_,i)=>({x:(i%c)*w,y:y0+Math.floor(i/c)*h,w,h}))}
function sichtbar(i){STK.forEach((D,k)=>{D.a.g.visible=k===i;D.spur.visible=k===i})}
function zeichne(){if(!STK.length)return;const W=innerWidth,H=innerHeight;
  renderer.setScissorTest(false);renderer.setViewport(0,0,W,H);renderer.setClearColor(0x1a1714);renderer.clear();
  if(alle){const Z=zellen();renderer.setScissorTest(true);
    STK.forEach((D,i)=>{const z=Z[i];renderer.setViewport(z.x,H-z.y-z.h,z.w,z.h);renderer.setScissor(z.x+1,H-z.y-z.h+1,z.w-2,z.h-2);renderer.clear();
      sichtbar(i);kamera(D,z.w/z.h);renderer.render(scene,cam)});renderer.setScissorTest(false)}
  else{sichtbar(sel);kamera(STK[sel],W/H);renderer.render(scene,cam)}}
// ---------- Anzeige ----------
const ZEL=[],RAH=[];
function gangText(N){if(!N||N.w<.05)return 'steht';const nm=x=>GNAME[x]||x;return N.mixW<.05?nm(N.gA):N.mixW>.95?nm(N.gB):nm(N.gA)+' → '+nm(N.gB)}
function zellenText(){const Z=zellen(),lg=$g('legende');
  STK.forEach((D,i)=>{if(!ZEL[i]){ZEL[i]=document.createElement('div');ZEL[i].className='zelle';document.body.appendChild(ZEL[i]);RAH[i]=document.createElement('div');RAH[i].className='rahmen';document.body.appendChild(RAH[i])}
    const z=Z[i],el=ZEL[i],r=RAH[i];el.style.display=r.style.display=alle?'block':'none';if(!alle)return;
    Object.assign(el.style,{left:z.x+'px',top:z.y+'px'});Object.assign(r.style,{left:z.x+'px',top:z.y+'px',width:z.w+'px',height:z.h+'px'});
    const N=D.a.gang;el.innerHTML=`<b>${D.name}</b><span>${N?gangText(N)+' · '+de(N.vr,1)+' m/s':''}</span>`});
  for(let i=STK.length;i<ZEL.length;i++){ZEL[i].style.display=RAH[i].style.display='none'}
  const z=Z[STK.length];if(alle&&z&&!VIDEO){lg.style.display='block';Object.assign(lg.style,{left:z.x+8+'px',top:z.y+8+'px',width:z.w-16+'px',height:z.h-16+'px'});
    lg.innerHTML=`<h3>${ART.name} · alle im Spiel-Gang</h3>`+STK.map(D=>{const T=gangTempo(D.a);return `<b>${D.name}</b>: Ziehen ${de(T.geh,1)} · Trab ${de(T.lauf,1)} · Flucht ${de(T.flucht,1)} m/s`}).join('<br>')}
  else lg.style.display='none'}
function zeige(){if(!STK.length)return;zellenText();
  const D=STK[sel],a=D.a,N=a.gang,T=gangTempo(a);
  $g('iKopf').textContent=`${ART.name} · ${D.name}`;
  $g('iText').textContent=`Gang des Spiels (Sieger der Gang-Evolution, ohne Fußrechnung). Tempo: Ziehen ${de(T.geh,2)}, Trab ${de(T.lauf,1)}, Flucht ${de(T.flucht,1)} m/s · Größe ${de(a.s,2)}`;
  if(VIDEO){$g('vNr').textContent=D.name;$g('vSub').textContent=N?gangText(N)+' · '+de(N.vr,1)+' m/s':''}
  if(!N)return;
  $g('iGang').textContent=STUFE[stufe]+' · '+gangText(N);
  $g('iV').textContent=de(N.vr,2)+' m/s';
  const S=(N.S||0)*(N.amp||0);$g('iF').textContent=de(N.f,2)+' /s · Schritt '+de(S,2)+' m';
  // timeScale: Takt ÷ Nenntakt (Tempo ÷ gemessene Schrittlänge der Vorlage) – 1,00 = Vorlage genau im Tempo
  const set=a.glb&&a.glb.src==='boar'?'boar':'deer',sl=x=>(GANG.schritt[set][x]||0)*a.s*(/galopp|sprung/.test(x)?T.A.weit:1);
  const Sn=sl(N.gA)*(1-N.mixW)+sl(N.gB)*N.mixW;$g('iTs').textContent=N.f>0&&Sn>0&&N.vr>.05?de(N.f/(N.vr/Sn),2):'–';
  const cl=x=>x==='geh'?(N.vid?'Video-Schritt':'Schrittkurve'):CLIP[x]||x;
  $g('iClip').textContent=(N.w<.05?'Stehen (Modell-Animation)':[N.gA,N.gB].map(cl).filter((x,i,A)=>A.indexOf(x)===i).join(' + '))+' · ohne Fuß-IK';
  $g('iRuck').textContent=de(D.ruckMax,0)+' °/s';$g('iRuck').style.color=D.ruckMax<400?'#9fd38a':D.ruckMax<700?'#e2c13a':'#ff6a4a';
  const r=D.rutMax*100;$g('iRut').textContent=de(r,1)+' cm';$g('iRut').style.color=r<1.5?'#9fd38a':r<4?'#e2c13a':'#ff6a4a';
  const ff=fussfolge(D);$g('iFolge').textContent=ff?ff.folge:'–';
  $g('iStreu').textContent=ff?de(ff.streu,1)+' % · '+de(ff.je,2)+' Tritte/Lauf':'–';$g('iStreu').style.color=!ff?'':ff.streu<3&&Math.abs(ff.je-1)<.08?'#9fd38a':ff.streu<8?'#e2c13a':'#ff6a4a'}
// ---------- Knöpfe ----------
function knoepfe(){document.querySelectorAll('#vars button').forEach((b,i)=>b.classList.toggle('on',!alle&&i===sel));$g('alle').classList.toggle('on',alle);
  document.querySelectorAll('#gang [data-t]').forEach(b=>b.classList.toggle('on',+b.dataset.t===stufe&&!ueb));$g('ueb').classList.toggle('on',ueb);
  document.body.classList.toggle('alle',alle);$g('info').style.display=alle?'none':'block';
  try{const u=new URLSearchParams(location.search);u.set('art',ART.id);if(STK[sel])u.set('s',STK[sel].kk);if(alle)u.set('alle','1');else u.delete('alle');history.replaceState(null,'','test/gang-stuecke.html?'+u)}catch(e){}}
function waehle(i){sel=clamp(i,0,STK.length-1);alle=false;knoepfe();zeige()}
document.querySelectorAll('#gang [data-t]').forEach(b=>b.onclick=()=>{stufe=+b.dataset.t;ueb=false;knoepfe()});
$g('ueb').onclick=()=>{ueb=!ueb;uebI=0;uebT=0;knoepfe()};
$g('alle').onclick=()=>{alle=!alle;knoepfe();zeige()};
document.querySelectorAll('#zeit button').forEach(b=>b.onclick=()=>{zeit=+b.dataset.z;document.querySelectorAll('#zeit button').forEach(x=>x.classList.toggle('on',x===b))});
document.querySelectorAll('#kam [data-k]').forEach(b=>b.onclick=()=>{kamA=b.dataset.k;kamPreset();document.querySelectorAll('#kam [data-k]').forEach(x=>x.classList.toggle('on',x===b))});
$g('mit').onclick=()=>{mit=!mit;$g('mit').classList.toggle('on',mit);const g=STK[sel].a.g;fest.set(g.position.x,0,g.position.z)};
$g('iKopf').onclick=()=>$g('info').classList.toggle('zu');
if(innerHeight<480)$g('info').classList.add('zu');
// Wildart wechseln: Seite neu laden (jede Art eigene Modelle)
{const s=$g('art');for(const A of ARTEN){const o=document.createElement('option');o.value=A.id;o.textContent=A.name;if(A===ART)o.selected=true;s.appendChild(o)}
  s.onchange=()=>{const u=new URLSearchParams();u.set('art',s.value);location.search=u.toString()}}
// ---------- Ablauf ----------
const clock=new THREE.Clock();let anz=0;
function frame(){requestAnimationFrame(frame);const rdt=Math.min(clock.getDelta(),.05);
  if(!manuell&&zeit>0){const dt=rdt*zeit,n=Math.ceil(dt/(1/60)-1e-6);for(let i=0;i<n;i++)tick(dt/n)}
  zeichne();if((anz-=rdt)<=0||manuell){anz=.15;zeige()}}
addEventListener('resize',()=>{zeige()});
(async()=>{
  const ok=await loadGLBAssets(t=>{$g('load').textContent=t},{noPlants:true});
  if(!ok){$g('load').textContent='Die Wild-Modelle konnten nicht geladen werden.';return}
  STK=ART.st.map(neuesStueck);
  const vb=$g('vars');STK.forEach((D,i)=>{const b=document.createElement('button');b.textContent=D.name;b.onclick=()=>waehle(i);vb.appendChild(b)});
  sel=Math.max(0,STK.findIndex(D=>D.kk===Q.get('s')));
  const qs=Q.get('gang');if(qs!=null)stufe=clamp(+qs|0,0,3);
  $g('load').style.display='none';kamPreset();knoepfe();
  for(let i=0;i<30;i++)tick(1/60);
  zeige();frame();
  window.GSTK={get S(){return STK},get art(){return ART},tick,zeichne,zeige,waehle,
    set stufe(v){stufe=v;ueb=false;knoepfe()},get stufe(){return stufe},set alle(v){alle=v;knoepfe()},set manuell(v){manuell=v},set zeit(v){zeit=v},
    kam:k=>{kamA=k;kamPreset()},cv,fussfolge,get t(){return t0},bereit:true};
})();
})();
