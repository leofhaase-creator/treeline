// Aufgabe 8: Magazine kaufen (Laden), ausrüsten (Ausrüsten), Wirkung im Spiel (Schuss, Nachladezeit)
const {W,spiel}=require('./u.js');
(async()=>{const {b,pg}=await spiel();try{
  console.log('Vorher:',await pg.q('JSON.stringify({w:cfg.weapon,mag:W().mag,rel:W().reload})'));
  await pg.until('LODGE.int',300);await pg.q('if(!LODGE.in)lodgeEnter(true)');await pg.until('LODGE.in',30);await W(1500);
  await pg.q('openShop()');let fr=null;for(let i=0;i<120&&!fr;i++){await W(1000);fr=pg.frames().find(f=>/test-update\/shop\.html/.test(f.url()))}
  await fr.waitForFunction('document.querySelector("#tabs button")',null,{timeout:300000});await W(1500);
  const tabK=t=>fr.evaluate(`[...document.querySelectorAll("#tabs button")].find(b=>b.textContent.startsWith(${JSON.stringify(t)})).click()`);
  await tabK('Magazine');await W(1500);
  console.log('Magazine-Reiter:',await fr.evaluate('JSON.stringify({h2:[...document.querySelectorAll("#main h2")].length,kaufen:[...document.querySelectorAll("#main button")].filter(b=>/Kaufen/.test(b.textContent)).length})'));
  // langes Magazin für die .308 kaufen (erste Gruppe, dritte Karte)
  await fr.evaluate('(()=>{const h=[...document.querySelectorAll("#main h2")].find(h=>/308/.test(h.textContent));const g=h.nextElementSibling;g.querySelectorAll(".card")[2].querySelector("button").click()})()');await W(800);
  console.log('Gekauft:',await fr.evaluate('JSON.stringify(JSON.parse(localStorage.getItem("ansitz-shop1")).magazine)'));
  await tabK('Ausrüsten');await W(4000);
  await fr.evaluate('(()=>{const b=[...document.querySelectorAll(".opt")].find(b=>/^Langes/.test(b.textContent)||/^Langes|^Lang/.test(b.querySelector("b")&&b.querySelector("b").textContent));b.click()})()');await W(1500);
  console.log('Magazin-Wahl:',await fr.evaluate('JSON.stringify([...document.querySelectorAll("h2")].filter(h=>/Magazin/.test(h.textContent)).map(h=>[...h.nextElementSibling.querySelectorAll(".opt")].map(o=>o.textContent+(o.classList.contains("sel")?" ✓":""))))'));
  await fr.evaluate('(()=>{const h=[...document.querySelectorAll("h2")].find(h=>/^Magazin$/.test(h.textContent));h.scrollIntoView({block:"center"})})()');await W(800);
  await pg.shot('u8_magazin_ausruesten');
  await pg.q('closeShop()');await W(1500);
  console.log('Nachher:',await pg.q('JSON.stringify({mag:W().mag,rel:+W().reload.toFixed(2),imLauf:mag,anzeige:document.querySelectorAll("#ammoRow > *").length})'));
}catch(e){console.log('FEHLER',e.message);await pg.shot('u_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
