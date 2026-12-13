'use strict';
// ===================== Treeline – Werbefilm (nur promo/, nirgends im Spiel verlinkt) =====================
// Lädt das ganze Spiel (Karte, Modelle, Licht, Optik) und spielt ein festes Drehbuch von 20 s ab, hochkant 9:16.
// Zwei Arten Bild: „echt“ = Spielkamera mit Oberfläche (Kanzel, Fernglas, Zielfernrohr, Schleife des Spiels),
// „film“ = freie Kamera mit Nachbearbeitung (Tiefenunschärfe, Farbe, Vignette, Korn), Zeitlupe.
// Texte (DE/EN) stehen in promo/text.js. Aufnahme: werkzeuge/promo/aufnahme.js (feste Zeitschritte, Bild für Bild).
// Live (iPad): Seite öffnen, antippen → Vollbild, Film läuft mit Ton (für die Bildschirmaufnahme).
// Kein Speichern, kein Server, keine Anmeldung (eigener Speicher tlpromo:, siehe promo/index.html).
// Einziger globaler Name: PROMO.
const PROMO=(()=>{
const Q=new URLSearchParams(location.search);
const REC=typeof window.__promoStep==='function';
const P={qa:2.4,ready:false,playing:false,done:false,T:0,rec:REC,shot:null,log:[]};
const DUR=20;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,eo=t=>1-Math.pow(1-cl(t,0,1),3);

// ---------- ohne Anmeldung, ohne Speichern, ohne Server ----------
try{saveNow=function(){};saveSoon=function(){}}catch(e){}
try{tlNewsOpen=function(){}}catch(e){}
tlGateStart=async function(){SAVE.guest=true;TL_LATE=false;TLMODUS.modus='frei';return tlFinish('')};
tlGateOpen=function(){SAVE.guest=true;TLMODUS.modus='frei';return tlFinish('')};
try{bird=function(){};owl=function(){}}catch(e){}           // Vögel kommen aus der eigenen Tonspur
ISLE.booted=true;ISLE.arrive=null;ISLE.cur=0;   // Kanzel Dickung: dichter Wald rundherum, Wild auf 40–60 m
document.body.classList.add('promo');
// Startbild (statt Ladebild des Spiels)
const cover=document.createElement('div');cover.id='prCover';
cover.innerHTML='<img src="img/logo.png" alt="Treeline"><div id="prCoverT">Lädt …</div>';document.body.appendChild(cover);
const black=document.createElement('div');black.id='prBlack';document.body.appendChild(black);
const card=document.createElement('div');card.id='prEnd';card.innerHTML='<img src="img/logo.png" alt="Treeline"><div id="prLink">leofhaase-creator.github.io/treeline</div>';document.body.appendChild(card);

// ---------- eigene Schleife ----------
const _lp=loop;
loop=function(){if(P.on){try{frame()}catch(e){console.error(e);P.log.push(String(e&&e.stack||e))}requestAnimationFrame(loop);return}return _lp.apply(this,arguments)};
function gameFrame(){const raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;try{_lp()}finally{window.requestAnimationFrame=raf}}

// ---------- Nachbearbeitung (nur „film“) ----------
const POST={rt:null,w:0,h:0,mat:null,sc:null,cam:null,u:null};
function postInit(){
  const u=POST.u={tC:{value:null},tD:{value:null},res:{value:new THREE.Vector2(1,1)},cNear:{value:.1},cFar:{value:2200},focus:{value:10},aper:{value:0},maxR:{value:14},
    vig:{value:.55},grain:{value:.035},time:{value:0},expo:{value:1},sat:{value:1.05},con:{value:.25},warm:{value:.5},fade:{value:0},bloom:{value:.35},lift:{value:.02}};
  POST.mat=new THREE.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:[
    'uniform sampler2D tC;uniform sampler2D tD;uniform vec2 res;uniform float cNear,cFar,focus,aper,maxR,vig,grain,time,expo,sat,con,warm,fade,bloom,lift;varying vec2 vUv;',
    'float lin(float d){float z=d*2.-1.;return 2.*cNear*cFar/(cFar+cNear-z*(cFar-cNear));}',
    'float coc(float z){return clamp(aper*abs(z-focus)/max(z,.001),0.,1.)*maxR;}',
    'float h12(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}',
    'void main(){',
    ' float z=lin(texture2D(tD,vUv).x);float c0=coc(z);',
    ' vec3 acc=texture2D(tC,vUv).rgb;float ws=1.;vec3 gl=vec3(0.);',
    ' if(maxR>.5){for(int i=1;i<36;i++){float fi=float(i);float r=sqrt(fi/36.)*maxR;float a=fi*2.39996;vec2 o=vec2(cos(a),sin(a))*r/res;',
    '  float zs=lin(texture2D(tD,vUv+o).x);float cs=coc(zs);float cc=zs<z?cs:min(cs,c0);float w=smoothstep(r-1.5,r+.5,cc);',
    '  acc+=texture2D(tC,vUv+o).rgb*w;ws+=w;}}',
    ' vec3 col=acc/ws;',
    ' for(int i=0;i<12;i++){float a=float(i)*.5236+.3;vec2 o=vec2(cos(a),sin(a))*(28.+float(i-i/2*2)*22.)/res;vec3 s=texture2D(tC,vUv+o).rgb;gl+=max(s-vec3(.72),0.);}',
    ' col+=gl/12.*bloom*2.5;',
    ' col*=expo;float gx=max(col.g-max(col.r,col.b),0.);col.g-=gx*.5;col.r+=gx*.12;float l=dot(col,vec3(.299,.587,.114));col=mix(vec3(l),col,sat);',
    ' col+=warm*(vec3(.05,.018,-.04)*smoothstep(.25,.9,l)+vec3(-.012,.0,.02)*(1.-smoothstep(.05,.45,l)));',
    ' col=clamp(col,0.,1.);col=mix(col,col*col*(3.-2.*col),con);col=col*(1.-lift)+lift*vec3(.9,.95,1.);',
    ' vec2 q=(vUv-.5)*vec2(res.x/res.y,1.);col*=1.-vig*smoothstep(.25,.95,length(q)*1.25);',
    ' col+=(h12(vUv*res+fract(time)*91.)-.5)*grain;',
    ' col*=1.-fade;gl_FragColor=vec4(col,1.);}'].join('\n')});
  POST.sc=new THREE.Scene();POST.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),POST.mat);q.frustumCulled=false;POST.sc.add(q);
}
function postRT(){const s=renderer.getDrawingBufferSize(new THREE.Vector2());if(POST.rt&&POST.w===s.x&&POST.h===s.y)return;
  if(POST.rt)POST.rt.dispose();POST.w=s.x;POST.h=s.y;
  const dt=new THREE.DepthTexture(s.x,s.y);dt.type=THREE.UnsignedIntType;
  POST.rt=new THREE.WebGLRenderTarget(s.x,s.y,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:true,depthTexture:dt});
  POST.u.res.value.set(s.x,s.y)}
