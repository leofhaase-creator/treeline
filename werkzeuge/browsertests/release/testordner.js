// Testordner test/: Start ohne Anmeldung, eigener Speicher (tltest:), 100.000 $, Test-Menü, +XP, Testgeld im Laden.
// Aufruf: node testordner.js   (vorher: test/ nach /tmp/play/test kopieren, http.server :8000)
const {W,neu,start}=require('./h.js');
(async()=>{const b=await start();const {pg}=await neu(b);
try{
  await pg.goto('http://localhost:8000/test/index.html');
  // Neuer Testspieler: Moduswahl erscheint (ohne Anmeldung)
  await pg.until('document.getElementById("tlmStory")||(typeof started!=="undefined"&&started)',400);await W(1500);
  console.log('Anmeldung verlangt?',await pg.q('!!document.getElementById("kM")&&document.getElementById("tlGate").classList.contains("on")&&!document.getElementById("tlmStory")'),
    '| Moduswahl?',await pg.q('!!document.getElementById("tlmStory")'),'| TL_TESTORDNER',await pg.q('window.TL_TESTORDNER'));
  await pg.shot('t1_testordner_moduswahl');
  await pg.q('document.getElementById("tlmStory").click()');
  await pg.until('started&&SAVE.gateDone&&typeof STUT!=="undefined"&&STUT.on&&HS.ready',400);await W(4000);
  console.log('Story:',await pg.q('JSON.stringify({gast:SAVE.guest,geld:SH.money,tut:STUT.i,xp:TLPROG.xp(),lv:TLPROG.level(),testKnopf:!!document.getElementById("tlmTestBtn"),xpKnopf:!!document.getElementById("tlmXpBtn"),server:TL_SERVER.url||"aus"})'));
  console.log('Speicher-Schlüssel:',await pg.q('JSON.stringify(Object.keys(localStorage).slice(0,8))'));
  await pg.shot('t2_testordner_story');
  // +XP-Knopf: +500
  await pg.q('document.getElementById("tlmXpBtn").click()');await W(1500);console.log('+XP →',await pg.q('TLPROG.xp()'));
  // Test-Menü: Level setzen 15
  await pg.q('document.getElementById("tlmTestBtn").click()');await W(800);
  await pg.q('document.getElementById("tlmTestLv").value="15";document.querySelector("#tlmTest [data-t=lv]").click()');await W(1500);
  console.log('Level setzen 15 →',await pg.q('JSON.stringify({lv:TLPROG.level(),xp:TLPROG.xp(),fp:TLPROG.fp()})'));
  await pg.shot('t3_testmenue');
  await pg.q('document.getElementById("tlmTestBtn").click()');await W(500);
  // Testgeld-Trick im Spiel: 5× auf die Punkte
  await pg.q('SH.money=50;shopSave();renderHud()');for(let i=0;i<5;i++){await pg.q('document.getElementById("pts").dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))');await W(120)}await W(800);
  console.log('Testgeld 5× tippen: 50 →',await pg.q('SH.money'));
  // Laden: Testgeld-Trick
  await pg.until('LODGE.int',300);await pg.q('lodgeEnter(true)');await pg.until('LODGE.in',30);await W(2000);
  await pg.q('openShop()');let fr=null;for(let i=0;i<120&&!fr;i++){await W(1000);fr=pg.frames().find(f=>/test\/shop\.html/.test(f.url()))}
  await fr.waitForFunction('document.querySelector("#tabs button")',null,{timeout:300000});await W(2000);
  const g0=await fr.evaluate('JSON.parse(localStorage.getItem("ansitz-shop1")).money');for(let i=0;i<5;i++){await fr.evaluate('document.getElementById("money").click()');await W(150)}await W(800);
  console.log('Laden (test/shop.html): Geld',g0,'→ nach 5× tippen',await fr.evaluate('JSON.parse(localStorage.getItem("ansitz-shop1")).money'));await pg.shot('t4_testordner_laden');
}catch(e){console.log('FEHLER',e.message);await pg.shot('t_fehler')}
console.log('Fehler im Browser:',pg.fehler().slice(0,10).join(' | ')||'keine');await b.close()})();
