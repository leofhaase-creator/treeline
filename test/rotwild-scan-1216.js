'use strict';
// ===================== Treeline – Prüfseite „Rothirsch-Geweih aus Scans“ (nur Testordner, 16.12.2026) =====================
// Ein Rothirsch (gefegt, September) mit Geweihen aus echten 3D-Scans: Spießer … Sechzehnender und alter (zurückgesetzter) Hirsch, je schwach/mittel/stark,
// aus vier Modellen zusammengesetzt (models/trophaeen/rotwild_stufen/rw_*, gebaut mit werkzeuge/rotwild_scan/). Daneben „Vorher“ = bisheriges Geweih
// (js/hirschtrophaeen.js). „Alle Stücke“ = Übersicht. Die Seite lädt nur, was der Hirsch braucht (Hirschmodell), nichts im Spiel wird verändert.
// Kopf-Raum wie HT.onHead (cm: x quer, y oben, z vorn). Rose auf den Rosenstock gesetzt, darunter ein Hautkragen bis auf die Kopfhaut.
// Adresse: test/rotwild-scan-1216.html?vorher=1 · ?stueck=zwoelfer&st=.5 · ?sink=.3 · ?tilt=.3 · ?leicht=1 · ?alle=1 · ?seed=2
// Nach außen: RWS (für die Tests) und vmLights (applyDay erwartet es).
const vmLights=[];
const RWS=(()=>{
MP=MAPS.mittel;cfg.map='mittel';heightAt=()=>0;
const Q=new URLSearchParams(location.search),$g=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const JAHR=5,MONAT=9,SEED=0x6a2f51c3;   // September = gefegt (kein Bast)

// ---------- Licht, Bühne ----------
for(const o of scene.children)if(o!==sky&&!o.isLight&&o!==sun.target)o.visible=false;
TD.min=720;tdSet(720,true);
function licht(){sun.color.setRGB(1,.98,.95);sun.intensity=1.05;hemi.color.setRGB(1,1,1);hemi.groundColor.setRGB(.42,.42,.42);hemi.intensity=.95;skyU.sunDir.value.set(-.45,.75,-.5).normalize();placeSun(0,0);
  scene.fog.color.setHex(0x5c5a57);scene.fog.near=500;scene.fog.far=900}
sun.castShadow=true;renderer.shadowMap.enabled=true;Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:400});sun.shadow.camera.updateProjectionMatrix();
const grau=new THREE.Mesh(new THREE.CircleGeometry(400,64),new THREE.MeshLambertMaterial({color:0x7c7a76}));grau.rotation.x=-Math.PI/2;grau.receiveShadow=true;scene.add(grau);
sky.visible=false;scene.background=new THREE.Color(0x5c5a57);

// ---------- Kamera: drehen (ein Finger), zoomen (zwei Finger / Mausrad) ----------
const cv={yaw:.75,pitch:.12,dist:4,tgt:new THREE.Vector3(0,1,0),nah:false};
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

// ---------- Stufen ----------
// Je Stufe eine Datei (TLH1, siehe werkzeuge/rotwild_scan/export_rw.py): Netz 0 = Stange auf der +x-Seite, Netz 1 = −x-Seite (je nah mit Atlas-UV),
// Netz 2/3 = dieselben leicht (≈ 2.400 Dreiecke, Punktfarbe). Ursprung = Mitte der Rose unten, y = Rosenachse, z = nach vorn, cm.
// Stärken und Varianz entstehen nur durch Umformen dieser Netze: Länge, Masse, Auslage, Perlung, Kronengröße, Sprosslängen, stumpfe Enden.
const QN={cer:'Wapiti-Schädel',sku:'Hirschschädel (Giebel)',abw:'Abwurfstange',sta:'KI-Hirsch'};
const STUFEN=[
  {id:'spiesser',name:'Spießer',alter:'2 Jahre',ht:0,q:[['abw','Stange'],['cer','Spitze']]},
  {id:'sechser',name:'Sechser',alter:'3 Jahre',ht:1,q:[['cer','Stange, Aug-, Mittelspross'],['abw','Stangenende']]},
  {id:'achter',name:'Achter',alter:'4 Jahre',ht:2,q:[['sku','Stange'],['cer','Gabel']]},
  {id:'zehner',name:'Zehner',alter:'5–6 Jahre',ht:3,q:[['abw','Stange, Aug-, Eis-, Mittelspross'],['cer','Gabel']]},
  {id:'zwoelfer',name:'Zwölfer',alter:'7–9 Jahre',ht:4,q:[['cer','Stange'],['sku','Krone']]},
  {id:'vierzehner',name:'Vierzehner',alter:'9–11 Jahre',ht:5,q:[['sku','Stange'],['cer','Eisspross'],['abw','Krone']]},
  {id:'sechzehn',name:'Sechzehnender',alter:'11–13 Jahre',ht:6,q:[['cer','Stange'],['abw','Krone'],['sta','ein Kronenende']]},
  {id:'alt',name:'Alter Hirsch (zurückgesetzt)',alter:'15 Jahre',ht:3,q:[['cer','Stange'],['sku','Krone']],alt:true}];