function filmRender(sc,c,fx){
  if(!POST.mat)postInit();postRT();const u=POST.u;
  Object.assign(u.focus,{value:fx.focus||10});u.aper.value=fx.aper||0;u.maxR.value=(fx.maxR||14)*POST.h/1920;u.vig.value=fx.vig!=null?fx.vig:.55;u.expo.value=fx.expo||1;
  u.sat.value=fx.sat||1.05;u.con.value=fx.con!=null?fx.con:.25;u.warm.value=fx.warm!=null?fx.warm:.6;u.fade.value=fx.fade||0;u.bloom.value=fx.bloom!=null?fx.bloom:.35;u.lift.value=fx.lift!=null?fx.lift:.02;
  u.grain.value=fx.grain!=null?fx.grain:.03;u.time.value=P.T;u.cNear.value=c.near;u.cFar.value=c.far;
  renderer.setRenderTarget(POST.rt);renderer.clear();renderer.render(sc,c);renderer.setRenderTarget(null);
  u.tC.value=POST.rt.texture;u.tD.value=POST.rt.depthTexture;renderer.clear();renderer.render(POST.sc,POST.cam)}

// ---------- Hilfen ----------
function syncYaw(){const d=new THREE.Vector3();cam.getWorldDirection(d);yaw=Math.atan2(-d.x,-d.z);pitch=Math.asin(cl(d.y,-1,1))}
function camLook(p,t,fov,roll){cam.position.copy(p);cam.up.set(0,1,0);cam.lookAt(t);if(roll)cam.rotateZ(roll);cam.fov=fov||50;cam.updateProjectionMatrix();syncYaw()}
const gy=(x,z)=>heightAt(x,z);
function crPt(pts,t){const n=pts.length-1,f=cl(t,0,1)*n,i=Math.min(n-1,Math.floor(f)),u=f-i,p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(n,i+2)];
  const c=(a,b,c2,d)=>.5*(2*b+(-a+c2)*u+(2*a-5*b+4*c2-d)*u*u+(-a+3*b-3*c2+d)*u*u*u);return V(c(p0.x,p1.x,p2.x,p3.x),c(p0.y,p1.y,p2.y,p3.y),c(p0.z,p1.z,p2.z,p3.z))}
const fwdOf=y=>({x:-Math.sin(y),z:-Math.cos(y)});
let LC={x:0,z:0};
function setLight(dayV,el,az,o){ // Abendlicht für Filmbilder: Tageszeit, Sonnenhöhe, Richtung, kräftigere Sonne, Dunst
  o=o||{};applyDay(dayV);if(el!=null){const d=skyU.sunDir.value;d.set(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el)).normalize()}
  sun.color.setRGB(1,.6,.3);sun.intensity=o.sun||1.55;hemi.intensity=o.hemi||.62;hemi.color.setRGB(1,.8,.62);
  scene.fog.near=o.fn||35;scene.fog.far=o.ff||420;placeSun(LC.x,LC.z)}
function sunAt(x,z){LC={x,z};placeSun(x,z)}
function gameLight(){hemi.color.setHex(0xffe0b5);scene.fog.near=MP.fog[0];scene.fog.far=MP.fog[1]}
function hideRifle(){rifle.visible=false}

// ---------- Orte ----------
const K2=ISLE.kanz[0],K1=ISLE.kanz[0],KW=ISLE.kanz[1];
const L={};
function orte(){
  const f=fwdOf(K2.yaw),p={x:-f.z,z:f.x};   // p = quer zur Blickrichtung
  L.eye=cam.position.clone();L.f=f;L.p=p;
  // Platz des Hirschs: Waldrand gegenüber (Büsche/Bäume ab ca. 60 m). Er tritt aus dem Wald, wendet und steht breit auf ca. 57 m.
  const ya=K2.yaw,r={x:-Math.sin(ya),z:-Math.cos(ya)},q={x:-r.z,z:r.x};
  const at=(d,s2)=>({x:K2.x+r.x*d+q.x*s2,z:K2.z+r.z*d+q.z*s2});
  L.edge=at(61,0);L.hS=at(63.6,-.6);L.hA=at(59.6,-.2);L.hE=at(59.7,4.6);L.r=r;L.q=q;L.at=at;
  // Kahlwild am Waldrand links (im Fernglas)
  L.kw=at(41,-19);
  // Kirrung vor Kanzel 1
  const f1=fwdOf(K1.yaw);L.kir={x:K1.x+f1.x*34,z:K1.z+f1.z*34,f:f1};
  // Lodge-Palette (Bauen), Baustelle neben der Lodge
  L.pal=BAU.palW();
  L.bau={x:ISLE.lodge.x-34,z:ISLE.lodge.z+26};
  // Damhirsch: Waldwiese, andere Seite
  L.dam={x:KW.cl.x-18,z:KW.cl.z+22};
}

