'use strict';
// ===================== Rothirsch-Geweih aus echten 3D-Scans (Release 12/2026) =====================
// 8 Stufen (Spießer … Sechzehnender, alter zurückgesetzter Hirsch) aus vier Scans, je Stange rechts und links (models/trophaeen/rotwild_stufen/rw_*, Bau: werkzeuge/rotwild_scan/).
// Stufe, Ungeradheit, Stärke und CIC kommen unverändert aus hirschtrophaeen.js (HT.make); hier entsteht nur das Aussehen: Umformen derselben Netze
// (Länge, Dicke, Auslage, Perlung, Kronengröße, Sprosslängen, stumpfe Enden) je Stärke und Seed. Gleicher Seed = gleiches Stück von Jahr zu Jahr.
// Nah volle Fassung (12.000 Dreiecke je Stange), ab HT.NAH (22 m) leichte Fassung (2.400). Rose sitzt auf dem Rosenstock, ein Hautkragen schließt zur Kopfhaut.
// Lizenzen der Scans: werkzeuge/rotwild_scan/QUELLEN.md und Liste „Lizenzen“ im Spiel (login.js). Neuer globaler Name: RWS.
const RWS=(()=>{
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),V3=(x,y,z)=>new THREE.Vector3(x,y,z);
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
  const T=u=>new Promise((res,rej)=>new THREE.TextureLoader().load(u,res,undefined,()=>rej(new Error(u))));const B='models/trophaeen/rotwild_stufen/';
  await Promise.all(STUFEN.map(async s=>{
    const [buf,farbe,nor]=await Promise.all([fetch(B+'rw_'+s.id+'.bin').then(r=>{if(!r.ok)throw new Error('rw_'+s.id+'.bin');return r.arrayBuffer()}),T(B+'rw_'+s.id+'_farbe.jpg'),T(B+'rw_'+s.id+'_normal.jpg')]);
    for(const t of [farbe,nor]){t.flipY=false;t.encoding=THREE.LinearEncoding;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=4}
    const N=tlh1(buf);DATEN[s.id]={nah:[N[0],N[1]],leicht:[N[2],N[3]],farbe,nor,bytes:buf.byteLength,mats:{}}}))}
function material(id,perl){const D=DATEN[id],k=Math.round(clamp(perl,.4,1.8)*20)/20;if(!D.mats[k])D.mats[k]=new THREE.MeshStandardMaterial({map:D.farbe,normalMap:D.nor,normalScale:new THREE.Vector2(k,k),roughness:.62,metalness:0});return D.mats[k]}
const MAT_LEICHT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.66,metalness:0});

