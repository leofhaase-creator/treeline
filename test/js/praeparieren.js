'use strict';
// ===================== Präparieren für alle Wildarten – NUR im Testordner =====================
// Hirsche, Damhirsche und Rehböcke präpariert weiter js/hirschtrophaeen.js (SH.trophaeen, Preise dort). Hier kommen die übrigen Wildarten dazu:
// Knopf im Kasten „Trophäe“ der Auswertung, Einträge im eigenen Schlüssel „treeline-praep“ des Testordners (tltest: Insel, tlrevier: Revier). Aufgestellt werden sie in der Jagdlodge.
// PRAEPARATE.alle() liest die präparierten Stücke aus allen drei Modi (Freie Jagd, Story, Revier) – nur lesen, jedes Stück einmal. Einziger globaler Name: PRAEPARATE.
const PRAEPARATE=(()=>{
const KEY='treeline-praep',PREIS={ricke:250,kitz:150,alttier:500,kalb:300,damtier:400,damschmaltier:400,damkalb:300,keiler:800,bache:350,ueberl:250,frischling:150,fuchs:200};
const lies=(pre,k)=>{try{const v=localStorage[pre+k];return v?JSON.parse(v):null}catch(e){return null}},PRE=window.TL_PRAEFIX||'tltest:';   // über die Eigenschaft: ohne das Präfix, das testordner.sh vor getItem setzt
const modus=()=>window.TL_REVIER?'revier':typeof TLMODUS!=='undefined'&&TLMODUS.modus==='story'?'story':'frei';
let eigen=null;const meine=()=>eigen||(eigen=Array.isArray(lies(PRE,KEY))?lies(PRE,KEY):[]);
function machen(a){const p=a&&PREIS[a.kk];if(!p||a.htPrep||a.state!=='down')return false;if(typeof SH==='undefined'||!SH)shopLoad();if(SH.money<p){msg('Zu wenig Geld: Präparieren kostet '+fmtD(p),2.6);return false}
  const L=meine(),mk=typeof MARKE!=='undefined'?MARKE.name(a):'',E=Object.assign({id:'p'+Date.now().toString(36)+L.length,kk:a.kk,n:a.k.name,alter:a.ageLabel,gew:a.kg,tag:typeof SAVE!=='undefined'?SAVE.tag:1,t:Date.now(),modus:modus()},mk?{mk}:{});
  L.push(E);try{localStorage.setItem(KEY,JSON.stringify(L))}catch(e){L.pop();msg('Der Speicher ist voll – nicht präpariert',3);return false}
  a.htPrep=true;earn(-p);shopSave();if(typeof saveSoon==='function')saveSoon('präpariert');msg(a.k.name+' wird präpariert – aufstellen kannst du das Stück in der Jagdlodge (Revier Haasenbrück)',3.4);return true}
// ---------- Knopf in der Auswertung ----------
function kasten(){const lp=$('revLP');if(!lp)return;const r=typeof RL==='function'?RL()[revI]:null,a=r&&r.animal,da=$('prBox');if(!a||a.state!=='down'||!PREIS[a.kk]){if(da)da.remove();return}
  let b=da;if(!b){b=document.createElement('div');b.id='prBox';b.onclick=e=>{if(e.target.closest('button')){e.stopPropagation();if(machen(b._a))kasten()}}}b._a=a;
  const h=$('htBox');if(h){if(b.parentNode!==h)h.appendChild(b)}else if(b.parentNode!==lp)lp.insertBefore(b,$('revSum'));b.className=h?'':'allein';
  b.innerHTML=(h?'':'<div class="htH">Trophäe</div>')+(a.htPrep?'<div class="prOk">✓ präpariert – für die Jagdlodge</div>':'<button class="panel">Präparieren lassen · '+fmtD(PREIS[a.kk])+'</button>')}
if(typeof revPanels==='function'){const _r=revPanels;revPanels=function(){const x=_r.apply(this,arguments);try{kasten()}catch(e){console.warn('Präparieren',e)}return x}}
{const c=document.createElement('style');c.textContent='#prBox.allein{margin-top:10px;padding-top:8px;border-top:1px solid rgba(255,236,210,.18);font-size:15px}#prBox .htH{font-size:13px;opacity:.7;text-transform:uppercase;letter-spacing:.04em}#prBox button{display:block;width:100%;min-height:44px;margin-top:8px;padding:2px 4px;font:600 15px "Barlow Condensed",sans-serif;color:var(--ink);background:#5a3a1c;border-color:#e0a060}#prBox .prOk{margin-top:8px;color:#b8e07a}';document.head.appendChild(c)}
// ---------- Alle Stücke aus allen Modi ----------
function ausStand(s,m,neu){if(!s||typeof s!=='object')return;const a=s.ausruestung;if(a&&Array.isArray(a.trophaeen))for(const T of a.trophaeen)neu(T,m);const p=s.modusAblage;if(p)for(const k in p)if(p[k]&&p[k]!==s&&p[k].ausruestung&&Array.isArray(p[k].ausruestung.trophaeen))for(const T of p[k].ausruestung.trophaeen)neu(T,window.TL_REVIER&&m==='revier'?'revier':k)}
function alle(){const L=[],da=new Set(),neu=(T,m)=>{if(!T||typeof T!=='object'||!T.id)return;const k=T.id+'|'+(T.seed||'');if(da.has(k))return;da.add(k);L.push(Object.assign({},T,{kk:T.kk||'hirsch',modus:T.modus||m,lid:m[0]+'_'+T.id}))};
  if(typeof HT!=='undefined')for(const T of HT.list())neu(T,modus());for(const T of meine())neu(T,T.modus||modus());
  const g=lies('tltest:','treeline-gast');ausStand(g,g&&g.spielmodus==='story'?'story':'frei',neu);const v=lies('tltest:','treeline-modi');if(v)ausStand({modusAblage:v.modusAblage},'frei',neu);ausStand(lies('tlrevier:','treeline-gast'),'revier',neu);
  for(const p of ['tltest:','tlrevier:']){const q=lies(p,KEY);if(Array.isArray(q))for(const T of q)neu(T,T.modus||'frei')}return L}
return {PREIS,machen,kasten,alle,meine,KEY}})();
