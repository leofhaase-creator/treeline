'use strict';
// ===================== Treeline – Prüfseite „Rehbock-Gehörn aus Scan“ (nur Testordner, 15.12.2026) =====================
// Ein Rehbock (gefegt) mit Gehörnen aus echten 3D-Scans – alle Stufen (Spießer … Achter, alter Bock) in schwach/mittel/stark, aus den vier Scans
// zusammengesetzt (models/trophaeen/rehbock_stufen/rb_*), daneben „Vorher“ = bisheriges Gehörn (rehbock-stufen.js). „Alle Stücke“ = Übersicht.
// Die Seite lädt nur, was der Rehbock braucht: Hirschmodell (Rehwild wird daraus gemacht) + reh.json. Kein Schwarzwild, Fuchs, Pflanzen, Wald.
// Das Gehörn hängt wie das alte am Kopfknochen (Kopf-Raum in cm: x rechts, y Stange hoch, z nach vorn) – Rose auf den Rosenstock gesetzt.
// Adresse: test/rehbock-scan-1215.html?vorher=1   Nach außen: RS (für die Tests) und vmLights (applyDay erwartet es).
const vmLights=[];
const RS=(()=>{
MP=MAPS.mittel;cfg.map='mittel';heightAt=()=>0;
const Q=new URLSearchParams(location.search),$g=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const JAHR=5,MONAT=7,SEED=0x2f6b1d3,SEED_BOCK=3240188032,ALTER=5;   // Sechser, 5 Jahre; Juli = gefegt (kein Bast)

// ---------- Licht, Bühne ----------
for(const o of scene.children)if(o!==sky&&!o.isLight&&o!==sun.target)o.visible=false;
TD.min=720;tdSet(720,true);
function licht(){sun.color.setRGB(1,.98,.95);sun.intensity=1.05;hemi.color.setRGB(1,1,1);hemi.groundColor.setRGB(.42,.42,.42);hemi.intensity=.95;skyU.sunDir.value.set(-.45,.75,-.5).normalize();placeSun(0,0);
  scene.fog.color.setHex(0x5c5a57);scene.fog.near=500;scene.fog.far=900}
sun.castShadow=true;renderer.shadowMap.enabled=true;Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:400});sun.shadow.camera.updateProjectionMatrix();
const grau=new THREE.Mesh(new THREE.CircleGeometry(400,64),new THREE.MeshLambertMaterial({color:0x7c7a76}));grau.rotation.x=-Math.PI/2;grau.receiveShadow=true;scene.add(grau);
sky.visible=false;scene.background=new THREE.Color(0x5c5a57);

// ---------- Kamera: drehen (ein Finger), zoomen (zwei Finger / Mausrad) ----------
const cv={yaw:.75,pitch:.12,dist:4,tgt:new THREE.Vector3(0,.8,0),nah:false};
let dirty=true;const neu=()=>{dirty=true};
let RAD=1;const DMIN=()=>.06,DMAX=()=>RAD*8;
function kamera(c,asp){c.aspect=asp;c.near=.02;c.updateProjectionMatrix();const cp=Math.cos(cv.pitch);
  c.position.set(cv.tgt.x+Math.sin(cv.yaw)*cp*cv.dist,cv.tgt.y+Math.sin(cv.pitch)*cv.dist,cv.tgt.z+Math.cos(cv.yaw)*cp*cv.dist);c.lookAt(cv.tgt)}
{const el=renderer.domElement,P=new Map();let pinch0=0,dist0=0;
  el.addEventListener('pointerdown',e=>{try{el.setPointerCapture(e.pointerId)}catch(x){}P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size===2){const [a,b]=[...P.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y);dist0=cv.dist}});
  el.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;
    if(P.size===1){cv.yaw-=(e.clientX-p.x)*.008;cv.pitch=clamp(cv.pitch+(e.clientY-p.y)*.006,-.25,1.5);neu()}
    p.x=e.clientX;p.y=e.clientY;
    if(P.size===2){const [a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch0>0){cv.dist=clamp(dist0*pinch0/d,DMIN(),DMAX());neu()}}});
  const up=e=>{P.delete(e.pointerId);if(P.size<2)pinch0=0};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{e.preventDefault();cv.dist=clamp(cv.dist*Math.exp(e.deltaY*.0012),DMIN(),DMAX());neu()},{passive:false})}

const SCAN={ok:false};
// ---------- Stücke: alle Stufen aus den Scans (Format TLR2, siehe werkzeuge/rehbock_scan/stufen_export.py) ----------
// Kopf: 'TLR2', Anzahl Netze, 0. Je Netz: Punkte, Dreiecke, Rosenradius (cm), Anzahl Äste; je Ast: Typ (0 Stange, 1 vorn, 2 hinten, 3 Gabel),
// Ansatz J, Richtung d, Länge L, Richtung der Spitze dt, Spitze T; dann Ort int16 (·1/300 cm), Normale int8, UV uint16, je Punkt 3 Byte
// (Ast-Nummer, Gewicht 0–255 = wie stark der Punkt mit dem Ast mitgeht, Abstand zur Mittellinie ·2,5/255 cm), Index uint16.
// Netz 0 = rechte Stange, Netz 1 = linke. Ursprung = Mitte der Unterseite, y = Rosenachse, z = nach vorn, cm.
// Stärken und Varianz entstehen nur durch Umformen dieser Netze (keine eigenen Dateien): Länge, Dicke, Sprosslängen, Auslage, Perlung, stumpfe Enden.
const STUECKE=[
  {id:'spiesser',datei:'rb_spiesser',name:'Spießer',quelle:'p1 (Spitze gerundet)',alter:'1 Jahr',jahre:1},
  {id:'vg',datei:'rb_vg',name:'Vordergabler',quelle:'p1 + Vorderspross aus menconero',alter:'2 Jahre',jahre:2},
  {id:'hg',datei:'rb_hg',name:'Hintergabler',quelle:'p1 + Hinterspross aus normand',alter:'2 Jahre',jahre:2},
  {id:'s_cap',datei:'rb_s_cap',name:'Sechser',quelle:'capreolus',alter:'4 Jahre',jahre:4},
  {id:'s_men',datei:'rb_s_men',name:'Sechser',quelle:'menconero',alter:'4 Jahre',jahre:4},
  {id:'s_nor',datei:'rb_s_nor',name:'Sechser',quelle:'normand',alter:'5 Jahre',jahre:5},
  {id:'achter',datei:'rb_achter',name:'Achter',quelle:'menconero + Gabel aus normand',alter:'5 Jahre',jahre:5},
  {id:'alt',datei:null,name:'Alter Bock (zurückgesetzt)',quelle:'',alter:'10 Jahre',jahre:10}];
