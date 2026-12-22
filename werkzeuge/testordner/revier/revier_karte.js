// ===================== Revier (8/8) – Karte: Luftbild in Kacheln, kleine Karte, Ort des Spielers, Grenzen beim Verschieben =====================
// Nur im Testordner mit ?revier=1. Wird nach revier_spiel.js geladen.
if(window.TL_REVIER&&typeof REVIER!=='undefined'&&REVIER.SPIEL)REVIER.KARTENBILD=(()=>{'use strict';
const R0=REVIER,KB={};
// ---------- Wo bin ich? ----------
// Im Fahrzeug zählt das Fahrzeug, nicht die Kamera dahinter; im Schlachthaus dessen Tür, nicht die der Hütte.
{const _i=isleMe;isleMe=function(){if(!isIsle())return _i.apply(this,arguments);
  if(LODGE.in)return typeof WK!=='undefined'&&WK.in?wkDoorW():lodgeDoorWorld();const f=typeof FZ!=='undefined'&&FZ.driving;if(f)return {x:f.x,z:f.z};
  return _i.apply(this,arguments)}}
// Die Spitze des Pfeils liegt genau auf dem Ort, an dem man steht (bisher lag dort die Mitte des Pfeils)
{const _d=drawMeArrow;drawMeArrow=function(x,px,py,h,s){if(!isIsle())return _d.apply(this,arguments);return _d.call(this,x,px+Math.sin(h)*-13*-s,py+Math.cos(h)*13*s,h,s)}}
// ---------- Verschieben und Zoomen: nur das Revier mit etwas Rand ----------
const RAND=42,G=KB.G=(()=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const q of R0.KARTE){a=Math.min(a,q[0]);b=Math.max(b,q[0]);c=Math.min(c,q[1]);d=Math.max(d,q[1])}return {x0:a-RAND,x1:b+RAND,z0:c-RAND,z1:d+RAND}})();
const mitte=(v,a,b,halb)=>b-a<=halb*2?(a+b)/2:clamp(v,a+halb,b-halb);
KB.zmin=(w,h)=>Math.max(Math.min(w/(G.x1-G.x0),h/(G.z1-G.z0)),w/3000,h/3000);
{const _c=mapClampZ;mapClampZ=function(){if(!isIsle())return _c.apply(this,arguments);const {w,h}=mapSize();MAPV.z=clamp(MAPV.z,KB.zmin(w,h),6);MAPV.cx=mitte(MAPV.cx,G.x0,G.x1,w/2/MAPV.z);MAPV.cz=mitte(MAPV.cz,G.z0,G.z1,h/2/MAPV.z)}}
// Gerät gedreht oder Fenster geändert: Ausschnitt neu begrenzen
{const _r=mapRender;mapRender=function(){if(!isIsle())return _r.apply(this,arguments);mapClampZ();const r=_r.apply(this,arguments),{cv,w}=mapSize(),x=cv.getContext('2d');
  x.save();x.translate(w/2,0);x.lineJoin='round';x.textAlign='center';x.font='700 24px "Barlow Condensed",sans-serif';x.lineWidth=4;x.strokeStyle='rgba(0,0,0,.75)';x.beginPath();x.moveTo(0,6);x.lineTo(7,18);x.lineTo(-7,18);x.closePath();x.stroke();x.fillStyle='#fff6ea';x.fill();x.strokeText('N',0,38);x.fillText('N',0,38);x.restore();return r}}
// ================================================== Luftbild ==================================================
const B=R0.WELTB,BC=R0.BC,M=R0.M,N=256,U0=-1280,STUFEN=[.5,1,2,4,8],MAX=110;      // MAX: so viele feine Kacheln (je 256 KB) bleiben im Speicher; die zwei groben Stufen bleiben immer
const T=new Map(),frei=[],Q={karte:[],tafel:[],mini:[]};let lauf=null,neu=false,zeit=0;KB.stat={kacheln:0,ms:0,max:0};KB.bereit=false;
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],jz=(k,p)=>{try{return JZW.wert(['p:'+k],p,JL.monat)||0}catch(e){return 0}};
// ---------- Farben des Monats ----------
let FM=null;
function farben(){if(FM&&FM.m===JL.monat)return FM;const o=FM={m:JL.monat,f:{},schnee:jz('boden','schnee'),duerr:jz('boden','duerr'),kahl:jz('laub','kahl'),herbst:jz('laub','herbst'),frueh:jz('laub','frueh')};
  const gr=c=>{let q=mix(c,[166,150,98],o.duerr*.42);q=mix(q,[128,162,74],o.frueh*.35);return q};
  o.gras=gr([118,136,72]);o.gras2=gr([140,150,86]);o.rand=gr([134,142,82]);o.wiese=gr([126,152,76]);o.garten=gr([112,142,72]);o.moor=[mix([104,86,58],[120,100,68],o.duerr),mix([82,66,44],[92,74,50],o.duerr),gr([112,116,66])];
  o.wald=mix([50,58,32],[84,66,40],Math.max(o.herbst,o.kahl)*.6);
  for(const n in R0.NR){const f=R0.NR[n],st=f.art==='wiese'?null:B.fruchtStand(f,JL.monat);let c=f.art==='wiese'?o.wiese:R0.SPIEL.feldFarbe(+n);const l=c[0]*.3+c[1]*.55+c[2]*.15;if(f.art!=='wiese')c=mix(c,[l,l,l*.92],.24).map(v=>v*.9);const kahl=st&&!st.h&&!st.st;o.f[n]={c,art:f.art,st:st&&st.st,kahl,hoch:st&&st.h>1.2}}
  return o}
