// Rauchtest: Freie Jagd 90 s mit echter Spielschleife (Kanzel), echter Schuss, dann Story-Modus-Start (Jagdschein)
const {W,spiel,draussen}=require('./u.js');
(async()=>{const {b,pg}=await spiel();try{await draussen(pg);
  await W(90000);
  console.log('Nach 90 s:',await pg.q('JSON.stringify({tiere:animals.length,lebend:wgLebend(),arten:[...new Set(animals.map(a=>a.kk))].join(","),imWaldErschienen:animals.filter(a=>a.home&&forestD(a.home.x,a.home.z)>.58).length})'));
  // echter Schuss auf einen Rehbock 70 m (wie release/spiel.js)
  await pg.q(`(()=>{let a=makeAnimal('rehbock');a.g.userData.animal=a;scene.add(a.g);animals.push(a);
    const f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();const p=cam.position.clone().addScaledVector(f,70);p.y=heightAt(p.x,p.z);
    a.g.position.copy(p);a.g.rotation.set(0,Math.atan2(f.x,f.z)+Math.PI/2,0);a.v=0;a.state='stand';a.wait=999;a.g.updateMatrixWorld(true);window._ta=a;return 1})()`);
  await pg.q("optWant='scope'");await W(2500);
  await pg.q(`(()=>{const a=window._ta,fr=bodyFrame(a);const t=new THREE.Vector3(0,fr.yB+.42*(fr.yT-fr.yB),fr.zf-.22*(fr.zf-fr.zr));a.g.localToWorld(t);
    const dx=t.x-cam.position.x,dz=t.z-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(t.y-cam.position.y,Math.hypot(dx,dz));cam.lookAt(t);cam.updateMatrixWorld();cool=0;boltT=1;relT=-1;fire();return mag})()`);
  await W(8000);console.log('Schuss:',await pg.q('window._ta.state+" "+JSON.stringify(report.slice(-1).map(r=>r.name+" "+r.how))'));
}catch(e){console.log('FEHLER',e.message);await pg.shot('u_fehler')}console.log('Fehler (Freie Jagd):',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close();
// Story-Modus: neuer Testspieler, Jagdschein startet
const {start,neu}=require('../release/h.js');const b2=await start();const {pg:p2}=await neu(b2);try{
  await p2.goto('http://localhost:8000/test-update/index.html');await p2.until('document.getElementById("tlmStory")',400);await W(800);
  await p2.q('document.getElementById("tlmStory").click()');await p2.until('started&&SAVE.gateDone&&typeof STUT!=="undefined"&&STUT.on&&HS.ready',400);await W(5000);
  console.log('Story:',await p2.q('JSON.stringify({tut:STUT.i,schritt:STUT_STEPS[STUT.i].id,knotenMagazine:!!TLPROG.byId("magazine"),sperre:JSON.stringify(TLPROG.sperre("magazine","lang"))})'));
}catch(e){console.log('FEHLER Story',e.message)}console.log('Fehler (Story):',p2.fehler().slice(0,8).join(' | ')||'keine');await b2.close()})();
