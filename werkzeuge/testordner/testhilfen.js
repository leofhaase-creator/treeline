'use strict';
// ===================== Test-Hilfen – NUR im Testordner test/ =====================
// Diese Datei liegt bewusst NICHT in js/. werkzeuge/testordner.sh kopiert sie nach test/js/ und lädt sie nur in test/index.html.
// Im echten Spiel (Hauptordner) gibt es dadurch: keinen Gast-Start, kein Testgeld, kein Test-Menü, keinen +XP-Knopf.
// Enthält: Start ohne Anmeldung (eigener Speicher tltest:, kein Server), 100.000 $ Startgeld, Testgeld-Trick
// (5× schnell auf die Kontoanzeige tippen), Test-Menü und +XP-Knopf für den Story-Modus.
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

// ---------- Aussehen Test-Menü ----------
(()=>{try{const css=document.createElement('style');css.textContent=`
#tlmTestBtn{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:12px;z-index:8;display:block;padding:6px 12px;border-radius:10px;background:rgba(47,111,176,.55);border:1px solid rgba(255,255,255,.3);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;font:700 14px 'Barlow Condensed',sans-serif;cursor:pointer}
#tlmXpBtn{position:fixed;left:calc(max(12px,env(safe-area-inset-left)) + 62px);bottom:12px;z-index:8;display:block;padding:6px 14px;border-radius:10px;background:rgba(60,150,70,.6);border:1px solid rgba(255,255,255,.35);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;font:700 15px 'Barlow Condensed',sans-serif;cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation}
#tlmXpIn{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:54px;z-index:62;display:none;flex-direction:column;gap:8px;width:280px;padding:12px;border-radius:14px;background:rgba(12,14,12,.62);border:1px solid rgba(255,255,255,.2);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:#fff6ea;font:600 16px 'Barlow Condensed',sans-serif}
#tlmXpIn .r{display:flex;gap:6px}#tlmXpIn input,#tlmXpIn button{min-height:42px;border-radius:9px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.08);color:#fff6ea;font:600 16px 'Barlow Condensed',sans-serif}
#tlmXpIn input{flex:1;width:0;text-align:center;background:rgba(0,0,0,.35)}#tlmXpIn button{padding:0 12px}#tlmXpOk{background:rgba(60,150,70,.55)!important}
#tlmTest{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:54px;z-index:61;display:none;flex-direction:column;gap:8px;width:280px;padding:12px;border-radius:14px;background:rgba(12,14,12,.62);border:1px solid rgba(255,255,255,.2);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:#fff6ea;font:400 14px 'Barlow Condensed',sans-serif}
#tlmTest h3{margin:0;font-size:18px;font-weight:600}#tlmTest .st{opacity:.8;font-size:14px}
#tlmTest .r{display:flex;gap:6px}
#tlmTest button,#tlmTest input{flex:1;min-height:38px;border-radius:9px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.08);color:#fff6ea;font:600 15px 'Barlow Condensed',sans-serif;cursor:pointer}
#tlmTest input{flex:0 0 56px;text-align:center;background:rgba(0,0,0,.35)}
#tlmTest button.warn{background:rgba(200,70,31,.45)}
`;document.head.appendChild(css)}catch(e){}})();