// ---------- Bäume von oben: gemalte Kronen in mehreren Größen ----------
const KR={};
function krone(art,v,gr){const F=farben(),k=art+v+'_'+gr+'_'+F.m;if(KR[k])return KR[k];const S=gr,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),rn=R0.zufall(900+v*37+art.length*13),h=S/2,R=h*.94;let g;
  if(art==='nadel'){g=mix([44,72,46],[36,62,46],rn());g=mix(g,[214,222,226],F.schnee*.4)}
  else if(art==='birke'){g=mix([128,144,70],[118,138,62],rn());g=mix(g,[206,164,58],F.herbst);g=mix(g,[142,124,98],F.kahl*.85)}
  else{g=[[104,130,50],[118,140,56],[92,120,46],[128,142,62]][v%4];g=mix(g,[118,150,58],F.frueh*.6);g=mix(g,[[182,122,42],[196,150,56],[158,92,42],[134,118,54]][v%4],F.herbst*.92);g=mix(g,[118,100,78],F.kahl*.88);g=mix(g,[208,212,214],F.schnee*F.kahl*.25)}
  const a=art==='nadel'?1:1-F.kahl*.42,rgb=(q,l,al)=>'rgba('+q.map(w=>Math.max(0,Math.min(255,w*l))|0).join(',')+','+al+')';
  if(art==='nadel'){const n=11+v%3;for(let s=0;s<4;s++){const r=R*(1-s*.24);x.beginPath();for(let i=0;i<n*2;i++){const w=i/n*Math.PI+s*.4,q=i%2?r*.7:r*(.88+rn()*.12);x.lineTo(h+Math.cos(w)*q-s*S*.012,h+Math.sin(w)*q-s*S*.012)}x.closePath();x.fillStyle=rgb(g,.72+s*.2,1);x.fill()}
    x.globalCompositeOperation='source-atop';const l=x.createLinearGradient(S*.2,S*.2,S*.8,S*.8);l.addColorStop(0,'rgba(255,255,210,.2)');l.addColorStop(.5,'rgba(0,0,0,0)');l.addColorStop(1,'rgba(0,8,12,.42)');x.fillStyle=l;x.fillRect(0,0,S,S)}
  else{// Umriss aus Ballen, darauf hellere Ballen zur Sonne (Nordwesten)
    x.fillStyle=rgb(g,.66,a);for(let i=0;i<13;i++){const w=i/13*6.283+rn()*.3,q=R*(.56+rn()*.12);x.beginPath();x.arc(h+Math.cos(w)*q,h+Math.sin(w)*q,R*(.28+rn()*.09),0,6.3);x.fill()}x.beginPath();x.arc(h,h,R*.7,0,6.3);x.fill();
    x.globalCompositeOperation='source-atop';const m=S>30?46:16;for(let i=0;i<m;i++){const w=rn()*6.283,q=R*Math.sqrt(rn())*.86,dx=Math.cos(w)*q,dy=Math.sin(w)*q,l=.92-(dx+dy)/R*.26+(rn()-.5)*.22;x.fillStyle=rgb(g,l,.75*a);x.beginPath();x.arc(h+dx,h+dy,R*(.1+rn()*.13),0,6.3);x.fill()}
    const l=x.createRadialGradient(h*.7,h*.66,R*.1,h,h,R);l.addColorStop(0,'rgba(255,250,200,.2)');l.addColorStop(.55,'rgba(0,0,0,0)');l.addColorStop(1,'rgba(8,14,4,.38)');x.fillStyle=l;x.fillRect(0,0,S,S)}
  return KR[k]=c}
