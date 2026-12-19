// Prüfseite test/trophaee-1219.html: Bilder in beiden Größen. Aufruf: node seite.js <name> <breite> <höhe> [touch]
// Vorher: bash ../wild_trophaeen/prep.sh && bash ../wild_trophaeen/sync.sh, Seite nach /tmp/play/test/ kopieren, (cd /tmp/play && python3 -m http.server 8000)
const {chromium}=require('playwright'),fs=require('fs');
const name=process.argv[2]||'ts',w=+process.argv[3]||1180,h=+process.argv[4]||820,touch=process.argv[5]==='touch';
const ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];
const OUT='/var/tmp/tlpg/bilder/';const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({args:ARGS}),ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch,deviceScaleFactor:1}),pg=await ctx.newPage(),errs=[];
 pg.on('pageerror',e=>errs.push(String(e)));pg.on('console',m=>{if(m.type()==='error'&&!/WebGL|GPU stall|swiftshader/i.test(m.text()))errs.push(m.text())});
 const shot=async n=>{await pg.screenshot({path:OUT+name+'_'+n+'.jpg',type:'jpeg',quality:72})};
 await pg.goto('http://localhost:8000/test/trophaee-1219.html',{waitUntil:'load'});
 await pg.waitForFunction('document.getElementById("load").style.display==="none"',null,{timeout:240000});
 for(const art of ['rot','dam','reh']){await pg.evaluate(a=>document.querySelector('#tabs button[data-art="'+a+'"]').click(),art);
  await pg.waitForFunction('[...document.querySelectorAll("#gitter .zelle .t")].every(t=>t.textContent!=="…")',null,{timeout:300000});await W(500);await shot('alle_'+art);await pg.evaluate(()=>{const a=document.getElementById('alle');a.scrollTop=a.scrollHeight});await W(400);await shot('alle_'+art+'_unten')}
 // Einzelansicht Rothirsch: Zwölfer mittel
 await pg.evaluate(()=>document.querySelector('#tabs button[data-art="rot"]').click());await pg.waitForFunction('[...document.querySelectorAll("#gitter .zelle .t")].every(t=>t.textContent!=="…")',null,{timeout:300000});
 await pg.evaluate(()=>document.querySelectorAll('#gitter .zelle')[4*3+1].click());await W(2500);
 for(const a of ['vorn','seite','schraeg','rose']){await pg.evaluate(a=>document.querySelector('#ansichten button[data-a="'+a+'"]').click(),a);await W(1500);await shot('rot_'+a)}
 await pg.evaluate(()=>document.getElementById('bKT').click());await W(2500);await pg.evaluate(()=>document.querySelector('#ansichten button[data-a="schraeg"]').click());await W(1200);await shot('rot_kopf');
 await pg.evaluate(()=>document.getElementById('bKT').click());await W(1500);
 await pg.evaluate(()=>document.getElementById('bVar').click());await W(2500);await shot('rot_variante');
 console.log('Fehler:',errs.slice(0,6).join(' | ')||'keine');await b.close()})().catch(e=>{console.error('FEHLER',e.message);process.exit(1)});
