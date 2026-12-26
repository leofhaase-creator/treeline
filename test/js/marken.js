'use strict';
// ===================== Sterne und Marken im Fernglas (Sterne-Update 12/2026) =====================
// Sterne: Im Fernglas (nach dem Ansprechen) zeigt die Karte bei männlichem Rothirsch, Damhirsch und Rehbock 1–5 Sterne = geschätztes Potenzial (WB.sterne, wildbestand.js).
//   Nicht für weibliche Stücke, Keiler, Fuchs, Kälber/Kitze. Nur im Fernglas, nicht im Zielfernrohr.
// Markieren: Mit jedem Fernglas außer dem Wärmebild-Fernglas erscheint beim Ansprechen der Knopf „Markieren“ (Laptop: Taste H). Alle Stücke, unbegrenzt viele.
//   Man gibt einen Namen ein (höchstens 24 Zeichen), das Spiel zählt die Nummer hoch. Erkannt wird das Stück über id und seed des Bestandsstücks (wildbestand.js).
//   Im Fernglas steht bei einem markierten Stück nur der Name (keine Nummer, keine Ohrmarke, kein Leuchten, keine Kartenmarke).
//   Wird ein markiertes Stück erlegt, steht der Name in der Auswertung (Titel, Streckenbericht) und an der Trophäe; die Marke bleibt in der Liste.
// Liste: Einstellungen (Zahnrad) → „Meine Marken“: Nummer, Name, Art, zuletzt gesehen (Spieltag, Monat, Jahr, grober Ort), Alter und Sterne damals und beim letzten Scannen.
//   Das Spiel verrät NICHT, ob das Stück noch lebt (nur, ob du es selbst erlegt hast). Umbenennen, Marke löschen (mit Nachfrage).
// Spielstand (ab SAVE_V 11, jetzt 12): marken = {n: nächste Nummer, l: [[id, seed, nr, name, kk, t, m0, s0, erlegt, g], …]} (siehe save.js, saveMarken).
//   t = Monat (JL.abs) · m0 = Alter in Monaten beim Markieren · s0 = Sterne beim Markieren (0 = keine) · erlegt = 0 oder Monat des eigenen Schusses · g = null oder zuletzt gesehen [t, Spieltag, Ort, Alter in Monaten, Sterne, kk]
// BENANNTE STÜCKE (seit Release 20.12.2026 überall: BEN = true): Der Knopf heißt „Benennen“, der Vorschlag ist Tierart + Nummer („Rothirsch 12“), ein eigener Name geht auch.
//   Ein benanntes Stück verschwindet nie aus dem Bestand: nicht beim Monatswechsel, nicht beim Neubefüllen (WB.start), nicht beim Speichern und Laden, nicht wenn das Gebiet geleert wird.
//   Weg ist es nur, wenn du es erlegst, oder wenn es an Altersschwäche stirbt – und das erst über dem Höchstalter der Art plus WB.BENANNT_PLUS (4) Jahre (Rotwild 22, Damwild 20, Rehwild 17, Schwarzwild 16, Fuchs 13).
//   Spielstand (SAVE_V 12): benannt = [[id, code, geburt, staerke, mutter, seed, jungtiere, letzterWurf, nr, name], …] – die ganze Bestandszeile (wie wild.l) + Nummer und Name der Marke;
//   daraus legt MARKE.sichern() ein Stück wieder in den Bestand, falls es dort fehlt (z. B. neuer Bestand).
// Neuer globaler Name: MARKE.
const MARKE=(()=>{
const $=id=>document.getElementById(id);
const M={n:1,l:[]};                       // l: Einträge als Arrays (wie im Spielstand)
const IX={id:0,seed:1,nr:2,name:3,kk:4,t:5,m0:6,s0:7,er:8,g:9};
const key=(id,seed)=>id+':'+seed;
const MAXNAME=24;
const BEN=typeof window!=='undefined';   // Benennen und Schutz (seit Release 20.12.2026 auch im echten Spiel)
const B=new Map();   // Marken-Nummer → Bestandszeile [id, code, geburt, staerke, mutter, seed, jungtiere, letzterWurf] eines lebenden benannten Stücks
const jetzt=()=>typeof JL!=='undefined'?JL.abs():0;
const sternText=n=>n>0?'★'.repeat(n)+'☆'.repeat(5-n):'';
const kkName=kk=>(typeof KINDS!=='undefined'&&KINDS[kk]&&KINDS[kk].name)||kk||'Stück';
// Alter: „3 Jahre 2 Monate“ (volle Monate)
const alt=m=>m<12?m+(m===1?' Monat':' Monate'):Math.floor(m/12)+(m<24?' Jahr':' Jahre')+(m%12?' '+(m%12)+(m%12===1?' Monat':' Monate'):'');
const datum=t=>{const mo=((t%12)+12)%12;return (typeof JL!=='undefined'?JL.MON[mo]:'Monat '+(mo+1))+' · Jahr '+Math.floor(t/12)};
const sauber=t=>String(t==null?'':t).replace(/[\u0000-\u001f\u007f<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,MAXNAME);
const speichern=()=>{try{if(typeof saveSoon==='function')saveSoon('marke')}catch(e){}};
const finden=x=>x?M.l.find(e=>e[IX.id]===x.id&&e[IX.seed]===x.seed)||null:null;
const stueckSterne=(x,t)=>{try{return WB.sterne(x,t)}catch(e){return 0}};
const stueckKK=(x,t)=>{try{return WB.kk(x,t)}catch(e){return ''}};

// ---------- grober Ort: Kanzel in der Nähe, sonst Richtung und Abstand von der Lodge ----------
const RICHT=['nördlich','nordöstlich','östlich','südöstlich','südlich','südwestlich','westlich','nordwestlich'];
function ort(a){try{if(typeof isIsle!=='function'||!isIsle()||typeof ISLE==='undefined'||!a||!a.g)return '';
  const x=a.g.position.x,z=a.g.position.z;let best=null,bd=1e9;
  if(typeof SITZNAME!=='undefined'){const t=SITZNAME.ort(x,z);if(t)return t}   // Testordner: benannte Hochsitze
  for(const k of ISLE.kanz){const d=Math.hypot(x-k.x,z-k.z);if(d<bd){bd=d;best=k}}
  if(best&&bd<130)return bd<45?'bei der '+best.name:'in der Nähe der '+best.name;
  const L=ISLE.lodge,dx=x-L.x,dz=z-L.z,d=Math.hypot(dx,dz);
  if(d<60)return 'bei der Lodge';
  // Norden = +z, Osten = −x (wie der Kompass im Spiel)
  const deg=(Math.atan2(-dx,dz)*180/Math.PI+360)%360;
  return 'ca. '+Math.max(50,Math.round(d/50)*50)+' m '+RICHT[Math.round(deg/45)%8]+' der Lodge'}catch(e){return ''}}

// ---------- Spielstand ----------
function packen(){return M.l.length||M.n>1?{n:M.n,l:M.l.map(e=>e.slice())}:null}
// benannte Stücke (Spielstand-Feld benannt): Zeile aus dem laufenden Bestand auffrischen, sonst die gemerkte behalten
function packenBenannt(){if(!BEN)return null;const out=[];
  for(const e of M.l){const nr=e[IX.nr];if(!B.has(nr))continue;let z=B.get(nr);const x=typeof WB!=='undefined'?WB.stueck(z[0]):null;if(x&&x.seed===z[5]){z=WB.zeileVon(x);B.set(nr,z)}
    out.push(z.concat([nr,e[IX.name]]))}
  return out.length?out:null}
function ladenBenannt(b){B.clear();if(!BEN||!Array.isArray(b))return;
  for(const r of b){if(!Array.isArray(r)||r.length<10)continue;const nr=r[8]|0,e=M.l.find(q=>q[IX.nr]===nr);if(!e||e[IX.er]>0)continue;B.set(nr,r.slice(0,8))}}
// Lebende benannte Stücke wieder in den Bestand legen, falls sie dort fehlen (nach Laden, Neubefüllen). Bekommt ein Stück dabei eine neue id, wird die Marke nachgezogen.
function sichern(){if(!BEN||typeof WB==='undefined')return 0;let n=0;
  for(const e of M.l){const nr=e[IX.nr];if(!B.has(nr))continue;const z=B.get(nr),x=WB.einfuegen(z);if(!x)continue;
    if(x.id!==e[IX.id]){e[IX.id]=x.id;n++}if(x.id!==z[0])B.set(nr,WB.zeileVon(x))}
  return n}
// Schutz vor dem normalen Sterben (WB.monat)
const geschuetzt=x=>BEN&&!!x&&M.l.some(e=>e[IX.id]===x.id&&e[IX.seed]===x.seed&&B.has(e[IX.nr]));
function benannt(a,e){if(BEN&&a&&a.wbI&&typeof WB!=='undefined')B.set(e[IX.nr],WB.zeileVon(a.wbI))}
if(BEN&&typeof WB!=='undefined'){WB.setSchutz(geschuetzt);WB.nach(sichern);
  WB.beiTod(x=>{const e=M.l.find(q=>q[IX.id]===x.id&&q[IX.seed]===x.seed);if(e){B.delete(e[IX.nr]);speichern()}})}   // Altersschwäche: die Marke bleibt in der Liste, der Schutz endet
function laden(o){M.n=1;M.l=[];if(!o||!Array.isArray(o.l))return;
  for(const e of o.l)if(Array.isArray(e)&&e.length>=9)M.l.push(e.slice());
  M.n=Math.max(1,o.n|0,1+M.l.reduce((q,e)=>Math.max(q,e[IX.nr]),0))}
if(typeof saveCollect==='function'){const _c=saveCollect;saveCollect=function(){const s=_c.apply(this,arguments);try{s.marken=packen();if(BEN)s.benannt=packenBenannt()}catch(e){}return s}}
if(typeof saveApply==='function'){const _a=saveApply;saveApply=function(s){try{const m=saveMigrate(JSON.parse(JSON.stringify(s)));laden(m.marken||null);ladenBenannt(m.benannt)}catch(e){console.warn('Marken laden',e);laden(null);B.clear()}   // zuerst die Marken, damit der Bestand (WB.laden → nach) die benannten Stücke kennt
    const r=_a.apply(this,arguments);try{sichern();listeNeu()}catch(e){console.warn('Marken sichern',e)}return r}}
if(typeof saveBegin==='function'){const _b=saveBegin;saveBegin=function(save,from){if(!save){laden(null);B.clear()}return _b.apply(this,arguments)}}

// ---------- Marke setzen / ändern / löschen ----------
function setzen(a,name){const x=a.wbI,t=jetzt(),k=stueckKK(x,t),m=WB.alterM(x,t),s=stueckSterne(x,t);
  const e=[x.id,x.seed,M.n++,name,k,t,m,s,0,[t,typeof SAVE!=='undefined'?SAVE.tag:1,ort(a),m,s,k]];M.l.push(e);benannt(a,e);speichern();return e}
function umbenennen(e,name){e[IX.name]=name;speichern()}
function loeschen(e){const i=M.l.indexOf(e);if(i>=0)M.l.splice(i,1);B.delete(e[IX.nr]);speichern()}
// Beim Ansprechen eines markierten Stücks: „zuletzt gesehen“ auffrischen (nur wenn sich etwas ändert → nicht bei jedem Bild speichern)
const SCAN={a:null,ms:0};
function gesehen(a,e){const now=performance.now();if(SCAN.a===a&&now-SCAN.ms<4000){SCAN.ms=now;return}SCAN.a=a;SCAN.ms=now;
  const x=a.wbI,t=jetzt(),k=stueckKK(x,t),g=[t,typeof SAVE!=='undefined'?SAVE.tag:1,ort(a),WB.alterM(x,t),stueckSterne(x,t),k],alt0=e[IX.g];
  if(alt0&&alt0.length>=6&&g.every((v,i)=>v===alt0[i]))return;e[IX.g]=g;speichern()}
// Erlegt (auch Verenden im Wundbett): Marke merkt es sich, Name kommt in die Auswertung
if(typeof bagIt==='function'){const _b=bagIt;bagIt=function(a){const r=_b.apply(this,arguments);try{const e=a&&a.wbI&&finden(a.wbI);
  if(e){e[IX.er]=jetzt();B.delete(e[IX.nr]);a.markeName=e[IX.name];if(a.rep)a.rep.name=a.k.name+' «'+e[IX.name]+'»';speichern()}}catch(x){console.warn('Marke erlegt',x)}return r}}

// ---------- Oberfläche: Karte im Fernglas ----------
(()=>{const css=document.createElement('style');css.textContent=`
#cMarke{display:none;margin-top:2px;font-size:17px;font-weight:600;font-style:italic;opacity:.95;word-break:break-word}
#cSterne{display:none;margin-top:3px;font-size:19px;letter-spacing:2px;color:#e8c14a;white-space:nowrap}
#cSterne small{margin-left:6px;font-size:12px;letter-spacing:0;font-weight:500;color:#fff6ea;opacity:.7}
#mkBtn{display:none;margin-top:8px;min-height:40px;width:100%;padding:0 14px;border-radius:10px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.1);color:#fff6ea;font:600 17px 'Barlow Condensed',sans-serif;pointer-events:auto;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
#card:not(.show) #mkBtn{pointer-events:none;visibility:hidden}
@media (max-height:520px){#cMarke{font-size:15px}#cSterne{font-size:17px}#mkBtn{min-height:34px;margin-top:5px;font-size:15px}}
#mkDlg{position:fixed;inset:0;z-index:72;display:none;align-items:flex-start;justify-content:center;padding:max(10px,env(safe-area-inset-top)) 12px 12px;background:rgba(8,8,6,.45);color:#fff6ea;font-family:'Barlow Condensed',sans-serif}
#mkDlg .mkBox{margin-top:min(16vh,120px);width:min(380px,94vw);display:flex;flex-direction:column;gap:9px;padding:14px;border-radius:14px;background:rgba(14,15,13,.82);border:1px solid rgba(255,255,255,.24);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
#mkDlg h3{margin:0;font-size:21px;font-weight:600}#mkDlg .info{font-size:15px;opacity:.78;min-height:1.1em}
#mkDlg input{width:100%;box-sizing:border-box;min-height:46px;border-radius:9px;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.4);color:#fff6ea;font:600 19px 'Barlow Condensed',sans-serif;padding:0 11px;-webkit-user-select:text;user-select:text}
#mkDlg .zeile{display:flex;gap:8px}#mkDlg .zeile button{flex:1}
#mkDlg button,#mkOv button.mkB{min-height:44px;padding:0 14px;border-radius:10px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.09);color:#fff6ea;font:600 17px 'Barlow Condensed',sans-serif;cursor:pointer}
#mkDlg button.ok{background:rgba(200,70,31,.78);border-color:rgba(255,160,110,.6)}
#mkDlg .fehl{color:#ff9a7a;font-size:15px;min-height:1.1em}
@media (max-height:520px){#mkDlg .mkBox{margin-top:0;gap:6px;padding:10px 12px}#mkDlg h3{font-size:18px}#mkDlg input{min-height:40px;font-size:17px}#mkDlg button{min-height:38px}}
`;document.head.appendChild(css)})();
function karteBauen(){const c=$('card');if(!c||$('mkBtn'))return;
  const nm=$('cName'),inf=$('cInfo');
  const m=document.createElement('div');m.id='cMarke';nm.insertAdjacentElement('afterend',m);
  const s=document.createElement('div');s.id='cSterne';inf.insertAdjacentElement('afterend',s);
  const b=document.createElement('button');b.id='mkBtn';b.type='button';c.appendChild(b);
  // Antippen darf das Spiel nicht lenken (Blick, Schuss)
  for(const ev of ['pointerdown','touchstart','mousedown'])b.addEventListener(ev,e=>{e.stopPropagation()},{passive:false});
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();dialog(lookA)});
  b.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();if(knopfOk(lookA))dialog(lookA)})}   // Tastatur/Klick ohne Zeiger-Ereignis; dialog() ignoriert den zweiten Aufruf
