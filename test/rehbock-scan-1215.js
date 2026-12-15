'use strict';
// ===================== Treeline – Prüfseite „Rehbock-Gehörn aus Scan“ (nur Testordner, 15.12.2026) =====================
// Ein Rehbock (Sechser, gefegt) mit einem Gehörn aus echten 3D-Scans (models/trophaeen/rehbock_scan.*), daneben „Vorher“ = bisheriges Gehörn (rehbock-stufen.js).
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

// ---------- Scan-Gehörn laden (Format TLR1, siehe werkzeuge/rehbock_scan/export_lauf.py) ----------
// Kopf: 'TLR1', Anzahl Netze, 0. Je Netz: Punkte, Dreiecke, Rosenradius (cm); dann Ort int16 (·1/300 cm), Normale int8 (·1/127), UV uint16 (·1/65535), Index uint16.
// Netz 0 = rechte Stange (x > 0), Netz 1 = linke. Ursprung = Mitte der Rosenunterseite, y = Rosenachse (Stange hoch), z = nach vorn, Maße in cm.
const SCAN={ok:false,geo:[],rose:[],mat:null};
function tlr1(buf){const dv=new DataView(buf);if(String.fromCharCode(dv.getUint8(0),dv.getUint8(1),dv.getUint8(2),dv.getUint8(3))!=='TLR1')throw new Error('TLR1');
  const n=dv.getUint32(4,true);let o=12;const out=[];
  for(let m=0;m<n;m++){const nV=dv.getUint32(o,true),nT=dv.getUint32(o+4,true),rose=dv.getFloat32(o+8,true);o+=12;
    const pos=new Float32Array(nV*3),nrm=new Float32Array(nV*3),uv=new Float32Array(nV*2);
    for(let i=0;i<nV*3;i++)pos[i]=dv.getInt16(o+i*2,true)/300;o+=nV*6;
    for(let i=0;i<nV*3;i++)nrm[i]=dv.getInt8(o+i)/127;o+=nV*3;if((nV*3)%2)o++;
    for(let i=0;i<nV*2;i++)uv[i]=dv.getUint16(o+i*2,true)/65535;o+=nV*4;
    const idx=new Uint16Array(nT*3);for(let i=0;i<nT*3;i++)idx[i]=dv.getUint16(o+i*2,true);o+=nT*6;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nrm,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(new THREE.BufferAttribute(idx,1));
    g.computeBoundingBox();g.computeBoundingSphere();out.push({g,rose,nV,nT})}
  return out}
async function scanLaden(){
  const T=u=>new Promise((res,rej)=>new THREE.TextureLoader().load(u,res,undefined,()=>rej(new Error(u))));
  const [buf,farbe,nor]=await Promise.all([fetch('test/models/trophaeen/rehbock_scan.bin').then(r=>{if(!r.ok)throw new Error('rehbock_scan.bin');return r.arrayBuffer()}),T('test/models/trophaeen/rehbock_scan_farbe.jpg'),T('test/models/trophaeen/rehbock_scan_normal.jpg')]);
  for(const t of [farbe,nor]){t.flipY=false;t.encoding=THREE.LinearEncoding;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=4}   // Farben liegen schon im Farbraum des Spiels
  const L=tlr1(buf);SCAN.geo=L.map(x=>x.g);SCAN.rose=L.map(x=>x.rose);SCAN.tris=L.map(x=>x.nT);
  SCAN.mat=new THREE.MeshStandardMaterial({map:farbe,normalMap:nor,normalScale:new THREE.Vector2(1,1),roughness:.62,metalness:0});SCAN.bytes=buf.byteLength;SCAN.ok=true}

