// Grafik-Aufwand je Stufe (Bildpunkte, Dreiecke, Zeichenaufrufe, Zeichenzeit im Testbrowser) an „Wald“ und „Lodge“ und die Rechenzeit beim Umschalten.
// node aufwand.js <URL-Wurzel>
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const pg=await (await b.newContext({viewport:{width:1180,height:820},deviceScaleFactor:2,hasTouch:true})).newPage(),errs=[];pg.on('pageerror',e=>errs.push(e.message));
 const q=e=>pg.evaluate(e),W=ms=>pg.waitForTimeout(ms),until=async(e,t=240)=>{const t0=Date.now();while(Date.now()-t0<t*1000){try{if(await q(`(()=>{try{return !!(${e})}catch(x){return false}})()`))return}catch(x){}await W(500)}console.log('Zeit abgelaufen',e)};
 await pg.goto(process.argv[2]+'/test/index.html?revier=1');await until("document.querySelector('#tlmRevier')||started",90);await q("document.querySelector('#tlmRevier')&&document.querySelector('#tlmRevier').click()");
 await until("started&&SAVE.gateDone&&GLBA.ready&&REVIER.WELTB.erst",200);await q("if(typeof STUT!=='undefined')STUT.on=false;if(typeof TUT!=='undefined')TUT.on=false;paused=false;document.body.classList.remove('stOn');GAUTO.ruheBis=1e12;1");
 const orte=await q("REVIER.GRAFIK.STRECKE.filter(s=>s[0]==='Wald'||s[0]==='Lodge')");
 const stufe=async(n)=>{if(n==='niedrig')await q("localStorage.setItem('treeline-ferne',0);cfg.gfx2='normal';GAUTO.anwenden();1");else await q(`cfg.gfx2='auto';GAUTO.stufe=${n};GAUTO.kappe=false;GAUTO.anwenden();1`)};
 await q(`window.__z=()=>new Promise(res=>{const R=renderer.info;R.autoReset=false;let n=0,t0=0,T=0,c=0;(function f(){if(n===2){R.reset();t0=performance.now()}if(n===8){const d=(performance.now()-t0)/6;R.autoReset=true;return res({ms:Math.round(d),dreiecke:Math.round(R.render.triangles/6000),aufrufe:Math.round(R.render.calls/6),punkte:(renderer.domElement.width*renderer.domElement.height/1e6).toFixed(2)})}n++;requestAnimationFrame(f)})()});1`);
 for(const [name,x,z,y] of orte){await q(`PL.onFoot=true;PL.x=${x};PL.z=${z};yaw=${y};pitch=0;document.body.classList.add('walk');1`);await W(6000);await until("!REVIER.WELTB.arbeitet()",60);
  for(const s of ['niedrig',0,3,7]){await stufe(s);await W(2500);await until("!REVIER.WELTB.arbeitet()",60);console.log(name,s,JSON.stringify(await q("__z()")))}}
 // Umschalten: Rechenzeit (ohne Zeichnen) des längsten Bildes danach
 await q("for(const P of[WebGL2RenderingContext,WebGLRenderingContext])for(const k of['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','drawRangeElements'])if(P.prototype[k])P.prototype[k]=function(){};const r=window.requestAnimationFrame.bind(window);window.__m=[];let T=-1,s=0;window.requestAnimationFrame=cb=>r(t=>{if(t!==T){__m.push(s);T=t;s=0}const a=performance.now();try{cb(t)}finally{s+=performance.now()-a}});1");
 await W(4000);
 for(const [a,bb] of [[3,4],[4,3],[3,2],[2,3],[4,5],[5,4],[1,0],[0,1]]){await stufe(a);await W(2500);await q("__m.length=0;1");const t=await q(`(()=>{const t=performance.now();GAUTO.stufe=${bb};GAUTO.anwenden();return Math.round(performance.now()-t)})()`);await W(2500);console.log('Umschalten',a,'→',bb,'sofort',t,'ms, längstes Bild danach',await q("Math.round(Math.max(...__m.slice(1)))"),'ms')}
 console.log(errs.slice(0,5));await b.close()})();
