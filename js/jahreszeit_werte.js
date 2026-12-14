'use strict';
// ===================== Jahreszeiten-Werte (gemeinsame Tabelle, Atlas 12/2026) =====================
// Alle Farb-, Fell-, Geweih-, Laub- und Schnee-Werte je Monat stehen NUR hier. jahreslauf.js (Pflanzen, Boden) und
// geweihfell.js (Fell, Geweih) lesen ab jetzt aus JZW; die Prüfseite test/atlas.html zeigt und verändert dieselben Werte.
// Aufbau: Schlüssel → Wert → 12 Zahlen (Jan … Dez). Ein Schlüssel kann von einem allgemeineren erben:
//   Pflanzen  p:<Art>  (z. B. p:Tree-01-1)  → p:<Gruppe> (p:laub, p:busch, p:nadel, p:gras, p:boden, p:stein)
//   Fell      f:<Stück> (z. B. f:kalb)      → f:<Wildart> (f:rot, f:reh, f:dam, f:sau, f:fuchs)
//   Geweih    g:hirsch, g:damhirsch, g:rehbock · Jungtier-Zeichnung j:kitz, j:frischling (Zahl je LEBENSMONAT 0–11, nicht je Kalendermonat)
// Werte aus dem Atlas („Werte kopieren“) kommen mit  node werkzeuge/atlas_einspielen.js  in die Tabelle (Block zwischen TABELLE und ENDE).
// Neuer globaler Name: JZW.
const JZW=(()=>{
const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
// ---------- Tabelle (reines JSON, wird von werkzeuge/atlas_einspielen.js neu geschrieben) ----------
const T=/*TABELLE*/{
"p:boden":{
  "schnee":[1,0.8,0.15,0,0,0,0,0,0,0,0,0.7],
  "frueh":[0,0,0.35,1,0.7,0.15,0,0,0,0,0,0],
  "duerr":[0.5,0.5,0.35,0,0,0,0,0.1,0.3,0.5,0.6,0.55],
  "hell":[1,1,1,1,1,1,1,1,1,1,1,1],
  "saett":[1,1,1,1,1,1,1,1,1,1,1,1]},
"p:gras":{
  "schnee":[1,0.8,0.15,0,0,0,0,0,0,0,0,0.7],
  "frueh":[0,0,0.35,1,0.7,0.15,0,0,0,0,0,0],
  "duerr":[0.5,0.5,0.35,0,0,0,0,0.1,0.3,0.5,0.6,0.55],
  "hell":[1,1,1,1,1,1,1,1,1,1,1,1],
  "saett":[1,1,1,1,1,1,1,1,1,1,1,1]},
"p:laub":{
  "kahl":[0.9,0.9,0.75,0.35,0,0,0,0,0,0.1,0.55,0.85],
  "herbst":[0,0,0,0,0,0,0,0.05,0.35,1,0.75,0.15],
  "frueh":[0,0,0.35,1,0.7,0.15,0,0,0,0,0,0],
  "hell":[1,1,1,1,1,1,1,1,1,1,1,1],
  "saett":[1,1,1,1,1,1,1,1,1,1,1,1]},
"p:busch":{
  "schnee":[1,0.8,0.15,0,0,0,0,0,0,0,0,0.7],
  "kahl":[0.9,0.9,0.75,0.35,0,0,0,0,0,0.1,0.55,0.85],
  "herbst":[0,0,0,0,0,0,0,0.05,0.35,1,0.75,0.15],
  "frueh":[0,0,0.35,1,0.7,0.15,0,0,0,0,0,0],
  "hell":[1,1,1,1,1,1,1,1,1,1,1,1],
  "saett":[1,1,1,1,1,1,1,1,1,1,1,1]},
"p:nadel":{
  "schnee":[1,0.8,0.15,0,0,0,0,0,0,0,0,0.7],
  "frueh":[0,0,0.35,1,0.7,0.15,0,0,0,0,0,0],
  "hell":[1,1,1,1,1,1,1,1,1,1,1,1],
  "saett":[1,1,1,1,1,1,1,1,1,1,1,1]},
"p:stein":{
  "schnee":[1,0.8,0.15,0,0,0,0,0,0,0,0,0.7],
  "hell":[1,1,1,1,1,1,1,1,1,1,1,1],
  "saett":[1,1,1,1,1,1,1,1,1,1,1,1]},
"f:rot":{
  "winter":[1,1,1,1,0.5,0,0,0,0,0.5,1,1],
  "hell":[1,1,1,1,1,1,1,1,1,1,1,1],
  "saett":[1,1,1,1,1,1,1,1,1,1,1,1]},
"f:reh":{
  "winter":[1,1,1,0.6,0.2,0,0,0,0.3,0.7,1,1],
  "hell":[1,1,1,1,1,1,1,1,1,1,1,1],
  "saett":[1,1,1,1,1,1,1,1,1,1,1,1]},
"f:dam":{
  "winter":[1,1,1,0.8,0.4,0,0,0,0.2,0.6,1,1],
  "flecken":[0.35,0.35,0.35,0.5,0.8,1.1,1.1,1.1,0.95,0.65,0.35,0.35],
  "hell":[1,1,1,1,1,1,1,1,1,1,1,1],
  "saett":[1,1,1,1,1,1,1,1,1,1,1,1]},
"f:sau":{
  "hell":[1,1,1,1,1,1,1,1,1,1,1,1],
  "saett":[1,1,1,1,1,1,1,1,1,1,1,1]},
"f:fuchs":{
  "hell":[1,1,1,1,1,1,1,1,1,1,1,1],
  "saett":[1,1,1,1,1,1,1,1,1,1,1,1]},
"j:kitz":{
  "flecken":[1,1,1,1,1,0,0,0,0,0,0,0]},
"j:frischling":{
  "streifen":[1,1,1,1,0.6667,0,0,0,0,0,0,0]},
"g:hirsch":{
  "zustand":[2,0,0,1,1,1,1,2,2,2,2,2],
  "wachs":[1,0,0,0.35,0.6,0.85,1,1,1,1,1,1],
  "dicke":[0.22,0.22,0.22,0.22,0.22,0.22,0.22,0.22,0.22,0.22,0.22,0.22],
  "bastFarbe":[[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12]]},
"g:damhirsch":{
  "zustand":[2,2,2,0,0,1,1,1,2,2,2,2],
  "wachs":[1,1,1,0,0,0.45,0.75,1,1,1,1,1],
  "bastFarbe":[[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12]]},
"g:rehbock":{
  "zustand":[1,1,1,1,2,2,2,2,2,2,0,0],
  "wachs":[0.35,0.6,0.85,1,1,1,1,1,1,1,0,0],
  "bastFarbe":[[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12],[0.2,0.15,0.12]]}
}/*ENDE*/;

// ---------- Feste Werte (nicht je Monat) ----------
// Fell-Formeln: Rotwild Farbe × (1 − a·Winter) je Kanal r,g,b · Rehwild ebenso · Damwild Helligkeit basis − dunkel·Winter
// Rehwild (Atlas 12/2026): der Reh-Shader rechnet die Farbe mit Gamma 2,2 – damit das Winterfell so grau wird wie gedacht (×0,68 / ×0,82 / ×0,96),
// sind die Werte entsprechend größer (vorher .32/.18/.04: im Spiel kaum Unterschied Sommer/Winter).
const FELL={rot:[.3,.13,-.02],reh:[.57,.35,.09],dam:{basis:1.08,dunkel:.36,ruecken:.97}};
// Setzmonat für Jungtiere ohne Wildbestand (Lebensmonat = Monat − Setzmonat) und im Atlas
const GEBURT={kitz:5,frischling:4,kalb:6,damkalb:6};
// Welche Wildart, welche Pflanzen-Gruppe
const WILD={hirsch:'rot',alttier:'rot',schmaltier:'rot',kalb:'rot',rehbock:'reh',ricke:'reh',schmalreh:'reh',kitz:'reh',
  damhirsch:'dam',damtier:'dam',damschmaltier:'dam',damkalb:'dam',keiler:'sau',bache:'sau',ueberl:'sau',frischling:'sau',fuchs:'fuchs'};
const KIND_GRUPPE={g:'boden',r:'gras',l:'laub',b:'busch',e:'nadel',s:'stein'};
// Beschreibung der Werte (Atlas-Regler): Name, kleinster/größter Wert, Schritt
const INFO={
  schnee:{n:'Schnee',min:0,max:1,st:.05},kahl:{n:'Laub weg (kahl)',min:0,max:1,st:.05},herbst:{n:'Herbstfarbe',min:0,max:1,st:.05},
  frueh:{n:'Frühlingsgrün',min:0,max:1,st:.05},duerr:{n:'Trocken / braun',min:0,max:1,st:.05},hell:{n:'Helligkeit',min:.5,max:1.5,st:.02},
  saett:{n:'Sättigung',min:0,max:2,st:.05},winter:{n:'Winterfell',min:0,max:1,st:.05},flecken:{n:'Flecken',min:0,max:1.5,st:.05},
  streifen:{n:'Streifen',min:0,max:1,st:.05},zustand:{n:'Geweih',min:0,max:2,st:1,w:['abgeworfen','Bast','gefegt']},
  wachs:{n:'Wachstum im Bast',min:0,max:1,st:.05},dicke:{n:'Bast-Dicke',min:0,max:.6,st:.02},bastFarbe:{n:'Bast-Farbe',farbe:1}};

const D=JSON.parse(JSON.stringify(T));          // Grundwerte (für Zurücksetzen / geänderte Werte)
const ERBT={};                                   // Schlüssel → Schlüssel, von denen er erbt (für neue Einträge, z. B. p:Tree-01-1 → p:laub)
// Wert holen: erster Schlüssel der Kette, der den Wert hat
function wert(keys,p,mo){for(const k of keys){const e=T[k];if(e&&e[p])return e[p][mo-1]}return undefined}
function hat(keys,p){return keys.some(k=>T[k]&&T[k][p])}
// Ketten
const pflanzeKette=(art,kind)=>(art?['p:'+art]:[]).concat('p:'+KIND_GRUPPE[kind]);
const fellKette=kk=>['f:'+kk,'f:'+(WILD[kk]||kk)];
// ---------- Geweih-Zustand: {z:'ab'|'bast'|'fegt', g: Wachstum, dicke, farbe} oder null (Stück ohne Geweih) ----------
const Z=['ab','bast','fegt'];
function geweih(kk,mo){const e=T['g:'+kk];if(!e)return null;const z=Z[Math.round(e.zustand[mo-1])]||'fegt';
  return {z,g:z==='ab'?0:z==='bast'?e.wachs[mo-1]:1,dicke:e.dicke?e.dicke[mo-1]:0,farbe:e.bastFarbe?e.bastFarbe[mo-1]:[.2,.15,.12]}}
// ---------- Fell: Werte für ein Stück in einem Monat ----------
function fell(kk,mo){const K=fellKette(kk),o={};for(const p of ['winter','hell','saett','flecken']){const v=wert(K,p,mo);if(v!=null)o[p]=v}
  if(o.winter==null)o.winter=0;if(o.hell==null)o.hell=1;if(o.saett==null)o.saett=1;return o}
// Jungtier-Zeichnung je Lebensmonat (0 = Geburtsmonat); alter=null → Lebensmonat aus Setzmonat (Kitz) bzw. voll (Frischling, wie bisher)
function jung(kk,alter,mo){const e=T['j:'+kk];if(!e)return null;const p=Object.keys(e)[0];
  if(alter==null){if(kk==='frischling')return 1;alter=((mo-GEBURT[kk])%12+12)%12}
  return alter>11?0:e[p][Math.max(0,alter|0)]}
// Helligkeit/Sättigung auf eine Farbe (r,g,b) anwenden – 1/1 = unverändert
function hs(r,g,b,h,s){r*=h;g*=h;b*=h;if(s===1)return [r,g,b];const L=.3*r+.59*g+.11*b;return [L+(r-L)*s,L+(g-L)*s,L+(b-L)*s]}
// ---------- Ändern (Atlas) ----------
// keys: Kette wie oben (erster = der geänderte Schlüssel). Fehlt der Wert dort, wird er aus der Kette kopiert.
function setzen(keys,p,mo,v){const key=keys[0];if(keys.length>1)ERBT[key]=keys.slice(1);if(!T[key])T[key]={};
  if(!T[key][p]){const src=keys.map(k=>T[k]&&T[k][p]).find(Boolean);T[key][p]=src?JSON.parse(JSON.stringify(src)):Array(12).fill(0)}
  T[key][p][mo-1]=v}
const kette=k=>[k].concat(ERBT[k]||(k.startsWith('f:')?[fellKette(k.slice(2))[1]]:[]));
// Unterschiede zu den Grundwerten: {key:{wert:{monat:zahl}}}
function aenderungen(){const out={},gl=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  for(const [k,e] of Object.entries(T))for(const [p,arr] of Object.entries(e)){const base=kette(k).map(x=>D[x]&&D[x][p]).find(Boolean);
    for(let i=0;i<12;i++){if(base&&gl(arr[i],base[i]))continue;((out[k]=out[k]||{})[p]=out[k][p]||{})[i+1]=arr[i]}}
  return out}
// Änderungen einspielen (Atlas: localStorage, eingefügter JSON-Block). erbt: {key:[…]} optional
function einspielen(o,erbt){if(!o)return;if(erbt)Object.assign(ERBT,erbt);
  for(const [k,e] of Object.entries(o)){if(k==='jzw'||k==='erbt')continue;for(const [p,m] of Object.entries(e))for(const [mo,v] of Object.entries(m))setzen(kette(k),p,+mo,v)}}
function zuruecksetzen(keys){for(const k of keys||Object.keys(T)){if(D[k])T[k]=JSON.parse(JSON.stringify(D[k]));else delete T[k]}}
return {MON,T,D,ERBT,FELL,GEBURT,WILD,KIND_GRUPPE,INFO,wert,hat,pflanzeKette,fellKette,geweih,fell,jung,hs,setzen,aenderungen,einspielen,zuruecksetzen};
})();
