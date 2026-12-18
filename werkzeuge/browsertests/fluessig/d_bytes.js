const {W,spiel,lodge}=require('../fahrzeuge/f.js');
(async()=>{const {b,pg}=await spiel(JSON.parse(process.env.VP||'{}'));try{await lodge(pg,[]);
 console.log(await pg.q(`(()=>{let tot=0,n=0;const rows=ISF.types.map(t=>{const by=t.ims.length*t.cap*64;tot+=by;n+=t.n;return {n:t.name,cap:t.cap,ims:t.ims.length,MB:+(by/1e6).toFixed(2),sicht:t.ims[0].count}}).sort((a,b)=>b.MB-a.MB);
   return 'Typen '+ISF.types.length+' Plätze '+n+' · Instanz-Puffer gesamt '+(tot/1e6).toFixed(1)+' MB\\n'+rows.slice(0,10).map(r=>JSON.stringify(r)).join('\\n')})()`));
}catch(e){console.log('FEHLER',e.message)}await b.close()})();
