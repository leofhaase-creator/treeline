'use strict';
// ===================== Treeline – Prüfseite „Gang-Evolution Rothirsch“ (nur Testordner) =====================
// Fünf Gang-Varianten (Erbgut aus test/gang-evolution/runde-NN.json, Aufbau siehe gene.js) am reifen Rothirsch.
// Alle fünf Hirsche laufen immer gleichzeitig mit demselben Takt auf derselben Bahn; gezeigt wird einer oder alle fünf (je eigenes Bild).
// Boden mit 1-m-Raster und Trittsiegeln: rutscht ein Huf, wandert er sichtbar aus seinem Abdruck (Anzeige „Rutschen“).
// Adresse: test/gang-evolution.html?runde=1&v=2 (&alle=1: alle fünf, &video=1: Aufnahme ohne Knöpfe, Takt von außen über GEVO.tick)
const vmLights=[];   // applyDay() erwartet die Lichter der Waffenansicht
(()=>{
MP=MAPS.mittel;cfg.map='mittel';
scene.fog.near=70;scene.fog.far=300;applyDay(.05);placeSun(0,0);
sun.castShadow=true;renderer.shadowMap.enabled=true;Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:300});
const Q=new URLSearchParams(location.search),VIDEO=Q.has('video');
const $g=id=>document.getElementById(id);
const de=(x,n)=>Number(x).toLocaleString('de-DE',{minimumFractionDigits:n,maximumFractionDigits:n});
const fr=x=>x-Math.floor(x),TAU=Math.PI*2;
const GN=['ziehen','trab','flucht'],GAIT={geh:'ziehen',trab:'trab',galopp:'flucht'},NAME={ziehen:'Ziehen (Schritt)',trab:'Trab',flucht:'Flucht (Galopp)'};
const STUFE=['Stehen','Ziehen','Trab','Flucht'],UEB=[[0,2.5],[1,4.5],[2,4],[3,4.5],[0,4]];
const WRAP=150;
let HIRSCHE=[],RUNDE=null,sel=0,alle=Q.has('alle'),stufe=1,zeit=1,ueb=false,uebI=0,uebT=0,mit=true,kamA='seite',t0=0,manuell=false;
const cv={yaw:Math.PI/2,pitch:.08,dist:3.8,tgt:new THREE.Vector3()};
if(VIDEO)document.body.classList.add('video');
// ---------- Boden: 1-m-Raster ----------
heightAt=()=>0;hochsitz.visible=false;
{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#5f6b3c';x.fillRect(0,0,128,128);
  for(let i=0;i<500;i++){x.fillStyle=`rgba(${R(30,80)|0},${R(50,95)|0},${R(20,45)|0},.55)`;x.fillRect(R(0,128),R(0,128),R(1,3),R(1,3))}
  x.fillStyle='rgba(244,239,228,.75)';x.fillRect(0,0,128,2);x.fillRect(0,0,2,128);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(400,400);t.anisotropy=8;
  const g=new THREE.PlaneGeometry(400,400);g.rotateX(-Math.PI/2);
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:t}));m.receiveShadow=true;scene.add(m)}
// ---------- Trittsiegel (je Hirsch eine eigene Gruppe) ----------
const spGeo=new THREE.CircleGeometry(1,10);spGeo.rotateX(-Math.PI/2);
const spMat=[new THREE.MeshBasicMaterial({color:0x24160c,transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),
  new THREE.MeshBasicMaterial({color:0x6a3a1c,transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})];
function tritt(D,x,z,front){const m=new THREE.Mesh(spGeo,spMat[front?0:1]);m.scale.set(.045*D.a.s,1,.07*D.a.s);m.position.set(x,.012,z);D.spur.add(m);
  if(D.spur.children.length>120)D.spur.remove(D.spur.children[0])}
function spurWeg(D){while(D.spur.children.length)D.spur.remove(D.spur.children[0])}
// ---------- Erbgut laden ----------
const nn=n=>String(n).padStart(2,'0');
async function ladeRunde(){
  let liste=[1];try{const r=await fetch('test/gang-evolution/runden.json?'+Date.now());if(r.ok)liste=(await r.json()).runden}catch(e){}
  let n=+Q.get('runde');if(!liste.includes(n))n=liste[liste.length-1];
  const r=await fetch(`test/gang-evolution/runde-${nn(n)}.json?`+Date.now());if(!r.ok)throw new Error('runde-'+nn(n)+'.json');
  RUNDE=await r.json();
  const s=$g('runde');s.innerHTML='';for(const k of liste){const o=document.createElement('option');o.value=k;o.textContent='Runde '+k;if(k===n)o.selected=true;s.appendChild(o)}
  s.onchange=()=>{const u=new URLSearchParams(location.search);u.set('runde',s.value);location.search=u.toString()}}
// ---------- Hirsche anlegen ----------
const B=(G,n)=>{let f=null;G.root.traverse(o=>{if(!f&&o.isBone&&o.name.startsWith(n))f=o});return f};
function neuerHirsch(v,i){
  const e=GANG_GEN.mische(GANG_GEN.BASIS,v.erbgut);
  const a=makeAnimal('hirsch');a.g.scale.setScalar(e.groesse);a.s=e.groesse;a.state='stand';a.v=0;a.aware=0;a.phase=0;
  a.g.position.set(0,0,-WRAP+20);a.g.rotation.y=0;scene.add(a.g);animals.push(a);
  const G=a.glb,D={a,e,v,i,spur:new THREE.Group(),rut:[],td:[],st:null,ruckL:[],ruckMax:0,rutMax:0,ueb:[],lastFront:[null,null],w:{stehen:1,ziehen:0,trab:0,flucht:0},ex:null,prev:null,dt:0};
  scene.add(D.spur);
  D.bn={root:B(G,'Root_01'),pelvis:B(G,'Pelvis_02'),sp1:B(G,'Spine1_03'),chest:B(G,'Chest_05')};
  D.rootPos=D.bn.root.position.clone();
  // Zusatzbewegung (Rumpf) direkt nach der Steh-Animation, vor der Fußrechnung: so bleiben die Hufe trotzdem fest am Boden
  const up0=G.mixer.update.bind(G.mixer),idle=G.acts.Deer_Idle;
  G.mixer.update=dt=>{const N=a.gang,U=D.e.uebergang;   // Steh-Animation beim Laufen nur mit Anteil stehAnim (Spiel: Trab/Flucht voll, Ziehen aus)
    if(N&&idle&&U.stehAnim!=null)idle.setEffectiveWeight(Math.min(idle.getEffectiveWeight(),1-(1-U.stehAnim)*N.w));
    up0(dt);zusatz(D);return G.mixer};
  GANG_GEN.anwenden(e);const N=gangInit(a);
  if(N){D.vid0=N.vid;D.tz0=N.legs.map(l=>l.tz)}
  einrichten(D);
  return D}
// Tritte nach dem Erbgut: Video-Schritt an/aus, links/rechts gemittelt, Übertritt der Hinterläufe
function einrichten(D){const N=D.a.gang,e=D.e;if(!N)return;N.legs.forEach((l,j)=>l.tz=D.tz0[j]);
  N.vid=!e.video.an||!D.vid0?null:e.fuss.uebertritt?D.vid0.map(L=>L.front?L:Object.assign({},L,{xc:L.xc+e.fuss.uebertritt*100})):D.vid0;
  if(e.fuss.mittig)for(const k of [0,2]){const m=(N.legs[k].tz+N.legs[k+1].tz)/2;N.legs[k].tz=N.legs[k+1].tz=m}
  N.legs.forEach(l=>{if(!l.front)l.tz+=e.fuss.uebertritt})}
// ---------- Zusatzbewegung je Bild ----------
const _fw=new THREE.Vector3(),_la=new THREE.Vector3(),_d=new THREE.Vector3(),_m3=new THREE.Matrix3();
const NF={ziehen:2,trab:2,flucht:1};   // Wellen je Schrittfolge (Heben, Nicken)
function gewichte(D){const N=D.a.gang,e=D.e,dt=D.dt;if(!N)return;
  const anteil=g=>(N.gA===g?1-N.mixW:0)+(N.gB===g?N.mixW:0),w=N.w,z={stehen:1-w,ziehen:anteil('geh')*w,trab:anteil('trab')*w,flucht:anteil('galopp')*w};
  const k=dt>0?1-Math.exp(-dt/Math.max(.01,e.uebergang.crossFade)):0;for(const g in z)D.w[g]+=(z[g]-D.w[g])*k}
function zusatz(D){const a=D.a,N=a.gang,e=D.e,bn=D.bn;if(!bn.root)return;bn.root.position.copy(D.rootPos);
  if(!N||!D.dt)return;gewichte(D);
  const W=D.w,K=e.koerper,H=e.kopf,p=N.phase,mv=clamp(N.vr/.6,0,1)*clamp(N.amp||0,0,1);
  let tief=0,bob=0,lat=0,roll=0,wave=0,nod=0,halt=W.stehen*H.haltung.stehen;
  for(const g of GN){const w=W[g];if(w<1e-3){halt+=w*H.haltung[g];continue}
    tief+=w*K.tiefer[g];bob+=w*K.heben[g]*(Math.cos(TAU*NF[g]*(p-K.hebenPhase[g]))-1)/2;
    lat+=w*K.verlagern[g]*Math.sin(TAU*p);roll-=w*K.rollen[g]*Math.sin(TAU*p);
    wave-=w*K.welle[g]*Math.cos(TAU*(p-K.wellePhase));
    nod+=w*H.nicken[g]*Math.cos(TAU*NF[g]*(p-H.nickPhase[g]));halt+=w*H.haltung[g]}
  const ex=D.ex={bob:(bob*mv-tief)*a.s,lat:lat*mv*a.s,roll:roll*mv,wave:wave*mv,nod:nod*mv,halt,
    geweih:H.geweih.wiegen*(1-W.stehen)*mv*Math.sin(TAU*(p-H.geweih.nach))};
  // Kopf und Hals (glbPose dreht danach die Halswirbel und den Kopf)
  a.hp.rotation.x=a.t.tilt+ex.halt+ex.nod;a.hd.rotation.x=a.t.headTilt-H.ausgleich*ex.nod;a.hp.rotation.y=0;
  // Rumpf: heben/senken und seitlich verlagern (Wurzelknochen), Hüfte rollen (Becken), Rückenwelle (Lende gegen Brust)
  const g=a.g;g.updateMatrixWorld(true);const sy=Math.sin(g.rotation.y),cy=Math.cos(g.rotation.y);_fw.set(sy,0,cy);_la.set(cy,0,-sy);
  if(ex.bob||ex.lat){_d.set(0,ex.bob,0).addScaledVector(_la,ex.lat);_m3.setFromMatrix4(bn.root.parent.matrixWorld).invert();bn.root.position.add(_d.applyMatrix3(_m3))}
  if(ex.roll){boneRotate(bn.pelvis,_fw,ex.roll);boneRotate(bn.sp1,_fw,-ex.roll*.7)}
  if(ex.wave){boneRotate(bn.sp1,_la,ex.wave);boneRotate(bn.chest,_la,-ex.wave*.7)}}
// ---------- Bewegung (gleicher Ablauf für alle fünf) ----------
const _v=new THREE.Vector3();
function bewege(D,dt){const a=D.a,g=a.g,e=D.e,U=e.uebergang;
  GANG_GEN.anwenden(e);
  // Fuß-IK je Gangart (ik.ziehen/trab/flucht, sonst ik.an): an, sobald die Gangarten mit IK mehr als ik.wechsel Anteil haben
  {const N=a.gang;if(N){const ikG=x=>e.ik[x]!=null?!!e.ik[x]:!!e.ik.an,sh=x=>(N.gA===x?1-N.mixW:0)+(N.gB===x?N.mixW:0);
    const w=(ikG('ziehen')?sh('geh'):0)+(ikG('trab')?sh('trab'):0)+(ikG('flucht')?sh('galopp'):0);const ik=!e.ik.weich&&w>=(e.ik.wechsel!=null?e.ik.wechsel:.5);if(D.ik!=null&&ik!==D.ik)D.ikT=t0;D.ik=ik;GANG.far=D.ik?110:0}}
  const sp=[0,e.tempo.ziehen,e.tempo.trab,e.tempo.flucht][stufe];
  a.state=sp>0?(stufe===3?'flee':'walk'):'stand';
  if(sp>0){const acc=U.beschl[GN[stufe-1]],dv=(sp-a.v)*Math.min(1,dt*U.weich);a.v+=clamp(dv,-U.brems*dt,acc*dt)}
  else a.v=Math.max(0,a.v-dt*(U.stehen!=null?U.stehen*Math.max(.35,Math.min(1,a.v/.5)):Math.min(U.brems,1.5+a.v*.8)));   // stehen: sanft auslaufen (m/s²)
  // Nachtritt: nach dem Anhalten nur noch diesen Anteil einer Schrittfolge weitertreten (Spiel: 1 ganze Schrittfolge)
  {const N=a.gang;if(N&&sp===0&&a.v<.05&&U.nachtritt!=null&&N.settle!=null&&N.settle<1-U.nachtritt)N.settle=1-U.nachtritt}
  g.position.z+=a.v*dt;
  if(g.position.z>WRAP){g.position.z-=2*WRAP;gangReset(a);spurWeg(D);D.lastFront=[null,null];D.st=null}
  g.position.y=0;g.rotation.x=0;g.rotation.z=0;
  animateDetails(a,dt,a.v>.1);
  D.dt=dt;
  glbPose(a,dt);
  weichIK(D);
  ruckBremse(D,dt);
  ruck(D,dt);
  // Geweih wiegt mit (Kopf quer, nach der Fußrechnung – berührt die Läufe nicht)
  if(D.ex&&D.ex.geweih&&a.glb.head){_fw.set(Math.sin(g.rotation.y),0,Math.cos(g.rotation.y));boneRotate(a.glb.head,_fw,D.ex.geweih)}
  // Stützphase je Lauf: mit Fuß-IK der feste Tritt, ohne (V1) die Phase der Vorlage; Anker = Fußpunkt beim Aufsetzen
  // → Trittsiegel, Rutschen (Abstand zum Anker), Fußfolge (Aufsetz-Zeitpunkte), Übertritt (Hinterhuf gegen Tritt des Vorderhufs derselben Seite)
  const N=a.gang;if(!N)return;let mx=0;if(!D.st)D.st=[0,0,0,0].map(()=>({st:false,anker:null}));
  N.legs.forEach((l,j)=>{const S=D.st[j];l.ft.getWorldPosition(_v);const du=N.vid&&N.vw?N.duty+(N.vid[j].duty-N.duty)*N.vw:N.duty,u=fr(N.phase+N.off[j])/du;
    const st=N.w>.5&&N.f>0&&(D.ik?!!l.plant:u<1);
    if(st&&!S.st){S.anker=l.plant?{x:l.plant.x,y:l.plant.y,z:l.plant.z}:{x:_v.x,y:_v.y,z:_v.z};tritt(D,S.anker.x,S.anker.z,l.front);
      D.td.push({j,t:t0,p:N.phase,g:N.gA===N.gB||N.mixW<.05?N.gA:''});if(D.td.length>48)D.td.shift();
      const sd=j%2;if(l.front)D.lastFront[sd]={x:S.anker.x,z:S.anker.z};
      else if(D.lastFront[sd]&&N.gA==='geh'&&N.mixW<.05){const f=D.lastFront[sd],d=(S.anker.x-f.x)*Math.sin(g.rotation.y)+(S.anker.z-f.z)*Math.cos(g.rotation.y);
        if(Math.abs(d)<1){D.ueb.push(d);if(D.ueb.length>6)D.ueb.shift()}}}
    S.st=st;if(!st)return;const A=S.anker,uu=l.plant?(l.sp||0):u;
    if(uu<.85)mx=Math.max(mx,Math.hypot(_v.x-A.x,_v.z-A.z),uu>.15?A.y-_v.y:0,uu>.15&&uu<.6?_v.y-A.y:0)});   // waagerecht rutschen, einsinken, schweben (spätes Abrollen über die Spitze zählt nicht)
  D.rut.push([t0,mx]);while(D.rut.length&&D.rut[0][0]<t0-1.5)D.rut.shift();D.rutMax=D.rut.reduce((m,r)=>Math.max(m,r[1]),0)}
// Weiches Foot-Lock (ab Runde 2, nur ohne Fußrechnung des Spiels): Huf in der Stützphase zu seinem Tritt ziehen (Oberarm/Oberschenkel und
// Unterarm/Unterschenkel, Zwei-Gelenk-Rechnung in der Längsebene). Stärke = ik.weich × Anteil der Gangarten mit ik.<gangart>,
// in jeder Stützphase sanft ein- und ausgeblendet (ik.rampe) – kein Umschalten, kein Ruck.
const _H=new THREE.Vector3(),_J=new THREE.Vector3(),_T=new THREE.Vector3(),_P=new THREE.Vector3(),_up=new THREE.Vector3(0,1,0);
const wrapA=x=>Math.atan2(Math.sin(x),Math.cos(x)),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function weichIK(D){const a=D.a,N=a.gang,e=D.e,K=e.ik;if(!N||D.ik||!K.weich||!(N.f>0)||N.w<.05){D.wik=null;return}
  const ikG=x=>e.ik[x]!=null?!!e.ik[x]:!!e.ik.an,sh=x=>(N.gA===x?1-N.mixW:0)+(N.gB===x?N.mixW:0);
  const kG=K.weich*N.w*((ikG('ziehen')?sh('geh'):0)+(ikG('trab')?sh('trab'):0)+(ikG('flucht')?sh('galopp'):0));
  if(!D.wik)D.wik=[{},{},{},{}];if(kG<.01){D.wik.forEach(S=>S.st=false);return}
  const g=a.g,s=a.s,ra=K.rampe!=null?K.rampe:.15;g.updateMatrixWorld(true);
  _fw.set(Math.sin(g.rotation.y),0,Math.cos(g.rotation.y));_la.set(Math.cos(g.rotation.y),0,-Math.sin(g.rotation.y));
  const X=v=>v.dot(_fw),Y=v=>v.y;
  N.legs.forEach((l,j)=>{const S=D.wik[j],du=N.vid&&N.vw?N.duty+(N.vid[j].duty-N.duty)*N.vw:N.duty,u=fr(N.phase+N.off[j])/du,st=u<1;
    l.ft.getWorldPosition(_T);
    if(st&&!S.st)S.anker=new THREE.Vector3(_T.x,heightAt(_T.x,_T.z)+l.ty*s,_T.z);S.st=st;if(!st||!S.anker)return;
    const w=kG*sm(0,ra,u)*(1-sm(1-ra*1.3,1,u));if(w<.005)return;
    _P.copy(_T).lerp(S.anker,w);
    l.up.getWorldPosition(_H);l.low.getWorldPosition(_J);
    const l1=Math.hypot(X(_J)-X(_H),Y(_J)-Y(_H)),l2=Math.hypot(X(_T)-X(_J),Y(_T)-Y(_J));
    let px=X(_P)-X(_H),py=Y(_P)-Y(_H),d=Math.hypot(px,py);const dmax=(l1+l2)*.998,dmin=Math.abs(l1-l2)+1e-3;
    if(d>dmax){px*=dmax/d;py*=dmax/d;d=dmax}else if(d<dmin){px*=dmin/d;py*=dmin/d;d=dmin}
    const aJ=Math.atan2(Y(_J)-Y(_H),X(_J)-X(_H)),aT=Math.atan2(Y(_T)-Y(_H),X(_T)-X(_H)),sg=Math.sign(wrapA(aJ-aT))||1;
    const al=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),d1=wrapA(Math.atan2(py,px)+sg*al-aJ);
    boneRotate(l.up,_la,-d1);l.up.updateMatrixWorld(true);l.low.getWorldPosition(_J);l.ft.getWorldPosition(_T);
    const d2=wrapA(Math.atan2(Y(_H)+py-Y(_J),X(_H)+px-X(_J))-Math.atan2(Y(_T)-Y(_J),X(_T)-X(_J)));
    boneRotate(l.low,_la,-d2);l.up.updateMatrixWorld(true)})}
