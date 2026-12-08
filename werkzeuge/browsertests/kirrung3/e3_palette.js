// Abschluss 3: keine Palette an der Kirrung (Säcke stehen auf dem Boden), Palette nur am Schlachthaus; alter Stand mit Säcken auf der Ablage-Palette
const {W,spiel}=require('../update/u.js');
(async()=>{const {b,pg}=await spiel();try{
 await pg.q('paused=false;if(LODGE.in&&typeof lodgeLeave==="function")lodgeLeave();ISLE.cur=0;ISLE.arrive=null;isleSetup();hsSeat&&hsSeat()');await W(3000);
 await pg.until('KIRRUNG.stelle&&WK.ext',90);await W(2500);
 // alter Stand: 3 Säcke auf der alten Ablage-Palette (Höhe 0,145 / 0,295) + 2 auf der Palette am Schlachthaus
 console.log(await pg.q(`(()=>{const c=KIRRUNG.kw(-2.5,.5),t=wkNow(),L=KIRRUNG.lagerPlatz();const d=KIRRUNG.collect();
   d.ware=[{art:'mais',menge:1,kauf:t,bis:t+9000,x:c.x-.3,z:c.z,h:.145,ry:0},{art:'heu',menge:1,kauf:t,bis:t+9000,x:c.x+.3,z:c.z,h:.145,ry:0},{art:'mais',menge:1,kauf:t,bis:t+9000,x:c.x-.3,z:c.z,h:.295,ry:0},
     {art:'mais',menge:1,kauf:t,bis:t+9000,x:L.x,z:L.z,h:L.h,ry:0}];
   KIRRUNG.apply(d);KIRRUNG.sync();const c2=KIRRUNG.kw(-2.5,.5),L2={x:L.x,z:L.z};
   const an=KIRRUNG.ware.filter(w=>Math.hypot(w.x-c2.x,w.z-c2.z)<2),pal=KIRRUNG.ware.filter(w=>Math.hypot(w.x-L2.x,w.z-L2.z)<3);
   return 'an der Kirrung: '+an.length+' Säcke, Höhen '+an.map(w=>w.h).join('/')+' | am Schlachthaus: '+pal.length+' Sack, Höhe '+pal.map(w=>w.h).join('/')})()`));
 // Ablegen an der Kirrung mit Sack in der Hand
 console.log(await pg.q(`(()=>{const c=KIRRUNG.kw(-2.5,1.5);PL.x=c.x;PL.z=c.z;const t=wkNow();KIRRUNG.carry={id:'x1',art:'rueben',menge:1,kauf:t,bis:t+9000,ort:'trag'};KIRRUNG.ablegen();const w=KIRRUNG.ware[KIRRUNG.ware.length-1];return 'abgelegt: Höhe '+w.h+', Plätze an der Kirrung belegt '+KIRRUNG.ware.filter(x=>Math.hypot(x.x-c.x,x.z-c.z)<2.5).length})()`));
 // Paletten-Meshes zählen: Holzbretter-Gruppen in der Kirrungs-Gruppe vs. Lager
 console.log(await pg.q(`(()=>{const st=KIRRUNG.stelle();let n=0;isleG.traverse(o=>{if(o.isGroup&&o.children.length>=8&&o.children.every(c=>c.isMesh&&c.geometry&&c.geometry.type==='BoxGeometry')){const p=new THREE.Vector3();o.getWorldPosition(p);if(Math.hypot(p.x-st.x,p.z-st.z)<6)n++}});return 'Paletten im Umkreis 6 m der Kirrung: '+n})()`));
 console.log('Lager-Palette (Schlachthaus): Platz frei',await pg.q(`!!KIRRUNG.lagerPlatz()`));
 await pg.q(`(()=>{const st=KIRRUNG.stelle(),r=st.r;cam.position.set(st.x+r.x*-6+Math.sin(st.yaw)*4,heightAt(st.x,st.z)+2.2,st.z+r.z*-6+Math.cos(st.yaw)*4);const c=KIRRUNG.kw(-1,0),dx=c.x-cam.position.x,dz=c.z-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=-.3;PL.x=cam.position.x;PL.z=cam.position.z;return 1})()`);await W(3500);
 await pg.shot('e3_kirrung');
}catch(e){console.log('FEHLER',e.message);await pg.shot('e3_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
