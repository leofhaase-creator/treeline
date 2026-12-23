'use strict';
// ===================== Aufbrechen, Teil 6: Ablauf (erweitert AUFBRUCH) =====================
//   AUFBRUCH.start(tier,{ablauf:'tippen'|'allein'|'finger', fertig, kamera, szene, boden, dom})   fertig(tier, gelungen)
//   AUFBRUCH.tick(dt)          einmal je Bild                 AUFBRUCH.schnell()    der Rest in 3 Sekunden
//   AUFBRUCH.abbrechen()       zurück auf Anfang              AUFBRUCH.haufen(tier) der liegende Aufbruch (THREE.Group); fehlt er, entsteht er sofort
// Jeder Zustand ist eine reine Funktion von (Schritt, Anteil 0..1): setze(i,u). Die drei Abläufe schieben nur diese beiden Zahlen weiter.
(()=>{
const _=AUFBRUCH._,{V,kl,mix,weich,HELL}=_,GR=Math.PI/180,U0=V(0,1,0),HAND=_.HAND;
const SCHRITTE=[
 {n:'Auf den Rücken drehen',d:2.7,kern:[[.40,.88]],zug:1},
 {n:'Bauchdecke öffnen',d:2.6,kern:[[.20,.70]],schnitt:1},
 {n:'Pansen und Gescheide heraus',sau:'Magen und Gescheide heraus',d:2.7,kern:[[.20,.88]],zug:1},
 {n:'Milz, Leber und Nieren',d:3.6,kern:[[.07,.29],[.38,.62],[.71,.94]],zug:1},
 {n:'Zwerchfell lösen',d:2.5,kern:[[.16,.52]],bogen:1},
 {n:'Herz und Lunge mit Drossel',d:2.7,kern:[[.20,.90]],zug:1},
 {n:'Ausschweißen lassen',d:2.8,kern:[]}];
const SUMME=SCHRITTE.reduce((s,x)=>s+x.d,0);
const SAUER=a=>a.glb&&a.glb.src==='boar';
let L=null;   // laufender Aufbruch
// ---------- Hand-Vorgaben mischen ----------
const QF=(f,n)=>{const a=f.clone().normalize(),b=n.clone().addScaledVector(a,-n.dot(a)).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(b.clone().cross(a),b,a))};
const hp=(p,n,f,k,d)=>({p,q:QF(f,n),k:k==null?.3:k,d});
const misch=(A,B,t)=>({p:A.p.clone().lerp(B.p,t),q:A.q.clone().slerp(B.q,t),k:mix(A.k,B.k,t),d:mix(A.d==null?A.k*.7:A.d,B.d==null?B.k*.7:B.d,t)});
const raus=h=>({p:h.p,f:V(0,0,1).applyQuaternion(h.q),n:V(0,1,0).applyQuaternion(h.q),k:h.k,d:h.d});
// Spur: [[u, Vorgabe]…]; zwischen zwei Marken weich überblenden
function spur(u,M){if(u<=M[0][0])return M[0][1]();for(let i=1;i<M.length;i++)if(u<=M[i][0]){const t=weich(M[i-1][0],M[i][0],u);return t<=0?M[i-1][1]():t>=1?M[i][1]():misch(M[i-1][1](),M[i][1](),t)}return M[M.length-1][1]()}

// ---------- Vorarbeit (Schrittfolge: verteilt sich auf die ersten Bilder) ----------
function* vorarbeit(a,boden,sz){const R={a,boden,sz},h=HALTUNG._;
  if(!a.haltung||a.haltung.art!=='liegen')HALTUNG.liegen(a,a.haltNr!=null?a.haltNr:'auf'+(a.kk||''),boden,{ry:a.g.rotation.y});yield;
  const H=h.geruest(a),T=a.haltung;R.H=H;R.seite=T.seite;HALTUNG.wach(a);const foto=()=>({b:H.L.map(b=>[b,b.quaternion.clone()]),p:a.g.position.clone(),q:a.g.quaternion.clone()}),stell=S=>{for(const [b,q] of S.b)b.quaternion.copy(q);a.g.position.copy(S.p);a.g.quaternion.copy(S.q);a._haltNeu=true;a.g.updateMatrixWorld(true)};R.stell=stell;R.S0=foto();
  // Endlage: wie vorher, nur die Läufe etwas auseinander, damit der Haufen vor dem Bauch frei liegt (Drehung um die Bodensenkrechte, die Auflage bleibt)
  {const s1=.12,p=a.g.position,n=V(boden(p.x-s1,p.z)-boden(p.x+s1,p.z),2*s1,boden(p.x,p.z-s1)-boden(p.x,p.z+s1)).normalize(),vor=V(0,0,1).applyQuaternion(a.g.quaternion),bau=V(0,-1,0).applyQuaternion(a.g.quaternion),dr=Math.sign(bau.clone().cross(vor).dot(n))||1;
   for(const [k,w] of [['v',R.H.src==='boar'?26:40],['h',-14]])for(const S of ['L','R']){const b=H.B[k][S][1];if(!b)continue;const e=H.B[k][S][4],m=V(0,0,0).setFromMatrixPosition(b.matrixWorld),t=V(0,0,0).setFromMatrixPosition(e.matrixWorld).sub(m),ist=Math.atan2(t.dot(vor),t.dot(bau))/GR,ziel=k==='v'?Math.max(ist,w):Math.min(ist,ist+w,-22),pq=new THREE.Quaternion();b.parent.getWorldQuaternion(pq);const q=new THREE.Quaternion().setFromAxisAngle(n,(ziel-ist)*GR*dr);b.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq));b.updateMatrixWorld(true)}
   R.S2=foto();stell(R.S0)}
  const B=yield* _.bauenG(a.kk);R.B=B;yield;R.sch=yield* _.schnitt(a);HALTUNG.wach(a);R.sch.U.uAuf.value=0;yield;
  const ur=foto();const it=_.rueckenlage(a,T.ry,T.ort,T.seite,boden);let e;do{e=it.next();if(!e.done){const z=foto();stell(ur);yield;for(const [b,q] of z.b)b.quaternion.copy(q);h.basis(H)}}while(!e.done);const r=e.value;a.g.position.copy(r.P);a.g.quaternion.copy(r.Q);a._haltNeu=true;a.g.updateMatrixWorld(true);R.S1=foto();
  // Raum des Jägers: Lv zum Haupt, Qv zum Jäger (Bauchseite beim Liegen), Uv nach oben
  const s=a.g.scale.x,Lv=V(0,0,1).applyQuaternion(R.S1.q);Lv.y=0;Lv.normalize();const Qv=V(0,-1,0).applyQuaternion(R.S0.q);Qv.y=0;Qv.addScaledVector(Lv,-Qv.dot(Lv)).normalize();const M=R.M=s*B.Lb,mi=a.g.localToWorld(V(B.D.M.cx((B.D.land.Hh.z+B.D.land.S.z)/2),0,(B.D.land.Hh.z+B.D.land.S.z)/2));mi.y=boden(mi.x,mi.z);
  Object.assign(R,{s,Lv,Qv,mi,rs:Lv.dot(Qv.clone().negate().cross(U0))>0?1:-1});R.at=(l,q,u)=>{const p=mi.clone().addScaledVector(Lv,l*M).addScaledVector(Qv,q*M);p.y=u==null?boden(p.x,p.z):u;return p};
  // Am Hang liegt das Stück auf der Seite etwas anders als auf dem Rücken: Rückenlage so verschieben, dass der Bauch am Ende immer gleich weit vom Haufen weg ist
  R.sch.U.uAuf.value=1;R.sch.U.uLang.value=1;R.sch.U.uWeit.value=0;
  {stell(R.S2);let q=-9;for(const f of [.15,.3,.45,.6,.75,.9])for(const x of [-.14,-.07,0,.07,.14])q=Math.max(q,R.sch.punkt(f,x).sub(mi).dot(Qv));const d=q-.36*M,y0=boden(mi.x,mi.z);mi.addScaledVector(Qv,d);mi.y=boden(mi.x,mi.z);R.S1.p.addScaledVector(Qv,d);R.S1.p.y+=mi.y-y0;stell(R.S1)}
  R.nah=Math.sign(R.sch.punkt(.35,.12).sub(R.sch.punkt(.35,-.12)).dot(Qv))||1;R.oben=Math.max(R.sch.punkt(.2,0).y,R.sch.punkt(.4,0).y,R.sch.punkt(.6,0).y);
  R.naht=Array.from({length:21},(_,i)=>R.sch.punkt(kl(i/20,.035,.995),0));R.sch.U.uAuf.value=0;const MW=a.g.matrixWorld.clone();
  R.hq=.57;stell(R.S0);yield;
  // Organe aus dem Körper-Raum in die Welt; je Bündel eine gemeinsame Mitte
  const sau=SAUER(a),O=k=>B.organe.filter(e=>k.includes(e.key)),nie=x=>B.organe.filter(e=>(e.key==='niere'||e.key==='nierenfett')&&e.side===x),seitW=x=>V(x,0,0).applyQuaternion(R.S1.q).dot(Lv.clone().multiplyScalar(R.rs).cross(U0))||1;
  const li=nie(1),re=nie(-1);R.bu=[];const G=R.gruppe=new THREE.Group();G.name='aufbruch';G.position.copy(R.at(0,.55));G.visible=false;
  const xs=V(1,0,0).applyQuaternion(R.S1.q).dot(Qv)>0?1:-1;
  const PLAN=[['darm',['magen','gescheide']],['milz',['milz']],['leber',['leber']],['niereA',null,xs>0?li:re],['niereB',null,xs>0?re:li],['zwerch',['zwerch']],['lunge',['lungeL','lungeR','herz','drossel']]];
  const feld=_haufenFeld(R);
  for(const [name,ks,li0] of PLAN){const el=li0||O(ks);R.bu.push(R[name]=buendel(R,name,el,MW,G));yield;ablegen(R,R[name],feld);yield}
  // kleine Schweißstelle, dem Boden angepasst
  {const g=new THREE.CircleGeometry(1,28),p=g.attributes.position,c=R.at(.10,R.hq-.20),z=_.zuf(5);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),k=(i?.78+.3*_.rausch(x*2.3+4,y*2.3,1):1)*.15*M,q=c.clone().addScaledVector(Lv,x*k*1.35).addScaledVector(Qv,y*k);p.setXYZ(i,q.x,boden(q.x,q.z)+.006,q.z)}g.computeVertexNormals();
    R.fleck=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x3a0c0a,roughness:.5,metalness:0,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide}));R.fleck.position.copy(G.position).negate();R.fleck.receiveShadow=true;R.fleckM=c.clone();G.add(R.fleck)}
  // dunkler Grund im Körper für die Endlage: das Stück liegt leicht im Gras, durch den Schnitt sähe man sonst den Boden. Nur dort, wo der Boden wirklich im Körper liegt
  {stell(R.S2);R.sch.U.uAuf.value=1;const p=[],ix=[],n=18,m=9,D=B.D.M,ok=[],o=V(0,0,0);for(let i=0;i<=n;i++){const w=R.sch.punkt(mix(.04,.96,i/n),0);for(let j=0;j<=m;j++){const q=w.clone().addScaledVector(Qv,-M*j*.04);q.y=boden(q.x,q.z)+.014;p.push(q.x-G.position.x,q.y-G.position.y,q.z-G.position.z);a.g.worldToLocal(o.copy(q));const h=D.D(o.z);ok.push(o.y>D.B(o.z)+.01*h&&o.y<D.T(o.z)-.08*h&&Math.abs(o.x-D.cx(o.z))<D.hw(o.z,o.y)*.98)}}
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+1,c=a+m+1,d=c+1;if(ok[a]&&ok[b]&&ok[c]&&ok[d])ix.push(a,b,c,b,d,c)}R.sch.U.uAuf.value=0;stell(R.S0);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);R.grund=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x240706,side:THREE.DoubleSide}));R.grund.visible=false;G.userData.grund=R.grund;R.grund.raycast=()=>{};G.add(R.grund)}
  // Innenwand der Höhle
  R.hoehle=new THREE.Mesh(_.hoehle(a.kk),_.stoff('hoehle'));R.hoehle.visible=false;R.hoehle.raycast=()=>{};R.hoehle.userData.aufbruch=1;a.g.add(R.hoehle);
  R.satz=H.satz.filter((x,i)=>x.g[0]!=='n'||i%2===0).concat(H.geweih||[]);stell(R.S0);yield;return R}

