(()=>{const G=HT.SCH,P=G.attributes.position,I=G.index.array,n=P.count;
 const key=i=>P.getX(i).toFixed(3)+','+P.getY(i).toFixed(3)+','+P.getZ(i).toFixed(3),rep=new Int32Array(n),m=new Map();for(let i=0;i<n;i++){const k=key(i),r=m.get(k);if(r==null){m.set(k,i);rep[i]=i}else rep[i]=r}
 const E=new Map();for(let t=0;t<I.length;t+=3){for(let e=0;e<3;e++){const a=rep[I[t+e]],b=rep[I[t+(e+1)%3]],k=a<b?a+'_'+b:b+'_'+a;E.set(k,(E.get(k)||0)+1)}}
 const bv=new Set();for(const [k,c] of E)if(c===1){const [a,b]=k.split('_').map(Number);bv.add(a);bv.add(b)}
 const out=[];
 for(const b of HT.GEW.bases){const v=new THREE.Vector3(),pts=[];for(const i of bv){v.fromBufferAttribute(P,i);if(v.distanceTo(b)<6)pts.push(v.clone())}
  const c=new THREE.Vector3();pts.forEach(p=>c.add(p));c.multiplyScalar(1/pts.length);
  const C=[[0,0,0],[0,0,0],[0,0,0]];pts.forEach(p=>{const d=[p.x-c.x,p.y-c.y,p.z-c.z];for(let i=0;i<3;i++)for(let j=0;j<3;j++)C[i][j]+=d[i]*d[j]/pts.length});
  // kleinster Eigenvektor per inverser Potenzmethode (einfach: Potenzmethode auf (tr*I - C))
  const tr=C[0][0]+C[1][1]+C[2][2];let a=new THREE.Vector3(.3,.2,1).normalize();for(let it=0;it<200;it++){const M=[[tr-C[0][0],-C[0][1],-C[0][2]],[-C[1][0],tr-C[1][1],-C[1][2]],[-C[2][0],-C[2][1],tr-C[2][2]]];a=new THREE.Vector3(M[0][0]*a.x+M[0][1]*a.y+M[0][2]*a.z,M[1][0]*a.x+M[1][1]*a.y+M[1][2]*a.z,M[2][0]*a.x+M[2][1]*a.y+M[2][2]*a.z).normalize()}
  if(a.z<0)a.negate();const rad=pts.reduce((s,p)=>s+p.distanceTo(c),0)/pts.length;
  out.push({n:pts.length,c:c.toArray().map(x=>+x.toFixed(2)),normal:a.toArray().map(x=>+x.toFixed(3)),rad:+rad.toFixed(2),base:b.toArray().map(x=>+x.toFixed(2))})}
 return JSON.stringify(out)})()
