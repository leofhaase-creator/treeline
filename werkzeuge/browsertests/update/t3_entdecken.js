// Aufgabe 3: Entdecken im Waffenschrank (nur ansehen, Ausrüstung bleibt)
const {W,spiel}=require('./u.js');
(async()=>{const {b,pg}=await spiel();try{
  await pg.until('LODGE.int',300);await pg.q('if(!LODGE.in)lodgeEnter(true)');await pg.until('LODGE.in',30);await W(1500);
  await pg.q('openShop()');let fr=null;for(let i=0;i<120&&!fr;i++){await W(1000);fr=pg.frames().find(f=>/test-update\/shop\.html/.test(f.url()))}
  await fr.waitForFunction('document.querySelector("#tabs button")',null,{timeout:300000});await W(1500);
  const vor=await fr.evaluate('localStorage.getItem("ansitz-shop1")');
  await fr.evaluate('[...document.querySelectorAll("#tabs button")].find(b=>/Entdecken/.test(b.textContent)).click()');await W(6000);
  console.log('Entdecken:',await fr.evaluate('JSON.stringify({karten:document.querySelectorAll("#main .card").length,knoepfe:document.querySelectorAll("#main button").length,bilder:document.querySelectorAll("#main img,#main canvas").length,titel:[...document.querySelectorAll("#main h2")].map(h=>h.textContent)})'));
  // Karte antippen (Optik-Fenster), dann zu
  await fr.evaluate('(()=>{const c=[...document.querySelectorAll("#main .card.tap")][0];c&&c.click()})()');await W(1500);
  console.log('Optik-Fenster offen:',await fr.evaluate('!!document.querySelector("#optikOv,.optik,#lookOv")||document.body.innerHTML.length'));
  await fr.evaluate('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"}))');await W(500);
  console.log('Ausrüstung unverändert:',vor===await fr.evaluate('localStorage.getItem("ansitz-shop1")'));
  await fr.evaluate(`(()=>{const z=[...document.querySelectorAll("button")].find(b=>/Zurück/.test(b.textContent)&&!/Jagd/.test(b.textContent));z&&z.click()})()`);await W(800);await fr.evaluate('document.getElementById("main").scrollTop=0');await W(500);
  await pg.shot('u3_entdecken');
}catch(e){console.log('FEHLER',e.message);await pg.shot('u_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
