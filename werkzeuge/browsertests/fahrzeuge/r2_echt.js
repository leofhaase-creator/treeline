// Release Fahrzeuge: echtes Spiel (Hauptordner) mit Ersatz-Server: Start, Anmeldung, alter v6-Stand (Quad + Futter auf dem Quad) → v7,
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
  await pg.addInitScript(()=>{if(!localStorage.getItem('treeline-neu'))localStorage.setItem('treeline-neu','2026-12-08')});
  console.log('Server vorher: Version',db('alt6@test.de').version);
  await pg.goto(URL);
  console.log('Testordner-Hilfen im echten Spiel:',await pg.q('!!window.TL_TESTORDNER||!!document.getElementById("tTestBtn")||typeof tGastLaden!=="undefined"'));
  await anmelden(pg,'alt6@test.de');await pg.until(bereit,400);await W(3000);
  console.log('Was ist neu:',await pg.q(`(()=>{const n=document.getElementById('tlNews');return (n&&n.classList.contains('on'))+' · '+(n?n.innerText.split(String.fromCharCode(10)).slice(0,2).join(' | '):'')})()`));
  await pg.q('(()=>{const n=document.getElementById("tlNewsOk");if(n)n.click()})()');await W(500);
  console.log('Stand nach Migration:',await pg.q(`JSON.stringify({v:SAVE.cur&&SAVE.cur.v,geld:SH.money,fahrzeuge:SH.vehicles,futterAuf:KIRRUNG.ql.map(i=>i.fz),wildAuf:WK.ql.map(i=>i.kk+'/'+i.fz)})`));
  // Carry im Laden kaufen (Lodge → Laden → Reiter Fahrzeuge → Kaufen)
  await pg.q('paused=false;ISLE.cur=0;ISLE.arrive="lodge";isleSetup()');await W(2500);await pg.until('ISLE.lodge&&LODGE.int',240);
  await pg.q('lodgeEnter(true,"stand")');await pg.until('LODGE.in',60);await W(800);await pg.q('openShop()');
  await pg.until('document.getElementById("shopFr").contentWindow.document.querySelector(".card")',120);await W(800);
  const F=pg.frames().find(f=>/shop\.html/.test(f.url()));
  await F.evaluate(()=>[...document.querySelectorAll('#tabs button')].find(b=>b.textContent.startsWith('Fahrzeuge')).click());await W(500);
  console.log('Laden:',await F.evaluate(()=>[...document.querySelectorAll('.card')].map(c=>c.querySelector('h3').textContent+' '+c.querySelector('.price').textContent+' ['+(c.querySelector('button.btn')||{}).textContent+']').join(' · ')));
  await F.evaluate(()=>{const c=[...document.querySelectorAll('.card')].find(c=>c.querySelector('h3').textContent.startsWith('Carry'));c.querySelector('button.btn').click()});await W(600);
  await pg.q('closeShop();lodgeLeave(true)');await pg.until('FZ.by.carry.ready',240);await W(1500);
  console.log('Gekauft:',await pg.q(`'Geld '+SH.money+', Fahrzeuge '+SH.vehicles.join(',')+' | '+FZ.list.filter(f=>f.owned).map(f=>{const p=fzParkSpot(f.id);return f.id+(Math.hypot(f.x-p.x,f.z-p.z)<.05?' an der Lodge':' woanders')}).join(' · ')`));
  // Fahren: einsteigen, 4 s Gas, Kamera innen und außen
  await pg.q(`(()=>{const f=FZ.by.carry;PL.x=f.x+Math.sin(f.h)*(f.t.hl+.9);PL.z=f.z+Math.cos(f.h)*(f.t.hl+.9);updateInteract();doAct();fzKamera('innen');QIN.gas=1})()`);await W(4000);
  console.log('Fahrt:',await pg.q(`(()=>{const f=FZ.driving;QIN.gas=0;QIN.brake=1;return (f?f.id:'—')+' '+(Math.abs(f?f.v:0)*3.6).toFixed(0)+' km/h, gefahren '+Math.hypot(f.x-fzParkSpot(f.id).x,f.z-fzParkSpot(f.id).z).toFixed(1)+' m'})()`));
  await W(2500);await pg.q('QIN.brake=0;yaw=FZ.driving.h+.25;pitch=FZ.driving.t.pitch');await W(1500);await pg.shot('r2_innen');
  await pg.q(`(()=>{fzKamera('aussen');yaw=FZ.driving.h+.5;pitch=-.25})()`);await W(1500);await pg.shot('r2_aussen');
  // Wild aufladen (Rehbock neben dem Carry)
  console.log('Aufladen:',await pg.q(`(()=>{vehDismount();const f=FZ.by.carry,x=f.x+Math.cos(f.h)*(f.t.hw+1.2),z=f.z-Math.sin(f.h)*(f.t.hw+1.2);PL.x=x+.8;PL.z=z;
    const it={id:'r2'+Math.random(),kk:'rehbock',name:'Rehbock',kg:20,s:GLB_VAR.rehbock.s,ort:'feld',x,z,ry:0,cuts:{},musLoss:{},erlegt:wkNow(),abzug:0};WK.items.push(it);
    const a=wkSpawnField(it);const L=wkOptionen(a,fn=>fn).map(l=>l.label);const lade=L.find(l=>/laden/i.test(l));if(lade)wkPickup(a,'quad');
    return (lade||L.join('/'))+' → auf dem Carry: '+WK.ql.filter(i=>i.fz==='carry').length+' Wild, Belegung '+fzBelegung(f).used+'/5'})()`));
  await pg.q('saveNow&&saveNow("test")');await W(5000);
  const s=db('alt6@test.de');console.log('Server: Version',s.version,'Stand v',s.s.v,'Fahrzeuge',s.s.ausruestung.vehicles.join(','),'Wild',JSON.stringify((s.s.wildkammer&&s.s.wildkammer.items||[]).filter(i=>i.ort==='quad').map(i=>i.kk+'/'+i.fz)),'Futter',JSON.stringify(s.s.kirrung.ql.map(i=>i.fz)));
  // Neustart: Seite neu laden
  await pg.reload();await neustartFertig(pg);await pg.q('paused=false;ISLE.cur=0;ISLE.arrive="lodge";isleSetup()');await W(2500);
  await pg.until('ISLE.lodge&&FZ.list.filter(f=>f.owned).every(f=>f.ready)',240);await W(1500);
  console.log('Nach Neustart:',await pg.q(`(()=>{const L=FZ.list.filter(f=>f.owned);const o=L.map(f=>{const p=fzParkSpot(f.id);return f.id+(Math.hypot(f.x-p.x,f.z-p.z)<.05&&Math.abs(f.h-p.h)<.01?' an der Lodge':' NICHT an der Lodge')});let ov=[];
    for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(new THREE.Box3().setFromObject(L[i].g).intersectsBox(new THREE.Box3().setFromObject(L[j].g)))ov.push(L[i].id+'/'+L[j].id);
    return o.join(' · ')+' | Überlappung: '+(ov.join(',')||'keine')+' | Wild auf dem Carry: '+WK.ql.filter(i=>i.fz==='carry').length+', Futter auf dem Quad: '+KIRRUNG.ql.filter(i=>i.fz==='quad').length})()`));
}catch(e){console.log('FEHLER',e.message);await pg.shot('r2_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
