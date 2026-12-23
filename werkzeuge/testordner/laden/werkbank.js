'use strict';
// Design 4 „Werkbank“: links schmale Liste, Mitte das drehbare Modell, rechts Werte im Vergleich zur eigenen Ausrüstung.
(()=>{
let css=`
.d-werkbank{--li:rgba(255,255,255,.09);--t:#e9e7e3;--m:#8f8b84;background:#0c0c0d}
.d-werkbank header{display:flex;align-items:center;gap:12px;padding:6px 12px;border-bottom:1px solid var(--li)}
.d-werkbank header nav{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;flex:1}
.d-werkbank header nav button{flex:0 0 auto;border:0;border-bottom:2px solid transparent;border-radius:0;background:none;color:var(--m);text-transform:uppercase;letter-spacing:1px;padding:0 11px;font-size:16px}.d-werkbank header nav button.an{color:var(--t);border-bottom-color:var(--akz)}
.d-werkbank .ldn{font-size:19px;letter-spacing:2px;text-transform:uppercase;color:var(--m);white-space:nowrap}
.d-werkbank .drei{flex:1;min-height:0;display:grid;grid-template-columns:266px minmax(0,1fr) 306px;grid-template-rows:minmax(0,1fr)}
.d-werkbank .liste{border-right:1px solid var(--li);min-height:0}
.d-werkbank .z{width:100%;display:grid;grid-template-columns:54px minmax(0,1fr);gap:0 8px;align-items:center;text-align:left;border:0;border-bottom:1px solid var(--li);border-left:3px solid transparent;border-radius:0;background:none;min-height:54px;padding:4px 8px 4px 5px}
.d-werkbank .z .mini{grid-row:span 2;height:38px}.d-werkbank .z b{font-weight:600;font-size:16px;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.d-werkbank .z span{font-size:14px;color:var(--m);display:flex;gap:4px;align-items:center;white-space:nowrap}.d-werkbank .z span .ic{width:14px;height:14px;flex-basis:14px}
.d-werkbank .z.an{background:#1a1a1c;border-left-color:var(--akz)}.d-werkbank .z.zu .mini,.d-werkbank .z.zu b{opacity:.45}
.d-werkbank .buehne{position:relative;display:flex;flex-direction:column;justify-content:center;align-items:stretch;min-height:0;padding:10px 18px;background:radial-gradient(ellipse at 50% 58%,#2b2b2e 0,#131314 45%,#0c0c0d 75%)}
.d-werkbank .buehne .dreh{margin:0 auto;max-height:100%}.d-werkbank .buehne .dreh.fest{height:100%;display:flex}
.d-werkbank .buehne h2{font-size:30px;text-align:center;letter-spacing:.5px}.d-werkbank .buehne .unter{text-align:center;color:var(--m)}
.d-werkbank .kopf{position:absolute;left:0;right:0;top:10px;padding:0 14px}.d-werkbank .tisch{height:1px;width:70%;margin:4px auto 0;background:linear-gradient(90deg,transparent,var(--akz),transparent)}
.d-werkbank .werteS{border-left:1px solid var(--li);display:flex;flex-direction:column;gap:8px;padding:10px 14px;min-height:0;overflow:hidden}
.d-werkbank .vgl{font-size:14px;color:var(--m)}.d-werkbank .wz{display:grid;grid-template-columns:1fr auto;gap:2px 8px}.d-werkbank .wz span{color:var(--m)}.d-werkbank .wz b{text-align:right;white-space:nowrap}
.d-werkbank .wz u{grid-column:1/-1;display:block;height:5px;background:var(--li);text-decoration:none}.d-werkbank .wz u i{display:block;height:100%;background:var(--akz)}.d-werkbank .wz u.alt{height:3px}.d-werkbank .wz u.alt i{background:#77736c}
.d-werkbank .txt{font-size:15px;line-height:1.3;color:#bdb9b1}.d-werkbank .fuss{margin-top:auto;display:flex;flex-direction:column;gap:4px}
.d-werkbank .kaufknopf,.d-werkbank .zust{border-radius:4px}
.d-werkbank .ruestfeld{flex:1;min-height:0;padding:12px 18px}
@media (max-width:900px){.d-werkbank .drei{grid-template-columns:206px minmax(0,1fr) 252px}.d-werkbank .z{grid-template-columns:44px minmax(0,1fr)}.d-werkbank .buehne{padding:8px}.d-werkbank .ldn{display:none}}
@media (max-height:520px){.d-werkbank header{padding:0 8px}.d-werkbank .ld-konto b{font-size:21px}.d-werkbank .buehne h2{font-size:21px;line-height:1.05}.d-werkbank .kopf{top:6px}.d-werkbank .unter{font-size:14px;line-height:1.1}.d-werkbank .werteS{gap:4px;padding:6px 10px}.d-werkbank .txt{font-size:14px;line-height:1.2;flex:0 0 auto}.d-werkbank .wz{font-size:14px;gap:0 8px;line-height:1.15}.d-werkbank .vgl{display:none}.d-werkbank .kaufknopf,.d-werkbank .zust{min-height:46px;font-size:17px;padding:0 10px}}
`;
css+=`.d-werkbank .werteS{min-height:0;overflow-y:auto}.d-werkbank .werteS>*{flex-shrink:0}.d-werkbank .werteS .fuss{position:sticky;bottom:0;background:#111113;padding-top:4px}.d-werkbank .z b{white-space:normal}`;
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css}));
LADEN.designs.werkbank=c=>{const {h,ui}=c,root=c.wurzel,kats=c.kats(),s0=c.o.daten.stand,N=c.nach;
  root.append(h('header',null,h('div',{class:'ldn'},c.name),h('nav',{'data-reiter':1},kats.map(k=>h('button',{class:ui.kat===k.id?'an':'',onclick:()=>{ui.kat=k.id;ui.wahl=null;c.neu()}},k.name))),c.kontoFeld(),c.kopfKnoepfe()));
  if(ui.kat==='ruesten'){root.append(h('div',{class:'ruestfeld','data-scroll':'r'},c.ruesten()));return}
  const liste=c.waren(ui.kat),w=liste.find(x=>x.id===ui.wahl)||liste.find(x=>!x.paket&&c.status(x).t==='kauf')||liste[0];if(!w)return root.append(h('div',{class:'ruestfeld'},'Nichts mehr da.'));
  const zeige=x=>{ui.wahl=x.id;c.neu()};
  // Womit vergleichen? Die eigene Ausrüstung im selben Fach
  const f=s0.fit[s0.pair[0]]||{},eigen=w.kat==='waffen'?N[s0.pair[0]]:w.slot==='glass'?N[f.glass]:w.slot==='bino'?N[s0.bino]:w.slot==='supp'?N[f.supp]:w.slot==='magazin'?null:w.kat==='fahrzeuge'?['truck','carry','quad'].map(i=>N[i]).find(x=>s0.hat[x.id]):w.karte?N.flaeche_wald:null;
  const vgl=eigen&&eigen.id!==w.id?eigen:null;
  const mitte=h('div',{class:'buehne'},h('div',{class:'kopf'},h('h2',null,w.name),h('div',{class:'unter'},w.unter)),c.drehen(w),h('div',{class:'tisch'}));
  root.append(h('div',{class:'drei'},
    h('div',{class:'liste','data-scroll':ui.kat},liste.map(x=>{const s=c.status(x);return h('button',{class:'z '+s.t+(x.id===w.id?' an':''),'data-ware':x.id,onclick:()=>zeige(x)},h('i',{class:'mini'},c.bild(x)),h('b',null,x.breit||x.karte||x.abgabe?x.name:c.titel(x)),h('span',{class:'st-'+s.t},s.t==='zu'?c.icon('schloss'):s.t==='hat'?c.icon('haken'):null,s.t==='kauf'?c.preis(x):s.t==='teuer'?'fehlt '+c.geld(s.fehlt):s.kurz))})),
    mitte,
    h('div',{class:'werteS'},w.werte?[vgl?h('div',{class:'vgl'},'Orange: diese · grau: deine ('+c.titel(vgl)+')'):null,w.werte.map(([n,v,m,t],i)=>{const a=vgl&&vgl.werte&&vgl.werte[i];return h('div',{class:'wz'},h('span',null,n),h('b',null,t),h('u',null,h('i',{style:'width:'+Math.min(100,v/m*100)+'%'})),a?h('u',{class:'alt',title:a[3]},h('i',{style:'width:'+Math.min(100,a[1]/a[2]*100)+'%'})):null)})]:null,
      h('p',{class:'txt'},w.viel?'Viel: '+w.viel+'. Wenig: '+w.wenig+'. '+w.text:w.text),
      h('div',{class:'fuss'},c.bestand(w)?h('div',{class:'vgl',style:'display:block'},c.bestand(w)):null,c.knopf(w)))));
  c.tasten=e=>{const i=liste.indexOf(w);if(e.key==='ArrowDown'||e.key==='ArrowUp'){const n=liste[i+(e.key==='ArrowDown'?1:-1)];if(n)zeige(n);return true}if(e.key==='ArrowLeft'||e.key==='ArrowRight'){const d=mitte.querySelector('.dreh');if(d&&d.drehe)d.drehe(e.key==='ArrowLeft'?-1:1);return true}if(e.key==='Enter'&&!e.target.closest('button')){if(c.status(w).t==='kauf')c.tun([w]);return true}};
};
})();
