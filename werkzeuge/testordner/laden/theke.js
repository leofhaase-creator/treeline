'use strict';
// Design 1 „Theke“: Regalwand hinter dem Tresen, die Ware steht sichtbar da. Antippen legt sie auf den Tresen.
(()=>{
let css=`
.d-theke{--li:rgba(255,230,200,.16);background:#1a120c repeating-linear-gradient(90deg,#21170f 0 118px,#160f09 118px 121px,#1d140d 121px 240px,#150e08 240px 243px)}
.d-theke header{display:flex;align-items:center;gap:14px;padding:8px 16px;background:linear-gradient(#3b2615,#2a1a0e);border-bottom:3px solid #100a05;box-shadow:0 4px 14px rgba(0,0,0,.5);z-index:2}
.d-theke .schild{font-size:26px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;padding:2px 14px;border:2px solid #c89b5c;border-radius:6px;color:#f0d9ae;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.d-theke nav{display:flex;gap:6px;padding:8px 16px 4px;overflow-x:auto;flex:0 0 auto;scrollbar-width:none}
.d-theke nav button{flex:0 0 auto;border-radius:6px;background:linear-gradient(#5a3d22,#3f2a16);border-color:#73502c;text-transform:uppercase;letter-spacing:.8px}
.d-theke nav button.an{background:var(--akz);border-color:#ff9a6a;color:#fff}
.d-theke .wand{flex:1;padding:8px 16px 26px;display:grid;grid-template-columns:repeat(auto-fill,minmax(188px,1fr));align-content:start;grid-auto-rows:max-content;gap:14px 0}
.d-theke .wand.breit{grid-template-columns:repeat(auto-fill,minmax(360px,1fr))}
.d-theke .platz{display:flex;flex-direction:column;align-items:stretch;min-height:0;border:0;background:none;padding:0;border-radius:0}
.d-theke .ware{height:118px;padding:6px 14px 0;background:radial-gradient(60% 75% at 50% 75%,rgba(255,205,140,.16),transparent 75%);display:flex;align-items:flex-end}
.d-theke .breit .ware{height:128px}
.d-theke .ware .wbild{filter:drop-shadow(0 10px 6px rgba(0,0,0,.6))}.d-theke .ware .wbild{object-position:50% 100%}.d-theke .ware{justify-content:center}.d-theke .ware .wbild.karte{width:auto;height:auto;max-width:100%;max-height:100%;margin:0 auto;border:5px solid #6b4a28;border-radius:3px;box-shadow:0 8px 14px rgba(0,0,0,.6)}
.d-theke .brett{height:14px;background:linear-gradient(#a8743f,#6d4522 45%,#3c2411);box-shadow:0 8px 12px rgba(0,0,0,.55)}
.d-theke .etikett{align-self:center;position:relative;margin-top:7px;max-width:calc(100% - 16px);min-height:46px;padding:3px 12px;border-radius:4px;background:#eee0c2;color:#2b1c0f;text-align:center;box-shadow:0 3px 8px rgba(0,0,0,.45)}
.d-theke .etikett b{display:block;font-size:16px;line-height:1.1}.d-theke .etikett span{display:flex;gap:5px;justify-content:center;align-items:center;font-size:17px;font-weight:700;font-variant-numeric:tabular-nums}
.d-theke .platz.hat .etikett{background:#2f4a26;color:#d9f2c8}.d-theke .platz.zu .etikett{background:#2a231b;color:var(--sperr);border:1px dashed var(--sperr)}.d-theke .platz.zu .wbild{filter:grayscale(1) brightness(.45)}
.d-theke .platz.teuer .etikett span{color:#a3301a;font-size:15px}
.d-theke .platz:hover .ware{background:radial-gradient(65% 80% at 50% 75%,rgba(255,205,140,.32),transparent 75%)}
.d-theke .tresen{height:16px;flex:0 0 auto;background:linear-gradient(#b9834a,#5d3a1c);border-top:2px solid #d9a466}
.d-theke .schirm{position:absolute;inset:0;background:rgba(8,5,3,.72);z-index:5;display:flex;align-items:flex-end;justify-content:center}
.d-theke .platte{width:min(1060px,100%);height:min(88%,540px);display:grid;grid-template-columns:1.15fr 1fr;gap:18px;padding:16px 20px;position:relative;border-top:10px solid #b9834a;border-radius:14px 14px 0 0;background:linear-gradient(#4a2f19,#24160b);box-shadow:0 -16px 50px rgba(0,0,0,.7);animation:th-auf .22s ease-out}
@keyframes th-auf{from{transform:translateY(40px);opacity:0}}
.d-theke .links{display:flex;flex-direction:column;justify-content:center;background:radial-gradient(55% 45% at 50% 62%,rgba(255,215,160,.2),transparent 75%);min-height:0}
.d-theke .links .dreh{max-height:100%;margin:auto}
.d-theke .rechts{display:flex;flex-direction:column;gap:7px;min-height:0}.d-theke .rechts h2{font-size:25px;line-height:1.05;padding-right:52px}
.d-theke .unter{color:var(--m);font-size:16px}.d-theke .txt{font-size:16px;line-height:1.3}.d-theke .fuss{margin-top:auto;display:flex;flex-direction:column;gap:4px}
.d-theke .platte>.zuk{position:absolute;right:10px;top:8px;padding:0;width:44px;display:grid;place-items:center}
.d-theke .ruestwand{flex:1;padding:8px 16px 20px}
@media (min-height:700px){.d-theke .wand{grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:24px 0}.d-theke .wand.breit{grid-template-columns:repeat(auto-fill,minmax(360px,1fr))}.d-theke .ware{height:132px}.d-theke .breit .ware{height:112px}.d-theke .breit .ware:has(.karte){height:180px}.d-theke .etikett b{font-size:18px}}
@media (max-height:520px){.d-theke header{padding:3px 10px}.d-theke .schild{font-size:20px}.d-theke nav{padding:4px 10px 2px}.d-theke .wand{padding:2px 10px 12px;gap:8px 0}.d-theke .ware,.d-theke .breit .ware{height:92px}.d-theke .tresen{height:8px}
 .d-theke .platte{height:100%;border-top-width:6px;border-radius:0;padding:8px 14px;gap:14px}.d-theke .rechts{gap:4px}.d-theke .rechts h2{font-size:21px}.d-theke .txt{font-size:14px;line-height:1.2}.d-theke .unter{font-size:14px}.d-theke .werte{font-size:14px;gap:1px 8px}.d-theke .ld-konto b{font-size:22px}}
`;
css+=`.d-theke .platte{grid-template-rows:minmax(0,1fr)}.d-theke .rechts{min-height:0;overflow-y:auto}.d-theke .rechts>*{flex-shrink:0}.d-theke .fuss{position:sticky;bottom:0;background:#2c1b0d;padding-top:4px}`;
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css}));
LADEN.designs.theke=c=>{const {h,ui}=c,root=c.wurzel;
  root.append(h('header',null,h('div',{class:'schild'},c.name),c.kontoFeld(),c.kopfKnoepfe()));
  const kats=c.kats();if(kats.length>1)root.append(h('nav',{'data-reiter':1},kats.map(k=>h('button',{class:ui.kat===k.id?'an':'',onclick:()=>{ui.kat=k.id;ui.wahl=null;c.neu()}},k.name))));
  if(ui.kat==='ruesten')root.append(h('div',{class:'ruestwand','data-scroll':'r'},c.ruesten()));
  else{const liste=c.waren(ui.kat);
    // Im Regal das beschnittene Bild (…_k), damit die Ware auf dem Brett steht
    const steht=w=>{const b=c.bild(w);if(!w.karte)b.src=b.src.replace(/\.webp$/,'_k.webp');return b};
    root.append(h('div',{class:'wand'+(liste[0]&&(liste[0].breit||liste[0].karte)?' breit':''),'data-scroll':ui.kat},liste.map(w=>{const s=c.status(w);
      return h('button',{class:'platz '+s.t,'data-ware':w.id,onclick:()=>{ui.wahl=w.id;c.neu()}},h('div',{class:'ware'},steht(w)),h('div',{class:'brett'}),
        h('div',{class:'etikett'},h('b',null,w.breit||w.karte?w.name:c.titel(w)),h('span',null,s.t==='zu'?c.icon('schloss'):s.t==='hat'?c.icon('haken'):null,s.t==='kauf'?c.preis(w):s.t==='teuer'?c.preis(w)+' · fehlt '+c.geld(s.fehlt):s.kurz)))})))}
  root.append(h('div',{class:'tresen'}));
  const w=ui.wahl&&c.finde(ui.wahl);if(!w)return;const zu=()=>{ui.wahl=null;c.neu()};
  root.append(h('div',{class:'schirm',onclick:e=>{if(e.target===e.currentTarget)zu()}},h('div',{class:'platte',role:'dialog','aria-label':w.name},
    h('div',{class:'links'},c.drehen(w)),
    h('div',{class:'rechts'},h('h2',null,w.name),h('div',{class:'unter'},w.unter),h('p',{class:'txt'},w.text),w.viel?h('div',{class:'unter'},'Viel: '+w.viel+' · wenig: '+w.wenig):null,
      w.werte?h('div',{class:'werte'},w.werte.flatMap(([n,v,m,t])=>[h('span',null,n),h('u',null,h('i',{style:'width:'+Math.min(100,v/m*100)+'%'})),h('b',null,t)])):null,
      h('div',{class:'fuss'},c.bestand(w)?h('div',{class:'unter'},c.bestand(w)):null,c.knopf(w))),
    h('button',{class:'zuk',onclick:zu,'aria-label':'Zurück ins Regal'},c.icon('zu')))));
  c.tasten=e=>{if(e.key==='Escape'){zu();return true}};
};
})();