karteBauen();
// Gilt Fernglas ohne Wärmebild?
const fernglasOk=()=>typeof optKind!=='undefined'&&optKind==='glass'&&!(typeof thermalGlass==='function'&&thermalGlass());
const knopfOk=a=>!!a&&a===lookA&&fernglasOk()&&a.known&&a.wbI&&a.state!=='down'&&!a.removed&&!paused&&!(typeof STUT!=='undefined'&&STUT.on&&a.tutEx);
{const _sc=showCard;showCard=function(a,d){_sc.apply(this,arguments);try{
  const m=$('cMarke'),s=$('cSterne'),b=$('mkBtn');if(!m)return;
  const gl=typeof optKind!=='undefined'&&optKind==='glass',ok=gl&&a&&a.known&&a.wbI;
  // Sterne (jedes Fernglas, nach dem Ansprechen; nicht im Zielfernrohr)
  let n=0;if(ok&&a.state!=='down'){const t=jetzt();if(!a.mkSt||a.mkSt.t!==t)a.mkSt={t,n:stueckSterne(a.wbI,t)};n=a.mkSt.n}
  if(n>0){s.innerHTML=sternText(n)+'<small>geschätzt</small>';s.style.display='block'}else s.style.display='none';
  // Marke: Name im Fernglas (nicht im Wärmebild)
  const e=ok&&fernglasOk()?finden(a.wbI):null;
  if(e){m.textContent='«'+e[IX.name]+'»';m.style.display='block';if(a.state!=='down')gesehen(a,e)}else m.style.display='none';
  const zeigen=knopfOk(a);b.style.display=zeigen?'block':'none';
  if(zeigen)b.textContent=(e?'Umbenennen':BEN?'Benennen':'Markieren')+(document.body.classList.contains('pc')?' (H)':'')}catch(x){console.warn('Marken-Karte',x)}}}

