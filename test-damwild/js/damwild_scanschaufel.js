'use strict';
// ===================== Damhirsch-Schaufeln aus den Rotwild-Scan-Stangen (Runde 2) =====================
// Geometrie: models/trophaeen/damhirsch_schaufeln.bin (gzip, „TDS1“), gebaut mit werkzeuge/scan/damschaufel.py aus
// models/trophaeen/hirsch_stufen.bin (Scan „Deer skull“ von Giebel, Sketchfab, CC-BY-SA-4.0 – bearbeitet, gleiche Lizenz).
// Je Stufe 2–3 fertige Stangen (rechte Stange; die linke wird gespiegelt). Ein Stück nimmt je Seite eine Stange,
// dazu leichter Zufall (Länge ±3 %, Auslage, Neigung). Maße und CIC über DTRO.cic.
// Textur: hirsch_geweih.jpg (ein Ausschnitt mit Rinden-Rillen, dreifach projiziert), Farbe per Vorschlag 1–3.
// Ansatz: je Stange {pos, dir} im Raum des Stücks (Rosenboden-Mitte, Richtung in den Schädel).
// Einziger globaler Name: DSS.
const DSS=(()=>{
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
const TIERS=['Spießer','Knieper','geringer Schaufler','mittlerer Schaufler','guter Schaufler','starker Schaufler','kapitaler Schaufler'];
// Farbvorschläge: dunkel (unten), Mitte, hell (Enden/Rand)
const FARBEN=[{n:'Grau-braun',d:[.30,.26,.22],m:[.55,.50,.44],h:[.90,.87,.80]},
  {n:'Hell (fast grau)',d:[.44,.41,.37],m:[.72,.69,.63],h:[.96,.94,.89]},
  {n:'Warm-braun',d:[.26,.18,.12],m:[.50,.38,.27],h:[.89,.81,.66]}];
let DATA=null,TEX=null,loadP=null;
const DICHTE=1.0;   // g/cm³ (Geweih-Knochen, porös) – Gewicht = Volumen beider Stangen × Dichte + kurzer Schädel
function rng(seed){let s=(seed>>>0)||0x9e3779b9;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}

// ---------- Laden ----------
async function gunzip(buf){
  if(typeof DecompressionStream==='undefined')throw new Error('Browser kann gzip nicht entpacken');
  const ds=new DecompressionStream('gzip');const s=new Blob([buf]).stream().pipeThrough(ds);return await new Response(s).arrayBuffer()}
function parse(buf){const dv=new DataView(buf);if(String.fromCharCode(dv.getUint8(0),dv.getUint8(1),dv.getUint8(2),dv.getUint8(3))!=='TDS1')throw new Error('Format');
  const jl=dv.getUint32(4,true),heads=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,jl)));let o=8+jl;const byT=[[],[],[],[],[],[],[]];
  for(const h of heads){const nv=h.nv,nt=h.nt;let p=o;
    const q=new Int16Array(buf.slice(p,p+nv*6));p+=nv*6;const nn=new Int8Array(buf.slice(p,p+nv*3));p+=nv*3;const hl=new Uint8Array(buf.slice(p,p+nv));p+=nv;p+=(4-(p-o)%4)%4;
    const ix=h.big?new Uint32Array(buf.slice(p,p+nt*12)):new Uint16Array(buf.slice(p,p+nt*6));
    const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),hell=new Float32Array(nv);for(let i=0;i<nv*3;i++){pos[i]=q[i]/100;nor[i]=nn[i]/127}for(let i=0;i<nv;i++)hell[i]=hl[i]/255;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));
    g.setAttribute('hell',new THREE.BufferAttribute(hell,1));g.setIndex(new THREE.BufferAttribute(ix,1));g.computeBoundingSphere();g.computeBoundingBox();
    h.geo=g;byT[h.tier].push(h);o+=h.bytes}
  return {heads,byT}}
function load(url){if(loadP)return loadP;url=url||'models/trophaeen/damhirsch_schaufeln.bin';
  loadP=Promise.all([fetch(url).then(r=>{if(!r.ok)throw new Error('damhirsch_schaufeln.bin');return r.arrayBuffer()}).then(gunzip).then(parse),
    new Promise((res,rej)=>new THREE.TextureLoader().load('models/trophaeen/hirsch_geweih.jpg',res,undefined,()=>rej(new Error('hirsch_geweih.jpg'))))])
   .then(([d,tex])=>{DATA=d;tex.flipY=false;tex.encoding=THREE.LinearEncoding;tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;tex.anisotropy=4;TEX=tex;DSS.ready=true;return true});
  return loadP}

