'use strict';
// Stand: 12.12.2026 (Rumpf beim Losgehen nicht mehr abgesenkt, weiches Ein-/Ausblenden)
// ===================== Treeline – Prüfseite „Gehen aus Video“ (nur Testordner) =====================
// Der Rothirsch geht mit der Bewegung aus dem Reh-Video (Bildschirmaufnahme 11.12.2026).
// Übertragen werden Winkel, nicht Positionen: Unterarm, Röhre, Fessel und Huf je Bild aus dem Video,
// Schulter/Oberarm und Oberschenkel/Unterschenkel per Zwei-Knochen-Rechnung mit fester Beugerichtung.
// Hufe stehen beim Auftreten fest (Trittpunkt im Bodenrahmen), Schrittlänge = Video-Schritt × (Widerrist Hirsch ÷ Widerrist Reh).
// Anatomie-Regeln werden in jedem Bild geprüft (Anzeige unten links, window.GV.pruefung).
(()=>{
const DAT={"quelle":"Video 1,49 s, 60 Bilder/s; Zyklus F16\u2013F86 (70 Bilder); Gelenke in 16 Bildern markiert, Fourier-gegl\u00e4ttet","n":72,"tdF":0.6643,"dutyF":0.6357,"tdH":0.4143,"dutyH":0.7286,"schritt":132.02,"zyklusReh":1.1666666666666667,"rehWiderrist":0.7,"k":0.14529,"tief":0,"xcV":31,"xcH":-51,"minBeug":15,"v":{"unterarm":[0.36,-0.38,-0.86,-1.23,-1.66,-2.28,-3.19,-4.43,-5.97,-7.75,-9.64,-11.49,-13.14,-14.43,-15.23,-15.44,-15.0,-13.88,-12.13,-9.78,-6.92,-3.62,0.05,4.05,8.35,12.96,17.92,23.25,28.99,35.17,41.76,48.69,55.84,63.04,70.05,76.59,82.37,87.12,90.57,92.52,92.86,91.57,88.73,84.52,79.21,73.14,66.69,60.26,54.2,48.83,44.37,40.95,38.6,37.22,36.64,36.63,36.9,37.15,37.11,36.56,35.35,33.4,30.73,27.44,23.7,19.7,15.69,11.87,8.44,5.54,3.23,1.53],"roehre":[-1.46,-3.5,-5.35,-6.99,-8.4,-9.59,-10.54,-11.27,-11.8,-12.15,-12.38,-12.52,-12.64,-12.82,-13.12,-13.63,-14.43,-15.58,-17.13,-19.12,-21.53,-24.34,-27.47,-30.82,-34.25,-37.59,-40.65,-43.24,-45.17,-46.26,-46.38,-45.42,-43.33,-40.12,-35.86,-30.66,-24.69,-18.15,-11.28,-4.31,2.52,9.0,14.92,20.16,24.61,28.21,30.96,32.91,34.12,34.68,34.72,34.34,33.66,32.77,31.74,30.62,29.46,28.24,26.98,25.64,24.21,22.66,20.96,19.11,17.1,14.95,12.67,10.3,7.88,5.44,3.05,0.73],"fessel":[16.34,15.49,14.25,12.64,10.72,8.56,6.24,3.83,1.39,-1.05,-3.48,-5.93,-8.47,-11.19,-14.19,-17.61,-21.55,-26.11,-31.34,-37.25,-43.82,-50.93,-58.45,-66.17,-73.86,-81.27,-88.13,-94.19,-99.23,-103.07,-105.59,-106.7,-106.41,-104.75,-101.83,-97.77,-92.76,-86.97,-80.58,-73.79,-66.76,-59.63,-52.55,-45.61,-38.9,-32.5,-26.45,-20.81,-15.61,-10.89,-6.68,-2.98,0.2,2.85,5.0,6.69,7.98,8.94,9.64,10.18,10.64,11.09,11.6,12.2,12.9,13.68,14.51,15.32,16.03,16.57,16.84,16.78],"huf":[5.01,4.55,4.17,3.83,3.47,3.05,2.5,1.76,0.77,-0.52,-2.17,-4.21,-6.68,-9.59,-12.96,-16.77,-21.01,-25.64,-30.6,-35.85,-41.29,-46.84,-52.41,-57.9,-63.21,-68.22,-72.84,-76.96,-80.5,-83.38,-85.52,-86.87,-87.39,-87.06,-85.87,-83.84,-81.0,-77.39,-73.08,-68.14,-62.67,-56.77,-50.54,-44.09,-37.54,-31.0,-24.58,-18.39,-12.52,-7.05,-2.05,2.42,6.32,9.62,12.31,14.4,15.91,16.87,17.33,17.34,16.96,16.26,15.32,14.2,12.97,11.69,10.42,9.22,8.11,7.12,6.28,5.58]},"h":{"roehre":[-18.0,-19.82,-21.49,-22.94,-24.12,-24.98,-25.48,-25.59,-25.28,-24.56,-23.41,-21.86,-19.9,-17.57,-14.88,-11.87,-8.57,-5.03,-1.29,2.58,6.53,10.48,14.35,18.08,21.57,24.76,27.58,29.99,31.95,33.44,34.47,35.05,35.24,35.07,34.62,33.96,33.14,32.22,31.27,30.31,29.35,28.42,27.49,26.54,25.55,24.49,23.31,22.01,20.57,19.0,17.29,15.48,13.61,11.71,9.83,8.01,6.27,4.65,3.15,1.77,0.49,-0.73,-1.91,-3.11,-4.36,-5.7,-7.15,-8.74,-10.45,-12.27,-14.17,-16.1],"fessel":[-2.68,-4.31,-6.28,-8.56,-11.12,-13.9,-16.83,-19.86,-22.9,-25.9,-28.78,-31.47,-33.9,-36.02,-37.76,-39.07,-39.9,-40.2,-39.96,-39.16,-37.8,-35.91,-33.53,-30.74,-27.61,-24.26,-20.78,-17.3,-13.93,-10.76,-7.88,-5.36,-3.23,-1.48,-0.1,0.96,1.76,2.39,2.92,3.43,4.0,4.66,5.43,6.32,7.3,8.31,9.3,10.19,10.92,11.41,11.62,11.51,11.09,10.37,9.4,8.24,6.97,5.67,4.42,3.3,2.35,1.62,1.11,0.81,0.68,0.66,0.67,0.64,0.49,0.13,-0.48,-1.41],"huf":[-12.13,-14.87,-17.55,-20.12,-22.54,-24.76,-26.76,-28.49,-29.94,-31.09,-31.91,-32.4,-32.56,-32.4,-31.92,-31.13,-30.07,-28.76,-27.23,-25.51,-23.65,-21.66,-19.6,-17.5,-15.4,-13.32,-11.29,-9.35,-7.51,-5.78,-4.19,-2.73,-1.41,-0.22,0.84,1.78,2.62,3.38,4.06,4.69,5.28,5.85,6.42,6.99,7.58,8.19,8.83,9.48,10.14,10.81,11.47,12.09,12.67,13.16,13.57,13.84,13.97,13.93,13.69,13.24,12.56,11.64,10.48,9.07,7.42,5.54,3.44,1.14,-1.31,-3.91,-6.6,-9.35]},"swV":{"s":[0.0,0.053,0.101,0.143,0.178,0.21,0.25,0.303,0.357,0.403,0.442,0.483,0.538,0.607,0.669,0.711,0.747,0.785,0.834,0.885,0.926,0.962,0.989,0.998,1.0],"h":[0.0,2.97,5.44,7.2,8.42,9.39,10.29,11.13,11.89,12.5,12.95,13.53,15.1,18.14,20.13,20.27,20.34,20.36,18.65,15.44,12.91,11.46,9.92,6.82,0.0]},"swH":{"s":[0.0,0.053,0.097,0.128,0.15,0.168,0.189,0.219,0.258,0.3,0.337,0.366,0.391,0.416,0.449,0.495,0.553,0.609,0.653,0.685,0.713,0.748,0.803,0.891,1.0],"h":[0.0,1.82,3.43,4.75,5.85,6.84,7.83,9.02,10.47,11.73,12.34,12.17,11.71,11.21,10.92,10.79,10.68,10.61,10.61,10.77,11.01,11.19,10.5,6.17,0.0]},"rumpf":{"nicken":[3.43,3.93,4.27,4.45,4.46,4.3,4.0,3.56,3.01,2.39,1.72,1.02,0.33,-0.34,-0.98,-1.58,-2.12,-2.61,-3.05,-3.43,-3.76,-4.01,-4.2,-4.29,-4.28,-4.16,-3.91,-3.53,-3.0,-2.35,-1.57,-0.69,0.25,1.22,2.18,3.09,3.9,4.57,5.07,5.38,5.49,5.39,5.1,4.63,4.02,3.29,2.49,1.64,0.78,-0.06,-0.85,-1.59,-2.24,-2.81,-3.29,-3.68,-3.97,-4.17,-4.27,-4.26,-4.15,-3.93,-3.59,-3.14,-2.58,-1.93,-1.18,-0.38,0.45,1.28,2.08,2.81],"heben":[-0.87,-0.93,-0.94,-0.92,-0.86,-0.77,-0.65,-0.52,-0.37,-0.21,-0.06,0.09,0.23,0.36,0.47,0.57,0.66,0.73,0.79,0.84,0.87,0.89,0.89,0.87,0.83,0.75,0.65,0.52,0.36,0.17,-0.03,-0.25,-0.47,-0.69,-0.89,-1.07,-1.22,-1.33,-1.39,-1.4,-1.37,-1.29,-1.17,-1.01,-0.83,-0.63,-0.42,-0.2,0.01,0.21,0.4,0.57,0.72,0.85,0.96,1.04,1.09,1.12,1.11,1.08,1.02,0.93,0.81,0.66,0.49,0.3,0.1,-0.1,-0.3,-0.48,-0.64,-0.77],"kopf_hoch":[-0.5,-0.24,0.01,0.27,0.51,0.75,0.98,1.18,1.36,1.5,1.59,1.63,1.61,1.53,1.38,1.17,0.9,0.59,0.25,-0.1,-0.45,-0.78,-1.08,-1.33,-1.53,-1.66,-1.72,-1.72,-1.66,-1.54,-1.36,-1.15,-0.89,-0.6,-0.29,0.03,0.37,0.71,1.05,1.38,1.69,1.98,2.22,2.42,2.56,2.62,2.61,2.52,2.34,2.08,1.74,1.34,0.88,0.4,-0.1,-0.59,-1.05,-1.47,-1.82,-2.1,-2.3,-2.42,-2.46,-2.43,-2.33,-2.18,-1.99,-1.77,-1.53,-1.27,-1.01,-0.76],"kopf_vor":[2.29,2.15,1.96,1.72,1.43,1.12,0.78,0.43,0.08,-0.27,-0.59,-0.9,-1.17,-1.39,-1.57,-1.7,-1.76,-1.76,-1.7,-1.57,-1.39,-1.14,-0.84,-0.51,-0.14,0.25,0.64,1.02,1.39,1.71,1.99,2.22,2.38,2.47,2.49,2.43,2.29,2.09,1.82,1.49,1.12,0.7,0.25,-0.21,-0.67,-1.13,-1.56,-1.96,-2.31,-2.61,-2.84,-2.99,-3.07,-3.06,-2.97,-2.8,-2.55,-2.23,-1.85,-1.43,-0.97,-0.49,-0.01,0.46,0.9,1.3,1.64,1.93,2.15,2.29,2.36,2.36]}};
const N=DAT.n,D2R=Math.PI/180,S_HIRSCH=1.1,WS=.01*S_HIRSCH;       // 1 Modell-Einheit = 1,1 cm beim Hirsch
const WIDERRIST=110.3;                                                // Widerrist des Modells (Einheiten)
const LH=WIDERRIST*WS,T_CYC=DAT.zyklusReh*Math.sqrt(LH/DAT.rehWiderrist); // Zeit je Schrittfolge (gleiche Froude-Zahl)
const STRIDE=DAT.schritt*WS,V=STRIDE/T_CYC;                            // Weg je Schrittfolge (m), Tempo (m/s)
const fr=x=>x-Math.floor(x),lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const cyc=(arr,p)=>{const x=fr(p)*N,i=Math.floor(x)%N;return lerp(arr[i],arr[(i+1)%N],x-Math.floor(x))};
const lin=(arr,u)=>{const x=clamp(u,0,1)*(arr.length-1),i=Math.min(arr.length-2,Math.floor(x));return lerp(arr[i],arr[i+1],x-i)};
const uv=t=>[Math.sin(t*D2R),-Math.cos(t*D2R)];               // Richtung: 0° = senkrecht nach unten, + = nach vorn
const an=(a,b)=>Math.atan2(b[0]-a[0],-(b[1]-a[1]))/D2R;
const $=id=>document.getElementById(id);

// ---------- Szene ----------
const box=$('welt');
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;box.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xa9bac6);scene.fog=new THREE.Fog(0xa9bac6,35,110);
const cam=new THREE.PerspectiveCamera(38,1,.1,300);
scene.add(new THREE.HemisphereLight(0xe6eeff,0x5a4a35,.95));
const sun=new THREE.DirectionalLight(0xfff1dc,1.15);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.5,far:40});sun.shadow.bias=-.0004;scene.add(sun,sun.target);
// Boden: 1-m-Raster
{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#6d7448';x.fillRect(0,0,256,256);
  for(let i=0;i<900;i++){x.fillStyle='rgba('+(40+Math.random()*50|0)+','+(60+Math.random()*45|0)+','+(25+Math.random()*25|0)+',.5)';x.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*3,1+Math.random()*3)}
  x.fillStyle='rgba(248,242,230,.8)';x.fillRect(0,0,256,3);x.fillRect(0,0,3,256);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(400,400);t.anisotropy=8;
  const gm=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshLambertMaterial({map:t}));gm.rotation.x=-Math.PI/2;gm.position.set(.5,0,.5);gm.receiveShadow=true;scene.add(gm)}
