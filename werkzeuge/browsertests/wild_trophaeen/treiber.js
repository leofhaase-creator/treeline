// Dauer-Treiber: startet Chrome + Testordner einmal und nimmt dann JS-Befehle per HTTP (Port 9100) an – spart die lange Ladezeit je Versuch.
//   (TOUCH=1 node treiber.js … → Touch-Gerät wie iPad; DSF=2 → Pixeldichte)
//   node treiber.js [breite] [höhe] [url]     POST /q  (Body = JS, Antwort = JSON)      POST /bild?name=x (Body = JS mit Bild-Data-URL → /var/tmp/tlpg/bilder/x.jpg)
//   POST /neu (Seite neu laden und starten)    POST /warte (Body = Bedingung, wartet bis wahr)   GET /fehler
const http=require('http');const {W,neu,start}=require('../release/h.js');const fs=require('fs');
const w=+process.argv[2]||1180,h=+process.argv[3]||820,SEITE=process.argv[4]||'http://localhost:8000/test/index.html';
const DIR=process.env.BILDER||'/var/tmp/tlpg/bilder/';
let pg,b;
async function los(){if(!b)b=await start();const o=await neu(b,{w,h,touch:!!process.env.TOUCH,dsf:+process.env.DSF||1});pg=o.pg;await pg.goto(SEITE);
  await pg.until('document.getElementById("tlmFrei")||(typeof started!=="undefined"&&started)',400);
  if(await pg.q('!!document.getElementById("tlmFrei")'))await pg.q('document.getElementById("tlmFrei").click()');
  await pg.until('typeof started!=="undefined"&&started&&SAVE.gateDone',400);await W(2500);
  await pg.q('paused=false;if(LODGE.in&&typeof lodgeLeave==="function")lodgeLeave();ISLE.cur=1;ISLE.arrive=null;isleSetup();hsSeat&&hsSeat()');await W(2500)}
const body=r=>new Promise(res=>{let s='';r.on('data',c=>s+=c);r.on('end',()=>res(s))});
http.createServer(async(req,res)=>{const u=new URL(req.url,'http://x');const send=(c,t)=>{res.writeHead(c,{'content-type':'text/plain;charset=utf-8'});res.end(t)};
  try{
   if(u.pathname==='/neu'){await los();return send(200,'ok')}
   if(u.pathname==='/fehler')return send(200,pg.fehler().join('\n')||'keine');
   const s=await body(req);
   if(u.pathname==='/q'){const r=await pg.evaluate(s);return send(200,JSON.stringify(r===undefined?null:r))}
   if(u.pathname==='/warte'){const t=await pg.until(s,+(u.searchParams.get('t')||300));return send(200,'ok '+t)}
   if(u.pathname==='/bild'){const img=await pg.evaluate(s);fs.writeFileSync(DIR+u.searchParams.get('name')+'.jpg',Buffer.from(img.split(',')[1],'base64'));return send(200,'ok')}
   if(u.pathname==='/shot'){await pg.screenshot({path:DIR+u.searchParams.get('name')+'.png'});return send(200,'ok')}
   if(u.pathname==='/ende'){send(200,'tschüss');await b.close();process.exit(0)}
   send(404,'?')}catch(e){send(500,String(e.message||e))}
}).listen(9100,()=>console.log('Treiber bereit'));
los().then(()=>console.log('Spiel läuft')).catch(e=>{console.error(e);process.exit(1)});
