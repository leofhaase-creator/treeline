// Aufgabe 3: Palette im Anbau → Bestellmenü (E / Knopf), alle Sorten bestellen, Ware liegt hinter der Hütte. iPad + Handy.
const {W,spiel}=require('../update/u.js');
(async()=>{for(const [w,h] of [[1180,820],[844,390]]){const {b,pg}=await spiel({w,h});try{
  await pg.q('paused=false;if(LODGE.in)lodgeLeave(true);ISLE.arrive="lodge";isleSetup();tdSet(14*60,true)');await pg.until('WK.ext&&WK.extM&&KIRRUNG.stelle',200);
  await pg.q(`(()=>{const L=ISLE.lodge;PL.onFoot=true;PL.x=L.x+23.3;PL.z=L.z-1.2;document.body.classList.add('walk');yaw=Math.PI/2;pitch=-.25;updatePirsch(.016);return 1})()`);await W(2500);
  console.log(w+'×'+h,'Knopf an der Palette:',await pg.q('updateInteract(),actTarget&&actTarget.label'));
  const g0=await pg.q('(shopLoad(),SH.money)');
  await pg.q('doAct()');await pg.until('document.getElementById("krgOv").style.display==="block"',30);
  for(const k of ['reste','mais','rueben','trester','heu','salz'])await pg.q(`document.querySelector('#krgOv button[data-k="${k}"]').click()`);
  const g1=await pg.q('(shopLoad(),SH.money)');
  console.log(' bestellt:',await pg.q('KIRRUNG.ware.map(w=>w.art+" "+Math.round(Math.hypot(w.x-ISLE.lodge.x-24.7,w.z-ISLE.lodge.z+1.7))+"m").join(", ")'),'· bezahlt',g0-g1,'$');
  // Überlappung im Fenster: Knöpfe/Text innerhalb des Fensters und im Bild
  console.log(' Fenster:',await pg.q(`(()=>{const o=document.getElementById('krgOv').getBoundingClientRect();const bs=[...document.querySelectorAll('#krgOv button')].map(b=>b.getBoundingClientRect());
    return 'Fenster '+Math.round(o.width)+'×'+Math.round(o.height)+' im Bild: '+(o.top>=0&&o.bottom<=innerHeight&&o.left>=0&&o.right<=innerWidth)+' · scrollt: '+(document.getElementById('krgOv').scrollHeight>document.getElementById('krgOv').clientHeight)+' · Knöpfe min. Höhe '+Math.round(Math.min(...bs.map(r=>r.height)))})()`));
  if(w===844)await pg.shot('k3_bestellen_handy');
  await pg.q("document.querySelector('#krgOv button[data-a=zu]').click()");
  await pg.q(`(()=>{const L=ISLE.lodge;PL.x=L.x+27.5;PL.z=L.z+1.5;yaw=Math.atan2(-(24.7-27.5),-(-1.7-1.5));pitch=-.35;return 1})()`);await W(2500);
  if(w===1180)await pg.shot('k3_ware');
}catch(e){console.log('FEHLER',e.message);await pg.shot('k3_fehler')}console.log(' Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()}})();
