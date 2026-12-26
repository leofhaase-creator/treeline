'use strict';
// ===================== Aufbrechen, Teil 4: beide Hände in den Handschuhen des Spiels und das Jagdmesser (erweitert AUFBRUCH) =====================
// Modell: models/arms.json (dasselbe wie am Gewehr, arms.js). Die Knochen werden hier frei gestellt: Ziel ist immer die Handfläche.
// Eine Hand-Vorgabe: {p: Auflagepunkt der Handfläche, n: Richtung aus der Handfläche heraus (zum Organ), f: Richtung der Finger, k: Krümmung 0..1, d: Daumen 0..1}
(()=>{
const {V,kl,mix,weich,zug,kurve,fertig,rausch}=AUFBRUCH._,M4=()=>new THREE.Matrix4(),CM=.01;
const FI=[['point1','point2','point3'],['middle1','middle2','middle3'],['palm','ring1','ring2','ring3'],['pink1','pink2','pink3']];
let H=null,lade=null;
const basis=(f,n)=>{const a=f.clone().normalize(),b=n.clone().addScaledVector(a,-n.dot(a)).normalize();return M4().makeBasis(b.clone().cross(a),b,a)};
function laden(){if(lade)return lade;const D=typeof ARMS!=='undefined'&&ARMS.data?Promise.resolve(ARMS.data):fetch('models/arms.json').then(r=>{if(!r.ok)throw new Error('arms.json');return r.json()});
  return lade=D.then(a=>new Promise(ok=>{const TL=new THREE.TextureLoader();let n=0;const da=()=>{if(++n===2)ok([a,t1,t2])},t1=TL.load('models/'+a.map,da,undefined,da),t2=TL.load('models/'+a.nrmMap,da,undefined,da);for(const t of [t1,t2]){t.flipY=false;t.encoding=THREE.LinearEncoding}})).then(([a,map,nrm])=>{
    const dec=(t,T)=>{const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)},g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(dec(a.pos,Float32Array),3));g.setAttribute('normal',new THREE.BufferAttribute(dec(a.nrm,Int8Array),3,true));g.setAttribute('uv',new THREE.BufferAttribute(dec(a.uv,Float32Array),2));g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint16Array(dec(a.ji,Uint8Array)),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(dec(a.jw,Float32Array),4));g.setIndex(new THREE.BufferAttribute(dec(a.idx,Uint32Array),1));
    const mat=new THREE.MeshStandardMaterial({color:0xffffff,map,normalMap:nrm,roughness:.8,metalness:0,skinning:true,side:THREE.DoubleSide}),ib=dec(a.ibm,Float32Array),B=[],I=[],R=[];
    a.joints.forEach((n,k)=>{const b=new THREE.Bone();b.name=n;b.matrixAutoUpdate=false;B.push(b);const m=M4().fromArray(ib,k*16);I.push(m);R.push(m.clone().invert())});
    const mesh=new THREE.SkinnedMesh(g,mat);mesh.frustumCulled=false;mesh.castShadow=true;mesh.matrixAutoUpdate=false;mesh.raycast=()=>{};mesh.bind(new THREE.Skeleton(B,I),M4());mesh.visible=false;
    H={mesh,B,R,a,seite:{}};for(const S of ['L','R']){const ix=n=>a.joints.findIndex(j=>j.startsWith(S+'_'+n)),ort=i=>V(0,0,0).setFromMatrixPosition(R[i]),s=ort(ix('arm')),e=ort(ix('elbow')),w=ort(ix('wrist')),mi=ort(ix('middle1')),f=mi.clone().sub(w).normalize(),q=ort(ix('pink1')).sub(ort(ix('point1'))),n=q.clone().cross(f);if(n.y>0)n.negate();n.addScaledVector(f,-n.dot(f)).normalize();
      const kett=[];for(const F of FI){let L=F.map(x=>ix(x));kett.push(L)}const kind=i=>{const o=[];a.parent.forEach((p,k)=>{if(p===i)o.push(k,...kind(k))});return o};
      H.seite[S]={i:{arm:ix('arm'),elb:ix('elbow'),wri:ix('wrist')},s,e,w,f,n,La:s.distanceTo(e)*CM,Lb:e.distanceTo(w)*CM,alle:kind(ix('wrist')),fl:w.clone().lerp(mi,.80).addScaledVector(n,1.7),fing:FI.map(F=>F.map(x=>({i:ix(x),o:ort(ix(x)),n:x}))),dau:['thumb1','thumb2','thumb3'].map(x=>({i:ix(x),o:ort(ix(x))})),kind}}
    H.messer=messer();return H}).catch(e=>{console.warn('Hände nicht geladen:',e&&e.message);lade=null;return null})}
