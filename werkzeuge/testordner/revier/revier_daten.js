'use strict';
// ===================== Revier (Test) 1/6: Landschafts-Daten, Version 2 – NUR im Testordner, nur bei test/?revier=1 =====================
// Wird direkt nach world.js geladen (vor allen anderen Spiel-Skripten), damit Hütte, Kanzel und Grenzen von Anfang an stimmen.
// „Revier hinter der Insel“: isIsle() bleibt wahr, aber ISLE (Hütte/Kanzel), ISL, heightAt und forestD beschreiben das Festland-Revier.
// Dadurch laufen Waffenschrank, Bett, Fahrzeuge, Schlachthaus, Kirrung, Bauen, Uhr und Jahreszeiten ohne Kopie weiter.
// Version 2: sieben Flächen als unregelmäßige Vielecke. Jede Grenze ist EINE Linie (KANTEN), die sich beide Nachbarn teilen – darum gibt es keine Lücke und keine Überlappung.
//   Zu welcher Fläche ein Punkt gehört, steht in einem 1-m-Raster (FA). Nur in den Zellen direkt an einer Grenze wird genau am Vieleck gerechnet.
// Alles hier ist aus dem Startwert SEED berechnet: gleicher Startwert = gleiche Landschaft. x nach Osten, z nach Süden (−z = Norden).
// Einziger globaler Name aller Revier-Dateien: REVIER.
const REVIER=(()=>{
const SEED=20261222;
const K=100,ZELLE=4;                                             // Kachel 100 m, Höhenraster 4 m
const WELT={x0:-1100,z0:-1000,n:22};WELT.x1=WELT.x0+WELT.n*K;WELT.z1=WELT.z0+WELT.n*K;
// Feines Raster (1 m) über der ganzen bespielbaren Karte
const BE={x0:-1000,z0:-920,w:2048,h:2048,a:null};
const BC={WEG:110,STR:111,GARTEN:112,RAND:115,HECKE:116,WASSER:120,PLATZ:123,GRABEN:124,WIESE:60};   // Belag-Nummern: 1–59 Acker (Feld-Nummer), 60–79 Wiese
// ---------- Zufall mit Startwert ----------
function zufall(a){a=(a^SEED)>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296}}
const kZufall=(i,j,s)=>zufall(Math.imul(i+97,73856093)^Math.imul(j+61,19349663)^Math.imul(s||1,83492791));
// ---------- Linien ----------
function glatt(p,st){const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)],n=Math.max(1,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/st));
  for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)))}}
  o.push(p[p.length-1].slice());return o}
function abst(l,x,z,stop){let b=1e9;for(let i=1;i<l.length;i++){const ax=l[i-1][0],az=l[i-1][1],bx=l[i][0],bz=l[i][1];if(stop&&(Math.min(ax,bx)-x>stop||x-Math.max(ax,bx)>stop||Math.min(az,bz)-z>stop||z-Math.max(az,bz)>stop))continue;
  const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));b=Math.min(b,Math.hypot(x-ax-dx*t,z-az-dz*t))}return b}
