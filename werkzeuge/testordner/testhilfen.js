'use strict';
// ===================== Test-Hilfen – NUR im Testordner test/ =====================
// Diese Datei liegt bewusst NICHT in js/. werkzeuge/testordner.sh kopiert sie nach test/js/ und lädt sie nur in test/index.html.
// Im echten Spiel (Hauptordner) gibt es dadurch: keinen Gast-Start, kein Testgeld, keinen Test-Knopf.
// Enthält: Start ohne Anmeldung (eigener Speicher tltest:, kein Server), 100.000 $ Startgeld, Testgeld-Trick
// (5× schnell auf die Kontoanzeige tippen) und EIN Knopf „Test“ unten links: Geld, Erfahrung, Level, alles erforschen, Tutorial neu starten, 1 Monat / 1 Jahr springen, Spielstand zurücksetzen.
// Alle weiteren Abkürzungen gibt es nur noch als Funktionen für automatische Prüfungen: tXp, tLevel, tTest('fp'|'alles'|'null'|'tutV'|…), HEGE, TRR.
if(!window.TL_TESTORDNER)throw new Error('testhilfen.js gehört nur in den Testordner');

// ---------- Start ohne Anmeldung (vorher in konto.js) ----------
// Ohne Anmeldung hat das echte Spiel nur die alten Einzel-Schlüssel gespeichert (Geld, Ausrüstung, Einstellungen) – Kirrung, Futter-Ware,
// Schlachthaus und Quad-Ladung gingen beim Neuladen verloren (deshalb war gekaufte Ware „unsichtbar“). Im Testordner liegt deshalb der
// ganze Spielstand im Gerät (Schlüssel tltest:treeline-gast) und wird beim Start wie ein Konto-Stand geladen.
function tGastLaden(){try{const g=JSON.parse(localStorage.getItem('treeline-gast')||'null');if(g&&typeof g==='object')saveBegin(g,'geraet')}catch(e){console.warn('Gast-Stand',e)}}
{const _n=saveNow;saveNow=function(){const r=_n.apply(this,arguments);try{if(SAVE.guest&&!SAVE.code&&SAVE.gateDone){const s=saveCollect();s.t=Date.now();localStorage.setItem('treeline-gast',JSON.stringify(s))}}catch(e){}return r}}
{const _o=tlGateOpen;tlGateOpen=function(late){if(late){TL_LATE=false;return}TL_LATE=false;SAVE.guest=true;tGastLaden();return tlFinish('Testordner: eigener Speicher, nichts geht auf den Server')}}
{const _g=tlGateStart;tlGateStart=async function(){SAVE.guest=true;TL_LATE=false;tGastLaden();return tlFinish('Testordner: eigener Speicher, nichts geht auf den Server')}}

// ---------- 100.000 $ Startgeld (vorher in shopgame.js) ----------
{const _f=shopFresh;shopFresh=function(){const s=_f.apply(this,arguments);s.money=100000;return s}}

// ---------- Testgeld-Trick: 5× schnell auf die Kontoanzeige tippen → mindestens 100.000 $ (vorher in range.js) ----------
(()=>{let taps=[];const give=()=>{SH.money=Math.max(SH.money,100000);shopSave();try{renderHud();updateStartInfo()}catch(e){}msg('Testgeld: Konto '+fmtD(SH.money),3)};
  for(const id of ['startLoad','pts']){const e=document.getElementById(id);if(!e)continue;e.style.pointerEvents='auto';e.style.cursor='default';
    e.addEventListener('pointerdown',()=>{const t=Date.now();taps=taps.filter(x=>t-x<2500);taps.push(t);if(taps.length>=5){taps=[];give()}})}})();

// ---------- XP und Level für Tests (das echte Spiel hat dafür keine offene Funktion) ----------
function tXp(n){
  if(!TLPROG.story()||!(n>0))return;const L0=TLPROG.level();TLPROG.st().xp=Math.round(TLPROG.st().xp+n);const L1=TLPROG.level();
  TLMODUS_toast('+'+n+' XP · Test');if(L1>L0){const neu=TLPROG.fpBis(L1)-TLPROG.fpBis(L0);setTimeout(()=>TLMODUS_toast('Level '+L1+' erreicht! +'+neu+' Forschungspunkte',true),900)}
  saveSoon('test');TLMODUS_gast();TLMODUS_anzeige();
}
function tLevel(L){L=Math.max(1,Math.min(TLPROG.LV_MAX,L|0));TLPROG.st().xp=TLPROG.XP_AB[L];saveSoon('test');TLMODUS_gast();TLMODUS_anzeige()}
{const _a=TLMODUS_anzeige;TLMODUS_anzeige=function(){const r=_a.apply(this,arguments);try{TLMODUS_testRender()}catch(e){}return r}}