// Umform-Werte: Stärke st 0–1 (schwach 0 / mittel 0,5 / stark 1) → ±15 % Länge, Masse, Auslage, Perlung, Kronengröße; Seed → ±5 % und leicht verschiedene Sprosslängen
function werte(st,seed,alt,aw){const R=HT.rng((seed^0x2545f491)>>>0);R();const f=(st-.5)*2,v=()=>R()-.5;
  // Auslage: aw 0–1 (eng … sehr weit, wie die CIC-Zeile); ohne aw (alte Einträge) wie früher
  const o={f,kL:1+.15*f,kD:1+.15*f,perl:1+.3*f,ausl:aw!=null?-.38+1.3*aw+v()*.04:.15*f+v()*.08,krone:1+.15*f,stumpf:alt?.6:0,seiten:[]};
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

// ---------- Stufe aus HT (HT.make: S.sides je Stange, S.seed, kgFrac) → Stück ----------
const IDS=['spiesser','sechser','achter','zehner','zwoelfer','vierzehner','sechzehn'];   // HT-Stufe (0–6) → Datei
let READY=false,LOADP=null;
function laden(){if(LOADP)return LOADP;LOADP=stufenLaden().then(()=>{READY=true;return true}).catch(e=>{console.warn('Rotwild-Scan nicht geladen:',e&&e.message);return false});return LOADP}
function stueckAus(T){const S=T.S,alt=!!T.alt,hi=Math.max(S.sides[0],S.sides[1]),id=alt?'alt':IDS[hi],st=T.kgFrac==null?.5:T.kgFrac,o=werte(st,S.seed,alt,S.aw),D=DATEN[id];
  // Seite k (0 = +x) gehört zu HT-Seite 1−k (wie HT.onHead: ped.p[s])
  const quelle=[0,1].map(k=>alt?'alt':IDS[S.sides[1-k]]);
  const seiten=[0,1].map(k=>{const q=quelle[k],Dq=DATEN[q],Sn=Dq.nah[k],Sl=Dq.leicht[k],kG=q===id?1:D.nah[k].aeste[0].L/Sn.aeste[0].L,sv=k===0?1:-1;
    return {q,S:Sn,kG,rose:Sn.rose*kG,enden:Sn.aeste.length,nah:geometrie(Sn,o,sv,o.seiten[k],kG),leicht:geometrie(Sl,o,sv,o.seiten[k],kG),mat:material(q,o.perl),aeste:Sn.aeste}});
  return {id,T,o,seiten}}
function freigeben(St){if(!St)return;for(const s of St.seiten){s.nah.dispose();s.leicht.dispose()}}


const S0=1.1;
// Kopf-Raum wie HT.onHead: x quer, y oben, z vorn (cm), am Kopfknochen
function kopfRaum(a){const w=new THREE.Group();w.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(1,0,0),V3(0,0,-1),V3(0,1,0)));w.scale.setScalar(1/S0);a.glb.head.add(w);w.updateWorldMatrix(true,false);return w}
// Haut des Tieres als Dreiecke im Kopf-Raum (cm), nur nahe an den Rosen
function hautDreiecke(a,w,mitten,rad){const T=[],TU=[],v=new THREE.Vector3();T.uv=TU;a.g.updateMatrixWorld(true);w.updateWorldMatrix(true,false);
  a.glb.root.traverse(o=>{if(!o.isSkinnedMesh)return;const pa=o.geometry.attributes.position,ua=o.geometry.attributes.uv,ix=o.geometry.index,n=pa.count,P=new Float32Array(n*3),nah=new Uint8Array(n);if(!T.mat)T.mat=o.material;
    for(let i=0;i<n;i++){v.fromBufferAttribute(pa,i);o.boneTransform(i,v);v.applyMatrix4(o.matrixWorld);w.worldToLocal(v);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z;for(const m of mitten)if(Math.hypot(v.x-m.x,v.y-m.y,v.z-m.z)<rad){nah[i]=1;break}}
    const nT=ix?ix.count/3:n/3;for(let t=0;t<nT;t++){const i0=ix?ix.getX(t*3):t*3,i1=ix?ix.getX(t*3+1):t*3+1,i2=ix?ix.getX(t*3+2):t*3+2;if(!(nah[i0]||nah[i1]||nah[i2]))continue;
      T.push([P[i0*3],P[i0*3+1],P[i0*3+2],P[i1*3],P[i1*3+1],P[i1*3+2],P[i2*3],P[i2*3+1],P[i2*3+2]]);TU.push(ua?[ua.getX(i0),ua.getY(i0),ua.getX(i1),ua.getY(i1),ua.getX(i2),ua.getY(i2)]:[.5,.5,.5,.5,.5,.5])}});return T}

// Strahl (o, d) gegen Dreiecke: kleinster Abstand t (Möller–Trumbore, beidseitig)
function strahl(T,o,d){let best=1e9;for(const q of T){const e1x=q[3]-q[0],e1y=q[4]-q[1],e1z=q[5]-q[2],e2x=q[6]-q[0],e2y=q[7]-q[1],e2z=q[8]-q[2],
    px=d.y*e2z-d.z*e2y,py=d.z*e2x-d.x*e2z,pz=d.x*e2y-d.y*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-9)continue;const iv=1/det,tx=o.x-q[0],ty=o.y-q[1],tz=o.z-q[2],u=(tx*px+ty*py+tz*pz)*iv;if(u<0||u>1)continue;
    const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,vv=(d.x*qx+d.y*qy+d.z*qz)*iv;if(vv<0||u+vv>1)continue;const t=(e2x*qx+e2y*qy+e2z*qz)*iv;if(t>0&&t<best)best=t}return best}