// Ruck-Bremse (ab Runde 2): kein Laufknochen dreht sich schneller als uebergang.ruckGrenze (°/s) – einzelne Sprünge von einem Bild
// zum nächsten (Umschalten der Fußrechnung, Abheben, Stehenbleiben) werden über wenige Bilder verteilt. null = aus (wie im Spiel).
function ruckBremse(D,dt){const RG=D.e.uebergang.ruckGrenze,N=D.a.gang;if(!N||!(dt>0))return;
  // Grenze je Gangart (Zahl oder {ziehen,trab,flucht,anhalten}; fehlt ein Wert = frei), nach den Anteilen der Gangarten gemischt.
  // anhalten: gilt statt ziehen, solange der Hirsch stehen bleiben soll (sofort an, beim Weitergehen in ~0,5 s weich aus) – das Gehen selbst bleibt unberührt.
  let G=RG;if(RG&&typeof RG==='object'){const W=D.w,v=k=>RG[k]!=null?RG[k]:5000;
    D.hw=stufe===0?1:(D.hw||0)*Math.max(0,1-dt*3);const z=RG.anhalten!=null?D.hw*v('anhalten')+(1-D.hw)*v('ziehen'):v('ziehen');
    G=(W.stehen+W.ziehen)*z+W.trab*v('trab')+W.flucht*v('flucht');
    // Fuß-IK schaltet um (z. B. Ziehen→Trab): 0,5 s lang höchstens die Trab-Grenze, damit die Läufe nicht in den neuen Tritt springen
    if(RG.trab!=null&&D.ikT!=null&&t0-D.ikT<.5)G=Math.min(G,RG.trab)}
  if(!D.lbB){const B=new Set();N.legs.forEach(l=>{B.add(l.up);B.add(l.low);(l.vb||[]).forEach(b=>B.add(b))});D.lbB=[...B].map(b=>({b,q:b.quaternion.clone()}))}
  for(const o of D.lbB){if(G){const d=Math.min(1,Math.abs(o.q.dot(o.b.quaternion))),ang=2*Math.acos(d),mx=G*Math.PI/180*dt;
      if(ang>mx)o.b.quaternion.copy(o.q.slerp(o.b.quaternion,mx/ang))}o.q.copy(o.b.quaternion)}}
