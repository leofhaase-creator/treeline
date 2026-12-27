// Live-Prüfung: https://leofhaase-creator.github.io/treeline/ lädt, Anmeldung erscheint, keine Konsolenfehler.
// three.js kommt von CDNs, die im Testbrowser gesperrt sind → dieselben Dateien lokal einspielen (werkzeuge/vendor). Sonst alles echt von GitHub Pages.
const {chromium}=require('playwright');const fs=require('fs');const W=ms=>new Promise(r=>setTimeout(r,ms));
const V='/home/user/treeline/werkzeuge/vendor/';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:{width:1180,height:820}});const pg=await ctx.newPage();const errs=[],fail=[];
 pg.on('pageerror',e=>errs.push('ERR '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('console '+m.text())});pg.on('requestfailed',r=>fail.push(r.url().slice(0,90)));
 await ctx.route(/cdnjs\.cloudflare\.com.*three\.min\.js/,r=>r.fulfill({path:V+'three.min.js',contentType:'application/javascript'}));
 await ctx.route(/GLTFLoader\.js/,r=>r.fulfill({path:V+'GLTFLoader.js',contentType:'application/javascript'}));
 await ctx.route(/SkeletonUtils\.js/,r=>r.fulfill({path:V+'SkeletonUtils.js',contentType:'application/javascript'}));
 await pg.goto('https://leofhaase-creator.github.io/treeline/',{waitUntil:'load',timeout:120000});
 let ok=false;for(let i=0;i<120&&!ok;i++){ok=await pg.evaluate(()=>{const g=document.getElementById('tlGate');return !!g&&g.classList.contains('on')&&!!document.getElementById('kM')}).catch(()=>false);if(!ok)await W(1500)}
 console.log('Anmeldung sichtbar:',ok);
 console.log('Titel:',await pg.title(),'| Test-Zeug:',await pg.evaluate(()=>JSON.stringify({test:!!window.TL_TESTORDNER,hege:!!document.getElementById('hgBtn'),Mail:!!document.getElementById('kM')})));
 await W(2000);await pg.screenshot({path:'/var/tmp/tlpg/bilder/live_anmeldung.png'});
 console.log('SAVE_V live:',await pg.evaluate(()=>typeof SAVE_V!=='undefined'?SAVE_V:'?'));
 console.log('Fehlgeschlagene Anfragen:',fail.length?[...new Set(fail)].join(' | '):'keine');
 console.log('Konsolenfehler:',errs.length?errs.join(' | '):'keine');await b.close()})().catch(e=>{console.log('ABBRUCH',e.message);process.exit(1)});
