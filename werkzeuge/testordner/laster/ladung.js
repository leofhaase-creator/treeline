'use strict';
// ===================== Geländelaster: Ladung – Holz, Wild, Futtersäcke, Quad; wo sie auf der Pritsche liegen =====================
// Vorhandene Modelle aus dem Spiel (nur gelesen). Jedes Ladestück bekommt ein Höhenbild (3-cm-Raster, Unter- und Oberseite).
// Der Ladeplan sucht damit die tiefste freie Stelle: nichts überlappt, nichts schwebt, nichts ragt über die Bordwand hinaus.
LASTER.LAD=(()=>{
const W=LASTER.W,B=W.bett,Z=.03,NX=Math.round((B.x1-B.x0)/Z),NZ=Math.floor((B.z1-B.z0)/Z+1e-6),V=(x,y,z)=>new THREE.Vector3(x,y,z);
const D={alle:[],Z,NX,NZ};
// ---------- Modelle ----------
const lade=f=>new Promise((ok,nein)=>new THREE.GLTFLoader().load(f,ok,undefined,nein)),vor={};const einmal=(k,fn)=>vor[k]||(vor[k]=fn().catch(e=>{delete vor[k];throw e}));
const TYPEN={holz:{name:'3 Holzpakete',art:'holz',plaetze:1,kg:W.kg.holz*W.holzJePlatz},sack:{name:'2 Futtersäcke',art:'sack',plaetze:1,kg:W.kg.sack*W.saeckeJePlatz},quad:{name:'Quad',art:'quad',plaetze:W.quad,kg:W.kg.quad},
  ricke:{name:'Ricke',src:'deer',lage:'strecke'},rehbock:{name:'Rehbock',src:'deer',lage:'strecke'},bache:{name:'Bache',src:'boar',lage:'gebrochen'},ueberl:{name:'Überläufer',src:'boar',lage:'gebrochen'},alttier:{name:'Alttier',src:'deer',lage:'gebrochen'},hirsch:{name:'Rothirsch',src:'deer',lage:'gebrochen'}};
for(const k in TYPEN)if(TYPEN[k].src)Object.assign(TYPEN[k],{art:'wild',plaetze:1,kg:W.kg[k]});
const wildDa=()=>einmal('wild',async()=>{const l=(g)=>g.scene.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))if(m.map){m.map.encoding=THREE.LinearEncoding;m.needsUpdate=true}});GLBA.deer=await parseGLB('deer.glb.b64.txt');GLBA.boar=await parseGLB('boar.glb.b64.txt');GLBA.reh=await fetch('models/reh.json').then(r=>r.json());prepareRoe();l(GLBA.deer);l(GLBA.boar);GLBA.useIn=()=>true;GLBA.ready=true});
// Stück hinlegen (HALTUNG), Läufe angelegt, dann in feste Flächen umrechnen: kein Skelett mehr je Bild
function backen(typ,nr){const T=TYPEN[typ],mr=Math.random,rn=HALTUNG.zufall('laster'+typ+nr);HT.sofort=true;let a;Math.random=rn;try{a=makeGLBAnimal(typ)}finally{Math.random=mr;HT.sofort=false}
  const n=HALTUNG.liegen(a,typ+nr,0,{lage:T.lage,ort:{x:0,z:0},ry:0,regler:{hals:0,haupt:0,vorn:-70+nr*6,hinten:70-nr*8,ruecken:0}});a.g.updateMatrixWorld(true);const G=new THREE.Group(),v=V(0,0,0),b=new THREE.Box3();
  a.g.traverse(o=>{if(!o.isMesh||o.userData.ana||!o.material||o.material.visible===false)return;let s=o,ok=true;while(s&&s!==a.g.parent){if(!s.visible)ok=false;s=s.parent}if(!ok)return;const q=o.geometry,g=new THREE.BufferGeometry(),p=q.attributes.position,P=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);if(o.isSkinnedMesh)o.boneTransform(i,v);v.applyMatrix4(o.matrixWorld);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z;b.expandByPoint(v)}
    for(const k in q.attributes)if(!/^(position|normal|tangent|skinIndex|skinWeight)$/.test(k))g.setAttribute(k,q.attributes[k]);g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setIndex(q.index);g.computeVertexNormals();glatt(g,q);
    g.setAttribute('ruhe',p);const m=[].concat(o.material)[0],c=m.clone(),km={value:kopfDreh(o,typ)};c.skinning=false;if(c.vertexTangents){c.vertexTangents=false;if(c.normalScale)c.normalScale.y*=-1}
    // Fellmuster und Augen rechnen im Spiel mit der Ruheform und dem Skelett: beides wird hier fest mitgegeben
    c.onBeforeCompile=function(sh,rd){m.onBeforeCompile.call(this,sh,rd);sh.uniforms.kopfM=km;sh.vertexShader='attribute vec3 ruhe;uniform mat3 kopfM;\n'+sh.vertexShader.replace(/mat3\(skinMatrix\)/g,'kopfM').replace(/\bposition\b/g,'ruhe')};c.customProgramCacheKey=()=>m.customProgramCacheKey()+'|laster';const n=new THREE.Mesh(g,c);n.castShadow=n.receiveShadow=true;G.add(n)});
  const mx=(b.min.x+b.max.x)/2,mz=(b.min.z+b.max.z)/2;for(const c of G.children){c.geometry.translate(-mx,-b.min.y,-mz);c.geometry.computeBoundingSphere()}return G}
