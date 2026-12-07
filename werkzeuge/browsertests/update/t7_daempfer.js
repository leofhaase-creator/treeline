// Aufgabe 6 + 7: Zustand (entspannt/aufmerksam/flüchtig) und Schalldämpfer (kurze Flucht ~50 m, dann sichern)
const {W,spiel,draussen}=require('./u.js');
(async()=>{const {b,pg}=await spiel();try{await draussen(pg);
  const rudel=`(()=>{for(const a of animals)scene.remove(a.g);animals.length=0;
    const L=spawnGroup(['ricke','kitz','schmalreh']);const g=animals.filter(a=>a===L||a.leader===L);
    const f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();const c=cam.position.clone().addScaledVector(f,80);const ry=Math.atan2(f.x,f.z)+Math.PI/2;
    g.forEach(a=>{const o=a.off?a.off.clone().applyAxisAngle(UP,ry):new THREE.Vector3();a.g.position.set(c.x+o.x,heightAt(c.x+o.x,c.z+o.z),c.z+o.z);a.g.rotation.y=ry;a.state='graze';a.wait=999;a.aware=0;a.target=a.g.position.clone()});
    window._g=g;window._p0=g.map(a=>a.g.position.clone());yaw=Math.atan2(-f.x,-f.z);pitch=.5;return g.length})()`;
  const lauf=`(()=>{const out=[];paused=true;for(let i=0;i<700;i++){time+=.05;updateAnimals(.05);if(i%100===99)out.push(window._g.map((a,j)=>Math.round(a.g.position.distanceTo(window._p0[j]))+'m/'+a.state+'/'+wgZustand(a)).join(' '))}paused=false;return out.join('\\n')})()`;
  const schuss='(()=>{cool=0;boltT=1;relT=-1;mag=Math.max(mag,1);fire();return shots.length})()';
  console.log('Zustand vorher:',await pg.q(rudel+'&&window._g.map(wgZustand).join(",")'));
  // Mit Dämpfer
  await pg.q("shopFit().supp='k45'");console.log('Dämpfer:',await pg.q('curSupp()&&curSupp().name'));
  await pg.q(rudel);await pg.q(schuss);console.log('MIT Dämpfer (alle 5 s):\n'+await pg.q(lauf));
  await pg.q("optWant='glass'");await pg.until('glassOn()',60);
  await pg.q(`(()=>{const a=window._g[0],t=a.g.position.clone();t.y+=.6;const dx=t.x-cam.position.x,dz=t.z-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(t.y-cam.position.y,Math.hypot(dx,dz));a.known=true;return 1})()`);await W(3500);
  console.log('Karte:',await pg.q('JSON.stringify([cName.textContent,(document.getElementById("cZust")||{}).textContent])'));
  await pg.shot('u7_daempfer_sichert');
  await pg.q("optWant=null");await W(1500);
  // Ohne Dämpfer
  await pg.q("shopFit().supp=null");await pg.q(rudel);await pg.q(schuss);console.log('OHNE Dämpfer (alle 5 s):\n'+await pg.q(lauf));
}catch(e){console.log('FEHLER',e.message);await pg.shot('u_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
