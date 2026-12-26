'use strict';
// ===================== Echte 3D-Modelle (glTF): Rotwild, Schwarzwild, Pflanzen =====================
// Quellen: Rotwild „Realistic Deer 3D Model 2.0“ und Schwarzwild „BOAR – Realistic 3D Model“ von WildMesh 3D (Sketchfab),
// Pflanzen „Low-Poly Plants Kit“ von Shapespark. Lizenzen siehe Startbildschirm.
const GLBA={ready:false,deer:null,boar:null,plants:null,status:'',useIn:()=>MP===MAPS.mittel||MP===MAPS.insel};
BODY.deerG={col:0x8a5a3a,belly:0xb08a66,len:1.8,h:.8,w:.45,leg:.95,neck:.6,head:[.2,.25,.45],walk:2.2,run:12,tilt:0,headTilt:0,graze:.75,grazeHead:.3,legT:1,neckT:1,glb:1,trot:4.2,sm:{walk:.4,trot:1,run:1}};
BODY.boarG={col:0x2e2723,belly:0x221d1a,len:1.5,h:.6,w:.45,leg:.45,neck:.2,head:[.3,.35,.5],walk:.85,run:9,tilt:0,headTilt:0,graze:.55,grazeHead:.3,legT:1,neckT:1,sau:1,glb:1,clipV:1.7,trot:3.15};
BODY.rehG={col:0x9a5a33,belly:0xcfae86,len:1.05,h:.5,w:.34,leg:.7,neck:.5,head:[.17,.2,.3],walk:.85,run:11,tilt:0,headTilt:0,graze:.75,grazeHead:.3,legT:1,neckT:1,glb:1,trot:3.85,sm:{walk:.95,trot:1,run:1}};
BODY.foxG={col:0xc8621e,belly:0xf2e6d4,len:.65,h:.3,w:.24,leg:.32,neck:.2,head:[.16,.15,.24],walk:1.3,run:10,tilt:0,headTilt:0,graze:.6,grazeHead:.3,legT:1,neckT:1,glb:1,fox:1,trot:3.5,sm:{walk:.4,trot:.4,run:1}};
// Laufanimation der Sauen: kleinere Stücke trippeln schneller (Bezug: Keiler-Größe 0,85)
function boarClipScale(a){return clamp(a.v/((a.t.clipV||1.7)*Math.pow(a.s/.85,1.25)),.3,8)}
// Einstellungen aus dem Gangart-Labor (gleiche Seite, im Browser gespeichert)
const GAIT_KEYS=['deerG','rehG','boarG','foxG'];
function applyGaitOverrides(o){for(const k of GAIT_KEYS){const v=o&&o[k],t=BODY[k];if(!v||!t)continue;for(const f of ['walk','trot','run','clipV'])if(typeof v[f]==='number')t[f]=v[f];if(v.sm)t.sm=Object.assign({walk:1,trot:1,run:1},v.sm)}}
try{applyGaitOverrides(JSON.parse(localStorage.getItem('ansitz-gait')||'null'))}catch(e){}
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
function b64buf(txt){const bin=atob(txt.trim()),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);return u8.buffer}
function parseGLB(file){return fetch('models/'+file).then(r=>{if(!r.ok)throw new Error(file);return r.text()}).then(t=>new Promise((res,rej)=>new THREE.GLTFLoader().parse(b64buf(t),'',res,rej)))}
async function loadGLBAssets(onStatus,opt){opt=opt||{};
  if(!THREE.GLTFLoader||!THREE.SkeletonUtils){GLBA.status='Lader fehlt';return false}
  try{
    onStatus&&onStatus('Rotwild wird geladen…');GLBA.deer=await parseGLB('deer.glb.b64.txt');
    onStatus&&onStatus('Schwarzwild wird geladen…');GLBA.boar=await parseGLB('boar.glb.b64.txt');
    onStatus&&onStatus('Fuchs wird geladen…');GLBA.fox=await parseGLB('fox.glb.b64.txt');
    onStatus&&onStatus('Rehwild wird vorbereitet…');GLBA.reh=await fetch('models/reh.json').then(r=>{if(!r.ok)throw new Error('reh.json');return r.json()});prepareRoe();
    if(!opt.noPlants){onStatus&&onStatus('Waldboden wird geladen…');try{prepareForest(await fetch('models/forest.json').then(r=>{if(!r.ok)throw 0;return r.json()}))}catch(e){}
    onStatus&&onStatus('Bäume und Pflanzen werden geladen…');GLBA.plants=await parseGLB('plants.glb.b64.txt');
    onStatus&&onStatus('Teebäume werden geladen…');try{GLBA.tea=await parseGLB('teebaum.glb.b64.txt')}catch(e){}
    onStatus&&onStatus('Büsche werden geladen…');try{GLBA.bush=await parseGLB('busch.glb.b64.txt')}catch(e){}
    onStatus&&onStatus('Gras wird geladen…');try{GLBA.grass=await fetch('models/grasbuschel.json').then(r=>{if(!r.ok)throw 0;return r.json()})}catch(e){}
    if(typeof GRAS2!=='undefined')await GRAS2.load()}
    // Texturen im linearen Farbraum des Spiels lassen
    for(const g of [GLBA.deer,GLBA.boar,GLBA.fox,GLBA.plants,GLBA.tea,GLBA.bush].filter(Boolean))g.scene.traverse(o=>{if(o.isMesh){const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)if(m.map){m.map.encoding=THREE.LinearEncoding;m.needsUpdate=true}}});
    if(GLBA.plants)preparePlants();
    GLBA.ready=true;return true;
  }catch(e){GLBA.status='Fehler: '+e.message;GLBA.ready=false;return false}
}

