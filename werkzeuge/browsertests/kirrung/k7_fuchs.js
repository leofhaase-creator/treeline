// Aufgabe 7: Fuchs bringt beim Auswerten 0 $, kein Verkauf im Revier; im Schlachthaus abziehen: voller Preis (selbst gebracht) bzw. −25 % (Wildhändler bringt es)
const {W,spiel,draussen}=require('../update/u.js');
(async()=>{const {b,pg}=await spiel();try{await draussen(pg);
  const erlege=`(()=>{const a=makeAnimal('fuchs');a.g.userData.animal=a;scene.add(a.g);animals.push(a);const p=cam.position.clone();p.x+=8;p.y=heightAt(p.x,p.z);a.g.position.copy(p);
    a.state='down';a.balgLoss=0;a.kg=6.5;a.shotDist='40 m';const t=bagIt(a,'Kammerschuss',10);window._f=a;return t})()`;
  console.log('Meldung:',await pg.q(erlege));
  console.log('Auswerten:',await pg.q('JSON.stringify({usd:window._f.rep.usd,wertBalg:Math.round(window._f.musVal.got)})'));
  console.log('Auswahl im Revier:',await pg.q(`wkOptionen(window._f,f=>()=>f()).map(o=>o.label+(o.off?' (aus)':'')+' – '+(o.sub||'')).join(' | ')`));
  const g0=await pg.q('(shopLoad(),SH.money)');
  // A) selbst hinbringen: tragen, Schlachthaus, abziehen
  await pg.q('wkPickup(window._f,"trag");PL.onFoot=true;const d=wkDoorW();PL.x=d.x;PL.z=d.z;wkEnter();1');await pg.until('WK.in',60);await W(1500);
  await pg.q('wkOvOpen(WK.hooks.findIndex(Boolean))');await W(800);
  console.log('Fenster:',await pg.q(`[...document.querySelectorAll('#wkOv button.big')].map(b=>b.textContent).join(' | ')`));
  await pg.shot('k7_fuchs_abziehen');
  await pg.q(`document.querySelector('#wkOv button[data-k=balg]').click()`);await pg.until('!WK.hooks.some(Boolean)',60);
  const g1=await pg.q('(shopLoad(),SH.money)');console.log('A) selbst gebracht, abgezogen: +'+(g1-g0)+' $');
  // B) Wildhändler bringt ihn
  await pg.q('wkOvClose();wkLeave()');await W(1500);await pg.q(erlege);await pg.q('wkPickup(window._f,"haendler")');
  await pg.q('wkEnter()');await pg.until('WK.in',60);await W(1200);await pg.q('wkOvOpen(WK.hooks.findIndex(Boolean))');await W(500);
  await pg.q(`document.querySelector('#wkOv button[data-k=balg]').click()`);await pg.until('!WK.hooks.some(Boolean)',60);
  const g2=await pg.q('(shopLoad(),SH.money)');console.log('B) bringen lassen, abgezogen: +'+(g2-g1)+' $ ('+Math.round((g2-g1)/(g1-g0)*100)+' %)');
}catch(e){console.log('FEHLER',e.message);await pg.shot('k7_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
