'use strict';
// ===================== Gehen aus Video: Schritt-Bewegung für alles Wild aus dem Hirsch-Modell =====================
// Rotwild, Rehwild und Damwild gehen mit der Bewegung aus dem Reh-Video (Prüfseite test/gehen_video.html, 11.12.2026).
// Übertragen werden Winkel: Unterarm, Röhre, Fessel und Huf je Bild aus dem Video; Schulter/Oberarm und Oberschenkel/Unterschenkel
// per Zwei-Knochen-Rechnung (Gelenk immer vorn, nie ganz gestreckt). Wo der Huf steht, bestimmt weiter gangarten.js (Tritt fest am Boden).
// Rumpf und Kopf bewegen sich mit 20 % der Bewegung aus dem Video. Trab, Galopp, Fluchtsprünge bleiben wie in gangarten.js.
// Wird nach gangarten.js geladen; gangarten.js ruft GEHV.init / GEHV.koerper / GEHV.bein / GEHV.fern / GEHV.kopf auf.
// Einziger neuer globaler Name: GEHV.
const GEHV=(()=>{
const DAT={"quelle":"Video 1,49 s, 60 Bilder/s; Zyklus F16\u2013F86 (70 Bilder); Gelenke in 16 Bildern markiert, Fourier-gegl\u00e4ttet","n":72,"tdF":0.6643,"dutyF":0.6357,"tdH":0.4143,"dutyH":0.7286,"schritt":132.02,"zyklusReh":1.1666666666666667,"rehWiderrist":0.7,"k":0.14529,"tief":0,"xcV":31,"xcH":-51,"minBeug":15,"v":{"unterarm":[0.36,-0.38,-0.86,-1.23,-1.66,-2.28,-3.19,-4.43,-5.97,-7.75,-9.64,-11.49,-13.14,-14.43,-15.23,-15.44,-15.0,-13.88,-12.13,-9.78,-6.92,-3.62,0.05,4.05,8.35,12.96,17.92,23.25,28.99,35.17,41.76,48.69,55.84,63.04,70.05,76.59,82.37,87.12,90.57,92.52,92.86,91.57,88.73,84.52,79.21,73.14,66.69,60.26,54.2,48.83,44.37,40.95,38.6,37.22,36.64,36.63,36.9,37.15,37.11,36.56,35.35,33.4,30.73,27.44,23.7,19.7,15.69,11.87,8.44,5.54,3.23,1.53],"roehre":[-1.46,-3.5,-5.35,-6.99,-8.4,-9.59,-10.54,-11.27,-11.8,-12.15,-12.38,-12.52,-12.64,-12.82,-13.12,-13.63,-14.43,-15.58,-17.13,-19.12,-21.53,-24.34,-27.47,-30.82,-34.25,-37.59,-40.65,-43.24,-45.17,-46.26,-46.38,-45.42,-43.33,-40.12,-35.86,-30.66,-24.69,-18.15,-11.28,-4.31,2.52,9.0,14.92,20.16,24.61,28.21,30.96,32.91,34.12,34.68,34.72,34.34,33.66,32.77,31.74,30.62,29.46,28.24,26.98,25.64,24.21,22.66,20.96,19.11,17.1,14.95,12.67,10.3,7.88,5.44,3.05,0.73],"fessel":[16.34,15.49,14.25,12.64,10.72,8.56,6.24,3.83,1.39,-1.05,-3.48,-5.93,-8.47,-11.19,-14.19,-17.61,-21.55,-26.11,-31.34,-37.25,-43.82,-50.93,-58.45,-66.17,-73.86,-81.27,-88.13,-94.19,-99.23,-103.07,-105.59,-106.7,-106.41,-104.75,-101.83,-97.77,-92.76,-86.97,-80.58,-73.79,-66.76,-59.63,-52.55,-45.61,-38.9,-32.5,-26.45,-20.81,-15.61,-10.89,-6.68,-2.98,0.2,2.85,5.0,6.69,7.98,8.94,9.64,10.18,10.64,11.09,11.6,12.2,12.9,13.68,14.51,15.32,16.03,16.57,16.84,16.78],"huf":[5.01,4.55,4.17,3.83,3.47,3.05,2.5,1.76,0.77,-0.52,-2.17,-4.21,-6.68,-9.59,-12.96,-16.77,-21.01,-25.64,-30.6,-35.85,-41.29,-46.84,-52.41,-57.9,-63.21,-68.22,-72.84,-76.96,-80.5,-83.38,-85.52,-86.87,-87.39,-87.06,-85.87,-83.84,-81.0,-77.39,-73.08,-68.14,-62.67,-56.77,-50.54,-44.09,-37.54,-31.0,-24.58,-18.39,-12.52,-7.05,-2.05,2.42,6.32,9.62,12.31,14.4,15.91,16.87,17.33,17.34,16.96,16.26,15.32,14.2,12.97,11.69,10.42,9.22,8.11,7.12,6.28,5.58]},"h":{"roehre":[-18.0,-19.82,-21.49,-22.94,-24.12,-24.98,-25.48,-25.59,-25.28,-24.56,-23.41,-21.86,-19.9,-17.57,-14.88,-11.87,-8.57,-5.03,-1.29,2.58,6.53,10.48,14.35,18.08,21.57,24.76,27.58,29.99,31.95,33.44,34.47,35.05,35.24,35.07,34.62,33.96,33.14,32.22,31.27,30.31,29.35,28.42,27.49,26.54,25.55,24.49,23.31,22.01,20.57,19.0,17.29,15.48,13.61,11.71,9.83,8.01,6.27,4.65,3.15,1.77,0.49,-0.73,-1.91,-3.11,-4.36,-5.7,-7.15,-8.74,-10.45,-12.27,-14.17,-16.1],"fessel":[-2.68,-4.31,-6.28,-8.56,-11.12,-13.9,-16.83,-19.86,-22.9,-25.9,-28.78,-31.47,-33.9,-36.02,-37.76,-39.07,-39.9,-40.2,-39.96,-39.16,-37.8,-35.91,-33.53,-30.74,-27.61,-24.26,-20.78,-17.3,-13.93,-10.76,-7.88,-5.36,-3.23,-1.48,-0.1,0.96,1.76,2.39,2.92,3.43,4.0,4.66,5.43,6.32,7.3,8.31,9.3,10.19,10.92,11.41,11.62,11.51,11.09,10.37,9.4,8.24,6.97,5.67,4.42,3.3,2.35,1.62,1.11,0.81,0.68,0.66,0.67,0.64,0.49,0.13,-0.48,-1.41],"huf":[-12.13,-14.87,-17.55,-20.12,-22.54,-24.76,-26.76,-28.49,-29.94,-31.09,-31.91,-32.4,-32.56,-32.4,-31.92,-31.13,-30.07,-28.76,-27.23,-25.51,-23.65,-21.66,-19.6,-17.5,-15.4,-13.32,-11.29,-9.35,-7.51,-5.78,-4.19,-2.73,-1.41,-0.22,0.84,1.78,2.62,3.38,4.06,4.69,5.28,5.85,6.42,6.99,7.58,8.19,8.83,9.48,10.14,10.81,11.47,12.09,12.67,13.16,13.57,13.84,13.97,13.93,13.69,13.24,12.56,11.64,10.48,9.07,7.42,5.54,3.44,1.14,-1.31,-3.91,-6.6,-9.35]},"swV":{"s":[0.0,0.053,0.101,0.143,0.178,0.21,0.25,0.303,0.357,0.403,0.442,0.483,0.538,0.607,0.669,0.711,0.747,0.785,0.834,0.885,0.926,0.962,0.989,0.998,1.0],"h":[0.0,2.97,5.44,7.2,8.42,9.39,10.29,11.13,11.89,12.5,12.95,13.53,15.1,18.14,20.13,20.27,20.34,20.36,18.65,15.44,12.91,11.46,9.92,6.82,0.0]},"swH":{"s":[0.0,0.053,0.097,0.128,0.15,0.168,0.189,0.219,0.258,0.3,0.337,0.366,0.391,0.416,0.449,0.495,0.553,0.609,0.653,0.685,0.713,0.748,0.803,0.891,1.0],"h":[0.0,1.82,3.43,4.75,5.85,6.84,7.83,9.02,10.47,11.73,12.34,12.17,11.71,11.21,10.92,10.79,10.68,10.61,10.61,10.77,11.01,11.19,10.5,6.17,0.0]},"rumpf":{"nicken":[3.43,3.93,4.27,4.45,4.46,4.3,4.0,3.56,3.01,2.39,1.72,1.02,0.33,-0.34,-0.98,-1.58,-2.12,-2.61,-3.05,-3.43,-3.76,-4.01,-4.2,-4.29,-4.28,-4.16,-3.91,-3.53,-3.0,-2.35,-1.57,-0.69,0.25,1.22,2.18,3.09,3.9,4.57,5.07,5.38,5.49,5.39,5.1,4.63,4.02,3.29,2.49,1.64,0.78,-0.06,-0.85,-1.59,-2.24,-2.81,-3.29,-3.68,-3.97,-4.17,-4.27,-4.26,-4.15,-3.93,-3.59,-3.14,-2.58,-1.93,-1.18,-0.38,0.45,1.28,2.08,2.81],"heben":[-0.87,-0.93,-0.94,-0.92,-0.86,-0.77,-0.65,-0.52,-0.37,-0.21,-0.06,0.09,0.23,0.36,0.47,0.57,0.66,0.73,0.79,0.84,0.87,0.89,0.89,0.87,0.83,0.75,0.65,0.52,0.36,0.17,-0.03,-0.25,-0.47,-0.69,-0.89,-1.07,-1.22,-1.33,-1.39,-1.4,-1.37,-1.29,-1.17,-1.01,-0.83,-0.63,-0.42,-0.2,0.01,0.21,0.4,0.57,0.72,0.85,0.96,1.04,1.09,1.12,1.11,1.08,1.02,0.93,0.81,0.66,0.49,0.3,0.1,-0.1,-0.3,-0.48,-0.64,-0.77],"kopf_hoch":[-0.5,-0.24,0.01,0.27,0.51,0.75,0.98,1.18,1.36,1.5,1.59,1.63,1.61,1.53,1.38,1.17,0.9,0.59,0.25,-0.1,-0.45,-0.78,-1.08,-1.33,-1.53,-1.66,-1.72,-1.72,-1.66,-1.54,-1.36,-1.15,-0.89,-0.6,-0.29,0.03,0.37,0.71,1.05,1.38,1.69,1.98,2.22,2.42,2.56,2.62,2.61,2.52,2.34,2.08,1.74,1.34,0.88,0.4,-0.1,-0.59,-1.05,-1.47,-1.82,-2.1,-2.3,-2.42,-2.46,-2.43,-2.33,-2.18,-1.99,-1.77,-1.53,-1.27,-1.01,-0.76],"kopf_vor":[2.29,2.15,1.96,1.72,1.43,1.12,0.78,0.43,0.08,-0.27,-0.59,-0.9,-1.17,-1.39,-1.57,-1.7,-1.76,-1.76,-1.7,-1.57,-1.39,-1.14,-0.84,-0.51,-0.14,0.25,0.64,1.02,1.39,1.71,1.99,2.22,2.38,2.47,2.49,2.43,2.29,2.09,1.82,1.49,1.12,0.7,0.25,-0.21,-0.67,-1.13,-1.56,-1.96,-2.31,-2.61,-2.84,-2.99,-3.07,-3.06,-2.97,-2.8,-2.55,-2.23,-1.85,-1.43,-0.97,-0.49,-0.01,0.46,0.9,1.3,1.64,1.93,2.15,2.29,2.36,2.36]}};
const RUHE={nick:.2,heb:.2,kopf:.2};   // Anteil der Rumpf-/Kopfbewegung aus dem Video
const N=DAT.n,D2R=Math.PI/180;
const fr=x=>x-Math.floor(x),lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const cyc=(arr,p)=>{const x=fr(p)*N,i=Math.floor(x)%N;return lerp(arr[i],arr[(i+1)%N],x-Math.floor(x))};
const lin=(arr,u)=>{const x=cl(u,0,1)*(arr.length-1),i=Math.min(arr.length-2,Math.floor(x));return lerp(arr[i],arr[i+1],x-i)};
const uv=t=>[Math.sin(t*D2R),-Math.cos(t*D2R)];               // Richtung: 0° = senkrecht nach unten, + = nach vorn
const an=(a,b)=>Math.atan2(b[0]-a[0],-(b[1]-a[1]))/D2R;
// Mittelwert in der Standphase (Bezug, wenn kurze Schritte die Ausschläge verkleinern)
const mStand=(arr,td,duty)=>{let s=0,n=0;for(let i=0;i<N;i++)if(fr(i/N-td)<duty){s+=arr[i];n++}return n?s/n:0};
const MV={},MH={};for(const k of ['unterarm','roehre','fessel','huf'])MV[k]=mStand(DAT.v[k],DAT.tdF,DAT.dutyF);for(const k of ['roehre','fessel','huf'])MH[k]=mStand(DAT.h[k],DAT.tdH,DAT.dutyH);
const SEITE=['FR','FL','BR','BL'];   // Reihenfolge der Läufe in gangarten.js
// ---------- Ruhelage des Modells messen (einmal, Modell-Einheiten: x vor, y hoch, z seitlich) ----------
let MESS=null;
function messen(){if(MESS)return MESS;if(typeof GLBA==='undefined'||!GLBA.deer)return null;
  const r=THREE.SkeletonUtils.clone(GLBA.deer.scene);r.scale.setScalar(.01);r.rotation.y=-Math.PI/2;r.updateMatrixWorld(true);
  const B=n=>{let f=null;r.traverse(o=>{if(!f&&o.isBone&&o.name.startsWith(n))f=o});return f};
  const v=new THREE.Vector3(),M=b=>{b.getWorldPosition(v);return [v.z/.01,v.y/.01,-v.x/.01]};
  const out=[];
  for(const sd of SEITE){const front=sd[0]==='F',ns=(front?['Collarbone','1','2','3','Ankle','Digit11']:['1','2','3','Ankle','Digit11']).map(x=>'Leg'+sd+x);
    const bs=ns.map(B);if(bs.some(b=>!b))return null;const end=bs[bs.length-1].children.find(c=>c.isBone);if(!end)return null;bs.push(end);
    const P=bs.map(M),nD=bs.length-2;
    out.push({front,names:bs.map(b=>b.name),rest:bs.map(b=>b.quaternion.clone()),kid:bs.map(b=>b.position.clone()),
      len:P.slice(1).map((p,i)=>Math.hypot(p[0]-P[i][0],p[1]-P[i][1],p[2]-P[i][2])),Dy:P[nD][1],Dz:P[nD][2],
      rp:an(P[nD-1],P[nD]),rh:an(P[nD],P[nD+1]),td:front?DAT.tdF:DAT.tdH,duty:front?DAT.dutyF:DAT.dutyH,xc:front?DAT.xcV:DAT.xcH,sw:front?DAT.swV:DAT.swH})}
  return MESS=out}
// ---------- Anatomie-Regeln (Beugung = Winkel des unteren minus des oberen Abschnitts, + = nach vorn) ----------
const REGELN={Schulter:b=>b<0,Ellbogen:b=>b>0,Vorderfusswurzel:b=>b<=2.5,Knie:b=>b<0,Sprunggelenk:b=>b>0,Fessel:b=>b>-110&&b<65};
const PR={bilder:0,verstoss:0,letzter:'',miss:0,hub:0};   // hub: wie weit ein Standlauf am Ende früher abhebt (Einheiten)
function pruefe(L,th,kk){const b=L.front?{Schulter:th[1]-th[0],Ellbogen:th[2]-th[1],Vorderfusswurzel:th[3]-th[2],Fessel:th[4]-th[3]}:{Knie:th[1]-th[0],Sprunggelenk:th[2]-th[1],Fessel:th[3]-th[2]};
  PR.bilder++;for(const k in b)if(!REGELN[k](b[k])){PR.verstoss++;PR.letzter=kk+' '+(L.front?'vorn':'hinten')+' '+k+' '+b[k].toFixed(1)+'°'}}
// ---------- Zwei-Knochen-Rechnung: Gelenk immer vor der Linie (Schulter, Knie), nie ganz gestreckt ----------
function ik2(E,l1,l2){const d=Math.max(1e-6,Math.hypot(E[0],E[1])),mx=Math.sqrt(l1*l1+l2*l2+2*l1*l2*Math.cos(DAT.minBeug*D2R)),mn=Math.abs(l1-l2)+1e-3;
  const dc=cl(d,mn,mx),ex=E[0]/d,ey=E[1]/d,a=(l1*l1-l2*l2+dc*dc)/(2*dc),h=Math.sqrt(Math.max(l1*l1-a*a,0));
  const P=[ex*a-ey*h,ey*a+ex*h],Q=[ex*a+ey*h,ey*a-ex*h];return {J:P[0]>Q[0]?P:Q,E2:[ex*dc,ey*dc],miss:d-dc}}
// Reichweite ohne Absenken des Rumpfs: reicht der Lauf mit den Video-Winkeln nicht bis zum Tritt, werden zuerst die unteren Abschnitte
// zur Linie Schulter/Hüfte–Huf hin gestreckt (höchstens LMAX; Gelenke dann weniger gebeugt als im Video, nie mehr).
// Reicht das noch nicht (Ende der Standphase hinten), hebt der Huf etwas früher senkrecht ab (kein Rutschen, kein Einsinken).
// Die Gelenk-Regeln (REGELN, 0,5° Rand) gelten dabei immer: wo nötig wird etwas mehr gestreckt bzw. früher abgehoben.
const LMAX=.6,RAND=.5,mxL=(l1,l2)=>Math.sqrt(l1*l1+l2*l2+2*l1*l2*Math.cos(DAT.minBeug*D2R))-1e-3;
function weit(D,a,ls){let x=D[0],y=D[1];for(let i=0;i<a.length;i++){const u=uv(a[i]);x-=ls[i]*u[0];y-=ls[i]*u[1]}return Math.hypot(x,y)}
function kette(front,D,a,ls,l1,l2){let x=D[0],y=D[1];for(let i=a.length-1;i>=0;i--){const u=uv(a[i]);x-=ls[i]*u[0];y-=ls[i]*u[1]}
  const K=ik2([x,y],l1,l2);if(K.miss>1e-3)return false;const t0=an([0,0],K.J),t1=an(K.J,K.E2),f=a[a.length-1]-a[a.length-2];
  return t1-t0<-RAND&&a[0]-t1>RAND&&f>-110+RAND&&f<65-RAND&&(!front||a[1]-a[0]<=2.5-RAND)}
function reichen(front,D,ang,ls,l1,l2){const mx=mxL(l1,l2);
  const loes=Dp=>{const g=an([0,0],Dp),mit=lam=>ang.map(a=>a+lam*(g-a));let lo=0,hi=0;
    if(weit(Dp,ang,ls)>mx){if(weit(Dp,mit(LMAX),ls)>mx)return null;hi=LMAX;for(let i=0;i<16;i++){const m=(lo+hi)/2;if(weit(Dp,mit(m),ls)>mx)lo=m;else hi=m}}
    let a=mit(hi);if(kette(front,Dp,a,ls,l1,l2))return a;
    for(let i=1;i<=12;i++){a=mit(hi+(LMAX-hi)*i/12);if(kette(front,Dp,a,ls,l1,l2))return a}return null};
  let a=loes(D);if(a)return {D,ang:a,hub:0};
  const vers=h=>{const Dp=[D[0],D[1]+h];return [Dp,loes(Dp)]};let lo=0,hi=40;
  if(!vers(hi)[1])return {D,ang:loes0(D,ang,ls,mx),hub:0};
  for(let i=0;i<14;i++){const m=(lo+hi)/2;if(vers(m)[1])hi=m;else lo=m}
  const [Dp,am]=vers(hi);return {D:Dp,ang:am,hub:hi}}
// Rückfall (kommt praktisch nicht vor): nur so weit strecken, wie es geht
function loes0(D,ang,ls,mx){const g=an([0,0],D),mit=lam=>ang.map(a=>a+lam*(g-a));if(weit(D,ang,ls)<=mx)return ang;if(weit(D,mit(LMAX),ls)>mx)return mit(LMAX);
  let lo=0,hi=LMAX;for(let i=0;i<16;i++){const m=(lo+hi)/2;if(weit(D,mit(m),ls)>mx)lo=m;else hi=m}return mit(hi)}
// Im Stand: reicht die Zwei-Knochen-Rechnung nicht ganz, gleicht das Fesselgelenk den Rest aus (Huf bleibt auf dem Tritt)
function fessFix(T,A,D,lp){const l1=Math.hypot(A[0]-T[0],A[1]-T[1]),dx=D[0]-T[0],dy=D[1]-T[1],d=Math.max(1e-6,Math.hypot(dx,dy));
  const dc=cl(d,Math.abs(l1-lp)+1e-3,l1+lp-1e-3),a=(l1*l1-lp*lp+dc*dc)/(2*dc),h=Math.sqrt(Math.max(l1*l1-a*a,0)),ex=dx/d,ey=dy/d;
  const P=[T[0]+ex*a-ey*h,T[1]+ey*a+ex*h],Q=[T[0]+ex*a+ey*h,T[1]+ey*a-ex*h];
  const An=Math.hypot(P[0]-A[0],P[1]-A[1])<Math.hypot(Q[0]-A[0],Q[1]-A[1])?P:Q;
  return Math.atan2(An[1]-T[1],An[0]-T[0])-Math.atan2(A[1]-T[1],A[0]-T[0])}
const rotUm=(p,c,w)=>{const x=p[0]-c[0],y=p[1]-c[1],co=Math.cos(w),si=Math.sin(w);return [c[0]+x*co-y*si,c[1]+x*si+y*co]};
// ---------- Einrichten je Stück ----------
function init(a,N){const G=a.glb;if(!G||G.src!=='deer'||!messen())return null;
  const B=n=>{let f=null;G.root.traverse(o=>{if(!f&&o.isBone&&o.name===n)f=o});return f};
  const ch=MESS.map(L=>L.names.map(B));if(ch.some(c=>c.some(b=>!b)))return null;
  N.legs.forEach((l,j)=>{l.vb=ch[j];l.vs=ch[j].map(()=>new THREE.Quaternion())});
  return N.vid=MESS}
// Anteil „gehend“ an der Gangart-Mischung
function anteil(N){return N.vid?(N.gA==='geh'?1-N.mixW:0)+(N.gB==='geh'?N.mixW:0):0}
// Rumpf: gleich hoch wie im Stand (nicht abgesenkt – die Beine strecken sich, siehe strecken), Nicken und Heben mit 20 %
function koerper(a,N){const w=N.vw*N.w;if(!(w>0))return;const phi=fr(N.phase+DAT.tdH),R=DAT.rumpf,ws=.01*a.s;
  N.y+=cyc(R.heben,phi)*RUHE.heb*ws*w;N.pitch+=-cyc(R.nicken,phi)*D2R*RUHE.nick*w}
const fw=new THREE.Vector3(),lat=new THREE.Vector3(),up=new THREE.Vector3(0,1,0),Sw=new THREE.Vector3(),v3=new THREE.Vector3(),cur=new THREE.Vector3(),dir=new THREE.Vector3();
const PQ=new THREE.Quaternion(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),qi=new THREE.Quaternion();
// Ausschläge bei kurzen Schritten (Anlaufen, Stehenbleiben) kleiner
const amp=N=>cl(N.amp||0,.35,1);
// ---------- Ein Lauf: Ziel des Hufgelenks (Welt) → alle Knochen ----------
// st: Standphase, prog: Fortschritt der Phase (0…1), wv: Anteil dieser Pose (Rest bleibt wie von gangarten.js gestellt)
function bein(a,j,Dw,st,prog,wv,N){
  const l=N.legs[j],L=MESS[j],bs=l.vb,g=a.g,WS=.01*a.s,k=amp(N);if(!bs)return;
  const n=bs.length-1;if(wv<.999)for(let i=0;i<n;i++)l.vs[i].copy(bs[i].quaternion);
  const sy=Math.sin(g.rotation.y),cy=Math.cos(g.rotation.y);fw.set(sy,0,cy);lat.set(cy,0,-sy);
  // Standphase: bei kurzen Schritten (Anlaufen, Stehenbleiben, Umtreten) folgt die Pose der Lage des Hufs unter dem Körper statt der Zeit
  if(st&&k<.85){const xl=((Dw.x-g.position.x)*sy+(Dw.z-g.position.z)*cy)/WS,pp=cl(.5+(L.xc-xl)/(L.duty*DAT.schritt),0,1);prog=lerp(pp,cl(prog,0,1),cl((k-.35)/.5,0,1))}
  const q=st?cl(prog,0,1)*L.duty:L.duty+cl(prog,0,1)*(1-L.duty),ph=fr(q+L.td);
  bs[0].updateWorldMatrix(true,false);Sw.setFromMatrixPosition(bs[0].matrixWorld);v3.copy(Dw).sub(Sw);
  const dx=v3.dot(fw)/WS,dy=v3.y/WS,dz=v3.dot(lat)/WS,be=Math.atan2(dz,-dy),r=Math.hypot(dy,dz),D0=[dx,-r],len=L.len;
  const S=(arr,m)=>m+k*(cyc(arr,ph)-m);let pts,th=[],miss=0,hub=0,ang0,lsA;
  if(L.front){const V=DAT.v,thf=L.rh+S(V.huf,MV.huf),Rr=reichen(true,D0,ang0=[S(V.unterarm,MV.unterarm),S(V.roehre,MV.roehre),L.rp+S(V.fessel,MV.fessel)],lsA=[len[2],len[3],len[4]],len[0],len[1]),D=Rr.D,[tf,tc,tp]=Rr.ang;hub=Rr.hub;
    const A=[D[0]-len[4]*uv(tp)[0],D[1]-len[4]*uv(tp)[1]],C=[A[0]-len[3]*uv(tc)[0],A[1]-len[3]*uv(tc)[1]],E=[C[0]-len[2]*uv(tf)[0],C[1]-len[2]*uv(tf)[1]];
    const K=ik2(E,len[0],len[1]),sh=[K.E2[0]-E[0],K.E2[1]-E[1]];let mv=p=>[p[0]+sh[0],p[1]+sh[1]];
    if(st&&K.miss>1e-4){const w=fessFix(K.E2,mv(A),D,len[4]);mv=p=>rotUm([p[0]+sh[0],p[1]+sh[1]],K.E2,w)}
    pts=[[0,0],K.J,K.E2,mv(C),mv(A),st?D:mv(D)];pts.push([pts[5][0]+len[5]*uv(thf)[0],pts[5][1]+len[5]*uv(thf)[1]]);miss=K.miss;
    th.push(an(pts[0],pts[1]),an(pts[1],pts[2]),an(pts[2],pts[3]),an(pts[3],pts[4]),an(pts[4],pts[5]))}
  else{const H=DAT.h,thf=L.rh+S(H.huf,MH.huf),Rr=reichen(false,D0,ang0=[S(H.roehre,MH.roehre),L.rp+S(H.fessel,MH.fessel)],lsA=[len[2],len[3]],len[0],len[1]),D=Rr.D,[tc,tp]=Rr.ang;hub=Rr.hub;
    const A=[D[0]-len[3]*uv(tp)[0],D[1]-len[3]*uv(tp)[1]],C=[A[0]-len[2]*uv(tc)[0],A[1]-len[2]*uv(tc)[1]];
    const K=ik2(C,len[0],len[1]),sh=[K.E2[0]-C[0],K.E2[1]-C[1]];let mv=p=>[p[0]+sh[0],p[1]+sh[1]];
    if(st&&K.miss>1e-4){const w=fessFix(K.E2,mv(A),D,len[3]);mv=p=>rotUm([p[0]+sh[0],p[1]+sh[1]],K.E2,w)}
    pts=[[0,0],K.J,K.E2,mv(A),st?D:mv(D)];pts.push([pts[4][0]+len[4]*uv(thf)[0],pts[4][1]+len[4]*uv(thf)[1]]);miss=K.miss;
    th.push(an(pts[0],pts[1]),an(pts[1],pts[2]),an(pts[2],pts[3]),an(pts[3],pts[4]))}
  if(wv>.99){const v0=PR.verstoss;pruefe(L,th,a.kk);if(PR.verstoss>v0&&!PR.vWo)PR.vWo=[j,st,+prog.toFixed(2),+dx.toFixed(1),+r.toFixed(1),+k.toFixed(2),+(N.vr||0).toFixed(2),N.gA,N.gB]}if(st&&miss>PR.miss){PR.miss=miss;PR.missWo=[j,+prog.toFixed(2),+dx.toFixed(1),+r.toFixed(1)]}if(st&&wv>.5&&hub>PR.hub)PR.hub=hub;
  // Ebene des Laufs (seitlich gekippt, wenn der Huf neben dem Gelenk steht) → Richtungen in der Welt → Knochen (ohne Matrix-Neuberechnung)
  const cb=Math.cos(be),sb=Math.sin(be);   // dn = -up*cos(be)+lat*sin(be)
  bs[0].parent.getWorldQuaternion(PQ);
  for(let i=0;i<n;i++){const ex=pts[i+1][0]-pts[i][0],ey=pts[i+1][1]-pts[i][1];   // ey: nach oben (+)
    dir.set(fw.x*ex+lat.x*sb*-ey,ey*cb,fw.z*ex+lat.z*sb*-ey).normalize();
    q1.copy(PQ).multiply(L.rest[i]);cur.copy(L.kid[i+1]).applyQuaternion(q1).normalize();
    q2.setFromUnitVectors(cur,dir).multiply(q1);                 // neue Welt-Drehung des Knochens
    qi.copy(PQ).invert().multiply(q2);bs[i].quaternion.copy(qi);
    if(wv<.999)bs[i].quaternion.copy(l.vs[i]).slerp(qi,wv);
    PQ.copy(q2)}
  // Vorausschau: reicht der Standlauf in den nächsten Bildern nicht mehr (Körper weiter vorn), hebt er schon jetzt ab statt ein Bild über dem Boden zu stehen
  let hubN=0;if(st&&wv>.5&&!(hub>0)&&N.vr>0&&reichen(L.front,[D0[0]-2.5*N.vr*(N.dt||1/60)/WS,D0[1]],ang0,lsA,len[0],len[1]).hub>0)hubN=1;
  if(wv>.5){l.short=st?Math.max(0,miss,hub,hubN)*.01:0;l.hubS=hub*.01;   // reicht der Lauf nicht mehr: gangarten.js lässt ihn abheben (kein Absenken)
    l.quer=r>1e-3?dz/r:0}}
// Weit weg (keine Tritt-Rechnung): Huf auf einer festen Bahn unter dem Körper, gleicher Ablauf
const _D=new THREE.Vector3();
function fern(a,N,wv){const g=a.g,ws=.01*a.s,Sm=(N.amp||0)*(N.S||0)/ws,sy=Math.sin(g.rotation.y),cy=Math.cos(g.rotation.y);
  N.legs.forEach((l,j)=>{const L=MESS[j],du=N.duty+(L.duty-N.duty)*N.vw,ph=fr(N.phase+N.off[j]),st=ph<du,p=st?ph/du:(ph-du)/(1-du),d=Sm*du;
    const x=st?L.xc+d*(.5-p):L.xc-d/2+d*lin(L.sw.s,p),h=st?0:lin(L.sw.h,p)*amp(N),lx=-L.Dz*ws,lz=x*ws;
    _D.set(g.position.x+cy*lx+sy*lz,0,g.position.z-sy*lx+cy*lz);_D.y=heightAt(_D.x,_D.z)+(L.Dy+h)*ws;
    bein(a,j,_D,st,p,wv,N)})}
// Kopf nickt gegenüber dem Widerrist (20 % aus dem Video), bleibt dabei waagrecht
function kopf(a,N){const w=N.vw*N.w;if(!(w>0))return;const G=a.glb,al=cyc(DAT.rumpf.kopf_hoch,fr(N.phase+DAT.tdH))/40*RUHE.kopf*w;
  if(!G.neck[0]||!al)return;const sy=Math.sin(a.g.rotation.y),cy=Math.cos(a.g.rotation.y);lat.set(cy,0,-sy);
  boneRotate(G.neck[0],lat,-al);if(G.head)boneRotate(G.head,lat,al)}
return {DAT,RUHE,PR,messen,init,anteil,koerper,bein,fern,kopf,amp,lin}})();
