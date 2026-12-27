const H=require('./h.js'),{W}=H;
(async()=>{const b=await H.start();const mail='z_'+Date.now()%1e6+'@test.de';await H.signup(mail);
  const A=await H.neu(b,{w:844,h:390,touch:true}),B=await H.neu(b,{w:844,h:390,touch:true});
  const zust=async(n,pg)=>console.log(n,await pg.q('JSON.stringify({p:SAVE.pending,u:SAVE.uploading,st:SAVE.status,t:SAVE.cur&&SAVE.cur.t,m:window.TL_REVIER?"revier":TLMODUS.modus,g:SH.money})'),'server',(()=>{const d=H.db(mail);if(!d)return '-';const s=d.s,a=s.modusAblage||{};return d.ms+' oben '+s.spielmodus+' '+s.geld+' '+Object.keys(a).map(k=>k+':'+a[k].geld).join(' ')})());
  try{
    await H.oeffne(A.pg);await H.bisWahl(A.pg,mail);await H.waehle(A.pg,'revier');await H.sichern(A.pg);
    await H.oeffne(B.pg);await H.bisWahl(B.pg,mail);await H.waehle(B.pg,'frei');
    for(const [n,pg,g] of [['B',B.pg,26000],['A',A.pg,13000],['B',B.pg,27000],['A',A.pg,14000]]){
      await pg.q(`SH.money=${g};shopSave();saveNow("p",true)`);const t0=Date.now();await W(1000);
      for(let i=0;i<120&&await pg.q('SAVE.pending||SAVE.uploading');i++)await W(1000);
      console.log('nach',(Date.now()-t0)/1000,'s');await zust(n,pg)}
    // Wettlauf erzwingen: der Server lehnt einmal als „älter“ ab → das Gerät darf nicht gesperrt bleiben
    await B.pg.q("{const _k=kontoRpc;let einmal=1;kontoRpc=async function(f,a){if(einmal&&f==='treeline_konto_speichern'){einmal=0;return {ok:false,fehler:'aelter'}}return _k.apply(this,arguments)}}");
    await B.pg.q('SH.money=28000;shopSave();saveNow("p",true)');await W(1000);for(let i=0;i<120&&await B.pg.q('SAVE.pending||SAVE.uploading');i++)await W(1000);
    await zust('Wettlauf B',B.pg);
    // Antwort geht verloren (Seite neu geladen): der Server hat den Stand, das Gerät weiß es nicht → trotzdem nicht sperren
    await B.pg.q("{const _k=kontoRpc;let einmal=1;kontoRpc=async function(f,a){const r=await _k.apply(this,arguments);if(einmal&&f==='treeline_konto_speichern'){einmal=0;throw new Error('weg')}return r}}");
    await B.pg.q('SH.money=29000;shopSave();saveNow("p",true)');await W(8000);await zust('Antwort weg B',B.pg);
    await B.pg.q('SH.money=29500;shopSave();saveNow("p",true)');await W(1000);for(let i=0;i<120&&await B.pg.q('SAVE.pending||SAVE.uploading');i++)await W(1000);
    await zust('danach B',B.pg);
    await H.oeffne(B.pg);await H.bisWahl(B.pg,mail);await H.waehle(B.pg,'frei');await H.sichern(B.pg);await zust('neu geladen B',B.pg);
  }catch(e){console.log('FEHLER',e.message)}
  console.log(A.pg.fehler().concat(B.pg.fehler()).slice(0,5));await b.close()})();
