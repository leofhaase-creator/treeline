// Gemeinsame Helfer: echtes Spiel (ohne Test-Hilfen) am Ersatz-Server. Spiel auf :8000 (werkzeuge/prep_play.sh), Server auf :8787.
const {W,neu,start,anmelden}=require('../release/h.js'),cp=require('child_process');
const KEY='sb_publishable_KDwdheN19oVQJZgmi7DruA_5FZvm8uE',BASIS=process.env.BASIS||'http://localhost:8000/',SV='?server=http://localhost:8787';
const psql=q=>cp.execFileSync('psql',['-X','-At','-h','/tmp','-p','5433','-U','postgres','-c',q],{maxBuffer:1e8}).toString().trim();
const db=mail=>{const o=psql(`select json_build_object('version',k.version,'ms',k.geaendert_ms,'bytes',octet_length(k.spielstand::text),'s',k.spielstand) from treeline_konten k join auth.users u on u.id=k.user_id where u.email='${mail}'`);return o?JSON.parse(o):null};
async function signup(mail){await fetch('http://localhost:8787/auth/v1/signup',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({email:mail,password:'geheim123'})})}
const neuL=async(b,o)=>{const g=await neu(b,o);g.ctx.setDefaultNavigationTimeout(600000);g.pg.setDefaultNavigationTimeout(600000);return g};
const BEREIT='started&&SAVE.gateDone&&HS.ready&&GLBA.ready';
const newsZu=pg=>pg.q('(()=>{const n=document.getElementById("tlNewsOk");if(n&&document.getElementById("tlNews").classList.contains("on"))n.click()})()');
async function oeffne(pg,pfad='index.html'){await pg.goto(BASIS+pfad+SV)}
// bis zur Moduswahl (anmelden, falls nötig)
async function bisWahl(pg,mail,opt={}){
  await pg.until('document.getElementById("tlGate")&&document.getElementById("tlGate").classList.contains("on")&&(document.getElementById("kM")||document.getElementById("tlmRevier")||document.getElementById("kNeu"))',600);
  if(await pg.q('!!document.getElementById("kM")')){if(opt.ohneMerken)await pg.q('document.getElementById("tlRem").checked=false');await anmelden(pg,mail)}
  // leeres Konto: „Neu anfangen“; Frage nach Update-Mails (einmal je Konto): „Nein“
  const LEER='(document.getElementById("kNeu")&&/leer|erstellt/.test(document.getElementById("tlBox").innerText))';
  for(let i=0;i<4;i++){
    await pg.until('document.getElementById("tlmRevier")||document.getElementById("umNein")||'+LEER,600);
    if(await pg.q('!!document.getElementById("tlmRevier")'))return;
    await pg.q('(()=>{const n=document.getElementById("umNein");if(n){n.click();n.removeAttribute("id")}else{const k=document.getElementById("kNeu");k.click();k.removeAttribute("id")}})()');
  }
  await pg.until('document.getElementById("tlmRevier")',300);
}
async function waehle(pg,m){
  await pg.q(`document.getElementById('${m==='revier'?'tlmRevier':m==='frei'?'tlmFrei':'tlmStory'}').click()`);
  if(m==='revier')await pg.until('window.TL_REVIER&&typeof REVIER!=="undefined"&&SAVE.gateDone&&started&&REVIER.WELTB.fertig',900);
  else await pg.until('!window.TL_REVIER&&'+BEREIT+`&&TLMODUS.modus==="${m}"`,900);
  await W(2500);await newsZu(pg)}
const wechsle=async(pg,m)=>{await pg.q('MODUSWAHL.oeffnen()');await pg.until('document.getElementById("tlmRevier")',120);
  await pg.q(`document.getElementById('${m==='revier'?'tlmRevier':m==='frei'?'tlmFrei':'tlmStory'}').click()`);
  if(m!=='revier'&&!(await pg.q('window.TL_REVIER'))){await pg.until('document.getElementById("tlGo")',60);await pg.q('document.getElementById("tlGo").click()')}
  await W(1500);
  if(m==='revier')await pg.until('window.TL_REVIER&&typeof REVIER!=="undefined"&&SAVE.gateDone&&started&&REVIER.WELTB.fertig',900);
  else await pg.until('!window.TL_REVIER&&'+BEREIT+`&&TLMODUS.modus==="${m}"&&!TLMODUS.wechselt`,900);
  await W(2500);await newsZu(pg)};
// sicher hochladen und warten, bis der Server den Stand hat
async function sichern(pg){await pg.q('saveNow("pruefung",true)');try{await pg.until('!SAVE.pending&&!SAVE.uploading&&SAVE.status==="ok"',120)}catch(e){
  throw new Error('nicht hochgeladen: '+await pg.q('JSON.stringify({p:SAVE.pending,u:SAVE.uploading,st:SAVE.status,m:window.TL_REVIER?"revier":TLMODUS.modus,t:SAVE.cur&&SAVE.cur.t})'))}}
module.exports={W,neu:neuL,start,anmelden,psql,db,signup,oeffne,bisWahl,waehle,wechsle,sichern,newsZu,BEREIT};
