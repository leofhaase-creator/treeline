// Nachbesserung 8: Aufbrechen – Organe nacheinander heraus und neben das Stück
const {W,spiel,draussen}=require('../update/u.js');
(async()=>{const {b,pg}=await spiel();try{await draussen(pg);await pg.q('tdSet(15*60,true)');
  await pg.q(`(()=>{for(const a of animals)scene.remove(a.g);animals.length=0;const f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();
    PL.onFoot=true;document.body.classList.add('walk');const p=cam.position.clone().addScaledVector(f,30);PL.x=p.x-f.x*3.2;PL.z=p.z-f.z*3.2;
    const a=makeAnimal('rehbock');a.g.userData.animal=a;scene.add(a.g);animals.push(a);p.y=heightAt(p.x,p.z);a.g.position.copy(p);a.g.rotation.y=Math.atan2(f.x,f.z)+Math.PI/2;
    a.state='stand';a.wait=999;knockDown(a,'fire');window._a=a;updatePirsch(.016);yaw=Math.atan2(f.x,f.z)+Math.PI;yaw=Math.atan2(-(p.x-PL.x),-(p.z-PL.z));pitch=-.55;return 1})()`);
  await W(2500);
  // Knopf in der Auswahl
  console.log('Optionen:',await pg.q(`wkOptionen(window._a,f=>f).map(o=>o.label).join(' | ')`));
  await pg.q('wkOptionen(window._a,f=>f)[0].fn()');await W(900);await pg.shot('n8_mitte');
  await pg.until('!WK.aufbrLauf',60);await W(1500);
  console.log('Danach:',await pg.q(`'aufgebrochen '+window._a.aufgebrochen+', Optionen: '+wkOptionen(window._a,f=>f).map(o=>o.label).join(' | ')+', Frische 6 Std. ungekühlt: ohne '+(1-wkLoss(0,360)).toFixed(2)+' / aufgebrochen '+wkFresh({erlegt:wkNow()-360,kuehl:null,aufg:true}).toFixed(2)`));
  await pg.shot('n8_aufbrechen');
}catch(e){console.log('FEHLER',e.message);await pg.shot('n8_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
