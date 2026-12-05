'use strict';
// ===================== Treeline – Prüfseite „Organe und Knochen“ (nur Testordner) =====================
// Baut für jede Wildart innere Organe und Knochen in das echte Spielmodell (models/…), passend zu dessen Form:
// Das Modell wird vermessen (Querschnitte entlang des Körpers), dann werden die Teile an Gelenken und Körperlinien ausgerichtet
// und an die Knochen des Modells gehängt. Keine Wirkung im Spiel – nur zum Prüfen.
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);

// ---------- Wildarten (wie im Spiel: GLB_VAR in glbassets.js) ----------
const ART=[['rehbock','Rehbock'],['ricke','Ricke'],['kitz','Kitz'],['hirsch','Rothirsch'],['alttier','Alttier'],['kalb','Kalb'],['keiler','Keiler'],['bache','Bache'],['ueberl','Überläufer'],['frischling','Frischling'],['fuchs','Fuchs']];
const GLB_VAR={
  rehbock:{src:'deer',roe:1,s:.62,antler:'reh',neck:.92,head:1,tint:[1,1,1]},
  ricke:{src:'deer',roe:1,s:.6,neck:.86,head:.98,tint:[1.04,1,.96]},
  kitz:{src:'deer',roe:1,s:.4,neck:.86,head:1.2,tint:[1.06,1,.92],spots:1},
  fuchs:{src:'fox',s:1,neck:1,head:1,tint:[1,1,1]},
  hirsch:{src:'deer',s:1.1,antler:1,neck:1,head:1,tint:[1.22,.86,.66]},
  alttier:{src:'deer',s:.95,antler:0,neck:.8,head:.97,tint:[1.3,.95,.72]},
  kalb:{src:'deer',s:.66,antler:0,neck:.84,head:1.2,tint:[1.38,1,.74]},
  keiler:{src:'boar',s:.85,tusk:1,neck:1.04,head:1.02,tint:[1,1,1]},
  bache:{src:'boar',s:.76,tusk:0,neck:.94,head:.97,tint:[1.05,1,.95]},
  ueberl:{src:'boar',s:.62,tusk:.55,neck:.95,head:1.02,tint:[1.22,1.06,.9]},
  frischling:{src:'boar',s:.38,tusk:0,neck:.95,head:1.2,tint:[1.32,1.04,.84],stripes:1}};

// ---------- Teile: Name, Farbe, Gruppe ----------
const PART={
  gehirn:{n:'Gehirn',c:0xcfa79c,g:'org'},
  herz:{n:'Herz',c:0x7a1a1d,g:'org'},
  lungeL:{n:'Lunge links',c:0xd98d8a,g:'org'},
  lungeR:{n:'Lunge rechts',c:0xc77b7c,g:'org'},
  drossel:{n:'Luftröhre (Drossel)',c:0xe3d2c0,g:'org'},
  zwerch:{n:'Zwerchfell',c:0x9a4434,g:'org'},
  leber:{n:'Leber',c:0x4e1712,g:'org'},
  niere:{n:'Niere',c:0x6a2a24,g:'org',pair:1},
  milz:{n:'Milz',c:0x48202c,g:'org'},
  magen:{n:'Pansen',c:0x9c9378,g:'org'},
  gescheide:{n:'Gescheide (Darm)',c:0xd39a84,g:'org'},
  schaedel:{n:'Schädel',c:0xf0e8d6,g:'bone'},
  hals:{n:'Halswirbel',c:0xe9dcc0,g:'bone'},
  brustw:{n:'Brustwirbel',c:0xe4d5b6,g:'bone'},
  lende:{n:'Lendenwirbel',c:0xdccdab,g:'bone'},
  rippen:{n:'Rippen',c:0xf2ecdf,g:'bone',pair:1},
  brustbein:{n:'Brustbein',c:0xe6d9c6,g:'bone'},
  schulter:{n:'Schulterblatt',c:0xeadfc8,g:'bone',pair:1},
  vlauf:{n:'Vorderlauf-Knochen',c:0xe0d2b8,g:'bone',pair:1},
  becken:{n:'Becken',c:0xe8dcc4,g:'bone'},
  keule:{n:'Keulenknochen',c:0xddcfb2,g:'bone',pair:1}};
const PART_ORDER=['gehirn','herz','lungeL','lungeR','drossel','zwerch','leber','niere','milz','magen','gescheide','schaedel','hals','brustw','lende','rippen','brustbein','schulter','vlauf','becken','keule'];
const hex=c=>'#'+c.toString(16).padStart(6,'0');

// ---------- Szene ----------
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(innerWidth,innerHeight);$('view').appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x1a1714);
const cam=new THREE.PerspectiveCamera(36,innerWidth/innerHeight,.01,100);
scene.add(new THREE.HemisphereLight(0xfff2e0,0x403830,1.1));
const sun=new THREE.DirectionalLight(0xffffff,.8);sun.position.set(3,5,4);scene.add(sun);
const sun2=new THREE.DirectionalLight(0xffe8d0,.35);sun2.position.set(-3,2,-4);scene.add(sun2);
const floor=new THREE.Mesh(new THREE.CircleGeometry(3,48),new THREE.MeshStandardMaterial({color:0x2a2520,roughness:1}));floor.rotation.x=-Math.PI/2;scene.add(floor);
const orb={yaw:Math.PI/2,pitch:.08,dist:3,c:V3(0,.5,0)};
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()});

// ---------- Modelle laden (wie glbassets.js) ----------
function b64buf(t){const b=atob(t.trim()),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
function b64arr(t,T){const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)}
function parseGLB(f){return fetch('models/'+f).then(r=>{if(!r.ok)throw new Error(f);return r.text()}).then(t=>new Promise((res,rej)=>new THREE.GLTFLoader().parse(b64buf(t),'',res,rej)))}
const SRC={},RG={};
async function loadSrc(src){
  if(SRC[src])return SRC[src];
  const G=await parseGLB({deer:'deer.glb.b64.txt',boar:'boar.glb.b64.txt',fox:'fox.glb.b64.txt'}[src]);
  G.scene.traverse(o=>{if(o.isMesh){for(const m of [].concat(o.material))if(m.map){m.map.encoding=THREE.LinearEncoding;m.needsUpdate=true}}});
  if(src==='deer'){try{RG.reh=await fetch('models/reh.json').then(r=>r.json());prepareRoe(G)}catch(e){}}
  return SRC[src]=G;
}
function prepareRoe(G){
  const rd=RG.reh,at=b64arr(rd.attr,Uint8Array);
  G.scene.traverse(o=>{if(o.isSkinnedMesh&&o.geometry.attributes.position.count===rd.n){const S=new Uint8Array(rd.n*4),W=new Uint8Array(rd.n*4);
    for(let i=0;i<rd.n;i++)for(let k=0;k<4;k++){S[i*4+k]=at[i*8+k];W[i*4+k]=at[i*8+4+k]}
    o.geometry.setAttribute('rcS',new THREE.BufferAttribute(S,4,true));o.geometry.setAttribute('rcW',new THREE.BufferAttribute(W,4,true));RG.roeOK=true}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(b64arr(rd.ant.pos,Float32Array),3));g.setAttribute('normal',new THREE.BufferAttribute(b64arr(rd.ant.nrm,Float32Array),3));
  const cl=b64arr(rd.ant.col,Uint8Array),cs=new Uint8Array(cl.length);for(let i=0;i<cl.length;i++)cs[i]=Math.round(Math.pow(cl[i]/255,1/2.2)*255);
  g.setAttribute('color',new THREE.BufferAttribute(cs,3,true));g.setIndex(new THREE.BufferAttribute(b64arr(rd.ant.idx,Uint16Array),1));
  RG.roeAnt=g;RG.roeSpots=[];for(let i=0;i<rd.spots.length;i+=3)RG.roeSpots.push(V3(rd.spots[i],rd.spots[i+1],rd.spots[i+2]));
}
function roeShaderG(m,V){
  const n=RG.roeSpots.length,U={uTint:{value:V3(...V.tint)},uKitz:{value:V.spots?1:0},uSp:{value:RG.roeSpots}};
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
    sh.vertexShader='attribute vec4 rcS;attribute vec4 rcW;varying vec4 vS;varying vec3 vRaw;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvS=rcS;vRaw=position;');
    sh.fragmentShader='varying vec4 vS;varying vec3 vRaw;uniform float uKitz;uniform vec3 uTint;uniform vec3 uSp['+n+'];\n'+sh.fragmentShader.replace('#include <map_fragment>',[
     'vec4 tx=texture2D(map,vUv);vec3 tl=pow(tx.rgb,vec3(2.2));',
     'float L=dot(tl,vec3(.3,.59,.11));float r=pow(clamp(L/max(vS.a*.5,.02),.55,1.5),.8);',
     'vec3 base=vS.rgb*uTint;',
     'if(uKitz>.5){float sp=0.;for(int i=0;i<'+n+';i++){sp=max(sp,smoothstep(2.7,1.7,distance(vRaw,uSp[i])));}base=mix(base,vec3(.84,.78,.68),sp*.85);}',
     'vec3 col=base*r;diffuseColor.rgb*=pow(col,vec3(1./2.2));'].join('\n'))};
  m.customProgramCacheKey=()=>'roeT'+(V.spots?1:0);
}
function stripeShaderG(m){
  m.onBeforeCompile=sh=>{sh.vertexShader='varying vec3 vB;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;');
    sh.fragmentShader='varying vec3 vB;\n'+sh.fragmentShader.replace('#include <map_fragment>',['#include <map_fragment>',
     'float ang=atan(abs(vB.x),vB.y-50.);float st=smoothstep(.1,.85,sin(ang*8.5+sin(vB.z*.05)*.6));',
     'st*=smoothstep(-66.,-52.,vB.z)*(1.-smoothstep(44.,58.,vB.z))*smoothstep(26.,40.,vB.y);',
     'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.45,1.32,1.12)+vec3(.035,.025,.01),st*.45);'].join('\n'))};
  m.customProgramCacheKey=()=>'stripesT';
}
function scaleInPlace(o,k){o.geometry=o.geometry.clone();o.geometry.computeBoundingBox();const c=V3(0,0,0);o.geometry.boundingBox.getCenter(c);o.geometry.translate(-c.x,-c.y,-c.z);
  o.position.add(c.clone().multiply(o.scale).applyQuaternion(o.quaternion));o.scale.multiplyScalar(k)}

