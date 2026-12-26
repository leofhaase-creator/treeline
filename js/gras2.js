'use strict';
// ===================== Gras (neu): Büschel, Klee, Blumen aus „Grass.glb“ (vom Auftraggeber geliefert) =====================
// Daten: models/gras2.bin (gzip, „TGR1“, gebaut mit werkzeuge/gras/gras_export.py) und models/gras2/*.jpg|png.
// Echte Halm-Geometrie mit Textur, Wind wie beim alten Gras (gleiche Uhr windU, Stärke GRASS_U.uW).
// Ersetzt die alten Grasbüschel (grasbuschel.json) auf der Insel und im Revier „Mittel“, sobald geladen.
// Einziger globaler Name: GRAS2.
const GRAS2=(()=>{
const S={ready:false,types:[],sum:0};
const BASIS=typeof window!=='undefined'&&window.TL_BASIS||'';   // eigener Ordner für Dateien, wenn das Spiel aus einem Unterordner läuft
// Gewichte (wie oft eine Art vorkommt): leichte Arten (wenige Punkte) häufiger, damit es auf dem iPad flüssig bleibt
const GEW={wiese_gross:1.2,buschel:1.4,gras:1.4,gras_klein:3.5,gras_duo:3,trocken:.6,trocken_hoch:.6,klee:.6,klee_rot:.3,margeriten:.3,loewenzahn:1,kraut:.8};let loadP=null;
async function gunzip(buf){if(typeof DecompressionStream==='undefined')throw new Error('kein gzip');
  return await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
function windMat(o){
  const m=new THREE.MeshLambertMaterial({map:o.map||null,color:new THREE.Color(...o.col),side:THREE.DoubleSide,alphaTest:o.alpha?.5:0,transparent:false});
  m.onBeforeCompile=sh=>{sh.uniforms.uTime=typeof windU!=='undefined'?windU:{value:0};sh.uniforms.uW=typeof GRASS_U!=='undefined'?GRASS_U.uW:{value:.45};
    sh.vertexShader='uniform float uTime;uniform float uW;attribute vec2 gInfo;\n'+sh.vertexShader
      .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=normalize(mix(objectNormal,vec3(0.,1.,0.),.45));')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
      {float h=gInfo.x;vec3 rw=vec3(0.);
       #ifdef USE_INSTANCING
       rw=instanceMatrix[3].xyz;
       #endif
       float gust=.55+.45*sin(uTime*.9-rw.x*.35-rw.z*.22)*sin(uTime*.37+rw.z*.15);
       float sway=sin(uTime*2.1+rw.x*1.7+rw.z*1.3+gInfo.y*6.28)*.35+sin(uTime*4.7+gInfo.y*40.)*.08;
       float bend=h*h*uW*(gust*1.1+sway*.6)*.3*${o.h.toFixed(3)};
       transformed.x+=bend;transformed.z+=bend*.35;transformed.y-=bend*bend*1.5;}`)};
  m.customProgramCacheKey=()=>'gras2'+(o.alpha?'a':'')+(o.map?'t':'')+o.h.toFixed(2);return m}
function parse(buf,tex){const dv=new DataView(buf);const jl=dv.getUint32(4,true),heads=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,jl)));let o=8+jl;
  for(const h of heads){const T={name:h.name,w:GEW[h.name]!=null?GEW[h.name]:h.w,h:h.h,r:h.r,prims:[]};
    for(const p of h.prims){let q=o;const nv=p.nv,ni=p.ni;
      const pos=new Float32Array(buf.slice(q,q+nv*12));q+=nv*12;const nn=new Int8Array(buf.slice(q,q+nv*3));q+=nv*3;q+=(4-(q-o)%4)%4;
      const uv=new Float32Array(buf.slice(q,q+nv*8));q+=nv*8;const ix=nv<65536?new Uint16Array(buf.slice(q,q+ni*2)):new Uint32Array(buf.slice(q,q+ni*4));
      const nor=new Float32Array(nv*3),gi=new Float32Array(nv*2);for(let i=0;i<nv*3;i++)nor[i]=nn[i]/127;
      for(let i=0;i<nv;i++){gi[i*2]=Math.min(1,pos[i*3+1]/Math.max(.02,h.h));const hx=Math.floor(pos[i*3]*12)*73856093^Math.floor(pos[i*3+2]*12)*19349663;gi[i*2+1]=((hx>>>0)%1000)/1000}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));
      g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('gInfo',new THREE.BufferAttribute(gi,2));g.setIndex(new THREE.BufferAttribute(ix,1));g.computeBoundingSphere();
      T.prims.push({geo:g,mat:windMat({map:p.tex?tex[p.tex]:null,col:p.col,alpha:p.tex&&/\.png$/.test(p.tex),h:h.h}),nv});o+=p.bytes}
    T.nv=T.prims.reduce((a,p)=>a+p.nv,0);S.types.push(T)}
  S.sum=S.types.reduce((a,t)=>a+t.w,0);S.byName=Object.fromEntries(S.types.map((t,i)=>[t.name,i]))}
function load(){if(loadP)return loadP;
  loadP=fetch(BASIS+'models/gras2.bin').then(r=>{if(!r.ok)throw new Error('gras2.bin');return r.arrayBuffer()}).then(gunzip).then(async buf=>{
    const dv=new DataView(buf),jl=dv.getUint32(4,true),heads=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,jl)));
    const names=[...new Set(heads.flatMap(h=>h.prims.map(p=>p.tex).filter(Boolean)))],tex={};
    await Promise.all(names.map(n=>new Promise(res=>new THREE.TextureLoader().load(BASIS+'models/gras2/'+n,t=>{t.encoding=THREE.LinearEncoding;t.anisotropy=2;tex[n]=t;res()},undefined,()=>res()))));
    parse(buf,tex);S.ready=true;return true}).catch(e=>{console.warn('Gras (neu) nicht geladen:',e&&e.message);S.err=e&&e.message;return false});
  return loadP}
// Art nach Gewicht würfeln; nur: Liste von Namen (z. B. nur kurze Arten für die Lichtung)
function pick(nur){let L=S.types.map((t,i)=>i);if(nur)L=L.filter(i=>nur.includes(S.types[i].name));const sum=L.reduce((a,i)=>a+S.types[i].w,0);let r=Math.random()*sum;
  for(const i of L){if((r-=S.types[i].w)<=0)return i}return L[0]}
// Fertige Instanzen in die Welt setzen (für Karten ohne Nahbereichs-Verwaltung): items je Art [x,z,s,r]
function place(itemsByType){const dm=new THREE.Object3D();
  itemsByType.forEach((list,k)=>{if(!list||!list.length)return;const T=S.types[k];
    for(const p of T.prims){const im=new THREE.InstancedMesh(p.geo,p.mat,list.length);
      list.forEach(([x,z,s,r],i)=>{dm.position.set(x,heightAt(x,z)-.01,z);dm.rotation.set(0,r,0);dm.scale.set(s,s*(.85+Math.random()*.3),s);dm.updateMatrix();im.setMatrixAt(i,dm.matrix)});
      im.receiveShadow=true;im.castShadow=false;im.frustumCulled=false;world.add(im)}})}
// Maßstab je Art, damit die Büschel etwa so hoch wirken wie draußen (Wiese 30–60 cm)
const MASS={wiese_gross:[2,2.9],buschel:[2.2,3.2],gras:[2.4,3.4],gras_klein:[3.2,4.6],gras_duo:[2.4,3.4],trocken:[1.5,2.1],trocken_hoch:[.9,1.3],
  klee:[1.6,2.3],klee_rot:[1.4,2],margeriten:[1.6,2.2],loewenzahn:[1.3,1.8],kraut:[1.6,2.3]};
function scaleOf(k){const m=MASS[S.types[k].name]||[1,1.5];return m[0]+(m[1]-m[0])*Math.random()}
// Nahbereich je Art (m): schwere Büschel nur nah, kleine Arten weiter
function distOf(k){const nv=S.types[k].nv;return nv>9000?18:nv>5000?24:32}
return Object.assign(S,{load,pick,place,scaleOf,distOf});
})();