// ---------- Darsteller ----------
const A={};
function weg(a){if(!a)return;scene.remove(a.g);const i=animals.indexOf(a);if(i>=0)animals.splice(i,1)}
function stueck(kk,x,z,ry,st){const a=makeAnimal(kk);a.g.position.set(x,gy(x,z),z);a.g.rotation.y=ry||0;a.g.userData.animal=a;scene.add(a.g);animals.push(a);
  a.state=st||'graze';a.wait=1e9;a.wpLeft=99;a.aware=0;a.home=a.g.position.clone();return a}
function darsteller(){
  for(const a of animals.slice())weg(a);animals.length=0;
  if(typeof HT!=='undefined')HT.next={st:6,seed:4,kg:.95};
  A.h=stueck('hirsch',L.hS.x,L.hS.z,Math.atan2(L.hE.x-L.hS.x,L.hE.z-L.hS.z),'stand');if(typeof HT!=='undefined')HT.next=null;
  A.h.state='stand';A.h.wait=1e9;
  // Kahlwild gegenüber (im Fernglas)
  A.kw=[stueck('alttier',L.kw.x,L.kw.z,1.2),stueck('kalb',L.kw.x+3,L.kw.z+2,2.2),stueck('alttier',L.kw.x-4,L.kw.z+3,.4)];
  // Rotte an der Kirrung
  const k=L.kir,r={x:-k.f.z,z:k.f.x},kp=(a,b)=>({x:k.x+r.x*a+k.f.x*b,z:k.z+r.z*a+k.f.z*b}),ang=(x,z)=>Math.atan2(k.x-x,k.z-z);
  A.sau=[];[['bache',-1.6,1.1],['bache',1.5,-1.2],['frischling',-.4,1.9],['frischling',.6,1.7],['frischling',-2.4,-.4],['frischling',2.3,.6],['ueberl',.2,-2.3],['keiler',3.4,2.6]].forEach(([kk,a,b])=>{
    const p=kp(a,b);A.sau.push(stueck(kk,p.x,p.z,ang(p.x,p.z)+(Math.random()-.5)*.6))});
  // Damhirsch: kapitaler Schaufler (Stufe ≥ 5)
  let d=null;for(let i=0;i<40;i++){d=stueck('damhirsch',L.dam.x,L.dam.z,0,'stand');if(d.dam&&d.dam.tier>=5)break;weg(d);d=null}
  if(!d)d=stueck('damhirsch',L.dam.x,L.dam.z,0,'stand');A.dam=d;
}

function sicht(v){const set=(L2,on)=>(L2||[]).forEach(a=>{if(a)a.g.visible=on});
  set(A.kw,v==='kw');set(A.sau,v==='sau');set([A.dam],v==='dam');set([A.h],v==='kw'||v==='')}
// ---------- Atemdampf ----------
const STEAM=[];let steamTex=null;
function steamT(){if(steamTex)return steamTex;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.5,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return steamTex=new THREE.CanvasTexture(c)}
function nose(a){const h=a.glb&&a.glb.head;if(!h)return null;const p=h.getWorldPosition(new THREE.Vector3());const y=a.g.rotation.y;const f=V(Math.sin(y),0,Math.cos(y));
  const q=h.getWorldQuaternion(new THREE.Quaternion());const d=V(0,0,1).applyQuaternion(q);
  return {p:p.addScaledVector(f,.28*a.s).add(V(0,-.06,0)),f}}
let steamClock=0;
function steamSim(dt,on){
  if(on&&A.h){steamClock+=dt;const ph=steamClock%2.1;if(ph<.55&&Math.floor(steamClock*14)!==Math.floor((steamClock-dt)*14)){const n=nose(A.h);if(n){
    const m=new THREE.Sprite(new THREE.SpriteMaterial({map:steamT(),color:0xfff4ea,transparent:true,opacity:0,depthWrite:false,fog:true}));
    m.position.copy(n.p);m.scale.setScalar(.12);scene.add(m);STEAM.push({m,v:n.f.clone().multiplyScalar(.55+Math.random()*.2).add(V((Math.random()-.5)*.1,.05+Math.random()*.06,(Math.random()-.5)*.1)),t:0})}}}
  for(let i=STEAM.length-1;i>=0;i--){const s=STEAM[i];s.t+=dt;s.m.position.addScaledVector(s.v,dt);s.v.multiplyScalar(Math.pow(.35,dt));s.v.y+=dt*.06;
    s.m.scale.setScalar(.06+s.t*.32);s.m.material.opacity=.2*ss(0,.12,s.t)*(1-ss(.5,1.7,s.t));if(s.t>1.7){scene.remove(s.m);s.m.material.dispose();STEAM.splice(i,1)}}}

// ---------- Hirsch: aus dem Wald auf die Lichtung, dann breit stehen ----------
function hirschSim(T){const a=A.h;if(!a)return;
  if(T>=.6&&!a.los){a.los=1;a.state='walk';a.target=V(L.hA.x,0,L.hA.z);a.wpLeft=99}
  const goal=a.los===1?L.hA:a.los===2?L.hE:null;
  if(goal){const d=Math.hypot(a.g.position.x-goal.x,a.g.position.z-goal.z);
    if(a.los===1&&d<1.7){a.los=2}else if(a.los===2&&(d<1.6||a.state==='graze')){a.los=3;a.state='stand';a.wait=1e9}
    if(a.los<3){const g2=a.los===1?L.hA:L.hE;a.state='walk';a.target=V(g2.x,0,g2.z)}}
  if(a.state==='stand'||a.state==='graze'){a.wait=1e9}
  a.aware=0;if(a.state==='alert'||a.state==='flee'){a.state='stand';a.wait=1e9}}
