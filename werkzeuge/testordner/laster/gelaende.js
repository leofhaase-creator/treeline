'use strict';
// ===================== Testseite Geländelaster: kleine Strecke mit Straße, Feldweg, Wiese, Hügel und Moor =====================
// LASTER.G: .belag(x,z) → 'strasse'|'hof'|'weg'|'wiese'|'moor' · .bauen() · .orte · Höhe über heightAt (genau auf den Dreiecken des Bodens)
LASTER.G=(()=>{
const kl=(x,a,b)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{const t=kl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const X0=-156,X1=134,Z0=-196,Z1=196,C=2,NX=(X1-X0)/C,NZ=(Z1-Z0)/C;
const HOF={x:-19,z:52,r:15},hofPlatz={x:-27,z:46},MOOR={x:47,z:-58,a:35,b:44},HUEGEL={x:-78,z:-42,h:10.5,s:25};
const kurve=L=>{const c=new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'catmullrom',.5);return c.getSpacedPoints(Math.ceil(c.getLength()/3)).map(p=>[p.x,p.z])};
const WEGE=[{b:3.2,art:'strasse',l:[[0,190],[0,-190]]},
 {b:1.55,art:'weg',l:kurve([[0,-152],[30,-160],[66,-146],[90,-108],[92,-60],[90,-10],[80,38],[52,78],[24,98],[0,104]])},
 {b:1.55,art:'weg',l:kurve([[0,-78],[-26,-70],[-52,-54],[-78,-42],[-104,-24],[-108,6],[-88,34],[-58,46],[-32,50]])},
 {b:1.55,art:'weg',l:kurve([[92,-60],[72,-57],[47,-58],[20,-62],[0,-64]]),damm:true}];
function abst(l,x,z){let b=1e9;for(let i=1;i<l.length;i++){const p=l[i-1],q=l[i],dx=q[0]-p[0],dz=q[1]-p[1],t=kl(((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz),0,1),d=Math.hypot(x-p[0]-dx*t,z-p[1]-dz*t);if(d<b)b=d}return b}
const moorD=(x,z)=>Math.hypot((x-MOOR.x)/MOOR.a,(z-MOOR.z)/MOOR.b)+.09*Math.sin(Math.atan2(z-MOOR.z,x-MOOR.x)*5+1),hofD=(x,z)=>Math.hypot(x-HOF.x,z-HOF.z);
// Der Weg durch das Moor endet am Moorrand: im Moor selbst gibt es keinen festen Weg
function belag(x,z){if(Math.abs(x)<3.2)return 'strasse';if(hofD(x,z)<HOF.r)return 'hof';if(moorD(x,z)<1)return 'moor';for(let i=1;i<WEGE.length;i++)if(abst(WEGE[i].l,x,z)<WEGE[i].b+.35)return 'weg';return 'wiese'}
const hs=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},rau=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return (hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v};
function roh(x,z){const st=sm(4,26,Math.abs(x)),ho=sm(HOF.r+1,HOF.r+22,hofD(x,z)),m=sm(.75,1.25,moorD(x,z)),fr=st*ho*m;let h=4+.5*Math.sin(z*.018)*sm(20,60,hofD(0,z)+0)*ho;
  h+=fr*((rau(x*.045+7,z*.045)-.5)*3+(rau(x*.13,z*.13+4)-.5)*.75);const d=Math.hypot(x-HUEGEL.x,z-HUEGEL.z);h+=HUEGEL.h*Math.exp(-d*d/(2*HUEGEL.s*HUEGEL.s));h-=.35*(1-m);
  if(fr>.05&&d>30){let w=9;for(const i of [1,2])w=Math.min(w,abst(WEGE[i].l,x,z));if(w<3)h+=fr*(rau(x*.33+3,z*.33)-.5)*.34*(1-sm(1.5,3,w))}
  return h}
const H=new Float32Array((NX+1)*(NZ+1));
function hoehe(x,z){const fx=kl((x-X0)/C,0,NX-.001),fz=kl((z-Z0)/C,0,NZ-.001),i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j,w=NX+1,a=H[j*w+i],b=H[(j+1)*w+i],c=H[(j+1)*w+i+1],d=H[j*w+i+1];return u+v<1?a+(d-a)*u+(b-a)*v:c+(b-c)*(1-u)+(d-c)*(1-v)}
function band(l,b,lage,uvL,mat){const P=[],U=[],I=[],N=4;let s=0;for(let i=0;i<l.length;i++){const p=l[Math.max(0,i-1)],q=l[Math.min(l.length-1,i+1)],L=Math.hypot(q[0]-p[0],q[1]-p[1]),nx=-(q[1]-p[1])/L,nz=(q[0]-p[0])/L;if(i)s+=Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);
    for(let k=0;k<=N;k++){const t=(k/N-.5)*2*b,x=l[i][0]+nx*t,z=l[i][1]+nz*t;P.push(x,hoehe(x,z)+lage,z);U.push(k/N,s/uvL)}if(i)for(let k=0;k<N;k++){const a=(i-1)*(N+1)+k,c=a+N+1;I.push(a,a+1,c,a+1,c+1,c)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.receiveShadow=true;return m}
const fein=(l,n)=>{const o=[];for(let i=1;i<l.length;i++){const k=Math.max(1,Math.ceil(Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1])/n));for(let t=0;t<k;t++)o.push([l[i-1][0]+(l[i][0]-l[i-1][0])*t/k,l[i-1][1]+(l[i][1]-l[i-1][1])*t/k])}o.push(l[l.length-1]);return o};
const grp=new THREE.Group();let gras=null,grasP=[],spur=null;
function bauen(){const w=NX+1;for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++)H[j*w+i]=roh(X0+i*C,Z0+j*C);heightAt=hoehe;scene.add(grp);
  // Farbkarte (grob) × Körnung (fein, gekachelt)
  const TS=512,c=document.createElement('canvas');c.width=c.height=TS;const x=c.getContext('2d'),im=x.createImageData(TS,TS);
  for(let j=0;j<TS;j++)for(let i=0;i<TS;i++){const X=X0+(i+.5)/TS*(X1-X0),Z=Z0+(j+.5)/TS*(Z1-Z0),n=rau(X*.09,Z*.09),m=rau(X*.5+9,Z*.5),q=rau(X*1.7,Z*1.7+5),t=(n*.55+m*.3+q*.15);let r=.34+.17*t,g=.39+.13*t,b=.17+.10*t;
    const md=1-sm(.9,1.08,moorD(X,Z)+(m-.5)*.12);if(md>0){const k=.17+.16*t,mo=sm(.45,.7,q*.5+m*.5);r+=(k*1.15+mo*.08-r)*md;g+=(k*1.02+mo*.13-g)*md;b+=(k*.66+mo*.03-b)*md}
    const hd=1-sm(HOF.r-1,HOF.r+1.5,hofD(X,Z)+(m-.5)*2);if(hd>0){r+=(.50+.12*t-r)*hd;g+=(.47+.11*t-g)*hd;b+=(.39+.1*t-b)*hd}
    const o=(j*TS+i)*4;im.data[o]=r*255;im.data[o+1]=g*255;im.data[o+2]=b*255;im.data[o+3]=255}
  x.putImageData(im,0,0);const karte=new THREE.CanvasTexture(c);karte.flipY=false;karte.anisotropy=4;
  const korn=new THREE.TextureLoader().load('models/ground_col.jpg');korn.wrapS=korn.wrapT=THREE.RepeatWrapping;korn.anisotropy=8;
  const mat=new THREE.MeshLambertMaterial({map:karte});mat.onBeforeCompile=sh=>{sh.uniforms.uKorn={value:korn};sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vWo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWo=position.xz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vWo;uniform sampler2D uKorn;').replace('#include <map_fragment>','#include <map_fragment>\nfloat ko=dot(texture2D(uKorn,vWo*.42).rgb,vec3(.4,.45,.15))+.6*dot(texture2D(uKorn,vWo*.07).rgb,vec3(.4,.45,.15));diffuseColor.rgb*=.42+.95*ko;')};
  const SX=5,SZ=7;for(let a=0;a<SX;a++)for(let b=0;b<SZ;b++){const i0=Math.floor(NX*a/SX),i1=Math.floor(NX*(a+1)/SX),j0=Math.floor(NZ*b/SZ),j1=Math.floor(NZ*(b+1)/SZ),P=[],U=[],N=[],I=[],n=i1-i0+1;
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){P.push(X0+i*C,H[j*w+i],Z0+j*C);U.push(i/NX,j/NZ);const q=(ii,jj)=>H[kl(jj,0,NZ)*w+kl(ii,0,NX)],v=new THREE.Vector3(q(i-1,j)-q(i+1,j),2*C,q(i,j-1)-q(i,j+1)).normalize();N.push(v.x,v.y,v.z)}
    for(let j=0;j<j1-j0;j++)for(let i=0;i<i1-i0;i++){const k=j*n+i;I.push(k,k+n,k+1,k+n,k+n+1,k+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);const m=new THREE.Mesh(g,mat);m.receiveShadow=true;grp.add(m)}
  const rest=new THREE.Mesh(new THREE.RingGeometry(120,900,40,1).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:0x5f6a38}));rest.position.set(-11,3.2,0);grp.add(rest);
  // Straße und Feldwege als Bänder
  const leinwand=(b,h,f)=>{const c=document.createElement('canvas');c.width=b;c.height=h;f(c.getContext('2d'),b,h);return c};
  const as=new THREE.CanvasTexture(leinwand(256,512,(x,b,h)=>{x.fillStyle='#5d5f60';x.fillRect(0,0,b,h);for(let i=0;i<16000;i++){const v=70+Math.random()*60|0;x.fillStyle=`rgba(${v},${v},${v},.5)`;x.fillRect(Math.random()*b,Math.random()*h,1.6,1.6)}x.fillStyle='rgba(50,50,50,.22)';x.fillRect(48,0,34,h);x.fillRect(174,0,34,h);x.fillStyle='#c9c8bf';x.fillRect(11,0,4,h);x.fillRect(b-15,0,4,h);x.fillRect(b/2-2.5,0,5,h*.5)}));as.wrapT=THREE.RepeatWrapping;as.anisotropy=8;
  const asM=new THREE.MeshLambertMaterial({map:as,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});grp.add(band(fein(WEGE[0].l,2),3.2,.03,9,asM));
  const wt=deckTex(leinwand(128,256,(x,b,h)=>{for(let j=0;j<h;j++)for(let i=0;i<b;i++){const u=Math.abs(i/b-.5)*2,n=rau(i*.12,(j%h)*.12)*.6+rau(i*.4,j*.4)*.4,sp=1-sm(.12,.26,Math.abs(u-.55)),mi=1-sm(.12,.3,u),a=(1-sm(.72,1,u+n*.25))*(1-mi*.55*n*1.6),k=104+n*52-sp*22;x.fillStyle=`rgba(${k*1.08|0},${k*.93|0},${k*.70|0},${a.toFixed(2)})`;x.fillRect(i,j,1,1)}}),true);
  const wM=new THREE.MeshLambertMaterial(Object.assign({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2},wt));for(let i=1;i<WEGE.length;i++){let l=fein(WEGE[i].l,1.5);if(WEGE[i].damm)for(const q of [l.filter(p=>p[0]>47&&moorD(...p)>.97),l.filter(p=>p[0]<47&&moorD(...p)>.97)])grp.add(band(q,2.1,.03,4,wM));else grp.add(band(l,2.1,.03,4,wM))}
  // Bäume (Formen aus world.js), Schilf und Wasserlöcher im Moor
  const rn=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4711),dm=new THREE.Object3D(),col=new THREE.Color();treeGrid=new Map();const L=[[],[],[]];
  for(let n=0;n<5000&&L[0].length+L[1].length<300;n++){const x=X0+5+rn()*(X1-X0-10),z=Z0+5+rn()*(Z1-Z0-10),rand=x<X0+26||x>X1-22||z<Z0+18||z>Z1-18;if(belag(x,z)!=='wiese'||Math.abs(x)<8||hofD(x,z)<HOF.r+9||moorD(x,z)<1.12||[1,2,3].some(i=>abst(WEGE[i].l,x,z)<5))continue;if(!rand&&rau(x*.03+2,z*.03)<.66)continue;const k=L[rau(x*.02,z*.02+9)>.42?0:1];if([...L[0],...L[1]].some(p=>Math.hypot(p[0]-x,p[1]-z)<3.6))continue;k.push([x,z,.38,.75+rn()*.5])}
  const waldHell=LASTER.waldHell={value:1},wald=new THREE.MeshLambertMaterial({vertexColors:true});// Zweige direkt vor der Kamera ausblenden (sonst ragen Kronen in die Kabine)
  wald.onBeforeCompile=s=>{s.uniforms.uWald=waldHell;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vNah;').replace('#include <project_vertex>','#include <project_vertex>\nvNah=length(mvPosition.xyz);');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vNah;uniform float uWald;').replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.directDiffuse*=uWald;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vNah<4.6&&fract(sin(dot(floor(gl_FragCoord.xy*.5),vec2(12.99,78.23)))*43758.5)>smoothstep(3.0,4.6,vNah))discard;')};
  const stell=(g,l,y)=>{const m=new THREE.InstancedMesh(g,wald,l.length);l.forEach((p,i)=>{dm.position.set(p[0],hoehe(p[0],p[1])-y,p[1]);dm.rotation.set(0,rn()*6.28,0);dm.scale.set(p[3],p[3]*(.9+rn()*.25),p[3]);dm.updateMatrix();m.setMatrixAt(i,dm.matrix);m.setColorAt(i,col.setScalar(.85+rn()*.3))});m.frustumCulled=false;grp.add(m);return m};stell(coniferGeo,L[0],.15);stell(decidGeo,L[1],.15);
  for(const l of [L[0],L[1]])for(const p of l){const k=Math.floor(p[0]/8)+','+Math.floor(p[1]/8);if(!treeGrid.has(k))treeGrid.set(k,[]);treeGrid.get(k).push(p)}
  const wa=[];for(let n=0;n<400&&wa.length<22;n++){const x=MOOR.x+(rn()-.5)*2*MOOR.a,z=MOOR.z+(rn()-.5)*2*MOOR.b,r=1.2+rn()*2.2;if(moorD(x,z)>.86||wa.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]+r+3))continue;wa.push([x,z,r])}
  const wg=new THREE.InstancedMesh(new THREE.CircleGeometry(1,18).rotateX(-Math.PI/2),new THREE.MeshPhongMaterial({color:0x2c3130,shininess:90,specular:0x667077,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),wa.length);wa.forEach((q,i)=>{dm.position.set(q[0],hoehe(q[0],q[1])+.03,q[1]);dm.rotation.set(0,rn()*6,0);dm.scale.set(q[2],1,q[2]*(.6+rn()*.4));dm.updateMatrix();wg.setMatrixAt(i,dm.matrix)});wg.frustumCulled=false;grp.add(wg);
  const sg=new THREE.BufferGeometry(),sp=[];for(let i=0;i<9;i++){const a=i*2.4,r=.05+i*.03,h=.8+((i*7)%5)*.16,c=Math.cos(a),s=Math.sin(a);sp.push(c*r-s*.012,0,s*r+c*.012,c*r+s*.012,0,s*r-c*.012,c*(r+.12),h,s*(r+.12))}sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));sg.setAttribute('normal',new THREE.Float32BufferAttribute(sp.map((_,i)=>i%3===1?1:0),3));
  const sm2=new THREE.InstancedMesh(sg,new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide}),1500);for(let i=0;i<1500;i++){let x,z;do{x=MOOR.x+(rn()-.5)*2.3*MOOR.a;z=MOOR.z+(rn()-.5)*2.3*MOOR.b}while(moorD(x,z)>1.04||rau(x*.2,z*.2)<.42);dm.position.set(x,hoehe(x,z),z);dm.rotation.set(0,rn()*6,0);const k=.7+rn()*.7;dm.scale.set(k,k*(.7+rn()*.6),k);dm.updateMatrix();sm2.setMatrixAt(i,dm.matrix);sm2.setColorAt(i,col.setHSL(.12+rn()*.05,.32,.3+rn()*.2))}sm2.frustumCulled=false;grp.add(sm2);
  // Grasbüschel: nur um die Kamera herum
  gras=new THREE.InstancedMesh(grassGeo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),1300);gras.frustumCulled=false;grp.add(gras);
  // Reifenspuren im weichen Boden
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(900*18),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(900*18).map((_,i)=>i%3===1?1:0),3));spur={m:new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0x241b12,transparent:true,opacity:.62,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6})),i:0,letzte:{}};spur.m.frustumCulled=false;grp.add(spur.m)}
let gx=1e9,gz=1e9;const dg=new THREE.Object3D();
function takt(x,z){if(Math.hypot(x-gx,z-gz)<9)return;gx=x;gz=z;let n=0;for(let i=0;i<4200&&n<1300;i++){const cx=Math.floor(x/70),cz=Math.floor(z/70);let X=hs(i,1.3)*70,Z=hs(i,7.7)*70;X+=Math.round((x-X)/70)*70;Z+=Math.round((z-Z)/70)*70;if(Math.hypot(X-x,Z-z)>35||belag(X,Z)!=='wiese')continue;const s=.45+hs(i,3)*.6;dg.position.set(X,hoehe(X,Z)-.02,Z);dg.rotation.set(0,hs(i,5)*6,0);dg.scale.set(s,s*.8,s);dg.updateMatrix();gras.setMatrixAt(n++,dg.matrix)}gras.count=n;gras.instanceMatrix.needsUpdate=true}
function spuren(f,breit){const t=f.t,q={x:f.x,z:f.z,h:f.h},a=spur.letzte[f.id];if(!a||Math.hypot(a.x-q.x,a.z-q.z)>3){spur.letzte[f.id]=q;return}if(Math.hypot(a.x-q.x,a.z-q.z)<.5)return;const P=spur.m.geometry.attributes.position,eck=(o,lx,lz)=>{const c=Math.cos(o.h),s=Math.sin(o.h),x=o.x+c*lx+s*lz,z=o.z-s*lx+c*lz;return [x,hoehe(x,z)+.035,z]};
  for(const s of [-1,1]){const l=s*t.track/2,E=[eck(a,l-breit,t.rz),eck(a,l+breit,t.rz),eck(q,l+breit,t.rz),eck(q,l-breit,t.rz)];[0,1,2,0,2,3].forEach((e,k)=>P.setXYZ(spur.i*6+k,...E[e]));spur.i=(spur.i+1)%900}P.needsUpdate=true;spur.letzte[f.id]=q}
// feine Unebenheit unter den Rädern (nur nach unten: der Reifen drückt sich in weichen Boden)
const TIEF={strasse:0,hof:.008,weg:.03,wiese:.045,moor:.06};
const rad=(x,z)=>{const b=belag(x,z);return hoehe(x,z)-TIEF[b]*rau(x*1.1,z*1.1)+(b==='strasse'||b==='weg'?.025:0)};
const orte={Hof:[HOF.x+1,HOF.z,0],Straße:[1.6,150,0],Feldweg:[91.5,-2,0],Wiese:[-40,120,0],Hügel:[-40,-61.5,1.1],Moor:[47,-22,0]};
return {belag,bauen,takt,spuren,rad,hoehe,orte,HOF,MOOR,HUEGEL,moorD,hofD,hofPlatz,WEGE,grenzen:[X0+4,X1-4,Z0+4,Z1-4],gruppe:grp}})();
