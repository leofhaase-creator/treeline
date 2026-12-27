'use strict';
// ===================== Ein Konto, ein Spielstand, drei getrennte Modi =====================
// Der oberste Stand ist immer ein Insel-Modus (frei|story); die anderen Modi liegen in modusAblage, das Revier IMMER in modusAblage.revier.
// Eine ältere Fassung des Spiels reicht diese Ablage unverändert weiter – darum verliert sie das Revier nicht.
// Seite ?revier=1: Das Spiel arbeitet auf dem flachen Revier-Stand; hier wird er aus dem Konto-Stand ausgepackt und wieder eingepackt.
// Zusammenführen je Modus (nicht mehr der ganze Stand): jeder Modus hat seine Änderungszeit mt. Vor jedem Hochladen wird mit dem
// Server abgeglichen, damit ein Gerät nie den Modus überschreibt, den ein anderes gerade spielt. Muss NACH allen Spiel-Skripten laden.
// Ein globaler Name: DREI.
const DREI=(()=>{
const REV=!!window.TL_REVIER,D={env:null,neuesRevier:false,lastSync:0,warte:null};
const klon=o=>JSON.parse(JSON.stringify(o)),obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const modusVon=s=>s&&s.spielmodus==='story'?'story':'frei';
// Änderungszeit eines Modus-Stands. mk = t, mit dem die neue Fassung geschrieben hat; weicht t ab, hat eine ältere Fassung gespeichert.
const zeit=e=>!e?0:e.mk!==undefined&&e.mk===e.t?e.mt||0:Math.max(e.t||0,e.mt||0);
// Konto-Stand → {frei?, story?, revier?}
function teile(env){const o={};if(!obj(env))return o;const a=obj(env.modusAblage)?env.modusAblage:{};
  for(const k of ['frei','story','revier'])if(obj(a[k]))o[k]=a[k];
  const top=Object.assign({},env);delete top.modusAblage;o[modusVon(env)]=top;return o}
// {Modus: Stand} → Konto-Stand mit dem Insel-Modus „oben“
function zusammen(oben,t,quelle){
  const s=klon(t[oben]);s.mt=zeit(t[oben]);const abl=Object.assign({},obj(quelle&&quelle.modusAblage)?quelle.modusAblage:{});delete abl.frei;delete abl.story;
  for(const k in t)if(k!==oben){const e=klon(t[k]);delete e.modusAblage;abl[k]=e}
  s.spielmodus=oben;s.modusAblage=abl;return s}
const body=e=>{const c=Object.assign({},e);delete c.t;delete c.mt;delete c.mk;delete c.modusAblage;delete c.spielmodus;return JSON.stringify(c)};
// ---------- Abgleich-Merker je Gerät: welche Änderungszeit je Modus war zuletzt sicher auf dem Server ----------
const syncKey=()=>'treeline-sync:'+SAVE.code;
const basis=()=>ls.json(syncKey())||{};
function merken(env){if(!SAVE.code||!obj(env))return;const t=teile(env),b=basis();for(const k in t)b[k]=zeit(t[k]);ls.set(syncKey(),JSON.stringify(b))}
// Was dieses Gerät losgeschickt hat: Kommt die Antwort nicht an (Seite neu geladen oder geschlossen), liegt der Stand trotzdem
// auf dem Server. Er ist dann der eigene und darf nicht als „auf anderem Gerät gespielt“ zählen.
const gKey=()=>'treeline-gesendet:'+SAVE.code;
function gesendet(env){if(!SAVE.code||!obj(env))return;const t=teile(env),g=ls.json(gKey())||{};for(const k in t){const z=zeit(t[k]),l=g[k]||[];if(!l.includes(z))l.push(z);g[k]=l.slice(-30)}ls.set(gKey(),JSON.stringify(g))}
// letzter gemeinsamer Stand je Modus, passend zum Server-Stand ts
function stand(ts){const b=basis(),g=ls.json(gKey())||{};for(const k in ts){const z=zeit(ts[k]);if((g[k]||[]).includes(z))b[k]=z}return b}
// Welcher Stand gilt für einen Modus? x = letzter gemeinsamer Stand. Nur eine Seite geändert → die; beide → der neuere (bei Konflikt der Server).
function waehle(L,S,x,konflikt){
  if(!L)return S;if(!S)return L;const a=zeit(L),b=zeit(S),la=a>x,sa=b>x;
  if(la&&!sa)return L;if(sa&&!la)return S;if(la&&sa&&konflikt)return S;return a>=b?L:S}
// ---------- Eigene Sicherung des Reviers im Gerät: eine ältere Fassung (noch offener Tab) kennt diesen Schlüssel nicht und fasst ihn nie an ----------
const sKey=()=>'treeline-revier:'+SAVE.code;
// hart: Bei einem Konflikt hat der Server gewonnen – dann darf die neuer gestempelte, verworfene Fassung nicht wiederkommen.
function sichern(env,hart){const e=env&&env.modusAblage&&env.modusAblage.revier;if(!SAVE.code||!obj(e))return;const a=ls.json(sKey());if(hart||!obj(a)||zeit(e)>=zeit(a))ls.set(sKey(),JSON.stringify(e))}
// Sicherung neuer als der Konto-Stand (oder Revier fehlt dort)? Dann die Sicherung nehmen.
function ergaenzen(env){const a=SAVE.code&&ls.json(sKey());if(!obj(env)||!obj(a))return env;const e=env.modusAblage&&env.modusAblage.revier;
  if(obj(e)&&zeit(e)>=zeit(a))return env;return Object.assign({},env,{modusAblage:Object.assign({},env.modusAblage,{revier:a})})}
// ---------- Konflikt-Merker: welcher Modus wurde woanders später gespielt? ('1' = alter Merker ohne Angabe) ----------
const kKey=()=>'treeline-konflikt:'+SAVE.code,MODI=['frei','story','revier'];
// ---------- Größe: Der Server nimmt höchstens 300 000 Bytes (er zählt etwa 15 % mehr als JSON.stringify) ----------
// Wird es eng, fallen nur die ältesten Einträge der Strecken-Chronik weg (je Modus bleiben mindestens 40). Punkte, Geld, Trophäen bleiben.
const MAXLEN=245000;
function passend(env){
  let n=0;while(n++<12&&new TextEncoder().encode(JSON.stringify(env)).length>MAXLEN){
    const L=[env].concat(Object.values(env.modusAblage||{})).filter(e=>obj(e)&&Array.isArray(e.strecke)&&e.strecke.length>40);if(!L.length)break;
    L.sort((a,b)=>b.strecke.length-a.strecke.length);for(const e of L.slice(0,3))e.strecke=e.strecke.slice(-Math.max(40,Math.floor(e.strecke.length*.75)))}
  return env}
// ---------- Änderungszeit des gerade gespielten Modus ----------
let letzter=null,mt=0,flachT=0;
function stempel(e){const b=body(e);if(letzter!==null&&b!==letzter){mt=Math.max(Date.now(),mt+1);flachT=mt}letzter=b;e.mt=mt;return e}
{const _c=saveCollect;saveCollect=function(){
  const s=_c.apply(this,arguments);if(!SAVE.code)return s;
  if(!REV){stempel(s);if(obj(s.modusAblage))s.modusAblage=klon(s.modusAblage);return passend(s)}
  if(!D.env)return s;
  delete s.modusAblage;stempel(s);s.t=flachT||s.t||0;s.mk=s.t;
  const env=klon(D.env);env.mt=zeit(D.env);env.v=Math.max(SAVE_V,env.v||0);if(!obj(env.modusAblage))env.modusAblage={};env.modusAblage.revier=s;passend(env);if(D.gesperrt!=='revier')sichern(env);return env}}
// ---------- Stand ins Spiel: Revier auspacken ----------
function neuesRevier(){const s=saveMigrate({v:1,keys:{}});
  s.einstellungen=Object.assign({},cfg,{weapon:'r308',glass:'g8',stock:'holz',map:'insel'});
  s.ausruestung=Object.assign(shopFresh(),{pair:['r308',null],vehicles:[],extras:[]});delete s.ausruestung.money;s.geld=3000;
  s.spielmodus='story';s.story={xp:0,fpExtra:0,erforscht:[],zeit:0,einstieg:0,tut:{i:0,fertig:0}};s.tutorial=0;delete s.modusAblage;return s}
{const _a=saveApply;saveApply=function(env){
  if(!SAVE.code){return _a.apply(this,arguments)}
  if(!REV){const r=_a.apply(this,arguments);mt=zeit(SAVE.base);flachT=(SAVE.base&&SAVE.base.t)||0;letzter=null;return r}
  env=saveMigrate(klon(ergaenzen(env)));D.env=env;
  let f=obj(env.modusAblage)&&env.modusAblage.revier;D.neuesRevier=!f;
  if(f)f=klon(f);else{f=neuesRevier();TLMODUS.neu=true}
  mt=D.neuesRevier?0:zeit(f);flachT=f.t||0;letzter=null;
  return _a.call(this,f)}}
{const _b=saveBegin;saveBegin=function(save,from){
  if(REV&&SAVE.code&&!save){D.env=saveMigrate({v:1,keys:{}});D.env.spielmodus='frei';D.env.mt=0;save=D.env;from='neu'}
  uebernehmen();
  const r=_b.call(this,save,from);
  // Start ohne Internet nach einem Konflikt: nur diesen Modus zurückhalten, die anderen weiter hochladen
  const k=SAVE.code&&ls.get(kKey());if(MODI.includes(k)){D.gesperrt=k;if(SAVE.status==='aelter')SAVE.status='offline';hinweis()}
  if(REV&&SAVE.code){if(D.neuesRevier){TLMODUS.neu=true;TLMODUS.modus=null}else{TLMODUS.neu=false}}
  return r}}
// ---------- Server ----------
async function serverHolen(){
  const r=SAVE.konto?await kontoRpc('treeline_konto_laden'):await svCall('treeline_laden',{p_code:SAVE.code,p_token:SAVE.token});
  if(!r||!r.ok)return null;let s=r.spielstand;if(typeof s==='string')try{s=JSON.parse(s)}catch(e){return null}
  if(!obj(s)||!Object.keys(s).length)return null;const m=saveMigrate(klon(s));m.t=Math.max(r.geaendert_ms||0,m.t||0);return m}
// Beim Laden: Gerät-Stand und Server-Stand je Modus zusammenführen
{const _p=savePickNewest;savePickNewest=function(server,serverT){
  if(!SAVE.code)return _p.apply(this,arguments);
  if(typeof server==='string'){try{server=JSON.parse(server)}catch(e){return _p.apply(this,arguments)}}
  const merker=ls.get(kKey()),verloren=k=>merker==='1'||merker===k;
  let local=ls.json(saveKey(SAVE.code));if(obj(local))local=ergaenzen(local);
  if(!obj(server)||!Object.keys(server).length||!obj(local)||'unlesbar' in server){
    const r=_p.call(this,server,serverT);
    if(r.s&&r.from==='server'){merken(r.s);if(verloren('revier'))sichern(r.s,true);else{const e=ergaenzen(r.s);if(e!==r.s){e.t=(r.s.t||0)+1;e.mk=e.t;SAVE.pending=true;r.s=e;r.from='geraet';ls.set(saveKey(SAVE.code),JSON.stringify(e))}}}
    if(r.s)sichern(r.s);return r}
  const L=saveMigrate(klon(local)),S=saveMigrate(klon(server));S.t=Math.max(serverT||0,S.t||0);ls.del(kKey());
  const tl=teile(L),ts=teile(S),b=stand(ts),neu={};let vomGeraet=false;
  for(const k of MODI){const e=verloren(k)&&ts[k]?ts[k]:waehle(tl[k],ts[k],b[k]||0,false);if(!e)continue;neu[k]=e;if(!ts[k]||(e===tl[k]&&body(e)!==body(ts[k])))vomGeraet=true}
  merken(S);if(neu.revier)sichern({modusAblage:{revier:neu.revier}},verloren('revier'));
  if(!vomGeraet){ls.set(saveKey(SAVE.code),JSON.stringify(S));return {s:S,from:'server'}}
  const oben=modusVon((L.t||0)>S.t?L:S),m=zusammen(oben,neu,S);m.t=Math.max(L.t||0,S.t)+1;m.mk=m.t;SAVE.pending=true;
  ls.set(saveKey(SAVE.code),JSON.stringify(m));return {s:m,from:'geraet'}}}
// Vor dem Hochladen: Was haben andere Geräte inzwischen gespeichert? Wurde der gespielte Modus woanders weitergespielt, gilt für
// IHN der Server-Stand – die anderen Modi werden trotzdem hochgeladen. Liefert den Namen dieses Modus, sonst ''.
async function abgleich(){
  const code=SAVE.code,S=await serverHolen();D.lastSync=Date.now();if(!S||!SAVE.cur||SAVE.code!==code)return '';
  const m=REV?'revier':modusVon(SAVE.cur),ts=teile(S),tl=teile(SAVE.cur),b=stand(ts);
  const zu=D.gesperrt;if(zu&&zu!==m){D.gesperrt=null;ls.del(kKey());hinweis()}
  const konflikt=!!ts[m]&&(zu===m||(zeit(ts[m])>(b[m]||0)&&(!tl[m]||body(ts[m])!==body(tl[m]))));
  let anders=konflikt;const neu={};
  for(const k of MODI){
    if(k===m){const e=konflikt?ts[k]:tl[k];if(e)neu[k]=e;continue}
    const e=zu===k&&ts[k]?ts[k]:waehle(tl[k],ts[k],b[k]||0,false);if(!e)continue;neu[k]=e;if(e===ts[k]&&(!tl[k]||body(e)!==body(tl[k])))anders=true}
  const oben=REV?modusVon((S.t||0)>(SAVE.cur.t||0)?S:SAVE.cur):m;
  if(!anders&&(S.t||0)<(SAVE.cur.t||0))return '';
  const env=zusammen(oben,neu,SAVE.cur);env.t=Math.max(Date.now(),(S.t||0)+1,(SAVE.cur.t||0)+1);env.mk=env.t;env.v=Math.max(SAVE_V,S.v||0,env.v||0);
  passend(env);if(REV)D.env=env;else if(typeof TLMODUS!=='undefined')TLMODUS.ablage=klon(env.modusAblage);
  SAVE.cur=env;SAVE.lastBody=saveBody(env);ls.set(saveKey(SAVE.code),JSON.stringify(env));sichern(env,konflikt&&m==='revier');return konflikt?m:''}
let laeuft=null,aussetzer=0;
function ohneNetz(e){const off=svOffline(e);SAVE.status=off?'offline':'fehler';if(!off)console.warn('Abgleich:',e&&e.message);
  else if(++aussetzer>1&&!SAVE.offlineWarned){SAVE.offlineWarned=true;try{msg('Kein Internet – es wird auf diesem Gerät gespeichert und später hochgeladen',3.5)}catch(x){}}saveStatusRender()}
// Solange ein Modus nicht hochgeladen wird, bleibt ein Hinweis stehen (die Meldung allein ist schnell verpasst)
function hinweis(){
  let o=document.getElementById('modusZu');
  if(!D.gesperrt){if(o)o.remove();return}
  if(o)return;o=document.createElement('button');o.id='modusZu';o.textContent='Dieser Modus wird nicht gespeichert – zum Holen hier neu laden';
  o.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 8px);z-index:2147483000;max-width:92vw;font:600 14px system-ui,sans-serif;padding:8px 14px;border-radius:12px;border:1px solid rgba(255,190,90,.6);background:rgba(14,18,16,.82);color:#ffd9a0';
  o.onclick=()=>location.reload();document.body.appendChild(o)}
{const _r=saveStatusRender;saveStatusRender=function(){const r=_r.apply(this,arguments);hinweis();
  const e=D.gesperrt&&document.getElementById('svState');if(e)e.textContent='Dieser Modus wird nicht gespeichert: Er wurde auf einem anderen Gerät später gespielt. Seite neu laden.';return r}}
function andererWar(k){D.gesperrt=k;ls.set(kKey(),k);hinweis();
  if(!SAVE.olderWarned){SAVE.olderWarned=true;try{msg('Auf einem anderen Gerät wurde in diesem Modus später gespielt – dieser Modus wird hier nicht hochgeladen. Zum Holen: Seite neu laden.',6)}catch(e){}}}
async function hochladen(_u,why){
  const code=SAVE.code;
  // Lehnt der Server als „älter“ ab, hat ein anderes Gerät zwischen Abgleich und Hochladen gespeichert: neu abgleichen und noch einmal.
  for(let n=0;n<4;n++){
    let k='';
    // Ohne Abgleich nichts hochladen – sonst könnte der Stand eines anderen Geräts überschrieben werden (auch beim Schließen)
    try{k=await abgleich();aussetzer=0}catch(e){ohneNetz(e);return}
    if(SAVE.code!==code||D.alt)return;
    if(k)andererWar(k);
    const s=SAVE.cur,gewarnt=SAVE.olderWarned;SAVE.olderWarned=true;
    gesendet(s);
    try{await _u.call(this,why)}finally{SAVE.olderWarned=gewarnt}
    if(SAVE.code!==code)return;
    if(SAVE.status==='aelter'){if(D.gesperrt)ls.set(kKey(),D.gesperrt);else ls.del(kKey());SAVE.status='';SAVE.pending=true;continue}
    if(SAVE.serverCopy===s){merken(s);D.lastSync=Date.now()}
    else if(SAVE.status==='fehler'&&JSON.stringify(s).length>290000)try{msg('Spielstand zu groß für das Konto – er bleibt auf diesem Gerät gespeichert',5)}catch(e){}
    return}}
// Läuft schon ein Hochladen, bekommt der Aufrufer dasselbe Versprechen (Abmelden wartet darauf)
{const _u=saveUpload;saveUpload=function(why){
  if(laeuft)return laeuft;
  if(D.alt||!SAVE.code||!SAVE.token||SAVE.uploading||!SAVE.pending||!SAVE.cur||SAVE.status==='aelter')return Promise.resolve();
  return laeuft=hochladen(_u,why).finally(()=>{laeuft=null;
    if(SAVE.pending&&SAVE.status==='ok'&&SAVE.cur!==SAVE.serverCopy)setTimeout(()=>saveUpload('nach'),400)})}}
// ---------- Nur ein offener Tab spielt: Die Modi teilen sich Geräte-Schlüssel (Laden, Wegpunkte, Nullung) ----------
const TAB=Date.now().toString(36)+Math.random().toString(36).slice(2,8);let dran=false;
function uebernehmen(){if(window.TL_TESTORDNER)return;dran=ls.set('treeline-tab',TAB)}   // voller Speicher: lieber keine Sperre
function abgeloest(){
  if(!dran||D.alt||ls.get('treeline-tab')===TAB||!ls.get('treeline-tab'))return;
  D.alt=true;try{paused=true}catch(e){}
  const o=document.createElement('div');o.id='tabZu';
  o.style.cssText='position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center;background:rgba(8,12,10,.86);color:#e8efe9;font:16px system-ui,sans-serif';
  o.innerHTML='<div>Treeline wurde in einem anderen Fenster geöffnet.<br>Hier wird nicht mehr gespeichert.</div><button style="font:600 16px system-ui,sans-serif;padding:12px 22px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:#fff">Hier weiterspielen</button>';
  o.querySelector('button').onclick=()=>location.reload();document.body.appendChild(o)}
addEventListener('storage',e=>{if(e.key==='treeline-tab')abgeloest()});
addEventListener('pageshow',abgeloest);addEventListener('visibilitychange',abgeloest);
{const _n=saveNow;saveNow=function(){if(D.alt)return false;return _n.apply(this,arguments)}}
// ---------- Abmelden ----------
// Geräte-Schlüssel beider Seiten löschen. Im Revier lenkt start.js die Schlüssel um – darum hier an der Umlenkung vorbei.
D.geraetLeeren=()=>{const weg=window.TL_ROH_DEL||(k=>ls.del(k));
  for(const k of SAVE_LEGACY.concat('treeline-modi'))if(k!=='ansitz-tut1'){weg(k);weg('tlr:'+k)}};
{const _l=saveLogout;saveLogout=async function(){const code=SAVE.code;
  // erst alles hochladen (auch ein gerade laufendes Hochladen abwarten), dann abmelden
  if(code)for(let i=0;i<3;i++){saveNow('abmelden',true);await saveUpload('abmelden');
    if(!SAVE.pending||['offline','fehler','sitzung','aelter'].includes(SAVE.status))break}
  const u=await _l.apply(this,arguments);
  // die Sicherung des Reviers (treeline-revier:) bleibt: sie gehört zum Konto und rettet das Revier, falls eine alte Fassung darüber speichert
  if(!u&&code){ls.del('treeline-sync:'+code);ls.del('treeline-gesendet:'+code)}
  D.geraetLeeren();return u}}
// Alle Modus-Stände des Kontos (nur lesen, z. B. Trophäen, Jagdschein). Der Testordner ersetzt diese Funktion (testende.js).
D.alle=()=>teile(REV?D.env:SAVE.cur||SAVE.base);
D.passend=passend;D.teile=teile;D.zusammen=zusammen;D.waehle=waehle;D.zeit=zeit;D.merken=merken;
return D})();