// Ruck: schnellste Drehung eines Laufknochens (Grad/s) in den letzten 1,5 s – zeigt ruckartige Beinbewegungen (z. B. beim Stehenbleiben)
const _q=new THREE.Quaternion();
function ruck(D,dt){const N=D.a.gang;if(!N||!(dt>0))return;
  if(!D.lb){const B=new Set();N.legs.forEach(l=>{B.add(l.up);B.add(l.low);(l.vb||[]).forEach(b=>B.add(b))});D.lb=[...B].map(b=>({b,q:b.quaternion.clone()}))}
  let mx=0;for(const o of D.lb){const d=Math.min(1,Math.abs(o.q.dot(o.b.quaternion)));mx=Math.max(mx,2*Math.acos(d)/dt*180/Math.PI);o.q.copy(o.b.quaternion)}
  D.ruckL.push([t0,mx]);while(D.ruckL.length&&D.ruckL[0][0]<t0-1.5)D.ruckL.shift();D.ruckMax=D.ruckL.reduce((m,r)=>Math.max(m,r[1]),0)}
// Fußfolge der letzten Schrittfolgen: Reihenfolge, Streuung der Aufsetz-Zeitpunkte (% der Schrittfolge), Tritte je Lauf und Schrittfolge
const LN=['VR','VL','HR','HL'];
function fussfolge(D){const N=D.a.gang;if(!N||!(N.f>0))return null;const g=N.gA,T=D.td.filter(x=>x.g===g&&x.t>t0-Math.min(5,5/N.f));if(T.length<8)return null;
  let sd=0,n=0,je=0;for(let j=0;j<4;j++){const L=T.filter(x=>x.j===j),P=L.map(x=>x.p);if(P.length<3)continue;
    let c=0,s=0;for(const p of P){c+=Math.cos(TAU*p);s+=Math.sin(TAU*p)}const Rr=Math.min(1,Math.hypot(c,s)/P.length);sd+=Math.sqrt(-2*Math.log(Math.max(1e-9,Rr)))/TAU;
    je+=(P.length-1)/Math.max(1e-3,(L[L.length-1].t-L[0].t)*N.f);n++}
  return n?{folge:T.slice(-4).map(x=>LN[x.j]).join(' → '),streu:sd/n*100,je:je/n}:null}
