'use strict';
// ===================== Magazine (Update 12/2026) =====================
// Je Büchse (nicht Kipplauf): kurzes Magazin (−1 Patrone, schneller nachladen), normales (Standard, immer da), langes (+2 Patronen, längeres Nachladen).
// Kaufen im Waffenschrank unter „Magazine“, ausrüsten unter „Ausrüsten“.
// Ausrüstung (SH, wird mit dem Spielstand als „ausruestung“ gespeichert):
//   SH.magazine = ['r308_lang','w65_kurz', …]   gekaufte Magazine (fehlt in alten Ständen → [])
//   SH.fit[waffe].magazin = 'kurz' | 'lang' | null (normal)
// Wird im Spiel (index.html, nach modi.js) und im Laden (shop.html) geladen.
const MAGZ={
  typen:{
    kurz:{name:'Kurzes Magazin',kurz:'kurz',d:-1,rel:.85,preis:120,text:'Eine Patrone weniger, liegt flach an – etwas schneller nachgeladen.'},
    lang:{name:'Langes Magazin',kurz:'lang',d:2,rel:1.3,preis:240,text:'Zwei Patronen mehr, ragt unten heraus – Nachladen dauert etwas länger.'}},
  ohne:['kipp'],   // Kipplauf: ein Schuss, kein Magazin
  geht:wid=>!MAGZ.ohne.includes(wid),
  hat:(S,wid,t)=>!!(S&&Array.isArray(S.magazine)&&S.magazine.includes(wid+'_'+t)),
  wahl:(S,wid)=>{const f=S&&S.fit&&S.fit[wid],t=f&&f.magazin;return t&&MAGZ.typen[t]&&MAGZ.geht(wid)&&MAGZ.hat(S,wid,t)?t:null}
};

// ---------- Im Spiel: Magazingröße und Nachladezeit auf die Waffen übertragen ----------
if(typeof applyShop==='function'&&typeof WEAPONS==='object'){
  window.magzAnwenden=function(){
    if(typeof SH==='undefined'||!SH)return;
    for(const k in WEAPONS){const w=WEAPONS[k];if(w.mag0==null){w.mag0=w.mag;w.reload0=w.reload}
      const t=MAGZ.wahl(SH,k),T=t&&MAGZ.typen[t];w.mag=Math.max(1,w.mag0+(T?T.d:0));w.reload=w.reload0*(T?T.rel:1)}
    if(mag>W().mag)mag=W().mag;
  };
  {const _a=applyShop;applyShop=function(){const r=_a.apply(this,arguments);magzAnwenden();mag=Math.min(W().mag,shopRounds());if(typeof renderAmmo==='function')try{renderAmmo()}catch(e){}return r}}
  try{magzAnwenden()}catch(e){}
  // Story-Modus: Knoten im Forschungsbaum (Ast Ausrüstung), sonst wären die Magazine sofort kaufbar
  if(typeof TLPROG!=='undefined'&&Array.isArray(TLPROG.knoten)&&!TLPROG.knoten.some(k=>k.id==='magazine'))
    TLPROG.knoten.push({id:'magazine',ast:'ausr',col:7,lv:5,fp:1,name:'Magazine',text:'Kurzes (−1, schneller) oder langes Magazin (+2 Patronen) für jede Büchse.',dinge:{magazine:['kurz','lang']}});
}
