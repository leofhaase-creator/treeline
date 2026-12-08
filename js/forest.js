'use strict';
// ===================== Waldboden aus dem Modell „forest“ (Blender 2.9): Bodenrelief, Baumstümpfe, Steine, Totholz =====================
// Das Bodenstück aus der Datei wird als Höhenkarte gekachelt (gespiegelt, damit keine Nähte entstehen).
const FOREST={ready:false,hm:null,n:0,amp:1,props:{},mats:null};
function prepareForest(j){
  const dec=(t,T)=>{const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
  const raw=dec(j.hm.data,Uint8Array);FOREST.n=j.hm.n;FOREST.amp=j.hm.amp;FOREST.hm=new Float32Array(raw.length);for(let i=0;i<raw.length;i++)FOREST.hm[i]=raw[i]/255;
  for(const k in j.props){const q=j.props[k],g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(dec(q.pos,Float32Array),3));g.setAttribute('normal',new THREE.BufferAttribute(dec(q.nrm,Int8Array),3,true));
    g.setIndex(new THREE.BufferAttribute(dec(q.idx,Uint16Array),1));g.computeBoundingSphere&&g.computeBoundingSphere();FOREST.props[k]={geo:g,h:q.h}}
  FOREST.ready=true;
}
// Höhenkarte: 0..1, gespiegelt gekachelt, bilinear
function forestHM(x,z){
  const T=30,n=FOREST.n,pp=v=>{v=((v%2)+2)%2;return v<1?v:2-v};
  const fx=pp(x/T)*(n-1),fz=pp(z/T)*(n-1),ix=Math.min(n-2,Math.floor(fx)),iz=Math.min(n-2,Math.floor(fz)),u=fx-ix,v=fz-iz,H=FOREST.hm;
  const a=H[iz*n+ix],b=H[iz*n+ix+1],c=H[(iz+1)*n+ix],d=H[(iz+1)*n+ix+1];
  return (a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v;
}
function clearingR(x,z){return Math.hypot(x/MP.rx,(z-MP.cz)/MP.rz)}
function reliefAmp(x,z){
  const r=clearingR(x,z),d0=Math.hypot(x,z),far=Math.hypot(x,z-MP.cz);
  let A=.42+.4*smooth(.8,1.3,r);                       // Lichtung leicht wellig, Waldboden unruhiger
  A*=smooth(6,14,d0);                                   // unter dem Hochsitz eben
  if(MP.kirr)A*=.35+.65*smooth(3,7,Math.hypot(x-MP.kirr[0],z-MP.kirr[1]));
  return A*(1-smooth(260,330,far));
}
function setupForestRelief(){
  // große Wellen aus dem Bodenstück + feine Unebenheiten (gleiche Karte, kleiner gekachelt)
  heightAt=(x,z)=>{const A=reliefAmp(x,z);if(A<=0)return 0;return ((forestHM(x,z)-.45)+(forestHM(x*4.3+13,z*4.3+7)-.45)*.17)*FOREST.amp*A};
}
// einfache Wertrauschfunktion für Bodenfarben
function hash2(x,z){const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)}
function vnoise2(x,z){const ix=Math.floor(x),iz=Math.floor(z),u=x-ix,v=z-iz,su=u*u*(3-2*u),sv=v*v*(3-2*v);
  return (hash2(ix,iz)*(1-su)+hash2(ix+1,iz)*su)*(1-sv)+(hash2(ix,iz+1)*(1-su)+hash2(ix+1,iz+1)*su)*sv}