const STAERKEN=[{id:'schwach',st:0},{id:'mittel',st:.5},{id:'stark',st:1}];
const NAME_E={1:'Spießer',2:'Gabler',3:'Sechser',4:'Achter',5:'Zehner',6:'Zwölfer',7:'Vierzehner',8:'Sechzehnender',9:'Achtzehnender'};
// Ungerade (etwa jedes fünfte Stück): eine Stange aus der Nachbarstufe (ein Ende mehr oder weniger), auf die Länge dieser Stufe gebracht
const NACHBAR={sechser:['achter'],achter:['sechser','zehner'],zehner:['achter','zwoelfer'],zwoelfer:['zehner','vierzehner'],vierzehner:['zwoelfer','sechzehn'],sechzehn:['vierzehner'],alt:['achter']};
const P_UNGERADE=.2;
const DATEN={};
function tlh1(buf){const dv=new DataView(buf);if(String.fromCharCode(dv.getUint8(0),dv.getUint8(1),dv.getUint8(2),dv.getUint8(3))!=='TLH1')throw new Error('TLH1');
  const n=dv.getUint32(4,true),QS=dv.getFloat32(8,true);let o=12;const out=[];
  for(let m=0;m<n;m++){const nV=dv.getUint32(o,true),nT=dv.getUint32(o+4,true),rose=dv.getFloat32(o+8,true),nA=dv.getUint32(o+12,true),art=dv.getUint32(o+16,true);o+=20;
    const aeste=[];for(let k=0;k<nA;k++){const f=i=>dv.getFloat32(o+4+i*4,true);aeste.push({typ:dv.getUint32(o,true),J:[f(0),f(1),f(2)],d:[f(3),f(4),f(5)],L:f(6),dt:[f(7),f(8),f(9)],T:[f(10),f(11),f(12)]});o+=56}
    const pos=new Float32Array(nV*3),nrm=new Float32Array(nV*3),at=new Uint8Array(nV*3);let uv=null,col=null;
    for(let i=0;i<nV*3;i++)pos[i]=dv.getInt16(o+i*2,true)/QS;o+=nV*6;
    for(let i=0;i<nV*3;i++)nrm[i]=dv.getInt8(o+i)/127;o+=nV*3;if(o%2)o++;
    if(art===0){uv=new Float32Array(nV*2);for(let i=0;i<nV*2;i++)uv[i]=dv.getUint16(o+i*2,true)/65535;o+=nV*4}
    else{col=new Float32Array(nV*3);for(let i=0;i<nV*3;i++)col[i]=dv.getUint8(o+i)/255;o+=nV*3}
    for(let i=0;i<nV*3;i++)at[i]=dv.getUint8(o+i);o+=nV*3;if(o%2)o++;
    const idx=new Uint16Array(nT*3);for(let i=0;i<nT*3;i++)idx[i]=dv.getUint16(o+i*2,true);o+=nT*6;
    out.push({pos,nrm,uv,col,at,idx,aeste,rose,nV,nT,art})}
  return out}
async function stufenLaden(){
  const T=u=>new Promise((res,rej)=>new THREE.TextureLoader().load(u,res,undefined,()=>rej(new Error(u))));const B='test/models/trophaeen/rotwild_stufen/';
  await Promise.all(STUFEN.map(async s=>{
    const [buf,farbe,nor]=await Promise.all([fetch(B+'rw_'+s.id+'.bin').then(r=>{if(!r.ok)throw new Error('rw_'+s.id+'.bin');return r.arrayBuffer()}),T(B+'rw_'+s.id+'_farbe.jpg'),T(B+'rw_'+s.id+'_normal.jpg')]);
    for(const t of [farbe,nor]){t.flipY=false;t.encoding=THREE.LinearEncoding;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=4}
    const N=tlh1(buf);DATEN[s.id]={nah:[N[0],N[1]],leicht:[N[2],N[3]],farbe,nor,bytes:buf.byteLength,mats:{}}}))}
function material(id,perl){const D=DATEN[id],k=Math.round(clamp(perl,.4,1.8)*20)/20;if(!D.mats[k])D.mats[k]=new THREE.MeshStandardMaterial({map:D.farbe,normalMap:D.nor,normalScale:new THREE.Vector2(k,k),roughness:.62,metalness:0});return D.mats[k]}
const MAT_LEICHT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.66,metalness:0});

// Umform-Werte: Stärke st 0–1 (schwach 0 / mittel 0,5 / stark 1) → ±15 % Länge, Masse, Auslage, Perlung, Kronengröße; Seed → ±5 % und leicht verschiedene Sprosslängen
function werte(st,seed,alt){const R=HT.rng((seed^0x2545f491)>>>0);R();const f=(st-.5)*2,v=()=>R()-.5;
  const o={f,kL:1+.15*f,kD:1+.15*f,perl:1+.3*f,ausl:.15*f+v()*.08,krone:1+.15*f,stumpf:alt?.6:0,seiten:[]};
  o.kL*=1+v()*.10;o.kD*=1+v()*.06;o.perl*=1+v()*.16;
  for(let s=0;s<2;s++){const kS=[];for(let k=0;k<12;k++)kS.push(1+v()*.16);o.seiten.push({kL:1+v()*.03,kS})}
  // ungerade: welche Seite (0/1) aus welcher Nachbarstufe
  o.ungR=R();o.ungS=R()<.5?0:1;o.ungN=R();
  return o}
