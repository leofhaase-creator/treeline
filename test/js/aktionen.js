'use strict';
// ===================== Liste 3 (12.12.2026): Knöpfe nebeneinander und „Ladung ablegen?“ =====================
// 1) Einsteigen · Wild abladen · Schlachthaus betreten: Gibt es an einer Stelle mehrere davon, stehen sie nebeneinander
//    (1 Knopf in der Mitte, 2 links/rechts, 3 in einer Reihe) – vorher gewann nur einer. PC: E = linker Knopf, 1/2/3 = Knopf wählen.
// 2) „Ladung ablegen?“: beim Aussteigen neben einem passenden Ziel (Wildkammer, Baustelle, Holz-Palette, Kirrung/Futterstelle)
//    und wenn Wild nicht aufs Fahrzeug passt, weil Holz oder Futter darauf liegt. (Holz ↔ Futter fragen bauen.js/kirrung.js selbst.)
// Keine neuen globalen Namen (alles in dieser Klammer). Neue IDs: aktReihe; Körper-Klasse aktReihe.
(function(){
const $=id=>document.getElementById(id);
const frage=(...a)=>{if(typeof STEU!=='undefined'&&STEU.frage)STEU.frage(...a)};
const pcModus=()=>document.body.classList.contains('pc');

// ---------------------------------------------------------------- 1) Knöpfe nebeneinander ----------------------------------------------------------------
const REIHE_K=['veh_quad','wk_unload','wk_in','rv'];
function kandidaten(){const L=[];
  if(typeof isIsle!=='function'||!isIsle()||!started||ended||paused||!PL.onFoot||LODGE.in||optKind==='scope'||optKind==='glass'||typeof FZ==='undefined'||FZ.driving||!ISLE.lodge)return L;
  if(typeof KIRRUNG!=='undefined'&&KIRRUNG.carry)return L;
  const f=fzCur();if(f&&f.ready&&f.owned&&fzDist(f,PL.x,PL.z)<=(f.id==='quad'?3.2:2.7))L.push({k:'veh_quad',fz:f.id,label:f.t.ein+(FZ.list.filter(o=>o.owned).length>1&&f.id!=='quad'?' ('+f.t.name+')':'')});
  if(typeof wkDoorW==='function'&&typeof WK!=='undefined'&&!WK.in){const d=wkDoorW();if(Math.hypot(d.x-PL.x,d.z-PL.z)<=3.4){
    const uf=wkUnloadFz(d.x,d.z,14),aq=uf?wkAufQ(uf.id):[];if(uf&&aq.length)L.push({k:'wk_unload',fz:uf.id,label:'Wild abladen ('+aq.length+(aq.length>1?' Stücke)':' Stück)')});
    L.push({k:'wk_in',label:WK.carry?WK.carry.name+' ins Schlachthaus bringen':'Schlachthaus betreten'})}}
  if(window.REVIER_AKT)L.unshift(...window.REVIER_AKT());   // Anschluss Testordner-Revier (Metzger, Baustoffhandel, eigenes Schlachthaus)
  return L}
let REIHE=[];
function reiheZeigen(L){let r=$('aktReihe');
  if(!L.length){if(r&&r.style.display!=='none')r.style.display='none';document.body.classList.remove('aktReihe');REIHE=[];return}
  if(!r){r=document.createElement('div');r.id='aktReihe';document.body.appendChild(r);
    r.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();waehle(+b.dataset.i)});
    for(const ev of ['pointerdown','touchstart'])r.addEventListener(ev,e=>e.stopPropagation(),{passive:true})}
  const key=L.map(t=>t.k+':'+t.label).join('|')+(pcModus()?'|pc':'');
  if(r.dataset.key!==key){r.dataset.key=key;r.innerHTML=L.map((t,i)=>'<button class="btn" data-i="'+i+'">'+(pcModus()?'<i>'+(i===0?'E':i+1)+'</i>':'')+t.label+'</button>').join('')}
  // Mitte der Reihe = Platz des Aktions-Knopfs (auch wenn man ihn in der Steuerung verschoben hat)
  r.style.display='flex';document.body.classList.add('aktReihe');REIHE=L;
  const now=performance.now(),pk=key+'|'+innerWidth+'x'+innerHeight;
  if(r._pk!==pk||now-(r._pt||0)>1000){r._pk=pk;r._pt=now;const m=typeof STEU!=='undefined'&&STEU.messen?STEU.messen('act'):null;
    if(m){r.style.left=(m.x+m.w/2)+'px';r.style.top=(m.y+m.h/2-r.offsetHeight/2)+'px';r.style.bottom='auto';
      // liegt die Reihe auf anderen Knöpfen (Handy), weicht sie nach links aus
      const R=e=>e.getBoundingClientRect(),rr=R(r),andere=(typeof STEU!=='undefined'&&STEU.KN?STEU.KN.map(k=>k[0]):[]).concat('gearBtn').filter(id=>id!=='act'&&id!=='harvest').map($)
        .filter(e=>e&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden').map(R);
      let dx=0;for(let i=0;i<120;i++){const l=rr.left+dx,rt=rr.right+dx;if(!andere.some(o=>l<o.right+4&&o.left-4<rt&&rr.top<o.bottom&&o.top<rr.bottom))break;dx-=8;if(l-8<4){dx=0;break}}
      if(dx)r.style.left=(m.x+m.w/2+dx)+'px'}}}
function waehle(i){const t=REIHE[i];if(!t)return;actTarget=t;doAct()}
{const _ui=updateInteract;updateInteract=function(){const r=_ui.apply(this,arguments);
  try{const L=kandidaten();if(L.length>=2&&(!actTarget||REIHE_K.includes(actTarget.k)||L[0].k==='rv')){actTarget=L[0];reiheZeigen(L)}else reiheZeigen([])}catch(e){reiheZeigen([])}
  return r}}
// PC: E = erster Knopf der Reihe, 1/2/3 = Knopf wählen
addEventListener('keydown',e=>{if(!REIHE.length||e.repeat||/input|textarea|select/i.test((e.target&&e.target.tagName)||''))return;if(typeof STEU!=='undefined'&&STEU.frageOffen&&STEU.frageOffen())return;
  const k=(e.key||'').toLowerCase(),i=k==='e'?0:['1','2','3'].indexOf(k);if(i<0||!REIHE[i])return;e.preventDefault();e.stopImmediatePropagation();waehle(i)},true);
(function(){const c=document.createElement('style');c.textContent=`
#aktReihe{display:none;position:fixed;left:50%;bottom:76px;transform:translateX(-50%);z-index:5;gap:12px;align-items:center;justify-content:center;flex-wrap:nowrap;pointer-events:auto}
#aktReihe button{position:static;display:grid;place-items:center;grid-auto-flow:column;gap:6px;width:auto;height:52px;border-radius:26px;padding:0 22px;white-space:nowrap;font-size:19px;
  background:radial-gradient(circle at 40% 35%,#8a6a3a,#4d3a1c);transform:none}
#aktReihe button i{font-style:normal;font-size:14px;opacity:.75;border:1px solid rgba(255,236,210,.45);border-radius:6px;padding:0 5px}
body.aktReihe #act{display:none!important}
body.optic #aktReihe,body.drive #aktReihe,body.inLodge #aktReihe,body.wkov #aktReihe{display:none!important}
@media (max-height:520px){#aktReihe{gap:8px}#aktReihe button{height:44px;padding:0 14px;font-size:16px}}`;document.head.appendChild(c)})();

// ---------------------------------------------------------------- 2) „Ladung ablegen?“ ----------------------------------------------------------------
// Beim Aussteigen: passendes Ziel in der Nähe → fragen
function ladungZiel(f){
  const wild=typeof wkAufQ==='function'?wkAufQ(f.id):[],holz=typeof BAU!=='undefined'?BAU.ladung(f.id):0,futter=typeof KIRRUNG!=='undefined'&&KIRRUNG.fzFutter?KIRRUNG.fzFutter(f.id):[];
  if(wild.length&&typeof wkDoorW==='function'){const d=wkDoorW();if(fzDist(f,d.x,d.z)<14)return {titel:'Ladung ablegen?',text:wild.length+(wild.length>1?' Stücke':' Stück')+' Wild '+f.t.auf.replace(/^auf(s| den)/,'auf dem')+' – ins Schlachthaus an die Haken hängen?',
    ja:'Wild abladen',fn:()=>wkUnloadQuad(f.id)}}
  if(holz){const o=BAU.baustelleBei(f);if(o){const T=BAU.TYP[o.typ];return {titel:'Ladung ablegen?',text:holz+' Holz geladen – an der Baustelle „'+T.name+'“ verbauen (Holz '+o.holz+'/'+T.holz+')?',ja:'Holz verbauen',fn:()=>BAU.verbauen(o,f)}}
    const p=BAU.palW();if(fzDist(f,p.x,p.z)<9)return {titel:'Ladung ablegen?',text:holz+' Holz geladen – zurück auf die Holz-Palette?',ja:'Holz abladen',fn:()=>BAU.abladen(f)}}
  if(futter.length&&KIRRUNG.stelleNah){const n=KIRRUNG.stelleNah(f.x,f.z,14);if(n&&KIRRUNG.fzPasst(f.id,n.st)>0){const name=n.st?n.st.name:'Kirrung';
    return {titel:'Ladung ablegen?',text:'Futter geladen – in „'+name+'“ einfüllen?',ja:'Futter einfüllen',fn:()=>{KIRRUNG.fzEinfuellen(n.st)}}}}
  return null}
if(typeof vehDismount==='function'){const _d=vehDismount;vehDismount=function(){const f=FZ.driving;const r=_d.apply(this,arguments);
  try{if(f&&!FZ.driving&&isIsle()&&!LODGE.in){const z=ladungZiel(f);if(z)setTimeout(()=>{if(!FZ.driving&&PL.onFoot)frage(z.titel,z.text,[['Nein',null],[z.ja,z.fn]])},350)}}catch(e){console.warn('Ladung',e)}
  return r}}
// Wild passt nicht aufs Fahrzeug, weil Holz oder Futter darauf liegt → fragen, ob es hier abgelegt werden soll
if(typeof wkPickup==='function'){const _p=wkPickup;wkPickup=function(a,how){try{
  const it0=a&&a.wkItem,kk=it0?it0.kk:a&&a.kk,h=how||(wkSmall(kk)?'trag':'quad');
  if(h==='quad'&&!wkQuadFit(kk)){const f=wkFz(),holz=typeof BAU!=='undefined'?BAU.ladung(f.id):0,fut=typeof KIRRUNG!=='undefined'&&KIRRUNG.fzFutter?KIRRUNG.fzFutter(f.id):[];
    if(holz){frage('Ladung ablegen?',f.t.der+' hat Holz geladen ('+holz+'). Wild geht erst, wenn es abgeladen ist.',[['Nein',null],['Holz abladen, Wild laden',()=>{BAU.abladen(f);if(!BAU.holzAuf(f.id))_p.call(this,a,how)}]]);return}
    if(fut.length&&f.id!=='quad'){frage('Ladung ablegen?',f.t.der+' ist voll mit Futter ('+fut.length+').',[['Nein',null],['Futter ablegen, Wild laden',()=>{KIRRUNG.fzAblegen(f);_p.call(this,a,how)}]]);return}}
  }catch(e){}return _p.apply(this,arguments)}}
})();
