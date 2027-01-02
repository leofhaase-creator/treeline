'use strict';
// ===================== Plan B: Anmeldung mit Mail + Passwort (Supabase Auth) =====================
// Zusätzlich zum Spielercode. Der Spielstand liegt dann im Konto (Tabelle treeline_konten, nur über Funktionen erreichbar).
// Wer einen Spielercode hat, gibt Code + PIN ein → Stand wandert ins Konto, der Code wird gelöscht (treeline_uebernehmen).
// Eingeschaltet erst, wenn Leopold supabase/treeline_planb.sql ausgeführt, Auth eingerichtet und datenschutz.html ausgefüllt hat:
//   TL_MAIL_AN=true setzen. (Seit Release 12/2026 kein Umschalten mehr über ?mail=… in der Adresse.)
const TL_MAIL_AN=true;
// 05.12. (Leopold): nur noch Anmeldung mit Mail – kein Spielercode, kein Spielen ohne Anmeldung. false = altes Startfenster mit Code.
const TL_NUR_MAIL=true;
// Release 12/2026: kein Umschalten mehr über die Adresse (?mail=0 öffnete früher das alte Startfenster mit „ohne Code spielen“)
const kontoOn=TL_MAIL_AN;
const KONTO={email:'',uid:'',updates:false,mailOk:false,hash:null,hashErr:'',sess:null,remember:true,prevCode:null};

// ---------- Sitzung (Zugangs- und Erneuerungs-Token) ----------
function kontoSave(){const v=JSON.stringify(KONTO.sess);if(KONTO.remember){ls.set('treeline-konto',v);ss.del('treeline-konto')}else{ss.set('treeline-konto',v);ls.del('treeline-konto')}}
function kontoStored(){const a=ls.get('treeline-konto');if(a){try{const o=JSON.parse(a);if(o&&o.refresh)return Object.assign(o,{remember:true})}catch(e){}}
  const b=ss.get('treeline-konto');if(b){try{const o=JSON.parse(b);if(o&&o.refresh)return Object.assign(o,{remember:false})}catch(e){}}return null}
function kontoFromAuth(r,remember){
  const u=r.user||{};KONTO.sess={access:r.access_token,refresh:r.refresh_token,exp:r.expires_at?r.expires_at*1000:Date.now()+(r.expires_in||3600)*1000,email:u.email||KONTO.email,uid:u.id||KONTO.uid};
  KONTO.email=KONTO.sess.email;KONTO.uid=KONTO.sess.uid;if(remember!=null)KONTO.remember=remember;kontoSave();
}
async function kontoAuth(path,body,method,bearer){
  if(!TL_SERVER.url)throw new Error('kein Server');
  const ctl=typeof AbortController!=='undefined'?new AbortController():null;const to=setTimeout(()=>{try{ctl&&ctl.abort()}catch(e){}},12000);
  try{
    const r=await fetch(TL_SERVER.url+'/auth/v1/'+path,{method:method||'POST',signal:ctl?ctl.signal:undefined,
      headers:Object.assign({'apikey':TL_SERVER.key,'Content-Type':'application/json'},bearer?{'Authorization':'Bearer '+bearer}:{}),
      body:body?JSON.stringify(body):undefined});
    const txt=await r.text().catch(()=>'');let j={};try{j=txt?JSON.parse(txt):{}}catch(e){}
    if(!r.ok){const e=new Error(j.msg||j.message||j.error_description||('Fehler '+r.status));e.http=r.status;e.code=j.error_code||j.code||j.error||'';throw e}
    return j;
  }finally{clearTimeout(to)}
}
// Zugangs-Token ist ca. 1 Stunde gültig → rechtzeitig erneuern (dabei gibt es auch einen neuen Erneuerungs-Token)
async function kontoToken(force){
  const s=KONTO.sess;if(!s)throw Object.assign(new Error('nicht angemeldet'),{http:401,code:'nicht_angemeldet'});
  if(!force&&s.access&&s.exp-Date.now()>60000)return s.access;
  const r=await kontoAuth('token?grant_type=refresh_token',{refresh_token:s.refresh});kontoFromAuth(r);return KONTO.sess.access;
}
async function kontoRpc(fn,args){
  let t=await kontoToken();
  try{return await svCall(fn,args||{},t)}
  catch(e){if(e.http===401){t=await kontoToken(true);return await svCall(fn,args||{},t)}throw e}
}
async function kontoSignOut(){try{if(KONTO.sess)await kontoAuth('logout',null,'POST',KONTO.sess.access)}catch(e){}KONTO.sess=null;ls.del('treeline-konto');ss.del('treeline-konto')}
const kontoRedirect=()=>location.origin+location.pathname+location.search;

