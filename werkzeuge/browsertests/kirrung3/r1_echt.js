// Release Kirrung: echtes Spiel (Hauptordner) mit Ersatz-Server: Start, Anmeldung, alter v5-Stand → Migration v6, Was ist neu, Einstellungen, Kirrung vor Kanzel 1
// Vorher: werkzeuge/prep_play.sh, /tmp/play auf :8000, ersatz_server.py auf :8787, Konto alt5@test.de mit v5-Stand
const {W,neu,start,anmelden}=require('../release/h.js');const cp=require('child_process');
const db=m=>JSON.parse(cp.execFileSync('psql',['-X','-At','-h','/tmp','-p','5433','-U','postgres','-c',`select json_build_object('version',k.version,'s',k.spielstand) from treeline_konten k join auth.users u on u.id=k.user_id where u.email='${m}'`]).toString());
(async()=>{const b=await start();const {pg}=await neu(b,{w:1180,h:820,touch:true});try{
  // Gerät kennt das Spiel schon (letztes „Was ist neu“ 07.12.)
  await pg.addInitScript(()=>{if(!localStorage.getItem('treeline-neu'))localStorage.setItem('treeline-neu','2026-12-07')});
  console.log('Server vorher: Version',db('alt5@test.de').version);
  await pg.goto('http://localhost:8000/index.html?server=http://localhost:8787');
  console.log('Testordner-Hilfen im echten Spiel:',await pg.q('!!window.TL_TESTORDNER||!!document.getElementById("tTestBtn")||typeof tGastLaden!=="undefined"'));
  await anmelden(pg,'alt5@test.de');
  await pg.until('started&&SAVE.gateDone&&HS.ready&&typeof WK!=="undefined"&&!!WK.ext&&GLBA.ready',400);await W(3000);
  console.log('Was ist neu:',await pg.q(`(()=>{const n=document.getElementById('tlNews');return (n&&n.classList.contains('on'))+' · '+(n?n.innerText.split('\\n').slice(0,3).join(' | ')+' … Einträge '+n.querySelectorAll('h3').length:'')})()`));
  await pg.q('(()=>{const n=document.getElementById("tlNewsOk");if(n)n.click()})()');await W(500);
  console.log('Stand:',await pg.q(`JSON.stringify({v:SAVE.cur&&SAVE.cur.v,geld:SH.money,strecke:(SAVE.cur.strecke||[]).length,tag:SAVE.tag,modus:TLMODUS.modus,kirrung:SAVE.cur.kirrung,waffen:SH.weapons,nullung:SAVE.cur.nullung})`));
  // Einstellungen über das Zahnrad
  await pg.q(`document.getElementById('gearBtn').click()`);await W(900);
  console.log('Einstellungen:',await pg.q(`[...document.querySelectorAll('#stTabs button')].map(b=>b.textContent).join(' ')+' · Steuerung anpassen '+!!document.getElementById('stLay')+' · Schultern-Option '+!!document.getElementById('stAuto')+' · Anschüsse löschen '+!!document.querySelector('#stAnsR button')`));
  await pg.q(`document.getElementById('sOk').click()`);await W(600);
  // Kanzel 1 mit Kirrung
  await pg.q('paused=false;if(LODGE.in&&typeof lodgeLeave==="function")lodgeLeave();ISLE.cur=0;ISLE.arrive=null;isleSetup();hsSeat&&hsSeat()');await W(3000);
  await pg.until('KIRRUNG.stelle',90);
  console.log('Kirrung:',await pg.q(`(()=>{const st=KIRRUNG.stelle(),d=Math.hypot(st.x-cam.position.x,st.z-cam.position.z);return 'Kanzel '+KIRRUNG.kanzel+', Abstand '+d.toFixed(0)+' m, Ware '+KIRRUNG.ware.length})()`));
  await pg.q(`(()=>{const st=KIRRUNG.stelle(),dx=st.x-cam.position.x,dz=st.z-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(heightAt(st.x,st.z)+.4-cam.position.y,Math.hypot(dx,dz))*.6;return 1})()`);await W(4000);
  await pg.shot('r1_echt_kanzel1');
  await pg.q('saveNow&&saveNow("test")');await W(4000);
  const s=db('alt5@test.de');console.log('Server nachher: Version',s.version,'Stand v',s.s.v,'Geld',s.s.geld,'Strecke',s.s.strecke.length,'kirrung',JSON.stringify(s.s.kirrung).slice(0,80));
}catch(e){console.log('FEHLER',e.message);await pg.shot('r1_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