// ---------- Bündel: Punkte im Körper (A) und auf dem Haufen (B), dazwischen wird Punkt für Punkt gemischt ----------
function buendel(R,name,el,MW,G){const N3=new THREE.Matrix3().getNormalMatrix(MW),v=V(0,0,0),c=V(0,0,0),teile=el.map(e=>{const g0=e.koerper,n=g0.attributes.position.count,A=new Float32Array(n*3),nA=new Float32Array(n*3);for(let i=0;i<n;i++){v.fromBufferAttribute(g0.attributes.position,i).applyMatrix4(MW);A[i*3]=v.x;A[i*3+1]=v.y;A[i*3+2]=v.z;v.fromBufferAttribute(g0.attributes.normal,i).applyMatrix3(N3).normalize();nA[i*3]=v.x;nA[i*3+1]=v.y;nA[i*3+2]=v.z}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*3),3));for(const k of ['color','ruhe','ruheN'])g.setAttribute(k,g0.attributes[k]);g.setIndex(g0.index);
    const m=new THREE.Mesh(g,e.mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.raycast=()=>{};m.userData.organ=e.key;G.add(m);return {e,m,g,n,A,nA}});
  let q=0;const mn=V(1e9,1e9,1e9),mx=V(-1e9,-1e9,-1e9);for(const t of teile)for(let i=0;i<t.n;i++){v.fromArray(t.A,i*3);const l=v.clone().sub(R.mi);l.set(l.dot(R.Lv),v.y,l.dot(R.Qv));if(t.e.key!=='drossel'){mn.min(l);mx.max(l)}}
  c.copy(R.mi).addScaledVector(R.Lv,(mn.x+mx.x)/2).addScaledVector(R.Qv,(mn.z+mx.z)/2);c.y=(mn.y+mx.y)/2;const hb=V((mx.x-mn.x)/2,(mx.y-mn.y)/2,(mx.z-mn.z)/2);
  for(const t of teile)for(let i=0;i<t.n;i++){t.A[i*3]-=c.x;t.A[i*3+1]-=c.y;t.A[i*3+2]-=c.z}
  return {name,teile,cA:c,hb,griffe:{},m:-1}}