// Link aus der Mail (Bestätigung oder neues Passwort): Tokens stehen hinter # in der Adresse
(()=>{try{
  const h=location.hash.replace(/^#/,'');if(!h)return;const q=new URLSearchParams(h);
  if(q.get('access_token')){KONTO.hash={access_token:q.get('access_token'),refresh_token:q.get('refresh_token'),expires_in:+q.get('expires_in')||3600,
      expires_at:+q.get('expires_at')||0,type:q.get('type')||''};history.replaceState(null,'',location.pathname+location.search)}
  else if(q.get('error_description')||q.get('error')){KONTO.hashErr=(q.get('error_code')==='otp_expired'?'Der Link ist abgelaufen. Bitte noch einmal anfordern.':'Der Link hat nicht funktioniert: '+(q.get('error_description')||q.get('error')));history.replaceState(null,'',location.pathname+location.search)}
}catch(e){}})();

// ---------- Fehlertexte ----------
function kontoErr(e){
  const c=(e&&e.code)||'',m=(e&&e.message)||'';
  if(svOffline(e)&&!e.code)return 'Keine Verbindung zum Server. Zum Anmelden braucht es einmal Internet.';
  if(c==='invalid_credentials')return 'Mail oder Passwort falsch.';
  if(c==='email_not_confirmed')return 'Bitte zuerst den Link in der Bestätigungs-Mail antippen.';
  if(c==='user_already_exists'||c==='email_exists')return 'Mit dieser Mail gibt es schon ein Konto – bitte anmelden.';
  if(c==='weak_password')return 'Das Passwort ist zu schwach – mindestens 8 Zeichen, am besten mit Zahlen.';
  if(c==='validation_failed'||/email/i.test(m)&&/invalid/i.test(m))return 'Die Mail-Adresse sieht nicht richtig aus.';
  if(c==='over_email_send_rate_limit'||c==='over_request_rate_limit'||e&&e.http===429)return 'Gerade zu viele Versuche – bitte in ein paar Minuten nochmal.';
  if(c==='email_address_not_authorized')return 'Mails an diese Adresse kann der Server noch nicht verschicken (Leopold muss den Mail-Versand einrichten).';
  if(c==='signup_disabled')return 'Neue Konten sind gerade ausgeschaltet.';
  if(c==='PGRST202'||/Could not find the function/.test(m))return 'Die Mail-Anmeldung ist auf dem Server noch nicht eingerichtet.';
  return 'Das hat nicht geklappt ('+(c||m||'Fehler')+').';
}
const kontoMailOk=m=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m);

// ---------- Aussehen ----------
(()=>{try{const css=document.createElement('style');css.textContent=`
.tlTx{width:100%;box-sizing:border-box;height:50px;padding:0 14px;border-radius:10px;border:1px solid rgba(255,255,255,.28);background:rgba(0,0,0,.35);color:#fff;font:500 18px -apple-system,system-ui,sans-serif;outline:none}
.tlTx:focus{border-color:rgba(255,217,168,.75)}
.tlMailBtn{width:100%;margin-top:10px;min-height:52px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.07);color:#fff6ea;font:600 18px 'Barlow Condensed',sans-serif;cursor:pointer}
.tlMailBtn small{display:block;font-weight:400;font-size:13px;opacity:.7}
.tlLinks{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}.tlLinks .tlLink{margin:12px 0 0}
.tlSmall{font-size:13px!important;opacity:.7!important}.tlSmall a,.tlChk a{color:#ffd9a8}
#svKonto{display:flex;align-items:center;gap:10px;margin:6px 0 4px;font-size:15px}#svKonto input{width:20px;height:20px;accent-color:#c8461f}
#svBox .svDs{display:inline-block;margin-top:6px;font-size:14px;color:#ffd9a8;opacity:.85}
#kUmzug{margin:6px 0 10px;padding:14px;text-align:center;border:2px solid rgba(255,217,168,.75);background:rgba(200,70,31,.22)}
#kUmzug h2{font-size:30px;line-height:1.1;color:#ffd9a8}#kUmzug h2 span{white-space:nowrap;color:#fff}
#kUmzug p{font-size:17px;opacity:.95}
#kKopie{display:block;width:100%;min-height:56px;margin-top:10px;border-radius:12px;border:1px solid rgba(255,255,255,.5);background:rgba(200,70,31,.75);color:#fff6ea;font:600 21px 'Barlow Condensed',sans-serif;cursor:pointer}
#kLink:not(:empty){margin-top:8px;font:600 19px ui-monospace,Menlo,monospace;color:#fff;-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}
@media (max-height:760px) and (min-width:640px){
.tlBox.umz{width:min(780px,100%);display:grid;grid-template-columns:1fr 1fr;gap:0 22px;align-items:start;padding:14px 18px}
.tlBox.umz .tlLogo{height:52px;margin-bottom:8px}
.tlBox.umz label{margin:6px 0 3px}.tlBox.umz .tlChk{margin-top:8px}.tlBox.umz .tlHint{margin-top:2px;min-height:16px}.tlBox.umz .tlRow{margin-top:6px}
.tlBox.umz #kUmzug h2{font-size:27px}}
`;document.head.appendChild(css)}catch(e){}})();

