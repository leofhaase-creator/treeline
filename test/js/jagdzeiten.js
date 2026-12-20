'use strict';
// ===================== Jagdzeiten (Jahreszeiten 12/2026, Schleswig-Holstein, auf ganze Monate gerundet) =====================
// Rotwild: Kälber, Hirsche, Alttiere Aug–Jan · Schmalspießer Mai–Jan · Schmaltiere Mai und Aug–Jan
// Damwild: Kälber, Hirsche, Alttiere Sep–Jan · Schmalspießer Mai–Jan · Schmaltiere Mai und Sep–Jan
// Rehwild: Böcke Mai–Jan · Schmalrehe Mai und Sep–Jan · Ricken und Kitze Sep–Jan
// Schwarzwild ganzjährig (führende Bachen bleiben geschont) · Fuchs ganzjährig
// Außerhalb der Jagdzeit erlegt = Fehlabschuss (gleiche Strafe wie beim führenden Muttertier, wildgruppen.js), Grund „Schonzeit“ in der Auswertung.
// Gilt auf der Insel (dort läuft der Kalender), nicht in der Jagdschein-Prüfung.
// Einstellungen: Reiter „Jagdzeiten“ – Tabelle 12 Monate × Wildklassen, aktueller Monat hervorgehoben, „Jetzt frei: …“, darunter grob der Bestand.
// Neuer globaler Name: JZ.
const JZ=(()=>{
const sp=(a,b)=>{const L=[];for(let m=a;;m=m%12+1){L.push(m);if(m===b)break}return L};
const AJ=sp(8,1),SJ=sp(9,1),MJ=sp(5,1),ALLE=sp(1,12);
const TAB=[
  {art:'Rotwild',rows:[['r_hirsch','Hirsche',AJ],['r_spiess','Schmalspießer',MJ],['r_alt','Alttiere',AJ],['r_schmal','Schmaltiere',[5,...AJ]],['r_kalb','Kälber',AJ]]},
  {art:'Damwild',rows:[['d_hirsch','Hirsche',SJ],['d_spiess','Schmalspießer',MJ],['d_alt','Alttiere',SJ],['d_schmal','Schmaltiere',[5,...SJ]],['d_kalb','Kälber',SJ]]},
  {art:'Rehwild',rows:[['h_bock','Böcke',MJ],['h_schmal','Schmalrehe',[5,...SJ]],['h_ricke','Ricken',SJ],['h_kitz','Kitze',SJ]]},
  {art:'Schwarzwild',rows:[['s','alle Klassen¹',ALLE]]},
  {art:'Fuchs',rows:[['f','Fuchs',ALLE]]}];
const ZEILE={};for(const T of TAB)for(const r of T.rows)ZEILE[r[0]]={k:r[0],n:r[1],art:T.art,m:r[2]};
const MK=['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
// Spießer (einjähriger Hirsch): nach dem Bestand, sonst nach der Geweih-Stufe
function spiesser(a){if(a.wbI&&typeof WB!=='undefined')return WB.jg(a.wbI)<=1;if(a.kk==='hirsch')return !!(a.ht&&a.ht.st===0);return !!(a.dam&&a.dam.tier===0)}
const KL={alttier:'r_alt',schmaltier:'r_schmal',kalb:'r_kalb',damtier:'d_alt',damschmaltier:'d_schmal',damkalb:'d_kalb',rehbock:'h_bock',schmalreh:'h_schmal',ricke:'h_ricke',kitz:'h_kitz',
  keiler:'s',bache:'s',ueberl:'s',frischling:'s',fuchs:'f'};
function klasse(a){const kk=a.kk;if(kk==='hirsch')return spiesser(a)?'r_spiess':'r_hirsch';if(kk==='damhirsch')return spiesser(a)?'d_spiess':'d_hirsch';return KL[kk]||null}
const offen=(k,mo)=>{const Z=ZEILE[k];return !Z||Z.m.includes(mo)};
function zeitText(m){const L=m.slice().sort((a,b)=>a-b);if(L.length===12)return 'ganzjährig';
  // zusammenhängende Spannen (über den Jahreswechsel)
  const set=new Set(m),st=[];for(const x of m){const v=(x+10)%12+1;if(!set.has(v))st.push(x)}
  return st.map(s=>{let e=s;while(set.has(e%12+1)&&e%12+1!==s)e=e%12+1;return s===e?MK[s-1]:MK[s-1]+'–'+MK[e-1]}).join(' und ')}
const aktiv=()=>typeof tdOn==='function'&&tdOn()&&!(typeof STUT!=='undefined'&&STUT.on);
// Grund, wenn das Stück gerade Schonzeit hat (sonst '')
function schon(a){if(!a||!aktiv())return '';const k=klasse(a);if(!k||offen(k,JL.monat))return '';const Z=ZEILE[k];
  return 'Schonzeit – '+Z.n+' ('+Z.art+') nur '+zeitText(Z.m)}
function jetztFrei(mo){mo=mo||JL.monat;const out=[];for(const T of TAB){const f=T.rows.filter(r=>r[2].includes(mo));if(!f.length)continue;
  out.push(f.length===T.rows.length?T.art:T.art+' ('+f.map(r=>r[1].replace('¹','')).join(', ')+')')}return out}

// ---------- Einstellungen: Reiter „Jagdzeiten“ ----------
function css(){if(document.getElementById('jzCss'))return;const c=document.createElement('style');c.id='jzCss';c.textContent=`
#settings .sp[data-tab="jagd"]>[data-tab]:not([data-tab="jagd"]){display:none!important}
#jzBox{margin:6px 0 10px}#jzBox .jzNow{font-size:18px;margin:2px 0 8px}#jzBox .jzNow b{color:#a8e070}
#jzBox .jzW{overflow-x:auto;-webkit-overflow-scrolling:touch;border-radius:12px;border:1px solid rgba(255,236,210,.18);background:rgba(14,15,13,.55);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
#jzBox table{border-collapse:collapse;width:100%;min-width:600px;font-size:14px}
#jzBox th,#jzBox td{padding:3px 2px;text-align:center;border-bottom:1px solid rgba(255,236,210,.08)}
#jzBox th{font-weight:600;opacity:.8}#jzBox td.n{text-align:left;padding-left:8px;white-space:nowrap}#jzBox tr.art td{text-align:left;padding:6px 8px 2px;font-weight:700;color:#e8c98a;border:0}
#jzBox i{display:block;height:16px;border-radius:4px;margin:0 1px;background:rgba(160,160,150,.28)}#jzBox i.f{background:#5f9a3c}
#jzBox .cur{background:rgba(232,201,138,.16)}#jzBox th.cur{color:#ffe2a8;opacity:1}#jzBox .cur i{outline:2px solid rgba(255,226,168,.75)}
#jzBox .note{opacity:.72;font-size:14px;margin:6px 0}#jzBox .jzBest{font-size:16px;margin:8px 0 2px}
@media (max-width:900px){#jzBox table{font-size:12px;min-width:520px}#jzBox i{height:13px}}`;document.head.appendChild(c)}
function render(){const box=document.getElementById('jzBox');if(!box)return;const mo=JL.monat,fr=jetztFrei(mo);
  let h='<h3>Jagdzeiten · '+JL.name()+'</h3><div class="jzNow">Jetzt frei: <b>'+(fr.length?fr.join(' · '):'nichts')+'</b></div>';
  h+='<div class="jzW"><table><tr><th></th>'+MK.map((n,i)=>'<th class="'+(i+1===mo?'cur':'')+'">'+n+'</th>').join('')+'</tr>';
  for(const T of TAB){h+='<tr class="art"><td colspan="13">'+T.art+'</td></tr>';
    for(const r of T.rows)h+='<tr><td class="n">'+r[1]+'</td>'+MK.map((n,i)=>'<td class="'+(i+1===mo?'cur':'')+'"><i class="'+(r[2].includes(i+1)?'f':'')+'" title="'+(r[2].includes(i+1)?'frei':'Schonzeit')+'"></i></td>').join('')+'</tr>'}
  h+='</table></div><div class="note">Grün = Jagdzeit, grau = Schonzeit. Ein Stück in der Schonzeit zu erlegen ist ein Fehlabschuss. ¹ Führende Bachen sind immer geschont.</div>';
  if(typeof WB!=='undefined')h+='<div class="jzBest">Bestand im Revier: '+WB.grob().map(g=>g.n+' ca. '+g.ca).join(' · ')+'</div>';
  h+='<div id="jzTest"></div>';box.innerHTML=h;
  if(typeof jzTestRender==='function')try{jzTestRender()}catch(e){}}   // nur im Testordner (testhilfen.js): Monat wählen
function box(){css();const sp=document.querySelector('#settings .sp');if(!sp)return;let b=document.getElementById('jzBox');
  if(!b){b=document.createElement('div');b.id='jzBox';b.className='stBox';sp.insertBefore(b,document.getElementById('sFoot'))}render()}
const grund=a=>a?(a.jzSchon!=null?a.jzSchon:schon(a)):'';
return {TAB,ZEILE,klasse,offen,schon,grund,jetztFrei,zeitText,render,box};
})();

// ===================== Einbau =====================
if(typeof KINDS!=='undefined'&&typeof document!=='undefined'){
// Freigabe: Schonzeit zuerst (Grund steht dann in a.k.why, wie bei den anderen Fehlabschüssen)
for(const kk of Object.keys(KINDS)){const K=KINDS[kk],f0=K.free;let w0=K.why;
  K.free=function(a){const s=a?(a.jzSchon!=null?a.jzSchon:JZ.schon(a)):'';if(s){K.jzW=s;return false}K.jzW='';return f0.apply(this,arguments)};
  Object.defineProperty(K,'why',{get(){return this.jzW||w0},set(v){w0=v},configurable:true,enumerable:true})}
// Beim ersten Treffer festhalten (zählt für die Auswertung, auch wenn bis zum Bergen der Monat wechselt)
{const _h=hitAnimal;hitAnimal=function(a){if(a&&a.state!=='down'&&a.jzSchon==null)a.jzSchon=JZ.schon(a)||'';return _h.apply(this,arguments)}}
// Auswertung: Zeile „Grund: Schonzeit …“
if(typeof revPanels==='function'){const _rp=revPanels;revPanels=function(r){const x=_rp.apply(this,arguments);
  try{const a=r&&r.animal,t=document.getElementById('revFacts');if(a&&a.jzSchon&&t&&!t.querySelector('.jzRow'))t.insertAdjacentHTML('beforeend','<tr class="jzRow"><td>Grund</td><td style="color:var(--bad,#e2553a)">'+a.jzSchon+'</td></tr>')}catch(e){}
  return x}}
// Reiter „Jagdzeiten“ in den Einstellungen
if(typeof STEU!=='undefined'&&STEU.TABS){STEU.TABS.push(['jagd','Jagdzeiten']);STEU.TAB_ID.jzBox='jagd'}
if(typeof openSettings==='function'){const _o=openSettings;openSettings=function(){const sp=document.querySelector('#settings .sp');if(sp)try{JZ.box()}catch(e){console.warn('Jagdzeiten',e)}return _o.apply(this,arguments)}}
}