const SECHSER=['s_cap','s_men','s_nor'];
const STAERKEN=[{id:'schwach',st:0},{id:'mittel',st:.5},{id:'stark',st:1}];
const QUELLNAME={p1:'p1',capreolus:'capreolus',menconero:'menconero',normand:'normand'};
const DATEN={};   // id → {seiten:[…], mat}
function tlr2(buf){const dv=new DataView(buf);if(String.fromCharCode(dv.getUint8(0),dv.getUint8(1),dv.getUint8(2),dv.getUint8(3))!=='TLR2')throw new Error('TLR2');
  const n=dv.getUint32(4,true);let o=12;const out=[];
  for(let m=0;m<n;m++){const nV=dv.getUint32(o,true),nT=dv.getUint32(o+4,true),rose=dv.getFloat32(o+8,true),nA=dv.getUint32(o+12,true);o+=16;
    const aeste=[];for(let k=0;k<nA;k++){const f=i=>dv.getFloat32(o+4+i*4,true);aeste.push({typ:dv.getUint32(o,true),J:[f(0),f(1),f(2)],d:[f(3),f(4),f(5)],L:f(6),dt:[f(7),f(8),f(9)],T:[f(10),f(11),f(12)]});o+=56}
    const pos=new Float32Array(nV*3),nrm=new Float32Array(nV*3),uv=new Float32Array(nV*2),at=new Uint8Array(nV*3);
    for(let i=0;i<nV*3;i++)pos[i]=dv.getInt16(o+i*2,true)/300;o+=nV*6;
    for(let i=0;i<nV*3;i++)nrm[i]=dv.getInt8(o+i)/127;o+=nV*3;if(o%2)o++;
    for(let i=0;i<nV*2;i++)uv[i]=dv.getUint16(o+i*2,true)/65535;o+=nV*4;
    for(let i=0;i<nV*3;i++)at[i]=dv.getUint8(o+i);o+=nV*3;if(o%2)o++;
    const idx=new Uint16Array(nT*3);for(let i=0;i<nT*3;i++)idx[i]=dv.getUint16(o+i*2,true);o+=nT*6;
    out.push({pos,nrm,uv,at,idx,aeste,rose,nV,nT})}
  return out}
async function stueckeLaden(){
  const T=u=>new Promise((res,rej)=>new THREE.TextureLoader().load(u,res,undefined,()=>rej(new Error(u))));const B='test/models/trophaeen/rehbock_stufen/';
  await Promise.all(STUECKE.filter(s=>s.datei).map(async s=>{
    const [buf,farbe,nor]=await Promise.all([fetch(B+s.datei+'.bin?v=1216').then(r=>{if(!r.ok)throw new Error(s.datei+'.bin');return r.arrayBuffer()}),T(B+s.datei+'_farbe.jpg?v=1216'),T(B+s.datei+'_normal.jpg?v=1216')]);
    for(const t of [farbe,nor]){t.flipY=false;t.encoding=THREE.LinearEncoding;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=4}
    DATEN[s.id]={seiten:tlr2(buf),farbe,nor,bytes:buf.byteLength,mats:{}}}));SCAN.ok=true}
function material(id,perl){const D=DATEN[id],k=Math.round(perl*20)/20;if(!D.mats[k])D.mats[k]=new THREE.MeshStandardMaterial({map:D.farbe,normalMap:D.nor,normalScale:new THREE.Vector2(k,k),roughness:.62,metalness:0});return D.mats[k]}

// Stück wählen (Regeln aus rehbock-stufen.js: RBS.stufe = Alter + Stärke + Erbanlage + Seed): welches Scan-Modell, welche Stärke, welche Varianz.
// Sechser: per Seed einer der drei echten Sechser. Alter Bock (zurückgesetzt, ab 6 Jahren): ein Sechser, kürzer, dünner, stumpfer.
function sechserVon(seed){const R=RBS.rng((seed^0x51ed270b)>>>0);R();return SECHSER[Math.floor(R()*3)%3]}
function waehle(seed,jahre,staerke){const T=RBS.stufe(seed,jahre,staerke);let id;
  if(T.stufe===0)id='spiesser';else if(T.stufe===1)id=T.typ==='vorder'?'vg':'hg';else if(T.stufe===3)id='achter';else id=sechserVon(seed);
  const alt=T.zurueck&&T.stufe>=2&&id!=='achter';
  return {id,alt,basis:alt?id:null,staerke:T.staerke,klasse:T.staerke<.36?'schwach':T.staerke>.64?'stark':'mittel',jahre:T.jahre,seed:seed>>>0,rueck:T.rueck,name:alt?'Alter Bock (zurückgesetzt)':T.name}}
// Umform-Werte eines Stücks: Stärke st 0–1 (schwach 0, mittel 0,5, stark 1) → ±15 % Länge/Dicke, Perlung, Auslage; Seed → leichte Varianz (± 5 %, Sprosse ± 8 %)
function werte(st,seed,alt,rueck){const R=RBS.rng((seed^0x2545f491)>>>0);R();const f=(st-.5)*2,v=()=>R()-.5;
  const o={kL:1+.15*f,kD:1+.15*f,perl:1+.32*f,ausl:(.10*f)+v()*.10,stumpf:0,seiten:[]};
  o.kL*=1+v()*.10;o.perl*=1+v()*.16;
  for(let s=0;s<2;s++){o.seiten.push({kL:1+v()*.03,kS:[1,1+v()*.16,1+v()*.16,1+v()*.16,1+v()*.16]})}
  if(alt){const r=rueck||.2;o.kL*=1-.75*r;o.kD*=1-.5*r;o.stumpf=1;o.perl*=.85}
  return o}
