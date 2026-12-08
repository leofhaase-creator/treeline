// Testhelfer Update 12/2026: Testordner test/ öffnen, Freie Jagd ohne Anmeldung, draußen (Kanzel)
// Vorher: werkzeuge/testordner.sh, dann im Hauptordner: python3 -m http.server 8000
const {W,neu,start}=require('../release/h.js');
async function spiel(opt={}){const b=await start();const {pg}=await neu(b,opt);
  await pg.goto('http://localhost:8000/test/index.html');
  await pg.until('document.getElementById("tlmFrei")||(typeof started!=="undefined"&&started)',400);await W(800);
  await pg.q('(()=>{const f=document.getElementById("tlmFrei");f&&f.click();setTimeout(()=>{const d=document.getElementById("tlmDo");d&&d.click()},300)})()');
  await pg.until('started&&SAVE.gateDone&&HS.ready&&GLBA.ready',400);await W(2500);
  await pg.q('(()=>{const n=document.getElementById("tlNewsOk");if(n&&document.getElementById("tlNews").classList.contains("on"))n.click()})()');
  return {b,pg};
}
async function draussen(pg){await pg.q('paused=false;if(LODGE.in&&typeof lodgeLeave==="function")lodgeLeave();ISLE.cur=1;ISLE.arrive=null;isleSetup();hsSeat&&hsSeat()');await W(3000)}
// Spielablauf schneller laufen lassen (der Testbrowser schafft nur ca. 1/10 Echtzeit): dieselben Schritte wie die Hauptschleife (ui.js loop),
// aber direkt in Schritten von 0,05 s. Spawnen wie im Spiel (spawnT), Wahrnehmung, Tiere, Gesundheit, Schüsse.
async function sim(pg,sek,spawn=true){
  for(let done=0;done<sek;done+=15){const n=Math.min(15,sek-done);
    await pg.q(`(()=>{const pv=paused;paused=true;try{for(let i=0;i<${n}/.05;i++){const dt=.05;time+=dt;
      if(typeof tdTick==='function')tdTick(dt);
      if(${spawn}){spawnT-=dt;const alive=animals.filter(a=>a.state!=='down').length;if(spawnT<=0){if(alive<tdMaxWild())spawnGroup(pickGroup());spawnT=R(2.6,5.2)}}
      if(cool>0)cool-=dt;if(schreckT>0)schreckT-=dt;
      for(let j=shots.length-1;j>=0;j--){if((shots[j].t-=dt)<=0){resolveShot(shots[j]);shots.splice(j,1)}}
      if((senseT-=dt)<=0){senseT=.25;warnLvl=senseUpdate(.25)}
      updateAnimals(dt);updateHealth(dt);if(typeof updateSearch==='function')updateSearch(dt)}}finally{paused=pv}return 1})()`)}
}
module.exports={W,spiel,draussen,sim};
