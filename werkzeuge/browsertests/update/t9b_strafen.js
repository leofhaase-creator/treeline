// Aufgabe 8: Nachsuche ohne Punkte – Frist 10 echte Minuten, −100 XP (Story) und −300 $; Fehlabschuss führendes Muttertier −150 XP statt −40 Punkte
const {W,draussen,sim}=require('./u.js');const {start,neu}=require('../release/h.js');
(async()=>{const b=await start();const {pg}=await neu(b);try{
  await pg.goto('http://localhost:8000/test/index.html');await pg.until('document.getElementById("tlmStory")',400);await W(800);
  await pg.q('(()=>{document.getElementById("tlmStory").click();setTimeout(()=>{const d=document.getElementById("tlmDo");d&&d.click()},300)})()');
  await pg.until('started&&SAVE.gateDone&&typeof STUT!=="undefined"&&HS.ready&&GLBA.ready',400);await W(4000);
  await pg.q('(()=>{if(STUT.on)STUT_fertig();const n=document.getElementById("tlNewsOk");if(n)n.click()})()');await draussen(pg);
  await pg.q('TLPROG.st().xp=TLPROG.XP_AB[3]+400;1');   // nur Test: Level 3 mit 400 XP Vorrat
  const stand=()=>pg.q('JSON.stringify({xp:TLPROG.st().xp,level:TLPROG.level(),geld:SH.money,punkte:score})');
  console.log('Start:',await stand());
  // A) krank geschossener Rehbock, keine Kontrolle
  await pg.q(`(()=>{paused=true;for(const a of animals)scene.remove(a.g);animals.length=0;
    const a=makeAnimal('rehbock');a.g.userData.animal=a;scene.add(a.g);animals.push(a);
    const f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();const p=cam.position.clone().addScaledVector(f,80);p.y=heightAt(p.x,p.z);
    a.g.position.copy(p);a.state='stand';a.wait=999;a.v=0;a.g.updateMatrixWorld(true);
    const hp=p.clone();hp.y+=.8;anschuss(a,hp,f.clone(),'keule');addAnschuss(a,a.anschuss.x,a.anschuss.z,'keule');
    hpHit(a,'keule',0);a.wounded=true;a.hitWhat='Test Keule';a.shotDist='80 m';a.state='flee';a.target=exitFor(a,true);window._a=a;return 1})()`);
  await sim(pg,20,false);
  console.log('A Eintrag:',await pg.q('JSON.stringify(NSU.liste.map(e=>({fertig:e.fertig,minSeitSchuss:Math.round((Date.now()-e.t0)/60000)})))'));
  await pg.q('NSU.liste.forEach(e=>e.t0-=9*60*1000);nsuPruefen(1);1');console.log('A nach 9 Min:',await stand(),'fertig',await pg.q('NSU.liste[0].fertig'));
  await pg.q('NSU.liste.forEach(e=>e.t0-=61*1000);nsuPruefen(1);1');console.log('A nach 10 Min:',await stand(),await pg.q('JSON.stringify(report.slice(-1).map(r=>({wie:r.how,p:r.p,usd:r.usd})))'));
  await pg.q('TLPROG.st().xp=TLPROG.XP_AB[TLPROG.level()]+300;1');
  // B) Fehlabschuss führendes Alttier
  const r=await pg.q(`(()=>{for(const a of animals)scene.remove(a.g);animals.length=0;let L=null;for(let i=0;i<30&&!L;i++)L=spawnGroup(['alttier','kalb']);const a=L.wgG.glieder[0];
    a.fuehrend=wgFuehrend(a);hpDown(a);knockDown(a,'fold');const m=bagIt(a,'Test',a.k.pts);window._m=a;return m})()`);
  console.log('B Meldung:',r);console.log('B Stand:',await stand(),await pg.q('JSON.stringify({p:_m.rep.p,usd:_m.rep.usd,wie:_m.rep.how,keineBergeXP:_m.tlmXp===1})'));
  // C) XP-Boden: kein Level-Verlust
  await pg.q('TLPROG.st().xp=TLPROG.XP_AB[3]+30;1');console.log('C abgezogen',await pg.q('TLPROG.xpAbzug(100,"Test")'),await stand());
}catch(e){console.log('FEHLER',e.message);await pg.shot('u_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
