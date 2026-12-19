const {W,tap,st}=require('./s2.js');const {waitId,spot}=require('./s3.js');
const sec4=async(pg,pre)=>{
  await tap(pg,'mmCv');await waitId(pg,'lodgeWp');await W(1500);await pg.shot(pre+'d1_karte');
  const r=await pg.evaluate('(()=>{const p=MAPV.pins.find(q=>q.t==="lodge"),r=document.getElementById("mapCv").getBoundingClientRect();return [r.left+p.px,r.top+p.py]})()');
  await pg.touchscreen.tap(r[0],r[1]);await pg.until('getComputedStyle(document.getElementById("mpWp")).display!=="none"',20);await W(800);await pg.shot(pre+'d2_pop');
  await tap(pg,'mpWp');await waitId(pg,'karteZu2');await W(800);await pg.shot(pre+'d3_wp');
  await tap(pg,'mapX');await waitId(pg,'richtung');await W(1500);await pg.shot(pre+'d4_richtung');
  await pg.evaluate('(()=>{const w=STUT_lodgeWp();const dx=w.x-PL.x,dz=w.z-PL.z;yaw=Math.atan2(-dx,-dz);pitch=-.02})()');
  await waitId(pg,'laufen');await W(1500);await pg.shot(pre+'d5_laufen');
  // ein Stück näher (Zahl wird kleiner), dann zur Tür
  await pg.evaluate('(()=>{const w=STUT_lodgeWp();const dx=w.x-PL.x,dz=w.z-PL.z;PL.x+=dx*.6;PL.z+=dz*.6;cam.position.x=PL.x;cam.position.z=PL.z})()');await W(2500);await pg.shot(pre+'d6_naeher');
  await pg.evaluate('(()=>{const d=lodgeDoorWorld();PL.x=d.x;PL.z=d.z+2.2;cam.position.x=PL.x;cam.position.z=PL.z;yaw=0;pitch=-.05})()');
  await waitId(pg,'betreten');await pg.until('LODGE.ready&&actTarget&&actTarget.k==="isle_in"',120);await W(1000);await pg.shot(pre+'d7_tuer');
  await tap(pg,'act');await waitId(pg,'schrank',60);await W(2500);
};
const sec5=async(pg,pre)=>{
  await pg.shot(pre+'e0_lodge');
  await spot(pg,'shop');await W(800);await pg.shot(pre+'e1_schrank');await tap(pg,'act');
  await waitId(pg,'schrankZu',60);await pg.until('document.getElementById("shopFr").contentDocument&&document.getElementById("shopFr").contentDocument.querySelector(".card")',120);await W(2500);await pg.shot(pre+'e2_laden');
  await pg.evaluate('closeShop()');await waitId(pg,'bett');
  await spot(pg,'bed');await W(800);await pg.shot(pre+'e3_bett');await tap(pg,'act');await waitId(pg,'bettZu');await W(800);await pg.shot(pre+'e4_schlafen');
  await tap(pg,'sleepNo');await waitId(pg,'tv');
  await spot(pg,'tv');await W(800);await tap(pg,'act');await waitId(pg,'tvZu');await W(2500);await pg.shot(pre+'e5_tv');
  await pg.evaluate('document.getElementById("revClose").click()');await waitId(pg,'tuer');
  await spot(pg,'stand');await W(800);await pg.shot(pre+'e6_tuer');await tap(pg,'act');await waitId(pg,'level');await W(1200);await pg.shot(pre+'e7_level');
  await tap(pg,'tlmLv');await waitId(pg,'forschen');await W(1500);await pg.shot(pre+'e8_baum');
  {const r=await pg.evaluate('(()=>{const r=document.querySelector(\'#tlmInner .tlmK[data-k="lampe"]\').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()');await pg.touchscreen.tap(r[0],r[1])}await W(1000);await pg.shot(pre+'e9_lampe');
  await pg.until('document.getElementById("tlmDo")',20);await tap(pg,'tlmDo');await waitId(pg,'baumZu');await W(800);
  await tap(pg,'tlmClose');await waitId(pg,'knoepfe');await tap(pg,'stBtn');await waitId(pg,'urkunde');await W(2500);await pg.shot(pre+'f1_urkunde');
  console.log('urkunde',await st(pg));
  await tap(pg,'tlGo');await W(1500);
  console.log('fertig',await pg.evaluate('JSON.stringify({on:STUT.on,tut:TLPROG.st().tut,lv:TLPROG.level(),xp:TLPROG.xp(),fp:TLPROG.fp(),erf:TLPROG.st().erforscht})'));await pg.shot(pre+'f2_frei');
};
module.exports={sec4,sec5};
if(require.main===module)require('./h.js')(async pg=>{
  await pg.goto('http://localhost:8000/test-modi/index.html');
  await pg.until('document.getElementById("tlmStory")',120);await pg.evaluate('document.getElementById("tlmStory").click()');
  await pg.until('typeof STUT!=="undefined"&&STUT.on&&HS.ready',200);await W(2000);
  await pg.evaluate('STUT_go(STUT_STEPS.findIndex(s=>s.id==="karte2"),{setup:true})');await W(3000);
  await sec4(pg,'');console.log(await st(pg));await sec5(pg,'');
  await pg.reload();await pg.until('started&&SAVE.gateDone&&TLMODUS.modus',200);await W(4000);
  console.log('nach reload',await pg.evaluate('JSON.stringify({on:STUT.on,tut:TLPROG.st().tut,gate:document.getElementById("tlGate").classList.contains("on")})'));
},{touch:true});
