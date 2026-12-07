// Knöpfe der Prüfseite: Rotwild-Vergleich, Runde 1, Seiten, Ansatz aus, Farben, Würfeln. Aufruf: node knoepfe.js <url> <ordner>
const {chromium}=require('playwright');
(async()=>{
  const url=process.argv[2],out=process.argv[3];
  const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const pg=await br.newPage({viewport:{width:1180,height:664},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  const fehler=[];pg.on('console',m=>{if((m.type()==='error'||m.type()==='warning')&&!/GL Driver|GPU stall/.test(m.text()))fehler.push(m.text())});pg.on('pageerror',e=>fehler.push('pageerror: '+e.message));
  await pg.goto(url);await pg.waitForFunction(()=>window.__dsk&&window.__dsk.cur,null,{timeout:120000});
  const warte=async()=>{await pg.waitForFunction(()=>document.getElementById('hint').style.display==='none',null,{timeout:180000});await pg.waitForTimeout(500)};
  const klick=async id=>{await pg.evaluate(id=>document.getElementById(id).click(),id)};
  const bild=async n=>{await pg.waitForTimeout(500);await pg.screenshot({path:`${out}/k_${n}.png`})};
  await klick('rot');await warte();await klick('vS');await bild('rotwild_seite');await klick('vV');await bild('rotwild_vorn');await klick('rot');await warte();
  await klick('alt');await warte();await klick('vS');await bild('runde1_seite');await klick('alt');await warte();
  await klick('sL');await warte();await klick('vS');await bild('nur_links');await klick('ans');await bild('ansatz_aus');await klick('ans');
  await klick('sB');await warte();
  for(const f of ['f1','f2','f0']){await klick(f);await bild('farbe_'+f)}
  await klick('roll');await warte();await bild('gewuerfelt');
  // Touch: ein Finger drehen, zwei Finger zoomen (echte Touch-Ereignisse über CDP)
  const cdp=await pg.context().newCDPSession(pg);const tp=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
  const d0=await pg.evaluate(()=>window.__dsk.orb.dist),y0=await pg.evaluate(()=>window.__dsk.orb.yaw);
  await tp('touchStart',[{x:590,y:330,id:1}]);for(let i=1;i<=8;i++)await tp('touchMove',[{x:590+i*15,y:330,id:1}]);await tp('touchEnd',[]);
  await tp('touchStart',[{x:540,y:330,id:1},{x:640,y:330,id:2}]);for(let i=1;i<=8;i++)await tp('touchMove',[{x:540-i*12,y:330,id:1},{x:640+i*12,y:330,id:2}]);await tp('touchEnd',[]);
  const d1=await pg.evaluate(()=>window.__dsk.orb.dist),y1=await pg.evaluate(()=>window.__dsk.orb.yaw);
  console.log('Touch drehen:',(y1-y0).toFixed(2),'rad · zoomen: Abstand',d0.toFixed(0),'→',d1.toFixed(0));await bild('touch');
  console.log('Konsole:',fehler.length?fehler.join('\n'):'keine Fehler');await br.close();
})();
