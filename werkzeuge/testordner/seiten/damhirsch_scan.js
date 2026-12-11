'use strict';
// Treeline – Prüfseite: Damhirsch aus dem Scan (test/damhirsch_scan.html). Schaufeln: Original oder Stufe 0–6 (DSS, TDS2).
// Die Stufen sitzen über die Rahmen aus dem GLB (scenes[0].extras.stangen) genau an der Stelle der Original-Stangen.
(()=>{
const $=id=>document.getElementById(id),V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.setSize(innerWidth,innerHeight);
renderer.outputEncoding=THREE.sRGBEncoding;renderer.localClippingEnabled=true;renderer.shadowMap.enabled=true;$('view').appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x2a2420);
const cam=new THREE.PerspectiveCamera(30,innerWidth/innerHeight,.01,50);
scene.add(new THREE.HemisphereLight(0xfff3e0,0x40352a,.75));
const sun=new THREE.DirectionalLight(0xfff0d8,1.25);sun.position.set(-1.5,3,2.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-1.2,right:1.2,top:1.6,bottom:-1,near:.5,far:8});scene.add(sun);
const fill=new THREE.DirectionalLight(0xc8d8ff,.35);fill.position.set(2,1,-2);scene.add(fill);
const SOCKEL_Y=-.355;   // alles darunter (Sockel) wird weggeschnitten
const CLIP=[new THREE.Plane(V3(0,1,0),-SOCKEL_Y)];
const ST={sel:'orig',ton:0,sockel:false,spin:false};
let SCAN=null,RAHMEN=null,ORIG=[],STUFE=null;
const BASIS='test/';
// ---------- Laden ----------
function ladeScan(){return new Promise((res,rej)=>new THREE.GLTFLoader().load(BASIS+'models/damwild_scan/damhirsch_scan.glb',res,undefined,rej))}
function setClip(){SCAN.scene.traverse(o=>{if(o.isMesh)o.material.clippingPlanes=ST.sockel?[]:CLIP});$('sk').className=ST.sockel?'on':'';need()}
// ---------- Schaufeln ----------
function zeige(sel){ST.sel=sel;ORIG.forEach(o=>o.visible=sel==='orig');
  if(STUFE){SCAN.scene.remove(STUFE);STUFE=null}
  if(sel!=='orig'){STUFE=new THREE.Group();
    for(const r of RAHMEN){const L=DSS.data.byT[sel];const H=L.find(h=>h.var===r.var)||L[0];
      const m=new THREE.Mesh(H.geo,DSS.mat(ST.ton));m.matrixAutoUpdate=false;m.matrix.fromArray(r.matrix);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;STUFE.add(m)}
    SCAN.scene.add(STUFE)}
  liste();info();need()}
function liste(){const el=$('list');el.innerHTML='';const add=(k,n,i)=>{const b=document.createElement('button');b.className='st'+(ST.sel===k?' on':'');b.innerHTML='<b>'+n+'</b><i>'+(i||'')+'</i>';b.onclick=()=>zeige(k);el.appendChild(b)};
  add('orig','Original (Scan)','');DSS.TIERS.forEach((n,i)=>add(i,'Stufe '+i+' · '+n,''));
  const t=$('toene');t.innerHTML='';DSS.FARBEN.forEach((f,i)=>{const b=document.createElement('button');b.textContent=f.n;b.className=ST.ton===i?'on':'';b.onclick=()=>{ST.ton=i;if(STUFE)STUFE.traverse(o=>{if(o.isMesh)o.material=DSS.mat(i)});liste();need()};t.appendChild(b)})}
const f1=x=>x==null?'–':x.toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1});
function info(){const el=$('info');if(ST.sel==='orig'){el.innerHTML='<h2>Original aus dem Scan</h2><div class="q">Stangen so, wie sie im Scan stehen (grobes Netz, Farbe aus der Scan-Textur). Rosenboden-Schnitt und Rahmen der Stangen: siehe Bericht.</div>';return}
  const L=DSS.data.byT[ST.sel],h=L[0];let hoch=0;for(const H of L){H.geo.computeBoundingBox();hoch=Math.max(hoch,H.geo.boundingBox.max.y)}
  el.innerHTML='<h2>'+DSS.TIERS[ST.sel]+'</h2><table>'+
   '<tr><td>Maßstab zum Scan</td><td>'+(h.scale!=null?h.scale.toLocaleString('de-DE'):'–')+'</td></tr>'+(h.breite!=null?'<tr><td>Schaufelbreite ×</td><td>'+h.breite.toLocaleString('de-DE')+'</td></tr>':'')+
   '<tr><td>Höhe der Stange (Modell)</td><td>'+f1(hoch)+' cm</td></tr><tr><td colspan=2 class="q" style="opacity:.6;padding-top:6px">Wertung (Mittel der alten Stangen):</td></tr>'+
   '<tr><td>Stangenlänge</td><td>'+f1(h.L)+' cm</td></tr>'+(h.Lp?'<tr><td>Schaufellänge</td><td>'+f1(h.Lp)+' cm</td></tr><tr><td>Schaufelbreite</td><td>'+f1(h.Bp)+' cm</td></tr>':'')+
   '<tr><td>Rosenumfang</td><td>'+f1(h.rose)+' cm</td></tr><tr><td>Ecken je Stange</td><td>'+L.map(H=>H.nv.toLocaleString('de-DE')).join(' / ')+'</td></tr></table>'}
