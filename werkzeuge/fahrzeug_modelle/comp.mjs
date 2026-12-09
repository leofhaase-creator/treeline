import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {prune,dedup} from '@gltf-transform/functions';import sharp from 'sharp';
const [inp,out,maxBase,maxNrm,q]=[process.argv[2],process.argv[3],+process.argv[4],+process.argv[5],+(process.argv[6]||78)];
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const doc=await io.read(inp);const root=doc.getRoot();
const role=new Map();for(const m of root.listMaterials()){if(m.getBaseColorTexture())role.set(m.getBaseColorTexture(),'base');if(m.getNormalTexture())role.set(m.getNormalTexture(),'nrm');m.setOcclusionTexture(null);m.setMetallicRoughnessTexture(null);m.setEmissiveTexture(null)}
await doc.transform(prune(),dedup());
for(const t of root.listTextures()){const r=role.get(t)||'base',mx=r==='nrm'?maxNrm:maxBase;const img=sharp(Buffer.from(t.getImage()));const md=await img.metadata();
  const buf=await img.resize({width:Math.min(mx,md.width),height:Math.min(mx,md.height),fit:'fill'}).flatten({background:'#808080'}).jpeg({quality:q,mozjpeg:true}).toBuffer();
  console.log(r,md.width+'x'+md.height,t.getImage().byteLength,'->',buf.length);t.setImage(new Uint8Array(buf)).setMimeType('image/jpeg')}
await io.write(out,doc);
