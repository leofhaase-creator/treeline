// Bilder der Prüfseite test-damwild-code/ (iPad 1180×664, Touch). Aufruf: node bilder.js <url> <ausgabeordner> [stufen]
// Server: im Repo-Ordner „python3 -m http.server 8123“ nach werkzeuge/damwild_code/bauen.sh
const {chromium}=require('playwright');
(async()=>{
  const url=process.argv[2]||'http://localhost:8123/test-damwild-code/',out=process.argv[3]||'.',stufen=(process.argv[4]||'0,1,2,3,4,5,6').split(',').map(Number);
  const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const pg=await br.newPage({viewport:{width:1180,height:664},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  const fehler=[];pg.on('console',m=>{if((m.type()==='error'||m.type()==='warning')&&!/GL Driver|GPU stall/.test(m.text()))fehler.push(m.text())});pg.on('pageerror',e=>fehler.push('pageerror: '+e.message));
  await pg.goto(url);await pg.waitForFunction(()=>window.__dsk&&window.__dsk.cur,null,{timeout:120000});
  const warte=async()=>{await pg.waitForFunction(()=>document.getElementById('hint').style.display==='none',null,{timeout:120000});await pg.waitForTimeout(400)};
  const ans=async(yaw,pitch,zoom)=>{await pg.evaluate(([y,p,z])=>{const d=window.__dsk;d.orb.yaw=y;d.orb.pitch=p;if(z)d.orb.dist*=z;d.need()},[yaw,pitch,zoom||0]);await pg.waitForTimeout(500)};
  for(const i of stufen){
    await pg.evaluate(i=>{document.querySelectorAll("#list button")[i].click()},i);await warte();
    await ans(0,.08);await pg.screenshot({path:`${out}/s${i}_vorn.png`});
    await ans(-Math.PI/2,.08);await pg.screenshot({path:`${out}/s${i}_seite.png`});
    await ans(-.6,.25);await pg.screenshot({path:`${out}/s${i}_schraeg.png`});
  }
  console.log('Konsole:',fehler.length?fehler.join('\n'):'keine Fehler');
  await br.close();
})();