const KR_HOCH=9;
function basis(Y0,Z){const Y=Y0.clone().normalize(),Zz=Z.clone().addScaledVector(Y,-Z.dot(Y)).normalize();return {Y,Zz,X:new THREE.Vector3().crossVectors(Y,Zz)}}
// Haut-Höhen im Ring um die Rose (Strahlen entlang −Y), Ebene eingepasst: mittlere Höhe c0 und Neigung g
function ringHoehen(T,b,Y,r){const B=basis(Y,V3(0,0,1)),N=16,rho=1.5*r,d=B.Y.clone().negate(),p=new THREE.Vector3(),H=[];
  const TN=nahe(T,b,B.Y,rho);
  for(let j=0;j<N;j++){const th=j/N*Math.PI*2;p.copy(b).addScaledVector(B.X,Math.cos(th)*rho).addScaledVector(B.Zz,Math.sin(th)*rho).addScaledVector(B.Y,KR_HOCH);const hit=strahl(TN,p,d);H.push(hit>1e8?null:KR_HOCH-hit)}
  const V=H.filter(h=>h!=null).sort((x,y)=>x-y),med=V.length?V[V.length>>1]:0;let c0=0,ok=0;
  H.forEach(h=>{if(h==null||Math.abs(h-med)>3)return;c0+=h;ok++});if(ok<N*.6)return null;
  const mean=c0/ok;let c1=0,c2=0;H.forEach((h,j)=>{const th=j/N*Math.PI*2,v=(h==null||Math.abs(h-med)>3)?mean:h;c1+=2*v*Math.cos(th);c2+=2*v*Math.sin(th)});
  return {B,c0:mean,ok,g:B.X.clone().multiplyScalar(c1/N/rho).addScaledVector(B.Zz,c2/N/rho)}}
function hautNormale(T,b0,Y0,r){let b=b0.clone(),Y=Y0.clone().normalize();for(let it=0;it<5;it++){const R=ringHoehen(T,b,Y,r);if(!R)break;Y=R.B.Y.clone().sub(R.g).normalize();b.addScaledVector(R.B.Y,R.c0)}return {Y,b}}
function rosenOrt(T,b0,Y,r){const b=b0.clone();for(let it=0;it<3;it++){const R=ringHoehen(T,b,Y,r);if(!R)break;b.addScaledVector(Y,R.c0)}return b}
// Ausrichtung einer Stange: die Sehne Rose → Stangenende zeigt in die Zielrichtung (Rothirsch: steil nach oben, nach hinten und außen),
// die Vorwärtsrichtung des Scans (z) bleibt vorn. ?tilt mischt die Rosenachse zur Kopfhaut hin (0 = nur Sehne).
const SINK=.35,TILT=.25;
const ZIEL=[.30,.84,-.45];
function drehung(ae,sv,hautY,ziel){ziel=ziel||ZIEL;const dm=V3(...ae[0].d).normalize(),zm=V3(0,0,1).addScaledVector(dm,-dm.z).normalize(),xm=new THREE.Vector3().crossVectors(zm,dm);
  const dt=V3(ziel[0]*sv,ziel[1],ziel[2]).normalize(),zt=V3(0,0,1).addScaledVector(dt,-dt.z).normalize(),xt=new THREE.Vector3().crossVectors(zt,dt);
  const M=new THREE.Matrix4().makeBasis(dm,zm,xm),T=new THREE.Matrix4().makeBasis(dt,zt,xt),R=T.multiply(M.transpose()),q=new THREE.Quaternion().setFromRotationMatrix(R);
  if(hautY&&TILT>0){const Y=V3(0,1,0).applyQuaternion(q),Yz=Y.clone().lerp(hautY,TILT).normalize();q.premultiply(new THREE.Quaternion().setFromUnitVectors(Y,Yz))}
  return q}
// Hautkragen (Rosenstock): von der Rose rasch auf die Haut, dann auf der Haut auslaufen. Fellfarbe wie am Kopf (Textur an der Stelle des Rosenstocks).
// Nur die Dreiecke, die ein Strahl im Abstand bis rho um die Achse (b, Y) überhaupt treffen kann (gleiches Ergebnis, viel weniger Rechnen)
function nahe(T,b,Y,rho){const L=[];for(const q of T){const cx=(q[0]+q[3]+q[6])/3,cy=(q[1]+q[4]+q[7])/3,cz=(q[2]+q[5]+q[8])/3;
    if(q.um===undefined)q.um=Math.max(Math.hypot(q[0]-cx,q[1]-cy,q[2]-cz),Math.hypot(q[3]-cx,q[4]-cy,q[5]-cz),Math.hypot(q[6]-cx,q[7]-cy,q[8]-cz));
    const x=cx-b.x,y=cy-b.y,z=cz-b.z,t=x*Y.x+y*Y.y+z*Y.z,m=rho+q.um+.05;if(x*x+y*y+z*z-t*t<=m*m)L.push(q)}return L}
