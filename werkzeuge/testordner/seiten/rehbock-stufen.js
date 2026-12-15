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
  m.rho=clamp(m.r0/.95,.45,1.25);m.roseT=(.34+.3*q)*(.9+.2*g.rose)*Math.sqrt(dick);m.roseR=SK_R0*m.rho+m.roseT*.4;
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

// ---------------------------------------------------------------------------------------------------------------------
// TEIL 3: 3D-GEHÖRN MIT WACHSTUM
// Aufbau aus Röhren (Stange, Sprossen, Gabel) und einer gezackten Rose. Wachstum g (0–1) wird als Parameter gerechnet, nicht durch
// Skalieren: Stange schiebt zuerst, jede Spross treibt erst, wenn die Stange an ihrem Ansatz vorbei ist, beim Achter gabelt sich die
// Vorderspross ganz zuletzt. Alle Enden sind im Bast runde Kolben, gefegt gefegt-spitz. Sprossen sitzen mit Ansatz mitten in der Stange
// (Ansatzscheibe kleiner als die Stange → keine Löcher, keine Stufen). Einheiten cm; x rechts, y oben, z vorne.
// ---------------------------------------------------------------------------------------------------------------------
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),UP=()=>V3(0,1,0);
function hash(a,b,c,d){let h=(a*374761393+b*668265263+c*1274126177+d*2246822519)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296}
function noise3(x,y,z,sd){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),fx=x-X,fy=y-Y,fz=z-Z,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz);
  const c=(i,j,k)=>hash(X+i,Y+j,Z+k,sd);
  return lerp(lerp(lerp(c(0,0,0),c(1,0,0),u),lerp(c(0,1,0),c(1,1,0),u),v),lerp(lerp(c(0,0,1),c(1,0,1),u),lerp(c(0,1,1),c(1,1,1),u),v),w)}
const hex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255],mixc=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const IVORY=hex(0xdcd2b6);

// Pfad: Kurve in Stützpunkten mit fortlaufenden Rahmen (keine Verdrehung), Zugriff nach Bogenlänge s (cm)
function pfad(pts,n0){const C=new THREE.CatmullRomCurve3(pts,false,'centripetal'),Lc=C.getLength(),M=Math.max(8,Math.ceil(Lc/.2)+1),P=[],T=[];
  for(let k=0;k<M;k++)P.push(C.getPointAt(k/(M-1)));
  for(let k=0;k<M;k++){const a=P[Math.max(0,k-1)],b=P[Math.min(M-1,k+1)];T.push(b.clone().sub(a).normalize())}
  const N=[],B=[];let n=n0.clone();n.addScaledVector(T[0],-n.dot(T[0])).normalize();
  for(let k=0;k<M;k++){n=n.clone().addScaledVector(T[k],-n.dot(T[k])).normalize();N.push(n);B.push(new THREE.Vector3().crossVectors(T[k],n).normalize())}
  const at=(s)=>{const u=clamp(s/Lc,0,1)*(M-1),i=Math.min(M-2,Math.floor(u)),f=u-i,p=P[i].clone().lerp(P[i+1],f),t=T[i].clone().lerp(T[i+1],f).normalize(),
    nn=N[i].clone().lerp(N[i+1],f),bb=B[i].clone().lerp(B[i+1],f);nn.addScaledVector(t,-nn.dot(t)).normalize();bb.crossVectors(t,nn).normalize();return {p,t,n:nn,b:bb}};
  return {C,L:Lc,at}}

