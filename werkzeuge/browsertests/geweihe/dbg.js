const {W,start,spiel,draussen}=require('./basis2.js');
(async()=>{const b=await start();const {pg}=await spiel(b,{w:1180,h:820});
 await draussen(pg);
 console.log(await pg.q('RWS.laden().then(r=>r).catch(e=>"ERR "+e.message)').catch(e=>e.message));
 await W(8000);
 console.log(await pg.q('JSON.stringify([RWS.ready])'));
 console.log(await pg.q('(async()=>{try{await Promise.all(RWS.STUFEN.map(s=>fetch("models/trophaeen/rotwild_stufen/rw_"+s.id+".bin").then(r=>s.id+r.status)));return "fetch ok"}catch(e){return "E "+e.message}})()'));
 console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})().catch(e=>{console.error('FEHLER',e.message);process.exit(1)});