const GR=[8,16,32,64,128],groesse=d=>{for(const g of GR)if(g>=d)return g;return 128};
let SCH=null;function schatten(){if(!SCH){SCH=document.createElement('canvas');SCH.width=SCH.height=64;const x=SCH.getContext('2d'),g=x.createRadialGradient(32,32,8,32,32,32);g.addColorStop(0,'rgba(10,16,14,.56)');g.addColorStop(.72,'rgba(10,16,14,.44)');g.addColorStop(1,'rgba(10,16,14,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}return SCH}
// Bäume und Büsche je 100-m-Feld, aus demselben Plan wie die Welt: [x, z, Radius, Art, Spielart, …]
const BM=new Map(),RAD={};
function radius(n){if(RAD[n])return RAD[n];let r=.7;const P=PLANT[n];if(P){let a=0;for(const q of P){q.geo.boundingBox||q.geo.computeBoundingBox();const b=q.geo.boundingBox;a=Math.max(a,(b.max.x-b.min.x+b.max.z-b.min.z)/4)}r=a}else if(/^Birke/.test(n))r=1.5;return RAD[n]=/^Tree/.test(n)?r*.72:/^Bush|^Hedge/.test(n)?Math.min(1,r*1.05):r*.8}
function* baeume(i,j){const k=i+','+j;let L=BM.get(k);if(L)return L;const g=B.baumPlan({i,j,k});let r,n=0;while(!(r=g.next()).done)if(++n%14===0)yield;const A=[];for(const name in r.value.by){const art=/^Tree-03/.test(name)?0:/^Birke/.test(name)?2:/^Tree|^Tee/.test(name)?1:3,q=radius(name);for(const e of r.value.by[name])A.push([e[0],e[1],q*e[2],art,(name.charCodeAt(name.length-1)+Math.abs(e[0]*7|0))%5])}
  A.sort((a,b)=>(a[3]===3?0:1)-(b[3]===3?0:1)||a[2]-b[2]);L=new Float32Array(A.length*5);A.forEach((e,o)=>L.set(e,o*5));BM.set(k,L);return L}
// ---------- eine Kachel zeichnen ----------
const KORN=(()=>{const a=new Float32Array(65536),r=R0.zufall(5);for(let i=0;i<65536;i++)a[i]=r()-.5;return a})();
function* kachel(l,ti,tj){const P=STUFEN[l],s=1/P,TS=N*s,x0=U0+ti*TS,z0=U0+tj*TS,F=farben(),mo=F.m,c=frei.pop()||document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N),D=im.data,BE=R0.BE,A=BE.a,W=BE.w,FS=R0.FS,DW=R0.DW,DS=R0.DS;
  // langsame Größen auf einem groben Netz: Licht am Hang, Wald, zwei Rauschfelder, Lage
  const G=8,n1=N/G+1,gl=new Float32Array(n1*n1),gw=new Float32Array(n1*n1),ga=new Float32Array(n1*n1),gb=new Float32Array(n1*n1),gd=new Uint8Array(n1*n1);
  for(let j=0;j<n1;j++){for(let i=0;i<n1;i++){const X=x0+i*G*s,Z=z0+j*G*s,o=j*n1+i,h=R0.hoeheAn(X,Z);gl[o]=1+Math.max(-.2,Math.min(.2,(R0.hoeheAn(X+7,Z+7)-h)*-.085));gw[o]=R0.waldAn(X,Z);ga[o]=fbm(X/46+3,Z/46,3);gb[o]=fbm(X/9,Z/9+7,2);gd[o]=R0.flaecheNr(X,Z)}if(j%4===3)yield}
  const kx=(ti*7919+tj*104729)&65535;
  for(let j=0;j<N;j++){const Z=z0+(j+.5)*s,fj=j/G,j0=fj|0,v=fj-j0;for(let i=0;i<N;i++){const X=x0+(i+.5)*s,fi=i/G,i0=fi|0,u=fi-i0,o=j0*n1+i0,w0=(1-u)*(1-v),w1=u*(1-v),w2=(1-u)*v,w3=u*v,L=gl[o]*w0+gl[o+1]*w1+gl[o+n1]*w2+gl[o+n1+1]*w3,wa=gw[o]*w0+gw[o+1]*w1+gw[o+n1]*w2+gw[o+n1+1]*w3,na=ga[o]*w0+ga[o+1]*w1+ga[o+n1]*w2+ga[o+n1+1]*w3,nb=gb[o]*w0+gb[o+1]*w1+gb[o+n1]*w2+gb[o+n1+1]*w3,korn=KORN[(j*N+i+kx)&65535];
      let r,g,b,hell=L*(1+korn*.1+(nb-.5)*.16);const bx=X-BE.x0-.5,bz=Z-BE.z0-.5,bi=Math.floor(bx),bj=Math.floor(bz),innen=bi>=1&&bj>=1&&bi<W-2&&bj<BE.h-2;
      // Grundfläche: Gras, Waldboden, Moor
      let nr=gd[(v<.5?j0:j0+1)*n1+(u<.5?i0:i0+1)];if(nr===4||gd[o]===4){if(gd[o]!==gd[o+1]||gd[o]!==gd[o+n1]||gd[o]!==gd[o+n1+1])nr=R0.flaecheNr(X,Z)}
      const g0=F.gras,g1=F.gras2,t0=Math.max(0,Math.min(1,(na-.3)*2.2));r=g0[0]+(g1[0]-g0[0])*t0;g=g0[1]+(g1[1]-g0[1])*t0;b=g0[2]+(g1[2]-g0[2])*t0;
      if(nr===4){const m=F.moor,q=Math.max(0,Math.min(1,(nb-.36)*3.2)),e=Math.max(0,Math.min(1,(na-.46)*4));r=m[0][0]+(m[1][0]-m[0][0])*q;g=m[0][1]+(m[1][1]-m[0][1])*q;b=m[0][2]+(m[1][2]-m[0][2])*q;const bu=Math.max(0,Math.min(.8,e*.62+(korn>.24?.3:0)));r+=(m[2][0]-r)*bu;g+=(m[2][1]-g)*bu;b+=(m[2][2]-b)*bu;hell*=1+korn*.12}
      if(wa>.4){const q=Math.min(nr===4?.42:1,(wa-.4)*(nr===4?2.4:7));r+=(F.wald[0]-r)*q;g+=(F.wald[1]-g)*q;b+=(F.wald[2]-b)*q}
      let aussen=nr===9,schnee=F.schnee*.8;
      if(aussen){const q=R0.nachbarFeld(X,Z);if(q){r=q[0]*200+20;g=q[1]*205+22;b=q[2]*165+8;const sw=Math.sin((X*.31+Z*.95)*(q[0]*3+.8));if(P>=1)hell*=1+sw*.03}}
      if(innen){const ob=bj*W+bi,fu=bx-bi,fv=bz-bj,a0=A[ob],a1=A[ob+1],a2=A[ob+W],a3=A[ob+W+1],q0=(1-fu)*(1-fv),q1=fu*(1-fv),q2=(1-fu)*fv,q3=fu*fv;
        if(a0||a1||a2||a3){// Feld oder Wiese: weiche Kante aus der Feldmaske
          let fn=0,wn=0,ww=0,an=0,aw=0;for(let k=0;k<4;k++){const a=k===0?a0:k===1?a1:k===2?a2:a3,q=k===0?q0:k===1?q1:k===2?q2:q3;if(!a)continue;if(a<BC.WIESE)fn=fn||a;else if(a<80){wn=a;ww+=q}else if(a!==BC.WEG&&a!==BC.STR&&a!==BC.WASSER){if(q>aw){aw=q;an=a}}}
          if(an===BC.RAND||(fn&&!wn)){const c=F.rand;r=c[0];g=c[1];b=c[2]}else if(an&&aw>.3){if(an===BC.HECKE){r=62;g=78;b=40}else if(an===BC.GARTEN){const lot=R0.lotAn(X,Z,1),t=lot?.94+(lot.nr*37%10)*.014:1;r=F.garten[0]*t;g=F.garten[1]*t;b=F.garten[2]*t;if(P>=2&&Math.sin(X*4.2)>0)hell*=1.03}else if(an===BC.PLATZ){r=156;g=152;b=108}else if(an===BC.GRABEN){r=74;g=88;b=60}}
          let fa=0,E=null,fo=null;if(fn){fo=R0.NR[fn];E=F.f[fn];const fs=FS[ob]*q0+FS[ob+1]*q1+FS[ob+W]*q2+FS[ob+W+1]*q3;fa=Math.max(0,Math.min(1,(fs-127.5)/26*P+.5))}else if(ww>0){fo=R0.NR[wn];E=F.f[wn];fa=Math.max(0,Math.min(1,(ww-.5)*Math.min(P,3)+.5))}
          if(fa>0){const cs=Math.cos(fo.rw||.35),sn=Math.sin(fo.rw||.35),V=-(X-fo.mx)*sn+(Z-fo.mz)*cs+(nb-.5)*.5,H=(X-fo.mx)*cs+(Z-fo.mz)*sn;let fl=1+(na-.5)*.44+(nb-.5)*.16;
            // Arbeitsbreiten und Reihen in Fahrtrichtung
            const br=E.art==='wiese'?7:9,st=Math.sin(V*Math.PI/br);fl*=1+(st>0?1:-1)*Math.min(1,Math.abs(st)*3)*(E.art==='wiese'?.05:E.st?.05:.022);
            if(P>=1)fl*=1+Math.sin(V*2.09)*(P>=2?.04:.022);if(P>=4&&!E.st&&E.art!=='wiese')fl*=1+Math.sin(V*6.2832/(E.art==='mais'?.75:E.art==='rueben'?.6:.9))*(E.hoch?.13:.07);
            fl*=1+(KORN[((V*3|0)*131+(H*.35|0)*7+kx)&65535])*.05;
            let cr=E.c[0]*fl,cg=E.c[1]*fl,cb=E.c[2]*fl;const tr=Math.max(0,Math.min(1,(na-.56)*5))*.22;cr+=(176-cr)*tr*(E.kahl?.2:1);cg+=(160-cg)*tr*(E.kahl?.2:1);cb+=(98-cb)*tr*.8;
            // Fahrgassen: zwei schmale Spuren alle 18 m
            if(E.art!=='wiese'&&!E.kahl){const V2=-(X-fo.mx)*sn+(Z-fo.mz)*cs;let q=((V2+9)%18+18)%18-9;q=Math.abs(Math.abs(q)-.9);const ta=Math.max(0,Math.min(1,(.42-q)*P+.5))*Math.min(1,.5+P*.2)*.55;cr+=(122-cr)*ta;cg+=(98-cg)*ta;cb+=(66-cb)*ta}
            r+=(cr-r)*fa;g+=(cg-g)*fa;b+=(cb-b)*fa}
        }
        // Wege: helle Fahrspuren, in der Mitte Gras; Straße: heller Asphalt mit Rand
        if(DW[ob]<120){const d=(DW[ob]*q0+DW[ob+1]*q1+DW[ob+W]*q2+DW[ob+W+1]*q3)/20,al=Math.max(0,Math.min(1,(1.95-d)*Math.max(P,.8)*.8+.5))*.94;if(al>0){let c0=212,c1=194,c2=154;if(nr===4){c0=188;c1=164;c2=122}if(P>=2&&d<.5){const m=(1-Math.max(0,(d-.2)/.3))*.5;c0+=(126-c0)*m;c1+=(138-c1)*m;c2+=(80-c2)*m}const wl=1+korn*.1+(nb-.5)*.18;r+=(c0*wl-r)*al;g+=(c1*wl-g)*al;b+=(c2*wl-b)*al;schnee*=1-al*.35;hell=hell*(1-al)+L*al}}
        if(DS[ob]<140){const d=(DS[ob]*q0+DS[ob+1]*q1+DS[ob+W]*q2+DS[ob+W+1]*q3)/20,al=Math.max(0,Math.min(1,(4.2-d)*P+.5));if(al>0){let q=d>2.75?172:166+korn*8;if(P>=2&&d>2.42&&d<2.86)q=222;if(P>=2&&d<.24)q=222;r+=(q-r)*al;g+=(q-g)*al;b+=((q-6)-b)*al;schnee*=1-al*.7;hell=hell*(1-al)+L*al}}}
      r*=hell;g*=hell;b*=hell;if(schnee>0){const q=schnee*(.9+korn*.3),w=(196+(r+g+b)*.12)*(.45+L*.55)+korn*8,l=(r+g+b)/3;r+=(l-r)*.7;g+=(l-g)*.7;b+=(l-b)*.7;r+=(w-r)*q;g+=(w+3-g)*q;b+=(w+9-b)*q}
      if(aussen){const l=(r+g+b)/3;r=(r+(l-r)*.35)*.66;g=(g+(l-g)*.35)*.66;b=(b+(l-b)*.35)*.68}
      const k=(j*N+i)*4;D[k]=r;D[k+1]=g;D[k+2]=b;D[k+3]=255}if(j%5===4)yield}
  x.putImageData(im,0,0);yield;
  const X=v=>(v-x0)*P,Z=v=>(v-z0)*P,x1=x0+TS,z1=z0+TS,nah=(px,pz,r)=>px+r>x0&&px-r<x1&&pz+r>z0&&pz-r<z1;
  // Wasserlöcher: dunkel, mit hellem Schilfsaum
  for(const k of R0.KOLKE)if(nah(k.x,k.z,k.r+8)){const zug=()=>{const p=k.p,n=p.length;x.beginPath();for(let i=0;i<=n;i++){const a=p[i%n],b=p[(i+1)%n],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;i?x.quadraticCurveTo(X(a[0]),Z(a[1]),X(mx),Z(mz)):x.moveTo(X(mx),Z(mz))}x.closePath()};x.lineJoin='round';zug();x.strokeStyle='rgba(66,56,34,.5)';x.lineWidth=5*P;x.stroke();x.strokeStyle='rgba(134,132,78,.6)';x.lineWidth=2.6*P;x.setLineDash([1.1*P,.7*P]);x.stroke();x.setLineDash([]);x.fillStyle=F.schnee>.6?'#5a666c':'#1b2222';x.fill();
      x.save();zug();x.clip();const g=x.createLinearGradient(X(k.x-k.r*.6),Z(k.z-k.r*.6),X(k.x+k.r*.5),Z(k.z+k.r*.5));g.addColorStop(0,'rgba(120,146,160,.42)');g.addColorStop(.6,'rgba(40,56,60,.12)');g.addColorStop(1,'rgba(0,0,0,.3)');x.fillStyle=g;x.fillRect(0,0,N,N);x.restore()}
  // Die Landstraße läuft jenseits der Karte weiter
  {const l=R0.STR.l,n=l.length;for(const [a,b] of [[l[0],l[3]],[l[n-1],l[n-4]]]){const d=Math.hypot(a[0]-b[0],a[1]-b[1]);x.strokeStyle='rgb(112,112,109)';x.lineWidth=Math.max(1,8.4*P);x.beginPath();x.moveTo(X(a[0]),Z(a[1]));x.lineTo(X(a[0]+(a[0]-b[0])/d*500),Z(a[1]+(a[1]-b[1])/d*500));x.stroke()}}
  // Knüppeldamm und Pfosten im Moor
  if(P>=2&&R0.MOOR){const mt=new THREE.Matrix4();for(const m of R0.MOOR.DAMM)if(nah(m.userData.x,m.userData.z,16)){x.lineWidth=Math.max(.6,.13*P);for(let i=0;i<m.count;i+=P<4?2:1){m.getMatrixAt(i,mt);const e=mt.elements,L=.5;x.strokeStyle=i%3?'rgba(112,88,60,.9)':'rgba(150,124,90,.9)';x.beginPath();x.moveTo(X(e[12]-e[0]*L),Z(e[14]-e[2]*L));x.lineTo(X(e[12]+e[0]*L),Z(e[14]+e[2]*L));x.stroke()}}
    for(const p of R0.MOOR.pfosten)if(nah(p[0],p[1],2)){x.fillStyle='rgba(10,14,10,.4)';x.beginPath();x.ellipse(X(p[0]+.5),Z(p[1]+.5),.75*P,.2*P,.78,0,6.3);x.fill();x.fillStyle='#8f7350';x.beginPath();x.arc(X(p[0]),Z(p[1]),Math.max(.9,.22*P),0,6.3);x.fill()}yield}
  // Häuser: Schatten, zwei oder vier Dachflächen, First
  const dach=(hx,hz,w,d,h,far,walm,rot)=>{x.save();x.translate(X(hx),Z(hz));if(rot)x.rotate(rot);x.scale(P,P);const a=w/2+.4,e=d/2+.45,f=walm?Math.max(.3,a-e):a,rgb=l=>'rgb('+mix(far,[226,230,234],F.schnee*.72).map(v=>Math.min(255,v*l)|0).join(',')+')';
      x.fillStyle='rgba(12,16,18,.42)';const q=h*.42;x.beginPath();x.moveTo(-a,e);x.lineTo(-a+q,e+q);x.lineTo(a+q,e+q);x.lineTo(a+q,-e+q);x.lineTo(a,-e);x.closePath();x.fill();
      const fl=(p,l)=>{x.beginPath();p.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1]));x.closePath();x.fillStyle=rgb(l);x.fill()};fl([[-a,-e],[a,-e],[f,0],[-f,0]],1.16);fl([[-a,e],[a,e],[f,0],[-f,0]],.8);if(walm){fl([[-a,-e],[-a,e],[-f,0]],1.04);fl([[a,-e],[a,e],[f,0]],.7)}
      if(P>=4){x.strokeStyle='rgba(20,12,8,.16)';x.lineWidth=.06;for(let y=-e+.5;y<e;y+=.5){x.beginPath();x.moveTo(-a,y);x.lineTo(a,y);x.stroke()}}
      x.strokeStyle=rgb(1.34);x.lineWidth=Math.max(.14,.6/P);x.beginPath();x.moveTo(-f,0);x.lineTo(f,0);x.stroke();if(P>=2){x.fillStyle='#6e5a4e';x.fillRect(f*.4-.35,-.9,.7,.7);x.fillStyle='rgba(12,16,18,.4)';x.fillRect(f*.4+.35,-.5,.5,.6)}x.restore()},hex=v=>[v>>16&255,v>>8&255,v&255];
  for(const h of B.haeuser)if(nah(h.x,h.z,14)){const lo=h.l,c=lo&&M.FARBEN[(lo.nr*5+2)%M.FARBEN.length];if(lo&&!h.g){if(P>=2){x.fillStyle='rgba(196,188,170,.75)';x.fillRect(X(h.x-h.w*.3),Z(h.z+(lo.sg>0?h.d/2:-h.d/2-3)),h.w*.6*P,3*P)}dach(h.x,h.z,h.w,h.d,h.h||7,hex(c?c.dach:0xa3523a),lo.form===1||lo.form===2)}else dach(h.x,h.z,h.w,h.d,2.8,[128,130,130],false)}
  const LO=ISLE.lodge;if(LO&&nah(LO.x,LO.z,40)){dach(LO.x-2.75,LO.z-.5,9.4,7.4,4.6,[112,82,58],false);try{const q=WK_FOOT.rects[0];dach(LO.x+(q[0]+q[1])/2,LO.z+(q[2]+q[3])/2,q[1]-q[0],q[3]-q[2],4.2,[126,118,106],false)}catch(e){}}
  yield;
  // Bäume und Büsche: erst alle Schatten, dann die Kronen
  const K=R0.K,WE=R0.WELT,i0=Math.floor((x0-12-WE.x0)/K),i1=Math.floor((x1+12-WE.x0)/K),j0=Math.floor((z0-12-WE.z0)/K),j1=Math.floor((z1+12-WE.z0)/K),LI=[];
  for(let b=j0;b<=j1;b++)for(let a=i0;a<=i1;a++)LI.push(yield* baeume(a,b));
  const sc=schatten(),ART=['nadel','laub','birke','laub'];let z=0;
  for(const wurf of [1,0])for(const L of LI)for(let o=0;o<L.length;o+=5){const px=L[o],pz=L[o+1],r=L[o+2],art=L[o+3];if(!nah(px,pz,r*2.2))continue;const d=r*2*P;if(d<1.3)continue;
      if(wurf){if(art===3&&P<2)continue;const v=art===3?r*.45:r*.62,e=d*1.06;x.globalAlpha=art===0?1:1-F.kahl*.45;x.drawImage(sc,X(px+v)-e/2,Z(pz+v)-e/2,e,e)}
      else{const aus=!R0.drin(px,pz);x.globalAlpha=1;const q=krone(ART[art],L[o+4],groesse(d));x.drawImage(q,X(px)-d/2,Z(pz)-d/2,d,d);if(aus){x.globalAlpha=.34;x.fillStyle='#0c120c';x.beginPath();x.arc(X(px),Z(pz),d*.47,0,6.3);x.fill()}}
      if(++z%60===0){yield;x.globalAlpha=1}}
  x.globalAlpha=1;return {c,m:mo}}
