// Konto-Prüfungen b, c, d: drei Modi, zweites Gerät, offline, zwei Geräte, Seite schließen, zwei Konten, alte Fassung (unter /alt/, gleicher Speicher).
// Aufruf: node konto.js [b c d …]
const H=require('./h.js'),{W}=H;
const ok=(c,t)=>{console.log((c?'OK     ':'FEHLT  ')+t);if(!c)process.exitCode=1};
const teile=d=>{const o={},s=d.s,a=s.modusAblage||{};for(const k in a)o[k]=a[k];o[s.spielmodus||'frei']=s;return o};
const kurz=d=>{const t=teile(d),o={};for(const k in t)o[k]=t[k].geld+(k==='revier'?' '+((t[k].revier||{}).b||[]).join('+'):k==='story'?' xp'+((t[k].story||{}).xp):'');return JSON.stringify(o)};
const setze=async(pg,geld,extra='')=>{await pg.q(`(()=>{if(!SH)shopLoad();SH.money=${geld};shopSave();${extra}})()`);await H.sichern(pg)};
const geraet=async(b,opt={})=>{const g=await H.neu(b,Object.assign({w:844,h:390,touch:true},opt));return g};
const neuKonto=async name=>{const m=name+'_'+Date.now()%1e6+'@test.de';await H.signup(m);return m};
const netzAus=ctx=>ctx.route('http://localhost:8787/**',r=>r.abort()),netzAn=ctx=>ctx.unroute('http://localhost:8787/**');
// drei Modi mit unverwechselbaren Werten
async function fuellen(pg,mail){
  await H.oeffne(pg);await H.bisWahl(pg,mail);await H.waehle(pg,'revier');await setze(pg,11111,"STUT.on=false;REVIER.besitz.add('feld');");
  await H.wechsle(pg,'frei');await setze(pg,22222,"SH.vehicles=['quad'];shopSave();");
  await H.wechsle(pg,'story');await setze(pg,33333,"STUT.on=false;TLMODUS.story.xp=640;TLMODUS.story.tut={i:0,fertig:1};");
}
const stand=pg=>pg.q('({m:window.TL_REVIER?"revier":TLMODUS.modus,geld:SH.money,v:(SH.vehicles||[]).join(),land:typeof REVIER!=="undefined"?[...REVIER.besitz].sort().join("+"):"",xp:TLMODUS.story?TLMODUS.story.xp:null})');
const T={};
T.b=async b=>{
  const mail=await neuKonto('b');const A=await geraet(b);await fuellen(A.pg,mail);let d=H.db(mail);console.log('       Server:',kurz(d),d.bytes,'Bytes');
  ok(/"revier":"11111 [^"]*feld/.test(kurz(d))&&/"frei":"22222"/.test(kurz(d))&&/"story":"33333 xp640"/.test(kurz(d)),'b Server hat alle drei Modi getrennt');
  await A.pg.q('saveLogout().then(()=>location.reload())').catch(()=>{});await W(4000);
  const B=await geraet(b);await H.oeffne(B.pg);await H.bisWahl(B.pg,mail);
  ok(await B.pg.q('document.getElementById("tlmStory").classList.contains("mwDa")'),'b zweites Gerät: zuletzt gespielter Modus (Story) markiert');
  await B.pg.shot('b_wahl_handy');
  await H.waehle(B.pg,'story');let s=await stand(B.pg);ok(s.geld===33333&&s.xp===640,'b zweites Gerät Story '+JSON.stringify(s));
  await H.wechsle(B.pg,'revier');s=await stand(B.pg);ok(s.geld===11111&&/feld/.test(s.land),'b zweites Gerät Revier '+JSON.stringify(s));await B.pg.shot('b_revier_handy');
  ok(await B.pg.q('DREI.alle().frei.geld===22222&&DREI.alle().story.geld===33333'),'b Revier kennt die anderen Modi (nur lesen)');
  await H.wechsle(B.pg,'frei');s=await stand(B.pg);ok(s.geld===22222&&s.v==='quad','b zweites Gerät Frei '+JSON.stringify(s));
  // altes Lesezeichen ?revier=1: zurück zur Startseite, Moduswahl
  await B.pg.goto((process.env.BASIS||'http://localhost:8000/')+'index.html'+'?server=http://localhost:8787&revier=1');await H.bisWahl(B.pg,mail);ok(!(await B.pg.q('location.search')).includes('revier'),'b Lesezeichen ?revier=1 führt zur Moduswahl');
  ok(!A.pg.fehler().length&&!B.pg.fehler().length,'b keine Konsolenfehler '+A.pg.fehler().concat(B.pg.fehler()).slice(0,4).join(' | '));await A.ctx.close();await B.ctx.close()};
