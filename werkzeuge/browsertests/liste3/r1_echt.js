// Liste 3 im echten Spiel (Hauptordner, Anmeldung über den Ersatz-Server): neues Konto → Start-Layout, neue Kanzeln, 50 Level, Stand v9 auf dem Server;
// danach alter v8-Stand auf dem Server → nach Neustart v9, alle Knöpfe wie bisher, Bauen bleibt. Keine Test-Abkürzungen im echten Spiel.
// Vorher: PostgreSQL :5433 mit supabase/*.sql, python3 werkzeuge/ersatz_server.py --port 8787, python3 -m http.server 8000 im Hauptordner.
const {W,neu,start,anmelden}=require('../release/h.js');
const KEY='sb_publishable_KDwdheN19oVQJZgmi7DruA_5FZvm8uE';
const sichtbar=id=>`(()=>{const e=document.getElementById('${id}');if(!e)return 'fehlt';const c=getComputedStyle(e);return c.display==='none'?'aus(display)':c.visibility==='hidden'?'aus':'an'})()`;
(async()=>{const b=await start();const mail='liste3'+(Date.now()%100000)+'@test.de';
  await fetch('http://localhost:8787/auth/v1/signup',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({email:mail,password:'geheim123'})});
  const {pg}=await neu(b,{touch:true});try{
  await pg.goto('http://localhost:8000/index.html?server=http://localhost:8787');await anmelden(pg,mail);
  await pg.until('document.getElementById("kNeu")&&/leer|erstellt/.test(document.getElementById("tlBox").innerText)',120);await pg.q('document.getElementById("kNeu").click()');
  await pg.until('document.getElementById("tlmFrei")',120);await pg.q('document.getElementById("tlmFrei").click()');
  await pg.until('started&&SAVE.gateDone&&GLBA.ready&&HS.ready',400);await W(4000);
  await pg.q('(()=>{const n=document.getElementById("tlNewsOk");if(n&&document.getElementById("tlNews").classList.contains("on"))n.click()})()');
  await pg.q(`document.body.classList.remove('pc')`);
  console.log('Echtes Spiel:',await pg.q(`JSON.stringify({testordner:!!window.TL_TESTORDNER,testKnopf:!!document.getElementById('tlmTestBtn'),xpKnopf:!!document.getElementById('tlmXpBtn'),knAus:cfg.knAus,kanzeln:(HS.kg||[]).length+' '+ISLE.kanz.map(k=>k.typ).join(','),lvMax:TLPROG.LV_MAX,bau:typeof BAU,aktionen:!!document.getElementById('aktReihe')||'noch nicht gebraucht',saveV:SAVE_V})`));
  const o={};for(const id of ['fire','zoom','glass','stance','call','prone','stick','schBtn'])o[id]=await pg.q(sichtbar(id));console.log('Knöpfe neues Konto:',JSON.stringify(o));
  await pg.q('saveNow("test",true)');await W(4000);
  const srv=await pg.q(`(async()=>{const r=await kontoRpc('treeline_konto_laden');return 'Server: v'+r.version+' · knAus '+JSON.stringify(r.spielstand.einstellungen.knAus)})()`);console.log(srv);
  await pg.q('paused=false;if(LODGE.in&&typeof lodgeLeave==="function")lodgeLeave();ISLE.cur=1;ISLE.arrive=null;isleSetup();hsSeat&&hsSeat();pitch=-.1');await W(4000);await pg.shot('r1_echt_kanzel');
  // alter v8-Stand (mit Bauen, ohne Knopf-Felder) direkt in die Datenbank (der Server selbst nimmt keinen älteren Stand über einen neueren an), neu laden
  const v8=await pg.q(`(()=>{const s=saveCollect();s.v=8;s.geld=7777;s.bauen={v:1,plaene:['schale'],holz:12,lad:{},stapel:[],obj:[{id:'b1',typ:'schale',x:62,z:-20,yaw:0,holz:4,fertig:true}],next:3};
    s.einstellungen=Object.assign({},s.einstellungen);delete s.einstellungen.knAus;delete s.einstellungen.knHatte;delete s.einstellungen.knTipp;s.einstellungen.lay={};s.t=Date.now()+60000;
    saveNow=function(){};saveSoon=function(){};return JSON.stringify(s)})()`);
  const t=JSON.parse(v8).t;require('fs').writeFileSync('/tmp/v8.sql',"update treeline_konten set spielstand=$j$"+v8+"$j$::jsonb, version=8, geaendert_ms="+t+" where user_id=(select id from auth.users where email='"+mail+"');");
  console.log('v8 in die Datenbank:',require('child_process').execSync('psql -h /tmp -p 5433 -U postgres -f /tmp/v8.sql').toString().trim());
  await pg.reload();await pg.until('started&&SAVE.gateDone&&GLBA.ready&&HS.ready',400);await W(4000);
  await pg.q('(()=>{const n=document.getElementById("tlNewsOk");if(n&&document.getElementById("tlNews").classList.contains("on"))n.click()})()');await pg.q(`document.body.classList.remove('pc')`);await W(1500);
  console.log('nach Neustart:',await pg.q(`(()=>{shopLoad();return 'v'+(SAVE.cur&&SAVE.cur.v)+' · Geld '+SH.money+' · Bauen '+BAU.plaene.join(',')+' Holz '+BAU.holz+' Objekte '+BAU.obj.length+' · knAus '+JSON.stringify(cfg.knAus)})()`));
  const o2={};for(const id of ['call','prone','stick','schBtn'])o2[id]=await pg.q(sichtbar(id));console.log('Knöpfe alter Stand:',JSON.stringify(o2));
}catch(e){console.log('ABBRUCH',e.message);await pg.shot('r1_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
