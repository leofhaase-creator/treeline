// Bake: alle Meshes in Weltkoordinaten, gedreht (vorne = -z), skaliert
window.bake=(rotY,scale,shift)=>{G.scene.updateMatrixWorld(true);const M=new THREE.Matrix4().makeTranslation(...(shift||[0,0,0])).multiply(new THREE.Matrix4().makeScale(scale,scale,scale)).multiply(new THREE.Matrix4().makeRotationY(rotY));
  const L=[];G.scene.traverse(o=>{if(o.isMesh)L.push(o)});const out=[];
  for(const o of L){let g=o.geometry.clone();g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(M,o.matrixWorld));
    if(o.matrixWorld.determinant()<0){/* gespiegelt: Dreiecke umdrehen */const ix=g.index;if(ix){const a=ix.array;for(let i=0;i<a.length;i+=3){const t=a[i];a[i]=a[i+2];a[i+2]=t}}}
    out.push({name:o.parent.name||o.name,mat:o.material,geo:g})}
  window.PARTS=out;sc.remove(G.scene);return out.length};
window.bbOf=g=>{g.computeBoundingBox();return g.boundingBox};
// Zusammenhängende Teile eines Meshes (über gleiche Positionen verschweißt)
window.comps=(geo)=>{const p=geo.attributes.position,n=p.count,key=new Map(),rep=new Int32Array(n);
  for(let i=0;i<n;i++){const k=Math.round(p.getX(i)*1e4)+','+Math.round(p.getY(i)*1e4)+','+Math.round(p.getZ(i)*1e4);if(!key.has(k))key.set(k,i);rep[i]=key.get(k)}
  const par=new Int32Array(n);for(let i=0;i<n;i++)par[i]=i;const f=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i};const u=(a,b)=>{a=f(a);b=f(b);if(a!==b)par[a]=b};
  for(let i=0;i<n;i++)u(i,rep[i]);const ix=geo.index.array;for(let i=0;i<ix.length;i+=3){u(ix[i],ix[i+1]);u(ix[i],ix[i+2])}
  const tri=new Map();for(let i=0;i<ix.length;i+=3){const r=f(ix[i]);if(!tri.has(r))tri.set(r,[]);tri.get(r).push(i/3)}
  return [...tri.values()]};
window.subGeo=(geo,tris)=>{const g=geo.clone();const ix=geo.index.array,a=[];for(const t of tris)a.push(ix[3*t],ix[3*t+1],ix[3*t+2]);g.setIndex(a);return g};
window.show=()=>{for(const P of PARTS){const m=new THREE.Mesh(P.geo,P.mat);sc.add(m)}};
window.bbT=(geo,tris)=>{const p=geo.attributes.position,ix=geo.index.array,b=new THREE.Box3(),v=new THREE.Vector3();for(const t of tris)for(let k=0;k<3;k++)b.expandByPoint(v.fromBufferAttribute(p,ix[3*t+k]));return b};
