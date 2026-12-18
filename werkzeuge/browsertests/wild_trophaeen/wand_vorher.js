// Trophäenwand in der Lodge: Rothirsch, Rehbock (und was sonst präpariert ist) aufhängen, Bild machen. Aufruf: node wand_vorher.js <name> [breite] [höhe]
const {W,start,spiel,speichern,LODGEBILD}=require('./basis.js');
const name=process.argv[2]||'wand_vorher',w=+process.argv[3]||1180,h=+process.argv[4]||820;
(async()=>{const b=await start();const {pg}=await spiel(b,{w,h});
 await pg.until('HT.ready&&typeof RWS!=="undefined"&&RWS.ready&&RSC.ready&&LODGE.int',300);
 await pg.q(`(()=>{if(!SH.trophaeen)SH.trophaeen=[];SH.trophaeen.length=0;
  SH.trophaeen.push({id:'a1',kk:'hirsch',st:5,seed:777,kg:.6,alt:0,n:'Vierzehner',e:[7,7],p:200,m:'silber',alter:'alt',gew:140,tag:3,t:3},
   {id:'a2',kk:'rehbock',st:5,seed:3240188032,jahre:5,staerke:.6,n:'Sechser',e:[6,0],en:6,p:115,m:'silber',alter:'alt',gew:25,tag:2,t:2},
   {id:'a3',kk:'hirsch',st:3,seed:99,kg:.5,alt:0,n:'Zehner',e:[5,5],p:180,m:'bronze',alter:'mittel',gew:120,tag:1,t:1});HT.wall()})()`);
 await pg.q('lodgeEnter(true)');await pg.until('LODGE.in',60);await W(3500);
 speichern(await pg.q(LODGEBILD('2.3,1.9,-.4','2.3,1.85,-3',50)),name+'_front');
 speichern(await pg.q(LODGEBILD('0.2,1.9,-1.2','2.3,1.85,-3',50)),name+'_schraeg');
 speichern(await pg.q(LODGEBILD('4.4,1.7,-1.6','2.3,1.85,-3',50)),name+'_schraeg2');
 console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})().catch(e=>{console.error('FEHLER',e.message);process.exit(1)});
