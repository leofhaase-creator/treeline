const {W,tap,st,lookAt,shoot}=require('../spielmodi/s2.js');const {waitId}=require('../spielmodi/s3.js');const {sec4,sec5}=require('../spielmodi/s4.js');
// Lodge-Alltag: komplettes Jagdschein-Tutorial im Testordner mit Pflicht-Aufbrechen (Schritt „bergen“: Hinweis → Aufbrechen → Auswertung → Aufnehmen) und neuem Bett-Fenster (Schritt „bett“/„bettZu“)
// Kopie von release/tutorial.js, geändert ab dem Schritt „bergen“
// Aufruf: node tutorial.js   (Testordner unter http://localhost:8000/test/; Bilder in $BILDER)
const P='LA_J';const t0=Date.now();const log=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(0)+'s',...a);
require('../spielmodi/h.js')(async pg=>{
  const sh=n=>pg.shot(P+n);
  await pg.goto('http://localhost:8000/test/index.html');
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
  log('Blase im Schritt bergen:',await pg.evaluate('document.getElementById("stT").textContent+" | "+document.getElementById("stD").textContent'));
  await tap(pg,'harvest');await pg.until('getComputedStyle(document.getElementById("wkHinw")).display==="flex"',20);await W(1200);await sh('25b_hinweis');
  log('Hinweis da, Auswertung noch nicht:',await pg.evaluate('JSON.stringify({hinw:getComputedStyle(document.getElementById("wkHinw")).display,rev:revOpen,geb:STUT.kitz.harvested,schritt:STUT_STEPS[STUT.i].id})'));
  log('Ring auf „Aufbrechen“:',await pg.evaluate('(()=>{const r=document.getElementById("stRing").getBoundingClientRect(),b=document.getElementById("wkAufB").getBoundingClientRect();return JSON.stringify({ring:[r.left|0,r.top|0,r.width|0,r.height|0],knopf:[b.left|0,b.top|0,b.width|0,b.height|0],ringAn:getComputedStyle(document.getElementById("stRing")).display})})()'));
  await tap(pg,'wkAufB');await W(1500);await sh('25c_aufbrechen');await waitId(pg,'auswertung');await W(4000);await sh('26_auswertung');log('rev',await st(pg));
  log('Knöpfe in der Auswertung',await pg.evaluate('JSON.stringify([...document.querySelectorAll("#revAct button")].map(b=>b.textContent))'));
  log('Aufnehmen:',await pg.evaluate('(()=>{const b=[...document.querySelectorAll("#revAct button")].find(b=>/Aufnehmen/.test(b.textContent));b&&b.click();return b&&b.textContent})()'));
  await W(2000);await sh('27_getragen');log('nach Aufnehmen',await pg.evaluate('JSON.stringify({trägt:WK.carry&&WK.carry.name,geborgen:TLPROG.st().tut.geborgen,xp:TLPROG.xp()})'));
  await waitId(pg,'karte2');log('Abschnitt 3 fertig');
  // Neuladen mitten im Weg zur Lodge
  await pg.evaluate('saveNow("t",true)');await pg.reload();await pg.until('typeof STUT!=="undefined"&&STUT.on&&HS.ready',200);await W(3000);log('reload',await st(pg));
  await sec4(pg,P+'3');log('Abschnitt 4 fertig');await sec5(pg,P+'4');
  // ---- nach der Urkunde: Wild? ----
  const wild=()=>pg.evaluate('(()=>{const k=ISLE.kanz[ISLE.cur||1],c=k&&k.cl;const alive=animals.filter(a=>a.state!=="down");const lich=c?alive.filter(a=>Math.hypot((a.g.position.x-c.x)/(c.rx*1.6),(a.g.position.z-c.z)/(c.rz*1.6))<1):[];return JSON.stringify({zeit:clockText(),phase:TD.phase,max:tdMaxWild(),wild:alive.length,aufLichtung:lich.length,arten:[...new Set(alive.map(a=>a.k.name))].join(",")})})()');
  log('direkt nach der Urkunde (noch in der Lodge)',await wild());
  await pg.evaluate('lodgeLeave(true)');await W(1500);
  await pg.evaluate('ISLE.cur=1;ISLE.arrive=null;isleSetup();hsSeat()');await W(2000);log('auf der Kanzel',await wild());
  const tK=Date.now();let w=null;for(let i=0;i<30;i++){w=JSON.parse(await wild());if(w.aufLichtung>0)break;await W(4000)}
  log('Wild auf der Lichtung nach',((Date.now()-tK)/1000).toFixed(0)+' s (Testbrowser, sehr langsam):',JSON.stringify(w));
  // ins Fernglas nehmen: nächstes Stück auf der Lichtung
  if(!await pg.evaluate('glassOn()')){await tap(pg,'glass');await W(1500)}
  await pg.evaluate('(()=>{const k=ISLE.kanz[ISLE.cur],c=k.cl;const a=animals.filter(a=>a.state!=="down").sort((p,q)=>Math.hypot(p.g.position.x-c.x,p.g.position.z-c.z)-Math.hypot(q.g.position.x-c.x,q.g.position.z-c.z))[0];if(!a)return;const p=new THREE.Box3().setFromObject(a.g).getCenter(new THREE.Vector3());const dx=p.x-cam.position.x,dz=p.z-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(p.y-cam.position.y,Math.hypot(dx,dz))})()');
  await W(3000);await sh('90_wild_nach_urkunde');log('im Fernglas',await pg.evaluate('document.getElementById("cName").textContent+" | "+document.getElementById("cInfo").textContent'));
  await pg.evaluate('saveNow("t",true)');await W(2000);
  await pg.reload();await pg.until('started&&SAVE.gateDone&&TLMODUS.modus',200);await W(4000);await sh('99_neu');
  log('nach reload',await pg.evaluate('JSON.stringify({on:STUT.on,tut:TLPROG.st().tut,lv:TLPROG.level(),xp:TLPROG.xp(),geld:SH.money,an:animals.length})'));
  await W(30000);log('30 s nach dem Neuladen',await wild());await sh('99_wild_nach_neuladen');
},{touch:true,w:1180,h:690});
