// Gemeinsamer Start für die Prüfungen „Wild & Trophäen“: Testordner (Gast, kein Server), Freie Jagd.
// Vorher: bash prep.sh && (cd /tmp/play && python3 -m http.server 8000 &)
const {W,neu,start}=require('../release/h.js');
const fs=require('fs');
const DIR=process.env.BILDER||'/var/tmp/tlpg/bilder/';
async function spiel(b,opt={}){const {ctx,pg}=await neu(b,opt);
  await pg.goto('http://localhost:8000/test/index.html');
  await pg.until('document.getElementById("tlmFrei")||(typeof started!=="undefined"&&started)',400);
  if(await pg.q('!!document.getElementById("tlmFrei")'))await pg.q('document.getElementById("tlmFrei").click()');
  await pg.until('typeof started!=="undefined"&&started&&SAVE.gateDone',400);await W(2500);return {ctx,pg}}
async function draussen(pg){await pg.q('paused=false;if(LODGE.in&&typeof lodgeLeave==="function")lodgeLeave();ISLE.cur=1;ISLE.arrive=null;isleSetup();hsSeat&&hsSeat()');await W(3000)}
const speichern=(img,name)=>fs.writeFileSync(DIR+name+'.jpg',Buffer.from(img.split(',')[1],'base64'));
// Bild aus dem Spiel-Renderer von einer Kamera (Position p, Ziel t, fov) in der Lodge
const LODGEBILD=(p,t,fov)=>`(()=>{const I=LODGE.int,c=new THREE.PerspectiveCamera(${fov||40},innerWidth/innerHeight,.05,50);const p=new THREE.Vector3(${p}),t=new THREE.Vector3(${t});I.updateMatrixWorld(true);I.localToWorld(p);I.localToWorld(t);c.position.copy(p);c.lookAt(t);renderer.render(scene,c);return renderer.domElement.toDataURL('image/jpeg',.88)})()`;
module.exports={W,neu,start,spiel,draussen,speichern,LODGEBILD,DIR};
