'use strict';
// ===================== Einstellungen mit Reitern, Waffe schultern, Steuerung anpassen, Anschüsse löschen, Doppeltipp-Schutz (Nachbesserung 08.12.2026 abends) =====================
// - Einstellungen: Reiter-Leiste oben (Spiel · Grafik · Steuerung · Ton) wie im Waffenschrank; die vorhandenen Abschnitte werden einsortiert.
// - Schultern: Knopf „Schultern“ (PC: H). Geschultert ist die Waffe nicht im Bild, man läuft ca. 30 % schneller.
//   In Anschlag nehmen dauert ca. 2 s (kurze Animation, so lange kein Schuss). Option „Beim Laufen automatisch schultern“.
// - Steuerung anpassen: jeden Knopf mit dem Finger verschieben, Größe ändern, aus-/einblenden. Nichts überlappt, nichts außerhalb des Bildes.
//   Gespeichert in cfg.lay (Einstellungen im Spielstand), getrennt für großen Bildschirm (iPad/Laptop) und Handy.
// - Alle Anschüsse löschen (Einstellungen → Spiel, mit Rückfrage): Anschuss-Markierungen und offene Nachsuchen ohne Strafe weg.
// - Doppeltipp: kein Zoom, keine Textauswahl, keine nachgemachten Maus-Klicks nach einem Fingertipp.
// Neue Einstellungen (cfg, kommen über „einstellungen“ in den Spielstand; fehlen sie, gilt der Standard): autoSch, lay, gfx2 (Grafik; das alte „gfx“ wird nicht mehr gelesen, so stehen alle einmal auf „Automatisch“), vol.
// Einziger globaler Name: STEU.
const STEU=(()=>{
const $=id=>document.getElementById(id);
const cfgSet=(k,v)=>{cfg[k]=v;if(typeof draft!=='undefined'&&draft)draft[k]=v;try{localStorage.setItem('ansitz-cfg5',JSON.stringify(cfg))}catch(e){}if(typeof saveSoon==='function')saveSoon('einstellungen')};
// ---------------------------------------------------------------- CSS ----------------------------------------------------------------
(function css(){const c=document.createElement('style');c.textContent=`
html,body{touch-action:manipulation}:where(body *){touch-action:manipulation}
:where(*){-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
input,textarea,[contenteditable]{-webkit-user-select:text;user-select:text}
#stTabs{position:sticky;top:0;z-index:2;display:flex;gap:6px;padding:8px 0;margin:4px 0 6px;background:rgba(14,15,13,.92);border-bottom:1px solid rgba(255,236,210,.18);overflow-x:auto;-webkit-overflow-scrolling:touch}
#stTabs button{flex:0 0 auto;min-height:44px;padding:0 20px;border-radius:22px;border:1px solid rgba(255,236,210,.28);background:transparent;color:#fff6ea;font:600 19px 'Barlow Condensed',sans-serif;white-space:nowrap}
#stTabs button.sel{background:#c8461f;border-color:#c8461f}
#settings .sp[data-tab="spiel"]>[data-tab]:not([data-tab="spiel"]),#settings .sp[data-tab="grafik"]>[data-tab]:not([data-tab="grafik"]),
#settings .sp[data-tab="steuerung"]>[data-tab]:not([data-tab="steuerung"]),#settings .sp[data-tab="ton"]>[data-tab]:not([data-tab="ton"]){display:none!important}
.stBox{margin:6px 0 10px}.stBox .note{opacity:.72;font-size:14px;margin:4px 0}.stBox .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.stBox input[type=range]{width:min(360px,70vw);accent-color:#c8461f}
.stTog{display:flex;align-items:center;gap:10px;min-height:44px;padding:4px 14px;border-radius:12px;border:1px solid rgba(255,236,210,.28);background:rgba(255,246,234,.06);color:#fff6ea;font:500 17px 'Barlow Condensed',sans-serif}
.stTog i{display:inline-block;width:40px;height:22px;border-radius:11px;background:rgba(255,255,255,.2);position:relative;transition:background .15s}
.stTog i::after{content:"";position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:#fff6ea;transition:left .15s}
.stTog.on i{background:#c8461f}.stTog.on i::after{left:21px}
#schBtn{right:max(300px,calc(env(safe-area-inset-right) + 280px));bottom:184px;width:68px;height:68px;font-size:15px;display:none}
body.walk #schBtn{display:grid}body.drive #schBtn,body.inLodge #schBtn,body.wkov #schBtn,body.pc #schBtn,body.stand #schBtn{display:none!important}
#schBtn.on{background:rgba(120,150,80,.55)!important;border-color:rgba(200,240,150,.8)!important}
#schBtn.lauf{opacity:.6}
@media (max-height:520px){#schBtn{bottom:186px;right:max(143px,calc(env(safe-area-inset-right) + 123px));width:58px;height:58px;font-size:13px}}
/* Steuerung anpassen */
#layEd{position:fixed;inset:0;z-index:90;display:none;background:rgba(6,8,6,.38);touch-action:none}
#layEd .px{position:absolute;box-sizing:border-box;display:grid;place-items:center;text-align:center;padding:2px;border-radius:14px;border:2px dashed rgba(255,236,210,.85);background:rgba(16,20,18,.62);
  -webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:#fff6ea;font:600 14px/1.05 'Barlow Condensed',sans-serif;touch-action:none;cursor:grab}
#layEd .px.rund{border-radius:50%}#layEd .px.sel{border-style:solid;border-color:#ffb27a;box-shadow:0 0 0 3px rgba(200,70,31,.55)}
#layEd .px.aus{opacity:.38;border-style:dotted}#layEd .px.aus::after{content:"ausgeblendet";position:absolute;bottom:-16px;font-size:11px;opacity:.9;white-space:nowrap}
#layEd .px.fest{border-color:rgba(255,255,255,.25);background:rgba(16,20,18,.3);cursor:default}
#layBar{position:absolute;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);display:flex;flex-direction:column;gap:6px;align-items:center;padding:8px 10px;border-radius:16px;
  background:rgba(16,20,18,.78);border:1px solid rgba(255,255,255,.2);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#fff6ea;font:500 15px 'Barlow Condensed',sans-serif;max-width:94vw;z-index:2}
#layBar .r{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center}
#layBar button{min-height:40px;padding:0 12px;border-radius:10px;border:1px solid rgba(255,236,210,.3);background:rgba(255,246,234,.1);color:#fff6ea;font:600 16px 'Barlow Condensed',sans-serif}
#layBar button.ok{background:rgba(70,110,40,.7);border-color:#a8d070}#layBar button:disabled{opacity:.35}
#layBar .t{opacity:.8;font-size:14px;text-align:center}
@media (max-height:520px){#layBar{padding:5px 8px;gap:4px}#layBar button{min-height:34px;font-size:14px;padding:0 9px}#layBar .t{font-size:12px}}`;document.head.appendChild(c)})();
const ST=document.createElement('style');ST.id='layStyle';document.head.appendChild(ST);

// ---------------------------------------------------------------- Doppeltipp-Schutz ----------------------------------------------------------------
let letzterTouch=0;
for(const ev of ['touchstart','touchend'])addEventListener(ev,()=>{letzterTouch=performance.now()},{capture:true,passive:true});
addEventListener('dblclick',e=>{e.preventDefault()},{capture:true,passive:false});
for(const ev of ['gesturestart','gesturechange','gestureend'])document.addEventListener(ev,e=>{e.preventDefault()},{passive:false});
// Pinch-Zoom mit zwei Fingern auf Flächen außerhalb des Spielfelds (Safari hält sich nicht immer an user-scalable=no)
document.addEventListener('touchmove',e=>{if(e.touches&&e.touches.length>1&&e.scale!==undefined&&e.scale!==1)e.preventDefault()},{passive:false});
// Nachgemachte Maus-Klicks direkt nach einem Fingertipp (Safari) sollen nicht in den PC-Modus/Maus-Fang schalten (desktop.js prüft STEU.touchNah)
const touchNah=()=>performance.now()-letzterTouch<1200;

// ---------------------------------------------------------------- Einstellungen: Reiter ----------------------------------------------------------------
const TABS=[['spiel','Spiel'],['grafik','Grafik'],['steuerung','Steuerung'],['ton','Ton']];
const TAB_ID={sTravel:'spiel',svBox:'spiel',tlmSet:'spiel',sRev:'spiel',oMap:'spiel',sGear:'spiel',sRules:'spiel',oTime:'spiel',stAnsch:'spiel',
  oGlass:'grafik',stGfx:'grafik',oSens:'steuerung',stSteu:'steuerung',stTon:'ton'};
const IMMER=new Set(['sLogo','stTabs','sFoot']);
let tabNow='spiel';
function abschnitte(sp){
  if(!$('stAnsch')){const d=document.createElement('div');d.id='stAnsch';d.className='stBox';d.innerHTML='<h3>Anschüsse</h3><div class="note">Entfernt alle Anschuss-Markierungen und offenen Nachsuchen – ohne Strafe. Angeschossene und noch nicht geborgene Stücke verschwinden.</div><div class="row" id="stAnsR"></div>';sp.insertBefore(d,$('sFoot'));ansKnopf()}
  if(!$('stGfx')){const d=document.createElement('div');d.id='stGfx';d.className='stBox';d.innerHTML='<h3>Bildschärfe</h3><div class="opts" id="stGfxO"></div><div class="note">Schonend läuft flüssiger und spart Akku, Scharf sieht auf dem iPad am besten aus.</div>';sp.insertBefore(d,$('sFoot'))}
  if(!$('stSteu')){const d=document.createElement('div');d.id='stSteu';d.className='stBox';
    d.innerHTML='<h3>Waffe</h3><div class="row"><button class="stTog" id="stAuto"><i></i>Beim Laufen automatisch schultern</button></div><div class="note">Geschultert läufst du ca. 30 % schneller. In Anschlag nehmen dauert ca. 2 Sekunden (Knopf „Anschlag“ oder Schuss-Knopf).</div>'+
      '<h3>Knöpfe</h3><div class="row"><button class="sec" id="stLay">Steuerung anpassen</button><button class="sec" id="stLayR">Auf Start-Layout zurücksetzen</button></div><div class="note" id="stLayN"></div>';
    sp.insertBefore(d,$('sFoot'));
    $('stAuto').addEventListener('click',e=>{e.stopPropagation();cfgSet('autoSch',!cfg.autoSch);render()});
    $('stLay').addEventListener('click',e=>{e.stopPropagation();editorAuf()});
    $('stLayR').addEventListener('click',e=>{e.stopPropagation();const L=layAlle();delete L[klasse()];cfgSet('lay',L);anwenden();render();msg('Start-Layout wiederhergestellt',2)})}
  if(!$('stTon')){const d=document.createElement('div');d.id='stTon';d.className='stBox';
    d.innerHTML='<h3>Lautstärke</h3><div class="row"><input type="range" id="stVol" min="0" max="100" step="5"><b id="stVolV"></b></div><div class="note">Schuss, Wild, Wind und Vögel. 0 = stumm.</div>';sp.insertBefore(d,$('sFoot'));
    $('stVol').addEventListener('input',e=>{cfgSet('vol',+e.target.value/100);ton();$('stVolV').textContent=e.target.value+' %'})}
}
function render(){
  const a=$('stAuto');if(a)a.classList.toggle('on',!!cfg.autoSch);
  const g=$('stGfxO');if(g){g.textContent='';for(const [k,n,s] of [['auto','Automatisch','passt sich an'],['sparsam','Sparsam','für schwache Geräte'],['schonend','Schonend','flüssiger'],['normal','Normal','schärfer'],['scharf','Scharf','am schönsten']]){const b=document.createElement('button');b.className='opt'+((typeof GAUTO!=='undefined'?GAUTO.wahl():'auto')===k?' sel':'');
    b.innerHTML='<b>'+n+'</b>'+s;b.addEventListener('click',e=>{e.stopPropagation();cfgSet('gfx2',k);grafik();render()});g.appendChild(b)}}
  const v=$('stVol');if(v){const p=Math.round((cfg.vol==null?1:cfg.vol)*100);v.value=p;$('stVolV').textContent=p+' %'}
  const n=$('stLayN');if(n){const L=layAlle()[klasse()];n.textContent=L&&Object.keys(L).length?'Eigene Anordnung aktiv ('+(klasse()==='klein'?'Handy':'großer Bildschirm')+').':'Start-Layout.'}
}
function tabs(){const sp=document.querySelector('#settings .sp');if(!sp)return;abschnitte(sp);
  let bar=$('stTabs');if(!bar){bar=document.createElement('div');bar.id='stTabs';for(const [k,n] of TABS){const b=document.createElement('button');b.dataset.t=k;b.textContent=n;
      b.addEventListener('click',e=>{e.stopPropagation();tabNow=k;tabs();sp.scrollTop=0;const ov=$('settings');if(ov)ov.scrollTop=0});bar.appendChild(b)}}
  const h2=sp.querySelector('h2');if(bar.parentNode!==sp||bar.previousElementSibling!==h2)sp.insertBefore(bar,h2?h2.nextSibling:sp.firstChild);
  // einsortieren: bekannte Abschnitte nach id, Überschriften gehören zum nächsten Abschnitt, Unbekanntes zu „Spiel“
  const kids=[...sp.children];let pend=[];
  for(const el of kids){if(IMMER.has(el.id)||el.tagName==='H2'||el.tagName==='SCRIPT')continue;
    if(el.tagName==='H3'){pend.push(el);continue}
    const t=TAB_ID[el.id]||'spiel';el.dataset.tab=t;for(const h of pend)h.dataset.tab=t;pend=[]}
  for(const h of pend)h.dataset.tab='spiel';
  sp.dataset.tab=tabNow;for(const b of bar.children)b.classList.toggle('sel',b.dataset.t===tabNow);render()}
if(typeof openSettings==='function'){const _o=openSettings;openSettings=function(){const r=_o.apply(this,arguments);try{tabs()}catch(e){console.warn('Reiter',e)}return r}}

// ---------------------------------------------------------------- Grafik und Ton ----------------------------------------------------------------
function grafik(){try{if(typeof GAUTO!=='undefined'){GAUTO.zurueck();GAUTO.anwenden()}}catch(e){console.warn('Grafik',e)}}
function ton(){try{if(typeof master!=='undefined'&&master)master.gain.value=.9*(cfg.vol==null?1:clamp(+cfg.vol,0,1))}catch(e){}}
setTimeout(grafik,0);
if(typeof initAudio==='function'){const _i=initAudio;initAudio=function(){const r=_i.apply(this,arguments);ton();return r}}

// ---------------------------------------------------------------- Alle Anschüsse löschen ----------------------------------------------------------------
function ansKnopf(frage){const r=$('stAnsR');if(!r)return;r.textContent='';
  const mk=(t,cl,fn)=>{const b=document.createElement('button');b.className=cl;b.textContent=t;b.addEventListener('click',e=>{e.stopPropagation();fn()});r.appendChild(b)};
  if(!frage)mk('Alle Anschüsse löschen','sec',()=>ansKnopf(true));
  else{const s=document.createElement('span');s.textContent='Wirklich alle Anschüsse und offenen Nachsuchen löschen?';s.style.cssText='width:100%;font-size:16px';r.appendChild(s);
    mk('Ja, alle löschen','main',()=>{const n=anschuesseLoeschen();ansKnopf(false);msg(n?n+(n>1?' Anschüsse':' Anschuss')+' gelöscht – ohne Strafe':'Keine Anschüsse vorhanden',2.6)});mk('Abbrechen','sec',()=>ansKnopf(false))}}
function anschuesseLoeschen(){let n=0;
  try{n=typeof ANSCHUSS!=='undefined'?ANSCHUSS.length:0;if(typeof clearAnschuss==='function')clearAnschuss();else if(n)ANSCHUSS.length=0}catch(e){}
  try{if(typeof NSU!=='undefined'){n=Math.max(n,NSU.liste.filter(e=>!e.fertig).length);for(const o of NSU.betten)scene.remove(o);NSU.betten.length=0;NSU.liste.length=0}}catch(e){}
  try{if(typeof clearBlood==='function')clearBlood();if(typeof decals!=='undefined'){for(const d of decals)scene.remove(d);decals.length=0}}catch(e){}
  // angeschossene (noch lebende) und nicht geborgene Stücke: ohne Strafe aus dem Revier
  try{for(let i=animals.length-1;i>=0;i--){const a=animals[i];if(!a)continue;const offen=(a.wounded&&a.state!=='down')||(a.state==='down'&&!a.harvested&&a.rep&&a.rep.pend);if(!offen)continue;
      a.removed=true;a.wounded=false;scene.remove(a.g);animals.splice(i,1)}
    for(let i=report.length-1;i>=0;i--)if(report[i].pend)report.splice(i,1)}catch(e){}
  try{if(typeof harvestA!=='undefined')harvestA=null;const h=$('harvest');if(h)h.style.display='none';renderHud()}catch(e){}
  if(typeof saveSoon==='function')saveSoon('anschuesse');return n}

// ---------------------------------------------------------------- Waffe schultern ----------------------------------------------------------------
const SCH={an:false,heben:0,lauf:0,k:0};   // an = geschultert; heben = Restzeit „in Anschlag nehmen“ (s); k = 0 (im Anschlag) … 1 (geschultert)
const SCH_HEBEN=2;
const knopf=document.createElement('button');knopf.className='btn pb2';knopf.id='schBtn';knopf.textContent='Schultern';knopf.setAttribute('aria-label','Waffe schultern');document.body.appendChild(knopf);
for(const ev of ['pointerdown','touchstart'])knopf.addEventListener(ev,e=>{e.stopPropagation()},{passive:true});
knopf.addEventListener('click',e=>{e.stopPropagation();schWechsel()});
addEventListener('keydown',e=>{if((e.key==='h'||e.key==='H')&&!e.repeat&&started&&!paused&&PL.onFoot&&!(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName)))schWechsel()});
function schKnopf(){const t=SCH.heben>0?'…':SCH.an?'Anschlag':'Schultern';if(knopf.textContent!==t)knopf.textContent=t;knopf.classList.toggle('on',SCH.an);knopf.classList.toggle('lauf',SCH.heben>0)}
function schultern(){if(SCH.an&&SCH.heben<=0)return;SCH.an=true;SCH.heben=0;optWant=null;schKnopf()}
function anschlag(){if(!SCH.an||SCH.heben>0)return;SCH.heben=SCH_HEBEN;schKnopf();msg('Waffe in Anschlag …',1.2)}
function schWechsel(){if(!started||ended||!PL.onFoot)return;if(SCH.an&&SCH.heben<=0)anschlag();else if(!SCH.an)schultern()}
const bereit=()=>!SCH.an;
// kein Schuss, solange geschultert oder beim Anschlagen; Schuss-Knopf nimmt die Waffe in Anschlag
if(typeof fire==='function'){const _f=fire;fire=function(){if(SCH.an&&started&&!ended&&!paused){if(SCH.heben<=0)anschlag();return}return _f.apply(this,arguments)}}
// Bild: geschultert keine Waffe; beim Anschlagen hebt sie sich von unten ins Bild
if(typeof updateViewmodel==='function'){const _v=updateViewmodel;updateViewmodel=function(dt){const r=_v.apply(this,arguments);try{
  if(!PL.onFoot||(typeof VEHG!=='undefined'&&VEHG.driving)||(typeof LODGE!=='undefined'&&LODGE.in)){if(SCH.an||SCH.k>0){SCH.an=false;SCH.heben=0;SCH.k=0;schKnopf()}return r}
  if(SCH.an&&(optWant==='scope'||optKind==='scope')){optWant=null;if(SCH.heben<=0)anschlag()}
  if(SCH.heben>0){SCH.heben-=dt;if(SCH.heben<=0){SCH.heben=0;SCH.an=false;schKnopf()}}
  const ziel=SCH.an?(SCH.heben>0?SCH.heben/SCH_HEBEN:1):0;SCH.k=SCH.heben>0?ziel:SCH.k+(ziel-SCH.k)*Math.min(1,dt*6);
  if(SCH.k>.985)rifle.visible=false;else if(SCH.k>.002){const e=SCH.k*SCH.k*(3-2*SCH.k);rifle.position.y-=.55*e;rifle.position.x+=.18*e;rifle.rotation.z+=.9*e;rifle.rotation.x-=.5*e}
}catch(e){}return r}}
// 30 % schneller, automatisch schultern beim Laufen
if(typeof updatePirsch==='function'){const _u=updatePirsch;updatePirsch=function(dt){const px=PL.x,pz=PL.z;const r=_u.apply(this,arguments);try{
  if(!PL.onFoot||(typeof LODGE!=='undefined'&&LODGE.in)||(typeof VEHG!=='undefined'&&VEHG.driving))return r;
  if(cfg.autoSch&&!SCH.an&&PL.moving&&!optWant&&optKind!=='scope'){SCH.lauf+=dt;if(SCH.lauf>.6){schultern()}}else if(!PL.moving)SCH.lauf=0;
  if(SCH.an&&SCH.heben<=0&&PL.moving){let nx=px+(PL.x-px)*1.3,nz=pz+(PL.z-pz)*1.3;if(typeof treeCollide==='function')[nx,nz]=treeCollide(nx,nz);
    const blockiert=(typeof wkFootW==='function'&&wkFootW(nx,nz,.35))||(MP.mode==='pirsch'&&heightAt(nx,nz)<.45);
    if(!blockiert){PL.x=nx;PL.z=nz;cam.position.x=PL.x;cam.position.z=PL.z;PL.speed*=1.3}}
}catch(e){}return r}}

// ---------------------------------------------------------------- Steuerung anpassen ----------------------------------------------------------------
// Knöpfe, die man verschieben, größer/kleiner machen und aus-/einblenden kann (Reihenfolge = Liste im Editor)
const KN=[['fire','Schuss'],['zoom','ZF'],['glass','Glas'],['breath','Atem'],['lockBtn','Locken'],['haltBtn','Haltung'],['stick','Stock'],['schBtn','Schultern'],
  ['rsBtn','Rucksack'],['wpBtn','Wegpunkt'],['act','Aktion (E)'],['harvest','Bergen'],['mmBox','Karte'],['wpn','Waffe · Patronen']];
const FEST=['gearBtn'];
// Reihenfolge beim Auflösen von Überlappungen: große und wichtige Teile behalten ihren Platz, Knöpfe für besondere Lagen weichen aus
const PRIO=['mmBox','wpn','fire','zoom','glass','haltBtn','lockBtn','stick','schBtn','rsBtn','wpBtn','breath','act','harvest'];
const prio=id=>{const i=PRIO.indexOf(id);return i<0?99:i};   // fest (nicht verschiebbar), aber nichts darf darauf liegen
const klasse=()=>Math.min(innerWidth,innerHeight)<520?'klein':'gross';
function layAlle(){const L=cfg.lay&&typeof cfg.lay==='object'?JSON.parse(JSON.stringify(cfg.lay)):{};return L}
const RAND=4;
// Start-Layout (Liste 3, 12.12.2026): neue Spieler sehen nur Schuss, ZF, Glas, Atem und Ducken (plus Aktion, Bergen, Karte, Waffe – die erscheinen nur, wenn man sie braucht).
// cfg.knAus = Knöpfe, die ohne eigene Anordnung ausgeblendet sind. Fehlt es (alte Spielstände), bleibt alles wie bisher sichtbar.
const START_AUS=['stick','schBtn','bauBtn'];
// Anordnungen von früher kennen die Kreis-Knöpfe nicht: Platz des alten Einzelknopfs übernehmen (immer sichtbar), sonst freien Platz suchen
const ALT={haltBtn:'stance',lockBtn:'call',rsBtn:'lampBtn'};
function eintrag(L,id){if(L[id]||!ALT[id])return L[id];const a=L[ALT[id]];if(a)return Object.assign({},a,{v:true});const m=messen(id);return m?{x:(m.x+m.w/2)/innerWidth,y:(m.y+m.h/2)/innerHeight,w:m.w,h:m.h,s:1,v:true}:undefined}
const knAus=()=>Array.isArray(cfg.knAus)?cfg.knAus:[];
// Ist der Knopf in der Anordnung für diesen Bildschirm eingeblendet?
function knSichtbar(id){const L=layAlle()[klasse()];if(L&&Object.keys(L).length)return !L[id]||L[id].v!==false;return !knAus().includes(id)}
// Knopf einblenden (in allen gespeicherten Anordnungen); den Platz sucht anwenden() frei
function knEin(id){cfgSet('knAus',knAus().filter(x=>x!==id));const L=layAlle();let neu=false;for(const c in L)if(L[c]&&L[c][id]&&L[c][id].v===false){L[c][id].v=true;neu=true}if(neu)cfgSet('lay',L);anwenden()}
// Größe/Lage eines Knopfs messen (auch wenn er gerade ausgeblendet ist)
function messen(id){const el=$(id);if(!el)return null;let r=el.getBoundingClientRect(),zur=null;
  if(!(r.width>0&&r.height>0)||getComputedStyle(el).display==='none'){zur=[el.style.getPropertyValue('display'),el.style.getPropertyPriority('display'),el.style.getPropertyValue('visibility'),el.style.getPropertyPriority('visibility')];
    el.style.setProperty('display',el.classList.contains('btn')?'grid':'block','important');el.style.setProperty('visibility','hidden','important');r=el.getBoundingClientRect()}
  const cs=getComputedStyle(el),rund=parseFloat(cs.borderTopLeftRadius)>=Math.min(r.width,r.height)*.45;
  if(zur){el.style.setProperty('display',zur[0],zur[1]);if(!zur[0])el.style.removeProperty('display');el.style.setProperty('visibility',zur[2],zur[3]);if(!zur[2])el.style.removeProperty('visibility')}
  if(!(r.width>0&&r.height>0))return null;return {x:r.left,y:r.top,w:r.width,h:r.height,rund}}
// Eintrag (Anteile vom Bildschirm) → Rechteck in px
function rechteck(e){const W=innerWidth,H=innerHeight,w=e.w*e.s,h=e.h*e.s;let cx=e.x*W,cy=e.y*H;cx=clamp(cx,RAND+w/2,W-RAND-w/2);cy=clamp(cy,RAND+h/2,H-RAND-h/2);return {x:cx-w/2,y:cy-h/2,w,h}}
const schneidet=(a,b,m=2)=>a.x<b.x+b.w+m&&b.x<a.x+a.w+m&&a.y<b.y+b.h+m&&b.y<a.y+a.h+m;
// freien Platz nahe (x,y) suchen (Spirale); r = Rechteck mit w,h
function frei(r,andere){const W=innerWidth,H=innerHeight;const ok=q=>q.x>=RAND&&q.y>=RAND&&q.x+q.w<=W-RAND&&q.y+q.h<=H-RAND&&!andere.some(o=>schneidet(q,o));
  if(ok(r))return r;for(let d=8;d<Math.max(W,H);d+=8){const n=Math.max(8,Math.round(d/5));for(let i=0;i<n;i++){const a=i/n*6.283,q={x:r.x+Math.cos(a)*d,y:r.y+Math.sin(a)*d,w:r.w,h:r.h};if(ok(q))return q}}return null}
// CSS für die eigene Anordnung schreiben; vorher Überlappungen auf diesem Bildschirm auflösen
function anwenden(){const L=layAlle()[klasse()];if(!L||!Object.keys(L).length){ST.textContent=knAus().map(id=>'#'+id+'#'+id+'{visibility:hidden!important;pointer-events:none!important}').join('\n');document.body.classList.remove('layEigen');return}
  const fest=FEST.map(messen).filter(Boolean),plaetze=[...fest];let css='';
  for(const [id] of KN.slice().sort((p,q)=>prio(p[0])-prio(q[0]))){const e=eintrag(L,id);if(!e)continue;
    if(e.v===false){css+='#'+id+'#'+id+'{visibility:hidden!important;pointer-events:none!important}\n';continue}
    let r=rechteck(e);const f=frei(r,plaetze);if(f)r=f;plaetze.push(r);
    const lx=r.x+(r.w-e.w)/2,ly=r.y+(r.h-e.h)/2;
    css+='#'+id+'#'+id+'{left:'+lx.toFixed(1)+'px!important;top:'+ly.toFixed(1)+'px!important;right:auto!important;bottom:auto!important;margin:0!important;transform:scale('+e.s.toFixed(2)+')!important;transform-origin:50% 50%!important}\n'}
  ST.textContent=css;document.body.classList.add('layEigen')}
addEventListener('resize',()=>setTimeout(anwenden,60));addEventListener('orientationchange',()=>setTimeout(anwenden,300));
setTimeout(anwenden,0);
// Spielstand geladen (Einstellungen kommen aus dem Stand): Anordnung, Bildschärfe und Lautstärke neu setzen
if(typeof saveApply==='function'){const _a=saveApply;saveApply=function(){const r=_a.apply(this,arguments);setTimeout(()=>{try{anwenden();grafik();ton()}catch(e){}},0);return r}}
// ----- Editor -----
const ED={on:false,list:[],sel:null,drag:null};
function editorAuf(){const s=$('settings');if(s)s.style.display='none';if(typeof draft!=='undefined')draft=null;paused=true;
  // aktuelle Anordnung (Standard oder eigene) messen
  const L=layAlle()[klasse()]||{};ED.list=[];
  for(const [id,n] of KN){const m=messen(id);if(!m)continue;const e=Object.keys(L).length?eintrag(L,id):L[id];ED.list.push({id,n,w:e?e.w:m.w,h:e?e.h:m.h,s:e?e.s:1,v:e?e.v!==false:!(Object.keys(L).length?false:knAus().includes(id)),rund:m.rund,
    r:{x:m.x+(m.w-(e?e.w*e.s:m.w))/2,y:m.y+(m.h-(e?e.h*e.s:m.h))/2,w:e?e.w*e.s:m.w,h:e?e.h*e.s:m.h}})}
  // ausgeblendete Knöpfe stehen im Stylesheet unsichtbar, ihre Lage stimmt trotzdem; Start-Überlappungen auflösen
  const fest=FEST.map(messen).filter(Boolean);ED.fest=fest;const pl=[...fest];
  for(const k of ED.list.slice().sort((p,q)=>prio(p.id)-prio(q.id))){if(!k.v)continue;const f=frei(k.r,pl);if(f)k.r=f;pl.push(k.r)}
  let ov=$('layEd');if(!ov){ov=document.createElement('div');ov.id='layEd';document.body.appendChild(ov);ov.addEventListener('pointerdown',e=>{if(e.target===ov){ED.sel=null;zeichnen()}})}
  ov.style.display='block';ED.on=true;ED.sel=null;zeichnen()}
function editorZu(speichern){const ov=$('layEd');if(ov)ov.style.display='none';ED.on=false;ED.drag=null;
  if(speichern){const L=layAlle(),W=innerWidth,H=innerHeight,o={};for(const k of ED.list)o[k.id]={x:+((k.r.x+k.r.w/2)/W).toFixed(4),y:+((k.r.y+k.r.h/2)/H).toFixed(4),w:Math.round(k.w),h:Math.round(k.h),s:+k.s.toFixed(2),v:k.v};
    L[klasse()]=o;cfgSet('lay',L);anwenden();msg('Steuerung gespeichert',2)}
  paused=false;try{if(typeof openSettings==='function')openSettings()}catch(e){}}
function andere(k){return [...ED.fest,...ED.list.filter(o=>o!==k&&o.v).map(o=>o.r)]}
function zeichnen(){const ov=$('layEd');if(!ov)return;ov.textContent='';
  for(const f of ED.fest){const d=document.createElement('div');d.className='px fest rund';Object.assign(d.style,{left:f.x+'px',top:f.y+'px',width:f.w+'px',height:f.h+'px'});ov.appendChild(d)}
  for(const k of ED.list){const d=document.createElement('div');d.className='px'+(k.rund?' rund':'')+(k===ED.sel?' sel':'')+(k.v?'':' aus');d.textContent=k.n;
    Object.assign(d.style,{left:k.r.x+'px',top:k.r.y+'px',width:k.r.w+'px',height:k.r.h+'px',fontSize:Math.max(11,Math.min(16,k.r.h*.24))+'px'});d.dataset.id=k.id;
    d.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();try{d.setPointerCapture(e.pointerId)}catch(x){}ED.drag={k,px:e.clientX,py:e.clientY,x0:k.r.x,y0:k.r.y,moved:false,el:d}});
    d.addEventListener('pointermove',e=>{const g=ED.drag;if(!g||g.k!==k)return;e.preventDefault();const dx=e.clientX-g.px,dy=e.clientY-g.py;if(Math.hypot(dx,dy)>6)g.moved=true;if(!g.moved)return;
      k.r.x=clamp(g.x0+dx,RAND,innerWidth-RAND-k.r.w);k.r.y=clamp(g.y0+dy,RAND,innerHeight-RAND-k.r.h);g.el.style.left=k.r.x+'px';g.el.style.top=k.r.y+'px'});
    const los=e=>{const g=ED.drag;if(!g||g.k!==k)return;ED.drag=null;
      if(g.moved){if(k.v){const f=frei(k.r,andere(k));if(f)k.r=f;else{k.r.x=g.x0;k.r.y=g.y0}}}ED.sel=k;zeichnen()};
    d.addEventListener('pointerup',los);d.addEventListener('pointercancel',los);ov.appendChild(d)}
  const bar=document.createElement('div');bar.id='layBar';const k=ED.sel;
  bar.innerHTML='<div class="t">'+(k?'<b>'+k.n+'</b> · Größe '+Math.round(k.s*100)+' %'+(k.v?'':' · ausgeblendet'):'Knopf mit dem Finger verschieben · antippen für Größe und Ausblenden')+'</div>'+
    (k?'<div class="r"><button data-a="kl">− Kleiner</button><button data-a="gr">+ Größer</button><button data-a="vis">'+(k.v?'Ausblenden':'Einblenden')+'</button></div>':'')+
    '<div class="r"><button data-a="reset">Auf Start-Layout zurücksetzen</button><button data-a="ab">Abbrechen</button><button data-a="ok" class="ok">Fertig</button></div>';
  for(const ev of ['pointerdown','touchstart'])bar.addEventListener(ev,e=>e.stopPropagation(),{passive:true});
  bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const a=b.dataset.a;
    if(a==='ok')return editorZu(true);if(a==='ab')return editorZu(false);
    if(a==='reset'){const L=layAlle();delete L[klasse()];cfgSet('lay',L);cfgSet('knAus',START_AUS.filter(id=>!KAUF.some(q=>q[0]===id&&q[2]())));anwenden();editorAuf();msg('Start-Layout wiederhergestellt',2);return}
    if(!k)return;
    if(a==='kl'||a==='gr'){const s0=k.s,r0=Object.assign({},k.r),s=clamp(Math.round((k.s+(a==='gr'?.1:-.1))*10)/10,.6,1.6);if(s===k.s)return;
      const cx=k.r.x+k.r.w/2,cy=k.r.y+k.r.h/2;k.s=s;k.r={x:cx-k.w*s/2,y:cy-k.h*s/2,w:k.w*s,h:k.h*s};
      if(k.v){const f=frei(k.r,andere(k));if(f)k.r=f;else{k.s=s0;k.r=r0;msg('Kein Platz für größer',1.6)}}else{k.r.x=clamp(k.r.x,RAND,innerWidth-RAND-k.r.w);k.r.y=clamp(k.r.y,RAND,innerHeight-RAND-k.r.h)}}
    if(a==='vis'){if(k.v)k.v=false;else{const f=frei(k.r,andere(k));if(f){k.r=f;k.v=true}else msg('Kein freier Platz – erst etwas verschieben',2)}}
    zeichnen()});
  ov.appendChild(bar);
  // Leiste nicht über dem gewählten Knopf: dann unten anzeigen
  requestAnimationFrame(()=>{const b=bar.getBoundingClientRect();if(k&&schneidet(b,k.r,0)){bar.style.top='auto';bar.style.bottom='max(8px,env(safe-area-inset-bottom))'}})}
