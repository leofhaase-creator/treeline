'use strict';
// ===================== Update-Mails: einmal fragen (Ja / Nein) =====================
// Kommt nach der Anmeldung, vor der Moduswahl. Die Antwort liegt beim Konto auf dem Server (supabase/treeline_mails.sql),
// nicht im Spielstand. Ohne Internet oder ohne eingerichtetes SQL geht es einfach weiter. Ein globaler Name: UPDATEMAIL.
const UPDATEMAIL=(()=>{
  let offen=false,spaeter=false;
  const css=document.createElement('style');css.textContent='#tlGate .umWahl button{min-height:58px;font-size:22px}';document.head.appendChild(css);
  const hinweis=r=>r.mail==='gesendet'?'Wir haben dir eine Mail geschickt. Tippe darin auf „Ja, bestätigen“.':
    r.mail==='bestaetigt'?'Du bekommst Mails bei großen Updates':
    r.mail==='aus'?'Keine Update-Mails':'Gemerkt. Die Mail zum Bestätigen konnte gerade nicht verschickt werden – später in den Einstellungen aus- und wieder einschalten.';
  // Antwort speichern (auch für das Häkchen bei der Registrierung und in den Einstellungen)
  async function antwort(ja){
    const r=await kontoRpc('treeline_mail_antwort',{p_ja:!!ja});if(!r||!r.ok)throw new Error((r&&r.fehler)||'fehler');
    KONTO.updates=!!r.update_mails;KONTO.mailOk=r.mail==='bestaetigt';return r;
  }
  function frage(){
    return new Promise(fertig=>{
      tlShow('<img class="tlLogo" src="img/logo.png" alt="Treeline"><h2>Mails bei großen Updates?</h2>'+
        '<p>Dürfen wir dir schreiben, wenn es etwas Großes Neues in Treeline gibt? Vorher bekommst du eine Mail zum Bestätigen. Abmelden kannst du jederzeit.</p>'+
        '<p class="tlSmall">Unter 16? Dann frag bitte vorher deine Eltern. <a href="datenschutz.html" target="_blank" rel="noopener">Datenschutz</a></p>'+
        '<div class="tlHint" id="tlH"></div><div class="tlRow umWahl"><button id="umJa">Ja</button><button id="umNein">Nein</button></div>');
      const sende=async ja=>{
        const h=tl$('tlH');tl$('umJa').disabled=tl$('umNein').disabled=true;h.className='tlHint';h.textContent='Speichere…';
        let note='';try{note=hinweis(await antwort(ja))}catch(e){note=''}   // nicht gespeichert → beim nächsten Mal noch einmal fragen
        fertig(note);
      };
      tl$('umJa').onclick=()=>sende(true);tl$('umNein').onclick=()=>sende(false);
    });
  }
  async function pruefen(){
    let r;try{r=await kontoRpc('treeline_mail_status')}catch(e){return ''}
    if(!r||!r.ok)return '';
    KONTO.updates=!!r.will;KONTO.mailOk=!!r.bestaetigt;
    if(r.gefragt||spaeter)return '';
    return frage();
  }
  {const _f=tlFinish;tlFinish=function(note){
    const das=this,args=Array.from(arguments);
    if(!kontoOn||!SAVE.konto||SAVE.status==='offline')return _f.apply(das,args);
    if(offen)return;offen=true;
    pruefen().catch(()=>'').then(extra=>{offen=false;_f.apply(das,args);if(extra)setTimeout(()=>msg(extra,6),4200)});
  }}
  return {antwort,hinweis,spaeter(){spaeter=true}};
})();
