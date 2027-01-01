'use strict';
// ===================== Bestellen: Ware an einen markierten Ort (Handy-App „Bestellen“) =====================
// Ein globaler Name: BESTELL. Läuft auch, wenn das Handy nie geöffnet wurde.
// Preis = Preis im Spiel + 20 % Lieferaufschlag, bezahlt wird beim Bestellen. Lieferung zu Beginn des nächsten Monats (auch nach dem Schlafen).
// Beim Liefern wird die Ware zu dem, was das Spiel schon kennt: Holz = Holzstapel (bauen.js), Futter und Salz = Säcke am Boden (kirrung.js).
// Baumaterial (nur Revier) bleibt auf der Palette: auf ein Fahrzeug verladen wie am Hof oder an einer nahen Baustelle direkt verbauen.
// Spielstand: bestell = {n, l:[{id, due (JL.abs), x, z, w:{art:Anzahl}, d:1 wenn geliefert, s:Stapel-Kennung}]}
const BESTELL=(()=>{
const FUTTER=['mais','rueben','trester','heu','salz'],MAT=['steine','balken','ziegel'],AUFSCHLAG=.2,MAX=20;
const S={n:1,l:[]};
const revier=()=>typeof TL_REVIER!=='undefined'&&TL_REVIER&&typeof REVIER!=='undefined'&&!!REVIER.HANDEL;
const jetzt=()=>JL.abs();
// ---------- Waren ----------
function artikel(){const L=FUTTER.map(k=>{const A=KIRRUNG.ARTEN[k];return {id:k,kat:'Futter',name:A.name,preis:A.preis,einheit:k==='salz'?'Stein':'Sack'}});
  L.push({id:'holz',kat:'Holz',name:'Bauholz',preis:revier()?REVIER_PREISE.holz:24,einheit:'Stück'});
  if(revier())MAT.forEach((k,i)=>{const A=REVIER.HANDEL.ART[i];L.push({id:k,kat:'Baumaterial',name:'Paket '+A[0],preis:A[2],einheit:'Paket'})});
  return L}
const anzahl=v=>Math.max(0,Math.min(99,Math.floor(+v)||0));
function summe(w){const ware=artikel().reduce((s,a)=>s+a.preis*anzahl(w[a.id]),0),auf=Math.round(ware*AUFSCHLAG);return {ware,auf,gesamt:ware+auf}}
const text=w=>artikel().filter(a=>anzahl(w[a.id])).map(a=>anzahl(w[a.id])+' × '+a.name).join(', ')||Object.entries(w).filter(([,n])=>n>0).map(([k,n])=>n+' × '+k).join(', ');
// ---------- Was den Baustellen noch fehlt (schon Bestelltes zählt mit) ----------
function unterwegs(k){return S.l.reduce((s,b)=>s+((!b.d||MAT.includes(k))?anzahl(b.w[k]):0),0)}
function einkaufsliste(){const w={};
  if(revier()){const L=REVIER.KASSE.liste(),h=Math.max(0,L.fh-unterwegs('holz'));if(h)w.holz=h;MAT.forEach((k,i)=>{const n=Math.max(0,L.fm[i]-unterwegs(k));if(n)w[k]=n})}
  else{const need=BAU.obj.filter(o=>!o.fertig).reduce((s,o)=>s+Math.max(0,BAU.TYP[o.typ].holz-o.holz),0),da=BAU.holz+Object.values(BAU.lad).reduce((s,n)=>s+n,0)+BAU.stapel.reduce((s,q)=>s+q.n,0),h=Math.max(0,need-da-unterwegs('holz'));if(h)w.holz=h}
  for(const k in w)w[k]=Math.min(99,w[k]);return w}
// ---------- Ort prüfen: nur eigene Fläche, nicht im Wasser, im Moor oder in Gebäuden ----------
function ortFehler(x,z){if(!isFinite(x)||!isFinite(z))return 'Erst einen Ort auf der Karte antippen';
  if(revier()){if(!REVIER.eigen(x,z))return 'Nur auf deiner eigenen Fläche';const b=REVIER.belag(x,z),C=REVIER.BC;if(b===C.WASSER||b===C.GRABEN)return 'Nicht im Wasser';if(REVIER.imMoor(x,z))return 'Nicht im Moor'}
  else if(Math.hypot(x,z)>ISL*.95)return 'Nicht auf dem Meer';
  if(heightAt(x,z)<1)return 'Nicht im Wasser';
  const L=ISLE.lodge;if(Math.hypot(x-L.x,z-L.z)<9)return 'Dort steht die Jagdhütte';
  if(typeof vehBlocked==='function'){const g=vehBlocked(x,z);if(g)return g==='Wasser'?'Nicht im Wasser':'Dort steht etwas: '+g}
  if(typeof lodgeFootW==='function'&&lodgeFootW(x,z,1.5))return 'Nicht in einem Gebäude';
  if(typeof vehTree==='function'&&vehTree(x,z,1))return 'Dort steht ein Baum';
  return ''}
// ---------- Bestellen ----------
const SAECKE=48;
let bis=0;
function bestellen(w,x,z){if(performance.now()<bis)return false;const P=summe(w);if(!P.ware)return false;const f=ortFehler(x,z);if(f){msg(f,3);return false}
  if(S.l.length>=MAX){msg('Es liegen schon zu viele Lieferungen draußen – erst etwas abholen',3);return false}
  if(FUTTER.reduce((s,a)=>s+anzahl(w[a]),0)>SAECKE){msg('Höchstens '+SAECKE+' Säcke Futter je Lieferung',3);return false}
  shopLoad();if(SH.money<P.gesamt){msg('Nicht genug Geld ('+fmtD(P.gesamt)+')',2.6);return false}
  bis=performance.now()+1000;earn(-P.gesamt);const rein={};for(const a of artikel()){const n=anzahl(w[a.id]);if(n)rein[a.id]=n}
  S.l.push({id:S.n++,due:jetzt()+1,x:+x.toFixed(2),z:+z.toFixed(2),w:rein});saveNow('bestellung');return true}
// ---------- Liefern ----------
const meldung=t=>{if(typeof HANDY!=='undefined'&&HANDY.meldung)HANDY.meldung(t,'bestellen');else msg(t,4)};
function liefern(b){
  if(b.w.holz){const s={id:'h'+(BAU.next++),x:b.x,z:b.z,n:b.w.holz,ry:0};BAU.stapel.push(s);b.s=s.id;BAU.dirty=true;delete b.w.holz}
  let i=0;for(const art of FUTTER){const n=b.w[art]||0,A=KIRRUNG.ARTEN[art],t=wkNow();
    for(let k=0;k<n;k++,i++){const x=b.x+1.35+(i%4)*.5,z=b.z-.75+(Math.floor(i/4)%3)*.75;
      KIRRUNG.ware.push({id:'fb'+b.id+'_'+i,art,menge:1,kauf:t,bis:A.tage?t+A.tage*1440:null,x,z,h:Math.floor(i/12)*.24,ry:Math.PI/2,ort:'ware'})}
    delete b.w[art]}
  if(i)KIRRUNG.dirty=true;
  b.d=1;meldung('Lieferung Nr. '+b.id+' ist da – sie liegt an deinem markierten Ort (Zeichen auf der Karte).')}
// Ist von einer gelieferten Palette noch etwas da?
function leer(b){if(MAT.some(k=>b.w[k]>0))return false;if(b.s&&BAU.stapel.some(q=>q.id===b.s&&q.n>0&&Math.hypot(q.x-b.x,q.z-b.z)<3))return false;
  return !KIRRUNG.ware.some(q=>Math.hypot(q.x-b.x,q.z-b.z)<3.6)}
function pruefen(){if(!SAVE.gateDone||typeof isleG==='undefined'||!BAU.TYP)return;let neu=false;
  for(const b of S.l)if(!b.d&&jetzt()>=b.due){try{liefern(b);neu=true}catch(e){console.warn('Lieferung',e)}}
  for(let i=S.l.length-1;i>=0;i--)if(S.l[i].d&&leer(S.l[i])){S.l.splice(i,1);neu=true}
  if(neu)saveSoon('lieferung');zeigen()}
// ---------- Paletten in der Welt ----------
const G=new Map();let pakete=null;
function zeigen(){if(typeof KIRRUNG.paletteMesh!=='function')return;const da=new Set(S.l.filter(b=>b.d).map(b=>b.id));
  for(const [id,o] of G)if(!da.has(id)){o.g.parent&&o.g.parent.remove(o.g);G.delete(id)}
  for(const b of S.l){if(!b.d)continue;let o=G.get(b.id);const key=MAT.map(k=>b.w[k]||0).join();
    if(!o){o={g:new THREE.Group(),k:null};o.g.add(KIRRUNG.paletteMesh(2.2,1.3));o.g.position.set(b.x,heightAt(b.x,b.z),b.z);G.set(b.id,o)}
    if(o.g.parent!==isleG)isleG.add(o.g);
    o.g.visible=Math.hypot(b.x-cam.position.x,b.z-cam.position.z)<120;
    if(o.k!==key){o.k=key;while(o.g.children.length>1)o.g.remove(o.g.children[1]);
      const F=[0x8c8a85,0xa8794a,0x9a4a34];MAT.forEach((k,i)=>{const n=b.w[k]||0;if(!n)return;const h=Math.min(.6,.12+n*.04),m=new THREE.Mesh(new THREE.BoxGeometry(.6,h,.9),new THREE.MeshLambertMaterial({color:F[i]}));m.position.set((i-1)*.68,.16+h/2,0);o.g.add(m)})}}}
// ---------- Aktionen an der Palette ----------
const nah=()=>S.l.find(b=>b.d&&MAT.some(k=>b.w[k]>0)&&Math.hypot(PL.x-b.x,PL.z-b.z)<4)||null;
function verladen(b){const D=REVIER.HANDEL,f=D.bestesFz();if(!f||Math.hypot(f.x-b.x,f.z-b.z)>12){msg('Stell erst ein Fahrzeug neben die Palette',3);return 0}
  const lad=D.S.lad[f.id]||(D.S.lad[f.id]=[0,0,0]);
  if(BAU.holzAuf(f.id)){msg(f.t.der+' hat Holz geladen – erst abladen',3);return 0}
  let n=0;MAT.forEach((k,i)=>{const q=Math.min(b.w[k]||0,D.CAP[f.id]-D.summe(lad));if(q>0){lad[i]+=q;b.w[k]-=q;if(!b.w[k])delete b.w[k];n+=q}});
  if(!n){msg(f.t.der+' ist voll ('+D.CAP[f.id]+' Pakete)',2.4);return 0}
  D.dirty();saveSoon('verladen');pruefen();msg(n+' Pakete '+f.t.auf+' geladen',2.6);return n}
// Baustelle in der Nähe der Palette: direkt verbauen
const baustelle=b=>{const D=REVIER.HANDEL,h=D.S.haus.find(h=>!h.f&&Math.hypot(h.x-b.x,h.z-b.z)<22&&Math.hypot(PL.x-h.x,PL.z-h.z)<14);if(h)return {name:'Schlachthaus',h};
  const L=REVIER.LODGE;if(L&&L.direktNah&&L.direktNah(b.x,b.z))return {name:'Jagdlodge'};return null};
function direkt(b){const t=baustelle(b);if(!t)return 0;const m=MAT.map(k=>b.w[k]||0),n=t.h?REVIER.HANDEL.direkt(t.h,m):REVIER.LODGE.direkt(m);
  MAT.forEach((k,i)=>{if(m[i])b.w[k]=m[i];else delete b.w[k]});if(n){saveSoon('verbauen');pruefen()}else msg('Diese Baustelle braucht davon nichts',2.6);return n}
function aktionen(){const L=[];if(!revier()||!PL.onFoot||FZ.driving||WK.carry||KIRRUNG.carry)return L;
  for(const b of S.l){if(!b.d||!MAT.some(k=>b.w[k]>0))continue;const t=baustelle(b);if(t){L.push({k:'rv',rv:()=>direkt(b),label:t.name+': Material von der Palette verbauen'});break}}
  const b=nah();if(b)L.push({k:'rv',rv:()=>verladen(b),label:'Material von der Palette verladen'});return L}
function aktHaken(){const a=window.REVIER_AKT;if(a&&a.bst)return;const f=()=>{const L=a?a():[];try{L.unshift(...aktionen())}catch(e){}return L};f.bst=1;window.REVIER_AKT=f}
// ---------- Zeichen auf der großen Karte ----------
if(typeof mapRender==='function'){const _m=mapRender;mapRender=function(){const r=_m.apply(this,arguments);try{if(isIsle()&&S.l.length){const x=$('mapCv').getContext('2d');
  for(const b of S.l){const [px,py]=mapW2S(b.x,b.z);x.save();x.translate(px,py);x.fillStyle=b.d?'rgba(176,128,64,.95)':'rgba(30,32,28,.8)';x.strokeStyle='#fff6ea';x.lineWidth=2;x.beginPath();x.rect(-10,-8,20,16);x.fill();x.stroke();
    x.beginPath();x.moveTo(-10,0);x.lineTo(10,0);x.moveTo(0,-8);x.lineTo(0,8);x.stroke();x.font='600 13px "Barlow Condensed",sans-serif';x.textAlign='center';x.fillStyle='#fff6ea';x.strokeStyle='rgba(0,0,0,.8)';x.lineWidth=3;
    const t=b.d?'Lieferung':'kommt nächsten Monat';x.strokeText(t,0,23);x.fillText(t,0,23);x.restore()}}}catch(e){}return r}}
// ---------- Speichern und Laden ----------
const packen=()=>S.l.length||S.n>1?{n:S.n,l:S.l.map(b=>Object.assign({},b,{w:Object.assign({},b.w)}))}:null;
function laden(o){for(const [,q] of G)q.g.parent&&q.g.parent.remove(q.g);G.clear();S.l=[];S.n=1;if(!o||!Array.isArray(o.l))return;S.n=Math.max(1,o.n|0);
  S.l=o.l.filter(b=>b&&isFinite(b.x)&&isFinite(b.z)&&b.w).slice(-MAX).map(b=>Object.assign({},b,{w:Object.assign({},b.w)}))}
{const _c=saveCollect;saveCollect=function(){const s=_c.apply(this,arguments);try{s.bestell=packen()}catch(e){console.warn('Bestellungen speichern',e)}return s}}
{const _a=saveApply;saveApply=function(){const r=_a.apply(this,arguments);try{laden(SAVE.base&&SAVE.base.bestell)}catch(e){console.warn('Bestellungen laden',e)}return r}}
{const _b=saveBegin;saveBegin=function(save){const r=_b.apply(this,arguments);if(!save)laden(null);return r}}
let t=0;{const _u=updateAnimals;updateAnimals=function(dt){const r=_u.apply(this,arguments);if((t-=dt)<0&&started&&isIsle()){t=.7;try{aktHaken();pruefen()}catch(e){console.warn('Bestellung',e)}}return r}}
return {artikel,summe,text,einkaufsliste,ortFehler,bestellen,pruefen,verladen,direkt,aktionen,packen,laden,MAT,get liste(){return S.l}};
})();
