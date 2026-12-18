// Aufgabe 6: Fuchs läuft – Seitenansicht in Bildreihe, Fußwege
const {W,spiel,draussen}=require('../update/u.js');
(async()=>{const {b,pg}=await spiel(JSON.parse(process.env.VP||'{}'));try{await draussen(pg);
 const v=+(process.env.V||0.8);
 console.log(await pg.q(`(()=>{paused=true;for(const a of animals)scene.remove(a.g);animals.length=0;
   const a=makeAnimal('fuchs');a.g.userData.animal=a;scene.add(a.g);animals.push(a);window.FX=a;
   const c=cam.position,x=c.x+6,z=c.z+0;a.g.position.set(x,heightAt(x,z),z);a.g.rotation.y=Math.PI/2;
   return JSON.stringify({glb:!!a.glb,src:a.glb&&a.glb.src,acts:a.glb&&Object.keys(a.glb.acts||{}),legs:a.legs&&a.legs.length,gangAus:a.gangAus,s:a.s})})()`));
 console.log(await pg.q(`(()=>{const a=FX,V=${v},rows=[];
   for(let i=0;i<120;i++){const dt=.05;time+=dt;a.v=V;a.state='walk';a.g.position.x+=Math.sin(a.g.rotation.y)*V*dt;a.g.position.z+=Math.cos(a.g.rotation.y)*V*dt;
     a.g.position.y=heightAt(a.g.position.x,a.g.position.z);glbPose(a,dt);
     if(i%10===0){const N=a.gang;rows.push(i+': vr='+N.vr.toFixed(2)+' f='+N.f.toFixed(2)+' w='+N.w.toFixed(2)+' gA='+N.gA+' gB='+N.gB+' amp='+N.amp.toFixed(2)+' ang='+N.legs.map(l=>l.ang?l.ang.map(x=>x.toFixed(2)).join('/'):'-').join(' '))}}
   return rows.join('\\n')})()`));
}catch(e){console.log('FEHLER',e.message)}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
