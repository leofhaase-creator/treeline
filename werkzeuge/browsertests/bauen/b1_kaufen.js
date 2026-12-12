// Aufgabe 1+3: Bestellfenster am Schuppen mit Reitern Holz / Baupläne; Holz liegt auf der Palette; Knopf „Planen“ erst mit Plan
const {W,spiel,lodge}=require('./b.js');
const VP=JSON.parse(process.env.VP||'{}'),TAG=process.env.TAG||'';
(async()=>{const {b,pg}=await spiel(VP);try{
 await lodge(pg,['quad']);await pg.q('shopLoad();SH.money=20000;shopSave()');
 console.log('Knopf vor Plan:',await pg.q('getComputedStyle(document.getElementById("bauBtn")).display'));
 // zur Bestell-Palette gehen
 await pg.q(`(()=>{const p={x:ISLE.lodge.x+20.5,z:ISLE.lodge.z-1.9+1.5};PL.x=p.x;PL.z=p.z;yaw=0;updateInteract();return document.getElementById('act').textContent})()`).then(t=>console.log('Knopf an der Palette:',t));
 await pg.q('doAct()');await W(500);
 await pg.q(`[...document.querySelectorAll('#krgOv button')].find(x=>x.dataset.k==='holz').click()`);await W(300);
 await pg.q(`document.querySelector('#krgOv button[data-a=bauHolz][data-k="1"]').click()`);await W(300);
 await pg.q(`document.querySelector('#krgOv button[data-a=bauHolz][data-k="0"]').click()`);await W(300);
 await pg.shot('b1_holz'+TAG);
 await pg.q(`[...document.querySelectorAll('#krgOv button')].find(x=>x.dataset.k==='plaene').click()`);await W(300);
 await pg.q(`document.querySelector('#krgOv button[data-a=bauPlan][data-k="hs_spitzdach"]').click()`);await W(300);
 await pg.q(`document.querySelector('#krgOv button[data-a=bauPlan][data-k="schale"]').click()`);await W(300);
 await pg.shot('b1_plaene'+TAG);
 console.log('Stand:',await pg.q(`(()=>{shopLoad();return 'Geld '+SH.money+' · Holz Palette '+BAU.holz+' · Pläne '+BAU.plaene.join(',')})()`));
 await pg.q('KIRRUNG.zu()');
 // Palette ansehen
 await pg.q(`(()=>{const p=BAU.palW();PL.x=p.x-1;PL.z=p.z+5;yaw=Math.atan2(PL.x-p.x,PL.z-p.z);pitch=-.25;PL.onFoot=true;document.body.classList.add('walk')})()`);await W(2500);
 console.log('Knopf mit Plan:',await pg.q('getComputedStyle(document.getElementById("bauBtn")).display'),' Aktion:',await pg.q('updateInteract(),document.getElementById("act").style.display+" "+document.getElementById("act").textContent'));
 await pg.shot('b1_palette'+TAG);
}catch(e){console.log('FEHLER',e.message);await pg.shot('b1_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
