// Im Spiel: Frage Ja / Nein, nur einmal, Häkchen in Registrierung und Einstellungen, Seite mails.html
// Vorher wie test.py, dazu werkzeuge/prep_play.sh und python3 -m http.server 8000 in /tmp/play
const {W,neu,start,anmelden}=require('../browsertests/release/h.js');const cp=require('child_process');
const sql=q=>cp.execFileSync('psql',['-X','-At','-h','/tmp','-p','5433','-U','postgres','-c',q]).toString().trim();
const URL='http://localhost:8000/index.html?server=http://localhost:8787';
let fehler=0;const ok=(b,n)=>{console.log((b?'ok     ':'FEHLER ')+n);if(!b)fehler++};
const FRAGE='!!document.getElementById("umJa")&&document.getElementById("tlGate").classList.contains("on")';
const WAHL='!!document.getElementById("tlmFrei")&&document.getElementById("tlGate").classList.contains("on")';
const klick=(pg,id)=>pg.q(`document.getElementById(${JSON.stringify(id)}).click()`);
const LEER='/Neu anfangen/.test((document.getElementById("kNeu")||{}).textContent||"")&&document.getElementById("tlGate").classList.contains("on")';
// neu laden; ein noch leeres Konto fragt vorher „Neu anfangen“
async function neuLaden(pg,bis){await pg.reload();await pg.until(`(${bis})||(${LEER})`,240);if(await pg.q(LEER)){await klick(pg,'kNeu');await pg.until(bis,120)}}
(async()=>{const b=await start();
  sql("delete from auth.users; delete from net.ausgang");
  async function neuesKonto(mail,haken){
    const s=await neu(b,{touch:true}),pg=s.pg;await pg.goto(URL);
    await pg.until('document.getElementById("kNeu")',240);await klick(pg,'kNeu');
    await pg.q(`(()=>{const g=id=>document.getElementById(id);g('kM').value=${JSON.stringify(mail)};g('kP').value='geheim123';g('kDs').checked=true;g('kUpd').checked=${haken};g('tlGo').click()})()`);
    await pg.until('document.getElementById("kNeu")&&/Neu anfangen/.test(document.getElementById("kNeu").textContent)',120);await klick(pg,'kNeu');
    return s;
  }
  // 1) Konto ohne Häkchen: in dieser Sitzung keine Frage, beim nächsten Öffnen schon
  let {ctx,pg}=await neuesKonto('ja@test.de',false);
  await pg.until(WAHL,120);ok(!(await pg.q(FRAGE)),'nach Registrierung ohne Häkchen keine Sofort-Frage');
  await neuLaden(pg,FRAGE);await pg.shot('mail_frage');
  const k=await pg.q('["umJa","umNein"].map(i=>{const e=document.getElementById(i),r=e.getBoundingClientRect(),c=getComputedStyle(e);return [Math.round(r.width),Math.round(r.height),c.backgroundColor,c.fontSize].join()})');
  ok(k[0]===k[1],'Ja und Nein gleich groß und gleich gestaltet ('+k[0]+')');
  await klick(pg,'umJa');await pg.until(WAHL,120);
  ok(sql("select count(*) from net.ausgang where body->'to'->0->>'email'='ja@test.de'")==='1','Ja: Bestätigungs-Mail, danach Moduswahl');
  await neuLaden(pg,WAHL);ok(!(await pg.q(FRAGE)),'nach Ja nicht noch einmal gefragt');
  // Einstellungen
  await klick(pg,'tlmFrei');await pg.until('typeof started!=="undefined"&&started&&SAVE.gateDone&&!TLMODUS.wahlOffen',300);await W(1500);
  await pg.q('(()=>{const n=document.getElementById("tlNewsOk");if(n)n.click();document.getElementById("settings").style.display="flex";saveStatusRender();document.getElementById("svKonto").scrollIntoView({block:"center"})})()');
  ok(await pg.q('document.getElementById("svUpd").checked&&/noch nicht bestätigt/.test(document.getElementById("svKonto").textContent)'),'Einstellungen: Häkchen an, noch nicht bestätigt');
  await pg.shot('mail_einstellungen');
  // Link aus der Mail
  const t=sql("select substring(body->>'textContent' from 'bestaetigen=([0-9a-f]+)') from net.ausgang order by id desc limit 1");
  const m=await neu(b,{w:390,h:780,touch:true});
  const seite=async q=>{await m.pg.goto('http://localhost:8000/mails.html?'+q+'&server=http://localhost:8787')};
  await seite('bestaetigen='+t);ok(sql("select count(*) from treeline_mail_einwilligung where bestaetigt_am is not null")==='0','Öffnen des Links allein bestätigt noch nicht');
  await m.pg.shot('mail_seite');await klick(m.pg,'b');await m.pg.until('/Bestätigt/.test(document.getElementById("t").textContent)',30);
  ok(sql("select count(*) from treeline_mail_einwilligung where bestaetigt_am is not null")==='1','Klick bestätigt (ohne Anmeldung)');
  const weg=()=>m.pg.q('getComputedStyle(document.getElementById("b")).display==="none"');
  ok(await weg(),'nach dem Bestätigen kein Knopf mehr');await seite('abmelden=test');ok(await weg(),'Testmail-Link ohne Knopf');await seite('x=1');ok(await weg(),'unvollständiger Link ohne Knopf');
  await seite('abmelden='+sql("select abmelde_token from treeline_mail_einwilligung limit 1"));await klick(m.pg,'b');await m.pg.until('/Abgemeldet/.test(document.getElementById("t").textContent)',30);
  ok(sql("select count(*) from treeline_konten where update_mails")==='0','Abmelde-Link ohne Anmeldung');
  ok(!m.pg.fehler().length,'mails.html ohne Konsolenfehler '+m.pg.fehler().join('|'));await m.ctx.close();
  ok(!pg.fehler().length,'Spiel (Ja) ohne Konsolenfehler '+pg.fehler().slice(0,4).join('|'));await ctx.close();
  // 2) Nein
  ({ctx,pg}=await neuesKonto('nein@test.de',false));await pg.until(WAHL,120);
  await neuLaden(pg,FRAGE);await klick(pg,'umNein');await pg.until(WAHL,120);
  await neuLaden(pg,WAHL);
  ok(!(await pg.q(FRAGE))&&sql("select antwort from treeline_mail_einwilligung e join auth.users u on u.id=e.user_id where email='nein@test.de'")==='f','Nein gemerkt, nicht noch einmal gefragt');
  ok(!pg.fehler().length,'Spiel (Nein) ohne Konsolenfehler '+pg.fehler().slice(0,4).join('|'));await ctx.close();
  // 3) Häkchen bei der Registrierung = Ja mit Bestätigung
  ({ctx,pg}=await neuesKonto('haken@test.de',true));await pg.until(WAHL,120);
  ok(!(await pg.q(FRAGE))&&sql("select count(*) from net.ausgang where body->'to'->0->>'email'='haken@test.de'")==='1','Häkchen bei Registrierung: Bestätigungs-Mail, keine zweite Frage');
  ok(!pg.fehler().length,'Spiel (Häkchen) ohne Konsolenfehler '+pg.fehler().slice(0,4).join('|'));await ctx.close();
  // 4) Revier: Frage nach dem Seitenwechsel, Nein, Spielstand gespeichert
  ({ctx,pg}=await neuesKonto('revier@test.de',false));await pg.until(WAHL,120);await klick(pg,'tlmRevier');
  await pg.until(FRAGE,300);ok(/revier=1/.test(pg.url()),'Revier: Frage nach dem Seitenwechsel');await klick(pg,'umNein');
  const DA='typeof started!=="undefined"&&started&&SAVE.gateDone&&window.TL_REVIER';
  await pg.until(DA,300);await W(5000);await pg.q('saveNow("test",true)');await pg.until('!SAVE.pending&&SAVE.status==="ok"',90);
  ok(sql("select (k.spielstand ? 'v') from treeline_konten k join auth.users u on u.id=k.user_id where email='revier@test.de'")==='t','Revier startet, Spielstand gespeichert');
  await pg.reload();await pg.until(`(${DA})||(${FRAGE})||(${WAHL})`,300);ok(!(await pg.q(FRAGE)),'Revier: keine zweite Frage');
  ok(!pg.fehler().length,'Revier ohne Konsolenfehler '+pg.fehler().slice(0,4).join('|'));await ctx.close();
  console.log('\n'+fehler+' Fehler');await b.close();process.exit(fehler?1:0)})().catch(e=>{console.error(e.message);process.exit(2)});
