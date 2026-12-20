// Nahbilder der Verschmelzstellen und der Rose am Kopf: node nah.js <Breite> <Höhe> <Touch 0/1> <Präfix> [stufe,…]
// Nähte stehen in naehte.json (Netz-Raum der +x-Stange, cm; aus werkzeuge/rotwild_scan/arbeit/st_*R_aeste.json). Je Stufe ein Seed ohne „ungerade“.
const {chromium}=require('playwright');const [W,H,T,PRE,NUR]=process.argv.slice(2);const fs=require('fs');const OUT=process.env.OUT||'/tmp/rw_bilder';fs.mkdirSync(OUT,{recursive:true});
const NA=JSON.parse(fs.readFileSync(__dirname+'/naehte.json','utf8'));
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:+W,height:+H},hasTouch:T==='1',isMobile:T==='1',deviceScaleFactor:1});const p=await ctx.newPage();const fehler=[];
p.on('pageerror',e=>fehler.push('pageerror '+e.message));p.on('console',m=>{if((m.type()==='error'||m.type()==='warning')&&!/GPU stall/.test(m.text()))fehler.push(m.type()+' '+m.text())});
await p.goto('http://localhost:8801/test/rotwild-scan-1216.html'+(process.env.Q||''));
await p.waitForFunction(()=>typeof RWS!=='undefined'&&(RWS.bereit||RWS.fehler),null,{timeout:300000});
const shot=async n=>{await p.evaluate(()=>RWS.zeichneJetzt());await p.screenshot({path:OUT+'/'+PRE+'_'+n+'.png'})};
for(const id of (NUR?NUR.split(','):Object.keys(NA))){
  const info=await p.evaluate(id=>{let s=1;for(;s<500;s++){const S=RWS.stueck(id,.5,s);const u=S.ung;S.seiten.forEach(x=>{x.nah.dispose();x.leicht.dispose()});if(!u)break}RWS.zeige(id,.5,s);return {s,i:RWS.AKT.info,zurHaut:RWS.scanTeil().zurHaut}},id);
  console.log(id,JSON.stringify(info));
  for(const [n,q] of NA[id]){await p.evaluate(([q])=>RWS.nahPunkt(0,q,.34,0,.2),[q]);await shot(id+'_'+n+'_a');await p.evaluate(([q])=>RWS.nahPunkt(0,q,.34,2.4,.1),[q]);await shot(id+'_'+n+'_b')}
  await p.evaluate(()=>RWS.ansicht('rose'));await shot(id+'_rose');
  await p.evaluate(()=>{RWS.ansicht('rose');RWS.cv.yaw+=Math.PI*.55;RWS.cv.pitch=.12});await shot(id+'_rose_b')}
console.log('Konsole',JSON.stringify(fehler.slice(0,12)));await b.close()})();
