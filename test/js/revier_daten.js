'use strict';
// ===================== Revier (Test) 1/4: Landschafts-Daten – NUR im Testordner, nur bei test/?revier=1 =====================
// Wird direkt nach world.js geladen (vor allen anderen Spiel-Skripten), damit Lodge, Kanzel und Grenzen von Anfang an stimmen.
// „Revier hinter der Insel“: isIsle() bleibt wahr, aber ISLE (Lodge/Kanzel), ISL, heightAt und forestD beschreiben das Festland-Revier.
// Dadurch laufen Waffenschrank, Bett, Fahrzeuge, Schlachthaus, Kirrung, Bauen, Uhr und Jahreszeiten ohne Kopie weiter.
// Alles hier ist aus dem Startwert SEED berechnet: gleicher Startwert = gleiche Landschaft. x nach Osten, z nach Süden (−z = Norden).
// Einziger globaler Name aller Revier-Dateien: REVIER.
const REVIER=(()=>{
const SEED=20261222;
const K=100,ZELLE=4;                                             // Kachel 100 m, Höhenraster 4 m
const WELT={x0:-700,z0:-1100,n:18};WELT.x1=WELT.x0+WELT.n*K;WELT.z1=WELT.z0+WELT.n*K;
// ---------- Die drei Flächen (je 400 × 400 m) ----------
const FL=[
  {id:'wald',name:'Waldstück',x0:-200,x1:200,z0:-200,z1:200,preis:0,text:'Mischwald mit kleiner Lichtung, Kanzel und Jagdhütte.',wild:'Rehwild, Fuchs, einzelne Sauen',nach:null},
  {id:'feld',name:'Feldflur',x0:200,x1:600,z0:-200,z1:200,preis:25000,text:'Mais, Weizen, Raps, Stoppelfeld und Wiesen mit Hecken und Feldweg.',wild:'Rehwild, Sauen, Damwild',nach:'wald'},
  {id:'stadt',name:'Stadtrand',x0:200,x1:600,z0:-600,z1:-200,preis:60000,text:'Wiesen und Feldgehölze am Ortsrand von Hollerbrück.',wild:'viel Rehwild und Fuchs, abends mehr',nach:'feld'}];
const BY=Object.fromEntries(FL.map(f=>[f.id,f]));
const besitz=new Set(['wald']);
const flaeche=(x,z)=>{for(const f of FL)if(x>=f.x0&&x<f.x1&&z>=f.z0&&z<f.z1)return f;return null};
const eigen=(x,z)=>{const f=flaeche(x,z);return !!f&&besitz.has(f.id)};
// ---------- Zufall mit Startwert ----------
function zufall(a){a=(a^SEED)>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296}}
const kZufall=(i,j,s)=>zufall(Math.imul(i+97,73856093)^Math.imul(j+61,19349663)^Math.imul(s||1,83492791));
// ---------- Hütte und Kanzel (ersetzt die Insel-Plätze) ----------
ISLE.lodge={x:-52,z:104,r:42};ISLE.cur=0;
ISLE.kanz.length=0;ISLE.kanz.push({id:'rk1',typ:'hs_spitzdach',name:'Kanzel Waldlichtung',kurz:'nah · 15–90 m',x:92,z:-72,yaw:Math.PI/2,cl:{x:44,z:-74,rx:42,rz:31},ring:1.5,dense:.8});
ISL=1000;
// ---------- Wege und Straße (Mittellinien) ----------
const WEGE=[
  {b:1.55,p:[[-35,116],[2,112],[40,96],[84,84],[130,72],[170,64],[205,61],[270,60],[330,47],[380,26],[408,-6],[420,-52],[424,-112],[427,-170],[430,-206],[420,-262],[388,-322],[344,-380],[317,-424],[310,-472]]},
  {b:1.35,p:[[380,26],[402,46],[452,68],[510,82],[560,82],[604,72],[700,60],[830,90]]},
  {b:.75,p:[[84,84],[98,40],[106,-6],[104,-52],[97,-68]]}];                 // Pirschpfad zur Kanzel
const STR={b:3.1,p:[[-760,-560],[-420,-548],[-120,-520],[80,-496],[200,-486],[300,-474],[400,-470],[500,-473],[600,-488],[760,-520],[940,-560],[1160,-620]]};
function glatt(p,st){const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)],n=Math.max(1,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/st));
  for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)))}}
  o.push(p[p.length-1].slice());return o}
