'use strict';
// Ein einzelner Hirsch: Geweih aus dem Scan der Abwurfstange (test/hirsch_stange.bin, cm, Ursprung Rosenmitte, x = Stange, y = Sprossen, z = quer)
const $=id=>document.getElementById(id),V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.setSize(innerWidth,innerHeight);$('view').appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x1a1714);
const cam=new THREE.PerspectiveCamera(35,innerWidth/innerHeight,.5,20000);
scene.add(new THREE.HemisphereLight(0xfff1dc,0x3a2c20,.85));const key=new THREE.DirectionalLight(0xfff0d8,1.05);key.position.set(120,220,260);scene.add(key);const fill=new THREE.DirectionalLight(0xc8d8ff,.35);fill.position.set(-200,80,-120);scene.add(fill);
const ground=new THREE.Mesh(new THREE.CircleGeometry(4000,48),new THREE.MeshStandardMaterial({color:0x4b5a33,roughness:1}));ground.rotation.x=-Math.PI/2;ground.visible=false;scene.add(ground);
const root=new THREE.Group();scene.add(root);
const orb={yaw:.35,pitch:.12,dist:300,c:V3(0,20,0),auto:false};let mode='brett';
// Einstellungen der Stange (Lage am Schädel)
const CFG={S:1.55,bh:6.5,beam:[.3,.72,-.62],fwd:[.12,.25,1],flipZ:1,tint:1};
let STG=null,GEW=null,STUFE=4;
// Reihenfolge in der Datei: Spießer, Sechser, Achter, Zehner, Zwölfer, Vierzehner, Sechzehnender
const STUFEN=[{n:'Spießer',k:'Jährling',e:'eine Stange je Seite'},{n:'Sechser',k:'junger Hirsch',e:'Aug-, Mittelspross, Stangenende'},
  {n:'Achter',k:'mittelalter Hirsch',e:'Krone wird zur Gabel'},{n:'Zehner',k:'leicht schwächer',e:'Eisspross weg, Kronen bleiben'},
  {n:'ungerader Zwölfer',k:'Kronenhirsch, reif',e:'das echte Geweih'},{n:'Vierzehner',k:'stark',e:'Eisspross links, Kronenende rechts dazu'},
  {n:'Sechzehnender',k:'kapital',e:'je Seite ein Kronenende mehr'}];
const HELL=[1.22,1.13,1.07,1.03,1,.98,.96];
const GCFG={tilt:.35};
async function loadGeweih(){const [buf,tex]=await Promise.all([fetch('test/hirsch_stufen.bin').then(r=>{if(!r.ok)throw new Error('hirsch_stufen.bin');return r.arrayBuffer()}),new Promise((res,rej)=>new THREE.TextureLoader().load('test/hirsch_geweih.jpg',res,undefined,()=>rej(new Error('hirsch_geweih.jpg'))))]);
  const dv=new DataView(buf),nV=dv.getUint32(4,true),nT=dv.getUint32(8,true),nS=dv.getUint32(12,true);let o=16;
  const uu=new Uint16Array(buf,o,nV*2);o+=nV*4;const ix=new Uint16Array(buf,o,nT*3);o+=nT*6;const side=new Uint8Array(buf,o,nV);o+=nV;if(o%2)o++;
  const st=[];for(let k=0;k<nS;k++){const q=new Int16Array(buf,o,nV*3);o+=nV*6;const nn=new Int8Array(buf,o,nV*3);o+=nV*3;if(o%2)o++;st.push({q,nn})}
  const fb=new Float32Array(buf.slice(o,o+24));const bases=[V3(fb[0],fb[1],fb[2]),V3(fb[3],fb[4],fb[5])];
  const uv=new Float32Array(nV*2);for(let i=0;i<nV*2;i++)uv[i]=uu[i]/65535;
  tex.flipY=false;tex.anisotropy=4;tex.encoding=THREE.LinearEncoding;
  GEW={nV,nT,uv,ix:new Uint16Array(ix),side:new Uint8Array(side),st,bases,mat:new THREE.MeshStandardMaterial({map:tex,roughness:.6,metalness:0,side:THREE.DoubleSide})};
  $('tech').textContent=nT.toLocaleString('de-DE')+' Dreiecke, Textur 2048 px';return GEW}
// Geometrie einer Stufe; off[0]/off[1] = Lage der Rosenböden (Anzeige-Raum: X rechts, Y oben, Z zum Betrachter)
function geoStufe(k,off){const S=GEW.st[k],n=GEW.nV,pos=new Float32Array(n*3),nor=new Float32Array(n*3);
  for(let i=0;i<n;i++){const O=off[GEW.side[i]];pos[i*3]=S.q[i*3]/300+O.x;pos[i*3+1]=S.q[i*3+1]/300+O.y;pos[i*3+2]=S.q[i*3+2]/300+O.z;nor[i*3]=S.nn[i*3]/127;nor[i*3+1]=S.nn[i*3+1]/127;nor[i*3+2]=S.nn[i*3+2]/127}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('uv',new THREE.BufferAttribute(GEW.uv,2));g.setIndex(new THREE.BufferAttribute(GEW.ix,1));return g}
