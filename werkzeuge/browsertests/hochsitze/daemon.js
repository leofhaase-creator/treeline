// Dauerbrowser: node d.js PORT WxH URL [touch]  – POST / führt JS (async-Körper mit pg,q,until,W,shot) aus
const {chromium}=require('playwright'),http=require('http');
const [,,port,gr,url,touch,profil]=process.argv,[w,h]=gr.split('x').map(Number);const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const ctx=await chromium.launchPersistentContext(profil||(''+(process.env.BILDER||'/tmp/')+'prof'+port),{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'],viewport:{width:w,height:h},hasTouch:touch==='1',isMobile:false});
 const pg=ctx.pages()[0]||await ctx.newPage(),errs=[];pg.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));pg.on('console',m=>{if(['error','warning'].includes(m.type())&&!/WebGL|GL_|GL Driver|swiftshader|ERR_|Failed to load/i.test(m.text()))errs.push(m.type()+' '+m.text())});
 const q=(e,a)=>pg.evaluate(e,a),until=async(e,t=240)=>{const t0=Date.now();while(Date.now()-t0<t*1000){try{if(await q(`(()=>{try{return !!(${e})}catch(x){return false}})()`))return true}catch(x){}await W(300)}return 'ZEIT '+e};
 const shot=(n,o)=>pg.screenshot(Object.assign({path:''+(process.env.BILDER||'/tmp/')+''+n+'.jpg',type:'jpeg',quality:80,timeout:120000},o));
 const auf=async(u,kn)=>{await pg.goto(u);await until("document.querySelector('#tlmFrei')||started",120);if(kn)await q(`document.querySelector('${kn}')&&document.querySelector('${kn}').click()`);await W(2500);return until("started&&SAVE.gateDone&&HS.ready&&GLBA.ready"+(/revier=1/.test(u)?'&&REVIER.WELTB.erst':''),240)};
 if(url)await pg.goto(url);
 http.createServer((r,s)=>{let b='';r.on('data',d=>b+=d);r.on('end',async()=>{try{const f=new (Object.getPrototypeOf(async()=>{}).constructor)('pg','q','until','W','shot','errs','auf','ctx',b);const v=await f(pg,q,until,W,shot,errs,auf,ctx);s.end((typeof v==='string'?v:JSON.stringify(v))+'\n')}catch(e){s.end('FEHLER '+e.stack+'\n')}})}).listen(+port)})();
