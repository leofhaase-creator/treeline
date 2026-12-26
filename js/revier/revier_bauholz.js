'use strict';
// ===================== Revier (Test): Holz der Hochsitze, Futterschalen und Salzlecken wie an der Jagdhütte – NUR im Testordner =====================
// Nimmt die Holztextur der Gebäude (gebaeude/texturen/holz.jpg, holz_n.jpg) für die Holzteile der Modelle in models/bauen/ sowie Trog und Pfahl der ersten Kirrung.
// Die Form bleibt. Nur die Texturlage wird je Brett neu gerechnet: Faser entlang der längsten Seite. Der Hochsitz aus dem Foto-Scan bleibt, wie er ist. Kein globaler Name.
(()=>{
const TON={hs_wellblech:0x9c6c46,hs_spitzdach:0x9c6c46,turm:0x966844,turm_hoch:0x966844,schale:0x9c6c46,salzlecke:0x9a6a44,futtertrog:0x9c6c46,pfahl:0x9a6a44},KEIN=/metal|blech|screw|nail/i;
let T=null;function texturen(){if(T)return T;const L=new THREE.TextureLoader(),b=GEBAEUDE.basis+'texturen/',l=n=>new Promise((ok,nein)=>L.load(b+n+'.jpg',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.flipY=false;t.anisotropy=8;ok(t)},undefined,nein));
  return T=Promise.all([l('holz'),l('holz_n')]).then(([a,n])=>{return [a,n]}).catch(e=>{T=null;throw e})}
// zusammenhängende Teile (Bretter, Balken) finden, je Teil die längste Richtung bestimmen und die Textur danach ausrichten (2 m × 1 m je Kachel, Mindestgröße wie am Haus)
function faser(g,m){if(g.userData.rvHolz||!g.attributes.uv)return;g.userData.rvHolz=1;if(!g.attributes.normal)return;const U=new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2),P=g.attributes.position,N=g.attributes.normal,I=g.index,n=P.count,v=new Array(n),k=new THREE.Vector3();for(let i=0;i<n;i++)v[i]=new THREE.Vector3().fromBufferAttribute(P,i).applyMatrix4(m);
  const el=new Int32Array(n).map((_,i)=>i),find=i=>{while(el[i]!==i)i=el[i]=el[el[i]];return i},map=new Map();
  for(let i=0;i<n;i++){const s=Math.round(v[i].x*500)+','+Math.round(v[i].y*500)+','+Math.round(v[i].z*500);if(map.has(s))el[find(i)]=find(map.get(s));else map.set(s,i)}
  const z=I?I.count:n,ix=i=>I?I.getX(i):i;for(let i=0;i<z;i+=3){const a=find(ix(i));el[find(ix(i+1))]=a;el[find(ix(i+2))]=find(a)}
  const teile=new Map();for(let i=0;i<n;i++){const r=find(i);(teile.get(r)||teile.set(r,[]).get(r)).push(i)}const nm=new THREE.Matrix3().getNormalMatrix(m),mi=new THREE.Vector3(),no=new THREE.Vector3(),q=new THREE.Vector3();let nr=0;
  for(const L of teile.values()){nr++;mi.set(0,0,0);for(const i of L)mi.add(v[i]);mi.divideScalar(L.length);let xx=0,xy=0,xz=0,yy=0,yz=0,zz=0;for(const i of L){const a=v[i].x-mi.x,b=v[i].y-mi.y,c=v[i].z-mi.z;xx+=a*a;xy+=a*b;xz+=a*c;yy+=b*b;yz+=b*c;zz+=c*c}
    k.set(xx>=yy&&xx>=zz?1:.1,yy>xx&&yy>=zz?1:.1,zz>xx&&zz>yy?1:.1);for(let j=0;j<24;j++){k.set(xx*k.x+xy*k.y+xz*k.z,xy*k.x+yy*k.y+yz*k.z,xz*k.x+yz*k.y+zz*k.z);const l=k.length();if(l<1e-12){k.set(1,0,0);break}k.divideScalar(l)}
    const du=nr*.37%1,dv=nr*.61%1;for(const i of L){no.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();q.crossVectors(no,k);if(q.lengthSq()<.02)q.set(Math.abs(k.y)<.8?0:1,Math.abs(k.y)<.8?1:0,0);q.normalize();U.setXY(i,v[i].dot(k)/2+du,v[i].dot(q)+dv)}}
  g.setAttribute('uv',U)}
function umstellen(scene,name,t){scene.updateMatrixWorld(true);scene.traverse(o=>{if(!o.isMesh||!o.material||KEIN.test(o.material.name))return;if(!o.geometry.attributes.uv)return;faser(o.geometry,o.matrixWorld);const m=o.material;m.map=t[0];m.normalMap=t[1];m.normalScale=new THREE.Vector2(.9,.9);m.vertexTangents=false;m.roughnessMap=m.metalnessMap=m.aoMap=null;m.color.setHex(TON[name]);m.roughness=.88;m.metalness=0;m.needsUpdate=true})}
const da=new Set();function schau(){for(const n in TON){if(da.has(n))continue;const e=BAU.M[n];if(e&&e.ready&&e.scene){da.add(n);texturen().then(t=>umstellen(e.scene,n,t)).catch(()=>da.delete(n))}}
  if(!da.has('trog')&&KIRRUNG.stelle&&typeof wkGlb==='function'&&started){da.add('trog');for(const n of ['futtertrog','pfahl'])Promise.all([wkGlb(n),texturen()]).then(([g,t])=>{if(g)umstellen(g,n,t)}).catch(()=>{})}}
setInterval(()=>{try{if(typeof started!=='undefined'&&started)schau()}catch(e){console.warn('Bauholz',e)}},900);
})();
