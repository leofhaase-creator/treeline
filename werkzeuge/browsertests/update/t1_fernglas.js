const {W,spiel,draussen}=require('./u.js');
(async()=>{const {b,pg}=await spiel();try{await draussen(pg);
  console.log('ohne Glas: Waffe sichtbar',await pg.q('rifle.visible'));
  await pg.q("optWant='glass'");await pg.until('glassOn()',60);await W(1500);
  console.log('Glas offen: Waffe sichtbar',await pg.q('rifle.visible'));await pg.shot('u1_fernglas');
  await pg.q("optWant=null");await W(2500);console.log('Glas weg: Waffe sichtbar',await pg.q('rifle.visible'));
}catch(e){console.log('FEHLER',e.message);await pg.shot('u_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
