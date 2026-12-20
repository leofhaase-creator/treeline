'use strict';
// ===================== Fester Wildbestand (Jahreszeiten 12/2026) =====================
// Jedes Stück ist ein eigenes Tier: id, Art, Geschlecht, Geburtsmonat (fortlaufend, JL.abs), Stärke 0–99, Muttertier (id), Geweih-Seed, Zahl der Jungtiere.
// Die Wildgruppen auf der Insel werden aus diesem Bestand gezogen (dieselben Stücke kommen wieder), erlegte Stücke verschwinden.
// Monatswechsel: Altern (Klassen aus dem Alter: am 1. April wird aus dem Kalb ein Schmaltier …), Setzzeit, natürliche Verluste, Zuwachs mit Obergrenze.
// mm: zusätzliche Sterblichkeit männlicher Stücke ab 2 Jahren je Monat (Jagd, Kämpfe, Brunft) → die meisten Hirsche sind jung · wm: Altersabfall der Männchen im Startbestand (Faktor je Jahr)
// Spielstand (SAVE_V 10): wild = {n: nächste id, l: [[id, code, geburt, staerke, mutter, seed, jungtiere, letzterWurf], …]}
//   code: 0/1 Rotwild m/w, 2/3 Damwild, 4/5 Rehwild, 6/7 Schwarzwild, 8/9 Fuchs. wild = null → neuer Startbestand.
// Sterne (Fernglas, Sterne-Update 12/2026): nur männliches Rot-/Dam-/Rehwild ab einem Jahr. 1–5 ganze Sterne = geschätztes Potenzial. Die Schätzung mischt die echte Stärke (x.s) mit dem,
//   was man am Geweih (stufe) im Verhältnis zum Alter sieht; je jünger das Stück, desto weniger genau. Die Abweichung ist je Stück und Geweih-Jahr fest (Seed), im nächsten Jahr eine andere.
// Hege (Sterne-Update): Jungtiere von Rot-, Dam- und Rehwild erben ihre Stärke zu 50 % von der Mutter und zu 50 % von einem der überlebenden Männchen (ab 2 Jahren) plus Zufall.
// Benannte Stücke (Test, marken.js): WB.setSchutz(fn) – ein geschütztes Stück stirbt nie an den normalen Verlusten, nur an Altersschwäche mit max + 4 Jahren (BENANNT_PLUS);
//   WB.einfuegen(zeile) legt ein Stück wieder in den Bestand (nach Laden/Neubefüllen); WB.beiTod(fn) meldet den Tod an Altersschwäche.
// Neuer globaler Name: WB.
const WB=(()=>{
const ART={ // start: Startbestand · K: Obergrenze (Lebensraum) · alt: ab hier steigt die Sterblichkeit · max: Höchstalter (Jahre) · setz: Setzmonate (1–12)
  r:{n:'Rotwild',start:40,K:70,alt:13,max:18,setz:[6],jung:1,fy:.22,f1:.14,wf:.6,mm:.014,wm:.74},
  d:{n:'Damwild',start:40,K:70,alt:12,max:16,setz:[6],jung:1,fy:.24,f1:.15,wf:.6,mm:.014,wm:.74},
  h:{n:'Rehwild',start:50,K:90,alt:9,max:13,setz:[5],jung:2,fy:.28,f1:.16,wf:.6},
  s:{n:'Schwarzwild',start:84,K:154,alt:8,max:12,setz:[3,4],jung:6,fy:.42,f1:.24,wf:.65},
  f:{n:'Fuchs',start:10,K:20,alt:6,max:9,setz:[4],jung:5,fy:.3,f1:0,wf:.5}};
const ARTEN=Object.keys(ART),CODE=['r','r','d','d','h','h','s','s','f','f'];
const S={n:1,l:[],byId:new Map(),q:null,schutz:null,tod:null};
const BENANNT_PLUS=4;   // Jahre über dem üblichen Höchstalter (ART.max), ab denen auch ein benanntes Stück stirbt
const NACH=[];          // wird nach jedem Neubefüllen und Laden aufgerufen (marken.js legt die benannten Stücke wieder hinein)
const now=()=>typeof JL!=='undefined'?JL.abs():20;
const rnd=Math.random,ri=(a,b)=>a+Math.floor(rnd()*(b-a+1)),pick=L=>L[Math.floor(rnd()*L.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// ---------- Stück ----------
function neu(a,w,b,s,m){const x={id:S.n++,a,w:w?1:0,b,s:clamp(Math.round(s),1,99),m:m||0,seed:1+Math.floor(rnd()*999998),p:0,lw:-999};S.l.push(x);S.byId.set(x.id,x);return x}
const alterM=(x,t)=>(t==null?now():t)-x.b;
// Lebensjahre im Sinne der Klassen: gezählt wird jeder 1. April, an dem das Stück mindestens 7 Monate alt ist
function jg(x,t){t=t==null?now():t;const bm=((x.b%12)+12)%12;let d=(3-bm+12)%12;if(d===0)d=12;let A=x.b+d;if(d<7)A+=12;return t>=A?Math.floor((t-A)/12)+1:0}
// Wildart-Schlüssel (KINDS) aus Art, Geschlecht, Alter, Jungtieren
function kk(x,t){const j=jg(x,t);
  switch(x.a){
    case 'r':return j===0?'kalb':x.w?(x.p>0?'alttier':'schmaltier'):'hirsch';
    case 'd':return j===0?'damkalb':x.w?(x.p>0?'damtier':'damschmaltier'):'damhirsch';
    case 'h':return j===0?'kitz':x.w?(x.p>0?'ricke':'schmalreh'):'rehbock';
    case 's':return j===0?'frischling':j===1&&!(x.w&&x.p>0)?'ueberl':x.w?'bache':'keiler';
    default:return 'fuchs'}}
const jahreS=x=>alterM(x)/12;
// Stärke männlicher Stücke: Hirsch-Stufe (0 Spießer … 6 Sechzehnender), Damhirsch-Stufe (0 Spießer … 6 kapitaler Schaufler)
// Höhepunkt etwa mit 10–12 Jahren, danach leicht zurück. Seed gibt eine kleine feste Abweichung (dasselbe Stück bleibt eher stark oder schwach).
// Gerechnet wird mit dem Alter zu Beginn des Geweih-Jahres (Rotwild April, Damwild Juni, Rehwild Januar): ein Geweih je Jahr, stärker erst mit dem nächsten.
function stufeK(s,y,j,h){const mx=3.6+2.6*s/100;let g=mx*(1-Math.exp(-(y-1)/4));if(y>12)g-=(y-12)*.45;return clamp(Math.round(g+h*.5),j===2?1:0,6)}
function stufe(x,t){t=t==null?now():t;const mo=((t%12)+12)%12+1,ref={r:4,d:6,h:1}[x.a]||4;t-=(mo-ref+12)%12;
  const j=jg(x,t);if(j<=1)return 0;const y=alterM(x,t)/12,h=((x.seed*2654435761)>>>0)/4294967296-.5;
  return stufeK(x.s,y,j,h)}
// Gewichtsanteil (0–1) für KINDS.kg: Stärke + Alter, Jungtiere wachsen über das Jahr
function kgAnteil(x,t){const m=alterM(x,t),s=x.s/100,j=jg(x,t);
  if(j===0)return clamp((m/10)*(.55+.45*s),.03,1);const y=m/12,top={r:9,d:8,h:5,s:6,f:3}[x.a];
  return clamp(.15+.5*s+.35*Math.min(1,(y-1)/(top-1))-(y>top+4?(y-top-4)*.04:0),.05,1)}
// Altersklasse wie bisher (jung/mittel/alt) – zählt z. B. für die Hirsch-Freigabe (Klasse II = mittel geschont)
function klasse(x,t){const j=jg(x,t),y=alterM(x,t)/12;if(j===0||j===1)return 'jung';
  const g={r:[5,10],d:[4,8],h:[3,6],s:[3,6],f:[2,5]}[x.a];return y<g[0]?'jung':y<g[1]?'mittel':'alt'}
function alterText(x,t){const m=alterM(x,t);return m<12?m+(m===1?' Monat':' Monate'):Math.floor(m/12)+(m<24?' Jahr':' Jahre')}

// ---------- Sterne: geschätztes Potenzial männlicher Hirsche und Rehböcke ----------
// 15 Stärkepunkte = 1 Stern, 50 = 3 Sterne (so verteilen sich die Stücke etwa 10 / 25 / 30 / 25 / 10 % auf 1–5 Sterne)
const sternWahr=x=>3+(x.s-50)/15;
// Zufall 0–1 aus Seed und Geweih-Jahr (dasselbe Stück im selben Geweih-Jahr immer gleich)
const zuf=(a,b,k)=>{let h=(Math.imul(a>>>0,2654435761)^Math.imul((b|0)+k*7919,40503))>>>0;h=Math.imul(h^(h>>>15),2246822519)>>>0;h=Math.imul(h^(h>>>13),3266489917)>>>0;return ((h^(h>>>16))>>>0)/4294967296};
const sternKK=k=>k==='hirsch'||k==='damhirsch'||k==='rehbock';
// Erwartete Geweih-Stufe eines durchschnittlichen Stücks in diesem Alter (gemittelt über die Stärkeverteilung und den Seed-Anteil) – daran misst man „Geweih im Verhältnis zum Alter“
const STU_ERW=new Map();
function stufeErw(y,j){const k=Math.round(y*4)+'|'+(j===2?1:0);let v=STU_ERW.get(k);if(v!=null)return v;v=0;
  const W=[[8,.02],[22,.09],[36,.23],[50,.32],[64,.23],[78,.09],[92,.02]];for(const [s,w] of W)for(const h of [-.5,-.25,0,.25,.5])v+=w*stufeK(s,y,j,h)/5;STU_ERW.set(k,v);return v}
function sterne(x,t){t=t==null?now():t;if(!sternKK(kk(x,t)))return 0;
  const mo=((t%12)+12)%12+1,ref={r:4,d:6,h:1}[x.a]||4,tg=t-(mo-ref+12)%12,y=Math.max(1,alterM(x,tg)/12),j=jg(x,tg),
    c=clamp(.3+.7*(y-1)/8,0,1),                                           // Vertrauen in die echte Stärke: Jährling 30 %, ab 9 Jahren 100 %
    ea=3+clamp(stufe(x,t)-stufeErw(y,j),-1.2,1.2)*1.5,                    // Eindruck vom Geweih im Verhältnis zum Alter (grob: höchstens ±1,8 Sterne)
    n=zuf(x.seed,tg,1)+zuf(x.seed,tg,2)-1;                                // Abweichung −1…+1 (dreieckig), fest je Stück und Geweih-Jahr
  return clamp(Math.round(c*clamp(sternWahr(x),.5,5.5)+(1-c)*ea+n*2*(1-c)),1,5)}

// ---------- Startbestand: gemischte Altersstruktur, Jungtiere mit Muttertier ----------
function startArt(a,N,t){const A=ART[a],setz=A.setz,yb=()=>{const mo=pick(setz);let b=Math.floor(t/12)*12+mo-1;if(b>t)b-=12;return b}; // letzter Setzmonat
  const ny=Math.round(N*A.fy),n1=Math.round(N*A.f1),na=N-ny-n1,ad=[];
  // Alte Stücke: Alter 2 … max, nach oben seltener
  const W=[];for(let y=2;y<=A.max-1;y++)W.push(Math.pow(.84,y-2));const ws=W.reduce((p,q)=>p+q,0);
  const ageY=()=>{let r=rnd()*ws;for(let i=0;i<W.length;i++){if((r-=W[i])<=0)return i+2}return 2};
  // Männchen (Rot-/Damwild): Alter fällt steiler ab – die meisten sind 1–4 Jahre, über 8 Jahre nur wenige
  const WM=[];if(A.wm){for(let y=2;y<=A.max-1;y++)WM.push(Math.pow(A.wm,y-2))}const wms=WM.reduce((p,q)=>p+q,0);
  const ageM=()=>{let r=rnd()*wms;for(let i=0;i<WM.length;i++){if((r-=WM[i])<=0)return i+2}return 2};
  const str=()=>50+(rnd()+rnd()+rnd()-1.5)*42;
  for(let i=0;i<na;i++){const w=rnd()<A.wf,y=!w&&A.wm?ageM():ageY(),x=neu(a,w,yb()-12*y,str());if(w&&y>=3&&rnd()<.85)x.p=ri(1,y-2);ad.push(x)}
  for(let i=0;i<n1;i++)neu(a,rnd()<.5,yb()-12,str());
  // Jungtiere: je Muttertier (erwachsen, weiblich) höchstens A.jung
  const mut=ad.filter(x=>x.w&&alterM(x,t)>=20);let k=0;
  for(let i=0;i<ny;i++){const fr=mut.filter(m=>(m._n||0)<A.jung);if(!fr.length)break;const m=pick(fr);
    if(!m._n){m._n=0;m.p++;m.lw=a==='s'&&rnd()<.15?t-ri(1,6):yb()}m._n++;neu(a,rnd()<.5,m.lw,m.s+(rnd()-.5)*30,m.id);k++}
  for(const m of mut)delete m._n;
  // Rest auffüllen (zu wenig Muttertiere): als Einjährige
  for(let i=k;i<ny;i++)neu(a,rnd()<.5,yb()-12,str())}
function start(){S.n=1;S.l=[];S.byId.clear();const t=now();for(const a of ARTEN)startArt(a,ART[a].start,t);nach()}
function nach(){for(const f of NACH)try{f()}catch(e){console.warn('Wildbestand: nach dem Füllen',e)}}

// ---------- Monatswechsel: altern (über das Datum), setzen, Verluste ----------
function anzahl(a){let n=0;for(const x of S.l)if(x.a===a)n++;return n}
// Hege: Stärke der Jungtiere = 50 % Mutter + 50 % ein überlebendes Männchen (ab 2 Jahren, Rot-/Dam-/Rehwild) + Zufall (hält die Streuung). Ohne Männchen: wie bisher Mutter ± 15.
const HEGE_V=.5,HEGE_Z=51;
function vater(a,V,tot){if(!ART[a].mm&&a!=='h')return null;const L=(V[a]||(V[a]=S.l.filter(y=>y.a===a&&!y.w&&jg(y)>=2))).filter(y=>!tot.has(y.id));return L.length?pick(L):null}
function erbe(m,v){return v?(1-HEGE_V)*m.s+HEGE_V*v.s+(rnd()-.5)*HEGE_Z:m.s+(rnd()-.5)*30}
function monat(){const t=now(),mo=((t%12)+12)%12+1,dicht={},vaeter={};for(const a of ARTEN)dicht[a]=anzahl(a)/ART[a].K;
  const tot=new Set(),alte=[];
  for(const x of S.l){const A=ART[x.a],m=alterM(x,t),y=m/12,j=jg(x,t),d=dicht[x.a];
    let p=j===0?(m<1?.03:.018)*([12,1,2,3].includes(mo)?1.7:1):.006;
    if(y>A.alt)p=.03+(y-A.alt)*.012;if(y>=A.max)p=1;
    if(!x.w&&A.mm&&j>=2)p+=A.mm;
    p*=1+4*Math.max(0,d-.75);
    if(S.schutz&&S.schutz(x)){p=y>=A.max+BENANNT_PLUS?1:0;if(p&&S.tod)alte.push(x)}   // benanntes Stück: nur sehr, sehr alt
    if(rnd()<p)tot.add(x.id)}
  // Setzzeit: Rehwild Mai, Rot-/Damwild Juni, Frischlinge vor allem März–April (wenige übers Jahr), Füchse April
  for(const a of ARTEN){const A=ART[a],d=dicht[a],fd=clamp(1.3-d,.05,1);if(d>1.1)continue;
    const haupt=A.setz.includes(mo);if(!haupt&&a!=='s')continue;
    for(const x of S.l.slice()){if(x.a!==a||!x.w||tot.has(x.id))continue;const m=alterM(x,t);
      if(t-x.lw<(a==='s'?8:10))continue;
      let p,n=1;
      if(a==='r'){if(m<23)continue;p=.75}else if(a==='d'){if(m<23)continue;p=.8}
      else if(a==='h'){if(m<22)continue;p=.85;n=rnd()<.55?2:1}
      else if(a==='s'){if(m<17)continue;p=mo===3?.45:mo===4?.45:.025;n=ri(3,6)}
      else{if(m<10)continue;p=.7;n=ri(3,5)}
      if(rnd()>=p*fd)continue;x.p++;x.lw=t;const v=vater(a,vaeter,tot);for(let i=0;i<n;i++)neu(a,rnd()<.5,t,erbe(x,v),x.id)}}
  if(tot.size){S.l=S.l.filter(x=>!tot.has(x.id));for(const id of tot)S.byId.delete(id)}
  for(const x of alte)try{S.tod(x)}catch(e){console.warn('Wildbestand: Tod melden',e)}
  return tot.size}
function weg(id){const x=S.byId.get(id);if(!x)return false;S.byId.delete(id);const i=S.l.indexOf(x);if(i>=0)S.l.splice(i,1);return true}
// grober Bestand je Art (auf 5 gerundet) für die Anzeige
function grob(){return ARTEN.map(a=>{const n=anzahl(a);return {a,n:ART[a].n,genau:n,ca:n<10?n:Math.round(n/5)*5}})}

// ---------- Spielstand: kompakt als Zahlenreihen ----------
function packen(){return {n:S.n,l:S.l.map(x=>[x.id,ARTEN.indexOf(x.a)*2+x.w,x.b,x.s,x.m,x.seed,x.p,x.lw])}}
function laden(o){S.n=1;S.l=[];S.byId.clear();
  if(!o||!Array.isArray(o.l)){start();return false}
  for(const r of o.l){if(!Array.isArray(r)||r.length<6)continue;const c=r[1]|0;if(c<0||c>9||!isFinite(r[0])||!isFinite(r[2]))continue;
    const x={id:r[0]|0,a:CODE[c],w:c&1,b:r[2]|0,s:clamp(r[3]|0,1,99),m:r[4]|0,seed:(r[5]>>>0)||1,p:Math.max(0,r[6]|0),lw:isFinite(r[7])?r[7]|0:-999};
    if(S.byId.has(x.id))continue;S.l.push(x);S.byId.set(x.id,x)}
  S.n=Math.max(isFinite(o.n)?o.n|0:1,1+S.l.reduce((m,x)=>Math.max(m,x.id),0));
  if(!S.l.length){start();return true}
  nach();return true}
// Ein Stück (Zeile wie in packen, 8 Zahlen) wieder in den Bestand legen. Gibt es die id schon mit demselben seed, bleibt es. Ist die id für ein anderes Stück vergeben, bekommt es eine neue id.
function einfuegen(r){if(!Array.isArray(r)||r.length<6)return null;const c=r[1]|0;if(c<0||c>9||!isFinite(r[0])||!isFinite(r[2]))return null;const seed=(r[5]>>>0)||1,alt=S.byId.get(r[0]|0);if(alt&&alt.seed===seed)return alt;
  const x={id:r[0]|0,a:CODE[c],w:c&1,b:r[2]|0,s:clamp(r[3]|0,1,99),m:r[4]|0,seed,p:Math.max(0,r[6]|0),lw:isFinite(r[7])?r[7]|0:-999};if(alt||x.id<1)x.id=S.n;S.n=Math.max(S.n,x.id+1);S.l.push(x);S.byId.set(x.id,x);return x}
const zeileVon=x=>[x.id,ARTEN.indexOf(x.a)*2+x.w,x.b,x.s,x.m,x.seed,x.p,x.lw];

// ---------- Gruppen aus dem Bestand ----------
function imSpiel(){const s=new Set();if(typeof animals!=='undefined')for(const a of animals)if(a.wbI&&!a.removed&&a.state!=='down')s.add(a.wbI.id);return s}
function frei(a,f){const da=imSpiel(),t=now();return S.l.filter(x=>x.a===a&&!da.has(x.id)&&(x.a!=='f'||alterM(x,t)>=4)&&f(x,kk(x,t),jg(x,t)))}
function jungeVon(m,L){const t=now();return L.filter(x=>x.m===m.id&&jg(x,t)===0)}
const brunft=()=>{const mo=typeof JL!=='undefined'?JL.monat:9;return mo===9||mo===10};
function kahlwild(a,alt,schmal,maennl){const L=frei(a,()=>true),mus=L.filter(x=>kk(x)===alt);
  const out=[];const ms=mus.sort(()=>rnd()-.5).slice(0,ri(1,3));
  for(const m of ms){out.push(m,...jungeVon(m,L))}
  const ext=L.filter(x=>!out.includes(x)&&(kk(x)===schmal||(kk(x)===maennl&&jg(x)===1))).sort(()=>rnd()-.5).slice(0,ri(0,ms.length?3:4));out.push(...ext);
  if(brunft()&&out.length&&rnd()<.6){const h=L.filter(x=>kk(x)===maennl&&jg(x)>=3&&!out.includes(x));if(h.length)out.push(pick(h))}
  return out}
function maenner(a,maennl,n){const L=frei(a,(x,k,j)=>k===maennl&&j>=2);return L.sort(()=>rnd()-.5).slice(0,brunft()?1:ri(1,n))}
const BAU={
  rk:()=>kahlwild('r','alttier','schmaltier','hirsch'),rh:()=>maenner('r','hirsch',3),
  dk:()=>kahlwild('d','damtier','damschmaltier','damhirsch'),dh:()=>maenner('d','damhirsch',3),
  hf:()=>{const L=frei('h',()=>true),r=L.filter(x=>kk(x)==='ricke');if(!r.length){const s=L.filter(x=>kk(x)==='schmalreh');return s.length?[pick(s)]:[]}
    const m=pick(r),out=[m,...jungeVon(m,L)];const s=L.filter(x=>kk(x)==='schmalreh'&&x.m===m.id);if(s.length)out.push(s[0]);else if(rnd()<.3){const s2=L.filter(x=>kk(x)==='schmalreh');if(s2.length)out.push(pick(s2))}
    const mo=typeof JL!=='undefined'?JL.monat:9;if(rnd()<([7,8].includes(mo)?.5:.2)){const b=L.filter(x=>kk(x)==='rehbock');if(b.length)out.push(pick(b))}return out},
  hb:()=>{const L=frei('h',(x,k)=>k==='rehbock');return L.length?[pick(L)]:[]},
  sr:()=>{const L=frei('s',()=>true),b=L.filter(x=>kk(x)==='bache').sort(()=>rnd()-.5).slice(0,ri(1,2)),out=[];
    for(const m of b)out.push(m,...jungeVon(m,L));out.push(...L.filter(x=>kk(x)==='ueberl').sort(()=>rnd()-.5).slice(0,ri(b.length?0:2,4)));return out},
  sk:()=>{const L=frei('s',(x,k)=>k==='keiler');return L.length?[pick(L)]:[]},
  f:()=>{const L=frei('f',()=>true);return L.length?[pick(L)]:[]}};
const GT={hirsch:'rh',alttier:'rk',kalb:'rk',schmaltier:'rk',damhirsch:'dh',damtier:'dk',damkalb:'dk',damschmaltier:'dk',
  rehbock:'hb',ricke:'hf',kitz:'hf',schmalreh:'hf',bache:'sr',frischling:'sr',ueberl:'sr',keiler:'sk',fuchs:'f'};
function gruppe(liste){const gt=Array.isArray(liste)&&liste.length?GT[liste[0]]:null;if(!gt)return null;const I=BAU[gt]();if(!I.length)return null;
  // Damwild nur, wo die echten Modelle laufen (wie damwild_spiel.js)
  if(I[0].a==='d'&&!(typeof GLBA!=='undefined'&&GLBA.ready&&GLBA.useIn&&GLBA.useIn()))return null;
  const t=now(),L=I.map(x=>kk(x,t));L.wbI=I;return L}

return {ART,ARTEN,S,start,startArt,monat,weg,grob,packen,laden,kk,jg,stufe,sterne,sternWahr,kgAnteil,klasse,alterText,alterM,gruppe,imSpiel,
  get anzahl(){return S.l.length},stueck:id=>S.byId.get(id),
  setSchutz(f){S.schutz=typeof f==='function'?f:null},beiTod(f){S.tod=typeof f==='function'?f:null},nach:f=>{NACH.push(f)},einfuegen,zeileVon,BENANNT_PLUS,
  grenzeJahre:x=>ART[x.a].max+BENANNT_PLUS};
})();

// ===================== Einbau ins Spiel =====================
if(typeof pickGroup==='function'&&typeof document!=='undefined'){
const wbAn=()=>typeof tdOn==='function'&&tdOn()&&!(typeof STUT!=='undefined'&&STUT.on);
// Schwarzwild kommt etwa 40 % häufiger vor (mehr Rotten und Einzelstücke): Gruppen-Gewichte der Sauen × 1,4 (Bestand: start/K × 1,4 in ART)
if(typeof GROUPS!=='undefined'&&!GROUPS.sauMehr){GROUPS.sauMehr=1;for(const g of GROUPS)if(g.k==='bache'||g.k==='ueberl'||g.k==='keiler')g.w*=1.4}
// Gruppe: welche Art kommt, entscheidet wie bisher die Tageszeit (pickGroup); welche Stücke, entscheidet der Bestand
{const _pg=pickGroup;pickGroup=function(){if(!wbAn())return _pg.apply(this,arguments);
  for(let n=0;n<8;n++){const L=WB.gruppe(_pg.apply(this,arguments));if(L)return L}
  const e=[];e.wbLeer=1;return e}}
// Stücke der Reihe nach je Wildart an makeAnimal geben (wgKappen kürzt nur von hinten → Reihenfolge bleibt)
{const _sg=spawnGroup;spawnGroup=function(list){if(list&&list.wbLeer)return null;if(!list||!list.wbI)return _sg.apply(this,arguments);
  const t=JL.abs(),Q={};list.wbI.forEach((x,i)=>{(Q[list[i]]=Q[list[i]]||[]).push(x)});WB.S.q=Q;let L;
  try{L=_sg.apply(this,arguments)}finally{WB.S.q=null}
  // Muttertier nach dem Bestand (falls die Reihenfolge nicht passte)
  if(L){const grp=animals.filter(a=>a===L||a.leader===L);for(const a of grp)if(a.wbI&&a.wbI.m&&a.k.young){const m=grp.find(b=>b.wbI&&b.wbI.id===a.wbI.m);if(m)a.mutter=m}}
  return L}}
// Ein Stück aus dem Bestand bauen: Geweih-Stufe/Seed vorgeben, danach Alter, Gewicht, Größe
const DAM_STUECK=typeof DAMSPIEL!=='undefined'&&DAMSPIEL.STUFE_STUECK||[];
{const _mk=makeAnimal;makeAnimal=function(kk){const Q=WB.S.q,x=Q&&Q[kk]&&Q[kk].length?Q[kk].shift():null;if(!x)return _mk.apply(this,arguments);
  const t=JL.abs(),st=WB.stufe(x,t),kf=WB.kgAnteil(x,t),HTok=typeof HT!=='undefined';
  if(kk==='hirsch'&&HTok)HT.next={st:WB.alterM(x,t)/12>=13&&st>=3?3:st,seed:x.seed,kg:kf,alt:WB.alterM(x,t)/12>=13&&st>=3,aw:HT.auslage?HT.auslage(x.seed):undefined};
  // Rehbock: Alter im Geweih-Jahr (ab Januar), Stärke und Seed → Stufe, Maße und CIC (rehbockstufen.js)
  if(kk==='rehbock'&&typeof RSC!=='undefined'){const mo=((t%12)+12)%12+1,tA=t-(mo-1+12)%12;RSC.next={seed:x.seed,jahre:Math.max(1,WB.jg(x,tA)),staerke:x.s/100}}
  if(kk==='damhirsch'&&typeof DAMSPIEL!=='undefined'&&DAMSPIEL.setNext)DAMSPIEL.setNext({seed:x.seed,tier:st});
  let a;try{a=_mk.apply(this,arguments)}finally{if(HTok)HT.next=null;if(typeof RSC!=='undefined')RSC.next=null;if(typeof DAMSPIEL!=='undefined'&&DAMSPIEL.setNext)DAMSPIEL.setNext(null)}
  if(!a)return a;a.wbI=x;
  // Gewicht: Spanne der Wildart nach Stärke/Alter; Damhirsch nach Stufe (DAM.STUECKE), Einjährige (Spießer, Jährling) leichter
  const K=a.k.kg,DS=kk==='damhirsch'&&typeof DAM!=='undefined'&&DAM.STUECKE[DAM_STUECK[st]];let kg=K[0]+(K[1]-K[0])*kf;
  if(DS)kg=DS.kg[0]+(DS.kg[1]-DS.kg[0])*(x.s/100);else if(WB.jg(x,t)===1&&!a.k.yearling&&!a.k.young)kg=K[0]*(.62+.18*(x.s/100));a.kg=Math.round(kg);a.age=WB.klasse(x,t);a.lvl={jung:0,mittel:1,alt:2}[a.age];
  const jung=a.k.young,base=jung?'Jungtier':a.k.yearling?'einjährig':{jung:'jung',mittel:'mittelalt',alt:'alt'}[a.age];
  a.ageLabel=base+' · '+WB.alterText(x,t)+(a.damName?' · '+a.damName:'');
  // Damhirsch: Größe je Stufe (ohne NEXT würde damwild_spiel.js das selbst setzen)
  if(kk==='damhirsch'&&typeof DAM!=='undefined'&&DAM.STUECKE[DAM_STUECK[st]]){a.s=DAM.STUECKE[DAM_STUECK[st]].s*1.04*(.97+.06*(x.s/100));a.g.scale.setScalar(a.s)}
  // Jungtiere wachsen über das Jahr
  if(jung){const f=.72+.28*Math.min(1,WB.alterM(x,t)/9);a.s*=f;a.g.scale.multiplyScalar(f)}
  return a}}
// Erlegt (liegt) → aus dem Bestand
{const _b=bagIt;bagIt=function(a){const r=_b.apply(this,arguments);try{if(a&&a.wbI&&WB.weg(a.wbI.id)&&typeof saveSoon==='function')saveSoon('erlegt')}catch(e){}return r}}
// Monatswechsel
JL.onMonat(w=>{if(w==='monat')WB.monat()});
// Spielstand
{const _c=saveCollect;saveCollect=function(){const s=_c.apply(this,arguments);try{s.wild=WB.packen()}catch(e){}return s}}
{const _a=saveApply;saveApply=function(s){const r=_a.apply(this,arguments);try{WB.laden((SAVE.base&&SAVE.base.wild)||null)}catch(e){console.warn('Wildbestand laden',e);WB.start()}return r}}
{const _b=saveBegin;saveBegin=function(save,from){if(!save)WB.start();return _b.apply(this,arguments)}}
if(!WB.anzahl)WB.start();
}