// Linie mit leichtem natürlichen Schlängeln; Anfang und Ende bleiben fest (dort treffen sich mehrere Grenzen)
function natur(p,st,amp,s){const l=glatt(p,st),n=l.length;return l.map((q,i)=>{const a=l[Math.max(0,i-1)],b=l[Math.min(n-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,k=Math.min(1,i/4,(n-1-i)/4)*amp,j=(fbm(q[0]/23+s*3.1,q[1]/23-s*1.7,3)-.5)*2*k;return [q[0]-(b[1]-a[1])/L*j,q[1]+(b[0]-a[0])/L*j]})}
function inPoly(p,x,z){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
const inhalt=p=>{let s=0;for(let i=0,j=p.length-1;i<p.length;j=i++)s+=p[j][0]*p[i][1]-p[i][0]*p[j][1];return Math.abs(s)/2};
// ---------- Grenzen: Knoten und Kanten. art: wald (Waldkante) · hecke · graben · weg (Grenze am Weg) · feld (Feldrain) ----------
const P={w1:[-196,-176],w2:[176,-222],w3:[214,182],w4:[-206,196],s1:[664,-226],f1:[728,-150],f2:[640,352],m2:[470,300],m1:[196,316],m3:[-110,396],m4:[-84,762],m5:[388,762],
  st1:[246,-640],st2:[620,-636],r1:[-740,-352],r2:[-760,284]};
const STR_P=[[-1300,-640],[-980,-590],[-760,-560],[-420,-548],[-120,-520],[80,-496],[200,-486],[300,-474],[400,-470],[500,-473],[600,-488],[760,-520],[940,-560],[1160,-620],[1300,-650]];   // Landstraße
const KANTEN={
  wn:{art:'wald',a:'w1',b:'w2',p:[[-140,-206],[-70,-214],[0,-196],[80,-188],[130,-212]]},
  wf:{art:'wald',a:'w2',b:'w3',p:[[206,-172],[212,-110],[194,-50],[190,10],[203,61],[228,110],[230,150]]},
  ws:{art:'wald',a:'w3',b:'w4',p:[[160,206],[90,196],[30,180],[-40,188],[-110,214],[-160,216]]},
  wr:{art:'graben',a:'w4',b:'w1',p:[[-222,140],[-206,80],[-176,30],[-172,-40],[-190,-110]]},
  fs:{art:'hecke',a:'w2',b:'s1',p:[[250,-214],[330,-190],[429,-209],[540,-238]]},
  fn:{art:'feld',a:'s1',b:'f1',p:[[704,-200]]},
  fo:{art:'hecke',a:'f1',b:'f2',p:[[722,-60],[700,10],[704,64],[724,130],[716,200],[690,290]]},
  fu:{art:'graben',a:'f2',b:'m2',p:[[580,346],[520,318]]},
  fm:{art:'graben',a:'m2',b:'m1',p:[[430,304],[385,314],[300,342],[240,344]]},
  fw:{art:'hecke',a:'m1',b:'w3',p:[[188,260],[204,214]]},
  mn:{art:'graben',a:'m1',b:'m3',p:[[130,306],[60,326],[0,362],[-60,372]]},
  mw:{art:'graben',a:'m3',b:'m4',p:[[-134,450],[-128,520],[-100,580],[-96,640],[-112,700]]},
  mu:{art:'wald',a:'m4',b:'m5',p:[[-20,792],[70,788],[150,766],[230,764],[310,782]]},
  mo:{art:'graben',a:'m5',b:'m2',p:[[440,710],[456,640],[448,570],[476,500],[500,430],[492,350]]},
  sw:{art:'hecke',a:'w2',b:'st1',p:[[190,-280],[212,-350],[208,-420],[184,-500],[200,-580]]},
  sn:{art:'feld',a:'st1',b:'st2',p:[[320,-652],[410,-634],[500,-640],[560,-656]]},
  so:{art:'hecke',a:'st2',b:'s1',p:[[658,-580],[664,-510],[650,-440],[628,-370],[640,-290]]},
  rn:{art:'wald',a:'w1',b:'r1',p:[[-256,-210],[-330,-262],[-400,-306],[-490,-316],[-570,-300],[-650,-322]]},
  rw:{art:'wald',a:'r1',b:'r2',p:[[-806,-290],[-838,-200],[-820,-110],[-796,-20],[-810,80],[-822,180]]},
  ru:{art:'wald',a:'r2',b:'w4',p:[[-690,306],[-600,292],[-500,262],[-410,254],[-330,262],[-260,240]]}};
{let i=1;for(const k in KANTEN){const e=KANTEN[k];e.id=k;e.l=natur([P[e.a],...e.p,P[e.b]],5,7,i++)}}
// Hecken und Gräben hängen an den ursprünglichen Grenzlinien (vor dem Teilen)
const LINIEN=Object.values(KANTEN).map(k=>({art:k.art,l:k.l}));
// ---------- Revier 3: Gutsfelder und Moorfelder ----------
// Wo die neuen Flächen an eine alte Grenze stoßen, wird diese Linie nur geteilt: dieselben Punkte, also derselbe Verlauf. Neue Kanten haben „neu“ und ändern weder Felder noch Wald.
function teilen(id,neuId,knoten,nah){const e=KANTEN[id],l=e.l;let k=1;for(let i=1;i<l.length-1;i++)if(nah(l[i])<nah(l[k]))k=i;P[knoten]=l[k].slice();KANTEN[neuId]={art:e.art,a:knoten,b:e.b,id:neuId,l:l.slice(k)};e.b=knoten;e.l=l.slice(0,k+1)}
const STR_L=glatt(STR_P,6),RAIN=5.8;                                       // Grenze am Südrand der Landstraße: so weit neben der Straßenmitte
const nebenStr=(x,m)=>{let b=null;for(let i=1;i<STR_L.length;i++){const a=STR_L[i-1],c=STR_L[i];if(x>=a[0]&&x<=c[0]){const t=(x-a[0])/(c[0]-a[0]),L=Math.hypot(c[0]-a[0],c[1]-a[1]);b=[x-(c[1]-a[1])/L*m,a[1]+(c[1]-a[1])*t+(c[0]-a[0])/L*m];break}}return b};
teilen('sw','swn','g1',q=>Math.abs(q[1]-nebenStr(q[0],RAIN)[1])+(q[1]<nebenStr(q[0],RAIN-2)[1]?50:0));
teilen('ru','rus','h1',q=>Math.hypot(q[0]+566,q[1]-284));
P.g2=nebenStr(-790,RAIN);P.h2=[-462,722];
{const n=(id,o,amp,s)=>{o.id=id;o.neu=1;o.l=natur([P[o.a],...o.p,P[o.b]],5,amp,s);KANTEN[id]=o};
  n('gw',{art:'feld',a:'r1',b:'g2',p:[[-766,-384],[-800,-414],[-806,-470],[-798,-520]]},5,41);
  n('hw',{art:'wald',a:'h1',b:'h2',p:[[-548,330],[-530,396],[-504,450],[-502,512],[-514,590],[-498,664]]},5,42);
  n('hs',{art:'wald',a:'h2',b:'m4',p:[[-400,748],[-330,758],[-262,764],[-190,756],[-134,764]]},5,44);
  const p=[];for(let x=-760;x<P.g1[0]-14;x+=22)p.push(nebenStr(x,RAIN));n('gn',{art:'weg',a:'g2',b:'g1',p},.5,43)}
const umriss=L=>{const o=[];for(const s of L){const r=s[0]==='-',l=KANTEN[r?s.slice(1):s].l,q=r?l.slice().reverse():l;for(let i=0;i<q.length-1;i++)o.push(q[i])}return o};
// ---------- Die sieben Flächen (Preise: revier_preise.js) · mitte = Platz der Beschriftung auf der Karte ----------
const FL=[
  {id:'wald',name:'Waldstück',mitte:[-62,-92],k:['wn','wf','ws','wr'],text:'Mischwald mit drei Lichtungen, zwei Schneisen, Kanzel und Jagdhütte.',viel:'Rehwild',wenig:'Sauen, Fuchs',bes:'einige reife Böcke; morgens und abends tritt Rehwild auf Lichtungen und Schneisen aus'},
  {id:'feld',name:'Feldflur',k:['fs','fn','fo','fu','fm','fw','-wf'],text:'Mais, Weizen, Raps, Rüben und Wiesen mit Hecken und Feldwegen.',viel:'Damwild, Rehwild',wenig:'Fuchs',bes:'Sauen im Sommer im hohen Mais, nach der Ernte sind sie weg'},
  {id:'stadt',name:'Stadtrand',k:['sw','swn','sn','so','-fs'],text:'Wiesen und Feldgehölze am Ortsrand von Haasenbrück.',viel:'Rehwild, Fuchs',wenig:'Sauen, kein Rotwild',bes:'tags kaum Wild zu sehen, ab der Dämmerung viel'},
  {id:'moor',name:'Moor',k:['mn','mw','mu','mo','fm'],text:'Birken, Schilf und dunkle Wasserlöcher. Feste Wege – daneben sinken Fahrzeuge ein.',viel:'Sauen',wenig:'Rehwild',bes:'die stärksten Keiler'},
  {id:'rotwild',name:'Rotwild-Wald',k:['rn','rw','ru','rus','wr'],text:'Hoher Altwald mit Dickungen, einer Waldwiese als Brunftplatz, einer Lichtung und zwei langen Schneisen.',viel:'Rotwild',wenig:'Rehwild, etwas Damwild',bes:'sehr scheu; Brunft im September und Oktober auf der Waldwiese'},
  {id:'guts',name:'Gutsfelder',mitte:[-330,-462],k:['gn','-sw','-wn','rn','gw'],text:'Große Felder unter der Landstraße mit Gehölzen, einer stillen Wiese und dem Grundstück für deine spätere Jagdlodge.',viel:'Damwild mit starken Schauflern',wenig:'Rehwild, Sauen',bes:'Damwild-Brunft im Oktober und November auf der Brunftwiese; abends wechselt manchmal Rotwild herüber'},
  {id:'moorfeld',name:'Moorfelder',mitte:[-352,470],k:['rus','-ws','-fw','mn','mw','-hs','-hw'],text:'Mais, Weizen und Raps zwischen Wald und Moor.',viel:'Sauen in der Nacht, Rehwild',wenig:'Fuchs',bes:'Sauen ziehen in der Dämmerung auf festen Wechseln aus dem Moor ins Feld; nach der Ernte wenig Wild'}];
FL.forEach((f,i)=>{f.preis=REVIER_PREISE[f.id];f.nr=i+1;f.poly=umriss(f.k);f.ha=inhalt(f.poly)/1e4;const b=f.b={x0:1e9,x1:-1e9,z0:1e9,z1:-1e9};let sx=0,sz=0;for(const [x,z] of f.poly){b.x0=Math.min(b.x0,x);b.x1=Math.max(b.x1,x);b.z0=Math.min(b.z0,z);b.z1=Math.max(b.z1,z);sx+=x;sz+=z}f.mx=sx/f.poly.length;f.mz=sz/f.poly.length;if(f.mitte)[f.mx,f.mz]=f.mitte;
  const mein=f.k.map(k=>k.replace('-',''));f.nb=FL.filter(g=>g!==f&&g.k.some(k=>mein.includes(k.replace('-','')))).map(g=>g.id)});
const BY=Object.fromEntries(FL.map(f=>[f.id,f]));
// Äußerer Rand der ganzen Karte: Graben mit dichtem Wald dahinter
const KARTE=(()=>{const p=[[-905,-330],[-880,-560],[-760,-735],[-560,-780],[-330,-792],[-90,-770],[150,-788],[390,-775],[620,-792],[770,-740],[866,-600],[880,-380],[858,-150],[884,80],[866,300],[880,480],[838,690],[700,830],[500,868],[260,884],[20,870],[-180,884],[-380,850],[-520,770],[-640,640],[-690,500],[-800,410],[-900,290],[-918,60],[-890,-140]];const g=glatt([...p,p[0]],8);g.pop();
  return g.map(([x,z],i)=>{const a=g[(i+g.length-1)%g.length],b=g[(i+1)%g.length],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,j=(fbm(x/31+5,z/31-8,3)-.5)*20+(fbm(x/120-3,z/120+6,2)-.52)*60;return [x-(b[1]-a[1])/L*j,z+(b[0]-a[0])/L*j]})})();
const besitz=new Set(['wald']);
// ---------- Hütte, Kanzel, freigehaltene Plätze ----------
ISLE.lodge={x:-52,z:104,r:42};ISLE.cur=0;
ISLE.kanz.length=0;ISLE.kanz.push({id:'rk1',typ:'hs_spitzdach',name:'Kanzel Waldlichtung',kurz:'nah · 15–90 m',x:92,z:-72,yaw:Math.PI/2,cl:{x:44,z:-74,rx:42,rz:31},ring:1.5,dense:.8});
ISL=1200;
// Plätze für Teil 2 (neue Gebäude): eben, ohne Bäume und Feld, mit Zufahrt. w × d in Metern, dreh = Drehung in Bogenmaß
const PLAETZE=[
  {id:'lodge',name:'Lodge-Grundstück',x:-34,z:-432,w:60,d:50,dreh:.05},
  {id:'schlachthaus',name:'Schlachthaus-Grundstück',x:594,z:-463,w:35,d:30,dreh:-.16,eben:1},
  {id:'handel',name:'Werkstoffhof',x:604.5,z:-508.5,w:27,d:21,dreh:-.18,eben:1},
  {id:'bauplatz',name:'Bauplatz an der Hütte',x:-85,z:98,w:15,d:12,dreh:-.08}];
// Steht im gespeicherten Stand schon etwas (Hochsitz, Holzstapel, eigenes Schlachthaus) auf dem Platz des Werkstoffhofs, zieht der Handel um – nie der Hochsitz. Ausweichplätze liegen an derselben Straße.
const ALTBAU=(()=>{try{const s=JSON.parse(localStorage.getItem('treeline-gast')||'null')||{},b=s.bauen||{},h=s.revier&&s.revier.h||{};return [].concat(b.obj||[],b.stapel||[],h.haus||[]).filter(o=>o&&isFinite(o.x)&&isFinite(o.z)).map(o=>[o.x,o.z])}catch(e){return []}})();
const HP=PLAETZE.find(p=>p.id==='handel');
{const frei=([x,z,dr])=>!ALTBAU.some(o=>{const dx=o[0]-x,dz=o[1]-z,c=Math.cos(dr),s=Math.sin(dr);return Math.abs(dx*c+dz*s)<HP.w/2+3.5&&Math.abs(-dx*s+dz*c)<HP.d/2+3.5}),a=[[HP.x,HP.z,HP.dreh],[640,-515.2,-.192],[700,-527.2,-.202],[730,-533.4,-.205]].find(frei);if(a)[HP.x,HP.z,HP.dreh]=a}
const platzAn=(x,z,m)=>{m=m||0;for(const p of PLAETZE){const dx=x-p.x,dz=z-p.z;if(Math.abs(dx)+Math.abs(dz)>90)continue;const c=Math.cos(p.dreh),s=Math.sin(p.dreh);if(Math.abs(dx*c+dz*s)<p.w/2+m&&Math.abs(-dx*s+dz*c)<p.d/2+m)return p}return null};
// ---------- Wege und Straße (Mittellinien). b = halbe Breite. Alle Wege hängen zusammen, keiner führt durch ein Feld. ----------
const WEGE=[
  {b:1.6,p:[[-35,116],[2,112],[40,96],[84,84],[130,72],[170,64],[205,61],[270,60],[330,47],[380,26],[408,-6],[420,-52],[424,-112],[427,-170],[430,-206],[420,-262],[388,-322],[344,-380],[317,-424],[310,-472]]},   // Hütte – Feldflur – Stadtrand – Landstraße
  {b:1.45,p:[[380,26],[402,46],[452,68],[510,82],[560,82],[620,74],[704,64],[782,80]]},                                              // Feldflur nach Osten
  {b:.75,p:[[84,84],[98,40],[106,-6],[104,-52],[97,-68]],pfad:1},                                                                       // Pirschpfad zur Kanzel
  {b:1.5,p:[[402,46],[407,110],[398,186],[391,250],[385,314],[374,372],[322,428],[252,468],[196,528],[112,562],[32,606],[-46,638],[-122,656],[-204,646]],damm:1},   // Feldflur – Moordamm – Westseite
  {b:1.55,p:[[-35,116],[-62,124.5],[-112,122],[-160,134],[-212,170],[-232,262],[-206,356],[-222,470],[-210,560],[-204,646],[-226,740],[-176,816],[-40,824],[120,832],[280,826],[440,834],[548,792],[604,690],[640,560],[728,470],[776,350],[790,210],[782,80],[790,-60],[778,-210],[768,-350],[772,-518]]},   // Hütte – Süden – um das Moor – Osten – Landstraße
  {b:1.5,p:[[-160,134],[-252,98],[-340,74],[-430,24],[-520,-8],[-596,-78],[-634,-168],[-604,-252],[-548,-330],[-506,-430],[-476,-552]]},   // Hütte – Rotwild-Wald – Landstraße
  {b:1.35,p:[[-112,122],[-146,60],[-152,-40],[-128,-128],[-112,-206],[-86,-290],[-106,-372],[-96,-450],[-92,-516]]},                    // Waldweg nach Norden – Landstraße
  {b:1.75,p:[[-34,-508],[-31,-486],[-29,-468],[-30.5,-457.5],[-27,-450],[-17.5,-448.6]],zu:'lodge'},                                                                            // Zufahrten zu den drei Plätzen
  {b:1.75,p:[[592,-486.5],[593,-476]],zu:'schlachthaus'},{b:1.2,p:[[-84,124],[-85,106]],zu:'bauplatz'},
  {b:1.3,p:[[-430,24],[-450,86],[-505,118],[-566,112],[-604,60],[-596,-78]]},                                                       // Schleife im Rotwild-Wald (zur Waldwiese)
  // Moorwege (Revier 2b): Westen – Südosten und Norden – Süden, kreuzen sich mit dem alten Damm in der Mitte des Moors. Immer am Ende der Liste, damit alle anderen Wege ihre Form behalten.
  {b:1.5,p:[[-221,476],[-150,472],[-92,488],[-22,512],[48,546],[108,562],[166,576],[204,612],[246,642],[306,654],[372,652],[440,664],[520,674],[604,688]],moor:1},
  {b:1.45,p:[[164,830],[178,784],[192,736],[198,690],[194,640],[176,592],[180,540],[166,494],[140,452],[122,410],[116,372],[86,350],[36,343],[-44,341],[-126,345],[-176,352],[-206,361]],moor:1},
  {b:2.4,p:[[HP.x+.1,HP.z+19.6],[HP.x+1.7,HP.z+9]],zu:'handel'}];   // neue Wege immer ans Ende: die Nummer bestimmt den Verlauf der anderen
const STR={b:3.1,p:STR_P};
WEGE.forEach((w,i)=>{w.l=natur(w.p,4,w.zu?.2:1,60+i);w.s=i+1});STR.l=glatt(STR.p,6);
const strZ=x=>{const l=STR.l;if(x<=l[0][0])return l[0][1];let a=0,b=l.length-1;while(b-a>1){const m=(a+b)>>1;if(l[m][0]<x)a=m;else b=m}const t=Math.min(1,(x-l[a][0])/(l[b][0]-l[a][0]));return l[a][1]+(l[b][1]-l[a][1])*t};
// ---------- Felder: grobe Umrisse; die genaue Grenze entsteht im Raster (Abstand zu Wegen, Grenzen, Plätzen; Ecken rund, Ränder ausgefranst) ----------
// f: Fläche ('' = fremdes Land) · art: mais, weizen, raps, rueben · rw: Richtung der Saatreihen
const FELDER=[
  {id:'mais',art:'mais',f:'feld',name:'Maisfeld',rw:.09,p:[[196,-98],[262,-106],[330,-102],[432,-94],[440,-6],[366,40],[326,60],[190,72]]},
  {id:'weizen',art:'weizen',f:'feld',name:'Weizenfeld',rw:1.52,p:[[420,-215],[520,-222],[700,-210],[712,-120],[700,-46],[610,-38],[520,-33],[410,-40]]},
  {id:'raps',art:'raps',f:'feld',name:'Rapsfeld',rw:-.06,p:[[400,-18],[520,-13],[610,-20],[704,-28],[716,80],[560,90],[470,84],[396,46]]},
  {id:'rueben',art:'rueben',f:'feld',name:'Rübenfeld',rw:.05,p:[[202,60],[290,62],[340,48],[404,36],[415,120],[400,182],[300,189],[200,180]]},
  {id:'weizen2',art:'weizen',f:'feld',name:'Weizenfeld am Moor',rw:.12,p:[[200,206],[300,203],[404,200],[394,322],[200,336]]},
  {id:'mais2',art:'mais',f:'feld',name:'Südmais',rw:-.04,p:[[386,214],[500,206],[600,214],[712,206],[712,320],[380,330]]},
  {id:'blick',art:'weizen',f:'guts',name:'Feld am Waldrand',rw:1.3,p:[[14,-498],[100,-486],[186,-478],[190,-380],[182,-262],[120,-246],[58,-268],[34,-330],[16,-380]]},
  {id:'nordwest',art:'raps',f:'',name:'Nordwestfeld',rw:.1,p:[[-330,-700],[-240,-738],[-150,-716],[-122,-630],[-140,-545],[-310,-540],[-352,-620]]},
  {id:'nord',art:'mais',f:'',name:'Nordfeld',rw:.14,p:[[-84,-680],[-10,-722],[90,-712],[176,-664],[160,-590],[176,-490],[-94,-520],[-104,-600]]},
  {id:'west',art:'weizen',f:'guts',name:'Westfeld',rw:.02,p:[[-760,-530],[-640,-540],[-506,-536],[-516,-430],[-560,-330],[-640,-346],[-700,-388],[-776,-420]]},
  {id:'west2',art:'rueben',f:'guts',name:'Feld am Rotwild-Wald',rw:.06,p:[[-470,-534],[-370,-532],[-262,-516],[-246,-450],[-296,-390],[-330,-300],[-400,-326],[-510,-330]]},
  {id:'mitte',art:'raps',f:'moorfeld',name:'Feld zwischen Wald und Moor',rw:-.03,p:[[-150,222],[0,226],[110,214],[198,212],[206,312],[60,318],[-60,316],[-176,320]]},
  {id:'suedwest',art:'mais',f:'moorfeld',name:'Südwestfeld',rw:1.5,p:[[-506,330],[-430,282],[-330,292],[-244,272],[-210,360],[-240,480],[-360,506],[-452,484],[-480,410]]},
  {id:'suedwest2',art:'weizen',f:'moorfeld',name:'Feld an der Moorkante',rw:.2,p:[[-440,520],[-340,530],[-226,520],[-210,640],[-252,740],[-340,716],[-420,690],[-478,610]]},
  {id:'suedost',art:'weizen',f:'',name:'Südostfeld',rw:.4,p:[[496,340],[600,330],[752,322],[764,380],[700,470],[620,540],[500,560]]},
  {id:'suedost2',art:'mais',f:'',name:'Feld am Südrand',rw:1.1,p:[[660,560],[752,480],[830,470],[812,640],[720,760],[600,790],[622,680]]},
  {id:'ost',art:'rueben',f:'',name:'Ostfeld',rw:1.55,p:[[724,-196],[774,-190],[782,-60],[774,54],[722,54],[716,-60]]},
  {id:'ost2',art:'weizen',f:'',name:'Feld hinter der Hecke',rw:1.5,p:[[722,92],[776,100],[778,220],[764,300],[718,296],[706,190]]},
  {id:'nordost',art:'raps',f:'',name:'Nordostfeld',rw:1.48,p:[[668,-486],[764,-506],[760,-350],[764,-222],[676,-226],[668,-340]]}];
// Heuwiesen: nur für Wild und Bewuchs wichtig (kein Schaden)
const WIESEN=[
  {id:'wiese1',name:'Nordwiese',f:'feld',p:[[208,-200],[300,-196],[414,-194],[410,-114],[330,-116],[262,-118],[206,-112]]},
  {id:'wiese2',name:'Südwiese',f:'feld',p:[[418,86],[510,98],[600,92],[694,82],[694,190],[500,194],[414,190]]},
  {id:'wiese3',name:'Ortswiese',f:'stadt',p:[[440,-420],[560,-416],[640,-400],[634,-250],[520,-234],[446,-240],[432,-300]]}];
FELDER.forEach((f,i)=>{f.nr=i+1;f.m2=0});WIESEN.forEach((f,i)=>{f.nr=BC.WIESE+i;f.art='wiese';f.m2=0});
const ACKER=FELDER,NR={};for(const f of FELDER.concat(WIESEN)){NR[f.nr]=f;const g=natur([...f.p.slice(-1),...f.p,...f.p.slice(0,1)],9,f.art==='wiese'?7:10,30+f.nr);f.p=g}
const GASSE={ab:18,sp:.9,b:.34};                                         // Fahrgassen: alle 18 m zwei Spuren (±0,9 m), je 0,68 m breit
const gasseAn=(f,x,z)=>{const v=-(x-f.mx)*Math.sin(f.rw)+(z-f.mz)*Math.cos(f.rw),q=((v+9)%GASSE.ab+GASSE.ab)%GASSE.ab-9;return Math.abs(Math.abs(q)-GASSE.sp)<GASSE.b};
// ---------- Hecken: an Grenzen mit art „hecke“ und zwischen Feldern, mit Lücken ----------
const HECKEN=[[[214,-107],[262,-112],[330,-110],[414,-103]],[[440,-30],[520,-24],[604,-29],[694,-36]],[[412,100],[414,140],[404,196]],[[206,193],[300,196],[388,193]],[[420,199],[520,197],[610,203],[700,198]],
  [[-300,-560],[-352,-640],[-350,-720]],[[-112,-540],[-118,-630],[-104,-716]],[[-240,505],[-350,512],[-470,506]],[[490,570],[560,556],[618,548]],[[250,-300],[262,-350],[252,-410]]].map((p,i)=>({l:natur(p,3,1.8,80+i)}));
for(const k of LINIEN)if(k.art==='hecke')HECKEN.push({l:k.l,g:1});
const GRAEBEN=LINIEN.filter(k=>k.art==='graben').map(k=>k.l);
// Baumgruppen und Waldstücke außerhalb der Wälder (unregelmäßiger Umriss über Rauschen)
const GEHOELZ=[{x:580,z:-27,rx:15,rz:10},{x:226,z:50,rx:9,rz:7},{x:478,z:-306,rx:44,rz:27},{x:262,z:-300,rx:30,rz:46},{x:590,z:-352,rx:26,rz:34},{x:404,z:-572,rx:74,rz:18},{x:560,z:-590,rx:44,rz:20},
  {x:-96,z:-318,rx:104,rz:88},{x:-200,z:-420,rx:78,rz:70},{x:-20,z:-352,rx:46,rz:36},{x:-680,z:-420,rx:0,rz:0},{x:-250,z:-255,rx:66,rz:40},
  {x:-300,z:404,rx:0,rz:0},{x:-600,z:360,rx:78,rz:66},{x:-560,z:560,rx:64,rz:90},{x:-300,z:790,rx:120,rz:50},{x:60,z:850,rx:190,rz:30},{x:390,z:848,rx:140,rz:26},{x:560,z:620,rx:36,rz:44},{x:540,z:850,rx:80,rz:40},
  {x:820,z:210,rx:36,rz:120},{x:826,z:-120,rx:36,rz:110},{x:828,z:-420,rx:44,rz:110},{x:700,z:-650,rx:80,rz:74},{x:250,z:-712,rx:66,rz:54},{x:-430,z:-690,rx:62,rz:66},{x:-700,z:-650,rx:90,rz:70},{x:-846,z:-440,rx:50,rz:90},{x:-170,z:400,rx:38,rz:64},{x:-166,z:560,rx:32,rz:60}].filter(g=>g.rx);
// ---------- Moor und Rotwild-Wald ----------
const KOLKE=[[86,424,17,11],[160,398,12,9],[-20,452,14,18],[62,502,20,12],[300,506,16,12],[392,470,13,17],[372,604,21,15],[258,590,15,20],[150,652,22,14],[20,704,16,12],[-62,560,11,13],[330,700,18,13],[232,700,11,9],[420,706,12,10],[196,452,9,8]].map(([x,z,a,b],i)=>{const n=30,p=[];
  for(let k=0;k<n;k++){const w=k/n*6.2832,c=Math.cos(w),s=Math.sin(w),r=.62+.85*fbm(c*1.3+i*7.7,s*1.3-i*3.1,3)+.1*Math.sin(w*3+i);p.push([x+c*a*r,z+s*b*r])}return {x,z,p,r:Math.max(a,b)*1.5}});
const WALDWIESE={x:-512,z:52,rx:62,rz:42};                                // Brunftplatz
const wieseR=(x,z)=>{const w=WALDWIESE,dx=(x-w.x)/w.rx,dz=(z-w.z)/w.rz;return Math.hypot(dx,dz)*(1+.75*(fbm(x/27+9,z/27-4,2)-.5))};
// ---------- Lichtungen und Schneisen (Weihnachts-Update): zusätzliche offene Stellen im Waldstück und im Rotwild-Wald ----------
// hals = breiter Durchblick von der Kanzel Waldlichtung auf die Eichenlichtung. Lichtung: Mitte und Halbmesser. Schneise: Mittellinie und halbe Breite b (schwankt). Der Rand wird über Rauschen ausgefranst. Wirkt nur auf Wald, nie auf Höhe, Wege oder Felder.
const LICHTUNGEN=[{id:'west',f:'wald',name:'Eichenlichtung',x:-40,z:-85,rx:36,rz:27},{id:'ost',f:'wald',name:'Birkenlichtung',x:146,z:-4,rx:27,rz:25},{id:'rot',f:'rotwild',name:'Hirschlichtung',x:-424,z:-188,rx:43,rz:30}];
const SCHNEISEN=[{id:'s1',f:'wald',b:6,p:[[24,-79],[4,-81],[-14,-83],[-70,-86],[-98,-78],[-122,-79],[-143,-70]]},      // Blick von der Kanzel Waldlichtung über die Eichenlichtung bis zum Waldweg
  {id:'s2',f:'wald',b:6.5,p:[[143,64],[147,38],[152,10],[149,-40],[139,-84],[142,-128],[153,-160],[150,-186]]},             // vom Feldweg über die Birkenlichtung nach Norden
  {id:'s3',f:'rotwild',b:6.5,p:[[-622,-196],[-570,-214],[-508,-207],[-460,-194],[-392,-184],[-340,-166],[-286,-168],[-236,-182]]},
  {id:'s4',f:'rotwild',b:6,p:[[-352,-272],[-336,-226],[-340,-166],[-322,-112],[-326,-58],[-342,-8],[-334,40],[-340,70]]},
  {id:'s1a',f:'wald',b:17,hals:1,p:[[18,-79],[2,-81],[-16,-84]]}].map((s,i)=>{const l=s.l=natur(s.p,5,3,120+i);s.b0=[Math.min(...l.map(q=>q[0])),Math.max(...l.map(q=>q[0])),Math.min(...l.map(q=>q[1])),Math.max(...l.map(q=>q[1]))];return s});
// Abstand zum Rand der nächsten offenen Stelle in Metern: negativ = offen, 30 = weit weg
function offen(x,z){let v=30;for(let i=0;i<LICHTUNGEN.length;i++){const g=LICHTUNGEN[i],dx=(x-g.x)/g.rx,dz=(z-g.z)/g.rz;if(Math.abs(dx)>2.1||Math.abs(dz)>2.1)continue;v=Math.min(v,(Math.hypot(dx,dz)*(1+.8*(fbm(x/23+i*9,z/23-i*5,2)-.5))-1)*Math.min(g.rx,g.rz))}
  for(const s of SCHNEISEN){const b=s.b0;if(x<b[0]-32||x>b[1]+32||z<b[2]-32||z>b[3]+32)continue;const d=abst(s.l,x,z,32);if(d<32)v=Math.min(v,d-s.b*(.62+.85*vnoise(x/21+s.b,z/21)))}
  return v<14?v+(fbm(x/6.5+3,z/6.5-8,2)-.5)*5:v}
const BRUNFTWIESE={x:-268,z:-320,rx:42,rz:33};                             // stille Wiese in den Gutsfeldern (Damwild, Oktober/November)
// Feste Wechsel der Sauen: vom Einstand im Moor über den Weg ins Feld (revier_spiel.js, Zug der Sauen)
const WECHSEL=[{id:'w1',feld:'suedwest',p:[[-46,424],[-92,412],[-140,404],[-178,398],[-208,392],[-238,384],[-262,372]]},{id:'w2',feld:'suedwest',p:[[-62,492],[-108,494],[-152,486],[-196,470],[-222,456],[-244,440],[-268,430]]},
  {id:'w3',feld:'suedwest2',p:[[-52,604],[-98,592],[-144,580],[-180,584],[-208,592],[-236,604],[-262,612]]}].map((w,i)=>Object.assign(w,{l:natur(w.p,5,2.2,90+i)}));
const dickung=(x,z)=>fbm(x/44+31,z/44-17,2);                              // > 0,6 = Dickung (junger, dichter Bestand)
// ---------- Ort Haasenbrück: Grundstücke an der Straße, leicht verschieden ----------
const ORT={name:'Haasenbrück',x0:336,x1:618,lots:[]};
{const B=[22.5,23,22,23.5,22],form=[[0,3,1,2,0],[2,0,3,1,0]],rnd=zufall(77);
  for(const s of [0,1]){let x=ORT.x0+(s?3:0);for(let i=0;i<5;i++){const w=B[i]*1.95,xm=x+w/2,sg=s?-1:1,zS=strZ(xm),z0=zS+sg*4.6,z1=zS+sg*(38.5+rnd()*5);   // s=0: Südseite (zur Jagd hin), s=1: Nordseite
    ORT.lots.push({x0:x+.4,x1:x+w-.4,z0:Math.min(z0,z1),z1:Math.max(z0,z1),sg,form:form[s][i],hx:xm+(rnd()-.5)*4,hz:zS+sg*(17+rnd()*4),nr:ORT.lots.length});x+=w}}}
const lotAn=(x,z,m)=>{m=m||0;for(const l of ORT.lots)if(x>l.x0-m&&x<l.x1+m&&z>l.z0-m&&z<l.z1+m)return l;return null};
const strasseAn=(x,z,m)=>x>STR.l[0][0]&&x<STR.l[STR.l.length-1][0]&&Math.abs(z-strZ(x))<STR.b+3+(m||0)&&abst(STR.l,x,z,12+(m||0))<STR.b+(m||0);
// ---------- Raster ----------
const oBE=(x,z)=>{const i=Math.floor(x-BE.x0),j=Math.floor(z-BE.z0);return i<0||j<0||i>=BE.w||j>=BE.h?-1:j*BE.w+i};
let FA=null,DW=null,DS=null,DG=null,FS=null;   // Fläche (1–7, 0 fremd, 9 außerhalb der Karte, +128 = an einer Grenze) · Abstand zu Weg/Straße/Grenze (1/20 m) · weiche Feldmaske (0–255)
// Vieleck zeilenweise füllen
function fuellen(p,set){let z0=1e9,z1=-1e9;for(const q of p){z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}for(let j=Math.max(0,Math.floor(z0-BE.z0));j<=Math.min(BE.h-1,z1-BE.z0);j++){const zz=BE.z0+j+.5,X=[];for(let i=0,k=p.length-1;i<p.length;k=i++){const A=p[i],B=p[k];if((A[1]>zz)!==(B[1]>zz))X.push((B[0]-A[0])*(zz-A[1])/(B[1]-A[1])+A[0])}
  X.sort((q,r)=>q-r);for(let k=0;k+1<X.length;k+=2)for(let i=Math.max(0,Math.ceil(X[k]-BE.x0-.5));i<BE.w&&BE.x0+i+.5<X[k+1];i++)set(j*BE.w+i,i,j)}}
// Abstand zu einer Linie in ein Raster schreiben (nur bis R Meter)
function abstandMalen(l,R,cb,x0,z0,st,w,h){for(let q=1;q<l.length;q++){const ax=l[q-1][0],az=l[q-1][1],bx=l[q][0],bz=l[q][1],dx=bx-ax,dz=bz-az,L=dx*dx+dz*dz||1e-9,i0=Math.max(0,Math.floor((Math.min(ax,bx)-R-x0)/st)),i1=Math.min(w-1,Math.ceil((Math.max(ax,bx)+R-x0)/st)),j0=Math.max(0,Math.floor((Math.min(az,bz)-R-z0)/st)),j1=Math.min(h-1,Math.ceil((Math.max(az,bz)+R-z0)/st));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=x0+i*st,z=z0+j*st,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/L)),d=Math.hypot(x-ax-dx*t,z-az-dz*t);if(d<R)cb(j*w+i,d,x,z)}}}
const kleiner=A=>(o,d)=>{const v=d*20;if(v<A[o])A[o]=v};
function rasterFein(){const n=BE.w*BE.h,a=BE.a=new Uint8Array(n);FA=new Uint8Array(n).fill(9);DW=new Uint8Array(n).fill(255);DS=new Uint8Array(n).fill(255);DG=new Uint8Array(n).fill(255);FS=new Uint8Array(n);
  fuellen(KARTE,o=>{FA[o]=0});for(const f of FL)fuellen(f.poly,o=>{FA[o]=f.nr});
  const X=BE.x0+.5,Z=BE.z0+.5,mal=(l,R,cb)=>abstandMalen(l,R,cb,X,Z,1,BE.w,BE.h);
  for(const k of LINIEN)mal(k.l,6,kleiner(DG));mal([...KARTE,KARTE[0]],6,kleiner(DG));
  for(let o=0;o<n;o++)if(DG[o]<30)FA[o]|=128;for(const k in KANTEN)if(KANTEN[k].neu)mal(KANTEN[k].l,1.5,o=>{FA[o]|=128});   // neue Grenzen zählen nur für die Flächen, nicht für Felder und Wald
  // Wege: Breite wechselt leicht (über Rauschen in den Abstand eingerechnet)
  for(const w of WEGE)mal(w.l,11,(o,d,x,z)=>{const v=(d+(1.6-w.b-(w.moor?(vnoise(x/19+7,z/19)-.5)*1.5:0))*.8+(vnoise(x/9,z/9)-.5)*.5)*20;if(v<DW[o])DW[o]=Math.max(0,v)});mal(STR.l,12,kleiner(DS));
  // Felder: grober Umriss minus Abstände, dann weichzeichnen (runde Ecken) und Rand leicht ausfransen
  const T=new Float32Array(n);for(const h of HECKEN)if(!h.g)mal(h.l,4.2,o=>{a[o]=BC.HECKE});
  for(const f of FELDER.concat(WIESEN)){const fn=f.f?BY[f.f].nr:0,b=f.b={x0:1e9,x1:-1e9,z0:1e9,z1:-1e9},wi=f.art==='wiese';for(const [x,z] of f.p){b.x0=Math.min(b.x0,x);b.x1=Math.max(b.x1,x);b.z0=Math.min(b.z0,z);b.z1=Math.max(b.z1,z)}f.mx=(b.x0+b.x1)/2;f.mz=(b.z0+b.z1)/2;
    fuellen(f.p,(o,i,j)=>{const x=BE.x0+i+.5,z=BE.z0+j+.5;if((FA[o]&127)!==fn||DG[o]<84||DW[o]<86||DS[o]<150||platzAn(x,z,9)||lotAn(x,z,5)||a[o])return;T[o]=1});
    const i0=Math.max(8,Math.floor(b.x0-BE.x0)-8),i1=Math.min(BE.w-9,Math.ceil(b.x1-BE.x0)+8),j0=Math.max(8,Math.floor(b.z0-BE.z0)-8),j1=Math.min(BE.h-9,Math.ceil(b.z1-BE.z0)+8),R=4,D=2*R+1,row=new Float32Array(Math.max(i1-i0,j1-j0)+1);
    for(let q=0;q<2;q++){for(let j=j0;j<=j1;j++){let s=0;for(let i=i0-R;i<i0+R;i++)s+=T[j*BE.w+i];for(let i=i0;i<=i1;i++){s+=T[j*BE.w+i+R]||0;row[i-i0]=s/D;s-=T[j*BE.w+i-R]||0}for(let i=i0;i<=i1;i++)T[j*BE.w+i]=row[i-i0]}
      for(let i=i0;i<=i1;i++){let s=0;for(let j=j0-R;j<j0+R;j++)s+=T[j*BE.w+i];for(let j=j0;j<=j1;j++){s+=T[(j+R)*BE.w+i]||0;row[j-j0]=s/D;s-=T[(j-R)*BE.w+i]||0}for(let j=j0;j<=j1;j++)T[j*BE.w+i]=row[j-j0]}}
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const o=j*BE.w+i;let s=T[o];T[o]=0;if(s<.12)continue;const x=BE.x0+i+.5,z=BE.z0+j+.5;s+=((fbm(x/11+f.nr,z/11,2)-.5)*.34+(hsh(i,j,f.nr)-.5)*.05)*(s<.97?1:0);if(!wi)FS[o]=Math.max(FS[o],Math.min(255,Math.max(0,s*255)));if(s>.5&&!a[o]){a[o]=f.nr;f.m2++}}}
  // Feldrand, Hecken, Gräben, Wege, Straße, Gärten, Plätze, Wasser
  for(let o=0;o<n;o++)if((!a[o]||a[o]===BC.HECKE)&&FS[o]>14)a[o]=BC.RAND;else if(a[o]===BC.HECKE)a[o]=0;
  for(const h of HECKEN)mal(h.l,1.6,o=>{a[o]=BC.HECKE});for(const g of GRAEBEN)mal(g,1.1,o=>{a[o]=BC.GRABEN});
  for(let o=0;o<n;o++){if(DW[o]<38)a[o]=BC.WEG;if(DS[o]<84)a[o]=BC.STR}
  for(const l of ORT.lots)for(let x=l.x0;x<l.x1;x++)for(let z=l.z0;z<l.z1;z++){const o=oBE(x,z);if(DS[o]>=84)a[o]=BC.GARTEN}
  for(const p of PLAETZE)for(let u=-p.w/2-1;u<=p.w/2+1;u+=.5)for(let v=-p.d/2-1;v<=p.d/2+1;v+=.5){const c=Math.cos(p.dreh),s=Math.sin(p.dreh),o=oBE(p.x+u*c-v*s,p.z+u*s+v*c);if(o>=0&&a[o]!==BC.WEG&&a[o]!==BC.STR)a[o]=BC.PLATZ}
  for(const k of KOLKE)fuellen(k.p,o=>{if(DW[o]>70)a[o]=BC.WASSER})}