const sst=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const G0=2.3,G1=7.3,RADS=8;   // Längung oberhalb der Rose: G(y) = ∫ smoothstep (Rose selbst bleibt gleich)
function Gy(y){if(y<=G0)return 0;if(y>=G1)return (G1-G0)/2+(y-G1);const u=(y-G0)/(G1-G0);return (G1-G0)*(u*u*u-u*u*u*u/2)}
// Eine Stange umformen. sv = +1 (+x-Seite) / −1 (−x-Seite): Auslage nach außen. kG = Gesamtmaßstab (Seite aus der Nachbarstufe).
function umformen(S,o,sv,ss,kG){const n=S.nV,P=S.pos,N=S.nrm,A=S.at,ae=S.aeste,pos=new Float32Array(n*3),nor=new Float32Array(n*3);
  const kL=o.kL*ss.kL,kD=o.kD,ZONE=3.5,ks=k=>kL*ss.kS[Math.min(k,11)]*(ae[k]&&ae[k].typ===4?o.krone:1);
  const tips=ae.map((a,k)=>{if(k===0)return {T:[a.T[0],a.T[1]+(kL-1)*Gy(a.T[1]),a.T[2]],dt:a.dt};const kS=ks(k),dy=(kL-1)*Gy(a.J[1]),s=(a.T[0]-a.J[0])*a.d[0]+(a.T[1]-a.J[1])*a.d[1]+(a.T[2]-a.J[2])*a.d[2];
    return {T:[a.T[0]+a.d[0]*s*(kS-1),a.T[1]+a.d[1]*s*(kS-1)+dy,a.T[2]+a.d[2]*s*(kS-1)],dt:a.dt}});
  const th=o.ausl*.5*sv;
  for(let i=0;i<n;i++){let x=P[i*3],y=P[i*3+1],z=P[i*3+2];const nx=N[i*3],ny=N[i*3+1],nz=N[i*3+2],seg=A[i*3],w=A[i*3+1]/255,rad=A[i*3+2]/255*RADS;
    // Masse: entlang der Normalen um einen Teil des Radius, an der Rose nur halb
    const dk=rad*(kD-1)*(.5+.5*sst(1.5,5.7,y));x+=nx*dk;y+=ny*dk;z+=nz*dk;
    let dyB=(kL-1)*Gy(P[i*3+1]);
    if(seg>0&&seg<ae.length){const a=ae[seg],kS=ks(seg),s=(x-a.J[0])*a.d[0]+(y-a.J[1])*a.d[1]+(z-a.J[2])*a.d[2],m=Math.max(0,s)*(kS-1)*w;
      x+=a.d[0]*m;y+=a.d[1]*m;z+=a.d[2]*m;dyB=(1-w)*dyB+w*(kL-1)*Gy(a.J[1])}
    y+=dyB;
    // stumpfe Enden (alter Hirsch): Endzone entlang der Spitzenrichtung zusammendrücken
    if(o.stumpf>0){const t=tips[seg<ae.length?seg:0],tt=(t.T[0]-x)*t.dt[0]+(t.T[1]-y)*t.dt[1]+(t.T[2]-z)*t.dt[2];
      if(tt<ZONE&&tt>-1){const m=(ZONE-tt)*.4*o.stumpf;x-=t.dt[0]*m;y-=t.dt[1]*m;z-=t.dt[2]*m}}
    // Auslage: Biegung um die Rose (z-Achse), ab etwa 3 cm über der Rose eingeblendet
    const a=th*sst(2.6,23,y),c=Math.cos(a),s=Math.sin(a);
    pos[i*3]=(x*c+y*s)*kG;pos[i*3+1]=(-x*s+y*c)*kG;pos[i*3+2]=z*kG;nor[i*3]=nx*c+ny*s;nor[i*3+1]=-nx*s+ny*c;nor[i*3+2]=nz}
  return {pos,nor}}
function geometrie(S,o,sv,ss,kG){const {pos,nor}=umformen(S,o,sv,ss,kG),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));
  if(S.uv)g.setAttribute('uv',new THREE.BufferAttribute(S.uv,2));if(S.col)g.setAttribute('color',new THREE.BufferAttribute(S.col,3));g.setIndex(new THREE.BufferAttribute(S.idx,1));g.computeBoundingBox();g.computeBoundingSphere();return g}
// Ein Stück: Stufe + Stärke + Seed → je Seite Netz nah/leicht, Material, Rosenradius, Infos
function stueck(id,st,seed){const z=STUFEN.find(s=>s.id===id),o=werte(st,seed,!!z.alt),D=DATEN[id];
  const quelle=[id,id];let ung=null;
  if(NACHBAR[id]&&o.ungR<P_UNGERADE){const L=NACHBAR[id],nb=L[Math.floor(o.ungN*L.length)%L.length];quelle[o.ungS]=nb;ung={seite:o.ungS,von:nb}}
  const seiten=[0,1].map(k=>{const q=quelle[k],Dq=DATEN[q],S=Dq.nah[k],Sl=Dq.leicht[k],kG=q===id?1:D.nah[k].aeste[0].L/S.aeste[0].L,sv=k===0?1:-1;
    return {q,S,kG,rose:S.rose*kG,enden:S.aeste.length,nah:geometrie(S,o,sv,o.seiten[k],kG),leicht:geometrie(Sl,o,sv,o.seiten[k],kG),mat:material(q,o.perl),aeste:S.aeste}});
  const L=seiten.map(s=>{const b=s.nah.boundingBox;return Math.round(s.aeste[0].L*o.kL*o.seiten[seiten.indexOf(s)].kL*s.kG)});
  const e=seiten.map(s=>s.enden),eM=Math.max(...e),ungerade=e[0]!==e[1];
  const endName=(ungerade?'ungerader ':'')+NAME_E[eM];
  const qs=z.q.slice();if(ung){const zn=STUFEN.find(s=>s.id===ung.von);qs.push([zn.q[0][0],'eine Stange aus dem '+zn.name])}
  return {id,st,seed,o,seiten,ung,
    info:{name:z.alt?'Alter Hirsch · '+endName:endName,stufe:z.name,enden:e,staerke:STAERKEN.find(s=>Math.abs(s.st-st)<.01)?.id||(st<.36?'schwach':st>.64?'stark':'mittel'),
      quelle:[...new Set(qs.map(q=>QN[q[0]]))].join(' + '),quelleLang:qs.map(q=>QN[q[0]]+': '+q[1]).join(' · '),alter:z.alter,laenge:L,
      dreiecke:seiten.reduce((a,s)=>a+s.S.nT,0),dreieckeLeicht:seiten.reduce((a,s)=>a+DATEN[s.q].leicht[seiten.indexOf(s)].nT,0)}}}
function freigeben(S){for(const s of S.seiten){s.nah.dispose();s.leicht.dispose()}}

// ---------- Nur Rothirsch laden (statt loadGLBAssets) ----------
async function laden(){
  $g('load').textContent='Rothirsch wird geladen…';
  GLBA.deer=await parseGLB('deer.glb.b64.txt');
  GLBA.deer.scene.traverse(o=>{if(o.isMesh){const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)if(m.map){m.map.encoding=THREE.LinearEncoding;m.needsUpdate=true}}});
  GLBA.ready=true;
  $g('load').textContent='Geweihe werden geladen…';await Promise.all([stufenLaden(),HT.load().then(ok=>{if(!ok)throw new Error('bisheriges Geweih: '+(HT.err||''))})])}

