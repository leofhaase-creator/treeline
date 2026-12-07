// Aufgabe 2 + 4: Spawnpunkte (Wald, außer Sicht), Gruppen, Obergrenze
const {W,spiel,draussen}=require('./u.js');
(async()=>{const {b,pg}=await spiel();try{await draussen(pg);
  const r=await pg.q(`(()=>{for(const a of animals){scene.remove(a.g)}animals.length=0;const out=[];let leer=0;
    for(let i=0;i<40;i++){const L=spawnGroup(pickGroup());if(!L){leer++;continue}const p=L.home||L.g.position;
      out.push({k:animals.filter(a=>a===L||a.leader===L).map(a=>a.kk).join(','),wald:+forestD(p.x,p.z).toFixed(2),blick:wgImBlick(p.x,p.z),d:Math.round(Math.hypot(p.x-cam.position.x,p.z-cam.position.z))});
      if(wgLebend()>20){for(const a of animals)scene.remove(a.g);animals.length=0}}
    return {leer,n:out.length,imWald:out.filter(o=>o.wald>.6).length,imBlick:out.filter(o=>o.blick).length,bsp:out.filter(o=>o.wald<=.6||o.blick)}})()`);
  console.log(JSON.stringify(r,null,0));
  // Obergrenze: viele Gruppen hintereinander
  console.log('Obergrenze:',await pg.q(`(()=>{for(let i=0;i<30;i++)spawnGroup(pickGroup());return wgLebend()+' lebend (max '+WG.max+'+2)'})()`));
  // Gruppen-Zusammensetzung
  console.log('Gruppen:',await pg.q(`JSON.stringify([wgRotwild(),wgRotwild(),wgRehwild(),wgRehwild(),wgSauen(),wgSauen()])`));
  // Muttertier-Zuordnung
  console.log('Mutter:',await pg.q(`(()=>{for(const a of animals)scene.remove(a.g);animals.length=0;const L=spawnGroup(['bache','frischling','frischling','bache','frischling','frischling','ueberl']);const g=animals.filter(a=>a===L||a.leader===L);return g.map(a=>a.kk+(a.mutter?'→'+g.indexOf(a.mutter):'')).join(' ')})()`));
}catch(e){console.log('FEHLER',e.message);await pg.shot('u_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
