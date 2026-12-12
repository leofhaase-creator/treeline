// Bau-Modelle: Teile wählen, auf Meter/Boden/Mitte bringen, Front = -z, Dreiecke nach Bauteilen (von unten nach oben) sortieren, Texturen JPEG
import {NodeIO,Document} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune,dedup,metalRough,transformPrimitive,getBounds} from '@gltf-transform/functions';import sharp from 'sharp';
const [inp,out,cfgJson]=process.argv.slice(2);const C=JSON.parse(cfgJson);
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const doc=await io.read(inp);const root=doc.getRoot();
await doc.transform(metalRough());
const scene=root.listScenes()[0];
const mul=(a,b)=>{const r=new Array(16).fill(0);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)r[j*4+i]+=a[k*4+i]*b[j*4+k];return r};
const th=(C.rot||0)*Math.PI/180,s=C.scale||1,cs=Math.cos(th),sn=Math.sin(th);
const T=[cs*s,0,-sn*s,0, 0,s,0,0, sn*s,0,cs*s,0, 0,0,0,1];
// Auswahl
const keep=[];for(const n of root.listNodes()){const m=n.getMesh();if(!m)continue;const b=getBounds(n),cx=(b.min[0]+b.max[0])/2;
  const nm=n.getName();let ok=true;if(C.drop&&C.drop.some(d=>nm.includes(d)))ok=false;if(C.xmin!=null&&cx<C.xmin)ok=false;if(C.xmax!=null&&cx>C.xmax)ok=false;
  if(ok)keep.push(n)}
const prims=[];
for(const n of keep){const W=n.getWorldMatrix(),F=mul(T,W);const m=n.getMesh();for(const p of m.listPrimitives()){transformPrimitive(p,F);prims.push(p)}}
// neue Szene: je Primitive ein Knoten
for(const sc of root.listScenes())sc.dispose();for(const n of root.listNodes())n.dispose();
const S=doc.createScene('bau');root.setDefaultScene(S);
const byMat=new Map();
for(const p of prims){const me=doc.createMesh('teil');me.addPrimitive(p);const n=doc.createNode((p.getMaterial()&&p.getMaterial().getName())||'teil').setMesh(me);S.addChild(n)}
await doc.transform(prune());
// Boden y=0, Mitte x/z
let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
for(const me of root.listMeshes())for(const p of me.listPrimitives()){const P=p.getAttribute('POSITION').getArray();for(let i=0;i<P.length;i+=3)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],P[i+k]);mx[k]=Math.max(mx[k],P[i+k])}}
const ox=-(mn[0]+mx[0])/2,oy=-mn[1],oz=-(mn[2]+mx[2])/2;
for(const me of root.listMeshes())for(const p of me.listPrimitives())transformPrimitive(p,[1,0,0,0,0,1,0,0,0,0,1,0,ox,oy,oz,1]);
// Bauteile: zusammenhängende Dreiecke (Position verschweißt), sortiert nach Unterkante → Rang über das ganze Modell
const comps=[];const PR=[];
for(const me of root.listMeshes())for(const p of me.listPrimitives()){
  let I=p.getIndices();const P=p.getAttribute('POSITION').getArray(),nv=P.length/3;
  if(!I){const a=new Uint32Array(nv);for(let i=0;i<nv;i++)a[i]=i;I=doc.createAccessor().setType('SCALAR').setArray(a);p.setIndices(I)}
  const ia=I.getArray(),nt=ia.length/3;const par=new Int32Array(nv);for(let i=0;i<nv;i++)par[i]=i;const f=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x]}return x};const u=(a,b)=>{a=f(a);b=f(b);if(a!==b)par[a]=b};
  const key=new Map();for(let i=0;i<nv;i++){const k=Math.round(P[i*3]*1e3)+','+Math.round(P[i*3+1]*1e3)+','+Math.round(P[i*3+2]*1e3);if(key.has(k))u(i,key.get(k));else key.set(k,i)}
  for(let t=0;t<nt;t++){u(ia[t*3],ia[t*3+1]);u(ia[t*3],ia[t*3+2])}
  const cm=new Map();for(let t=0;t<nt;t++){const r=f(ia[t*3]);let c=cm.get(r);if(!c){c={tris:[],ymin:1e9,ysum:0,p:PR.length};cm.set(r,c)}c.tris.push(t);for(let k=0;k<3;k++){const y=P[ia[t*3+k]*3+1];c.ymin=Math.min(c.ymin,y);c.ysum+=y}}
  PR.push({p,ia,P,nt});for(const c of cm.values())comps.push(c)}