// ---------- Kacheln verwalten ----------
const key=(l,i,j)=>l+'/'+i+'/'+j;
const stufe=p=>{let l=0;while(l<STUFEN.length-1&&STUFEN[l]<p*.72)l++;return l};
function raus(){let n=0,alt=null;for(const [k,t] of T)if(t.l>1){n++;if(!alt||t.t<alt[1].t)alt=[k,t]}if(n>MAX&&alt){T.delete(alt[0]);if(frei.length<6)frei.push(alt[1].c)}}
// Sichtbaren Ausschnitt zeichnen: fertige Kacheln, bis dahin die gröbere Stufe; fehlende kommen auf die Liste
KB.zeichnen=function(x,P,z,w,h,wer,di){const m=x.getTransform?x.getTransform():{a:1,e:0,f:0},dpr=m.a||1,l=stufe(z*dpr),S=N/STUFEN[l],o=P(0,0),X0=-o[0]/z,Z0=-o[1]/z,X1=(w-o[0])/z,Z1=(h-o[1])/z,L=[],mo=JL.monat,dr=di||x.drawImage;zeit++;x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.fillStyle='#4a5634';x.fillRect(0,0,w,h);
  const px=v=>Math.round((o[0]+v*z)*dpr)/dpr,pz=v=>Math.round((o[1]+v*z)*dpr)/dpr,mx=(X0+X1)/2,mz=(Z0+Z1)/2;let fehlt=0;
  for(let j=Math.floor((Z0-U0)/S);j<=Math.floor((Z1-U0)/S);j++)for(let i=Math.floor((X0-U0)/S);i<=Math.floor((X1-U0)/S);i++){const k=key(l,i,j),t=T.get(k),xa=U0+i*S,za=U0+j*S,a=px(xa),b=pz(za),bw=px(xa+S)-a,bh=pz(za+S)-b;if(t)t.t=zeit;
    if(!t||t.m!==mo){fehlt++;L.push([Math.hypot(xa+S/2-mx,za+S/2-mz),l,i,j])}
    if(t){dr.call(x,t.c,a,b,bw,bh);continue}
    for(let g=l-1;g>=0;g--){const f=1<<(l-g),gi=Math.floor(i/f),gj=Math.floor(j/f),q=T.get(key(g,gi,gj));if(q){const e=N/f;q.t=zeit;dr.call(x,q.c,(i-gi*f)*e,(j-gj*f)*e,e,e,a,b,bw,bh);break}}}
  L.sort((a,b)=>a[0]-b[0]);Q[wer]=L;return fehlt};
