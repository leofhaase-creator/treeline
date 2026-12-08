// Nachbesserung 14: Steuerung anpassen – verschieben, Größe, ausblenden, nichts überlappt/außerhalb, speichern, zurücksetzen (iPad und Handy)
const {W,spiel,draussen,sim}=require('../update/u.js');
const UEB=`(()=>{const L=[];for(const [id] of STEU.KN){const e=document.getElementById(id);if(!e)continue;const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')continue;const r=e.getBoundingClientRect();if(r.width>0)L.push([id,r])}
  const fehl=[];for(let i=0;i<L.length;i++){const [a,r]=L[i];if(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight)fehl.push(a+' außerhalb');for(let j=i+1;j<L.length;j++){const [b,q]=L[j];if(r.left<q.right&&q.left<r.right&&r.top<q.bottom&&q.top<r.bottom)fehl.push(a+'×'+b)}}return L.length+' Knöpfe sichtbar, Probleme: '+(fehl.join(', ')||'keine')})()`;
(async()=>{for(const [w,h,nm] of [[1180,820,'ipad'],[844,390,'handy']]){const {b,pg}=await spiel({w,h,touch:true});try{await draussen(pg);
  await pg.q('actTarget={k:"door"};doAct()');await W(2500);
  console.log(nm,'Start-Layout zu Fuß:',await pg.q(UEB));
  await pg.q('openSettings()');await W(800);await pg.q(`document.querySelector('#stTabs button[data-t=steuerung]').click();document.getElementById('stLay').click()`);await W(800);
  const px=id=>`document.querySelector('#layEd .px[data-id=${id}]')`;
  const box=async id=>pg.q(`(()=>{const r=${px(id)}.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width}})()`);
  console.log(nm,'Editor: Platzhalter',await pg.q(`document.querySelectorAll('#layEd .px:not(.fest)').length`),'Start-Überlappungen gelöst:',await pg.q(`(()=>{const L=STEU.ED.list.filter(k=>k.v);let n=0;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i].r,c=L[j].r;if(a.x<c.x+c.w&&c.x<a.x+a.w&&a.y<c.y+c.h&&c.y<a.y+a.h)n++}return n===0?'ja':n+' übrig'})()`));
  // Schuss-Knopf per Finger auf das Glas ziehen → darf nicht überlappen
  const f=await box('fire'),g=await box('glass');
  await pg.touchscreen.tap(f.x,f.y);
  await pg.mouse.move(f.x,f.y);
  await pg.q(`(()=>{const d=${px('fire')},o={bubbles:true,cancelable:true,pointerId:7,pointerType:'touch',isPrimary:true};d.dispatchEvent(new PointerEvent('pointerdown',Object.assign({clientX:${f.x},clientY:${f.y}},o)));
    for(let i=1;i<=10;i++)d.dispatchEvent(new PointerEvent('pointermove',Object.assign({clientX:${f.x}+(${g.x}-${f.x})*i/10,clientY:${f.y}+(${g.y}-${f.y})*i/10},o)));d.dispatchEvent(new PointerEvent('pointerup',Object.assign({clientX:${g.x},clientY:${g.y}},o)));return 1})()`);
  await W(300);const f2=await box('fire');console.log(nm,'Schuss auf Glas gezogen → landet bei',Math.round(f2.x),Math.round(f2.y),'(Glas',Math.round(g.x),Math.round(g.y)+')');
  // ans Bildschirmende ziehen
  await pg.q(`(()=>{const d=${px('zoom')},r=d.getBoundingClientRect(),o={bubbles:true,cancelable:true,pointerId:8,pointerType:'touch'};d.dispatchEvent(new PointerEvent('pointerdown',Object.assign({clientX:r.left+5,clientY:r.top+5},o)));
    d.dispatchEvent(new PointerEvent('pointermove',Object.assign({clientX:r.left+3000,clientY:r.top+3000},o)));d.dispatchEvent(new PointerEvent('pointerup',Object.assign({clientX:r.left+3000,clientY:r.top+3000},o)));return 1})()`);
  // Locken antippen → größer ×3, Atem ausblenden
  await pg.q(`(()=>{const sel=id=>{const d=document.querySelector('#layEd .px[data-id='+id+']'),o={bubbles:true,pointerId:9,pointerType:'touch'};d.dispatchEvent(new PointerEvent('pointerdown',o));d.dispatchEvent(new PointerEvent('pointerup',o))};
    sel('call');for(let i=0;i<3;i++)document.querySelector('#layBar button[data-a=gr]').click();sel('breath');document.querySelector('#layBar button[data-a=vis]').click();sel('call');return 1})()`);
  await W(400);if(nm==='ipad')await pg.shot('n14_editor_'+nm);
  await pg.q(`document.querySelector('#layBar button[data-a=ok]').click()`);await W(600);await pg.q('document.getElementById("sOk").click()');await W(800);
  console.log(nm,'gespeichert:',await pg.q(`(()=>{const L=cfg.lay[STEU.klasse()];return 'Locken '+Math.round(L.call.s*100)+' %, Atem sichtbar '+L.breath.v+', Atem im Spiel '+getComputedStyle(document.getElementById('breath')).visibility})()`));
  console.log(nm,'im Spiel:',await pg.q(UEB));if(nm==='handy')await pg.shot('n14_spiel_'+nm);
  await pg.q('saveNow("t")');await W(500);
  await pg.reload();await pg.until('document.getElementById("tlmFrei")||(typeof started!=="undefined"&&started)',400);await W(800);
  await pg.q('(()=>{const f=document.getElementById("tlmFrei");f&&f.click();setTimeout(()=>{const d=document.getElementById("tlmDo");d&&d.click()},300)})()');
  await pg.until('started&&SAVE.gateDone&&HS.ready&&GLBA.ready',400);await W(2500);
  console.log(nm,'nach Neuladen:',await pg.q(`(cfg.lay&&cfg.lay[STEU.klasse()]?'eigene Anordnung da, Locken '+Math.round(cfg.lay[STEU.klasse()].call.s*100)+' %':'weg')+', Stylesheet '+(document.getElementById('layStyle').textContent.length>0)`));
  await pg.q('openSettings()');await W(500);await pg.q(`document.querySelector('#stTabs button[data-t=steuerung]').click();document.getElementById('stLayR').click()`);
  console.log(nm,'zurückgesetzt:',await pg.q(`(cfg.lay[STEU.klasse()]?'nein':'ja')+', Stylesheet leer '+(document.getElementById('layStyle').textContent==='')`));
}catch(e){console.log('FEHLER',e.message);await pg.shot('n14_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()}})();