// Sammler für alle Röhren eines Gehörns
function sammler(){return {pos:[],nor:[],col:[],uv:[],end:[],idx:[],seams:[]}}
function fertig(S){const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(S.pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(S.col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(S.uv,2));
  g.setAttribute('bastEnde',new THREE.Float32BufferAttribute(S.end,1));g.setIndex(S.pos.length/3>65000?new THREE.Uint32BufferAttribute(S.idx,1):new THREE.Uint16BufferAttribute(S.idx,1));g.computeVertexNormals();
  const nr=g.attributes.normal;
  for(const [a,b] of S.seams){const x=nr.getX(a)+nr.getX(b),y=nr.getY(a)+nr.getY(b),z=nr.getZ(a)+nr.getZ(b),l=Math.hypot(x,y,z)||1;nr.setXYZ(a,x/l,y/l,z/l);nr.setXYZ(b,x/l,y/l,z/l)}
  for(const [i,t] of S.apex||[])nr.setXYZ(i,t.x,t.y,t.z);
  g.computeBoundingSphere();return g}

// Röhre entlang eines Pfads von s = 0 bis Lg (gewachsene Länge).
// o: rad(s) Radius, rs Umfangsstufen, step Ringabstand, ende 'spitz'|'kolben', spitzL Länge der Spitze, bump(s,a,p) Faktor, farbe(s,d,bump) [r,g,b], tipZone, uvQ, vorn (Anfangsdeckel)
function roehre(S,PF,Lg,o){if(Lg<.03)return;const RS=o.rs||18,R1=RS+1,st=o.step||.45,ss=[0];const tz=Math.min(o.tipZone||2.6,Lg*.7);
  for(let s=st;s<Lg-tz-1e-6;s+=st)ss.push(s);const nT=Math.max(8,Math.round(tz/.1)+4);for(let i=0;i<=nT;i++){const s=Lg-tz*Math.pow(1-i/nT,1.5);if(s>ss[ss.length-1]+1e-6)ss.push(s)}
  const base=S.pos.length/3,rows=ss.length,kolben=o.ende==='kolben';
  const rEnd=o.rad(Lg)*(kolben?(o.kolbenK||1.18):1);
  for(let i=0;i<rows;i++){const s=ss[i],f=PF.at(s),d=Lg-s;let r=o.rad(s);
    if(kolben){const cap=Math.max(rEnd,.12),sw=1+((o.kolbenK||1.18)-1)*sstep(cap*7,cap*1.2,d);r*=sw;if(d<cap){const w=1-d/cap;r=rEnd*Math.sqrt(Math.max(0,1-w*w))}}
    else{const tl=Math.min(o.spitzL||3,Lg*.9);if(d<tl)r*=Math.pow(Math.max(0,d/tl),.85)}
    for(let j=0;j<=RS;j++){const a=(j%RS)/RS*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),k=o.bump?o.bump(s,a,f.p,d):1,rr=r*k;
      S.pos.push(f.p.x+(f.n.x*ca+f.b.x*sa)*rr,f.p.y+(f.n.y*ca+f.b.y*sa)*rr,f.p.z+(f.n.z*ca+f.b.z*sa)*rr);
      const c=o.farbe?o.farbe(s,d,k-1):[.5,.4,.3];S.col.push(c[0],c[1],c[2]);S.uv.push(j/RS*2,s*(o.uvQ||.2));S.end.push(o.bastEnde?o.bastEnde(d):0)}}
  for(let i=0;i<rows-1;i++)for(let j=0;j<RS;j++){const a=base+i*R1+j,b=a+1,c=a+R1,e=c+1;S.idx.push(a,b,c,b,e,c)}
  for(let i=0;i<rows;i++)S.seams.push([base+i*R1,base+i*R1+RS]);
  // Spitze: letzter Ring liegt auf einem Punkt (Radius 0) → Normale = Richtung der Spitze
  const fe=PF.at(Lg);S.apex=S.apex||[];for(let j=0;j<=RS;j++)S.apex.push([base+(rows-1)*R1+j,fe.t])
  // Anfangsdeckel (liegt im Kopf bzw. in der Stange)
  const cb=S.pos.length/3,f0=PF.at(0);S.pos.push(f0.p.x,f0.p.y,f0.p.z);S.col.push(.3,.22,.15);S.uv.push(0,0);S.end.push(0);for(let j=0;j<RS;j++)S.idx.push(base+j,cb,base+j+1)}

