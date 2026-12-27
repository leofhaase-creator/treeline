'use strict';
// ===================== Moduswahl mit drei Modi – NUR im Testordner =====================
// Revier Haasenbrück (test/?revier=1, Speicher tlrevier:), Freie Jagd und Story (test/, Speicher tltest:, wechseln wie im echten Spiel über js/modi.js).
// Jeder Modus behält Geld, Level und Spielstand für sich. Beim Seitenwechsel sagt die Adresse, wohin: test/?revier=1 oder test/?modus=frei|story.
// Ein globaler Name: MODUSWAHL.
const MODUSWAHL=(()=>{
const rev=!!window.TL_REVIER,NAME={revier:'Revier Haasenbrück',frei:'Freie Jagd',story:'Story-Modus'},ordner=location.pathname.replace(/[^/]*$/,''),ziel=(/[?&]modus=(frei|story)(&|$)/.exec(location.search)||[])[1]||null;
const jetzt=()=>rev?'revier':TLMODUS.modus==='story'?'story':TLMODUS.modus==='frei'?'frei':null;
const css=document.createElement('style');css.textContent=`
#wkCarry button{min-height:44px;flex:none;white-space:nowrap}
/* Handy quer: Knopf unter Urkunde und langen Fenstern bleibt sichtbar, ohne zu scrollen */
@media (max-height:500px){#tlBox>.tlRow:last-child{position:sticky;bottom:-24px;z-index:2;padding:8px 0 24px;background:rgba(20,18,15,.92);border-radius:12px}}
#mwKnopf{position:fixed;right:calc(max(14px,env(safe-area-inset-right)) + 56px);top:max(12px,env(safe-area-inset-top));z-index:9;display:block;min-height:44px;padding:0 18px;border-radius:12px;background:rgba(16,18,15,.55);border:1px solid rgba(255,255,255,.3);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff6ea;font:600 17px 'Barlow Condensed',sans-serif;cursor:pointer;white-space:nowrap}
body.optic #mwKnopf,body.drive #mwKnopf,body.wkov #mwKnopf,body.rvLeise #mwKnopf,body.stOn #mwKnopf{display:none}
.mwGross{display:block;width:100%;margin-top:12px;text-align:left;padding:16px 18px 15px;border-radius:14px;border:1px solid rgba(220,240,190,.6);background:linear-gradient(90deg,rgba(38,84,44,.88),rgba(52,104,58,.55));color:#fff6ea;font:400 16px/1.3 'Barlow Condensed',sans-serif;cursor:pointer}
.mwGross b{display:block;font-size:28px;font-weight:700;margin-bottom:4px}.mwGross em{float:right;font-style:normal;font-weight:700;font-size:14px;padding:3px 11px;border-radius:9px;background:#e9a23b;color:#2a1a05}
.mwKlein{display:flex;gap:10px;margin-top:10px}.mwKlein button{flex:1;text-align:left;min-height:44px;padding:9px 13px;border-radius:12px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.07);color:#fff6ea;font:400 14px/1.25 'Barlow Condensed',sans-serif;cursor:pointer}
.mwKlein b{display:block;font-size:18px;font-weight:600;margin-bottom:2px}
#tlGate .mwJe{margin-top:4px;color:#ffdf9e}
#tlGate .mwDa{outline:2px solid #e9a23b;outline-offset:1px}
#tlGate .tlLink#tlmZurueck{min-height:44px}
@media(max-height:480px){#tlGate .mwTitel{display:none}.mwGross{margin-top:4px;padding:11px 15px}.mwGross b{font-size:24px}}
`;document.head.appendChild(css);
const sichern=()=>{try{if(typeof started!=='undefined'&&SAVE.gateDone)saveNow('wechsel')}catch(e){console.warn('Speichern',e)}};
function hin(m){sichern();SAVE.gateDone=false;setTimeout(()=>{location.href=ordner+(m==='revier'?'?revier=1':'?modus='+m)},80)}
// fertig: neuer Spielstand auf der Insel (Freie Jagd oder Story startet hier) · abbrechen: aus dem laufenden Spiel geöffnet
TLMODUS_wahl=function(fertig,abbrechen){
  if(!abbrechen&&(rev||ziel)){fertig(rev?'story':ziel);return}
  TLMODUS.wahlOffen=true;const da=abbrechen?jetzt():null,c=m=>m===da?' mwDa':'',hier=m=>m===da?' · läuft gerade':'';
  tlShow('<h2 class="mwTitel">Wie willst du jagen?</h2><p>Jeder Modus hat seinen eigenen Spielstand. Wechseln kannst du jederzeit – nichts geht verloren.</p><p class="mwJe">Geld, Level und Fahrzeuge gelten je Modus. Trophäen gelten überall.</p>'+
    '<button id="tlmRevier" class="mwGross'+c('revier')+'"><em>Empfohlen</em><b>'+NAME.revier+hier('revier')+'</b>Dein eigenes Revier auf dem Festland: erst der Jagdschein, dann Flächen kaufen, Hochsitze, Schlachthaus und Jagdlodge bauen, Wild hegen. Mit Level und Forschung.</button>'+
    '<div class="mwKlein"><button id="tlmFrei" class="'+c('frei')+'"><b>'+NAME.frei+hier('frei')+'</b>Insel. Alles ist sofort kaufbar, ohne Einführung.</button><button id="tlmStory" class="'+c('story')+'"><b>'+NAME.story+hier('story')+'</b>Insel. Jagdschein, Level und Forschung.</button></div>'+
    (abbrechen?'<button class="tlLink" id="tlmZurueck">Zurück zum Spiel</button>':''));
  const zu=()=>{TLMODUS.wahlOffen=false;tlHide()},wahl=m=>{if(abbrechen&&m===da){zu();paused=false;abbrechen();return}
    if(m==='revier'||rev){for(const id of ['tlmRevier','tlmFrei','tlmStory'])tl$(id).disabled=true;tl$(m==='revier'?'tlmRevier':m==='frei'?'tlmFrei':'tlmStory').querySelector('b').textContent='Lädt …';hin(m);return}
    zu();if(abbrechen)TLMODUS_wechselFrage(m);else fertig(m)};
  tl$('tlmRevier').onclick=()=>wahl('revier');tl$('tlmFrei').onclick=()=>wahl('frei');tl$('tlmStory').onclick=()=>wahl('story');
  if(abbrechen)tl$('tlmZurueck').onclick=()=>{zu();paused=false;abbrechen()}};
function oeffnen(){if(!SAVE.gateDone||TLMODUS.wahlOffen)return;const s=document.getElementById('settings');if(s)s.style.display='none';try{draft=null}catch(e){}TLMODUS_wahl(null,()=>{})}
// ---------- Einstellungen: ein Knopf für alle drei Modi ----------
{const _r=TLMODUS_setRender;TLMODUS_setRender=function(){const r=_r.apply(this,arguments),t=document.getElementById('tlmSetT');let w=document.getElementById('tlmSetW');if(!t||!w)return r;
  if(!w.dataset.mw){const n=w.cloneNode(true);n.dataset.mw='1';w.replaceWith(n);w=n;n.addEventListener('click',oeffnen)}
  w.textContent='Modus wechseln';if(rev)t.textContent=t.textContent.replace('Story-Modus',NAME.revier);return r}}
// ---------- Knopf oben rechts ----------
const b=document.createElement('button');b.id='mwKnopf';b.type='button';b.textContent='Modus';document.body.appendChild(b);
for(const e of ['pointerdown','touchstart','mousedown'])b.addEventListener(e,x=>x.stopPropagation(),{passive:true});b.addEventListener('click',e=>{e.stopPropagation();oeffnen()});
// Im Testordner liegt der ganze Stand unter „treeline-gast“ (testhilfen.js). Beim Wechsel Freie Jagd ↔ Story muss auch dort der neue Modus stehen, sonst lädt danach wieder der alte.
{const _w=TLMODUS_wechsel;TLMODUS_wechsel=function(m){if(m===TLMODUS.modus||TLMODUS.wechselt)return _w.apply(this,arguments);const _a=saveApply;saveApply=function(z){saveApply=_a;const r=_a.apply(this,arguments);localStorage.setItem('treeline-gast',JSON.stringify(z));return r};return _w.apply(this,arguments)}}
// ---------- Aus dem Revier zurück auf die Insel: gewünschten Modus einstellen ----------
if(ziel&&!rev){const t=setInterval(()=>{if(!SAVE.gateDone||!TLMODUS.modus)return;clearInterval(t);history.replaceState(null,'',ordner);if(TLMODUS.modus!==ziel)TLMODUS_wechsel(ziel)},150)}
return {oeffnen,jetzt,hin,NAME}})();
