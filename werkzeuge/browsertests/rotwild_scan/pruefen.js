// Prüfseite rotwild-scan-1216 im Testbrowser: node pruefen.js <Breite> <Höhe> <Touch 0/1> <Präfix> [Ansichten…]
// Erwartet einen Server auf :8801 mit dem Testordner (aufbau.sh). Schreibt Bilder nach /tmp/rw_bilder/, Netzwerk- und Konsolenprotokoll auf die Ausgabe.
const {chromium}=require('playwright');const [W,H,T,PRE,...AN]=process.argv.slice(2);const fs=require('fs');const OUT=process.env.OUT||'/tmp/rw_bilder';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:+W,height:+H},hasTouch:T==='1',isMobile:T==='1',deviceScaleFactor:1});const p=await ctx.newPage();
const net=[],fehler=[];p.on('request',r=>net.push(r.url().replace('http://localhost:8801/','')));p.on('pageerror',e=>fehler.push('pageerror '+e.message));p.on('console',m=>{if((m.type()==='error'||m.type()==='warning')&&!/GPU stall/.test(m.text()))fehler.push(m.type()+' '+m.text())});
await p.goto('http://localhost:8801/test/rotwild-scan-1216.html'+(process.env.Q||''));
try{await p.waitForFunction(()=>typeof RWS!=='undefined'&&(RWS.bereit||RWS.fehler),null,{timeout:240000})}catch(e){console.log('Zeitüberschreitung; Konsole:',JSON.stringify(fehler));console.log('Anfragen',JSON.stringify(net.slice(-8)));await p.screenshot({path:OUT+'/'+PRE+'_timeout.png'});await b.close();process.exit(1)}
console.log('bereit',await p.evaluate(()=>RWS.bereit),'fehler',await p.evaluate(()=>RWS.fehler));
const shot=async n=>{await p.evaluate(()=>RWS.zeichneJetzt());await p.screenshot({path:OUT+'/'+PRE+'_'+n+'.png'})};
let jsN=0;for(const a of AN){const i=a.indexOf(':'),nm=i<0?a:a.slice(0,i),arg=i<0?undefined:a.slice(i+1);
  if(nm==='nah'){await p.evaluate(v=>RWS.kopfNah(v==='1'),arg||'1')}
  else if(nm==='ansicht'){await p.evaluate(v=>RWS.ansicht(v),arg)}
  else if(nm==='vn'){await p.evaluate(v=>RWS.vorherNachher(v==='1'),arg)}
  else if(nm==='klick'){await p.evaluate(s=>document.querySelector(s).click(),arg)}
  else if(nm==='drag'){const [dx,dy]=arg.split(',').map(Number);const x=+W/2,y=+H*.6;await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx/2,y+dy/2,{steps:3});await p.mouse.move(x+dx,y+dy,{steps:3});await p.mouse.up();console.log('drag yaw/pitch',JSON.stringify(await p.evaluate(()=>[RWS.cv.yaw,RWS.cv.pitch])))}
  else if(nm==='rad'){await p.mouse.move(+W/2,+H*.6);await p.mouse.wheel(0,+arg);console.log('dist',await p.evaluate(()=>RWS.cv.dist))}
  else if(nm==='js'){console.log('js',JSON.stringify(await p.evaluate(arg)))}
  await shot(nm==='js'?'js'+(++jsN):a.replace(/[^A-Za-z0-9]/g,'_').slice(0,40))}
const sperr=net.filter(u=>/models\/.*(boar|fox|plants|teebaum|busch|forest|gras)/i.test(u));
console.log('Anfragen',net.length,'gesperrte Dateien angefragt:',JSON.stringify(sperr));console.log('Dateien:',JSON.stringify(net.filter(u=>/models\//.test(u))));
console.log('Konsole',JSON.stringify(fehler.slice(0,12)));await b.close()})();