for(const w of WEGE)w.l=glatt(w.p,4);STR.l=glatt(STR.p,6);
function abst(l,x,z,stop){let b=1e9;for(let i=1;i<l.length;i++){const ax=l[i-1][0],az=l[i-1][1],bx=l[i][0],bz=l[i][1];if(stop&&(Math.min(ax,bx)-x>stop||x-Math.max(ax,bx)>stop||Math.min(az,bz)-z>stop||z-Math.max(az,bz)>stop))continue;
  const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));b=Math.min(b,Math.hypot(x-ax-dx*t,z-az-dz*t))}return b}
const strZ=x=>{const l=STR.l;for(let i=1;i<l.length;i++)if(x<=l[i][0]){const t=(x-l[i-1][0])/(l[i][0]-l[i-1][0]);return l[i-1][1]+(l[i][1]-l[i-1][1])*t}return l[l.length-1][1]};
// ---------- Felder: eigene, unregelmäßige Grenzen ----------
function organisch(p,k){const o=[],n=p.length;for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],d=p[(i+2)%n],L=Math.hypot(c[0]-b[0],c[1]-b[1]),m=Math.max(2,Math.round(L/9)),nx=-(c[1]-b[1])/L,nz=(c[0]-b[0])/L;
  for(let q=0;q<m;q++){const t=q/m,t2=t*t,t3=t2*t,s=.55,P=[0,1].map(e=>{const m0=(c[e]-a[e])*s*.5,m1=(d[e]-b[e])*s*.5;return (2*t3-3*t2+1)*b[e]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*c[e]+(t3-t2)*m1}),
    j=(fbm(P[0]/17+k*3.1,P[1]/17-k*1.7,2)-.5)*3.4;o.push([P[0]+nx*j,P[1]+nz*j])}}return o}
const mkFeld=(id,art,name,rw,p,i)=>{const poly=organisch(p,i+1),b={x0:1e9,x1:-1e9,z0:1e9,z1:-1e9};for(const [x,z] of poly){b.x0=Math.min(b.x0,x);b.x1=Math.max(b.x1,x);b.z0=Math.min(b.z0,z);b.z1=Math.max(b.z1,z)}
  return {id,art,name,rw,poly,b,nr:i+1,mx:(b.x0+b.x1)/2,mz:(b.z0+b.z1)/2}};
const FELDER=[
  mkFeld('mais','mais','Maisfeld',.09,[[222,-88],[262,-96],[330,-93],[400,-84],[409,-56],[394,-12],[366,12],[326,31],[270,44],[222,46],[212,-18]],0),
  mkFeld('weizen','weizen','Weizenfeld',1.5,[[444,-184],[520,-190],[588,-184],[584,-110],[590,-42],[520,-33],[440,-40],[434,-58],[438,-120]],1),
  mkFeld('raps','raps','Rapsfeld',-.08,[[424,-14],[520,-9],[590,-17],[590,56],[545,68],[472,57],[424,36],[414,16]],2),
  mkFeld('stoppel','stoppel','Stoppelfeld',.05,[[216,78],[290,74],[340,62],[378,46],[396,60],[399,120],[392,184],[300,189],[214,184],[222,130]],3),
  mkFeld('wiese1','wiese','Nordwiese',0,[[212,-188],[300,-191],[414,-188],[413,-150],[411,-110],[330,-114],[262,-117],[212,-108]],4),
  mkFeld('wiese2','wiese','Südwiese',0,[[414,68],[452,82],[510,96],[588,92],[590,186],[500,191],[410,186],[412,120]],5)];
