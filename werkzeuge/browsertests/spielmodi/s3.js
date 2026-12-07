const {W,tap,st}=require('./s2.js');
const id=pg=>pg.evaluate('STUT_STEPS[STUT.i].id');
const waitId=(pg,x,t=40)=>pg.until(`STUT_STEPS[STUT.i].id==="${x}"`,t);
const tele=(pg,x,z,fx,fz)=>pg.evaluate(`(()=>{PL.x=${x};PL.z=${z};cam.position.x=PL.x;cam.position.z=PL.z;const dx=(${fx})-PL.x,dz=(${fz})-PL.z;yaw=Math.atan2(-dx,-dz);pitch=-.35})()`);
const spot=async(pg,k)=>{await pg.evaluate(`(()=>{const s=LODGE.spots.find(q=>q.k==="${k}");const x=LODGE.IX+s.x,z=LODGE.IZ+s.z;let bx=x,bz=z;for(const [ox,oz] of [[0,1.1],[0,-1.1],[1.1,0],[-1.1,0],[.8,.8],[-.8,.8],[.8,-.8],[-.8,-.8]]){if(!lodgeFoot(x+ox,z+oz)){bx=x+ox;bz=z+oz;break}}
  PL.x=bx;PL.z=bz;cam.position.x=bx;cam.position.z=bz;yaw=Math.atan2(-(x-bx),-(z-bz));pitch=-.15})()`);await pg.until(`actTarget&&actTarget.k==="isle_${k}"`,20);};
module.exports={id,waitId,tele,spot};
if(require.main===module)require('./h.js')(async pg=>{
  await pg.goto('http://localhost:8000/test-modi/index.html');
  await pg.until('document.getElementById("tlmStory")',120);await pg.evaluate('document.getElementById("tlmStory").click()');
  await pg.until('typeof STUT!=="undefined"&&STUT.on&&HS.ready',200);await W(2000);
  await pg.evaluate('STUT_go(STUT_STEPS.findIndex(s=>s.id==="abbaumen"),{setup:true})');await pg.until('STUT.kitz',30);await W(1500);
  // zur Tür drehen
  await pg.evaluate('yaw=hsYaw()+Math.PI;pitch=-.1');await W(2500);console.log('door?',await pg.evaluate('actTarget&&actTarget.k'));await pg.shot('c1_abbaumen');
  if(await pg.evaluate('actTarget&&actTarget.k==="door"'))await tap(pg,'act');else await pg.evaluate('actTarget={k:"door",label:"Abbaumen"};doAct()');
  await waitId(pg,'zumAnschuss');await W(1500);
  await pg.evaluate('(()=>{const s=STUT_ans();const dx=s.x-PL.x,dz=s.z-PL.z;yaw=Math.atan2(-dx,-dz);pitch=-.05})()');await W(1500);await pg.shot('c2_weg');
  await pg.evaluate('(()=>{const s=STUT_ans();const dx=s.x-PL.x,dz=s.z-PL.z,L=Math.hypot(dx,dz);PL.x=s.x-dx/L*2;PL.z=s.z-dz/L*2;cam.position.x=PL.x;cam.position.z=PL.z;yaw=Math.atan2(-dx,-dz);pitch=-.6})()');
  await waitId(pg,'anschuss');await W(2000);console.log('act',await pg.evaluate('actTarget&&actTarget.k'));await pg.shot('c3_anschuss');
  if(await pg.evaluate('actTarget&&actTarget.k==="ans"'))await tap(pg,'act');else await pg.evaluate('actTarget={k:"ans",s:STUT_ans()};doAct()');
  await pg.until('getComputedStyle(document.getElementById("ansCard")).display!=="none"',90);await W(800);await pg.shot('c4_anscard');
  await tap(pg,'ansOk');await waitId(pg,'schweiss');await W(1500);await pg.shot('c5_schweiss');
  await pg.evaluate('(()=>{const p=STUT.kitz.g.position;const dx=p.x-PL.x,dz=p.z-PL.z,L=Math.hypot(dx,dz);PL.x=p.x-dx/L*3;PL.z=p.z-dz/L*3;cam.position.x=PL.x;cam.position.z=PL.z;yaw=Math.atan2(-dx,-dz);pitch=-.4})()');
  await waitId(pg,'bergen');await pg.until('getComputedStyle(document.getElementById("harvest")).display!=="none"',20);await W(800);await pg.shot('c6_bergen');
  await tap(pg,'harvest');await waitId(pg,'auswertung');await W(3500);await pg.shot('c7_review');console.log('rev',await pg.evaluate('getComputedStyle(document.getElementById("revOv")).display'),await st(pg));
  if(await pg.evaluate('getComputedStyle(document.getElementById("revOv")).display!=="none"'))await pg.evaluate('document.getElementById("revClose").click()');
  await waitId(pg,'karte2');await W(1000);await pg.shot('c8_karte2');console.log(await st(pg));
},{touch:true});
