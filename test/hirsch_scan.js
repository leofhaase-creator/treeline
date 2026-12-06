'use strict';
// Ein einzelner Hirsch: Geweih aus dem Scan der Abwurfstange (test/hirsch_stange.bin, cm, Ursprung Rosenmitte, x = Stange, y = Sprossen, z = quer)
const $=id=>document.getElementById(id),V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.setSize(innerWidth,innerHeight);$('view').appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x1a1714);
const cam=new THREE.PerspectiveCamera(35,innerWidth/innerHeight,.5,20000);
scene.add(new THREE.HemisphereLight(0xfff1dc,0x3a2c20,.6));const key=new THREE.DirectionalLight(0xfff0d8,.85);key.position.set(120,220,260);scene.add(key);const fill=new THREE.DirectionalLight(0xc8d8ff,.35);fill.position.set(-200,80,-120);scene.add(fill);
const ground=new THREE.Mesh(new THREE.CircleGeometry(4000,48),new THREE.MeshStandardMaterial({color:0x4b5a33,roughness:1}));ground.rotation.x=-Math.PI/2;ground.visible=false;scene.add(ground);
const root=new THREE.Group();scene.add(root);
const orb={yaw:.35,pitch:.12,dist:300,c:V3(0,20,0),auto:false};let mode='brett';
// Einstellungen der Stange (Lage am Schädel)
const CFG={S:1.55,bh:6.5,beam:[.3,.72,-.62],fwd:[.12,.25,1],flipZ:1,tint:1};
let STG=null;
async function loadStange(){const buf=await fetch('test/hirsch_stange.bin').then(r=>{if(!r.ok)throw new Error('hirsch_stange.bin');return r.arrayBuffer()});
  const dv=new DataView(buf),nV=dv.getUint32(4,true),nT=dv.getUint32(8,true);let o=12;
  const q=new Int16Array(buf,o,nV*3);o+=nV*6;const c=new Uint8Array(buf,o,nV*3);o+=nV*3;if(o%2)o++;const ix=new Uint16Array(buf,o,nT*3);
  const pos=new Float32Array(nV*3);for(let i=0;i<pos.length;i++)pos[i]=q[i]/500;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));// Farbe: Scan ist eine verwitterte Abwurfstange (grau) → am lebenden Hirsch/Präparat brauner, helle Enden bleiben
  const cc=new Float32Array(nV*3);for(let i=0;i<nV;i++){const r=c[i*3]/255,gg=c[i*3+1]/255,b=c[i*3+2]/255,L=(r+gg+b)/3,w=CFG.tint*Math.max(0,Math.min(1,(.78-L)/.4));cc[i*3]=r*(1-w*.12);cc[i*3+1]=gg*(1-w*.3);cc[i*3+2]=b*(1-w*.48)}
  g.setAttribute('color',new THREE.BufferAttribute(cc,3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(ix),1));g.computeVertexNormals();
  STG={g,mat:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0}),nT};$('tech').textContent=nT.toLocaleString('de-DE')+' Dreiecke je Stange';return STG}
// Geweih (beide Stangen) im Trophäen-Raum: x rechts, y oben, z vorne, Ursprung zwischen den Rosenstöcken
function geweih(){const G=new THREE.Group();
  for(const s of [1,-1]){const b=V3(...CFG.beam).normalize(),f0=V3(...CFG.fwd),f=f0.addScaledVector(b,-f0.dot(b)).normalize(),c=b.clone().cross(f).multiplyScalar(CFG.flipZ);
    const m=new THREE.Matrix4().makeBasis(b,f,c);const holder=new THREE.Group();const mesh=new THREE.Mesh(STG.g,STG.mat);mesh.castShadow=true;mesh.frustumCulled=false;mesh.raycast=()=>{};
    mesh.matrixAutoUpdate=false;mesh.matrix.copy(m).multiply(new THREE.Matrix4().makeScale(CFG.S,CFG.S,CFG.S));holder.add(mesh);holder.position.set(CFG.bh,0,0);
    const side=new THREE.Group();side.add(holder);if(s<0)side.scale.x=-1;G.add(side)}
  return G}
function brett(){const M=TRO.mats(),out=new THREE.Group(),S=TRO.shield('hirsch',0);out.add(S.g);S.g.position.set(0,-8,0);
  const inner=new THREE.Group();inner.add(geweih());const sk=new THREE.Mesh(TRO.skullLoft(CFG.bh,1,null,true),M.bone);inner.add(sk);inner.rotation.x=.95;inner.position.set(0,2,S.depth*1.35+6);out.add(inner);
  const pl=new THREE.Mesh(new THREE.BoxGeometry(9,2.2,.25),M.plate);pl.position.set(0,-37,S.depth*.4+.2);out.add(pl);return out}