// ---------- Material: Rinde aus hirsch_geweih.jpg (Ausschnitt, gespiegelt gekachelt, dreifach projiziert) ----------
const MATS=[];
function mat(f){f=clamp(f|0,0,FARBEN.length-1);if(MATS[f])return MATS[f];const F=FARBEN[f];
  const m=new THREE.MeshStandardMaterial({roughness:.66,metalness:0});
  m.onBeforeCompile=sh=>{
    sh.uniforms.tRinde={value:TEX};sh.uniforms.cD={value:new THREE.Color(...F.d)};sh.uniforms.cM={value:new THREE.Color(...F.m)};sh.uniforms.cH={value:new THREE.Color(...F.h)};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float hell;varying float vHell;varying vec3 vOP;varying vec3 vON;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvHell=hell;vOP=position;vON=normal;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D tRinde;uniform vec3 cD,cM,cH;varying float vHell;varying vec3 vOP;varying vec3 vON;
vec2 rect(vec2 p){vec2 f=abs(fract(p*.5)*2.-1.);return vec2(.4715,.4785)+f*vec2(.0535,.156);}
float rin(vec2 p){vec3 c=texture2D(tRinde,rect(p)).rgb;return dot(c,vec3(.33,.45,.22));}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
{vec3 w=pow(abs(normalize(vON)),vec3(4.));w/=(w.x+w.y+w.z);
 float d=rin(vOP.zy*vec2(.16,.055))*w.x+rin(vOP.xz*vec2(.16,.16))*w.y+rin(vOP.xy*vec2(.16,.055))*w.z;
 float det=clamp(.55+(d-.36)*2.2,.45,1.45);
 float bas=smoothstep(1.5,24.,length(vOP));
 vec3 c=mix(cD,cM,bas);c=mix(c,cH,smoothstep(.05,.95,vHell));
 diffuseColor.rgb=c*mix(det,1.,vHell*.55);}`);};
  m.customProgramCacheKey=()=>'dss'+f;MATS[f]=m;return m}
let OMAT=null;function oMat(){return OMAT||(OMAT=new THREE.MeshStandardMaterial({color:0xff7a1a,emissive:0xff5a00,emissiveIntensity:.35,roughness:.5}))}

// ---------- Stück würfeln ----------
// T = {tier, seed, v:[rechts,links] (Varianten), k:[Längenfaktor], lean, tilt, yaw, bh, m (Maße für DTRO.cic), rows, pts, medal …}
function make(tier,seed){seed=(seed>>>0)||Math.floor(Math.random()*4294967295);const R=rng(seed),L=DATA.byT[tier];
  const vR=Math.floor(R()*L.length);let vL=Math.floor(R()*L.length);if(L.length>1&&vL===vR&&R()<.75)vL=(vR+1)%L.length;
  const H=[L[vR],L[vL]],k=[1+(R()-.5)*.06,1+(R()-.5)*.06];
  const ø=(f,i)=>H[i][f]*k[i],pair=f=>[ø(f,0),ø(f,1)];
  const m={tier,q:R(),L:pair('L'),aug:pair('aug'),mit:pair('mit'),Lp:tier>0?pair('Lp'):[0,0],Bp:tier>0?pair('Bp'):[0,0],roseC:pair('rose'),thumb:[H[0].thumb||0,H[1].thumb||0],
    uU:(ø('uU',0)+ø('uU',1))/2,oU:(ø('oU',0)+ø('oU',1))/2,E:[H[0].E||0,H[1].E||0],noMit:[false,false]};
  // Gewicht: Volumen beider Stangen × Dichte + kurzer Schädel
  m.kg=((H[0].vol*k[0]**3+H[1].vol*k[1]**3)*DICHTE/1000+[.05,.12,.25,.32,.38,.42,.48][tier])*(.96+.08*R());
  m.col=clamp(Math.round(m.q*2+(R()-.5)),0,2);
  const T={kk:'damhirsch',tier,name:TIERS[tier],seed,price:550,v:[vR,vL],k,m,lean:lerp(.08,.2,R()),tilt:lerp(.04,.14,R()),yaw:lerp(-.06,.1,R()),bh:lerp(3.9,4.6,R())};
  if(typeof DTRO!=='undefined'){const c=DTRO.cic(m);T.rows=c.rows;T.pts=c.pts==null?null:Math.round(c.pts*100)/100;T.ends=c.ends;T.endsLR=[DTRO.endsOf(m,0),DTRO.endsOf(m,1)];
    T.medal=DTRO.medalOf(T.pts);const M=TRO.MEDAL[T.medal];T.medalName=M.n;T.medalCol=M.c;T.medalIcon=M.i;T.keine=T.pts==null?DTRO.KIND.tiers[tier].keine:null}
  return T}

// ---------- 3D ----------
// opt: {farbe 0–2, seiten 'beide'|'rechts'|'links', ansatz true/false}
function build(T,opt){opt=opt||{};const out=new THREE.Group(),L=DATA.byT[T.tier];out.userData.ansatz=[];out.userData.stangen=[];
  [0,1].forEach(si=>{const H=L[T.v[si]];
    const w=new THREE.Group(),sx=si===0?1:-1;w.position.set(sx*T.bh,0,0);w.rotation.order='YXZ';w.rotation.z=-sx*T.lean;w.rotation.x=-T.tilt;w.rotation.y=sx*T.yaw;
    const inner=new THREE.Group();inner.scale.set(sx*T.k[si],T.k[si],T.k[si]);w.add(inner);
    const me=new THREE.Mesh(H.geo,mat(opt.farbe||0));me.castShadow=true;me.receiveShadow=true;me.frustumCulled=false;inner.add(me);
    // Ansatz-Zapfen (orange): kurzer Kegel vom Rosenboden in Richtung Schädel
    const a=H.ansatz,rr=H.rose/(2*Math.PI)*.55,len=Math.max(1.6,rr*1.4);
    const z=new THREE.Mesh(new THREE.CylinderGeometry(rr*.55,rr,len,20),oMat());z.position.set(a.pos[0]+a.dir[0]*len/2,a.pos[1]+a.dir[1]*len/2,a.pos[2]+a.dir[2]*len/2);
    z.quaternion.setFromUnitVectors(V3(0,1,0),V3(-a.dir[0],-a.dir[1],-a.dir[2]).normalize());z.userData.ansatz=true;inner.add(z);
    w.visible=!(opt.seiten==='rechts'&&si===1||opt.seiten==='links'&&si===0);z.visible=opt.ansatz!==false;
    out.add(w);out.userData.stangen.push({g:w,mesh:me,zapfen:z,H})});
  out.updateMatrixWorld(true);
  // Ansatz-Daten im Raum des Stücks
  out.userData.stangen.forEach((s,si)=>{const a=s.H.ansatz,M=s.mesh.parent.matrixWorld,p=V3(...a.pos).applyMatrix4(M),d=V3(...a.dir).transformDirection(M);
    out.userData.ansatz.push({seite:si?'links':'rechts',pos:[+p.x.toFixed(2),+p.y.toFixed(2),+p.z.toFixed(2)],dir:[+d.x.toFixed(3),+d.y.toFixed(3),+d.z.toFixed(3)]})});
  T.ansatz=out.userData.ansatz;return out}
// gespiegelte Geometrie braucht umgedrehte Dreiecke: three dreht bei negativer Skalierung automatisch (frontFaceCW) – nichts zu tun.
function setFarbe(g,f){g.traverse(o=>{if(o.isMesh&&!o.userData.ansatz)o.material=mat(f)})}
function setAnsatz(g,on){g.traverse(o=>{if(o.userData&&o.userData.ansatz)o.visible=on})}
function setSeiten(g,s){g.userData.stangen.forEach((st,i)=>{st.g.visible=!(s==='rechts'&&i===1||s==='links'&&i===0)})}
function variante(tier,v){return DATA.byT[tier][v]}
return {load,make,build,mat,setFarbe,setAnsatz,setSeiten,variante,FARBEN,TIERS,rng,get data(){return DATA},ready:false};
})();