const ACKER=FELDER.filter(f=>f.art!=='wiese');
function inPoly(p,x,z){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
const feldAn=(x,z)=>{for(const f of FELDER)if(x>f.b.x0&&x<f.b.x1&&z>f.b.z0&&z<f.b.z1&&inPoly(f.poly,x,z))return f;return null};
const ackerAn=(x,z)=>{const f=feldAn(x,z);return f&&f.art!=='wiese'?f:null};
// Hecken (Mittellinien) an den Feldrändern
const HECKEN=[[[214,-100],[262,-107],[330,-103],[398,-97]],[[446,-28],[520,-22],[584,-29]],[[403,70],[405,126],[401,182]],[[596,-180],[594,-110],[596,-50]],[[206,190],[300,195],[398,194]],[[596,96],[596,184]],[[436,-190],[520,-196],[592,-192]],[[206,70],[207,130],[206,184]]].map(p=>({l:glatt(p,3)}));
// Feldgehölze (kleine Baumgruppen)
const GEHOELZ=[{x:566,z:-20,r:13},{x:226,z:62,r:11},{x:470,z:-300,rx:44,rz:27},{x:258,z:-300,rx:30,rz:44},{x:560,z:-372,rx:26,rz:30},{x:404,z:-566,rx:60,rz:16}];
// ---------- Ort Hollerbrück: Grundstücke an der Straße ----------
const ORT={name:'Hollerbrück',x0:336,x1:566,lots:[]};
{const B=[22.5,23,22,23.5,22],form=[[0,3,1,2,0],[2,0,3,1,0]],rnd=zufall(77);
  for(const s of [0,1]){let x=ORT.x0+(s?3:0);for(let i=0;i<5;i++){const w=B[i]*1.95,xm=x+w/2,sg=s?-1:1,zS=strZ(xm),z0=zS+sg*4.6,z1=zS+sg*41;   // s=0: Südseite (zur Jagd hin), s=1: Nordseite
    ORT.lots.push({x0:x+.4,x1:x+w-.4,z0:Math.min(z0,z1),z1:Math.max(z0,z1),sg,form:form[s][i],hx:xm+(rnd()-.5)*4,hz:zS+sg*(17+rnd()*4),nr:ORT.lots.length});x+=w}}}
const lotAn=(x,z,m)=>{m=m||0;for(const l of ORT.lots)if(x>l.x0-m&&x<l.x1+m&&z>l.z0-m&&z<l.z1+m)return l;return null};
const strasseAn=(x,z,m)=>x>STR.l[0][0]&&x<STR.l[STR.l.length-1][0]&&Math.abs(z-strZ(x))<STR.b+3+(m||0)&&abst(STR.l,x,z,12+(m||0))<STR.b+(m||0);
const wegAn=(x,z,m)=>{for(const w of WEGE)if(abst(w.l,x,z,w.b+2+(m||0))<w.b+(m||0))return true;return false};
// ---------- Höhe ----------
function aussen(x,z){const dx=Math.max(-200-x,0,x-600),dz=Math.max(-600-z,0,z-200);let d=Math.hypot(dx,dz);if(x<200&&z<-200&&dx===0&&dz===0)d=Math.min(200-x,-200-z);return d}
function roh(x,z){const a=aussen(x,z);return 13+fbm(x/250+3,z/250+9,3)*25+(a>40?smooth(40,430,a)*(6+34*fbm(x/300-7,z/300+4,3)):0)+(fbm(x/38+2,z/38-6,2)-.5)*1.5}
const strProf=[];for(let i=0;i<=100;i++){const x=-800+i*20;let h=0;for(let k=-3;k<=3;k++)h+=roh(x+k*12,strZ(x+k*12));strProf.push(h/7)}
const strH=x=>{const f=Math.max(0,Math.min(99.999,(x+800)/20)),i=Math.floor(f);return strProf[i]+(strProf[i+1]-strProf[i])*(f-i)};
const EBEN=[{x:ISLE.lodge.x+4,z:ISLE.lodge.z,rx:44,rz:38,w:1},{x:44,z:-74,rx:50,rz:38,w:.8},{x:92,z:-72,rx:12,rz:12,w:.95,wie:1}];
for(const e of EBEN){if(e.wie!=null){e.h=EBEN[e.wie].h;continue}let h=0;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)h+=roh(e.x+i*e.rx*.3,e.z+j*e.rz*.3);e.h=h/25}
function hoehe(x,z){let h=roh(x,z);for(const e of EBEN){const q=Math.hypot((x-e.x)/e.rx,(z-e.z)/e.rz);if(q<1.6)h+=(e.h-h)*e.w*(1-smooth(.8,1.6,q))}
  const ds=Math.abs(z-strZ(x));if(ds<95){const ort=smooth(300,330,x)*(1-smooth(575,605,x)),r=6+38*ort,w=1-smooth(r,r+44,ds);h+=(strH(x)-h)*w}
  return h}
