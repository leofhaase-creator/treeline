// Erster Durchlauf: neues Konto → Moduswahl → Revier → zurück in die Freie Jagd → Story; Konsolenfehler und fehlende Dateien.
const H=require('./h.js'),{W}=H;
const ok=(c,t)=>{console.log((c?'OK     ':'FEHLT  ')+t);if(!c)process.exitCode=1};
(async()=>{const b=await H.start();const mail='rauch_'+Date.now()%1e6+'@test.de';await H.signup(mail);
  const {pg}=await H.neu(b,{w:1180,h:820,touch:true});const fehlt=[];pg.on('response',r=>{if(r.status()>=400&&r.url().startsWith('http://localhost:8000'))fehlt.push(r.status()+' '+r.url())});
  const zeig=()=>{if(pg.fehler().length)console.log('   Konsole:',pg.fehler().slice(0,8).join('\n   '));if(fehlt.length)console.log('   fehlt:',fehlt.slice(0,8).join('\n   '))};
  try{
    await H.oeffne(pg);await H.bisWahl(pg,mail);await pg.shot('rauch_1_wahl');ok(true,'Moduswahl erscheint');
    await H.waehle(pg,'revier');await pg.shot('rauch_2_revier');ok(await pg.q('TL_REVIER&&TLMODUS.modus==="story"&&SH.money===3000'),'Revier neu: Startgeld '+await pg.q('SH.money'));
    ok(await pg.q('STUT.on'),'Tutorial läuft (Schritt '+await pg.q('STUT.on&&STUT_STEPS[STUT.i].id')+')');
    await H.sichern(pg);let d=H.db(mail);ok(d&&d.s.spielmodus==='frei'&&d.s.modusAblage.revier&&d.s.modusAblage.revier.revier,'Server: oben '+d.s.spielmodus+', Revier in der Ablage ('+d.bytes+' Bytes, v'+d.version+')');
    await H.wechsle(pg,'frei');await pg.shot('rauch_3_frei');ok(await pg.q('!TL_REVIER&&TLMODUS.modus==="frei"&&SH.money===3000'),'Freie Jagd');
    await H.wechsle(pg,'story');ok(await pg.q('TLMODUS.modus==="story"'),'Story');await H.sichern(pg);d=H.db(mail);
    ok(d.s.spielmodus==='story'&&d.s.modusAblage.frei&&d.s.modusAblage.revier,'Server: oben Story, Frei und Revier in der Ablage ('+d.bytes+' Bytes)');
  }catch(e){ok(false,e.message.split('\n')[0]);await pg.shot('rauch_fehler').catch(()=>{});console.log(await pg.q('document.getElementById("tlBox")&&document.getElementById("tlBox").innerText').catch(()=>''))}
  zeig();ok(!pg.fehler().length&&!fehlt.length,'keine Konsolenfehler, keine fehlenden Dateien');await b.close()})();
