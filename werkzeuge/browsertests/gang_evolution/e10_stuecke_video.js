// Gang je Stück: ein Video je Wildart, alle Stücke untereinander im gleichen Takt (Seitenansicht, mitfahrend, Name groß)
// Ablauf 16 s: 4 s Ziehen, 4 s Stehen, 4 s Trab, 4 s Flucht, davor 4 s Anlaufen (nicht im Video). 30 Bilder/s, H.264.
// Aufruf: node e10_stuecke_video.js <art: rot|reh|dam|sau> <ausgabe.mp4> [http://localhost:8765] [ablauf "1:4,0:4,2:4,3:4"]
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
const art=process.argv[2]||'rot',out=process.argv[3]||art+'.mp4',base=process.argv[4]||'http://localhost:8765';
const AB=(process.argv[5]||'1:4,0:4,2:4,3:4').split(',').map(x=>x.split(':').map(Number));
const FPS=30,DAUER=AB.reduce((s,x)=>s+x[1],0),N={rot:3,reh:3,dam:4,sau:4}[art]||4;
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p=await b.newPage({viewport:{width:1080,height:N*376},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(`${base}/test/gang-stuecke.html?art=${art}&video=1&alle=1`);
  await p.waitForFunction(()=>window.GSTK&&GSTK.bereit,null,{timeout:300000});
  await p.evaluate(()=>{const G=GSTK;G.manuell=true;G.kam('seite');G.stufe=1;for(let i=0;i<4*60;i++)G.tick(1/60);G.zeichne();G.zeige()});
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'gstk'));const t0=Date.now();
  for(let k=0;k<FPS*DAUER;k++){
    let t=k/FPS,st=AB[AB.length-1][0];for(const [g,d] of AB){if(t<d){st=g;break}t-=d}
    await p.evaluate(([st,FPS])=>{const G=GSTK;if(G.stufe!==st)G.stufe=st;const n=60/FPS;for(let i=0;i<n;i++)G.tick(1/60);G.zeichne();G.zeige()},[st,FPS]);
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    await p.screenshot({path:path.join(tmp,'f'+String(k).padStart(4,'0')+'.jpg'),type:'jpeg',quality:90});
    if(k%60===0)console.log(art,'Bild',k,((Date.now()-t0)/1000).toFixed(0)+' s')}
  await b.close();
  execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',String(FPS),'-i',path.join(tmp,'f%04d.jpg'),'-c:v','libx264','-preset','veryfast','-crf','24','-pix_fmt','yuv420p','-movflags','+faststart',out]);
  fs.rmSync(tmp,{recursive:true,force:true});
  console.log('Video:',out,(fs.statSync(out).size/1e6).toFixed(1)+' MB','Fehler:',errs.length?errs:'keine')})();