// ---------- Nur Rehbock laden (statt loadGLBAssets: kein Schwarzwild, Fuchs, Pflanzen, Wald) ----------
async function laden(){
  $g('load').textContent='Rehbock wird geladen…';
  GLBA.deer=await parseGLB('deer.glb.b64.txt');
  GLBA.reh=await fetch('models/reh.json').then(r=>{if(!r.ok)throw new Error('reh.json');return r.json()});prepareRoe();
  GLBA.deer.scene.traverse(o=>{if(o.isMesh){const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)if(m.map){m.map.encoding=THREE.LinearEncoding;m.needsUpdate=true}}});
  GLBA.ready=true;
  $g('load').textContent='Gehörn wird geladen…';await scanLaden()}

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
const KR_RING=[[.9,.12,0],[1,0,0],[1.2,0,.14],[1.5,0,.55],[1.9,0,.95],[2.1,0,1]],KR_SEG=40,KR_HOCH=5;
function kragen(w,b,X,Y,Z,r,T){const nR=KR_RING.length,pos=new Float32Array(nR*KR_SEG*3),idx=[],p=new THREE.Vector3(),d=Y.clone().negate();
  for(let k=0;k<nR;k++)for(let j=0;j<KR_SEG;j++){const th=j/KR_SEG*Math.PI*2,rho=KR_RING[k][0]*r,t=KR_RING[k][2];p.copy(b).addScaledVector(X,Math.cos(th)*rho).addScaledVector(Z,Math.sin(th)*rho);
    let h=KR_RING[k][1];if(t>0){const o=p.clone().addScaledVector(Y,KR_HOCH),hit=strahl(T,o,d);const hs=hit<1e8?KR_HOCH-hit:h;h=Math.max(-4,Math.min(1,hs-.3));h=h*t}   // Haut-Höhe über der Rosenebene; t = Anteil des Weges von der Rose zur Haut
    p.addScaledVector(Y,h);pos.set([p.x,p.y,p.z],(k*KR_SEG+j)*3)}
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
function scanTeil(a){if(a.rsN)return a.rsN;const G=vorherTeil(a).G,w=kopfRaum(a),meshes=[],Z=new THREE.Vector3(0,0,1);
  const T=hautDreiecke(a,w,G.sockel.map(S=>S.b),12),spiegel=v=>new THREE.Vector3(-v.x,v.y,v.z);
  // Die alten Rosenstöcke stehen ~2 cm versetzt (vorn/hinten): hier beide Rosen auf gleiche Höhe nach vorn/hinten und gleichen Abstand zur Mitte setzen
  const mx=G.sockel.reduce((s,q)=>s+Math.abs(q.b.x),0)/2,mz=G.sockel.reduce((s,q)=>s+q.b.z,0)/2,my=G.sockel.reduce((s,q)=>s+q.b.y,0)/2;
  const F=G.sockel.map(S=>{const bs=new THREE.Vector3(S.b.x>0?mx:-mx,my,mz),r=SCAN.rose[S.b.x>0?0:1];return {S,bs,si:S.b.x>0?0:1,r,...hautNormale(T,bs,S.ax,r)}});
  const fr=F.find(q=>q.S.b.x>0),fl=F.find(q=>q.S.b.x<=0),mid=fr.Y.clone().add(spiegel(fl.Y)).normalize(),alt=F.map(q=>q.S.ax.clone().normalize());
  const alAlt=spiegel(alt[F.indexOf(fl)]).add(alt[F.indexOf(fr)]).normalize();   // gemeinsame alte Achse (rechte Seite)
  F.forEach((q,i)=>{const ziel=(q===fr?mid:spiegel(mid)),a0=(q===fr?alAlt:spiegel(alAlt));q.Yf=a0.clone().lerp(ziel,TILT).normalize();q.b=rosenOrt(T,q.bs,q.Yf,q.r).addScaledVector(q.Yf,-SINK)});
  F.forEach(q=>{const B=basis(q.Yf,Z),m=new THREE.Mesh(SCAN.geo[q.si],SCAN.mat);m.position.copy(q.b);m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(B.X,B.Y,B.Zz));m.castShadow=true;m.frustumCulled=false;m.raycast=()=>{};w.add(m);
    kragen(w,q.b,B.X,B.Y,B.Zz,q.r,T);meshes.push(m)});
  const ang=(u,v)=>+(Math.acos(Math.min(1,u.dot(v)))*180/Math.PI).toFixed(1);
  return a.rsN={w,meshes,nHaut:T.length,ok:F.map(q=>q.ok),achsen:F.map(q=>[q.Yf.x,q.Yf.y,q.Yf.z].map(v=>+v.toFixed(3))),fit:F.map(q=>[q.Y.x,q.Y.y,q.Y.z].map(v=>+v.toFixed(3))),
    winkelSpiegel:ang(fr.Yf,spiegel(fl.Yf)),winkelFitSpiegel:ang(fr.Y,spiegel(fl.Y)),winkelAltSpiegel:ang(alt[F.indexOf(fr)],spiegel(alt[F.indexOf(fl)])),zurAlten:F.map(q=>ang(q.Yf,q.S.ax.clone().normalize())),zurHaut:F.map(q=>ang(q.Yf,q.Y))}}