// Plan: Wachstum g → Anteil je Teil (Stange zuerst, Sprossen erst nach der Stange, Gabel zuletzt)
const G_STANGE=.66,EASE=x=>{x=clamp(x,0,1);return 1-Math.pow(1-x,1.7)};
function plan(m,g){const beam=EASE(g/G_STANGE),inv=f=>{let lo=0,hi=1;for(let i=0;i<24;i++){const mid=(lo+hi)/2;if(EASE(mid)<f)lo=mid;else hi=mid}return hi*G_STANGE};
  const st=(t0,len)=>clamp((g-t0)/len,0,1),ease2=x=>x*x*(3-2*x);
  const vs=inv(clamp(m.vh+.06,0,1)),hs=inv(clamp(m.hh+.06,0,1));
  return {beam,vorder:ease2(st(vs,.9-vs)),hinter:ease2(st(hs,.94-hs)),gabel:ease2(st(.84,.16))}}

// Farben: dunkler Fuß, Perlen heller, Spitzen elfenbeinfarben
function farbeFn(m){const D=hex(m.col>=3?0x66492f:0x7a5a3c),M=hex(m.col>=3?0xaa8760:0xc9a676),IV=IVORY;
  return (rel,d,bumpV,spitzCm)=>{let c=mixc(D,M,clamp(.3+rel*.2+bumpV*1.6+m.col*.07,0,1));if(d<spitzCm)c=mixc(c,IV,sstep(spitzCm,spitzCm*.1,d)*.9);return c}}

