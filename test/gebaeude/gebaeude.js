'use strict';
// Gebäude-Modelle (Jagdhütte, Schuppen, Schlachthäuser, Baustoffhandel, Paletten). Einziger globaler Name: GEBAEUDE.
// Formen und vorberechnetes Licht: daten/*.bin, Texturen: texturen/*.jpg (erzeugt mit bau/*.py). three.js r128.
const GEBAEUDE=(()=>{
const S=(typeof document!=='undefined'&&document.currentScript&&document.currentScript.src)||'';
let BASIS=S?S.replace(/[^/]*$/,''):'';
const NAMEN={huette:'Jagdhütte',schuppen:'Holzschuppen',schlachthaus:'Schlachthaus Stadt',eigenes:'Eigenes Schlachthaus',handel:'Baustoffhandel'};
const MATERIAL=['palette_holz','palette_holz_teil','palette_steine','palette_steine_teil','palette_ziegel','palette_ziegel_teil','paket_steine','paket_ziegel'];
const kl=(x,a,b)=>Math.max(a,Math.min(b,x)),daten={},warten={};
// ---- Datei lesen (gzip, Differenzen, getrennte Bytes)
async function holen(name){
  const r=await fetch(BASIS+'daten/'+name+'.bin');if(!r.ok)throw new Error('Gebäude-Datei fehlt: '+name);
  const buf=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const kopfL=new DataView(buf).getUint32(0,true),kopf=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,kopfL))),B=new Uint8Array(buf,4+kopfL);let p=0;
  const l16=(n,k)=>{const m=n*k,o=new Float32Array(m);for(let c=0;c<k;c++){let v=0;for(let i=0;i<n;i++){const q=c*n+i,z=B[p+q]|B[p+m+q]<<8;v=(v+((z>>1)^-(z&1)))&65535;o[i*k+c]=v}}p+=2*m;return o};
  const l8=(n,k,mit)=>{const o=new (mit?Int8Array:Uint8Array)(n*4);for(let c=0;c<k;c++){let v=0;for(let i=0;i<n;i++){v=(v+B[p+c*n+i])&255;o[i*4+c]=v}}p+=k*n;return o};
  kopf.geo=kopf.netze.map(h=>{const n=h.nv,g=new THREE.BufferGeometry(),P=l16(n,3);for(let i=0;i<n;i++)for(let c=0;c<3;c++)P[i*3+c]=(h.lo[c]+P[i*3+c])/2048;
    const N=l8(n,3,true),U=l16(n,2);for(let i=0;i<U.length;i++)U[i]=(U[i]>32767?U[i]-65536:U[i])/2048;
    const F=l8(n,4),L=l8(n,4),R=l8(n,4),m=h.ni,I=n>65535?new Uint32Array(m):new Uint16Array(m);let v=0;for(let i=0;i<m;i++){const z=B[p+i]|B[p+m+i]<<8|B[p+2*m+i]<<16;v+=(z>>>1)^-(z&1);I[i]=v}p+=3*m;
    g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));g.attributes.normal.itemSize=4;
    g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setAttribute('aFarbe',new THREE.BufferAttribute(F,4,true));g.setAttribute('aLicht',new THREE.BufferAttribute(L,4,true));g.setAttribute('aSonne',new THREE.BufferAttribute(R,4,true));
    g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingBox();g.computeBoundingSphere();return g});
  return kopf}
// ---- Texturen, einmal für alle Gebäude
const TEX={};let texP=null;
function texturen(){if(texP)return texP;const lader=new THREE.TextureLoader(),L=['holz','holz_n','ziegel','ziegel_n','ton','ton_n','stein','stein_n','fliesen','fliesen_n','bild'];
  return texP=Promise.all(L.map(n=>new Promise((ok,nein)=>lader.load(BASIS+'texturen/'+n+'.jpg',t=>{t.wrapS=t.wrapT=n==='bild'?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;t.flipY=false;t.anisotropy=8;TEX[n]=t;ok()},undefined,()=>nein(new Error('Textur fehlt: '+n)))))).catch(e=>{texP=null;throw e})}