// ---------- Fenster: Name eingeben ----------
let DLG=null;
function dlgBauen(){let d=$('mkDlg');if(d)return d;d=document.createElement('div');d.id='mkDlg';
  d.innerHTML='<div class="mkBox"><h3 id="mkT"></h3><div class="info" id="mkInfo"></div><input id="mkName" type="text" maxlength="'+MAXNAME+'" autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="Name (zum Beispiel „Der Alte“)"><div class="fehl" id="mkFehl"></div><div class="zeile"><button id="mkOk" class="ok" type="button">Markieren</button><button id="mkNo" type="button">Abbrechen</button></div></div>';
  document.body.appendChild(d);
  for(const ev of ['pointerdown','pointerup','touchstart','mousedown','click','keyup'])d.addEventListener(ev,e=>{e.stopPropagation()});
  d.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();dlgOk()}else if(e.key==='Escape'){e.preventDefault();dlgZu(true)}});
  $('mkOk').addEventListener('click',dlgOk);$('mkNo').addEventListener('click',()=>dlgZu(true));
  d.addEventListener('pointerdown',e=>{if(e.target===d)dlgZu(true)});
  return d}
function dlgOffen(){const d=$('mkDlg');return !!d&&d.style.display==='flex'}
// z = Zweck: a = Tier (markieren/umbenennen) oder e = Eintrag der Liste (umbenennen)
function dialog(a,e){const lst=!a;if(!lst&&(!a.wbI||a.state==='down'))return;const x=a&&a.wbI;if(DLG)return;
  const eint=e||finden(x);DLG={a,e:eint,pause:paused,lock:!lst};
  const d=dlgBauen();$('mkT').textContent=eint?(BEN?'Stück umbenennen':'Marke umbenennen'):BEN?'Stück benennen':'Stück markieren';
  $('mkInfo').textContent=lst?kkName(eint[IX.g]&&eint[IX.g][5]||eint[IX.kk])+' · Marke Nr. '+eint[IX.nr]:(()=>{const t=jetzt(),k=stueckKK(x,t),n=stueckSterne(x,t);return kkName(k)+' · '+alt(WB.alterM(x,t))+(n?' · '+sternText(n):'')})();
  $('mkOk').textContent=eint?'Speichern':BEN?'Benennen':'Markieren';$('mkFehl').textContent='';
  const inp=$('mkName');inp.value=eint?eint[IX.name]:BEN&&!lst?vorschlag(x):'';   // Testordner: Vorschlag Tierart + Nummer
  d.style.display='flex';if(!lst){paused=true;try{if(typeof pcUnlock==='function'&&document.pointerLockElement)pcUnlock(true)}catch(x){}}
  try{inp.focus()}catch(x){}setTimeout(()=>{try{inp.focus();inp.select()}catch(x){}},60)}
