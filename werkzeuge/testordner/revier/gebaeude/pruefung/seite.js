// node seite.js url : Bedienung auf iPad quer und Handy quer
const {chromium}=require('playwright');const U=process.argv[2]||'http://localhost:8124/treeline/test/gebaeude/';(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
await Promise.all([['ipad',1180,820,1],['handy',844,390,1],['pc',1280,720,0]].map(async([n,w,h,t])=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:!!t,isMobile:!!t});const p=await c.newPage();let F=0;p.on('console',m=>{if(m.type()==='error'||(m.type()==='warning'&&!/GPU stall/.test(m.text()))){F++;console.log(n,m.type(),m.text().slice(0,200))}});p.on('pageerror',e=>{F++;console.log(n,'FEHLER',e.message)});p.on('response',r=>{if(r.status()>=400){F++;console.log(n,r.status(),r.url())}});
await p.goto(U);const da=()=>p.waitForFunction(()=>document.getElementById('lade').style.display==='none',null,{timeout:90000,polling:300});await da();
const kl=s=>p.evaluate(s=>document.querySelector(s).click(),s);
const sch=(k)=>p.screenshot({path:'/tmp/s_'+n+'_'+k+'.jpg',type:'jpeg',quality:85,timeout:90000});await sch('start');
const s=await c.newCDPSession(p);const T=(type,pts)=>s.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
for(const g of n==='pc'?['schlachthaus']:['eigenes']){await kl(`[data-n=${g}]`);await p.waitForFunction(g=>ANSICHT.A&&ANSICHT.name===g&&document.getElementById('lade').style.display==='none',g,{timeout:90000,polling:300});await sch(g);
 await kl('#kRein');const v=await p.evaluate(()=>({...ANSICHT.geh}));
 if(t){await T('touchStart',[{x:120,y:h-120,id:1}]);await T('touchMove',[{x:120,y:h-175,id:1}]);await p.waitForTimeout(6000);await T('touchEnd',[]);const m=await p.evaluate(()=>({...ANSICHT.geh}));
  await T('touchStart',[{x:w*.7,y:h/2,id:2}]);for(let i=1;i<6;i++)await T('touchMove',[{x:w*.7-i*20,y:h/2,id:2}]);await T('touchEnd',[]);const e=await p.evaluate(()=>({...ANSICHT.geh}));console.log(n,'laufen',(Math.hypot(m.x-v.x,m.z-v.z)).toFixed(2),'m, drehen',(e.a-m.a).toFixed(2))}
 else{await p.keyboard.down('KeyW');await p.waitForTimeout(6000);await p.keyboard.up('KeyW');const m=await p.evaluate(()=>({...ANSICHT.geh}));await p.mouse.move(600,300);await p.mouse.down();await p.mouse.move(700,300,{steps:4});await p.mouse.up();const e=await p.evaluate(()=>({...ANSICHT.geh}));console.log(n,'laufen',(Math.hypot(m.x-v.x,m.z-v.z)).toFixed(2),'m, drehen',(e.a-m.a).toFixed(2))}
 await sch(g+'_rein');await kl('#kTag');await p.waitForTimeout(500);await sch(g+'_abend')}
// alle Gebäude einmal durchschalten, auch Ferne
if(n==='ipad'){for(const g of ['huette','schuppen','schlachthaus','handel','material']){await kl(`[data-n=${g}]`);await p.waitForTimeout(300);await p.waitForFunction(g=>ANSICHT.name===g&&document.getElementById('lade').style.display==='none',g,{timeout:90000,polling:300})}}
console.log(n,'Fehler:',F)}));await b.close()})()