// Drehung des Kopfes gegen die Ruheform (für den Glanzpunkt im Auge)
function kopfDreh(o,typ){const M=new THREE.Matrix3(),E=EYE_GLOSS[(GLB_VAR[typ]||{}).src];if(!o.isSkinnedMesh||!E)return M;const q=o.geometry.attributes,p=q.position;let b=0,d=1e9;for(let i=0;i<p.count;i++){const e=Math.hypot(p.getX(i)-E.c[0][0],p.getY(i)-E.c[0][1],p.getZ(i)-E.c[0][2]);if(e<d){d=e;b=i}}
  const S=new THREE.Matrix4().multiplyScalar(0),t=new THREE.Matrix4();for(const k of ['getX','getY','getZ','getW']){const w=q.skinWeight[k](b),n=q.skinIndex[k](b);if(!w)continue;t.multiplyMatrices(o.skeleton.bones[n].matrixWorld,o.skeleton.boneInverses[n]);for(let i=0;i<16;i++)S.elements[i]+=t.elements[i]*w}
  return M.setFromMatrix4(t.copy(o.matrixWorld).multiply(o.bindMatrixInverse).multiply(S).multiply(o.bindMatrix))}
// Normalen an Nähten (gleicher Ort, anderer Eckpunkt) zusammenfassen
function glatt(g){const p=g.attributes.position,n=g.attributes.normal,M=new Map();for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)*2e3)+','+Math.round(p.getY(i)*2e3)+','+Math.round(p.getZ(i)*2e3);let e=M.get(k);if(!e)M.set(k,e=[0,0,0,[]]);e[0]+=n.getX(i);e[1]+=n.getY(i);e[2]+=n.getZ(i);e[3].push(i)}for(const e of M.values())if(e[3].length>1){const l=Math.hypot(e[0],e[1],e[2])||1;for(const i of e[3])n.setXYZ(i,e[0]/l,e[1]/l,e[2]/l)}}
async function vorlage(typ,nr){const T=TYPEN[typ],v=T.src?nr%2:0,k=typ+v;return einmal(k,async()=>{let G;
  if(T.src){await wildDa();G=backen(typ,v)}
  else if(typ==='holz'){const g=await lade('models/bauen/holz.glb');let q=null,m=null;g.scene.traverse(o=>{if(o.isMesh&&(o.name.indexOf('plank_05')===0||o.parent.name.indexOf('plank_05')===0)){q=o.geometry;m=o.material}});m.metalness=0;if(m.map)m.map.encoding=THREE.LinearEncoding;m.needsUpdate=true;G=new THREE.Group();const im=new THREE.InstancedMesh(q,m,45),d=new THREE.Object3D();q.computeBoundingBox();const h=q.boundingBox.max.y-q.boundingBox.min.y,y0=-q.boundingBox.min.y;let i=0,s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
    const ld=new THREE.MeshLambertMaterial({color:0x4a3c2a}),bd=new THREE.MeshLambertMaterial({color:0x2c2f31});const iu=new THREE.InstancedMesh(new THREE.BoxGeometry(.46,.03,.05),ld,6),ib=new THREE.InstancedMesh(new THREE.BoxGeometry(.466,5*h+.008,.022),bd,6);let k=0;for(let p=0;p<3;p++){const y=p*.146+.03;for(let l=0;l<5;l++)for(let c=0;c<3;c++){d.position.set((c-1)*.153,y+y0+l*h,(r()-.5)*.02);d.rotation.set(0,r()<.5?Math.PI:0,0);d.updateMatrix();im.setMatrixAt(i++,d.matrix)}
      for(const z of [-.45,.45]){iu.setMatrixAt(k,new THREE.Matrix4().makeTranslation(0,y-.015,z));ib.setMatrixAt(k++,new THREE.Matrix4().makeTranslation(0,y+2.5*h,z+.09))}}for(const q of [iu,ib]){q.castShadow=true;q.frustumCulled=false;G.add(q)}im.castShadow=im.receiveShadow=true;im.frustumCulled=false;G.add(im);G.userData.kasten=[.466,.03+2*.146+5*h+.004,1.46]}
  else if(typ==='sack'){const g=await lade('models/kirrung/futtersack.glb');G=new THREE.Group();const b=new THREE.Box3().setFromObject(g.scene),z=b.getSize(V()),s=.78/Math.max(z.x,z.z);for(let i=0;i<2;i++){const q=g.scene.clone(true),h=new THREE.Group();q.scale.multiplyScalar(s);q.position.multiplyScalar(s);h.add(q);h.updateMatrixWorld(true);const c=new THREE.Box3().setFromObject(h);q.position.x-=(c.min.x+c.max.x)/2;q.position.z-=(c.min.z+c.max.z)/2;q.position.y-=c.min.y;h.rotation.y=Math.PI/2+i*Math.PI;h.position.y=i*(z.y*s*.9);G.add(h)}G.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.material.metalness=0;if(o.material.map)o.material.map.encoding=THREE.LinearEncoding}})}
  else{const g=await parseGLB('quad.b64.txt');G=new THREE.Group();g.scene.traverse(o=>{if(o.isMesh){o.material.side=THREE.DoubleSide;o.material.roughness=.95;o.material.metalness=0;o.material.color.setScalar(.82);o.castShadow=o.receiveShadow=true}});G.add(g.scene)}
  G.updateMatrixWorld(true);const F=feld(G);gurte(G,F);return {G,F}})}