function fbm2(x,z){return vnoise2(x,z)*.55+vnoise2(x*2.1+7,z*2.1+3)*.3+vnoise2(x*4.3+11,z*4.3+5)*.15}
// Bodentextur „Ground Dirt Weeds Patchy 004“: offene Erde mit Unkraut, auf der Wiese grün getönt
let GROUND_TEX=null;
function groundTextures(){
  if(GROUND_TEX)return GROUND_TEX;const L=new THREE.TextureLoader(),set=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;const rc=renderer.capabilities;t.anisotropy=Math.min(8,rc&&rc.getMaxAnisotropy?rc.getMaxAnisotropy():4);return t};
  GROUND_TEX={col:set(L.load('models/ground_col.jpg')),nrm:set(L.load('models/ground_nrm.jpg'))};return GROUND_TEX;
}
function groundMaterial(){
  const T=groundTextures(),m=new THREE.MeshStandardMaterial({vertexColors:true,map:T.col,normalMap:T.nrm,normalScale:new THREE.Vector2(1.1,1.1),roughness:.96,metalness:0});
  m.onBeforeCompile=sh=>{
    sh.vertexShader='attribute float dirt;varying float vDirt;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvDirt=dirt;');
    sh.fragmentShader='varying float vDirt;\n'+sh.fragmentShader.replace('#include <color_fragment>',[
      'vec3 tA=diffuseColor.rgb;vec3 tB=texture2D(map,vUv*.19+vec2(.37,.11)).rgb;vec3 tx=mix(tA,tB,.35);',
      'float L=dot(tx,vec3(.3,.59,.11));',
      'vec3 g=vColor*(.5+1.25*L);',            // Wiese: Grünton mit der Struktur der Erde
      'diffuseColor.rgb=mix(g,tx*vec3(1.02,1.,.97),vDirt);'].join('\n'));
  };
  m.customProgramCacheKey=()=>'forest-ground';return m;
}
function groundPatch(x0,x1,z0,z1,step,y0){
  const nx=Math.round((x1-x0)/step),nz=Math.round((z1-z0)/step),geo=new THREE.PlaneGeometry(x1-x0,z1-z0,nx,nz);geo.rotateX(-Math.PI/2);geo.translate((x0+x1)/2,0,(z0+z1)/2);
  const p=geo.attributes.position,col=new Float32Array(p.count*3),dirt=new Float32Array(p.count),uvA=new Float32Array(p.count*2);
  const C=h=>{const c=new THREE.Color(h);return [c.r,c.g,c.b]},mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  const meadow=C(0x627334),dry=C(0x7e7c40),lush=C(0x4b5e2a),litter=C(0x5e4a2e),moss=C(0x46552a),needle=C(0x3b3024);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);p.setY(i,heightAt(x,z)+y0);uvA[i*2]=x/2.6;uvA[i*2+1]=z/2.6;
    const r=clearingR(x,z),n1=fbm2(x*.06,z*.06),n2=fbm2(x*.22+40,z*.22),n3=fbm2(x*.5+9,z*.5+21),rel=forestHM(x,z);
    let c=mixc(meadow,dry,smooth(.55,.85,n1)*.8);c=mixc(c,lush,smooth(.5,.2,rel)*.6);
    let f=mixc(litter,moss,smooth(.45,.7,n2));f=mixc(f,needle,smooth(.6,.85,n1)*.7);
    const edge=smooth(.9,1.12,r+(n2-.5)*.25);c=mixc(c,f,edge);
    // offene Erde: Flecken auf der Wiese, Wildwechsel, Kirrung, Waldboden teilweise
    let d=smooth(.58,.72,n3*.6+n2*.4)*.85;
    d=Math.max(d,Math.max(0,1-Math.abs(x-Math.sin((z-MP.cz)*.09)*6-MP.wpX*.4)/1.3)*smooth(1.25,.9,r)*smooth(.25,.55,n2));
    if(MP.kirr)d=Math.max(d,smooth(4.2,2.2,Math.hypot(x-MP.kirr[0],z-MP.kirr[1])+(n2-.5)*1.5));
    d=Math.max(d,edge*(.35+.4*smooth(.4,.7,n3)));
    d*=smooth(3,6,Math.hypot(x,z))*.9+.1;
    const sh=.9+.2*rel;col[i*3]=c[0]*sh;col[i*3+1]=c[1]*sh;col[i*3+2]=c[2]*sh;dirt[i]=Math.min(1,d);
  }
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setAttribute('dirt',new THREE.BufferAttribute(dirt,1));geo.setAttribute('uv',new THREE.BufferAttribute(uvA,2));geo.computeVertexNormals();
  return geo;
}
function buildForestGround(){
  const mat=groundMaterial();
  // fein aufgelöst rund um Lichtung und Waldrand, grob für die Ferne (überlappt 4 m und wird dort vom feinen Boden verdeckt)
  const ix0=-110,ix1=110,iz0=MP.cz-120,iz1=MP.cz+120;
  const inner=new THREE.Mesh(groundPatch(ix0,ix1,iz0,iz1,1,0),mat);inner.receiveShadow=true;world.add(inner);
  const og=groundPatch(-350,350,MP.cz-350,MP.cz+350,5,0),pos=og.attributes.position,idx=og.index?og.index.array:[],keep=[];
  for(let i=0;i<idx.length;i+=3){const a=idx[i],b=idx[i+1],c=idx[i+2],cx=(pos.getX(a)+pos.getX(b)+pos.getX(c))/3,cz=(pos.getZ(a)+pos.getZ(b)+pos.getZ(c))/3;
    if(cx>ix0+4&&cx<ix1-4&&cz>iz0+4&&cz<iz1-4)continue;keep.push(a,b,c)}
  if(og.index)og.setIndex(keep);const om=groundMaterial();om.polygonOffset=true;om.polygonOffsetFactor=2;om.polygonOffsetUnits=4;const outer=new THREE.Mesh(og,om);outer.receiveShadow=true;world.add(outer);
  if(ground)ground.position.y=-1;
}
// kleine Steine: eigenes, sehr sparsames Modell (verbeulte Kugel)
function pebbleGeo(){
  const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.78+.4*vnoise2(x*1.7+y*2.3+5,z*1.9-y*1.3+2);p.setXYZ(i,x*k*1.25,Math.max(-.25,y*k*.62),z*k)}
  g.computeVertexNormals();return g;
}
const FN_GLSL='float fh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\nfloat fn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(fh(i),fh(i+vec3(1,0,0)),f.x),mix(fh(i+vec3(0,1,0)),fh(i+vec3(1,1,0)),f.x),f.y),mix(mix(fh(i+vec3(0,0,1)),fh(i+vec3(1,0,1)),f.x),mix(fh(i+vec3(0,1,1)),fh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n';
// Steintexturen „Stones A/C“ (Moos auf Fels) – ohne UVs per Dreifach-Projektion aufgetragen
let STONE_TEX=null;
function stoneTex(){if(STONE_TEX)return STONE_TEX;const L=new THREE.TextureLoader(),f=n=>{const t=L.load('models/'+n);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
  STONE_TEX={A:f('stoneA_col.jpg'),C:f('stoneC_col.jpg')};return STONE_TEX}
function propMat(kind,texKey){
  const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:kind==='stone'?.9:.88,metalness:0}),tex=kind==='stone'?stoneTex()[texKey||'A']:null;
  m.onBeforeCompile=sh=>{
    if(tex)sh.uniforms.uStone={value:tex};
    sh.vertexShader='varying vec3 vOP;varying float vNy;varying vec3 vON;\n'+sh.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvNy=objectNormal.y;vON=objectNormal;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;');
    const stone=['vec3 bw=pow(abs(normalize(vON)),vec3(4.));bw/=bw.x+bw.y+bw.z+1e-4;vec3 q=vOP*1.15;',
      'vec2 ux=fract(q.zy)*.78+.11,uy=fract(q.xz+.37)*.78+.11,uz=fract(q.xy+.61)*.78+.11;',
      'vec3 c=texture2D(uStone,ux).rgb*bw.x+texture2D(uStone,uy).rgb*bw.y+texture2D(uStone,uz).rgb*bw.z;',
      'c*=.85+.3*fn3(vOP*3.);'];
    const wood=['float fib=fn3(vec3(vOP.x*40.,vOP.y*4.,vOP.z*40.));float n=fn3(vOP*14.);',
      'vec3 c=mix(vec3(.17,.12,.08),vec3(.30,.22,.15),fib*.7+n*.3);',
      'c=mix(c,vec3(.36,.30,.22),smoothstep(.85,.97,vNy)*.6);',
      'float ms=smoothstep(.25,.7,vNy+(n-.5)*.6)*smoothstep(.0,.25,vOP.y);c=mix(c,vec3(.19,.26,.10)*(.8+.4*n),ms*.7);'];
    sh.fragmentShader='varying vec3 vOP;varying float vNy;varying vec3 vON;\n'+(tex?'uniform sampler2D uStone;\n':'')+FN_GLSL+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(kind==='stone'?stone:wood).join('\n')+'\ndiffuseColor.rgb*=c;');
  };
  m.customProgramCacheKey=()=>'prop-'+kind+(texKey||'');return m;
}
function buildForestProps(){
  if(!FOREST.mats)FOREST.mats={stone:propMat('stone','A'),stoneC:propMat('stone','C'),wood:propMat('wood')};
  const items={stump1:[],stump2:[],rock:[],stones:[],branch1:[],branch2:[]};
  const ok=(x,z,clear)=>Math.hypot(x,z)>9&&(!MP.kirr||Math.hypot(x-MP.kirr[0],z-MP.kirr[1])>clear);
  const ring=(k,n,r0,r1,s0,s1)=>{for(let i=0,t=0;i<n&&t<n*20;t++){const a=R(0,6.28),r=R(r0,r1),x=Math.sin(a)*MP.rx*r,z=MP.cz+Math.cos(a)*MP.rz*r;if(!ok(x,z,5))continue;items[k].push([x,z,R(s0,s1),R(0,6.28)]);i++}};
  ring('stump1',14,.95,1.5,.8,1.4);ring('stump2',14,.95,1.5,.8,1.4);ring('stump1',3,.6,.92,.7,1);
  ring('rock',16,.9,1.6,.7,1.6);ring('rock',5,.4,.9,.5,1);ring('stones',6,.95,1.4,.5,.8);
  ring('branch1',16,.9,1.5,.7,1.1);ring('branch2',14,.9,1.5,.7,1.1);ring('branch1',4,.55,.9,.6,.9);
  if(MP.kirr){const [kx,kz]=MP.kirr;items.stump2.push([kx+1.6,kz-1.1,1.1,R(0,6)]);items.branch1.push([kx-1.2,kz+1.7,1.3,.3]);items.rock.push([kx+2.4,kz+1.4,.8,R(0,6)])}
  ring('rock',10,.3,.95,.25,.6);ring('stones',3,.7,1,.4,.6);
  // Kiesel auf der Lichtung und am Waldrand
  if(!FOREST.pebble)FOREST.pebble=pebbleGeo();
  const pb=[];for(let i=0,t=0;i<520&&t<6000;t++){const a=R(0,6.28),r=Math.random()<.55?Math.sqrt(Math.random())*.95:R(.85,1.25),x=Math.sin(a)*MP.rx*r,z=MP.cz+Math.cos(a)*MP.rz*r;
    if(!ok(x,z,2.5))continue;const cl=Math.random()<.35;const n=cl?RI(3,6):1;for(let j=0;j<n&&i<520;j++,i++)pb.push([x+(cl?R(-.6,.6):0),z+(cl?R(-.6,.6):0),R(.04,.16)*(Math.random()<.12?2.2:1),R(0,6.28)])}
  {const im=new THREE.InstancedMesh(FOREST.pebble,FOREST.mats.stoneC,pb.length);pb.forEach(([x,z,s,r],i)=>{dummy.position.set(x,heightAt(x,z)-s*.12,z);dummy.rotation.set(R(-.3,.3),r,R(-.3,.3));dummy.scale.set(s,s,s);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix)});im.receiveShadow=true;im.castShadow=false;world.add(im)}
  for(const [k,list] of Object.entries(items)){const P=FOREST.props[k];if(!P||!list.length)continue;
    const mat=k.startsWith('rock')?FOREST.mats.stone:k==='stones'?FOREST.mats.stoneC:FOREST.mats.wood;
    const im=new THREE.InstancedMesh(P.geo,mat,list.length);
    list.forEach(([x,z,s,r],i)=>{dummy.position.set(x,heightAt(x,z)-.06*s,z);dummy.rotation.set(R(-.05,.05),r,R(-.05,.05));dummy.scale.set(s,s*R(.9,1.1),s);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix)});
    im.castShadow=!k.startsWith('branch');im.receiveShadow=true;world.add(im)}
}
// ===================== Gras aus der Datei „OBJ.obj“: Büschel mit Wind =====================
const GRASS_U={uW:{value:.45}};
function grassClumpGeos(){
  if(FOREST.grassGeos)return FOREST.grassGeos;
  const dec=(t,T)=>{const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
  const C=h=>new THREE.Color(h),base=C(0x2a3d1c),mid=C(0x58772f),tip=C(0xa3a75e),dry=C(0xb9a86a),tmp=new THREE.Color();
  FOREST.grassGeos=GLBA.grass.map(j=>{
    const q=dec(j.pos,Int16Array),n=j.n,pos=new Float32Array(n*3),info=new Float32Array(n*2),col=new Float32Array(n*3);
    for(let i=0;i<n*3;i++)pos[i]=q[i]/1000;
    for(let b=0;b<n/6;b++){const i0=b*6,ry=Math.min(pos[i0*3+1],pos[i0*3+4]);let top=0;for(let k=0;k<6;k++)top=Math.max(top,pos[(i0+k)*3+1]-ry);
      const rnd=Math.random(),isDry=Math.random()<.09,shade=.8+Math.random()*.35;
      for(let k=0;k<6;k++){const i=i0+k;pos[i*3+1]-=ry+.02;const h=Math.max(0,(pos[i*3+1]+.02)/Math.max(.05,top));info[i*2]=h;info[i*2+1]=rnd;
        tmp.copy(base).lerp(mid,Math.min(1,h*1.6));if(h>.6)tmp.lerp(tip,(h-.6)/.4*.8);if(isDry)tmp.lerp(dry,.55+.3*h);tmp.multiplyScalar(shade);col[i*3]=tmp.r;col[i*3+1]=tmp.g;col[i*3+2]=tmp.b}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('gInfo',new THREE.BufferAttribute(info,2));
    g.setIndex(new THREE.BufferAttribute(dec(j.idx,Uint16Array),1));g.computeVertexNormals();return g});
  return FOREST.grassGeos;
}
function grassMatG(){
  const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{sh.uniforms.uTime=windU;sh.uniforms.uW=GRASS_U.uW;
    sh.vertexShader='uniform float uTime;uniform float uW;attribute vec2 gInfo;\n'+sh.vertexShader
      .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=normalize(mix(objectNormal,vec3(0.,1.,0.),.6));')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
      {float h=gInfo.x;vec3 rw=vec3(0.);
       #ifdef USE_INSTANCING
       rw=instanceMatrix[3].xyz;vec3 ax=instanceMatrix[0].xyz,az=instanceMatrix[2].xyz;
       #else
       vec3 ax=vec3(1.,0.,0.),az=vec3(0.,0.,1.);
       #endif
       float gust=.55+.45*sin(uTime*.9-rw.x*.35-rw.z*.22)*sin(uTime*.37+rw.z*.15);
       float sway=sin(uTime*2.1+rw.x*1.7+rw.z*1.3+gInfo.y*6.28+position.x*3.)*.35+sin(uTime*4.7+gInfo.y*40.)*.08;
       float bend=h*h*uW*(gust*1.1+sway*.6)*.32;vec3 dir=normalize(vec3(1.,0.,.35));
       dir=normalize(vec3(dot(dir,ax)/dot(ax,ax),0.,dot(dir,az)/dot(az,az)));
       transformed.x+=dir.x*bend;transformed.z+=dir.z*bend;transformed.y-=bend*bend*.9*h;}`)};
  m.customProgramCacheKey=()=>'grassG';return m;
}
function buildRealGrass(){
  // neues Gras (gras2.js): mehr Arten, echte Halme mit Textur
  if(typeof GRAS2!=='undefined'&&GRAS2.ready){const it=GRAS2.types.map(()=>[]);
    const put=(x,z,k)=>{if(Math.hypot(x,z)<2.5)return;if(MP.kirr&&Math.hypot(x-MP.kirr[0],z-MP.kirr[1])<3)return;k=k==null?GRAS2.pick():k;it[k].push([x,z,GRAS2.scaleOf(k),R(0,6.28)])};
    for(let i=0;i<260;i++){const a=R(-.9,.9),r=R(3,30)*Math.sqrt(Math.random());put(Math.sin(a)*r*1.6,-Math.cos(a)*r)}
    for(let i=0;i<260;i++){const a=R(0,6.28),r=Math.sqrt(Math.random())*.95;put(Math.sin(a)*MP.rx*r,MP.cz+Math.cos(a)*MP.rz*r)}
    for(let i=0;i<120;i++){const a=R(0,6.28),r=R(.85,1.03);put(Math.sin(a)*MP.rx*r,MP.cz+Math.cos(a)*MP.rz*r,GRAS2.pick(['wiese_gross','trocken','trocken_hoch','buschel']))}
    GRAS2.place(it);return}
  if(!GLBA.grass)return;const geos=grassClumpGeos(),mat=FOREST.grassMat||(FOREST.grassMat=grassMatG()),items=geos.map(()=>[]);
  const put=(x,z,s)=>{if(Math.hypot(x,z)<2.5)return;if(MP.kirr&&Math.hypot(x-MP.kirr[0],z-MP.kirr[1])<3)return;items[RI(0,geos.length-1)].push([x,z,s,R(0,6.28)])};
  // dicht im Blickfeld vor dem Hochsitz, verteilt über die Lichtung, Säume am Waldrand
  for(let i=0;i<110;i++){const a=R(-.9,.9),r=R(4,32)*Math.sqrt(Math.random());put(Math.sin(a)*r*1.6,-Math.cos(a)*r,R(.9,1.4))}
  for(let i=0;i<140;i++){const a=R(0,6.28),r=Math.sqrt(Math.random())*.95;put(Math.sin(a)*MP.rx*r,MP.cz+Math.cos(a)*MP.rz*r,R(.8,1.3))}
  for(let i=0;i<70;i++){const a=R(0,6.28),r=R(.85,1.03);put(Math.sin(a)*MP.rx*r,MP.cz+Math.cos(a)*MP.rz*r,R(1,1.5))}
  items.forEach((list,k)=>{if(!list.length)return;const im=new THREE.InstancedMesh(geos[k],mat,list.length);
    list.forEach(([x,z,s,r],i)=>{dummy.position.set(x,heightAt(x,z),z);dummy.rotation.set(0,r,0);dummy.scale.set(s,s*R(.85,1.15),s);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix)});
    im.receiveShadow=true;im.frustumCulled=false;world.add(im)});
}
