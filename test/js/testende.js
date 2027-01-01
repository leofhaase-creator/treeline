'use strict';
// ===================== Testordner: Speicher ohne Konto – läuft NACH allen Spiel-Skripten =====================
// Im echten Spiel liegen die drei Modi und die Präparate im Konto-Stand. Im Testordner liegen sie weiter einzeln im Gerät
// (tltest: Insel, tlrevier: Revier) – die vorhandenen Test-Stände bleiben, wie sie sind.
if(!window.TL_TESTORDNER)throw new Error('testende.js gehört nur in den Testordner');
(()=>{
const lies=(pre,k)=>{try{const v=localStorage[pre+k];return v?JSON.parse(v):null}catch(e){return null}},KEY='treeline-praep';   // über die Eigenschaft: ohne Präfix
DREI.alle=()=>{const g=lies('tltest:','treeline-gast'),v=lies('tltest:','treeline-modi'),o=DREI.teile(g);
  if(v&&v.modusAblage)for(const k of ['frei','story'])if(v.modusAblage[k]&&!o[k])o[k]=v.modusAblage[k];
  const r=lies('tlrevier:','treeline-gast');if(r)o.revier=r;
  for(const [m,pre] of [['frei','tltest:'],['revier','tlrevier:']]){const p=lies(pre,KEY);if(Array.isArray(p))o[m]=Object.assign({},o[m],{praeparate:p})}
  return o};
PRAEPARATE.S.laden=()=>{const p=lies(window.TL_PRAEFIX,KEY);return Array.isArray(p)?p:[]};
PRAEPARATE.S.sichern=L=>{try{localStorage.setItem(KEY,JSON.stringify(L));return true}catch(e){return false}};
// Der ganze Stand liegt unter „treeline-gast“ (testhilfen.js). Beim Wechsel Freie Jagd ↔ Story muss auch dort der neue Modus stehen.
{const _w=TLMODUS_wechsel;TLMODUS_wechsel=function(m){if(m===TLMODUS.modus||TLMODUS.wechselt)return _w.apply(this,arguments);
  const _a=saveApply;saveApply=function(z){saveApply=_a;const r=_a.apply(this,arguments);localStorage.setItem('treeline-gast',JSON.stringify(z));return r};return _w.apply(this,arguments)}}
})();

// Baupläne gratis: erst jetzt, wenn alle Spielstand-Erweiterungen eingehängt sind (testhilfen.js)
try{tFreiEinbau()}catch(e){console.warn('Baupläne gratis',e)}
