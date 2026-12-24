'use strict';
// ===================== Rehbock-Gehörn aus echten 3D-Scans (Release 12/2026) =====================
// Spießer, Vorder-/Hintergabler, drei Sechser-Varianten, Achter, alter (zurückgesetzter) Bock aus vier Scans (models/trophaeen/rehbock_stufen/rb_*, Bau: werkzeuge/rehbock_scan/).
// Stufe, Stärke, Alter und CIC kommen aus rehbockstufen.js (RBS.bock: Alter + Stärke + Erbanlage + Seed); hier entsteht nur das Aussehen:
// Umformen derselben Netze (Länge, Dicke, Perlung, Auslage, Sprosslängen, stumpfe Enden) je Stärke und Seed. Gleicher Seed = gleiches Stück von Jahr zu Jahr.
// Nah volle Fassung (7.000–15.000 Dreiecke beide Stangen), ab 22 m leichte Fassung (Punkte zusammengefasst, wie beim Rothirsch). Hautkragen schließt Rose und Kopfhaut.
// Lizenzen: werkzeuge/rehbock_scan/QUELLEN.md und Liste „Lizenzen“ im Spiel (login.js). Neuer globaler Name: RSC.
const RSC=(()=>{
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const SCAN={ok:false};
const SINK=.1;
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
  const T=u=>new Promise((res,rej)=>new THREE.TextureLoader().load(u,res,undefined,()=>rej(new Error(u))));const B='models/trophaeen/rehbock_stufen/';
  await Promise.all(STUECKE.filter(s=>s.datei).map(async s=>{
    const [buf,farbe,nor]=await Promise.all([fetch(B+s.datei+'.bin').then(r=>{if(!r.ok)throw new Error(s.datei+'.bin');return r.arrayBuffer()}),T(B+s.datei+'_farbe.jpg'),T(B+s.datei+'_normal.jpg')]);
    for(const t of [farbe,nor]){t.flipY=false;t.encoding=THREE.LinearEncoding;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=4}
    DATEN[s.id]={seiten:tlr2(buf),farbe,nor,bytes:buf.byteLength,mats:{}}}));SCAN.ok=true}
function material(id,perl){const D=DATEN[id],k=Math.round(perl*20)/20;if(!D.mats[k])D.mats[k]=new THREE.MeshStandardMaterial({map:D.farbe,normalMap:D.nor,normalScale:new THREE.Vector2(k,k),roughness:.62,metalness:0});return D.mats[k]}

// Stück wählen (Regeln aus rehbock-stufen.js: RBS.stufe = Alter + Stärke + Erbanlage + Seed): welches Scan-Modell, welche Stärke, welche Varianz.
// Sechser: per Seed einer der drei echten Sechser. Alter Bock (zurückgesetzt, ab 6 Jahren): ein Sechser, kürzer, dünner, stumpfer.

function sechserVon(seed){const R=RBS.rng((seed^0x51ed270b)>>>0);R();return SECHSER[Math.floor(R()*3)%3]}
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

function kopfRaum(a){const w=new THREE.Group();w.position.set(0,9,RBS.Z0);
  w.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(1,0,0),new THREE.Vector3(0,0,-1),new THREE.Vector3(0,1,0)));w.scale.setScalar(1/a.s);a.glb.head.add(w);return w}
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
// Nur die Dreiecke, die ein Strahl im Abstand bis rho um die Achse (b, Y) überhaupt treffen kann (gleiches Ergebnis, viel weniger Rechnen)
function nahe(T,b,Y,rho){const L=[];for(const q of T){const cx=(q[0]+q[3]+q[6])/3,cy=(q[1]+q[4]+q[7])/3,cz=(q[2]+q[5]+q[8])/3;
    if(q.um===undefined)q.um=Math.max(Math.hypot(q[0]-cx,q[1]-cy,q[2]-cz),Math.hypot(q[3]-cx,q[4]-cy,q[5]-cz),Math.hypot(q[6]-cx,q[7]-cy,q[8]-cz));
    const x=cx-b.x,y=cy-b.y,z=cz-b.z,t=x*Y.x+y*Y.y+z*Y.z,m=rho+q.um+.05;if(x*x+y*y+z*z-t*t<=m*m)L.push(q)}return L}