const belag=(x,z)=>{const o=oBE(x,z);if(!BE.a)raster();return o<0?0:BE.a[o]};
// Fläche an einem Punkt: Raster, nur direkt an der Grenze genau am Vieleck
function flaecheNr(x,z){if(!FA)raster();const o=oBE(x,z);if(o<0)return 9;const v=FA[o];if(v<128)return v;for(const f of FL)if(x>f.b.x0&&x<f.b.x1&&z>f.b.z0&&z<f.b.z1&&inPoly(f.poly,x,z))return f.nr;return (v&127)===9||DGR(o)?inPoly(KARTE,x,z)?0:9:0}
const DGR=o=>{const x=o%BE.w,z=(o/BE.w)|0;for(let j=-3;j<=3;j+=3)for(let i=-3;i<=3;i+=3)if((FA[o+j*BE.w+i]&127)===9)return true;return false};
const flaeche=(x,z)=>{const n=flaecheNr(x,z);return n&&n<9?FL[n-1]:null};
const eigen=(x,z)=>{const f=flaeche(x,z);return !!f&&besitz.has(f.id)};
const drin=(x,z)=>flaecheNr(x,z)!==9;                                       // innerhalb der bespielbaren Karte
const ackerAn=(x,z)=>{const n=belag(x,z);return n>0&&n<BC.WIESE?NR[n]:null};
const feldAn=(x,z)=>NR[belag(x,z)]||null;
const wegAbst=(x,z)=>{if(!DW)raster();const o=oBE(x,z);return o<0?12:DW[o]/20};             // Abstand zur Wegmitte (höchstens 11 m)
const wegAn=(x,z,m)=>wegAbst(x,z)<1.75+(m||0);
const imMoor=(x,z)=>flaecheNr(x,z)===4;
const weich=(x,z)=>imMoor(x,z)&&wegAbst(x,z)>2.6;                            // weicher Moorboden (nicht auf dem Damm)
// Nächster Punkt innerhalb der eigenen Flächen (m Meter von der Grenze entfernt)
function eigenPunkt(x,z,m){m=m==null?6:m;let b=null,bd=1e9;for(const f of FL)if(besitz.has(f.id)){const p=f.poly;for(let i=0,j=p.length-1;i<p.length;j=i++){const A=p[j],B=p[i],dx=B[0]-A[0],dz=B[1]-A[1],L=dx*dx+dz*dz||1e-9,t=Math.max(0,Math.min(1,((x-A[0])*dx+(z-A[1])*dz)/L)),qx=A[0]+dx*t,qz=A[1]+dz*t,d=Math.hypot(qx-x,qz-z);if(d<bd){const l=Math.sqrt(L);for(const s of [1,-1]){const ux=qx-dz/l*m*s,uz=qz+dx/l*m*s;if(eigen(ux,uz)){bd=d;b=[ux,uz];break}}}}}
  return b||[ISLE.lodge.x+4,ISLE.lodge.z+16]}