// Gehörn eines Bocks (T = Ergebnis von bock()). Gibt Objekt mit bauen(g, bast) → Geometrie zurück.
function gehoern(T){const m=T.m,g=erbe(T.seed),farbe=farbeFn(m),sunk=.55,pfade=[],ns=g.ns,marken={rose:[],gabel:[]};
  // Stange je Seite aus dem Skelett des alten Sechsers: gleichmäßig auf Länge gebracht (σ), bei sehr kurzen Stangen (Spießer) oben gekappt.
  const sig=m.sig,rho=m.rho,xs=m.xs,lin=(c,t)=>{let i=1;while(i<c.length-1&&c[i]<t)i++;return [i-1,clamp((t-c[i-1])/Math.max(1e-6,c[i]-c[i-1]),0,1)]};
  const polyAt=(pts,cu,t)=>{const [i,u]=lin(cu,t),p=pts[i],q=pts[i+1];return [lerp(p[0],q[0],u),lerp(p[1],q[1],u),lerp(p[2],q[2],u),lerp(p[3],q[3],u)]};
  for(let si=0;si<2;si++){const s=si?1:-1,K=si?SKW.R:SKW.L,L=Math.min(m.L[si],sig*K.L),b0=K.beam[0];
    // Stützpunkte (cm): x mit Erbanlage xs gedehnt, alles mit σ um den Fuß skaliert; bei Kappung (Spießer) bis Bogenlänge L (alte Länge L/σ)
    const cut=Math.min(K.L,L/sig),pts=[];for(let i=0;i<K.beam.length&&K.cb[i]<cut-1e-6;i++)pts.push(K.beam[i]);pts.push(polyAt(K.beam,K.cb,cut));
    const bx=b0[0]*xs,P3=pts.map(q=>V3(bx+(q[0]*xs-bx)*sig,b0[1]+(q[1]-b0[1])*sig,b0[2]+(q[2]-b0[2])*sig));
    const cs=[0];for(let i=1;i<P3.length;i++)cs.push(cs[i-1]+P3[i].distanceTo(P3[i-1]));
    const d0=P3[1].clone().sub(P3[0]).normalize(),ext=P3[0].clone().add(V3(-d0.x*.5/Math.max(.3,d0.y),-1,0).multiplyScalar(sunk));   // Fuß im Kopf: fast senkrecht nach unten, kein Vorstehen an der Stirn
    const PF=pfad([ext,...P3],V3(0,0,1));let off;{let lo=0,hi=PF.L;for(let it=0;it<30;it++){const mid=(lo+hi)/2;if(PF.at(mid).p.y<0)lo=mid;else hi=mid}off=hi}
    const Lvis=PF.L-off,rad=sv=>{const t=clamp(sv/Lvis,0,1)*cs[cs.length-1],[i,u]=lin(cs,t);return lerp(pts[i][3],pts[Math.min(i+1,pts.length-1)][3],u)*rho};
    const fp=PF.at(off);pfade.push({s,L,PF,off,Lvis,b:V3(fp.p.x,0,fp.p.z),ax:fp.t.clone(),K,P3,cs,rad,sig,pts})}
  const stangeR=(P,sv)=>P.rad(Math.max(0,sv));
  // Querschnitt der Stange (Perlen: oben schwach, unten stark; Bast glättet)
  const perlA=(rel)=>m.perl*(.3+.95*(1-sstep(.04,.8,rel)));
  const bumpFn=(P,velvet,sd)=>(s,a,p,d)=>{const rel=clamp((s-P.off)/P.Lvis,0,1);if(rel<=0&&s<P.off*.5)return 1;const n=noise3(Math.cos(a)*3.4+sd,Math.sin(a)*3.4,s*1.5,ns+sd),n2=noise3(Math.cos(a)*7+sd,Math.sin(a)*7,s*3.2,ns+7);
    const A=perlA(rel)*(velvet?.22:1)*.4,v=.3*Math.max(-.25,(n-.45))+.6*(n2-.5);return 1+.8*A*v*(1+.4*(1-rel))};
  const cache=new Map();
  function bauen(gw,bast){gw=clamp(Math.round(gw*100)/100,0,1);const key=gw+(bast?'b':'g');if(cache.has(key))return cache.get(key);
    const S=sammler(),pl=plan(m,gw),vel=bast?1.14:1,gesamt=bast?gw<1:false;
    for(let si=0;si<2;si++){const P=pfade[si],s=P.s,bumpB=bumpFn(P,bast,si*3);
      const radB=sv=>stangeR(P,sv,0)*vel,spitz=Math.min(3.2,P.Lvis*.22);
      // Stange
      const Lg=P.off+P.Lvis*pl.beam;
      if(!(typeof window!=='undefined'&&window.RBS_NOBEAM))roehre(S,P.PF,Lg,{rad:ss=>radB(ss-P.off),rs:20,step:.42,ende:bast?'kolben':'spitz',spitzL:spitz,tipZone:Math.max(2.4,spitz),bump:bumpB,kolbenK:1.12,
        farbe:(ss,d,bv)=>farbe(clamp((ss-P.off)/P.Lvis,0,1),d,bv,2.4),uvQ:.2,bastEnde:bast?(d=>sstep(2.6,.2,d)):null});
      // Sprossen: wachsen unter flachem Winkel aus der Stange (erst fast parallel, dann nach vorn/hinten abgespreizt) → langer, weicher Übergang
      const abzweig=(ft,len,fr,out,wi,rf,sd,rt0,rs,kolbenK)=>{if(len<=0||fr<=.0005)return null;const at=ft.at,T=at.t,o=out.clone().addScaledVector(T,-out.dot(T)).normalize(),UPV=V3(0,1,0),
          rb=ft.rb,r0=Math.min(rb*rf,rb*.5),dir=a=>T.clone().multiplyScalar(Math.cos(a)).addScaledVector(o,Math.sin(a)),d0=dir(wi[0]),dm=dir(wi[1]),d1=dir(wi[2]);
        const p0=at.p.clone().addScaledVector(d0,-r0*.5),pa=at.p.clone().addScaledVector(d0,len*.22),pb=at.p.clone().addScaledVector(d0,len*.2).addScaledVector(dm,len*.4),
          p3=at.p.clone().addScaledVector(d1,len*.92).addScaledVector(UPV,len*.1);
        const TP=pfad([p0,at.p.clone().addScaledVector(d0,r0*.3),pa,pb,p3],at.n),off2=Math.max(0,TP.L-len),rt=rt0;
        const rad=q=>{const sv2=q-off2,u=clamp(sv2/Math.max(.1,TP.L-off2),0,1),base=lerp(r0,rt,Math.pow(u,.9));return base*(1+.3*Math.exp(-Math.max(0,sv2)/(r0*1.8)))};
        roehre(S,TP,off2+len*fr,{rad,rs:rs||14,step:.3,ende:bast?'kolben':'spitz',spitzL:Math.min(2.6,len*.7),tipZone:Math.min(2.4,len*.6),kolbenK:kolbenK||1.18,
          bump:(ss,a)=>{const sv2=ss-off2,n=noise3(Math.cos(a)*2.2+sd,Math.sin(a)*2.2,ss*.9,ns+sd),A=m.perl*(.3+.6*(1-sstep(0,.7,sv2/len)))*(bast?.22:1)*sstep(.4,2.2,sv2);return 1+.8*A*Math.max(-.25,n-.45)},
          farbe:(ss,dd,bv)=>farbe(.1+.3*clamp((ss-off2)/len,0,1),dd,bv,2),uvQ:.2,bastEnde:bast?(dd=>sstep(2.2,.1,dd)):null});
        return {TP,off2,len,rb:rad(off2+len*.5)}};
      // Sprossen aus dem Skelett des alten Sechsers: Ansatz an der Stange, Verlauf und Dicke wie am Modell, nur in der Länge angepasst (len)
      const skAst=(key,len,fr,sd)=>{if(len<=0||fr<=.0005)return null;const K=P.K,tp=K[key],cu=key==='front'?K.cf:K.cr,at0=key==='front'?K.fAt:K.rAt,kap=clamp(len/cu[cu.length-1],.3,1.8),
          sv=clamp(at0*K.L*P.sig,0,P.Lvis*.97),att=P.PF.at(P.off+sv),q0=tp[0],pts=tp.map(q=>V3(att.p.x+(q[0]-q0[0])*kap,att.p.y+(q[1]-q0[1])*kap,att.p.z+(q[2]-q0[2])*kap)),
          TP=pfad(pts,att.n),Lt=TP.L,rf=q=>{const t=clamp(q/Lt,0,1)*cu[cu.length-1];let i=1;while(i<cu.length-1&&cu[i]<t)i++;const u=clamp((t-cu[i-1])/Math.max(1e-6,cu[i]-cu[i-1]),0,1);return lerp(tp[i-1][3],tp[i][3],u)*m.rho*vel};
        roehre(S,TP,Lt*fr,{rad:rf,rs:14,step:.3,ende:bast?'kolben':'spitz',spitzL:Math.min(2.6,Lt*.5),tipZone:Math.min(2.4,Lt*.5),kolbenK:1.18,
          bump:(ss,a)=>{const n=noise3(Math.cos(a)*2.2+sd,Math.sin(a)*2.2,ss*.9,ns+sd),A=m.perl*(.3+.6*(1-sstep(0,.7,ss/Lt)))*(bast?.22:1)*sstep(.4,2.2,ss);return 1+.8*A*Math.max(-.25,n-.45)},
          farbe:(ss,dd,bv)=>farbe(.1+.3*clamp(ss/Lt,0,1),dd,bv,2),uvQ:.2,bastEnde:bast?(dd=>sstep(2.2,.1,dd)):null});
        return {TP,off2:0,len:Lt,rb:rf(Lt*.5)}};
      const frame=(t)=>{const sv=t*P.Lvis;return {at:P.PF.at(P.off+sv),rb:stangeR(P,sv,0)*vel}};
      marken.rose[si]=V3(P.b.x,.3,P.b.z);let vt=null;
      if(m.vs[si]>0)vt=skAst('front',m.vs[si],pl.vorder,11+si);
      if(m.hs[si]>0)skAst('rear',m.hs[si],pl.hinter,23+si);
      // Gabel: die Vorderspross teilt sich oben noch einmal (zweites Ende)
      if(m.fk[si]>0&&pl.gabel>.0005&&vt){const u0=vt.off2+vt.len*m.forkT,at=vt.TP.at(u0),rb=lerp(vt.rb*1.1,.2*vel,m.forkT);
        marken.gabel[si]=at.p.clone();abzweig({at,rb},m.fk[si],pl.gabel,V3(s*.35,1,-.05),[.35,.65,.98],.5,31+si,.17*vel,12,1.2)}
      // Rose
      rose(S,P,m,ns+si*5,farbe,bast)}
    const geo=fertig(S);if(cache.size>40)cache.clear();cache.set(key,geo);return geo}
  return {T,m,bauen,pfade,sunk,marken,sockel:pfade.map(P=>({b:P.b.clone(),ax:P.ax.clone(),r:m.roseR}))}}