// ---------- Geometrie-Helfer ----------
function mergeGeos(list){list=list.filter(Boolean);
  let nv=0,ni=0;for(const g of list){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
  const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),idx=new (nv>65535?Uint32Array:Uint16Array)(ni);let ov=0,oi=0;
  for(const g of list){const p=g.attributes.position,n=g.attributes.normal;pos.set(p.array.subarray(0,p.count*3),ov*3);if(n)nor.set(n.array.subarray(0,p.count*3),ov*3);
    if(g.index){for(let i=0;i<g.index.count;i++)idx[oi+i]=g.index.array[i]+ov;oi+=g.index.count}else{for(let i=0;i<p.count;i++)idx[oi+i]=ov+i;oi+=p.count}ov+=p.count}
  const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(pos,3));r.setAttribute('normal',new THREE.BufferAttribute(nor,3));r.setIndex(new THREE.BufferAttribute(idx,1));r.computeBoundingSphere();return r}
// Stab zwischen zwei Punkten (Knochen), mit verdickten Enden
function rod(a,b,r,r2,seg,cap){const v=b.clone().sub(a),l=v.length();if(l<1e-5)return null;cap=cap||1.35;
  const g=new THREE.CylinderGeometry(r2==null?r:r2,r,l,seg||8,1);const s=new THREE.SphereGeometry(r*cap,8,6),s2=new THREE.SphereGeometry((r2==null?r:r2)*cap*.96,8,6);
  s.translate(0,-l/2,0);s2.translate(0,l/2,0);const m=mergeGeos([g,s,s2]);
  const q=new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),v.normalize());m.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q));m.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);return m}
function tubeAlong(pts,r,seg,rad,closed){const c=new THREE.CatmullRomCurve3(pts,!!closed);return new THREE.TubeGeometry(c,seg||Math.max(8,pts.length*4),r,rad||6,!!closed)}
// Röhre mit wechselndem Radius (Schädel, Becken)
function tubeVar(pts,radii,seg,rad){const c=new THREE.CatmullRomCurve3(pts),N=seg||24,RR=rad||10,pos=[],ind=[];const up=V3(0,1,0);
  for(let i=0;i<=N;i++){const t=i/N,p=c.getPointAt(t),tg=c.getTangentAt(t);let n=up.clone().cross(tg);if(n.lengthSq()<1e-6)n=V3(1,0,0).cross(tg);n.normalize();const b=tg.clone().cross(n).normalize();
    const f=t*(radii.length-1),k=Math.min(radii.length-2,Math.floor(f)),R0=[].concat(radii[k]),R1=[].concat(radii[k+1]),r=[lerp(R0[0],R1[0],f-k),lerp(R0[1]??R0[0],R1[1]??R1[0],f-k)];
    for(let j=0;j<RR;j++){const a=j/RR*Math.PI*2;pos.push(p.x+n.x*Math.cos(a)*r[0]+b.x*Math.sin(a)*r[1],p.y+n.y*Math.cos(a)*r[0]+b.y*Math.sin(a)*r[1],p.z+n.z*Math.cos(a)*r[0]+b.z*Math.sin(a)*r[1])}}
  for(let i=0;i<N;i++)for(let j=0;j<RR;j++){const a=i*RR+j,b=i*RR+(j+1)%RR,c2=a+RR,d=b+RR;ind.push(a,c2,b,b,c2,d)}
  const s=pos.length/3;const p0=c.getPointAt(0),p1=c.getPointAt(1);pos.push(p0.x,p0.y,p0.z,p1.x,p1.y,p1.z);
  for(let j=0;j<RR;j++){ind.push(s,(j+1)%RR,j);ind.push(s+1,N*RR+j,N*RR+(j+1)%RR)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ind);g.computeVertexNormals();return g}
// Ellipsoid mit Achsen (a = Längsachse); f verformt die Einheitskugel vorher
function ellip(c,ax,r,seg,f){const g=new THREE.SphereGeometry(1,seg||18,Math.round((seg||18)*.7));const p=g.attributes.position,v=V3(0,0,0);
  const [X,Y,Z]=ax;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);if(f)f(v);const w=c.clone().addScaledVector(X,v.x*r[0]).addScaledVector(Y,v.y*r[1]).addScaledVector(Z,v.z*r[2]);p.setXYZ(i,w.x,w.y,w.z)}
  g.computeVertexNormals();return g}
// Fläche aus einem Raster (Schulterblatt, Darmbein, Zwerchfell), beidseitig sichtbar
function sheet(nu,nv,fn){const pos=[],ind=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const p=fn(i/nu,j/nv);pos.push(p.x,p.y,p.z)}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+1,c=a+nv+1,d=c+1;ind.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ind);g.computeVertexNormals();return g}
// Dicke Platte aus einer Fläche (Vorder- und Rückseite + Rand)
function plate(nu,nv,fn,th){const A=sheet(nu,nv,fn),pa=A.attributes.position,na=A.attributes.normal,n=pa.count,pos=new Float32Array(n*6);
  for(let i=0;i<n;i++)for(let k=0;k<3;k++){pos[i*3+k]=pa.array[i*3+k]+na.array[i*3+k]*th/2;pos[(n+i)*3+k]=pa.array[i*3+k]-na.array[i*3+k]*th/2}
  const ind=[...A.index.array];const back=[];for(let i=0;i<ind.length;i+=3)back.push(ind[i]+n,ind[i+2]+n,ind[i+1]+n);
  const W=nv+1,edge=[];for(let j=0;j<nv;j++)edge.push([j,j+1]);for(let i=0;i<nu;i++)edge.push([i*W+nv,(i+1)*W+nv]);for(let j=nv;j>0;j--)edge.push([nu*W+j,nu*W+j-1]);for(let i=nu;i>0;i--)edge.push([i*W,(i-1)*W]);
  const side=[];for(const [a,b] of edge)side.push(a,b,a+n,b,b+n,a+n);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex([...ind,...back,...side]);g.computeVertexNormals();return g}

