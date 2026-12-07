const {W,tap,st,lookAt,shoot}=require('./s2.js');const {waitId}=require('./s3.js');const {sec4,sec5}=require('./s4.js');
const P='G';const t0=Date.now();const log=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(0)+'s',...a);
require('./h.js')(async pg=>{
  const sh=n=>pg.shot(P+n);
  await pg.goto('http://localhost:8000/test-modi/index.html');
  await pg.until('document.getElementById("tlmStory")',120);await sh('00_wahl');await pg.evaluate('document.getElementById("tlmStory").click()');
  await pg.until('typeof STUT!=="undefined"&&STUT.on&&HS.ready',200);await W(2500);await sh('01_start');
  // 1) Knöpfe
  await tap(pg,'stBtn');await waitId(pg,'glas');await W(800);await sh('02_glas');
  await tap(pg,'glass');await waitId(pg,'messen');await W(1500);await sh('03_messen');
  await waitId(pg,'wegpunkt');await tap(pg,'wpBtn');await waitId(pg,'anschlag');await W(800);await sh('04_anschlag');
  await tap(pg,'glass');await W(1500);await tap(pg,'zoom');await waitId(pg,'zoom');await W(800);
  await tap(pg,'zoom');await waitId(pg,'fleck');await W(800);await sh('05_fleck');
  await tap(pg,'zeroC');await waitId(pg,'laden');await tap(pg,'amN');await waitId(pg,'herz');await W(800);await sh('06_herz');
  await tap(pg,'hrC');await waitId(pg,'sicht');await tap(pg,'visC');await waitId(pg,'wind');await W(800);await sh('07_wind');
  await tap(pg,'wind');await waitId(pg,'karte');await W(800);await sh('08_karte');
  await tap(pg,'mmCv');await waitId(pg,'karteZu');await tap(pg,'mapX');await waitId(pg,'pruefung');log('Abschnitt 1 fertig');
  // 2) Prüfung
  await pg.until('STUT.ex',60);if(await pg.evaluate('optWant==="scope"')){await tap(pg,'zoom');await W(800)}
  if(!await pg.evaluate('glassOn()')){await tap(pg,'glass');await W(1500)}
  await lookAt(pg,'ricke');await waitId(pg,'ansprechen');await W(1500);await sh('10_ansprechen');
  await pg.evaluate('window._r=STUT.ricke');log('vor falsch',await pg.evaluate('JSON.stringify({la:!!lookA&&lookA===STUT.ricke,ans:getComputedStyle(document.getElementById("stAns")).display})'));
  await pg.evaluate('document.querySelector("#stAns [data-a=kitz]").click()');await W(1000);await sh('11_falsch');log('toast',await pg.evaluate('document.getElementById("tlmToast")&&document.getElementById("tlmToast").style.display'));
  await pg.until('STUT.ex&&STUT.ricke&&STUT.ricke!==window._r&&STUT_STEPS[STUT.i].id==="ansprechen"',40);await W(1500);
  if(!await pg.evaluate('glassOn()')){await tap(pg,'glass');await W(1500)}
  await lookAt(pg,'ricke');await W(800);await pg.evaluate('document.querySelector("#stAns [data-a=ricke]").click()');await W(800);
  await lookAt(pg,'kitz');await W(800);await pg.evaluate('document.querySelector("#stAns [data-a=kitz]").click()');await waitId(pg,'erlegen');
  await tap(pg,'glass');await W(1500);await tap(pg,'zoom');await W(1200);await tap(pg,'zoom');await W(1500);await lookAt(pg,'kitz');await W(1500);await sh('12_kammer');
  await shoot(pg,'kitz',4);await W(2500);await sh('13_vorbei');log('vorbei',await st(pg));
  await pg.until('STUT.ex&&STUT.mark',40);await W(1500);
  await shoot(pg,'kitz',0);await W(3500);await sh('14_treffer');await waitId(pg,'abbaumen');log('Abschnitt 2 fertig',await st(pg));
  // 3) Nachsuche
  await W(1500);if(await pg.evaluate('optWant==="scope"')){await tap(pg,'zoom');await W(1200)}
  await pg.evaluate('yaw=hsYaw()+Math.PI;pitch=-.1');await pg.until('actTarget&&actTarget.k==="door"',20);await W(800);await sh('20_abbaumen');await tap(pg,'act');
  await waitId(pg,'zumAnschuss');await W(1500);
  await pg.evaluate('(()=>{const s=STUT_ans();const dx=s.x-PL.x,dz=s.z-PL.z,L=Math.hypot(dx,dz);PL.x=s.x-dx/L*25;PL.z=s.z-dz/L*25;cam.position.x=PL.x;cam.position.z=PL.z;yaw=Math.atan2(-dx,-dz);pitch=-.05})()');await W(2000);await sh('21_zumAnschuss');
  await pg.evaluate('(()=>{const s=STUT_ans();const dx=s.x-PL.x,dz=s.z-PL.z,L=Math.hypot(dx,dz);PL.x=s.x-dx/L*2;PL.z=s.z-dz/L*2;cam.position.x=PL.x;cam.position.z=PL.z;yaw=Math.atan2(-dx,-dz);pitch=-.6})()');
  await waitId(pg,'anschuss');await pg.until('actTarget&&actTarget.k==="ans"',20);await W(800);await sh('22_anschuss');await tap(pg,'act');
  await pg.until('getComputedStyle(document.getElementById("ansCard")).display!=="none"',90);await W(800);await sh('23_ansKarte');
  await tap(pg,'ansOk');await waitId(pg,'schweiss');
  await pg.evaluate('(()=>{const p=STUT.kitz.g.position;const dx=p.x-PL.x,dz=p.z-PL.z,L=Math.hypot(dx,dz);if(L>6){PL.x=p.x-dx/L*6;PL.z=p.z-dz/L*6}cam.position.x=PL.x;cam.position.z=PL.z;yaw=Math.atan2(-(p.x-PL.x),-(p.z-PL.z));pitch=-.3})()');await W(1500);await sh('24_schweiss');
  await pg.evaluate('(()=>{const p=STUT.kitz.g.position;const dx=p.x-PL.x,dz=p.z-PL.z,L=Math.hypot(dx,dz)||1;PL.x=p.x-dx/L*2.5;PL.z=p.z-dz/L*2.5;cam.position.x=PL.x;cam.position.z=PL.z;yaw=Math.atan2(-dx,-dz);pitch=-.45})()');
  await waitId(pg,'bergen');await pg.until('getComputedStyle(document.getElementById("harvest")).display!=="none"',20);await W(800);await sh('25_bergen');
  await tap(pg,'harvest');await waitId(pg,'auswertung');await W(4000);await sh('26_auswertung');log('rev',await st(pg));
  if(await pg.evaluate('getComputedStyle(document.getElementById("revOv")).display!=="none"'))await tap(pg,'revClose');
  await waitId(pg,'karte2');log('Abschnitt 3 fertig');
  // Neuladen mitten im Weg zur Lodge
  await pg.evaluate('saveNow("t",true)');await pg.reload();await pg.until('typeof STUT!=="undefined"&&STUT.on&&HS.ready',200);await W(3000);log('reload',await st(pg));
  await sec4(pg,P+'3');log('Abschnitt 4 fertig');await sec5(pg,P+'4');
  await pg.reload();await pg.until('started&&SAVE.gateDone&&TLMODUS.modus',200);await W(4000);await sh('99_neu');
  log('nach reload',await pg.evaluate('JSON.stringify({on:STUT.on,tut:TLPROG.st().tut,lv:TLPROG.level(),xp:TLPROG.xp(),geld:SH.money,an:animals.length})'));
},{touch:true,dsf:2});
