'use strict';
// ===================== PC / Laptop: Tastatur und Maus =====================
// WASD gehen · Shift sprinten (beim Zielen: Atem anhalten) · Leertaste springen · rechte Maus zielen (halten)
// linke Maus schießen · Mausrad Vergrößerung · F Fernglas · E Aktion · R nachladen · C ducken · Q Locken · U Rucksack · I Handy · M Karte · Esc Menü
const PC={on:false,locked:false,wantLock:false,quiet:false,jy:0,vy:0,menu:false};
const pcLike=()=>{try{return matchMedia('(hover:hover) and (pointer:fine)').matches}catch(e){return false}};
function pcOn(v){PC.on=v;document.body.classList.toggle('pc',v)}
pcOn(pcLike());
addEventListener('touchstart',()=>{if(PC.on)pcOn(false)},{passive:true});
// --- Mausfang (Pointer Lock) ---
const pcCanvas=()=>document.getElementById('game');
const anyOverlay=()=>['shopOv','settings','revOv','report','trophy','start','mapOv','spekOv','turOv','sleepOv','ablOv','wkOv','krgOv','bauOv','klOv','wkPlan','wkName'].some(id=>{const e=document.getElementById(id);return e&&getComputedStyle(e).display!=='none'})||document.body.classList.contains('krOffen')||!!(typeof HANDY!=='undefined'&&HANDY.gross_&&HANDY.gross_())||PC.menu;
function pcLock(){if(!PC.on)return;const c=pcCanvas();if(c&&c.requestPointerLock&&document.pointerLockElement!==c){try{const p=c.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(e){}}}
// nach dem Schließen von Kreis, Handy, Kleiderschrank und Kamera-Fenster die Maus wieder fangen (im selben Klick bzw. Tastendruck)
function pcZurueck(){setTimeout(()=>{if(PC.on&&started&&!ended&&!PC.menu&&!anyOverlay())pcLock()},60)}
function pcUnlock(quiet){PC.quiet=!!quiet;if(document.pointerLockElement){try{document.exitPointerLock()}catch(e){}}}
document.addEventListener('pointerlockchange',()=>{
  PC.locked=document.pointerLockElement===pcCanvas();document.body.classList.toggle('locked',PC.locked);
  if(!PC.locked){
    if(optWant==='scope'){optWant=null;zl=1}
    if(!PC.quiet&&started&&!ended&&!anyOverlay())pcMenu(true);
    PC.quiet=false;
  }
});
// --- Maus ---
addEventListener('mousemove',e=>{
  if(!PC.locked)return;
  const k=.0021*(fov/60)*SENS[cfg.sens].v;yaw-=e.movementX*k;pitch-=e.movementY*k;
  if(MP.mode==='pirsch'||PL.onFoot||MP.mode==='stand'){pitch=clamp(pitch,-1.2,1.2)}else if(hsActive()){pitch=clamp(pitch,-.9,.5)}else{yaw=clamp(yaw,-1.5,1.5);pitch=clamp(pitch,-.55,.3)}
});
// Maus-Klicks auf das Spielfeld: die Touch-Steuerung (Joystick/Wischen) soll sie nicht sehen
addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse')return;
  if(typeof STEU!=='undefined'&&STEU.touchNah())return;   // von Safari nachgemachter Maus-Klick nach einem Fingertipp (Doppeltipp-Modus)
  if(!PC.on)pcOn(true);
  if(e.target===pcCanvas())e.stopPropagation();
},true);
addEventListener('mousedown',e=>{
  if(typeof STEU!=='undefined'&&STEU.touchNah()&&!PC.locked)return;
  if(e.target!==pcCanvas()&&!PC.locked)return;
  if(!started||ended||anyOverlay())return;
  if(!PC.locked){pcLock();return}
  if(e.button===0)fire();
  else if(e.button===2){if(optWant!=='scope')wantOptic('scope')}
});
addEventListener('mouseup',e=>{
  if(!PC.locked)return;
  if(e.button===2&&(optWant==='scope'||optKind==='scope')){zl=1;wantOptic(null)}
});
addEventListener('contextmenu',e=>{if(PC.on)e.preventDefault()});
addEventListener('wheel',e=>{
  if(!PC.locked||!(optWant==='scope'||optKind==='scope'))return;
  const z=e.deltaY<0?2:1;if(z!==zl){zl=z;clothSound&&clothSound()}
},{passive:true});
// --- Tastatur ---
const isTyping=e=>/input|textarea|select/i.test((e.target&&e.target.tagName)||'');
addEventListener('keydown',e=>{
  if(isTyping(e))return;
  const k=e.key.toLowerCase();
  if(!PC.on&&k.length===1)pcOn(true);
  if(e.key==='Escape'){e.preventDefault();pcEscape();return}
  if(e.repeat)return;
  if(e.key==='Enter'&&typeof TUT!=='undefined'&&TUT.on&&!PC.menu){e.preventDefault();tutGo(TUT.i+1);return}
  if(!started||ended||PC.menu)return;
  if(e.code==='Space'){e.preventDefault();pcJump()}
  else if(k==='f')wantOptic(optWant==='glass'?null:'glass');
  else if(k==='e')pcUse();
  else if(k==='r')reload();
  else if(k==='c'){PL.crouch=!PL.crouch;const s=document.getElementById('stance');if(s)s.textContent=PL.crouch?'Aufstehen':'Ducken'}
  else if(k==='q'){if(typeof KREIS!=='undefined')KREIS.um('lockBtn')}
  else if(k==='m')toggleMap();
  else if(e.key==='Shift'&&(optWant==='scope'||optKind==='scope'))breathe();
});
const vis=id=>{const e=document.getElementById(id);return e&&getComputedStyle(e).display!=='none'};
function pcUse(){
  if(vis('ansCard')){document.getElementById('ansCard').style.display='none';return}
  if(vis('act')&&typeof actTarget!=='undefined'&&actTarget){doAct();return}
  if(vis('harvest')){harvest();return}
}
// --- Springen ---
function pcJump(){if(!PL.onFoot||PL.prone)return;if(PC.jy>0.001||optWant==='scope')return;PC.vy=3.4;PC.jy=.001}
{const _up=updatePirsch;updatePirsch=function(dt){
  _up.apply(this,arguments);
  if(PC.jy>0||PC.vy>0){PC.vy-=9.8*dt;PC.jy=Math.max(0,PC.jy+PC.vy*dt);if(PC.jy<=0){PC.vy=0;PC.jy=0;stepSound&&stepSound(.6,false)}}
  cam.position.y+=PC.jy;
}}
// --- Overlays: Maus freigeben, damit man im Menü und im Shot Review mit der Maus arbeiten kann ---
{const o=openShop;openShop=function(){pcUnlock(true);return o.apply(this,arguments)}}
{const o=openSettings;openSettings=function(){pcUnlock(true);return o.apply(this,arguments)}}
{const o=openReview;openReview=function(){pcUnlock(true);return o.apply(this,arguments)}}
{const o=toggleMap;toggleMap=function(){pcUnlock(true);return o.apply(this,arguments)}}
{const o=endHunt;endHunt=function(){pcUnlock(true);return o.apply(this,arguments)}}
{const _ca=collectAnimal;collectAnimal=function(){pcUnlock(true);return _ca.apply(this,arguments)}}
// --- Esc-Menü ---
function pcMenuEl(){
  let m=document.getElementById('pcMenu');if(m)return m;
  m=document.createElement('div');m.id='pcMenu';m.className='ov';
  m.innerHTML='<h1>Pause</h1><div class="pcCol">'+
    '<button class="main" id="pmGo">Weiterjagen</button>'+
    '<button class="sec" id="pmRev">Shot Review</button><button class="sec" id="pmShop">Shop</button><button class="sec" id="pmGear">Jagdrevier</button>'+
    '<button class="sec" id="pmTut">Tutorial beenden</button><button class="sec" id="pmEnd">Jagd beenden</button></div>'+
    '<div class="pcKeys"><b>Steuerung</b><br>WASD gehen · Shift sprinten · Leertaste springen · C ducken · L hinlegen<br>Maus umsehen · rechte Maustaste zielen (halten) · Mausrad Vergrößerung · Shift beim Zielen: Atem anhalten<br>linke Maustaste schießen · R nachladen · F Fernglas · E Tür, Fenster, Anschuss, Bergen · Q Locken · U Rucksack · I Handy · M Karte · Esc Menü</div>';
  document.body.appendChild(m);
  const go=fn=>()=>{pcMenu(false);fn()};
  document.getElementById('pmGo').addEventListener('click',()=>{pcMenu(false);pcLock()});
  document.getElementById('pmRev').addEventListener('click',go(()=>openReview()));
  document.getElementById('pmShop').addEventListener('click',go(()=>openShop()));
  document.getElementById('pmGear').addEventListener('click',go(()=>openSettings()));
  document.getElementById('pmTut').addEventListener('click',()=>{tutEnd();document.getElementById('pmTut').style.display='none'});
  document.getElementById('pmEnd').addEventListener('click',go(()=>{if(started&&!ended)endHunt('Jagd beendet')}));
  return m;
}
let pcWasPaused=false;
function pcMenu(show){
  if(show===PC.menu)return;
  PC.menu=show;const me=pcMenuEl();me.style.display=show?'flex':'none';const tb=document.getElementById('pmTut');if(tb)tb.style.display=(typeof TUT!=='undefined'&&TUT.on)?'':'none';
  if(show){pcWasPaused=paused;paused=true;optWant=null;zl=1}else paused=pcWasPaused;
}
function pcEscape(){
  if(PC.menu){pcMenu(false);pcLock();return}
  if(vis('revOv')){closeReview();return}
  if(vis('shopOv')){closeShop();return}
  if(vis('settings')){const b=document.getElementById('sOk');b&&b.click();return}
  if(vis('mapOv')){toggleMap(false);return}
  if(vis('ansCard')){document.getElementById('ansCard').style.display='none';return}
  if(vis('trophy')){const b=document.getElementById('trophyOk');b&&b.click();return}
  if(started&&!ended){if(PC.locked)pcUnlock(true);pcMenu(true)}
}
// Laden im Rahmen: Esc dort schließt den Laden
// --- Start: beim Beginnen gleich die Maus fangen ---
for(const id of ['go','goP','again'])(()=>{const b=document.getElementById(id);if(b)b.addEventListener('click',()=>{if(PC.on)setTimeout(pcLock,50)})})();
// Hinweis zum Klicken, wenn die Maus nicht gefangen ist
(()=>{const h=document.createElement('div');h.id='pcHint';h.textContent='Klicken zum Weiterjagen · Esc für das Menü';document.body.appendChild(h)})();
setInterval(()=>{document.body.classList.toggle('pcIdle',PC.on&&!PC.locked&&started&&!ended&&!anyOverlay())},300);