// Umformen einer Seite: neue Orte und Normalen (Float32Array). sv = +1 rechts, −1 links (Auslage nach außen).
const sst=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const G0=.9,G1=2.8;   // Längung oberhalb der Rose (wie bau.strecken): G(y) = ∫ smoothstep
function Gy(y){if(y<=G0)return 0;if(y>=G1)return (G1-G0)/2+(y-G1);const u=(y-G0)/(G1-G0);return (G1-G0)*(u*u*u-u*u*u*u/2)}
function umformen(S,o,sv,ss){const n=S.nV,P=S.pos,N=S.nrm,A=S.at,ae=S.aeste,pos=new Float32Array(n*3),nor=new Float32Array(n*3);
  const kL=o.kL*ss.kL,kD=o.kD,ZONE=1.5;
  // Spitzen nach dem Längen (für stumpfe Enden)
  const tips=ae.map((a,k)=>{if(k===0)return {T:[a.T[0],a.T[1]+(kL-1)*Gy(a.T[1]),a.T[2]],dt:a.dt};const kS=kL*ss.kS[Math.min(k,4)],dy=(kL-1)*Gy(a.J[1]),s=(a.T[0]-a.J[0])*a.d[0]+(a.T[1]-a.J[1])*a.d[1]+(a.T[2]-a.J[2])*a.d[2];
    return {T:[a.T[0]+a.d[0]*s*(kS-1),a.T[1]+a.d[1]*s*(kS-1)+dy,a.T[2]+a.d[2]*s*(kS-1)],dt:a.dt}});
  const th=o.ausl*.32*sv;   // Auslage: Biegung nach außen (rad bei voller Höhe)
  for(let i=0;i<n;i++){let x=P[i*3],y=P[i*3+1],z=P[i*3+2];const nx=N[i*3],ny=N[i*3+1],nz=N[i*3+2],seg=A[i*3],w=A[i*3+1]/255,rad=A[i*3+2]/255*2.5;
    // Dicke (Masse): entlang der Normalen um einen Teil des Radius; an der Rose nur halb
    const dk=rad*(kD-1)*(.5+.5*sst(.6,2.2,y));x+=nx*dk;y+=ny*dk;z+=nz*dk;
    // Spross länger/kürzer (Seed) – mit der Stange mitgelängt
    let dyB=(kL-1)*Gy(P[i*3+1]);
    if(seg>0&&seg<ae.length){const a=ae[seg],kS=kL*ss.kS[Math.min(seg,4)],s=(x-a.J[0])*a.d[0]+(y-a.J[1])*a.d[1]+(z-a.J[2])*a.d[2],m=s*(kS-1)*w;
      x+=a.d[0]*m;y+=a.d[1]*m;z+=a.d[2]*m;dyB=(1-w)*dyB+w*(kL-1)*Gy(a.J[1])}
    y+=dyB;
    // stumpfe Enden (alter Bock): Endzone entlang der Spitzenrichtung zusammendrücken
    if(o.stumpf>0){const t=tips[seg<ae.length?seg:0],tt=(t.T[0]-x)*t.dt[0]+(t.T[1]-y)*t.dt[1]+(t.T[2]-z)*t.dt[2];
      if(tt<ZONE&&tt>-1){const m=(ZONE-tt)*.45*o.stumpf*(seg>0?Math.max(w,.0001)>0?1:1:1);x-=t.dt[0]*m;y-=t.dt[1]*m;z-=t.dt[2]*m}}
    // Auslage: Biegung um die Rose (z-Achse), ab ca. 1 cm über der Rose eingeblendet
    const a=th*sst(1,9,y),c=Math.cos(a),s=Math.sin(a);
    pos[i*3]=x*c+y*s;pos[i*3+1]=-x*s+y*c;pos[i*3+2]=z;nor[i*3]=nx*c+ny*s;nor[i*3+1]=-nx*s+ny*c;nor[i*3+2]=nz}
  return {pos,nor}}
function geometrie(S,o,sv,ss){const {pos,nor}=umformen(S,o,sv,ss),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));
  g.setAttribute('uv',new THREE.BufferAttribute(S.uv,2));g.setIndex(new THREE.BufferAttribute(S.idx,1));g.computeBoundingBox();g.computeBoundingSphere();return g}
// Ein Stück bauen: Zeile (STUECKE) + Stärke + Seed → {geo:[R,L], mat, rose:[R,L], info}
function stueck(id,st,seed){const z=STUECKE.find(s=>s.id===id),alt=id==='alt',mid=alt?sechserVon(seed):id,D=DATEN[mid],o=werte(st,seed,alt,.2);
  const geo=D.seiten.map((S,k)=>geometrie(S,o,k===0?1:-1,o.seiten[k]));const quelle=alt?STUECKE.find(s=>s.id===mid).quelle:z.quelle;
  const L=geo.map(g=>{g.computeBoundingBox();return g.boundingBox.max.y});
  return {id,mid,st,seed,geo,mat:material(mid,clamp(o.perl,.4,1.8)),rose:D.seiten.map(S=>S.rose),o,
    info:{name:z.name,staerke:STAERKEN.find(s=>Math.abs(s.st-st)<.01)?.id||(st<.36?'schwach':st>.64?'stark':'mittel'),quelle,alter:z.alter,hoehe:L.map(v=>+v.toFixed(1)),dreiecke:D.seiten.reduce((a,S)=>a+S.nT,0)}}}

// ---------- Nur Rehbock laden (statt loadGLBAssets: kein Schwarzwild, Fuchs, Pflanzen, Wald) ----------
async function laden(){
  $g('load').textContent='Rehbock wird geladen…';
  GLBA.deer=await parseGLB('deer.glb.b64.txt');
  GLBA.reh=await fetch('models/reh.json').then(r=>{if(!r.ok)throw new Error('reh.json');return r.json()});prepareRoe();
  GLBA.deer.scene.traverse(o=>{if(o.isMesh){const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)if(m.map){m.map.encoding=THREE.LinearEncoding;m.needsUpdate=true}}});
  GLBA.ready=true;
  $g('load').textContent='Gehörne werden geladen…';await stueckeLaden()}

// ---------- Bock bauen ----------
let A=null,NEU=Q.get('vorher')!=='1';
const absM=m=>JAHR*12+m-1;
function bockBauen(){
  JL.setzen(MONAT,JAHR,true);
  WB.S.q={rehbock:[{id:-1,a:'h',w:0,b:absM(5)-12*ALTER,s:60,m:0,seed:SEED,p:0,lw:-999}]};
  const rs=Math.random;let z=SEED>>>0;Math.random=()=>{z=(z+0x6D2B79F5)>>>0;let t=z;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296};
  let a;try{a=makeAnimal('rehbock')}finally{Math.random=rs;WB.S.q=null}
  licht();
  a.state='stand';a.v=0;a.hp.rotation.x=a.t.tilt;a.hd.rotation.x=a.t.headTilt;
  if(a.glb.mixer){for(const c of Object.values(a.glb.acts))c.time=0;a.glb.mixer.update(0)}
  a.g.position.set(0,0,0);a.g.rotation.set(0,0,0);scene.add(a.g);animals.push(a);glbPose(a,0);GWF.anwenden(a,MONAT,true);
  A=a;return a}
