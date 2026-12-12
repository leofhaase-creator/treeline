// Prüfseiten gehen_video/gehen_20/gehen_ruhig: Rumpfhöhe in den ersten 2 s nach dem Start, Anhalten → Losgehen (Rutschen, Einsinken, Gelenk-Regeln), Wegwechsel, Pause → Weiter. Aufruf: node p3_losgehen.js [http://localhost:8765] [ausgabeordner]
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const out={};
  const base=process.argv[2]||"http://localhost:8765";for(const seite of ["gehen_video","gehen_20","gehen_ruhig"]){
  const p=await b.newPage({viewport:{width:1180,height:664}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.text())});
  await p.goto(`${base}/test/${seite}.html`);await p.waitForFunction(()=>window.GV&&GV.ready,null,{timeout:180000});
  const r=await p.evaluate(()=>{GV.zeit(0);GV.weg('gerade');const y0=GV.rumpfY(),kurve=[];
    for(let i=0;i<=100;i++){const tt=i*.02;GV.zeige(tt);kurve.push([+tt.toFixed(2),+((GV.rumpfY()-y0)*1000).toFixed(2),+GV.ein(tt).toFixed(3)])}
    // Ablauf mit Anhalten und Losgehen: rutschen/einsinken über alles
    GV.weg('gerade');let mr=0,ms=0,n0=GV.pruefung.verstoss,yMin=1e9,yMax=-1e9;const sch=[];
    const lauf=(von,bis)=>{for(let tt=von;tt<=bis+1e-9;tt+=1/120){const r=GV.zeige(tt);for(const [a,b] of r.steps){mr=Math.max(mr,a);ms=Math.max(ms,b)}const y=GV.rumpfY();yMin=Math.min(yMin,y);yMax=Math.max(yMax,y)}};
    lauf(0,4);GV.gehen(false,4);lauf(4,7);const eStand=GV.ein(7);GV.gehen(true,7);lauf(7,10);
    // Wegwechsel: Start wieder aus dem Stand
    const ww={};for(const w of ['kreis','acht','gerade']){document.querySelector(`#wege [data-w="${w}"]`).click();ww[w]={t:GV.t,ein0:GV.ein(0),ein05:+GV.ein(.5).toFixed(3)}}
    // Pause → Weiter: Zeit steht, Höhe bleibt
    GV.zeit(1);return {kurve,ablauf:{rutschMM:mr*1000,sinkMM:ms*1000,verstoss:GV.pruefung.verstoss-n0,letzter:GV.pruefung.letzter,rumpfSpanneMM:(yMax-yMin)*1000,stehtNachAnhalten:eStand,
      frueherAbhebenMM:GV.pruefung.hub},wegwechsel:ww}});
  // Pause → Weiter im laufenden Betrieb
  await p.waitForTimeout(1500);const a1=await p.evaluate(()=>[GV.t,GV.rumpfY()]);await p.click('#zeit [data-z="0"]');await p.waitForTimeout(800);const a2=await p.evaluate(()=>[GV.t,GV.rumpfY()]);
  await p.click('#zeit [data-z="1"]');await p.waitForTimeout(1200);const a3=await p.evaluate(()=>[GV.t,GV.rumpfY()]);
  await p.click('#geh');await p.waitForTimeout(1500);const a4=await p.evaluate(()=>[GV.t,GV.ein(GV.t),document.getElementById('geh').textContent]);await p.click('#geh');await p.waitForTimeout(300);const a5=await p.evaluate(()=>[GV.t,GV.ein(GV.t),document.getElementById('geh').textContent]);
  r.pause={vorPause:a1,inPause:a2,nachWeiter:a3,angehalten:a4,losgegangen:a5};r.fehler=errs;out[seite]=r;await p.close()}
  require('fs').writeFileSync((process.argv[3]||'.')+'/p3.json',JSON.stringify(out));
  for(const k in out){const r=out[k];console.log(k,JSON.stringify(r.ablauf),JSON.stringify(r.wegwechsel),JSON.stringify(r.pause),'Fehler',JSON.stringify(r.fehler));
    console.log(' Kurve (mm):',r.kurve.filter((x,i)=>i%10===0).map(x=>x[0]+':'+x[1]).join(' '),' max|Δ|',Math.max(...r.kurve.map(x=>Math.abs(x[1]))))}
  await b.close()})();
