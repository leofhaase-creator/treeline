// Fuchs in Seitenansicht (Ausschnitt um den Fuchs): Bilder in Phasen bei Schritt/Trab/Flucht (V=Tempo, Komma-getrennt)
const {W,spiel,lodge}=require('../fahrzeuge/f.js');
(async()=>{const {b,pg}=await spiel(JSON.parse(process.env.VP||'{}'));try{await lodge(pg,[]);
 const tempi=(process.env.V||'0.8,2.2,7').split(',').map(Number),dist=+(process.env.D||2.2);
 await pg.q(`(()=>{for(const a of animals)scene.remove(a.g);animals.length=0;
   const a=makeAnimal('fuchs');a.g.userData.animal=a;scene.add(a.g);animals.push(a);window.FX=a;paused=true;window.__vm=rifle.visible;rifle.visible=false;
   const lp=updateViewmodel;window.updateViewmodel=function(){lp.apply(this,arguments);rifle.visible=false}})()`);
 for(const V of tempi){
  await pg.q(`(()=>{const a=FX;const d=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
    const side=new THREE.Vector3(-d.z,0,d.x);window.FD=side;
    a.g.position.set(PL.x+d.x*${dist},0,PL.z+d.z*${dist});a.g.position.y=heightAt(a.g.position.x,a.g.position.z);
    a.g.rotation.y=Math.atan2(side.x,side.z);a.state='walk';a.gang=null;
    for(let i=0;i<60;i++){a.v=${V};const dt=.05;time+=dt;glbPose(a,dt)}})()`);
  for(let k=0;k<4;k++){
   const box=await pg.q(`(()=>{const a=FX,V=${V};for(let i=0;i<${k===0?1:3};i++){const dt=.05;time+=dt;a.v=V;glbPose(a,dt)}
     pitch=Math.atan2(a.g.position.y+.25-cam.position.y,${dist});
     cam.updateMatrixWorld();const p=a.g.position.clone().add(new THREE.Vector3(0,.25,0)).project(cam);return [(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]})()`);
   await W(1200);
   const cx=Math.max(160,Math.min(1180-160,box[0])),cy=Math.max(110,Math.min(820-110,box[1]));
   await pg.screenshot({path:'/var/tmp/tlpg/bilder/fuchs_v'+V+'_'+k+'.png',clip:{x:cx-160,y:cy-110,width:320,height:220}})}
 }
}catch(e){console.log('FEHLER',e.message)}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
