// Gang-Evolution: Videos je Variante (Seitenansicht, mitfahrend, Nummer groß) und Vergleich (alle 5 untereinander, gleicher Takt)
// Ablauf 12 s: 4 s Ziehen, 4 s Trab, 4 s Flucht (mit Übergängen), davor 4 s Anlaufen (nicht im Video). 30 Bilder/s, H.264.
// Ab Runde 2 (Anhalten prüfen): 16 s = 4 s Ziehen, 4 s Stehen, 4 s Trab, 4 s Flucht. Eigener Ablauf als 6. Wert, z. B. "1:4,0:4,2:4,3:4" (Gang:Sekunden).
// Aufruf: node e5_video.js <runde> <ziel: 1..5 | vergleich> <ausgabe.mp4> [http://localhost:8765] [ablauf]
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
const runde=process.argv[2]||1,ziel=process.argv[3]||'1',out=process.argv[4]||'v.mp4',base=process.argv[5]||'http://localhost:8765';
const AB=(process.argv[6]||(+runde>=2?'1:4,0:4,2:4,3:4':'1:4,2:4,3:4')).split(',').map(x=>x.split(':').map(Number));
const FPS=30,DAUER=AB.reduce((s,x)=>s+x[1],0),alle=ziel==='vergleich';
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const vp=alle?{width:1080,height:1500}:{width:1280,height:720};
  const p=await b.newPage({viewport:vp,deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(`${base}/test/gang-evolution.html?runde=${runde}&video=1`+(alle?'&alle=1':'&v='+ziel));
  await p.waitForFunction(()=>window.GEVO&&GEVO.bereit,null,{timeout:300000});
  await p.evaluate(()=>{const G=GEVO;G.manuell=true;G.kam('seite');G.cv.dist=3.4;G.stufe=1;for(let i=0;i<4*60;i++)G.tick(1/60);G.zeichne();G.zeige()});
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'gvid'));const t0=Date.now();
  for(let k=0;k<FPS*DAUER;k++){
    let t=k/FPS,st=AB[AB.length-1][0];for(const [g,d] of AB){if(t<d){st=g;break}t-=d}
    await p.evaluate(([st,FPS])=>{const G=GEVO;if(G.stufe!==st)G.stufe=st;const n=60/FPS;for(let i=0;i<n;i++)G.tick(1/60);G.zeichne();G.zeige()},[st,FPS]);
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    await p.screenshot({path:path.join(tmp,'f'+String(k).padStart(4,'0')+'.jpg'),type:'jpeg',quality:90});
    if(k%60===0)console.log(ziel,'Bild',k,((Date.now()-t0)/1000).toFixed(0)+' s')}
  await b.close();
  execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',String(FPS),'-i',path.join(tmp,'f%04d.jpg'),'-c:v','libx264','-preset','veryfast','-crf','24','-pix_fmt','yuv420p','-movflags','+faststart',out]);
  fs.rmSync(tmp,{recursive:true,force:true});
  console.log('Video:',out,(fs.statSync(out).size/1e6).toFixed(1)+' MB','Fehler:',errs.length?errs:'keine')})();
