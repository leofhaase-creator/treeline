// Fernglas: Rothirsch und Rehbock (gefegt) in 35 m
const {W,start,spiel,draussen,helfer}=require('./basis2.js');
const w=+process.argv[2]||1180,h=+process.argv[3]||820,mo=+process.argv[4]||9;
(async()=>{const b=await start();const {pg}=await spiel(b,{w,h});
 await draussen(pg);await pg.until('typeof RWS!=="undefined"&&RWS.ready&&RSC.ready&&HT.ready',300);await helfer(pg);
 await pg.q('(()=>{JL.setzen('+mo+',3,true);if(typeof TD!=="undefined")TD.min=12*60;TS.leeren()})()');await W(1500);
 await pg.q(`(()=>{const a=TS.stell('hirsch',{st:4,seed:777,kg:.6,d:38,x:-2.2}),r=TS.stell('rehbock',{jahre:5,seed:3240188032,staerke:.5,d:38,x:2.2});TS.takt(10);
  window._A=[a,r];return 1})()`);
 await pg.until('animals.every(a=>a.rwsR||a.rscR)',120);await W(1500);
 const aim=i=>pg.q(`(()=>{const a=window._A[${i}],t=a.g.position.clone();t.y+=.9;const dx=t.x-cam.position.x,dz=t.z-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(t.y-cam.position.y,Math.hypot(dx,dz));return 1})()`);
 await pg.q("optWant='glass'");await W(2500);
 for(let i=0;i<2;i++){await aim(i);await W(2500);await pg.shot('glas_'+i+'_'+mo+'_'+w)}
 console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})().catch(e=>{console.error('FEHLER',e.message);process.exit(1)});
