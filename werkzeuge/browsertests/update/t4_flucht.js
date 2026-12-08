// Aufgabe 4: Gruppen im echten Ablauf (Freie Jagd + Story) und gemeinsame Flucht nach einem Schuss (ohne Dämpfer)
const {W,spiel,draussen,sim}=require('./u.js');
const RUDEL=`(()=>{for(const a of animals)scene.remove(a.g);animals.length=0;let L=null;for(let i=0;i<30&&!L;i++)L=spawnGroup(['alttier','kalb','alttier','kalb','schmaltier','schmaltier']);
  const g=L.wgG.glieder,f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();const c=cam.position.clone().addScaledVector(f,110);const ry=Math.atan2(f.x,f.z)+Math.PI/2;
  g.forEach(a=>{const o=a.off?a.off.clone().applyAxisAngle(UP,ry):new THREE.Vector3();a.g.position.set(c.x+o.x,0,c.z+o.z);a.g.position.y=heightAt(a.g.position.x,a.g.position.z);a.g.rotation.y=ry;a.state=a.leader?'graze':'graze';a.wait=999;a.aware=0;a.target=a.g.position.clone()});
  window._g=g;yaw=Math.atan2(-f.x,-f.z);pitch=0;return g.map(a=>a.kk).join(',')})()`;
const FLUCHT=async pg=>{
  await pg.q(`window._p0=window._g.map(a=>a.g.position.clone());cool=0;boltT=1;relT=-1;pitch=.25;cam.rotation.set(.25,yaw,0,'YXZ');cam.updateMatrixWorld();fire();1`);
  await sim(pg,12,false);
  const r=JSON.parse(await pg.q(`JSON.stringify(window._g.map((a,i)=>{const d=a.g.position.clone().sub(window._p0[i]);return {k:a.kk,st:a.state,w:Math.round(Math.atan2(d.x,d.z)*180/Math.PI),m:Math.round(Math.hypot(d.x,d.z))}}))`));
  const ws=r.filter(x=>x.m>5).map(x=>x.w),spread=ws.length?Math.max(...ws.map(a=>Math.max(...ws.map(b=>Math.abs(((a-b+540)%360)-180))))):null;
  console.log(' Flucht nach 12 s:',r.map(x=>x.k+' '+x.w+'° '+x.m+'m '+x.st).join(' | '),'→ größte Abweichung der Richtung',spread+'°');
  await sim(pg,50,false);
  console.log(' nach 60 s:',await pg.q(`(()=>{const G=window._g[0].wgG,L=wgFuehrer(G);const m=wgMitte(G);return 'Leittier '+L.kk+', folgen '+window._g.filter(a=>a.leader===L).length+'/'+(window._g.length-1)+', Abstand zur Mitte max '+Math.round(Math.max(...window._g.map(a=>Math.hypot(a.g.position.x-m.x,a.g.position.z-m.z))))+' m, Zustände '+window._g.map(a=>a.state).join(',')})()`));
};
(async()=>{
 {const {b,pg}=await spiel();try{await draussen(pg);
  console.log('FREIE JAGD');
  await pg.q(`(()=>{for(const a of animals)scene.remove(a.g);animals.length=0;window._grp=[];const _sg=spawnGroup;spawnGroup=function(){const L=_sg.apply(this,arguments);if(L&&L.wgG)window._grp.push(L.wgG.glieder.map(a=>a.kk).join(','));return L};return 1})()`);
  await sim(pg,200);console.log(' erschienen:',await pg.q('window._grp.join(" | ")'));
  console.log(' Rudel:',await pg.q(RUDEL));await FLUCHT(pg);
 }catch(e){console.log('FEHLER',e.message);await pg.shot('u_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()}
 // Story: neuer Spieler, Jagdschein fertig (Test-Hilfe), dann draußen
 const {start,neu}=require('../release/h.js');const b2=await start();const {pg}=await neu(b2);try{
  await pg.goto('http://localhost:8000/test/index.html');await pg.until('document.getElementById("tlmStory")',400);await W(800);
  await pg.q('(()=>{document.getElementById("tlmStory").click();setTimeout(()=>{const d=document.getElementById("tlmDo");d&&d.click()},300)})()');
  await pg.until('started&&SAVE.gateDone&&typeof STUT!=="undefined"&&HS.ready&&GLBA.ready',400);await W(4000);
  await pg.q('(()=>{if(STUT.on)STUT_fertig();const n=document.getElementById("tlNewsOk");if(n)n.click()})()');await draussen(pg);
  console.log('STORY',await pg.q('TLMODUS.modus+" Level "+TLPROG.level()+" Tutorial fertig "+!!TLPROG.st().tut.fertig'));
  await pg.q(`(()=>{for(const a of animals)scene.remove(a.g);animals.length=0;window._grp=[];const _sg=spawnGroup;spawnGroup=function(){const L=_sg.apply(this,arguments);if(L&&L.wgG)window._grp.push(L.wgG.glieder.map(a=>a.kk).join(','));return L};return 1})()`);
  await sim(pg,200);console.log(' erschienen:',await pg.q('window._grp.join(" | ")'));
  console.log(' Rudel:',await pg.q(RUDEL));await FLUCHT(pg);
 }catch(e){console.log('FEHLER Story',e.message);await pg.shot('u_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b2.close()})();