function tick(dt){if(!HIRSCHE.length)return;t0+=dt;windU.value=t0;skyU.time.value=t0;
  if(ueb){uebT+=dt;if(uebT>UEB[uebI][1]){uebT=0;uebI=(uebI+1)%UEB.length}if(stufe!==UEB[uebI][0]){stufe=UEB[uebI][0];knoepfe()}}
  for(const D of HIRSCHE)bewege(D,dt)}
// ---------- Kamera: Finger und Maus ----------
const el=renderer.domElement,P=new Map();let pinch0=0,dist0=0;
el.addEventListener('pointerdown',e=>{P.set(e.pointerId,{x:e.clientX,y:e.clientY});el.setPointerCapture(e.pointerId);if(P.size===2){const [p,q]=[...P.values()];pinch0=Math.hypot(p.x-q.x,p.y-q.y);dist0=cv.dist}});
el.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;
  if(P.size===1){cv.yaw-=(e.clientX-o.x)*.006;cv.pitch=clamp(cv.pitch+(e.clientY-o.y)*.005,-.05,1.5)}
  o.x=e.clientX;o.y=e.clientY;if(P.size===2){const [p,q]=[...P.values()],d=Math.hypot(p.x-q.x,p.y-q.y);if(pinch0>0)cv.dist=clamp(dist0*pinch0/d,1.2,40)}});
