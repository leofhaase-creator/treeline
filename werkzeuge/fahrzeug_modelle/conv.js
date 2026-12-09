// Umwandlung: Fahrzeug-GLB → Treeline-GLB (Meter, vorne = -z, Boden y=0, Mitte zwischen den Achsen)
window.conv=async(cfg)=>{
  bake(cfg.rotY,cfg.s,cfg.shift);
  // Teile sammeln: {mat, geo, kind}
  let items=[];
  if(cfg.drop)window.PARTS=PARTS.filter(P=>!cfg.drop.test(P.name));
  for(const P of PARTS){
    if(cfg.split&&P.geo.attributes.position.count>1000){for(const c of comps(P.geo)){const g=subGeo(P.geo,c);items.push({name:P.name,mat:P.mat,geo:g,bb:bbT(P.geo,c),n:c.length})}}
    else{const g=P.geo;const all=[...Array(g.index?g.index.count/3:g.attributes.position.count/3).keys()];if(!g.index){g.setIndex(all.flatMap(t=>[3*t,3*t+1,3*t+2]))}items.push({name:P.name,mat:P.mat,geo:g,bb:bbT(g,all),n:all.length})}}
  if(cfg.dropComp)items=items.filter(it=>{const c=it.bb.getCenter(new THREE.Vector3()),sz=it.bb.getSize(new THREE.Vector3());return !cfg.dropComp(it,c,sz)});
  // Räder: Teile, deren Mitte nahe an einer Radmitte liegt
  const W=cfg.wheels;const rad=cfg.R;
  for(const it of items){const c=it.bb.getCenter(new THREE.Vector3()),sz=it.bb.getSize(new THREE.Vector3());
    for(let k=0;k<4;k++){const w=W[k];if(Math.abs(c.x-w[0])<cfg.wtolX&&Math.abs(c.y-w[1])<rad*.35&&Math.abs(c.z-w[2])<rad*.35&&sz.y<rad*2.3&&sz.z<rad*2.3&&sz.y>rad*cfg.wmin)it.kind='w'+k}
    if(cfg.isSteer&&cfg.isSteer(it,c))it.kind='steer';
    if(cfg.isGlass&&cfg.isGlass(it))it.glass=true}
  const root=new THREE.Group();root.name='fz';const body=new THREE.Group();body.name='body';root.add(body);
  const matMap=new Map();const M=(m,glass)=>{const k=m.uuid+(glass?'g':'');if(matMap.has(k))return matMap.get(k);let n;
    if(glass){n=new THREE.MeshStandardMaterial({name:'glas',color:0x9fb3c0,transparent:true,opacity:.18,roughness:.1,metalness:0});}
    else{n=new THREE.MeshStandardMaterial({name:m.name,map:m.map||null,normalMap:cfg.normal?m.normalMap||null:null,color:m.color.clone(),roughness:.8,metalness:0,side:THREE.DoubleSide});}
    matMap.set(k,n);return n};
  const merge=(list,off)=>{const by=new Map();for(const it of list){const m=M(it.mat,it.glass);if(!by.has(m))by.set(m,[]);let g=it.geo.toNonIndexed?it.geo:it.geo;by.get(m).push(g)}
    const out=[];for(const [m,gs] of by){const norm=gs.map(g=>{g=g.clone();for(const a of Object.keys(g.attributes))if(!['position','normal','uv'].includes(a))g.deleteAttribute(a);if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));if(!g.attributes.normal)g.computeVertexNormals();
        // nur benutzte Dreiecke behalten
        g=g.toNonIndexed();if(off)g.translate(-off.x,-off.y,-off.z);return g});
      const mg=THREE.BufferGeometryUtils.mergeVertices(THREE.BufferGeometryUtils.mergeBufferGeometries(norm),1e-5);const mesh=new THREE.Mesh(mg,m);out.push(mesh)}return out};
  for(const m of merge(items.filter(i=>!i.kind)))body.add(m);
  const names=['wheel_fl','wheel_fr','wheel_rl','wheel_rr'];const info={wheels:[]};
  for(let k=0;k<4;k++){const L=items.filter(i=>i.kind==='w'+k);const b=new THREE.Box3();L.forEach(i=>b.union(i.bb));const c=new THREE.Vector3(W[k][0],W[k][1],W[k][2]);
    const g=new THREE.Group();g.name=names[k];g.position.copy(c);for(const m of merge(L,c))g.add(m);root.add(g);info.wheels.push({n:L.length,c:c.toArray().map(x=>+x.toFixed(3)),bb:[b.min.toArray(),b.max.toArray()].map(v=>v.map(x=>+x.toFixed(3)))})}
  const SL=items.filter(i=>i.kind==='steer');
  if(SL.length){// Lenkrad: Mitte + Achse (kleinste Streuung der Kranz-Punkte)
    const pts=[];for(const it of SL){const p=it.geo.attributes.position,ix=it.geo.index.array;const seen=new Set();for(let t=0;t<ix.length;t++){if(seen.has(ix[t]))continue;seen.add(ix[t]);pts.push(new THREE.Vector3().fromBufferAttribute(p,ix[t]))}}
    const b=new THREE.Box3();SL.forEach(i=>b.union(i.bb));const c=b.getCenter(new THREE.Vector3());
    // Achse: Kovarianz, kleinster Eigenvektor per Potenziteration auf (tr*I - C)
    const C=[[0,0,0],[0,0,0],[0,0,0]];for(const q of pts){const d=[q.x-c.x,q.y-c.y,q.z-c.z];for(let i=0;i<3;i++)for(let j=0;j<3;j++)C[i][j]+=d[i]*d[j]}
    const tr=C[0][0]+C[1][1]+C[2][2];let v=[0,0.3,1];for(let it=0;it<200;it++){const n=[0,0,0];for(let i=0;i<3;i++)for(let j=0;j<3;j++)n[i]+=((i===j?tr:0)-C[i][j])*v[j];const l=Math.hypot(...n);v=n.map(x=>x/l)}
    let ax=new THREE.Vector3(...v);if(ax.z<0)ax.negate();// zum Fahrer hin (+z)
    const g=new THREE.Group();g.name='lenkrad';g.position.copy(c);g.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),ax);
    const inv=new THREE.Matrix4().compose(c,g.quaternion,new THREE.Vector3(1,1,1)).invert();
    for(const m of merge(SL)){m.geometry.applyMatrix4(inv);g.add(m)}root.add(g);info.steer={c:c.toArray(),ax:ax.toArray(),n:SL.length}}
  const bb=new THREE.Box3().setFromObject(root);info.bb=[bb.min.toArray(),bb.max.toArray()].map(v=>v.map(x=>+x.toFixed(3)));
  window.ROOT=root;sc.add(root);
  info.meshes=0;root.traverse(o=>{if(o.isMesh)info.meshes++});return info};
window.exportGLB=()=>new Promise(res=>new THREE.GLTFExporter().parse(ROOT,buf=>{const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));res(btoa(s))},{binary:true,maxTextureSize:2048}));
