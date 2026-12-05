'use strict';
addEventListener('error',e=>{const l=document.getElementById('load');if(l){l.style.display='grid';l.textContent='Fehler beim Laden: '+e.message}});
// Ohne Spiel-Waffe: applyDay() erwartet die Lichter der Waffenansicht
const vmLights=[];
// ===================== Gangart-Labor: Tempo und Schrittlänge je Tier und Gangart einstellen =====================
MP=MAPS.mittel;cfg.map='mittel';
scene.fog.near=200;scene.fog.far=900;applyDay(.05);placeSun(0,0);
const LAB_KINDS=[['hirsch','Rothirsch','deerG'],['rehbock','Rehbock','rehG'],['keiler','Keiler','boarG'],['fuchs','Fuchs','foxG']];
const GAIT_UI=[['walk','Schritt'],['trot','Trab'],['run','Flucht']];
const RANGE={walk:[.2,3.5],trot:[.8,8],run:[3,18]};
const DEF={};for(const [,,b] of LAB_KINDS){const t=BODY[b];if(!t.trot)t.trot=+Math.max(t.walk*2.2,t.run*.35).toFixed(2);DEF[b]={walk:t.walk,trot:t.trot||+Math.max(t.walk*2.2,t.run*.35).toFixed(2),run:t.run,clipV:t.clipV||1.3,sm:Object.assign({walk:1,trot:1,run:1},t.sm||{})}}
// Werkseinstellungen (ohne gespeicherte Labor-Werte), für „Zurücksetzen“
const FACTORY={deerG:{walk:1.3,trot:4.2,run:12,clipV:1.3},rehG:{walk:1.1,trot:3.85,run:11,clipV:1.3},boarG:{walk:1,trot:3.15,run:9,clipV:1.3},foxG:{walk:1.2,trot:3.5,run:10,clipV:1.3}};
let labT=0,cur=LAB_KINDS[1],gait='walk',slow=1,follow=true,a=null;
const $l=id=>document.getElementById(id);

// Boden mit Meterlinien
(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#6f7a48';x.fillRect(0,0,256,256);
  for(let i=0;i<900;i++){x.fillStyle=`rgba(${R(30,70)|0},${R(50,90)|0},${R(20,40)|0},.5)`;x.fillRect(R(0,256),R(0,256),R(1,3),R(1,3))}
  x.fillStyle='#f4efe4';x.fillRect(0,0,256,7);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(30,400);t.anisotropy=8;
  const g=new THREE.Mesh(new THREE.PlaneGeometry(30,400),new THREE.MeshLambertMaterial({map:t}));g.rotation.x=-Math.PI/2;g.receiveShadow=true;scene.add(g);
  // kleine Markierpflöcke alle 5 m
  const pm=new THREE.MeshLambertMaterial({color:0xd8462a});for(let z=-200;z<=200;z+=5){const p=new THREE.Mesh(new THREE.BoxGeometry(.06,.5,.06),pm);p.position.set(-1.6,.25,z);scene.add(p)}
})();
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:400});