// ---------- Höhe ----------
const RG={st:4,x0:WELT.x0,z0:WELT.z0,w:WELT.n*K/ZELLE+1,rand:null,innen:null,kolk:null,moor:null};   // 4-m-Raster: Abstand zum Kartenrand, zu Flächengrenzen, zum Wasser
function rasterGrob(){const w=RG.w,n=w*w;RG.rand=new Float32Array(n).fill(64);RG.innen=new Float32Array(n).fill(30);RG.kolk=new Float32Array(n).fill(9);RG.moor=new Float32Array(n).fill(72);const m=A=>(o,d)=>{if(d<A[o])A[o]=d};
  abstandMalen([...KARTE,KARTE[0]],64,m(RG.rand),RG.x0,RG.z0,4,w,w);for(const k of LINIEN)abstandMalen(k.l,30,m(RG.innen),RG.x0,RG.z0,4,w,w);abstandMalen([...BY.moor.poly,BY.moor.poly[0]],72,m(RG.moor),RG.x0,RG.z0,4,w,w);for(const k of KOLKE)abstandMalen([...k.p,k.p[0]],9,m(RG.kolk),RG.x0,RG.z0,4,w,w)}
const rg=(A,x,z,leer)=>{const i=Math.round((x-RG.x0)/4),j=Math.round((z-RG.z0)/4);return !A||i<0||j<0||i>=RG.w||j>=RG.w?leer:A[j*RG.w+i]};
function aussen(x,z){const dx=Math.max(-900-x,0,x-880),dz=Math.max(-790-z,0,z-880);return Math.hypot(dx,dz)}
function roh(x,z){const a=aussen(x,z);return 13+fbm(x/250+3,z/250+9,3)*25+(a>10?smooth(10,430,a)*(6+34*fbm(x/300-7,z/300+4,3)):0)+(fbm(x/38+2,z/38-6,2)-.5)*1.5}
const strProf=[];for(let i=0;i<=135;i++){const x=-1350+i*20;let h=0;for(let k=-3;k<=3;k++)h+=roh(x+k*12,strZ(x+k*12));strProf.push(h/7)}
const strH=x=>{const f=Math.max(0,Math.min(134.999,(x+1350)/20)),i=Math.floor(f);return strProf[i]+(strProf[i+1]-strProf[i])*(f-i)};
const EBEN=[{x:ISLE.lodge.x+4,z:ISLE.lodge.z,rx:44,rz:38,w:1},{x:44,z:-74,rx:50,rz:38,w:.8},{x:92,z:-72,rx:12,rz:12,w:.95,wie:1},{x:-34,z:-432,rx:52,rz:46,w:1},{x:-85,z:98,rx:16,rz:15,w:1,wie:0},{x:WALDWIESE.x,z:WALDWIESE.z,rx:66,rz:46,w:.7}];
for(const e of EBEN){if(e.wie!=null){e.h=EBEN[e.wie].h;continue}let h=0;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)h+=roh(e.x+i*e.rx*.3,e.z+j*e.rz*.3);e.h=h/25}
let MH=0;{const b=BY.moor.b;let n=0;for(let i=0;i<=8;i++)for(let j=0;j<=6;j++){MH+=roh(b.x0+(b.x1-b.x0)*i/8,b.z0+(b.z1-b.z0)*j/6);n++}MH=MH/n-1.5}
const MW=MH-.55;                                                             // Wasserspiegel im Moor
function hoehe(x,z){let h=roh(x,z);
  // Moor: fast eben, kleine Bulten, Damm leicht erhöht, Kolke tiefer
  {const b=BY.moor.b,q=Math.max(b.x0-x,x-b.x1,b.z0-z,z-b.z1);if(q<70){const inn=inPoly(BY.moor.poly,x,z),d=rg(RG.moor,x,z,72)*(inn?-1:1),w=1-smooth(-12,70,d);h+=(MH-h)*w;if(inn){h+=(fbm(x/7,z/7,2)-.5)*.5*w;const o=oBE(x,z),dw=o<0?12:DW[o]/20;h+=.55*(1-smooth(2.2,5,dw));
      for(const k of KOLKE){if(Math.abs(x-k.x)>k.r+9||Math.abs(z-k.z)>k.r+9)continue;const r=rg(RG.kolk,x,z,9),i=inPoly(k.p,x,z);if(i)h=Math.min(h,MW-.15-1.3*smooth(0,6,r));else if(r<9)h+=(MW+.18-h)*(1-smooth(1,9,r))}}}}
  for(const e of EBEN){const q=Math.hypot((x-e.x)/e.rx,(z-e.z)/e.rz);if(q<1.6)h+=(e.h-h)*e.w*(1-smooth(.8,1.6,q))}
  const ds=Math.abs(z-strZ(x));if(ds<95){const ort=smooth(300,330,x)*(1-smooth(618,650,x)),r=6+38*ort,w=1-smooth(r,r+44,ds);h+=(strH(x)-h)*w}
  for(const p of PLAETZE)if(p.eben&&Math.abs(x-p.x)<40&&Math.abs(z-p.z)<40){const c=Math.cos(p.dreh),s=Math.sin(p.dreh),dx=x-p.x,dz=z-p.z,q=Math.hypot(Math.max(0,Math.abs(dx*c+dz*s)-p.w/2),Math.max(0,Math.abs(-dx*s+dz*c)-p.d/2));h+=(strH(p.x)-h)*(1-smooth(4,13,q))*smooth(4,8,ds)}   // Höfe von Metzger und Baustoffhandel sind eben
  const dr=rg(RG.rand,x,z,64);if(dr<9&&ds>9)h-=1.5*(1-smooth(.5,6,dr));    // Graben am Kartenrand
  return h}