// ---------- Walddichte (> 0,55 = Wald, wie auf der Insel) ----------
function waldRoh(x,z){const n=fbm(x/60+13,z/60-8,3),kante=(fbm(x/21+4,z/21+2,2)-.5)*22;let f;
  const F=flaeche(x,z);
  if(F&&F.id==='wald')f=.66+(n-.5)*.42;
  else if(F)f=.12+n*.2;
  else{f=fbm(x/150+40,z/150-20,3)+.1;
    // rund um das Waldstück bleibt Wald, neben der Feldflur wechseln Feld und Wald
    const dw=Math.hypot(Math.max(-200-x,0,x-200),Math.max(-200-z,0,z-200));if(x<205)f=Math.max(f,.74-dw/900+(n-.5)*.35);if(z<-608&&x>180&&x<640)f=Math.max(f,.7*smooth(612,640,-z)+(n-.5)*.3);}
  // weicher Waldrand zwischen Waldstück und Feldflur
  if(z>-215&&z<900&&x>160&&x<240){const s=smooth(178,204,x+kante*.6);f=f*(1-s)+Math.min(f,.3)*s}
  for(const g of GEHOELZ){const e=Math.hypot((x-g.x)/(g.rx||g.r),(z-g.z)/(g.rz||g.r))*(1+.3*(n-.5));if(e<1.15)f=Math.max(f,.74*(1-smooth(.75,1.15,e)))}
  const L=ISLE.lodge,d=Math.hypot(x-L.x-6,(z-L.z)*1.12)/L.r;if(d<1.5)f*=smooth(.92,1.45,d);
  for(const k of ISLE.kanz){const e=isleClEll(k.cl,x,z);if(e<1)f*=smooth(.8,1,e)*.5;else if(e<k.ring)f=Math.max(f,k.dense*(1-smooth(k.ring*.55,k.ring,e)));const dk=Math.hypot(x-k.x,z-k.z);if(dk<7)f*=dk/7}
  const ds=Math.abs(z-strZ(x));if(ds<26)f*=smooth(7,24,ds);
  for(const w of WEGE){const a=abst(w.l,x,z,9);if(a<w.b+4)f*=smooth(w.b+.6,w.b+4,a)}
  if(lotAn(x,z,9))f=Math.min(f,.1);
  return Math.max(0,Math.min(1,f))}
// Nachbar-Felder außerhalb (nur Farbe, grob): Streifen-Muster, damit die Ferne nach Kulturlandschaft aussieht
const NF=[[.55,.5,.25],[.62,.55,.3],[.33,.42,.16],[.42,.5,.2],[.36,.29,.2],[.5,.52,.24]];
function nachbarFeld(x,z){const a=.32,c=Math.cos(a),s=Math.sin(a),u=(x*c-z*s)/170,v=(x*s+z*c)/115,iu=Math.floor(u),iv=Math.floor(v+(iu&1)*.43),fu=u-iu,fv=v+(iu&1)*.43-iv;
  if(fu<.03||fu>.97||fv<.04||fv>.96)return null;return NF[Math.floor(hsh(iu,iv,5)*NF.length)%NF.length]}
// ---------- Raster einmal beim ersten Aufbau (Höhe + Wald je 4 m) ----------
const R4={n:WELT.n*K/ZELLE,H:null,F:null};
function raster(){if(R4.H)return;const n=R4.n,w=n+1,H=new Float32Array(w*w),F=new Float32Array(w*w);
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=WELT.x0+i*ZELLE,z=WELT.z0+j*ZELLE;H[j*w+i]=hoehe(x,z);F[j*w+i]=waldRoh(x,z)}
  R4.H=H;R4.F=F;belagBauen()}