// ---------- Startfenster: zusätzlicher Knopf ----------
{const _o=tlGateOpen;tlGateOpen=function(late){
  if(kontoOn&&TL_NUR_MAIL){TL_LATE=!!late;return kontoLogin()}
  const r=_o.apply(this,arguments);
  if(kontoOn){try{const g=tl$('tlGuest');const b=document.createElement('button');b.className='tlMailBtn';b.id='tlMail';
    b.innerHTML='Mit Mail anmelden<small>Konto mit Mail und Passwort</small>';b.onclick=()=>kontoLogin();g.parentNode.insertBefore(b,g)}catch(e){}}
  return r}}

// ---------- Umzug auf treeline-jagd.de (01/2027) ----------
// Die alte Adresse leitet von selbst weiter. Hier steht, warum man sich einmal neu anmelden muss. Verschwindet am 01.04.2027.
const KONTO_UMZUG=()=>(/(^|\.)treeline-jagd\.de$/.test(location.hostname)||/[?&]umzug=1/.test(location.search))&&Date.now()<Date.UTC(2027,3,1)?
  '<div class="tlRule" id="kUmzug"><h2>Treeline ist umgezogen: <span>treeline-jagd.de</span></h2><p>Hast du schon ein Konto? Dann melde dich hier einmal neu an. Dein Spielstand ist noch da.</p>'+
  '<button type="button" id="kKopie">Neuen Link kopieren</button><div id="kLink"></div></div>':'';
// Link kopieren: erst die Zwischenablage, sonst über ein verstecktes Feld; klappt beides nicht, steht der Link zum Markieren da
async function kontoLinkKopieren(b){
  const url='https://treeline-jagd.de/';let ok=false;
  try{await navigator.clipboard.writeText(url);ok=true}catch(e){}
  if(!ok){const t=document.createElement('textarea');t.value=url;t.readOnly=true;t.style.cssText='position:fixed;left:0;top:0;opacity:0;-webkit-user-select:text;user-select:text';
    document.body.appendChild(t);try{t.focus({preventScroll:true});t.select();t.setSelectionRange(0,url.length);ok=document.execCommand('copy')}catch(e){}t.remove();b.focus({preventScroll:true})}
  if(ok){b.textContent='Kopiert';return}
  const l=tl$('kLink');if(l)l.textContent=url;b.textContent='Link steht darunter'
}

// ---------- Anmelden ----------
function kontoLogin(note,mail){
  const nur=TL_NUR_MAIL,back=!nur||TL_LATE,umzug=nur&&!TL_LATE?KONTO_UMZUG():'';
  // mit Umzugs-Hinweis: zwei Teile, auf niedrigen Bildschirmen stehen sie nebeneinander
  tlShow((umzug?'<div class="kTeil"><img class="tlLogo" src="img/logo.png" alt="Treeline">'+umzug+'</div><div class="kTeil"><h2>Anmelden</h2>':
    nur?'<img class="tlLogo" src="img/logo.png" alt="Treeline"><h2>Anmelden</h2><p>Mit deinem Konto spielst du auf jedem Gerät weiter.</p>':'<h2>Mit Mail anmelden</h2>')+'<label>Mail-Adresse</label><input class="tlTx" id="kM" type="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="name@beispiel.de" value="'+tlEsc(mail||KONTO.email||'')+'">'+
    '<label>Passwort</label><input class="tlTx" id="kP" type="password" autocomplete="current-password">'+
    '<label class="tlChk"><input type="checkbox" id="tlRem" checked>Auf diesem Gerät angemeldet bleiben</label><div class="tlHint" id="tlH"></div>'+
    '<div class="tlRow">'+(back?'<button id="tlBack">'+(nur?'Zurück zum Spiel':'Zurück')+'</button>':'')+'<button class="pri" id="tlGo">Anmelden</button></div>'+
    '<div class="tlLinks"><button class="tlLink" id="kNeu">Noch kein Konto? Registrieren</button><button class="tlLink" id="kVerg">Passwort vergessen?</button></div><p class="tlSmall" style="text-align:center"><a href="ueber.html">Über das Spiel</a> · <a href="datenschutz.html">Datenschutz und Impressum</a></p>'+(umzug?'</div>':''));
  const m=tl$('kM'),p=tl$('kP'),h=tl$('tlH');(m.value?p:m).focus({preventScroll:true});
  if(umzug){const box=tl$('tlBox');box.classList.add('umz');box.scrollTop=0;tl$('tlGate').scrollTop=0;tl$('kKopie').onclick=e=>kontoLinkKopieren(e.currentTarget)}
  if(note||KONTO.hashErr){h.className='tlHint '+(KONTO.hashErr?'bad':'ok');h.textContent=note||KONTO.hashErr;KONTO.hashErr=''}
  const go=async()=>{
    const mail=m.value.trim().toLowerCase(),pw=p.value;
    if(!kontoMailOk(mail)){h.className='tlHint bad';h.textContent='Bitte eine gültige Mail-Adresse eingeben';m.focus();return}
    if(!pw){h.className='tlHint bad';h.textContent='Bitte das Passwort eingeben';p.focus();return}
    tlBusy(tl$('tlGo'),true,'Melde an…');h.className='tlHint';h.textContent='';
    try{const r=await kontoAuth('token?grant_type=password',{email:mail,password:pw});kontoFromAuth(r,tl$('tlRem').checked);await kontoBegin()}
    catch(e){tlBusy(tl$('tlGo'),false,'Anmelden');h.className='tlHint bad';h.textContent=kontoErr(e);if(e.code==='invalid_credentials'){p.value='';p.focus()}}
  };
  tl$('tlGo').onclick=go;p.addEventListener('keydown',e=>{if(e.key==='Enter')go()});m.addEventListener('keydown',e=>{if(e.key==='Enter')p.focus()});
  if(back)tl$('tlBack').onclick=()=>{if(nur){tlHide();paused=false;TL_LATE=false;return}tlGateOpen(TL_LATE)};tl$('kNeu').onclick=()=>kontoRegister(m.value.trim());tl$('kVerg').onclick=()=>kontoForgot(m.value.trim());
}

