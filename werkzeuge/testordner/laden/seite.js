'use strict';
// Testseite: eigener Spielgeld-Stand nur im Arbeitsspeicher. Es wird nichts gespeichert – echte Spielstände bleiben unberührt.
(()=>{
const {h}=LADEN,$=id=>document.getElementById(id);
const DESIGNS=[['theke','1 Theke'],['katalog','2 Katalog'],['kacheln','3 Kacheln'],['werkbank','4 Werkbank']],LAEDEN=[['waffen','Waffenschrank'],['hof','Werkstoffhof'],['metzger','Metzger'],['land','Land kaufen']];
const KRITIK={waffen:'Neun Reiter in einer Zeile, die rechts abgeschnitten sind. Jede Karte hat so viel Text und Balken, dass nur vier Waffen (am Handy keine ganze) zu sehen sind. Was zu teuer oder gesperrt ist, erkennt man erst beim genauen Lesen.',
  hof:'Eine lange Textliste ohne ein einziges Bild: Bauplan, Holz und Lodge sehen gleich aus. Fünf Reiter und darunter winzige Zeilen, Preise stehen nur in kleinen Knöpfen. Gesperrtes, Gekauftes und Kaufbares unterscheiden sich kaum.',
  metzger:'Ein kleines Kästchen mit sehr kleiner Schrift, man sieht das Wild nicht. Zwei Preise (Metzger, Wildhändler) stehen dicht übereinander und konkurrieren. Der wichtigste Wert, die Summe, steckt nur im Knopftext.',
  land:'Die Karte ist klein und die Schrift darauf kaum lesbar. Die Liste rechts zeigt nur Namen und Preise; Größe und Wild sieht man erst nach dem Aufklappen. Zu teure und noch nicht kaufbare Flächen sind nur blass, ohne Grund.'};
const Q=new URLSearchParams(location.search);
let design=DESIGNS.some(d=>d[0]===Q.get('d'))?Q.get('d'):'theke',laden=LAEDEN.some(d=>d[0]===Q.get('l'))?Q.get('l'):'waffen',stufe='viel',sperr=false,stand;
const GELD={viel:150000,wenig:700,kein:0};
function neuerStand(){const hat={r308:true,w65:true,z28:true,z624:true,g8:true,k45:true,r308_lang:true,flaeche_wald:true,plan_salzlecke:true};
  stand={geld:GELD[stufe],level:12,sperrAlles:sperr,hat,weg:{},bestand:{r308_tm:20,w65_tm:40},hof:{holz:2},bino:'g8',pair:['r308','w65'],fit:{r308:{glass:'z28',ammo:'r308_tm',stock:'holz',supp:null},w65:{glass:'z624',ammo:'w65_tm',stock:'holz',supp:'k45'}}}}
// Kaufen bzw. abgeben (nur Spielgeld). Das echte Spiel setzt hier später seine eigene Funktion ein.
function kaufen(L){const abgabe=L[0].abgabe,summe=L.reduce((s,w)=>s+w.preis,0);if(!abgabe&&summe>stand.geld)return {ok:false};stand.geld+=abgabe?summe:-summe;
  for(const w of L){if(w.abgabe)stand.weg[w.id]=true;else if(w.paket){for(const k in w.menge_)stand.hof[k]=(stand.hof[k]||0)+w.menge_[k]}else if(w.lager)stand.hof[w.lager]=(stand.hof[w.lager]||0)+w.menge;else if(w.menge)stand.bestand[w.id]=(stand.bestand[w.id]||0)+w.menge;else{stand.hat[w.id]=true;if(w.slot==='bino')stand.bino=w.id;if(w.kat==='waffen')stand.fit[w.id]={stock:'holz'}}}
  return {ok:true,summe}}
function ruesten(waffe,slot,wert){const f=stand.fit[waffe];if(slot==='bino')stand.bino=wert;else if(slot==='haupt'){if(stand.pair[1]===waffe)stand.pair[1]=stand.pair[0];stand.pair[0]=waffe}else if(slot==='zweit')stand.pair[1]=wert?waffe:null;
  else{if((slot==='glass'||slot==='supp')&&wert)for(const k in stand.fit)if(stand.fit[k][slot]===wert)stand.fit[k][slot]=null;f[slot]=wert}}
function auf(behalten){const alt=behalten&&LADEN.ctx()?LADEN.ctx().ui:null;const c=LADEN.oeffnen(laden,{el:$('buehne'),design,daten:{waren:WAREN,stand},kaufen,ruesten,zu:geschlossen,extra:()=>h('button',{class:'testknopf',onclick:menue},'Test')});
  if(alt){Object.assign(c.ui,alt,{korb:{},wahl:null});c.neu()}leiste()}
function geschlossen(){LADEN.schliessen();$('buehne').append(h('div',{class:'zu-hinweis'},h('p',null,'Laden geschlossen.'),h('button',{onclick:()=>auf()},'Wieder öffnen'),h('button',{onclick:menue},'Test-Menü')));}
function knopf(text,an,tun){return h('button',{class:an?'an':'',onclick:tun},text)}
function gruppen(){const w=(f)=>()=>{f();menueZu();auf()},geldW=s=>()=>{stufe=s;neuerStand();menueZu();auf(true)};
  return [h('div',{class:'g'},DESIGNS.map(([k,n])=>knopf(n,design===k,w(()=>{design=k})))),h('div',{class:'g'},LAEDEN.map(([k,n])=>knopf(n,laden===k,w(()=>{laden=k})))),
    h('div',{class:'g'},knopf('Viel Geld',stufe==='viel',geldW('viel')),knopf('Wenig Geld',stufe==='wenig',geldW('wenig')),knopf('Kein Geld',stufe==='kein',geldW('kein')),knopf('Alles gesperrt',sperr,()=>{sperr=!sperr;stand.sperrAlles=sperr;menueZu();auf(true)}),knopf('Neu',false,()=>{neuerStand();menueZu();auf()}),knopf('Jetzt im Spiel',false,()=>{menueZu();altBild()}))]}
function leiste(){const l=$('leiste');l.textContent='';l.append(...gruppen())}
function menueZu(){const m=$('menue');if(m)m.remove()}
function menue(){menueZu();document.body.append(h('div',{id:'menue',onclick:e=>{if(e.target.id==='menue')menueZu()}},h('div',{class:'kasten'},gruppen(),h('button',{onclick:menueZu},'Zurück zum Laden'))))}
function altBild(){const g=innerWidth<1000?'844':'1180',zu=()=>o.remove();const o=h('div',{id:'alt'},h('div',{class:'kasten'},h('div',{class:'kopf'},h('b',null,'So sieht es jetzt im Spiel aus: '+LAEDEN.find(q=>q[0]===laden)[1]),h('button',{onclick:zu},'Schließen')),h('img',{src:'alt/'+laden+'_'+g+'.jpg',alt:'Altes Fenster'}),h('p',null,KRITIK[laden])));document.body.append(o)}
addEventListener('keydown',e=>{if(e.key==='Escape'&&($('menue')||$('alt'))){e.stopImmediatePropagation();menueZu();const a=$('alt');if(a)a.remove()}
  else if(/^[1-4]$/.test(e.key)){design=DESIGNS[+e.key-1][0];menueZu();auf()}},true);
neuerStand();window.TESTSEITE={stand:()=>stand,zeig:(d,l,s,sp)=>{design=d;laden=l;if(s)stufe=s;sperr=!!sp;neuerStand();menueZu();auf()}};
auf();
})();