// Höhenfeld des Haufens: jedes neue Teil legt sich auf das, was schon da ist
function _haufenFeld(R){const N=56,z=R.M*.026,F=new Float32Array(N*N).fill(-1);return {N,z,F,ix(l,q){const i=Math.round(l/z+N/2),j=Math.round(q/z+N*.36);return i<0||j<0||i>=N||j>=N?-1:i*N+j},
  sanft(){let D=F.map(v=>Math.max(0,v));const nb=f=>{const O=new Float32Array(N*N);for(let i=0;i<N;i++)for(let j=0;j<N;j++)O[i*N+j]=f(i,j);return O},g=(i,j)=>D[kl(i,0,N-1)*N+kl(j,0,N-1)];D=nb((i,j)=>Math.max(g(i,j),g(i-1,j),g(i+1,j),g(i,j-1),g(i,j+1)));for(let k=0;k<4;k++)D=nb((i,j)=>(g(i,j)*2+g(i-1,j)+g(i+1,j)+g(i,j-1)+g(i,j+1))/6);return (l,q)=>{const x=kl(l/z+N/2,0,N-1.01),y=kl(q/z+N*.36,0,N-1.01),i=Math.floor(x),j=Math.floor(y);return mix(mix(g(i,j),g(i,j+1),y-j),mix(g(i+1,j),g(i+1,j+1),y-j),x-i)}}}}
// Plätze auf dem Haufen (Anteile der Rumpflänge): l zum Haupt, q zum Jäger; platt = Höhe, breit = Ausdehnung
const PLATZ={magen:[-.02,.0,.62,1.06],gescheide:[-.28,.05,.55,1.02],milz:[-.11,.16,.7,1],leber:[.06,.16,.46,1],niereA:[-.24,.20,.8,1],niereB:[-.16,.26,.8,1],zwerch:[-.03,.27,.30,.68],lunge:[.28,.08,.54,.84]};
function ablegen(R,b,feld){const {Lv,Qv,M,boden}=R,mitte=R.haufenMitte||(R.haufenMitte=R.at(.05,R.hq)),v=V(0,0,0),basis=(l,q)=>{const p=mitte.clone().addScaledVector(Lv,l).addScaledVector(Qv,q);return p},H=feld.sanft();
  // gemeinsame Form im Raum (l, y, q) relativ zur Mitte
  const gr=b.name==='darm'?b.teile.map(t=>[t]):[b.teile];b.cB=null;
  for(const g of gr){const P=PLATZ[b.name==='darm'?g[0].e.key:b.name],K=[];let y0=1e9,y1=-1e9;const c=V(0,0,0);let n=0;for(const t of g)if(t.e.key!=='drossel')for(let i=0;i<t.n;i+=3){c.x+=t.A[i*3];c.y+=t.A[i*3+1];c.z+=t.A[i*3+2];n++}c.divideScalar(n);
    const lC=c.dot(Lv),qC=c.dot(Qv);let grenze=0;if(b.name==='lunge')for(const t of g)if(t.e.key[0]==='l')for(let i=0;i<t.n;i++)grenze=Math.max(grenze,t.A[i*3]*Lv.x+t.A[i*3+2]*Lv.z-lC);
    for(const t of g){const X=new Float32Array(t.n*3);for(let i=0;i<t.n;i++){v.fromArray(t.A,i*3);let l=v.dot(Lv)-lC,q=v.x*Qv.x+v.z*Qv.z-qC,y=v.y;
        if(t.e.key==='drossel'&&l>grenze*.7){const r=.13*M,d=(l-grenze*.7)*.62,w=d/r;const yy=(y-c.y)*.4;if(w<2.4){const rr=r-q*.9;l=grenze*.7+rr*Math.sin(w);q=r-rr*Math.cos(w)}else{const e=(w-2.4)*r,rr=r-q*.9;l=grenze*.7+rr*Math.sin(2.4)+e*Math.cos(2.4);q=r-rr*Math.cos(2.4)+e*Math.sin(2.4)}y=c.y*0+(t.dy==null?y:y)*0+yy+b.hb.y*-.55}
        X[i*3]=l*P[3];X[i*3+1]=y;X[i*3+2]=q*P[3];if(t.e.key!=='drossel'){y0=Math.min(y0,y);y1=Math.max(y1,y)}}K.push(X)}
    const hh=Math.max(1e-4,y1-y0);g.forEach((t,ti)=>{const X=K[ti],Bp=new Float32Array(t.n*3);let dm=1e9;if(t.e.key==='drossel')for(let i=0;i<t.n;i++)dm=Math.min(dm,X[i*3+1]);for(let i=0;i<t.n;i++){const l=X[i*3]+P[0]*M,q=X[i*3+2]+P[1]*M,w=basis(l,q);let y;if(t.e.key==='drossel')y=(X[i*3+1]-dm)+.0;else{const k=(X[i*3+1]-y0)/hh;y=hh*P[2]*Math.pow(k,1.35)}
        Bp[i*3]=w.x;Bp[i*3+1]=boden(w.x,w.z)+H(l,q)*.86+y-.004;Bp[i*3+2]=w.z;X[i*3]=l;X[i*3+2]=q}t.B=Bp;t.X=X})}
  let c=V(0,0,0),n=0,y0=1e9,y1=-1e9;for(const t of b.teile)if(t.e.key!=='drossel')for(let i=0;i<t.n;i++){c.x+=t.B[i*3];c.z+=t.B[i*3+2];y0=Math.min(y0,t.B[i*3+1]);y1=Math.max(y1,t.B[i*3+1]);n++}c.divideScalar(n);c.y=(y0+y1)/2;b.cB=c;
  for(const t of b.teile){for(let i=0;i<t.n;i++){const k=feld.ix(t.X[i*3],t.X[i*3+2]),y=t.B[i*3+1]-boden(t.B[i*3],t.B[i*3+2]);if(k>=0&&y>feld.F[k])feld.F[k]=y;t.B[i*3]-=c.x;t.B[i*3+1]-=c.y;t.B[i*3+2]-=c.z}t.X=null;
    t.g.attributes.position.array.set(t.B);t.g.computeVertexNormals();t.nB=t.g.attributes.normal.array.slice();
    // Drossel: beim Herausziehen erst aus dem Hals in die Brust rutschen (K = zusammengeschoben)
    if(t.e.key==='drossel'){let gz=0;for(const o of b.teile)if(o.e.key[0]==='l')for(let i=0;i<o.n;i++)gz=Math.max(gz,o.A[i*3]*Lv.x+o.A[i*3+2]*Lv.z);gz*=.55;const m0=V(0,0,0);let n0=0;for(let i=0;i<t.n;i++){v.fromArray(t.A,i*3);const l=v.dot(Lv);if(Math.abs(l-gz)<.05*M){m0.add(v);n0++}}if(n0)m0.divideScalar(n0);t.K=t.A.slice();for(let i=0;i<t.n;i++){v.fromArray(t.A,i*3);const l=v.dot(Lv);if(l>gz){const f=.16,w=(l-gz)*(1-f),z=weich(0,.25*M,l-gz);v.addScaledVector(Lv,-w);v.y=mix(v.y,m0.y+(v.y-m0.y)*.18,z);v.toArray(t.K,i*3)}}}}
  // Griffpunkte: rechts, links, oben
  const lA=b.cA.clone().sub(R.mi).dot(Lv),lN=k=>R.naht[k].clone().sub(R.mi).dot(Lv),l0=Math.min(lN(2),lN(17)),l1=Math.max(lN(2),lN(17));let vb=null;
  const such=(n,d)=>{if(n==='oben')vb=null;let bi=null,bd=-1e9;for(const t of b.teile){if(t.e.key==='drossel'||t.e.key==='gescheide'&&n==='oben')continue;for(let i=0;i<t.n;i++){v.fromArray(t.A,i*3);const tie=(R.oben-(b.name==='zwerch'?.07:.10)*M-b.cA.y)-v.y,qu=Math.abs(v.dot(Qv)+b.cA.clone().sub(R.mi).dot(Qv)+(b.name==='lunge'?.035*M:0))-(b.name==='lunge'?.04:.10)*M,la=v.dot(Lv)+lA,s=v.dot(d)-(tie>0?tie*(b.name==='zwerch'?14:6)/M:0)-(qu>0?qu*(b.name==='lunge'?12:6)/M:0)-Math.max(0,la-l1,l0-la)*6/M-(vb&&b.hb.x>.07*M?Math.max(0,Math.max((b.name==='lunge'?.14:.17)*M,.12)-v.distanceTo(vb))*14/M:0);if(s>bd){bd=s;bi=[t,i]}}}const [t,i]=bi,p=V(0,0,0).fromArray(t.A,i*3),nah=[];for(let j=0;j<t.n;j++){const e=v.fromArray(t.A,j*3).distanceTo(p);if(e<.05*M+.01)nah.push(j)}b.griffe[n]={t,nah};vb=p};
  const e=(l,q,u)=>V(0,u/b.hb.y,0).addScaledVector(Lv,l/b.hb.x).addScaledVector(Qv,q/b.hb.z);such('rechts',e(R.rs,-.05,.34));such('links',e(-R.rs,-.05,.34));such('oben',e(0,.3,1))}