function ruhig(){for(const a of animals){a.aware=0;if(a.state==='alert'||a.state==='flee'||a.state==='leave'){a.state=a===A.h&&a.los?'stand':'graze';a.wait=1e9}if(a.state==='walk'&&a!==A.h&&a!==A.dam){a.state='graze';a.wait=1e9}}}

// ---------- Requisiten: Lauf mit Mündungsfeuer, Geschoss, Baustelle, Quad, Trophäe ----------
const R={};
function flashTex(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'rgba(255,255,235,1)');g.addColorStop(.18,'rgba(255,220,140,.95)');g.addColorStop(.45,'rgba(255,140,40,.55)');g.addColorStop(1,'rgba(255,80,10,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)}
function requisiten(){
  // Lauf (Stahl) im Kanzelfenster
  const steel=new THREE.MeshStandardMaterial({color:0x2a2c2f,roughness:.3,metalness:.8});
  const bar=new THREE.Group();const b1=new THREE.Mesh(new THREE.CylinderGeometry(.0105,.0125,.9,20),steel);b1.rotation.x=Math.PI/2;b1.position.z=-.45;bar.add(b1);
  const crown=new THREE.Mesh(new THREE.CylinderGeometry(.0115,.0115,.03,20),new THREE.MeshStandardMaterial({color:0x111214,roughness:.4,metalness:.7}));crown.rotation.x=Math.PI/2;crown.position.z=-.9;bar.add(crown);
  const ft=flashTex(),fm=()=>new THREE.SpriteMaterial({map:ft,color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
  R.flash=[];for(let i=0;i<5;i++){const s=new THREE.Sprite(fm());s.position.z=-.95-i*.09;bar.add(s);R.flash.push(s)}
  R.flashL=new THREE.PointLight(0xffb060,0,9,2);R.flashL.position.z=-1.05;bar.add(R.flashL);
  bar.visible=false;scene.add(bar);R.bar=bar;
  // Rauch
  R.smoke=[];
  // Geschoss (Kupfer, Spitze) + Luftwirbel
  const cu=new THREE.MeshStandardMaterial({color:0xe09050,roughness:.22,metalness:.85,emissive:0x5a2a0c});
  const bul=new THREE.Group();const c1=new THREE.Mesh(new THREE.CylinderGeometry(.0039,.0039,.017,20),cu);c1.rotation.x=Math.PI/2;bul.add(c1);
  const tip=new THREE.Mesh(new THREE.ConeGeometry(.0039,.016,20),cu);tip.rotation.x=-Math.PI/2;tip.position.z=-.0165;bul.add(tip);
  const boat=new THREE.Mesh(new THREE.CylinderGeometry(.0039,.003,.004,20),cu);boat.rotation.x=Math.PI/2;boat.position.z=.0105;bul.add(boat);
  R.rings=[];const rm=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.18,depthWrite:false,side:THREE.DoubleSide});
  for(let i=0;i<7;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.007+i*.0028,.0007,6,32),rm.clone());r.position.z=.02+i*.035;bul.add(r);R.rings.push(r)}
  const trail=new THREE.Mesh(new THREE.CylinderGeometry(.0015,.009,.6,16,1,true),new THREE.MeshBasicMaterial({color:0xffe8cc,transparent:true,opacity:.08,depthWrite:false,blending:THREE.AdditiveBlending}));
  trail.rotation.x=Math.PI/2;trail.position.z=.32;bul.add(trail);
  bul.visible=false;scene.add(bul);R.bul=bul;
  // Baustelle: Hochsitz wächst Bauteil für Bauteil (wie im Spiel, drawRange)
  BAU.laden('hs_spitzdach');
  // Quad (Fahrzeug des Spiels) – nur für den Film „gekauft“, Holz auf dem Gepäckträger
  try{if(typeof SH!=='undefined'&&SH){if(!Array.isArray(SH.vehicles))SH.vehicles=[];if(!SH.vehicles.includes('quad'))SH.vehicles.push('quad');try{shopSave()}catch(e){}}vehSync()}catch(e){console.warn(e)}
}
function bauModell(){if(R.bau)return R.bau;const e=BAU.M.hs_spitzdach;if(!e||!e.ready)return null;const G=e.scene.clone(true);G.userData.teile=[];
  G.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,n=new THREE.BufferGeometry();for(const k in g.attributes)n.setAttribute(k,g.attributes[k]);n.setIndex(g.index);n.userData=g.userData;n.boundingSphere=g.boundingSphere;n.boundingBox=g.boundingBox;o.geometry=n;G.userData.teile.push(o)});
  G.position.set(L.bau.x,BAU.gueltig?gy(L.bau.x,L.bau.z):gy(L.bau.x,L.bau.z),L.bau.z);G.rotation.y=.6;scene.add(G);R.bau=G;return G}
function bauFort(G,p){for(const o of G.userData.teile){const K=o.geometry.userData&&o.geometry.userData.bau,n=o.geometry.index?o.geometry.index.count:0;let c=0;
  if(K&&K.length){for(const [k,e] of K){if(k<=p+1e-6)c=e*3;else break}}else c=Math.floor(n*p/3)*3;o.geometry.setDrawRange(0,p>=1?Infinity:c);o.visible=c>0||p>=1}}
