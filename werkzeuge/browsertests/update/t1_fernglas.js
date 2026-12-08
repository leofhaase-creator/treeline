// Aufgabe 1: Fernglas offen → Waffe und Arme weg (iPad 1180×820 und Handy 844×390); Zwischenstände beim Ansetzen
const {W,spiel,draussen}=require('./u.js');
const GR=(process.env.GR||'1180x820').split('x').map(Number);
(async()=>{const {b,pg}=await spiel({w:GR[0],h:GR[1],touch:true});try{await draussen(pg);
  console.log(GR.join('x'),'ohne Glas: Waffe sichtbar',await pg.q('rifle.visible'));
  await pg.q("optWant='glass'");
  for(let i=0;i<8;i++){await W(150);console.log(' Ansetzen optP',(await pg.q('optP')).toFixed(2),'Waffe',await pg.q('rifle.visible'))}
  await pg.until('glassOn()',60);await W(1500);
  console.log('Glas offen: Waffe sichtbar',await pg.q('rifle.visible'),'Arme',await pg.q('typeof ARMS!=="undefined"&&ARMS.rig?(()=>{let v=true,o=ARMS.rig;while(o){if(!o.visible)v=false;o=o.parent}return v})():"-"'));
  console.log('Waffenanzeige unten:',await pg.q('getComputedStyle(document.getElementById("wTop")).display'));await pg.shot('n1_fernglas_'+GR.join('x'));
  await pg.q("optWant=null");await W(2500);console.log('Glas weg: Waffe sichtbar',await pg.q('rifle.visible'));
}catch(e){console.log('FEHLER',e.message);await pg.shot('u_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
