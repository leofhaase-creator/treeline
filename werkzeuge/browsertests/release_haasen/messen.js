// h) Messstrecke: Revier im echten Spiel gegen Revier im Testordner (/tb/test/) – Zeichenaufrufe, Dreiecke, Rechenzeit je Bild. Aufruf: node messen.js
const H=require('./h.js'),{W}=H;
const ORTE=[[-245,-300,0],[-245,-300,1.6],[-150,-100,3.1],[0,0,-1.6]];
const mess=pg=>pg.q(`(()=>{if(typeof STUT!=='undefined')STUT.on=false;TUT.on=false;paused=false;document.body.classList.remove('stOn');const o=[];
  for(const [x,z,y] of ${JSON.stringify(ORTE)}){PL.onFoot=true;PL.x=x;PL.z=z;yaw=y;pitch=0;tdSet(600,true);for(let i=0;i<40;i++){updatePirsch(.033);REVIER.WELTB.takt&&REVIER.WELTB.takt(.033)}
    cam.updateMatrixWorld();renderer.info.autoReset=true;renderer.render(scene,cam);const r=renderer.info.render;let t=performance.now();for(let i=0;i<60;i++){updatePirsch(.016);updateAnimals(.016);updateWind(.016);renderHud()}o.push([r.calls,Math.round(r.triangles/1000),+((performance.now()-t)/60).toFixed(2)])}
  return o})()`);
(async()=>{const b=await H.start();const mail='m_'+Date.now()%1e6+'@test.de';await H.signup(mail);const erg={};
  const A=await H.neu(b,{w:1180,h:820,touch:true});await H.oeffne(A.pg);await H.bisWahl(A.pg,mail);await H.waehle(A.pg,'revier');await W(20000);erg.echt=await mess(A.pg);await A.ctx.close();
  const B=await H.neu(b,{w:1180,h:820,touch:true});await B.pg.goto('http://localhost:8000/tb/test/index.html?revier=1');await B.pg.until('document.getElementById("tlmStory")||(started&&SAVE.gateDone)',900);await B.pg.q('(()=>{const e=document.getElementById("tlmStory");e&&e.click()})()');await B.pg.until('started&&SAVE.gateDone&&REVIER.WELTB.fertig',900);await W(20000);erg.test=await mess(B.pg);await B.ctx.close();
  for(const k in erg)console.log(k.padEnd(5),'[Aufrufe, Tausend Dreiecke, ms Rechnen]',JSON.stringify(erg[k]));await b.close()})();