function quad(){const f=FZ.list.find(q=>q.id==='quad');return f&&f.ready?f:null}
function quadHolz(f){if(R.qh||!f)return;const st=BAU&&typeof BAU.S!=='undefined'?null:null;
  // Holzbretter auf dem Gepäckträger (gleiche Bretter wie im Spiel, Ladeplatz des Quads)
  const g=new THREE.Group();const hm=new THREE.MeshStandardMaterial({color:0xb08d5e,roughness:.9});
  for(let l=0;l<4;l++)for(let k=0;k<4;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(.17,.035,1.05),hm);b.position.set(-.3+k*.2+(Math.random()-.5)*.02,l*.04,(Math.random()-.5)*.06);b.rotation.y=(Math.random()-.5)*.04;b.castShadow=b.receiveShadow=true;g.add(b)}
  g.position.set(0,.95,.71);g.rotation.y=Math.PI/2;f.g.add(g);R.qh=g}

// Trophäe: eigene kleine Bühne mit warmem Licht
function trophaeBuehne(){if(R.tro||typeof HT==='undefined'||!HT.ready)return R.tro;
  const sc=new THREE.Scene();sc.background=new THREE.Color(0x120b06);
  sc.add(new THREE.HemisphereLight(0xffe6c8,0x2a1a0e,.55));
  const key=new THREE.SpotLight(0xffc080,2.2,12,.6,.6,1.2);key.position.set(1.6,2.4,2.4);sc.add(key);sc.add(key.target);
  const rim=new THREE.DirectionalLight(0xff9a50,1.1);rim.position.set(-2,1.2,-2.2);sc.add(rim);
  const fill=new THREE.DirectionalLight(0x8aa0ff,.18);fill.position.set(-1,0,2);sc.add(fill);
  const F=HT.make(6,4,.95);const g=HT.trophyGroup(F);g.scale.setScalar(.01);
  const w=new THREE.Group();w.add(g);
  // Brett (wie im Spiel, TRO.shield)
  try{const S=TRO.shield('hirsch',0);S.g.scale.setScalar(.0115);S.g.position.set(0,-.12,-.16);w.add(S.g)}catch(e){}
  sc.add(w);
  // warmer Hintergrund (Glow)
  const bg=new THREE.Mesh(new THREE.PlaneGeometry(9,9),new THREE.MeshBasicMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),gr=x.createRadialGradient(128,110,10,128,128,128);
    gr.addColorStop(0,'#6a3a14');gr.addColorStop(.45,'#2a160a');gr.addColorStop(1,'#0c0704');x.fillStyle=gr;x.fillRect(0,0,256,256);return new THREE.CanvasTexture(c)})(),depthWrite:false}));
  bg.position.set(0,0,-3);sc.add(bg);
  // Staub im Licht
  const pg=new THREE.BufferGeometry(),pp=[];for(let i=0;i<220;i++)pp.push((Math.random()-.5)*3,(Math.random()-.5)*2.4,(Math.random()-.5)*2-0.5);pg.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));
  const dust=new THREE.Points(pg,new THREE.PointsMaterial({color:0xffd9a0,size:.012,transparent:true,opacity:.55,depthWrite:false}));sc.add(dust);
  const c=new THREE.PerspectiveCamera(32,innerWidth/innerHeight,.05,30);
  try{if(typeof PROMO_TEXT!=='undefined'){PROMO_TEXT.pts=F.pts||0;PROMO_TEXT.medal=F.medal&&F.medal!=='none'?F.medal:''}}catch(e){}
  R.tro={sc,w,g,F,c,dust};return R.tro}

// ---------- Drehbuch ----------
// a/b: Zeit im Film (s), kind: 'echt' | 'film', init: beim Schnitt, upd(t): t = Zeit seit Schnitt
const SHOTS=[];
const shot=(a,b,kind,o)=>SHOTS.push(Object.assign({a,b,kind},o));
function bodyMode(k){document.body.classList.toggle('prFilm',k!=='echt');document.body.classList.toggle('prEcht',k==='echt')}

// 0–2 s Drohne tief über die Wipfel auf den Hochsitz zu
shot(0,2,'film',{id:'drohne',vis:'kw',init(){scatterGrass(L.at(25,0).x,L.at(25,0).z,40,grassFilter);sunAt(L.at(30,0).x,L.at(30,0).z)},
  upd(t){const r=L.r,k={x:K2.x,z:K2.z},h0=gy(k.x,k.z),P=(d,s2,y,abs)=>{const a=L.at(d,s2);return V(a.x,(abs?gy(a.x,a.z):h0)+y,a.z)};
    const pts=[P(175,-14,25,1),P(125,-9,24,1),P(82,-5,21,1),P(45,-2,12),P(22,-.5,8.2)];
    const u=eo(t/2*.88+.04),pos=crPt(pts,u),tg=P(0,0,4.4).lerp(P(40,0,0),.5*(1-u));
    setLight(.3,.07,Math.atan2(r.z,r.x)+.75,{sun:1.45,hemi:.55});camLook(pos,tg,50,-.08+.1*u);
    return {focus:pos.distanceTo(P(0,0,4)),aper:.22,maxR:10,warm:.8,expo:1.0,sat:.92,con:.32,fade:1-ss(0,.18,t)}}});
// 2–4 s echt: Blick aus der Kanzel, Fernglas hebt sich (auf das Kahlwild am Waldrand)
shot(2,4,'echt',{id:'kanzel',vis:'kw',init(){scatterGrass(L.at(25,0).x,L.at(25,0).z,45,grassFilter);sunAt(K2.x,K2.z);optWant=null;optKind=null;optP=0;zl=1;cfg.glass='g8'},
  upd(t){applyDay(.28);cam.position.copy(L.eye);const a=A.kw[0].g.position,d=V(a.x,a.y+.9,a.z).sub(L.eye);
    const yk=Math.atan2(-d.x,-d.z),pk=Math.atan2(d.y,Math.hypot(d.x,d.z)),k=ss(.25,1.25,t);
    yaw=mix(K2.yaw+.12,yk+.012-.016*ss(1.1,2,t),k);pitch=mix(-.07,pk,k);if(t>.5&&!optWant)optWant='glass';PL.hr=.15;swayMul=1}});