// m = 0 im Körper … 1 auf dem Haufen
function bewege(R,b,m){m=kl(m,0,1);if(b.m===m)return;b.m=m;const {Lv,Qv,M}=R,sf=weich(.34,.95,m),sx=weich(.42,.86,m),klein=b.hb.y<.07*M,hoch=R.oben+b.hb.y*(b.name==='darm'?.50:klein?.62:.25)+.04*M,y=m<.45?mix(b.cA.y,hoch,weich(0,.45,m)):mix(hoch,b.cB.y,weich(.56,1,m)),cx=mix(b.cA.x,b.cB.x,sx),cz=mix(b.cA.z,b.cB.z,sx),h=Math.sin(Math.PI*weich(.04,.97,m)),haeng=h*b.hb.y*(klein?.25:.42),eng=1-(klein?0:.16)*Math.sin(Math.PI*weich(.02,.62,m)),gx=R.gruppe.position,kz=weich(.0,.26,m);
  for(const t of b.teile){const p=t.g.attributes.position.array,n=t.g.attributes.normal.array,A=t.A,B=t.B,K=t.K,i1=1/b.hb.x;for(let i=0;i<t.n*3;i+=3){let ax=A[i],ay=A[i+1],az=A[i+2];if(K){ax=mix(ax,K[i],kz);ay=mix(ay,K[i+1],kz);az=mix(az,K[i+2],kz)}
      let q=ax*Qv.x+az*Qv.z;ax-=Qv.x*q*(1-eng);az-=Qv.z*q*(1-eng);let x=ax+(B[i]-ax)*sf,yy=ay+(B[i+1]-ay)*sf,z=az+(B[i+2]-az)*sf;const l=(x*Lv.x+z*Lv.z)*i1,dr=1-l*l;yy-=haeng*(dr>-1?dr:-1)*(.65-.35*yy/b.hb.y);p[i]=x+cx-gx.x;p[i+1]=yy+y-gx.y;p[i+2]=z+cz-gx.z;n[i]=mix(t.nA[i],t.nB[i],sf);n[i+1]=mix(t.nA[i+1],t.nB[i+1],sf);n[i+2]=mix(t.nA[i+2],t.nB[i+2],sf)}t.g.attributes.position.needsUpdate=t.g.attributes.normal.needsUpdate=true}}
function griff(R,b,n){const g=b.griffe[n],p=V(0,0,0),nn=V(0,0,0),v=V(0,0,0);for(const j of g.nah){p.add(v.fromArray(g.t.g.attributes.position.array,j*3));nn.add(v.fromArray(g.t.g.attributes.normal.array,j*3))}p.divideScalar(g.nah.length).add(R.gruppe.position);return {p,n:nn.normalize()}}

// ---------- Körper drehen: w = 0 liegt (Ausgang) … 1 Rückenlage; ueber = kurz weiter gekippt ----------
const _t=V(0,0,0),_q=new THREE.Quaternion();
function koerper(R,w,ueber,ende){const k=w+'|'+(ueber||0)+(ende?'e':'');if(R.kw===k)return;R.kw=k;const {a,H,S1}=R,S0=ende?R.S2:R.S0;if(w>=1&&!ueber){R.stell(S1);return}if(w<=0&&!ueber){R.stell(S0);return}
  for(let i=0;i<S0.b.length;i++)S0.b[i][0].quaternion.copy(S0.b[i][1]).slerp(S1.b[i][1],w);a.g.quaternion.copy(S0.q).slerp(S1.q,w);if(ueber)a.g.quaternion.premultiply(_q.setFromAxisAngle(R.Lv,ueber*(R.Lv.clone().cross(U0).dot(R.Qv)>0?-1:1)));
  a.g.position.lerpVectors(S0.p,S1.p,w);const y0=a.g.position.y;a.g.matrixWorld.identity();a.glb.root.updateMatrixWorld(true);const c=HALTUNG._;let m=1e9;const s=R.s;for(const x of R.satz){c.ort(x,_t).multiplyScalar(s).applyQuaternion(a.g.quaternion).add(a.g.position);const d=_t.y-R.boden(_t.x,_t.z);if(d<m)m=d}
  a.g.position.y=y0-m-mix(.012,.012,w);a._haltNeu=true;a.g.updateMatrixWorld(true)}

// ---------- Zustand (Schritt i, Anteil u) ----------
const phase=(u,a,b)=>kl((u-a)/(b-a),0,1);
function setze(i,u){const R=L.R,{sch,Lv,Qv,M,rs}=R,U=sch.U,sau=SAUER(R.a);L.i=i;L.u=u;
  koerper(R,i===0?weich(.40,.88,u):i===6?1-weich(.16,.56,u):1,i===6?Math.sin(Math.PI*phase(u,.40,.86))*.20:0,i===6);
  const offen=i>=1,cut=i>1?1:i===1?weich(.20,.70,u)*.0+phase(u,.20,.70):0;U.uAuf.value=offen?1:0;U.uLang.value=cut;U.uWeit.value=i===1?weich(.70,.96,u):i===6?1-weich(.02,.30,u):i>1?1:0;
  const mD=i>2?1:i===2?phase(u,.20,.88):0,s3=[phase(u,.07,.29),phase(u,.38,.62),phase(u,.71,.94)].map(x=>i>3?1:i===3?x:0),mZ=i>4?1:i===4?phase(u,.55,.93):0,mL=i>5?1:i===5?phase(u,.20,.90):0;U.uLeer.value=weich(.2,.7,mD)*.7+weich(.2,.7,mL)*.3;
  R.gruppe.visible=offen;sch.saum.visible=offen&&cut>.07;R.hoehle.visible=offen&&U.uWeit.value>.3;
  if(offen){bewege(R,R.darm,mD);bewege(R,R.milz,s3[0]);bewege(R,R.leber,s3[1]);bewege(R,R.niereA,s3[2]);bewege(R,R.niereB,s3[2]);bewege(R,R.zwerch,mZ);bewege(R,R.lunge,mL);
    // was noch im geschlossenen Bauch steckt, bleibt unsichtbar
    const inn=U.uWeit.value>.02||i===1&&cut>.05;for(const b of R.bu){const z=b.m>0||inn;for(const t of b.teile)t.m.visible=z}}
  R.grund.visible=i===6&&u>.84;R.fleck.material.opacity=i===6?.62*weich(.30,.75,u):0;R.fleck.visible=i===6&&u>.3;const f=i===6?mix(.4,1,weich(.30,.85,u)):1;R.fleck.scale.set(f,1,f);R.fleck.position.set(R.fleckM.x*(1-f)-R.gruppe.position.x,-R.gruppe.position.y,R.fleckM.z*(1-f)-R.gruppe.position.z);
  kamera(i,u);if(HAND.da)haende(i,u)}

