// Aufgabe 2: Fernglas-Karte zeigt den Zustand nur als Wort, kein Nervositäts-Balken (iPad 1180×820 und Handy 844×390)
const {W,spiel,draussen}=require('../update/u.js');
(async()=>{for(const [w,h] of [[1180,820],[844,390]]){const {b,pg}=await spiel({w,h});try{await draussen(pg);
  await pg.q(`(()=>{for(const a of animals)scene.remove(a.g);animals.length=0;const a=makeAnimal('ricke');a.g.userData.animal=a;scene.add(a.g);animals.push(a);
    const f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();const p=cam.position.clone().addScaledVector(f,50);p.y=heightAt(p.x,p.z);a.g.position.copy(p);a.state='graze';a.wait=999;a.v=0;a.known=true;window._a=a;return 1})()`);
  await pg.q("optWant='glass'");await W(2500);
  const r=await pg.q(`(()=>{const a=window._a,out=[];const T=[['graze',0],['walk',0],['graze',.2],['stand',.45],['stand',.65],['alert',.9],['flee',1]];
    for(const [st,aw] of T){a.state=st;a.aware=aw;showCard(a);out.push(document.getElementById('cZust').textContent)}a.state='stand';a.wounded=true;showCard(a);out.push(document.getElementById('cZust').textContent);a.wounded=false;a.state='graze';a.aware=.65;showCard(a);
    return out.join(' · ')+' | Balken: '+(document.getElementById('cNerv')?'ja':'nein')})()`);
  console.log(w+'×'+h+':',r);if(w===844){await W(800);await pg.shot('k2_zustand_handy')}
}catch(e){console.log('FEHLER',e.message)}console.log('Fehler:',pg.fehler().slice(0,6).join(' | ')||'keine');await b.close()}})();
