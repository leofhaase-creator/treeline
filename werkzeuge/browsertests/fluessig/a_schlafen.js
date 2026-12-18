// Aufgabe 3: Schlafen kostet 50 $ (Dialog, Knopf, Abbuchung)
const {W,spiel,lodge}=require('../fahrzeuge/f.js');
(async()=>{const {b,pg}=await spiel(JSON.parse(process.env.VP||'{}'));try{await lodge(pg,[]);
 const g0=await pg.q('(shopLoad(),SH.money)');
 await pg.q('openSleep()');await W(1200);
 console.log('Text:',await pg.q(`document.querySelector('#sleepBox .sleepP').textContent+' | Knopf: '+document.getElementById('slGo').textContent`));
 await pg.shot('schlafen_dialog'+(process.env.TAG||''));
 await pg.q('sleepGo()');await W(2500);
 const g1=await pg.q('(shopLoad(),SH.money)');console.log('Geld vorher',g0,'nachher',g1,'→ Differenz',g0-g1);
 await pg.shot('schlafen_nach'+(process.env.TAG||''));
 // zu wenig Geld
 await pg.q('shopLoad();SH.money=30;shopSave();openSleep()');await W(800);
 console.log('Knopf bei 30 $ grau:',await pg.q(`document.getElementById('slGo').classList.contains('off')`));await pg.q('sleepGo()');await W(500);console.log('Geld danach',await pg.q('(shopLoad(),SH.money)'));
}catch(e){console.log('FEHLER',e.message);await pg.shot('schlafen_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