// ---------- Registrieren ----------
function kontoRegister(mail){
  tlShow('<h2>Konto erstellen</h2><label>Mail-Adresse</label><input class="tlTx" id="kM" type="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="name@beispiel.de" value="'+tlEsc(mail||'')+'">'+
    '<label>Passwort (mindestens 8 Zeichen)</label><input class="tlTx" id="kP" type="password" autocomplete="new-password">'+
    '<label class="tlChk"><input type="checkbox" id="kShow">Passwort anzeigen</label>'+
    '<label class="tlChk"><input type="checkbox" id="kUpd">Mails bekommen, wenn es große Updates gibt (freiwillig, jederzeit abschaltbar)</label>'+
    '<label class="tlChk"><input type="checkbox" id="kDs">Ich habe die <a href="datenschutz.html" target="_blank" rel="noopener">Datenschutzhinweise</a> gelesen.</label>'+
    '<p class="tlSmall">Unter 16? Dann frag bitte vorher deine Eltern.</p>'+
    '<label class="tlChk"><input type="checkbox" id="tlRem" checked>Auf diesem Gerät angemeldet bleiben</label><div class="tlHint" id="tlH"></div>'+
    '<div class="tlRow"><button id="tlBack">Zurück</button><button class="pri" id="tlGo">Konto erstellen</button></div>');
  const m=tl$('kM'),p=tl$('kP'),h=tl$('tlH');(m.value?p:m).focus();
  tl$('kShow').onchange=()=>{p.type=tl$('kShow').checked?'text':'password'};
  const go=async()=>{
    const mail=m.value.trim().toLowerCase(),pw=p.value;
    if(!kontoMailOk(mail)){h.className='tlHint bad';h.textContent='Bitte eine gültige Mail-Adresse eingeben';m.focus();return}
    if(pw.length<8){h.className='tlHint bad';h.textContent='Das Passwort braucht mindestens 8 Zeichen';p.focus();return}
    if(!tl$('kDs').checked){h.className='tlHint bad';h.textContent='Bitte die Datenschutzhinweise lesen und das Häkchen setzen';return}
    const upd=tl$('kUpd').checked,rem=tl$('tlRem').checked;
    tlBusy(tl$('tlGo'),true,'Erstelle…');h.className='tlHint';h.textContent='';
    try{
      const r=await kontoAuth('signup?redirect_to='+encodeURIComponent(kontoRedirect()),{email:mail,password:pw,data:{update_mails:upd}});
      ls.set('treeline-konto-upd',upd?'1':'0');KONTO.email=mail;
      if(r&&r.access_token){kontoFromAuth(r,rem);await kontoBegin(true);return}
      // „Confirm email“ ist an: erst den Link in der Mail antippen
      tlShow('<h2>Fast fertig!</h2><p>Wir haben eine Mail an <b>'+tlEsc(mail)+'</b> geschickt. Tippe auf den Link darin – dann öffnet sich Treeline und du bist angemeldet.</p>'+
        '<p class="tlSmall">Keine Mail da? Schau im Spam-Ordner nach. Der Link funktioniert nur einmal.</p>'+
        '<div class="tlRow"><button id="tlBack">Zurück</button><button class="pri" id="tlGo">Schon bestätigt – anmelden</button></div>');
      tl$('tlBack').onclick=()=>kontoLogin('',mail);tl$('tlGo').onclick=()=>kontoLogin('',mail);
    }catch(e){tlBusy(tl$('tlGo'),false,'Konto erstellen');h.className='tlHint bad';h.textContent=kontoErr(e)}
  };
  tl$('tlGo').onclick=go;p.addEventListener('keydown',e=>{if(e.key==='Enter')go()});tl$('tlBack').onclick=()=>kontoLogin('',m.value.trim());
}