// ---------- Kamera: hinunter, je Schritt an die Arbeitsstelle, zurück ----------
const BLICK=[[.0,0],[-.04,0],[-.06,.08],[.02,0],[.12,0],[.25,.10],[.02,.30]];   // l = Stelle am Rumpf, z = weiter weg
// folge 0..1: beim Ablegen mit dem Blick zum Haufen gehen
function kniend(R,i,folge){const [l,z]=BLICK[i],{M}=R,g=R.boden(R.mi.x,R.mi.z),hoch=R.oben-g,p=R.at(l,0),d=.20+M*(.44+z*.6)+folge*M*.20,h=hoch+.30+M*(.22+z*.3);const o=p.clone().addScaledVector(R.Qv,d).addScaledVector(R.Lv,-R.rs*.02);o.y=Math.max(p.y+h,R.boden(o.x,o.z)+.6);const ziel=p.clone().addScaledVector(R.Qv,M*(.04+z*.4));ziel.y=p.y+hoch*(.78-z);if(folge)ziel.lerp(R.haufenMitte.clone().addScaledVector(R.Qv,-.10*M).setY(R.boden(R.haufenMitte.x,R.haufenMitte.z)+.15*M),folge*.72);return {o,ziel}}
const folgt=(i,u)=>i===2||i===5?weich(.40,.80,u):i===3?Math.max(...[[.07,.29],[.38,.62],[.71,.94]].map(([a,b],k)=>weich(mix(a,b,.45),mix(a,b,.8),u)*(k<2?1-weich(b,b+.09,u):1)))*.8:i===4?weich(.72,.90,u)*.8:0;
const _m=new THREE.Matrix4();const richt=k=>new THREE.Quaternion().setFromRotationMatrix(_m.lookAt(k.o,k.ziel,U0));
// Weg vom Stand zum Knien und zurück: im Bogen um das Stück herum, der Blick bleibt dabei auf dem Stück (auch wenn man auf der Rückenseite steht)
const dreh=x=>Math.atan2(Math.sin(x),Math.cos(x)),blickAuf=(o,z)=>{const d=z.clone().sub(o);return [Math.atan2(-d.x,-d.z),Math.atan2(d.y,Math.hypot(d.x,d.z))]};
function herum(R,S,o,z,e){const c=R.mi,pol=p=>[Math.atan2(p.x-c.x,p.z-c.z),Math.hypot(p.x-c.x,p.z-c.z)],A=pol(S.p),B=pol(o),dw=dreh(B[0]-A[0]),um=Math.abs(dw)/Math.PI;L.um=um;const w=A[0]+dw*e,r=mix(A[1],B[1],e)+Math.sin(Math.PI*e)*um*.9*R.M,p=V(c.x+Math.sin(w)*r,mix(S.p.y,o.y,e),c.z+Math.cos(w)*r);if(e>0)p.y=Math.max(p.y,mix(S.p.y,R.boden(p.x,p.z)+.6,Math.min(1,e*4)));
  const s=new THREE.Euler().setFromQuaternion(S.q,'YXZ'),b0=blickAuf(S.p,z),b=blickAuf(p,z),k=1-weich(0,.55,e);return [p,new THREE.Quaternion().setFromEuler(new THREE.Euler(b[1]+(s.x-b0[1])*k,b[0]+dreh(s.y-b0[0])*k,s.z*k,'YXZ'))]}
function kamera(i,u){const R=L.R,K=L.K,S=L.K0,j=Math.max(0,i-1),t=weich(0,.24,u),A=kniend(R,i===0?0:j,i===0?0:folgt(j,1)),B=kniend(R,i,folgt(i,u));let o=A.o.clone().lerp(B.o,t),z=A.ziel.clone().lerp(B.ziel,t),q=richt({o,ziel:z}),fov=54;
  const ein=i===0?weich(0,.40,u):i===6?1-weich(.66,1,u):1;if(ein<1){[o,q]=herum(R,S,o,z,ein);fov=mix(S.fov,fov,ein)}K.position.copy(o);K.quaternion.copy(q);if(Math.abs(K.fov-fov)>1e-3){K.fov=fov;K.updateProjectionMatrix()}K.updateMatrixWorld(true);L.ein=ein}