// ---------- Walddichte (> 0,55 = Wald, wie auf der Insel) ----------
function waldRoh(x,z){const n=fbm(x/60+13,z/60-8,3),kante=(fbm(x/21+4,z/21+2,2)-.5)*16,nr=FA?flaecheNr(x,z):0,bd=rg(RG.innen,x,z,30);let f;
  if(nr===1){f=.66+(n-.5)*.42;if(x>-170)f*=.35+.65*smooth(2,15,bd+kante*.7)}                                  // Waldstück, zu den Nachbarn weicher Rand
  else if(nr===5){const dk=dickung(x,z);f=dk>.6?.86:.67+(n-.5)*.2;const w=wieseR(x,z);f*=smooth(.92,1.18,w)*.94+.06}
  else if(nr===4){f=.1+1.15*Math.max(0,fbm(x/46-9,z/46+14,3)-.34);if(bd<26)f=Math.max(f,.62*(1-smooth(12,26,bd+kante))*(x<-60||z>720?1:.4))}
  else if(nr===2||nr===3)f=.12+n*.2;
  else if(nr===9){const dr=rg(RG.rand,x,z,64),q=fbm(x/150+40,z/150-20,3)+.1;f=Math.max(q,.78-Math.max(0,dr-50)/50*.6+(n-.5)*.3)}      // hinter dem Kartenrand dichter Wald
  else{f=.1+smooth(.56,.66,fbm(x/120+40,z/120-20,3))*.6+(n-.5)*.12;const dr=rg(RG.rand,x,z,64);f=Math.max(f,.74*(1-smooth(10,34,dr+kante*1.2)))}
  for(const g of GEHOELZ){const dx=(x-g.x)/g.rx,dz=(z-g.z)/g.rz;if(Math.abs(dx)>1.7||Math.abs(dz)>1.7)continue;const e=Math.hypot(dx,dz)*(1+1.1*(fbm(x/29+g.x,z/29,2)-.5));if(e<1.15)f=Math.max(f,.76*(1-smooth(.75,1.15,e)))}
  const L=ISLE.lodge,d=Math.hypot(x-L.x-6,(z-L.z)*1.12)/L.r;if(d<1.5)f*=smooth(.92,1.45,d+kante*.012);
  for(const k of ISLE.kanz){const e=isleClEll(k.cl,x,z);if(e<1)f*=smooth(.8,1,e)*.5;else if(e<k.ring)f=Math.max(f,k.dense*(1-smooth(k.ring*.55,k.ring,e)));const dk=Math.hypot(x-k.x,z-k.z);if(dk<7)f*=dk/7}
  const ds=Math.abs(z-strZ(x));if(ds<30)f*=smooth(6,24,ds+kante*.5);
  const o=oBE(x,z);if(o>=0&&DW){const a=DW[o]/20;if(a<6)f*=smooth(2,6,a);if(FS[o]>8)f=Math.min(f,.1);else for(const [i,j] of [[6,0],[-6,0],[0,6],[0,-6]]){const q=FS[o+j*BE.w+i];if(q>100)f=Math.min(f,.5)}if(BE.a[o]===BC.WASSER)f=0}
  if(lotAn(x,z,9))f=Math.min(f,.1);const pl=platzAn(x,z,8);if(pl)f=Math.min(f,platzAn(x,z,3)?0:.3);
  if(x>-10&&x<34&&z>-466&&z<-402)f=Math.min(f,.1);                          // freier Blick vom Lodge-Grundstück aufs Feld
  if(x>-66&&x<-2&&z>-512&&z<-455)f=Math.min(f,.1);                          // und von der Landstraße auf die Vorderseite der Lodge
  return Math.max(0,Math.min(1,f))}
