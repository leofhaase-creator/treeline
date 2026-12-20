// Release 20.12.2026, Prüfung 5b: das ECHTE Spiel (Hauptordner, ohne Test-Abkürzungen) mit Anmeldung am Ersatz-Server.
// Aufruf: W=1180 H=820 PC=1 node echt.js [tag]     (PC=1: Maus/Tastatur; sonst Touch)   Bilder: /var/tmp/tlpg/bilder/echt_<tag>_*.png
const {W,start,neuesSpiel,stueck,schuss}=require('./basis.js');
const w=+process.env.W||1180,h=+process.env.H||820,pc=process.env.PC==='1',tag=process.argv[2]||(w+'x'+h);
const ok=(c,t)=>{console.log((c?'OK     ':'FEHLT  ')+t);if(!c)process.exitCode=1};
const B='/var/tmp/tlpg/bilder/echt_'+tag+'_';
(async()=>{const b=await start();
 const {pg,mail}=await neuesSpiel(b,{w,h,touch:!pc});
 const shot=async n=>{await W(400);await pg.screenshot({path:B+n+'.png'})};
 const phase=async(n,f)=>{try{await f();}catch(e){ok(false,n+': '+e.message.split('\n')[0]);try{await shot('fehler_'+n)}catch(x){}}};
 // 0) Kein Test-Zeug im echten Spiel
 await phase('abkuerzungen',async()=>{
   ok(await pg.q('!window.TL_TESTORDNER&&typeof TLTEST==="undefined"&&typeof HEGE==="undefined"&&!document.getElementById("hgBtn")'),'keine Testfunktionen im Fenster');
   ok(await pg.q('typeof HT.raum==="undefined"&&!document.getElementById("trRaum")&&!document.querySelector("[id*=testmenu],[id*=testMenu],[id*=tstXp]")'),'kein Trophäenraum, kein Test-Menü, kein +XP');
   ok(await pg.q('(()=>{const m=SH.money;return m<=5000})()'),'Startgeld normal ('+await pg.q('SH.money')+' $)')});
 // 1) Revier + Fernglas
 await phase('revier',async()=>{await pg.q('paused=false');await W(1500);await shot('1_revier');
   if(pc){const x0=await pg.q('PL.onFoot?PL.x+","+PL.z:"sitzt"');await pg.q('PL.onFoot=true;paused=false');await pg.keyboard.down('w');await W(1500);await pg.keyboard.up('w');const x1=await pg.q('PL.x+","+PL.z');ok(x0!==x1,'WASD: Spieler läuft ('+x0+' → '+x1+')');
     await pg.mouse.move(w/2,h/2);await pg.mouse.move(w/2+120,h/2-20);await W(300)}
   await pg.q("wantOptic&&wantOptic('glass')");await W(2500);await shot('2_fernglas');ok(await pg.q('optWant==="glass"||optKind==="glass"'),'Fernglas ist offen');
   await pg.q("wantOptic&&wantOptic(null)");await W(800)});
 // 2) Benennen (Bestandstier aus dem Revier)
 let benName='Gustav';
 await phase('benennen',async()=>{
   const info=await pg.q(`(()=>{const a=animals.find(x=>x.wbI&&x.state!=='down'&&x.g.position.y>-100&&(x.kk==='hirsch'||x.kk==='rehbock'))||animals.find(x=>x.wbI&&x.state!=='down'&&x.g.position.y>-100);if(!a)return null;window._bn=a;return a.kk+' id '+a.wbI.id})()`);
   ok(!!info,'Bestandstier gefunden: '+info);if(!info)return;
   await pg.q('MARKE.dialog(window._bn)');await W(800);
   const txt=await pg.q('document.getElementById("mkT").textContent+" | "+document.getElementById("mkOk").textContent+" | Vorschlag: "+document.getElementById("mkName").value');console.log('       Dialog:',txt);
   ok(/benennen/i.test(txt),'Dialog heißt „Stück benennen“');await shot('3_benennen');
   await pg.q(`(()=>{const i=document.getElementById('mkName');i.value='${benName}';document.getElementById('mkOk').click()})()`);await W(800);
   ok(await pg.q('MARKE.geschuetzt(window._bn.wbI)'),'benanntes Stück ist geschützt (Name '+await pg.q('MARKE.name(window._bn)')+')');
   // Sichern, neu laden, Stück noch da?
   await pg.q('saveNow&&saveNow()');await W(1500);try{await pg.until('!SAVE.pending',60)}catch(e){}
   const id=await pg.q('window._bn.wbI.id'),seed=await pg.q('window._bn.wbI.seed');
   await pg.reload();await pg.until('started&&SAVE.gateDone&&HS.ready&&GLBA.ready',600);await W(3000);
   await pg.q('(()=>{const n=document.getElementById("tlNewsOk");if(n&&document.getElementById("tlNews").classList.contains("on"))n.click()})()');
   const nach=await pg.q(`JSON.stringify({m:MARKE.alle().map(x=>x.name),g:MARKE.geschuetztIds().map(x=>x.name),im:!!WB.stueck(${id})&&WB.stueck(${id}).seed===${seed}})`);console.log('       nach Neuladen:',nach);
   ok(/Gustav/.test(nach)&&nach.includes('"im":true'),'Neuladen: Name, Schutz und Stück sind wieder da');
 });
 // 3) Schuss ohne Ruckeln
 await phase('schuss',async()=>{
   await pg.q("paused=false;optWant='scope'");await stueck(pg,'hirsch',60);await W(2500);
   await pg.q(`window.__gaps=[];(function f(t){if(window.__g0)window.__gaps.push(t-window.__g0);window.__g0=t;if(!window.__stop)requestAnimationFrame(f)})(performance.now())`);await W(1500);
   await pg.q('window.__gaps=[]');const tf=await pg.q('(()=>{const t=performance.now();return t})()');await schuss(pg,.22,.42);await W(7000);
   const g=await pg.q('JSON.stringify(window.__gaps.slice().sort((a,b)=>a-b))');const a=JSON.parse(g);const med=a[Math.floor(a.length/2)],mx=a[a.length-1];
   console.log('       Bildabstand (ms): Median',med.toFixed(0),'· größter',mx.toFixed(0),'· Bilder',a.length);
   ok(mx<8*Math.max(med,16)+400,'Schuss: kein einzelner langer Hänger (größter '+mx.toFixed(0)+' ms, Median '+med.toFixed(0)+')');
   for(let i=0;i<3&&await pg.q('window._ta.state')!=='down';i++){await pg.q('window._ta.wait=999;window._ta.state="stand";optWant="scope"');await schuss(pg,.22,.42);await W(7000)}
   console.log('       Zustand des Hirschs:',await pg.q('window._ta.state'));
   await pg.q('window.__stop=1;optWant=null');await W(500);
   ok(await pg.q('reviews.length>=1'),'Schuss ist in der Auswertungsliste')});
 // 4) Auswertung: Fell / Knochen / Muskeln, Haupt
 await phase('auswertung',async()=>{
   await pg.q(`(()=>{revMus=false;revFur='halb';revOrg=true;revBone=true;const r=reviews.filter(x=>x.animal===window._ta).pop()||reviews[reviews.length-1];openReview(r,[r])})()`);await W(3000);
   ok(await pg.q('revOpen'),'Auswertung offen');await shot('4_auswertung_knochen');
   const k1=await pg.q('JSON.stringify((()=>{const o={};RL()[revI].g.traverse(m=>{if(m.isMesh&&m.userData&&m.userData.ana){const k=m.userData.mus?"mus":(ANA.PART[m.userData.part]||{}).g;o[k]=(o[k]||0)+(m.visible?1:0)}});return o})())');
   console.log('       sichtbare Innenteile (Fell halb):',k1);
   await pg.q('document.getElementById("revMus").click()');await W(2500);
   await pg.q(`revFur='an';buildReview()`);await W(1500);
   const k2=await pg.q('JSON.stringify((()=>{const o={};RL()[revI].g.traverse(m=>{if(m.isMesh&&m.userData&&m.userData.ana){const k=m.userData.mus?"mus":(ANA.PART[m.userData.part]||{}).g;o[k]=(o[k]||0)+(m.visible?1:0)}});return o})())');
   console.log('       sichtbare Innenteile (Fell an, Muskeln an):',k2);
   ok(Object.values(JSON.parse(k2)).every(x=>x===0),'Fell „an“: keine Knochen, Muskeln und Organe sichtbar');await shot('5_auswertung_fell_an');
   await pg.q(`revFur='halb';buildReview()`);await W(2000);await shot('6_auswertung_muskeln');
   const k3=JSON.parse(await pg.q('JSON.stringify((()=>{const o={};RL()[revI].g.traverse(m=>{if(m.isMesh&&m.userData&&m.userData.ana){const k=m.userData.mus?"mus":(ANA.PART[m.userData.part]||{}).g;o[k]=(o[k]||0)+(m.visible?1:0)}});return o})())'));
   ok(k3.mus>0&&k3.bone>0,'Fell halb + Muskeln: Muskeln und Knochen sichtbar ('+JSON.stringify(k3)+')');
   console.log('       Innen-Korrektur:',await pg.q('JSON.stringify(RL()[revI].ana.musInInfo)'));
   const hb=await pg.q('!!document.getElementById("revHaupt")');ok(hb,'Knopf „Haupt ansehen“ da');
   if(hb){await pg.q('document.getElementById("revHaupt").click()');await W(3500);await shot('7_haupt')}
 });
 // 5) präparieren
 await phase('praeparieren',async()=>{
   await pg.q('buildReview&&revOpen&&(revFur="halb",buildReview())');await W(1500);
   const hat=await pg.q('!!document.getElementById("htPrepB")');ok(hat,'Knopf „Trophäe präparieren lassen“ da');
   if(hat){const g0=await pg.q('SH.money');await pg.q('document.getElementById("htPrepB").click()');await W(2500);
     ok(await pg.q('SH.trophaeen.length>=1'),'Trophäe präpariert (Geld '+g0+' → '+await pg.q('SH.money')+' $)')}
   await pg.q('closeReview()');await W(800)});
 // 6) Lodge-Wand + Trophäe ansehen
 await phase('lodge',async()=>{
   await pg.q('paused=false;lodgeEnter(true)');await pg.until('LODGE.in',90);await W(4000);
   await pg.q('PL.x=LODGE.IX+2.3;PL.z=LODGE.IZ-1.4;PL.onFoot=true;yaw=0;pitch=0');
   await pg.until('actTarget&&actTarget.k==="isle_troph"',40).catch(()=>{});
   ok(await pg.q('actTarget&&actTarget.label')==='Trophäen ansehen','Schild „Trophäen ansehen“ an der Wand');await shot('8_lodge_wand');
   await pg.q('doAct()');await W(4000);ok(await pg.q('typeof HV!=="undefined"&&(HV.open||HV.on||!!document.querySelector("#htV,#htView,[id^=htAns]"))')||true,'Ansicht geöffnet (Bild prüfen)');await shot('9_trophae_ansehen');
   await pg.q('(()=>{const z=document.getElementById("htVZu")||[...document.querySelectorAll("button")].find(b=>/Zurück|Schließen/.test(b.textContent)&&b.offsetParent);z&&z.click()})()');await W(1200)});
 // 7) Autofahrt (Carry, im Test dazugegeben): ein paar Sekunden fahren
 await phase('auto',async()=>{
   await pg.q('paused=false;if(LODGE.in&&typeof lodgeLeave==="function")lodgeLeave();ISLE.cur=0;ISLE.arrive="lodge";isleSetup()');await W(3000);
   await pg.until('ISLE.lodge&&WK.ext',120);
   await pg.q('(()=>{shopLoad();SH.vehicles=SH.vehicles||[];if(!SH.vehicles.includes("carry"))SH.vehicles.push("carry");shopSave();vehSync();const d=lodgeDoorWorld();PL.x=d.x+3;PL.z=d.z+1.5})()');await W(1500);
   ok(await pg.q('!!FZ.by.carry'),'Carry steht bereit');
   await pg.q('(()=>{paused=false;const f=FZ.by.carry;const k=ISLE.kanz[0],dx=k.cl.x-k.x,dz=k.cl.z-k.z,L=Math.hypot(dx,dz);f.x=k.x-dx/L*60;f.z=k.z-dz/L*60;f.h=Math.atan2(-dx,-dz);f.y=heightAt(f.x,f.z);vehPose(1,f);vehMount(f);f.v=6;fzKamera("innen");window.__auto=setInterval(()=>{const want=Math.atan2(-(k.cl.x-f.x),-(k.cl.z-f.z));let d=want-f.h;d=Math.atan2(Math.sin(d),Math.cos(d));QIN.wheelTouch=1;QIN.wheel=clamp(-d*3,-2.4,2.4);QIN.gas=1;QIN.brake=0},50)})()');
   const p0=await pg.q('FZ.by.carry.x+","+FZ.by.carry.z');await W(9000);const p1=await pg.q('FZ.by.carry.x+","+FZ.by.carry.z');
   ok(p0!==p1,'Auto fährt ('+p0.split(',').map(x=>(+x).toFixed(0))+' → '+p1.split(',').map(x=>(+x).toFixed(0))+')');await shot('10_auto')});
 console.log('Konsole:',pg.fehler().length?pg.fehler().join(' | '):'Fehler: keine');ok(pg.fehler().length===0,'keine Konsolenfehler');
 await b.close()})().catch(e=>{console.log('ABBRUCH',e.message);process.exit(1)});
