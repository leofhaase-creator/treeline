// Abschluss 1: Einstellungen per echtem Klick auf das Zahnrad (vorher: Reiter fehlten, weil ui.js die alte Funktion fest verdrahtet hatte)
const {W,spiel,draussen}=require('../update/u.js');
(async()=>{for(const [w,h,nm] of [[1180,820,'ipad'],[844,390,'handy']]){const {b,pg}=await spiel({w,h,touch:true});try{await draussen(pg);
  await pg.q(`(()=>{const g=['gearBtn','pmGear'].map(i=>document.getElementById(i)).find(e=>e&&e.getBoundingClientRect().width>0)||document.getElementById('gearBtn');g.click()})()`);await W(1200);
  console.log(nm,'Reiter:',await pg.q(`[...document.querySelectorAll('#stTabs button')].map(b=>b.textContent+(b.classList.contains('sel')?'*':'')).join(' ')`));
  for(const t of ['spiel','grafik','steuerung','ton']){await pg.q(`document.querySelector('#stTabs button[data-t=${t}]').click()`);await W(400);
    console.log(' ',t+':',await pg.q(`[...document.querySelectorAll('#settings .sp>*')].filter(e=>e.getBoundingClientRect().height>0&&!['sLogo','stTabs','sFoot'].includes(e.id)&&e.tagName!=='H2').map(e=>e.tagName==='H3'?'«'+e.textContent+'»':(e.id||e.tagName)).join(' ')`));
    if(nm==='ipad'&&t==='steuerung')await pg.shot('e1_ipad_steuerung')}
  // Steuerung anpassen öffnen, Knopf verschieben, Fertig, Überlappungen zählen
  console.log('  Editor:',await pg.q(`(()=>{document.getElementById('stLay').click();const ov=document.getElementById('layEd');const n=ov?ov.querySelectorAll('[data-k]').length:0;return 'offen '+(ov&&getComputedStyle(ov).display!=='none')+', Platzhalter '+n+', Knöpfe '+[...(document.getElementById('layBar')||{children:[]}).children].map(b=>b.textContent).join('/')})()`));
  console.log('  Schultern-Knopf:',await pg.q(`(()=>{const b=document.getElementById('schBtn');return b?b.textContent+' sichtbar '+(b.getBoundingClientRect().width>0):'fehlt'})()`));
  console.log('  Schultern-Option:',await pg.q(`!!document.getElementById('stAuto')`),' Anschüsse-Knopf:',await pg.q(`!!document.querySelector('#stAnsR button')`));
}catch(e){console.log('FEHLER',e.message);await pg.shot('e1_fehler_'+nm)}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()}})();