// ---------- Rehwild aus dem Hirschmodell: Rehfarbe, Rehgehörn ----------
function b64arr(t,T){const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)}
function prepareRoe(){
  const rd=GLBA.reh,at=b64arr(rd.attr,Uint8Array);
  GLBA.deer.scene.traverse(o=>{if(o.isSkinnedMesh&&o.geometry.attributes.position.count===rd.n){const S=new Uint8Array(rd.n*4),W=new Uint8Array(rd.n*4);
    for(let i=0;i<rd.n;i++)for(let k=0;k<4;k++){S[i*4+k]=at[i*8+k];W[i*4+k]=at[i*8+4+k]}
    o.geometry.setAttribute('rcS',new THREE.BufferAttribute(S,4,true));o.geometry.setAttribute('rcW',new THREE.BufferAttribute(W,4,true));GLBA.roeOK=true}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(b64arr(rd.ant.pos,Float32Array),3));g.setAttribute('normal',new THREE.BufferAttribute(b64arr(rd.ant.nrm,Float32Array),3));
  const cl=b64arr(rd.ant.col,Uint8Array),cs=new Uint8Array(cl.length);for(let i=0;i<cl.length;i++)cs[i]=Math.round(Math.pow(cl[i]/255,1/2.2)*255);
  g.setAttribute('color',new THREE.BufferAttribute(cs,3,true));g.setIndex(new THREE.BufferAttribute(b64arr(rd.ant.idx,Uint16Array),1));
  GLBA.roeAnt=g;GLBA.roeAntM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55});
  GLBA.roeSpots=[];for(let i=0;i<rd.spots.length;i+=3)GLBA.roeSpots.push(new THREE.Vector3(rd.spots[i],rd.spots[i+1],rd.spots[i+2]));
}
// ---------- Augen: feucht, glänzend, mit hellem Glanzpunkt (nur Material, keine neue Textur) ----------
// Augenmitten (Modellraum, vor dem Skelett) und Augapfel-Radius je Modell: Rot-, Reh- und Damwild teilen das Hirschmodell (deer), dazu Schwarzwild (boar) und Fuchs (fox).
// Im Auge: Rauheit klein (nass), die Fläche wölbt sich leicht (dome), ein heller Punkt sitzt oben links (Fensterlicht, immer zur Kamera hin gerechnet). Außerhalb ändert sich nichts.
const EYE_GLOSS={deer:{c:[[106.9,94.98,7.47],[107.2,95.03,-7.4]],r:1.9,dome:.3},boar:{c:[[7.4,64.59,72.66],[-7.4,64.59,72.66]],r:1.4,dome:.3},fox:{c:[[-.025,.3105,.2753],[.025,.3111,.2754]],r:.0075,dome:1,tint:1}};
function eyeGloss(m,src){const E=EYE_GLOSS[src];if(!E||m.userData.eyeG||window.TL_AUGEN_ALT)return;m.userData.eyeG=1;   // TL_AUGEN_ALT: nur Prüfseite (?augen=alt) für Vorher-Bilder
  const prev=m.onBeforeCompile,pk=m.customProgramCacheKey,f3=v=>'vec3('+v.map(x=>x.toFixed(5)).join(',')+')',R=E.r.toFixed(5),R2=(E.r*1.35).toFixed(5);
  m.onBeforeCompile=function(sh,rd){if(prev)prev.call(this,sh,rd);
    sh.vertexShader='varying vec3 vEyeP,vEyeD0,vEyeD1;\n'+sh.vertexShader.replace('#include <begin_vertex>',['#include <begin_vertex>','vEyeP=position;',
      '{vec3 d0=position-'+f3(E.c[0])+',d1=position-'+f3(E.c[1])+';vec3 t0=normalMatrix*(mat3(skinMatrix)*d0),t1=normalMatrix*(mat3(skinMatrix)*d1);',
      'vEyeD0=t0*(length(d0)/max(length(t0),1e-9))/'+R+';vEyeD1=t1*(length(d1)/max(length(t1),1e-9))/'+R+';}'].join('\n'));
    sh.fragmentShader='varying vec3 vEyeP,vEyeD0,vEyeD1;\n'+sh.fragmentShader
      .replace('#include <roughnessmap_fragment>',['#include <roughnessmap_fragment>',
        'float eyeW=0.;vec3 eyeD=vec3(0.);{float d0=distance(vEyeP,'+f3(E.c[0])+'),d1=distance(vEyeP,'+f3(E.c[1])+');eyeW=smoothstep('+R2+','+R+',min(d0,d1));eyeD=d0<d1?vEyeD0:vEyeD1;}',
        'roughnessFactor=mix(roughnessFactor,.07,eyeW);',
        E.tint?'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.25,.8,.42),eyeW*.85);':'diffuseColor.rgb*=1.-.2*eyeW;'].join('\n'))
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+eyeD*eyeW*'+E.dome.toFixed(2)+');')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.97,.92)*smoothstep(.13,.055,length(eyeD.xy-vec2(-.28,.1)))*eyeW*1.4;')};
  m.customProgramCacheKey=()=>(pk?pk.call(m):'')+'|eye'+src;m.needsUpdate=true}
