// Nachbesserung 11: Wildanteile je Tageszeit (pickGroup wie im Spiel, Kanzel Waldwiese ohne Kirrung)
const {W,spiel,draussen}=require('../update/u.js');
(async()=>{const {b,pg}=await spiel();try{await draussen(pg);
  console.log(await pg.q(`(()=>{const out=[];for(const [min,n] of [[13*60,'Tag 13:00'],[6*60,'Morgen 6:00'],[20*60,'Abend 20:00'],[1*60,'Nacht 1:00']]){tdSet(min,true);const c={reh:0,rot:0,dam:0,sau:0,fuchs:0};const N=4000;
    for(let i=0;i<N;i++){const k=pickGroup()[0];c[KIRRUNG.artOf(k)]++}out.push(n+' (max '+tdMaxWild()+' Stück): '+Object.entries(c).map(([k,v])=>k+' '+Math.round(v/N*100)+' %').join(', '))}return out.join('\\n')})()`));
}catch(e){console.log('FEHLER',e.message)}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