// ---------- Modell vermessen: Querschnitte entlang des Körpers ----------
function measure(root,bonesW,Lb){
  const pts=[],tris=[],v=V3(0,0,0);
  root.traverse(o=>{if(o.isSkinnedMesh){const p=o.geometry.attributes.position,o0=pts.length/3;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);o.boneTransform(i,v);v.applyMatrix4(o.matrixWorld);pts.push(v.x,v.y,v.z)}
    const ix=o.geometry.index;if(ix)for(let i=0;i<ix.count;i++)tris.push(ix.array[i]+o0);else for(let i=0;i<p.count;i++)tris.push(i+o0)}});
  const n=pts.length/3;let z0=1e9,z1=-1e9;for(let i=0;i<n;i++){z0=Math.min(z0,pts[i*3+2]);z1=Math.max(z1,pts[i*3+2])}
  // Körpermitte (x) aus den Knochen der Wirbelsäule
  const mid=bonesW.slice().sort((a,b)=>a.z-b.z);const cx=z=>{if(z<=mid[0].z)return mid[0].x;for(let i=1;i<mid.length;i++)if(z<=mid[i].z){const t=(z-mid[i-1].z)/(mid[i].z-mid[i-1].z);return lerp(mid[i-1].x,mid[i].x,t)}return mid[mid.length-1].x};
  const NS=90,NB=22,dz=(z1-z0)/NS;
  const top=new Float32Array(NS).fill(NaN),bot=new Float32Array(NS).fill(NaN),W=Array.from({length:NS},()=>new Float32Array(NB));
  // Jedes Dreieck mit den Querschnitt-Ebenen schneiden → Umriss je Querschnitt als Strecken (x1,y1,x2,y2)
  const seg=Array.from({length:NS},()=>[]);
  for(let t=0;t<tris.length;t+=3){const a=tris[t]*3,b=tris[t+1]*3,c=tris[t+2]*3,za=pts[a+2],zb=pts[b+2],zc=pts[c+2];
    const j0=Math.max(0,Math.ceil((Math.min(za,zb,zc)-z0)/dz-.5)),j1=Math.min(NS-1,Math.floor((Math.max(za,zb,zc)-z0)/dz-.5));
    for(let j=j0;j<=j1;j++){const Z=z0+(j+.5)*dz,hit=[];
      for(const [p,q] of [[a,b],[b,c],[c,a]]){const zp=pts[p+2],zq=pts[q+2];if((zp-Z)*(zq-Z)<=0&&zp!==zq){const f=(Z-zp)/(zq-zp);hit.push(lerp(pts[p],pts[q],f),lerp(pts[p+1],pts[q+1],f))}}
      if(hit.length>=4)seg[j].push(hit[0],hit[1],hit[2],hit[3])}}
  for(let j=0;j<NS;j++){const c=cx(z0+(j+.5)*dz),S=seg[j];let t=-1e9,b=1e9;
    // Senkrechte Linie in der Körpermitte: oberstes zusammenhängendes Stück = Rumpf (Läufe darunter zählen nicht)
    for(let dx of [0,.01,-.01,.02,-.02]){const X=c+dx*Lb,ys=[];for(let i=0;i<S.length;i+=4){const x1=S[i],x2=S[i+2];if((x1-X)*(x2-X)>0||x1===x2)continue;ys.push(lerp(S[i+1],S[i+3],(X-x1)/(x2-x1)))}
      if(ys.length<2)continue;ys.sort((p,q)=>q-p);t=ys[0];b=ys[1];for(let k=2;k+1<ys.length;k+=2){if(b-ys[k]<.04*Lb)b=ys[k+1];else break}if(t>b)break}
    if(!(t>b))continue;top[j]=t;bot[j]=b;
    for(let k=0;k<NB;k++){const Y=b+(k+.5)/NB*(t-b);let wl=1e9,wr=1e9;for(let i=0;i<S.length;i+=4){const y1=S[i+1],y2=S[i+3];if((y1-Y)*(y2-Y)>0||y1===y2)continue;const dx=lerp(S[i],S[i+2],(Y-y1)/(y2-y1))-c;if(dx>0)wr=Math.min(wr,dx);else wl=Math.min(wl,-dx)}
      W[j][k]=wl<1e9&&wr<1e9?(wl+wr)/2:Math.min(wl,wr)<1e9?Math.min(wl,wr):0}}
  for(let j=0;j<NS;j++)if(isNaN(top[j])){let a=j;while(a>0&&isNaN(top[a]))a--;let e=j;while(e<NS-1&&isNaN(top[e]))e++;const s=!isNaN(top[a])?a:e;top[j]=top[s];bot[j]=bot[s];W[j].set(W[s])}
  const at=(arr,z)=>{const f=clamp((z-z0)/dz-.5,0,NS-1.001),j=Math.floor(f);return lerp(arr[j],arr[j+1],f-j)};
  const T=z=>at(top,z),Bt=z=>at(bot,z);
  const hwJ=(j,y)=>{const t=top[j],b=bot[j];if(y<b||y>t)return 0;const f=clamp((y-b)/(t-b)*NB-.5,0,NB-1.001),k=Math.floor(f);return lerp(W[j][k],W[j][k+1],f-k)};
  const hw=(z,y)=>{const f=clamp((z-z0)/dz-.5,0,NS-1.001),j=Math.floor(f);return lerp(hwJ(j,y),hwJ(j+1,y),f-j)};
  return {pts,n,z0,z1,cx,T,B:Bt,D:z=>T(z)-Bt(z),hw};
}
// Dicke des Kopfes um eine Achse (für den Schädel, auch wenn der Kopf geneigt ist)
function axisRadius(M,a,b,nb){const ab=b.clone().sub(a),L2=ab.lengthSq(),bins=Array.from({length:nb},()=>[]),v=V3(0,0,0);
  for(let i=0;i<M.n;i++){v.set(M.pts[i*3],M.pts[i*3+1],M.pts[i*3+2]);const t=v.clone().sub(a).dot(ab)/L2;if(t<-.05||t>1.05)continue;const d=v.clone().sub(a).addScaledVector(ab,-t).length();if(d>Math.sqrt(L2)*.8)continue;bins[clamp(Math.floor(t*nb),0,nb-1)].push(d)}
  return bins.map(x=>{if(!x.length)return 0;x.sort((p,q)=>p-q);return x[Math.floor(x.length*.45)]})}

// ---------- Anatomie bauen ----------
const ART_SPEC={ // Anzahl Wirbel/Rippen und Bauart
  deer:{thor:13,lumb:6,trueR:8,rumi:1},boar:{thor:14,lumb:6,trueR:7,rumi:0},fox:{thor:13,lumb:7,trueR:9,rumi:0}};