// Hufabdrücke
const printGeo=new THREE.CircleGeometry(.055,18),printMat=new THREE.MeshBasicMaterial({color:0x2a2016,transparent:true,opacity:.75,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
const prints=[];
function addPrint(p,yaw){const m=new THREE.Mesh(printGeo,printMat);m.rotation.set(-Math.PI/2,yaw,0,'YXZ');m.scale.set(1,1.35,1);m.position.set(p.x,.012,p.z);m.renderOrder=1;scene.add(m);prints.push(m);
  while(prints.length>72){scene.remove(prints.shift())}}
function clearPrints(){while(prints.length)scene.remove(prints.pop())}

// ---------- Wege (Bogenlänge s in m) ----------
const RK=4.5;   // Kreis-Halbmesser (m)
let weg='gerade';
function pose(s){
  if(weg==='kreis'){const a=s/RK;return {x:RK*(1-Math.cos(a)),z:RK*Math.sin(a),yaw:a,k:1/RK}}
  if(weg==='acht'){const U=2*Math.PI*RK,q=((s%(2*U))+2*U)%(2*U);
    if(q<U){const a=q/RK;return {x:RK*(1-Math.cos(a)),z:RK*Math.sin(a),yaw:a,k:1/RK}}
    const a=(q-U)/RK;return {x:-RK*(1-Math.cos(a)),z:RK*Math.sin(a),yaw:-a,k:-1/RK}}
  return {x:0,z:s,yaw:0,k:0}}
// ---------- Losgehen / Anhalten: Gehbewegung blendet in TE Sekunden weich ein und aus (Schritte erst klein, dann voll) ----------
const TE=.7,sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},SMI=x=>x<=0?0:x<1?x*x*x-x*x*x*x/2:.5+(x-1);   // SMI: Fläche unter sm
let lw=[{t:0,von:0,nach:1}];   // Wechsel Stehen ↔ Gehen (Zeit, Anteil vorher, Ziel)
function ein(tt){let e=0;for(const L of lw){if(L.t>tt)break;e=L.von+(L.nach-L.von)*sm((tt-L.t)/TE)}return e}
function wegBis(tt){let s=0;for(let i=0;i<lw.length;i++){const L=lw[i];if(L.t>=tt)break;const b=Math.min(tt,i+1<lw.length?lw[i+1].t:tt);
  s+=L.von*(b-L.t)+(L.nach-L.von)*TE*SMI((b-L.t)/TE)}return V*s}
// Modellpunkt (Einheiten: x vor, y hoch, z seitlich, links negativ) → Welt, bei Körperlage P
function welt(P,mx,my,mz,out){const lx=-mz*WS,lz=mx*WS,c=Math.cos(P.yaw),s=Math.sin(P.yaw);return out.set(P.x+lx*c+lz*s,my*WS,P.z-lx*s+lz*c)}

// ---------- Modell ----------
const RUHE=window.GEHEN_RUHE||{nick:0,heb:0,kopf:0};   // Anteil der Rumpf-/Kopfbewegung aus dem Video (Seite kann ihn vorgeben)
let g,rumpf,root,LEGS=[],NECK=[],HEAD=null,ready=false;
function b64buf(t){const b=atob(t.trim()),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
fetch('models/deer.glb.b64.txt').then(r=>{if(!r.ok)throw new Error('deer.glb');return r.text()})
 .then(t=>new Promise((res,rej)=>new THREE.GLTFLoader().parse(b64buf(t),'',res,rej))).then(setup)
 .catch(e=>{$('load').textContent='Fehler beim Laden: '+e.message});
const v1=new THREE.Vector3(),v2=new THREE.Vector3(),v3=new THREE.Vector3(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),q3=new THREE.Quaternion();
function setup(gltf){
  g=new THREE.Group();g.scale.setScalar(S_HIRSCH);scene.add(g);rumpf=new THREE.Group();g.add(rumpf);
  root=gltf.scene;root.scale.setScalar(.01);root.rotation.y=-Math.PI/2;rumpf.add(root);
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;const ms=Array.isArray(o.material)?o.material:[o.material];
    for(const m of ms){if(m.map){m.map.encoding=THREE.LinearEncoding;m.needsUpdate=true}if(o.isSkinnedMesh)m.color.setRGB(1.22,.86,.66)}}});
  const B=n=>{let r=null;root.traverse(o=>{if(!r&&o.isBone&&o.name.startsWith(n))r=o});return r};
  const chain=ns=>{const bs=ns.map(B);bs.push(bs[bs.length-1].children.find(c=>c.isBone));return bs};
  LEGS=[
    {id:'VL',front:1,off:0,bones:chain(['LegFLCollarbone','LegFL1','LegFL2','LegFL3','LegFLAnkle','LegFLDigit11'])},
    {id:'VR',front:1,off:.5,bones:chain(['LegFRCollarbone','LegFR1','LegFR2','LegFR3','LegFRAnkle','LegFRDigit11'])},
    {id:'HL',front:0,off:0,bones:chain(['LegBL1','LegBL2','LegBL3','LegBLAnkle','LegBLDigit11'])},
    {id:'HR',front:0,off:.5,bones:chain(['LegBR1','LegBR2','LegBR3','LegBRAnkle','LegBRDigit11'])}];
  NECK=['Neck1','Neck2','Neck3'].map(B).filter(Boolean);HEAD=B('Head');
  // Ruhelage messen (Modell-Einheiten)
  g.updateMatrixWorld(true);
  const M=b=>{b.getWorldPosition(v1);return [v1.z/WS,v1.y/WS,-v1.x/WS]};
  for(const L of LEGS){L.rest=L.bones.map(b=>b.quaternion.clone());const P=L.bones.map(M);
    L.len=P.slice(1).map((p,i)=>Math.hypot(p[0]-P[i][0],p[1]-P[i][1],p[2]-P[i][2]));
    const nD=L.bones.length-2;L.Dy=P[nD][1];L.Dz=P[nD][2];
    L.rp=an(P[nD-1],P[nD]);L.rh=an(P[nD],P[nD+1]);   // Ruhewinkel Fessel und Huf
    L.td=L.front?DAT.tdF:DAT.tdH;L.duty=L.front?DAT.dutyF:DAT.dutyH;L.xc=L.front?DAT.xcV:DAT.xcH;L.sw=L.front?DAT.swV:DAT.swH;
    L.plants=new Map();L.wasSt=null;L.step=0;
    const mS=arr=>{let s=0,n=0;for(let i=0;i<N;i++)if(fr(i/N-L.td)<L.duty){s+=arr[i];n++}return s/n},Q=L.front?DAT.v:DAT.h;L[L.front?'mv':'mh']={};
    for(const key in Q)L[L.front?'mv':'mh'][key]=mS(Q[key])}
  NECK.restQ=NECK.map(b=>b.quaternion.clone());if(HEAD)HEAD.restQ=HEAD.quaternion.clone();
  ready=true;$('load').style.display='none';resetLauf();requestAnimationFrame(loop)}