// ---------- Hände ----------
function haende(i,u){const R=L.R,K=L.K,{Lv,Qv,M,rs,sch}=R,re=Lv.clone().multiplyScalar(rs),vo=Qv.clone().negate(),U=(x,y,z)=>V(0,z,0).addScaledVector(re,x).addScaledVector(vo,y);   // x rechts, y vom Jäger weg, z oben
  const kr=V(1,0,0).applyQuaternion(K.quaternion),kv=V(0,0,-1).applyQuaternion(K.quaternion),ku=V(0,1,0).applyQuaternion(K.quaternion),cam=(x,y,z)=>K.position.clone().addScaledVector(kr,x).addScaledVector(ku,y).addScaledVector(kv,z);
  const weg=s=>()=>hp(cam(s*.36,-.62,.22),U(-s*.3,.2,-1),U(-s*.1,1,-.1),.35),hol=()=>hp(cam(.30,-.44,.30),U(-.3,.2,-1),U(-.1,1,-.1),.7),ruh=s=>()=>hp(cam(s*.25,-.27,.44),U(-s*.35,.15,-1),U(-s*.25,1,-.25),.38);
  const an=(b,n,s,ab)=>()=>{const g=griff(R,b,n),z=n==='oben',gr=b.hb.y>.055,nn=g.n.clone().negate().lerp(z?U(0,.15,-1):gr?U(-s*.8,.05,-.75):U(-s,.12,-.12),gr?.75:.6).normalize();const f=z?U(-s*.22,.86,-.42):gr?U(-s*.22,1,-.12):U(-s*.10,.75,-.62);// tief im Körper: von oben hineingreifen, damit der Arm über die Bauchwand geht
    const tf=(z||b.name==='darm'?0:weich(.03,.11,(R.oben-g.p.y)/M)*(1-weich(.36,.60,b.m)));if(tf>0){f.normalize().lerp(U(-s*.05,.22,-1),tf*.92).normalize();nn.lerp(U(-s*.55,.75,-.1),tf*.8).normalize()}
    f.addScaledVector(nn,-f.dot(nn)).normalize();return hp(g.p.clone().addScaledVector(nn,-(ab||0)-(gr?.010:.004)).add(V(0,(ab||0)*1.4,0)),nn,f,gr?.40:z?.62:.44,gr?.25:z?.6:.35)};
  // Lauf fassen
  const lauf=(k,s)=>()=>{const n=R.seite>0?'L':'R',l=R.H.B[k][n],p=V(0,0,0).setFromMatrixPosition(l[3].matrixWorld),q=V(0,0,0).setFromMatrixPosition(l[4].matrixWorld),d=q.clone().sub(p).normalize(),m=p.lerp(q,.42),nn=U(0,.55,-.8);nn.addScaledVector(d,-nn.dot(d)).normalize();const f=U(-s*.4,1,-.2);f.addScaledVector(d,-f.dot(d)*.6).addScaledVector(nn,-f.dot(nn)).normalize();return hp(m.addScaledVector(nn,-.022),nn,f,.92,.8)};
  let lh=ruh(-1),rh=ruh(1),mess=false;const vk=rs>0?'v':'h',vl=rs>0?'h':'v';
  if(i===0){const M0=(k,s)=>[[.10,weg(s)],[.26,ruh(s)],[.40,lauf(k,s)],[.88,lauf(k,s)],[1,ruh(s)]];lh=()=>spur(u,M0(vl,-1));rh=()=>spur(u,M0(vk,1))}
  else if(i===1){const c=phase(u,.20,.70),fs=kl(c,.01,.985),wo=t=>{const x=kl(t,0,1)*20,k=Math.min(19,Math.floor(x));return R.naht[k].clone().lerp(R.naht[k+1],x-k)};
    const messer=(ab)=>()=>{const f=U(-.32,.80,-.50).addScaledVector(Lv,.22).normalize(),n=U(-.12,-.30,-.95),z={f,n},t=wo(fs);t.y+=-.006+ab;return hp(t.sub(HAND.spitze({f,n:n.clone()})),n,f,.80,.55)};
    // linke Hand hält die Bauchdecke gespannt und zieht sie danach auf
    const fh=rs<0?Math.min(c+.20,.80):Math.max(c-.24,.10),halt=(f0,q0,ab)=>()=>{const p=sch.punkt(f0,R.nah*q0);p.y+=.016+ab;return hp(p,U(.25,.20,-1),U(.30,1,-.35),.20,.1)},zieh=()=>{const f0=rs<0?.44:.24,p=sch.punkt(f0,R.nah*(sch.weite(f0)+.035));p.y+=.014;return hp(p,U(.18,.35,-1),U(.18,1,-.55),.42,.2)};
    rh=()=>spur(u,[[0,ruh(1)],[.05,hol],[.17,messer(.05)],[.20,messer(0)],[.70,messer(0)],[.76,messer(.12)],[.86,weg(1)],[1,ruh(1)]]);lh=()=>spur(u,[[0,ruh(-1)],[.16,halt(fh,.13,0)],[.70,halt(fh,.13,0)],[.78,zieh],[.94,zieh],[1,ruh(-1)]]);mess=u>.05&&u<.86}
  else if(i===2||i===5){const b=i===2?R.darm:R.lunge,e=i===2?.88:.90;const S=(n,s)=>[[0,ruh(s)],[.10,an(b,n,s,.10)],[.19,an(b,n,s,0)],[e,an(b,n,s,0)],[e+.05,an(b,n,s,.05)],[1,ruh(s)]];lh=()=>spur(u,S('links',-1));rh=()=>spur(u,S('rechts',1))}
  else if(i===3){const nA=R.niereA,nB=R.niereB,S=(b,s,a,e)=>{const n=s>0?'rechts':'links';return [[a-.06,ruh(s)],[a-.025,an(b,n,s,.08)],[a,an(b,n,s,0)],[e,an(b,n,s,0)],[e+.03,an(b,n,s,.05)],[e+.07,ruh(s)]]};
    // die Niere, die weiter links liegt, nimmt die linke Hand
    const li=nA.cA.dot(re)<nB.cA.dot(re)?nA:nB,rr=li===nA?nB:nA;lh=()=>u<.5?spur(u,S(R.milz,-1,.07,.29)):spur(u,S(li,-1,.71,.94));rh=()=>spur(u,S(R.leber,1,.38,.62).slice(0,-1).concat(S(rr,1,.71,.94).slice(1)))}
  else if(i===4){const c=phase(u,.16,.52),t=R.zwerch.teile[0],wo=x=>{const j=Math.round(mix(12,32,x)),k=9*45+j,p=V(0,0,0).fromArray(t.g.attributes.position.array,k*3),m=V(0,0,0).fromArray(t.g.attributes.position.array,0);return p.lerp(m,.10).add(R.gruppe.position)},stel=x=>{const a=wo(Math.floor(x*20)/20),b=wo(Math.min(1,(Math.floor(x*20)+1)/20));return a.lerp(b,x*20-Math.floor(x*20))};if(R.zwerch.m===0||!R.zwP)R.zwP=Array.from({length:21},(_,k)=>wo(k/20));
    const rp=x=>{if(!R.zwP)return stel(0);const y=x*20,k=Math.min(19,Math.floor(y));return R.zwP[k].clone().lerp(R.zwP[k+1],y-k)};
    const messer=ab=>()=>{const f=U(-.25,.66,-.72),n=U(-.45,-.35,-.8);const q=rp(c);q.y+=ab;return hp(q.sub(HAND.spitze({f:f.clone(),n:n.clone()})),n,f,.80,.55)};
    rh=()=>spur(u,[[0,ruh(1)],[.04,hol],[.15,messer(.05)],[.17,messer(0)],[.52,messer(0)],[.58,messer(.14)],[.72,weg(1)],[1,ruh(1)]]);lh=()=>spur(u,[[0,ruh(-1)],[.10,an(R.zwerch,'links',-1,.08)],[.17,an(R.zwerch,'links',-1,0)],[.93,an(R.zwerch,'links',-1,0)],[.96,an(R.zwerch,'links',-1,.05)],[1,ruh(-1)]]);mess=u>.05&&u<.72}
  else if(i===6){const S=(k,s)=>[[0,ruh(s)],[.16,lauf(k,s)],[.56,lauf(k,s)],[.66,ruh(s)],[.80,weg(s)]];lh=()=>spur(u,S(vl,-1));rh=()=>spur(u,S(vk,1))}
  HAND.H.mesh.visible=L.ein>.35;HAND.stellen(K,raus(lh()),raus(rh()),mess&&L.ein>.35)}