// ---------- Passwort vergessen / neues Passwort ----------
function kontoForgot(mail){
  tlShow('<h2>Passwort vergessen</h2><p>Gib deine Mail-Adresse ein. Du bekommst einen Link, mit dem du ein neues Passwort festlegst.</p>'+
    '<label>Mail-Adresse</label><input class="tlTx" id="kM" type="email" autocomplete="email" autocapitalize="off" spellcheck="false" value="'+tlEsc(mail||'')+'"><div class="tlHint" id="tlH"></div>'+
    '<div class="tlRow"><button id="tlBack">Zurück</button><button class="pri" id="tlGo">Link schicken</button></div>');
  const m=tl$('kM'),h=tl$('tlH');m.focus();
  tl$('tlGo').onclick=async()=>{
    const v=m.value.trim().toLowerCase();if(!kontoMailOk(v)){h.className='tlHint bad';h.textContent='Bitte eine gültige Mail-Adresse eingeben';return}
    tlBusy(tl$('tlGo'),true,'Schicke…');
    try{await kontoAuth('recover?redirect_to='+encodeURIComponent(kontoRedirect()),{email:v});h.className='tlHint ok';h.textContent='Wenn es ein Konto mit dieser Mail gibt, kommt gleich eine Mail. Spam-Ordner prüfen!'}
    catch(e){h.className='tlHint bad';h.textContent=kontoErr(e)}
    tlBusy(tl$('tlGo'),false,'Link schicken');
  };
  tl$('tlBack').onclick=()=>kontoLogin('',m.value.trim());
}
function kontoNewPassword(){
  tlShow('<h2>Neues Passwort</h2><p>Für '+tlEsc(KONTO.email||'dein Konto')+'</p><label>Neues Passwort (mindestens 8 Zeichen)</label><input class="tlTx" id="kP" type="password" autocomplete="new-password">'+
    '<label class="tlChk"><input type="checkbox" id="kShow">Passwort anzeigen</label><div class="tlHint" id="tlH"></div>'+
    '<div class="tlRow"><button class="pri" id="tlGo">Speichern und weiter</button></div>');
  const p=tl$('kP'),h=tl$('tlH');p.focus();tl$('kShow').onchange=()=>{p.type=tl$('kShow').checked?'text':'password'};
  tl$('tlGo').onclick=async()=>{
    if(p.value.length<8){h.className='tlHint bad';h.textContent='Mindestens 8 Zeichen';return}
    tlBusy(tl$('tlGo'),true,'Speichere…');
    try{await kontoAuth('user',{password:p.value},'PUT',await kontoToken());await kontoBegin()}
    catch(e){tlBusy(tl$('tlGo'),false,'Speichern und weiter');h.className='tlHint bad';h.textContent=kontoErr(e)}
  };
}