// Vorschlag: Tierart + nächste Nummer (zum Beispiel „Rothirsch 12“)
function vorschlag(x){const t=jetzt();return sauber(kkName(stueckKK(x,t))+' '+M.n)}
function dlgZu(abbruch){const d=$('mkDlg');if(!d||!DLG)return;const z=DLG;DLG=null;d.style.display='none';try{document.activeElement&&document.activeElement.blur()}catch(x){}
  if(z.lock){paused=z.pause;try{if(typeof pcLock==='function'&&typeof PC!=='undefined'&&PC.on)pcLock()}catch(x){}}
  if(typeof listeNeu==='function')listeNeu()}
function dlgOk(){if(!DLG)return;const name=sauber($('mkName').value);if(!name){$('mkFehl').textContent='Bitte einen Namen eingeben.';return}
  const z=DLG;
  if(z.e){umbenennen(z.e,name);dlgZu();if(z.a)msg('Umbenannt: «'+name+'»',2.2)}
  else{const a=z.a;if(!a||a.state==='down'||!a.wbI){dlgZu();return}setzen(a,name);dlgZu();msg((BEN?'Benannt: «':'Markiert: «')+name+'»',2.4)}}
// Laptop: Taste H (im Fernglas ist die Maus gefangen; H gehört sonst dem Schultern – nur solange der Knopf zu sehen ist, gehört H dem Markieren)
addEventListener('keydown',e=>{if(e.repeat||(e.key!=='h'&&e.key!=='H')||e.ctrlKey||e.metaKey||e.altKey)return;
  if(/input|textarea|select/i.test((e.target&&e.target.tagName)||''))return;
  if(DLG||!knopfOk(lookA))return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();dialog(lookA)},true);
