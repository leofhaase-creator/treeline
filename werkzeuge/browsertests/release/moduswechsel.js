// Einstellungen → Spielmodus: Ein migriertes Konto (Freie Jagd) beginnt zusätzlich einen Story-Stand und wechselt zurück.
// Der freie Stand (Geld, Punkte, Strecke, Gläser) darf dabei nicht verloren gehen.
// Aufruf: node moduswechsel.js <mail>   (Konto vorher mit konten_anlegen.py anlegen)
const {W,neu,start,anmelden}=require('./h.js');const cp=require('child_process');
const mail=process.argv[2]||'konto2@test.de',kurz=mail.split('@')[0];
const db=()=>JSON.parse(cp.execFileSync('psql',['-X','-At','-h','/tmp','-p','5433','-U','postgres','-c',
  `select json_build_object('version',k.version,'s',k.spielstand) from treeline_konten k join auth.users u on u.id=k.user_id where u.email='${mail}'`]).toString());
const zustand=pg=>pg.q(`JSON.stringify({modus:TLMODUS.modus,geld:SH.money,punkteGesamt:(SAVE.ptsAlt||0)+(score||0),strecke:(SAVE.streckeAlt||[]).length+report.filter(r=>!r.pend).length,
  glaeser:(SH.glasses||[]).join('+'),tut:typeof STUT!=='undefined'&&STUT.on,ablage:Object.keys(TLMODUS.ablage||{})})`);
const bereit='started&&SAVE.gateDone&&HS.ready';
const news=pg=>pg.q('(()=>{const n=document.getElementById("tlNewsOk");if(n&&document.getElementById("tlNews").classList.contains("on"))n.click()})()');
async function wechsel(pg,bild){
  await pg.q('openSettings()');await W(1500);await pg.q('document.getElementById("tlmSet").scrollIntoView()');await W(800);await pg.shot(bild+'_einstellungen');
  await pg.q('document.getElementById("tlmSetW").click()');await W(1200);await pg.shot(bild+'_frage');
  await pg.q('document.getElementById("tlGo").click()');
  await W(4000);await pg.until(bereit,400);await W(5000);await news(pg);
}
(async()=>{const b=await start();const {pg}=await neu(b);
try{
  await pg.goto('http://localhost:8000/index.html?server=http://localhost:8787');
  await anmelden(pg,mail);await pg.until(bereit,400);await W(5000);await news(pg);
  const a=await zustand(pg);console.log('1) Freie Jagd nach Anmeldung:',a);
  await pg.q('saveNow("test",true)');try{await pg.until('!SAVE.pending&&SAVE.status==="ok"',60)}catch(e){}
  await wechsel(pg,'m1');
  const s=await zustand(pg);console.log('2) nach Wechsel zu Story:',s);await pg.shot('m2_story');
  let d=db();console.log('   Server: v',d.version,'modus',d.s.spielmodus,'Geld',d.s.geld,'| Ablage frei: Geld',d.s.modusAblage&&d.s.modusAblage.frei&&d.s.modusAblage.frei.geld,
    'Punkte',d.s.modusAblage&&d.s.modusAblage.frei&&d.s.modusAblage.frei.punkte,'Strecke',d.s.modusAblage&&d.s.modusAblage.frei&&(d.s.modusAblage.frei.strecke||[]).length);
  await wechsel(pg,'m3');
  const f=await zustand(pg);console.log('3) zurück zur Freien Jagd:',f);await pg.shot('m4_frei_wieder');
  d=db();console.log('   Server: v',d.version,'modus',d.s.spielmodus,'Geld',d.s.geld,'Ablage:',Object.keys(d.s.modusAblage||{}).join(','),'Story-Tut',JSON.stringify(d.s.modusAblage&&d.s.modusAblage.story&&d.s.modusAblage.story.story&&d.s.modusAblage.story.story.tut));
  const A=JSON.parse(a),F=JSON.parse(f);
  console.log(A.geld===F.geld&&A.punkteGesamt===F.punkteGesamt&&A.strecke===F.strecke&&A.glaeser===F.glaeser?'ERGEBNIS: freier Stand vollständig erhalten':'ERGEBNIS: ABWEICHUNG');
}catch(e){console.log('FEHLER',e.message);await pg.shot('m_fehler')}
console.log('Fehler im Browser:',pg.fehler().slice(0,10).join(' | ')||'keine');await b.close()})();
