// Abschnitt 2-3: Prüfung, Fehlversuche, Nachsuche. Start über Test-Sprung zu "pruefung" (Spielstand aus s1 bleibt im Kontext? nein: neuer Kontext) -> eigener Ablauf
const W=ms=>new Promise(r=>setTimeout(r,ms));
const tap=async(pg,id)=>{const r=await pg.evaluate(`(()=>{const e=document.getElementById('${id}');const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`);await pg.touchscreen.tap(r[0],r[1])};
const st=pg=>pg.evaluate('JSON.stringify({i:STUT.i,id:STUT_STEPS[STUT.i].id,ex:STUT.ex,tut:TLPROG.st().tut,xp:TLPROG.xp(),lv:TLPROG.level(),foot:PL.onFoot,money:SH.money,an:animals.length})');
const lookAt=async(pg,who)=>{await pg.evaluate(`(()=>{const a=STUT.${who};const p=new THREE.Box3().setFromObject(a.g).getCenter(new THREE.Vector3());const dx=p.x-cam.position.x,dz=p.z-cam.position.z,dy=p.y-cam.position.y;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(dy,Math.hypot(dx,dz));return Math.hypot(dx,dz)})()`);try{await pg.until(`lookA===STUT.${who}`,25)}catch(e){console.log('lookAt Ersatz',who,await pg.evaluate(`(()=>{cam.updateMatrixWorld();const d=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);const h=animalHit(cam.position,d);return JSON.stringify({hit:h?rootAnimal(h.object).k.name:null,wh:(worldHit(cam.position,d,1200,false)||{}).dist,st:STUT.${who}.state})})()`));await pg.evaluate(`lookA=STUT.${who}`)}};
// Kammer anvisieren und sofort schießen (Kamera direkt ausrichten, ohne Wackeln)
const shoot=(pg,who,dy)=>pg.evaluate(`(()=>{const a=STUT.${who};let t;if(STUT.mark&&a===STUT.kitz){t=new THREE.Vector3();STUT.mark.getWorldPosition(t)}else{const f=bodyFrame(a);t=new THREE.Vector3(0,f.yB+.42*(f.yT-f.yB),f.zf-.22*(f.zf-f.zr));a.g.localToWorld(t)}t.y+=${dy||0};
  const dx=t.x-cam.position.x,dz=t.z-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(t.y-cam.position.y,Math.hypot(dx,dz));cam.lookAt(t);cam.updateMatrixWorld();cool=0;boltT=1;relT=-1;fire();return mag})()`);
module.exports={W,tap,st,lookAt,shoot};
if(require.main===module)require('./h.js')(async pg=>{
  await pg.goto('http://localhost:8000/test-modi/index.html');
  await pg.until('document.getElementById("tlmStory")',120);await pg.evaluate('document.getElementById("tlmStory").click()');
  await pg.until('typeof STUT!=="undefined"&&STUT.on&&HS.ready',200);await W(2000);
  await pg.evaluate('STUT_go(STUT_STEPS.findIndex(s=>s.id==="pruefung"),{setup:true})');
  await pg.until('STUT.ex',60);console.log('exam',await st(pg));
  await tap(pg,'glass');await W(1500);await lookAt(pg,'ricke');await pg.until('STUT_STEPS[STUT.i].id==="ansprechen"',30);await W(1500);await pg.shot('b1');
  // falsch ansprechen
  await pg.evaluate('document.querySelector("#stAns [data-a=bock]").click()');await W(1200);await pg.shot('b2_falsch');await W(2500);
  console.log('nach falsch',await st(pg));
  await pg.until('STUT.ex',30);await lookAt(pg,'ricke');await W(1200);
  await pg.evaluate('document.querySelector("#stAns [data-a=ricke]").click()');await W(800);
  await lookAt(pg,'kitz');await W(1200);await pg.shot('b3');
  await pg.evaluate('document.querySelector("#stAns [data-a=kitz]").click()');
  await pg.until('STUT_STEPS[STUT.i].id==="erlegen"',20);await W(800);
  await tap(pg,'glass');await W(1200);await tap(pg,'zoom');await W(1500);await lookAt(pg,'kitz');await W(1500);await pg.shot('b4_kammer');
  // vorbei schießen
  await shoot(pg,'kitz',3);await W(2500);await pg.shot('b5_vorbei');console.log('vorbei',await st(pg));
  await pg.until('STUT.ex&&STUT.mark',40);await W(1000);
  // Ricke schießen
  await shoot(pg,'ricke',0);await W(1500);await pg.shot('b6_ricke');await W(2500);console.log('ricke',await st(pg));
  // wieder ansprechen
  await pg.until('STUT.ex&&STUT_STEPS[STUT.i].id==="ansprechen"',30);if(!await pg.evaluate('glassOn()')){await tap(pg,'glass');await W(1500)}
  await lookAt(pg,'ricke');await W(1200);await pg.evaluate('document.querySelector("#stAns [data-a=ricke]").click()');await lookAt(pg,'kitz');await W(1200);await pg.evaluate('document.querySelector("#stAns [data-a=kitz]").click()');
  await pg.until('STUT_STEPS[STUT.i].id==="erlegen"',20);await tap(pg,'glass');await W(1200);await tap(pg,'zoom');await W(1500);
  await shoot(pg,'kitz',0);await W(3000);await pg.shot('b7_treffer');
  await pg.until('STUT_STEPS[STUT.i].id==="abbaumen"',40);console.log('treffer',await st(pg));
  await W(1500);await pg.shot('b8_abbaumen');
  // Neuladen mitten in der Nachsuche
  await pg.evaluate('saveNow("t",true)');await pg.reload();await pg.until('typeof STUT!=="undefined"&&STUT.on&&HS.ready&&STUT.kitz',200);await W(2500);
  console.log('reload',await st(pg),await pg.evaluate('JSON.stringify({ans:ANSCHUSS.length,kitz:STUT.kitz.state})'));await pg.shot('b9_reload');
},{touch:true});