const up=e=>{P.delete(e.pointerId);pinch0=0};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
el.addEventListener('wheel',e=>{e.preventDefault();cv.dist=clamp(cv.dist*Math.exp(e.deltaY*.0012),1.2,40)},{passive:false});
function kamPreset(){cv.dist=3.8;if(kamA==='seite'){cv.yaw=Math.PI/2;cv.pitch=.08}else{cv.yaw=0;cv.pitch=.12;cv.dist=4.2}}
const fest=new THREE.Vector3(0,0,0);
function kamera(D,asp){const g=D.a.g,h=.95,N=D.a.gang,c=N?(N.fz+N.bz)/2*D.a.s:0;   // Mitte zwischen Schulter und Hüfte
  const tx=mit?g.position.x+Math.sin(g.rotation.y)*c:fest.x,tz=mit?g.position.z+Math.cos(g.rotation.y)*c:fest.z,cp=Math.cos(cv.pitch);
  cam.aspect=asp;cam.updateProjectionMatrix();
  cam.position.set(tx+Math.sin(cv.yaw)*cp*cv.dist,h+Math.sin(cv.pitch)*cv.dist,tz+Math.cos(cv.yaw)*cp*cv.dist);cam.lookAt(tx,h*.8,tz);
  sun.position.set(g.position.x+20,40,g.position.z+12);sun.target.position.copy(g.position);sun.target.updateMatrixWorld()}
