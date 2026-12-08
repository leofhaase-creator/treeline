// Aufgabe 4 + 5: Rudel mit Schmaltier, führendes Alttier, Jungtier vor Muttertier
const {W,spiel,draussen}=require('./u.js');
(async()=>{const {b,pg}=await spiel();try{await draussen(pg);
  // Rudel vor die Kanzel stellen (90 m), alles andere weg
  console.log(await pg.q(`(()=>{for(const a of animals)scene.remove(a.g);animals.length=0;
    const L=spawnGroup(['alttier','kalb','alttier','kalb','schmaltier','schmaltier']);const g=animals.filter(a=>a===L||a.leader===L);
    const f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();const c=cam.position.clone().addScaledVector(f,90);
    const ry=Math.atan2(f.x,f.z)+Math.PI/2;
    g.forEach((a,i)=>{const o=a.off?a.off.clone().applyAxisAngle(UP,ry):new THREE.Vector3();a.g.position.set(c.x+o.x,0,c.z+o.z);a.g.position.y=heightAt(a.g.position.x,a.g.position.z);a.g.rotation.y=ry;a.state='graze';a.wait=999;a.known=true;a.target=a.g.position.clone()});
    window._g=g;yaw=Math.atan2(-f.x,-f.z);return g.map(a=>a.kk+(a.mutter?'→'+g.indexOf(a.mutter):'')+' s='+a.g.scale.x.toFixed(2)).join(' | ')})()`));
  const frei=()=>pg.q(`window._g.map(a=>a.kk+':'+(a.k.free(a)?'frei':'NICHT')).join(' ')`);
  console.log('Frei vorher:',await frei());
  // Glas auf das Schmaltier
  await pg.q("optWant='glass'");await pg.until('glassOn()',60);
  const ziel=i=>pg.q(`(()=>{const a=window._g[${i}];const t=a.g.position.clone();t.y+=a.t.leg*a.s+.2;const dx=t.x-cam.position.x,dz=t.z-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(t.y-cam.position.y,Math.hypot(dx,dz));return 1})()`);
  await ziel(4);await W(4000);
  console.log('Karte Schmaltier:',await pg.q('JSON.stringify([cName.textContent,cInfo.textContent,cFree.textContent,(document.getElementById("cZust")||{}).textContent])'));
  await pg.shot('u4_rudel_schmaltier');
  // Kalb des ersten Alttiers erlegen → Alttier 0 frei, Alttier 2 weiter führend
  await pg.q('(()=>{const k=window._g[1];hpDown(k);knockDown(k,"fold")})()');await W(500);
  console.log('Nach Kalb 1:',await frei());
  // Alttier 2 (führend) beschießen → Fehlabschuss in der Strecke
  await pg.q('(()=>{const a=window._g[2];a.fuehrend=null;hitAnimal.length;a.fuehrend=wgFuehrend(a);hpDown(a);knockDown(a,"fold");bagIt(a,"Test",a.k.pts)})()');
  await pg.q('(()=>{const a=window._g[4];hpDown(a);knockDown(a,"fold");bagIt(a,"Test",a.k.pts)})()');
  console.log('Strecke:',await pg.q('JSON.stringify(report.slice(-2).map(r=>({n:r.name,p:r.p,usd:r.usd,fehl:r.bad})))'));
}catch(e){console.log('FEHLER',e.message);await pg.shot('u_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