// ---------- Zwei-Knochen-Rechnung: Gelenk immer vor der Linie (Schulter, Knie), nie ganz gestreckt ----------
function ik2(E,l1,l2){const d=Math.hypot(E[0],E[1]),mx=Math.sqrt(l1*l1+l2*l2+2*l1*l2*Math.cos(DAT.minBeug*D2R)),mn=Math.abs(l1-l2)+1e-3;
  const dc=clamp(d,mn,mx),ex=E[0]/d,ey=E[1]/d,a=(l1*l1-l2*l2+dc*dc)/(2*dc),h=Math.sqrt(Math.max(l1*l1-a*a,0));
  const P=[ex*a-ey*h,ey*a+ex*h],Q=[ex*a+ey*h,ey*a-ex*h];return {J:P[0]>Q[0]?P:Q,E2:[ex*dc,ey*dc],miss:d-dc}}
// Reichweite ohne Absenken des Rumpfs: reicht der Lauf mit den Video-Winkeln nicht bis zum Tritt, werden zuerst die unteren Abschnitte
// zur Linie Schulter/Hüfte–Huf hin gestreckt (höchstens LMAX; Gelenke dann weniger gebeugt als im Video, nie mehr).
// Reicht das noch nicht (Ende der Standphase hinten), hebt der Huf etwas früher senkrecht ab (kein Rutschen, kein Einsinken).
// Die Gelenk-Regeln (REGELN, 0,5° Rand) gelten dabei immer: wo nötig wird etwas mehr gestreckt bzw. früher abgehoben.
const LMAX=window.GEHEN_LMAX??.6,RAND=.5,mxL=(l1,l2)=>Math.sqrt(l1*l1+l2*l2+2*l1*l2*Math.cos(DAT.minBeug*D2R))-1e-3;
function weit(D,a,ls){let x=D[0],y=D[1];for(let i=0;i<a.length;i++){const u=uv(a[i]);x-=ls[i]*u[0];y-=ls[i]*u[1]}return Math.hypot(x,y)}
function kette(front,D,a,ls,l1,l2){let x=D[0],y=D[1];for(let i=a.length-1;i>=0;i--){const u=uv(a[i]);x-=ls[i]*u[0];y-=ls[i]*u[1]}
  const K=ik2([x,y],l1,l2);if(K.miss>1e-3)return false;const t0=an([0,0],K.J),t1=an(K.J,K.E2),f=a[a.length-1]-a[a.length-2];
  return t1-t0<-RAND&&a[0]-t1>RAND&&f>-110+RAND&&f<65-RAND&&(!front||a[1]-a[0]<=2.5-RAND)}
