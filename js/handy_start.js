'use strict';
// ===================== Handy: Start (klein, immer geladen) =====================
// Ein globaler Name: HANDY. Die Apps, das 3D-Gerät und das Aussehen (js/handy/) werden erst beim ersten Öffnen geladen.
// Solange das Handy zu ist, kostet es nichts. Spielstand-Feld: handy (Meldungen, Nachrichten, Anrufe, Aufgaben).
const HANDY=(()=>{
const H={geladen:false,daten:null};
const leer=()=>({meldungen:[],nacht:'auto',nr:1,nachrichten:[],anrufe:[],geschafft:{},mon:null});
const S=Object.assign(leer(),{});H.daten=S;
function setzen(o){for(const k in S)delete S[k];Object.assign(S,leer(),o&&typeof o==='object'?JSON.parse(JSON.stringify(o)):{});
  if(!Array.isArray(S.meldungen))S.meldungen=[];if(!Array.isArray(S.nachrichten))S.nachrichten=[];if(!Array.isArray(S.anrufe))S.anrufe=[];if(!S.geschafft||typeof S.geschafft!=='object')S.geschafft={};
  S.meldungen=S.meldungen.filter(m=>m&&m.zeit).slice(-30);S.nachrichten=S.nachrichten.filter(m=>m&&m.zeit).slice(-30);S.anrufe=S.anrufe.filter(a=>a&&a.zeit).slice(-20);
  if(H.neuLaden)H.neuLaden()}
H.sichern=()=>{if(typeof saveSoon==='function'&&typeof SAVE!=='undefined'&&SAVE.gateDone)saveSoon('handy')};
// ---------- Meldungen: gehen auch ein, wenn das Handy nie offen war ----------
H.meldung=function(text,app,ziel){const m={id:S.nr++,text:String(text),app:app||'',ziel:ziel||null,zeit:{mon:JL.abs(),min:Math.floor(TD.min)},neu:true};S.meldungen.push(m);if(S.meldungen.length>30)S.meldungen.shift();H.sichern();
  if(H.gemeldet)H.gemeldet(m);else if(typeof msg==='function')msg('📱 '+m.text,4.5);return m.id};
H.nachricht=function(von,name,text){S.nachrichten.push({id:S.nr++,von,text,zeit:{mon:JL.abs(),min:Math.floor(TD.min)},neu:true});if(S.nachrichten.length>30)S.nachrichten.shift();H.meldung(name+': '+text,'telefon',{sms:S.nachrichten[S.nachrichten.length-1].id})};
// ---------- Nachladen beim ersten Öffnen ----------
const DATEIEN=['zeichen','quellen','handy','geraet','karte','app_info','app_feld','app_foto'];
let ladend=null;
const basis=()=>(typeof window!=='undefined'&&window.TL_BASIS)||'';
function skript(src){return new Promise((ja,nein)=>{const s=document.createElement('script');s.src=src;s.async=false;s.onload=ja;s.onerror=()=>nein(new Error(src));document.body.appendChild(s)})}
H.laden=function(){return ladend||(ladend=(async()=>{
  const c=document.createElement('link');c.rel='stylesheet';c.href=basis()+'js/handy/handy.css';document.head.appendChild(c);
  await new Promise(ja=>{c.onload=ja;c.onerror=ja});
  for(const n of DATEIEN)await skript(basis()+'js/handy/'+n+'.js');
  await H.init({renderer,scene,camera:cam});H.geladen=true;return H})().catch(e=>{ladend=null;console.warn('Handy',e);msg('Das Handy ließ sich nicht laden – bitte noch einmal',3);throw e}))};
H.offen=()=>!!(H.ui&&H.ui.offen);
H.gross_=()=>!!(H.ui&&H.ui.offen&&H.ui.gross);
H.umschalten=function(){if(!started||ended||revOpen||(paused&&!(H.geladen&&H.gross_())))return;if(!H.geladen){msg('Handy …',1.5);H.laden().then(()=>H.umschalten(),()=>{});return}H.wechsel()};
// ---------- Ins Spiel eingehängt ----------
// Zeichnen nach der Welt (die Schleife ruft sich über den Namen auf, so greift die Hülle)
let vorher=performance.now();
{const _l=loop;loop=function(){const r=_l.apply(this,arguments);if(H.aktiv){const t=performance.now(),dt=Math.min(.05,(t-vorher)/1000);vorher=t;try{H.takt(dt);H.zeichnen()}catch(e){if(!H.fehler)console.error('Handy',H.fehler=e)}}else vorher=performance.now();return r}}
// Mit dem Handy in der Hand ist die Waffe weg und es fällt kein Schuss
{const _v=updateViewmodel;updateViewmodel=function(){const r=_v.apply(this,arguments);if(H.aktiv)rifle.visible=false;return r}}
{const _f=fire;fire=function(){if(H.aktiv)return;return _f.apply(this,arguments)}}
// Gerät in der Hand antippen: wieder groß
addEventListener('pointerdown',e=>{if(H.geladen&&H.aktiv&&e.target&&e.target.tagName==='CANVAS'&&H.tippe(e.clientX,e.clientY)){e.preventDefault();e.stopImmediatePropagation()}},true);
// Offen (groß): Spieltasten ruhen; I und Esc schließen bzw. gehen zurück
addEventListener('keydown',e=>{if(!H.gross_()||e.ctrlKey||e.metaKey||e.altKey)return;if(/input|textarea|select/i.test(e.target.tagName||''))return;
  if(H.ui&&H.ui.app==='kamera'&&/^(Key[WASD]|Shift(Left|Right)|Arrow(Up|Down|Left|Right))$/.test(e.code))return;   // in der Kamera läuft und fährt man weiter
  if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();H.esc_taste()}else if(e.code==='KeyI'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)H.umschalten()}
  else{if(e.code==='Space'){e.preventDefault();H.leertaste&&H.leertaste(e)}e.stopImmediatePropagation()}},true);
// ---------- Monatswechsel: Förster und Bauer melden sich mit dem, was wirklich los ist ----------
function monatsPost(){const m=JL.abs();if(S.mon===m)return;const erst=S.mon==null;S.mon=m;if(erst)return H.sichern();
  const frei=JZ.jetztFrei(JL.monat);H.nachricht('foerster','Förster Brandt','Neuer Monat. Jagdzeit haben: '+(frei.length?frei.join('; '):'keine Arten')+'.')}
let t=0;{const _u=updateAnimals;updateAnimals=function(dt){const r=_u.apply(this,arguments);if((t-=dt)<0&&started&&isIsle()&&SAVE.gateDone){t=2;try{monatsPost()}catch(e){console.warn('Handy',e)}}return r}}
// ---------- Speichern und Laden ----------
{const _c=saveCollect;saveCollect=function(){const s=_c.apply(this,arguments);s.handy=JSON.parse(JSON.stringify(S));return s}}
{const _a=saveApply;saveApply=function(){const r=_a.apply(this,arguments);try{setzen(SAVE.base&&SAVE.base.handy)}catch(e){console.warn('Handy laden',e)}return r}}
{const _b=saveBegin;saveBegin=function(save){const r=_b.apply(this,arguments);if(!save)setzen(null);return r}}
return H;
})();