// ---------- Zeichnen: ein Hirsch oder alle fünf (je eigenes Bild) ----------
function zellen(){const W=innerWidth,H=innerHeight;
  if(VIDEO)return HIRSCHE.map((D,i)=>({x:0,y:i*H/5,w:W,h:H/5}));   // Video: untereinander
  // zwischen der oberen und der unteren Knopfleiste
  const y0=Math.ceil($g('top').getBoundingClientRect().bottom)+4,y1=Math.floor(Math.min(...[...document.querySelectorAll('#bottom .bar')].map(b=>b.getBoundingClientRect().top)))-4;
  const c=W>=H?3:2,r=Math.ceil(6/c),w=W/c,h=(y1-y0)/r;return [0,1,2,3,4,5].map(i=>({x:(i%c)*w,y:y0+Math.floor(i/c)*h,w,h}))}
function sichtbar(i){HIRSCHE.forEach((D,k)=>{D.a.g.visible=k===i;D.spur.visible=k===i})}
function zeichne(){if(!HIRSCHE.length)return;const W=innerWidth,H=innerHeight;
  renderer.setScissorTest(false);renderer.setViewport(0,0,W,H);renderer.setClearColor(0x1a1714);renderer.clear();
  if(alle){const Z=zellen();renderer.setScissorTest(true);
    HIRSCHE.forEach((D,i)=>{const z=Z[i];renderer.setViewport(z.x,H-z.y-z.h,z.w,z.h);renderer.setScissor(z.x+1,H-z.y-z.h+1,z.w-2,z.h-2);renderer.clear();
      sichtbar(i);kamera(D,z.w/z.h);renderer.render(scene,cam)});renderer.setScissorTest(false)}
  else{sichtbar(sel);kamera(HIRSCHE[sel],W/H);renderer.render(scene,cam)}}