// ---- Material: vorberechnetes Himmelslicht (aLicht.x), Lampenlicht (aLicht.y), weiche Sonnen-Sichtbarkeit (aSonne)
function material(art,U){
  const glas=art==='glas',o={roughness:1,metalness:1,side:glas?THREE.DoubleSide:THREE.FrontSide,shadowSide:THREE.DoubleSide};
  if(glas)Object.assign(o,{transparent:true,opacity:.2,depthWrite:false});
  if(TEX[art])o.map=TEX[art];if(TEX[art+'_n']){o.normalMap=TEX[art+'_n'];o.normalScale=new THREE.Vector2(.9,.9)}
  const m=new THREE.MeshStandardMaterial(o);m.name='gebaeude_'+art;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
    sh.vertexShader='attribute vec4 aFarbe,aLicht,aSonne;varying vec4 vFa,vLi;varying vec4 vSo;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vFa=aFarbe;vLi=aLicht;vLi.x*=2.;vSo=vec4(normalize((modelViewMatrix*vec4(1.,0.,0.,0.)).xyz)*(aSonne.y*4.-2.)+normalize((modelViewMatrix*vec4(0.,1.,0.,0.)).xyz)*(aSonne.z*4.-2.)+normalize((modelViewMatrix*vec4(0.,0.,1.,0.)).xyz)*(aSonne.w*4.-2.),aSonne.x*3.-1.);`);
    const ri='getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight );',ch=THREE.ShaderChunk.lights_fragment_begin;
    sh.fragmentShader=`varying vec4 vFa,vLi;varying vec4 vSo;uniform float gLicht,gSchatten,gOffen,gTag,gFern;uniform vec3 gLampe;
      float gSonne(vec3 d){return mix(smoothstep(.12,.88,vSo.w+dot(vSo.xyz,d)),1.,gSchatten);}\n`+sh.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vFa.rgb;if(vFa.a>.02)diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.34,.38,.41),vec3(1.1,.80,.46),gLicht),gFern);')
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vLi.z,.06,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vLi.w*.35;')
      .replace('#include <lights_fragment_begin>',ch.replace(ri,ri+'\ndirectLight.color*=gSonne(directLight.direction);'))
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        float gH=mix(vLi.x,.62,gOffen);reflectedLight.indirectDiffuse*=gH;reflectedLight.indirectSpecular*=gH;
        float gG=vFa.a*mix(.35,1.,gLicht);totalEmissiveRadiance+=(1.-gOffen)*diffuseColor.rgb*gLampe*vLi.y*gLicht*(1.-vFa.a)+diffuseColor.rgb*gG*1.35;`);
    if(glas)sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\nfloat gF=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);gl_FragColor.a=mix(.13,.6,gF);gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.62,.70,.74)*gTag,.55);');
  };
  m.customProgramCacheKey=()=>'gebaeude_'+(glas?'glas':'fest');return m}
function uniformen(){return {gLicht:{value:0},gSchatten:{value:0},gOffen:{value:0},gTag:{value:1},gFern:{value:0},gLampe:{value:new THREE.Color(1.5,1.12,.68)}}}
// ---- Gruppe aufbauen
const RANG={steine:0,holz:1,ziegel:2,fertig:3};
function aufbauen(d,name,o){
  o=o||{};const G=new THREE.Group(),U=uniformen(),M={},T={},netze=[];G.name='gebaeude_'+name;U.gSchatten.value=o.schatten?1:0;U.gFern.value=name.endsWith('_fern')?1:0;
  for(const [n,t] of Object.entries(d.teile||{})){const g=new THREE.Group();g.position.set(...t.dreh);g.name=n;G.add(g);T[n]={g,t,offen:0}}
  d.netze.forEach((h,i)=>{const mt=M[h.mat]||(M[h.mat]=material(h.mat,U)),m=new THREE.Mesh(geoTeilen(d.geo[i]),mt);
    m.castShadow=h.mat!=='glas';m.receiveShadow=h.mat!=='glas';m.renderOrder=h.mat==='glas'?2:0;m.name=name+'_'+h.mat;m.userData={ab:h.ab,ni:h.ni,st:h.stufen};netze.push(m);
    if(T[h.teil]){m.position.set(-h0(d,h,0),-h0(d,h,1),-h0(d,h,2));T[h.teil].g.add(m)}else G.add(m)});
  const A={name,daten:d,gruppe:G,uniformen:U,
    licht(f){U.gLicht.value=kl(f,0,1);U.gTag.value=1-.85*kl(f,0,1);return A},
    schatten(an){U.gSchatten.value=an?1:0;return A},
    tor(n,f){const t=T[n];if(t){t.offen=kl(f,0,1);t.g.rotation.y=t.t.winkel*t.offen}return A},
    torStand(n){return T[n]?T[n].offen:0},tore:Object.keys(T),
    hindernisse(){return d.hindernisse.filter(h=>!h.tuer||h.tuer.split(',').some(n=>T[n]&&T[n].offen<.6)!==!!h.offen)},
    fortschritt(st,ho,zi){const f={steine:kl(st,0,1),holz:kl(ho,0,1),ziegel:kl(zi,0,1)};f.fertig=f.steine>=1&&f.holz>=1&&f.ziegel>=1?1:0;A.stand=f;
      for(const m of netze){const rand=m.userData.ab.endsWith('_rand'),q=rand?m.userData.ab.slice(0,-5):m.userData.ab;if(!(q in RANG))continue;const n=m.userData.st[Math.floor(f[q]*80+1e-6)]*3;m.geometry.setDrawRange(0,n);m.visible=n>0&&!(rand&&f[q]>=1)}
      U.gOffen.value=1-f.ziegel;return A},
    weg(){for(const m of netze)m.geometry.dispose();for(const k in M)M[k].dispose();if(G.parent)G.parent.remove(G)}};
  // geteilte Eckpunkte: dispose() der Kopie gibt nur ihre Zeichenliste frei
  G.userData.gebaeude=A;for(const n in T)A.tor(n,o.tore&&n in o.tore?o.tore[n]:0);A.licht(o.licht||0);if(netze.some(m=>m.userData.st))A.fortschritt(1,1,1);return G}
const h0=(d,h,k)=>d.teile[h.teil].dreh[k];
function geoTeilen(g){const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(g.index);q.boundingBox=g.boundingBox;q.boundingSphere=g.boundingSphere;return q}
// ---- ein Eintrag je Gebäude
function eintrag(name,titel,mitFern){
  const E={name,titel,daten:null,masse:null,grundflaeche:null,hindernisse:null,boeden:null,stellen:null,
    laden(){return warten[name]||(warten[name]=Promise.all([holen(name),mitFern?holen(name+'_fern'):null,texturen()]).then(([a,f])=>{daten[name]=a;daten[name+'_fern']=f;E.daten=a;
      const [lo,hi]=a.box;E.masse={breite:hi[0]-lo[0],hoehe:hi[1],tiefe:hi[2]-lo[2]};E.grundflaeche=a.grundflaeche||{x0:lo[0],z0:lo[2],x1:hi[0],z1:hi[2]};E.hindernisse=a.hindernisse;E.boeden=a.boeden;E.stellen=a.stellen;return E}).catch(e=>{delete warten[name];throw e}))},
    bauen(o){if(!daten[name])throw new Error('Erst laden(): '+name);return aufbauen(daten[name],name,o)},
    fern(o){if(!mitFern)return E.bauen(o);if(!daten[name+'_fern'])throw new Error('Erst laden(): '+name);return aufbauen(daten[name+'_fern'],name+'_fern',o)}};
  return E}
// Höhe des Bodens an (x,z) im Gebäude, wenn man auf Höhe y steht (Stufe bis 45 cm); null = kein Gebäudeboden
function bodenHoehe(A,x,z,y){let b=null;for(const f of A.daten.boeden)if(x>=f.x0&&x<=f.x1&&z>=f.z0&&z<=f.z1&&f.y<=y+.45&&(b===null||f.y>b))b=f.y;return b}
// Schiebt einen Kreis (Radius r, Fußhöhe y) aus den Hindernissen heraus
function schieben(A,p,r,y,h){h=h||1.7;for(let k=0;k<3;k++)for(const q of A.hindernisse()){if(q.y1<=y+.3||q.y0>=y+h)continue;
    const nx=kl(p.x,q.x0,q.x1),nz=kl(p.z,q.z0,q.z1);let dx=p.x-nx,dz=p.z-nz;const d2=dx*dx+dz*dz;if(d2>=r*r)continue;
    if(d2>1e-8){const d=Math.sqrt(d2);p.x=nx+dx/d*r;p.z=nz+dz/d*r}
    else{const L=[[q.x0-r-p.x,0],[q.x1+r-p.x,0],[0,q.z0-r-p.z],[0,q.z1+r-p.z]].sort((a,b)=>Math.abs(a[0]+a[1])-Math.abs(b[0]+b[1]))[0];p.x+=L[0];p.z+=L[1]}}return p}
const API={liste:Object.keys(NAMEN),materialListe:MATERIAL,bodenHoehe,schieben,get basis(){return BASIS},set basis(b){BASIS=b},
  laden(...n){n=n.flat();return Promise.all((n.length?n:[...API.liste,...MATERIAL]).map(k=>API[k].laden()))}};
for(const n in NAMEN)API[n]=eintrag(n,NAMEN[n],true);
for(const n of MATERIAL)API[n]=eintrag(n,n,false);
return API})();
if(typeof window!=='undefined')window.GEBAEUDE=GEBAEUDE;