function buildAnatomy(A){
  const {src,bones,root}=A,sp=ART_SPEC[src],fox=src==='fox';
  const B=(p,noEnd)=>{const k=Object.keys(bones).find(n=>n.startsWith(p)&&(!noEnd||!/_end/.test(n)));return k?bones[k]:null};
  const W=b=>b.getWorldPosition(V3(0,0,0));
  const avg=(a,b)=>a.clone().add(b).multiplyScalar(.5);
  // Gelenke
  const J=fox?{F:[['thigh_fR','leg_fR','shin_fR','claws_fR'],['thigh_fL','leg_fL','shin_fL','claws_fL']],H:[['thigh_bR','leg_bR','shin_bR','foot_bR','claws_bR'],['thigh_bL','leg_bL','shin_bL','foot_bL','claws_bL']],sc:['hip_fR','hip_fL'],
      spine:['Spine_01','Spine_02','Spine_03','Spine_04','Spine_05'],chest:'Spine_05',belly:'Spine_02',liverB:'Spine_04',pelvis:'Spine_01',neck:['neck'],head:'head',nose:'mouth'}
    :{F:[['LegFR1','LegFR2','LegFR3','LegFRAnkle','LegFRDigit11'],['LegFL1','LegFL2','LegFL3','LegFLAnkle','LegFLDigit11']],H:[['LegBR1','LegBR2','LegBR3','LegBRAnkle','LegBRDigit11'],['LegBL1','LegBL2','LegBL3','LegBLAnkle','LegBLDigit11']],sc:['LegFRCollarbone','LegFLCollarbone'],
      spine:['Pelvis','Spine1','Spine2','Chest'],chest:'Chest_',belly:'Spine1',liverB:'Spine2',pelvis:'Pelvis',neck:['Neck1','Neck2','Neck3'],head:'Head',nose:'Nose'};
  const legJ=list=>list.map(n=>B(n,true));
  const FL=J.F.map(legJ),HL=J.H.map(legJ);
  const S=avg(W(FL[0][0]),W(FL[1][0])),E=avg(W(FL[0][1]),W(FL[1][1])),Hh=avg(W(HL[0][0]),W(HL[1][0]));
  const Lb=S.z-Hh.z;
  const neckB=J.neck.map(n=>B(n)).filter(Boolean),headB=B(J.head),noseB=B(J.nose,true);
  const midBones=[...J.spine.map(n=>B(n)).filter(Boolean),...neckB,headB].map(W);
  const M=measure(root,midBones,Lb);A.M=M;A.Lb=Lb;
  const {cx,T,D}=M,Bo=M.B,hw=M.hw;
  const P=(z,yf,xf)=>{const y=Bo(z)+yf*D(z);return V3(cx(z)+(xf||0)*hw(z,y),y,z)};
  // Wirbelsäulen-Linie (Wirbelkörper) und Brustkorb-Grenzen
  const zFirst=S.z-.02*Lb,zLast=Hh.z+(fox?.47:sp.rumi?.40:.42)*Lb,zSac=Hh.z+(fox?.1:.14)*Lb,zTail=Hh.z-.11*Lb;
  const yV=z=>T(z)-lerp(.21,.17,sm(zFirst,zLast,z))*D(z);
  const zMan=S.z-.04*Lb,zXiph=E.z-(fox?.24:.2)*Lb;
  // Zwerchfell als Kuppel: Rückenansatz an der letzten Rippe, Bauchansatz am Schaufelknorpel
  const Dd=V3(cx(zLast),yV(zLast)-.07*D(zLast),zLast+.02*Lb),Dv=V3(cx(zXiph),Bo(zXiph)+.08*D(zXiph),zXiph-.02*Lb);
  const du=Dd.clone().sub(Dv),Ru=du.length()/2;du.normalize();const dn=V3(0,-du.z,du.y);if(dn.z<0)dn.negate();
  const D0=Dd.clone().add(Dv).multiplyScalar(.5),Rx=hw(D0.z,D0.y)*.85,bulge=(fox?.14:.12)*Lb;
  const domeS=p=>{const q=p.clone().sub(D0),a=q.dot(du)/Ru,b=(q.x)/Rx,r2=a*a+b*b;return q.dot(dn)-bulge*Math.max(0,1-r2)};
  // Körperhöhle: unter der Wirbelsäule, über der Bauchdecke, innerhalb der Rippen; Brust vor, Bauch hinter dem Zwerchfell
  const cav=(p,reg,mg)=>{mg=mg||0;const z=p.z,d=D(z);if(z>zFirst+.03*Lb||z<Hh.z-.06*Lb)return false;
    if(p.y>yV(z)-(.05+mg)*d||p.y<Bo(z)+(.05+mg)*d)return false;const w=hw(z,p.y)*(.8-mg);if(Math.abs(p.x-cx(z))>w)return false;
    if(reg==='brust'&&domeS(p)<.012*Lb)return false;if(reg==='bauch'&&domeS(p)>-.012*Lb)return false;return true};
  // Teil an die Körperhöhle anpassen: jeden Punkt so weit zur Mitte ziehen, bis er innen liegt
  const conform=(g,c,ok)=>{const p=g.attributes.position,v=V3(0,0,0),w=V3(0,0,0);
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);if(ok(v))continue;let lo=0,hi=1;
      for(let s=1;s<=10;s++){w.copy(c).lerp(v,s/10);if(!ok(w)){hi=s/10;break}lo=s/10}
      for(let k=0;k<6;k++){const m=(lo+hi)/2;w.copy(c).lerp(v,m);if(ok(w))lo=m;else hi=m}
      w.copy(c).lerp(v,lo*.98);p.setXYZ(i,w.x,w.y,w.z)}p.needsUpdate=true;g.computeVertexNormals();return g};
  const findIn=(c,ok,toward)=>{if(ok(c))return c;for(let k=1;k<=20;k++){const q=c.clone().lerp(toward,k/20);if(ok(q))return q}return c};
  const inEll=(e,p)=>{const q=p.clone().sub(e.c);return (q.dot(e.ax[0])/e.r[0])**2+(q.dot(e.ax[1])/e.r[1])**2+(q.dot(e.ax[2])/e.r[2])**2<1};
  const AX=[V3(1,0,0),V3(0,1,0),V3(0,0,1)];
  const rotX=(ax,ang)=>ax.map(a=>a.clone().applyAxisAngle(V3(1,0,0),ang));
  const parts=[];
  // Jeden Punkt eines Teils innerhalb der Haut halten (Abstand m zur Haut)
  const keepIn=(g,m)=>{if(!g)return g;const p=g.attributes.position,v=V3(0,0,0);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.z=clamp(v.z,M.z0+m,M.z1-m);
      const t=T(v.z)-m,b=Bo(v.z)+m;v.y=t>b?clamp(v.y,b,t):(T(v.z)+Bo(v.z))/2;const c=cx(v.z),w=Math.max(0,hw(v.z,v.y)-m);v.x=clamp(v.x,c-w,c+w);p.setXYZ(i,v.x,v.y,v.z)}
    p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();return g};
  const add=(key,geo,bone,side)=>{if(!geo)return null;const m=new THREE.Mesh(geo,MAT[key]);m.userData={part:key,side:side||0};if(key==='schaedel')m.renderOrder=2;m.frustumCulled=false;parts.push({m,bone});return m};

  // ===== ORGANE =====
  const thorC=V3(cx(lerp(zFirst,Dd.z,.5)),0,lerp(zFirst,Dd.z,.5));
  // Herz: tief in der Brust direkt hinter dem Ellenbogen, Spitze nach unten zum Brustbein
  const zh=E.z-(fox?.05:.04)*Lb,hC=P(zh,fox?.33:.3,0),hd=D(zh),hAx=rotX(AX,-.32);
  const heart={c:hC,ax:hAx,r:[hw(zh,hC.y)*.36,hd*(fox?.17:.16),hd*.12]};
  const hg=ellip(heart.c,heart.ax,heart.r,18,v=>{const k=1+.32*v.y;v.x*=k;v.z*=k});
  conform(hg,hC,p=>cav(p,'brust',.02));add('herz',hg,B(J.chest));
  // Lungenflügel: obere Brust, um das Herz herum, hinten am Zwerchfell
  const yNotch=z=>{const k=1-sm(heart.r[2]*.9,heart.r[2]*1.9,Math.abs(z-zh));return lerp(Bo(z)+.1*D(z),hC.y+heart.r[1]*.55,k)};
  for(const s of [1,-1]){const zc=lerp(zFirst,Dd.z,.48),c=P(zc,.62,.42*s);
    const g=ellip(c,AX,[hw(zc,c.y)*.62,D(zc)*.48,(zFirst-Dd.z)*.62],20);
    const ok=p=>cav(p,'brust',.01)&&(p.x-cx(p.z))*s>hw(p.z,p.y)*.05&&p.y>yNotch(p.z)&&!inEll({c:heart.c,ax:heart.ax,r:heart.r.map(x=>x*1.2)},p);
    conform(g,findIn(c,ok,P(zc,.7,.4*s)),ok);add(s>0?'lungeL':'lungeR',g,B(J.chest),s)}
  // Drossel: Kehlkopf hinter dem Unterkiefer, an der Unterseite des Halses entlang in die Brust, teilt sich über dem Herzen
  {const hb=W(headB),pts=[];const zA=hb.z-(fox?.03:.05)*Lb;const zs=[];
    for(let i=0;i<=5;i++)zs.push(lerp(zA,zFirst+.02*Lb,i/5));
    const yHead=Bo(zA)+.32*D(zA);pts.push(V3(cx(zA),Math.min(yHead,hb.y-.02*Lb),zA+.03*Lb));
    for(let i=1;i<zs.length;i++){const z=zs[i];pts.push(V3(cx(z),Bo(z)+lerp(.24,.42,i/5)*D(z),z))}
    const zb=zh+.05*Lb,bif=P(zb,.6,0);pts.push(bif);
    const gs=[tubeAlong(pts,Lb*(fox?.016:.013),40,8)];
    for(const s of [1,-1])gs.push(tubeAlong([bif,P(zb-.05*Lb,.64,.18*s),P(zb-.12*Lb,.66,.3*s)],Lb*.009,8,6));
    add('drossel',keepIn(mergeGeos(gs),.012*Lb),B(J.chest))}
  // Zwerchfell: dünne Kuppel
  {const g=sheet(10,16,(a,b)=>{const r=Math.sqrt(a)*1.05,th=b*Math.PI*2,u=Math.cos(th)*r,x=Math.sin(th)*r;return D0.clone().addScaledVector(du,u*Ru).add(V3(x*Rx,0,0)).addScaledVector(dn,bulge*Math.max(0,1-r*r)+.004*Lb)});
    {const p=g.attributes.position,v=V3(0,0,0);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const d=D(v.z);v.y=clamp(v.y,Bo(v.z)+.06*d,yV(v.z)-.02*d);const w=hw(v.z,v.y)*.82,c=cx(v.z);v.x=clamp(v.x,c-w,c+w);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals()}
    add('zwerch',g,B(J.liverB))}
  // Leber: direkt hinter dem Zwerchfell; Wiederkäuer fast ganz rechts, Sauen und Fuchs über die Mitte
  const lAx=[V3(1,0,0),du.clone(),dn.clone()];
  const lC=D0.clone().addScaledVector(dn,bulge*.2-(fox?.07:.06)*Lb).addScaledVector(du,sp.rumi?-.05*Ru:-.15*Ru);lC.x=cx(lC.z)-(sp.rumi?.32:0.04)*hw(lC.z,lC.y);
  const liver={c:lC,ax:lAx,r:[hw(lC.z,lC.y)*(sp.rumi?.55:.78),Ru*(sp.rumi?.62:.7),(fox?.11:.09)*Lb]};
  {const g=ellip(liver.c,liver.ax,liver.r,18,v=>{v.z-=.25*v.y*v.y});const ok=p=>cav(p,'bauch',.01);conform(g,findIn(lC,ok,P(lC.z-.1*Lb,.5,0)),ok);add('leber',g,B(J.liverB))}
  // Pansen (Wiederkäuer: linke Bauchhälfte, groß) bzw. einfacher Magen (links hinter der Leber)
  let stom;
  if(sp.rumi){const zc=lerp(Dv.z,Hh.z+.12*Lb,.5),c=P(zc,.45,.32);stom={c,ax:AX,r:[hw(zc,c.y)*.6,D(zc)*.44,(Dv.z-Hh.z)*.42]}}
  else{const zc=liver.c.z-(fox?.13:.12)*Lb,c=P(zc,.5,.3);stom={c,ax:rotX(AX,.35),r:[hw(zc,c.y)*.5,D(zc)*.28,(fox?.12:.13)*Lb]}}
  {const g=ellip(stom.c,stom.ax,stom.r,20,sp.rumi?(v=>{v.y*=1+.15*v.z}):(v=>{v.y+=.25*v.z*v.z-.1}));
    const ok=p=>cav(p,'bauch',.01)&&!inEll(liver,p)&&(!sp.rumi||(p.x-cx(p.z))>-hw(p.z,p.y)*.12);
    conform(g,findIn(stom.c,ok,P(stom.c.z,.45,.4)),ok);add('magen',g,B(J.belly))}
  // Milz: Wiederkäuer flach links am Pansen nahe Zwerchfell; Sau lang am Magen; Fuchs klein
  {const zc=sp.rumi?Dd.z-.07*Lb:stom.c.z-.02*Lb,c=sp.rumi?P(zc,.66,.72):P(zc,.42,.72),ax=sp.rumi?[V3(1,0,0),du.clone(),dn.clone()]:rotX(AX,-.5);
    const r=sp.rumi?[hw(zc,c.y)*.07,D(zc)*.2,.06*Lb]:[hw(zc,c.y)*.08,D(zc)*(fox?.2:.3),.045*Lb];
    const g=ellip(c,ax,r,14);const ok=p=>cav(p,'bauch',-.04);conform(g,findIn(c,ok,stom.c),ok);add('milz',g,B(J.belly))}
  // Nieren: unter den Lendenwirbeln; rechte weiter vorn
  for(const s of [-1,1]){const zc=zLast-(s<0?.02:.1)*Lb,y=yV(zc)-.13*D(zc),c=V3(cx(zc)+s*hw(zc,y)*(sp.rumi&&s>0?.2:.3),y,zc);
    const g=ellip(c,AX,[.04*Lb,.05*Lb,.075*Lb],14,v=>{v.x-=.25*(1-v.z*v.z)*s*(v.x*s<0?1:0)});const ok=p=>cav(p,'bauch',-.04);conform(g,findIn(c,ok,P(zc,.5,0)),ok);add('niere',g,B(J.belly),s)}
  // Gescheide: Darmschlingen; Wiederkäuer rechts hinten unten, sonst der ganze hintere Bauch
  {const zc=sp.rumi?lerp(liver.c.z-.1*Lb,Hh.z+.06*Lb,.55):lerp(stom.c.z-.08*Lb,Hh.z+.02*Lb,.5);
    const c=P(zc,sp.rumi?.32:.36,sp.rumi?-.35:0),ex=hw(zc,c.y)*(sp.rumi?.4:.62),ey=D(zc)*(sp.rumi?.25:.27),ez=sp.rumi?.2*Lb:.2*Lb;
    const ok=p=>cav(p,'bauch',.03)&&!inEll(liver,p)&&!inEll({c:stom.c,ax:stom.ax,r:stom.r.map(x=>x*.92)},p)&&(!sp.rumi||(p.x-cx(p.z))<hw(p.z,p.y)*.1);
    const c0=findIn(c,ok,P(Hh.z+.15*Lb,.4,sp.rumi?-.3:0)),pts=[],NZ=3,NY=2,NX=2,rl=Math.min(ey/NY,ez/NZ)*.95;
    // Schlingen in Schlangenlinie durch den Bereich: je Schlinge ein kleiner Kreis
    for(let ix=0;ix<NX;ix++)for(let iy=0;iy<NY;iy++)for(let iz0=0;iz0<NZ;iz0++){const iz=(iy+ix)%2?NZ-1-iz0:iz0,iy2=ix%2?NY-1-iy:iy;
      const lc=c0.clone().add(V3((ix/(NX-1)-.5)*ex,(iy2/(NY-1)-.5)*ey*1.1,(iz/(NZ-1)-.5)*ez*1.5));
      for(let k=0;k<7;k++){const a=k/7*Math.PI*2+(iz0%2)*.8;let q=lc.clone().add(V3(Math.sin(a*2)*rl*.3,Math.cos(a)*rl,Math.sin(a)*rl));
        if(!ok(q)){let lo=0,hi=1;for(let j=0;j<8;j++){const m=(lo+hi)/2;if(ok(c0.clone().lerp(q,m)))lo=m;else hi=m}q=c0.clone().lerp(q,lo)}pts.push(q)}}
    add('gescheide',tubeAlong(pts,Lb*(fox?.022:.02),pts.length*5,6,false),B(J.belly))}

  // ===== KNOCHEN =====
  // Schädel: aus den Querschnitten des Kopfes (Hinterhaupt am Kopfknochen bis kurz vor die Nasen-/Rüsselspitze)
  {const hb=W(headB),zA=hb.z-(src==='boar'?.02:.05)*Lb,zT=M.z1-(src==='boar'?.035:.03)*Lb,N=9,pts=[],rr=[];
    for(let i=0;i<=N;i++){const t=i/N,z=lerp(zA,zT,t),d=D(z),yc=T(z)-lerp(src==='boar'?.5:.44,.5,t)*d;
      pts.push(V3(cx(z),yc,z));const rv=lerp(src==='boar'?.4:.36,.28,t)*d,rl=hw(z,yc)*lerp(src==='boar'?.66:.8,.66,t);rr.push([Math.max(rl,.012*Lb),Math.max(rv,.012*Lb)])}
    rr[N]=[rr[N][0]*.6,rr[N][1]*.6];
    add('schaedel',keepIn(tubeVar(pts,rr,30,12),.012*Lb),headB);
    // Gehirn: hinten oben in der Hirnschale
    const zc=lerp(zA,zT,src==='boar'?.16:.14),d=D(zc),c=V3(cx(zc),T(zc)-(src==='boar'?.36:.33)*d,zc),r0=rr[1];
    add('gehirn',keepIn(ellip(c,AX,[r0[0]*.58,r0[1]*.5,(zT-zA)*(src==='boar'?.09:.11)],16),.03*Lb),headB)}
  // Wirbel: Körper + Dornfortsatz (+ Querfortsätze bei den Lendenwirbeln)
  const vert=(p,q,r,spH,tr,back)=>{const gs=[rod(p.clone().lerp(q,.1),p.clone().lerp(q,.9),r,r,8,1.08)];const m=p.clone().lerp(q,.5);
    if(spH>0)gs.push(rod(m,m.clone().add(V3(0,spH,-spH*(back||.25))),r*.32,r*.22,5));
    if(tr>0)for(const s of [1,-1])gs.push(rod(m,m.clone().add(V3(s*tr,-tr*.1,0)),r*.25,r*.18,5));return mergeGeos(gs)};
  // Halswirbel entlang der Halsknochen
  {const hb=W(headB),c7=V3(cx(zFirst+.07*Lb),lerp(yV(zFirst+.07*Lb),S.y,.3),zFirst+.07*Lb);
    const ctrl=[hb.clone().add(V3(0,-.05*Lb,-.06*Lb)),...neckB.slice().reverse().map(W).map(p=>{const y=clamp(p.y,Bo(p.z)+.4*D(p.z),T(p.z)-(src==='boar'?.36:.24)*D(p.z));return V3(cx(p.z),y,p.z)}),V3(cx(zFirst),yV(zFirst),zFirst)];
    const ctrlF=ctrl.filter((p,i)=>i===0||i===ctrl.length-1||(p.z<ctrl[0].z-.02*Lb&&p.z>zFirst+.06*Lb));
    const cv=new THREE.CatmullRomCurve3(ctrlF);
    for(let i=0;i<7;i++){const p=cv.getPointAt(i/7),q=cv.getPointAt((i+1)/7),m=p.clone().lerp(q,.5);let best=neckB[0]||headB,bd=1e9;for(const nbn of [...neckB,headB]){const d=W(nbn).distanceTo(m);if(d<bd){bd=d;best=nbn}}
      add('hals',keepIn(vert(p,q,Lb*(src==='boar'?.042:.027),i===1?.03*Lb:.04*Lb*(i/7),.03*Lb*(i>1?1:0),.1),.015*Lb),best)}}
  // Brust- und Lendenwirbel
  {const spine=z=>V3(cx(z),yV(z),z),gsB=[],gsL=[];
    for(let i=0;i<sp.thor;i++){const z0=lerp(zFirst,zLast,i/sp.thor),z1=lerp(zFirst,zLast,(i+1)/sp.thor),zm=(z0+z1)/2,top=T(zm)-.03*D(zm);
      gsB.push(vert(spine(z0),spine(z1),Lb*.03,(top-yV(zm))*(i<5?1:lerp(.9,.55,(i-5)/(sp.thor-5))),0,lerp(.45,.15,i/sp.thor)))}
    for(let i=0;i<sp.lumb;i++){const z0=lerp(zLast,zSac,i/sp.lumb),z1=lerp(zLast,zSac,(i+1)/sp.lumb),zm=(z0+z1)/2;
      gsL.push(vert(spine(z0),spine(z1),Lb*.034,(T(zm)-.04*D(zm)-yV(zm))*.6,hw(zm,yV(zm))*.38,-.15))}
    add('brustw',keepIn(mergeGeos(gsB),.012*Lb),B(J.chest));add('lende',keepIn(mergeGeos(gsL),.012*Lb),B(J.belly))}
  // Rippen: vom Wirbel um die Brustwand; echte Rippen zum Brustbein, falsche zum Rippenbogen
  for(const s of [1,-1]){const gs=[];
    for(let i=0;i<sp.thor;i++){const u=i/(sp.thor-1),zd=lerp(zFirst,zLast,(i+.5)/sp.thor);let zv,yf,toSt=i<sp.trueR;
      if(toSt){zv=lerp(zMan,zXiph,i/(sp.trueR-1));yf=lerp(.14,.07,i/(sp.trueR-1))}else{const w=(i-sp.trueR+1)/(sp.thor-sp.trueR);zv=lerp(zXiph-.03*Lb,zLast-.1*Lb,w);yf=lerp(.12,.5,w)}
      const pts=[];for(let k=0;k<=8;k++){const t=k/8,z=lerp(zd,zv,Math.pow(t,1.2)),y0=yV(zd),y1=Bo(zv)+yf*D(zv),y=lerp(y0,y1,t<.12?t*.3:Math.pow((t-.03)/.97,1.15));
        const wall=hw(z,y)*(.83-.04*u-.14*sm(.55,1,t));let x=t<.14?lerp(.05*Lb,wall,sm(0,.14,t)+.0):wall;if(toSt&&t>.86)x=lerp(wall,.035*Lb,sm(.86,1,t));pts.push(V3(cx(z)+s*x,y,z))}
      gs.push(tubeAlong(pts,Lb*(fox?.01:.012),22,5))}
    add('rippen',keepIn(mergeGeos(gs),.025*Lb),B(J.chest),s)}
  // Brustbein: Glieder vom Brustbeinanfang bis zum Schaufelknorpel
  {const gs=[];for(let i=0;i<6;i++){const za=lerp(zMan,zXiph,i/6),zb=lerp(zMan,zXiph,(i+.82)/6),ya=Bo(za)+lerp(.17,.06,i/6)*D(za),yb=Bo(zb)+lerp(.17,.06,(i+.82)/6)*D(zb);
      gs.push(rod(V3(cx(za),ya,za),V3(cx(zb),yb,zb),Lb*.022,Lb*.022,8))}
    add('brustbein',keepIn(mergeGeos(gs),.015*Lb),B(J.chest))}
  // Schulterblatt: vom Buggelenk schräg nach hinten oben bis unter den Widerrist
  FL.forEach((leg,si)=>{const s=si===0?-1:1,G=W(leg[0]),zD=G.z-(fox?.2:.18)*Lb,Dc=V3(0,T(zD)-.16*D(zD),zD),axv=Dc.clone().sub(G);axv.x=0;const L=axv.length();axv.normalize();const pr=V3(0,axv.z,-axv.y);
    const g=plate(8,4,(a,b)=>{const w=lerp(.05,.2,Math.pow(a,.8))*Lb,p=G.clone().addScaledVector(axv,a*L*.98+.02*L).addScaledVector(pr,(b-.5)*w*(a<.15?1:1));const x=hw(p.z,p.y)*(.93-.06*a);p.x=lerp(G.x,cx(p.z)+s*x,sm(0,.25,a));return p},Lb*.012);
    add('schulter',keepIn(g,.016*Lb),B(J.sc[si])||B(J.chest),s)});
  // Vorderlauf: Oberarm, Unterarm, Röhrbein, Zehen
  // Fuchs: die Gelenk-Knochen des Modells liegen teils außerhalb der Läufe → Lauf-Linie aus der Mitte der Haut, die zu jedem Knochen gehört
  const skinMid=bone=>{let sm0=null,off=0;const L=[];root.traverse(o=>{if(sm0||!o.isSkinnedMesh)return;const bi=o.skeleton.bones.indexOf(bone);if(bi<0){off+=o.geometry.attributes.position.count;return}
      const si=o.geometry.attributes.skinIndex,sw=o.geometry.attributes.skinWeight,c=V3(0,0,0);let n=0;
      const SI=si.array,SW=sw.array,nw=sw.normalized?255:1;for(let i=0;i<si.count;i++)for(let k=0;k<4;k++)if(SI[i*4+k]===bi&&SW[i*4+k]/nw>.45){c.x+=M.pts[(off+i)*3];c.y+=M.pts[(off+i)*3+1];c.z+=M.pts[(off+i)*3+2];n++;L.push(V3(M.pts[(off+i)*3],M.pts[(off+i)*3+1],M.pts[(off+i)*3+2]))}
      if(n){sm0=c.multiplyScalar(1/n);sm0.list=L}});return sm0};
  // Linie durch das Fleisch eines Laufstücks (Hauptachse der zugehörigen Hautpunkte, 10–90 %)
  const segLine=c=>{const L=c.list,ax=V3(0,-1,0);for(let it=0;it<12;it++){const nx=V3(0,0,0);for(const p of L){const d=p.clone().sub(c);nx.addScaledVector(d,d.dot(ax))}if(nx.lengthSq()<1e-12)break;ax.copy(nx.normalize())}
    if(ax.y>0)ax.negate();const ts=L.map(p=>p.clone().sub(c).dot(ax)).sort((a,b)=>a-b);return [c.clone().addScaledVector(ax,ts[Math.floor(ts.length*.1)]),c.clone().addScaledVector(ax,ts[Math.floor(ts.length*.9)])]};
  const legBones=(leg,key,s,rads)=>{let P0=leg.map(b=>b?W(b):null);
    const lines=fox?leg.slice(0,-1).map((b,i)=>{if(!i)return null;const c=b&&skinMid(b);return c&&c.list.length>8?segLine(c):null}):[];
    if(fox&&lines[1]){const j0=W(leg[0]),c0=skinMid(leg[0]);if(c0)j0.x=lerp(cx(j0.z),c0.x,.6);lines[0]=[j0,lines[1][0]]}
    for(let i=0;i<leg.length-1;i++){const a=leg[i];let pa=P0[i],pb=P0[i+1];if(lines[i]){pa=lines[i][0];pb=lines[i][1]}if(!a||!pa||!pb)continue;
      add(key,rod(pa,pb,rads[i]*Lb*.85,rads[i]*Lb*.72,8,1.15),a,s)}};
  FL.forEach((leg,si)=>legBones(leg,'vlauf',si===0?-1:1,fox?[.03,.022,.016,.012]:[.032,.025,.017,.013]));
  HL.forEach((leg,si)=>legBones(leg,'keule',si===0?-1:1,fox?[.022,.014,.009,.008]:[.03,.022,.016,.013,.011]));
  // Becken: Darmbein (Hüfthöcker → Hüftgelenk), Sitzbein, Schambein, Kreuzbein
  {const gs=[],zc=Hh.z;
    for(const leg of HL){const A0=W(leg[0]),s=Math.sign(A0.x-cx(A0.z))||1,zTC=zc+(fox?.2:.22)*Lb,TC=V3(cx(zTC)+s*hw(zTC,T(zTC)-.2*D(zTC))*.62,T(zTC)-.19*D(zTC),zTC);
      const zTI=zc-(fox?.14:.16)*Lb,TI=V3(cx(zTI)+s*.3*hw(zTI,A0.y),Math.min(A0.y,yV(zTI)-.14*D(zTI)),zTI),SI=V3(cx(zSac)+s*.12*Lb,yV(zSac)-.04*D(zSac),zSac);
      gs.push(plate(5,3,(a,b)=>{const e=TC.clone().lerp(SI,b*.85);return e.lerp(A0,a)},Lb*.016));
      gs.push(rod(A0,TI,Lb*.026,Lb*.03,8));gs.push(rod(A0,V3(cx(zc-.05*Lb),A0.y-.12*D(zc),zc-.05*Lb),Lb*.018,Lb*.014,6));gs.push(rod(TI,V3(cx(zTI),TI.y-.05*D(zTI),zTI),Lb*.016,Lb*.014,6))}
    gs.push(rod(V3(cx(zSac),yV(zSac)-.03*D(zSac),zSac),V3(cx(zTail),yV(zTail)-.04*D(zTail),zTail),Lb*.03,Lb*.02,8));
    add('becken',keepIn(mergeGeos(gs),.015*Lb),B(J.pelvis))}
  // Teile an die Knochen hängen (bleiben so in Lage, wenn sich das Tier später bewegt)
  // Geometrie in das Knochen-Koordinatensystem umrechnen (exakt, auch wenn Hals/Kopf ungleichmäßig skaliert sind – attach() würde dort verzerren)
  for(const {m,bone} of parts){if(bone){m.geometry.applyMatrix4(bone.matrixWorld.clone().invert());m.geometry.computeBoundingSphere();bone.add(m)}else A.g.add(m)}
  A.parts=parts.map(p=>p.m);
  A.land={S,E,Hh,Lb,zFirst,zLast,zXiph,cav};
}
const MAT={};for(const k in PART)MAT[k]=new THREE.MeshStandardMaterial({color:PART[k].c,roughness:.55,metalness:0,side:THREE.DoubleSide,emissive:new THREE.Color(PART[k].c).multiplyScalar(.06)});
// Schädel halb durchsichtig, damit das Gehirn zu sehen ist
MAT.schaedel.transparent=true;MAT.schaedel.opacity=.55;MAT.schaedel.depthWrite=false;

