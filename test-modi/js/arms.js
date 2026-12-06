'use strict';
// ===================== Arme am Gewehr (Ich-Ansicht) =====================
// Arme mit Skelett; Haltung und Repetieren mit der rechten Hand sind je Waffe vorab berechnet (models/arms.json).
const ARMS={data:null,rig:null,bones:[],mesh:null,gun:null};
function armsBuild(a){
  const dec=(t,T)=>{const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
  const TL=new THREE.TextureLoader(),tx=f=>{const t=TL.load('models/'+f);if(THREE.LinearEncoding)t.encoding=THREE.LinearEncoding;t.flipY=false;return t};
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(dec(a.pos,Float32Array),3));
  g.setAttribute('normal',new THREE.BufferAttribute(dec(a.nrm,Int8Array),3,true));g.setAttribute('uv',new THREE.BufferAttribute(dec(a.uv,Float32Array),2));
  const ji=dec(a.ji,Uint8Array),si=new Uint16Array(ji.length);si.set(ji);g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));
  g.setAttribute('skinWeight',new THREE.BufferAttribute(dec(a.jw,Float32Array),4));g.setIndex(new THREE.BufferAttribute(dec(a.idx,Uint32Array),1));
  const mat=new THREE.MeshStandardMaterial({map:tx(a.map),roughness:.85,metalness:0,skinning:true,side:THREE.DoubleSide});if(a.nrmMap)mat.normalMap=tx(a.nrmMap);
  const ibm=dec(a.ibm,Float32Array),inv=[];
  const bones=a.joints.map(n=>{const b=new THREE.Bone();b.name=n;return b});
  a.parent.forEach((p,k)=>{if(p>=0)bones[p].add(bones[k])});
  for(let k=0;k<bones.length;k++){const m=new THREE.Matrix4();m.fromArray(ibm,k*16);inv.push(m)}
  const rig=new THREE.Group();rig.matrixAutoUpdate=false;
  const root=new THREE.Group();root.matrixAutoUpdate=false;root.matrix.fromArray(a.root);rig.add(root);
  a.parent.forEach((p,k)=>{if(p<0)root.add(bones[k])});
  const mesh=new THREE.SkinnedMesh(g,mat);mesh.frustumCulled=false;rig.add(mesh);mesh.bind(new THREE.Skeleton(bones,inv),new THREE.Matrix4());
  Object.assign(ARMS,{data:a,rig,bones,mesh});
}
function armsPose(G,f){
  const B=ARMS.bones;
  for(let k=0;k<B.length;k++){const d=G.idle[k];B[k].position.fromArray(d[0]);B[k].quaternion.fromArray(d[1]);B[k].scale.fromArray(d[2])}
  if(f==null){if(gunHandle){gunHandle.rotation.z=0;gunHandle.position.z=0}return}
  const n=G.frames.length,i=Math.min(n-1,Math.floor(f)),i2=Math.min(n-1,i+1),t=f-i,qa=new THREE.Quaternion(),qb=new THREE.Quaternion();
  ARMS.data.ridx.forEach((k,m)=>{qa.fromArray(G.frames[i][m]);qb.fromArray(G.frames[i2][m]);B[k].quaternion.copy(qa.slerp(qb,t))});
  if(gunHandle){const h0=G.hand[i],h1=G.hand[i2];gunHandle.rotation.z=h0[0]+(h1[0]-h0[0])*t;gunHandle.position.z=h0[1]+(h1[1]-h0[1])*t}
}
function armsMount(){
  if(!ARMS.rig)return;
  if(ARMS.rig.parent)ARMS.rig.parent.remove(ARMS.rig);ARMS.gun=null;
  const id=cfg.weapon,G=ARMS.data.guns[id];
  if(!G||!GUNM[id])return;
  ARMS.rig.matrix.fromArray(G.T);ARMS.rig.matrixWorldNeedsUpdate=true;rifleBody.add(ARMS.rig);ARMS.gun=G;armsPose(G,null);
}
{const _b=buildRifle;buildRifle=function(){const r=_b.apply(this,arguments);armsMount();return r}}
{const _u=updateViewmodel;updateViewmodel=function(dt,sm){
  _u.apply(this,arguments);
  const G=ARMS.gun;if(!G)return;
  if(boltT<1&&W().type==='bolt')armsPose(G,boltT*(G.frames.length-1));else armsPose(G,null);
}}
if(typeof fetch==='function')fetch('models/arms.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(a=>{armsBuild(a);armsMount()}).catch(()=>{});
