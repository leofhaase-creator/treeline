// Aufgabe 5: Neustart → alle Fahrzeuge (auch das Quad) wieder an der Lodge, nebeneinander ohne Überlappung; Ladung bleibt auf ihrem Fahrzeug
const {W,spiel,lodge}=require('./f.js');
const {neu}=require('../release/h.js');
(async()=>{const {b,pg}=await spiel();try{
 await lodge(pg);await pg.until('GLBA.ready&&typeof KIRRUNG!=="undefined"',120);
 console.log('vorher:',await pg.q(`(()=>{const L=[[40,60],[-30,80],[70,-20]];FZ.list.forEach((f,i)=>{f.x=L[i][0];f.z=L[i][1];f.h=1;vehPose(1,f)});
   KIRRUNG.ware.length=0;KIRRUNG.bestellen('mais');KIRRUNG.sync();const w=KIRRUNG.ware[0];const t=FZ.by.truck;PL.x=t.x+1.5;PL.z=t.z;KIRRUNG.aufsQuad(w,false);
   saveNow('test',true);return FZ.list.map(f=>f.id+' '+f.x.toFixed(0)+','+f.z.toFixed(0)).join(' · ')+' | Futter auf: '+KIRRUNG.ql.map(i=>i.fz).join(',')})()`));
 await W(1500);
 // Neustart: Seite neu laden (gleicher Speicher), wieder Freie Jagd
 await pg.reload();await pg.until('document.getElementById("tlmFrei")||(typeof started!=="undefined"&&started)',400);await W(800);
 await pg.q('(()=>{const f=document.getElementById("tlmFrei");f&&f.click();setTimeout(()=>{const d=document.getElementById("tlmDo");d&&d.click()},300)})()');
 await pg.until('started&&SAVE.gateDone&&HS.ready&&GLBA.ready',400);await W(2000);
 await lodge(pg,[]);await pg.until('FZ.list.every(f=>f.ready)',240);await W(1500);
 console.log('nach Neustart:',await pg.q(`(()=>{const o=FZ.list.map(f=>{const p=fzParkSpot(f.id);return f.id+(Math.hypot(f.x-p.x,f.z-p.z)<.05&&Math.abs(f.h-p.h)<.01?' an der Lodge':' NICHT an der Lodge ('+f.x.toFixed(1)+','+f.z.toFixed(1)+')')});
   const L=FZ.list;let ov=[];for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){if(new THREE.Box3().setFromObject(L[i].g).intersectsBox(new THREE.Box3().setFromObject(L[j].g)))ov.push(L[i].id+'/'+L[j].id)}
   return o.join(' · ')+' | Überlappung: '+(ov.join(',')||'keine')+' | Futter auf: '+KIRRUNG.ql.map(i=>i.fz+' '+KIRRUNG.itName(i)).join(',')+' sichtbar: '+(FZ.by.truck.lg&&FZ.by.truck.lg.futter?FZ.by.truck.lg.futter.children.length:0)})()`));
 await pg.q(`(()=>{const f=FZ.by.truck;vehMount(f);fzKamera('aussen');yaw=f.h+3.6;pitch=-.38})()`);await W(1800);await pg.shot('t5_lodge');
}catch(e){console.log('FEHLER',e.message);await pg.shot('t5_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