const KR_RING=[[.9,.12,0],[1,0,0],[1.12,0,.45],[1.3,0,.8],[1.55,0,1],[1.85,0,1]],KR_SEG=40,KR_HOCH=5;
// Kragen: von der Rose rasch auf die Haut (0,3 cm darunter), dann auf der Haut auslaufen. Fehlt ein Treffer (Lücke), zählt der Mittelwert der Nachbarn – nie eine waagrechte Platte.
function kragen(w,b,X,Y,Z,r,T,mat){const nR=KR_RING.length,pos=new Float32Array(nR*KR_SEG*3),idx=[],p=new THREE.Vector3(),d=Y.clone().negate(),TN=nahe(T,b,Y,r+.9*Math.min(r,1.5));
  for(let k=0;k<nR;k++){const t=KR_RING[k][2],H=[];
    for(let j=0;j<KR_SEG;j++){const th=j/KR_SEG*Math.PI*2,rho=r+(KR_RING[k][0]-1)*Math.min(r,1.5);p.copy(b).addScaledVector(X,Math.cos(th)*rho).addScaledVector(Z,Math.sin(th)*rho);
      let h=null;if(t>0){const hit=strahl(TN,p.clone().addScaledVector(Y,KR_HOCH),d);if(hit<1e8)h=Math.max(-4,Math.min(1,KR_HOCH-hit-(k===nR-1?.6:.3)))}H.push(h)}
    const ok=H.filter(h=>h!=null);for(let j=0;j<KR_SEG;j++){if(H[j]!=null||!ok.length)continue;let s=0,c=0;for(let e=1;e<KR_SEG/2&&!c;e++)for(const jj of [j-e,j+e]){const v=H[(jj+KR_SEG)%KR_SEG];if(v!=null){s+=v;c++}}H[j]=c?s/c:0}
    for(let j=0;j<KR_SEG;j++){const th=j/KR_SEG*Math.PI*2,rho=r+(KR_RING[k][0]-1)*Math.min(r,1.5);p.copy(b).addScaledVector(X,Math.cos(th)*rho).addScaledVector(Z,Math.sin(th)*rho);
      p.addScaledVector(Y,t>0?(H[j]||0)*t:KR_RING[k][1]);pos.set([p.x,p.y,p.z],(k*KR_SEG+j)*3)}}
  for(let k=0;k<nR-1;k++)for(let j=0;j<KR_SEG;j++){const a=k*KR_SEG+j,b2=k*KR_SEG+(j+1)%KR_SEG,c=(k+1)*KR_SEG+j,d2=(k+1)*KR_SEG+(j+1)%KR_SEG;idx.push(a,c,b2,b2,c,d2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.raycast=()=>{};m.frustumCulled=false;w.add(m);return m}
// Rose auf die Haut legen: Haut-Höhen im Ring um die Rose (Strahlen von oben), Ebene eingepasst → Hautnormale.
// 1) Normale je Rose bis zur Ruhe einpassen (Ausreißer über 2 cm, z. B. Ohr oder Lücke, fallen weg).
// 2) Beide Seiten mitteln (links an der Mittelebene gespiegelt), damit die Stangen gleich geneigt stehen.
// 3) Nur einmal zwischen alter Achse (0) und Hautnormale (1) mischen: TILT. Danach Ort der Rose auf die mittlere Haut-Höhe setzen.
const TILT=.6;
function basis(Y0,Z){const Y=Y0.clone().normalize(),Zz=Z.clone().addScaledVector(Y,-Z.dot(Y)).normalize();return {Y,Zz,X:new THREE.Vector3().crossVectors(Y,Zz)}}
function ringHoehen(T,b,Y,r){const B=basis(Y,new THREE.Vector3(0,0,1)),N=16,rho=1.6*r,d=B.Y.clone().negate(),p=new THREE.Vector3(),H=[];
  const TN=nahe(T,b,B.Y,rho);
  for(let j=0;j<N;j++){const th=j/N*Math.PI*2;p.copy(b).addScaledVector(B.X,Math.cos(th)*rho).addScaledVector(B.Zz,Math.sin(th)*rho).addScaledVector(B.Y,KR_HOCH);const hit=strahl(TN,p,d);H.push(hit>1e8?null:KR_HOCH-hit)}
  const V=H.filter(h=>h!=null).sort((x,y)=>x-y),med=V.length?V[V.length>>1]:0;let c0=0,c1=0,c2=0,ok=0;   // Ausreißer (Ohr, Lücke): mehr als 1,6 cm neben dem Mittelwert
  H.forEach((h,j)=>{if(h==null||Math.abs(h-med)>1.6)return;const th=j/N*Math.PI*2;c0+=h;c1+=2*h*Math.cos(th);c2+=2*h*Math.sin(th);ok++});
  if(ok<N*.6)return null;
  // Ebene h ≈ c0 + c1·cos + c2·sin wurde mit allen 16 Winkeln gerechnet; bei weggelassenen Werten Mittel statt Null einsetzen
  const mean=c0/ok;c1=0;c2=0;H.forEach((h,j)=>{const th=j/N*Math.PI*2,v=(h==null||Math.abs(h-med)>1.6)?mean:h;c1+=2*v*Math.cos(th);c2+=2*v*Math.sin(th)});
  return {B,c0:mean,ok,g:B.X.clone().multiplyScalar(c1/N/rho).addScaledVector(B.Zz,c2/N/rho)}}   // h ≈ c0 + g·(Punkt − Mitte)
function hautNormale(T,b0,Y0,r){let b=b0.clone(),Y=Y0.clone().normalize(),ok=0;
  for(let it=0;it<5;it++){const R=ringHoehen(T,b,Y,r);if(!R)break;ok=R.ok;Y=R.B.Y.clone().sub(R.g).normalize();b.addScaledVector(R.B.Y,R.c0)}return {Y,ok}}
function rosenOrt(T,b0,Y,r){const b=b0.clone();for(let it=0;it<3;it++){const R=ringHoehen(T,b,Y,r);if(!R)break;b.addScaledVector(Y,R.c0)}return b}


// ---------- Stück aus RBS.bock: Datei, Stärke, Varianz ----------
let LOADP=null,FAIL=false;
function laden(){if(LOADP)return LOADP;LOADP=stueckeLaden().catch(e=>{FAIL=true;console.warn('Rehbock-Scan nicht geladen:',e&&e.message);return false}).then(()=>SCAN.ok);return LOADP}
function stueckAus(T){const seed=T.seed>>>0;let id=T.stufe===0?'spiesser':T.stufe===1?(T.typ==='vorder'?'vg':'hg'):T.stufe===3?'achter':sechserVon(seed);
  const alt=T.zurueck&&T.stufe>=2&&id!=='achter',D=DATEN[id],o=werte(T.staerke,seed,alt,T.rueck||.2);
  const seiten=D.seiten.map((S,k)=>({S,geo:geometrie(S,o,k===0?1:-1,o.seiten[k]),rose:S.rose,leicht:null}));
  return {id,alt,T,o,seiten,mat:material(id,clamp(o.perl,.4,1.8))}}
function freigeben(St){if(!St)return;for(const s of St.seiten){s.geo.dispose();if(s.leicht)s.leicht.dispose()}}

// ---------- Lage am Kopf: Rosenstöcke des Modell-Rehbocks (fest, aus dem alten Sechser-Gehörn gemessen, Kopf-Raum cm) ----------
const SOCKEL=[{b:[3.4968,0,-.5803],ax:[.214,.9598,-.1815]},{b:[-3.3318,0,1.5646],ax:[-.2591,.962,-.0866]}];   // [0] = rechts (+x), [1] = links
const _w=new THREE.Vector3(),_c=new THREE.Vector3();
// Nah/leicht nach Entfernung (wie beim Rothirsch, HT.NAH), die leichte Fassung entsteht erst beim ersten weiten Blick
function lod(m,s){m.onBeforeRender=(r,sc,camr)=>{if(m.userData.gwFix)return;const d=m.getWorldPosition(_w).distanceTo(camr.getWorldPosition(_c))*(camr.isPerspectiveCamera?camr.fov/60:1);
  if(d>=HT.NAH){if(!s.leicht)s.leicht=HT.light(s.geo,.42);if(m.geometry!==s.leicht)m.geometry=s.leicht}else if(m.geometry!==s.geo)m.geometry=s.geo}}
function hautMat(a){let m=null;a.glb.root.traverse(o=>{if(o.isSkinnedMesh&&!m)m=o.material});return m||{}}
const KRAGEN_SOMMER=[.36,.24,.165],KRAGEN_WINTER=[.34,.30,.26];
function kragenFarbe(m,winter){const w=winter||0;m.color.setRGB(KRAGEN_SOMMER[0]+(KRAGEN_WINTER[0]-KRAGEN_SOMMER[0])*w,KRAGEN_SOMMER[1]+(KRAGEN_WINTER[1]-KRAGEN_SOMMER[1])*w,KRAGEN_SOMMER[2]+(KRAGEN_WINTER[2]-KRAGEN_SOMMER[2])*w)}
// Die Haut am Kopf ist bei jedem Rehbock dieselbe (Kopf-Raum): nur beim ersten ausmessen
let HAUT0=null;
function hautMass(a,w,b0){if(!HAUT0)HAUT0={s:a.s,T:hautDreiecke(a,w,b0,12)};const f=a.s/HAUT0.s;   // der Kopf-Raum ist in cm: die Haut wächst mit der Größe des Stücks
  return Math.abs(f-1)<.001?HAUT0.T:HAUT0.T.map(q=>q.map(v=>v*f))}
// Gehörn an den Kopf eines Rehbocks setzen. Rückgabe {w, St, meshes, kr, teile, km} oder null
function anbringen(a,T){if(!SCAN.ok||!a||!a.glb||!a.glb.head)return null;const St=stueckAus(T),w=kopfRaum(a),meshes=[],kr=[],teile=[],Z=new THREE.Vector3(0,0,1),V=(x,y,z)=>new THREE.Vector3(x,y,z);w.name='rscGeweih';
  const km=new THREE.MeshStandardMaterial({roughness:1,metalness:0,side:THREE.DoubleSide});kragenFarbe(km,0);
  const b0=SOCKEL.map(S=>V(...S.b)),ax0=SOCKEL.map(S=>V(...S.ax).normalize()),T0=hautMass(a,w,b0),spiegel=v=>V(-v.x,v.y,v.z);
  // beide Rosen auf gleiche Höhe nach vorn/hinten und gleichen Abstand zur Mitte setzen
  const mx=(Math.abs(b0[0].x)+Math.abs(b0[1].x))/2,mz=(b0[0].z+b0[1].z)/2,my=(b0[0].y+b0[1].y)/2;
  const F=[0,1].map(k=>{const bs=V(k===0?mx:-mx,my,mz),r=St.seiten[k].rose;return {k,bs,r,...hautNormale(T0,bs,ax0[k],r)}});
  const fr=F[0],fl=F[1],mid=fr.Y.clone().add(spiegel(fl.Y)).normalize(),alAlt=spiegel(ax0[1]).add(ax0[0]).normalize();
  F.forEach(q=>{const ziel=q.k===0?mid:spiegel(mid),a0=q.k===0?alAlt:spiegel(alAlt);q.Yf=a0.clone().lerp(ziel,TILT).normalize();q.b=rosenOrt(T0,q.bs,q.Yf,q.r).addScaledVector(q.Yf,-SINK)});
  F.forEach(q=>{const s=St.seiten[q.k],B=basis(q.Yf,Z),m=new THREE.Mesh(s.geo,St.mat);m.position.copy(q.b);m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(B.X,B.Y,B.Zz));
    m.castShadow=true;m.frustumCulled=false;m.raycast=()=>{};lod(m,s);w.add(m);meshes.push(m);kr.push(kragen(w,q.b,B.X,B.Y,B.Zz,q.r,T0,km));
    s.geo.computeBoundingBox();const y0=s.geo.boundingBox.min.y;
    teile.push({kk:'rehbock',mesh:m,geo:s.geo,matOrig:St.mat,seed:(i,x,y,z)=>{const v=y-y0;return v<.35?v:-1},axis:()=>[0,1,0]})});
  return {w,St,meshes,kr,teile,km}}
// Beide Stangen im Kopf-Raum (cm) wie am lebenden Kopf (SOCKEL, gemittelte Achse, TILT), nur ohne Haut: Grundlage der Trophäe. Sitz = Rose (Mitte, Achse).
function paar(T){const St=stueckAus(T),g=new THREE.Group(),V=(x,y,z)=>new THREE.Vector3(x,y,z),Z=V(0,0,1),sitz=[];
  const b0=SOCKEL.map(S=>V(...S.b)),ax0=SOCKEL.map(S=>V(...S.ax).normalize());
  const mx=(Math.abs(b0[0].x)+Math.abs(b0[1].x))/2,mz=(b0[0].z+b0[1].z)/2,my=(b0[0].y+b0[1].y)/2,mid=ax0[0].clone().add(V(-ax0[1].x,ax0[1].y,ax0[1].z)).normalize();
  for(let k=0;k<2;k++){const Y=k===0?mid.clone():V(-mid.x,mid.y,mid.z),B=basis(Y,Z),m=new THREE.Mesh(St.seiten[k].geo,St.mat);
    m.position.set(k===0?mx:-mx,my,mz).addScaledVector(Y,-SINK);m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(B.X,B.Y,B.Zz));m.raycast=()=>{};m.frustumCulled=false;m.castShadow=true;g.add(m);
    sitz.push({c:m.position.clone(),n:Y.clone(),r:St.seiten[k].rose,mesh:m})}
  g.userData={St,sitz};return g}
