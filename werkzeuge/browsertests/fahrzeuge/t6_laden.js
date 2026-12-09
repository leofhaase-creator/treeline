// Aufgabe 6: Ein-/Aussteigen per Knopf und E; Auf-/Abladen gemischt (Wild, Futtersäcke, Bütt) auf Carry (5 Plätze) und Truck (3 Plätze), sichtbar auf der Ladefläche
const {W,spiel,lodge,aussen}=require('./f.js');
const VP=JSON.parse(process.env.VP||'{}'),TAG=process.env.TAG||'';
(async()=>{const {b,pg}=await spiel(VP);try{
 await lodge(pg);await pg.until('GLBA.ready&&typeof KIRRUNG!=="undefined"&&KIRRUNG.stelle',120);
 // Einsteigen per Knopf (act) und per E, Aussteigen per E
 console.log(await pg.q(`(()=>{paused=false;const f=FZ.by.carry,o=[];PL.x=f.x+Math.sin(f.h)*(f.t.hl+.9);PL.z=f.z+Math.cos(f.h)*(f.t.hl+.9);updateInteract();o.push('Knopf: '+(actTarget&&actTarget.label));
   document.getElementById('act').style.display==='grid'&&doAct();o.push('nach Knopf: fährt '+(FZ.driving&&FZ.driving.id));
   document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'e',bubbles:true}));o.push('nach E: fährt '+(FZ.driving?FZ.driving.id:'nichts')+', Spieler '+PL.x.toFixed(1)+','+PL.z.toFixed(1));
   const t=FZ.by.truck;PL.x=t.x+t.t.hw+1;PL.z=t.z;updateInteract();o.push('Truck-Knopf: '+(actTarget&&actTarget.label));o.push('Zustand: started '+started+' ended '+ended+' menu '+PC.menu+' act '+getComputedStyle(document.getElementById('act')).display);document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'e',bubbles:true}));o.push('nach E: fährt '+(FZ.driving&&FZ.driving.id));
   document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'e',bubbles:true}));o.push('nach E: fährt '+(FZ.driving?FZ.driving.id:'nichts'));return o.join(' | ')})()`));
 // Wild: 6 Stücke neben den Carry legen und aufladen → 5 passen, das 6. nicht
 const wild=(id,kk,n)=>pg.q(`(()=>{const f=FZ.by['${id}'],o=[];const B=['hirsch','keiler','rehbock','bache','alttier','ricke'];
   for(let i=0;i<${n};i++){const kk=${JSON.stringify(kk)}||B[i%B.length],x=f.x+Math.cos(f.h)*(f.t.hw+1.2),z=f.z-Math.sin(f.h)*(f.t.hw+1.2);PL.x=x+.8;PL.z=z;
     const it={id:'t'+i+Math.random(),kk,name:kk,kg:kk==='hirsch'?120:kk==='keiler'?90:kk==='alttier'?80:kk==='bache'?60:20,s:GLB_VAR[kk].s,ort:'feld',x,z,ry:0,cuts:{},musLoss:{},erlegt:wkNow(),abzug:0};WK.items.push(it);
     const a=wkSpawnField(it);const L=wkOptionen(a,fn=>fn).map(l=>l.label+(l.off?' ('+l.sub+')':''));const lade=L.find(l=>/laden/i.test(l)&&!/\\(/.test(l));
     if(lade)wkPickup(a,'quad');o.push(kk+': '+(lade||L.slice(0,2).join(' / ')))}
   return o.join(' · ')})()`);
 console.log('Carry Wild:',await wild('carry',null,4));
 // Futter: 2 Mais + 1 Bütt an der Palette bestellen und auf den Carry laden (Carry steht dafür an der Palette)
 console.log('Carry Futter:',await pg.q(`(()=>{const f=FZ.by.carry,o=[];KIRRUNG.ware.length=0;KIRRUNG.bestellen('mais');KIRRUNG.bestellen('rueben');KIRRUNG.bestellen('reste');KIRRUNG.sync();
   for(const w of KIRRUNG.ware.slice()){const sv={x:f.x,z:f.z};PL.x=f.x+1.2;PL.z=f.z;const r=KIRRUNG.quadPasst(w);o.push(KIRRUNG.itName(w)+': '+(r||'passt'));if(!r)KIRRUNG.aufsQuad(w,false)}
   const B=fzBelegung(f);o.push('belegt '+B.used+'/5 Plätze, halber Platz frei: '+B.half);KIRRUNG.sync();
   o.push('auf der Ladefläche sichtbar: Wild '+(f.lg.wild?f.lg.wild.children.length:0)+', Futter '+(f.lg.futter?f.lg.futter.children.length:0));return o.join(' · ')})()`));
 console.log('Carry voll? noch 1 Stück:',await wild('carry','rehbock',1));
 console.log('Truck Wild:',await wild('truck',null,4));
 console.log('Lasten:',await pg.q(`FZ.list.map(f=>f.id+' '+fzLoadKg(f).toFixed(0)+' kg').join(' · ')`));
 await aussen(pg,'carry',2.4,-.45);await pg.q('vehDismount()');await W(300);
 await pg.q(`(()=>{const f=FZ.by.carry;vehMount(f);fzKamera('aussen');yaw=f.h+2.5;pitch=-.5})()`);await W(1800);await pg.shot('t6_ladung'+TAG);
 // Abladen am Schlachthaus (Carry hinfahren) und Kirrung füllen (Truck mit Futter)
 console.log('Abladen:',await pg.q(`(()=>{vehDismount();paused=false;const o=[],d=wkDoorW(),f=FZ.by.carry,q=FZ.by.quad;q.x=d.x+2;q.z=d.z+2;vehPose(1,q);f.x=d.x+6;f.z=d.z+5;vehPose(1,f);PL.x=d.x;PL.z=d.z+.4;WK.hooks=[null,null,null,null];actTarget=null;updateInteract();o.push('Knopf am Schlachthaus: '+(actTarget&&actTarget.label));
   if(actTarget&&actTarget.k==='wk_unload')doAct();o.push('Haken belegt: '+WK.hooks.filter(Boolean).length+', auf dem Carry noch Wild: '+WK.ql.filter(i=>i.fz==='carry').length+', Futter: '+KIRRUNG.ql.filter(i=>i.fz==='carry').length);return o.join(' · ')})()`));
 console.log('Kirrung:',await pg.q(`(()=>{const o=[],f=FZ.by.carry,st=KIRRUNG.stelle();f.x=st.x+5;f.z=st.z+5;vehPose(1,f);KIRRUNG.trog.length=0;PL.x=st.x+1.5;PL.z=st.z+1;actTarget=null;updateInteract();o.push('Knopf: '+(actTarget&&actTarget.label));
   if(actTarget&&actTarget.k==='krg_qfill')doAct();o.push('Füllstand '+(KIRRUNG.menge()/KIRRUNG.cap*100).toFixed(0)+' %, Futter auf dem Carry noch '+KIRRUNG.ql.filter(i=>i.fz==='carry').length);
   PL.x=f.x+f.t.hw+.9;PL.z=f.z;actTarget=null;updateInteract();o.push('am Carry: '+(actTarget&&actTarget.label));return o.join(' · ')})()`));
}catch(e){console.log('FEHLER',e.message);await pg.shot('t6_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