// ---------- Jagdmesser: Klinge 11 cm, Holzgriff, Messing ----------
// Eigener Raum: Griffmitte im Ursprung, Klinge nach +z, Schneide nach −y (Meter)
function messer(){const g=new THREE.Group(),st=new THREE.MeshStandardMaterial({color:0xc3c9cc,roughness:.24,metalness:.55,side:THREE.DoubleSide}),ho=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.5,metalness:0,side:THREE.DoubleSide}),me=new THREE.MeshStandardMaterial({color:0xb08d46,roughness:.35,metalness:.6});
  const n=18,p=[],ix=[],ro=t=>.0125-.012*weich(.62,1,t)*Math.pow(t,1.5),un=t=>-.0125+.0125*Math.pow(weich(.55,1,t),1.6);for(let i=0;i<=n;i++){const t=i/n,z=.058+t*.112,o=ro(t),u=t>=1?o:un(t),d=.0017*(1-weich(.7,1,t)*.8),m=mix(o,u,.55);p.push(-d,o,z, d,o,z, d,m,z, 0,u,z, -d,m,z)}
  for(let i=0;i<n;i++)for(let j=0;j<5;j++){const a=i*5+j,b=i*5+(j+1)%5;ix.push(a,a+5,b,b,a+5,b+5)}const k=new THREE.BufferGeometry();k.setAttribute('position',new THREE.Float32BufferAttribute(p,3));k.setIndex(ix);const k2=k.toNonIndexed();k2.computeVertexNormals();const kl1=new THREE.Mesh(k2,st);kl1.castShadow=true;
  const gr=zug(Array.from({length:13},(_,i)=>V(0,-.0025*Math.sin(i/12*Math.PI*1.0),-.058+i/12*.112)),(t)=>[.0092*(1+.16*Math.sin(t*7.5)),.0135*(1+.13*Math.sin(t*7.5-.6))],V(1,0,0),10,(t,a)=>{const r=rausch(t*5,a*2,3),z=.8+.4*rausch(t*30,Math.sin(a)*4,1);return [.36*z*(.8+r*.4),.215*z*(.8+r*.4),.12*z*(.8+r*.4)]}),gm=new THREE.Mesh(fertig(gr,1),ho);gm.castShadow=true;
  const ku=(z,x,y,l)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(1,1,l,14),me);m.rotation.x=Math.PI/2;m.scale.set(x,1,y);m.position.z=z;m.castShadow=true;return m};g.add(kl1,gm,ku(.056,.0085,.0185,.006),ku(-.060,.0105,.014,.006));g.matrixAutoUpdate=false;g.visible=false;return g}
// ---------- Arme stellen ----------
const _a=V(0,0,0),_b=V(0,0,0),_c=V(0,0,0),T=M4(),X1=M4();
const starr=(p0,p1,R)=>M4().makeTranslation(p1.x,p1.y,p1.z).multiply(R).multiply(M4().makeScale(CM,CM,CM)).multiply(M4().makeTranslation(-p0.x,-p0.y,-p0.z));   // Bindungs-Raum (cm) → Welt
function arm(S,Z,schulter,hinter){const s=H.seite[S],B=H.B,R=H.R,f=Z.f.clone().normalize(),n=Z.n.clone();
  // Hand
  const RH=basis(f,n).multiply(basis(s.f,s.n).transpose()),MH=starr(s.fl,Z.p,RH),W=s.w.clone().applyMatrix4(MH);
  // Ist das Ziel zu weit weg, wird nur der Oberarm länger: die Schulter bleibt hinter der Kamera, so sieht man nie in den Ärmel
  let La=s.La;const L=s.La+s.Lb,d=W.clone().sub(schulter);let l=d.length();const Sx=schulter.clone();if(l>L*.97)La=l/.97-s.Lb;if(l<.16){Sx.copy(W).addScaledVector(d,-.16/Math.max(l,1e-4));l=.16}d.copy(W).sub(Sx).normalize();
  const x=(La*La-s.Lb*s.Lb+l*l)/(2*l),y=Math.sqrt(Math.max(0,La*La-x*x)),pol=hinter.clone().addScaledVector(d,-hinter.dot(d)).normalize(),E=Sx.clone().addScaledVector(d,x).addScaledVector(pol,y);
  // Unterarm folgt der Hand halb in der Drehung, Oberarm dem Ellenbogen
  const up0=s.n,nh=n.clone(),fd=W.clone().sub(E).normalize(),nf=nh.addScaledVector(fd,-nh.dot(fd));if(nf.lengthSq()<.02)nf.copy(pol);nf.normalize().addScaledVector(pol,.35).normalize();
  const RF=basis(fd,nf).multiply(basis(s.w.clone().sub(s.e),up0).transpose()),MF=starr(s.e,E,RF),ud=E.clone().sub(Sx).normalize(),RU=basis(ud,pol).multiply(basis(s.e.clone().sub(s.s),up0).transpose()),MU=starr(s.s,Sx,RU);if(La>s.La){const u=s.e.clone().sub(s.s).normalize(),k=La/s.La-1,D=M4().set(1+k*u.x*u.x,k*u.x*u.y,k*u.x*u.z,0,k*u.x*u.y,1+k*u.y*u.y,k*u.y*u.z,0,k*u.x*u.z,k*u.y*u.z,1+k*u.z*u.z,0,0,0,0,1);MU.multiply(M4().makeTranslation(s.s.x,s.s.y,s.s.z)).multiply(D).multiply(M4().makeTranslation(-s.s.x,-s.s.y,-s.s.z))}
  const set=(i,M)=>{B[i].matrixWorld.multiplyMatrices(M,R[i])};set(s.i.arm,MU);set(s.i.elb,MF);set(s.i.wri,MH);for(const i of s.alle)set(i,MH);
  // Finger krümmen: Gelenk für Gelenk, Achse quer zur Hand
  const ax=s.f.clone().cross(s.n).normalize(),k=Z.k==null?.3:Z.k,dreh=(M,o,a,w)=>M.multiply(M4().makeTranslation(o.x,o.y,o.z)).multiply(M4().makeRotationAxis(a,w)).multiply(M4().makeTranslation(-o.x,-o.y,-o.z));
  s.fing.forEach((F,fi)=>{const M=MH.clone();let j=0;for(const q of F){if(q.n==='palm'){set(q.i,M);continue}const w=[.78,1.15,.85][j]*(k-.12)+(j===0?(Z.sp||0)*0:0);if(j===0)dreh(M,q.o,s.n,(S==='L'?1:-1)*(fi-1.2)*-.07*(Z.sp==null?.5:Z.sp));dreh(M,q.o,ax,w*(1+fi*.05));for(const c of [q.i,...s.kind(q.i)])set(c,M);j++}});
  {const M=MH.clone(),dk=Z.d==null?k*.7:Z.d,ta=s.dau[2].o.clone().sub(s.dau[0].o).normalize(),nach=s.n.clone().multiplyScalar(.9).addScaledVector(s.f,.35).normalize(),axd=ta.clone().cross(nach).normalize();s.dau.forEach((q,j)=>{dreh(M,q.o,axd,[.5,.45,.5][j]*(dk-.15));for(const c of [q.i,...s.kind(q.i)])set(c,M)})}
  return {MH,s,E,W}}