// Grundstufen im Hintergrund: ganze Karte grob, dann mittel
let grund=null,gm=0;
function hintergrund(){if(gm!==JL.monat||!grund){gm=JL.monat;grund=[];for(const l of [0,1]){const S=N/STUFEN[l],L=[];for(let j=Math.floor((G.z0-U0)/S);j<=Math.floor((G.z1-U0)/S);j++)for(let i=Math.floor((G.x0-U0)/S);i<=Math.floor((G.x1-U0)/S);i++)L.push([Math.hypot(U0+(i+.5)*S-cam.position.x,U0+(j+.5)*S-cam.position.z),l,i,j]);L.sort((a,b)=>a[0]-b[0]);grund.push(...L)}}
  while(grund.length){const q=grund[0],t=T.get(key(q[1],q[2],q[3]));if(t&&t.m===JL.monat){grund.shift();continue}return q}if(!KB.bereit||KB.gm!==JL.monat){KB.bereit=true;KB.gm=JL.monat;R0.SPIEL.tafelMalen()}return null}
function naechste(){for(const w of ['karte','tafel','mini']){const L=Q[w];while(L.length){const q=L.shift(),t=T.get(key(q[1],q[2],q[3]));if(!t||t.m!==JL.monat)return q}}return hintergrund()}
const offen=id=>{const e=document.getElementById(id);return !!e&&e.style.display==='flex'};
KB.arbeiten=function(ms){const t0=performance.now();let n=0;while(performance.now()-t0<ms){if(!lauf){const q=naechste();if(!q)break;lauf={q,g:kachel(q[1],q[2],q[3]),ms:0}}
    const a=performance.now(),r=lauf.g.next(),d=performance.now()-a;lauf.ms+=d;KB.stat.max=Math.max(KB.stat.max,d);
    if(r.done){const [,l,i,j]=lauf.q,k=key(l,i,j),alt=T.get(k);if(alt&&frei.length<6)frei.push(alt.c);T.set(k,{c:r.value.c,m:r.value.m,l,t:++zeit});KB.stat.kacheln++;KB.stat.ms+=lauf.ms;lauf=null;neu=true;raus();n++}}
  return n};
