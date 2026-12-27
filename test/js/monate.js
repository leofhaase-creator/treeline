'use strict';
// ===================== Zeitangaben in Monaten – NUR im Testordner =====================
// 1 Spieltag = 1 Monat. Die Werte bleiben gleich, nur die Texte sagen „Monat“ statt „Tag“ (Futter, Salz, Schlafen, Trophäen, Auswertung, Marken). Angaben in Stunden bleiben.
const MONATE=(()=>{
const datum=n=>{const a=JL.abs()-(tdTag()-n),m=((a%12)+12)%12;return JL.MON[m]+' · Jahr '+Math.max(1,Math.floor(a/12))};   // Tageszähler → Monat und Jahr
const text=t=>!/tag/i.test(t)?t:t.replace(/ \(Spieltag \d+\)/g,'').replace(/· Tag (\d+)/g,(m,n)=>'· '+datum(+n)).replace(/Tag (\d+) beginnt/g,(m,n)=>datum(+n)+' beginnt')
  .replace(/(^|[^\d,])1 (?:Spielt|T)ag(?:e|en)?(?![a-zäöüß])/g,'$11 Monat').replace(/(\d) (?:Spielt|T)agen(?![a-zäöüß])/g,'$1 Monaten').replace(/(\d) (?:Spielt|T)age(?![a-zäöüß])/g,'$1 Monate').replace(/Spieltage/g,'Monate').replace(/Spieltag/g,'Monat');
{const _m=msg;msg=function(t,d){return _m(typeof t==='string'?text(t):t,d)}}
const OV='#krgOv,#krgCarry,#sleepOv,#revOv,#htOv,#settings,#bauOv,#wkOv,#shopOv,#mkOv,#act,#report,#rvFen';
const nur=n=>{if(n.nodeType===3){const t=text(n.data);if(t!==n.data)n.data=t}else if(n.nodeType===1&&!/^(SCRIPT|STYLE)$/.test(n.tagName))for(const k of n.childNodes)nur(k)};
new MutationObserver(L=>{for(const m of L){const o=m.target.nodeType===1?m.target:m.target.parentElement;if(!o||!/tag/i.test(m.type==='characterData'?m.target.data:o.textContent)||!o.closest(OV))continue;for(const n of m.addedNodes)nur(n);if(m.type==='characterData')nur(m.target)}}).observe(document.body,{childList:true,characterData:true,subtree:true});
return {text,datum}})();