// ---------- Anzeige ----------
const ZEL=[],RAH=[];
function zellenText(){const Z=zellen(),lg=$g('legende');
  HIRSCHE.forEach((D,i)=>{if(!ZEL[i]){ZEL[i]=document.createElement('div');ZEL[i].className='zelle';document.body.appendChild(ZEL[i]);RAH[i]=document.createElement('div');RAH[i].className='rahmen';document.body.appendChild(RAH[i])}
    const z=Z[i],el=ZEL[i],r=RAH[i];el.style.display=r.style.display=alle?'block':'none';if(!alle)return;
    Object.assign(el.style,{left:z.x+'px',top:z.y+'px'});Object.assign(r.style,{left:z.x+'px',top:z.y+'px',width:z.w+'px',height:z.h+'px'});
    const N=D.a.gang;el.innerHTML=`<b>${D.v.id}</b><span>${D.v.name||''}${N?' · '+de(N.vr,1)+' m/s':''}</span>`});
  const z=Z[5];if(alle&&z&&!VIDEO){lg.style.display='block';Object.assign(lg.style,{left:z.x+8+'px',top:z.y+8+'px',width:z.w-16+'px',height:z.h-16+'px'});
    lg.innerHTML=`<h3>Runde ${RUNDE.runde} · alle 5 im gleichen Takt</h3>`+HIRSCHE.map(D=>`<b>${D.v.id}</b> ${D.v.name||''}: ${D.v.kurz||''}`).join('<br>')}
  else lg.style.display='none'}
function gangText(N){if(!N||N.w<.05)return 'steht';const nm=x=>NAME[GAIT[x]]||x;return N.mixW<.05?nm(N.gA):N.mixW>.95?nm(N.gB):nm(N.gA)+' → '+nm(N.gB)}
function zeige(){if(!HIRSCHE.length)return;zellenText();
  const D=HIRSCHE[sel],N=D.a.gang,e=D.e;
  $g('iKopf').textContent=`Runde ${RUNDE.runde} · ${D.v.id}`+(D.v.name?' – '+D.v.name:'');$g('iText').textContent=D.v.text||'';
  if(VIDEO){$g('vNr').textContent=D.v.id;$g('vSub').textContent=(D.v.name||'')+(N?' · '+gangText(N)+' · '+de(N.vr,1)+' m/s':'')}
  if(!N)return;
  $g('iGang').textContent=STUFE[stufe]+' · '+gangText(N);
  $g('iV').textContent=de(N.vr,2)+' m/s';
  const S=(N.S||0)*(N.amp||0);$g('iF').textContent=de(N.f,2)+' /s · Schritt '+de(S,2)+' m';
  // timeScale: Takt ÷ Nenntakt der Gangart (1 = Vorlage genau im Tempo)
  const ab=GANG_GEN.abgeleitet(e),gs=[N.gA,N.gB].map(x=>GAIT[x]),nt=ab[gs[0]].takt*(1-N.mixW)+ab[gs[1]].takt*N.mixW;
  $g('iTs').textContent=N.f>0?de(N.f/nt,2):'0';
  $g('iZ').textContent=N.f>0?de(1/N.f,2)+' s':'–';
  const clip=N.w<.05?'Deer_Idle (Stehen)':gs.map(g=>g==='ziehen'?(N.vid?'Video-Schritt':'Schrittkurve'):g==='trab'?'Trabkurve':'Galoppkurve').filter((x,i,A)=>A.indexOf(x)===i).join(' + ');
  $g('iClip').textContent=clip+(D.ik?' · Fuß-IK':' · ohne Fuß-IK');
  $g('iRuck').textContent=de(D.ruckMax,0)+' °/s';$g('iRuck').style.color=D.ruckMax<400?'#9fd38a':D.ruckMax<700?'#e2c13a':'#ff6a4a';
  const r=D.rutMax*100;$g('iRut').textContent=de(r,1)+' cm';$g('iRut').style.color=r<1.5?'#9fd38a':r<4?'#e2c13a':'#ff6a4a';
  const ff=fussfolge(D);$g('iFolge').textContent=ff?ff.folge:'–';
  $g('iStreu').textContent=ff?de(ff.streu,1)+' % · '+de(ff.je,2)+' Tritte/Lauf':'–';$g('iStreu').style.color=!ff?'':ff.streu<3&&Math.abs(ff.je-1)<.08?'#9fd38a':ff.streu<8?'#e2c13a':'#ff6a4a';
  const u=D.ueb.length?D.ueb.reduce((x,y)=>x+y,0)/D.ueb.length*100:null;
  $g('iUe').textContent=u==null?'– (nur im Schritt)':(u>=0?'+':'')+de(u,0)+' cm '+(Math.abs(u)<6?'(in der Fährte)':u>0?'(vor dem Vordertritt)':'(hinter dem Vordertritt)')}
