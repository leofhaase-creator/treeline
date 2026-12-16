// Ergänzung zu basis.js: nach draußen gehen, Stücke gezielt aufstellen, Nahbild aus dem Spiel-Renderer
const {W,neu,start,spiel}=require('./basis.js');const fs=require('fs');
async function draussen(pg){await pg.q('paused=false;if(LODGE.in&&typeof lodgeLeave==="function")lodgeLeave();ISLE.cur=1;ISLE.arrive=null;isleSetup();hsSeat&&hsSeat()');await W(3000)}
// Im Browser: stell(kk, opt) baut ein Stück vor der Kamera. opt: {x (Abstand seitlich), st, seed, kg, jahre, staerke, rbseed}
const HELFER=`(()=>{
window.TS={};
TS.leeren=()=>{for(const a of animals){scene.remove(a.g)}animals.length=0};
TS.stell=(kk,o)=>{o=o||{};const p=cam.position.clone(),f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();const s=new THREE.Vector3(-f.z,0,f.x);
  if(kk==='hirsch'&&o.st!=null)HT.next={st:o.st,seed:o.seed||12345,kg:o.kg==null?.5:o.kg,alt:!!o.alt};
  if(kk==='rehbock'&&o.jahre!=null)RSC.next={seed:o.seed||12345,jahre:o.jahre,staerke:o.staerke==null?.5:o.staerke};
  HT.sofort=true;let a;try{a=makeAnimal(kk)}finally{HT.next=null;RSC.next=null;HT.sofort=false}
  const c0=p.clone().addScaledVector(f,o.d||6).addScaledVector(s,o.x||0);a.g.position.set(c0.x,heightAt(c0.x,c0.z),c0.z);a.g.rotation.y=Math.atan2(s.x,s.z)+(o.ry||0);a.state='stand';a.wait=999;a.v=0;scene.add(a.g);animals.push(a);return a};
TS.takt=n=>{for(let i=0;i<(n||20);i++){time+=.05;updateAnimals(.05);glbUpdateAll(.05)}};
// Nahbild: Kamera auf den Kopf (Welt) vom Winkel yaw/pitch/dist, Bild als jpg-Datei
TS.bild=(a,o)=>{o=o||{};a.g.updateMatrixWorld(true);const h=a.glb.head.getWorldPosition(new THREE.Vector3()),c=new THREE.PerspectiveCamera(o.fov||30,(o.w||innerWidth)/(o.h||innerHeight),.02,200);
  const yaw=a.g.rotation.y+(o.yaw||0),d=(o.dist||1.6)*a.s/.62,t=h.clone();t.y+=(o.dy||.05)*a.s/.62;
  c.position.set(t.x+Math.sin(yaw)*Math.cos(o.pitch||.15)*d,t.y+Math.sin(o.pitch||.15)*d,t.z+Math.cos(yaw)*Math.cos(o.pitch||.15)*d);c.lookAt(t);renderer.render(scene,c);return renderer.domElement.toDataURL('image/jpeg',.85)};
return 1})()`;
async function helfer(pg){await pg.q(HELFER)}
const speichern=(img,name)=>fs.writeFileSync((process.env.BILDER||'/var/tmp/tlpg/bilder/')+name+'.jpg',Buffer.from(img.split(',')[1],'base64'));
module.exports={W,neu,start,spiel,draussen,helfer,speichern};