// ---------- Höhenbild ----------
function feld(G){const b=new THREE.Box3(),L=[],v=V(),I=new THREE.Matrix4();
  if(G.userData.kasten){const [x,y,z]=G.userData.kasten;b.set(V(-x/2,0,-z/2),V(x/2,y,z/2))}else G.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,q=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);q[i*3]=v.x;q[i*3+1]=v.y;q[i*3+2]=v.z;b.expandByPoint(v)}L.push([q,o.geometry.index])});
  const nx=Math.ceil((Math.max(-b.min.x,b.max.x)-1e-4)/Z)*2,nz=Math.ceil((Math.max(-b.min.z,b.max.z)-1e-4)/Z)*2,u=new Float32Array(nx*nz).fill(9),o=new Float32Array(nx*nz).fill(-9);
  if(G.userData.kasten){u.fill(0);o.fill(b.max.y)}else for(const [q,ix] of L){const n=ix?ix.count:q.length/3;for(let i=0;i<n;i+=3){const a=(ix?ix.getX(i):i)*3,c=(ix?ix.getX(i+1):i+1)*3,d=(ix?ix.getX(i+2):i+2)*3,l=Math.max(Math.hypot(q[a]-q[c],q[a+2]-q[c+2]),Math.hypot(q[a]-q[d],q[a+2]-q[d+2]),Math.hypot(q[c]-q[d],q[c+2]-q[d+2])),k=Math.max(1,Math.ceil(l/Z*1.6));
      for(let s=0;s<=k;s++)for(let t=0;t<=k-s;t++){const e=s/k,f=t/k,g=1-e-f,X=q[a]*g+q[c]*e+q[d]*f,Y=q[a+1]*g+q[c+1]*e+q[d+1]*f,zz=q[a+2]*g+q[c+2]*e+q[d+2]*f,j=Math.min(nz-1,Math.max(0,Math.floor(zz/Z+nz/2)))*nx+Math.min(nx-1,Math.max(0,Math.floor(X/Z+nx/2)));if(Y<u[j])u[j]=Y;if(Y>o[j])o[j]=Y}}}
  const F=[{nx,nz,u,o}];for(let r=1;r<4;r++){const P=F[r-1],m=P.nz,n=P.nx,U=new Float32Array(m*n),O=new Float32Array(m*n);for(let j=0;j<P.nz;j++)for(let i=0;i<P.nx;i++){const X=j,ZZ=P.nx-1-i,k=ZZ*m+X;U[k]=P.u[j*P.nx+i];O[k]=P.o[j*P.nx+i]}F.push({nx:m,nz:n,u:U,o:O})}
  F.hoehe=b.max.y;F.b=b.max.x-b.min.x;F.l=b.max.z-b.min.z;for(const f of F){const L=[];for(let j=0;j<f.nz;j++)for(let i=0;i<f.nx;i++)if(f.o[j*f.nx+i]>-5)L.push([(i+.5-f.nx/2)*Z,(j+.5-f.nz/2)*Z,f.u[j*f.nx+i],f.o[j*f.nx+i],i,j]);f.L=L}return F}
