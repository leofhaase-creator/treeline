'use strict';
// Design 3 „Kacheln“: Fächer links, große Bildkacheln, rechts der Warenkorb mit Summe und einem Knopf.
(()=>{
let css=`
.d-kacheln{--li:rgba(235,240,245,.12);--t:#eef0f2;--m:#a9b0b8;background:#121519}
.d-kacheln header{display:flex;align-items:center;gap:14px;padding:8px 14px;background:#191d23;border-bottom:1px solid var(--li)}.d-kacheln h1{font-size:24px;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.d-kacheln .drei{flex:1;min-height:0;display:grid;grid-template-columns:168px minmax(0,1fr) 278px;grid-template-rows:minmax(0,1fr)}
.d-kacheln .drei>nav{display:flex;flex-direction:column;gap:4px;padding:10px 8px;background:#171b20;border-right:1px solid var(--li);min-height:0;overflow:hidden}
.d-kacheln .drei>nav button{text-align:left;border-color:transparent;background:none;display:flex;justify-content:space-between;align-items:center;gap:6px;padding:0 10px;flex:0 1 48px}
.d-kacheln .drei>nav button.an{background:rgba(210,88,43,.2);border-color:var(--akz)}.d-kacheln nav em{font-style:normal;color:var(--m);font-size:14px}
.d-kacheln .feld{padding:12px;display:grid;grid-template-columns:repeat(auto-fill,minmax(206px,1fr));gap:10px;align-content:start;grid-auto-rows:max-content;min-height:0}
.d-kacheln .kachel{position:relative;border:1px solid var(--li);border-radius:14px;background:#1c2127;display:flex;flex-direction:column;overflow:hidden}
.d-kacheln .kachel>button.haupt{display:flex;flex-direction:column;align-items:stretch;gap:2px;border:0;border-radius:0;background:none;padding:0 0 8px;text-align:left;flex:1}
.d-kacheln .kbild{height:116px;background:radial-gradient(ellipse at 50% 60%,#3b424b,#1c2127 72%);padding:6px 8px}.d-kacheln .kbild .wbild.karte{object-fit:contain}
.d-kacheln .kname{font-size:17px;line-height:1.12;padding:4px 48px 0 10px}.d-kacheln .kunter{font-size:14px;color:var(--m);font-weight:500;padding:0 10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.d-kacheln .kpreis{margin-top:auto;display:flex;align-items:center;gap:6px;padding:4px 10px 0;font-size:20px;font-weight:700;font-variant-numeric:tabular-nums;flex-wrap:wrap}.d-kacheln .kpreis small{font-size:14px;font-weight:600;margin-left:auto}
.d-kacheln .vollhin{color:var(--teuer);font-size:14px;line-height:1.3}
.d-kacheln .kachel.imkorb{border-color:var(--akz);box-shadow:0 0 0 1px var(--akz) inset}.d-kacheln .kachel.hat{border-color:rgba(147,196,122,.5)}
.d-kacheln .kachel.zu .kbild{filter:grayscale(1) brightness(.5)}.d-kacheln .kachel.zu .kname{color:var(--m)}
.d-kacheln .kinfo{position:absolute;right:6px;top:6px;padding:0;width:44px;border-radius:22px;background:rgba(10,12,15,.7);display:grid;place-items:center}
.d-kacheln aside{display:flex;flex-direction:column;background:#191d23;border-left:1px solid var(--li);min-height:0;padding:8px 10px;gap:6px}
.d-kacheln aside h2{font-size:19px;display:flex;gap:8px;align-items:center}
.d-kacheln .posten{flex:1;min-height:0;display:flex;flex-direction:column;gap:6px;align-content:start}
.d-kacheln .p{display:grid;grid-template-columns:minmax(0,1fr) auto 44px;gap:8px;align-items:center;border-bottom:1px solid var(--li);padding-bottom:4px;flex:0 0 auto}.d-kacheln .p b{font-weight:600;font-size:15px;line-height:1.1}.d-kacheln .p span{white-space:nowrap;font-variant-numeric:tabular-nums}.d-kacheln .p button{padding:0;display:grid;place-items:center}
.d-kacheln .leer{color:var(--m);font-size:15px}
.d-kacheln .summe{display:flex;justify-content:space-between;align-items:baseline;font-size:17px;border-top:2px solid var(--li);padding-top:4px}.d-kacheln .summe b{font-size:26px;font-variant-numeric:tabular-nums}
.d-kacheln .rest{font-size:14px;color:var(--m);text-align:right}.d-kacheln .rest.st-teuer{color:var(--teuer)}
.d-kacheln .zahlen{background:var(--akz);border-color:var(--akz);color:#fff;font-size:22px;min-height:52px}.d-kacheln .zahlen:disabled{background:rgba(255,255,255,.08);border-color:var(--li);color:var(--m)}
.d-kacheln .ruestfeld{padding:12px 16px;min-height:0;grid-column:2/4}
.d-kacheln .blende{position:absolute;inset:0;background:rgba(6,8,10,.75);z-index:6;display:grid;place-items:center;padding:10px}
.d-kacheln .fenster{width:min(820px,100%);max-height:100%;background:#1c2127;border:1px solid var(--li);border-radius:16px;padding:14px;display:grid;grid-template-columns:1.1fr 1fr;gap:16px;align-items:center}
.d-kacheln .fenster h2{font-size:23px}.d-kacheln .fenster .r{display:flex;flex-direction:column;gap:6px}.d-kacheln .fenster p{font-size:15px;line-height:1.25}
@media (max-width:900px){.d-kacheln .drei{grid-template-columns:136px minmax(0,1fr) 230px}.d-kacheln .feld{grid-template-columns:repeat(2,minmax(0,1fr));padding:8px;gap:8px}}
@media (min-height:700px){.d-kacheln .kbild{height:150px}}
@media (max-height:520px){.d-kacheln header{padding:3px 10px}.d-kacheln h1{font-size:19px}.d-kacheln .ld-konto b{font-size:21px}.d-kacheln .drei>nav{padding:4px 6px;gap:0}.d-kacheln .drei>nav button{flex-basis:44px}.d-kacheln .kbild{height:82px}.d-kacheln .kachel .kunter{display:none}.d-kacheln aside{padding:4px 8px;gap:3px}.d-kacheln aside h2{font-size:16px}.d-kacheln .summe b{font-size:22px}.d-kacheln .zahlen{min-height:46px;font-size:19px}.d-kacheln .fenster p{}.d-kacheln .fenster .werte{font-size:14px;gap:1px 8px}}
`;
css+=`.d-kacheln .fenster{grid-template-rows:minmax(0,1fr)}.d-kacheln .fenster .r{min-height:0;max-height:100%;overflow-y:auto}.d-kacheln .fenster .r>*{flex-shrink:0}.d-kacheln .fenster .r>:last-child{position:sticky;bottom:0;background:#1c2127;padding-top:4px}`;
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css}));
LADEN.designs.kacheln=c=>{const {h,ui}=c,root=c.wurzel,kats=c.kats();
  // Korb: id → Anzahl
  const korb=ui.korb,posten=()=>Object.keys(korb).map(id=>({w:c.finde(id),n:korb[id]})).filter(q=>q.w);
  const ohne=id=>{const k=Object.assign({},korb);delete k[id];return k},summe=()=>posten().reduce((s,q)=>s+q.w.preis*q.n,0);
  // alles, was nicht mehr geht (z. B. Waffe aus dem Korb genommen), fliegt raus
  for(const q of posten())if(['zu','hat','weg'].includes(c.status(q.w,ohne(q.w.id)).t))delete korb[q.w.id];
  const abgabe=c.laden==='metzger';
  if(!Object.keys(korb).length)ui.voll=0;
  const leg=w=>{const s=c.status(w,korb);if(s.t==='hat'||s.t==='zu'||s.t==='weg'||s.t==='info')return;
    ui.voll=0;if(korb[w.id]){if(w.lager&&c.voll(Object.assign({},korb,{[w.id]:korb[w.id]+1})))ui.voll=1;else if(w.menge)korb[w.id]++;else delete korb[w.id]}
    else{if(w.id==='alle_wild')for(const id of w.ids)delete korb[id];else if(w.abgabe)delete korb.alle_wild;korb[w.id]=1}c.neu()};
  root.append(h('header',null,h('h1',null,c.name),c.kontoFeld(),c.kopfKnoepfe()));
  const drei=h('div',{class:'drei'});root.append(drei);
  drei.append(h('nav',null,kats.map(k=>h('button',{class:ui.kat===k.id?'an':'',onclick:()=>{ui.kat=k.id;ui.wahl=null;c.neu()}},h('span',null,k.name),h('em',null,k.n||'')))));
  if(ui.kat==='ruesten'){drei.append(h('div',{class:'ruestfeld','data-scroll':'r'},c.ruesten()));return}
  drei.append(h('div',{class:'feld','data-scroll':ui.kat},c.waren(ui.kat).map(w=>{const s=c.status(w,korb),n=korb[w.id],rest=c.konto()-summe();
    return h('div',{class:'kachel '+s.t+(n?' imkorb':''),'data-ware':w.id},
      h('button',{class:'haupt',disabled:s.t==='info',onclick:()=>s.t==='zu'||s.t==='hat'?(ui.wahl=w.id,c.neu()):leg(w),'aria-pressed':n?'true':'false'},h('div',{class:'kbild'},c.bild(w)),
        h('div',{class:'kname'},w.name),h('div',{class:'kunter'},c.bestand(w)||w.unter),
        h('div',{class:'kpreis st-'+s.t},s.t==='zu'?[c.icon('schloss'),h('span',null,s.kurz),h('small',null,c.preis(w))]:s.t==='hat'?[c.icon('haken'),s.kurz]:s.t==='info'?s.kurz:[c.preis(w),n?h('small',null,'im Korb'+(n>1?' ×'+n:'')):s.t==='teuer'?h('small',null,'fehlt '+c.geld(s.fehlt)):!abgabe&&w.preis>rest?h('small',{class:'st-teuer'},'Korb zu voll'):null])),
      h('button',{class:'kinfo',onclick:()=>{ui.wahl=w.id;c.neu()},'aria-label':'Ansehen: '+w.name},c.icon('info')))})));
  const P=posten(),S=summe(),zuviel=!abgabe&&S>c.konto();
  drei.append(h('aside',null,h('h2',null,c.icon('korb'),abgabe?'Abgabe':'Warenkorb'),
    ui.voll&&c.laden==='hof'?h('div',{class:'vollhin'},'Mehr passt nicht auf den Hof.'):null,h('div',{class:'posten','data-scroll':'korb'+ui.kat},P.length?P.map(({w,n})=>h('div',{class:'p'},h('b',null,(n>1?n+' × ':'')+c.titel(w)),h('span',null,c.geld(w.preis*n)),h('button',{onclick:()=>{delete korb[w.id];c.neu()},'aria-label':'Entfernen: '+w.name},c.icon('zu')))):h('div',{class:'leer'},abgabe?'Tippe ein Stück an, um es abzugeben.':'Tippe eine Kachel an, um sie in den Korb zu legen.')),
    h('div',{class:'summe'},'Summe',h('b',null,c.geld(S))),
    h('div',{class:'rest'+(zuviel?' st-teuer':'')},!P.length?'Konto '+c.geld(c.konto()):zuviel?'Es fehlen '+c.geld(S-c.konto()):'danach '+c.geld(c.konto()+(abgabe?S:-S))),
    h('button',{class:'zahlen',disabled:!P.length||zuviel,onclick:()=>{const L=posten().flatMap(q=>Array(q.n).fill(q.w));ui.korb={};if(!c.tun(L))c.neu()}},abgabe?'Abgeben':'Bezahlen')));
  const w=ui.wahl&&c.finde(ui.wahl);if(!w)return;const zu=()=>{ui.wahl=null;c.neu()},s=c.status(w,korb);
  root.append(h('div',{class:'blende',onclick:e=>{if(e.target===e.currentTarget)zu()}},h('div',{class:'fenster',role:'dialog'},c.drehen(w),h('div',{class:'r'},h('h2',null,w.name),h('div',{class:'kunter'},w.unter),h('p',null,w.text),w.viel?h('p',null,'Viel: '+w.viel+' · wenig: '+w.wenig):null,
    w.werte?h('div',{class:'werte'},w.werte.flatMap(([n,v,m,t])=>[h('span',null,n),h('u',null,h('i',{style:'width:'+Math.min(100,v/m*100)+'%'})),h('b',null,t)])):null,
    s.t==='kauf'||s.t==='teuer'?h('button',{class:'zahlen',onclick:()=>{if(!korb[w.id])korb[w.id]=1;ui.wahl=null;c.neu()}},korb[w.id]?'Liegt im Korb':'In den Korb · '+c.preis(w)):c.knopf(w),h('button',{onclick:zu},'Schließen')))));
  c.tasten=e=>{if(e.key==='Escape'){zu();return true}};
};
})();
