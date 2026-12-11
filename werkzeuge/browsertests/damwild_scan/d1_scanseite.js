// Prüfseite test/damhirsch_scan.html: Original, Stufen 0–6, Kopf nah, ganz, Sockel; Bilder nach $BILDER
// Start: Server im Repo-Ordner (python3 -m http.server 8765), dann: node werkzeuge/browsertests/damwild_scan/d1_scanseite.js
const {chromium}=require('playwright');const fs=require('fs');
const URL=process.env.URL||'http://127.0.0.1:8765/test/damhirsch_scan.html',OUT=process.env.BILDER||'/tmp/bilder/';fs.mkdirSync(OUT,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const pg=await b.newPage({viewport:{width:1180,height:820}});const fehler=[];pg.on('pageerror',e=>fehler.push(e.message));pg.on('console',m=>{if(m.type()==='error'||m.type()==='warning')fehler.push(m.text())});
  await pg.goto(URL);await pg.waitForFunction('window.READY||document.getElementById("load").textContent.startsWith("Fehler")',null,{timeout:180000});
  const bild=async n=>{await W(1500);await pg.screenshot({path:OUT+n+'.jpg',quality:85})};
  await bild('s1_original_kopf');
  for(const t of [0,1,2,4,6]){await pg.evaluate(t=>DS.zeige(t),t);await bild('s2_stufe'+t+'_kopf')}
  await pg.evaluate(()=>{DS.zeige(6);DS.ganz()});await bild('s3_stufe6_ganz');
  await pg.evaluate(()=>{DS.zeige('orig')});await bild('s3_original_ganz');
  await pg.evaluate(()=>{document.getElementById('cV').click();DS.orb.dist=2.0;DS.orb.c.set(-.64,.88,.04);DS.updCam()});await bild('s4_original_vorn');
  await pg.evaluate(()=>{DS.zeige(6)});await bild('s4_stufe6_vorn');
  await pg.evaluate(()=>{DS.setTon(2)});await bild('s4_stufe6_vorn_dunkel');
  await pg.evaluate(()=>{DS.setTon(0);document.getElementById('cS').click();DS.orb.dist=2.0;DS.orb.c.set(-.64,.88,.04);DS.updCam()});await bild('s5_stufe6_seite');
  await pg.evaluate(()=>{DS.zeige('orig')});await bild('s5_original_seite');
  await pg.evaluate(()=>{document.getElementById('sk').click();DS.ganz()});await bild('s6_mit_sockel');
  console.log('Rahmen',JSON.stringify(await pg.evaluate(()=>DS.rahmen.map(r=>[r.seite,r.var,r.gespiegelt]))));
  console.log('Fehler:',fehler.slice(0,8).join(' | ')||'keine');await b.close()})();