addEventListener('keydown',e=>{if(ED.on&&e.key==='Escape')editorZu(false)});

// ----- Knopf beim Kauf anbieten (Liste 3): Kauft man etwas, dessen Knopf ausgeblendet ist, fragt das Spiel, ob er jetzt dazukommen soll -----
// cfg.knHatte = Knöpfe, deren Ding man schon hatte (dann wird nicht mehr gefragt). Fehlt es (alter Stand), zählt beim ersten Blick alles, was man schon hat.
const KAUF=[['bauBtn','Planen','einen Bauplan',()=>document.body.classList.contains('bauHat')]].map(q=>[q[0],q[1],q[3],q[2]]);
const knOffen=()=>['shopOv','krgOv','bauOv','settings','layEd','wkOv','revOv','mapOv','tlmTree','sleepOv','tlGate'].some(id=>{const e=$(id);return e&&getComputedStyle(e).display!=='none'});
// Kleine Rückfrage oben in der Mitte (Milchglas): frage(titel, text, [[knopf, fn], …]) – der letzte Knopf ist der hervorgehobene. Auch für „Ladung ablegen?“.
function frage(titel,text,knoepfe){let b=$('knFrage');
  if(!b){b=document.createElement('div');b.id='knFrage';document.body.appendChild(b);
    // Schneller Doppeltipp: der zweite Tipp gilt noch dem Knopf darunter und beantwortet die Frage nicht
    b.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;e.stopPropagation();if(e.isTrusted&&e.timeStamp-b._ab<450)return;b.style.display='none';b._zu=e.timeStamp;const fn=(b._fn||[])[+t.dataset.i];b._fn=null;if(fn)try{fn()}catch(x){console.warn('Frage',x)}});
    for(const ev of ['pointerdown','touchstart'])b.addEventListener(ev,e=>e.stopPropagation(),{passive:true})}
  // und nach der Antwort trifft er nicht, was dahinter liegt (Karte)
  b._fn=knoepfe.map(k=>k[1]);b._ab=performance.now();const pc=document.body.classList.contains('pc');
  b.innerHTML='<div class="t">'+titel+'</div>'+(text?'<div class="s">'+text+'</div>':'')+'<div class="r">'+knoepfe.map((k,i)=>'<button data-i="'+i+'"'+(i===knoepfe.length-1?' class="ok"':'')+'>'+(pc?(i===knoepfe.length-1?'Enter · ':'Esc · '):'')+k[0]+'</button>').join('')+'</div>';
  b.style.display='block';try{if(pc&&typeof pcUnlock==='function')pcUnlock(true)}catch(e){}}