// Hebegurte: Hülle des Querschnitts an zwei Stellen, dazu die Punkte für das Seil
function gurte(G,F){const f=F[0],g=new THREE.Group(),P=[];g.name='gurte';const mt=new THREE.MeshLambertMaterial({color:0xc87a1e,side:THREE.DoubleSide});for(const s of [-1,1]){const z0=s*F.l*.24,q=[];for(const c of f.L)if(Math.abs(c[1]-z0)<.05)for(const dx of [-Z/2,Z/2])q.push([c[0]+dx,c[2]],[c[0]+dx,c[3]]);if(q.length<4)continue;q.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const kr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),u=[],o=[];for(const p of q){while(u.length>1&&kr(u[u.length-2],u[u.length-1],p)<=0)u.pop();u.push(p)}for(const p of q.reverse()){while(o.length>1&&kr(o[o.length-2],o[o.length-1],p)<=0)o.pop();o.push(p)}
    const H=u.slice(0,-1).concat(o.slice(0,-1)),m=H.reduce((a,p)=>[a[0]+p[0]/H.length,a[1]+p[1]/H.length],[0,0]),R=H.map(p=>{const d=Math.hypot(p[0]-m[0],p[1]-m[1])||1;return [p[0]+(p[0]-m[0])/d*.006,Math.max(.002,p[1]+(p[1]-m[1])/d*.006)]}),pos=[];for(let i=0;i<R.length;i++){const a=R[i],b=R[(i+1)%R.length];pos.push(a[0],a[1],z0-.025,b[0],b[1],z0-.025,b[0],b[1],z0+.025,a[0],a[1],z0-.025,b[0],b[1],z0+.025,a[0],a[1],z0+.025)}
    const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));ge.computeVertexNormals();g.add(new THREE.Mesh(ge,mt));const ymax=Math.max(...R.map(p=>p[1])),ob=R.filter(p=>p[1]>ymax*.55);P.push([Math.min(...ob.map(p=>p[0])),0,z0],[Math.max(...ob.map(p=>p[0])),0,z0]);for(const k of [P.length-2,P.length-1])P[k][1]=Math.max(...ob.filter(p=>Math.abs(p[0]-P[k][0])<.02).map(p=>p[1]))}
  g.visible=false;G.add(g);G.userData.haken=P}