let list=comps;
if(comps.length<(C.minTeile||14)){// zu wenige Teile: nach Dreiecks-Höhe in Scheiben teilen
  list=[];for(const c of comps){const pr=PR[c.p],ys=c.tris.map(t=>({t,y:(pr.P[pr.ia[t*3]*3+1]+pr.P[pr.ia[t*3+1]*3+1]+pr.P[pr.ia[t*3+2]*3+1])/3})).sort((a,b)=>a.y-b.y);
    const n=Math.max(1,Math.round((C.scheiben||24)*c.tris.length/comps.reduce((s,q)=>s+q.tris.length,0)));for(let i=0;i<n;i++){const L=ys.slice(Math.floor(i*ys.length/n),Math.floor((i+1)*ys.length/n));if(!L.length)continue;list.push({tris:L.map(o=>o.t),ymin:L[0].y,ysum:L.reduce((s,o)=>s+o.y,0)*3,p:c.p})}}}
list.sort((a,b)=>(a.ymin-b.ymin)||((a.ysum/a.tris.length)-(b.ysum/b.tris.length)));
list.forEach((c,i)=>c.key=+((i+1)/list.length).toFixed(4));
for(let pi=0;pi<PR.length;pi++){const pr=PR[pi],L=list.filter(c=>c.p===pi);const na=new Uint32Array(pr.ia.length);let o=0;const keys=[];
  for(const c of L){for(const t of c.tris){na[o++]=pr.ia[t*3];na[o++]=pr.ia[t*3+1];na[o++]=pr.ia[t*3+2]}const e=o/3;if(keys.length&&keys[keys.length-1][0]===c.key)keys[keys.length-1][1]=e;else keys.push([c.key,e])}
  pr.p.getIndices().setArray(na);pr.p.setExtras({bau:keys})}
// Texturen
for(const m of root.listMaterials()){for(const e of m.listExtensions())m.setExtension(e.extensionName,null);m.setOcclusionTexture(null);m.setMetallicRoughnessTexture(null);m.setEmissiveTexture(null);m.setMetallicFactor(0);if(m.getRoughnessFactor()<.6)m.setRoughnessFactor(.85);if(C.noNormal)m.setNormalTexture(null);m.setDoubleSided(true)}
await doc.transform(prune(),dedup());
const role=new Map();for(const m of root.listMaterials()){if(m.getBaseColorTexture())role.set(m.getBaseColorTexture(),'base');if(m.getNormalTexture())role.set(m.getNormalTexture(),'nrm')}
for(const t of root.listTextures()){const r=role.get(t)||'base',mxs=r==='nrm'?(C.nrm||512):(C.tex||1024);const img=sharp(Buffer.from(t.getImage()));const md=await img.metadata();
  const buf=await img.resize({width:Math.min(mxs,md.width),height:Math.min(mxs,md.height),fit:'fill'}).flatten({background:'#808080'}).jpeg({quality:80,mozjpeg:true}).toBuffer();
  t.setImage(new Uint8Array(buf)).setMimeType('image/jpeg')}
for(const e of root.listExtensionsUsed())if(!e.listParents||true){try{if(e.extensionName!=='KHR_texture_transform')e.dispose()}catch(x){}}
await io.write(out,doc);
const tris=PR.reduce((s,p)=>s+p.nt,0);
console.log(out,'Größe',((mx[0]-mn[0])).toFixed(2),(mx[1]-mn[1]).toFixed(2),(mx[2]-mn[2]).toFixed(2),'Teile',list.length,'Dreiecke',tris,'Mitte-Versatz',ox.toFixed(2),oy.toFixed(2),oz.toFixed(2));