// ---------- Nach dem Anmelden: Konto-Stand laden ----------
async function kontoBegin(neu){
  tlShow('<img class="tlLogo" src="img/logo.png" alt="Treeline"><h2>Konto</h2><p>'+tlEsc(KONTO.email)+'</p><p>Spielstand wird geladen…</p>');
  let r;
  try{r=await kontoRpc('treeline_konto_laden')}
  catch(e){
    if(svOffline(e)&&!e.code&&!e.http){return kontoOffline()}
    await kontoSignOut();return kontoLogin(kontoErr(e.http===404?Object.assign(e,{code:'PGRST202'}):e));
  }
  if(!r||!r.ok){await kontoSignOut();return kontoLogin(kontoErr({code:(r&&r.fehler)||''}))}
  // vorher mit Code angemeldet (Wechsel aus den Einstellungen)? Dann den Code gleich übernehmen
  if(SAVE.code&&!SAVE.konto&&SAVE.code[0]!=='@'){KONTO.prevCode=SAVE.code;try{saveNow('wechsel',true);for(let i=0;i<20&&SAVE.uploading;i++)await new Promise(q=>setTimeout(q,150))}catch(e){}}
  kontoUse();KONTO.updates=!!r.update_mails;
  // Häkchen aus der Registrierung: an = Ja (Dankes-Mail). Leer ist kein Nein – gefragt wird dann beim nächsten Mal.
  const want=ls.get('treeline-konto-upd');if(want!=null){ls.del('treeline-konto-upd');if(want==='1')await kontoSetUpdates(true,true);else if(typeof UPDATEMAIL!=='undefined')UPDATEMAIL.spaeter()}
  const leer=!r.spielstand||!Object.keys(r.spielstand).length;
  if(KONTO.prevCode)return kontoTakeCode(KONTO.prevCode,r);
  if(leer)return kontoEmpty(neu);
  const pick=savePickNewest(r.spielstand,r.geaendert_ms);saveBegin(pick.s,pick.from);
  tlFinish('Angemeldet als '+KONTO.email);
}
function kontoUse(){SAVE.konto=true;SAVE.code='@'+KONTO.uid;SAVE.token='konto';SAVE.guest=false;SAVE.status='';ls.del('treeline-login');ss.del('treeline-login')}
function kontoOffline(){
  // ohne Internet mit dem Stand auf diesem Gerät weiter (wie beim Code)
  kontoUse();const local=ls.json(saveKey(SAVE.code));SAVE.pending=!!local;SAVE.status='offline';SAVE.offlineWarned=true;saveBegin(local,'geraet');
  tlFinish('Ohne Internet – du spielst mit dem Stand auf diesem Gerät weiter');
}

// Leeres Konto: Code übernehmen, Gerät-Stand übernehmen oder neu anfangen
function kontoEmpty(neu){
  const old=saveHasLegacy();
  tlShow('<h2>'+(neu?'Konto erstellt!':'Dein Konto ist noch leer')+'</h2><p>Woher soll dein Spielstand kommen?</p>'+
    (TL_NUR_MAIL?'':'<button class="tlMailBtn" id="kCode">Ich habe einen Spielercode<small>Code + PIN eingeben – der Stand wandert ins Konto</small></button>')+
    (old?'<button class="tlMailBtn" id="kGer">Stand von diesem Gerät übernehmen<small>was du hier bisher gespielt hast</small></button>':'')+
    '<button class="tlMailBtn" id="kNeu">Neu anfangen</button>');
  if(tl$('kCode'))tl$('kCode').onclick=()=>kontoTakeCode(ls.get('treeline-zuletzt')||'');
  // alter Stand dieses Geräts → Freie Jagd ohne Moduswahl (nur „Neu anfangen“ fragt nach dem Modus)
  if(old)tl$('kGer').onclick=()=>{const s=saveMigrate(saveFromLegacy());s.t=Date.now();s.spielmodus='frei';saveBegin(s,'uebernahme');SAVE.pending=true;ls.set(saveKey(SAVE.code),JSON.stringify(s));tlFinish('Spielstand von diesem Gerät liegt jetzt in deinem Konto');setTimeout(()=>saveNow('konto',true),50)};
  tl$('kNeu').onclick=()=>{const s=saveMigrate({v:1,keys:{}});s.t=Date.now();saveBegin(s,'neu');SAVE.pending=true;tlFinish('Willkommen, '+KONTO.email);setTimeout(()=>saveNow('konto',true),50)};
}
// Spielercode + PIN → Stand ins Konto, Code wird gelöscht
function kontoTakeCode(code,loaded){
  const pre=code||'';
  tlShow('<h2>Spielercode übernehmen</h2><p>Dein Spielstand wandert in das Konto <b>'+tlEsc(KONTO.email)+'</b>. Danach wird der Code gelöscht – du meldest dich ab dann mit Mail an.</p>'+
    '<label>Spielercode</label>'+tlCodeInput('tlC',pre)+'<label>PIN (4 Ziffern)</label>'+tlPinInput('tlP')+'<div class="tlHint" id="tlH"></div>'+
    '<div class="tlRow"><button id="tlBack">'+(loaded&&KONTO.prevCode?'Später':'Zurück')+'</button><button class="pri" id="tlGo">Übernehmen</button></div>');
  const c=tl$('tlC'),p=tl$('tlP'),h=tl$('tlH');tlUpper(c);tlDigits(p);(pre?p:c).focus();
  const go=async()=>{
    const cd=codeClean(c.value),pin=p.value,prob=codeProblem(cd);
    if(prob){h.className='tlHint bad';h.textContent=prob;return}
    if(!tlPinOk(pin)){h.className='tlHint bad';h.textContent='Die PIN hat 4 Ziffern';p.focus();return}
    tlBusy(tl$('tlGo'),true,'Übernehme…');h.className='tlHint';h.textContent='';
    let r;try{r=await kontoRpc('treeline_uebernehmen',{p_code:cd,p_pin:pin})}catch(e){r={ok:false,fehler:svOffline(e)&&!e.http?'offline':(e.code||'fehler')}}
    tlBusy(tl$('tlGo'),false,'Übernehmen');
    if(r&&r.ok){
      // alter Code: Gerät-Daten aufräumen
      ls.del(saveKey(cd));ls.del('treeline-konflikt:'+cd);if(ls.get('treeline-zuletzt')===cd)ls.del('treeline-zuletzt');KONTO.prevCode=null;
      const pick=savePickNewest(r.spielstand,r.geaendert_ms);saveBegin(pick.s,pick.from);
      tlFinish(r.code_neuer===false?'Code '+cd+' gelöscht – dein Konto hatte schon einen neueren Spielstand, der bleibt':'Code '+cd+' übernommen – dein Spielstand liegt jetzt im Konto');return}
    h.className='tlHint bad';p.value='';p.focus();const f=r&&r.fehler;
    h.textContent=f==='pin'?'PIN falsch – noch '+r.rest+(r.rest===1?' Versuch':' Versuche')+', dann 10 Minuten Pause':
      f==='gesperrt'?'Zu oft falsch – Code für '+Math.ceil((r.sekunden||600)/60)+' Minuten gesperrt':
      f==='unbekannt'?'Diesen Code gibt es nicht (oder er wurde schon übernommen).':
      f==='offline'?'Keine Verbindung zum Server.':'Das hat nicht geklappt ('+(f||'Fehler')+').';
  };
  tl$('tlGo').onclick=go;p.addEventListener('keydown',e=>{if(e.key==='Enter')go()});
  tl$('tlBack').onclick=()=>{
    if(loaded&&KONTO.prevCode){ // Wechsel aus den Einstellungen abgebrochen: Konto-Stand laden wie sonst
      KONTO.prevCode=null;const leer=!loaded.spielstand||!Object.keys(loaded.spielstand).length;
      if(leer){const s=saveCollect();s.t=Date.now();saveBegin(s,'uebernahme');SAVE.pending=true;tlFinish('Angemeldet als '+KONTO.email+' – dein bisheriger Stand liegt jetzt im Konto');setTimeout(()=>saveNow('konto',true),50);return}
      const pick=savePickNewest(loaded.spielstand,loaded.geaendert_ms);saveBegin(pick.s,pick.from);tlFinish('Angemeldet als '+KONTO.email);return}
    kontoEmpty(false)};
}