T.c=async b=>{
  const mail=await neuKonto('c');const A=await geraet(b);await fuellen(A.pg,mail);
  // Offline weiterspielen, später hochladen
  await netzAus(A.ctx);await A.pg.q('SH.money=34000;shopSave();saveNow("p",true)');await W(3000);
  ok(await A.pg.q('SAVE.pending'),'c offline: Stand wartet auf das Hochladen');
  // Gerät B spielt währenddessen Freie Jagd
  const B=await geraet(b);await H.oeffne(B.pg);await H.bisWahl(B.pg,mail);await H.waehle(B.pg,'frei');await setze(B.pg,25000);
  await netzAn(A.ctx);await A.pg.q('saveNow("p",true)');await W(6000);let d=H.db(mail);console.log('       Server:',kurz(d));
  ok(/"frei":"25000"/.test(kurz(d))&&/"story":"34000/.test(kurz(d))&&/11111 /.test(kurz(d)),'c zwei Geräte: Offline-Story von A und Frei von B beide da');
  // beide gleichzeitig online, verschiedene Modi, abwechselnd
  await H.oeffne(A.pg);await H.bisWahl(A.pg,mail);await H.waehle(A.pg,'revier');await setze(A.pg,12000);
  await setze(B.pg,26000);await setze(A.pg,13000);await setze(B.pg,27000);await setze(A.pg,14000);d=H.db(mail);console.log('       Server:',kurz(d));
  ok(/"revier":"14000/.test(kurz(d))&&/"frei":"27000"/.test(kurz(d))&&/34000/.test(kurz(d)),'c gleichzeitig: kein Modus überschreibt den anderen');
  // Seite mitten im Speichern schließen
  await B.pg.q('SH.money=28000;shopSave();saveNow("p",true)');await B.pg.close();
  const B2=await B.ctx.newPage();const g=await geraet(b);await g.ctx.close();B2.errs=[];Object.assign(B2,{until:B.pg.until,q:e=>B2.evaluate(e)});
  B2.until=async(e,t=300)=>{const t0=Date.now();while(Date.now()-t0<t*1000){try{if(await B2.evaluate(`(()=>{try{return !!(${e})}catch(x){return false}})()`))return}catch(x){}await W(500)}throw Error('Zeit: '+e)};B2.shot=async()=>{};
  await H.oeffne(B2);await H.bisWahl(B2,mail);await H.waehle(B2,'frei');ok(await B2.evaluate('SH.money')===28000,'c Seite beim Speichern geschlossen: Stand ist da ('+await B2.evaluate('SH.money')+')');
  await H.sichern(B2);ok(/"frei":"28000"/.test(kurz(H.db(mail))),'c … und auf dem Server');
  // zwei Konten auf einem Gerät
  const mail2=await neuKonto('c2');await B2.evaluate('saveLogout().then(()=>location.reload())').catch(()=>{});await W(4000);
  await H.oeffne(B2);await H.bisWahl(B2,mail2);ok(!(await B2.evaluate('document.querySelector(".mwDa")')),'c neues Konto: nichts als zuletzt gespielt markiert');
  await H.waehle(B2,'revier');const s=await stand(B2);ok(s.geld===3000&&s.land==='wald','c zweites Konto sieht nichts vom ersten '+JSON.stringify(s));
  await H.sichern(B2);const d2=H.db(mail2);ok(!/(11111|14000|28000|34000)/.test(JSON.stringify(d2.s)),'c Server Konto 2 ohne Werte von Konto 1');
  ok(/"frei":"28000"/.test(kurz(H.db(mail))),'c Konto 1 unverändert');
  ok(!A.pg.fehler().length,'c keine Konsolenfehler '+A.pg.fehler().slice(0,4).join(' | '));await A.ctx.close();await B.ctx.close()};
T.d=async b=>{
  const mail=await neuKonto('d');const A=await geraet(b);await fuellen(A.pg,mail);const vor=teile(H.db(mail));
  // alte Fassung (main vor dem Release) auf demselben Gerät: spielt Story, wechselt zur Freien Jagd, speichert
  const alt=async()=>{await A.pg.goto('http://localhost:8000/alt/index.html?server=http://localhost:8787');await A.pg.until(H.BEREIT+'&&typeof DREI==="undefined"',900);await W(3000);await H.newsZu(A.pg)};
  await alt();ok(await A.pg.q('TLMODUS.modus==="story"&&SH.money===33333'),'d alte Fassung lädt den neuen Stand (Story 33333)');
  await setze(A.pg,35000);await A.pg.q('TLMODUS_wechsel("frei")');await W(5000);await A.pg.until(H.BEREIT+'&&TLMODUS.modus==="frei"',900);await W(3000);
  ok(await A.pg.q('SH.money===22222'),'d alte Fassung: Freie Jagd da');await setze(A.pg,23000);
  let d=H.db(mail);console.log('       Server nach alt:',kurz(d),'v'+d.version);
  ok(teile(d).revier&&teile(d).revier.geld===11111,'d alte Fassung hat das Revier durchgereicht');
  // wieder vor
  await H.oeffne(A.pg);await H.bisWahl(A.pg,mail);await H.waehle(A.pg,'revier');let s=await stand(A.pg);ok(s.geld===11111&&/feld/.test(s.land),'d wieder neu: Revier unverändert '+JSON.stringify(s));
  await H.wechsle(A.pg,'story');s=await stand(A.pg);ok(s.geld===35000,'d wieder neu: Story aus der alten Fassung '+s.geld);await H.wechsle(A.pg,'frei');s=await stand(A.pg);ok(s.geld===23000,'d wieder neu: Frei aus der alten Fassung '+s.geld);
  // alter Tab noch offen, die neue Fassung speichert Revier, dann speichert der alte Tab
  const P=await A.ctx.newPage();P.q=e=>P.evaluate(e);await P.goto('http://localhost:8000/alt/index.html?server=http://localhost:8787');
  for(let i=0;i<900;i++){if(await P.evaluate('(()=>{try{return !!('+H.BEREIT+')}catch(e){return false}})()'))break;await W(1000)}
  await H.wechsle(A.pg,'revier');await setze(A.pg,15000,"STUT.on=false;REVIER.besitz.add('stadt');");
  await P.evaluate('SH.money=24000;shopSave();saveNow("p",true)');await W(6000);d=H.db(mail);console.log('       Server nach altem Tab:',kurz(d),'· alter Tab:',await P.evaluate('SAVE.status'));
  await P.close();
  await H.oeffne(A.pg);await H.bisWahl(A.pg,mail);await H.waehle(A.pg,'revier');s=await stand(A.pg);ok(s.geld===15000&&/stadt/.test(s.land),'d alter Tab offen: Revier bleibt '+JSON.stringify(s));
  await H.sichern(A.pg);const B=await geraet(b);await H.oeffne(B.pg);await H.bisWahl(B.pg,mail);await H.waehle(B.pg,'revier');s=await stand(B.pg);ok(s.geld===15000&&/stadt/.test(s.land),'d … auch auf einem neuen Gerät '+JSON.stringify(s));
  ok(!A.pg.fehler().length&&!B.pg.fehler().length,'d keine Konsolenfehler '+A.pg.fehler().concat(B.pg.fehler()).slice(0,4).join(' | '));await A.ctx.close();await B.ctx.close()};
(async()=>{const b=await H.start();for(const k of (process.argv.length>2?process.argv.slice(2):['b','c','d'])){console.log('== '+k);try{await T[k](b)}catch(e){ok(false,k+': '+e.message.split('\n')[0])}}await b.close()})();