// ---------- Test-Menü und +XP-Knopf (vorher in modi.js, nur Test-Kanal) ----------
function TLMODUS_testRender(){
  const s=document.getElementById('tlmTestSt');if(!s)return;
  s.textContent=(TLMODUS.modus==='story'?'Story · Lv '+TLPROG.level()+' · '+TLPROG.xp()+' XP · '+TLPROG.fp()+' FP':'Freie Jagd')+' · '+(typeof SH!=='undefined'&&SH?fmtD(SH.money):'');
  const t=document.getElementById('tlmTestTut');if(t&&typeof STUT!=='undefined'){const T=TLMODUS.story&&TLMODUS.story.tut;t.textContent=T&&T.fertig?'· fertig':STUT.on?'· Schritt '+(STUT.i+1)+' ('+STUT_STEPS[STUT.i].id+')':'· aus'}
}
(()=>{try{
  const btn=document.createElement('button');btn.id='tlmTestBtn';btn.textContent='Test';document.body.appendChild(btn);
  const p=document.createElement('div');p.id='tlmTest';
  p.innerHTML='<h3>Test-Menü (nur Testordner)</h3><div class="st" id="tlmTestSt"></div>'+
    '<div class="r"><button data-t="xp100">XP +100</button><button data-t="xp1000">XP +1000</button></div>'+
    '<div class="r"><input id="tlmTestLv" type="number" min="1" max="20" value="15"><button data-t="lv">Level setzen</button></div>'+
    '<div class="r"><button data-t="fp">Forschungspunkte +5</button></div>'+
    '<div class="r"><button data-t="alles">Alles erforschen</button><button data-t="null">Forschung zurücksetzen</button></div>'+
    '<div class="r"><button data-t="geld">Geld +10.000 $</button></div>'+
    '<div class="st">Jagdschein-Tutorial <span id="tlmTestTut"></span></div>'+
    '<div class="r"><button data-t="tutZ">◀ Schritt</button><button data-t="tutV">Schritt ▶</button></div>'+
    '<div class="r"><button data-t="tutNeu">Tutorial neu</button><button data-t="tutFertig">Tutorial fertig</button></div>'+
    '<div class="r"><button data-t="wahl">Moduswahl neu</button></div>'+
    '<div class="r"><button data-t="atlas">Atlas (Jahreszeiten)</button></div>'+
    '<div class="r"><button data-t="reset" class="warn">Spielstand zurücksetzen</button></div>';
  document.body.appendChild(p);
  // +XP: Tippen = +500 XP, lange drücken = Zahl eingeben
  const xb=document.createElement('button');xb.id='tlmXpBtn';xb.textContent='+XP';document.body.appendChild(xb);
  const xi=document.createElement('div');xi.id='tlmXpIn';xi.innerHTML='<b>XP eingeben</b><div class="r"><input id="tlmXpN" type="number" min="1" step="50" value="1000"><button id="tlmXpOk">Geben</button><button id="tlmXpX">✕</button></div>';document.body.appendChild(xi);
  ['pointerdown','touchstart','click'].forEach(ev=>xi.addEventListener(ev,e=>e.stopPropagation()));
  let xT=0,xLang=false;
  xb.addEventListener('pointerdown',e=>{e.stopPropagation();xLang=false;clearTimeout(xT);xT=setTimeout(()=>{xLang=true;xi.style.display='flex';const n=document.getElementById('tlmXpN');n.focus();n.select()},600)});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>xb.addEventListener(ev,()=>clearTimeout(xT)));
  xb.addEventListener('click',e=>{e.stopPropagation();if(xLang){xLang=false;return}if(TLMODUS.modus!=='story'){TLMODUS_toast('Nur im Story-Modus');return}tXp(500)});
  xb.addEventListener('contextmenu',e=>e.preventDefault());
  const xGo=()=>{const n=Math.round(+document.getElementById('tlmXpN').value||0);xi.style.display='none';if(TLMODUS.modus!=='story'){TLMODUS_toast('Nur im Story-Modus');return}if(n>0)tXp(n)};
  document.getElementById('tlmXpOk').addEventListener('click',xGo);document.getElementById('tlmXpX').addEventListener('click',()=>{xi.style.display='none'});
  document.getElementById('tlmXpN').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')xGo();if(e.key==='Escape')xi.style.display='none'});
  ['pointerdown','touchstart'].forEach(ev=>{btn.addEventListener(ev,e=>e.stopPropagation());p.addEventListener(ev,e=>e.stopPropagation())});
  btn.addEventListener('click',e=>{e.stopPropagation();p.style.display=p.style.display==='flex'?'none':'flex';TLMODUS_testRender()});
  const nurStory=()=>{if(TLMODUS.modus!=='story'){TLMODUS_toast('Nur im Story-Modus');return false}return true};
  p.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const t=b.dataset.t,P=TLPROG;
    if(t==='xp100'&&nurStory())tXp(100);
    if(t==='xp1000'&&nurStory())tXp(1000);
    if(t==='lv'&&nurStory()){tLevel(+document.getElementById('tlmTestLv').value||1);TLMODUS_toast('Level '+P.level()+' gesetzt')}
    if(t==='fp'&&nurStory()){P.st().fpExtra=(P.st().fpExtra||0)+5;saveSoon('test');TLMODUS_toast('+5 Forschungspunkte')}
    if(t==='alles'&&nurStory()){P.st().erforscht=P.knoten.filter(k=>!k.bald).map(k=>k.id);saveSoon('test');TLMODUS_toast('Alles erforscht')}
    if(t==='null'&&nurStory()){P.st().erforscht=[];P.st().fpExtra=0;saveSoon('test');TLMODUS_toast('Forschung zurückgesetzt')}
    if(t==='tutZ'||t==='tutV'){if(nurStory()){if(!STUT.on){TLMODUS_toast('Tutorial läuft nicht – „Tutorial neu“');return}STUT_go(STUT.i+(t==='tutV'?1:-1),{setup:true})}}
    if(t==='tutNeu'&&nurStory()){p.style.display='none';P.st().tut={i:0,fertig:0};STUT.on=false;STUT_start();TLMODUS_toast('Tutorial beginnt neu')}
    if(t==='tutFertig'&&nurStory()){p.style.display='none';if(!STUT.on&&P.st().tut&&P.st().tut.fertig){TLMODUS_toast('Tutorial ist schon fertig');return}STUT_fertig();if(!P.st().tut.geborgen&&P.level()<2)tLevel(2);TLMODUS_toast('Tutorial übersprungen (nur Test)')}
    if(t==='atlas'){window.open('test/atlas.html'+(typeof JL!=='undefined'?'?monat='+JL.monat:''),'_blank');return}
    if(t==='geld'){earn(10000);saveSoon('test');TLMODUS_toast('+10.000 $')}
    if(t==='wahl'){p.style.display='none';TLMODUS_wahl(m=>{if(m===TLMODUS.modus){paused=false;TLMODUS_toast('Modus bleibt: '+(m==='story'?'Story':'Freie Jagd'));return}TLMODUS_wechsel(m)},()=>{})}
    if(t==='reset'){if(!b.dataset.c){b.dataset.c=1;b.textContent='Wirklich? Nochmal tippen';return}
      TLMODUS.wechselt=true;SAVE.gateDone=false;
      // nur die Schlüssel des Testordners (Präfix tltest: bzw. im Revier tlrevier:) löschen
      const raw=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf(TL_PRAEFIX)===0)raw.push(k.slice(TL_PRAEFIX.length))}
      for(const k of raw)localStorage.removeItem(k);
      try{const rs=[];for(let i=0;i<sessionStorage.length;i++){const k=sessionStorage.key(i);if(k&&k.indexOf(TL_PRAEFIX)===0)rs.push(k.slice(TL_PRAEFIX.length))}for(const k of rs)sessionStorage.removeItem(k)}catch(x){}
      TLMODUS_toast('Spielstand gelöscht – lädt neu',true);setTimeout(()=>location.reload(),700)}
    TLMODUS_anzeige()});
}catch(e){console.warn('Test-Menü:',e&&e.message)}})();

