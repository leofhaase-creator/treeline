const {W,start,spiel,draussen,helfer}=require('./basis2.js');
(async()=>{const b=await start();const {pg}=await spiel(b,{w:1180,h:820});
 await draussen(pg);await pg.until('typeof RWS!=="undefined"&&RWS.ready&&RSC.ready&&HT.ready',300);await helfer(pg);
 await pg.q('(()=>{JL.setzen(9,3,true);TS.leeren();TS.stell("damhirsch",{});TS.takt(10);window.TA=animals[0]})()');await W(3000);
 for(const m of [9,10,11]){await pg.q(`JL.setzen(${m},3,true);TS.takt(6)`);await W(3000);console.log(m,await pg.q(`JSON.stringify([JL.monat,TA.gwFell,TA.gwZ,JZW.geweih('damhirsch',${m}),TA.gwOk,TA.gwKey])`))}
 await b.close()})();
