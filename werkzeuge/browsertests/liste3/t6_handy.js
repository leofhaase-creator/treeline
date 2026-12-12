// Liste 3: Handy 844×390 und iPad 1180×820 – Knopfreihe, Rückfrage, Start-Layout: im Bild, nichts überlappt
const {W,spiel,lodge}=require('./l.js');
const VP=JSON.parse(process.env.VP||'{"touch":true,"w":844,"h":390}'),TAG=process.env.TAG||'_handy';
(async()=>{const {b,pg}=await spiel(VP);try{
 await lodge(pg,['quad']);await pg.q(`document.body.classList.remove('pc')`);
 await pg.q(`(()=>{const m=TLMODUS.modus;saveBegin(null,'neu');TLMODUS.modus=m||'frei';TLMODUS.neu=false})()`);await W(1500);
 await pg.q(`(()=>{const d=wkDoorW(),f=FZ.by.quad;f.x=d.x+2.2;f.z=d.z+2.4;f.h=Math.PI/2;vehPose(1,f);WK.ql.push({id:'w1',kk:'rehbock',name:'Rehbock',kg:18,ort:'quad',fz:'quad',qpos:'h',t:0});wkQuadLook();PL.onFoot=true;PL.x=d.x+.4;PL.z=d.z+1.4;yaw=Math.PI*.75;pitch=-.1})()`);await W(2000);
 const pruef=`(()=>{const R=e=>e.getBoundingClientRect(),reihe=[...document.querySelectorAll('#aktReihe button')].map(R),W=innerWidth,H=innerHeight;
   const andere=['fire','zoom','glass','stance','breath','mmBox','wpn','gearBtn','lampBtn','bauBtn','schBtn','prone','stick','call'].map(id=>document.getElementById(id)).filter(e=>e&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden').map(e=>[e.id,R(e)]);
   const ueber=[];for(const r of reihe)for(const [id,o] of andere)if(r.left<o.right&&o.left<r.right&&r.top<o.bottom&&o.top<r.bottom)ueber.push(id);
   return 'Reihe '+reihe.length+' Knöpfe, im Bild '+reihe.every(r=>r.left>=0&&r.right<=W&&r.top>=0&&r.bottom<=H)+', Höhe '+(reihe[0]?Math.round(reihe[0].height):0)+' px, überlappt: '+(ueber.join(',')||'nichts')})()`;
 console.log(await pg.q(pruef));await pg.shot('t6_reihe'+TAG);
 await pg.q(`STEU.frage('Ladung ablegen?','16 Holz geladen – an der Baustelle „Hochsitz Spitzdach“ verbauen (Holz 0/16)?',[['Nein',null],['Holz verbauen',null]])`);await W(500);
 console.log('Frage:',await pg.q(`(()=>{const r=document.getElementById('knFrage').getBoundingClientRect(),b=[...document.querySelectorAll('#knFrage button')].map(x=>Math.round(x.getBoundingClientRect().height));return 'im Bild '+(r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight)+' '+Math.round(r.width)+'×'+Math.round(r.height)+' Knöpfe '+b.join('/')+' px'})()`));
 await pg.shot('t6_frage'+TAG);
 console.log('Fehler:',(pg.err||[]).join(' | ')||'keine');
}catch(e){console.log('ABBRUCH',e.message)}await b.close()})();
