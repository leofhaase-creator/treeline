'use strict';
// ===================== Revier oder Insel? Läuft als Erstes (index.html und shop.html) =====================
// Die Seite ?revier=1 öffnet nur mit einer einmaligen Übergabe von der Startseite (Anmeldung + Moduswahl) – sonst geht es dorthin zurück.
// So fragt ein Wechsel nicht noch einmal nach, und jedes neue Öffnen (auch ein altes Lesezeichen) zeigt wieder die Moduswahl.
// TL_BOOT = Revier-Stand, den revier_daten.js und revier_sitze.js schon beim Laden brauchen. TL_ZIEL = gewünschter Insel-Modus.
// Im Testordner setzt testordner.sh TL_REVIER, TL_BOOT und TL_ZIEL selbst.
(()=>{
  if(window.TL_TESTORDNER)return;
  let imLaden=false;try{imLaden=window.parent!==window&&!!window.parent.TL_REVIER}catch(e){}
  window.TL_REVIER=imLaden||/[?&]revier=1(&|$)/.test(location.search);
  // Im Revier eigene Geräte-Schlüssel: nichts davon vermischt sich mit Freier Jagd und Story
  if(window.TL_REVIER){const EIGEN=['ansitz-shop1','ansitz-cfg5','treeline-wp','treeline-zero','treeline-quad','ansitz-tut1','treeline-modi','treeline-ferne'];
    const S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem,k=x=>EIGEN.includes(x)?'tlr:'+x:x;
    window.TL_ROH_DEL=x=>{r.call(localStorage,x);r.call(sessionStorage,x)};   // Abmelden: auch die Schlüssel der Insel löschen
    S.getItem=function(x){return g.call(this,k(x))};S.setItem=function(x,v){return s.call(this,k(x),v)};S.removeItem=function(x){return r.call(this,k(x))}}
  if(imLaden)return;
  let h=null;try{h=JSON.parse(sessionStorage.getItem('treeline-weiter')||'null');sessionStorage.removeItem('treeline-weiter')}catch(e){}
  if(!window.TL_REVIER){if(h&&(h.z==='frei'||h.z==='story'))window.TL_ZIEL=h.z;return}
  if(!h||h.z!=='revier'||!h.c){const q=location.search.replace(/([?&])(revier|modus)=[^&]*&?/g,'$1').replace(/[?&]$/,'');location.replace(location.pathname+q+location.hash);return}
  try{const env=JSON.parse(localStorage.getItem('treeline-save:'+h.c)||'null');window.TL_BOOT=env&&env.modusAblage&&env.modusAblage.revier||null}catch(e){window.TL_BOOT=null}
})();