// Rose: gezackter, dicker Kranz am Rosenstock (geschlossener Ring mit unruhigem Querschnitt) + kleine Perlen am Rand
function rose(S,P,m,sd,farbe,bast){const N=44,pts=[],R0=m.roseR,b=P.b,s=P.s,v0=S.pos.length;
  for(let k=0;k<N;k++){const a=k/N*Math.PI*2,n1=noise3(Math.cos(a)*1.7+sd,Math.sin(a)*1.7,sd*.3,sd),n2=noise3(Math.cos(a)*3.1+sd,Math.sin(a)*3.1,5.5,sd+3),R=R0*(1+.2*(n1-.5)*2)+.25*m.roseT*(n2-.5),y=.3-m.roseT*.5*Math.max(0,n2-.5)*1.4-.15*Math.abs(Math.sin(a*3+sd));
    pts.push(V3(b.x+Math.cos(a)*R,y,b.z+Math.sin(a)*R))}
  const C=new THREE.CatmullRomCurve3(pts,true,'centripetal'),Lc=C.getLength(),M=N*3,RS=12,R1=RS+1,base=S.pos.length/3,rows=M+1;let nrm=V3(0,1,0);
  const P0=[],T0=[];for(let i=0;i<=M;i++){P0.push(C.getPointAt((i%M)/M));}
  for(let i=0;i<=M;i++){const a=P0[(i+M-1)%M],c=P0[(i+1)%M];T0.push(c.clone().sub(a).normalize())}
  for(let i=0;i<=M;i++){const p=P0[i],t=T0[i],ang=Math.atan2(p.z-b.z,p.x-b.x),out=V3(Math.cos(ang),0,Math.sin(ang)),n=out.addScaledVector(t,-out.dot(t)).normalize(),bb=new THREE.Vector3().crossVectors(t,n).normalize();
    const nz=noise3(Math.cos(ang)*2.4+sd,Math.sin(ang)*2.4,2,sd+9),nz2=noise3(Math.cos(ang)*6+sd,Math.sin(ang)*6,4,sd+1);
    const rt=m.roseT*(1.05+.55*(nz-.5)*2)*(bast?1.1:1);
    for(let j=0;j<=RS;j++){const a=(j%RS)/RS*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),pe=1+.5*Math.max(0,nz2-.42)*(.6+.4*ca),rr=rt*pe*(sa>0?1:1.1);
      // Querschnitt gestreckt nach außen/unten (Rose „hängt“ ab)
      S.pos.push(p.x+(n.x*ca*1.25+bb.x*sa*.9)*rr,p.y+(n.y*ca*1.25+bb.y*sa*.9)*rr-(ca>0?.12*rr:0),p.z+(n.z*ca*1.25+bb.z*sa*.9)*rr);
      const c=farbe(.05,5,(pe-1)*1.2,0);S.col.push(c[0]*.95,c[1]*.95,c[2]*.95);S.uv.push(j/RS*2,i/M*Lc*.2);S.end.push(0)}}
  for(let i=0;i<rows-1;i++)for(let j=0;j<RS;j++){const a=base+i*R1+j,bq=a+1,c=a+R1,e=c+1;S.idx.push(a,bq,c,bq,e,c)}
  for(let i=0;i<rows;i++)S.seams.push([base+i*R1,base+i*R1+RS]);
  // Naht des geschlossenen Rings
  for(let j=0;j<=RS;j++)S.seams.push([base+j,base+M*R1+j]);
  // Perlen am Rand: kurze runde Zapfen nach außen/unten
  const nz=10+Math.round(m.q*4);let z=sd*977+13;const rnd=()=>{z=(z*1664525+1013904223)>>>0;return z/4294967296};
  for(let k=0;k<nz;k++){const a=(k+rnd()*.7)/nz*Math.PI*2,R=R0*(1.0+.1*rnd())+m.roseT*.55,p=V3(b.x+Math.cos(a)*R,.05-m.roseT*.2,b.z+Math.sin(a)*R),out=V3(Math.cos(a),-.2,Math.sin(a)).normalize(),len=.3+.38*rnd()*(.6+m.q),r=m.roseT*(.5+.35*rnd());
    const pts2=[p.clone().addScaledVector(out,-r*1.2),p.clone(),p.clone().addScaledVector(out,len*.6),p.clone().addScaledVector(out,len)],PF=pfad(pts2,V3(0,1,0)),off=PF.L-len;
    roehre(S,PF,PF.L,{rad:q=>lerp(r*1.05,r*.45,sstep(off,PF.L,q)),rs:9,step:.2,ende:'kolben',tipZone:.5,kolbenK:1.05,farbe:(q,d)=>farbe(.05,5+d*3,.25,0),uvQ:.3})}
  // Rose senkrecht zur Stangenachse kippen (sitzt so plan auf der schrägen Kopfhaut): Drehung um den Fuß b, von Senkrechte (0,1,0) auf die Achse
  {const q=new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),P.ax),p=new THREE.Vector3();for(let i=v0;i<S.pos.length;i+=3){p.set(S.pos[i]-b.x,S.pos[i+1],S.pos[i+2]-b.z).applyQuaternion(q);S.pos[i]=b.x+p.x;S.pos[i+1]=p.y;S.pos[i+2]=b.z+p.z}}}