function body(){return BODY[cur[2]]}
function spawn(){
  if(a){scene.remove(a.g);animals.length=0}
  a=makeAnimal(cur[0]);a.state='walk';a.g.position.set(0,0,-30);a.g.rotation.y=0;scene.add(a.g);animals.push(a);
  if(a.glb)a.glb.done=false;
}
function speedKey(){return gait==='walk'?'walk':gait==='trot'?'trot':'run'}
function syncUI(){
  const t=body(),k=speedKey(),[lo,hi]=RANGE[k],sp=$l('sSpeed');sp.min=lo;sp.max=hi;sp.value=t[k];
  const boar=cur[2]==='boarG';
  $l('lStride').textContent=boar?'Animation passt bei':'Schrittlänge';
  const st=$l('sStride');if(boar){st.min=.4;st.max=4;st.value=t.clipV||1.3}else{st.min=.4;st.max=2.5;st.value=(t.sm||{})[k]||1}
  document.querySelectorAll('#kinds button').forEach(b=>b.classList.toggle('sel',b.dataset.k===cur[0]));
  document.querySelectorAll('#gaits button').forEach(b=>b.classList.toggle('sel',b.dataset.g===gait));
  showVals();
}
function showVals(){
  const t=body(),k=speedKey(),boar=cur[2]==='boarG';
  $l('oSpeed').textContent=(+t[k]).toFixed(2)+' m/s';
  $l('oStride').textContent=boar?(+(t.clipV||1.3)).toFixed(2)+' m/s':'×'+(+((t.sm||{})[k]||1)).toFixed(2);
  $l('oSlow').textContent=slow>=1?'aus':'×'+slow.toFixed(2);
  const lines=['Werte zum Abschicken:'];
  for(const [,name,b] of LAB_KINDS){const q=BODY[b],m=q.sm||{};
    lines.push(name+': Schritt '+(+q.walk).toFixed(2)+(b==='boarG'?'':' ×'+(+(m.walk||1)).toFixed(2))+' · Trab '+(+(q.trot||DEF[b].trot)).toFixed(2)+(b==='boarG'?'':' ×'+(+(m.trot||1)).toFixed(2))+' · Flucht '+(+q.run).toFixed(2)+(b==='boarG'?' · Anim. '+(+(q.clipV||1.3)).toFixed(2):' ×'+(+(m.run||1)).toFixed(2)))}
  $l('code').textContent=lines.join('\n');
}
for(const kd of LAB_KINDS){const b=document.createElement('button');b.textContent=kd[1];b.dataset.k=kd[0];b.addEventListener('click',()=>{cur=kd;spawn();syncUI()});$l('kinds').appendChild(b)}
for(const [g,l] of GAIT_UI){const b=document.createElement('button');b.textContent=l;b.dataset.g=g;b.addEventListener('click',()=>{gait=g;syncUI()});$l('gaits').appendChild(b)}
$l('sSpeed').addEventListener('input',e=>{const t=body();t[speedKey()]=+e.target.value;if(speedKey()==='trot')t.trot=+e.target.value;showVals()});
$l('sStride').addEventListener('input',e=>{const t=body();if(cur[2]==='boarG')t.clipV=+e.target.value;else{t.sm=Object.assign({walk:1,trot:1,run:1},t.sm||{});t.sm[speedKey()]=+e.target.value}showVals()});
$l('sSlow').addEventListener('input',e=>{slow=+e.target.value;showVals()});
$l('cam').addEventListener('click',()=>{follow=!follow;$l('cam').textContent=follow?'Kamera fährt mit':'Kamera steht';$l('cam').classList.toggle('sel',!follow)});
function collect(){const o={};for(const [,,b] of LAB_KINDS){const t=BODY[b];o[b]={walk:+t.walk,trot:+(t.trot||DEF[b].trot),run:+t.run,clipV:+(t.clipV||1.3),sm:Object.assign({walk:1,trot:1,run:1},t.sm||{})}}return o}
$l('save').addEventListener('click',()=>{try{localStorage.setItem('ansitz-gait',JSON.stringify(collect()));$l('save').textContent='Gespeichert ✓';setTimeout(()=>$l('save').textContent='Im Spiel übernehmen',1800)}catch(e){$l('save').textContent='Speichern nicht möglich'}});
$l('reset').addEventListener('click',()=>{for(const [,,b] of LAB_KINDS){Object.assign(BODY[b],FACTORY[b]);BODY[b].sm={walk:1,trot:1,run:1}}try{localStorage.removeItem('ansitz-gait')}catch(e){}syncUI()});

const clock=new THREE.Clock();
function frame(){
  const rdt=Math.min(clock.getDelta(),.05),dt=rdt*slow;labT+=dt;windU.value=labT;skyU.time.value=labT;
  if(a){
    const t=a.t,k=speedKey();a.forceGait=t.sau&&a.glb?null:gait;a.v=+body()[k]||+t[k]||1;a.state='walk';
    const g=a.g;g.position.z+=a.v*dt;if(g.position.z>60)g.position.z=-60;
    const gm=animateGait(a,dt);animateDetails(a,dt,true);
    g.position.y=gm.bob;g.rotation.x=gm.pitch;
    a.hp.rotation.x+=((gait==='run'?t.tilt+.22:t.tilt)+gm.nod-a.hp.rotation.x)*Math.min(1,dt*6);
    if(a.glb)glbPose(a,dt);
    const s=a.s*(t.len||1),d=2.6+s*3.2,z=follow?g.position.z:0;
    cam.position.set(d,.45+s*.55,z+.6);cam.lookAt(0,.35+s*.25,z);sun.position.set(30,60,z+20);sun.target.position.set(0,0,z);
    const [gA,gB,w]=gaitMix(a),stride=(gaitStride(t,gA)+(gaitStride(t,gB)-gaitStride(t,gA))*w)*t.leg*a.s;
    $l('info').textContent=a.glb&&t.sau&&a.v>.15?'Laufanimation ×'+clamp(a.v/(t.clipV||1.3),.3,4).toFixed(2)+(a.v/(t.clipV||1.3)>4?' (Höchstwert)':''):'Schritte pro Sekunde '+(a.v/Math.max(.2,stride)).toFixed(2)+' · Meter je Schrittfolge '+stride.toFixed(2);
  }
  renderer.clear();renderer.render(scene,cam);requestAnimationFrame(frame);
}
loadGLBAssets(t=>{$l('load').textContent=t},{noPlants:true}).then(ok=>{
  if(!ok){$l('load').textContent='Die Tiermodelle konnten nicht geladen werden.';return}
  $l('load').style.display='none';spawn();syncUI();frame();
});