function matStufe(k){const m=GEW.mat.clone();m.color.setScalar(HELL[k]);return m}
function geweihAllein(){const m=new THREE.Mesh(geoStufe(STUFE,GEW.bases),matStufe(STUFE));m.frustumCulled=false;m.raycast=()=>{};return m}
// Am Kopf: Rosenböden genau auf die Rosenstöcke (oben auf dem Schädel), Trophäen-Raum → Anzeige-Raum
function geweihTier(ped){const g=new THREE.Group(),off=ped.map(p=>p.clone().applyAxisAngle(V3(1,0,0),Math.PI/2-GCFG.tilt));
  const m=new THREE.Mesh(geoStufe(STUFE,off),matStufe(STUFE));m.frustumCulled=false;m.raycast=()=>{};m.rotation.x=-Math.PI/2+GCFG.tilt;g.add(m);return g}
// Hirsch-Modell wie im Spiel
function b64buf(t){const b=atob(t.trim()),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
let DEER=null;async function deer(){if(!DEER){const t=await fetch('models/deer.glb.b64.txt').then(r=>r.text());DEER=await new Promise((res,rej)=>new THREE.GLTFLoader().parse(b64buf(t),'',res,rej));DEER.scene.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))if(m.map){m.map.encoding=THREE.LinearEncoding;m.needsUpdate=true}})}
  const g=new THREE.Group(),s=1.1;g.scale.setScalar(s);const r=THREE.SkeletonUtils.clone(DEER.scene);r.scale.setScalar(.01);r.rotation.y=-Math.PI/2;g.add(r);let head=null;
  r.traverse(o=>{if(o.isBone&&/^Head/.test(o.name))head=o;if(o.isMesh){o.frustumCulled=false;if(o.isSkinnedMesh){o.material=o.material.clone();o.material.color.setRGB(1.22,.86,.66)}else o.visible=false}});
  if(DEER.animations.length){const mx=new THREE.AnimationMixer(r);mx.clipAction(DEER.animations[0]).play();mx.update(0)}
  const ped=pedicles(r,head,s);
  const w=new THREE.Group();w.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(1,0,0),V3(0,0,-1),V3(0,1,0)));w.scale.setScalar(1/s);w.add(geweihTier(ped));head.add(w);g.updateMatrixWorld(true);return {g,head}}
// Oberseite des Schädels an den Rosenstöcken (Kopf-Raum), daraus Lage im Trophäen-Raum (cm): x quer, y oben, z vorne
let PED=null;
function pedicles(root,head,s){if(PED)return PED;root.updateMatrixWorld(true);let sk=null;root.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o});
  const inv=new THREE.Matrix4().copy(head.matrixWorld).invert(),p=V3(0,0,0),pa=sk.geometry.attributes.position,top=[1e9,1e9];
  for(let i=0;i<pa.count;i+=1){p.fromBufferAttribute(pa,i);sk.boneTransform(i,p);p.applyMatrix4(sk.matrixWorld).applyMatrix4(inv);
    for(let k=0;k<2;k++){const sx=k?1:-1;if(Math.abs(p.x-sx*4.2)<1.6&&p.y>5&&p.y<13&&p.z<top[k])top[k]=p.z}}
  // Kopf-Raum → Trophäen-Raum: x = X, y = −Z, z = Y (1 Einheit = s cm); Rosenstock 0,8 cm über der Haut
  PED=[0,1].map(k=>V3((k?1:-1)*4.2*s,(-top[k]+.8)*s,9*s));if(PED[0].x>0)PED.reverse();return PED}
async function show(){while(root.children.length)root.remove(root.children[0]);ground.visible=false;scene.background.set(0x1a1714);cam.fov=35;
  if(mode==='brett'){const m=geweihAllein();root.add(m);const bb=new THREE.Box3().setFromObject(m),c=bb.getCenter(V3(0,0,0)),sz=bb.getSize(V3(0,0,0));orb.c.copy(c);orb.dist=Math.max(sz.x,sz.y)*1.9+20;orb.pitch=.1}
  else{const A=await deer();root.add(A.g);ground.visible=true;scene.background.set(0x8fa3b0);const hp=A.head.getWorldPosition(V3(0,0,0));
    if(mode==='glas'){cam.fov=35/8;orb.c.set(0,hp.y*.75,0);orb.dist=80;orb.pitch=.02;orb.yaw=Math.PI/2}else{orb.c.copy(hp).add(V3(0,.4,0));orb.dist=3.6;orb.pitch=.12;orb.yaw=Math.PI*.36}}
  for(const [id,m] of [['mB','brett'],['mS','stueck'],['mG','glas']])$(id).className=mode===m?'on':'';updCam()}
function stufenUI(){const el=$('stufen');el.innerHTML='';STUFEN.map((t,i)=>[t,i]).reverse().forEach(([t,i])=>{const b=document.createElement('button');b.className='st'+(i===STUFE?' on':'');b.innerHTML='<b>'+t.n+'</b><span>'+t.k+' · '+t.e+'</span>';b.onclick=()=>{STUFE=i;stufenUI();show()};el.appendChild(b)})}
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
loadGeweih().then(()=>{stufenUI();$('load').style.display='none';show()}).catch(e=>{$('load').textContent='Fehler: '+e.message});loop();
window.HS={setStufe:i=>{STUFE=i;stufenUI();return show()},CFG,GCFG,orb,updCam,show,set:m=>{mode=m;return show()}};