// ---------- Tier zusammenbauen ----------
const POSE=new URLSearchParams(location.search).get('pose')||'';
let A=null,curKind='rehbock',furMode='halb',showOrg=true,showBone=true,showMus=false,shotMode=false,shotObj=null,busy=false;
async function select(kk){
  if(busy)return;busy=true;curKind=kk;$('load').style.display='flex';$('load').textContent='Lade '+ART.find(a=>a[0]===kk)[1]+' …';
  document.querySelectorAll('#top button').forEach(b=>b.classList.toggle('on',b.dataset.k===kk));
  try{
    const V=GLB_VAR[kk],G=await loadSrc(V.src);
    if(A){scene.remove(A.g);A.g.traverse(o=>{if(o.isMesh&&o.userData.part&&o.geometry)o.geometry.dispose()})}
    clearShot();
    const g=new THREE.Group(),root=THREE.SkeletonUtils.clone(G.scene);if(V.src==='deer'){root.scale.setScalar(.01);root.rotation.y=-Math.PI/2}g.add(root);
    const bones={},fur=[];
    root.traverse(o=>{if(o.isBone)bones[o.name]=o;if(!o.isMesh)return;o.frustumCulled=false;
      if(o.isSkinnedMesh){o.material=o.material.clone();if(V.roe&&RG.roeOK)roeShaderG(o.material,V);else o.material.color.setRGB(...V.tint);if(V.stripes)stripeShaderG(o.material);fur.push(o)}
      else if(V.src==='deer'){o.visible=V.antler===1;if(o.visible){o.material=o.material.clone();fur.push(o)}}
      else if(V.src==='boar'){o.visible=V.tusk>0;if(V.tusk>0&&V.tusk!==1)scaleInPlace(o,V.tusk);if(o.visible){o.material=o.material.clone();fur.push(o)}}
      else{o.material=o.material.clone();fur.push(o)}});
    const Bn=p=>{const k=Object.keys(bones).find(n=>n.startsWith(p));return k?bones[k]:null};
    if(V.antler==='reh'&&RG.roeAnt){const hb=Bn('Head');if(hb){const am=new THREE.Mesh(RG.roeAnt,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55}));am.frustumCulled=false;hb.add(am);fur.push(am)}}
    // Haltung wie im Spiel: erstes Bild der Steh-Animation, dann Hals/Kopf-Proportionen
    if(G.animations.length&&(POSE||(V.src==='deer'?'idle':'bind'))!=='bind'){const mx=new THREE.AnimationMixer(root),c=G.animations.find(a=>/Idle/.test(a.name))||G.animations[0];mx.clipAction(c).play();mx.update(0)}
    const n1=V.src==='fox'?Bn('neck'):Bn('Neck1'),hd=V.src==='fox'?Bn('head'):Bn('Head');if(n1)n1.scale.set(V.neck,1,V.neck);if(hd)hd.scale.set(V.head/V.neck,V.head,V.head/V.neck);
    g.updateMatrixWorld(true);
    A={kk,V,src:V.src,g,root,bones,fur};
    buildAnatomy(A);
    // Muskeln (Teilstücke) aus js/anatomie.js – gleicher Bau wie im Spiel
    A.musParts=[];if((typeof ANA!=='undefined')){try{const t1=performance.now();A.mus=ANA.musBuild(A);A.musMs=Math.round(performance.now()-t1);
      A.musParts=A.mus.entries.map(e=>{const m=new THREE.Mesh(e.geo,ANA.MATM[e.key]);m.userData={cut:e.key};m.frustumCulled=false;m.renderOrder=1;(e.bone&&A.bones[e.bone]||A.g).add(m);return m})}catch(e){console.warn('Muskeln',e);A.mus=null}}
    g.scale.setScalar(V.s);g.updateMatrixWorld(true);scene.add(g);
    const L=A.land;orb.c.set(A.M.cx((L.S.z+L.Hh.z)/2)*V.s,(A.M.B((L.S.z+L.Hh.z)/2)+A.M.D((L.S.z+L.Hh.z)/2)*.5)*V.s,((L.S.z+L.Hh.z)/2)*V.s);
    orb.base=(A.M.z1-A.M.z0)*V.s;orb.c.y-=orb.base*.13;setView(curView||'links');
    applyFur();applyShow();buildLegend();
    let tri=0,calls=0;g.traverse(o=>{if(o.isMesh&&o.visible){calls++;const gg=o.geometry;tri+=(gg.index?gg.index.count:gg.attributes.position.count)/3}});
    A.stats={tri:Math.round(tri),calls};
    $('info').textContent=ART.find(a=>a[0]===kk)[1]+' · '+A.parts.length+' Teile · '+(A.musParts||[]).length+' Muskel-Teile · '+Math.round(tri/1000)+' Tsd. Dreiecke';
  }catch(e){console.error(e);$('load').textContent='Fehler: '+e.message;busy=false;return}
  $('load').style.display='none';busy=false;window.OT.ready=kk;
}
function applyFur(){if(!A)return;for(const o of A.fur){const ms=[].concat(o.material);for(const m of ms){
  if(furMode==='halb'){m.transparent=true;m.opacity=.22;m.depthWrite=false}else{m.transparent=false;m.opacity=1;m.depthWrite=true}m.needsUpdate=true}
  o.visible=furMode!=='aus';o.renderOrder=furMode==='halb'?3:0}
  document.querySelectorAll('[data-fur]').forEach(b=>b.classList.toggle('on',b.dataset.fur===furMode))}