// ---------- Knöpfe ----------
function knoepfe(){document.querySelectorAll('#vars button').forEach((b,i)=>b.classList.toggle('on',!alle&&i===sel));$g('alle').classList.toggle('on',alle);
  document.querySelectorAll('#gang [data-t]').forEach(b=>b.classList.toggle('on',+b.dataset.t===stufe&&!ueb));$g('ueb').classList.toggle('on',ueb);
  document.body.classList.toggle('alle',alle);$g('info').style.display=alle?'none':'';
  try{const u=new URLSearchParams(location.search);u.set('runde',RUNDE.runde);u.set('v',sel+1);if(alle)u.set('alle','1');else u.delete('alle');history.replaceState(null,'','test/gang-evolution.html?'+u)}catch(e){}}
function waehle(i){sel=clamp(i,0,HIRSCHE.length-1);alle=false;knoepfe();zeige()}
document.querySelectorAll('#gang [data-t]').forEach(b=>b.onclick=()=>{stufe=+b.dataset.t;ueb=false;knoepfe()});
$g('ueb').onclick=()=>{ueb=!ueb;uebI=0;uebT=0;knoepfe()};
$g('alle').onclick=()=>{alle=!alle;knoepfe();zeige()};
document.querySelectorAll('#zeit button').forEach(b=>b.onclick=()=>{zeit=+b.dataset.z;document.querySelectorAll('#zeit button').forEach(x=>x.classList.toggle('on',x===b))});
document.querySelectorAll('#kam [data-k]').forEach(b=>b.onclick=()=>{kamA=b.dataset.k;kamPreset();document.querySelectorAll('#kam [data-k]').forEach(x=>x.classList.toggle('on',x===b))});
$g('mit').onclick=()=>{mit=!mit;$g('mit').classList.toggle('on',mit);const g=HIRSCHE[sel].a.g;fest.set(g.position.x,0,g.position.z)};
$g('iKopf').onclick=()=>$g('info').classList.toggle('zu');
if(innerHeight<480)$g('info').classList.add('zu');
// ---------- Ablauf ----------
const clock=new THREE.Clock();let anz=0;
function frame(){requestAnimationFrame(frame);const rdt=Math.min(clock.getDelta(),.05);
  if(!manuell&&zeit>0){const dt=rdt*zeit,n=Math.ceil(dt/(1/60)-1e-6);for(let i=0;i<n;i++)tick(dt/n)}
  zeichne();if((anz-=rdt)<=0||manuell){anz=.15;zeige()}}
addEventListener('resize',()=>{zeige()});
(async()=>{
  try{await ladeRunde()}catch(e){$g('load').textContent='Runde konnte nicht geladen werden: '+e.message;return}
  const ok=await loadGLBAssets(t=>{$g('load').textContent=t},{noPlants:true});
  if(!ok){$g('load').textContent='Das Hirsch-Modell konnte nicht geladen werden.';return}
  HIRSCHE=RUNDE.varianten.map(neuerHirsch);
  const vb=$g('vars');RUNDE.varianten.forEach((v,i)=>{const b=document.createElement('button');b.textContent=v.id;b.title=v.name||'';b.onclick=()=>waehle(i);vb.appendChild(b)});
  sel=clamp((+Q.get('v')||1)-1,0,HIRSCHE.length-1);
  const qs=Q.get('gang');if(qs!=null)stufe=clamp(+qs|0,0,3);
  $g('load').style.display='none';kamPreset();knoepfe();
  for(let i=0;i<30;i++)tick(1/60);
  zeige();frame();
  window.GEVO={get H(){return HIRSCHE},get runde(){return RUNDE},tick,zeichne,zeige,waehle,
    set stufe(v){stufe=v;ueb=false;knoepfe()},get stufe(){return stufe},set alle(v){alle=v;knoepfe()},set manuell(v){manuell=v},set zeit(v){zeit=v},
    kam:k=>{kamA=k;kamPreset()},cv,fussfolge,einrichten,get t(){return t0},bereit:true};
})();
})();
