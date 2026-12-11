// Prüfseite test/gehen_video.html: laden, Anatomie-Regeln + Rutschen auf allen Wegen, Bild 1180×664
// Aufruf: node p1_pruefung.js [http://localhost:8765] [ausgabeordner]
const {chromium}=require('playwright');
const base=process.argv[2]||'http://localhost:8765',out=process.argv[3]||'.';
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p=await b.newPage({viewport:{width:1180,height:664}});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto(base+'/test/gehen_video.html');
  await p.waitForFunction(()=>window.GV&&GV.ready,null,{timeout:180000});
  const info=await p.evaluate(()=>({T:GV.T_CYC,V:GV.V,S:GV.STRIDE}));console.log('Zyklus/Tempo/Schritt',info);
  for(const w of ['gerade','kreis','acht']){
    const r=await p.evaluate(([w])=>GV.lauf(w,w==='acht'?62:30,w==='acht'?2400:1200),[w]);console.log(JSON.stringify(r));
  }
  await p.evaluate(()=>GV.weg('gerade'));await p.waitForTimeout(4000);
  await p.screenshot({path:out+'/p1_seite.png'});
  console.log('Fehler:',errs.length?errs:'keine');
  await b.close();
})();
