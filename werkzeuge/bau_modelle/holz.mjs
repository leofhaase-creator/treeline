import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {prune,dedup,transformPrimitive} from '@gltf-transform/functions';import sharp from 'sharp';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const doc=await io.read(process.argv[2]);const root=doc.getRoot();const s=+process.argv[4];
const mul=(a,b)=>{const r=new Array(16).fill(0);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)r[j*4+i]+=a[k*4+i]*b[j*4+k];return r};
const want=['plank_02','plank_03','plank_04','plank_05','post_01'];const keep=[];
for(const n of root.listNodes()){const m=n.getMesh();if(!m)continue;const w=want.find(x=>n.getName().startsWith(x));if(!w)continue;const F=mul([s,0,0,0,0,s,0,0,0,0,s,0,0,0,0,1],n.getWorldMatrix());
  for(const p of m.listPrimitives()){transformPrimitive(p,F);const P=p.getAttribute('POSITION').getArray();let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<P.length;i+=3)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],P[i+k]);mx[k]=Math.max(mx[k],P[i+k])}
    transformPrimitive(p,[1,0,0,0,0,1,0,0,0,0,1,0,-(mn[0]+mx[0])/2,-mn[1],-(mn[2]+mx[2])/2,1]);console.log(w,(mx[0]-mn[0]).toFixed(2),(mx[1]-mn[1]).toFixed(3),(mx[2]-mn[2]).toFixed(2));keep.push([w,p])}}
for(const sc of root.listScenes())sc.dispose();for(const n of root.listNodes())n.dispose();const S=doc.createScene('holz');root.setDefaultScene(S);
for(const [w,p] of keep){const me=doc.createMesh(w);me.addPrimitive(p);S.addChild(doc.createNode(w).setMesh(me))}
for(const m of root.listMaterials()){for(const e of m.listExtensions())m.setExtension(e.extensionName,null);m.setOcclusionTexture(null);m.setMetallicRoughnessTexture(null);m.setMetallicFactor(0);m.setRoughnessFactor(.9)}
await doc.transform(prune(),dedup());for(const e of root.listExtensionsUsed())e.dispose();
for(const t of root.listTextures()){const nrm=root.listMaterials().some(m=>m.getNormalTexture()===t),mx=nrm?256:512;const buf=await sharp(Buffer.from(t.getImage())).resize(mx,mx,{fit:'fill'}).flatten({background:'#808080'}).jpeg({quality:80,mozjpeg:true}).toBuffer();t.setImage(new Uint8Array(buf)).setMimeType('image/jpeg')}
await io.write(process.argv[3],doc);
