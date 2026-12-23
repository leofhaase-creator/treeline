'use strict';
// Design 2 „Katalog“: aufgeschlagener Jagdkatalog auf dem Tisch. Lesezeichen = Fächer, Inhalt-Seite zum Antippen, Doppelseite je Ware zum Blättern.
(()=>{
let css=`
.d-katalog{--f:'EB Garamond',Georgia,serif;--t:#f3e9d6;--m:#cbbb9f;--ink:#2a2016;--im:#6d5c45;background:radial-gradient(120% 100% at 50% 0%,#33261c,#130e0a 75%);font-size:16px}
.d-katalog button{font-family:var(--f)}
.d-katalog header{display:flex;align-items:center;gap:14px;padding:8px 18px}.d-katalog .titel{font-size:24px;font-style:italic;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.d-katalog .ld-konto b{font-weight:600}
.d-katalog nav{display:flex;gap:3px;padding:0 30px;overflow-x:auto;flex:0 0 auto;scrollbar-width:none;align-items:flex-end}
.d-katalog nav button{flex:0 0 auto;border-radius:8px 8px 0 0;border:0;background:#b9a680;color:var(--ink);padding:0 16px}
.d-katalog nav button.an{background:#efe4cc;box-shadow:0 -3px 0 var(--akz) inset}
.d-katalog .buch{flex:1;min-height:0;margin:0 18px;display:flex;border-radius:6px;background:#efe4cc;color:var(--ink);box-shadow:0 0 0 5px #5c3a22,0 22px 50px rgba(0,0,0,.6);position:relative;--t:#2a2016;--m:#6d5c45;--li:rgba(42,32,22,.2);--ok:#3e6b2a;--sperr:#7a5a14;--teuer:#9c2f18}
.d-katalog .buch::after{content:'';position:absolute;top:0;bottom:0;left:50%;width:46px;margin-left:-23px;pointer-events:none;background:linear-gradient(90deg,transparent,rgba(60,40,15,.22) 48%,rgba(60,40,15,.35) 50%,rgba(60,40,15,.22) 52%,transparent)}
.d-katalog .buch.ganz::after{display:none}
.d-katalog .seite{flex:1 1 50%;padding:14px 28px;display:flex;flex-direction:column;gap:6px;min-height:0;background:radial-gradient(130% 120% at 50% 40%,transparent 60%,rgba(120,90,40,.14))}
.d-katalog .tafel{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;border:1px solid var(--li);outline:1px solid var(--li);outline-offset:3px;background:radial-gradient(closest-side,rgba(255,252,240,.75),transparent);padding:8px;position:relative}
.d-katalog .tafel .dreh{margin:auto}.d-katalog .tafel .karte{width:100%;height:100%}.d-katalog .tafel .dreh.fest{height:100%;display:flex}
.d-katalog .abb{font-style:italic;color:var(--m);text-align:center;font-size:15px}
.d-katalog h2{font-size:27px;font-weight:600;line-height:1.1}.d-katalog .unter{font-style:italic;color:var(--m)}
.d-katalog .txt{line-height:1.35}
.d-katalog table{border-collapse:collapse;width:100%;font-size:16px}.d-katalog td{padding:2px 0;border-bottom:1px dotted rgba(42,32,22,.4)}.d-katalog td+td{text-align:right;font-variant-numeric:tabular-nums}
.d-katalog .fuss{margin-top:auto;display:flex;flex-direction:column;gap:3px}
.d-katalog .kaufknopf{border-radius:3px;color:#fff;background:#8e3a1c;border-color:#8e3a1c}.d-katalog .kaufknopf.teuer{background:none;color:var(--teuer);border-color:var(--teuer)}
.d-katalog .zust{border-radius:3px}
.d-katalog .blatt{display:flex;align-items:center;justify-content:center;gap:12px;padding:10px 18px 8px}
.d-katalog .blatt button{background:rgba(243,233,214,.1);display:flex;align-items:center;gap:6px;justify-content:center}.d-katalog .blatt button:disabled{opacity:.3}.d-katalog .nr{font-style:italic;color:var(--m);min-width:104px;text-align:center}
.d-katalog .inhalt{flex:1;padding:10px 20px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:44px;align-content:start}
.d-katalog .eintrag{display:flex;align-items:center;gap:12px;min-height:60px;border:0;border-bottom:1px solid var(--li);border-radius:0;background:none;padding:3px 0;text-align:left}
.d-katalog .eintrag .mini{width:92px;height:52px;flex:0 0 92px}.d-katalog .eintrag .n{flex:1;font-size:17px;line-height:1.1;font-weight:400}.d-katalog .eintrag .p{font-size:16px;text-align:right;display:flex;gap:5px;align-items:center;justify-content:flex-end;white-space:nowrap}
.d-katalog .eintrag.zu .mini,.d-katalog .eintrag.zu .n{opacity:.45}
.d-katalog .ruestseite{flex:1;padding:10px 22px}
@media (max-width:900px){.d-katalog .inhalt{column-gap:30px}.d-katalog .eintrag .mini{width:70px;flex-basis:70px}}
@media (min-height:700px){.d-katalog .inhalt{column-gap:52px}.d-katalog .eintrag{min-height:84px}.d-katalog .eintrag .mini{width:150px;height:74px;flex-basis:150px}.d-katalog .eintrag .n{font-size:19px}.d-katalog .eintrag .p{font-size:18px}.d-katalog .txt,.d-katalog table{font-size:18px}}
@media (max-height:520px){.d-katalog header{padding:2px 12px}.d-katalog .titel{font-size:19px}.d-katalog .ld-konto b{font-size:21px}.d-katalog nav{padding:0 16px}.d-katalog .buch{margin:0 10px}.d-katalog .seite{padding:8px 18px;gap:3px}.d-katalog h2{font-size:20px}.d-katalog .txt{font-size:14px;line-height:1.2}.d-katalog .unter{font-size:14px;line-height:1.15}.d-katalog table{font-size:14px}.d-katalog td{padding:0}.d-katalog .abb{display:none}.d-katalog .blatt{padding:6px 10px 3px}.d-katalog .kaufknopf,.d-katalog .zust{min-height:46px}}
`;
css+=`.d-katalog .seite+.seite{overflow-y:auto}.d-katalog .seite+.seite>*{flex-shrink:0}.d-katalog .seite .fuss{position:sticky;bottom:0;background:#e9ddc2;padding-top:4px}`;
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css}));
LADEN.designs.katalog=c=>{const {h,ui}=c,root=c.wurzel,kats=c.kats(),kat=kats.find(k=>k.id===ui.kat);
  root.append(h('header',null,h('div',{class:'titel'},c.name+' – Jagdkatalog'),c.kontoFeld(),c.kopfKnoepfe()));
  root.append(h('nav',{'data-reiter':1},kats.map(k=>h('button',{class:ui.kat===k.id?'an':'',onclick:()=>{ui.kat=k.id;ui.wahl=null;c.neu()}},k.name))));
  if(ui.kat==='ruesten'){root.append(h('div',{class:'buch ganz'},h('div',{class:'ruestseite','data-scroll':'r'},c.ruesten())),h('div',{style:'height:14px'}));return}
  const liste=c.waren(ui.kat),i=liste.findIndex(w=>w.id===ui.wahl),w=liste[i];
  const geh=n=>{if(n<0||n>=liste.length)return;ui.wahl=liste[n].id;c.neu()},inhalt=()=>{ui.wahl=null;c.neu()};
  if(!w){root.append(h('div',{class:'buch'},h('div',{class:'inhalt','data-scroll':ui.kat},liste.map((x,n)=>{const s=c.status(x);
      return h('button',{class:'eintrag '+s.t,'data-ware':x.id,onclick:()=>geh(n)},h('span',{class:'mini'},c.bild(x)),h('span',{class:'n'},x.name),h('span',{class:'p st-'+s.t},s.t==='zu'?c.icon('schloss'):s.t==='hat'?c.icon('haken'):null,s.t==='teuer'?h('span',null,c.preis(x),h('br'),'fehlt '+c.geld(s.fehlt)):s.t==='kauf'?c.preis(x):s.kurz))}))),
    h('div',{class:'blatt'},h('span',{class:'nr'},'Inhalt · '+kat.name+' · Eintrag antippen')));return}
  const buch=h('div',{class:'buch'},
    h('div',{class:'seite'},h('div',{class:'tafel'},c.drehen(w)),h('div',{class:'abb'},'Abb. '+(i+1)+' – '+(w.kurz||w.name))),
    h('div',{class:'seite'},h('h2',null,w.name),h('div',{class:'unter'},w.unter),h('p',{class:'txt'},w.text),w.viel?h('div',{class:'unter'},'Viel: '+w.viel+' · wenig: '+w.wenig):null,
      w.werte?h('table',null,w.werte.map(([n,,,t])=>h('tr',null,h('td',null,n),h('td',null,t)))):null,
      h('div',{class:'fuss'},c.bestand(w)?h('div',{class:'unter'},c.bestand(w)):null,c.knopf(w))));
  let x0=null;buch.addEventListener('pointerdown',e=>{x0=e.target.closest('.dreh,button')?null:e.clientX});buch.addEventListener('pointerup',e=>{if(x0!=null&&Math.abs(e.clientX-x0)>60)geh(i+(e.clientX<x0?1:-1));x0=null});
  root.append(buch,h('div',{class:'blatt'},h('button',{disabled:!i,onclick:()=>geh(i-1),'aria-label':'Zurückblättern'},c.icon('links'),'Zurück'),h('button',{onclick:inhalt},c.icon('liste'),'Inhalt'),h('span',{class:'nr'},'Seite '+(i+1)+' von '+liste.length),h('button',{disabled:i>=liste.length-1,onclick:()=>geh(i+1),'aria-label':'Weiterblättern'},'Weiter',c.icon('rechts'))));
  c.tasten=e=>{if(e.key==='ArrowRight'){geh(i+1);return true}if(e.key==='ArrowLeft'){geh(i-1);return true}if(e.key==='Escape'){inhalt();return true}};
};
})();