// Hirsch-Modell wie im Spiel
function b64buf(t){const b=atob(t.trim()),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
let DEER=null;async function deer(){if(!DEER){const t=await fetch('models/deer.glb.b64.txt').then(r=>r.text());DEER=await new Promise((res,rej)=>new THREE.GLTFLoader().parse(b64buf(t),'',res,rej));DEER.scene.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))if(m.map){m.map.encoding=THREE.LinearEncoding;m.needsUpdate=true}})}
  const g=new THREE.Group(),s=1.1;g.scale.setScalar(s);const r=THREE.SkeletonUtils.clone(DEER.scene);r.scale.setScalar(.01);r.rotation.y=-Math.PI/2;g.add(r);let head=null;
  r.traverse(o=>{if(o.isBone&&/^Head/.test(o.name))head=o;if(o.isMesh){o.frustumCulled=false;if(o.isSkinnedMesh){o.material=o.material.clone();o.material.color.setRGB(1.22,.86,.66)}else o.visible=false}});
  if(DEER.animations.length){const mx=new THREE.AnimationMixer(r);mx.clipAction(DEER.animations[0]).play();mx.update(0)}
  const w=new THREE.Group();w.position.set(0,9,-10);w.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(1,0,0),V3(0,0,-1),V3(0,1,0)));w.scale.setScalar(1/s);w.add(geweih());head.add(w);g.updateMatrixWorld(true);return {g,head}}
async function show(){while(root.children.length)root.remove(root.children[0]);ground.visible=false;scene.background.set(0x1a1714);cam.fov=35;
  if(mode==='brett'){root.add(brett());orb.c.set(0,25,0);orb.dist=330;orb.pitch=.1}
  else{const A=await deer();root.add(A.g);ground.visible=true;scene.background.set(0x8fa3b0);const hp=A.head.getWorldPosition(V3(0,0,0));
    if(mode==='glas'){cam.fov=35/8;orb.c.set(0,hp.y*.75,0);orb.dist=80;orb.pitch=.02;orb.yaw=Math.PI/2}else{orb.c.copy(hp).add(V3(0,.4,0));orb.dist=3.6;orb.pitch=.12;orb.yaw=Math.PI*.36}}
  for(const [id,m] of [['mB','brett'],['mS','stueck'],['mG','glas']])$(id).className=mode===m?'on':'';updCam()}
function updCam(){const cp=Math.cos(orb.pitch);cam.position.set(orb.c.x+Math.sin(orb.yaw)*cp*orb.dist,orb.c.y+Math.sin(orb.pitch)*orb.dist,orb.c.z+Math.cos(orb.yaw)*cp*orb.dist);cam.lookAt(orb.c);cam.near=Math.max(.01,orb.dist/300);cam.far=orb.dist*60+100;
  cam.clearViewOffset();cam.updateProjectionMatrix()}
const P=new Map();let pinch=0;const el=renderer.domElement;
el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});orb.auto=false;$('cD').className=''});
el.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;if(P.size===1){orb.yaw-=(e.clientX-p.x)*.008;orb.pitch=Math.max(-1.2,Math.min(1.5,orb.pitch+(e.clientY-p.y)*.006))}p.x=e.clientX;p.y=e.clientY;
  if(P.size===2){const [a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)orb.dist*=pinch/d;pinch=d}updCam()});
const up=e=>{P.delete(e.pointerId);if(P.size<2)pinch=0};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
el.addEventListener('wheel',e=>{e.preventDefault();orb.dist*=Math.exp(e.deltaY*.001);updCam()},{passive:false});
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;updCam()});
$('mB').onclick=()=>{mode='brett';show()};$('mS').onclick=()=>{mode='stueck';show()};$('mG').onclick=()=>{mode='glas';show()};
$('cV').onclick=()=>{orb.yaw=0;orb.pitch=.1;updCam()};$('cSe').onclick=()=>{orb.yaw=Math.PI/2;orb.pitch=.08;updCam()};$('cO').onclick=()=>{orb.pitch=1.45;updCam()};$('cD').onclick=()=>{orb.auto=!orb.auto;$('cD').className=orb.auto?'on':''};
function loop(){requestAnimationFrame(loop);if(orb.auto){orb.yaw+=.006;updCam()}renderer.render(scene,cam)}
loadStange().then(()=>{$('load').style.display='none';show()}).catch(e=>{$('load').textContent='Fehler: '+e.message});loop();
window.HS={CFG,orb,updCam,show,set:m=>{mode=m;return show()}};
