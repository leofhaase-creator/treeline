// Gemeinsamer Start für die Geweih-Prüfungen: Ersatz-Server (Port 8787), Spiel auf Port 8000 (/tmp/play), neues Konto, Freie Jagd.
const {W,neu,start,anmelden}=require('../release/h.js');
const KEY='sb_publishable_KDwdheN19oVQJZgmi7DruA_5FZvm8uE';
async function signup(mail){await fetch('http://localhost:8787/auth/v1/signup',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({email:mail,password:'geheim123'})})}
async function spiel(b,opt={}){const mail='geweih'+(Date.now()%1e6)+'@test.de';await signup(mail);const {ctx,pg}=await neu(b,opt);
  await pg.goto('http://localhost:8000/index.html?server=http://localhost:8787');await anmelden(pg,mail);
  await pg.until('document.getElementById("kNeu")&&document.getElementById("tlGate").classList.contains("on")&&/leer|erstellt/.test(document.getElementById("tlBox").innerText)',120);
  await pg.shot&&0;await pg.q('document.getElementById("kNeu").click()');
  await pg.until('document.getElementById("tlmFrei")',120);await pg.q('document.getElementById("tlmFrei").click()');
  await pg.until('typeof started!=="undefined"&&started',300);return {ctx,pg,mail}}
module.exports={W,neu,start,spiel};