// Messer in der rechten Hand: Griff quer unter den Fingern, Klinge nach vorn
const GRIFF={p:[.2,1.0,-2.2],z:[-.30,.30,.92]};   // im Hand-Raum: quer (zur Daumenseite −), aus der Handfläche, Fingerrichtung (cm)
function messerAn(r,Z){const s=r.s,q=s.f.clone().cross(s.n).normalize(),dm=s.dau[1].o.clone().sub(s.w),vz=dm.dot(q)<0?1:-1;   // vz: q zeigt weg vom Daumen
  const g=GRIFF,at=(v)=>q.clone().multiplyScalar(v[0]*vz).addScaledVector(s.n,v[1]).addScaledVector(s.f,v[2]),z=at(g.z).normalize(),y=s.n.clone().negate();y.addScaledVector(z,-y.dot(z)).normalize();const x=y.clone().cross(z),o=s.fl.clone().add(at(g.p)),m=M4().makeBasis(x,y,z);if(Z.um)m.multiply(M4().makeRotationZ(Math.PI));
  H.messer.matrix.copy(r.MH).multiply(M4().makeTranslation(o.x,o.y,o.z)).multiply(m).multiply(M4().makeScale(100,100,100));H.messer.matrixWorldNeedsUpdate=true}
// Lage der Messerspitze relativ zur Handfläche (Meter), damit die Spitze genau auf dem Schnitt läuft
function spitze(Z){const s=H.seite.R,RH=basis(Z.f.clone().normalize(),Z.n).multiply(basis(s.f,s.n).transpose()),q=s.f.clone().cross(s.n).normalize(),vz=s.dau[1].o.clone().sub(s.w).dot(q)<0?1:-1,g=GRIFF,at=v=>q.clone().multiplyScalar(v[0]*vz).addScaledVector(s.n,v[1]).addScaledVector(s.f,v[2]);return at(g.p).addScaledVector(at(g.z).normalize(),16.6).multiplyScalar(CM).applyMatrix4(RH)}
AUFBRUCH._.HAND={laden,get da(){return !!H},get H(){return H},spitze,
  zeigen(sz,an){if(!H)return;if(an){sz.add(H.mesh,H.messer);H.mesh.visible=true}else{H.mesh.visible=H.messer.visible=false;if(H.mesh.parent)H.mesh.parent.remove(H.mesh);if(H.messer.parent)H.messer.parent.remove(H.messer)}},
  // K = Kamera; L, R = Vorgaben; mess = Messer in der rechten Hand
  stellen(K,L,R,mess){if(!H)return;const r=V(1,0,0).applyQuaternion(K.quaternion),v=V(0,0,-1).applyQuaternion(K.quaternion);v.y=0;v.normalize();const o=V(0,1,0),S=x=>K.position.clone().addScaledVector(r,x).addScaledVector(o,-.33).addScaledVector(v,-.24),po=x=>V(0,-.55,0).addScaledVector(r,x).addScaledVector(v,-.25).normalize();
    arm('L',L,S(-.24),po(-.75));const a=arm('R',R,S(.24),po(.75));H.messer.visible=!!mess;if(mess)messerAn(a,R)}};
})();