// Esc schließt das Fenster (nicht das Pause-Menü dahinter)
addEventListener('keydown',e=>{if(e.key==='Escape'&&dlgOffen()){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();dlgZu(true)}},true);

// ---------- Liste „Meine Marken“ ----------
(()=>{const css=document.createElement('style');css.textContent=`
#mkOv{z-index:70;display:none;align-items:center;justify-content:center;padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 10px max(12px,env(safe-area-inset-left));background:rgba(8,8,6,.62);color:#fff6ea;font-family:'Barlow Condensed',sans-serif;text-align:left}
#mkOv .mkP{width:min(780px,100%);max-height:100%;display:flex;flex-direction:column;border-radius:14px;background:rgba(14,15,13,.82);border:1px solid rgba(255,255,255,.22);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);overflow:hidden}
#mkOv .mkK{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid rgba(255,255,255,.14)}
#mkOv .mkK h2{margin:0;flex:1;font-size:25px;font-weight:600;text-align:left;opacity:1}#mkOv .mkK small{opacity:.7;font-size:15px;margin:0}
#mkOv .mkL{overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:8px 10px 10px;display:flex;flex-direction:column;gap:8px}
#mkOv .mkR{display:flex;gap:10px;align-items:flex-start;padding:9px 11px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)}
#mkOv .mkR .nr{flex:0 0 auto;min-width:48px;font-size:28px;font-weight:700;line-height:1;color:#e8c14a;text-align:center;padding-top:2px}#mkOv .mkR .nr small{display:block;font-size:11px;font-weight:500;color:#fff6ea;opacity:.6;margin:2px 0 0}
#mkOv .mkR .tx{flex:1;min-width:0;font-size:15px;line-height:1.28}#mkOv .mkR .tx b{font-size:20px;font-weight:600;word-break:break-word}#mkOv .mkR .tx .art{opacity:.85}
#mkOv .mkR .tx .n{opacity:.9}#mkOv .mkR .tx .n>span:first-child{opacity:.62}#mkOv .mkR .tx .er{margin-top:3px;color:#b8e07a;font-weight:600}
#mkOv .mkR .st{color:#e8c14a;letter-spacing:1px}
#mkOv .mkR .bt{flex:0 0 auto;display:flex;flex-direction:column;gap:6px;width:112px}
#mkOv button.mkB{min-height:40px;padding:0 10px;font-size:16px}#mkOv button.mkB.rot{background:rgba(200,70,31,.7);border-color:rgba(255,160,110,.6)}
#mkOv .mkR .fr{flex:1;font-size:16px;line-height:1.25}
#mkOv .mkLeer{padding:22px 14px;text-align:center;opacity:.8;font-size:17px;line-height:1.35}
#stMarken .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
@media (max-height:520px){#mkOv{padding-top:6px;padding-bottom:6px}#mkOv .mkK{padding:6px 12px}#mkOv .mkK h2{font-size:21px}#mkOv .mkR{padding:7px 9px;gap:8px}#mkOv .mkR .tx{font-size:14px}#mkOv .mkR .tx b{font-size:18px}#mkOv .mkR .nr{font-size:24px;min-width:42px}#mkOv .mkR .bt{width:100px;gap:5px}#mkOv button.mkB{min-height:36px;font-size:15px}}
`;document.head.appendChild(css)})();
let loeschFrage=null;   // Nummer der Marke, bei der gerade „wirklich löschen?“ steht
function zeile(e){const g=e[IX.g],d=document.createElement('div');d.className='mkR';
  const nr=document.createElement('div');nr.className='nr';nr.textContent=e[IX.nr];const nrs=document.createElement('small');nrs.textContent='Nr.';nr.appendChild(nrs);d.appendChild(nr);
  const tx=document.createElement('div');tx.className='tx';
  const b=document.createElement('b');b.textContent=e[IX.name]||'(ohne Name)';tx.appendChild(b);
  const art=document.createElement('div');art.className='art';const kkL=g&&g[5]||e[IX.kk];art.textContent=kkName(kkL)+(g&&g[5]&&e[IX.kk]&&g[5]!==e[IX.kk]?' (markiert als '+kkName(e[IX.kk])+')':'');tx.appendChild(art);
  const zeilen=[];   // [Bezeichnung, Text, Sterne]
  if(g)zeilen.push(['Zuletzt gesehen',datum(g[0])+' (Spieltag '+g[1]+')'+(g[2]?' · '+g[2]:''),0]);
  zeilen.push(['Beim Markieren',alt(e[IX.m0])+' · '+datum(e[IX.t]),e[IX.s0]]);
  if(g)zeilen.push(['Beim letzten Scannen',alt(g[3]),g[4]]);
  for(const [k,v,st] of zeilen){const n=document.createElement('div');n.className='n';const sp=document.createElement('span');sp.textContent=k+': ';n.appendChild(sp);
    n.appendChild(document.createTextNode(v));if(st>0){const q=document.createElement('span');q.className='st';q.textContent=' · '+sternText(st);n.appendChild(q)}tx.appendChild(n)}
  if(e[IX.er]){const n=document.createElement('div');n.className='er';n.textContent='Von dir erlegt: '+datum(e[IX.er]);tx.appendChild(n)}
  d.appendChild(tx);
  const bt=document.createElement('div');bt.className='bt';
  if(loeschFrage===e[IX.nr]){tx.style.display='none';const f=document.createElement('div');f.className='fr';f.textContent='Marke Nr. '+e[IX.nr]+' «'+e[IX.name]+'» wirklich löschen?';d.appendChild(f);
    const ja=document.createElement('button');ja.className='mkB rot';ja.type='button';ja.textContent='Ja, löschen';ja.addEventListener('click',()=>{loeschFrage=null;loeschen(e);listeNeu()});
    const nein=document.createElement('button');nein.className='mkB';nein.type='button';nein.textContent='Abbrechen';nein.addEventListener('click',()=>{loeschFrage=null;listeNeu()});bt.append(ja,nein)}
  else{const um=document.createElement('button');um.className='mkB';um.type='button';um.textContent='Umbenennen';um.addEventListener('click',()=>dialog(null,e));
    const lo=document.createElement('button');lo.className='mkB';lo.type='button';lo.textContent='Löschen';lo.addEventListener('click',()=>{loeschFrage=e[IX.nr];listeNeu()});bt.append(um,lo)}
  d.appendChild(bt);return d}