// 4–7 s Rothirsch tritt aus dem Wald, Kamera auf Bodenhöhe, Atem dampft
shot(4,7,'film',{id:'hirsch',vis:'kw',init(){scatterGrass(L.hA.x-L.r.x*12,L.hA.z-L.r.z*12,34,grassFilter);sunAt(L.hE.x,L.hE.z)},
  upd(t){const h=A.h,hp=h.g.position,r=L.r,q=L.q,e=L.hE,P=(d,s2)=>V(e.x-r.x*d+q.x*s2,0,e.z-r.z*d+q.z*s2);
    const c=P(11.5,6.5).lerp(P(8,4.6),eio(t/3));c.y=gy(c.x,c.z)+.38+.1*t/3;
    const tg=V(hp.x,hp.y+1.3*h.s,hp.z);setLight(.32,.06,Math.atan2(r.z,r.x)+.5,{sun:1.7,hemi:.55});camLook(c,tg,30,.015);
    return {focus:c.distanceTo(tg),aper:.9,maxR:16,warm:.8,expo:1.12,bloom:.55}}});
// 7–10 s echt: Zielfernrohr, Absehen wackelt und kommt zur Ruhe
shot(7,10,'echt',{id:'zf',vis:'kw',init(){scatterGrass(L.hE.x,L.hE.z,40,grassFilter);sunAt(K2.x,K2.z);optKind='scope';optWant='scope';optP=.75;zl=2;bState='ready';PL.hr=.95;swayMul=2.2},
  upd(t,dt){applyDay(.3);cam.position.copy(L.eye);const h=A.h,bp=h.g.position;
    const tgt=V(bp.x,bp.y+1.02*h.s,bp.z).add(V(Math.sin(h.g.rotation.y),0,Math.cos(h.g.rotation.y)).multiplyScalar(.42*h.s));
    const d=tgt.clone().sub(cam.position);yaw=Math.atan2(-d.x,-d.z);pitch=Math.atan2(d.y,Math.hypot(d.x,d.z))-(t<.4?.004*(1-t/.4):0);
    PL.hr=mix(.95,.42,ss(0,2.6,t));swayMul=mix(2.6,.12,ss(.5,2.5,t));if(t>1.4&&bState==='ready'){bState='hold';bT=5}}});
// 10–11 s Schuss: Mündungsfeuer, Kugel in Zeitlupe, Schnitt auf Schwarz vor dem Einschlag
shot(10,11,'film',{id:'schuss',vis:'kw',slow:t=>t<.32?.12:.06,init(){scatterGrass(K2.x+L.f.x*20,K2.z+L.f.z*20,50,grassFilter);sunAt(K2.x+L.f.x*30,K2.z+L.f.z*30);R.smoke.forEach(s=>scene.remove(s.m));R.smoke.length=0},
  upd(t){const eye=L.eye,dir=V(L.hE.x,gy(L.hE.x,L.hE.z)+1.05,L.hE.z).sub(eye).normalize();
    // Mündung knapp vor dem Kanzelfenster (Fenster ca. 1,25 m vor dem Auge)
    const mz=eye.clone().addScaledVector(dir,1.5).add(V(0,-.1,0));setLight(.31,.07,-2.2);
    const side=V(0,1,0).cross(dir).normalize();
    if(t<.34){ // Mündungsfeuer von außen, Lauf aus dem Fenster
      R.bar.visible=true;R.bul.visible=false;R.bar.position.copy(mz).addScaledVector(dir,-.9);R.bar.lookAt(mz.clone().addScaledVector(dir,-5));
      const k=t/.34,fl=t<.05?0:Math.exp(-(t-.05)*9);
      R.flash.forEach((s,i)=>{s.material.opacity=fl*(1-i*.12);s.scale.setScalar((.18+i*.09)*(.8+fl*.6))});R.flashL.intensity=fl*14;
      if(t>.05&&R.smoke.length<26&&Math.random()<.9){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:steamT(),color:0xd8d0c4,transparent:true,opacity:0,depthWrite:false}));m.position.copy(mz).addScaledVector(dir,.05+Math.random()*.3);scene.add(m);
        R.smoke.push({m,v:dir.clone().multiplyScalar(.6+Math.random()*1.2).add(V((Math.random()-.5)*.5,Math.random()*.25,(Math.random()-.5)*.5)),t:0})}
      for(const s of R.smoke){s.t+=1/30;s.m.position.addScaledVector(s.v,1/30*.5);s.m.scale.setScalar(.15+s.t*.9);s.m.material.opacity=.5*ss(0,.05,s.t)*(1-ss(.3,1.2,s.t))}
      const c=mz.clone().addScaledVector(dir,1.05-k*.12).addScaledVector(side,-.8).add(V(0,-.16+k*.03,0));
      const sh=fl*.012;camLook(c.add(V(Math.sin(t*90)*sh,Math.cos(t*77)*sh,0)),mz.clone().addScaledVector(dir,-.25),40,.05);
      return {focus:c.distanceTo(mz),aper:.45,maxR:12,warm:.7,expo:1.0+fl*.25,bloom:.6+fl}}
    // Geschoss fliegt in Zeitlupe über die Lichtung (Kamera schräg hinter dem Geschoss)
    R.bar.visible=false;R.flashL.intensity=0;R.smoke.forEach(s=>{scene.remove(s.m)});R.smoke.length=0;
    const k=(t-.34)/.66,dist=.6+k*36,b=mz.clone().addScaledVector(dir,dist);
    R.bul.visible=true;R.bul.position.copy(b);R.bul.lookAt(b.clone().add(dir));R.bul.rotateY(Math.PI);R.bul.rotateZ(t*40);
    R.rings.forEach((r,i)=>{r.material.opacity=.11*(1-i/7)*(.7+.3*Math.sin(t*60+i))});
    const c=b.clone().addScaledVector(dir,-.2+k*.05).addScaledVector(side,.2).add(V(0,.035,0));
    camLook(c,b.clone().addScaledVector(dir,.006),30,.03);
    const fade=ss(.66,.9,k);
    return {focus:c.distanceTo(b),aper:.55,maxR:18,warm:.65,expo:1.15,bloom:.5,fade}}});