const KR_RING=[[.9,.15,0],[1,0,0],[1.1,0,.45],[1.25,0,.8],[1.45,0,1],[1.7,0,1]],KR_SEG=48;
function kragenMat(a){const sk=hautMat(a),m=new THREE.MeshStandardMaterial({map:sk.map||null,roughness:1,metalness:0,side:THREE.DoubleSide});m.color.copy(sk.color||new THREE.Color(1,1,1));return m}
function hautMat(a){let m=null;a.glb.root.traverse(o=>{if(o.isSkinnedMesh&&!m)m=o.material});return m||{}}
// UV des nächsten Hautpunkts (Fell läuft ohne Fleck in den Kragen weiter)
function hautUV(T,p){let best=1e9,u=.5,v=.5;for(let t=0;t<T.length;t++){const q=T[t];for(let k=0;k<3;k++){const d=(q[k*3]-p.x)**2+(q[k*3+1]-p.y)**2+(q[k*3+2]-p.z)**2;if(d<best){best=d;u=T.uv[t][k*2];v=T.uv[t][k*2+1]}}}return [u,v]}
function kragen(b,X,Y,Z,r,T,mat){const nR=KR_RING.length,pos=new Float32Array(nR*KR_SEG*3),uv=new Float32Array(nR*KR_SEG*2),idx=[],p=new THREE.Vector3(),d=Y.clone().negate(),TN=nahe(T,b,Y,r*Math.max(...KR_RING.map(q=>q[0])));
  for(let k=0;k<nR;k++){const t=KR_RING[k][2],H=[];
    for(let j=0;j<KR_SEG;j++){const th=j/KR_SEG*Math.PI*2,rho=r*KR_RING[k][0];p.copy(b).addScaledVector(X,Math.cos(th)*rho).addScaledVector(Z,Math.sin(th)*rho);
      let h=null;if(t>0){const hit=strahl(TN,p.clone().addScaledVector(Y,KR_HOCH),d);if(hit<1e8)h=Math.max(-8,Math.min(1.5,KR_HOCH-hit-(k===nR-1?.8:.4)))}H.push(h)}
    const ok=H.filter(h=>h!=null);for(let j=0;j<KR_SEG;j++){if(H[j]!=null||!ok.length)continue;let s=0,c=0;for(let e=1;e<KR_SEG/2&&!c;e++)for(const jj of [j-e,j+e]){const v=H[(jj+KR_SEG)%KR_SEG];if(v!=null){s+=v;c++}}H[j]=c?s/c:0}
    for(let j=0;j<KR_SEG;j++){const th=j/KR_SEG*Math.PI*2,rho=r*KR_RING[k][0];p.copy(b).addScaledVector(X,Math.cos(th)*rho).addScaledVector(Z,Math.sin(th)*rho);
      p.addScaledVector(Y,t>0?(H[j]||0)*t:KR_RING[k][1]);pos.set([p.x,p.y,p.z],(k*KR_SEG+j)*3);uv.set(hautUV(T,p),(k*KR_SEG+j)*2)}}
  for(let k=0;k<nR-1;k++)for(let j=0;j<KR_SEG;j++){const a=k*KR_SEG+j,b2=k*KR_SEG+(j+1)%KR_SEG,c=(k+1)*KR_SEG+j,d2=(k+1)*KR_SEG+(j+1)%KR_SEG;idx.push(a,c,b2,b2,c,d2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat);m.raycast=()=>{};m.frustumCulled=false;m.castShadow=true;return m}
// Nah/leicht nach Entfernung (wie das alte Geweih im Spiel, HT.NAH), ?leicht=1 erzwingt die leichte Fassung
const _w=V3(0,0,0),_c=V3(0,0,0);
function lod(m,s){m.onBeforeRender=(r,sc,camr)=>{if(m.userData.gwFix)return;const d=m.getWorldPosition(_w).distanceTo(camr.getWorldPosition(_c))*(camr.isPerspectiveCamera?camr.fov/60:1),l=d>=HT.NAH;
  const g=l?s.leicht:s.nah,mt=l?MAT_LEICHT:s.mat;if(m.geometry!==g)m.geometry=g;if(m.material!==mt)m.material=mt}}

// ---------- Kopf: Rosen, Haut, Lage (einmal je Tiermodell, gilt für alle Hirsche; Kopf-Raum in cm) ----------
const KC={};
function kopfDaten(a){const key=a.glb.src||a.kk;if(KC[key])return KC[key];const w=kopfRaum(a),ped=HT.pedicles(a.glb.root,a.glb.head);if(!ped){a.glb.head.remove(w);return null}
  const P=[1,0].map(i=>ped.p[i].clone());   // Seite 0 = +x, Seite 1 = −x
  const T=hautDreiecke(a,w,P,16),hY=P.map(b=>hautNormale(T,b,V3(0,1,0),3).Y);
  const m=hY[0].clone().add(V3(-hY[1].x,hY[1].y,hY[1].z)).normalize();   // Hautnormale beider Seiten mitteln (gespiegelt)
  a.glb.head.remove(w);return KC[key]={T,P,hautY:[m,V3(-m.x,m.y,m.z)]}}
function lage(K,s,k){const sv=k===0?1:-1,q=drehung(s.aeste,sv,K.hautY[k]),Y=V3(0,1,0).applyQuaternion(q);
  const b=rosenOrt(K.T,K.P[k],Y,s.rose).addScaledVector(Y,-SINK);return {q,Y,b,X:V3(1,0,0).applyQuaternion(q),Z:V3(0,0,1).applyQuaternion(q)}}
// Geweih an den Kopf eines lebenden/liegenden Hirschs setzen. Rückgabe: {w, St, meshes, kr, teile} oder null
function anbringen(a,T){if(!READY||!a||!a.glb||!a.glb.head)return null;const K=kopfDaten(a);if(!K)return null;const St=stueckAus(T),w=kopfRaum(a),meshes=[],kr=[],teile=[],km=kragenMat(a);w.name='rwsGeweih';
  for(let k=0;k<2;k++){const s=St.seiten[k],l=lage(K,s,k),m=new THREE.Mesh(s.nah,s.mat);m.position.copy(l.b);m.quaternion.copy(l.q);m.castShadow=true;m.frustumCulled=false;m.raycast=()=>{};lod(m,s);w.add(m);meshes.push(m);
    const c=kragen(l.b,l.X,l.Y,l.Z,s.rose,K.T,km);w.add(c);kr.push(c);
    s.nah.computeBoundingBox();const y0=s.nah.boundingBox.min.y;
    teile.push({kk:'hirsch',mesh:m,geo:s.nah,matOrig:s.mat,seed:(i,x,y,z)=>{const v=y-y0;return v<.7?v:-1},axis:()=>[0,1,0]})}
  return {w,St,meshes,kr,teile,km}}
function entfernen(R){if(!R)return;R.w.parent&&R.w.parent.remove(R.w);R.kr.forEach(m=>m.geometry.dispose());R.km.dispose();freigeben(R.St);if(typeof GWW!=='undefined')GWW.frei(R.teile)}
// Hautfarbe des Tieres (Sommer/Winter) auch auf den Kragen
function farbe(R,a){if(R&&R.km){const sk=hautMat(a);if(sk.color)R.km.color.copy(sk.color)}}
// Lage jeder Stange am lebenden Kopf (Kopf-Raum cm): Ort der Rose b und Drehung q – abhängig von Quelldatei (Stufe), Seite und Rosenradius (Stützstellen RF, dazwischen geradlinig).
// LAGE_FEST wurde einmal am Modell-Hirsch gemessen (lageTabelle) und gilt für alle Hirsche (die Haut-Daten K sind für das Modell fest). Die Trophäe benutzt genau diese Lage,
// damit das Geweih am Brett zum Schädel steht wie am lebenden Kopf (keine eigene Aufstellung, keine Biegung).
const LAGE_FEST={spiesser:[[0.0928,-0.0247,-0.1079,0.9895,2.3704,4.8616,15.159,10.1186,4.8437,15.077,10.1024,4.8255,14.9934,10.0859,4.808,14.9131,10.0701,4.7906,14.8331,10.0543,4.7728,14.7516,10.0383,4.7562,14.6752,10.0232,4.7417,14.6085,10.0101,4.7283,14.547,9.998,4.7135,14.479,9.9846,4.6996,14.415,9.972,4.6865,14.3552,9.9602,4.6732,14.294,9.9481,4.6365,14.1256,9.915,4.5869,13.8974,9.87],[0.0935,0.024,0.1142,0.9888,2.3491,-4.8782,15.1653,10.1221,-4.8595,15.0844,10.106,-4.8406,15.0026,10.0897,-4.8218,14.9217,10.0736,-4.8037,14.8432,10.058,-4.785,14.7627,10.042,-4.7669,14.6842,10.0263,-4.7518,14.6189,10.0133,-4.7382,14.5603,10.0017,-4.7228,14.4936,9.9884,-4.708,14.4297,9.9757,-4.6947,14.3726,9.9643,-4.6813,14.3145,9.9527,-4.6467,14.1648,9.9229,-4.5964,13.9475,9.8797]],sechser:[[0.0801,-0.0262,-0.064,0.9944,3.5246,4.6952,14.6479,9.9994,4.6822,14.5444,9.9822,4.6702,14.449,9.9664,4.6583,14.3538,9.9506,4.6443,14.2429,9.9321,4.6255,14.0934,9.9073,4.5994,13.8857,9.8727,4.5997,13.8881,9.8732,4.6093,13.9649,9.8859,4.5973,13.8689,9.87,4.5882,13.7971,9.858,4.5806,13.7366,9.848,4.6014,13.902,9.8755,4.5859,13.7785,9.8549,4.5614,13.5835,9.8225],[-0.01,-0.0015,0.1763,0.9843,3.417,-4.8573,14.691,9.8861,-4.82,14.59,9.8883,-4.7877,14.5028,9.8902,-4.7554,14.4157,9.8921,-4.7195,14.3185,9.8942,-4.6804,14.213,9.8965,-4.6198,14.0492,9.9,-4.557,13.8794,9.9037,-4.4774,13.6644,9.9083,-4.4026,13.462,9.9127,-4.3388,13.2898,9.9164,-4.285,13.1444,9.9196,-4.2475,13.0428,9.9218,-4.0079,12.3955,9.9357,-3.9762,12.3098,9.9376]],achter:[[-0.1488,0.0253,-0.1708,0.9737,3.3329,4.8836,14.7771,9.6581,4.8514,14.6883,9.6877,4.8154,14.5888,9.7207,4.7786,14.4873,9.7545,4.7249,14.3392,9.8037,4.7343,14.3652,9.7951,4.859,14.7093,9.6806,4.8801,14.7674,9.6613,4.7993,14.5444,9.7355,4.5062,13.7356,10.0044,4.5062,13.7356,10.0044,4.5062,13.7356,10.0044,4.5062,13.7356,10.0044,4.5062,13.7356,10.0044,4.5062,13.7356,10.0044],[-0.0359,0.0158,0.3878,0.9209,3.1252,-5.244,14.6573,9.853,-5.1626,14.578,9.8591,-5.0882,14.5056,9.8647,-5.0042,14.4238,9.8711,-4.9318,14.3533,9.8765,-4.8492,14.2729,9.8827,-4.7602,14.1862,9.8894,-4.636,14.0652,9.8988,-4.7734,14.199,9.8885,-5.0003,14.4199,9.8714,-4.884,14.3067,9.8801,-4.4206,13.8555,9.915,-3.8835,13.3325,9.9555,-3.6761,13.1306,9.9711,-4.3696,13.8058,9.9189]],zehner:[[-0.0942,0.0039,-0.2293,0.9688,3.6899,4.8869,14.5774,9.7891,4.8342,14.4731,9.811,4.7861,14.378,9.831,4.7148,14.237,9.8606,4.6423,14.0937,9.8907,4.6118,14.0335,9.9034,4.5388,13.8892,9.9337,4.3377,13.4915,10.0173,4.0109,12.8454,10.1531,3.7381,12.306,10.2665,3.7405,12.3109,10.2654,4.4647,13.7427,9.9645,4.4647,13.7427,9.9645,4.4647,13.7427,9.9645,4.4647,13.7427,9.9645],[-0.0143,0.0066,0.318,0.948,3.5655,-4.9957,14.5463,9.8858,-4.9287,14.4578,9.8883,-4.8665,14.3755,9.8907,-4.7981,14.2851,9.8933,-4.7191,14.1807,9.8963,-4.6097,14.036,9.9004,-4.4966,13.8865,9.9047,-4.3682,13.7168,9.9095,-4.3416,13.6816,9.9105,-4.2482,13.5582,9.9141,-3.9743,13.196,9.9244,-3.8711,13.0595,9.9283,-3.7928,12.956,9.9313,-3.6447,12.7602,9.9369,-3.2794,12.2773,9.9507]],zwoelfer:[[0.0153,-0.002,-0.1067,0.9942,4.9062,4.6103,14.005,9.8986,4.5531,13.7416,9.8903,4.4614,13.3192,9.877,4.5039,13.5151,9.8832,4.6226,14.0616,9.9004,4.5487,13.7212,9.8896,4.53,13.6352,9.8869,4.5153,13.5676,9.8848,4.6174,14.0376,9.8996,4.7125,14.4754,9.9134,4.5458,13.7078,9.8892,4.5458,13.7078,9.8892,4.5458,13.7078,9.8892,4.5458,13.7078,9.8892,4.5458,13.7078,9.8892],[-0.0246,0.0049,0.2845,0.9584,4.2488,-4.8045,14.3327,9.885,-4.7268,14.2135,9.8913,-4.6129,14.0388,9.9006,-4.4934,13.8554,9.9103,-4.3456,13.6287,9.9223,-4.2124,13.4242,9.9331,-3.974,13.0585,9.9524,-3.7105,12.6541,9.9738,-3.5943,12.4758,9.9833,-3.6342,12.5371,9.98,-3.5508,12.4091,9.9868,-3.4372,12.2348,9.996,-3.1682,11.8221,10.0178,-2.8978,11.4071,10.0398,-4.4291,13.7567,9.9155]],vierzehner:[[-0.1298,0.0029,-0.2406,0.9619,3.7563,4.8884,14.5436,9.7542,4.8364,14.4479,9.7824,4.7703,14.3263,9.8183,4.6761,14.1529,9.8695,4.8933,14.5527,9.7515,4.8056,14.3913,9.7991,4.7497,14.2884,9.8295,4.4583,13.752,9.9879,4.4583,13.752,9.9879,4.4583,13.752,9.9879,4.4583,13.752,9.9879,4.4583,13.752,9.9879,4.4583,13.752,9.9879,4.4583,13.752,9.9879,4.4583,13.752,9.9879],[0.0511,-0.0043,0.3978,0.916,3.6973,-5.0335,14.4342,9.9512,-4.9379,14.3453,9.9393,-4.8398,14.2541,9.9272,-4.7336,14.1553,9.9141,-4.6042,14.035,9.8981,-4.4444,13.8864,9.8783,-4.2792,13.7328,9.8578,-4.2355,13.692,9.8524,-4.6079,14.0384,9.8985,-4.6259,14.0551,9.9007,-4.3647,13.8123,9.8684,-4.3647,13.8123,9.8684,-4.3647,13.8123,9.8684,-4.3647,13.8123,9.8684,-4.0923,13.5589,9.8347]],sechzehn:[[-0.0327,0.0122,-0.1055,0.9938,4.6682,4.6499,14.1891,9.8903,4.5844,13.8836,9.9115,4.5079,13.5263,9.9363,4.6224,14.0611,9.8992,4.6502,14.1906,9.8902,4.705,14.4467,9.8725,4.6896,14.3747,9.8775,4.6771,14.3161,9.8815,4.5469,13.7082,9.9237,4.5469,13.7082,9.9237,4.5469,13.7082,9.9237,4.5469,13.7082,9.9237,4.5469,13.7082,9.9237,4.5469,13.7082,9.9237,4.5469,13.7082,9.9237],[-0.1092,-0.0103,0.2062,0.9723,4.216,-4.7765,14.3993,9.815,-4.6977,14.2233,9.8578,-4.611,14.0296,9.9049,-4.5777,13.9552,9.923,-4.6813,14.1865,9.8667,-4.373,13.4976,10.0342,-4.4804,13.7378,9.9758,-4.4804,13.7378,9.9758,-4.4804,13.7378,9.9758,-4.4804,13.7378,9.9758,-4.4804,13.7378,9.9758,-4.4804,13.7378,9.9758,-4.4804,13.7378,9.9758,-4.4804,13.7378,9.9758,-4.4804,13.7378,9.9758]],alt:[[0.0039,0.0017,-0.094,0.9956,4.5601,4.6585,14.2515,9.9015,4.6117,14.0061,9.8997,4.5631,13.7507,9.8977,4.5176,13.5122,9.8959,4.5233,13.5422,9.8961,4.641,14.1599,9.9008,4.6249,14.0752,9.9002,4.6098,13.996,9.8996,4.6534,14.2251,9.9013,4.5545,13.7058,9.8974,4.5545,13.7058,9.8974,4.5545,13.7058,9.8974,4.5545,13.7058,9.8974,4.5545,13.7058,9.8974,4.5545,13.7058,9.8974],[-0.026,-0.0031,0.1882,0.9818,4.2055,-4.7575,14.3949,9.8806,-4.7072,14.2688,9.8877,-4.6409,14.1022,9.897,-4.5535,13.8826,9.9094,-4.4516,13.6266,9.9238,-4.3612,13.3998,9.9365,-4.2775,13.1894,9.9483,-4.1509,12.8714,9.9662,-3.9986,12.4889,9.9877,-3.8315,12.0693,10.0113,-3.7522,11.8701,10.0225,-3.7473,11.858,10.0232,-3.5503,11.363,10.051,-3.3421,10.8401,10.0804,-4.4907,13.7249,9.9182]]};
const RF=[.7,.75,.8,.85,.9,.95,1,1.05,1.1,1.15,1.2,1.25,1.3,1.4,1.5];   // Stützstellen: Rosenradius als Vielfaches des Scan-Radius (bei gemischten Stufen ist die Rose größer/kleiner)
function lageTabelle(a){const K=kopfDaten(a),out={};for(const id of [...IDS,'alt']){const D=DATEN[id];out[id]=[0,1].map(k=>{const S=D.nah[k],sv=k===0?1:-1,q=drehung(S.aeste,sv,K.hautY[k]),Y=V3(0,1,0).applyQuaternion(q),r=[];
  for(const f of RF){const b=rosenOrt(K.T,K.P[k],Y,S.rose*f).addScaledVector(Y,-SINK);r.push(...b.toArray())}
  return [...q.toArray(),S.rose,...r].map(v=>+v.toFixed(4))})}return out}
// Ort der Rose für einen Radius r: zwischen den Stützstellen geradlinig
function festOrt(L,r){const r0=L[4],f=r/r0;let i=0;while(i<RF.length-2&&f>RF[i+1])i++;const t=(f-RF[i])/(RF[i+1]-RF[i]),A=5+i*3,B=A+3;return V3(L[A]+(L[B]-L[A])*t,L[A+1]+(L[B+1]-L[A+1])*t,L[A+2]+(L[B+2]-L[A+2])*t)}
// Beide Stangen eines Stücks im Kopf-Raum (cm) – dieselben Netze wie am lebenden Hirsch, nur ohne Haut. Sitz = Rose (Mitte, Achse) für den Schädel.
function paar(T){const St=stueckAus(T),g=new THREE.Group(),sitz=[];
  for(let k=0;k<2;k++){const s=St.seiten[k],L=LAGE_FEST[s.q][k],m=new THREE.Mesh(s.nah,s.mat),b=festOrt(L,s.rose),q=new THREE.Quaternion(L[0],L[1],L[2],L[3]);
    m.position.copy(b);m.quaternion.copy(q);m.raycast=()=>{};m.frustumCulled=false;m.castShadow=true;g.add(m);sitz.push({c:b,n:V3(0,1,0).applyQuaternion(q),r:s.rose,mesh:m})}
  g.userData={St,sitz};return g}
if(typeof GWW!=='undefined')GWW.lizenz('Rothirsch-Geweih (verändert, aus 3D-Scans/Modellen auf Sketchfab): „Cervus canadensis #1, Crania“ (University of Wyoming Libraries, CC BY 4.0), „Deer skull“ (Giebel, CC BY-SA 4.0 – die Geweih-Dateien stehen deshalb ebenfalls unter CC BY-SA 4.0), „Day 235: Massive elk antler“ (emm, CC BY 4.0), „Realistic (Stag) Deer animal 3d model free“ (iRahulRajput, CC BY 4.0, KI-Modell)');
const R={laden,get ready(){return READY},stueckAus,anbringen,entfernen,farbe,paar,lageTabelle,freigeben,STUFEN,IDS,get LAGE_FEST(){return LAGE_FEST},kopfDaten};
laden().then(()=>{if(typeof HT!=='undefined'&&HT.rwsFertig)HT.rwsFertig()});
return R;
})();
