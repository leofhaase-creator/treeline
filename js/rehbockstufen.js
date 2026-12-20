'use strict';
// ===================== Rehbock: Stufe, Maße, CIC (Release 12/2026) =====================
// Spießer · Gabler (vorn/hinten) · Sechser · Achter. Die Stufe kommt aus Alter + Stärke + Erbanlage + Seed (stufe()).
// Gleicher Seed = gleicher Bock: Erbanlage und Sonderfälle (Gablertyp, Achter) hängen nur am Seed, Alter und Stärke ändern Länge, Dicke und die Stufe.
// Reine Rechnung ohne three.js, kein Spielstand-Feld nötig (Seed und Alter hat das Stück schon im Wildbestand).
// Das 3D-Gehörn kommt aus den Scans (rehbockscan.js, RSC). Einziger globaler Name: RBS.
const RBS=(()=>{
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const r1=x=>Math.round(x*10)/10;
function rng(seed){let s=(seed>>>0)||0x9e3779b9;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}

// ---------------------------------------------------------------------------------------------------------------------
// REGELN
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
function stufe(seed,jahre,staerke){const g=erbe(seed),a=clamp(Math.round(jahre||1),1,30),st=staerke==null||staerke<0?g.staerke:clamp(staerke,0,1);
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
// FORM: Der alte Sechser (GLBA.roeAnt, Stand vor den Stufen) ist die Grundform – 1:1 aus dem Modell abgenommen (Mittellinien + Radien von
// Stange, Vorderspross, Hinterspross, je Seite einzeln, die beiden Seiten sind nicht gespiegelt). Alle Stufen entstehen daraus nur durch
// Weglassen/Dazusetzen von Enden und leichtes Kürzen/Verdünnen. Kopfraum-Werte [x,y,z,Radius]; Umrechnung nach cm (x rechts, y oben, z vorn):
// x = x_k·0,62 · y = (−z_k − Z0)·0,62 · z = (y_k − 9)·0,62. Z0 = Höhe der Rosenebene auf dem Kopf (Hautoberfläche über dem Rosenstock).
const SKH={
R:{beam:[[5.4,8.4,-12.3,2.15],[5.6,8.1,-14,2.1],[6.1,7.8,-15.5,2.05],[6.9,7.5,-16.5,2.05],[7.5,7.1,-18,2.1],[8.0,6.8,-19.5,2.1],[9.0,6.1,-21,2.15],[10.0,5.5,-23,2.15],[10.8,4.4,-24.3,2.0],[11.4,3.4,-25.2,1.85],[11.8,2.5,-26,1.7],[12.1,1.6,-27,1.6],[12.5,.6,-28,1.5],[12.7,0,-29,1.5],[12.8,-.8,-30,1.5],[12.9,-1.9,-31,1.5],[12.9,-2.6,-32,1.45],[12.8,-2.4,-33,1.2],[12.5,-1.7,-34,1.0],[12.1,-1.8,-35,.9],[11.6,-1.9,-36,.9],[11.0,-2.0,-37,.8],[10.5,-2.1,-38,.7],[9.7,-2.1,-39,.6],[9.0,-2.2,-40,.5],[8.3,-2.3,-41.4,.14]],
 front:[[10.9,4.6,-24,1.4],[10.6,6.0,-24.7,1.35],[10.4,7.3,-25.4,1.15],[10.3,8.2,-26,1.0],[10.4,8.6,-27,.8],[10.5,8.8,-28,.7],[10.5,9.1,-29,.6],[10.5,9.3,-30,.6],[10.3,9.4,-31,.5],[10.2,9.5,-32,.4],[10.0,9.6,-33,.38],[9.8,9.8,-34,.22],[9.7,9.8,-34.6,.1]],
 rear:[[12.9,-2.8,-32,1.2],[13.1,-3.6,-32.0,1.05],[13.3,-4.6,-32.0,.85],[13.4,-5.6,-32.0,.6],[13.4,-6.4,-32.0,.4],[13.3,-6.9,-32.0,.12]]},
L:{beam:[[-5.0,11.8,-12.3,2.05],[-5.2,11.6,-13.5,2.05],[-5.6,11.4,-15,1.95],[-6.0,10.7,-16.5,1.95],[-6.4,10.0,-18,2.0],[-6.7,9.8,-19.5,2.1],[-7.0,9.8,-21,2.1],[-7.9,9.5,-22,2.2],[-8.5,9.5,-23.5,2.3],[-9.2,9.3,-25,2.2],[-10.2,8.4,-26,1.9],[-11.1,7.4,-27,1.7],[-11.5,6.7,-28,1.6],[-11.9,6.0,-29,1.55],[-12.3,5.4,-30,1.5],[-12.6,4.9,-31,1.5],[-12.9,4.2,-32,1.6],[-13.2,3.2,-33,1.7],[-13.5,2.3,-34,1.6],[-13.3,2.1,-35,1.3],[-12.3,3.0,-36,1.1],[-11.7,2.8,-37,1.0],[-11.2,2.4,-38,1.0],[-10.5,2.1,-39,.9],[-9.4,1.7,-40,.8],[-8.7,1.3,-41,.65],[-7.7,.9,-42.1,.15]],
 front:[[-9.2,9.4,-25,1.4],[-8.5,10.5,-26,1.25],[-7.9,11.5,-27,1.05],[-7.7,11.9,-28,.9],[-7.6,12.2,-29,.8],[-7.4,12.4,-30,.7],[-7.1,12.6,-31,.6],[-6.8,12.6,-32,.6],[-6.5,12.7,-33,.5],[-6.1,12.8,-34,.4],[-5.6,12.7,-35.2,.12]],
 rear:[[-13.5,2.3,-34,1.3],[-14.0,1.4,-34.4,1.0],[-14.6,.2,-34.4,.75],[-15.0,-.8,-34.3,.5],[-15.3,-1.5,-34.2,.15]]}};
const SK_S=.62,SK_Z0=-14.2;
const SKW=(()=>{const cv=a=>a.map(q=>[q[0]*SK_S,(-q[2]+SK_Z0)*SK_S,(q[1]-9)*SK_S,q[3]*SK_S]),cum=a=>{const c=[0];for(let i=1;i<a.length;i++)c.push(c[i-1]+Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1],a[i][2]-a[i-1][2]));return c};
  const out={};for(const k of ['R','L']){const q=SKH[k],b=cv(q.beam),f=cv(q.front),r=cv(q.rear),cb=cum(b);
    const anteil=pt=>{let bi=0,bd=1e9;for(let i=0;i<b.length;i++){const d=Math.hypot(b[i][0]-pt[0],b[i][1]-pt[1],b[i][2]-pt[2]);if(d<bd){bd=d;bi=i}}return cb[bi]/cb[cb.length-1]};
    out[k]={beam:b,front:f,rear:r,cb,L:cb[cb.length-1],cf:cum(f),cr:cum(r),fAt:anteil(f[0]),rAt:anteil(r[0]),fL:cum(f).pop(),rL:cum(r).pop()}}
  return out})();
const SK_L=(SKW.R.L+SKW.L.L)/2,SK_FL=(SKW.R.fL+SKW.L.fL)/2,SK_RL=(SKW.R.rL+SKW.L.rL)/2,SK_R0=1.3,SK_FA=(SKW.R.fAt+SKW.L.fAt)/2,SK_RA=(SKW.R.rAt+SKW.L.rAt)/2;

// ---------------------------------------------------------------------------------------------------------------------
// TEIL 2: MASSE UND CIC (Formeln wie TRO.cicReh in js/trophaeen.js, Achter mit Zuschlag für die zusätzlichen Enden)
// ---------------------------------------------------------------------------------------------------------------------
const frustum=(L,a,b)=>Math.PI*L*(a*a+a*b+b*b)/3;
// Maße eines Stücks: Form nur aus dem Seed (erbe), Länge/Dicke aus Stufe, Alter, Stärke. cm.
function masse(seed,jahre,staerke){const T=stufe(seed,jahre,staerke),g=erbe(seed),s=T.stufe,E=T.E;
  // Güte 0–1 (für Dicke, Perlung, Rose): Entwicklungswert
  const q=clamp((E-.2)/1.7,0,1),qs=s===0?clamp((E+.5)/.9,0,1):s===1?clamp((E-T_GABLER)/(T_SECHSER-T_GABLER),0,1):clamp((E-T_SECHSER)/1.0,0,1);
  const LR=[[6.5,13],[15.5,19.5],[19,29],[20,30.5]][s],L0=lerp(LR[0],LR[1],qs)*T.lenF;
  const asym=1+(g.asymL-.5)*.08,m={q,qs,L:[L0*asym,L0/asym],typ:'normal'};
  const dick=T.dickF*(.92+.16*g.dick);
  m.r0=lerp(.55,1.25,Math.pow(q,.9))*dick*(s===0?.92:1);m.rt=.26;
  m.perl=clamp(.42+.5*q+(g.perl-.5)*.3,.3,1);m.col=clamp(Math.round(q*4+(g.col-.5)*1.4),0,4);
  m.rho=clamp(m.r0/.85,.5,1.3);m.roseT=(.34+.3*q)*(.9+.2*g.rose)*Math.sqrt(dick);m.roseR=SK_R0*m.rho+m.roseT*.4;
  m.sig=clamp((m.L[0]+m.L[1])*.5/SK_L,.8,1.4);m.xs=lerp(.93,1.07,g.spread);m.spread=2*(Math.abs(SKH.R.beam[16][0])+Math.abs(SKH.L.beam[18][0]))*.5*SK_S*m.sig*m.xs-2*SK_R0*m.rho;m.bh=SK_S*(SKH.R.beam[0][0]-SKH.L.beam[0][0])*.25*m.xs;
  m.vh=SK_FA+(g.vh-.5)*.04;m.hh=SK_RA+(g.hh-.5)*.03;
  const tl=i=>lerp(.8,1.15,q)*SK_FL*(.9+.2*g.tl[i])*T.lenF*(s===3?1.12:1);   // Vorderspross: Länge des alten Sechsers, nur leicht nach Stärke/Seed
  m.vs=[0,0];m.hs=[0,0];m.fk=[0,0];
  if(s===1&&T.typ==='vorder')m.vs=[tl(0),tl(1)];
  if(s===1&&T.typ==='hinter')m.hs=[tl(0)*SK_RL/SK_FL*1.1,tl(1)*SK_RL/SK_FL*1.1];
  if(s>=2){m.vs=[tl(0),tl(1)];m.hs=[tl(0)*SK_RL/SK_FL,tl(1)*SK_RL/SK_FL]}
  if(s===3){m.vs=m.vs.map(x=>Math.max(x,SK_FL*T.lenF));m.fk=[m.vs[0]*lerp(.55,.72,g.forkL),m.vs[1]*lerp(.55,.72,g.forkL)];m.forkT=lerp(.48,.6,g.fork)}
  let vol=0;for(let k=0;k<2;k++){vol+=frustum(m.L[k],m.r0,m.rt)*(1+.4*m.perl);vol+=2*Math.PI*m.roseR*Math.PI*m.roseT*m.roseT;
    vol+=frustum(m.vs[k],m.r0*.55,.2)+frustum(m.hs[k],m.r0*.55,.2)+frustum(m.fk[k],.28,.15)}
  m.vol=vol;m.g=vol*2.1+70+110*q;m.T=T;return m}
// CIC: Spießer und Gabler werden nicht gewertet (pts = null, keine Medaille). Sechser wie TRO, Achter: + 3 Punkte je zusätzlichem Ende.
const MED={b:105,s:115,g:130,d:150};
function cic(m){const T=m.T;if(T.stufe<=1)return {pts:null,rows:[],ends:T.stufe===0?2:4,keine:true,medal:'none'};
  const Lø=(m.L[0]+m.L[1])/2,ratio=m.spread/Lø*100,ausl=ratio<30?0:ratio<35?1:ratio<40?2:ratio<45?3:ratio<=75?4:2;
  const tips=clamp(Math.round(m.q*2+.2),0,2),asym=Math.abs(m.L[0]-m.L[1])/Lø;
  const ends=2+(m.vs[0]>0)+(m.vs[1]>0)+(m.hs[0]>0)+(m.hs[1]>0)+(m.fk[0]>0)+(m.fk[1]>0);
  const regel=clamp(Math.round(5-asym*40-(1-m.q)*1.5),1,5),rose=clamp(Math.round(m.q*4+.2),0,4),perl=clamp(Math.round(m.perl*4),0,4),beauty=m.col+perl+rose+tips+regel;
  const rows=[['Gewicht (mit Schädel)',Math.round(m.g)+' g','× 0,1',m.g*.1],['Volumen',Math.round(m.vol)+' cm³','× 0,3',m.vol*.3],['Stangenlänge Ø',r1(Lø)+' cm','× 0,5',Lø*.5],
    ['Auslage',Math.round(ratio)+' % der Länge','0–4',ausl],['Farbe · Perlung · Rosen',m.col+' · '+perl+' · '+rose,'je 0–4',m.col+perl+rose],['Enden · Regelmäßigkeit',tips+' · '+regel,'0–2 · 0–5',tips+regel]];
  if(ends>6)rows.push(['Zusatzenden (Achter)',(ends-6)+' Enden','× 3',(ends-6)*3]);
  const pts=Math.round(rows.reduce((a,r)=>a+r[3],0)*100)/100,medal=pts>=MED.d?'diamant':pts>=MED.g?'gold':pts>=MED.s?'silber':pts>=MED.b?'bronze':'none';
  return {pts,rows,ends,keine:false,medal}}
// Alles zu einem Bock in einem Aufruf
function bock(seed,jahre,staerke){const m=masse(seed,jahre,staerke),c=cic(m),T=m.T;
  return Object.assign({},T,{m,pts:c.pts,rows:c.rows,ends:c.ends,medal:c.medal,keine:c.keine,
    text:c.keine?'keine Wertung':(Math.round(c.pts*10)/10).toString().replace('.',',')+' CIC',preis:300})}


return {Z0:SK_Z0,masse,cic,bock,MED,STUFEN,P_ACHTER,P_VORDER,ALTER_E,T_GABLER,T_SECHSER,RUECK,erbe,stufe,staerkeVon,rng,clamp,lerp,sstep,r1};
})();
