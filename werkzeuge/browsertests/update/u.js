// Testhelfer Update 12/2026: Test-Kanal test-update/ öffnen, Freie Jagd ohne Anmeldung, draußen (Kanzel)
// Vorher: werkzeuge/testupdate.sh, dann im Hauptordner: python3 -m http.server 8000
const {W,neu,start}=require('../release/h.js');
async function spiel(opt={}){const b=await start();const {pg}=await neu(b,opt);
  await pg.goto('http://localhost:8000/test-update/index.html');
  await pg.until('document.getElementById("tlmFrei")||(typeof started!=="undefined"&&started)',400);await W(800);
  await pg.q('(()=>{const f=document.getElementById("tlmFrei");f&&f.click();setTimeout(()=>{const d=document.getElementById("tlmDo");d&&d.click()},300)})()');
  await pg.until('started&&SAVE.gateDone&&HS.ready&&GLBA.ready',400);await W(2500);
  await pg.q('(()=>{const n=document.getElementById("tlNewsOk");if(n&&document.getElementById("tlNews").classList.contains("on"))n.click()})()');
  return {b,pg};
}
async function draussen(pg){await pg.q('paused=false;if(LODGE.in&&typeof lodgeLeave==="function")lodgeLeave();ISLE.cur=1;ISLE.arrive=null;isleSetup();hsSeat&&hsSeat()');await W(3000)}
module.exports={W,spiel,draussen};
