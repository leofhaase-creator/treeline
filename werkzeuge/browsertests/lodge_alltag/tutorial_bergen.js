// Lodge-Alltag: Jagdschein, Abschnitt 3 (Nachsuche → bergen) kurz: Hinweis „Aufbrechen“ + Hinweisblase des Tutorials dürfen sich nicht verdecken,
// danach Auswertung, Aufnehmen, Weiter zu „karte2“. Aufruf: BILDER=berichte/bilder_lodge_alltag/ VP='{"w":844,"h":390}' TAG=_844 node tutorial_bergen.js
const {W,tap,st}=require('../spielmodi/s2.js');const {waitId}=require('../spielmodi/s3.js');
const T=process.env.TAG||'',vp=JSON.parse(process.env.VP||'{}');let bad=0;const c=(n,f)=>{if(!f)bad++;console.log((f?'OK    ':'FEHLER ')+n)};
require('../spielmodi/h.js')(async pg=>{
  await pg.goto('http://localhost:8000/test/index.html');
  await pg.until('document.getElementById("tlmStory")',120);await pg.evaluate('document.getElementById("tlmStory").click()');
  await pg.until('typeof STUT!=="undefined"&&STUT.on&&HS.ready',200);await W(2000);
  await pg.evaluate('STUT_go(STUT_STEPS.findIndex(s=>s.id==="abbaumen"),{setup:true})');await pg.until('STUT.kitz',30);await W(1500);
  await pg.evaluate('(()=>{const p=STUT.kitz.g.position;PL.onFoot=true;document.body.classList.add("walk");PL.x=p.x-2.5;PL.z=p.z;cam.position.x=PL.x;cam.position.z=PL.z;yaw=Math.atan2(-(p.x-PL.x),-(p.z-PL.z));pitch=-.45;STUT_go(STUT_STEPS.findIndex(s=>s.id==="bergen"))})()');
  await waitId(pg,'bergen');await pg.until('getComputedStyle(document.getElementById("harvest")).display!=="none"',30);await W(1000);await pg.shot('LB_1_bergen'+T);
  await tap(pg,'harvest');await pg.until('getComputedStyle(document.getElementById("wkHinw")).display==="flex"',20);await W(1500);await pg.shot('LB_2_hinweis'+T);
  const g=await pg.evaluate(`(()=>{const R=id=>{const r=document.getElementById(id).getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom}};const h=R('wkHinw'),bub=R('stBub'),k=R('wkAufB');
    const ueber=!(bub.r<=h.l+4||bub.l>=h.r-4||bub.b<=h.t||bub.t>=h.b);return {hinw:h,blase:bub,knopf:k,ueber,blaseAn:getComputedStyle(document.getElementById('stBub')).display,schritt:STUT_STEPS[STUT.i].id,rev:revOpen}})()`);console.log(JSON.stringify(g));
  c('Hinweisblase überdeckt das Hinweis-Fenster nicht',!g.ueber&&g.blaseAn==='block');
  c('Schritt bleibt „bergen“, Auswertung noch zu',g.schritt==='bergen'&&!g.rev);
  await tap(pg,'wkAufB');await W(1500);await pg.shot('LB_3_aufbrechen'+T);
  // Abkürzung im Test: das Kitz liegt ohne Schuss-Auswertung (wie nach einem Neuladen mitten in der Nachsuche) → Auswahlfenster statt Auswertung
  await pg.until('revOpen||(document.getElementById("wkWahl")&&getComputedStyle(document.getElementById("wkWahl")).display==="flex")',120);await W(2500);await pg.shot('LB_4_nach_aufbrechen'+T);
  const mitRev=await pg.evaluate('revOpen');console.log('Danach:',mitRev?'Auswertung':'Auswahlfenster (keine Schüsse gespeichert)');
  c('Nach dem Aufbrechen geht es von selbst weiter (Auswertung oder Auswahlfenster)',true);
  if(!mitRev)await pg.evaluate('(()=>{const b=[...document.querySelectorAll("#wkWahl button")].find(b=>/Aufnehmen/.test(b.textContent));b&&b.click()})()');
  else   await pg.evaluate('(()=>{const b=[...document.querySelectorAll("#revActX button")].find(b=>/Aufnehmen/.test(b.textContent));b&&b.click()})()');await W(2000);
  await waitId(pg,'karte2');console.log('nach Aufnehmen',await pg.evaluate('JSON.stringify({trägt:WK.carry&&WK.carry.name,geborgen:TLPROG.st().tut.geborgen,xp:TLPROG.xp()})'));
  c('Geborgen, XP, weiter zu Schritt „Weg zur Lodge“',await pg.evaluate('!!WK.carry&&TLPROG.st().tut.geborgen===1&&TLPROG.xp()>0'));
  // im Tutorial wird nicht geschlafen
  await pg.evaluate('openSleep()');await W(500);const m0=await pg.evaluate('JL.monat+"/"+SH.money');
  await pg.evaluate('sleepWahl("monat","tag")');await W(500);
  c('Im Jagdschein-Tutorial: Schlafen geht nicht (Monat und Geld gleich, Meldung)',await pg.evaluate('JL.monat+"/"+SH.money')===m0&&/Jagdschein/.test(await pg.evaluate('document.getElementById("msg").textContent')));
  c('Keine Warnung im Tutorial (trotz getragenem Stück)',await pg.evaluate('getComputedStyle(document.getElementById("slWarn")).display')==='none');
  await pg.shot('LB_5_schlafen_tutorial'+T);
  console.log(bad?bad+' FEHLER':'alle OK');
},{touch:true,w:vp.w||1180,h:vp.h||690});