function applyShow(){if(!A)return;for(const m of A.parts){const g=PART[m.userData.part].g;m.visible=g==='org'?showOrg:showBone}
  for(const m of A.musParts||[])m.visible=showMus;if(shotObj)shotObj.traverse(o=>{if(o.userData&&o.userData.musZone)o.visible=showMus});
  $('orgBtn').classList.toggle('on',showOrg);$('boneBtn').classList.toggle('on',showBone);if($('musBtn'))$('musBtn').classList.toggle('on',showMus);buildLegend()}
// Name und Farbe eines angetippten Teils (Organ, Knochen oder Teilstück)
function nameCol(o){if(o.userData.cut)return [ANA.cutName(o.userData.cut),ANA.cutColor(o.userData.cut).getHex()];return [partName(o),PART[o.userData.part].c]}
function partName(m){const P=PART[m.userData.part];let n=P.n;if(m.userData.part==='magen'&&A&&A.src!=='deer')n='Magen';if(P.pair&&m.userData.side)n+=m.userData.side>0?' links':' rechts';return n}
function buildLegend(){const el=$('legList');el.innerHTML='';let last='';
  for(const k of PART_ORDER){const P=PART[k];if(P.g!==last){const s=document.createElement('div');s.className='sep';s.textContent=P.g==='org'?'Organe':'Knochen';el.appendChild(s);last=P.g}
    const d=document.createElement('div');d.className='it'+((P.g==='org'?showOrg:showBone)?'':' off');d.innerHTML='<i style="background:'+hex(P.c)+'"></i>'+(k==='magen'&&A&&A.src!=='deer'?'Magen':P.n);
    d.onclick=()=>flash(k,d);el.appendChild(d)}
  if((typeof ANA!=='undefined')){const s=document.createElement('div');s.className='sep';s.textContent='Muskeln (Teilstücke)';el.appendChild(s);
    for(const b in ANA.CUT_BASE){const d=document.createElement('div');d.className='it'+(showMus?'':' off');d.innerHTML='<i style="background:'+hex(ANA.CUT_BASE[b].c)+'"></i>'+ANA.CUT_BASE[b].n;d.onclick=()=>flashCut(b,d);el.appendChild(d)}
    const z=document.createElement('div');z.className='it'+(showMus?'':' off');z.innerHTML='<i style="background:#5a0a0c"></i>zerstört / <i style="background:#9a2a40;margin-left:4px"></i>Bluterguss';el.appendChild(z)}}
