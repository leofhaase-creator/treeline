const {W,tap,st,lookAt,shoot}=require('../spielmodi/s2.js');const {waitId}=require('../spielmodi/s3.js');
// Block 5: komplettes Story-Tutorial auf der Insel (Testordner) mit der begehbaren Jagdhütte, bis zur Urkunde. Kopie von lodge_alltag/tutorial.js; Abschnitt 4 und 5 laufen in die Hütte statt „Lodge betreten“
// Aufruf: BILDER=… node tutorial_insel.js (Testordner unter http://localhost:8000/test/)
const GEH="window.__geh=(X,Z)=>{optWant=null;joy.x=0;joy.y=-1;for(let i=0;i<500&&Math.hypot(X-PL.x,Z-PL.z)>.2;i++){yaw=Math.atan2(-(X-PL.x),-(Z-PL.z));updatePirsch(.033)}joy.y=0;return +Math.hypot(X-PL.x,Z-PL.z).toFixed(2)};";
const PLATZ={shop:[2.6,.7,4.05,.72],bed:[2.2,1.6,3.44,2.35],tv:[-2.2,1.6,-4,2.55],stand:[3.3,-2.2,3.46,-3.4]};
const stelle=async(pg,k)=>{const [x,z,a,b]=PLATZ[k];await pg.evaluate(GEH+`(()=>{const h=INSELHAUS.huette;for(const q of [[1.5,1.2],[${x},${z}]]){const p=h.welt(q[0],q[1]);__geh(p.x,p.z)}const w=h.welt(${a},${b});yaw=Math.atan2(-(w.x-PL.x),-(w.z-PL.z));pitch=0})()`);await pg.until('actTarget&&actTarget.k==="rv"',20)};
const P='TI_';const sec4=async(pg,pre)=>{
  await tap(pg,'mmCv');await waitId(pg,'lodgeWp');await W(1500);await pg.shot(pre+'d1_karte');
  const r=await pg.evaluate('(()=>{const p=MAPV.pins.find(q=>q.t==="lodge"),r=document.getElementById("mapCv").getBoundingClientRect();return [r.left+p.px,r.top+p.py]})()');
  await pg.touchscreen.tap(r[0],r[1]);await pg.until('getComputedStyle(document.getElementById("mpWp")).display!=="none"',20);await W(800);await pg.shot(pre+'d2_pop');
  await tap(pg,'mpWp');await waitId(pg,'karteZu2');await W(800);await pg.shot(pre+'d3_wp');
  await tap(pg,'mapX');await waitId(pg,'richtung');await W(1500);await pg.shot(pre+'d4_richtung');
  await pg.evaluate('(()=>{const w=STUT_lodgeWp();const dx=w.x-PL.x,dz=w.z-PL.z;yaw=Math.atan2(-dx,-dz);pitch=-.02})()');
  await waitId(pg,'laufen');await W(1500);await pg.shot(pre+'d5_laufen');
  // ein Stück näher (Zahl wird kleiner), dann zur Tür
  await pg.evaluate('(()=>{const w=STUT_lodgeWp();const dx=w.x-PL.x,dz=w.z-PL.z;PL.x+=dx*.6;PL.z+=dz*.6;cam.position.x=PL.x;cam.position.z=PL.z})()');await W(2500);await pg.shot(pre+'d6_naeher');
  await pg.evaluate('(()=>{const d=lodgeDoorWorld();PL.x=d.x;PL.z=d.z+2.2;cam.position.x=PL.x;cam.position.z=PL.z;yaw=0;pitch=-.05})()');
  await waitId(pg,'betreten');await pg.until('LODGE.ready&&INSELHAUS.huette.A',120);await W(1000);await pg.shot(pre+'d7_tuer');
  console.log('Weg in die Hütte',await pg.evaluate(GEH+`(()=>{const h=INSELHAUS.huette,o=[];for(const [x,z] of [[-3.5,8],[-3.5,4.8],[0,4.4],[0,1.8]]){const p=h.welt(x,z);o.push(__geh(p.x,p.z))}return o.join()})()`));await waitId(pg,'schrank',60);await W(2500);
};
const sec5=async(pg,pre)=>{
  if(!process.env.AB){await pg.shot(pre+'e0_lodge');
  await stelle(pg,'shop');await W(800);await pg.shot(pre+'e1_schrank');await tap(pg,'act');
  await waitId(pg,'schrankZu',60);await pg.until('document.getElementById("shopFr").contentDocument&&document.getElementById("shopFr").contentDocument.querySelector(".card")',120);await W(2500);await pg.shot(pre+'e2_laden');
  await pg.evaluate('closeShop()');await waitId(pg,'bett');
  await stelle(pg,'bed');await W(800);await pg.shot(pre+'e3_bett');await tap(pg,'act');await waitId(pg,'bettZu');await W(800);await pg.shot(pre+'e4_schlafen');
  await tap(pg,'sleepNo');await waitId(pg,'tv')}
await pg.until('["tv","tuer"].includes(STUT_STEPS[STUT.i].id)',40);   // nach dem Neuladen gibt es keine Schüsse mehr, dann rückt der Schritt von selbst weiter
  await waitId(pg,'tuer',240);
  await stelle(pg,'stand');await W(800);await pg.shot(pre+'e6_tuer');await tap(pg,'act');await waitId(pg,'level');await W(1200);await pg.shot(pre+'e7_level');
  await tap(pg,'tlmLv');await waitId(pg,'forschen');await W(1500);await pg.shot(pre+'e8_baum');
  {const r=await pg.evaluate('(()=>{const r=document.querySelector(\'#tlmInner .tlmK[data-k="lampe"]\').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()');await pg.touchscreen.tap(r[0],r[1])}await W(1000);await pg.shot(pre+'e9_lampe');
  await pg.until('document.getElementById("tlmDo")',20);await tap(pg,'tlmDo');await waitId(pg,'baumZu');await W(800);
  await tap(pg,'tlmClose');await waitId(pg,'knoepfe');await tap(pg,'stBtn');await waitId(pg,'urkunde');await W(2500);await pg.shot(pre+'f1_urkunde');
  console.log('urkunde',await st(pg));
  await tap(pg,'tlGo');await W(1500);
  console.log('fertig',await pg.evaluate('JSON.stringify({on:STUT.on,tut:TLPROG.st().tut,lv:TLPROG.level(),xp:TLPROG.xp(),fp:TLPROG.fp(),erf:TLPROG.st().erforscht})'));await pg.shot(pre+'f2_frei');
};
const t0=Date.now();const log=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(0)+'s',...a);
require('../spielmodi/h.js')(async pg=>{
  const sh=n=>pg.shot(P+n);
  await pg.goto('http://localhost:8000/test/index.html');
  await pg.until('document.getElementById("tlmStory")',120);await sh('00_wahl');await pg.evaluate('document.getElementById("tlmStory").click()');
  await pg.until('typeof STUT!=="undefined"&&STUT.on&&HS.ready',200);await W(2500);await sh('01_start');
  if(process.env.AB){await pg.until('LODGE.ready',120);await pg.evaluate('STUT_go(STUT_STEPS.findIndex(s=>s.id==="tv"),{setup:true})');await W(3000);return sec5(pg,P+'4')}   // AB=1: nur ab dem Fernseher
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
  await tap(pg,'ansOk');await waitId(pg,'schweiss',60);
  await pg.evaluate('(()=>{const p=STUT.kitz.g.position;const dx=p.x-PL.x,dz=p.z-PL.z,L=Math.hypot(dx,dz);if(L>6){PL.x=p.x-dx/L*6;PL.z=p.z-dz/L*6}cam.position.x=PL.x;cam.position.z=PL.z;yaw=Math.atan2(-(p.x-PL.x),-(p.z-PL.z));pitch=-.3})()');await W(1500);await sh('24_schweiss');
  await pg.evaluate('(()=>{const p=STUT.kitz.g.position;const dx=p.x-PL.x,dz=p.z-PL.z,L=Math.hypot(dx,dz)||1;PL.x=p.x-dx/L*2.5;PL.z=p.z-dz/L*2.5;cam.position.x=PL.x;cam.position.z=PL.z;yaw=Math.atan2(-dx,-dz);pitch=-.45})()');
  await waitId(pg,'bergen');await pg.until('getComputedStyle(document.getElementById("harvest")).display!=="none"',20);await W(800);await sh('25_bergen');
  log('Blase im Schritt bergen:',await pg.evaluate('document.getElementById("stT").textContent+" | "+document.getElementById("stD").textContent'));
  await tap(pg,'harvest');await pg.until('getComputedStyle(document.getElementById("wkHinw")).display==="flex"',20);await W(1200);await sh('25b_hinweis');
  log('Hinweis da, Auswertung noch nicht:',await pg.evaluate('JSON.stringify({hinw:getComputedStyle(document.getElementById("wkHinw")).display,rev:revOpen,geb:STUT.kitz.harvested,schritt:STUT_STEPS[STUT.i].id})'));
  log('Ring auf „Aufbrechen“:',await pg.evaluate('(()=>{const r=document.getElementById("stRing").getBoundingClientRect(),b=document.getElementById("wkAufB").getBoundingClientRect();return JSON.stringify({ring:[r.left|0,r.top|0,r.width|0,r.height|0],knopf:[b.left|0,b.top|0,b.width|0,b.height|0],ringAn:getComputedStyle(document.getElementById("stRing")).display})})()'));
  await tap(pg,'wkAufB');await W(1500);await sh('25c_aufbrechen');await waitId(pg,'auswertung',240);await W(4000);await sh('26_auswertung');log('rev',await st(pg));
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