// Kopf-Raum: wie beim alten Gehörn (rehbock-stufen.js) – Ort [0,9,Z0], Achsen getauscht, Maßstab 1/Tierskala
function kopfRaum(a){const w=new THREE.Group();w.position.set(0,9,RBS.Z0);
  w.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(1,0,0),new THREE.Vector3(0,0,-1),new THREE.Vector3(0,1,0)));w.scale.setScalar(1/a.s);a.glb.head.add(w);return w}
// Rosenstock: kurzer, unten breiter Hautkegel unter jeder Rose – füllt die Lücke zur schrägen Kopfhaut (kein Luftspalt, nichts sticht durch)
const SOCK_M=new THREE.MeshStandardMaterial({color:0x3a2c22,roughness:1,metalness:0});
function rosenstock(w,b,ax,r){const h=1.4,cm=new THREE.Mesh(new THREE.CylinderGeometry(r*.98,r*1.3,h,24),SOCK_M);cm.position.copy(b).addScaledVector(ax,-h*.5+.2);cm.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),ax);cm.raycast=()=>{};w.add(cm);return cm}
function vorherTeil(a){if(a.rsV)return a.rsV;const T=RBS.bock(SEED_BOCK,ALTER,-1),G=RBS.gehoern(T),w=kopfRaum(a);
  const full=G.bauen(1,false),mesh=new THREE.Mesh(full,RBS.material());mesh.castShadow=true;mesh.frustumCulled=false;mesh.raycast=()=>{};w.add(mesh);
  G.sockel.forEach(S=>rosenstock(w,S.b,S.ax,S.r));return a.rsV={T,G,w,mesh}}
// Scan-Gehörn: Rose ein Stück in den Kopf gesetzt (SINK cm entlang der Rosenachse). Rund um die Rose liegt ein Hautkragen, der sich an die echte Kopfhaut anschmiegt:
// Strahlen von oben auf die (gehaltene) Haut des Tieres, der Kragen steigt von der Haut sanft zur Rose an – kein Luftspalt, nichts steht ab.
const SINK=Q.get('sink')!=null?+Q.get('sink'):.1,KRAGEN=new THREE.MeshStandardMaterial({color:+('0x'+(Q.get('kc')||'5c3d2a')),roughness:1,metalness:0,side:THREE.DoubleSide});
// Haut des Tieres als Dreiecke im Kopf-Raum (cm), nur nahe an den Rosen
function hautDreiecke(a,w,mitten,rad){const T=[],v=new THREE.Vector3();a.g.updateMatrixWorld(true);w.updateWorldMatrix(true,false);
  a.glb.root.traverse(o=>{if(!o.isSkinnedMesh)return;const pa=o.geometry.attributes.position,ix=o.geometry.index,n=pa.count,P=new Float32Array(n*3),nah=new Uint8Array(n);
    for(let i=0;i<n;i++){v.fromBufferAttribute(pa,i);o.boneTransform(i,v);v.applyMatrix4(o.matrixWorld);w.worldToLocal(v);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z;for(const m of mitten)if(Math.hypot(v.x-m.x,v.y-m.y,v.z-m.z)<rad){nah[i]=1;break}}
    const nT=ix?ix.count/3:n/3;for(let t=0;t<nT;t++){const i0=ix?ix.getX(t*3):t*3,i1=ix?ix.getX(t*3+1):t*3+1,i2=ix?ix.getX(t*3+2):t*3+2;if(!(nah[i0]||nah[i1]||nah[i2]))continue;
      T.push([P[i0*3],P[i0*3+1],P[i0*3+2],P[i1*3],P[i1*3+1],P[i1*3+2],P[i2*3],P[i2*3+1],P[i2*3+2]])}});return T}
// Strahl (o, d) gegen Dreiecke: kleinster Abstand t (Möller–Trumbore, beidseitig)
function strahl(T,o,d){let best=1e9;for(const q of T){const e1x=q[3]-q[0],e1y=q[4]-q[1],e1z=q[5]-q[2],e2x=q[6]-q[0],e2y=q[7]-q[1],e2z=q[8]-q[2],
    px=d.y*e2z-d.z*e2y,py=d.z*e2x-d.x*e2z,pz=d.x*e2y-d.y*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-9)continue;const iv=1/det,tx=o.x-q[0],ty=o.y-q[1],tz=o.z-q[2],u=(tx*px+ty*py+tz*pz)*iv;if(u<0||u>1)continue;
    const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,vv=(d.x*qx+d.y*qy+d.z*qz)*iv;if(vv<0||u+vv>1)continue;const t=(e2x*qx+e2y*qy+e2z*qz)*iv;if(t>0&&t<best)best=t}return best}
