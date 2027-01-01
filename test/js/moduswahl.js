'use strict';
// ===================== Moduswahl mit drei Modi =====================
// Revier Haasenbrück (Seite ?revier=1), Freie Jagd und Story (Startseite, wechseln über js/modi.js). Jeder Modus behält Geld, Level und Spielstand für sich.
// Im echten Spiel kommt die Wahl nach der Anmeldung bei jedem Öffnen. Der Seitenwechsel gibt das Ziel einmalig weiter (js/revier/start.js). Ein globaler Name: MODUSWAHL.
const MODUSWAHL=(()=>{
const rev=!!window.TL_REVIER,NAME={revier:'Revier Haasenbrück',frei:'Freie Jagd',story:'Story-Modus'},ordner=location.pathname.replace(/[^/]*$/,''),ziel=window.TL_ZIEL||null;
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
const sichern=()=>{try{if(typeof started!=='undefined'&&SAVE.gateDone)saveNow('wechsel',true)}catch(e){console.warn('Speichern',e)}};
const merke=z=>{try{sessionStorage.setItem('treeline-weiter',JSON.stringify({z,c:SAVE.code}))}catch(e){}};
// Seitenwechsel: erst sicher auf dem Gerät speichern, dann höchstens 6 Sekunden aufs Hochladen warten (sonst wird es beim nächsten Start nachgeholt)
async function hin(m){
  sichern();const seite=ordner+(m==='revier'?'?revier=1':'?modus='+m);
  if(!SAVE.code){SAVE.gateDone=false;setTimeout(()=>{location.href=seite},80);return}   // Testordner: ohne Konto
  if(!SAVE.gateDone&&SAVE.cur)ls.set(saveKey(SAVE.code),JSON.stringify(SAVE.cur));SAVE.gateDone=false;
  for(const t0=Date.now();Date.now()-t0<6000&&SAVE.pending&&SAVE.status!=='offline'&&SAVE.status!=='aelter';){
    await Promise.race([saveUpload('wechsel'),new Promise(r=>setTimeout(r,3000))]);await new Promise(r=>setTimeout(r,200))}
  merke(m);const q=location.search.replace(/([?&])(revier|modus)=[^&]*&?/g,'$1').replace(/[?&]$/,'').replace(/^\?/,'');
  location.href=ordner+(m==='revier'?'?revier=1'+(q?'&'+q:''):q?'?'+q:'')}
// fertig: neuer Spielstand auf der Insel (Freie Jagd oder Story startet hier) · abbrechen: aus dem laufenden Spiel geöffnet
TLMODUS_wahl=function(fertig,abbrechen,zuletzt){
  if(!abbrechen&&(rev||ziel)){fertig(rev?'story':ziel);return}
  TLMODUS.wahlOffen=true;const da=abbrechen?jetzt():zuletzt||null,c=m=>m===da?' mwDa':'',hier=m=>m===da?(abbrechen?' · läuft gerade':' · zuletzt gespielt'):'';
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
// ---------- Echtes Spiel: Moduswahl bei jedem Öffnen ----------
// Zuletzt gespielt = Modus mit der neuesten Änderungszeit; ältere Stände ohne diese Zeit: der oberste Modus.
function zuletzt(){if(TLMODUS.neu&&!TLMODUS.modus)return null;let m=null,b=0;const a=DREI.alle();for(const k in a)if((a[k].mt||0)>b){b=a[k].mt;m=k}return m||TLMODUS.modus||'frei'}
{const _f=tlFinish;tlFinish=function(note){
  const args=arguments,weiter=()=>_f.apply(this,args);
  if(!SAVE.code||TL_LATE||rev)return weiter();
  const waehle=m=>{
    if(m==='revier'){tlShow('<img class="tlLogo" src="img/logo.png" alt="Treeline"><h2>Revier Haasenbrück</h2><p>Wird geladen…</p>');hin('revier');return}
    if(TLMODUS.neu&&!TLMODUS.modus){TLMODUS.neu=false;TLMODUS_start(m);weiter();return}
    if(m!==TLMODUS.modus){tlShow('<img class="tlLogo" src="img/logo.png" alt="Treeline"><h2>'+NAME[m]+'</h2><p>Wird geladen…</p>');SAVE.gateDone=false;TLMODUS_wechsel(m);return}
    weiter()};
  if(ziel){const z=ziel;window.TL_ZIEL=null;return waehle(z)}
  TLMODUS_wahl(waehle,null,zuletzt())}}
// Jeder Wechsel zwischen Freier Jagd und Story lädt neu – das Ziel geht mit, damit nicht noch einmal gefragt wird
{const _w=TLMODUS_wechsel;TLMODUS_wechsel=function(m){if(m!==TLMODUS.modus&&!TLMODUS.wechselt&&SAVE.code)merke(m);return _w.apply(this,arguments)}}
// ---------- Testordner: aus dem Revier zurück auf die Insel (ohne Konto) ----------
if(ziel&&!rev){const t=setInterval(()=>{if(SAVE.code){clearInterval(t);return}if(!SAVE.gateDone||!TLMODUS.modus)return;clearInterval(t);history.replaceState(null,'',ordner);if(TLMODUS.modus!==ziel)TLMODUS_wechsel(ziel)},150)}
return {oeffnen,jetzt,hin,NAME}})();