function reichen(front,D,ang,ls,l1,l2){const mx=mxL(l1,l2);
  const loes=Dp=>{const g=an([0,0],Dp),mit=lam=>ang.map(a=>a+lam*(g-a));let lo=0,hi=0;
    if(weit(Dp,ang,ls)>mx){if(weit(Dp,mit(LMAX),ls)>mx)return null;hi=LMAX;for(let i=0;i<16;i++){const m=(lo+hi)/2;if(weit(Dp,mit(m),ls)>mx)lo=m;else hi=m}}
    let a=mit(hi);if(kette(front,Dp,a,ls,l1,l2))return a;
    for(let i=1;i<=12;i++){a=mit(hi+(LMAX-hi)*i/12);if(kette(front,Dp,a,ls,l1,l2))return a}return null};
  let a=loes(D);if(a)return {D,ang:a,hub:0};
  const vers=h=>{const Dp=[D[0],D[1]+h];return [Dp,loes(Dp)]};let lo=0,hi=40;
  if(!vers(hi)[1])return {D,ang:loes0(D,ang,ls,mx),hub:0};
  for(let i=0;i<14;i++){const m=(lo+hi)/2;if(vers(m)[1])hi=m;else lo=m}
  const [Dp,am]=vers(hi);return {D:Dp,ang:am,hub:hi}}
