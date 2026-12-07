// Laptop (PC-Modus): Texte und Tasten
const {W}=require('./s2.js');
require('./h.js')(async pg=>{
  const q=e=>pg.evaluate(e);
  await pg.goto('http://localhost:8000/test-modi/index.html');
  await pg.until('document.getElementById("tlmStory")',120);await q('document.getElementById("tlmStory").click()');
  await pg.until('typeof STUT!=="undefined"&&STUT.on&&HS.ready',200);await W(2500);
  console.log('PC.on',await q('typeof PC!=="undefined"&&PC.on'),await q('document.getElementById("stD").textContent'));
  await pg.keyboard.press('Enter');await W(1500);console.log('nach Enter',await q('STUT_STEPS[STUT.i].id'));
  await pg.shot('P1');
  await pg.keyboard.press('f');await pg.until('STUT_STEPS[STUT.i].id==="messen"',30);await pg.until('STUT_STEPS[STUT.i].id==="wegpunkt"',60);
  await pg.keyboard.press('g');await pg.until('STUT_STEPS[STUT.i].id==="anschlag"',30);console.log('G ok',await q('WP.length'));await W(800);await pg.shot('P2');
  await q('STUT_go(STUT_STEPS.findIndex(s=>s.id==="herz"),{setup:true})');await W(800);
  for(const n of ['sicht','wind','karte']){await pg.keyboard.press('Enter');await pg.until(`STUT_STEPS[STUT.i].id==="${n}"`,20)}
  console.log('Enter-Schritte ok');await pg.shot('P3');
});