// ---------- Zeit springen: wie Schlafen, aber gratis und ohne die Uhrzeit zu ändern ----------
// Jeder Monat läuft einzeln durch (Jahreszeit, Wildbestand, Ernte mit Abrechnung des Flurschadens, Kirrung). Ungekühltes Wildbret verdirbt wie beim Schlafen.
function tSpringen(n){
  if(!started||typeof tdOn!=='function'||!tdOn()){TLMODUS_toast('Springen geht erst im Revier oder auf der Insel');return false}
  if(typeof STUT!=='undefined'&&STUT.on){TLMODUS_toast('Erst den Jagdschein fertig machen');return false}
  const min=TD.min;
  try{if(typeof WK!=='undefined'&&WK.verdirbt)WK.verdirbt(true)}catch(e){console.warn('Springen: Wildbret',e)}
  try{if(typeof anschuesseLoeschen==='function')anschuesseLoeschen()}catch(e){console.warn('Springen: Anschüsse',e)}
  for(let i=0;i<n;i++)tdNewDay();
  tdSet(min,true);
  for(const a of animals)if(a.state!=='down'&&!a.removed){a.removed=true;try{scene.remove(a.g)}catch(e){}}
  for(let i=animals.length-1;i>=0;i--)if(animals[i].removed)animals.splice(i,1);
  try{tdRedistribute(0)}catch(e){}
  if(typeof spawnT!=='undefined')spawnT=Math.min(spawnT,1.5);
  saveSoon('test');TLMODUS_toast((n===12?'1 Jahr':n===1?'1 Monat':n+' Monate')+' weiter: '+JL.name());return true}

// ---------- Funktionen für automatische Prüfungen (früher Menüpunkte) ----------
function tTest(t,wert){const P=TLPROG;if(TLMODUS.modus!=='story'){TLMODUS_toast('Nur im Story-Modus');return}
  if(t==='lv')tLevel(+wert||1);
  if(t==='fp')P.st().fpExtra=(P.st().fpExtra||0)+5;
  if(t==='alles')P.st().erforscht=P.knoten.filter(k=>!k.bald).map(k=>k.id);
  if(t==='null'){P.st().erforscht=[];P.st().fpExtra=0}
  if((t==='tutZ'||t==='tutV')&&STUT.on)STUT_go(STUT.i+(t==='tutV'?1:-1),{setup:true});
  if(t==='tutNeu'){P.st().tut={i:0,fertig:0};STUT.on=false;STUT_start()}
  if(t==='tutFertig'){if(!STUT.on&&P.st().tut&&P.st().tut.fertig)return;STUT_fertig();if(!P.st().tut.geborgen&&P.level()<2)tLevel(2)}
  saveSoon('test');TLMODUS_anzeige()}
function tReset(){TLMODUS.wechselt=true;SAVE.gateDone=false;
  // nur die Schlüssel des Testordners (Präfix tltest: bzw. im Revier tlrevier:) löschen
  for(const L of [localStorage,sessionStorage])try{const raw=[];for(let i=0;i<L.length;i++){const k=L.key(i);if(k&&k.indexOf(TL_PRAEFIX)===0)raw.push(k.slice(TL_PRAEFIX.length))}for(const k of raw)L.removeItem(k)}catch(x){}
  TLMODUS_toast('Spielstand gelöscht – lädt neu',true);setTimeout(()=>location.reload(),700)}