function entfernen(R){if(!R)return;R.w.parent&&R.w.parent.remove(R.w);R.kr.forEach(m=>m.geometry.dispose());R.km.dispose();freigeben(R.St);if(typeof GWW!=='undefined')GWW.frei(R.teile)}
// Kragenfarbe nach Fell (Winter 0–1)
function farbe(R,winter){if(R&&R.km)kragenFarbe(R.km,winter)}
if(typeof GWW!=='undefined')GWW.lizenz('Rehbock-Gehörn (verändert, aus 3D-Scans auf Sketchfab, alle CC BY 4.0): „Capreolus capreolus (Roe deer)“ (Mammal Research Institute PAS, Polen), „P1 Cranium“ (Department of Archaeology in Nitra), „Roe deer skull“ (Sofia Menconero), „test scan of deer skull table mount“ (Jakob.Normand)');
return {laden,get ready(){return SCAN.ok},get failed(){return FAIL},stueckAus,anbringen,entfernen,farbe,paar,freigeben,STUECKE,SECHSER};
})();

// ===================== Einbau ins Spiel =====================
if(typeof makeGLBAnimal==='function'&&typeof document!=='undefined'){
RSC.next=null;
const Jahre={jung:2,mittel:4,alt:7};
function roeAlt(a,on){const hd=a.glb&&a.glb.head;if(!hd||typeof GLBA==='undefined'||!GLBA.roeAnt)return;const am=hd.children.find(o=>o.isMesh&&o.geometry===GLBA.roeAnt);if(am)am.visible=on}
function rbAttach(a){if(!a||a.removed||a.rscR||!a.rb||!a.glb||!a.glb.head)return;
  if(!RSC.ready){if(RSC.failed)return;ATT.push(a);return}
  try{a.rscR=RSC.anbringen(a,a.rb);if(a.rscR){GWW.melde(a,()=>RSC.entfernen(a.rscR));a.rscR.w.traverse(o=>{o.userData.htEigen=1});roeAlt(a,false);if(typeof GWF!=='undefined')GWF.anwenden(a,null,true)}}catch(e){console.warn('Rehbock-Geweih:',e)}}
const ATT=[];RSC.laden().then(()=>{while(ATT.length)rbAttach(ATT.shift())});
// Stück: Seed, Alter (Geweih-Jahr) und Stärke aus dem Wildbestand (RSC.next); sonst Zufall nach Altersklasse
{const _mk=makeGLBAnimal;makeGLBAnimal=function(kk){const a=_mk.apply(this,arguments);
  if(kk==='rehbock'&&a&&a.glb&&typeof RBS!=='undefined'){const n=RSC.next,K=a.k.kg,kf=Math.max(0,Math.min(1,(a.kg-K[0])/(K[1]-K[0])));
    const seed=n?n.seed:(Math.random()*4294967295)>>>0,jahre=n?n.jahre:Jahre[a.age]||3,st=n&&n.staerke!=null?n.staerke:kf;
    a.rb=RBS.bock(seed,jahre,st);a.rbSeed=seed;
    if(HT.sofort)rbAttach(a);else GWW.job(()=>rbAttach(a))}
  return a}}
}