// 11–14 s schnelle Schnitte: Bauen. Kirren. Jagen.
shot(11,11.75,'film',{id:'quad',init(){const f=quad();if(f){const p=L.pal;f.x=p.x-2.6;f.z=p.z+1.2;f.h=-.5;f.y=0;f.spin=0;f.steer=0;vehPose(1,f);quadHolz(f)}scatterGrass(L.pal.x,L.pal.z,40,grassFilter);sunAt(L.pal.x,L.pal.z)},
  upd(t){const f=quad();const q=f?V(f.x,f.y,f.z):V(L.pal.x,gy(L.pal.x,L.pal.z),L.pal.z);if(f){f.x+=Math.sin(f.h)*-0.0;vehApply(f)}
    const a=P.qa+t*.5,c=V(q.x+Math.cos(a)*4.4,q.y+.75,q.z+Math.sin(a)*4.4);setLight(.25,.12,-2.0);camLook(c,V(q.x,q.y+.8,q.z),40,0);
    return {focus:c.distanceTo(q)-.3,aper:.5,maxR:12,warm:.7,expo:1.05}}});
shot(11.75,12.5,'film',{id:'bau',init(){bauModell();scatterGrass(L.bau.x,L.bau.z,40,grassFilter);sunAt(L.bau.x,L.bau.z)},
  upd(t){const G=bauModell();if(G)bauFort(G,cl(.12+t/.75*.95,0,1));const b=V(L.bau.x,gy(L.bau.x,L.bau.z),L.bau.z);
    const a=.6+Math.PI*.75+t*.35,c=V(b.x+Math.cos(a)*9,b.y+1.4+t*.8,b.z+Math.sin(a)*9);setLight(.24,.12,-2.0);camLook(c,V(b.x,b.y+2.6,b.z),46,0);
    return {focus:c.distanceTo(b),aper:.35,maxR:10,warm:.7}}});
shot(12.5,13.25,'film',{id:'sauen',vis:'sau',init(){scatterGrass(L.kir.x,L.kir.z,40,grassFilter);sunAt(L.kir.x,L.kir.z)},
  upd(t){const k=L.kir,r={x:-k.f.z,z:k.f.x};const c=V(k.x-k.f.x*-7.5+r.x*(3-t*1.2),0,k.z-k.f.z*-7.5+r.z*(3-t*1.2));c.y=gy(c.x,c.z)+.55;
    setLight(.34,.06,-2.0);camLook(c,V(k.x,gy(k.x,k.z)+.35,k.z),34,0);
    return {focus:c.distanceTo(V(k.x,c.y,k.z)),aper:.7,maxR:14,warm:.75}}});
shot(13.25,14,'film',{id:'dam',vis:'dam',init(){scatterGrass(L.dam.x,L.dam.z,40,grassFilter);sunAt(L.dam.x,L.dam.z)},
  upd(t){const d=A.dam,p=d.g.position;const y=d.g.rotation.y,sx=Math.cos(y),sz=-Math.sin(y);
    const c=V(p.x+sx*9+Math.sin(y)*3-Math.sin(y)*t*1.2,0,p.z+sz*9+Math.cos(y)*3-Math.cos(y)*t*1.2);c.y=gy(c.x,c.z)+.7;
    setLight(.3,.06,-2.3);camLook(c,V(p.x,p.y+1.1,p.z),30,0);
    return {focus:c.distanceTo(p),aper:.8,maxR:14,warm:.8,bloom:.5}}});
// 14–17 s Trophäe dreht sich im warmen Licht, CIC-Punkte zählen hoch
shot(14,17,'film',{id:'trophae',scene:()=>trophaeBuehne(),
  upd(t){const B=trophaeBuehne();if(!B)return {fade:1};B.w.rotation.y=-.9+t*.55;B.w.position.y=.02;B.dust.rotation.y=t*.05;B.dust.position.y=t*.03;
    const c=B.c;c.aspect=innerWidth/innerHeight;c.fov=30;const r=6.8-t*.15;c.position.set(Math.sin(.12)*r,.25-t*.03,Math.cos(.12)*r);c.lookAt(0,-.08,0);c.updateProjectionMatrix();
    return {cam:c,focus:r,aper:.35,maxR:12,warm:.5,vig:.7,bloom:.5,fade:1-ss(0,.25,t)}}});
// 17–20 s Endkarte (HTML über dunklem Wald)
shot(17,20,'film',{id:'ende',init(){scatterGrass(L.at(20,0).x,L.at(20,0).z,40,grassFilter);sunAt(K2.x,K2.z)},
  upd(t){const k=K2,h0=gy(k.x,k.z),a=L.at(14,0),b=L.at(70,0);const c=V(a.x,h0+2.4+t*.25,a.z);setLight(.62,.02,Math.atan2(L.r.z,L.r.x)+.3,{sun:.6,hemi:.4});
    camLook(c,V(b.x,h0+10,b.z),50,0);return {focus:45,aper:.3,maxR:10,warm:.3,expo:.5,vig:.85,fade:.3*(1-ss(0,.6,t))}}});