function listeNeu(){const ov=$('mkOv'),n=M.l.length;
  const bt=$('mkOeffnen');if(bt)bt.textContent='Meine Marken'+(n?' ('+n+')':'');
  if(!ov||ov.style.display!=='flex')return;
  $('mkZahl').textContent=n?n+(n===1?' Marke':' Marken'):'';
  const L=$('mkL');L.textContent='';
  if(!n){const l=document.createElement('div');l.className='mkLeer';l.innerHTML='Noch keine Marken.<br>Sprich im Fernglas ein Stück an und tippe auf „Markieren“ (Laptop: Taste H).';L.appendChild(l);return}
  for(const e of M.l.slice().sort((p,q)=>p[IX.nr]-q[IX.nr]))L.appendChild(zeile(e))}
function ovBauen(){let ov=$('mkOv');if(ov)return ov;ov=document.createElement('div');ov.id='mkOv';ov.className='ov';
  ov.innerHTML='<div class="mkP"><div class="mkK"><h2>Meine Marken</h2><small id="mkZahl"></small><button class="mkB" id="mkZu" type="button">Zurück</button></div><div class="mkL" id="mkL"></div></div>';
  document.body.appendChild(ov);
  for(const ev of ['pointerdown','touchstart','mousedown','click'])ov.addEventListener(ev,e=>{e.stopPropagation()});
  $('mkZu').addEventListener('click',listeZu);return ov}
