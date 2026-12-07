// Test c): neues Konto → Moduswahl → Story → Jagdschein startet; zweites neues Konto → Freie Jagd wie bisher
// Test d): echtes Spiel ohne Abkürzungen (kein Test-Knopf, kein +XP, ?test=1 bringt kein Geld, keine offenen Test-Funktionen)
const {W,neu,start,anmelden}=require('./h.js');const cp=require('child_process');
const KEY='sb_publishable_KDwdheN19oVQJZgmi7DruA_5FZvm8uE';
const db=mail=>{const o=cp.execFileSync('psql',['-X','-At','-h','/tmp','-p','5433','-U','postgres','-c',`select json_build_object('version',k.version,'s',k.spielstand) from treeline_konten k join auth.users u on u.id=k.user_id where u.email='${mail}'`]).toString().trim();return o?JSON.parse(o):null};
async function signup(mail){await fetch('http://localhost:8787/auth/v1/signup',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({email:mail,password:'geheim123'})})}
const tap5=async(pg,id)=>{for(let i=0;i<6;i++){await pg.q(`document.getElementById('${id}')&&document.getElementById('${id}').click()`);await W(150)}};
(async()=>{const b=await start();const T=Date.now()%100000;
// ---------- c1) Story ----------
{const mail='neu_story'+T+'@test.de';await signup(mail);const {ctx,pg}=await neu(b,{touch:true});
  await pg.goto('http://localhost:8000/index.html?server=http://localhost:8787');await anmelden(pg,mail);
  await pg.until('document.getElementById("kNeu")&&document.getElementById("tlGate").classList.contains("on")&&/leer|erstellt/.test(document.getElementById("tlBox").innerText)',120);
  await pg.shot('c1_konto_leer');await pg.q('document.getElementById("kNeu").click()');
  await pg.until('document.getElementById("tlmStory")',120);await pg.shot('c2_moduswahl');
  console.log('c) Moduswahl erscheint beim neuen Konto: JA');
  await pg.q('document.getElementById("tlmStory").click()');
  await pg.until('typeof STUT!=="undefined"&&STUT.on&&started',300);await W(5000);await pg.shot('c3_story_jagdschein');
  const s=await pg.q('JSON.stringify({modus:TLMODUS.modus,tut:STUT.on,schritt:STUT.i,geld:SH.money,waffen:SH.weapons,glas:SH.glasses,fernglas:SH.binos,lv:TLPROG.level(),blase:getComputedStyle(document.getElementById("stBub")).display})');
  console.log('c) Story:',s);
  await W(3000);try{await pg.until('!SAVE.pending&&SAVE.status==="ok"',60)}catch(e){}
  const d=db(mail);console.log('c) Server: version',d&&d.version,'spielmodus',d&&d.s.spielmodus,'tut',JSON.stringify(d&&d.s.story&&d.s.story.tut));
  // Neu laden → Jagdschein geht weiter, keine Moduswahl
  await pg.reload();await pg.until('started&&SAVE.gateDone',300);await W(4000);
  console.log('c) nach Neuladen:',await pg.q('JSON.stringify({modus:TLMODUS.modus,tut:typeof STUT!=="undefined"&&STUT.on,wahl:!!document.getElementById("tlmFrei")})'));
  // d) Story-Modus: keine Test-Knöpfe, keine offenen Funktionen
  console.log('d) Story:',await pg.q('JSON.stringify({testKnopf:!!document.getElementById("tlmTestBtn"),xpKnopf:!!document.getElementById("tlmXpBtn"),testMenue:!!document.getElementById("tlmTest"),xpGeben:typeof TLPROG.xpGeben,levelSetzen:typeof TLPROG.levelSetzen,tXp:typeof tXp,tLevel:typeof tLevel})'));
  const xp0=await pg.q('TLPROG.xp()');await pg.q('TLPROG.jagdscheinXp("pruefung");TLPROG.jagdscheinXp("pruefung");TLPROG.stueckXp({harvested:true,k:{name:"x"}})');
  console.log('d) jagdscheinXp zweimal + falsches Stück: XP',xp0,'→',await pg.q('TLPROG.xp()'),'(höchstens +100 einmal)');
  console.log('Fehler:',pg.fehler().slice(0,6).join(' | '));await ctx.close()}
// ---------- c2) Freie Jagd ----------
{const mail='neu_frei'+T+'@test.de';await signup(mail);const {ctx,pg}=await neu(b);
  await pg.goto('http://localhost:8000/index.html?server=http://localhost:8787&test=1');await anmelden(pg,mail);
  await pg.until('document.getElementById("kNeu")&&/leer|erstellt/.test(document.getElementById("tlBox").innerText)',120);await pg.q('document.getElementById("kNeu").click()');
  await pg.until('document.getElementById("tlmFrei")',120);await pg.q('document.getElementById("tlmFrei").click()');
  await pg.until('started&&SAVE.gateDone',300);await W(5000);await pg.shot('c4_frei');
  console.log('c) Frei:',await pg.q('JSON.stringify({modus:TLMODUS.modus,tut:typeof STUT!=="undefined"&&STUT.on,altTut:typeof TUT!=="undefined"&&TUT.on,geld:SH.money,lv:getComputedStyle(document.getElementById("tlmLv")).display})'));
  // d) ?test=1: 5× auf Kontoanzeige tippen (Spiel) → kein Geld
  const g0=await pg.q('SH.money');await tap5(pg,'pts');await tap5(pg,'startLoad');await W(800);
  console.log('d) ?test=1 im Spiel, 5× tippen: Geld',g0,'→',await pg.q('SH.money'));
  // Laden öffnen, dort 5× auf den Kontostand
  await pg.q('openShop()');await W(6000);const fr=pg.frames().find(f=>/shop\.html/.test(f.url()));
  if(fr){await fr.waitForSelector('#money',{timeout:60000});for(let i=0;i<6;i++){await fr.evaluate('document.getElementById("money").click()');await W(150)}await W(800);
    console.log('d) ?test=1 im Laden, 5× tippen: Geld im Laden',await fr.evaluate('S.money'));await pg.shot('d1_laden_ohne_testgeld')}
  await pg.q('closeShop()');await W(1500);
  console.log('d) Frei:',await pg.q('JSON.stringify({testKnopf:!!document.getElementById("tlmTestBtn"),xpKnopf:!!document.getElementById("tlmXpBtn"),geld:SH.money})'));
  // Konsole: Testordner-Schalter nachträglich setzen bringt nichts
  await pg.q('window.TL_TESTORDNER=true');const sf=await pg.q('shopFresh().money');console.log('d) Konsole TL_TESTORDNER=true → shopFresh().money =',sf,', TL_SERVER.url =',await pg.q('TL_SERVER.url'));
  console.log('Fehler:',pg.fehler().slice(0,6).join(' | '));await ctx.close()}
// ---------- d) Adresse ?mail=0 → kein „ohne Code spielen“ ----------
{const {ctx,pg}=await neu(b);await pg.goto('http://localhost:8000/index.html?server=http://localhost:8787&mail=0&test=1');
  await pg.until('document.getElementById("tlGate").classList.contains("on")',240);await W(1000);await pg.shot('d2_mail0');
  console.log('d) ?mail=0: Mail-Anmeldung?',await pg.q('!!document.getElementById("kM")'),'Gast-Knopf sichtbar?',await pg.q('(()=>{const g=document.getElementById("tlGuest");return !!g&&getComputedStyle(g).display!=="none"})()'));
  await ctx.close()}
await b.close()})();