function roeShaderG(m,V){
  const n=GLBA.roeSpots.length,U={uTint:{value:new THREE.Vector3(...V.tint)},uKitz:{value:V.spots?1:0},uSp:{value:GLBA.roeSpots}};
  m.userData.roeU=U;   // Jahreszeiten: Fellfarbe/Flecken je Monat (geweihfell.js)
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
    sh.vertexShader='attribute vec4 rcS;attribute vec4 rcW;varying vec4 vS;varying vec3 vRaw;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvS=rcS;vRaw=position;');
    sh.fragmentShader='varying vec4 vS;varying vec3 vRaw;uniform float uKitz;uniform vec3 uTint;uniform vec3 uSp['+n+'];\n'+sh.fragmentShader.replace('#include <map_fragment>',[
     'vec4 tx=texture2D(map,vUv);vec3 tl=pow(tx.rgb,vec3(2.2));',
     'float L=dot(tl,vec3(.3,.59,.11));float r=pow(clamp(L/max(vS.a*.5,.02),.55,1.5),.8);',
     'vec3 base=vS.rgb*uTint;',
     'if(uKitz>.5){float sp=0.;for(int i=0;i<'+n+';i++){sp=max(sp,smoothstep(2.7,1.7,distance(vRaw,uSp[i])));}base=mix(base,vec3(.84,.78,.68),sp*.85);}',
     'float de=min(distance(vRaw,vec3(106.9,94.98,7.47)),distance(vRaw,vec3(107.2,95.03,-7.4)));float eye=smoothstep(3.4,2.2,de);',
     'vec3 col=base*r;col=mix(col,col*.35,eye*smoothstep(.25,.08,L));col=mix(col,vec3(.006,.005,.0045)+tl*.25,eye*smoothstep(.05,.008,L));',
     'diffuseColor.rgb*=pow(col,vec3(1./2.2));'].join('\n'))};
  m.customProgramCacheKey=()=>'roeG'+(V.spots?1:0);
}
function foxShaderG(m){
  m.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec3 vRaw;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRaw=position;');
    sh.fragmentShader='varying vec3 vRaw;\n'+sh.fragmentShader.replace('#include <map_fragment>',['#include <map_fragment>',
      'float bl=smoothstep(-.312,-.338,vRaw.z);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.84,.8)*(.8+.3*dot(diffuseColor.rgb,vec3(1.))),bl*.9);'].join('\n'))};
  m.customProgramCacheKey=()=>'foxG';
}