// Rückfall (kommt praktisch nicht vor): nur so weit strecken, wie es geht
function loes0(D,ang,ls,mx){const g=an([0,0],D),mit=lam=>ang.map(a=>a+lam*(g-a));if(weit(D,ang,ls)<=mx)return ang;if(weit(D,mit(LMAX),ls)>mx)return mit(LMAX);
  let lo=0,hi=LMAX;for(let i=0;i<16;i++){const m=(lo+hi)/2;if(weit(D,mit(m),ls)>mx)lo=m;else hi=m}return mit(hi)}
// Im Stand: reicht die Zwei-Knochen-Rechnung nicht ganz, wird der Rest über das Fesselgelenk ausgeglichen (Huf bleibt auf dem Tritt)
function fessFix(T,A,D,lp){const l1=Math.hypot(A[0]-T[0],A[1]-T[1]),dx=D[0]-T[0],dy=D[1]-T[1],d=Math.hypot(dx,dy);
  const dc=clamp(d,Math.abs(l1-lp)+1e-3,l1+lp-1e-3),a=(l1*l1-lp*lp+dc*dc)/(2*dc),h=Math.sqrt(Math.max(l1*l1-a*a,0)),ex=dx/d,ey=dy/d;
  const P=[T[0]+ex*a-ey*h,T[1]+ey*a+ex*h],Q=[T[0]+ex*a+ey*h,T[1]+ey*a-ex*h];
  const An=Math.hypot(P[0]-A[0],P[1]-A[1])<Math.hypot(Q[0]-A[0],Q[1]-A[1])?P:Q;
  return Math.atan2(An[1]-T[1],An[0]-T[0])-Math.atan2(A[1]-T[1],A[0]-T[0])}
const rotUm=(p,c,w)=>{const x=p[0]-c[0],y=p[1]-c[1],co=Math.cos(w),si=Math.sin(w);return [c[0]+x*co-y*si,c[1]+x*si+y*co]};
// ---------- Anatomie-Regeln (Beugung = Winkel des unteren minus des oberen Abschnitts, + = nach vorn gedreht) ----------
const REGELN={
  Schulter:b=>b<0,        // Schultergelenk zeigt nach vorn
  Ellbogen:b=>b>0,        // Ellbogen beugt nach hinten (Spitze zeigt nach hinten)
  Vorderfusswurzel:b=>b<=2.5, // Vorderfußwurzel beugt nach vorn, nie über gestreckt (2,5° Messgenauigkeit)
  Knie:b=>b<0,            // Knie beugt nach vorn
  Sprunggelenk:b=>b>0,    // Sprunggelenk beugt nach hinten
  Fessel:b=>b>-110&&b<65};
