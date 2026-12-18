// Aufgabe 4: Fahrzeuge von hinten – keine blauen Boxen
const {W,spiel,lodge,aussen}=require('../fahrzeuge/f.js');
(async()=>{const {b,pg}=await spiel(JSON.parse(process.env.VP||'{}'));try{
 await lodge(pg);
 for(const id of ['quad','carry','truck']){
  await pg.q(`(()=>{const f=FZ.by['${id}'];if(FZ.driving)vehDismount();vehMount(f);fzKamera('aussen');yaw=f.h+Math.PI-.5;pitch=-.25;QIN.gas=QIN.brake=0})()`);await W(2500);
  await pg.shot('boxen_'+id)}
 console.log(await pg.q(`(()=>{const o=[];for(const f of FZ.list){f.g.traverse(m=>{if(m.isMesh){const c=m.material.color;o.push(f.id+' '+m.name+' '+(c?c.getHexString():'')+' vis'+m.visible)}})}return o.join('\\n')})()`));
}catch(e){console.log('FEHLER',e.message);await pg.shot('boxen_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