for(const ev of ['pointerdown','touchstart','mousedown','click'])addEventListener(ev,e=>{const b=$('knFrage');if(b&&b._zu&&e.isTrusted&&e.timeStamp-b._zu<400&&!b.contains(e.target)){e.stopPropagation();if(e.cancelable)e.preventDefault()}},{capture:true,passive:false});
const frageOffen=()=>{const b=$('knFrage');return !!b&&b.style.display==='block'};
addEventListener('keydown',e=>{if(!frageOffen())return;const b=$('knFrage'),bs=b.querySelectorAll('button');
  if(e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();bs[bs.length-1].click()}else if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();bs[0].click()}},true);
function knFrage(id,name,was){frage('Du hast jetzt '+was+'.','Knopf „'+name+'“ jetzt einblenden?',[['Nein',null],['Einblenden',()=>{knEin(id);msg('Knopf „'+name+'“ eingeblendet – verschieben in Einstellungen → Steuerung',3)}]])}
setInterval(()=>{try{
  if(typeof started==='undefined'||!started||ended||ED.on||knOffen()||frageOffen())return;
  const pc=document.body.classList.contains('pc');
  if(!Array.isArray(cfg.knHatte)){cfgSet('knHatte',KAUF.filter(q=>q[2]()).map(q=>q[0]));return}
  for(const [id,name,hat,was] of KAUF){if(!hat()||cfg.knHatte.includes(id))continue;cfgSet('knHatte',cfg.knHatte.concat(id));
    if(!pc&&!knSichtbar(id)){knFrage(id,name,was);return}}
  // Freie Jagd hat kein Tutorial: neuen Spielern einmal sagen, wo es die übrigen Knöpfe gibt
  if(Array.isArray(cfg.knAus)&&!cfg.knTipp&&!pc&&typeof TLMODUS!=='undefined'&&TLMODUS.modus==='frei'){cfgSet('knTipp',1);msg('Tipp: Weitere Knöpfe (Stock, Schultern …) blendest du unter Einstellungen → Steuerung ein',6)}
}catch(e){}},1000);
(function(){const c=document.createElement('style');c.textContent=`
#knFrage{display:none;position:fixed;left:50%;top:max(118px,calc(env(safe-area-inset-top) + 110px));transform:translateX(-50%);z-index:30;width:min(420px,86vw);padding:12px 14px;border-radius:14px;
  background:rgba(14,15,13,.82);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border:1px solid rgba(255,236,210,.22);color:#fff6ea;font-family:'Barlow Condensed',sans-serif;text-align:center}
#knFrage .t{font-size:20px;font-weight:700}#knFrage .s{font-size:17px;opacity:.85;margin:2px 0 8px}#knFrage .r{display:flex;gap:10px;justify-content:center}
#knFrage .r{flex-wrap:wrap}#knFrage button{min-height:44px;min-width:110px;padding:0 18px;border-radius:22px;border:1px solid rgba(255,236,210,.3);background:rgba(255,246,234,.08);color:inherit;font:600 18px 'Barlow Condensed',sans-serif}
#knFrage button.ok{background:#c8461f;border-color:#c8461f}`;document.head.appendChild(c)})();
// Neuer Spielstand → Start-Layout; geladener Stand ohne diese Felder → kein Start-Layout vom vorigen Konto auf diesem Gerät übernehmen
if(typeof saveApply==='function'){const _a=saveApply;saveApply=function(s){const e=s&&s.einstellungen;if(!e||!Array.isArray(e.knAus)){delete cfg.knAus;delete cfg.knTipp}if(!e||!Array.isArray(e.knHatte))delete cfg.knHatte;return _a.apply(this,arguments)}}
if(typeof saveBegin==='function'){const _b=saveBegin;saveBegin=function(save,from){const r=_b.apply(this,arguments);
  if(!save||from==='neu'){cfgSet('knAus',START_AUS.slice());cfgSet('knHatte',[]);delete cfg.knTipp;const L=layAlle();if(Object.keys(L).length)cfgSet('lay',{});setTimeout(anwenden,0)}return r}}

return {TABS,TAB_ID,SCH,ED,schultern,anschlag,schWechsel,bereit,anschuesseLoeschen,anwenden,editorAuf,editorZu,messen,klasse,touchNah,tabs,KN,START_AUS,KAUF,knAus,knSichtbar,knEin,knFrage,frage,frageOffen};
})();
