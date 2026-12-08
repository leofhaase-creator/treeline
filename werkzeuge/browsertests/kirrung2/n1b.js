const {W,spiel,draussen,sim}=require('../update/u.js');
(async()=>{const {b,pg}=await spiel();try{
 await pg.q('paused=false;if(LODGE.in&&typeof lodgeLeave==="function")lodgeLeave();ISLE.cur=0;ISLE.arrive=null;isleSetup();hsSeat&&hsSeat()');await W(3000);
 await pg.until('KIRRUNG.stelle&&WK.ext',90);await W(2500);
 const D=+(process.env.D||32);
 await pg.q(`(()=>{KIRRUNG.dist=${D};if(KIRRUNG.sync){}return 1})()`);
 // neu bauen an anderer Stelle
 await pg.q(`(()=>{isleG.children.slice().forEach(c=>{});return 1})()`);
 console.log(await pg.q(`(()=>{const st=KIRRUNG.stelle();const dy=cam.position.y-heightAt(st.x,st.z);return 'Augenhöhe über Kirrung '+dy.toFixed(1)+' m, Winkel '+(Math.atan2(dy,${D})*57.3).toFixed(1)+'°'})()`));
 await pg.q(`(()=>{KIRRUNG.apply(Object.assign(KIRRUNG.collect(),{trog:[{art:'reste',menge:3,bis:wkNow()+2000}]}));tdSet(17*60,true);for(const a of animals)scene.remove(a.g);animals.length=0;const st=KIRRUNG.stelle();
   for(const [k,dx,dz] of [['ricke',-3,-2],['rehbock',3,-2],['fuchs',-2,3],['bache',3,2]]){const a=makeAnimal(k);a.g.userData.animal=a;scene.add(a.g);animals.push(a);a.g.position.set(st.x+dx,heightAt(st.x+dx,st.z+dz),st.z+dz);a.state='graze';a.wait=999;a.v=0}return 1})()`);
 await sim(pg,20,false);
 await pg.q(`(()=>{const st=KIRRUNG.stelle(),dx=st.x-cam.position.x,dz=st.z-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(heightAt(st.x,st.z)+.4-cam.position.y,Math.hypot(dx,dz))*.6;return 1})()`);await W(3000);
 await pg.shot('n1b_kanzel_'+D);
 await pg.q("optWant='glass'");await W(2000);await pg.q(`(()=>{const st=KIRRUNG.stelle(),dx=st.x-cam.position.x,dz=st.z-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(heightAt(st.x,st.z)+.4-cam.position.y,Math.hypot(dx,dz));return 1})()`);await sim(pg,2,false);await W(2500);
 await pg.shot('n1b_glas_'+D);
}catch(e){console.log('FEHLER',e.message)}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
