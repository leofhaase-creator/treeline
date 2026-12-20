// Übersicht „Alle Stücke“ der Prüfseite rotwild-scan-1216: node alle.js <Breite> <Höhe> <Touch 0/1> <Präfix>
// Öffnet die Übersicht, wartet bis alle 24 Vorschaubilder gemalt sind, macht Bilder beim Durchblättern; klickt dann eine Zelle (öffnet die Einzelansicht).
const {chromium}=require('playwright');const [W,H,T,PRE]=process.argv.slice(2);const fs=require('fs');const OUT=process.env.OUT||'/tmp/rw_bilder';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:+W,height:+H},hasTouch:T==='1',isMobile:T==='1',deviceScaleFactor:1});const p=await ctx.newPage();const fehler=[];
p.on('pageerror',e=>fehler.push('pageerror '+e.message));p.on('console',m=>{if((m.type()==='error'||m.type()==='warning')&&!/GPU stall/.test(m.text()))fehler.push(m.type()+' '+m.text())});
await p.goto('http://localhost:8801/test/rotwild-scan-1216.html'+(process.env.Q||''));
await p.waitForFunction(()=>typeof RWS!=='undefined'&&(RWS.bereit||RWS.fehler),null,{timeout:300000});
await p.evaluate(()=>document.querySelector('#bAlle').click());
await p.waitForFunction(()=>RWS.UE.fertig,null,{timeout:600000,polling:2000});
const n=await p.evaluate(()=>{const a=document.querySelector('#alle');return Math.ceil(a.scrollHeight/(a.clientHeight*.92))});
for(let i=0;i<n;i++){await p.evaluate(i=>{const a=document.querySelector('#alle');a.scrollTop=i*a.clientHeight*.92},i);await p.waitForTimeout(300);await p.screenshot({path:OUT+'/'+PRE+'_alle'+i+'.png'})}
console.log('Zellen',JSON.stringify(await p.evaluate(()=>RWS.UE.zellen.map(z=>z.id+'/'+z.st+': '+z.info.name+' '+z.info.enden.join('+')+' '+z.info.laenge.join('/')+' '+z.info.quelle))));
if(process.env.VAR){await p.evaluate(()=>document.querySelector('#bVar').click());await p.waitForFunction(()=>RWS.UE.fertig,null,{timeout:600000,polling:2000});await p.evaluate(()=>document.querySelector('#alle').scrollTop=0);await p.screenshot({path:OUT+'/'+PRE+'_varianz.png'});
  console.log('Varianz',JSON.stringify(await p.evaluate(()=>RWS.UE.zellen.map(z=>z.info.name))))}
await p.evaluate(()=>RWS.UE.zellen.find(z=>z.id==='vierzehner'&&z.st===1).el.click());await p.waitForTimeout(500);await p.evaluate(()=>RWS.zeichneJetzt());await p.screenshot({path:OUT+'/'+PRE+'_zelle_geklickt.png'});
console.log('nach Klick',await p.evaluate(()=>RWS.AKT.info.name+' '+RWS.AKT.info.staerke+' offen='+RWS.UE.offen));
console.log('Konsole',JSON.stringify(fehler.slice(0,12)));await b.close()})();
