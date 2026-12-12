// Aufgabe 4: Planen – Knopf, Plan wählen, Geist blau/rot, drehen, verschieben, Bauen → Baustelle
const {W,spiel,lodge}=require('./b.js');
const VP=JSON.parse(process.env.VP||'{"touch":true}'),TAG=process.env.TAG||'';
(async()=>{const {b,pg}=await spiel(VP);try{
 await lodge(pg,['quad','truck']);
 await pg.q(`(()=>{BAU.apply({plaene:['hs_spitzdach','schale','turm'],holz:20});document.body.classList.remove('pc')})()`);await W(800);
 // Platz suchen (frei, 45–90 m von der Lodge)
 const P=await pg.q(`(async()=>{for(const t of ['hs_spitzdach','turm','schale'])BAU.laden(t);await new Promise(r=>{const i=setInterval(()=>{if(BAU.M.hs_spitzdach.ready&&BAU.M.turm.ready&&BAU.M.schale.ready){clearInterval(i);r()}},200)});
   for(let r=48;r<120;r+=6)for(let a=0;a<6.28;a+=.3){const x=ISLE.lodge.x+Math.cos(a)*r,z=ISLE.lodge.z+Math.sin(a)*r;if(!BAU.gueltig('hs_spitzdach',x,z,0)&&!BAU.gueltig('hs_spitzdach',x,z-9,0)&&!BAU.gueltig('turm',x+14,z,0))return {x,z}}return null})()`);
 console.log('Platz:',JSON.stringify(P));
 // Spieler 7 m hinter den Platz stellen, Blick nach −z
 await pg.q(`(()=>{PL.onFoot=true;document.body.classList.add('walk');PL.x=${P.x};PL.z=${P.z}+7;yaw=0;pitch=-.18;scatterGrass(PL.x,PL.z,52,grassFilter)})()`);await W(1500);
 console.log('Knopf Planen sichtbar:',await pg.q('getComputedStyle(document.getElementById("bauBtn")).display'));
 await pg.q('document.getElementById("bauBtn").click()');await W(500);
 console.log('Auswahl:',await pg.q(`[...document.querySelectorAll('#bauOv .it b')].map(x=>x.textContent).join(', ')`));
 await pg.shot('b2_auswahl'+TAG);
 await pg.q(`document.querySelector('#bauOv button[data-k=hs_spitzdach]').click()`);await pg.until('BAU.plan&&BAU.plan.G',60);await W(1500);
 console.log('Geist:',await pg.q(`(()=>{const P=BAU.plan,L=BAU.planLage();return 'bei '+L.x.toFixed(1)+','+L.z.toFixed(1)+' · '+(P.why||'gültig')+' · Leiste: '+document.getElementById('bauBar').textContent.slice(0,80)})()`));
 // drehen per Knopf, verschieben (näher/weiter)
 await pg.q(`document.querySelector('#bauBar button[data-a=l]').click();document.querySelector('#bauBar button[data-a=l]').click();document.querySelector('#bauBar button[data-a=w]').click()`);await W(1200);
 console.log('nach Drehen/Weiter:',await pg.q(`(()=>{const P=BAU.plan;return 'Drehung '+Math.round(P.rot*180/Math.PI)+'° · Abstand '+P.dist+' · '+(P.why||'gültig')})()`));
 await pg.shot('b2_blau'+TAG);
 // ungültig: zur Lodge schauen
 await pg.q(`(()=>{const d=lodgeDoorWorld();PL.x=d.x+2;PL.z=d.z+9;yaw=0;scatterGrass(PL.x,PL.z,52,grassFilter)})()`);await W(1800);
 console.log('an der Lodge:',await pg.q(`BAU.plan.why+' · Bauen-Knopf gesperrt: '+document.querySelector('#bauBar button[data-a=ok]').disabled`));
 await pg.shot('b2_rot'+TAG);
 // zurück und bauen
 await pg.q(`(()=>{PL.x=${P.x};PL.z=${P.z}+7;yaw=0;BAU.plan.rot=0;BAU.plan.dist=7})()`);await W(1500);
 await pg.q(`document.querySelector('#bauBar button[data-a=ok]').click()`);await W(800);
 // zweite Baustelle (Turm) per PC-Tasten: Q drehen, Enter bauen
 await pg.q(`BAU.planStart('turm')`);await W(400);await pg.q(`(()=>{PL.x=${P.x}+14;PL.z=${P.z}+7;yaw=0})()`);await pg.until('BAU.plan.G',60);await W(1200);
 await pg.keyboard.press('q');await W(300);await pg.keyboard.press('Enter');await W(800);
 console.log('Baustellen:',await pg.q(`BAU.obj.map(o=>o.typ+' '+o.x.toFixed(1)+','+o.z.toFixed(1)+' Drehung '+Math.round(o.yaw*180/Math.PI)+'° Holz '+o.holz+'/'+BAU.TYP[o.typ].holz).join(' · ')`),'| Meldung:',await pg.q('document.getElementById("msg").textContent'));
 await pg.q(`(()=>{PL.x=${P.x}+6;PL.z=${P.z}+16;yaw=Math.atan2(6,9)*1+0.3;pitch=-.12;scatterGrass(PL.x,PL.z,52,grassFilter)})()`);await W(2500);
 await pg.shot('b2_baustellen'+TAG);
 require('fs').writeFileSync('/var/tmp/tlpg/platz.json',JSON.stringify(P));
}catch(e){console.log('FEHLER',e.message);await pg.shot('b2_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
