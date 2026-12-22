'use strict';
// ===================== Knopf „Revier (Test)“ / „Zurück zur Insel“ – NUR im Testordner =====================
// Beide Spielarten haben eigene Speicher (tltest: und tlrevier:). Vor dem Wechsel wird gespeichert.
(()=>{const rev=!!window.TL_REVIER,css=document.createElement('style');css.textContent=`
#rvKnopf{position:fixed;left:170px;top:max(14px,env(safe-area-inset-top));z-index:9;display:block;min-height:38px;padding:0 18px;border-radius:12px;background:rgba(46,104,58,.72);border:1px solid rgba(214,240,190,.55);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;font:700 17px 'Barlow Condensed',sans-serif;cursor:pointer;white-space:nowrap}
#rvKnopf.insel{background:rgba(32,84,110,.72);border-color:rgba(180,225,250,.5)}
body.optic #rvKnopf,body.drive #rvKnopf,body.wkov #rvKnopf,body.rvLeise #rvKnopf{display:none}`;document.head.appendChild(css);
const b=document.createElement('button');b.id='rvKnopf';b.type='button';b.className=rev?'insel':'';b.textContent=rev?'Zurück zur Insel':'Revier (Test)';document.body.appendChild(b);
// rechts neben die kleine Karte rücken
setInterval(()=>{const m=document.getElementById('mmCv'),r=m&&m.getBoundingClientRect();if(r&&r.width>20)b.style.left=Math.round(r.right+14)+'px'},1500);
for(const e of ['pointerdown','touchstart','mousedown'])b.addEventListener(e,x=>x.stopPropagation(),{passive:true});
b.addEventListener('click',e=>{e.stopPropagation();b.textContent='Lädt …';try{if(typeof started!=='undefined'&&started&&SAVE.gateDone)saveNow('wechsel')}catch(x){console.warn('Speichern',x)}
  setTimeout(()=>{location.href=location.pathname.replace(/[^/]*$/,'')+(rev?'':'?revier=1')},60)})})();
