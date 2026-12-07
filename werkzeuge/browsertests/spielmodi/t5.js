const W=ms=>new Promise(r=>setTimeout(r,ms));
require('./h.js')(async pg=>{
  await pg.goto('http://localhost:8000/test-modi/index.html');
  await pg.until('document.getElementById("tlmStory")');await pg.evaluate('document.getElementById("tlmStory").click()');
  await pg.until('started&&SAVE.gateDone&&document.getElementById("tlGo")',60);await pg.evaluate('document.getElementById("tlGo").click()');
  console.log('XP:',await pg.evaluate(`JSON.stringify([
    TLPROG.xpFuerStueck({k:KINDS.hirsch,rec:{zone:'herz'},shotDist:'230 m'}),
    TLPROG.xpFuerStueck({k:KINDS.rehbock,rec:{zone:'pansen'},wounded:true,shotDist:'80 m'}),
    TLPROG.xpFuerStueck({k:KINDS.ricke,rec:{zone:'lunge'},rep:{bad:1},shotDist:'150 m'}),
    TLPROG.xpFuerStueck({k:KINDS.fuchs,rec:{zone:'head'},shotDist:'310 m'})])`));
  // echtes Bergen über collectAnimal mit einem Spiel-Tier
  console.log('bergen:',await pg.evaluate(`(()=>{const a=(typeof animals!=='undefined'?animals:[]).find(x=>x&&x.k);if(!a)return 'kein Tier';a.rec={zone:'lunge'};a.shotDist='120 m';const x0=TLPROG.xp();collectAnimal(a);collectAnimal(a);return a.k.name+' '+(TLPROG.xp()-x0)+' XP'})()`));
  console.log('vorteile:',await pg.evaluate(`(()=>{PL.onFoot=true;const s0=stanceSway();TLPROG.levelSetzen(12);['k_hand1','k_hand2','k_leise1','k_puls1'].forEach(TLPROG.erforschen);return [s0,stanceSway(),TLPROG.vorteil('hand'),TLPROG.vorteil('leise'),TLPROG.vorteil('puls'),swpPair()[1]].join(' ')})()`));
  // Wischen + Zoomen im Baum
  await pg.evaluate('TLPROG.oeffnen()');await W(600);
  const b0=await pg.evaluate('JSON.stringify(TLMODUS_B)');
  await pg.mouse.move(600,400);await pg.mouse.down();await pg.mouse.move(400,300,{steps:5});await pg.mouse.up();
  await pg.mouse.wheel(0,-300);await W(300);
  console.log('wisch:',b0,'→',await pg.evaluate('JSON.stringify({x:TLMODUS_B.x,y:TLMODUS_B.y,s:TLMODUS_B.s})'));
  await pg.mouse.click(10,10);
  // Freie Jagd: keine Anzeige, nichts gesperrt
  await pg.evaluate('TLMODUS_baum(false);TLMODUS_wechsel("frei")');await W(3000);
  await pg.until('typeof started!=="undefined"&&started&&SAVE.gateDone&&TLMODUS.modus',200);await W(1500);
  console.log('frei:',await pg.evaluate('JSON.stringify({m:TLMODUS.modus,badge:getComputedStyle(document.getElementById("tlmLv")).display,quad:TLPROG.frei("quad"),sperre:TLPROG.sperre("vehicles","quad"),tut:localStorage.getItem(TUT_KEY)})'));
  await pg.shot('final/11_freie_jagd');
});
