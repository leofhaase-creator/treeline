// Prüfseite test/damwild_stufen.html (neu und ?alt=1): Übersicht, Stück groß, Nur Schaufel; Bilder nach $BILDER
const {chromium}=require('playwright');const fs=require('fs');
const BASE=process.env.URL||'http://127.0.0.1:8765/test/damwild_stufen.html',OUT=process.env.BILDER||'/tmp/bilder/';fs.mkdirSync(OUT,{recursive:true});
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  for(const [q,n] of [['','neu'],['?alt=1','alt']]){
    const pg=await b.newPage({viewport:{width:1180,height:820}});const fehler=[];pg.on('pageerror',e=>fehler.push(e.message));pg.on('console',m=>{if(m.type()==='error')fehler.push(m.text())});
    await pg.goto(BASE+q);await pg.waitForFunction('window.READY||document.getElementById("load").textContent.startsWith("Fehler")',null,{timeout:240000});
    await pg.waitForFunction('DW.queue()===0',null,{timeout:400000});await W(2000);
    console.log(n,'Fassung:',await pg.evaluate(()=>(document.getElementById('fassung')||{}).textContent),'Format',await pg.evaluate(()=>DSS.data.fmt),'Stufen',await pg.evaluate(()=>DW.ITEMS.filter(i=>i.T).map(i=>i.T.name+' '+(i.T.pts==null?'-':i.T.pts)).join(', ')));
    await pg.screenshot({path:OUT+'t_'+n+'_alle.jpg',quality:85});
    for(const i of [3,5,8]){await pg.evaluate(i=>DW.select(i),i);await pg.waitForFunction('DW.queue()===0',null,{timeout:400000});await W(1500);await pg.screenshot({path:OUT+'t_'+n+'_stueck'+i+'.jpg',quality:85})}
    await pg.evaluate(()=>DW.setView('schaufel'));await W(2500);await pg.screenshot({path:OUT+'t_'+n+'_schaufel8.jpg',quality:85});
    console.log(n,'Fehler:',fehler.slice(0,6).join(' | ')||'keine');await pg.close()}
  await b.close()})();