// ---------- Beim Start: gespeicherte Konto-Sitzung oder Link aus der Mail ----------
{const _g=tlGateStart;tlGateStart=async function(){
  if(!kontoOn)return _g.apply(this,arguments);
  if(tl$('tlGate').classList.contains('on'))return;
  if(KONTO.hash){const h=KONTO.hash;KONTO.hash=null;kontoFromAuth(h,true);
    tlShow('<img class="tlLogo" src="img/logo.png" alt="Treeline"><h2>Konto</h2><p>Wird geprüft…</p>');
    try{const u=await kontoAuth('user',null,'GET',KONTO.sess.access);KONTO.email=u.email||'';KONTO.uid=u.id||'';KONTO.sess.email=KONTO.email;KONTO.sess.uid=KONTO.uid;kontoSave()}
    catch(e){await kontoSignOut();return kontoLogin(kontoErr(e))}
    if(h.type==='recovery')return kontoNewPassword();
    return kontoBegin(h.type==='signup');
  }
  const st=kontoStored();
  if(st){KONTO.sess=st;KONTO.remember=st.remember;KONTO.email=st.email||'';KONTO.uid=st.uid||'';
    tlShow('<img class="tlLogo" src="img/logo.png" alt="Treeline"><h2>Konto</h2><p>'+tlEsc(KONTO.email)+'</p><p>Wird geladen…</p>');
    try{await kontoToken(true)}catch(e){
      if(svOffline(e)&&!e.http)return kontoOffline();
      ls.del('treeline-konto');ss.del('treeline-konto');KONTO.sess=null;return kontoLogin('Bitte neu anmelden.',KONTO.email)}
    return kontoBegin();
  }
  if(KONTO.hashErr)return kontoLogin();
  if(TL_NUR_MAIL){ls.del('treeline-login');ss.del('treeline-login');return kontoLogin()}
  return _g.apply(this,arguments);
}}