let letzt=0;
(function schleife(){requestAnimationFrame(schleife);if(!B.fertig||!isIsle()||!FOREST||!B.baumPlan)return;try{const k=offen('mapOv'),t=offen('rvOv');if(!k)Q.karte.length=0;if(!t)Q.tafel.length=0;KB.arbeiten(k||t?6:started?1.6:10);const n=performance.now();if(neu&&n-letzt>140){letzt=n;neu=false;if(k)mapRender();if(t)R0.SPIEL.tafelNeu()}}catch(e){if(!KB.fehler){KB.fehler=e;console.error('Revier-Karte',e)}}})();
KB.fertig=()=>!lauf&&!Q.karte.length&&!Q.tafel.length&&!Q.mini.length;KB.kacheln=T;KB.stufe=stufe;
// Über dem Luftbild: Reifenspuren, Bauplätze
KB.plan=function(x,P,z){R0.FLUR.zeichnen(x,P,z);x.lineJoin='round';for(const p of R0.PLAETZE){const c=Math.cos(p.dreh),s=Math.sin(p.dreh);x.beginPath();[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([u,v],i)=>{const [a,b]=P(p.x+u*p.w/2*c-v*p.d/2*s,p.z+u*p.w/2*s+v*p.d/2*c);i?x.lineTo(a,b):x.moveTo(a,b)});x.closePath();x.setLineDash([5,4]);x.strokeStyle='rgba(20,14,6,.5)';x.lineWidth=3;x.stroke();x.strokeStyle='#e9dcb4';x.lineWidth=1.4;x.stroke();x.setLineDash([])}};
// ================================================== kleine Karte ==================================================
// Dasselbe Luftbild, darüber kräftige Wege und Grenzen. Jedes Mal genau um den Spieler gezeichnet; die Pfeilspitze liegt auf seinem Ort.
{const _m=mmDraw;mmDraw=function(){if(!isIsle())return _m.apply(this,arguments);const cv=document.getElementById('mmCv');if(!cv||!started||!B.fertig)return;const x=cv.getContext('2d'),S=cv.width,Rm=200,c=mmCenter(),z=S/(2*Rm),P=(X,Y)=>[S/2+(X-c.x)*z,S/2+(Y-c.z)*z];x.save();x.clearRect(0,0,S,S);KB.zeichnen(x,P,z,S,S,'mini');
  const sicht=l=>{let a=1e9,b=-1e9,d=1e9,e=-1e9;for(const q of l){a=Math.min(a,q[0]);b=Math.max(b,q[0]);d=Math.min(d,q[1]);e=Math.max(e,q[1])}return b>c.x-Rm&&a<c.x+Rm&&e>c.z-Rm&&d<c.z+Rm},zug=l=>{x.beginPath();l.forEach((q,i)=>{const [a,b]=P(q[0],q[1]);i?x.lineTo(a,b):x.moveTo(a,b)})};x.lineJoin=x.lineCap='round';
  // fremdes Land abdunkeln
  x.beginPath();x.rect(-9,-9,S+18,S+18);for(const f of R0.FL)if(R0.besitz.has(f.id)){f.poly.forEach((q,i)=>{const [a,b]=P(q[0],q[1]);i?x.lineTo(a,b):x.moveTo(a,b)});x.closePath()}x.fillStyle='rgba(10,14,16,.34)';x.fill('evenodd');
  for(const w of R0.WEGE)if(sicht(w.l)){zug(w.l);x.strokeStyle='rgba(30,22,10,.55)';x.lineWidth=5.4;x.stroke();x.strokeStyle='#f0deb2';x.lineWidth=w.pfad?2:3;x.setLineDash(w.pfad?[6,6]:[]);x.stroke();x.setLineDash([])}
  if(sicht(R0.STR.l)){zug(R0.STR.l);x.strokeStyle='rgba(20,20,22,.7)';x.lineWidth=8.5;x.stroke();x.strokeStyle='#e4e4e0';x.lineWidth=5;x.stroke()}
  for(const h of B.haeuser){const [a,b]=P(h.x,h.z);if(a>-8&&b>-8&&a<S+8&&b<S+8){x.fillStyle='rgba(20,10,8,.6)';x.fillRect(a-h.w*z/2-1.5,b-h.d*z/2-1.5,h.w*z+3,h.d*z+3);x.fillStyle=h.g?'#a8a49c':'#c9614a';x.fillRect(a-h.w*z/2,b-h.d*z/2,h.w*z,h.d*z)}}
  for(const f of R0.FL)if(R0.besitz.has(f.id)&&sicht(f.poly)){zug(f.poly.concat([f.poly[0]]));x.strokeStyle='rgba(20,16,6,.6)';x.lineWidth=6;x.stroke();x.strokeStyle='#ffe9a8';x.lineWidth=3;x.stroke()}
  if(typeof isleMiniPins==='function')isleMiniPins(x,P,S);
  const hd=hudHeading(),a=Math.atan2(-Math.cos(hd),-Math.sin(hd));x.translate(S/2,S/2);const g=x.createRadialGradient(0,0,4,0,0,S*.42);g.addColorStop(0,'rgba(255,246,234,.5)');g.addColorStop(1,'rgba(255,246,234,0)');x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.arc(0,0,S*.42,a-.42,a+.42);x.closePath();x.fill();
  x.rotate(a+Math.PI/2);x.fillStyle='#fff6ea';x.strokeStyle='rgba(0,0,0,.8)';x.lineWidth=3;x.beginPath();x.moveTo(0,0);x.lineTo(9,24);x.lineTo(0,18);x.lineTo(-9,24);x.closePath();x.stroke();x.fill();x.restore();
  x.font='700 24px "Barlow Condensed",sans-serif';x.textAlign='center';x.lineWidth=4;x.strokeStyle='rgba(0,0,0,.7)';x.strokeText('N',S/2,24);x.fillStyle='#fff6ea';x.fillText('N',S/2,24)}}
return KB})();