// ---------- Der eine Knopf „Test“ ----------
(()=>{try{const css=document.createElement('style');css.textContent=`
#tlmTestBtn{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));z-index:8;display:block;min-height:44px;padding:0 16px;border-radius:12px;background:rgba(16,18,15,.55);border:1px solid rgba(255,255,255,.28);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff6ea;font:600 16px 'Barlow Condensed',sans-serif;cursor:pointer}
#tlmTest{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:calc(max(12px,env(safe-area-inset-bottom)) + 50px);z-index:61;display:none;flex-direction:column;gap:8px;width:250px;padding:12px;border-radius:16px;background:rgba(12,14,12,.66);border:1px solid rgba(255,255,255,.2);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:#fff6ea;font:500 15px 'Barlow Condensed',sans-serif}
#tlmTestSt{opacity:.8;font-size:14px}
#tlmTest button{display:block;width:100%;min-height:44px;border-radius:11px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.09);color:#fff6ea;font:600 17px 'Barlow Condensed',sans-serif;cursor:pointer}
#tlmTest button small{display:block;font-size:13px;font-weight:500;opacity:.85}
#tlmTest .zwei{display:flex;gap:8px}
#tlmTest button.aus{opacity:.45;cursor:default}
#tlmTest button.klein{min-height:34px;margin-top:4px;font-size:14px;font-weight:500;background:none;border-color:rgba(255,255,255,.16)}
#tlmTest button.klein.frage{background:rgba(200,70,31,.55);border-color:rgba(255,180,150,.6);font-weight:600}
body.walk #joyHint,body.pirsch #joyHint{left:calc(max(12px,env(safe-area-inset-left)) + 84px);bottom:22px}
@media(max-height:480px){#tlmTest{gap:6px;padding:9px;width:430px;display:none;flex-flow:row wrap}#tlmTestSt{flex:1 0 100%}#tlmTest>button,#tlmTest>.zwei{flex:1 0 45%;width:auto}#tlmTest button{min-height:44px;font-size:16px}#tlmTest button.klein{min-height:30px;margin-top:0}}
`;document.head.appendChild(css);
  const btn=document.createElement('button');btn.id='tlmTestBtn';btn.type='button';btn.textContent='Test';document.body.appendChild(btn);setInterval(()=>{const d=typeof isStand==='function'&&isStand()?'none':'block';if(btn.style.display!==d)btn.style.display=d},500);   // am Schießstand läge er auf den Scheiben-Knöpfen
  
  const p=document.createElement('div');p.id='tlmTest';
  p.innerHTML='<div id="tlmTestSt"></div><button data-t="geld">+10.000 $</button><button data-t="xp">+ Erfahrung<small id="tlmTestXp"></small></button>'+
    '<div class="zwei"><button data-t="lvm">Level −1</button><button data-t="lvp">Level +1</button></div><button data-t="alles">Alles erforschen</button><button data-t="tutNeu">Tutorial neu starten</button>'+
    ''+(window.TL_REVIER?'<button data-t="lodge">Lodge-Material bringen</button>':'')+'<button data-t="monat">1 Monat springen</button><button data-t="jahr">1 Jahr springen</button><button data-t="reset" class="klein">Spielstand zurücksetzen</button>';
  document.body.appendChild(p);const rs=p.querySelector('[data-t=reset]');let rT=0;
  const ruhe=()=>{clearTimeout(rT);rs.classList.remove('frage');rs.textContent='Spielstand zurücksetzen'};
  for(const ev of ['pointerdown','touchstart','mousedown'])for(const e of [btn,p])e.addEventListener(ev,x=>x.stopPropagation(),{passive:true});
  btn.addEventListener('click',e=>{e.stopPropagation();ruhe();p.style.display=p.style.display==='flex'?'none':'flex';TLMODUS_testRender()});
  p.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;const t=b.dataset.t;if(t!=='reset')ruhe();
    if(t==='geld'){earn(10000);saveSoon('test');TLMODUS_toast('+10.000 $')}
    if(t==='xp'){if(TLMODUS.modus!=='story')TLMODUS_toast('Erfahrung gibt es nur im Revier und im Story-Modus');else tXp(1000)}
    if((t==='lvm'||t==='lvp'||t==='alles'||t==='tutNeu')&&TLMODUS.modus!=='story')TLMODUS_toast('Nur im Revier und im Story-Modus');
    else if(t==='lvm'||t==='lvp'){tLevel(TLPROG.level()+(t==='lvp'?1:-1));TLMODUS_toast('Level '+TLPROG.level()+' · '+TLPROG.fp()+' Forschungspunkte')}
    else if(t==='alles'){tTest('alles');TLMODUS_toast('Alles erforscht')}
    else if(t==='tutNeu'){p.style.display='none';if(window.TL_REVIER)REVIER.MODUS.neuStarten();else tTest('tutNeu')}
    if(t==='lodge')TLMODUS_toast(REVIER.LODGE.testMaterial());
    if(t==='monat')tSpringen(1);
    if(t==='jahr')tSpringen(12);
    if(t==='reset'){if(!rs.classList.contains('frage')){rs.classList.add('frage');rs.textContent='Wirklich alles löschen? Nochmal tippen';rT=setTimeout(ruhe,5000);return}ruhe();tReset()}
    TLMODUS_testRender()});
}catch(e){console.warn('Test-Menü:',e&&e.message)}})();
function TLMODUS_testRender(){const s=document.getElementById('tlmTestSt');if(!s)return;const st=TLMODUS.modus==='story';
  s.textContent=(st?(window.TL_REVIER?'Revier':'Story')+' · Level '+TLPROG.level():'Freie Jagd')+(typeof SH!=='undefined'&&SH?' · '+fmtD(SH.money):'')+(typeof JL!=='undefined'?' · '+JL.name():'');
  document.getElementById('tlmTestXp').textContent=st?'+1000 XP':'nur im Story-Modus';document.querySelector('#tlmTest [data-t=xp]').classList.toggle('aus',!st)}