// ---------- Oberfläche: Schrittname, Knöpfe, Fingerspur ----------
function ui(){if(ui.w)return ui.w;const w=document.createElement('div');w.id='aufbruchUi';w.innerHTML=`<style>
 #aufbruchUi{position:fixed;inset:0;z-index:60;display:none;pointer-events:none;font:15px -apple-system,system-ui,sans-serif;color:#f2efe6;-webkit-user-select:none;user-select:none}
 #aufbruchUi .na{position:absolute;left:calc(10px + env(safe-area-inset-left));top:calc(10px + env(safe-area-inset-top));padding:9px 20px;border-radius:14px;background:rgba(18,21,18,.62);border:1px solid rgba(255,255,255,.17);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);text-align:center;white-space:nowrap;transition:opacity .25s}
 #aufbruchUi .na b{display:block;font-size:19px;font-weight:600}#aufbruchUi .na span{font-size:13px;opacity:.82}
 #aufbruchUi .kn{position:absolute;right:calc(10px + env(safe-area-inset-right));bottom:calc(10px + env(safe-area-inset-bottom));display:flex;gap:6px}
 #aufbruchUi button{pointer-events:auto;font:inherit;height:48px;min-width:48px;padding:0 16px;margin:0;border-radius:12px;background:rgba(18,21,18,.62);border:1px solid rgba(255,255,255,.17);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:inherit;cursor:pointer}
 #aufbruchUi button.an{background:rgba(214,140,52,.9);border-color:rgba(255,220,160,.5);color:#1a1208;font-weight:600}
 #aufbruchUi svg{position:absolute;inset:0;width:100%;height:100%}
 @media(max-height:430px){#aufbruchUi{font-size:13px}#aufbruchUi .na{padding:5px 15px}#aufbruchUi .na b{font-size:16px}#aufbruchUi .na span{font-size:12px}#aufbruchUi button{height:44px;padding:0 12px}}
 </style><svg><path class="a" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="7" stroke-linecap="round"/><path class="b" fill="none" stroke="#ffd9a0" stroke-width="3" stroke-dasharray="2 11" stroke-linecap="round"/><circle class="c" r="19" fill="rgba(255,217,160,.18)" stroke="#ffd9a0" stroke-width="2.5"/></svg><div class="na"><b></b><span></span></div><div class="kn"><button data-k="ab">Abbrechen</button><button data-k="schnell">Schnell</button><button data-k="weiter" class="an">Weiter</button></div>`;
  document.body.appendChild(w);const q=s=>w.querySelector(s);ui.w={w,b:q('.na b'),s:q('.na span'),na:q('.na'),svg:q('svg'),pa:q('.a'),pb:q('.b'),pc:q('.c'),weiter:q('[data-k=weiter]'),schnell:q('[data-k=schnell]'),ab:q('[data-k=ab]')};
  for(const b of w.querySelectorAll('button'))for(const e of ['pointerdown','touchstart'])b.addEventListener(e,x=>x.stopPropagation(),{passive:true});
  ui.w.weiter.onclick=()=>tippen();ui.w.schnell.onclick=()=>schnell();ui.w.ab.onclick=()=>abbrechen();return ui.w}
