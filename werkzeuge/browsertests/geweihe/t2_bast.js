// Bast-Reihe: ein Tier, mehrere Monate, ein Sammelbild (Kacheln)
const {W,start,spiel,draussen,helfer,speichern}=require('./basis2.js');
const kk=process.argv[2]||'hirsch',monate=(process.argv[3]||'2,4,5,6,7,8,9').split(',').map(Number);
const opt={hirsch:{st:4,seed:777,kg:.6},rehbock:{jahre:5,seed:3240188032,staerke:.5},damhirsch:{}}[kk];
(async()=>{const b=await start();const {pg}=await spiel(b,{w:1180,h:820});
 await draussen(pg);await pg.until('typeof RWS!=="undefined"&&RWS.ready&&RSC.ready&&HT.ready',300);await helfer(pg);
 await pg.q('(()=>{JL.setzen(9,3,true);TS.leeren();if(typeof TD!=="undefined")TD.min=12*60})()');
 await pg.q(`(()=>{TS.stell('${kk}',${JSON.stringify(opt)}); TS.takt(10);return 1})()`);
 await pg.until('animals.every(a=>a.rwsR||a.rscR||a.dsR||a.glb&&a.glb.head)',120);await pg.q('window.TA=animals[0];TA.P0=TA.g.position.clone();TA.R0=TA.g.rotation.y;1');
 await pg.q('window.SHEET=document.createElement("canvas");SHEET.width=1200;SHEET.height='+(Math.ceil(monate.length/3)*300)+';1');
 for(let i=0;i<monate.length;i++){const m=monate[i];
  await pg.q(`JL.setzen(${m},3,true);TA.g.position.copy(TA.P0);TA.g.rotation.y=TA.R0;TA.wait=999;if(!TA.target)TA.target={x:TA.P0.x,z:TA.P0.z};TA.wait=999;TS.takt(6)`);await W(2500);await pg.q('TA.g.position.copy(TA.P0);TA.g.rotation.y=TA.R0;TA.wait=999;if(!TA.target)TA.target={x:TA.P0.x,z:TA.P0.z};TS.takt(10)');await W(1500);
  const info=await pg.q(`JSON.stringify({rem:TA.removed,vis:TA.g.visible,par:!!TA.g.parent,n:animals.length,in:animals.includes(TA),m:${m},z:TA.gwZ,f:TA.gwG})`);console.log(info);
  const r=await pg.q(`(()=>{const u=TS.bild(TA,{dist:${process.env.DIST||(kk==='rehbock'?.9:2.2)},yaw:.9,pitch:.2});const im=new Image();return new Promise(res=>{im.onload=()=>{SHEET.getContext('2d').drawImage(im,${i%3}*400,${Math.floor(i/3)}*300,400,300);res(1)};im.src=u})})()`);
 }
 const img=await pg.q('SHEET.toDataURL("image/jpeg",.8)');speichern(img,'t2_'+kk);
 console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})().catch(e=>{console.error('FEHLER',e.message);process.exit(1)});