const PR={bilder:0,verstoss:0,letzter:'',rutsch:[],sink:[],miss:0};
function pruefe(L,th,ph){const b=L.front?{Schulter:th[1]-th[0],Ellbogen:th[2]-th[1],Vorderfusswurzel:th[3]-th[2],Fessel:th[4]-th[3]}
  :{Knie:th[1]-th[0],Sprunggelenk:th[2]-th[1],Fessel:th[3]-th[2]};
  for(const k in b)if(!REGELN[k](b[k])){PR.verstoss++;PR.letzter=L.id+' '+k+' '+b[k].toFixed(1)+'° bei Phase '+ph.toFixed(3)}
  return b}

// ---------- Trittpunkte ----------
function plant(L,n){let p=L.plants.get(n);if(p)return p;
  const ph=n+L.td-L.off+L.duty/2,P=pose(wegBis(ph*T_CYC));p=welt(P,L.xc,L.Dy,L.Dz,new THREE.Vector3());p.yaw=P.yaw;L.plants.set(n,p);
  if(L.plants.size>8){const k=Math.min(...L.plants.keys());L.plants.delete(k)}return p}

// ---------- Ein Bild rechnen ----------
let t=0,zeit=1,lastBends={};
const up=new THREE.Vector3(0,1,0),fw=new THREE.Vector3(),lat=new THREE.Vector3(),dn=new THREE.Vector3(),Dw=new THREE.Vector3(),Sw=new THREE.Vector3();
function aim(b,child,dir){b.parent.updateMatrixWorld(true);b.updateMatrixWorld(true);
  b.getWorldPosition(v1);child.getWorldPosition(v2);v2.sub(v1).normalize();
  q1.setFromUnitVectors(v2,dir);b.getWorldQuaternion(q2);q2.premultiply(q1);b.parent.getWorldQuaternion(q3);b.quaternion.copy(q3.invert().multiply(q2))}
function worldRot(b,axis,ang){b.parent.updateMatrixWorld(true);b.parent.getWorldQuaternion(q3);q1.setFromAxisAngle(axis,ang);
  q2.copy(q3).invert().multiply(q1).multiply(q3);b.quaternion.premultiply(q2)}
