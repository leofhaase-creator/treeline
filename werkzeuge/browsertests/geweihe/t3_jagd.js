// Jagd-Durchlauf je Tier: Revier (Monat), Schuss, Auswertung, präparieren, Wildkammer, Trophäenwand + Betrachter
// Aufruf: node t3_jagd.js <rehbock|hirsch> <monat> <breite> <höhe> [schritte: r,p,w,k,b]
const {W,start,spiel,draussen,helfer}=require('./basis2.js');
const kk=process.argv[2]||'rehbock',mo=+process.argv[3]||9,w=+process.argv[4]||1180,h=+process.argv[5]||820,schritte=(process.argv[6]||'r,p,k,w,b').split(',');
const T=kk+'_'+mo+'_'+w;
const opt={hirsch:{st:4,seed:777,kg:.6},rehbock:{jahre:5,seed:3240188032,staerke:.5}}[kk];
(async()=>{const b=await start();const {pg}=await spiel(b,{w,h});
 await draussen(pg);await pg.until('typeof RWS!=="undefined"&&RWS.ready&&RSC.ready&&HT.ready',300);await helfer(pg);
 await pg.q('(()=>{JL.setzen('+mo+',3,true);if(typeof TD!=="undefined")TD.min=12*60;TS.leeren()})()');await W(1500);
 console.log('Stück:',await pg.q(`(()=>{const a=TS.stell('${kk}',Object.assign(${JSON.stringify(opt)},{d:70}));a.g.userData.animal=a;window._ta=a;TS.takt(10);return a.kk+' '+(a.ht?a.ht.name:a.rb.name)})()`));
 await pg.until('window._ta.rwsR||window._ta.rscR',120);await W(1500);
 console.log('Zustand:',await pg.q('window._ta.gwZ'),'Wertung',await pg.q('JSON.stringify(HT.wertung(window._ta).ok?"ok":HT.wertung(window._ta).why)'),'Trophäe',await pg.q('JSON.stringify(trophy(window._ta).name)'));
 if(schritte.includes('r')){
  await pg.q("optWant='scope'");await W(2500);
  const schuss=()=>pg.q(`(()=>{const a=window._ta,fr=bodyFrame(a);const t=new THREE.Vector3(0,fr.yB+.42*(fr.yT-fr.yB),fr.zf-.22*(fr.zf-fr.zr));a.g.localToWorld(t);
    const dx=t.x-cam.position.x,dz=t.z-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(t.y-cam.position.y,Math.hypot(dx,dz));cam.lookAt(t);cam.updateMatrixWorld();cool=0;boltT=1;relT=-1;fire();return mag})()`);
  await schuss();await W(6000);let st=await pg.q('window._ta.state');if(st!=='down'){await pg.q('window._ta.wait=999');await schuss();await W(7000);st=await pg.q('window._ta.state')}
  console.log('Schuss: Zustand',st);await pg.q("optWant=null");await W(800);
  await pg.q(`(()=>{const a=window._ta;PL.onFoot=true;PL.x=a.g.position.x+1.6;PL.z=a.g.position.z+1.2;document.body.classList.add('walk');updatePirsch(.016);updateInteract();return 1})()`);await W(2000);
  await pg.q('harvestA=harvestA||window._ta;harvest()');await W(3000);
  console.log('Auswertung-Kasten:',await pg.q('(document.getElementById("htBox")||{}).innerText'));await pg.q('(()=>{const b=document.getElementById("htBox");if(b)b.scrollIntoView({block:"end"});const l=document.getElementById("revLP");return l.scrollHeight+"/"+l.clientHeight})()').then(x=>console.log('Panel scroll/Höhe:',x));await W(500);await pg.shot('rev_'+T);
 }
 if(schritte.includes('p')){await pg.q('earn(3000)');const ok=await pg.q('(()=>{const b=document.getElementById("htPrepB");if(b){b.click();return 1}return 0})()');await W(1500);
  console.log('Präparieren geklickt:',ok,'Liste:',await pg.q('JSON.stringify(htList_dbg())').catch(()=>pg.q('JSON.stringify(SH.trophaeen)')));await pg.shot('prep_'+T)}
 if(schritte.includes('k')){await pg.q('closeReview();wkPickup(window._ta,"trag")');await W(1500);
  await pg.q('(()=>{const d=wkDoorW();PL.x=d.x+1;PL.z=d.z+1;updatePirsch(.016);updateInteract();return actTarget&&actTarget.k})()');await W(1200);await pg.q('doAct()');await W(5000);
  await pg.q('wkOvOpen(WK.hooks.findIndex(Boolean))');await W(2500);await pg.shot('wk_'+T);console.log('Wildkammer ok');await pg.q('wkOvClose&&wkOvClose(true);wkLeave()');await W(4000)}
 if(schritte.includes('w')){await pg.until('LODGE.int',300);await pg.q('lodgeEnter(true)');await pg.until('LODGE.in',30);await W(3000);
  const img=await pg.q(`(()=>{const I=LODGE.int,c=new THREE.PerspectiveCamera(40,innerWidth/innerHeight,.05,50);const p=new THREE.Vector3(2.3,1.9,-.9),t=new THREE.Vector3(2.3,1.85,-3);I.updateMatrixWorld(true);I.localToWorld(p);I.localToWorld(t);c.position.copy(p);c.lookAt(t);renderer.render(scene,c);return renderer.domElement.toDataURL('image/jpeg',.85)})()`);
  require('fs').writeFileSync((process.env.BILDER||'/var/tmp/tlpg/bilder/')+'wand_'+T+'.jpg',Buffer.from(img.split(',')[1],'base64'))}
 if(schritte.includes('b')){await pg.q('HT.open()');await W(4000);await pg.shot('betrachter_'+T)}
 console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})().catch(e=>{console.error('FEHLER',e.message);process.exit(1)});
