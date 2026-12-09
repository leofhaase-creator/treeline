// Release Fahrzeuge (Teil 2, nach r2_echt): echtes Spiel, neu öffnen → (Hauptordner) mit Ersatz-Server: Start, Anmeldung, alter v6-Stand (Quad + Futter auf dem Quad) → v7,
// Was ist neu, Carry im Laden kaufen, fahren (innen + außen), Wild aufladen, speichern, Neustart → alle Fahrzeuge an der Lodge, Ladung noch drauf.
// Vorher: werkzeuge/prep_play.sh, /tmp/play auf :8001, ersatz_server.py auf :8787, Konto alt6@test.de mit v6-Stand (r2_konto.py)
const {W,neu,start,anmelden}=require('../release/h.js');const cp=require('child_process');
const URL='http://localhost:8001/index.html?server=http://localhost:8787';
const db=m=>JSON.parse(cp.execFileSync('psql',['-X','-At','-h','/tmp','-p','5433','-U','postgres','-c',`select json_build_object('version',k.version,'s',k.spielstand) from treeline_konten k join auth.users u on u.id=k.user_id where u.email='${m}'`]).toString());
const gate='(document.getElementById("kM")&&document.getElementById("tlGate").classList.contains("on"))';
// Nach dem Neuladen: angemeldet bleibt man (dann startet das Spiel von selbst), sonst neu anmelden
async function neustartFertig(pg){await pg.until(bereit+'||'+gate,400);await W(3000);if(await pg.q(gate+'&&!('+bereit+')')){await anmelden(pg,'alt6@test.de')}await pg.until(bereit,400)}
const bereit='started&&SAVE.gateDone&&HS.ready&&typeof WK!=="undefined"&&!!WK.ext&&GLBA.ready&&typeof FZ!=="undefined"&&FZ.by.quad.ready';
(async()=>{const b=await start();const {pg}=await neu(b,{w:1180,h:820,touch:true});try{
  await pg.addInitScript(()=>{localStorage.setItem('treeline-neu','2026-12-09')});
  console.log('Server: Version',db('alt6@test.de').version);
  await pg.goto(URL);await neustartFertig(pg);await pg.q('paused=false;ISLE.cur=0;ISLE.arrive="lodge";isleSetup()');await W(2500);
  await pg.until('ISLE.lodge&&FZ.list.filter(f=>f.owned).every(f=>f.ready)',240);await W(1500);
  console.log('Nach Neustart:',await pg.q(`(()=>{const L=FZ.list.filter(f=>f.owned);const o=L.map(f=>{const p=fzParkSpot(f.id);return f.id+(Math.hypot(f.x-p.x,f.z-p.z)<.05&&Math.abs(f.h-p.h)<.01?' an der Lodge':' NICHT an der Lodge')});let ov=[];
    for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(new THREE.Box3().setFromObject(L[i].g).intersectsBox(new THREE.Box3().setFromObject(L[j].g)))ov.push(L[i].id+'/'+L[j].id);
    return o.join(' · ')+' | Überlappung: '+(ov.join(',')||'keine')+' | Wild auf dem Carry: '+WK.ql.filter(i=>i.fz==='carry').length+', Futter auf dem Quad: '+KIRRUNG.ql.filter(i=>i.fz==='quad').length})()`));
  await pg.q(`(()=>{const f=FZ.by.carry;vehMount(f);fzKamera('aussen');yaw=f.h+3.4;pitch=-.4})()`);await W(2000);await pg.shot('r2_lodge');
}catch(e){console.log('FEHLER',e.message);await pg.shot('r2_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