function stellen(tt,messen){
  const phi=tt/T_CYC,s=wegBis(tt),P=pose(s),e=ein(tt),k=e;   // k: Anteil der Gehbewegung (Winkel, Schritthöhe, Rumpf)
  g.position.set(P.x,0,P.z);g.rotation.y=P.yaw;
  // Rumpf: Nicken und Heben wie im Video (Drehpunkt Rückenmitte), gleich hoch wie im Stand (die Beine strecken sich, siehe strecken)
  const R=DAT.rumpf,a=-cyc(R.nicken,phi)*D2R*RUHE.nick*k,heb=cyc(R.heben,phi)*RUHE.heb*k*.01,py=.95,pz=-.05;
  rumpf.rotation.x=a;rumpf.position.set(0,py-(py*Math.cos(a)-pz*Math.sin(a))+heb,pz-(py*Math.sin(a)+pz*Math.cos(a)));
  fw.set(Math.sin(P.yaw),0,Math.cos(P.yaw));lat.set(Math.cos(P.yaw),0,-Math.sin(P.yaw));
  // Hals und Kopf: Kopf nickt gegenüber dem Widerrist wie im Video, Kopf bleibt dabei waagrecht
  NECK.forEach((b,i)=>b.quaternion.copy(NECK.restQ[i]));if(HEAD)HEAD.quaternion.copy(HEAD.restQ);
  const al=cyc(R.kopf_hoch,phi)/40*RUHE.kopf*k;
  if(NECK[0]){g.updateMatrixWorld(true);worldRot(NECK[0],lat,-al);if(HEAD){HEAD.parent.updateMatrixWorld(true);worldRot(HEAD,lat,al)}}
  for(const L of LEGS)L.bones.forEach((b,i)=>{if(L.rest[i])b.quaternion.copy(L.rest[i])});
  g.updateMatrixWorld(true);
  const steps=[];
  for(const L of LEGS){
    const q=fr(phi+L.off-L.td),st=q<L.duty,n=Math.floor(phi+L.off-L.td),P0=plant(L,n);
    if(st)Dw.copy(P0);else{const P1=plant(L,n+1),u=(q-L.duty)/(1-L.duty);Dw.lerpVectors(P0,P1,lin(L.sw.s,u));Dw.y+=lin(L.sw.h,u)*WS*k}
    if(st&&L.wasSt===false&&!messen){addPrint(P0,P0.yaw);const Pp=L.plants.get(n-1);if(Pp)L.step=Math.hypot(P0.x-Pp.x,P0.z-Pp.z)}
    if(!messen)L.wasSt=st;
    L.bones[0].getWorldPosition(Sw);v3.copy(Dw).sub(Sw);
    const dx=v3.dot(fw)/WS,dy=v3.dot(up)/WS,dz=v3.dot(lat)/WS,be=Math.atan2(dz,-dy),r=Math.hypot(dy,dz),D0=[dx,-r],l=L.len;
    const ph=fr(phi+L.off),th=[];let pts,hub=0;
    const M=L.front?L.mv:L.mh,S=(arr,key)=>M[key]+k*(cyc(arr,ph)-M[key]);   // kleine Schritte: Winkel näher an der Standpose
    if(L.front){
      const Rr=reichen(true,D0,[S(DAT.v.unterarm,'unterarm'),S(DAT.v.roehre,'roehre'),L.rp+S(DAT.v.fessel,'fessel')],[l[2],l[3],l[4]],l[0],l[1]);
      const D=Rr.D,thf=L.rh+S(DAT.v.huf,'huf'),[tf,tc,tp]=Rr.ang;hub=Rr.hub;
      const A=[D[0]-l[4]*uv(tp)[0],D[1]-l[4]*uv(tp)[1]],C=[A[0]-l[3]*uv(tc)[0],A[1]-l[3]*uv(tc)[1]],E=[C[0]-l[2]*uv(tf)[0],C[1]-l[2]*uv(tf)[1]];
      const k=ik2(E,l[0],l[1]),sh=[k.E2[0]-E[0],k.E2[1]-E[1]];   // falls nicht erreichbar: unterer Lauf rückt mit (nur im Schwung nennenswert)
      let mv=p=>[p[0]+sh[0],p[1]+sh[1]];
      if(st&&k.miss>1e-4){const w=fessFix(k.E2,mv(A),D,l[4]);mv=p=>rotUm([p[0]+sh[0],p[1]+sh[1]],k.E2,w)}
      pts=[[0,0],k.J,k.E2,mv(C),mv(A),st?D:mv(D)];pts.push([pts[5][0]+l[5]*uv(thf)[0],pts[5][1]+l[5]*uv(thf)[1]]);
      th.push(an(pts[0],pts[1]),an(pts[1],pts[2]),an(pts[2],pts[3]),an(pts[3],pts[4]),an(pts[4],pts[5]));if(st)PR.miss=Math.max(PR.miss,k.miss)
    }else{
      const Rr=reichen(false,D0,[S(DAT.h.roehre,'roehre'),L.rp+S(DAT.h.fessel,'fessel')],[l[2],l[3]],l[0],l[1]);
      const D=Rr.D,thf=L.rh+S(DAT.h.huf,'huf'),[tc,tp]=Rr.ang;hub=Rr.hub;
      const A=[D[0]-l[3]*uv(tp)[0],D[1]-l[3]*uv(tp)[1]],K=[A[0]-l[2]*uv(tc)[0],A[1]-l[2]*uv(tc)[1]];
      const k=ik2(K,l[0],l[1]),sh=[k.E2[0]-K[0],k.E2[1]-K[1]];let mv=p=>[p[0]+sh[0],p[1]+sh[1]];
      if(st&&k.miss>1e-4){const w=fessFix(k.E2,mv(A),D,l[3]);mv=p=>rotUm([p[0]+sh[0],p[1]+sh[1]],k.E2,w)}
      pts=[[0,0],k.J,k.E2,mv(A),st?D:mv(D)];pts.push([pts[4][0]+l[4]*uv(thf)[0],pts[4][1]+l[4]*uv(thf)[1]]);
      th.push(an(pts[0],pts[1]),an(pts[1],pts[2]),an(pts[2],pts[3]),an(pts[3],pts[4]));if(st)PR.miss=Math.max(PR.miss,k.miss)}
    lastBends[L.id]=pruefe(L,th,ph);PR.bilder++;
    // 2D → Welt, Knochen ausrichten
    dn.copy(up).multiplyScalar(-Math.cos(be)).addScaledVector(lat,Math.sin(be));
    const W=pts.map(p=>new THREE.Vector3().copy(Sw).addScaledVector(fw,p[0]*WS).addScaledVector(dn,-p[1]*WS));
    for(let i=0;i<L.bones.length-1;i++){v3.copy(W[i+1]).sub(W[i]).normalize();aim(L.bones[i],L.bones[i+1],v3.clone())}
    if(st&&hub>.05){PR.hub=Math.max(PR.hub||0,hub*WS*1000);PR.hubN=(PR.hubN||0)+1}   // Huf hebt etwas früher ab (zählt nicht als Rutschen)
    else if(st){const nD=L.bones.length-2;L.bones[nD].getWorldPosition(v1);steps.push([Math.hypot(v1.x-P0.x,v1.z-P0.z),P0.y-v1.y]);PR.stN=(PR.stN||0)+1}
  }
  return {P,steps}}

// ---------- Ablauf, Anzeige ----------
let hist=[];
function resetLauf(){t=0;lw=[{t:0,von:0,nach:1}];const gb=$('geh');if(gb){gb.textContent='■ Anhalten';gb.classList.remove('on')}clearPrints();hist=[];for(const L of LEGS){L.plants.clear();L.wasSt=null;L.step=0}PR.bilder=0;PR.verstoss=0;PR.letzter='';PR.miss=0;PR.hub=0;PR.hubN=0;PR.stN=0}
const camS={yaw:Math.PI/2,pitch:.13,dist:4.2},tgt=new THREE.Vector3();let tgtInit=false;
function kamera(P){const ty=.85;v1.set(P.x,ty,P.z);if(!tgtInit){tgt.copy(v1);tgtInit=true}else tgt.lerp(v1,.25);
  const A=P.yaw+camS.yaw;cam.position.set(tgt.x+camS.dist*Math.sin(A)*Math.cos(camS.pitch),tgt.y+camS.dist*Math.sin(camS.pitch),tgt.z+camS.dist*Math.cos(A)*Math.cos(camS.pitch));
  cam.lookAt(tgt);sun.position.set(tgt.x+4,12,tgt.z+6);sun.target.position.copy(tgt)}