// ---------- Einstellungen: Konto-Bereich ----------
async function kontoSetUpdates(v,quiet){
  try{
    let r;try{r=await UPDATEMAIL.antwort(v);if(!quiet)msg(UPDATEMAIL.hinweis(r),5);UPDATEMAIL.nachJa(r,quiet)}
    catch(e){if(e.http!==404)throw e;   // SQL für Update-Mails noch nicht eingerichtet: nur das Häkchen merken
      r=await kontoRpc('treeline_konto_einstellungen',{p_update_mails:!!v});if(r&&r.ok){KONTO.updates=!!r.update_mails;if(!quiet)msg('Gespeichert',2)}}
  }catch(e){if(!quiet)msg('Konnte nicht speichern – kein Internet?',2.5)}
  saveStatusRender();
}
function kontoConfirmDelete(){
  document.getElementById('settings').style.display='none';draft=null;
  tlShow('<h2>Konto löschen?</h2><p>Dein Konto (<b>'+tlEsc(KONTO.email)+'</b>) und dein Spielstand werden <b>endgültig</b> gelöscht. Das kann niemand rückgängig machen.</p>'+
    '<label>Zum Bestätigen LÖSCHEN eintippen</label><input class="tlTx" id="kX" autocomplete="off" autocapitalize="characters"><div class="tlHint" id="tlH"></div>'+
    '<div class="tlRow"><button id="tlBack">Abbrechen</button><button class="pri" id="tlGo">Endgültig löschen</button></div>');
  tl$('tlBack').onclick=()=>{tlHide();paused=false};
  tl$('tlGo').onclick=async()=>{
    const h=tl$('tlH');if(tl$('kX').value.trim().toUpperCase()!=='LÖSCHEN'){h.className='tlHint bad';h.textContent='Bitte genau LÖSCHEN eintippen';return}
    tlBusy(tl$('tlGo'),true,'Lösche…');
    let r;try{r=await kontoRpc('treeline_konto_loeschen')}catch(e){r={ok:false,fehler:kontoErr(e)}}
    if(!r||!r.ok){tlBusy(tl$('tlGo'),false,'Endgültig löschen');h.className='tlHint bad';h.textContent=(r&&r.fehler)||'Fehler';return}
    ls.del(saveKey(SAVE.code));ls.del('treeline-revier:'+SAVE.code);ls.del('treeline-sync:'+SAVE.code);ls.del('treeline-gesendet:'+SAVE.code);ls.del('treeline-konto');ss.del('treeline-konto');
    if(typeof DREI!=='undefined'&&DREI.geraetLeeren)DREI.geraetLeeren();else for(const k of SAVE_LEGACY)if(k!=='ansitz-tut1')ls.del(k);
    KONTO.sess=null;SAVE.konto=false;SAVE.code=SAVE.token=null;SAVE.gateDone=false;
    tlShow('<h2>Konto gelöscht</h2><p>Dein Konto und dein Spielstand sind gelöscht. Das Spiel startet neu…</p>');
    setTimeout(()=>{try{location.reload()}catch(e){}},2000);
  };
}
(()=>{try{
  const row=document.querySelector('#svBox .sRow');if(!row)return;
  const add=(id,txt,fn)=>{const b=document.createElement('button');b.className='sec';b.id=id;b.textContent=txt;b.addEventListener('click',fn);row.appendChild(b);return b};
  if(kontoOn){
    add('svMail','Mit Mail sichern',()=>{document.getElementById('settings').style.display='none';draft=null;TL_LATE=true;kontoLogin('Melde dich an oder erstelle ein Konto. Dein Spielstand kommt mit.')});
    add('svDel','Konto löschen',()=>kontoConfirmDelete());
    const k=document.createElement('label');k.id='svKonto';k.innerHTML='<input type="checkbox" id="svUpd"><span>Mails bei großen Updates bekommen<small id="svUpdT"></small></span>';row.parentNode.insertBefore(k,row.nextSibling);
    document.getElementById('svUpd').addEventListener('change',e=>kontoSetUpdates(e.target.checked));
  }
  const a=document.createElement('a');a.className='svDs';a.href='datenschutz.html';a.target='_blank';a.rel='noopener';a.textContent='Datenschutz und Impressum';
  document.getElementById('svBox').appendChild(a);
}catch(e){console.warn('Konto-Einstellungen:',e&&e.message)}})();
{const _r=saveStatusRender;saveStatusRender=function(){const r=_r.apply(this,arguments);try{
  const on=kontoOn&&SAVE.konto,show=(id,v)=>{const e=document.getElementById(id);if(e)e.style.display=v?'':'none'};
  show('svMail',kontoOn&&!SAVE.konto&&!TL_NUR_MAIL);if(TL_NUR_MAIL){const ci=document.getElementById('svIn');if(ci)ci.style.display='none'}show('svDel',on);show('svKonto',on);const u=document.getElementById('svUpd');if(u)u.checked=!!KONTO.updates;const um=document.getElementById('svUpdT');if(um)um.textContent=KONTO.updates&&!KONTO.mailOk?' – noch nicht aktiv, bitte einmal aus- und wieder einschalten':'';
  const li=document.getElementById('svIn');if(li&&SAVE.konto)li.style.display='none';
}catch(e){}return r}}
