// Gehen aus Video im Spiel: Seitenansicht in 8 Schritten je Wildart (Prüfseite test/gangarten.html, Spiel-Code aus test/js)
// Aufruf: node s2_bilder.js [http://localhost:8000] [ausgabeordner]  → s2_<art>_<i>.png (danach zu einem Bild zusammensetzen)
const {chromium}=require('playwright');
const base=process.argv[2]||'http://localhost:8000',out=process.argv[3]||'.';
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p=await b.newPage({viewport:{width:1180,height:664}});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(base+'/test/gangarten.html?art=hirsch');
  await p.waitForFunction(()=>window.GANGTEST&&GANGTEST.a&&GANGTEST.a.gang,null,{timeout:240000});
  await p.evaluate(()=>{GANGTEST.zeit=0;document.querySelectorAll('.panel,#info,#hilfe').forEach(e=>e.style.opacity='.0')});
  for(const kk of (process.env.ARTEN||'hirsch,rehbock,damhirsch').split(',')){
    await p.evaluate(([kk])=>{const T=GANGTEST;T.hang=false;T.kreis=false;T.waehle(kk);T.stufe=1;T.kam('seite');for(let i=0;i<6*60;i++)T.schritt(1/60);
      const a=T.a;while(((a.gang.phase%1)+1)%1>.02||((a.gang.phase%1)+1)%1<0)T.schritt(1/240)},[kk]);
    for(let i=0;i<8;i++){
      await p.evaluate(()=>{const T=GANGTEST,a=T.a,f=a.gang.f;for(let k=0;k<12;k++)T.schritt(1/f/8/12)});
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      await p.screenshot({path:`${out}/s2_${kk}_${i}.png`});
    }
  }
  console.log('Fehler:',errs.length?errs:'keine');await b.close();
})();