function anzeige(r){
  const now=t;hist.push([now,r.steps]);while(hist.length&&hist[0][0]<now-3*T_CYC)hist.shift();
  let mr=0,ms=0;for(const [,s] of hist)for(const [a,b] of s){mr=Math.max(mr,a);ms=Math.max(ms,b)}
  $('iV').textContent=V.toFixed(2).replace('.',',')+' m/s · '+(V*3.6).toFixed(1).replace('.',',')+' km/h';
  $('iT').textContent=T_CYC.toFixed(2).replace('.',',')+' s · '+STRIDE.toFixed(2).replace('.',',')+' m';
  const st=LEGS.map(L=>L.step).filter(x=>x>0);
  $('iS').textContent=st.length?(Math.min(...st).toFixed(2)+' / '+Math.max(...st).toFixed(2)+' m').replace(/\./g,','):'–';
  $('iR').textContent=(mr*1000).toFixed(1).replace('.',',')+' mm';$('iE').textContent=(Math.max(0,ms)*1000).toFixed(1).replace('.',',')+' mm';
  const p=$('pruef');if(PR.verstoss){p.className='bad';p.textContent='Regel verletzt: '+PR.letzter}else{p.className='ok';p.textContent='Gelenke: alle Regeln erfüllt ('+PR.bilder+' Prüfungen)'}}
let last=performance.now();
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;if(!ready)return;
  t+=dt*zeit;if(weg==='gerade'&&V*t>150)resetLauf();
  const r=stellen(t,false);kamera(r.P);anzeige(r);renderer.render(scene,cam)}

// ---------- Bedienung ----------
function gehen(an){const e=ein(t);lw=lw.filter(L=>L.t<=t);lw.push({t,von:e,nach:an?1:0});const b=$('geh');b.textContent=an?'■ Anhalten':'▶ Losgehen';b.classList.toggle('on',!an)}
$('geh').onclick=()=>gehen(!(lw[lw.length-1].nach>0));
document.querySelectorAll('#wege button').forEach(b=>b.onclick=()=>{weg=b.dataset.w;document.querySelectorAll('#wege button').forEach(x=>x.classList.toggle('on',x===b));resetLauf();tgtInit=false});
document.querySelectorAll('#zeit button').forEach(b=>b.onclick=()=>{zeit=+b.dataset.z;document.querySelectorAll('#zeit button').forEach(x=>x.classList.toggle('on',x===b))});
$('seite').onclick=()=>{camS.yaw=Math.PI/2;camS.pitch=.13;camS.dist=4.2};
const ptr=new Map();let pinch=0;
box.addEventListener('pointerdown',e=>{box.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===2){const [a,b]=[...ptr.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}});
box.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;const o=ptr.get(e.pointerId);
  if(ptr.size===1){camS.yaw-=(e.clientX-o[0])*.008;camS.pitch=clamp(camS.pitch+(e.clientY-o[1])*.006,-.05,1.35)}
  ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptr.size===2){const [a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch>0)camS.dist=clamp(camS.dist*pinch/d,1.5,20);pinch=d}});
const up_=e=>{ptr.delete(e.pointerId);pinch=0};box.addEventListener('pointerup',up_);box.addEventListener('pointercancel',up_);
box.addEventListener('wheel',e=>{e.preventDefault();camS.dist=clamp(camS.dist*Math.exp(e.deltaY*.001),1.5,20)},{passive:false});

// ---------- Für die Prüfung im Testbrowser ----------
window.GV={get ready(){return ready},T_CYC,V,STRIDE,DAT,pruefung:PR,
  weg(w){weg=w;resetLauf();tgtInit=false},zeit(z){zeit=z},gehen(an,tt){if(tt!=null)t=tt;gehen(an)},ein,wegBis,
  get t(){return t},rumpfY(){g.updateMatrixWorld(true);return rumpf.getWorldPosition(v1).y},
  bildY(y){g.updateMatrixWorld(true);v1.set(g.position.x,y,g.position.z).project(cam);return (1-v1.y)/2},
  // Pose zur Zeit tt (s) setzen und zeichnen; Kamera seitlich (yaw relativ zum Hirsch), ohne Ablauf
  zeige(tt,c){t=tt;const r=stellen(tt,true);if(c)Object.assign(camS,c);tgtInit=false;kamera(r.P);renderer.render(scene,cam);return r},
  // Ganzen Weg durchrechnen: Regelverstöße, Rutschen, Einsinken
  lauf(w,dauer,schritte){weg=w;resetLauf();let mr=0,ms=0;for(let i=0;i<=schritte;i++){const r=stellen(dauer*i/schritte,true);for(const [a,b] of r.steps){mr=Math.max(mr,a);ms=Math.max(ms,b)}}
    return {weg:w,bilder:PR.bilder,verstoss:PR.verstoss,letzter:PR.letzter,rutschMM:mr*1000,sinkMM:ms*1000,fehlReichweite:PR.miss,frueherAbhebenMM:PR.hub,frueherAbhebenAnteil:PR.hubN/Math.max(1,PR.hubN+PR.stN)}},
  vorlauf(w,bis,schritte){weg=w;resetLauf();for(let i=0;i<=schritte;i++)stellen(bis*i/schritte,false)},
  schritte(){return LEGS.map(L=>[L.id,+L.step.toFixed(3)])},abdruecke(){return prints.length},
  biegungen(){return lastBends},
  beine(){return LEGS.map(L=>({id:L.id,len:L.len.map(x=>+x.toFixed(2)),rp:+L.rp.toFixed(1),rh:+L.rh.toFixed(1),Dy:+L.Dy.toFixed(1),Dz:+L.Dz.toFixed(1),xc:L.xc}))}};
})();