function roeAlt(a,on){const hd=a.glb&&a.glb.head;if(!hd)return;const am=a.gwRB?a.gwRB.am:hd.children.find(o=>o.isMesh&&GLBA.roeAnt&&o.geometry===GLBA.roeAnt);if(am)am.visible=on}
function anzeigen(){if(!A)return;const V=vorherTeil(A),N=scanTeil(A);roeAlt(A,false);
  // Der alte Rosenstock-Kegel gehört zum alten Gehörn (Kopf-Raum V.w), der neue zum Scan-Gehörn (N.w): jeweils nur eines sichtbar
  V.w.visible=!NEU;N.w.visible=NEU;
  $g('bVN').classList.toggle('on',NEU);$g('bVN').textContent=NEU?'Nachher (Scan)':'Vorher (bisher)';
  $g('hinweis').textContent='Rehbock · Sechser · gefegt (Juli) · '+(NEU?'Gehörn aus Scan':'bisheriges Gehörn');
  history.replaceState(null,'','?'+(NEU?'':'vorher=1'));neu()}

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

// ---------- Zeichnen ----------
function resize(){const W=innerWidth,H=innerHeight;renderer.setSize(W,H);cam.aspect=W/H;cam.updateProjectionMatrix()}
function zeichne(){const W=innerWidth,H=innerHeight;renderer.setViewport(0,0,W,H);renderer.setClearColor(0x5c5a57);renderer.clear();kamera(cam,W/H);renderer.render(scene,cam)}
function frame(){requestAnimationFrame(frame);if(!dirty)return;dirty=false;zeichne()}
addEventListener('resize',()=>{resize();neu()});

// Start
(async()=>{
  try{await laden()}catch(e){$g('load').textContent='Die Modelle konnten nicht geladen werden: '+e.message;RS.fehler=e.message;return}
  bockBauen();anzeigen();resize();kameraGanz();
  if(Q.get('nah')==='1')kopfNah(true);
  $g('load').style.display='none';frame();RS.bereit=true})();
return {dbg(){const P=koerperPunkte().concat(gehoernPunkte(9)),b=new THREE.Box3().setFromPoints(P);kamera(cam,innerWidth/innerHeight);cam.updateMatrixWorld();const q=new THREE.Vector3(),pr=P.slice(0,5).map(e=>q.copy(e).project(cam).toArray());return {pr,cp:cam.position.toArray(),mw:cam.matrixWorld.elements.slice(12,15),n:P.length,min:b.min.toArray(),max:b.max.toArray(),fr:freiRaum(),dist:cv.dist,tgt:cv.tgt.toArray()}},get A(){return A},get NEU(){return NEU},cv,SCAN,vorherTeil:()=>A&&vorherTeil(A),scanTeil:()=>A&&scanTeil(A),ansicht,kopfNah,anzeigen,
  vorherNachher(n){if(n!==NEU)$g('bVN').click()},zeichneJetzt(){zeichne()},bereit:false,fehler:null};
})();