const KR_RING=[[.9,.12,0],[1,0,0],[1.12,0,.45],[1.3,0,.8],[1.55,0,1],[1.85,0,1]],KR_SEG=40,KR_HOCH=5;
// Kragen: von der Rose rasch auf die Haut (0,3 cm darunter), dann auf der Haut auslaufen. Fehlt ein Treffer (Lücke), zählt der Mittelwert der Nachbarn – nie eine waagrechte Platte.
function kragen(w,b,X,Y,Z,r,T){const nR=KR_RING.length,pos=new Float32Array(nR*KR_SEG*3),idx=[],p=new THREE.Vector3(),d=Y.clone().negate();
  for(let k=0;k<nR;k++){const t=KR_RING[k][2],H=[];
    for(let j=0;j<KR_SEG;j++){const th=j/KR_SEG*Math.PI*2,rho=r+(KR_RING[k][0]-1)*Math.min(r,1.5);p.copy(b).addScaledVector(X,Math.cos(th)*rho).addScaledVector(Z,Math.sin(th)*rho);
      let h=null;if(t>0){const hit=strahl(T,p.clone().addScaledVector(Y,KR_HOCH),d);if(hit<1e8)h=Math.max(-4,Math.min(1,KR_HOCH-hit-(k===nR-1?.6:.3)))}H.push(h)}
    const ok=H.filter(h=>h!=null);for(let j=0;j<KR_SEG;j++){if(H[j]!=null||!ok.length)continue;let s=0,c=0;for(let e=1;e<KR_SEG/2&&!c;e++)for(const jj of [j-e,j+e]){const v=H[(jj+KR_SEG)%KR_SEG];if(v!=null){s+=v;c++}}H[j]=c?s/c:0}
    for(let j=0;j<KR_SEG;j++){const th=j/KR_SEG*Math.PI*2,rho=r+(KR_RING[k][0]-1)*Math.min(r,1.5);p.copy(b).addScaledVector(X,Math.cos(th)*rho).addScaledVector(Z,Math.sin(th)*rho);
      p.addScaledVector(Y,t>0?(H[j]||0)*t:KR_RING[k][1]);pos.set([p.x,p.y,p.z],(k*KR_SEG+j)*3)}}
  for(let k=0;k<nR-1;k++)for(let j=0;j<KR_SEG;j++){const a=k*KR_SEG+j,b2=k*KR_SEG+(j+1)%KR_SEG,c=(k+1)*KR_SEG+j,d2=(k+1)*KR_SEG+(j+1)%KR_SEG;idx.push(a,c,b2,b2,c,d2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,KRAGEN);m.raycast=()=>{};m.frustumCulled=false;w.add(m);return m}
// Rose auf die Haut legen: Haut-Höhen im Ring um die Rose (Strahlen von oben), Ebene eingepasst → Hautnormale.
// 1) Normale je Rose bis zur Ruhe einpassen (Ausreißer über 2 cm, z. B. Ohr oder Lücke, fallen weg).
// 2) Beide Seiten mitteln (links an der Mittelebene gespiegelt), damit die Stangen gleich geneigt stehen.
// 3) Nur einmal zwischen alter Achse (0) und Hautnormale (1) mischen: TILT. Danach Ort der Rose auf die mittlere Haut-Höhe setzen.
const TILT=Q.get('tilt')!=null?+Q.get('tilt'):.6;
function basis(Y0,Z){const Y=Y0.clone().normalize(),Zz=Z.clone().addScaledVector(Y,-Z.dot(Y)).normalize();return {Y,Zz,X:new THREE.Vector3().crossVectors(Y,Zz)}}
function ringHoehen(T,b,Y,r){const B=basis(Y,new THREE.Vector3(0,0,1)),N=16,rho=1.6*r,d=B.Y.clone().negate(),p=new THREE.Vector3(),H=[];
  for(let j=0;j<N;j++){const th=j/N*Math.PI*2;p.copy(b).addScaledVector(B.X,Math.cos(th)*rho).addScaledVector(B.Zz,Math.sin(th)*rho).addScaledVector(B.Y,KR_HOCH);const hit=strahl(T,p,d);H.push(hit>1e8?null:KR_HOCH-hit)}
  const V=H.filter(h=>h!=null).sort((x,y)=>x-y),med=V.length?V[V.length>>1]:0;let c0=0,c1=0,c2=0,ok=0;   // Ausreißer (Ohr, Lücke): mehr als 1,6 cm neben dem Mittelwert
  H.forEach((h,j)=>{if(h==null||Math.abs(h-med)>1.6)return;const th=j/N*Math.PI*2;c0+=h;c1+=2*h*Math.cos(th);c2+=2*h*Math.sin(th);ok++});
  if(ok<N*.6)return null;
  // Ebene h ≈ c0 + c1·cos + c2·sin wurde mit allen 16 Winkeln gerechnet; bei weggelassenen Werten Mittel statt Null einsetzen
  const mean=c0/ok;c1=0;c2=0;H.forEach((h,j)=>{const th=j/N*Math.PI*2,v=(h==null||Math.abs(h-med)>1.6)?mean:h;c1+=2*v*Math.cos(th);c2+=2*v*Math.sin(th)});
  return {B,c0:mean,ok,g:B.X.clone().multiplyScalar(c1/N/rho).addScaledVector(B.Zz,c2/N/rho)}}   // h ≈ c0 + g·(Punkt − Mitte)
function hautNormale(T,b0,Y0,r){let b=b0.clone(),Y=Y0.clone().normalize(),ok=0;
  for(let it=0;it<5;it++){const R=ringHoehen(T,b,Y,r);if(!R)break;ok=R.ok;Y=R.B.Y.clone().sub(R.g).normalize();b.addScaledVector(R.B.Y,R.c0)}return {Y,ok}}
function rosenOrt(T,b0,Y,r){const b=b0.clone();for(let it=0;it<3;it++){const R=ringHoehen(T,b,Y,r);if(!R)break;b.addScaledVector(Y,R.c0)}return b}
function scanTeil(a){if(a.rsN&&a.rsN.st===AKT)return a.rsN;if(a.rsN){a.glb.head.remove(a.rsN.w);a.rsN.kr.forEach(m=>m.geometry.dispose())}
  const ST=AKT,G=vorherTeil(a).G,w=kopfRaum(a),meshes=[],kr=[],Z=new THREE.Vector3(0,0,1);w.visible=NEU;
  const T=a.rsHaut||(a.rsHaut=hautDreiecke(a,w,G.sockel.map(S=>S.b),12)),spiegel=v=>new THREE.Vector3(-v.x,v.y,v.z);
  // Die alten Rosenstöcke stehen ~2 cm versetzt (vorn/hinten): hier beide Rosen auf gleiche Höhe nach vorn/hinten und gleichen Abstand zur Mitte setzen
  const mx=G.sockel.reduce((s,q)=>s+Math.abs(q.b.x),0)/2,mz=G.sockel.reduce((s,q)=>s+q.b.z,0)/2,my=G.sockel.reduce((s,q)=>s+q.b.y,0)/2;
  const F=G.sockel.map(S=>{const bs=new THREE.Vector3(S.b.x>0?mx:-mx,my,mz),r=ST.rose[S.b.x>0?0:1];return {S,bs,si:S.b.x>0?0:1,r,...hautNormale(T,bs,S.ax,r)}});
  const fr=F.find(q=>q.S.b.x>0),fl=F.find(q=>q.S.b.x<=0),mid=fr.Y.clone().add(spiegel(fl.Y)).normalize(),alt=F.map(q=>q.S.ax.clone().normalize());
  const alAlt=spiegel(alt[F.indexOf(fl)]).add(alt[F.indexOf(fr)]).normalize();   // gemeinsame alte Achse (rechte Seite)
  F.forEach((q,i)=>{const ziel=(q===fr?mid:spiegel(mid)),a0=(q===fr?alAlt:spiegel(alAlt));q.Yf=a0.clone().lerp(ziel,TILT).normalize();q.b=rosenOrt(T,q.bs,q.Yf,q.r).addScaledVector(q.Yf,-SINK)});
  F.forEach(q=>{const B=basis(q.Yf,Z),m=new THREE.Mesh(ST.geo[q.si],ST.mat);m.position.copy(q.b);m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(B.X,B.Y,B.Zz));m.castShadow=true;m.frustumCulled=false;m.raycast=()=>{};w.add(m);
    kr.push(kragen(w,q.b,B.X,B.Y,B.Zz,q.r,T));meshes.push(m)});
  const ang=(u,v)=>+(Math.acos(Math.min(1,u.dot(v)))*180/Math.PI).toFixed(1);
  return a.rsN={st:ST,kr,w,meshes,nHaut:T.length,ok:F.map(q=>q.ok),achsen:F.map(q=>[q.Yf.x,q.Yf.y,q.Yf.z].map(v=>+v.toFixed(3))),fit:F.map(q=>[q.Y.x,q.Y.y,q.Y.z].map(v=>+v.toFixed(3))),
    winkelSpiegel:ang(fr.Yf,spiegel(fl.Yf)),winkelFitSpiegel:ang(fr.Y,spiegel(fl.Y)),winkelAltSpiegel:ang(alt[F.indexOf(fr)],spiegel(alt[F.indexOf(fl)])),zurAlten:F.map(q=>ang(q.Yf,q.S.ax.clone().normalize())),zurHaut:F.map(q=>ang(q.Yf,q.Y))}}
