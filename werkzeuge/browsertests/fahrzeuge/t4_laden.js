// Aufgabe 4: Kaufen im Laden wie beim Quad (Reiter Fahrzeuge, Kaufen, Laden schließen → steht an der Lodge); Story-Modus: gesperrt bis zur Forschung
const {W,spiel,lodge}=require('./f.js');
const VP=JSON.parse(process.env.VP||'{}'),TAG=process.env.TAG||'';
(async()=>{const {b,pg}=await spiel(VP);try{
 await lodge(pg,[]);
 await pg.until('LODGE.int',240);await pg.q('shopLoad();SH.vehicles=[];SH.money=120000;shopSave();vehSync();lodgeEnter(true,"stand")');await pg.until('LODGE.in',60);await W(1500);await pg.q('openShop()');
 const fr=()=>pg.frames().find(f=>/shop\.html/.test(f.url()));
 await pg.until('document.getElementById("shopFr").contentWindow.document.querySelector(".card")',120);await W(800);
 const F=fr();await F.evaluate(()=>{[...document.querySelectorAll('#tabs button')].find(b=>b.textContent.startsWith('Fahrzeuge')).click()});await W(600);
 console.log('Karten:',await F.evaluate(()=>[...document.querySelectorAll('.card')].map(c=>c.querySelector('h3').textContent+' | '+c.querySelector('.cal').textContent+' | '+c.querySelector('.price').textContent+' | '+c.querySelector('.desc').textContent.slice(0,95)+'…').join('\n')));
 await pg.shot('t4_laden'+TAG);
 // Carry + Truck kaufen
 for(const n of ['Carry','Pick-up Truck'])await F.evaluate(n=>{const c=[...document.querySelectorAll('.card')].find(c=>c.querySelector('h3').textContent.startsWith(n));c.querySelector('button.btn').click()},n);
 await W(500);console.log('nach dem Kauf:',await pg.q(`(()=>{shopLoad();return 'Geld '+SH.money+', Fahrzeuge '+SH.vehicles.join(',')})()`));
 await pg.q('closeShop();lodgeLeave(true)');await pg.until('FZ.by.carry.ready&&FZ.by.truck.ready',180);
 console.log('im Spiel:',await pg.q(`FZ.list.map(f=>f.id+(f.owned?' gekauft':' –')+(f.ready?' an '+f.x.toFixed(1)+','+f.z.toFixed(1):'')).join(' · ')+' | Meldung: '+(document.getElementById('msg')||{}).textContent`));
 // Story-Modus: Sperre
 console.log('Story-Sperre:',await pg.q(`(()=>{try{const s=TLPROG.st();return ['quad','carry','truck'].map(id=>id+': '+(TLPROG.byId(id)?'Knoten Level '+TLPROG.byId(id).lv+', braucht '+(TLPROG.byId(id).req||[]).join('+'):'kein Knoten')).join(' · ')}catch(e){return e.message}})()`));
}catch(e){console.log('FEHLER',e.message);await pg.shot('t4_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