// ---------- Pflanzen ----------
const PLANT={};
function preparePlants(){
  // Blätter matt: kein Glanzlicht und keine Spiegelung in den Kronen
  const matt=m=>{if(m&&m.isMeshStandardMaterial){m.roughness=1;m.metalness=0;m.roughnessMap=null;m.envMapIntensity=0;if(m.alphaTest>0){m.normalMap=null;m.alphaTest=Math.max(m.alphaTest,.45)}m.needsUpdate=true}};
  for(const g of [GLBA.plants,GLBA.tea,GLBA.bush])if(g)g.scene.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(matt)});
  for(const node of GLBA.plants.scene.children){
    const prims=[];node.traverse(o=>{if(o.isMesh){const m=o.material;if(m.alphaTest>0){m.side=THREE.DoubleSide;addWind(m,.0035,1.4)}prims.push({geo:o.geometry,mat:m})}});
    PLANT[node.name]=prims;
  }
  // Teebaum (Blender-Datei) und Mittelmeer-Busch: Blätter im Wind, Stämme fest
  for(const [g,amp] of [[GLBA.tea,.0018],[GLBA.bush,.02]]){if(!g)continue;
    for(const node of g.scene.children){const prims=[];node.traverse(o=>{if(o.isMesh){const m=o.material;if(m.alphaTest>0){m.side=THREE.DoubleSide;if(!/Flower/.test(m.name||''))addWind(m,amp,1.2)}prims.push({geo:o.geometry,mat:m,flower:/Flower/.test(m.name||'')})}});
      PLANT[node.name]=prims.filter(p=>!p.flower)}}
}
function addPlantInstances(name,items,shadow){ // items: [x,z,scale,rotY]
  const prims=PLANT[name];if(!prims||!items.length)return;
  for(const p of prims){const im=new THREE.InstancedMesh(p.geo,p.mat,items.length);
    items.forEach(([x,z,s,r],i)=>{dummy.position.set(x,heightAt(x,z)-.05,z);dummy.rotation.set(0,r,0);dummy.scale.set(s,s*R(.92,1.08),s);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix)});
    im.castShadow=!!shadow;im.receiveShadow=true;world.add(im)}
}
// Waldrand und Lichtung mit den neuen Pflanzen (statt der einfachen Kegelbäume)
function buildPlantForest(){
  const TREES=Object.keys(PLANT).filter(n=>n.startsWith('Tree')),BUSH=['Bush-01','Bush-02','Bush-03','Bush-04','Bush-05'];
  const byName={},conifers=[];let teaN=0;
  for(let i=0;i<MP.trees*1.15;i++){let x,z;do{const a=R(0,Math.PI*2),r=1.02+Math.pow(Math.random(),1.6)*MP.treeR;x=Math.sin(a)*MP.rx*r;z=MP.cz+Math.cos(a)*MP.rz*r}while(Math.hypot(x,z)<7);
    if(Math.random()<.28){if(PLANT.Teebaum_A_LOD2){if(teaN<58){const v=Math.random(),k=v<.3?'A':v<.7?'M':'Y';(byName['Teebaum_'+k+'_LOD2']=byName['Teebaum_'+k+'_LOD2']||[]).push([x,z,R(.9,1.2),R(0,6.28)]);teaN++}else i--;}else conifers.push([x,z,'c',R(1.1,1.7)]);continue}
    const n=TREES[RI(0,TREES.length-1)];(byName[n]=byName[n]||[]).push([x,z,R(2,2.9),R(0,6.28)])}
  for(const [n,items] of Object.entries(byName))addPlantInstances(n,items,!!MP.shadow);
  if(conifers.length)addTrees(conifers);
  // Baumkörper für Kugeln und Kollision
  for(const [n,items] of Object.entries(byName))for(const [x,z,s] of items){if(n.startsWith('Teebaum')){const h={A:.8,M:.6,Y:.4}[n[8]]*s,key=Math.floor(x/8)+','+Math.floor(z/8);if(!treeGrid.has(key))treeGrid.set(key,[]);treeGrid.get(key).push([x,z,.18,h]);continue}const key=Math.floor(x/8)+','+Math.floor(z/8);if(!treeGrid.has(key))treeGrid.set(key,[]);treeGrid.get(key).push([x,z,.22*s,s*.9])}
  // Büsche und Hecken: dichter Waldrand, dazu Unterholz tief im Wald
  const bush={},addB=(n0,r0,r1)=>{for(let i=0;i<n0;i++){const a=R(0,Math.PI*2),r=R(r0,r1),x=Math.sin(a)*MP.rx*r,z=MP.cz+Math.cos(a)*MP.rz*r;if(Math.hypot(x,z)<8)continue;
    const n=Math.random()<.14?'Hedge-01':BUSH[RI(0,4)];(bush[n]=bush[n]||[]).push([x,z,R(1.1,2.1),R(0,6.28)])}};
  addB(520,.88,1.1);addB(320,1.1,1+MP.treeR);addB(50,.75,.88);
  if(PLANT.Busch){const it=[];for(let i=0;i<80;i++){const a=R(0,Math.PI*2),r=i<60?R(.88,1.08):R(.7,.88),x=Math.sin(a)*MP.rx*r,z=MP.cz+Math.cos(a)*MP.rz*r;if(Math.hypot(x,z)<9)continue;it.push([x,z,R(.8,1.35),R(0,6.28)])}addPlantInstances('Busch',it,false)}
  for(const [n,items] of Object.entries(bush))addPlantInstances(n,items,false);
  // Bodenbewuchs der Lichtung: Gras, Blumen, Klee
  const ground={};
  const put=(n,cnt,smin,smax,edge)=>{for(let i=0;i<cnt;i++){const a=R(0,6.28),r=edge?R(.75,1.05):Math.sqrt(Math.random())*.98,x=Math.sin(a)*MP.rx*r,z=MP.cz+Math.cos(a)*MP.rz*r;if(Math.hypot(x,z)<6)continue;(ground[n]=ground[n]||[]).push([x,z,R(smin,smax),R(0,6.28)])}};
  if(!GLBA.grass){put('Grass-01',1000,.4,.65);put('Grass-02',1000,.4,.65);put('Grass-03',800,.45,.7);put('Grass-01',450,.8,1.15,1);put('Grass-03',400,.8,1.15,1)}
  put('Flowers-01',260,.7,1.1);put('Flowers-03',220,.7,1.1);put('Flowers-02',90,.5,.8);put('Flowers-04',90,.5,.8);
  ['Clover-01','Clover-02','Clover-03','Clover-04','Clover-05'].forEach(n=>put(n,120,.8,1.3));
  for(const [n,items] of Object.entries(ground))addPlantInstances(n,items,false);
}

// ---------- Tiere mit Skelett ----------
const _q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_v=new THREE.Vector3(),_ax=new THREE.Vector3();
function boneRotate(bone,axisW,ang){if(!bone||!ang)return;bone.parent.getWorldQuaternion(_q);_ax.copy(axisW).applyQuaternion(_q.invert()).normalize();_q2.setFromAxisAngle(_ax,ang);bone.quaternion.premultiply(_q2)}
function glbKindOK(kk){return !!GLB_VAR[kk]&&GLBA.ready&&GLBA.useIn()&&!!GLBA[GLB_VAR[kk].src]}
function stripeShaderG(m){
  const U={uStr:{value:1}};m.userData.stripeU=U;   // Jahreszeiten: Streifen verblassen nach ca. 4 Monaten (geweihfell.js)
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
    sh.vertexShader='varying vec3 vB;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;');
    sh.fragmentShader='varying vec3 vB;uniform float uStr;\n'+sh.fragmentShader.replace('#include <map_fragment>',['#include <map_fragment>',
     'float ang=atan(abs(vB.x),vB.y-50.);float st=smoothstep(.1,.85,sin(ang*8.5+sin(vB.z*.05)*.6));',
     'st*=smoothstep(-66.,-52.,vB.z)*(1.-smoothstep(44.,58.,vB.z))*smoothstep(26.,40.,vB.y)*uStr;',
     'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.45,1.32,1.12)+vec3(.035,.025,.01),st*.45);'].join('\n'))};
  m.customProgramCacheKey=()=>'stripesG';
}
function scaleInPlace(o,k){o.geometry=o.geometry.clone();o.geometry.computeBoundingBox();const c=new THREE.Vector3();o.geometry.boundingBox.getCenter(c);o.geometry.translate(-c.x,-c.y,-c.z);
  o.position.add(c.clone().multiply(o.scale).applyQuaternion(o.quaternion));o.scale.multiplyScalar(k)}
