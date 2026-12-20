// Gemeinsamer Start für die Prüfungen des Release 20.12.2026: neues Konto im Ersatz-Server, Anmeldung, Freie Jagd, Spiel bereit.
// Aufruf in anderen Skripten: const {W,start,neuesSpiel,stueck,schuss}=require('./basis.js')
const {W,neu,start,anmelden}=require('../release/h.js');
const KEY='sb_publishable_KDwdheN19oVQJZgmi7DruA_5FZvm8uE';
async function signup(mail){await fetch('http://localhost:8787/auth/v1/signup',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({email:mail,password:'geheim123'})})}
async function neuesSpiel(b,opt={}){
  const mail=opt.mail||('dez2_'+Date.now()%1000000+'@test.de');if(!opt.vorhanden)await signup(mail);
  const {ctx,pg}=await neu(b,opt);
  await pg.goto('http://localhost:8000/index.html?server=http://localhost:8787');await anmelden(pg,mail);
  if(!opt.vorhanden){await pg.until('document.getElementById("kNeu")&&document.getElementById("tlGate").classList.contains("on")&&/leer|erstellt/.test(document.getElementById("tlBox").innerText)',240);await pg.q('document.getElementById("kNeu").click()');
    await pg.until('document.getElementById("tlmFrei")',240);await pg.q('document.getElementById("tlmFrei").click()')}
  await pg.until('started&&SAVE.gateDone&&HS.ready&&typeof WK!=="undefined"&&GLBA.ready',600);await W(3000);
  await pg.q('(()=>{const n=document.getElementById("tlNewsOk");if(n&&document.getElementById("tlNews").classList.contains("on"))n.click()})()');await W(500);
  return {ctx,pg,mail};
}
// Stück der Art kk 60 m vor der Kamera aufstellen
const stueck=(pg,kk,d=60)=>pg.q(`(()=>{let a=makeAnimal('${kk}');a.g.userData.animal=a;scene.add(a.g);animals.push(a);
  for(const x of animals)if(x!==a&&x.g.position.y>-100)x.g.position.y-=500;
  const f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();const p=cam.position.clone().addScaledVector(f,${d});p.y=heightAt(p.x,p.z);
  a.g.position.copy(p);a.g.rotation.set(0,Math.atan2(f.x,f.z)+Math.PI/2,0);a.v=0;a.state='stand';a.wait=999;a.g.updateMatrixWorld(true);window._ta=a;return a.kk})()`);
const schuss=(pg,u=.22,v=.42)=>pg.q(`(()=>{const a=window._ta,fr=bodyFrame(a);const t=new THREE.Vector3(0,fr.yB+${v}*(fr.yT-fr.yB),fr.zf-${u}*(fr.zf-fr.zr));a.g.localToWorld(t);
  const dx=t.x-cam.position.x,dz=t.z-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(t.y-cam.position.y,Math.hypot(dx,dz));cam.lookAt(t);cam.updateMatrixWorld();cool=0;boltT=1;relT=-1;fire();return mag})()`);
module.exports={W,start,neuesSpiel,stueck,schuss,anmelden};