function anzeige(){const W=ui();if(!L){W.w.style.display='none';return}const S=SCHRITTE[L.i],n=SAUER(L.a)&&S.sau||S.n,C=L.ablauf==='finger'&&!L.schnell,wart=L.wartet;W.w.style.display='block';
  const nam=wart?(SCHRITTE[L.i+1].sau&&SAUER(L.a)||0?SCHRITTE[L.i+1].sau:SCHRITTE[L.i+1].n):n,un=L.ablauf==='tippen'&&!L.schnell?(wart?'Tippen für den nächsten Schritt':'Schritt '+(L.i+1)+' von 7'):C&&L.kern>=0?(S.schnitt?'Am Bauch entlangfahren':S.bogen?'Am Rand entlangfahren':L.i===0?'Zum Drehen ziehen':'Herausziehen'):'Schritt '+(L.i+1)+' von 7',k=nam+'|'+un+'|'+wart+'|'+L.schnell+L.ablauf;
  if(ui.k!==k){ui.k=k;W.b.textContent=nam;W.s.textContent=un;W.weiter.style.display=L.ablauf==='tippen'&&!L.schnell?'block':'none';W.weiter.className=wart?'an':'';W.schnell.style.display=L.schnell?'none':'block'}
  W.na.style.opacity=L.i===6&&L.u>.8?0:1;
  const sp=C&&L.kern>=0&&L.g<.97?spurPunkte():null;W.svg.style.display=sp?'block':'none';if(sp){const d='M'+sp.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L');W.pa.setAttribute('d',d);W.pb.setAttribute('d',d);const x=kl(L.g,0,1)*(sp.length-1),i=Math.min(sp.length-2,Math.floor(x)),z=x-i,r=16+3*Math.sin(L.uhr*5);W.pc.setAttribute('cx',mix(sp[i][0],sp[i+1][0],z));W.pc.setAttribute('cy',mix(sp[i][1],sp[i+1][1],z));W.pc.setAttribute('r',r)}}
const bild=p=>{const q=p.clone().project(L.K);return [(q.x+1)/2*innerWidth,(1-q.y)/2*innerHeight]},imBild=p=>{const q=bild(p);return [kl(q[0],innerWidth*.08,innerWidth*.92),kl(q[1],innerHeight*.10,innerHeight*.84)]};
// Fingerspur auf dem Bildschirm: Schnitt am Bauch, Bogen am Zwerchfell oder vom Organ zum Haufen
function spurPunkte(){const R=L.R,S=SCHRITTE[L.i];if(S.schnitt)return R.naht.filter((_,i)=>i%2===0).map(bild);if(S.bogen&&R.zwP)return R.zwP.filter((_,i)=>i%2===0).map(bild);
  if(L.i===0){const a=imBild(R.at(0,.75,R.boden(R.mi.x,R.mi.z)+.15*R.M)),b=imBild(R.at(0,.1,R.oben+.15*R.M));return Array.from({length:9},(_,i)=>[mix(a[0],b[0],i/8),mix(a[1],b[1],i/8)])}
  const b=L.i===2?R.darm:L.i===5?R.lunge:[R.milz,R.leber,R.niereA][L.kern],A=imBild(b.cA),B=imBild(b.cB),h=Math.min(innerWidth,innerHeight)*.16;return Array.from({length:13},(_,i)=>{const t=i/12;return [mix(A[0],B[0],t)+(b.name==='darm'||b.name==='lunge'?0:0),mix(A[1],B[1],t)-Math.sin(t*Math.PI)*h]})}
// ---------- Bedienung ----------
function runter(e){if(!L||!L.R)return;if(L.ablauf==='tippen'){tippen();return}if(L.ablauf==='finger'){L.finger={id:e.pointerId,x:e.clientX,y:e.clientY};fahr(e)}}
function fahr(e){if(!L||!L.finger||e.pointerId!==L.finger.id||L.kern<0)return;const S=SCHRITTE[L.i],x=e.clientX,y=e.clientY,dx=x-L.finger.x,dy=y-L.finger.y,w=Math.hypot(dx,dy),kl0=Math.min(innerWidth,innerHeight);L.finger.x=x;L.finger.y=y;let zu=w/(kl0*(S.zug?.62:1.05));
  if(!S.zug){const P=spurPunkte();if(P){let b=1e9,bt=0;for(let i=0;i<P.length-1;i++){const ax=P[i][0],ay=P[i][1],bx=P[i+1][0]-ax,by=P[i+1][1]-ay,t=kl(((x-ax)*bx+(y-ay)*by)/(bx*bx+by*by||1),0,1),d=Math.hypot(ax+bx*t-x,ay+by*t-y);if(d<b){b=d;bt=(i+t)/(P.length-1)}}if(b<kl0*.22&&bt>L.gz&&bt<L.gz+.45)zu=Math.max(zu*.4,bt-L.gz);else zu*=.4}}
  L.gz=Math.min(1,L.gz+zu);if(L.gz>.93)L.gz=1}
function rauf(e){if(L&&L.finger&&e.pointerId===L.finger.id){L.finger=null;if(L.gz>.6)L.gz=1}}
function tippen(){if(!L||!L.R||L.schnell)return;if(L.wartet){L.wartet=false;L.i++;L.u=0}else if(L.i<6)L.vorab=true}
function schnell(){if(!L||L.schnell)return;L.schnell=true;if(L.wartet){L.wartet=false;L.i++;L.u=0}let r=(1-L.u)*SCHRITTE[L.i].d;for(let k=L.i+1;k<7;k++)r+=SCHRITTE[k].d;L.tempo=r/3}
// ---------- Start, Schleife, Ende ----------
function start(a,o){o=o||{};if(L)abbrechen();if(!a||!a.glb||a.kk==='fuchs'||a.aufgebrochen)return false;
  const K=o.kamera||camera,sz=o.szene||a.g.parent||scene,b=o.boden,boden=typeof b==='function'?b:typeof b==='number'?()=>b:(x,z)=>heightAt(x,z),ab={A:'tippen',B:'allein',C:'finger'}[o.ablauf]||o.ablauf||'tippen';
  HAND.laden();L={a,o,K,sz,ablauf:ab,i:0,u:0,g:0,gz:0,kern:-1,uhr:0,schnell:false,wartet:false,tempo:ab==='allein'?SUMME/10:1,dom:o.dom||document.getElementById('game')||document.body,K0:{p:K.position.clone(),q:K.quaternion.clone(),fov:K.fov},R:null,it:null};
  L.it=vorarbeit(a,boden,sz);L.dom.addEventListener('pointerdown',runter);addEventListener('pointermove',fahr);addEventListener('pointerup',rauf);addEventListener('pointercancel',rauf);anzeige();return true}
function rechnen(ms){if(L.R)return true;const t0=performance.now();let e;do e=L.it.next();while(!e.done&&performance.now()-t0<ms);if(e.done){L.R=e.value;L.sz.add(L.R.gruppe);if(HAND.da)HAND.zeigen(L.sz,true)}return e.done}
function tick(dt){if(!L)return false;L.uhr+=dt;
  // Während die Lage noch gerechnet wird, geht die Kamera schon in Ruhe los (Anzeige bleibt am Anfang)
  if(!rechnen(4)){return true}if(HAND.da&&!HAND.H.mesh.parent)HAND.zeigen(L.sz,true);if(!HAND.da&&L.uhr<4&&L.i===0&&L.u>.2){return true}
  const S=SCHRITTE[L.i];let du=dt/S.d*L.tempo;L.kern=-1;if(!L.schnell&&L.um>.25&&(L.i===0&&L.u<.4||L.i===6&&L.u>.66))du/=1+1.4*L.um;   // langer Weg um das Stück: etwas mehr Zeit
  if(!L.wartet){if(L.ablauf==='finger'&&!L.schnell){const k=S.kern.findIndex(q=>L.u<q[1]-1e-6);if(k>=0){const [a,b]=S.kern[k];if(L.kNr!==L.i*10+k){L.kNr=L.i*10+k;L.g=L.gz=0}
          if(L.u<a)L.u=Math.min(a,L.u+du);else{L.kern=k;const v=Math.max(dt*1.0,Math.abs(L.gz-L.g)*dt*9);L.g=Math.min(L.gz,L.g+Math.min(v,dt*(b-a)*0+dt*1.5));L.u=a+(b-a)*L.g;if(L.g>=1)L.u=b}}else L.u+=du}
    else L.u+=du;
    if(L.u>=1){if(L.i===6){setze(6,1);beenden(true);return false}if(L.ablauf==='tippen'&&!L.schnell&&!L.vorab){L.u=1;L.wartet=true}else{L.vorab=false;const rest=(L.u-1)*S.d;L.i++;L.u=Math.min(.9,rest/SCHRITTE[L.i].d)}}}
  setze(L.i,L.u);anzeige();return true}
function hoerer(){L.dom.removeEventListener('pointerdown',runter);removeEventListener('pointermove',fahr);removeEventListener('pointerup',rauf);removeEventListener('pointercancel',rauf)}
function kameraZurueck(){const K=L.K,S=L.K0;K.position.copy(S.p);K.quaternion.copy(S.q);K.fov=S.fov;K.updateProjectionMatrix();K.updateMatrixWorld(true)}
function beenden(gut){const l=L,R=l.R,a=l.a;hoerer();kameraZurueck();HAND.zeigen(l.sz,false);L=null;anzeige();
  if(R){a.g.remove(R.hoehle);if(gut){fertigStellen(R)}else{R.stell(R.S0);R.sch.U.uAuf.value=0;R.sch.U.uWeit.value=0;R.sch.saum.visible=false;l.sz.remove(R.gruppe);freigeben(R);a._haltNeu=true;HALTUNG.ruhe(a)}}
  else if(a.haltung&&!gut){a._haltNeu=true;if(a._abR)a._abR();HALTUNG.ruhe(a)}
  if(l.o.fertig)l.o.fertig(a,!!gut)}
function freigeben(R){for(const b of R.bu)for(const t of b.teile)t.g.dispose();R.fleck.geometry.dispose();R.fleck.material.dispose()}
// Endzustand: Stück liegt wie vorher, Bauchschnitt offen (gleich wie HALTUNG.zustand(tier,'auf')), Haufen liegt
function fertigStellen(R){const a=R.a,U=R.sch.U;R.stell(R.S2);if(a.haltung)a.haltung.aufbruch=true;U.uAuf.value=1;U.uLang.value=1;U.uWeit.value=0;U.uLeer.value=1;R.sch.saum.visible=true;R.gruppe.visible=true;a.aufgebrochen=true;a.haltZustand='auf';
  for(const b of R.bu){b.m=-1;bewege(R,b,1);for(const t of b.teile){t.m.visible=true;t.g.computeBoundingSphere();t.m.frustumCulled=true;t.A=t.B=t.K=t.nA=t.nB=null}}R.grund.visible=true;R.fleck.visible=true;R.fleck.material.opacity=.62;R.fleck.scale.set(1,1,1);R.fleck.position.copy(R.gruppe.position).negate();
  a._haltNeu=true;HALTUNG.ruhe(a);a.aufbruchHaufen=R.gruppe;R.gruppe.userData.tier=a}
function abbrechen(){if(!L)return false;if(!L.R)rechnen(1e9);beenden(false);return true}
function haufen(a,o){if(!a||!a.glb||a.kk==='fuchs')return null;if(a.aufbruchHaufen)return a.aufbruchHaufen;if(L&&L.a===a)return L.R?L.R.gruppe:null;o=o||{};const b=o.boden,boden=typeof b==='function'?b:typeof b==='number'?()=>b:(x,z)=>heightAt(x,z),it=vorarbeit(a,boden);let e;do e=it.next();while(!e.done);const R=e.value;a.g.remove(R.hoehle);fertigStellen(R);(o.szene||a.g.parent||scene).add(R.gruppe);return R.gruppe}
Object.assign(AUFBRUCH,{start,tick,abbrechen,schnell,haufen,SCHRITTE,hell(v){HELL.value=v},vorbauen:kk=>{_.bauen(kk);_.hoehle(kk);return HAND.laden()}});
Object.defineProperty(AUFBRUCH,'laeuft',{get:()=>!!L});
Object.assign(_,{setze,rechnen,lauf:()=>L,anzeige,tippen});
})();
