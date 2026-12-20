// Auswertung: wie viele Knochen-/Muskel-Eckpunkte liegen außerhalb des Körpers? Je Wildart, ohne Bild.
const {W,start,neuesSpiel,stueck,schuss}=require('./basis.js');
(async()=>{const b=await start();const {pg}=await neuesSpiel(b);
  console.log('Spiel bereit');
  await pg.q("optWant='scope'");
  for(const kk of (process.argv[2]||'rehbock').split(',')){
    console.log(kk,await stueck(pg,kk,60));await W(2500);await schuss(pg);await W(7000);
    console.log(' Zustand',await pg.q('window._ta.state'),'Bericht',await pg.q('report.length'));
  }
  console.log(await pg.fehler());
  await b.close()})().catch(e=>{console.log('FEHLER',e.message);process.exit(1)});
