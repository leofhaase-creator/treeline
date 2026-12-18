// Fuchs von der Seite, sauberer Boden (Gras aus), Bildreihe über einen Schritt-Zyklus: V=Tempo (m/s), N=Bilder
const {W,spiel,draussen}=require('../update/u.js');const fs=require('fs');
(async()=>{const {b,pg}=await spiel({w:900,h:600,...JSON.parse(process.env.VP||'{}')});try{await draussen(pg);
 const V=+(process.env.V||.8),N=+(process.env.N||8),tag=process.env.TAG||'';
 await pg.q(`(()=>{paused=true;for(const a of animals)scene.remove(a.g);animals.length=0;const a=makeAnimal('fuchs');a.g.userData.animal=a;scene.add(a.g);animals.push(a);window.FX=a;
   const c=cam.position;const x=c.x+20,z=c.z;a.g.position.set(x,heightAt(x,z),z);a.g.rotation.y=Math.PI/2;a.state='walk';
   for(let i=0;i<80;i++){time+=.05;a.v=${V};a.g.position.x+=${V}*.05;a.g.position.y=heightAt(a.g.position.x,a.g.position.z);glbPose(a,.05)}})()`);
 const T=await pg.q(`FX.gang?(1/FX.gang.f):1`);const per=+T;console.log('Takt: ein Zyklus = '+per.toFixed(2)+' s, f='+await pg.q('FX.gang.f.toFixed(2)')+', Gangart '+await pg.q('FX.gang.gA+">"+FX.gang.gB'));
 for(let k=0;k<N;k++){
  const url=await pg.q(`(()=>{const a=FX,dt=.05,steps=Math.max(1,Math.round(${per}/${N}/dt));for(let i=0;i<steps;i++){time+=dt;a.v=${V};a.g.position.x+=${V}*dt;a.g.position.y=heightAt(a.g.position.x,a.g.position.z);glbPose(a,dt)}
    for(const t of ISF.types)for(const im of t.ims)im.count=0;
    const c=new THREE.PerspectiveCamera(28,innerWidth/innerHeight,.05,200),p=a.g.position;c.position.set(p.x-.05,p.y+.28,p.z+2.6);c.lookAt(p.x-.05,p.y+.2,p.z);renderer.render(scene,c);return renderer.domElement.toDataURL('image/jpeg',.85)})()`);
  fs.writeFileSync('/var/tmp/tlpg/bilder/fr_'+tag+k+'.jpg',Buffer.from(url.split(',')[1],'base64'));
 }
 console.log(await pg.q(`FX.gang.legs.map(l=>l.ang?l.ang.map(x=>x.toFixed(2)).join('/'):'-').join(' ')`));
}catch(e){console.log('FEHLER',e.message)}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
