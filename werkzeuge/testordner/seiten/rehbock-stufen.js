'use strict';
// ===================== Rehbock-Stufen (nur Testordner, 15.12.2026) =====================
// Spießer · Gabler (vorn/hinten) · Sechser · Achter. Die Stufe kommt aus Alter + Stärke + Erbanlage + Seed (stufe()).
// Gleicher Seed = gleicher Bock: Form, Erbanlage und Sonderfälle (Gablertyp, Achter) hängen nur am Seed, Alter und Stärke ändern nur
// Länge/Dicke und die Stufe. Kein Spielstand-Feld nötig (Seed und Alter hat das Stück schon).
// Teil 1: Regeln (reine Rechnung, ohne three.js)  ·  Teil 2: Maße + CIC  ·  Teil 3: 3D-Gehörn mit Wachstum (Bast)
// Einziger globaler Name: RBS.
const RBS=(()=>{
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const r1=x=>Math.round(x*10)/10;
function rng(seed){let s=(seed>>>0)||0x9e3779b9;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}

// ---------------------------------------------------------------------------------------------------------------------
// TEIL 1: REGELN
// ---------------------------------------------------------------------------------------------------------------------
const STUFEN=['Spießer','Gabler','Sechser','Achter'];
const P_ACHTER=1/60,P_VORDER=.8;
// Entwicklungswert E: Alter (Kurve) + Stärke (±0,5) + Erbanlage (±0,25) + fester Zufall (±0,15). Schwellen: Gabler ab 0,40, Sechser ab 0,80.
const ALTER_E=[0,.55,1.0,1.2,1.3,1.35],T_GABLER=.40,T_SECHSER=.80;
// Zurücksetzen alter Böcke (Anteil Masse): ab 6 Jahren, steigt bis 9 Jahre auf 20 %
const RUECK=[0,0,0,0,0,0,.10,.13,.16,.18,.20];   // Index = Alter in Jahren (ab 10: 20 %)
// Feste Werte je Seed (Erbanlage). Reihenfolge ist FEST – nie umstellen, sonst sehen alte Böcke anders aus.
function erbe(seed){const R=rng((seed^0x3c6ef372)>>>0);R();R();
  const g={};g.glueck=R();g.gablerTyp=R();g.achter=R();g.anlage=R();g.staerke=clamp(.5+(R()+R()+R()-1.5)*.45,0,1);
  g.spread=R();g.vh=R();g.hh=R();g.asymL=R();g.asymA=R();g.ns=Math.floor(R()*1024);g.zb=R();g.zt=R();g.tl=[R(),R()];g.tla=[R(),R()];g.perl=R();g.rose=R();g.dick=R();g.col=R();g.fork=R();g.forkL=R();g.tilt=R();
  return g}
// Standard-Stärke eines Seeds (wenn das Spiel keine eigene liefert): gleichmäßig verteilt um 0,5
function staerkeVon(seed){return erbe(seed).staerke}
// jahre = Lebensjahr (1 = Jährling), staerke 0–1 (Kondition/Gewicht), seed
function stufe(seed,jahre,staerke){const g=erbe(seed),a=clamp(Math.round(jahre||1),1,30),st=staerke==null?g.staerke:clamp(staerke,0,1);
  const E=ALTER_E[Math.min(a,6)-1]+(st-.5)*1.0+(g.anlage-.5)*.5+(g.glueck-.5)*.3;
  let s=E<T_GABLER?0:E<T_SECHSER?1:2;
  // Achter: fester Wert je Seed (1 von 60 Sechsern); ein alter Achter setzt wieder auf Sechser zurück
  const flag=g.achter<P_ACHTER;if(s===2&&flag&&a<=7)s=3;
  const typ=s===1?(g.gablerTyp<P_VORDER?'vorder':'hinter'):null;
  const rueck=a>=6?RUECK[Math.min(a,10)]:0;
  // Länge (−0,7 × Rückgang) und Dicke so, dass die Masse um „rueck“ sinkt: Länge × Dicke² = 1 − rueck
  const lenF=1-.7*rueck,dickF=Math.sqrt((1-rueck)/lenF);
  const name=s===1?(typ==='vorder'?'Vordergabler':'Hintergabler'):STUFEN[s];
  return {stufe:s,name,typ,achterAnlage:flag,jahre:a,staerke:st,E,rueck,lenF,dickF,zurueck:rueck>0,seed:seed>>>0}}

// ---------------------------------------------------------------------------------------------------------------------
const API={STUFEN,P_ACHTER,P_VORDER,ALTER_E,T_GABLER,T_SECHSER,RUECK,erbe,stufe,staerkeVon,rng,clamp,lerp,sstep,r1};
if(typeof module!=='undefined')module.exports=API;
return API;
})();