// ---------------------------------------------------------------------------------------------------------------------
// Material: Rotwild-Geweihtextur (models/trophaeen/hirsch_geweih.jpg) – Ausschnitt mit Rinde, gespiegelt gekachelt, an den Röhren entlang
// (U = um die Röhre, V = entlang). Dazu Vertexfarbe (dunkler Fuß, hellere Perlen, Spitzen elfenbeinfarben).
let TEX=null,LOADP=null,MAT=null;
function laden(){if(LOADP)return LOADP;LOADP=new Promise(res=>{new THREE.TextureLoader().load('models/trophaeen/hirsch_geweih.jpg',t=>{t.flipY=false;t.encoding=THREE.LinearEncoding;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=4;TEX=t;res(true)},undefined,()=>res(false))});return LOADP}
function material(){if(MAT)return MAT;const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:0});
  m.onBeforeCompile=sh=>{sh.uniforms.tRinde={value:TEX};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vRU;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRU=uv;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D tRinde;varying vec2 vRU;
vec2 rect(vec2 p){vec2 f=abs(fract(p*.5)*2.-1.);return vec2(.4715,.4785)+f*vec2(.0535,.156);}
float rin(vec2 p){vec3 c=texture2D(tRinde,rect(p)).rgb;return dot(c,vec3(.33,.45,.22));}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
{float d=rin(vRU);diffuseColor.rgb*=clamp(.62+(d-.36)*2.4,.5,1.5);}`)};
  m.customProgramCacheKey=()=>'rbsRinde';MAT=m;return m}

// ---------------------------------------------------------------------------------------------------------------------
const API={Z0:SK_Z0,laden,material,gehoern,masse,cic,bock,MED,STUFEN,P_ACHTER,P_VORDER,ALTER_E,T_GABLER,T_SECHSER,RUECK,erbe,stufe,staerkeVon,rng,clamp,lerp,sstep,r1};
if(typeof module!=='undefined')module.exports=API;
return API;
})();
