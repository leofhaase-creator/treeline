// Lodge-Alltag: Jagdschein ab „Weg zur Lodge“ bis zur Urkunde (Bett-Schritte mit dem neuen Schlaf-Fenster). Start über Sprung zu „karte2“.
const {W,tap,st}=require('../spielmodi/s2.js');const {waitId}=require('../spielmodi/s3.js');const {sec4,sec5}=require('../spielmodi/s4.js');
require('../spielmodi/h.js')(async pg=>{
  await pg.goto('http://localhost:8000/test/index.html');
  await pg.until('document.getElementById("tlmStory")',120);await pg.evaluate('document.getElementById("tlmStory").click()');
  await pg.until('typeof STUT!=="undefined"&&STUT.on&&HS.ready',200);await W(2000);
  await pg.evaluate('STUT_go(STUT_STEPS.findIndex(s=>s.id==="karte2"),{setup:true})');await W(3000);
  await sec4(pg,'LE_');
  // im Bett-Schritt: Text, kein Schlafen im Tutorial
  await sec5(pg,'LE_');
  console.log('Ende:',await pg.evaluate('JSON.stringify({on:STUT.on,fertig:TLPROG.st().tut.fertig})'));
},{touch:true,w:1180,h:690});