function roeAlt(a,on){const hd=a.glb&&a.glb.head;if(!hd)return;const am=a.gwRB?a.gwRB.am:hd.children.find(o=>o.isMesh&&GLBA.roeAnt&&o.geometry===GLBA.roeAnt);if(am)am.visible=on}
function anzeigen(){if(!A)return;const V=vorherTeil(A),N=scanTeil(A);roeAlt(A,false);
  // Der alte Rosenstock-Kegel gehört zum alten Gehörn (Kopf-Raum V.w), der neue zum Scan-Gehörn (N.w): jeweils nur eines sichtbar
  V.w.visible=!NEU;N.w.visible=NEU;
  $g('bVN').classList.toggle('on',NEU);$g('bVN').textContent=NEU?'Nachher (Scan)':'Vorher (bisher)';
  const I=AKT.info;$g('hinweis').textContent=NEU?I.name+' · '+I.staerke+' · '+I.alter+' · Scan: '+I.quelle:'Rehbock · Sechser · bisheriges Gehörn (vorher)';
  neu()}

// ---------- Kamera einpassen ----------
function freiRaum(){const H=innerHeight,T=$g('top').getBoundingClientRect().bottom,B=H-$g('lizenz').getBoundingClientRect().height-10;return {T,B}}
function einpassen(pts,mitte){const W=innerWidth,{T,B}=freiRaum(),rand=14,p=new THREE.Vector3();
  const box=()=>{kamera(cam,W/innerHeight);cam.updateMatrixWorld();let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    for(const e of pts){p.copy(e).project(cam);const x=(p.x+1)/2*W,y=(1-p.y)/2*innerHeight;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return {x0,x1,y0,y1}};
  const bb=new THREE.Box3().setFromPoints(pts);bb.getCenter(cv.tgt);if(mitte)cv.tgt.copy(mitte);
  const zentrieren=()=>{for(let k=0;k<4;k++){const q=box(),dx=W/2-(q.x0+q.x1)/2,dy=(T+B)/2-(q.y0+q.y1)/2,s=2*cv.dist*Math.tan(cam.fov*Math.PI/360)/innerHeight;
    const rr=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,0),u=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,1);cv.tgt.addScaledVector(rr,-dx*s).addScaledVector(u,dy*s)}};
  cv.dist=Math.max(.05,bb.getSize(new THREE.Vector3()).length()*.6);for(let k=0;k<120;k++){zentrieren();const q=box();if(q.x0>rand&&q.x1<W-rand&&q.y0>T+rand&&q.y1<B-rand)break;cv.dist*=1.06}}
function koerperPunkte(){const P=[];A.g.updateMatrixWorld(true);A.glb.root.traverse(o=>{if(!o.isSkinnedMesh)return;const pa=o.geometry.attributes.position;for(let i=0;i<pa.count;i+=9){const v=new THREE.Vector3().fromBufferAttribute(pa,i);o.boneTransform(i,v);P.push(v.applyMatrix4(o.matrixWorld))}});return P}
function gehoernPunkte(stride){const P=[];A.g.updateMatrixWorld(true);const ms=NEU?scanTeil(A).meshes:[vorherTeil(A).mesh];
  for(const m of ms){m.updateWorldMatrix(true,false);const pa=m.geometry.attributes.position;for(let i=0;i<pa.count;i+=stride||7)P.push(new THREE.Vector3().fromBufferAttribute(pa,i).applyMatrix4(m.matrixWorld))}return P}
function kopfPunkte(){const P=[];let sk=null;A.glb.root.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o});
  const pa=sk.geometry.attributes.position;for(let i=0;i<pa.count;i+=5){if(pa.getX(i)<86||pa.getY(i)>104)continue;const v=new THREE.Vector3().fromBufferAttribute(pa,i);sk.boneTransform(i,v);P.push(v.applyMatrix4(sk.matrixWorld))}
  return P.concat(gehoernPunkte(5))}
function kameraGanz(halten){const P=koerperPunkte().concat(gehoernPunkte(9));const b=new THREE.Box3().setFromPoints(P),sz=new THREE.Vector3();b.getSize(sz);RAD=Math.max(.5,Math.max(sz.x,sz.y,sz.z)*.62);
  if(!halten){cv.pitch=.12;cv.yaw=.75}cv.nah=false;einpassen(P);sun.shadow.camera.left=sun.shadow.camera.bottom=-RAD*2;sun.shadow.camera.right=sun.shadow.camera.top=RAD*2;sun.shadow.camera.updateProjectionMatrix();licht()}
function kopfNah(on,halten){cv.nah=on;$g('bKopf').classList.toggle('on',on);if(!A)return;
  if(on){if(!halten){cv.pitch=.12;cv.yaw=1.15}einpassen(kopfPunkte())}else kameraGanz(halten);neu()}
