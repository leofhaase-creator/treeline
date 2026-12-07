const W=ms=>new Promise(r=>setTimeout(r,ms));
const tap=async(pg,id)=>{const r=await pg.evaluate(`(()=>{const e=document.getElementById('${id}');const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`);await pg.touchscreen.tap(r[0],r[1])};
const st=pg=>pg.evaluate('JSON.stringify({on:STUT.on,i:STUT.i,id:STUT_STEPS[STUT.i].id,tut:TLPROG.st().tut,foot:PL.onFoot,cur:ISLE.cur,lodge:LODGE.in})');
require('./h.js')(async pg=>{
  await pg.goto('http://localhost:8000/test-modi/index.html');
  await pg.until('document.getElementById("tlmStory")',120);await pg.evaluate('document.getElementById("tlmStory").click()');
  await pg.until('typeof STUT!=="undefined"&&STUT.on&&HS.ready',200);await W(2500);
  console.log(await st(pg));await pg.shot('a0');
  await pg.evaluate('document.getElementById("stBtn").click()');await W(800);
  await pg.evaluate('wantOptic("glass")');await pg.until('STUT_STEPS[STUT.i].id==="messen"',30);await W(1500);await pg.shot('a2');
  await pg.until('STUT_STEPS[STUT.i].id==="wegpunkt"',40);await pg.shot('a3');
  await tap(pg,'wpBtn');await pg.until('STUT_STEPS[STUT.i].id==="anschlag"',20);await W(800);await pg.shot('a4');
  await tap(pg,'glass');await W(1500);await tap(pg,'zoom');await pg.until('STUT_STEPS[STUT.i].id==="zoom"',30);await W(600);await pg.shot('a5');
  await tap(pg,'zoom');await pg.until('STUT_STEPS[STUT.i].id==="fleck"',20);await W(600);await pg.shot('a6');
  await tap(pg,'zeroC');await pg.until('STUT_STEPS[STUT.i].id==="laden"',20);await W(600);await pg.shot('a7');
  await tap(pg,'amN');await pg.until('STUT_STEPS[STUT.i].id==="herz"',20);await W(600);await pg.shot('a8');
  for(const [id,el,nx] of [['herz','hrC','sicht'],['sicht','visC','wind'],['wind','wind','karte']]){
    await tap(pg,el);await pg.until(`STUT_STEPS[STUT.i].id==="${nx}"`,20);await W(600);await pg.shot('a_'+nx);}
  console.log('map open?',await pg.evaluate('getComputedStyle(document.getElementById("mapOv")).display'));
  await tap(pg,'mmCv');await pg.until('STUT_STEPS[STUT.i].id==="karteZu"',20);await W(800);await pg.shot('a12');
  await tap(pg,'mapX');await pg.until('STUT_STEPS[STUT.i].id==="pruefung"',20);
  console.log(await st(pg));
  await pg.reload();await pg.until('typeof STUT!=="undefined"&&STUT.on&&HS.ready',200);await W(3000);console.log('nach reload',await st(pg));
},{touch:true});