function hoeheAn(x,z){const n=R4.n,fx=(x-WELT.x0)/ZELLE,fz=(z-WELT.z0)/ZELLE;if(!(fx>=0&&fz>=0&&fx<n&&fz<n))return hoehe(x,z);
  const ix=Math.floor(fx),iz=Math.floor(fz),u=fx-ix,v=fz-iz,w=n+1,H=R4.H,a=H[iz*w+ix],b=H[iz*w+ix+1],c=H[(iz+1)*w+ix],d=H[(iz+1)*w+ix+1];return u+v<1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)}
function waldAn(x,z){const n=R4.n,fx=(x-WELT.x0)/ZELLE,fz=(z-WELT.z0)/ZELLE;if(!R4.F||!(fx>=0&&fz>=0&&fx<n&&fz<n))return waldRoh(x,z);
  const ix=Math.floor(fx),iz=Math.floor(fz),u=fx-ix,v=fz-iz,w=n+1,F=R4.F,o=iz*w+ix;return (F[o]*(1-u)+F[o+1]*u)*(1-v)+(F[o+w]*(1-u)+F[o+w+1]*u)*v}
// ---------- Belag je Meter (nur in den drei Flächen): 0 frei, 1–6 Feld-Nummer, 10 Weg, 11 Straße, 12 Garten, 15 Feldrand, 16 Hecke ----------
const BE={x0:-204,z0:-604,w:808,h:808,a:null};
function belagBauen(){const a=BE.a=new Uint8Array(BE.w*BE.h),set=(x,z,v,nur0)=>{const i=Math.floor(x-BE.x0),j=Math.floor(z-BE.z0);if(i<0||j<0||i>=BE.w||j>=BE.h)return;const o=j*BE.w+i;if(!nur0||!a[o])a[o]=v};
  for(const f of FELDER)for(let z=Math.floor(f.b.z0);z<=f.b.z1;z++){const X=[],zz=z+.5,p=f.poly;for(let i=0,j=p.length-1;i<p.length;j=i++){const A=p[i],B=p[j];if((A[1]>zz)!==(B[1]>zz))X.push((B[0]-A[0])*(zz-A[1])/(B[1]-A[1])+A[0])}
    X.sort((q,r)=>q-r);for(let k=0;k+1<X.length;k+=2)for(let x=Math.ceil(X[k]-.5);x+.5<X[k+1];x++)set(x+.5,zz,f.nr)}
  for(const f of ACKER)for(const [px,pz] of f.poly){for(let dx=-9;dx<=9;dx++)for(let dz=-9;dz<=9;dz++)if(dx*dx+dz*dz<34)set(px+dx,pz+dz,15,true)}
  const linie=(l,b,v,nur0)=>{for(let i=1;i<l.length;i++){const L=Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]),n=Math.ceil(L*1.5);for(let k=0;k<=n;k++){const x=l[i-1][0]+(l[i][0]-l[i-1][0])*k/n,z=l[i-1][1]+(l[i][1]-l[i-1][1])*k/n,r=Math.ceil(b);
    for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++)if(dx*dx+dz*dz<=b*b)set(x+dx,z+dz,v,nur0)}}};
  for(const h of HECKEN)linie(h.l,1.4,16,false);for(const w of WEGE)linie(w.l,w.b+.4,10,false);linie(STR.l,STR.b+1.2,11,false);
  for(const l of ORT.lots)for(let x=l.x0;x<l.x1;x++)for(let z=l.z0;z<l.z1;z++)set(x,z,12)}
const belag=(x,z)=>{const i=Math.floor(x-BE.x0),j=Math.floor(z-BE.z0);return !BE.a||i<0||j<0||i>=BE.w||j>=BE.h?0:BE.a[j*BE.w+i]};
return {SEED,K,ZELLE,WELT,FL,BY,besitz,flaeche,eigen,zufall,kZufall,WEGE,STR,strZ,strH,abst,glatt,FELDER,ACKER,inPoly,feldAn,ackerAn,HECKEN,GEHOELZ,ORT,lotAn,strasseAn,wegAn,aussen,hoehe,nachbarFeld,R4,raster,hoeheAn,waldAn,belag,T:{}};
})();
// Walddichte für alle Spiel-Teile (Wild, Sicht, Schritte, Minikarte)
forestD=function(x,z){return REVIER.waldAn(x,z)};