// Ansichten: Winkel zur Tierachse (yaw 0 = von vorn). Rose nah: Kamera dicht an die rechte Rose
const ANS={vorn:[0,.08],seite:[Math.PI/2,.05],schraeg:[.75,.18],oben:[0,1.4]};
function ansicht(name){if(name==='rose'){A.g.updateMatrixWorld(true);let p,q;
    if(NEU){const m=scanTeil(A).meshes;m[0].updateWorldMatrix(true,false);m[1].updateWorldMatrix(true,false);p=new THREE.Vector3(0,.5,0).applyMatrix4(m[0].matrixWorld);q=new THREE.Vector3(0,.5,0).applyMatrix4(m[1].matrixWorld)}
    else{const V=vorherTeil(A);V.mesh.updateWorldMatrix(true,false);p=V.G.sockel.find(s=>s.b.x>0).b.clone().applyMatrix4(V.mesh.matrixWorld);q=V.G.sockel.find(s=>s.b.x<=0).b.clone().applyMatrix4(V.mesh.matrixWorld)}
    // Blick schräg von vorn-außen auf die Rose der einen Seite (nach außen = weg von der anderen Rose)
    const out=p.clone().sub(q).setY(0).normalize(),dir=out.add(new THREE.Vector3(Math.sin(cv.yaw0||0),0,1)).normalize();
    cv.tgt.copy(p);cv.dist=.1;cv.yaw=Math.atan2(dir.x,dir.z);cv.pitch=.45;cv.nah=false;$g('bKopf').classList.remove('on');neu();return}
  const [y,p]=ANS[name];cv.yaw=y;cv.pitch=p;if(cv.nah)kopfNah(true,true);else kameraGanz(true);neu()}
document.querySelectorAll('#ansichten button').forEach(b=>b.onclick=()=>ansicht(b.dataset.a));
$g('bVN').onclick=()=>{NEU=!NEU;anzeigen();if(cv.nah)kopfNah(true,true)};
$g('bKopf').onclick=()=>kopfNah(!cv.nah);

// ---------- Aktuelles Stück, Übersicht „Alle Stücke“ ----------
// Jede Zelle (Stufe × Stärke) hat einen eigenen Seed; „Neue Varianz“ würfelt alle neu. Vorschaubilder einmal gerendert (ohne Bock, einfacher Kopf) → flüssig auf dem iPad.
let AKT=null,AKT_Z={id:'s_cap',st:.5};const SEEDS={};let SEED_RUNDE=+(Q.get('seed')||1);
function zellSeed(id,st){const k=id+'|'+st;if(SEEDS[k]==null){let h=(SEED_RUNDE*2654435761)>>>0;for(const ch of k)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;SEEDS[k]=h>>>0}return SEEDS[k]}
function setzeStueck(id,st){if(AKT){const alt=AKT;setTimeout(()=>{if(alt!==AKT)alt.geo.forEach(g=>g.dispose())},0)}AKT_Z={id,st};AKT=stueck(id,st,zellSeed(id,st))}
const VS=new THREE.Scene();VS.background=new THREE.Color(0x4f4b47);VS.add(new THREE.HemisphereLight(0xffffff,0x6e6a66,.95));
{const l=new THREE.DirectionalLight(0xfff4ea,1.05);l.position.set(-30,60,45);VS.add(l);const l2=new THREE.DirectionalLight(0xdfe6ff,.35);l2.position.set(40,10,-30);VS.add(l2)}
const VKOPF=new THREE.Mesh(new THREE.SphereGeometry(1,40,20),new THREE.MeshStandardMaterial({color:0x5a4030,roughness:1,metalness:0}));VKOPF.scale.set(5.4,2.6,7.5);VKOPF.position.set(0,-2.1,-.8);VS.add(VKOPF);
const VC=new THREE.PerspectiveCamera(28,4/3,1,600),VGR=new THREE.Group();VS.add(VGR);
function vorschauSetzen(S){VGR.clear();S.geo.forEach((g,k)=>{const sv=k===0?1:-1,m=new THREE.Mesh(g,S.mat);m.position.set(2.7*sv,0,0);m.rotation.set(-.12,0,-.2*sv,'ZXY');VGR.add(m)})}
const VHOCH={spiesser:13,vg:19,hg:19,s_cap:26,s_men:26,s_nor:26,achter:27,alt:23};   // Bildausschnitt je Zeile (cm): in einer Zeile gleich → schwach/mittel/stark vergleichbar
function vorschauKamera(asp,id){const H=VHOCH[id]||26,yaw=.62,pit=.18,d=(H+5)*2.05,t=new THREE.Vector3(0,H*.47,-1.2);VC.aspect=asp;VC.updateProjectionMatrix();VC.position.set(t.x+Math.sin(yaw)*Math.cos(pit)*d,t.y+Math.sin(pit)*d,t.z+Math.cos(yaw)*Math.cos(pit)*d);VC.lookAt(t)}
let RT=null;
function vorschauBild(S,cv){const w=cv.width,h=cv.height;if(!RT||RT.width!==w||RT.height!==h){if(RT)RT.dispose();RT=new THREE.WebGLRenderTarget(w,h)}
  vorschauSetzen(S);vorschauKamera(w/h,S.id);const sm=renderer.shadowMap.enabled;renderer.shadowMap.enabled=false;renderer.setRenderTarget(RT);renderer.setClearColor(0x4f4b47);renderer.clear();renderer.render(VS,VC);
  const buf=new Uint8Array(w*h*4);renderer.readRenderTargetPixels(RT,0,0,w,h,buf);renderer.setRenderTarget(null);renderer.shadowMap.enabled=sm;
  const c=cv.getContext('2d'),im=c.createImageData(w,h);for(let y=0;y<h;y++)im.data.set(buf.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);c.putImageData(im,0,0);VGR.clear()}
const UE={offen:false,fertig:false,zellen:[]};
function uebersichtBauen(){const gi=$g('gitter');gi.innerHTML='';UE.zellen=[];
  const kopf=document.createElement('div');kopf.className='zeile kopf';kopf.innerHTML='<div></div>'+STAERKEN.map(s=>'<div class="sp">'+s.id+'</div>').join('');gi.appendChild(kopf);
  for(const z of STUECKE){const row=document.createElement('div');row.className='zeile';
    const lab=document.createElement('div');lab.className='name';lab.innerHTML='<b>'+z.name+'</b>'+(SECHSER.includes(z.id)?'<br>'+z.quelle:'');row.appendChild(lab);
    for(const s of STAERKEN){const c=document.createElement('div');c.className='zelle';const cv=document.createElement('canvas'),t=document.createElement('div');t.className='t';c.appendChild(cv);c.appendChild(t);row.appendChild(c);
      c.onclick=()=>{setzeStueck(z.id,s.st);alleZeigen(false);anzeigen();if(cv_.nah)kopfNah(true,true);else kameraGanz(true)};
      UE.zellen.push({id:z.id,st:s.st,cv,t,el:c})}
    gi.appendChild(row)}}
