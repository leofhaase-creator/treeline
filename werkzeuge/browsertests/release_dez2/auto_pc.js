// Autofahrt am PC: Carry besteigen und mit gedrückter Taste W fahren
const {W,start,neuesSpiel}=require('./basis.js');
(async()=>{const b=await start();const {pg}=await neuesSpiel(b,{w:1180,h:820});
 await pg.q('paused=false;if(LODGE.in&&typeof lodgeLeave==="function")lodgeLeave();ISLE.cur=0;ISLE.arrive="lodge";isleSetup()');await W(3000);
 await pg.until('ISLE.lodge&&WK.ext',120);
 await pg.q('(()=>{shopLoad();SH.vehicles=SH.vehicles||[];if(!SH.vehicles.includes("carry"))SH.vehicles.push("carry");shopSave();vehSync();const d=lodgeDoorWorld();PL.x=d.x+3;PL.z=d.z+1.5})()');await W(1500);
 await pg.q('if(!PC.on)pcOn(true);pcMenu(false);paused=false');await pg.until('FZ.by.carry&&FZ.by.carry.ready',200);console.log('vorher gesessen?',await pg.q('!!FZ.driving'));await pg.q('(()=>{paused=false;const f=FZ.by.carry;const k=ISLE.kanz[0],dx=k.cl.x-k.x,dz=k.cl.z-k.z,L=Math.hypot(dx,dz);f.x=k.x-dx/L*60;f.z=k.z-dz/L*60;f.h=Math.atan2(-dx,-dz);f.y=heightAt(f.x,f.z);vehPose(1,f);vehMount(f);f.v=6;fzKamera("innen");window.__auto=setInterval(()=>{const want=Math.atan2(-(k.cl.x-f.x),-(k.cl.z-f.z));let d=want-f.h;d=Math.atan2(Math.sin(d),Math.cos(d));QIN.wheelTouch=1;QIN.wheel=clamp(-d*3,-2.4,2.4);if(window.__gas)QIN.gas=1},50)})()');await W(1000);console.log('nach Mount:',await pg.q('!!FZ.driving+" "+FZ.by.carry.ready'));
 const p0=await pg.q('FZ.by.carry.x+","+FZ.by.carry.z');if(process.env.GAS)await pg.q('window.__gas=1');console.log('vor W:',await pg.q('!!FZ.driving'));await pg.q('keys.w=true;QIN.gas=0');await W(300);console.log('0,3 s nach W:',await pg.q('!!FZ.driving+" v="+FZ.by.carry.v'));await W(2200);console.log('Taste W:',await pg.q('JSON.stringify({kw:keys.w,menu:PC.menu,paused,pc:PC.on,mount:!!(typeof FZ!=="undefined"&&FZ.cur),gas:QIN.gas})'));await W(6500);
 const p1=await pg.q('FZ.by.carry.x+","+FZ.by.carry.z+" v="+FZ.by.carry.v.toFixed(1)');console.log('Carry mit Taste W:',p0.split(',').map(x=>(+x).toFixed(0)).join(','),'→',p1);
 await pg.screenshot({path:'/var/tmp/tlpg/bilder/echt_pc_10_auto.png'});
 console.log('Fehler:',pg.fehler().join(' | ')||'keine');await b.close()})().catch(e=>{console.log('ABBRUCH',e.message);process.exit(1)});