function listeAuf(){const ov=ovBauen();loeschFrage=null;ov.style.display='flex';listeNeu()}
function listeZu(){const ov=$('mkOv');if(ov)ov.style.display='none';loeschFrage=null}
// Esc: erst Fenster, dann Liste (nicht gleich die Einstellungen)
addEventListener('keydown',e=>{if(e.key==='Escape'&&!dlgOffen()&&$('mkOv')&&$('mkOv').style.display==='flex'){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();listeZu()}},true);
// Eintrag in den Einstellungen (Reiter „Spiel“)
(()=>{const sp=document.querySelector('#settings .sp');if(!sp||$('stMarken'))return;
  const d=document.createElement('div');d.id='stMarken';d.className='stBox';d.dataset.tab='spiel';
  d.innerHTML='<h3>Marken</h3><div class="row"><button class="sec" id="mkOeffnen" type="button">Meine Marken</button></div><div class="note">Stücke, die du im Fernglas markiert hast: Name, Alter, Sterne und wo du sie zuletzt gesehen hast.</div>';
  sp.insertBefore(d,$('sFoot'));
  $('mkOeffnen').addEventListener('click',e=>{e.stopPropagation();listeAuf()});listeNeu()})();

return {
  get n(){return M.n},get anzahl(){return M.l.length},
  // Marke eines Bestandsstücks (id + seed) als Objekt, sonst null
  finden(x){const e=finden(x);return e?{id:e[0],seed:e[1],nr:e[2],name:e[3],kk:e[4],t:e[5],m0:e[6],s0:e[7],erlegt:e[8],g:e[9]}:null},
  alle(){return M.l.map(e=>({id:e[0],seed:e[1],nr:e[2],name:e[3],kk:e[4],t:e[5],m0:e[6],s0:e[7],erlegt:e[8],g:e[9]}))},
  name:a=>{const e=a&&a.wbI&&finden(a.wbI);return e?e[IX.name]:''},
  titel:a=>{const e=a&&a.wbI&&finden(a.wbI);return e?' «'+e[IX.name]+'»':''},
  dialog,liste:listeAuf,listeZu,packen,laden,ort,sterneText:sternText,
  benennen:BEN,sichern,packenBenannt,ladenBenannt,geschuetzt,vorschlag,
  geschuetztIds:()=>M.l.filter(e=>B.has(e[IX.nr])).map(e=>({id:e[IX.id],seed:e[IX.seed],nr:e[IX.nr],name:e[IX.name]})),
  _M:M}
})();