function flashCut(b,el){if(!A||!A.musParts)return;if(!showMus){showMus=true;applyShow()}document.querySelectorAll('.it').forEach(x=>x.classList.remove('hl'));if(el)el.classList.add('hl');
  const ms=A.musParts.filter(m=>ANA.CUT_ORDER.includes(m.userData.cut)&&(m.userData.cut===b||m.userData.cut.startsWith(b)||m.userData.cut.endsWith('_'+b)));
  const keep=ms.map(m=>[m,m.material]);for(const m of ms){const mt=m.material.clone();mt.opacity=.95;mt.emissive=new THREE.Color(0xffffff).multiplyScalar(.35);m.material=mt}
  clearTimeout(flashT);flashT=setTimeout(()=>{for(const [m,mt] of keep)m.material=mt;if(el)el.classList.remove('hl')},900);
  if(ms.length){const v=V3(0,0,0);ms[0].geometry.computeBoundingSphere();v.copy(ms[0].geometry.boundingSphere.center).applyMatrix4(ms[0].matrixWorld);showTag(ANA.CUT_BASE[b].n,ANA.CUT_BASE[b].c,v)}}
// Teil kurz aufleuchten lassen (aus der Legende)
let flashT=null;
function flash(k,el){if(!A)return;document.querySelectorAll('.it').forEach(x=>x.classList.remove('hl'));if(el)el.classList.add('hl');
  const m=MAT[k];m.emissive.setHex(0xffffff).multiplyScalar(.55);clearTimeout(flashT);flashT=setTimeout(()=>{m.emissive.set(PART[k].c).multiplyScalar(.06);if(el)el.classList.remove('hl')},900);
  const ms=A.parts.filter(p=>p.userData.part===k);if(ms.length){const v=V3(0,0,0);ms[0].geometry.computeBoundingSphere();v.copy(ms[0].geometry.boundingSphere.center).applyMatrix4(ms[0].matrixWorld);showTag(partName(ms[0])+(ms.length>1&&!PART[k].pair?'':''),PART[k].c,v)}}

// ---------- Ansicht und Bedienung ----------
function setView(v){if(v==='links'){orb.yaw=Math.PI/2;orb.pitch=.06}else if(v==='rechts'){orb.yaw=-Math.PI/2;orb.pitch=.06}else if(v==='oben'){orb.pitch=1.5;orb.yaw=Math.PI/2}else if(v==='vorne'){orb.yaw=0;orb.pitch=.12}
  if(orb.base)orb.dist=orb.base*(v==='vorne'?1.9:v==='oben'?1.7:2.3);document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view===v));curView=v}
let curView='links';
function updCam(){const cp=Math.cos(orb.pitch);cam.position.set(orb.c.x+Math.sin(orb.yaw)*cp*orb.dist,orb.c.y+Math.sin(orb.pitch)*orb.dist,orb.c.z+Math.cos(orb.yaw)*cp*orb.dist);
  if(orb.pitch>1.45)cam.up.set(-1,0,0);else cam.up.set(0,1,0);cam.lookAt(orb.c)}
