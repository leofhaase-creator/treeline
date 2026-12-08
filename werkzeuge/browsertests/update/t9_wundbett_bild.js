// Aufgabe 9: Bild – Stück liegt im Wundbett (niedergetan, Mulde, Schweiß)
const {W,spiel,draussen}=require('./u.js');
(async()=>{const {b,pg}=await spiel();try{await draussen(pg);
  await pg.q(`(()=>{for(const a of animals)scene.remove(a.g);animals.length=0;
    const f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();const p0=cam.position.clone().addScaledVector(f,60);
    PL.onFoot=true;PL.x=p0.x;PL.z=p0.z;document.body.classList.add('walk');updatePirsch(.016);
    const a=makeAnimal('rehbock');a.g.userData.animal=a;scene.add(a.g);animals.push(a);const p=p0.clone().addScaledVector(f,3.2);p.y=heightAt(p.x,p.z);a.g.position.copy(p);a.g.rotation.y=Math.atan2(f.x,f.z)+Math.PI/2;
    a.wounded=true;a.hpFloor=60;a.health=70;a.state='stand';nsuNieder(a);a.nsAuf=null;a.aware=0;window._a=a;
    yaw=Math.atan2(-f.x,-f.z);pitch=-.45;return 1})()`);await W(4000);await pg.q('window._a.aware=0');
  await pg.shot('u9_wundbett');
  
}catch(e){console.log('FEHLER',e.message)}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