// Nachbar-Felder außerhalb der Karte (nur Farbe, grob): Streifen-Muster, damit die Ferne nach Kulturlandschaft aussieht
const NF=[[.55,.5,.25],[.62,.55,.3],[.33,.42,.16],[.42,.5,.2],[.36,.29,.2],[.5,.52,.24]];
function nachbarFeld(x,z){if(FA&&flaecheNr(x,z)!==9)return null;const a=.32,c=Math.cos(a),s=Math.sin(a),k=(fbm(x/90,z/90,2)-.5)*.3,u=(x*c-z*s)/170+k,v=(x*s+z*c)/115-k,iu=Math.floor(u),iv=Math.floor(v+(iu&1)*.43),fu=u-iu,fv=v+(iu&1)*.43-iv;
  if(fu<.03||fu>.97||fv<.04||fv>.96)return null;return NF[Math.floor(hsh(iu,iv,5)*NF.length)%NF.length]}
// ---------- Raster einmal beim ersten Aufbau (Höhe + Wald je 4 m) ----------
const R4={n:WELT.n*K/ZELLE,H:null,F:null,A:null};                            // A = Wald ohne die neuen Lichtungen und Schneisen (danach stehen die alten Bäume)
let laeuft=false;function raster(){if(R4.H||laeuft)return;laeuft=true;rasterGrob();rasterFein();const n=R4.n,w=n+1,H=new Float32Array(w*w),F=new Float32Array(w*w),A=new Float32Array(w*w);
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=WELT.x0+i*ZELLE,z=WELT.z0+j*ZELLE;H[j*w+i]=hoehe(x,z);const f=A[j*w+i]=waldRoh(x,z),v=f>.2?offen(x,z):30;F[j*w+i]=v<11?f*(.2+.8*smooth(-1,11,v)):f}
  R4.H=H;R4.A=A;R4.F=F}
