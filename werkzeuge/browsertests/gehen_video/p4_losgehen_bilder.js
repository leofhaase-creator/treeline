// Prüfseite: Seitenansicht bei 0 / 0,3 / 0,6 / 1,0 s nach dem Start, neuer und alter Stand. Aufruf: node p4_losgehen_bilder.js [neu-URL] [alt-URL]
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  let ref=null;
  const neu=process.argv[2]||'http://localhost:8765',alt=process.argv[3]||'http://localhost:8766';for(const [base,tag] of [[neu,'pnachher'],[alt,'pvorher']]){
  const p=await b.newPage({viewport:{width:760,height:560}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(`${base}/test/gehen_video.html`);await p.waitForFunction(()=>window.GV&&GV.ready,null,{timeout:180000});
  await p.addStyleTag({content:'#leiste,#info,#hilfe{display:none!important}'});
  await p.evaluate(()=>{GV.zeit(0);GV.weg('gerade')});
  if(!ref)ref=await p.evaluate(()=>{GV.zeige(0,{yaw:Math.PI/2,pitch:.04,dist:3.6});const y0=GV.rumpfY();return {y0}});
  for(const tt of [0,.3,.6,1.0]){
    const r=await p.evaluate(([tt,ref])=>{GV.zeige(tt,{yaw:Math.PI/2,pitch:.04,dist:3.6});const neu=!!GV.rumpfY;
      return {y0:neu?GV.bildY(ref.y0+1.213):null,dcm:neu?+((GV.rumpfY()-ref.y0)*100).toFixed(1):-11}},[tt,ref]);
    await p.screenshot({path:`bild_${tag}_${tt.toFixed(1)}.png`});fs.writeFileSync(`bild_${tag}_${tt.toFixed(1)}.json`,JSON.stringify(r))}
  console.log(tag,'Fehler',JSON.stringify(errs));await p.close()}
  // Linie der alten Bilder = gleiche Bildhöhe wie in den neuen (Kamera folgt dem Hirsch gleich)
  for(const z of ['0.0','0.3','0.6','1.0']){const n=JSON.parse(fs.readFileSync(`bild_pnachher_${z}.json`)),v=JSON.parse(fs.readFileSync(`bild_pvorher_${z}.json`));v.y0=n.y0;fs.writeFileSync(`bild_pvorher_${z}.json`,JSON.stringify(v))}
  await b.close()})();