// ---------- Ladestücke ----------
let nummer=1;
async function neu(typ,nr){const v=await vorlage(typ,nr==null?nummer:nr),T=TYPEN[typ],g=v.G.clone(true);const it={id:nummer++,typ,name:T.name,art:T.art,plaetze:T.plaetze,kg:T.kg,g,F:v.F,haken:v.G.userData.haken,gurt:g.children.find(c=>c.name==='gurte'),ort:'boden',x:0,y:0,z:0,ry:0,yaw:0};g.userData.it=it;D.alle.push(it);return it}
const weg=it=>{if(it.g.parent)it.g.parent.remove(it.g);const i=D.alle.indexOf(it);if(i>=0)D.alle.splice(i,1)};
const auf=()=>D.alle.filter(i=>i.ort==='bett'),unten=()=>D.alle.filter(i=>i.ort==='boden');
const belegt=()=>D.alle.reduce((s,i)=>s+(i.ort==='bett'||i.ort==='haken'&&i.ziel==='bett'?i.plaetze:0),0);
// Höhe der Ladung je Rasterfeld (über dem Pritschenboden)
function karte(ohne){const K=new Float32Array(NX*NZ);for(const it of auf()){if(it===ohne)continue;const f=it.F[it.yaw],i0=Math.round((it.x-B.x0)/Z-f.nx/2),j0=Math.round((it.z-B.z0)/Z-f.nz/2);for(const c of f.L){const i=i0+c[4],j=j0+c[5];if(i<0||j<0||i>=NX||j>=NZ)continue;const h=it.y-B.y+c[3];if(h>K[j*NX+i])K[j*NX+i]=h}}return K}
// Tiefste gute Stelle. nah = {x,z,rad}: nur in der Nähe (Selbst steuern)
const QUADZONE=[B.x1-W.quad*0-1.24,B.z0+2.1];
function finde(it,nah){const K=karte(it),used=belegt(),rest=W.plaetze-used-it.plaetze;if(rest<0)return null;const quadOffen=it.art!=='quad'&&D.alle.some(i=>i.art==='quad'&&i.ort==='boden')&&rest>=W.quad;let best=null;
  const pruef=(r,i0,j0)=>{const f=it.F[r],L=f.L;let y=0,cap=best?best.s:1e9;const x=B.x0+(i0+f.nx/2)*Z,z=B.z0+(j0+f.nz/2)*Z;let s0=(z-f.nz*Z/2-B.z0)*.10+Math.min(x-f.nx*Z/2-B.x0,B.x1-x-f.nx*Z/2)*.12+(it.F.l>it.F.b*1.3&&r%2?.05:0);if(it.art==='wild'&&r>1)s0+=.002;if(it.art==='quad'){if(r%2)return;s0=(z-f.nz*Z/2-B.z0)*.4+(B.x1-x-f.nx*Z/2)*.4+(r?.01:0)}
      if(quadOffen){const ox=x+f.nx*Z/2-QUADZONE[0],oz=QUADZONE[1]-(z-f.nz*Z/2);if(ox>.02&&oz>.02)s0+=9*Math.min(ox,oz)+3}
      if(nah){const d=Math.hypot(x-nah.x,z-nah.z);if(d>nah.rad)return;s0=d*2+(r===nah.yaw?0:.4)}if(s0>=cap)return;
      for(const c of L){const i=i0+c[4],j=j0+c[5];if(i<0||j<0||i>=NX||j>=NZ)return;const h=K[j*NX+i]-c[2];if(h>y){y=h;if(s0+y*6>=cap)return}}
      if(y>.004&&it.art==='quad'||y+it.F.hoehe>B.hoch&&it.art!=='quad')return;
      let luft=0,n=0,a0=9,a1=-9,b0=9,b1=-9;for(const c of L){const g=y+c[2]-K[(j0+c[5])*NX+i0+c[4]];luft+=Math.min(g,.4);n++;if(g<.05){if(c[0]<a0)a0=c[0];if(c[0]>a1)a1=c[0];if(c[1]<b0)b0=c[1];if(c[1]>b1)b1=c[1]}}
      if(y>.03){const lx=f.nx*Z/2,lz=f.nz*Z/2;if(a0>-.12*lx||a1<.12*lx||b0>-.2*lz||b1<.2*lz)return}   // liegt auf beiden Seiten der Mitte auf
      const s=s0+y*6+luft/n*3;if(s<cap)best={s,x,z,yaw:r,y:B.y+y,i0,j0}};
  const yaws=it.F.b===it.F.l?[0]:it.art==='wild'?[0,2,1,3]:[0,1];for(const r of yaws){const f=it.F[r];for(let j=0;j<=NZ-f.nz;j+=2)for(let i=0;i<=NX-f.nx;i+=2)pruef(r,i,j);const f2=it.F[r];if(NX-f2.nx>=0&&(NX-f2.nx)%2)for(let j=0;j<=NZ-f2.nz;j+=2)pruef(r,NX-f2.nx,j)}
  if(best){const b=Object.assign({},best);for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(i||j)pruef(b.yaw,b.i0+i,b.j0+j)}return best}