const GLB_PROX={deer:{body:[['Pelvis',26],['Spine1',27],['Spine2',28],['Chest',31]],neck:[['Neck1',17],['Neck2',14],['Neck3',12]],head:[['Head',13],['Nose',9]],legR:[12,8,6,4]},
  fox:{body:[['Spine_01',.065],['Spine_02',.07],['Spine_05',.075]],neck:[['neck',.05]],head:[['head',.055]],legR:[.03,.025,.02,.018],legs:[['thigh_fR','leg_fR','shin_fR','foot_fR'],['thigh_fL','leg_fL','shin_fL','foot_fL'],['thigh_bR','leg_bR','shin_bR','foot_bR'],['thigh_bL','leg_bL','shin_bL','foot_bL']]},
  boar:{body:[['Pelvis',24],['Spine1',25],['Spine2',26],['Chest',29]],neck:[['Neck1',21],['Neck2',19]],head:[['Head',17],['Nose',11]],legR:[11,8,6,4]}};
const proxyGeo=new THREE.SphereGeometry(1,8,6);
// Innere Organe als 3D-Ellipsoide, an Brust-/Rückenknochen gehängt (aus der Körperform der Modelle vermessen): Matrix relativ zum Knochen
const ORGANS3D={"deer":[{"n":"lunge","b":"Chest_05","m":[0.584437,20.811972,-0.984354,0.0,-0.279972,-0.74518,-15.921379,0.0,-13.20428,0.380937,0.214362,0.0,1.974263,-6.435956,4.179029,1.0]},{"n":"herz","b":"Chest_05","m":[0.181783,6.119197,0.323188,0.0,-0.144013,0.521768,-9.79809,0.0,-8.219906,0.237141,0.133445,0.0,2.212238,-5.942592,17.960992,1.0]},{"n":"leber","b":"Spine2_04","m":[1.036195,8.519384,-0.084824,0.0,-0.277498,-0.151943,-18.650327,0.0,-15.778195,1.92125,0.21911,0.0,-1.500311,-6.796418,8.798989,1.0]},{"n":"pansen","b":"Spine1_03","m":[0.722191,13.465113,-0.257296,0.0,-0.146912,-0.27435,-14.769971,0.0,-13.018219,0.700447,0.116477,0.0,-1.845924,2.778594,11.023397,1.0]},{"n":"niere","b":"Spine1_03","m":[0.196961,3.672304,-0.070172,0.0,-0.034553,-0.064526,-3.473856,0.0,-3.028238,0.162935,0.027094,0.0,-6.80782,13.693057,-10.134335,1.0]},{"n":"niere","b":"Spine1_03","m":[0.196961,3.672304,-0.070172,0.0,-0.034553,-0.064526,-3.473856,0.0,-3.028238,0.162935,0.027094,0.0,3.880078,13.117993,-10.229962,1.0]}],"boar":[{"n":"lunge","b":"Chest_05","m":[15.483537,0.087514,-0.226401,0.0,-0.254219,-0.86127,-17.71882,0.0,-0.137055,21.544526,-1.045263,0.0,0.263065,0.394222,7.266313,1.0]},{"n":"herz","b":"Chest_05","m":[8.497063,0.048026,-0.124244,0.0,-0.158229,-0.536067,-11.028438,0.0,-0.038071,5.98459,-0.290351,0.0,0.464687,1.077298,21.31917,1.0]},{"n":"leber","b":"Spine2_04","m":[15.666791,-0.190253,-0.182777,0.0,-0.208043,1.10067,-18.978049,0.0,0.107341,8.37376,0.484476,0.0,-0.07532,-3.349788,6.500254,1.0]},{"n":"pansen","b":"Spine1_03","m":[15.548804,-0.033457,-0.067769,0.0,-0.0511,1.751796,-12.58894,0.0,0.036011,13.056019,1.816645,0.0,-0.104988,3.574503,10.633554,1.0]},{"n":"niere","b":"Spine1_03","m":[2.928763,-0.006302,-0.012765,0.0,-0.013822,0.473839,-3.405151,0.0,0.009821,3.560732,0.495449,0.0,4.990282,17.762851,-13.178814,1.0]},{"n":"niere","b":"Spine1_03","m":[2.928763,-0.006302,-0.012765,0.0,-0.013822,0.473839,-3.405151,0.0,0.009821,3.560732,0.495449,0.0,-5.34653,17.785093,-13.133762,1.0]}],"fox":[{"n":"lunge","b":"Spine_05","m":[-0.0525,-0.0,-0.0,0.0,-0.0,0.0,0.062016,0.0,-0.0,0.061344,-0.0,0.0,-0.0,0.000721,-0.054801,1.0]},{"n":"herz","b":"Spine_05","m":[-0.031319,-0.0,-0.0,0.0,-0.0,0.0,0.031771,0.0,-0.0,0.020448,-0.0,0.0,-0.0,0.021169,-0.102484,1.0]},{"n":"leber","b":"Spine_04","m":[-0.050787,0.0,-0.0,0.0,-0.0,0.0,0.058846,0.0,0.0,0.028627,-0.0,0.0,0.0,0.002275,-0.071887,1.0]},{"n":"pansen","b":"Spine_02","m":[0.044791,0.0,-0.0,0.0,0.0,-0.001221,0.058371,0.0,0.0,-0.044976,-0.000941,0.0,-0.0,-0.00303,-0.072034,1.0]},{"n":"niere","b":"Spine_02","m":[0.009678,0.0,-0.0,0.0,0.0,-0.000232,0.011103,0.0,0.0,-0.012266,-0.000257,0.0,0.01708,-0.041185,-0.007947,1.0]},{"n":"niere","b":"Spine_02","m":[0.009678,0.0,-0.0,0.0,0.0,-0.000232,0.011103,0.0,0.0,-0.012266,-0.000257,0.0,-0.01708,-0.041185,-0.007947,1.0]}]};
function makeGLBAnimal(kk){
  const k=KINDS[kk],V=GLB_VAR[kk],src=V.src,t=V.roe?BODY.rehG:src==='deer'?BODY.deerG:src==='fox'?BODY.foxG:BODY.boarG,G=GLBA[src];
  const g=new THREE.Group();g.rotation.order='YXZ';const s=V.s*R(.95,1.05);g.scale.setScalar(s);
  const root=THREE.SkeletonUtils.clone(G.scene);if(src==='deer'){root.scale.setScalar(.01);root.rotation.y=-Math.PI/2}g.add(root);
  const bones={},mats=[];
  root.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isMesh){o.castShadow=true;o.frustumCulled=false;o.raycast=()=>{};
    if(o.isSkinnedMesh){o.material=o.material.clone();if(V.roe&&GLBA.roeOK)roeShaderG(o.material,V);else o.material.color.setRGB(...V.tint);if(V.stripes)stripeShaderG(o.material);if(src==='fox')foxShaderG(o.material);eyeGloss(o.material,src);mats.push(o.material)}
    else if(src==='deer'){o.visible=V.antler===1}
    else if(src==='fox'){}
    else{o.visible=V.tusk>0;if(V.tusk>0&&V.tusk!==1)scaleInPlace(o,V.tusk)}}});
  const B=p=>{const n=Object.keys(bones).find(b=>b.startsWith(p));return n?bones[n]:null};
  const legNames=src==='fox'?[['thigh_fR','leg_fR'],['thigh_fL','leg_fL'],['thigh_bR','leg_bR'],['thigh_bL','leg_bL']]:[['LegFR1','LegFR3'],['LegFL1','LegFL3'],['LegBR1','LegBR3'],['LegBL1','LegBL3']];
  const legBones=legNames.map(([a,b])=>({up:B(a),low:B(b)}));
  // Trefferkugeln an den Knochen (Maße in Modell-Zentimetern)
  const P=GLB_PROX[src],prox=(bone,zone,r)=>{if(!bone)return null;const m=new THREE.Mesh(proxyGeo,hitProxyMat);m.scale.setScalar(r);m.userData.zone=zone;bone.add(m);return m};
  const bodyP=P.body.map(([n,r])=>prox(B(n),'body',r));P.neck.forEach(([n,r])=>prox(B(n),'neck',r));P.head.forEach(([n,r])=>prox(B(n),'head',r));
  if(P.legs)P.legs.forEach(ns=>ns.forEach((n,i)=>prox(B(n),'leg',P.legR[i])));
  else for(const side of ['FR','FL','BR','BL'])['1','2','3','Ankle'].forEach((n,i)=>prox(B('Leg'+side+n),'leg',P.legR[i]));
  if(V.antler==='reh'&&GLBA.roeAnt){const hb=B('Head');if(hb){const am=new THREE.Mesh(GLBA.roeAnt,GLBA.roeAntM);am.castShadow=true;am.frustumCulled=false;am.raycast=()=>{};hb.add(am)}}
  // Kammer (Herz/Lunge): hinter dem Ellenbogen, unterhalb der Brustwirbel
  g.updateMatrixWorld(true);const ch=src==='fox'?B('Spine_05'):B('Chest'),el=src==='fox'?B('leg_fR'):B('LegFR2');const vc=new THREE.Vector3();
  if(ch&&el){const a=ch.getWorldPosition(new THREE.Vector3()),b=el.getWorldPosition(new THREE.Vector3());vc.set(0,(a.y*.45+b.y*.55),a.z*.5+b.z*.5);g.worldToLocal(vc);vc.x=0}
  // Körperhöhle für die Organe (Seitenansicht): vorn am Ellenbogen, hinten am Hüftgelenk, unten Bauchlinie, oben Wirbelsäule
  let org=null;{const hipB=src==='fox'?B('thigh_bR'):B('LegBR1'),cp=bodyP[bodyP.length-1];
    if(el&&hipB&&cp){const L=o=>g.worldToLocal(o.getWorldPosition(new THREE.Vector3())),e=L(el),hp=L(hipB),c=L(cp),rc=cp.getWorldScale(new THREE.Vector3()).x/s,len=e.z-hp.z;
      if(len>0){org={zf:e.z+len*.1,zr:hp.z+len*.02,yB:e.y-rc*.05,yT:c.y+rc*.72};if(org.yT-org.yB<rc*.6||!(vc.z<org.zf&&vc.z>org.zr&&vc.y>org.yB&&vc.y<org.yT))org=null}}}
  let mixer=null;const acts={};
  if(G.animations.length){mixer=new THREE.AnimationMixer(root);for(const c of G.animations){acts[c.name.split('|').pop()]=mixer.clipAction(c)}
    const idle=acts.Boar_Idle||acts.Deer_Idle||Object.values(acts)[0];idle.play();idle.time=Math.random()*idle.getClip().duration;
    if(acts.Boar_Breathing){acts.Boar_Breathing.play();acts.Boar_Breathing.setEffectiveWeight(.5)}}
  const age=k.young||k.yearling?'jung':['jung','mittel','alt'][RI(0,2)],lvl={jung:0,mittel:1,alt:2}[age];
  const kg=Math.round(k.kg[0]+(k.kg[1]-k.kg[0])*(k.young||k.yearling?R(0,1):Math.min(1,lvl*.35+R(0,.3))));
  const vr=()=>({rotation:{x:0,y:0,z:0}});
  const legs=legBones.map((lb,j)=>({hip:vr(),knee:vr(),hb:0,kb:0,front:j<2}));
  const ageLabel=k.young?'Jungtier':k.yearling?'einjährig':{jung:'jung',mittel:'mittelalt',alt:'alt'}[age];
  return {g,t,k,kk,s,age,lvl,ageLabel,kg,legs,hp:vr(),hd:vr(),ears:[],tail:vr(),torso:new THREE.Object3D(),
    glb:(()=>{const neck=(src==='fox'?[B('neck')]:[B('Neck1'),B('Neck2'),B('Neck3')]).filter(Boolean),head=src==='fox'?B('head'):B('Head'),aff=[...legBones.flatMap(l=>[l.up,l.low]),...neck,head].filter(Boolean);
      return {src,V,root,mixer,acts,legBones,neck,head,walking:false,done:false,aff,rest:aff.map(b=>b.quaternion.clone())}})(),
    vital:{c:vc,r:src==='fox'?.07:src==='deer'?.2:.16},org,
    organs3d:(ORGANS3D[src]||[]).map(o=>({n:o.n,bone:bones[o.b],rel:new THREE.Matrix4().fromArray(o.m)})).filter(o=>o.bone),
    phase:R(0,1),state:'walk',v:0,fall:0,side:1,wait:0,wpLeft:0,target:null,after:'walk',
    wounded:false,limp:-1,leader:null,off:null,known:false,sT:R(2,6),sich:0,scented:false,blood:0,startleIn:0,removed:false,hitWhat:'',
    pauseT:R(4,9),fleeDist:0,verhoffAt:R(25,60),verhofft:false,aware:0,react:null,yawRate:0,earT:R(1,4),earK:0,breath:R(0,6),home:null,dropType:'run',harvested:false,lookY:0};
}
const _lat=new THREE.Vector3(),_up=new THREE.Vector3();
function glbPose(a,dt){
  const G=a.glb,V=G.V,boar=G.src==='boar',moving=a.v>.15&&a.state!=='down';
  // Gangarten (gangarten.js): Takt nach echter Geschwindigkeit, Körperhöhe und Neigung, später Füße am Boden
  const N=typeof gangKoerper==='function'&&a.state!=='down'&&!a.gangAus?gangKoerper(a,dt):null;
  if(a.state==='down'&&a.gang)a.gang.w=0;
  if(N&&N.yW>0){const gy=heightAt(a.g.position.x,a.g.position.z),extra=a.g.position.y-gy;
    a.g.position.y=gy*(1-N.yW)+N.y+extra;a.g.rotation.x=a.g.rotation.x*(1-N.yW)+N.pitch}
  // Clip-Auswahl: Wildschwein nutzt die eigene Geh-Animation, sonst Stehen/Atmen
  if(G.mixer){
    const walk=G.acts.Boar_WalkFast_F,idle=G.acts.Boar_Idle||G.acts.Deer_Idle;
    if(boar&&walk&&idle&&N){// Geh-Animation im Takt der Beine (Phase fest gekoppelt), Überblenden über das Gewicht
      const wc=N.wc*N.w;if(!G.walking){walk.reset();walk.play();G.walking=true}
      walk.timeScale=0;walk.time=(((N.phase+GANG.clipTd)%1)+1)%1*walk.getClip().duration;
      walk.setEffectiveWeight(wc);idle.setEffectiveWeight(1-wc);N.ts=N.f*walk.getClip().duration;N.clip=wc>.05?'Boar_WalkFast_F':idle.getClip().name.split('|').pop()}
    else if(boar&&walk&&idle){
      if(moving&&!G.walking){walk.reset();walk.play();walk.time=Math.random()*walk.getClip().duration;walk.crossFadeFrom(idle,.25,false);G.walking=true}
      else if(!moving&&G.walking){idle.reset();idle.play();idle.time=Math.random()*idle.getClip().duration;idle.crossFadeFrom(walk,.3,false);G.walking=false}
      walk.timeScale=boarClipScale(a);
    }
    else if(N){N.ts=0;N.clip=idle?idle.getClip().name.split('|').pop():'';
      if(idle&&N.vid)idle.setEffectiveWeight(1-(N.vw||0)*N.w)}   // Gehen aus Video: Rumpf ohne Steh-Animation (Schulter/Hüfte wie im Video)
    if(a.state==='down'&&a.fall>=1){if(!G.done){G.done=true;G.mixer.timeScale=0}}
  }
  // Ruhelage wiederherstellen, dann Animation, dann Zusatzbewegung (verhindert Aufsummieren)
  G.aff.forEach((bn,i)=>bn.quaternion.copy(G.rest[i]));
  if(G.mixer){G.mixer.update(dt);
  }
  // Proportionen (nach der Animation)
  const n1=G.neck[0];if(n1)n1.scale.set(V.neck,1,V.neck);if(G.head)G.head.scale.set(V.head/V.neck,V.head,V.head/V.neck);
  // Skelett-Zusatzbewegung: Beine (Gangarten), Hals/Kopf (Äsen, Sichern), Zusammenbrechen
  a.g.updateMatrixWorld(true);
  _lat.set(1,0,0).applyQuaternion(a.g.quaternion);_up.set(0,1,0).applyQuaternion(a.g.quaternion);
  const useLegs=!(boar&&moving&&!N);
  a.legs.forEach((L,j)=>{const lb=G.legBones[j];if(!lb)return;const k=useLegs?1:0;
    let h=(L.hip.rotation.x-L.hb)*k,kn=(L.knee.rotation.x-L.kb)*k;
    if(N&&N.legs[j].ang){const w=N.w,wp=1-N.wc;h=h*(1-w)+N.legs[j].ang[0]*w*wp;kn=kn*(1-w)+N.legs[j].ang[1]*w*wp}
    boneRotate(lb.up,_lat,h);boneRotate(lb.low,_lat,kn*(L.front?1:-1)*.8)});
  let px=a.hp.rotation.x-a.t.tilt;const py=a.hp.rotation.y,hx=a.hd.rotation.x-a.t.headTilt;
  // Schwarzwild in Trab und Flucht (gerechnete Läufe, darunter die Steh-Animation mit tiefem Kopf): Kopf gerade wie im Schritt,
  // ohne das Strecken der Flucht (GANG.art.sau.kopf, rad; 12/2026)
  if(boar&&N&&typeof GANG!=='undefined'&&GANG.art.sau.kopf){const k=(1-N.wc)*N.w;if(k>0)px-=k*(GANG.art.sau.kopf+(a.state==='flee'||a.state==='deathrun'?.22:0))}
  const nb=G.neck,w=[.5,.3,.2];nb.forEach((b,i)=>{boneRotate(b,_lat,px*w[i]*(3/Math.max(3,nb.length+0)));boneRotate(b,_up,py*.6/nb.length)});
  boneRotate(G.head,_lat,hx+(nb.length<3?px*.2:0));boneRotate(G.head,_up,py*.4);
  if(N)gangBeine(a,dt);
}
// Wild sparsam rechnen (12/2026): Nah (unter 60 m, im Fernglas entsprechend weiter) und im Bild: jedes Bild wie bisher. Weiter weg oder nicht im Bild wird
// nur 10- bis 30-mal je Sekunde neu gestellt (mit dem aufgelaufenen Zeitschritt) und beim Zeichnen nicht neu durchgerechnet; hinter der Kamera und
// weiter als 35 m wird es gar nicht gezeichnet. Solange eine Kugel fliegt, rechnet alles jedes Bild – Treffer bleiben gleich.
let glbBild=0,glbImBild=false;
const _fr=new THREE.Frustum(),_pm=new THREE.Matrix4(),_ks=new THREE.Sphere(),_um=THREE.Object3D.prototype.updateMatrixWorld;
function glbRuhe(f){if(glbImBild&&this.ruhtBild===glbBild)return;_um.call(this,f)}
function glbSicht(){cam.updateMatrixWorld();_fr.setFromProjectionMatrix(_pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))}
function glbImBlick(a,r){_ks.center.copy(a.g.position);_ks.center.y+=1;_ks.radius=r;return _fr.intersectsSphere(_ks)}
function glbUpdateAll(dt){glbBild++;const fliegt=typeof shots!=='undefined'&&shots.length>0,zoom=cam.fov/60;glbSicht();
  for(const a of animals){if(!a.glb||a.haltung)continue;if(a.g.updateMatrixWorld!==glbRuhe)a.g.updateMatrixWorld=glbRuhe;
    a.lsDt=(a.lsDt||0)+dt;
    if(!fliegt&&!(a.state==='down'&&a.fall<1)&&a.glbNeu){const d=a.g.position.distanceTo(cam.position)*zoom,takt=!glbImBlick(a,4)?(d<25?0:.1):d<60?0:d<130?1/30:.05;
      if(a.lsDt<takt-.004){a.g.ruhtBild=glbBild;continue}}
    glbPose(a,a.lsDt);a.lsDt=0;a.glbNeu=true}}
const glbWeg=[];
{const _r=renderer.render;renderer.render=function(s,c){if(s!==scene||c!==cam)return _r.apply(this,arguments);glbSicht();
  for(const a of animals)if(a.glb&&!a.haltung&&a.g.visible&&!glbImBlick(a,5)&&a.g.position.distanceToSquared(cam.position)>1225){a.g.visible=false;glbWeg.push(a.g)}
  glbImBild=true;try{return _r.apply(this,arguments)}finally{glbImBild=false;for(const g of glbWeg)g.visible=true;glbWeg.length=0}}}
