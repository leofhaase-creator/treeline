// Wildkammer-Modell: Eintrag (wkMakeItem) → Modell (wkModel) mit Scan-Geweih; auch alter Eintrag ohne ht/rb
const {W,start,spiel,draussen,helfer}=require('./basis2.js');
(async()=>{const b=await start();const {pg}=await spiel(b,{w:1180,h:820});
 await draussen(pg);await pg.until('typeof RWS!=="undefined"&&RWS.ready&&RSC.ready&&HT.ready',300);await helfer(pg);
 for(const mo of [9,5]){
  await pg.q('(()=>{JL.setzen('+mo+',3,true);TS.leeren()})()');await W(1500);
  console.log('Monat',mo,await pg.q(`(()=>{const out=[];
   const h=TS.stell('hirsch',{st:5,seed:4242,kg:.7,d:20}),r=TS.stell('rehbock',{jahre:6,seed:3240188032,staerke:.7,d:20});
   for(const a of [h,r]){const it=wkMakeItem(a),m=wkModel(it);out.push(a.kk+' it.ht='+!!it.ht+' it.rb='+!!it.rb+' → Modell rws='+!!(m&&m.rwsR)+' rsc='+!!(m&&m.rscR)+' z='+(m&&m.gwZ))}
   const alt=wkModel({kk:'hirsch',id:'x'}),alt2=wkModel({kk:'rehbock',id:'y'});out.push('alter Eintrag: hirsch rws='+!!(alt&&alt.rwsR)+' rehbock rsc='+!!(alt2&&alt2.rscR));return out.join(' | ')})()`));
  await W(2500);
 }
 console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})().catch(e=>{console.error('FEHLER',e.message);process.exit(1)});
