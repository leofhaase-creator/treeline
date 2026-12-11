// Seitenansicht in 8 Schritten über einen Zyklus (gerade und im Kreis) – Bilder für den Vergleich mit dem Video
// Aufruf: node p2_vergleich.js [http://localhost:8765] [ausgabeordner]
const {chromium}=require('playwright');
const base=process.argv[2]||'http://localhost:8765',out=process.argv[3]||'.';
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p=await b.newPage({viewport:{width:1180,height:664}});
  await p.goto(base+'/test/gehen_video.html');
  await p.waitForFunction(()=>window.GV&&GV.ready,null,{timeout:180000});
  await p.addStyleTag({content:'#leiste,#info,#hilfe{display:none!important}'});
  for(const w of ['gerade','kreis']){
    await p.evaluate(([w])=>{GV.zeit(0);GV.weg(w)},[w]);
    const T=await p.evaluate(()=>GV.T_CYC);
    const t0=w==='gerade'?3*T:3*T;   // ab dem 4. Zyklus (Trittspuren liegen schon)
    // Vorlauf, damit die Trittpunkte und Abdrücke stimmen
    for(let k=0;k<8;k++){
      const ph=k/8;
      await p.evaluate(([tt,c])=>GV.zeige(tt,c),[t0+ph*T,{yaw:Math.PI/2,pitch:.04,dist:3.6}]);
      await p.screenshot({path:`${out}/v_${w}_${k}.png`});
    }
  }
  // Kreis und Acht schräg von oben: Trittspuren (innere Beine kürzere Schritte)
  for(const [w,bis,c] of [['kreis',4.6,{yaw:2.4,pitch:.95,dist:9}],['acht',9.2,{yaw:2.4,pitch:1.0,dist:11}]]){
    await p.evaluate(([w,bis])=>GV.vorlauf(w,GV.T_CYC*bis,Math.round(bis*48)),[w,bis]);
    await p.evaluate(([bis,c])=>GV.zeige(GV.T_CYC*bis,c),[bis,c]);await p.screenshot({path:`${out}/v_${w}_oben.png`});
  }
  await b.close();
})();