// ---------- Hirsch bauen ----------
let A=null,NEU=Q.get('vorher')!=='1';
function hirschBauen(){
  JL.setzen(MONAT,JAHR,true);
  const rs=Math.random;let z=SEED>>>0;Math.random=()=>{z=(z+0x6D2B79F5)>>>0;let t=z;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296};
  let a;try{a=makeAnimal('hirsch')}finally{Math.random=rs}
  licht();
  a.state='stand';a.v=0;a.hp.rotation.x=a.t.tilt;a.hd.rotation.x=a.t.headTilt;
  if(a.glb.mixer){for(const c of Object.values(a.glb.acts))c.time=0;a.glb.mixer.update(0)}
  a.g.position.set(0,0,0);a.g.rotation.set(0,0,0);scene.add(a.g);animals.push(a);glbPose(a,0);
  // Geweih aus dem Tiermodell ausblenden (wie im Spiel)
  a.glb.root.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh)o.visible=false});
  try{GWF.anwenden(a,MONAT,true)}catch(e){}
  a.g.updateMatrixWorld(true);A=a;return a}
const S0=1.1;
// Kopf-Raum wie HT.onHead: x quer, y oben, z vorn (cm), am Kopfknochen
function kopfRaum(a){const w=new THREE.Group();w.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(1,0,0),V3(0,0,-1),V3(0,1,0)));w.scale.setScalar(1/S0);a.glb.head.add(w);w.updateWorldMatrix(true,false);return w}
// Haut des Tieres als Dreiecke im Kopf-Raum (cm), nur nahe an den Rosen
function hautDreiecke(a,w,mitten,rad){const T=[],TU=[],v=new THREE.Vector3();T.uv=TU;a.g.updateMatrixWorld(true);w.updateWorldMatrix(true,false);
  a.glb.root.traverse(o=>{if(!o.isSkinnedMesh)return;const pa=o.geometry.attributes.position,ua=o.geometry.attributes.uv,ix=o.geometry.index,n=pa.count,P=new Float32Array(n*3),nah=new Uint8Array(n);if(!T.mat)T.mat=o.material;
    for(let i=0;i<n;i++){v.fromBufferAttribute(pa,i);o.boneTransform(i,v);v.applyMatrix4(o.matrixWorld);w.worldToLocal(v);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z;for(const m of mitten)if(Math.hypot(v.x-m.x,v.y-m.y,v.z-m.z)<rad){nah[i]=1;break}}
    const nT=ix?ix.count/3:n/3;for(let t=0;t<nT;t++){const i0=ix?ix.getX(t*3):t*3,i1=ix?ix.getX(t*3+1):t*3+1,i2=ix?ix.getX(t*3+2):t*3+2;if(!(nah[i0]||nah[i1]||nah[i2]))continue;
      T.push([P[i0*3],P[i0*3+1],P[i0*3+2],P[i1*3],P[i1*3+1],P[i1*3+2],P[i2*3],P[i2*3+1],P[i2*3+2]]);TU.push(ua?[ua.getX(i0),ua.getY(i0),ua.getX(i1),ua.getY(i1),ua.getX(i2),ua.getY(i2)]:[.5,.5,.5,.5,.5,.5])}});return T}