// ---------- Bild ----------
let last=0;
function frame(){
  const now=performance.now()/1000;let dt=cl(now-last,0,.1);last=now;
  if(P.playing){P.T=Math.max(0,now-P.t0);if(P.T>=DUR){P.T=DUR-1e-3;P.playing=false;P.done=true;if(P.onEnd)P.onEnd()}}
  const T=P.T,sh=SHOTS.find(s=>T>=s.a&&T<s.b)||SHOTS[SHOTS.length-1];
  if(sh!==P.shot){P.shot=sh;bodyMode(sh.kind);sicht(sh.vis||'');if(sh.init)sh.init();ruhig()}
  const lt=T-sh.a,wdt=P.playing||P.stepMode?dt*(sh.slow?sh.slow(lt):1):0;
  sim(wdt,T);
  black.style.opacity=T>=10.9&&T<11?'1':'0';
  card.style.opacity=sh.id==='ende'?String(ss(17.1,17.7,T)):'0';
  if(typeof PROMO_TEXT!=='undefined')PROMO_TEXT.at(T);
  if(sh.kind==='echt'){
    started=true;paused=true;ended=false;dayT=.3;spawnT=1e9;gameLight();
    const r=sh.upd(lt,dt)||{};gameFrame();
  }else{
    clock.getDelta();time+=wdt;windU.value=time;skyU.time.value=time;hideRifle();
    for(const id of ['scope','glassOv'])$(id).style.opacity='0';
    const fx=sh.upd(lt,dt)||{};let sc=scene,c=cam;
    if(sh.scene){const B=sh.scene();if(B){sc=B.sc;c=fx.cam||B.c}}
    else{sky.position.copy(cam.position);stars.position.copy(cam.position)}
    filmRender(sc,c,fx);
  }
}
function sim(dt,T){
  if(dt<=0)return;
  hirschSim(T);ruhig();
  updateAnimals(dt);if(A.h&&A.h.hp){const y=A.h.hp.rotation;y.y=cl(y.y,-.4,.4)}glbUpdateAll(dt);
  steamSim(dt,T>3.5&&T<11);
  if(typeof GRASS_U!=='undefined')GRASS_U.uW.value=.35;
}

// ---------- Start ----------
function bereit(){return typeof started!=='undefined'&&started&&typeof HS!=='undefined'&&HS.ready&&(typeof HT==='undefined'||HT.ready)&&
  BAU.M.hs_spitzdach&&BAU.M.hs_spitzdach.ready&&!!quad()&&(typeof DSS==='undefined'||DSS.ready)&&(typeof GRAS2==='undefined'||!GRAS2.S||GRAS2.S.ready!==false)}
let setupDone=false;
function setup(){if(setupDone)return;setupDone=true;
  paused=true;optWant=null;optKind=null;optP=0;
  orte();requisiten();
}
async function vorbereiten(){
  // warten, bis das Spiel auf der Kanzel sitzt
  for(let i=0;i<3000;i++){if(typeof started!=='undefined'&&started&&typeof HS!=='undefined'&&HS.ready)break;await new Promise(r=>setTimeout(r,100))}
  setup();
  for(let i=0;i<3000;i++){if(bereit())break;await new Promise(r=>setTimeout(r,100))}
  darsteller();
  P.on=true;P.T=0;P.t0=performance.now()/1000;
  // alle Einstellungen einmal zeigen (Shader übersetzen), dann auf Anfang
  P.ready=true;document.getElementById('prCoverT').textContent=REC?'':'Antippen zum Abspielen';cover.classList.add('ok');
}
vorbereiten();

// Sprung an eine Stelle (für Prüfbilder): Welt von 0 an durchrechnen
P.seek=function(T){darsteller();A.h.los=false;steamClock=0;STEAM.forEach(s=>scene.remove(s.m));STEAM.length=0;P.playing=false;P.stepMode=false;
  const n=Math.round(T*30);P.shot=null;for(let i=0;i<n;i++){const t=i/30,sh=SHOTS.find(s=>t>=s.a&&t<s.b)||SHOTS[0];sim(1/30*(sh.slow?sh.slow(t-sh.a):1),t)}
  P.T=T;P.shot=null;return T};
// Aufnahme: feste Schritte
P.recStart=function(){darsteller();A.h.los=false;P.T=0;P.playing=true;P.t0=performance.now()/1000;P.shot=null;cover.style.display='none';return true};
// Live (iPad): antippen → Vollbild, Ton, Film
function live(){if(!P.ready||P.playing)return;
  try{const el=document.documentElement;(el.requestFullscreen||el.webkitRequestFullscreen||function(){}).call(el)}catch(e){}
  try{if(window.screen&&screen.orientation&&screen.orientation.lock)screen.orientation.lock('portrait').catch(()=>{})}catch(e){}
  cover.style.display='none';darsteller();A.h.los=false;steamClock=0;P.done=false;
  let d=0;try{d=PROMO_TON.live()}catch(e){console.warn(e)}
  P.T=0;P.t0=performance.now()/1000+d;P.shot=null;P.playing=true}
addEventListener('pointerdown',e=>{if(P.ready&&!REC&&!P.playing){e.preventDefault();live()}},true);
P.onEnd=()=>{if(!REC)setTimeout(()=>{cover.style.display='flex';document.getElementById('prCoverT').textContent='Nochmal: antippen'},1500)};
P.A=A;P.L=L;P.R=R;P.SHOTS=SHOTS;P.DUR=DUR;
return P})();