let UE_LAUF=0;
async function uebersichtMalen(){const lauf=++UE_LAUF;UE.fertig=false;const dpr=Math.min(devicePixelRatio||1,2);
  for(const Z of UE.zellen){if(lauf!==UE_LAUF)return;const r=Z.cv.getBoundingClientRect(),w=Math.max(120,Math.round(r.width*dpr)),h=Math.round(w*.75);if(Z.cv.width!==w){Z.cv.width=w;Z.cv.height=h}
    const S=stueck(Z.id,Z.st,zellSeed(Z.id,Z.st));vorschauBild(S,Z.cv);S.geo.forEach(g=>g.dispose());const I=S.info;
    Z.info=I;Z.t.innerHTML='<b>'+I.name+'</b> · '+I.staerke+'<br>Scan: '+I.quelle+'<br>Alter: '+I.alter+' · '+Math.round(Math.max(...I.hoehe))+' cm hoch';
    await new Promise(r=>setTimeout(r,0))}
  if(lauf===UE_LAUF)UE.fertig=true}
const cv_=cv;
function alleZeigen(on){UE.offen=on;const al=$g('alle');al.style.setProperty('--top',($g('top').getBoundingClientRect().bottom+6)+'px');al.style.setProperty('--unten',($g('lizenz').getBoundingClientRect().height+12)+'px');al.style.display=on?'block':'none';$g('bAlle').classList.toggle('on',on);if(on){if(!UE.zellen.length)uebersichtBauen();uebersichtMalen()}else neu()}
function varianz(){SEED_RUNDE=(SEED_RUNDE*1103515245+12345)>>>0;for(const k in SEEDS)delete SEEDS[k];setzeStueck(AKT_Z.id,AKT_Z.st);if(UE.offen)uebersichtMalen();anzeigen()}
$g('bAlle').onclick=()=>alleZeigen(!UE.offen);$g('bVar').onclick=()=>varianz();

// ---------- Zeichnen ----------
function resize(){const W=innerWidth,H=innerHeight;renderer.setSize(W,H);cam.aspect=W/H;cam.updateProjectionMatrix()}
function zeichne(){const W=innerWidth,H=innerHeight;renderer.setViewport(0,0,W,H);renderer.setClearColor(0x5c5a57);renderer.clear();kamera(cam,W/H);renderer.render(scene,cam)}
function frame(){requestAnimationFrame(frame);if(!dirty||UE.offen)return;dirty=false;zeichne()}
addEventListener('resize',()=>{resize();neu()});

// Start
(async()=>{
  try{await laden()}catch(e){$g('load').textContent='Die Modelle konnten nicht geladen werden: '+e.message;RS.fehler=e.message;return}
  const s0=STUECKE.find(z=>z.id===Q.get('stueck'))?Q.get('stueck'):'s_cap',st0=Q.get('st')!=null?+Q.get('st'):.5;setzeStueck(s0,st0);
  bockBauen();anzeigen();resize();kameraGanz();
  if(Q.get('nah')==='1')kopfNah(true);
  $g('load').style.display='none';frame();RS.bereit=true;if(Q.get('alle')==='1')alleZeigen(true)})();
return {dbg(){const P=koerperPunkte().concat(gehoernPunkte(9)),b=new THREE.Box3().setFromPoints(P);kamera(cam,innerWidth/innerHeight);cam.updateMatrixWorld();const q=new THREE.Vector3(),pr=P.slice(0,5).map(e=>q.copy(e).project(cam).toArray());return {pr,cp:cam.position.toArray(),mw:cam.matrixWorld.elements.slice(12,15),n:P.length,min:b.min.toArray(),max:b.max.toArray(),fr:freiRaum(),dist:cv.dist,tgt:cv.tgt.toArray()}},get A(){return A},get NEU(){return NEU},cv,SCAN,DATEN,STUECKE,STAERKEN,UE,get AKT(){return AKT},waehle,werte,stueck,sechserVon,alleZeigen,varianz,// Nahbild einer Verschmelzstelle: typ 1 vorn, 2 hinten, 3 Gabel (Ansatz J), 'spitze' (Stangenende); Blick von außen-vorn
  nahAst(typ,seite,dist,yawPlus){const N=scanTeil(A),m=N.meshes[seite||0],ae=DATEN[AKT.mid].seiten[seite||0].aeste;let p;
    if(typ==='spitze')p=new THREE.Vector3(...ae[0].T).add(new THREE.Vector3(0,(AKT.o.kL-1)*2,0));else{const a=ae.find(x=>x.typ===typ);if(!a)return null;p=new THREE.Vector3(...a.J).addScaledVector(new THREE.Vector3(...a.d),.6)}
    A.g.updateMatrixWorld(true);m.updateWorldMatrix(true,false);const w=p.applyMatrix4(m.matrixWorld),X=new THREE.Vector3().setFromMatrixColumn(m.matrixWorld,0).normalize().multiplyScalar(seite?-1:1),Z=new THREE.Vector3().setFromMatrixColumn(m.matrixWorld,2).normalize();
    const dir=X.clone().add(Z.multiplyScalar(.5)).setY(0).normalize();cv.tgt.copy(w);cv.dist=dist||.12;cv.yaw=Math.atan2(dir.x,dir.z)+(yawPlus||0);cv.pitch=.25;cv.nah=false;$g('bKopf').classList.remove('on');neu();return w.toArray()},
  zeige(id,st){setzeStueck(id,st);alleZeigen(false);anzeigen();if(cv.nah)kopfNah(true,true);else kameraGanz(true)},vorherTeil:()=>A&&vorherTeil(A),scanTeil:()=>A&&scanTeil(A),ansicht,kopfNah,anzeigen,
  vorherNachher(n){if(n!==NEU)$g('bVN').click()},zeichneJetzt(){zeichne()},bereit:false,fehler:null};
})();