// Kopf als festes Netz im Kopf-Raum (für die Vorschaubilder der Übersicht: nur Kopf + Geweih)
function kopfNetz(a,w,mitte,rad){const v=new THREE.Vector3(),pos=[],uv=[];let mat=null;a.g.updateMatrixWorld(true);w.updateWorldMatrix(true,false);
  a.glb.root.traverse(o=>{if(!o.isSkinnedMesh)return;const pa=o.geometry.attributes.position,ua=o.geometry.attributes.uv,ix=o.geometry.index,n=pa.count,P=new Float32Array(n*3),ok=new Uint8Array(n);
    for(let i=0;i<n;i++){v.fromBufferAttribute(pa,i);o.boneTransform(i,v);v.applyMatrix4(o.matrixWorld);w.worldToLocal(v);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z;ok[i]=v.distanceTo(mitte)<rad?1:0}
    const nT=ix?ix.count/3:n/3;for(let t=0;t<nT;t++){const I=[0,1,2].map(k=>ix?ix.getX(t*3+k):t*3+k);if(!I.every(i=>ok[i]))continue;for(const i of I){pos.push(P[i*3],P[i*3+1],P[i*3+2]);if(ua)uv.push(ua.getX(i),ua.getY(i))}}
    if(!mat){const m0=o.material;mat=new THREE.MeshStandardMaterial({map:m0.map||null,roughness:1,metalness:0});mat.color.copy(m0.color||new THREE.Color(1,1,1))}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(uv.length)g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return new THREE.Mesh(g,mat)}
// Strahl (o, d) gegen Dreiecke: kleinster Abstand t (Möller–Trumbore, beidseitig)
function strahl(T,o,d){let best=1e9;for(const q of T){const e1x=q[3]-q[0],e1y=q[4]-q[1],e1z=q[5]-q[2],e2x=q[6]-q[0],e2y=q[7]-q[1],e2z=q[8]-q[2],
    px=d.y*e2z-d.z*e2y,py=d.z*e2x-d.x*e2z,pz=d.x*e2y-d.y*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-9)continue;const iv=1/det,tx=o.x-q[0],ty=o.y-q[1],tz=o.z-q[2],u=(tx*px+ty*py+tz*pz)*iv;if(u<0||u>1)continue;
    const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,vv=(d.x*qx+d.y*qy+d.z*qz)*iv;if(vv<0||u+vv>1)continue;const t=(e2x*qx+e2y*qy+e2z*qz)*iv;if(t>0&&t<best)best=t}return best}
const KR_HOCH=9;
function basis(Y0,Z){const Y=Y0.clone().normalize(),Zz=Z.clone().addScaledVector(Y,-Z.dot(Y)).normalize();return {Y,Zz,X:new THREE.Vector3().crossVectors(Y,Zz)}}
// Haut-Höhen im Ring um die Rose (Strahlen entlang −Y), Ebene eingepasst: mittlere Höhe c0 und Neigung g
function ringHoehen(T,b,Y,r){const B=basis(Y,V3(0,0,1)),N=16,rho=1.5*r,d=B.Y.clone().negate(),p=new THREE.Vector3(),H=[];
  for(let j=0;j<N;j++){const th=j/N*Math.PI*2;p.copy(b).addScaledVector(B.X,Math.cos(th)*rho).addScaledVector(B.Zz,Math.sin(th)*rho).addScaledVector(B.Y,KR_HOCH);const hit=strahl(T,p,d);H.push(hit>1e8?null:KR_HOCH-hit)}
  const V=H.filter(h=>h!=null).sort((x,y)=>x-y),med=V.length?V[V.length>>1]:0;let c0=0,ok=0;
  H.forEach(h=>{if(h==null||Math.abs(h-med)>3)return;c0+=h;ok++});if(ok<N*.6)return null;
  const mean=c0/ok;let c1=0,c2=0;H.forEach((h,j)=>{const th=j/N*Math.PI*2,v=(h==null||Math.abs(h-med)>3)?mean:h;c1+=2*v*Math.cos(th);c2+=2*v*Math.sin(th)});
  return {B,c0:mean,ok,g:B.X.clone().multiplyScalar(c1/N/rho).addScaledVector(B.Zz,c2/N/rho)}}
function hautNormale(T,b0,Y0,r){let b=b0.clone(),Y=Y0.clone().normalize();for(let it=0;it<5;it++){const R=ringHoehen(T,b,Y,r);if(!R)break;Y=R.B.Y.clone().sub(R.g).normalize();b.addScaledVector(R.B.Y,R.c0)}return {Y,b}}
function rosenOrt(T,b0,Y,r){const b=b0.clone();for(let it=0;it<3;it++){const R=ringHoehen(T,b,Y,r);if(!R)break;b.addScaledVector(Y,R.c0)}return b}
// Ausrichtung einer Stange: die Sehne Rose → Stangenende zeigt in die Zielrichtung (Rothirsch: steil nach oben, nach hinten und außen),
// die Vorwärtsrichtung des Scans (z) bleibt vorn. ?tilt mischt die Rosenachse zur Kopfhaut hin (0 = nur Sehne).
const SINK=Q.get('sink')!=null?+Q.get('sink'):.35,TILT=Q.get('tilt')!=null?+Q.get('tilt'):.25;
const ZIEL=[+(Q.get('aus')||.30),+(Q.get('hoch')||.84),-(+(Q.get('zur')||.45))];
function drehung(ae,sv,hautY){const dm=V3(...ae[0].d).normalize(),zm=V3(0,0,1).addScaledVector(dm,-dm.z).normalize(),xm=new THREE.Vector3().crossVectors(zm,dm);
  const dt=V3(ZIEL[0]*sv,ZIEL[1],ZIEL[2]).normalize(),zt=V3(0,0,1).addScaledVector(dt,-dt.z).normalize(),xt=new THREE.Vector3().crossVectors(zt,dt);
  const M=new THREE.Matrix4().makeBasis(dm,zm,xm),T=new THREE.Matrix4().makeBasis(dt,zt,xt),R=T.multiply(M.transpose()),q=new THREE.Quaternion().setFromRotationMatrix(R);
  if(hautY&&TILT>0){const Y=V3(0,1,0).applyQuaternion(q),Yz=Y.clone().lerp(hautY,TILT).normalize();q.premultiply(new THREE.Quaternion().setFromUnitVectors(Y,Yz))}
  return q}
// Hautkragen (Rosenstock): von der Rose rasch auf die Haut, dann auf der Haut auslaufen. Fellfarbe wie am Kopf (Textur an der Stelle des Rosenstocks).
const KR_RING=[[.9,.15,0],[1,0,0],[1.1,0,.45],[1.25,0,.8],[1.45,0,1],[1.7,0,1]],KR_SEG=48;
let KR_MAT=null;
function kragenMat(T){if(KR_MAT)return KR_MAT;const m0=T.mat||{};KR_MAT=new THREE.MeshStandardMaterial({map:m0.map||null,roughness:1,metalness:0,side:THREE.DoubleSide});KR_MAT.color.copy(m0.color||new THREE.Color(1,1,1));return KR_MAT}
// UV des nächsten Hautpunkts (Fell läuft ohne Fleck in den Kragen weiter)
function hautUV(T,p){let best=1e9,u=.5,v=.5;for(let t=0;t<T.length;t++){const q=T[t];for(let k=0;k<3;k++){const d=(q[k*3]-p.x)**2+(q[k*3+1]-p.y)**2+(q[k*3+2]-p.z)**2;if(d<best){best=d;u=T.uv[t][k*2];v=T.uv[t][k*2+1]}}}return [u,v]}
function kragen(b,X,Y,Z,r,T,uv0){const nR=KR_RING.length,pos=new Float32Array(nR*KR_SEG*3),uv=new Float32Array(nR*KR_SEG*2),idx=[],p=new THREE.Vector3(),d=Y.clone().negate();
  for(let k=0;k<nR;k++){const t=KR_RING[k][2],H=[];
    for(let j=0;j<KR_SEG;j++){const th=j/KR_SEG*Math.PI*2,rho=r*KR_RING[k][0];p.copy(b).addScaledVector(X,Math.cos(th)*rho).addScaledVector(Z,Math.sin(th)*rho);
      let h=null;if(t>0){const hit=strahl(T,p.clone().addScaledVector(Y,KR_HOCH),d);if(hit<1e8)h=Math.max(-8,Math.min(1.5,KR_HOCH-hit-(k===nR-1?.8:.4)))}H.push(h)}
    const ok=H.filter(h=>h!=null);for(let j=0;j<KR_SEG;j++){if(H[j]!=null||!ok.length)continue;let s=0,c=0;for(let e=1;e<KR_SEG/2&&!c;e++)for(const jj of [j-e,j+e]){const v=H[(jj+KR_SEG)%KR_SEG];if(v!=null){s+=v;c++}}H[j]=c?s/c:0}
    for(let j=0;j<KR_SEG;j++){const th=j/KR_SEG*Math.PI*2,rho=r*KR_RING[k][0];p.copy(b).addScaledVector(X,Math.cos(th)*rho).addScaledVector(Z,Math.sin(th)*rho);
      p.addScaledVector(Y,t>0?(H[j]||0)*t:KR_RING[k][1]);pos.set([p.x,p.y,p.z],(k*KR_SEG+j)*3);uv.set(hautUV(T,p),(k*KR_SEG+j)*2)}}
  for(let k=0;k<nR-1;k++)for(let j=0;j<KR_SEG;j++){const a=k*KR_SEG+j,b2=k*KR_SEG+(j+1)%KR_SEG,c=(k+1)*KR_SEG+j,d2=(k+1)*KR_SEG+(j+1)%KR_SEG;idx.push(a,c,b2,b2,c,d2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,kragenMat(T));m.raycast=()=>{};m.frustumCulled=false;m.castShadow=true;return m}
// Nah/leicht nach Entfernung (wie das alte Geweih im Spiel, HT.NAH), ?leicht=1 erzwingt die leichte Fassung
const NUR_LEICHT=Q.get('leicht')==='1',_w=V3(0,0,0),_c=V3(0,0,0);
function lod(m,s){m.onBeforeRender=(r,sc,camr)=>{const d=m.getWorldPosition(_w).distanceTo(camr.getWorldPosition(_c))*(camr.isPerspectiveCamera?camr.fov/60:1),l=NUR_LEICHT||d>=HT.NAH;
  const g=l?s.leicht:s.nah,mt=l?MAT_LEICHT:s.mat;if(m.geometry!==g)m.geometry=g;if(m.material!==mt)m.material=mt}}
// Lage der Rosen (je Seite): Ort auf dem Rosenstock, Drehung. Gilt für den Hirsch und für die Vorschau.
let KOPF=null;   // {w, T (Haut), ped:[{b0, uv}], hautY}
function kopfVorbereiten(a){if(KOPF)return KOPF;const w=kopfRaum(a),ped=HT.pedicles(a.glb.root,a.glb.head);
  const P=[1,0].map(i=>ped.p[i].clone());   // Seite 0 = +x, Seite 1 = −x
  const T=hautDreiecke(a,w,P,16),hY=P.map(b=>hautNormale(T,b,V3(0,1,0),3).Y);
  // Hautnormale beider Seiten mitteln (gespiegelt), damit die Stangen gleich stehen
  const m=hY[0].clone().add(V3(-hY[1].x,hY[1].y,hY[1].z)).normalize();
  const mitte=P[0].clone().add(P[1]).multiplyScalar(.5);
  KOPF={w,T,P,uv:[ped.uv[1],ped.uv[0]],hautY:[m,V3(-m.x,m.y,m.z)],mitte,netz:kopfNetz(a,w,mitte.clone().add(V3(0,-10,16)),36)};return KOPF}
function lage(S,k){const K=KOPF,s=S.seiten[k],sv=k===0?1:-1,q=drehung(s.aeste,sv,K.hautY[k]),Y=V3(0,1,0).applyQuaternion(q);
  const b=rosenOrt(K.T,K.P[k],Y,s.rose).addScaledVector(Y,-SINK);return {q,Y,b,X:V3(1,0,0).applyQuaternion(q),Z:V3(0,0,1).applyQuaternion(q)}}
function scanTeil(a){if(a.rwN&&a.rwN.S===AKT)return a.rwN;if(a.rwN){a.rwN.g.parent.remove(a.rwN.g);a.rwN.kr.forEach(m=>m.geometry.dispose())}
  const K=kopfVorbereiten(a),S=AKT,g=new THREE.Group(),meshes=[],kr=[],L=[];K.w.add(g);g.visible=NEU;
  for(let k=0;k<2;k++){const s=S.seiten[k],l=lage(S,k),m=new THREE.Mesh(s.nah,s.mat);m.position.copy(l.b);m.quaternion.copy(l.q);m.castShadow=true;m.frustumCulled=false;m.raycast=()=>{};lod(m,s);g.add(m);meshes.push(m);
    const c=kragen(l.b,l.X,l.Y,l.Z,s.rose,K.T,K.uv[k]);g.add(c);kr.push(c);L.push(l)}
  const ang=(u,v)=>+(Math.acos(Math.min(1,u.dot(v)))*180/Math.PI).toFixed(1);
  return a.rwN={S,g,meshes,kr,lagen:L,zurHaut:L.map((l,k)=>ang(l.Y,K.hautY[k])),nHaut:K.T.length}}
function vorherTeil(a){const S=AKT,z=STUFEN.find(s=>s.id===S.id),key=z.ht+'|'+S.seed+'|'+S.st;if(a.rwV&&a.rwV.key===key)return a.rwV;
  if(a.rwV){a.rwV.w.parent.remove(a.rwV.w);a.rwV.w.traverse(o=>{if(o.isMesh&&o.geometry)o.geometry.dispose()})}
  const T=HT.make(z.ht,S.seed,S.st),w=HT.onHead(a.glb.root,a.glb.head,T.S,{tint:(GLB_VAR.hirsch&&GLB_VAR.hirsch.tint)||[1.22,.86,.66],full:true});w.visible=!NEU;
  const ms=[];w.traverse(o=>{if(o.isMesh)ms.push(o)});return a.rwV={key,T,w,meshes:ms}}
function anzeigen(){if(!A)return;const V=vorherTeil(A),N=scanTeil(A);V.w.visible=!NEU;N.g.visible=NEU;
  $g('bVN').classList.toggle('on',NEU);$g('bVN').textContent=NEU?'Nachher (Scan)':'Vorher (bisher)';
  const I=AKT.info;$g('hinweis').textContent=NEU?I.name+' ('+I.enden[0]+' + '+I.enden[1]+' Enden) · '+I.staerke+' · '+I.alter+' · '+I.laenge[0]+'/'+I.laenge[1]+' cm · Scan: '+I.quelle
    :'Vorher (bisheriges Geweih): '+V.T.name+' · '+I.staerke;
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
function gehoernPunkte(stride){const P=[];A.g.updateMatrixWorld(true);const ms=NEU?scanTeil(A).meshes:vorherTeil(A).meshes;
  for(const m of ms){m.updateWorldMatrix(true,false);const pa=m.geometry.attributes.position;for(let i=0;i<pa.count;i+=stride||7)P.push(new THREE.Vector3().fromBufferAttribute(pa,i).applyMatrix4(m.matrixWorld))}return P}
function kopfPunkte(){const K=KOPF,P=[],pa=K.netz.geometry.attributes.position;K.w.updateWorldMatrix(true,false);for(let i=0;i<pa.count;i+=5)P.push(new THREE.Vector3().fromBufferAttribute(pa,i).applyMatrix4(K.w.matrixWorld));return P.concat(gehoernPunkte(5))}
function kameraGanz(halten){const P=koerperPunkte().concat(gehoernPunkte(9));const b=new THREE.Box3().setFromPoints(P),sz=new THREE.Vector3();b.getSize(sz);RAD=Math.max(.5,Math.max(sz.x,sz.y,sz.z)*.62);
  if(!halten){cv.pitch=.12;cv.yaw=.75}cv.nah=false;einpassen(P);sun.shadow.camera.left=sun.shadow.camera.bottom=-RAD*2;sun.shadow.camera.right=sun.shadow.camera.top=RAD*2;sun.shadow.camera.updateProjectionMatrix();licht()}
function kopfNah(on,halten){cv.nah=on;$g('bKopf').classList.toggle('on',on);if(!A)return;
  if(on){if(!halten){cv.pitch=.12;cv.yaw=1.15}einpassen(kopfPunkte())}else kameraGanz(halten);neu()}
const ANS={vorn:[0,.08],seite:[Math.PI/2,.05],schraeg:[.75,.18],oben:[0,1.4]};
// Rose nah: Blick schräg von vorn-außen auf die Rose der +x-Seite
function welt(p){KOPF.w.updateWorldMatrix(true,false);return p.clone().applyMatrix4(KOPF.w.matrixWorld)}
function ansicht(name){if(name==='rose'){A.g.updateMatrixWorld(true);let p,q;
    if(NEU){const L=scanTeil(A).lagen;p=welt(L[0].b.clone().addScaledVector(L[0].Y,.5));q=welt(L[1].b)}
    else{p=welt(KOPF.P[0]);q=welt(KOPF.P[1])}
    const out=p.clone().sub(q).setY(0).normalize(),fw=welt(V3(0,0,10)).sub(welt(V3(0,0,0))).setY(0).normalize(),dir=out.add(fw.multiplyScalar(.45)).normalize();
    cv.tgt.copy(p);cv.dist=.3;cv.yaw=Math.atan2(dir.x,dir.z);cv.pitch=.3;cv.nah=false;$g('bKopf').classList.remove('on');neu();return}
  const [y,p]=ANS[name];cv.yaw=y;cv.pitch=p;if(cv.nah)kopfNah(true,true);else kameraGanz(true);neu()}
document.querySelectorAll('#ansichten button').forEach(b=>b.onclick=()=>ansicht(b.dataset.a));
$g('bVN').onclick=()=>{NEU=!NEU;anzeigen();if(cv.nah)kopfNah(true,true)};
$g('bKopf').onclick=()=>kopfNah(!cv.nah);

// ---------- Aktuelles Stück, Übersicht „Alle Stücke“ ----------
// Jede Zelle (Stufe × Stärke) hat einen eigenen Seed; „Neue Varianz“ würfelt alle neu. Vorschaubilder einmal gerendert (Kopf + Geweih) → flüssig auf dem iPad.
let AKT=null,AKT_Z={id:'zwoelfer',st:.5};const SEEDS={};let SEED_RUNDE=+(Q.get('seed')||1);
function zellSeed(id,st){const k=id+'|'+st;if(SEEDS[k]==null){let h=(SEED_RUNDE*2654435761)>>>0;for(const ch of k)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;SEEDS[k]=h>>>0}return SEEDS[k]}
function setzeStueck(id,st){if(AKT){const alt=AKT;setTimeout(()=>{if(alt!==AKT)freigeben(alt)},0)}AKT_Z={id,st};AKT=stueck(id,st,zellSeed(id,st))}
const VS=new THREE.Scene();VS.background=new THREE.Color(0x4f4b47);VS.add(new THREE.HemisphereLight(0xffffff,0x6e6a66,.95));
{const l=new THREE.DirectionalLight(0xfff4ea,1.05);l.position.set(-30,60,45);VS.add(l);const l2=new THREE.DirectionalLight(0xdfe6ff,.35);l2.position.set(40,10,-30);VS.add(l2)}
const VC=new THREE.PerspectiveCamera(26,4/3,1,2000),VGR=new THREE.Group();VS.add(VGR);
function vorschauSetzen(S){VGR.clear();VGR.add(KOPF.netz);for(let k=0;k<2;k++){const s=S.seiten[k],l=lage(S,k),m=new THREE.Mesh(s.nah,s.mat);m.position.copy(l.b);m.quaternion.copy(l.q);VGR.add(m)}}
// Bildausschnitt je Zeile (cm, Höhe über der Rose): in einer Zeile gleich → schwach/mittel/stark vergleichbar
const VHOCH={spiesser:52,sechser:78,achter:92,zehner:100,zwoelfer:112,vierzehner:118,sechzehn:126,alt:100};
function vorschauKamera(asp,id){const H=VHOCH[id]||110,yaw=.62,pit=.16,m=KOPF.mitte,t=V3(m.x,m.y+H*.3-8,m.z-H*.08+6),d=H*2.25+40;VC.aspect=asp;VC.updateProjectionMatrix();
  VC.position.set(t.x+Math.sin(yaw)*Math.cos(pit)*d,t.y+Math.sin(pit)*d,t.z+Math.cos(yaw)*Math.cos(pit)*d);VC.lookAt(t)}
let RT=null;
function vorschauBild(S,cvs){const w=cvs.width,h=cvs.height;if(!RT||RT.width!==w||RT.height!==h){if(RT)RT.dispose();RT=new THREE.WebGLRenderTarget(w,h)}
  vorschauSetzen(S);vorschauKamera(w/h,S.id);const sm=renderer.shadowMap.enabled;renderer.shadowMap.enabled=false;renderer.setRenderTarget(RT);renderer.setClearColor(0x4f4b47);renderer.clear();renderer.render(VS,VC);
  const buf=new Uint8Array(w*h*4);renderer.readRenderTargetPixels(RT,0,0,w,h,buf);renderer.setRenderTarget(null);renderer.shadowMap.enabled=sm;
  const c=cvs.getContext('2d'),im=c.createImageData(w,h);for(let y=0;y<h;y++)im.data.set(buf.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);c.putImageData(im,0,0);VGR.clear()}
const UE={offen:false,fertig:false,zellen:[]};
function uebersichtBauen(){const gi=$g('gitter');gi.innerHTML='';UE.zellen=[];
  const kopf=document.createElement('div');kopf.className='zeile kopf';kopf.innerHTML='<div></div>'+STAERKEN.map(s=>'<div class="sp">'+s.id+'</div>').join('');gi.appendChild(kopf);
  for(const z of STUFEN){const row=document.createElement('div');row.className='zeile';
    const lab=document.createElement('div');lab.className='name';lab.innerHTML='<b>'+z.name+'</b><br>'+z.alter;row.appendChild(lab);
    for(const s of STAERKEN){const c=document.createElement('div');c.className='zelle';const cvs=document.createElement('canvas'),t=document.createElement('div');t.className='t';c.appendChild(cvs);c.appendChild(t);row.appendChild(c);
      c.onclick=()=>{setzeStueck(z.id,s.st);alleZeigen(false);anzeigen();if(cv.nah)kopfNah(true,true);else kameraGanz(true)};
      UE.zellen.push({id:z.id,st:s.st,cv:cvs,t,el:c})}
    gi.appendChild(row)}}
let UE_LAUF=0;
async function uebersichtMalen(){const lauf=++UE_LAUF;UE.fertig=false;const dpr=Math.min(devicePixelRatio||1,2);
  for(const Z of UE.zellen){if(lauf!==UE_LAUF)return;const r=Z.cv.getBoundingClientRect(),w=Math.max(120,Math.round(r.width*dpr)),h=Math.round(w*.75);if(Z.cv.width!==w){Z.cv.width=w;Z.cv.height=h}
    const S=stueck(Z.id,Z.st,zellSeed(Z.id,Z.st));vorschauBild(S,Z.cv);freigeben(S);const I=S.info;
    Z.info=I;Z.t.innerHTML='<b>'+I.name+'</b><br>'+I.enden[0]+' + '+I.enden[1]+' Enden · '+I.staerke+' · '+Math.round((I.laenge[0]+I.laenge[1])/2)+' cm<br>Scan: '+I.quelle+'<br>Alter: '+I.alter;
    await new Promise(r=>setTimeout(r,0))}
  if(lauf===UE_LAUF)UE.fertig=true}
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
  try{await laden()}catch(e){$g('load').textContent='Die Modelle konnten nicht geladen werden: '+e.message;RWS.fehler=e.message;return}
  const s0=STUFEN.find(z=>z.id===Q.get('stueck'))?Q.get('stueck'):'zwoelfer',st0=Q.get('st')!=null?+Q.get('st'):.5;
  hirschBauen();kopfVorbereiten(A);setzeStueck(s0,st0);anzeigen();resize();kameraGanz();
  if(Q.get('nah')==='1')kopfNah(true);
  $g('load').style.display='none';frame();RWS.bereit=true;if(Q.get('alle')==='1')alleZeigen(true)})();
return {get A(){return A},get NEU(){return NEU},get KOPF(){return KOPF},cv,DATEN,STUFEN,STAERKEN,UE,get AKT(){return AKT},werte,stueck,alleZeigen,varianz,ansicht,kopfNah,anzeigen,
  scanTeil:()=>A&&scanTeil(A),vorherTeil:()=>A&&vorherTeil(A),
  zeige(id,st,seed){if(seed!=null){SEEDS[id+'|'+st]=seed>>>0}setzeStueck(id,st);alleZeigen(false);anzeigen();if(cv.nah)kopfNah(true,true);else kameraGanz(true)},
  // Nahbild einer Stelle der Stange (Netz-Raum, cm, vor dem Umformen; Länge wird mitgerechnet): Seite 0/1, Blick von außen-vorn (+yaw, pitch)
  nahPunkt(seite,p,dist,yawPlus,pitch){const N=scanTeil(A),m=N.meshes[seite],o=AKT.o,kL=o.kL*o.seiten[seite].kL,kG=AKT.seiten[seite].kG,q=V3(p[0],p[1]+(kL-1)*Gy(p[1]),p[2]).multiplyScalar(kG);
    A.g.updateMatrixWorld(true);m.updateWorldMatrix(true,false);const w=q.applyMatrix4(m.matrixWorld),X=new THREE.Vector3().setFromMatrixColumn(m.matrixWorld,0).normalize().multiplyScalar(seite?-1:1),Z=new THREE.Vector3().setFromMatrixColumn(m.matrixWorld,2).normalize();
    const dir=X.clone().add(Z.multiplyScalar(.6)).setY(0).normalize();cv.tgt.copy(w);cv.dist=dist||.2;cv.yaw=Math.atan2(dir.x,dir.z)+(yawPlus||0);cv.pitch=pitch!=null?pitch:.25;cv.nah=false;$g('bKopf').classList.remove('on');neu();return w.toArray()},
  vorherNachher(n){if(n!==NEU)$g('bVN').click()},zeichneJetzt(){zeichne()},bereit:false,fehler:null};
})();