// ---------- Kamera ----------
const orb={yaw:-2.3,pitch:.16,dist:2.1,c:V3(-.64,.86,.04)};let dirty=true;const need=()=>{dirty=true};
function kopf(){orb.c.set(-.64,.86,.04);orb.dist=2.1;orb.pitch=.16;orb.yaw=-2.3;setCam('cK')}
function ganz(){orb.c.set(-.1,.3,0);orb.dist=4.4;orb.pitch=.1;orb.yaw=-2.0;setCam('cG')}
function setCam(id){for(const b of ['cK','cG','cV','cS','cO'])$(b).className=b===id?'on':'';updCam()}
function updCam(){const cp=Math.cos(orb.pitch);cam.position.set(orb.c.x+Math.sin(orb.yaw)*cp*orb.dist,orb.c.y+Math.sin(orb.pitch)*orb.dist,orb.c.z+Math.cos(orb.yaw)*cp*orb.dist);cam.lookAt(orb.c);
  const L=$('side').offsetWidth+8,R=$('info').offsetWidth+8,W=innerWidth,H=innerHeight;if(W>700)cam.setViewOffset(W,H,(R-L)/2*.8,0,W,H);else cam.clearViewOffset();cam.updateProjectionMatrix();need()}
// Blickrichtung des Hirschs (aus den Augen): vorn ≈ (−0,61; 0; 0,79)
$('cK').onclick=kopf;$('cG').onclick=ganz;
$('cV').onclick=()=>{orb.yaw=Math.atan2(-.607,.795);orb.pitch=.12;setCam('cV')};
$('cS').onclick=()=>{orb.yaw=Math.atan2(-.795,-.607);orb.pitch=.08;setCam('cS')};
$('cO').onclick=()=>{orb.pitch=1.35;setCam('cO')};
$('cD').onclick=()=>{ST.spin=!ST.spin;$('cD').className=ST.spin?'on':''};
$('sk').onclick=()=>{ST.sockel=!ST.sockel;setClip()};
const P=new Map();let pinch=0;const el=renderer.domElement;
el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY})});
el.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(P.size===1){orb.yaw-=dx*.008;orb.pitch=Math.max(-.6,Math.min(1.45,orb.pitch+dy*.005));ST.spin=false;$('cD').className=''}
  p.x=e.clientX;p.y=e.clientY;if(P.size===2){const [a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)orb.dist=Math.max(.25,Math.min(8,orb.dist*pinch/d));pinch=d}updCam()});
const up=e=>{P.delete(e.pointerId);if(P.size<2)pinch=0};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
el.addEventListener('wheel',e=>{e.preventDefault();orb.dist=Math.max(.25,Math.min(8,orb.dist*Math.exp(e.deltaY*.001)));updCam()},{passive:false});
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;updCam()});
function loop(){requestAnimationFrame(loop);if(ST.spin){orb.yaw+=.006;updCam()}if(!dirty)return;dirty=false;renderer.render(scene,cam)}
async function start(){try{const [g]=await Promise.all([ladeScan(),DSS.load(BASIS+'models/trophaeen/damhirsch_schaufeln.bin')]);SCAN=g;RAHMEN=g.scene.userData.stangen||g.userData.stangen;
    if(!RAHMEN)throw new Error('Rahmen fehlen im GLB');
    g.scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;if(/^schaufel/.test(o.name))ORIG.push(o)}});scene.add(g.scene);setClip();
    $('load').style.display='none';zeige('orig');kopf();window.READY=1}
  catch(e){$('load').textContent='Fehler: '+e.message;console.error(e)}}
loop();start();
window.DS={ST,orb,zeige,kopf,ganz,updCam,cam,renderer,get rahmen(){return RAHMEN},setTon:i=>{ST.ton=i;zeige(ST.sel)}};
})();
