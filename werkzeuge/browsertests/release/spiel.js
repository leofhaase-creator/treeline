// Test e): Durchspielen im echten Spiel (Freie Jagd, migriertes Konto): Kanzel, Schuss, Bergen, Wildkammer, Laden, Schlafen, Neuladen
// Aufruf: node spiel.js <mail>   (Konto vorher mit konten_anlegen.py anlegen)
const {W,neu,start,anmelden}=require('./h.js');
const mail=process.argv[2]||'konto4@test.de';
const zustand=pg=>pg.q('JSON.stringify({geld:SH.money,punkte:score,tag:SAVE.tag,uhr:tdClock(TD.min),strecke:report.filter(r=>!r.pend).length,haken:WK.hooks.map(h=>h?h.name:null),carry:WK.carry&&WK.carry.name,items:WK.items.length,ammo:shopRounds(),status:SAVE.status,pending:SAVE.pending})');
(async()=>{const b=await start();let {ctx,pg}=await neu(b);
  await pg.goto('http://localhost:8000/index.html?server=http://localhost:8787&test=1');await anmelden(pg,mail);
  await pg.until('started&&SAVE.gateDone&&HS.ready&&typeof WK!=="undefined"&&!!WK.ext&&GLBA.ready',400);await W(3000);
  await pg.q('(()=>{const n=document.getElementById("tlNewsOk");if(n&&document.getElementById("tlNews").classList.contains("on"))n.click()})()');await W(500);
  console.log('Start:',await zustand(pg));
  // 1) Kanzel
  await pg.q('paused=false;ISLE.cur=1;ISLE.arrive=null;isleSetup();hsSeat&&hsSeat()');await W(4000);await pg.shot('e1_kanzel');
  console.log('Kanzel: zu Fuß?',await pg.q('PL.onFoot'),'Stand',await pg.q('ISLE.cur'));
  // 2) Schuss: Rehbock 70 m vor der Kanzel, Kammer anvisieren, echter Schuss mit fire()
  console.log('Stück:',await pg.q(`(()=>{let a=makeAnimal('rehbock');a.g.userData.animal=a;scene.add(a.g);animals.push(a);
    for(const x of animals)if(x!==a&&x.g.position.y>-100)x.g.position.y-=500;
    const f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();const p=cam.position.clone().addScaledVector(f,70);p.y=heightAt(p.x,p.z);
    a.g.position.copy(p);a.g.rotation.set(0,Math.atan2(f.x,f.z)+Math.PI/2,0);a.v=0;a.state='stand';a.wait=999;a.g.updateMatrixWorld(true);window._ta=a;return a.kk})()`));
  await pg.q("optWant='scope'");await W(2500);
  const schuss=()=>pg.q(`(()=>{const a=window._ta,fr=bodyFrame(a);const t=new THREE.Vector3(0,fr.yB+.42*(fr.yT-fr.yB),fr.zf-.22*(fr.zf-fr.zr));a.g.localToWorld(t);
    const dx=t.x-cam.position.x,dz=t.z-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(t.y-cam.position.y,Math.hypot(dx,dz));cam.lookAt(t);cam.updateMatrixWorld();cool=0;boltT=1;relT=-1;fire();return mag})()`);
  await schuss();await W(1500);await pg.shot('e2_schuss');await W(6000);
  let st=await pg.q('window._ta.state');if(st!=='down'){console.log('nicht liegend ('+st+') – zweiter Schuss');await pg.q('window._ta.wait=999');await schuss();await W(7000);st=await pg.q('window._ta.state')}
  console.log('Schuss: Zustand',st,'Bericht',await pg.q('JSON.stringify(report.slice(-1).map(r=>({n:r.name,wie:r.how,d:r.dist,usd:r.usd})))'));
  await pg.q("optWant=null");await W(1000);
  // 3) Bergen: abbaumen, zum Stück, Bergen-Knopf → Ansicht → Aufnehmen (tragen)
  await pg.q(`(()=>{const a=window._ta;PL.onFoot=true;PL.x=a.g.position.x+1.6;PL.z=a.g.position.z+1.2;document.body.classList.add('walk');updatePirsch(.016);updateInteract();return 1})()`);await W(2500);
  await pg.q('harvestA=harvestA||window._ta;harvest()');await W(3000);await pg.shot('e3_bergen_ansicht');
  const akt=await pg.q('JSON.stringify((window.revActions&&revOpen?revActions(RL()[revI]):[]).map(x=>x.label))');console.log('Bergen: Knöpfe',akt);
  await pg.q('closeReview();wkPickup(window._ta,"trag")');await W(2000);await pg.shot('e4_tragen');
  console.log('Bergen:',await zustand(pg),'XP-Anzeige (Freie Jagd: keine)',await pg.q('getComputedStyle(document.getElementById("tlmLv")).display'));
  // 4) Wildkammer: zur Tür, betreten → Stück an den Haken, Fenster öffnen, zerwirken (aus der Decke) und Teile verkaufen
  await pg.q('(()=>{const d=wkDoorW();PL.x=d.x+1;PL.z=d.z+1;updatePirsch(.016);updateInteract();return actTarget&&actTarget.k})()');await W(1500);
  console.log('Wildkammer-Tür:',await pg.q('actTarget&&actTarget.label'));await pg.q('doAct()');await W(5000);await pg.shot('e5_wildkammer');
  console.log('Wildkammer:',await zustand(pg));
  await pg.q('wkOvOpen(WK.hooks.findIndex(Boolean))');await W(1500);await pg.shot('e6_wildkammer_fenster');
  const geld0=await pg.q('SH.money');
  console.log('Verkaufen-Knöpfe:',await pg.q('JSON.stringify([...document.querySelectorAll("#wkOv button")].map(b=>b.textContent).slice(0,12))'));
  await pg.q('(()=>{const b=[...document.querySelectorAll("#wkOv button")].find(b=>/verkauf/i.test(b.textContent)&&!b.disabled);b&&b.click();return !!b})()');await W(2000);
  console.log('Wildkammer verkauft: Geld',geld0,'→',await pg.q('SH.money'));await pg.shot('e7_wildkammer_verkauft');
  await pg.q('wkOvClose&&wkOvClose(true);wkLeave()');await W(4000);
  // 5) Laden: 20 Schuss Teilmantel kaufen
  // Auf der Insel gibt es den Laden nur am Waffenschrank in der Lodge → erst hinein
  await pg.until('LODGE.int',300);await pg.q('lodgeEnter(true)');await pg.until('LODGE.in',30);await W(3000);await pg.shot('e8a_lodge');
  await pg.q('openShop()');let fr=null;for(let i=0;i<120&&!fr;i++){await W(1000);fr=pg.frames().find(f=>/shop\.html/.test(f.url()))}
  await fr.waitForFunction('document.querySelector("#tabs button")',null,{timeout:300000});await W(2000);
  // ?test=1: 5× auf den Kontostand im Laden tippen → darf kein Geld bringen
  const gT=await fr.evaluate('JSON.parse(localStorage.getItem("ansitz-shop1")).money');for(let i=0;i<6;i++){await fr.evaluate('document.getElementById("money").click()');await W(150)}await W(600);
  console.log('Laden mit ?test=1, 5× auf Kontostand:',gT,'→',await fr.evaluate('JSON.parse(localStorage.getItem("ansitz-shop1")).money'));
  await fr.evaluate(`(()=>{const b=[...document.querySelectorAll('nav button,#tabs button')].find(x=>/Munition/.test(x.textContent));b&&b.click()})()`);await W(2000);
  const g1=await fr.evaluate('JSON.parse(localStorage.getItem("ansitz-shop1")).money');await fr.evaluate(`(()=>{const b=[...document.querySelectorAll('.card button.btn')].find(x=>!x.disabled&&/kaufen|\\$/i.test(x.textContent));b&&b.click();return b&&b.textContent})()`);await W(1200);
  console.log('Laden: Geld',g1,'→',await fr.evaluate('JSON.parse(localStorage.getItem("ansitz-shop1")).money'),'Munition',await fr.evaluate('JSON.stringify(JSON.parse(localStorage.getItem("ansitz-shop1")).ammo)'));await pg.shot('e8_laden');
  await pg.q('closeShop()');await W(2000);
  // 6) Schlafen (in der Lodge am Bett: Fenster direkt öffnen), 8 h
  const vorSchlaf=await zustand(pg);await pg.q('openSleep();$("slRange").value="480";sleepRender()');await W(1200);await pg.shot('e9_schlafen');
  await pg.q('sleepGo()');await W(8000);console.log('Schlafen: vorher',vorSchlaf,'nachher',await zustand(pg));await pg.shot('e10_nach_schlafen');
  // 7) Speichern abwarten, neu laden (angemeldet bleiben) → alles wieder da
  await pg.q('saveNow("test",true)');try{await pg.until('!SAVE.pending&&SAVE.status==="ok"',60)}catch(e){}
  const vorher=await zustand(pg);
  await pg.reload();await pg.until('started&&SAVE.gateDone&&typeof WK!=="undefined"&&!!WK.ext',400);await W(6000);
  await pg.q('(()=>{const n=document.getElementById("tlNewsOk");if(n&&document.getElementById("tlNews").classList.contains("on"))n.click()})()');
  const nachher=await zustand(pg);console.log('Neuladen: vorher',vorher,'\n           nachher',nachher,'Moduswahl?',await pg.q('!!document.getElementById("tlmFrei")'));
  await pg.shot('e11_nach_neuladen');
  console.log('Fehler im Browser:',pg.fehler().slice(0,10).join(' | ')||'keine');
  await b.close()})();