// Was liegt auf diesem Stück?
function drauf(it){const f=it.F[it.yaw],M=new Map();for(const c of f.L)M.set(Math.round((it.x+c[0]-B.x0)/Z-.5)+','+Math.round((it.z+c[1]-B.z0)/Z-.5),it.y+c[3]);return auf().filter(o=>o!==it&&o.y>it.y-.001&&o.F[o.yaw].L.some(c=>{const h=M.get(Math.round((o.x+c[0]-B.x0)/Z-.5)+','+Math.round((o.z+c[1]-B.z0)/Z-.5));return h!=null&&o.y+c[2]>=h-.02&&o.y+c[3]>h+.02}))}
const drehung=y=>y*Math.PI/2;
function aufBett(it,p,lade){it.ort='bett';it.ziel=null;Object.assign(it,{x:p.x,y:p.y,z:p.z,yaw:p.yaw});lade.add(it.g);it.g.position.set(p.x,p.y,p.z);it.g.rotation.set(0,drehung(p.yaw),0);it.gurt.visible=false;D.zaehlen()}
// Boden (Welt): Neigung des Geländes unter dem Stück
const n1=new THREE.Vector3(),qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),UP=V(0,1,0);
function aufBoden(it,x,z,ry){it.ort='boden';it.ziel=null;const s=Math.sin(ry),c=Math.cos(ry),a=it.F.b/2*.8,b=it.F.l/2*.8,H=(lx,lz)=>heightAt(x+c*lx+s*lz,z-s*lx+c*lz),l=H(-a,0),r=H(a,0),v=H(0,-b),h=H(0,b),ex=V(c*2*a,r-l,-s*2*a),ez=V(s*2*b,h-v,c*2*b);n1.crossVectors(ez,ex).normalize();it.x=x;it.z=z;it.y=Math.max(heightAt(x,z),(l+r+v+h)/4)+.004;it.ry=ry;scene.add(it.g);it.g.position.set(x,it.y,z);qa.setFromUnitVectors(UP,n1);qb.setFromAxisAngle(UP,ry);it.g.quaternion.copy(qa).multiply(qb);it.gurt.visible=false;D.zaehlen()}
D.zaehlen=()=>{const f=LASTER.FAHRT.f;f.plaetze=belegt();f.kg=auf().reduce((s,i)=>s+i.kg,0);f.last=Math.min(1,Math.max(f.kg/W.nutzlast,f.plaetze/W.plaetze));D.neu&&D.neu()};
// Umriss am Boden (für Abstand und „Ladung im Weg“)
const ecken=(it,ry,x,z,p)=>{const s=Math.sin(ry),c=Math.cos(ry),a=it.F.b/2+p,b=it.F.l/2+p;return [[-a,-b],[a,-b],[a,b],[-a,b]].map(([u,v])=>[x+c*u+s*v,z-s*u+c*v])};
function trennt(A,B2){for(const P of [A,B2])for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],nx=b[1]-a[1],nz=a[0]-b[0],m=L=>{let l=1e9,h=-1e9;for(const p of L){const d=p[0]*nx+p[1]*nz;l=Math.min(l,d);h=Math.max(h,d)}return [l,h]},[l1,h1]=m(A),[l2,h2]=m(B2);if(h1<=l2||h2<=l1)return true}return false}
D.imWeg=(x,z,h)=>{const s=Math.sin(h),c=Math.cos(h),a=1.12,b=2.95,F=[[-a,-b],[a,-b],[a,b],[-a,b]].map(([u,v])=>[x+c*u+s*v,z-s*u+c*v]);return unten().some(it=>Math.hypot(it.x-x,it.z-z)<5&&!trennt(F,ecken(it,it.ry,it.x,it.z,0)))};
// Mischungen zum Bereitlegen
D.WAHL={holz:['Holz (24)',Array(8).fill('holz')],reh:['Rehwild (8)',['ricke','rehbock','ricke','ricke','rehbock','ricke','ricke','rehbock']],sau:['Sauen (8)',['bache','ueberl','ueberl','bache','ueberl','bache','ueberl','ueberl']],rot:['Rotwild (8)',['alttier','hirsch','alttier','alttier','alttier','alttier','alttier','alttier']],sack:['Futter (16)',Array(8).fill('sack')],quad:['Quad',['quad']],gemischt:['Gemischt',['quad','ricke','holz','sack']],quadwild:['Quad + Wild',['quad','ricke','rehbock','bache']]};
D.leeren=()=>{for(const it of D.alle.slice())weg(it);D.zaehlen()};
return Object.assign(D,{neu:null,machen:neu,weg,auf,unten,belegt,karte,finde,drauf,aufBett,aufBoden,ecken,trennt,drehung,TYPEN,vorlage})})();