const ray=new THREE.Raycaster();
function pick(x,y){if(!A)return null;ray.setFromCamera({x:x/innerWidth*2-1,y:-(y/innerHeight)*2+1},cam);const hs=ray.intersectObjects([...A.parts,...(A.musParts||[])].filter(m=>m.visible),false);return hs[0]||null}
let tagT=null,tagW=null;
function showTag(txt,col,world,x,y){const el=$('tag');el.innerHTML='<i style="background:'+hex(col)+'"></i>'+txt;el.style.display='block';tagW=world?world.clone():null;
  if(x!=null){el.style.left=x+'px';el.style.top=y+'px'}clearTimeout(tagT);tagT=setTimeout(()=>{el.style.display='none';tagW=null},2600)}
function hint(t,sec){const el=$('hint');if(!t){el.style.display='none';return}el.textContent=t;el.style.display='block';if(sec)setTimeout(()=>{if(el.textContent===t)el.style.display='none'},sec*1000)}
// Testschuss: Linie quer durch das Tier (wie von der Seite geschossen) an der angetippten Stelle
function shootAt(zL,yL,fromSide){if(!A)return null;clearShot();const M=A.M,s=A.V.s,cx=M.cx(zL),w=M.hw(zL,yL);
  const res={side:fromSide,list:[],miss:false};
  if(!(w>0)){res.miss=true;showHits(res);return res}
  const xIn=cx+fromSide*w*1.02,xOut=cx-fromSide*w*1.02,pIn=V3(xIn,yL,zL).multiplyScalar(s),pOut=V3(xOut,yL,zL).multiplyScalar(s),dir=pOut.clone().sub(pIn).normalize();
  ray.set(pIn.clone().addScaledVector(dir,-.5),dir);ray.far=pIn.distanceTo(pOut)+1;const hs=ray.intersectObjects(A.parts,false);ray.far=Infinity;
  const seen=new Set();for(const h of hs){const nm=partName(h.object);if(seen.has(nm))continue;seen.add(nm);res.list.push({n:nm,c:PART[h.object.userData.part].c,k:h.object.userData.part})}
  // Kanal zeichnen
  const grp=new THREE.Group(),len=pIn.distanceTo(pOut);
  const tb=(a,b,r,col,op)=>{const v=b.clone().sub(a),c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,v.length(),10),new THREE.MeshBasicMaterial({color:col,transparent:op<1,opacity:op,depthTest:op>=1}));c.position.copy(a).addScaledVector(v,.5);c.quaternion.setFromUnitVectors(V3(0,1,0),v.normalize());c.renderOrder=6;grp.add(c)};
  const H=A.Lb*s;tb(pIn,pOut,H*.009,0xff2a1a,1);tb(pIn,pOut,H*.018,0xff6a3a,.35);tb(pIn.clone().addScaledVector(dir,-H*.5),pIn,H*.004,0xffe0a0,.7);tb(pOut,pOut.clone().addScaledVector(dir,H*.5),H*.004,0xffe0a0,.7);
  const dot=(p,r,col)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),new THREE.MeshBasicMaterial({color:col,depthTest:false}));m.position.copy(p);m.renderOrder=7;grp.add(m)};
  dot(pIn,H*.022,0x5a0000);dot(pOut,H*.035,0x8a0000);scene.add(grp);shotObj=grp;showHits(res);return res}
function showHits(r){const el=$('hits');el.style.display='block';
  if(r.miss){el.innerHTML='<b>Vorbei</b> – an dieser Stelle ist kein Tier.';return}
  const sd=r.side>0?'links':'rechts',sd2=r.side>0?'rechts':'links';
  el.innerHTML='<b>Testschuss</b> von '+sd+' (Einschuss '+sd+', Ausschuss '+sd2+')<div class="l">'+(r.list.length?r.list.map((h,i)=>'<span class="h"><i style="background:'+hex(h.c)+'"></i>'+(i+1)+'. '+h.n+'</span>').join(''):'<span>nur Wildbret (Muskel), kein Organ und kein Knochen</span>')+'</div>'}
function clearShot(){if(shotObj){scene.remove(shotObj);shotObj.traverse(o=>{if(o.geometry)o.geometry.dispose()});shotObj=null}$('hits').style.display='none'}
function tapShot(x,y){if(!A)return;
  if(curView==='oben'||curView==='vorne'||Math.abs(Math.sin(orb.yaw))<.6){const toL=cam.position.x>=orb.c.x;setView(toL?'links':'rechts');hint('Testschuss geht nur von der Seite – Ansicht gewechselt, jetzt aufs Tier tippen',3);return}
  ray.setFromCamera({x:x/innerWidth*2-1,y:-(y/innerHeight)*2+1},cam);
  const s=A.V.s,zc=(A.land.S.z+A.land.Hh.z)/2,plane=new THREE.Plane(V3(1,0,0),-A.M.cx(zc)*s),p=V3(0,0,0);if(!ray.ray.intersectPlane(plane,p))return;
  const side=cam.position.x>=orb.c.x?1:-1;return shootAt(p.z/s,p.y/s,side)}
// Finger: einer dreht, zwei zoomen; kurzes Antippen zeigt den Namen bzw. schießt
{const el=renderer.domElement,pts=new Map();let tap=null;
  el.addEventListener('pointerdown',e=>{pts.set(e.pointerId,{x:e.clientX,y:e.clientY});try{el.setPointerCapture(e.pointerId)}catch(_){}tap=pts.size===1?{x:e.clientX,y:e.clientY,t:performance.now(),mv:0}:null});
  el.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;
    if(pts.size===1){const dx=e.clientX-p.x,dy=e.clientY-p.y;if(tap)tap.mv+=Math.abs(dx)+Math.abs(dy);orb.yaw-=dx*.008;orb.pitch=clamp(orb.pitch+dy*.006,-.3,1.5);if(tap&&tap.mv>8)curView=''}
    else{const o=[...pts.values()],d0=Math.hypot(o[0].x-o[1].x,o[0].y-o[1].y);p.x=e.clientX;p.y=e.clientY;const o2=[...pts.values()],d1=Math.hypot(o2[0].x-o2[1].x,o2[0].y-o2[1].y);if(d0>0&&d1>0)orb.dist=clamp(orb.dist*d0/d1,.15,orb.base*6||20);return}
    p.x=e.clientX;p.y=e.clientY});
  const up=e=>{pts.delete(e.pointerId);if(tap&&e.type==='pointerup'&&tap.mv<9&&performance.now()-tap.t<500){if(shotMode)tapShot(tap.x,tap.y);else{const h=pick(tap.x,tap.y);if(h){const [nm,cl]=nameCol(h.object);showTag(nm,cl,h.point)}else $('tag').style.display='none'}}tap=null};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{e.preventDefault();orb.dist=clamp(orb.dist*(e.deltaY>0?1.1:.9),.15,orb.base*6||20)},{passive:false})}
// Knöpfe
$('top').innerHTML=ART.map(([k,n])=>'<button data-k="'+k+'">'+n+'</button>').join('');
document.querySelectorAll('#top button').forEach(b=>b.onclick=()=>select(b.dataset.k));
document.querySelectorAll('[data-fur]').forEach(b=>b.onclick=()=>{furMode=b.dataset.fur;applyFur()});
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
$('orgBtn').onclick=()=>{showOrg=!showOrg;applyShow()};if($('musBtn'))$('musBtn').onclick=()=>{showMus=!showMus;applyShow()};$('boneBtn').onclick=()=>{showBone=!showBone;applyShow()};
$('shotBtn').onclick=()=>{shotMode=!shotMode;$('shotBtn').classList.toggle('on',shotMode);$('shotBtn').textContent=shotMode?'Testschuss aktiv':'Testschuss';
  if(shotMode){if(curView!=='links'&&curView!=='rechts')setView(cam.position.x>=orb.c.x?'links':'rechts');hint('Tippe auf das Tier – Schuss quer von der Seite',3)}else hint('')};
$('clrBtn').onclick=clearShot;$('legBtn').onclick=()=>{const l=$('legend');l.classList.toggle('zu');$('legBtn').textContent=l.classList.contains('zu')?'auf':'zu'};
if(innerWidth<800){$('legend').classList.add('zu');$('legBtn').textContent='auf'}
// Schleife
function loop(){requestAnimationFrame(loop);updCam();
  if(tagW&&$('tag').style.display==='block'){const v=tagW.clone().project(cam);$('tag').style.left=((v.x*.5+.5)*innerWidth)+'px';$('tag').style.top=((-v.y*.5+.5)*innerHeight)+'px'}
  renderer.render(scene,cam)}
// Für die Browsertests
window.OT={ready:null,orb:()=>orb,proj:v=>{const p=v.clone().project(cam);return [(p.x*.5+.5)*innerWidth,(-p.y*.5+.5)*innerHeight]},select,setView,fur:m=>{furMode=m;applyFur()},show:(o,b)=>{showOrg=o;showBone=b;applyShow()},shootAt,tapShot,flash,
  show3:(o,b,m)=>{showOrg=o;showBone=b;showMus=m;applyShow()},info:()=>A&&{kk:A.kk,stats:A.stats,musMs:A.musMs,vol:A.mus&&A.mus.vol,parts:A.parts.map(m=>partName(m)),renderer:renderer.info.render},A:()=>A};
setView('links');loop();select(new URLSearchParams(location.search).get('art')||'rehbock');