function hoeheAn(x,z){const n=R4.n,fx=(x-WELT.x0)/ZELLE,fz=(z-WELT.z0)/ZELLE;if(!(fx>=0&&fz>=0&&fx<n&&fz<n))return hoehe(x,z);
  const ix=Math.floor(fx),iz=Math.floor(fz),u=fx-ix,v=fz-iz,w=n+1,H=R4.H,a=H[iz*w+ix],b=H[iz*w+ix+1],c=H[(iz+1)*w+ix],d=H[(iz+1)*w+ix+1];return u+v<1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)}
const waldAn=(x,z)=>waldAus(R4.F,x,z),waldAlt=(x,z)=>waldAus(R4.A,x,z);
function waldAus(F,x,z){const n=R4.n,fx=(x-WELT.x0)/ZELLE,fz=(z-WELT.z0)/ZELLE;if(!F||!(fx>=0&&fz>=0&&fx<n&&fz<n))return waldRoh(x,z);
  const ix=Math.floor(fx),iz=Math.floor(fz),u=fx-ix,v=fz-iz,w=n+1,o=iz*w+ix;return (F[o]*(1-u)+F[o+1]*u)*(1-v)+(F[o+w]*(1-u)+F[o+w+1]*u)*v}
return {SEED,K,ZELLE,WELT,BE,BC,FL,BY,KANTEN,KARTE,PLAETZE,ALTBAU,platzAn,besitz,flaeche,flaecheNr,eigen,drin,eigenPunkt,zufall,kZufall,WEGE,STR,strZ,strH,abst,glatt,natur,FELDER,ACKER,WIESEN,NR,GASSE,gasseAn,inPoly,feldAn,ackerAn,HECKEN,GRAEBEN,GEHOELZ,KOLKE,MW,WALDWIESE,BRUNFTWIESE,WECHSEL,wieseR,dickung,ORT,lotAn,strasseAn,wegAn,wegAbst,imMoor,weich,aussen,hoehe,nachbarFeld,R4,raster,hoeheAn,waldAn,waldAlt,offen,LICHTUNGEN,SCHNEISEN,belag,oBE,
  get DW(){return DW},get DS(){return DS},get FS(){return FS},get DG(){return DG},get FA(){return FA},rand:(x,z)=>rg(RG.rand,x,z,64),grenzAbst:(x,z)=>rg(RG.innen,x,z,30),moorAbst:(x,z)=>rg(RG.moor,x,z,72),T:{}};
})();
// Walddichte für alle Spiel-Teile (Wild, Sicht, Schritte, Minikarte)
forestD=function(x,z){return REVIER.waldAn(x,z)};
