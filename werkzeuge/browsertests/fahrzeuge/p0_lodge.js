// Erkundung: Platz vor der Lodge (Parkplätze für Quad, Carry, Truck)
const {W,spiel}=require('../update/u.js');
(async()=>{const {b,pg}=await spiel();try{
 await pg.q('paused=false;if(LODGE.in&&typeof lodgeLeave==="function")lodgeLeave();ISLE.cur=0;ISLE.arrive=null;isleSetup()');await W(3000);
 await pg.until('ISLE.lodge&&WK.ext',90);await W(1500);
 console.log(await pg.q(`(()=>{const d=lodgeDoorWorld();return JSON.stringify({d,lodge:ISLE.lodge&&{x:ISLE.lodge.x,z:ISLE.lodge.z,ry:ISLE.lodge.ry},wk:{X:WK.X,Z:WK.Z}})})()`));
 // Raster um die Tür: belegt?
 console.log(await pg.q(`(()=>{const d=lodgeDoorWorld();let s='';for(let dz=-6;dz<=16;dz+=1){let r=(dz+'').padStart(3)+' ';for(let dx=-8;dx<=14;dx+=1){const x=d.x+dx,z=d.z+dz;const b=vehBlocked(x,z)||(vehTree(x,z)?'T':null)||(typeof wkFootW==='function'&&wkFootW(x,z,.3)?'W':null);r+=b?(b[0]):'.'}s+=r+'\\n'}return s})()`));
 await pg.q(`(()=>{const d=lodgeDoorWorld();cam.position.set(d.x+3,heightAt(d.x,d.z)+28,d.z+5);cam.lookAt(d.x+3,heightAt(d.x,d.z),d.z+5);PL.x=d.x;PL.z=d.z;paused=true;renderer.render(scene,cam)})()`);
 await pg.shot('p0_lodge');
}catch(e){console.log('FEHLER',e.message);await pg.shot('p0_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
