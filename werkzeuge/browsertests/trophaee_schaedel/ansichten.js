// Prüfseite test/trophaee-1219.html: Seite, Schräg, Rose nah je Art (Rothirsch, Damhirsch, Rehbock). Meldet Konsolenfehler.
// Aufruf: node ansichten.js <vorsilbe> [port=8000] [breite=1180] [höhe=820] [touch]
// Vorher: bash ../wild_trophaeen/prep.sh && (cd /tmp/play && python3 -m http.server 8000 &)   (Vorher-Bilder: Kopie von /tmp/play mit altem trophaeenbrett.js auf Port 8001)
const {chromium}=require('playwright');
const ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];
const pre=process.argv[2]||'a',port=process.argv[3]||'8000',w=+process.argv[4]||1180,h=+process.argv[5]||820,touch=process.argv[6]==='touch';
const OUT=process.env.BILDER||'/var/tmp/tlpg/bilder/';require('fs').mkdirSync(OUT,{recursive:true});const sl=ms=>new Promise(r=>setTimeout(r,ms));
const FAELLE=[['rot',4,1,0],['dam',4,1,0],['reh',3,1,0]];
(async()=>{const b=await chromium.launch({args:ARGS}),ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch,deviceScaleFactor:1}),pg=await ctx.newPage(),errs=[];
 pg.on('pageerror',e=>errs.push(String(e)));pg.on('console',m=>{if(m.type()==='error'&&!/WebGL|GPU stall|swiftshader/i.test(m.text()))errs.push(m.text())});
 await pg.goto('http://localhost:'+port+'/test/trophaee-1219.html',{waitUntil:'load'});
 await pg.waitForFunction('document.getElementById("load").style.display==="none"',null,{timeout:240000});
 for(const [a,z,sp,nr] of FAELLE){
  await pg.evaluate(a=>document.querySelector('#tabs button[data-art="'+a+'"]').click(),a);await sl(300);
  await pg.evaluate(([a,z,sp,nr])=>TP.einzel(a,z,sp,nr),[a,z,sp,nr]);await sl(1500);
  for(const v of ['seite','schraeg','rose']){await pg.evaluate(v=>document.querySelector('#ansichten button[data-a="'+v+'"]').click(),v);await sl(900);
   await pg.screenshot({path:OUT+pre+'_'+a+'_'+v+'.jpg',type:'jpeg',quality:70})}}
 console.log('Fehler:',errs.join(' | ')||'keine');await b.close()})().catch(e=>{console.error('FEHLER',e.message);process.exit(1)});
