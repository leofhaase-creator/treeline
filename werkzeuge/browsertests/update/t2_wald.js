// Aufgabe 2 + 4 im echten Spielablauf (Freie Jagd, Kanzel): Wild erscheint im Wald außer Sicht, tritt dann ins Offene aus; Gruppen erscheinen
const {W,spiel,draussen,sim}=require('./u.js');
const GR=(process.env.GR||'1180x820').split('x').map(Number);
(async()=>{const {b,pg}=await spiel({w:GR[0],h:GR[1],touch:true});try{await draussen(pg);
  await pg.q(`(()=>{for(const a of animals)scene.remove(a.g);animals.length=0;window._log=[];
    const _sg=spawnGroup;spawnGroup=function(list){const L=_sg.apply(this,arguments);if(L&&L.wgG){const p=L.g.position;
      window._log.push({L,arten:L.wgG.glieder.map(a=>a.kk).join(','),wald:+forestD(p.x,p.z).toFixed(2),blick:wgImBlick(p.x,p.z),d:Math.round(Math.hypot(p.x-cam.position.x,p.z-cam.position.z)),aus:L.wgAus?+forestD(L.wgAus.x,L.wgAus.z).toFixed(2):null,spur:[]})}return L};return 1})()`);
  for(let s=0;s<12;s++){await sim(pg,20);
    await pg.q(`window._log.forEach(e=>{const p=e.L.g.position;e.spur.push(+forestD(p.x,p.z).toFixed(2))})`)}
  const r=await pg.q(`JSON.stringify(window._log.map(e=>({arten:e.arten,wald:e.wald,blick:e.blick,d:e.d,ziel:e.aus,spur:e.spur.join(' ')})))`);
  const L=JSON.parse(r);L.forEach(x=>console.log(JSON.stringify(x)));
  console.log('Gruppen gesamt',L.length,'mit >1 Stück',L.filter(x=>x.arten.includes(',')).length,'im Wald erschienen',L.filter(x=>x.wald>.6).length,'im Blick erschienen',L.filter(x=>x.blick).length,'ausgetreten (jetzt offen)',L.filter(x=>{const s=x.spur.split(' ').map(Number);return s.some(v=>v<.3)}).length);
  // Bild: größte Gruppe im Offenen im Fernglas
  const ok=await pg.q(`(()=>{const e=window._log.filter(e=>!e.L.removed).sort((a,b)=>b.L.wgG.glieder.length-a.L.wgG.glieder.length)[0];if(!e)return 0;const p=e.L.g.position;
    const dx=p.x-cam.position.x,dz=p.z-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(heightAt(p.x,p.z)+.8-cam.position.y,Math.hypot(dx,dz));optWant='glass';return e.arten})()`);
  console.log('Bild von',ok);await pg.until('glassOn()',60);await W(2500);await pg.shot('n2_gruppe_'+GR.join('x'));
}catch(e){console.log('FEHLER',e.message);await pg.shot('u_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
