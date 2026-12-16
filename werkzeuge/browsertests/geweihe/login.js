const {W,neu,start,spiel}=require('./basis.js');
(async()=>{const b=await start();const {pg}=await spiel(b,{w:1180,h:820});await W(4000);
 console.log(await pg.q('JSON.stringify({v:SAVE_V,monat:JL.monat,tiere:animals.length,kinds:[...new Set(animals.map(a=>a.kk))]})'));
 await pg.shot('basis_spiel');console.log('Fehler:',pg.fehler());await b.close()})().catch(e=>{console.error(e.message);process.exit(1)});