// ---------- Jahreszeiten: Monat wählen (Einstellungen → Jagdzeiten, nur im Testordner) ----------
// Monat-Knopf: springt direkt in den Monat (Umgebung, Geweih, Fell, Jagdzeiten; der Wildbestand altert dabei nicht).
// „Nächster Monat“: wie Mitternacht (Bestand altert, Setzzeit, Verluste) – zum Testen von Alter und Geweih-Stufen.
function jzTestRender(){const d=document.getElementById('jzTest');if(!d||typeof JL==='undefined')return;
  d.innerHTML='<div style="margin:10px 0 4px;font-weight:700;color:#ffb38a">Test: Monat wählen</div><div class="row" style="display:flex;flex-wrap:wrap;gap:5px"></div>';
  const row=d.lastChild;
  JL.MON.forEach((n,i)=>{const b=document.createElement('button');b.className='sec';b.textContent=n.slice(0,3);b.style.cssText='min-height:40px;padding:0 10px'+(i+1===JL.monat?';background:#c8461f;border-color:#c8461f':'');
    b.addEventListener('click',e=>{e.stopPropagation();JL.setzen(i+1,JL.jahr);if(typeof tdRedistribute==='function')tdRedistribute(0);if(typeof saveSoon==='function')saveSoon('test');JZ.render()});row.appendChild(b)});
  const nx=document.createElement('button');nx.className='sec';nx.textContent='Nächster Monat (wie Mitternacht)';nx.style.cssText='min-height:40px;padding:0 12px';
  nx.addEventListener('click',e=>{e.stopPropagation();tdNewDay();if(typeof tdRedistribute==='function')tdRedistribute(0);JZ.render()});row.appendChild(nx)
  // Atlas: jedes Stück und jede Pflanze in jedem Monat ansehen und Werte einstellen (test/atlas.html)
  const at=document.createElement('a');at.className='sec';at.textContent='Atlas (Jahreszeiten) öffnen';at.href='test/atlas.html?monat='+JL.monat;at.target='_blank';
  at.style.cssText='display:flex;align-items:center;justify-content:center;min-height:40px;padding:0 12px;margin-top:6px;border-radius:9px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.08);color:#fff6ea;text-decoration:none;font-weight:600';
  at.addEventListener('click',e=>e.stopPropagation());d.appendChild(at)}
