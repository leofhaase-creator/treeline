'use strict';
// Gemeinsamer Kern aller Laden-Designs. Einziger globaler Name: LADEN.
// LADEN.oeffnen(laden, {el, design, daten:{waren:WAREN, stand}, kaufen(ids), ruesten(waffe,slot,wert), zu(), extra()})
// Die Designs (LADEN.designs.<name>) stellen nur dar; Zustände, Preise, Bilder und Aktionen kommen von hier.
window.LADEN=(()=>{
const L={designs:{},basis:(document.currentScript.src||'').replace(/[^/]*$/,'')};
const h=(tag,attr,...kinder)=>{const e=document.createElement(tag);for(const k in attr||{}){const v=attr[k];if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':v)}
  for(const c of kinder.flat(9))if(c!=null&&c!==false)e.append(c);return e};
const geld=n=>Math.round(n).toLocaleString('de-DE')+' $';
const PFAD={schloss:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',haken:'<path d="M4 12.5l5 5L20 6.5"/>',korb:'<path d="M3 4h2l2.5 11h10l2-8H6"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
  zu:'<path d="M6 6l12 12M18 6L6 18"/>',links:'<path d="M15 5l-7 7 7 7"/>',rechts:'<path d="M9 5l7 7-7 7"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',dreh:'<path d="M20 12a8 8 0 1 1-2.5-5.8M20 3v4h-4"/>',liste:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',plus:'<path d="M12 5v14M5 12h14"/>'};
const icon=n=>h('i',{class:'ic',html:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+PFAD[n]+'</svg>'});
const ohneDreh=id=>/^(wild_|karte_|plan_lodge$)/.test(id);
let ctx=null;
function kontext(laden,o){
  const W=o.daten.waren,st=()=>o.daten.stand,nach=Object.fromEntries(W.waren.map(w=>[w.id,w]));
  const c={laden,o,W,h,icon,geld,nach,ui:{kat:W.laeden[laden].kats[0][0],wahl:null,korb:{},waffe:null},name:W.laeden[laden].name,tasten:null};
  c.konto=()=>st().geld;c.level=()=>st().sperrAlles?1:st().level;
  c.einmal=w=>!w.menge&&!w.abgabe&&!w.paket&&!w.info;
  c.hat=(id,korb)=>!!st().hat[id]||!!(korb&&korb[id]);
  // ---------- Listen ----------
  const fehlt=()=>{const B=W.baustellen,s=st(),n={holz:0,steine:0,balken:0,ziegel:0};for(const b of B)for(const k in n)n[k]+=b[k]||0;for(const k in n)n[k]=Math.max(0,n[k]-(s.hof[k]||0));return n};
  const teile=n=>[[n.holz,'Holz'],[n.steine,'Steine'],[n.balken,'Balken'],[n.ziegel,'Dachziegel']].filter(q=>q[0]).map(q=>q[0]+' '+q[1]).join(' · ');
  c.waren=kat=>{
    if(kat==='liste'){const n=fehlt(),p=Object.entries(n).reduce((s,[k,v])=>s+v*W.preise[k],0);
      return [{id:'alles',paket:1,kat,name:'Alles Fehlende kaufen',kurz:'Alles Fehlende',unter:p?teile(n):'Alles ist schon gekauft',text:'Kauft genau das, was deinen Baustellen noch fehlt. Es steht danach auf dem Hof bereit.',preis:p,bild:'steine',menge_:n,fertig:!p,werte:[['Holz',n.holz,30,n.holz+' Stück'],['Steine',n.steine,30,n.steine+' Pakete'],['Balken',n.balken,30,n.balken+' Pakete'],['Dachziegel',n.ziegel,30,n.ziegel+' Pakete']]},
        ...W.baustellen.map((b,i)=>({id:'bau_'+i,info:1,kat,name:'Baustelle: '+b.name,kurz:b.name,unter:'braucht '+teile({holz:b.holz||0,steine:b.steine||0,balken:b.balken||0,ziegel:b.ziegel||0}),text:'Deine offene Baustelle.',preis:0,bild:b.holz?'plan_hs_spitzdach':'plan_schlachthaus'}))]}
    const L2=W.waren.filter(w=>w.laden===laden&&w.kat===kat);
    if(kat==='wild'){const da=L2.filter(w=>!st().weg[w.id]),s=da.reduce((a,w)=>a+w.preis,0);
      if(da.length>1)return [{id:'alle_wild',paket:1,abgabe:1,kat,name:'Alle '+da.length+' Stücke abgeben',kurz:'Alles abgeben',unter:'auf einmal, Geld sofort',text:'Gibt alles ab, was du dabei hast.',preis:s,bild:da[0].bild,ids:da.map(w=>w.id)},...da];return da}
    return L2};
  c.kats=()=>W.laeden[laden].kats.map(([id,name])=>({id,name,n:id==='ruesten'?'':c.waren(id).filter(w=>!w.info&&!w.paket).length}));
  c.finde=id=>nach[id]||W.laeden[laden].kats.flatMap(([k])=>k==='ruesten'?[]:c.waren(k)).find(w=>w.id===id);
  // Passt alles aus dem Korb noch auf den Hof? (Holz 120, sonst 60 je Sorte)
  c.voll=korb=>{const n=Object.assign({},st().hof),dazu=(k,m)=>n[k]=(n[k]||0)+m;for(const id in korb){const w=c.finde(id);if(!w)continue;if(w.lager)dazu(w.lager,w.menge*korb[id]);else if(w.menge_)for(const k in w.menge_)dazu(k,w.menge_[k]*korb[id])}
    return Object.entries({holz:120,steine:60,balken:60,ziegel:60}).some(([k,max])=>(n[k]||0)>max)};
  // ---------- Zustand einer Ware: info · weg · hat · zu (gesperrt) · teuer · kauf ----------
  c.status=(w,korb)=>{const s=st();
    if(w.info)return {t:'info',kurz:'offen'};
    if(w.abgabe){if(s.weg[w.id])return {t:'weg',kurz:'abgegeben'};return {t:'kauf',kurz:'+'+geld(w.preis)}}
    if(w.fertig)return {t:'hat',kurz:'alles da'};
    if(c.einmal(w)&&s.hat[w.id])return {t:'hat',kurz:w.karte?'Dein Revier':'Gehört dir'};
    const lv=s.sperrAlles?(w.lv||2):w.lv||0;
    if(!w.paket&&lv>c.level())return {t:'zu',kurz:'ab Level '+lv,lang:'Gesperrt – ab Level '+lv+' (du hast Level '+c.level()+')'};
    for(const b of w.braucht||[])if(!c.hat(b,korb)){const x=nach[b],t=x.laden==='land'?x.name+' kaufen':x.kat==='plaene'?'Bauplan davor':'erst '+(x.kat==='waffen'?'die Waffe':'das Fahrzeug');return {t:'zu',kurz:x.laden==='land'?'erst '+x.name:t,lang:'Zuerst: '+x.name}}
    if(w.nachbarn&&!w.nachbarn.some(n=>c.hat(n,korb)))return {t:'zu',kurz:'erst Nachbarfläche',lang:'Grenzt noch nicht an dein Revier. Zuerst: '+w.nachbarn.map(n=>nach[n].name).join(' oder ')};
    if((w.lager||w.menge_)&&!(korb&&korb[w.id])&&c.voll(Object.assign({},korb,{[w.id]:1})))return {t:'zu',kurz:'Hof voll',lang:'Auf dem Hof ist kein Platz mehr – erst abholen.'};
    if(w.preis>s.geld)return {t:'teuer',fehlt:w.preis-s.geld,kurz:'es fehlen '+geld(w.preis-s.geld)};
    return {t:'kauf',kurz:geld(w.preis)}};
  c.titel=w=>w.titel||w.kurz||w.name;
  c.preis=w=>w.info?'':w.abgabe?'+'+geld(w.preis):geld(w.preis);
  c.verb=w=>w.abgabe?'Abgeben':'Kaufen';
  c.bestand=w=>{const s=st();if(w.abgabe||!w.menge)return '';const n=w.lager?s.hof[w.lager]||0:s.bestand[w.id]||0;return (w.lager?'Auf dem Hof: ':'Im Bestand: ')+n+' '+w.einheit};
  // ---------- Bilder ----------
  c.bild=(w,klasse)=>h('img',{class:'wbild '+(w.karte?'karte ':'')+(klasse||''),src:L.basis+'bild/'+(typeof w==='string'?w:w.bild)+'.webp',alt:w.name||'',draggable:'false'});
  c.drehen=w=>{const id=w.bild;if(ohneDreh(id))return h('div',{class:'dreh fest'},c.bild(w));
    const breit=/^(r222|w65|r308|kipp|r93|r3006|m300)$/.test(id),el=h('div',{class:'dreh',style:'aspect-ratio:'+(breit?'640/240':'440/280'),role:'img','aria-label':(w.name||'')+' – zum Drehen wischen'},c.bild(w));
    const sp=new Image();let f=0,x0=null,f0=0;const setz=n=>{f=((n%20)+20)%20;el.style.backgroundPosition=(f%4)/3*100+'% '+Math.floor(f/4)/4*100+'%'};
    sp.onload=()=>{el.textContent='';el.style.backgroundImage='url("'+sp.src+'")';el.classList.add('bereit');el.append(h('span',{class:'drehhin'},icon('dreh'),'wischen'));setz(0)};sp.src=L.basis+'bild/'+id+'_d.webp';
    el.addEventListener('pointerdown',e=>{x0=e.clientX;f0=f;try{el.setPointerCapture(e.pointerId)}catch(_){}});el.addEventListener('pointermove',e=>{if(x0!=null&&el.classList.contains('bereit'))setz(f0+Math.round((e.clientX-x0)/16))});
    for(const t of ['pointerup','pointercancel'])el.addEventListener(t,()=>{x0=null});el.drehe=d=>{if(el.classList.contains('bereit'))setz(f+d)};return el};
  // ---------- Aktionen ----------
  c.kann=(w,korb)=>c.status(w,korb).t==='kauf';
  c.tun=liste=>{const ids=liste.flatMap(w=>w.ids?w.ids.map(i=>nach[i]):[w]);if(!ids.length)return false;const r=o.kaufen(ids);if(!r||!r.ok)return false;
    c.meldung(ids,r);c.neu();return true};
  c.meldung=(ids,r)=>{const alt=c.wurzel.parentNode.querySelector('.ld-ok');if(alt)alt.remove();const w=ids[0],m=h('div',{class:'ld-ok',role:'status'},h('div',{class:'ld-ok-bild'},c.bild(w)),h('div',null,h('b',null,w.abgabe?'Abgegeben':'Gekauft'),h('span',null,ids.length>1?ids.length+' Posten':w.name),h('em',null,(w.abgabe?'+':'−')+geld(r.summe)+' · Konto '+geld(c.konto()))),h('i',{class:'ld-ok-h'},icon('haken')));
    c.wurzel.parentNode.append(m);setTimeout(()=>m.classList.add('weg'),1800);setTimeout(()=>m.remove(),2200)};
  // Großer Kauf-Knopf bzw. Zustand – gleiche Regeln in allen Designs
  c.knopf=w=>{const s=c.status(w);
    if(s.t==='info')return h('div',{class:'zust info'},'Offene Baustelle');
    if(s.t==='hat')return h('div',{class:'zust hat'},icon('haken'),s.kurz);
    if(s.t==='weg')return h('div',{class:'zust hat'},icon('haken'),'Abgegeben');
    if(s.t==='zu')return h('div',{class:'zust zu'},icon('schloss'),h('span',null,s.lang||s.kurz),h('b',null,c.preis(w)));
    if(s.t==='teuer')return h('button',{class:'kaufknopf teuer',disabled:true},h('b',null,c.preis(w)),h('span',null,s.kurz));
    return h('button',{class:'kaufknopf',onclick:()=>c.tun([w])},h('span',null,c.verb(w)),h('b',null,c.preis(w)))};
  c.kopfKnoepfe=()=>h('div',{class:'ld-kk'},o.extra?o.extra():null,h('button',{class:'ld-zu',onclick:()=>o.zu(),'aria-label':'Laden schließen'},icon('zu')));
  c.kontoFeld=()=>h('div',{class:'ld-konto'},h('b',null,geld(c.konto())),h('span',null,'Konto · Level '+c.level()));
  c.ruesten=()=>ausruesten(c);
  c.neu=()=>{const sc=c.wurzel.querySelector('[data-scroll]'),pos=sc?[sc.dataset.scroll,sc.scrollTop,sc.scrollLeft]:null;c.wurzel.textContent='';c.tasten=null;c.design(c);
    const n=c.wurzel.querySelector('[data-scroll]');if(n&&c.ui.kat==='wild'&&!c.waren('wild').length)n.append(h('p',{class:'ld-leer'},'Alles abgegeben – du hast kein Wild mehr dabei.'));if(n&&pos&&pos[0]===n.dataset.scroll){n.scrollTop=pos[1];n.scrollLeft=pos[2]}const r=c.wurzel.querySelector('[data-reiter] .an');if(r&&r.parentNode.scrollWidth>r.parentNode.clientWidth)r.parentNode.scrollLeft=r.offsetLeft-r.parentNode.clientWidth/2+r.offsetWidth/2};
  return c}
// ---------- Ausrüsten (alle Designs, je Design nur anders gefärbt) ----------
function ausruesten(c){const s=c.o.daten.stand,W=c.W,N=c.nach,meine=W.waren.filter(w=>w.kat==='waffen'&&s.hat[w.id]);if(!meine.some(w=>w.id===c.ui.waffe))c.ui.waffe=s.pair[0];
  const w=N[c.ui.waffe]||meine[0],f=s.fit[w.id]||(s.fit[w.id]={}),sitzt=(slot,id)=>Object.keys(s.fit).find(k=>k!==w.id&&s.fit[k][slot]===id);
  const setz=(slot,wert)=>{c.o.ruesten(w.id,slot,wert);c.neu()};
  const reihe=(titel,opts)=>c.h('div',{class:'rslot'},c.h('span',{class:'rtitel'},titel),c.h('div',{class:'ropts'},opts.map(q=>c.h('button',{class:'ropt'+(q.an?' an':''),disabled:!!q.aus,'aria-pressed':q.an?'true':'false',onclick:q.tun},q.bild?c.bild(q.bild):null,c.h('span',null,c.h('b',null,q.name),q.unter?c.h('em',null,q.unter):null)))));
  const habe=kat=>W.waren.filter(x=>x.slot===kat&&s.hat[x.id]);
  const glas=[{name:'Ohne Glas',an:!f.glass,tun:()=>setz('glass',null)},...habe('glass').map(g=>({name:g.kurz,unter:g.unter,bild:g,an:f.glass===g.id,tun:()=>setz('glass',g.id)}))];
  const supp=[{name:'Ohne',an:!f.supp,tun:()=>setz('supp',null)},...habe('supp').map(d=>{const passt=w.id==='r93'?d.gross:!d.gross;return {name:d.name,unter:passt?(sitzt('supp',d.id)?'sitzt auf '+N[sitzt('supp',d.id)].kurz:d.kurz):'passt nicht',aus:!passt,an:f.supp===d.id,tun:()=>setz('supp',d.id)}})];
  const schaft=[['holz','Nussbaum'],['kunst','Kunststoff']].map(([v,n])=>({name:n,an:(f.stock||'holz')===v,tun:()=>setz('stock',v)}));
  const mun=['tm','bf','kz'].map(t=>{const x=N[w.id+'_'+t],n=s.bestand[x.id]||0;return {name:x.kurz,unter:n+' Schuss',aus:!n,an:f.ammo===x.id&&n>0,tun:()=>setz('ammo',x.id)}});
  const mag=w.id==='kipp'?null:[{name:'Normal',an:!f.magazin,tun:()=>setz('magazin',null)},...['kurz','lang'].map(t=>{const x=N[w.id+'_'+t];return {name:t==='kurz'?'Kurz':'Lang',unter:s.hat[x.id]?x.kurz:'nicht gekauft',aus:!s.hat[x.id],an:f.magazin===t,tun:()=>setz('magazin',t)}})];
  const trag=[{name:s.pair[0]===w.id?'Ist Hauptwaffe':'Als Hauptwaffe',an:s.pair[0]===w.id,tun:()=>setz('haupt',1)},{name:s.pair[1]===w.id?'Zweitwaffe weglegen':'Als Zweitwaffe',an:s.pair[1]===w.id,aus:s.pair[0]===w.id,tun:()=>setz('zweit',s.pair[1]===w.id?0:1)}];
  const fern=W.waren.filter(x=>x.slot==='bino'&&(s.hat[x.id])).map(x=>({name:x.name.replace('Nachtauge TB-50 ',''),bild:x,an:s.bino===x.id,tun:()=>setz('bino',x.id)}));
  return c.h('div',{class:'ruest'},
    c.h('div',{class:'rwaffen'},meine.map(x=>c.h('button',{class:'ropt'+(x.id===w.id?' an':''),onclick:()=>{c.ui.waffe=x.id;c.neu()}},c.h('span',null,c.h('b',null,x.kurz),c.h('em',null,s.pair[0]===x.id?'Hauptwaffe':s.pair[1]===x.id?'Zweitwaffe':'im Schrank'))))),
    c.h('div',{class:'rbild'},c.drehen(w),c.h('h3',null,w.name)),
    c.h('div',{class:'rslots'},reihe('Zielfernrohr',glas),reihe('Schalldämpfer',supp),reihe('Munition',mun),mag?reihe('Magazin',mag):null,reihe('Schaft',schaft),reihe('Fernglas',fern),reihe('Tragen',trag)))}
L.oeffnen=(laden,o)=>{L.schliessen();const el=o.el||document.body.appendChild(h('div',{style:'position:fixed;inset:0;z-index:90'}));
  const c=kontext(laden,o);c.design=L.designs[o.design];c.wurzel=h('div',{class:'ld d-'+o.design});el.textContent='';el.append(c.wurzel);ctx=c;c.neu();return c};
L.schliessen=()=>{if(ctx){const p=ctx.wurzel.parentNode;if(p)p.textContent='';ctx=null}};
L.ctx=()=>ctx;L.h=h;L.icon=icon;L.geld=geld;
addEventListener('keydown',e=>{if(!ctx)return;if(ctx.tasten&&ctx.tasten(e)){e.preventDefault();return}if(e.key==='Escape'){e.preventDefault();ctx.o.zu()}
  else if(/^Arrow/.test(e.key)){const l=[...ctx.wurzel.querySelectorAll('button:not(:disabled),[tabindex="0"]')].filter(b=>b.offsetParent),i=l.indexOf(document.activeElement);if(!l.length)return;e.preventDefault();const n=l[(i+(e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1)+l.length)%l.length];n.focus();n.scrollIntoView({block:'nearest',inline:'nearest'})}});
return L})();
