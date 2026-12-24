// Jagdlodge – Geometrie. Alle Maße in Metern, Vorderseite = +z, F = Fußboden über Gelände.
const fs=require('fs');
const F=.7,T=.38,HX=7,HZ=5.5,HE=6.0,HS=.78;            // Halle
const W={x0:-15,x1:-7,z0:-4,z1:3.6,E:2.7,S:.62},O={x0:7,x1:14.4,z0:-4.4,z1:4.6,E:2.7,S:.62}; // Flügel West/Ost (x1/x0 = Hallenwand innen)
const G=3.1,GZ=-2.9;                                   // Galerie: Höhe, Vorderkante
let sd=12345;const R=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296},rr=(a,b)=>a+(b-a)*R(),clamp=(x,a,b)=>x<a?a:x>b?b:x;
const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],sub=(a,b)=>add(a,b,-1),mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),norm=a=>mul(a,1/(len(a)||1)),mix=(a,b,t)=>add(mul(a,1-t),b,t);
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],NX=[-1,0,0],NY=[0,-1,0],NZ=[0,0,-1];
// Material: [u-Kachel m, v-Kachel m], mittlere Farbe (linear) für das Licht
const MATS={stamm:[[2.6,.9],[.26,.14,.07]],eiche:[[2.4,.8],[.27,.14,.065]],dielen:[[2.2,1.1],[.26,.14,.065]],fels:[[1.3,1.3],[.28,.25,.21]],putz:[[1.6,1.6],[.66,.55,.38]],leder:[[.55,.55],[.13,.045,.02]],
 hirn:[[1,1],[.3,.17,.08]],teppich:[[1,1],[.13,.03,.02]],bild0:[[1,1],[.2,.17,.12]],bild1:[[1,1],[.2,.22,.2]],eisen:[[1,1],[.03,.03,.032]],messing:[[1,1],[.45,.3,.1]],stoff:[[1,1],[.62,.52,.36]],
 laub:[[1,1],[.06,.13,.03]],erde:[[1.4,1.4],[.12,.075,.045]],glut:[[1,1],[.05,.02,.01]],schirm:[[1,1],[.8,.62,.36]],glas:[[1,1],[1,1,1]],gras:[[3,3],[.09,.15,.035]]};
const B={};for(const k in MATS)B[k]={p:[],n:[],u:[],t:[],i:[],s:[]};let STUFE=2; // Baustufe: 1 Sockel, 2 Wände, 3 Dach, 4 Innenausbau
let cur,name,tint=[1,1,1];const M=(k,t)=>{name=k;cur=B[k];tint=t||[1,1,1]};
const lum=(l,h=0)=>[l*(1+h),l,l*(1-h)];
function V(p,n,u,v){const m=MATS[name][0];cur.p.push(p[0],p[1],p[2]);cur.n.push(n[0],n[1],n[2]);cur.u.push(u/m[0],v/m[1]);cur.t.push(tint[0],tint[1],tint[2]);return cur.p.length/3-1}
const tri=(a,b,c)=>{cur.i.push(a,b,c);cur.s.push(STUFE)},quad=(a,b,c,d)=>{cur.i.push(a,b,c,a,c,d);cur.s.push(STUFE,STUFE)};
const J=()=>[Math.floor(rr(0,8))*1/8,rr(0,1)];
// ebenes Gitter: Ecke o, Richtungen U,V (Einheitsvektoren), Normale U×V
function grid(o,U,Vv,w,h,seg=.3,uvo=[0,0],f){const nx=Math.max(1,Math.round(w/seg)),ny=Math.max(1,Math.round(h/seg)),n=norm(cross(U,Vv)),b=[];
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){let p=add(add(o,U,w*i/nx),Vv,h*j/ny),q=n;if(f){const r=f(p,i/nx,j/ny);p=r.p||p;q=r.n||n}b.push(V(p,q,uvo[0]+w*i/nx,uvo[1]+h*j/ny))}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;quad(b[a],b[a+1],b[a+nx+2],b[a+nx+1])}return b}
// Quader mit gerundeten Kanten. ax=[A,B,C] orthonormal rechtshändig, s = Größen; längste Achse = Maserung; puff wölbt (Kissen)
function box(c,s,{ax=[X,Y,Z],r=.012,seg=.45,puff=0,sub=0,skip=''}={}){const h=s.map(q=>q/2);r=Math.min(r,...h.map(q=>q*.98));const L=s[0]>=s[1]&&s[0]>=s[2]?0:s[1]>=s[2]?1:2,uo=J();
 for(let a=0;a<3;a++)for(const sg of[1,-1]){if(skip.includes('xyz'[a]+(sg>0?'+':'-')))continue;const b=(a+1)%3,d=(a+2)%3,U=sg>0?b:d,Q=sg>0?d:b;
  const co=k=>{if(r<=.0125&&!puff&&!sub){const n=Math.max(1,Math.ceil(2*h[k]/seg/1.3)),o=[];if(r<=.008||Math.max(...s)<.2){for(let i=0;i<=n;i++)o.push(-h[k]+2*h[k]*i/n);return o}}const hi=h[k]-r,n=Math.max(1,sub||Math.ceil(2*hi/seg)),o=[-h[k]];for(let i=0;i<=n;i++)o.push(-hi+2*hi*i/n);o.push(h[k]);return o};
  const cu=co(U),cv=co(Q),id=[];for(const y of cv)for(const x of cu){const P=[0,0,0];P[a]=sg*h[a];P[U]=x;P[Q]=y;const In=P.map((q,k)=>clamp(q,-(h[k]-r),h[k]-r));let n=norm(P.map((q,k)=>q-In[k])),q=In.map((v,k)=>v+n[k]*r);if((r<=.008||(r<=.0125&&Math.max(...s)<.2))&&!puff&&!sub){n=[0,0,0];n[a]=sg;q=P}
    if(puff){const fu=1-(x/h[U])**2,fv=1-(y/h[Q])**2,e=puff*Math.sqrt(Math.max(0,fu*fv));q[a]+=sg*e*(a===1?1:.6);const t=[0,0,0];t[a]=1;t[U]=sg*puff*x/(h[U]*h[U])*Math.sqrt(Math.max(0,fv))*.9;t[Q]=sg*puff*y/(h[Q]*h[Q])*Math.sqrt(Math.max(0,fu))*.9;n=norm([0,1,2].map(k=>n[k]+(k===a?0:sg*sg*Math.abs(1)*Math.sign(1)*(t[k]*sg))))}
    const wp=add(add(add(c,ax[0],q[0]),ax[1],q[1]),ax[2],q[2]),wn=norm(add(add(mul(ax[0],n[0]),ax[1],n[1]),ax[2],n[2]));
    const along=L===a?U:L,acr=along===U?Q:U;id.push(V(wp,wn,uo[0]*3+P[along]+a*.37,uo[1]*2+P[acr]+a*.31))}
  const nx=cu.length;for(let j=0;j<cv.length-1;j++)for(let i=0;i<nx-1;i++){const k=j*nx+i;quad(id[k],id[k+1],id[k+nx+1],id[k+nx])}}}
// Balken von a nach b: Breite w (seitlich), Höhe d (Richtung up)
function beam(a,b,w,d,up=Y,o={}){const A=norm(sub(b,a));let C=norm(cross(A,up));const U=norm(cross(C,A));box(mix(a,b,.5),[len(sub(b,a)),d,w],{ax:[A,U,C],r:.01,...o})}
// Rundholz
function log(a,b,r0,r1=r0,{nr=10,seg=.6,wob=.03,caps=3,arc=null,cap='hirn'}={}){const A=norm(sub(b,a)),L=len(sub(b,a));let S=Math.abs(A[1])>.9?X:Y;const C=norm(cross(S,A)),D=cross(A,C),n=Math.max(1,Math.round(L/seg)),id=[],uo=J(),ph=rr(0,6),full=!arc,a0=arc?arc[0]:0,a1=arc?arc[1]:2*Math.PI;
 for(let i=0;i<=n;i++){const t=i/n,rad=(r0+(r1-r0)*t)*(1+wob*Math.sin(ph+i*1.9)+wob*.6*Math.sin(ph*2+i*3.1));for(let j=0;j<=nr;j++){const w=a0+(a1-a0)*j/nr,N=add(mul(C,Math.cos(w)),D,Math.sin(w)),q=rad*(1+wob*.7*Math.sin(w*3+ph));id.push(V(add(add(a,A,L*t),N,q),N,uo[0]*2.6+L*t,uo[1]*.9+w*r0))}}
 for(let i=0;i<n;i++)for(let j=0;j<nr;j++){const k=i*(nr+1)+j;quad(id[k],id[k+1],id[k+nr+2],id[k+nr+1])}
 if(caps&&full){const sv=[name,tint];for(const e of[0,1]){if(!(caps&(e+1)))continue;M(cap,sv[1]);const c=e?b:a,q=e?A:mul(A,-1),rad=(e?r1:r0),cc=V(add(c,q,rad*.05),q,.5,.5),ring=[];for(let j=0;j<=nr;j++){const w=2*Math.PI*j/nr,N=add(mul(C,Math.cos(w)),D,Math.sin(w)),qq=rad*(1+wob*Math.sin(ph+(e?n:0)*1.9)+wob*.6*Math.sin(ph*2+(e?n:0)*3.1))*(1+wob*.7*Math.sin(w*3+ph));ring.push(V(add(c,N,qq),q,.5+.48*Math.cos(w),.5+.48*Math.sin(w)))}
   for(let j=0;j<nr;j++)e?tri(cc,ring[j],ring[j+1]):tri(cc,ring[j+1],ring[j])}M(...sv)}}
// Schlauch entlang Punkten (Seil, Eisen, Äste)
function tube(P,r,{nr=6,closed=false}={}){const n=P.length,id=[];let ref=null;for(let i=0;i<n+(closed?1:0);i++){const k=i%n,a=P[closed?(k-1+n)%n:Math.max(0,k-1)],b=P[closed?(k+1)%n:Math.min(n-1,k+1)],A=norm(sub(b,a));if(!ref)ref=Math.abs(A[1])>.9?X:Y;let C=norm(cross(ref,A));const D=cross(A,C);ref=D;const q=typeof r==='function'?r(i/(n-1)):r;
  for(let j=0;j<=nr;j++){const w=2*Math.PI*j/nr,N=add(mul(C,Math.cos(w)),D,Math.sin(w));id.push(V(add(P[k],N,q),N,i*.08,w*.1))}}
 for(let i=0;i<id.length/(nr+1)-1;i++)for(let j=0;j<nr;j++){const k=i*(nr+1)+j;quad(id[k],id[k+1],id[k+nr+2],id[k+nr+1])}}
// Drehkörper: Profil [[r,y]…] von unten nach oben
function lathe(c,P,nr=20,{ax=Y,flat=false}={}){const S=Math.abs(ax[1])>.9?X:Y,C=norm(cross(S,ax)),D=cross(ax,C);const row=(i,n)=>{const o=[];for(let j=0;j<=nr;j++){const w=2*Math.PI*j/nr,N=add(mul(C,Math.cos(w)),D,Math.sin(w));o.push(V(add(add(c,N,P[i][0]),ax,P[i][1]),norm(add(mul(N,n[0]),ax,n[1])),w*Math.max(P[i][0],.05),P[i][1]))}return o};
 const sn=i=>{const a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[1]-a[1])/l,-(b[0]-a[0])/l]};
 for(let i=0;i<P.length-1;i++){const n=sn(i),p=i?sn(i-1):n,q=i<P.length-2?sn(i+1):n,sm=(x,y)=>x[0]*y[0]+x[1]*y[1]>.55&&!flat?[(x[0]+y[0])/2,(x[1]+y[1])/2]:x;const a=row(i,sm(n,p)),b=row(i+1,sm(n,q));for(let j=0;j<nr;j++)quad(a[j],a[j+1],b[j+1],b[j])}}
// Kugelige Form
function ball(c,r,{nr=8,sq=[1,1,1]}={}){const id=[],m=Math.max(3,nr>>1);for(let i=0;i<=m;i++)for(let j=0;j<=nr;j++){const a=Math.PI*i/m,b=2*Math.PI*j/nr,n=[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)];id.push(V([c[0]+n[0]*r*sq[0],c[1]+n[1]*r*sq[1],c[2]+n[2]*r*sq[2]],norm([n[0]/sq[0],n[1]/sq[1],n[2]/sq[2]]),b*r,a*r))}
 for(let i=0;i<m;i++)for(let j=0;j<nr;j++){const k=i*(nr+1)+j;quad(id[k],id[k+1],id[k+nr+2],id[k+nr+1])}}
// ---------- Wand mit Öffnungen ----------
// w={o:[x,y,z] (Fuß links von außen gesehen… U zeigt entlang), U, N außen, L, top(u)}; ops: {a,b,lo(u),hi(u)}
const fn=q=>typeof q==='function'?q:()=>q;
function wall(w,d,flip,ops,seg=.32,y0=0,topf,uvs=1,rot=false){const N=flip?mul(w.N,-1):w.N,br=new Set([w.u0||0,w.u1??w.L]);for(const o of ops){br.add(o.a);br.add(o.b);if(o.m)o.m.forEach(q=>br.add(q))}if(w.mid)w.mid.forEach(q=>br.add(q));
 const lo0=w.u0||0,hi0=w.u1??w.L,bs=[...br].filter(q=>q>=lo0-1e-6&&q<=hi0+1e-6).sort((a,b)=>a-b),us=[];for(let i=0;i<bs.length-1;i++){const n=Math.max(1,Math.ceil((bs[i+1]-bs[i])/seg-.01));for(let k=0;k<n;k++)us.push(bs[i]+(bs[i+1]-bs[i])*k/n)}us.push(bs[bs.length-1]);
 const tp=topf||w.top,ys=[];const face=cross(w.U,Y),same=dot(face,N)>0;
 for(let i=0;i<us.length-1;i++){const a=us[i],b=us[i+1],e=1e-5;if(b-a<1e-5)continue;const m=(a+b)/2;let sp=[[fn(y0)(a+e),fn(y0)(b-e),tp(a+e),tp(b-e)]];
  for(const o of ops){if(m<o.a||m>o.b)continue;const la=fn(o.lo)(a+e),lb=fn(o.lo)(b-e),ha=fn(o.hi)(a+e),hb=fn(o.hi)(b-e),ns=[];for(const s of sp){const mlo=(la+lb)/2,mhi=(ha+hb)/2,sl=(s[0]+s[1])/2,sh=(s[2]+s[3])/2;if(mhi<=sl||mlo>=sh){ns.push(s);continue}if(mlo>sl)ns.push([s[0],s[1],la,lb]);if(mhi<sh)ns.push([ha,hb,s[2],s[3]])}sp=ns}
  for(const s of sp){const H=Math.max(s[2]-s[0],s[3]-s[1]);if(H<.004)continue;const lv=[-1e3];for(let q=Math.ceil((Math.max(s[0],s[1])+.04)/seg);q*seg<Math.min(s[2],s[3])-.04;q++)lv.push(q*seg);lv.push(1e3);const n=lv.length-1,id=[];for(let k=0;k<=n;k++)for(const[u,l,h]of[[a,s[0],s[2]],[b,s[1],s[3]]]){const y=clamp(lv[k],l,Math.max(h,l));id.push(V(add(add(add(w.o,w.U,u),Y,y),w.N,d),N,rot?y:u,rot?u:y))}
   for(let k=0;k<n;k++){const q=k*2;same?quad(id[q],id[q+1],id[q+3],id[q+2]):quad(id[q],id[q+2],id[q+3],id[q+1])}}}}
const wp=(w,u,y,d)=>add(add(add(w.o,w.U,u),Y,y),w.N,d);
const wbox=(w,u,y,d,su,sy,sd,o={})=>{const ax=dot(cross(w.U,Y),w.N)>0?[w.U,Y,w.N]:[mul(w.U,-1),Y,w.N];box(wp(w,u,y,d),[su,sy,sd],{ax,...o})};
const wbeam=(w,u0,y0,u1,y1,d,wid,dep,o)=>beam(wp(w,u0,y0,d),wp(w,u1,y1,d),dep,wid,Y,o);
// Blockwand außen: Halbstämme zwischen Öffnungen
const LR=.165,LH=.285;
function logwall(w,ops,{off=0,ext0=0,ext1=0,cut=null,y0=.02}={}){const inside=(u,y)=>{if(y>w.top(clamp(u,0,w.L))-.05)return false;for(const o of ops)if(u>o.a-.1&&u<o.b+.1&&y>fn(o.lo)(u)-.12&&y<fn(o.hi)(clamp(u,o.a,o.b))+.12)return false;if(cut&&cut(u,y))return false;return true};
 let k=0;for(let y=y0+LR*.55+off;y<13;y+=LH,k++){let s=null,any=false;const st=.04;for(let u=0;u<=w.L+st;u+=st){const q=u<=w.L&&inside(u,y);if(q&&s===null)s=u;if(!q&&s!==null){any=true;const e=Math.min(u-st,w.L);if(e-s>.12){M('stamm',lum(rr(.62,.9),rr(.0,.09)));const flip=dot(cross(Y,w.U),w.N)>0;
     const lo=s<.01,hi=e>w.L-.01,P=wp(w,s-(lo&&!ext0?.0:0),y,T-LR),Q=wp(w,e,y,T-LR);const j=rr(-.008,.008);
     // Bogen: nur die Außenhälfte
     const A=w.U,C=norm(cross(Y,A)),sg=dot(C,w.N)>0?1:-1;const arc=sg>0?[-1.75,1.75]:[Math.PI-1.75,Math.PI+1.75];log(P,Q,LR+j,LR+j,{nr:7,seg:.55,wob:.025,arc});
     const sl=Math.max(0,w.top(1)-w.top(0)),okE=y+LR*.4<w.top(0)-.7*sl;if(lo&&ext0&&okE)log(wp(w,-ext0-rr(.0,.07),y,T-LR),wp(w,.02,y,T-LR),LR+j,LR+j,{nr:10,wob:.02,caps:1});if(hi&&ext1&&okE)log(wp(w,w.L-.02,y,T-LR),wp(w,w.L+ext1+rr(0,.07),y,T-LR),LR+j,LR+j,{nr:10,wob:.02,caps:2})}s=null}}if(y>w.top(w.L/2)+.3)break}}
// Fenster mit Sprossen, Glas, Laibung
function windowU(w,o,nx,ny,{sill=true,trimIn=true}={}){const lo=fn(o.lo)(0),hi=fn(o.hi)(0),a=o.a,b=o.b,um=(a+b)/2,ym=(lo+hi)/2,H=hi-lo,L=b-a;
 M('eiche',lum(.62,.05));wbox(w,um,hi-.03,.17,L,.06,.46);wbox(w,um,lo+.03,.17,L,.06,.46);wbox(w,a+.03,ym,.17,.06,H,.46);wbox(w,b-.03,ym,.17,.06,H,.46);
 M('eiche',lum(.8,.04));if(trimIn){for(const q of[a-.055,b+.055])wbox(w,q,ym,-.025,.13,H+.02,.05);wbox(w,um,hi+.075,-.03,L+.34,.15,.07,{r:.02});wbox(w,um,hi+.165,-.045,L+.42,.035,.11,{r:.012});wbox(w,um,lo-.02,-.06,L+.34,.05,.17,{r:.018});wbox(w,um,lo-.1,-.025,L+.22,.11,.045)}
 M('eiche',lum(.55,.05));for(const q of[a-.07,b+.07])wbox(w,q,ym,T+.0,.16,H+.05,.09,{r:.02});wbox(w,um,hi+.1,T+.01,L+.46,.2,.12,{r:.03});if(sill)wbox(w,um,lo-.07,T+.03,L+.44,.12,.2,{r:.03});
 const c=L/nx;M('eiche',lum(.7,.04));for(let i=0;i<nx;i++){const x0=a+.06*(i==0)+c*i,x1=a+c*(i+1)-.06*(i==nx-1);for(const q of[x0+.03,x1-.03])wbox(w,q,ym,.17,.06,H-.12,.07);for(const q of[lo+.095,hi-.09])wbox(w,(x0+x1)/2,q,.17,x1-x0-.12,.07,.065);
  for(let j=1;j<ny;j++)wbox(w,(x0+x1)/2,lo+.06+(H-.12)*j/ny,.17,x1-x0-.1,.032,.045,{r:.008});if(c>.75)wbox(w,(x0+x1)/2,ym,.17,.032,H-.2,.045,{r:.008})}
 M('glas');grid(wp(w,a+.05,lo+.05,.17),w.U,Y,L-.1,H-.1,3)}
// ---------- Steine ----------
function stone(c,U,Vv,N,w,h,d){const n=5,m=4,ph=[rr(0,6),rr(0,6),rr(0,6),rr(0,6)],P=[],e=rr(2.6,4.5),t=rr(-.18,.18),t2=rr(-.18,.18);const g=rr(.6,1.06),hh=rr(-.02,.13);M('fels',lum(g,hh));
 const f=(a,b)=>{const k=Math.max(Math.abs(a),Math.abs(b)),l=(Math.abs(a)**e+Math.abs(b)**e)**(1/e)||1,s=k/l;let x=a*s,y=b*s;const an=Math.atan2(y,x);const wob=1+.05*Math.sin(an*3+ph[0])+.04*Math.sin(an*5+ph[1]);x*=wob;y*=wob;const q=1-k**5;return add(add(add(c,U,x*w/2),Vv,y*h/2),N,d*(q*(1+t*x+t2*y+.12*Math.sin(x*3+ph[2])*Math.cos(y*3+ph[3]))-.25*(1-q)))};
 const xs=[-1,-.72,-.2,.35,.78,1],ys=[-1,-.66,0,.66,1],id=[],uo=[rr(0,1.3),rr(0,1.3)];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=xs[i],b=ys[j],q=.06;const p=f(a,b),nn=norm(cross(sub(f(Math.min(1,a+q),b),f(Math.max(-1,a-q),b)),sub(f(a,Math.min(1,b+q)),f(a,Math.max(-1,b-q)))));id.push(V(p,nn,uo[0]+a*w/2,uo[1]+b*h/2))}
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const k=j*(n+1)+i;quad(id[k],id[k+1],id[k+n+2],id[k+n+1])}}
function stones(o,U,Vv,w,h,{hole=null,d=.075,big=1,mort=true}={}){const N=norm(cross(U,Vv));if(mort&&!hole){M('fels',lum(.38,.05));grid(o,U,Vv,w,h,.35)}
 let y=0;while(y<h-.04){let ch=rr(.17,.33)*big;if(h-y-ch<.14)ch=h-y;let x=0;while(x<w-.02){let cw=rr(.2,.52)*big;if(w-x-cw<.17)cw=w-x;const c=add(add(o,U,x+cw/2),Vv,y+ch/2);if(!hole||!hole(x+cw/2,y+ch/2,cw/2,ch/2)){if(ch>.26*big&&cw<.34*big&&R()<.4){const k=rr(.4,.6);stone(add(c,Vv,-ch/2+ch*k/2),U,Vv,N,cw-.018,ch*k-.016,d*rr(.75,1.25));stone(add(c,Vv,ch/2-ch*(1-k)/2),U,Vv,N,cw-.018,ch*(1-k)-.016,d*rr(.75,1.25))}else stone(c,U,Vv,N,cw-.018,ch-.016,d*rr(.75,1.3))}x+=cw}y+=ch}}
// Steinpfeiler / Kamin als Quader aus Steinen; sides z.B. 'x+z+'
function stoneBox(c,s,sides='x+x-z+z-',o={}){const[hx,hy,hz]=s.map(q=>q/2);if(sides.includes('z+'))stones([c[0]-hx,c[1]-hy,c[2]+hz],X,Y,s[0],s[1],o);if(sides.includes('z-'))stones([c[0]+hx,c[1]-hy,c[2]-hz],NX,Y,s[0],s[1],o);if(sides.includes('x+'))stones([c[0]+hx,c[1]-hy,c[2]+hz],NZ,Y,s[2],s[1],o);if(sides.includes('x-'))stones([c[0]-hx,c[1]-hy,c[2]-hz],Z,Y,s[2],s[1],o)}
// ---------- Dach ----------
// ax 'z': First entlang z, Mitte c; half, E Traufhöhe (abs), S Steigung, a0..a1 Länge inkl. Überstand, ov Traufüberstand
function roof({ax,c,half,E,S,a0,a1,ov,gable0=true,gable1=true,ceil=true,ins0=a0,ins1=a1,th=.2,in0=null,in1=null,wt=T}){const A=ax==='z'?Z:X,Bv=ax==='z'?X:Z;const at=(a,b,y)=>ax==='z'?[c+b,y,a]:[a,y,c+b];const cs=1/Math.hypot(1,S),L=(half+ov)/cs,ridge=E+half*S;
 for(const s of[1,-1]){const up=norm(add(mul(Bv,-s),Y,S)),nU=norm(add(mul(Bv,s*S),Y)),eave=at(a0,s*(half+ov),E-ov*S);
  // Unterseite: Bretter
  M('dielen',lum(.66,.06));{const down=mul(nU,-1),sw=in0===null?[[0,L]]:[[0,(ov-wt+LR+.06)/cs],[ov/cs+.01,L]],aw=in0===null?[[a0,a1]]:[[a0,in0-wt+LR+.06],[in0+.01,in1-.01],[in1+wt-LR-.06,a1]];for(const[b0,b1]of aw)for(const[v0,v1]of(in0!==null&&(b0<in0-.1||b1>in1+.1)?[[0,L]]:sw)){if(b1-b0<.05||v1-v0<.05)continue;const o=add(add(eave,A,b0-a0),up,v0);dot(cross(A,up),down)>0?grid(o,A,up,b1-b0,v1-v0,.28,[b0,v0]):grid(add(o,A,b1-b0),mul(A,-1),up,b1-b0,v1-v0,.28,[-b1+40,v0])}}
  // Dachhaut dunkel + Schindeln
  const o2=add(eave,nU,th);M('stamm',lum(.25));dot(cross(A,up),nU)>0?grid(o2,A,up,a1-a0,L,1):grid(add(o2,A,a1-a0),mul(A,-1),up,a1-a0,L,1);
  const row=.3,rows=Math.ceil(L/row);for(let j=0;j<rows;j++){let a=-rr(0,.25);while(a<a1-a0){const w=rr(.16,.34),x0=Math.max(0,a),x1=Math.min(a1-a0,a+w-.008);a+=w;if(x1-x0<.05)continue;const s0=j*row-.05+rr(-.022,.022),s1=Math.min(L+.02,(j+1)*row+.1),lift=.05+rr(0,.018),t=.022;M('stamm',(()=>{const g=rr(.34,.62),k=rr(-.03,.05);return[g*(1+k),g,g*(.98-k)]})());
     const p=(x,v,n)=>add(add(add(o2,A,x),up,v),nU,n),uo=rr(0,2),vo=rr(0,1),nn=norm(add(nU,up,-.1)),dn=mul(up,-1);const f=dot(cross(A,up),nU)>0;const Q=(P,n,uv)=>{const i=P.map((q,k)=>V(q,n,uv[k][0],uv[k][1]));f?quad(i[0],i[1],i[2],i[3]):quad(i[0],i[3],i[2],i[1])};
     Q([p(x0,s0,lift+t),p(x1,s0,lift+t),p(x1,s1,.012),p(x0,s1,.012)],nn,[[uo,vo],[uo,vo+x1-x0],[uo+s1-s0,vo+x1-x0],[uo+s1-s0,vo]]);Q([p(x0,s0,0),p(x1,s0,0),p(x1,s0,lift+t),p(x0,s0,lift+t)],dn,[[uo,vo],[uo+.2,vo],[uo+.2,vo+.05],[uo,vo+.05]]);
     }}
  // Traufbrett, Ortgang
  M('eiche',lum(.42,.05));beam(add(add(at(a0,s*(half+ov),E-ov*S),nU,th/2),up,-.02),add(add(at(a1,s*(half+ov),E-ov*S),nU,th/2),up,-.02),.045,th+.07,nU,{seg:.8});
  for(const[g,z]of[[gable0,a0],[gable1,a1]])if(g){const sg=z===a0?-1:1;beam(add(add(at(z,s*(half+ov+.03),E-(ov+.03)*S),nU,th/2-.02),A,sg*.03),add(add(at(z,0,ridge),nU,th/2-.02),A,sg*.03),.06,th+.12,nU,{seg:.8})}
  // Sparren als Rundholz unter der Decke
  if(ceil)for(let a=ins0+.45;a<ins1-.2;a+=1.0){M('stamm',lum(rr(.6,.78),.05));const pt=b=>add(at(a,s*b,E+(half-b)*S),nU,-.03);if(in0===null||a<in0-wt||a>in1+wt)log(pt(half+ov-.05),pt(.05),.075,.07,{nr:7,seg:.7,caps:1});else if(a>in0+.05&&a<in1-.05){log(pt(half+ov-.05),pt(half+wt-.03),.075,.075,{nr:7,seg:.4,caps:1});log(pt(half-.01),pt(.05),.075,.07,{nr:7,seg:.7,caps:0})}}}
 // Firstkappe
 M('stamm',lum(.4,.02));for(let a=a0-.04;a<a1;a+=.34)for(const s of[1,-1]){const nU=norm(add(mul(Bv,s*S),Y)),dw=norm(add(mul(Bv,s),Y,-S)),e=Math.min(a+.38,a1+.04),t=at(a,0,ridge+th/cs+.075),L2=.24,f=dot(cross(A,dw),nU)>0,g=rr(.36,.55);tint=[g*1.03,g,g*.97];
   const P=[t,add(t,A,e-a),add(add(t,A,e-a),dw,L2),add(t,dw,L2)],i=P.map((q,k)=>V(q,nU,k<2?0:.3,(k==1||k==2)?.35:0));f?quad(...i):quad(i[0],i[3],i[2],i[1])}
 if(ceil){M('stamm',lum(.6,.05));const sp=in0===null?[[a0+.1,a1-.1]]:[[a0+.1,in0-wt+.03],[in0+.01,in1-.01],[in1+wt-.03,a1-.1]];for(const[p,q]of sp){if(q-p<.2)continue;log(at(p,0,ridge-.17),at(q,0,ridge-.17),.14,.14,{caps:3,nr:10});for(const s of[1,-1])log(at(p,s*half*.5,E+half*.5*S-.2),at(q,s*half*.5,E+half*.5*S-.2),.11,.11,{caps:3,nr:9})}}}
// ---------- Geländer aus Naturholz ----------
function rail(P,{h=1.0,post=1.5,ends=[1,1]}={}){for(let k=0;k<P.length-1;k++){const a=P[k],b=P[k+1],L=len(sub(b,a)),n=Math.max(1,Math.round(L/post)),D=norm(sub(b,a));M('stamm',lum(.82,.05));
  for(let i=0;i<=n;i++){if((i===0&&k>0)||(i===0&&!ends[0])||(i===n&&k===P.length-2&&!ends[1]))continue;const p=add(a,D,L*i/n);log(add(p,Y,-.02),add(p,Y,h+.09),.062,.058,{nr:9,caps:2,seg:.5})}
  log(add(a,Y,h-.02),add(b,Y,h-.02),.052,.05,{nr:9});log(add(a,Y,.14),add(b,Y,.14),.036,.036,{nr:7});M('stamm',lum(.72,.06));const m=Math.round(L/.135);for(let i=1;i<m;i++){const p=add(a,D,L*i/m);if(Math.abs((L*i/m)/(L/n)-Math.round((L*i/m)/(L/n)))*(L/n)<.08)continue;const j=mul(D,rr(-.025,.025));log(add(p,Y,.13),add(add(p,Y,h-.05),j),.0185,.0165,{nr:5,seg:.5,wob:.07,caps:0})}}}
// ============================ HAUS ============================
const htop=x=>HE+(HX-Math.abs(x))*HS,wtop=(q,z)=>{const c=(q.z0+q.z1)/2,h=(q.z1-q.z0)/2;return q.E+Math.max(0,h-Math.abs(z-c))*q.S};
const Wc=(W.z0+W.z1)/2,Wh=(W.z1-W.z0)/2,Oc=(O.z0+O.z1)/2,Oh=(O.z1-O.z0)/2;
// Öffnungen
const frontBig=(()=>{const h=u=>htop(u-HX)-.95;return{a:HX-4.3,b:HX+4.3,lo:4.75,hi:h,m:[HX]}})();
const WL={
 front:{o:[-HX,F,HZ],U:X,N:Z,L:2*HX,top:u=>htop(u-HX),mid:[HX]},
 back:{o:[-HX,F,-HZ],U:X,N:NZ,L:2*HX,top:u=>htop(u-HX),mid:[HX]},
 west:{o:[-HX,F,-HZ],U:Z,N:NX,L:2*HZ,top:()=>HE},east:{o:[HX,F,-HZ],U:Z,N:X,L:2*HZ,top:()=>HE},
 wF:{o:[W.x0,F,W.z1],U:X,N:Z,L:W.x1-T-W.x0,top:()=>W.E},wB:{o:[W.x0,F,W.z0],U:X,N:NZ,L:W.x1-T-W.x0,top:()=>W.E},wG:{o:[W.x0,F,W.z0],U:Z,N:NX,L:W.z1-W.z0,top:u=>wtop(W,W.z0+u),mid:[Wh]},
 oF:{o:[O.x0+T,F,O.z1],U:X,N:Z,L:O.x1-T-O.x0,top:()=>O.E},oB:{o:[O.x0+T,F,O.z0],U:X,N:NZ,L:O.x1-T-O.x0,top:()=>O.E},oG:{o:[O.x1,F,O.z0],U:Z,N:X,L:O.z1-O.z0,top:u=>wtop(O,O.z0+u),mid:[Oh]}};
const op=(a,b,lo,hi)=>({a,b,lo,hi});
const OPS={front:[op(HX-1.1,HX+1.1,0,2.5),op(HX-5.1,HX-1.95,.5,2.75),op(HX+1.95,HX+5.1,.5,2.75),frontBig],
 back:[op(HX-4.7,HX-2.3,.95,2.6),op(HX+2.3,HX+4.7,.95,2.6),op(HX-3.9,HX-1.8,3.95,6.1),op(HX+1.8,HX+3.9,3.95,6.1)],
 west:[op(HZ+1.75,HZ+3.15,0,2.35)],east:[op(HZ+1.0,HZ+2.4,0,2.35),op(HZ-2.5,HZ-1.1,0,2.35)],
 wF:[op(1.5,3.3,.75,2.3),op(4.6,6.4,.75,2.3)],wB:[op(2.6,5.0,.75,2.3)],wG:[op(.75,2.15,.75,2.4),op(5.45,6.85,.75,2.4)],
 oF:[op(1.6,3.2,.75,2.3),op(4.3,5.9,.75,2.3)],oB:[op(1.2,3.0,.85,2.3),op(4.2,6.0,.85,2.3)],oG:[op(1.2,3.2,.75,2.4),op(5.1,6.8,.75,2.4)]};
const WIN={front:[[1,4,3],[2,4,3]],back:[[0,3,2],[1,3,2],[2,3,2],[3,3,2]],wF:[[0,2,2],[1,2,2]],wB:[[0,3,2]],wG:[[0,2,2],[1,2,2]],oF:[[0,2,2],[1,2,2]],oB:[[0,2,2],[1,2,2]],oG:[[0,2,2],[1,2,2]]};
const wains=.98;
for(const k in WL){const w=WL[k],o=OPS[k];
 M('putz',lum(.98));wall({...w,u0:-.06,u1:w.L+.06},0,true,o,.3,0,u=>w.top(clamp(u,0,w.L))+.1);{M('eiche',lum(.62,.06));for(const u of[.03,w.L-.03])wbox(w,u,w.top(clamp(u,0,w.L))/2+.03,-.03,.06,w.top(clamp(u,0,w.L))+.06,.06,{r:.012,seg:.5})}
 M('stamm',lum(.3,.05));wall(w,T-LR,false,o,.6,0,u=>w.top(u)+.08);
 // Holzsockel innen
 M('dielen',lum(.72,.08));wall(w,-.02,true,o,.32,0,()=>wains,1,true);
 const seg=(y,h,d,l)=>{let s=0;const cu=o.filter(q=>fn(q.lo)(0)<y+h/2&&fn(q.hi)(q.a)>y).sort((a,b)=>a.a-b.a);for(const q of[...cu,{a:w.L,b:w.L}]){const e=q.a-(q.a<w.L?.12:0);if(e-s>.05){M('eiche',lum(l,.06));wbox(w,(s+e)/2,y,-d/2,e-s,h,d,{seg:.6})}s=q.b+(q.b<w.L?.12:0)}};seg(wains+.02,.07,.06,.62);seg(.08,.16,.045,.55);
 for(const[i,nx,ny]of WIN[k]||[])windowU(w,o[i],nx,ny)}
// Innenseiten der Hallenwände in den Flügeln
for(const[q,s,ops]of[[W,-1,OPS.west],[O,1,OPS.east]]){const x=s*(HX+T),w={o:[x,F,q.z0],U:Z,N:[-s,0,0],L:q.z1-q.z0,top:u=>wtop(q,q.z0+u),mid:[(q.z1-q.z0)/2]},o=ops.map(p=>({...p,a:p.a-HZ-q.z0,b:p.b-HZ-q.z0}));M('putz',lum(.98));wall({...w,u0:-.06,u1:w.L+.06},0,true,o,.3,0,u=>w.top(clamp(u,0,w.L))+.1);M('dielen',lum(.72,.08));wall(w,-.02,true,o,.32,0,()=>wains,1,true);
 let c=0;for(const e of[...o].sort((a,b)=>a.a-b.a).concat([{a:w.L,b:0}])){const a=c,b=e.a-(e.b?.12:0);M('eiche',lum(.62,.06));wbox(w,(a+b)/2,wains+.02,-.03,b-a,.07,.06);wbox(w,(a+b)/2,.08,-.022,b-a,.16,.045);c=e.b+.12}}
// Trennwand Ost (z=0)
for(const s of[1,-1]){const w={o:[O.x0+T,F,0],U:X,N:[0,0,-s],L:O.x1-O.x0-T,top:()=>wtop(O,0)};w.o=add(w.o,Z,s*.09);M('putz',lum(.98));wall(w,0,true,[],.3,0,()=>w.top(0)+.1);M('dielen',lum(.72,.08));wall(w,-.02,true,[],.32,0,()=>wains,1,true);M('eiche',lum(.62,.06));wbox(w,w.L/2,wains+.02,-.03,w.L,.07,.06);wbox(w,w.L/2,.08,-.022,w.L,.16,.045)}
// Durchgänge innen: Laibung + geschnitzter Rahmen
function passage(xw,z0,z1,H,s){const zm=(z0+z1)/2,xm=xw+s*T/2;M('eiche',lum(.6,.06));box([xm,F+H/2,z0+.025],[T+.1,H,.05]);box([xm,F+H/2,z1-.025],[T+.1,H,.05]);box([xm,F+H-.025,zm],[T+.1,.05,z1-z0]);
 for(const f of[[xw,-s],[xw+s*T,s]]){const x=f[0]+f[1]*.04;M('stamm',lum(.75,.05));for(const z of[z0-.08,z1+.08])log([x,F,z],[x,F+H+.05,z],.1,.095,{nr:9,caps:0});log([x+f[1]*.02,F+H+.13,z0-.38],[x+f[1]*.02,F+H+.13,z1+.38],.125,.12,{nr:10})}}
passage(-HX,1.75,3.15,2.35,-1);passage(HX,1.0,2.4,2.35,1);passage(HX,-2.5,-1.1,2.35,1);
// Blockwände außen
const under=(q,m=.42)=>(z,y)=>y<q.E+(Math.max(0,(q.z1-q.z0)/2-Math.abs(z-(q.z0+q.z1)/2)))*q.S+m&&z>q.z0-.5&&z<q.z1+.5;
{const c=under(W),d=under(O);logwall(WL.front,OPS.front,{ext0:T+.32,ext1:T+.32});logwall(WL.back,OPS.back,{ext0:T+.32,ext1:T+.32});logwall(WL.west,[],{off:LH/2,ext0:T+.32,ext1:T+.32,cut:(u,y)=>c(u-HZ,y)});logwall(WL.east,[],{off:LH/2,ext0:T+.32,ext1:T+.32,cut:(u,y)=>d(u-HZ,y)});
 logwall(WL.wF,OPS.wF,{ext0:T+.32});logwall(WL.wB,OPS.wB,{ext0:T+.32});logwall(WL.wG,OPS.wG,{off:LH/2,ext0:T+.32,ext1:T+.32});logwall(WL.oF,OPS.oF,{ext1:T+.32});logwall(WL.oB,OPS.oB,{ext1:T+.32});logwall(WL.oG,OPS.oG,{off:LH/2,ext0:T+.32,ext1:T+.32})}
// Eingang: Laibung, Türflügel offen, Eisenbeschläge
{const w=WL.front;M('eiche',lum(.5,.06));wbox(w,HX-1.07,1.25,.17,.07,2.5,.5);wbox(w,HX+1.07,1.25,.17,.07,2.5,.5);wbox(w,HX,2.47,.17,2.2,.07,.5);M('stamm',lum(.7,.05));for(const s of[-1,1]){log(wp(w,HX+s*1.24,0,T+.04),wp(w,HX+s*1.24,2.62,T+.04),.14,.13,{nr:11});log(wp(w,HX+s*1.2,0,-.05),wp(w,HX+s*1.2,2.55,-.05),.1,.1,{nr:9,caps:0})}log(wp(w,HX-1.75,2.74,T+.07),wp(w,HX+1.75,2.74,T+.07),.175,.17,{nr:12});log(wp(w,HX-1.5,2.62,-.07),wp(w,HX+1.5,2.62,-.07),.12,.12,{nr:10});
 M('fels',lum(.7));wbox(w,HX,-.03,.2,2.2,.09,.62,{r:.03});
 for(const s of[-1,1]){const an=s*1.42,h=[s*1.03,F+.02,HZ-.02],D=[-s*Math.cos(an),0,-Math.abs(Math.sin(an))],N2=norm(cross(D,Y)),q=(a,y,n)=>add(add(add(h,D,a),Y,y),N2,n);for(let i=0;i<6;i++){M('eiche',lum(rr(.6,.74),.08));const a=i*.168+.084;box(q(a,1.22,0),[.164,2.42,.055],{ax:[D,Y,N2],r:.012,seg:.5})}
  M('eiche',lum(.5,.06));for(const y of[.35,1.25,2.12])for(const n of[.04,-.04])box(q(.505,y,n),[.98,.17,.03],{ax:[D,Y,N2],r:.01});M('eisen');for(const y of[.35,2.12])for(const n of[.062,-.062]){box(q(.42,y,n),[.82,.05,.014],{ax:[D,Y,N2],r:.005});for(let i=0;i<5;i++)ball(q(.1+i*.17,y,n*1.12),.014,{nr:6})}for(const n of[1,-1]){const c=q(.9,1.1,n*.07),P=[];for(let i=0;i<14;i++){const a=i/14*2*Math.PI;P.push(add(add(c,D,Math.sin(a)*.055),Y,-.05+Math.cos(a)*.055))}tube(P,.008,{closed:true});ball(c,.022)}}}
// Großes Giebelfenster
{const w=WL.front,o=frontBig,h=o.hi,cx=HX;M('eiche',lum(.58,.05));const us=[o.a,cx-2.15,cx,cx+2.15,o.b];for(const u of us){const t=h(u);wbox(w,u,(o.lo+t)/2,.17,u===o.a||u===o.b?.12:.15,t-o.lo+(u===cx?.1:0),.42,{r:.02})}wbox(w,cx,o.lo+.05,.17,8.6,.13,.5,{r:.02});for(const s of[-1,1])wbeam(w,cx+s*4.36,h(cx+4.36)-.04,cx,h(cx)-.04,.17,.14,.44,{r:.02});
 for(const y of[5.95,7.2,8.45]){const mx=Math.min(4.3,HX-(y+.95-HE)/HS);if(mx>.3)wbox(w,cx,y,.17,2*mx,.09,.3,{r:.02})}M('eiche',lum(.7,.05));for(const u of[-3.2,-1.075,1.075,3.2]){const t=h(cx+u);wbox(w,cx+u,(o.lo+t)/2,.17,.045,t-o.lo,.06)}
 M('stamm',lum(.7,.05));log(wp(w,cx-4.75,o.lo-.13,T+.02),wp(w,cx+4.75,o.lo-.13,T+.02),.15,.15,{nr:11});M('eiche',lum(.75,.05));wbox(w,cx,o.lo-.03,-.06,8.9,.06,.2,{r:.02});for(const s of[-1,1])wbeam(w,cx+s*4.42,h(cx+4.42)+.06,cx,h(cx)+.1,-.03,.17,.06);
 M('glas');const gw={...w,u0:o.a,u1:o.b,mid:[cx]};wall(gw,.17,false,[],9,o.lo,h)}
// Ortgangbalken an den Giebeln
for(const k of['front','back','wG','oG']){const w=WL[k],m=w.L/2;M('eiche',lum(.5,.05));for(const q of[0,w.L])wbeam(w,q+(q?.3:-.3),w.top(0)-.3*(w.top(1)-w.top(0))-.13,m,w.top(m)-.13,T-.0,.2,.13,{r:.02,seg:.4})}
// Dächer
STUFE=3;
roof({ax:'z',c:0,half:HX,E:F+HE,S:HS,a0:-HZ-1.25,a1:HZ+1.55,ov:1.15,in0:-HZ,in1:HZ});
roof({ax:'x',c:Wc,half:Wh,E:F+W.E,S:W.S,a0:W.x0-1.15,a1:-HX-T+.12,ov:.95,gable1:false,in0:W.x0,in1:-HX-T});
roof({ax:'x',c:Oc,half:Oh,E:F+O.E,S:O.S,a0:HX+T-.12,a1:O.x1+1.15,ov:.95,gable0:false,in0:HX+T,in1:O.x1});
// Binder Halle
for(const z of[-2.9,0,2.9]){M('stamm',lum(.62,.06));const y=F+HE-.05;log([-HX+.02,y,z],[HX-.02,y,z],.17,.165,{nr:12,caps:0});log([0,y,z],[0,F+HE+HX*HS-.25,z],.13,.12,{nr:10,caps:0});for(const s of[-1,1]){log([s*(HX-.1),y+.05,z],[s*.1,F+HE+HX*HS-.38,z],.14,.13,{nr:10,caps:0});log([s*.1,y+.35,z],[s*3.3,y+2.55,z],.1,.09,{nr:9,caps:0});log([s*3.4,y,z],[s*3.4,y+2.6,z],.1,.09,{nr:9,caps:0});
  log([s*(HX-.1),y-1.5,z],[s*(HX-1.45),y-.1,z],.1,.1,{nr:9,caps:0});M('eiche',lum(.6,.06));box([s*(HX-.09),F+HE-1.15,z],[.18,2.3,.24],{r:.03});box([s*(HX-.11),F+HE-2.36,z],[.22,.14,.3],{r:.05});M('stamm',lum(.62,.06))}
  M('eisen');for(const s of[-3.4,0,3.4]){box([s,y,z],[.3,.09,.36],{r:.01});box([s,y+.27,z],[.09,.46,.29],{r:.01});for(const e of[-.09,.09])for(const k of[.19,-.19])ball([s+e,y,z+k],.017,{nr:6})}}
// Binder Flügel
for(const[q,xs,c,h]of[[W,[-13,-11,-9],Wc,Wh],[O,[9,10.9,12.8],Oc,Oh]])for(const x of xs){M('stamm',lum(.62,.06));const y=F+q.E;log([x,y,c-h],[x,y,c+h],.125,.12,{nr:10,caps:0});log([x,y,c],[x,F+q.E+h*q.S-.2,c],.095,.09,{nr:9,caps:0});for(const s of[-1,1]){log([x,y+.05,c+s*(h-.05)],[x,F+q.E+h*q.S-.3,c],.1,.09,{nr:9,caps:0});log([x,y+.15,c],[x,y+1.05,c+s*1.9],.07,.065,{nr:8,caps:0})}}
// Böden
STUFE=1;
M('dielen',lum(.92,.03));grid([-HX-.02,F,HZ],X,NZ,2*HX+.04,2*HZ,.24);grid([W.x0,F,W.z1],X,NZ,W.x1-T-W.x0+.02,W.z1-W.z0,.26,[.7,.3]);grid([O.x0+T-.02,F,O.z1],X,NZ,O.x1-O.x0-T+.02,O.z1-O.z0,.26,[1.1,.8]);
M('eiche',lum(.6,.05));for(const[x,a,b]of[[-HX-T/2,1.75,3.15],[HX+T/2,1.0,2.4],[HX+T/2,-2.5,-1.1]])box([x,F-.005,(a+b)/2],[T+.06,.03,b-a]);
// Sockel aus Feldstein
{const e=T+.06,h=F+.12,y=-.15,L=(x0,z0,x1,z1)=>{const U=norm([x1-x0,0,z1-z0]);stones([x0,y,z0],U,Y,Math.hypot(x1-x0,z1-z0),h-.0,{d:.1,big:1.15})};
 L(-HX-e,HZ+e,HX+e,HZ+e);L(HX+e,-HZ-e,-HX-e,-HZ-e);L(HX+e,HZ+e,HX+e,O.z1+e);L(HX+e,O.z0-e,HX+e,-HZ-e);L(-HX-e,-HZ-e,-HX-e,W.z0-e);L(-HX-e,W.z1+e,-HX-e,HZ+e);
 L(W.x0-e,W.z1+e,-HX-e,W.z1+e);L(-HX-e,W.z0-e,W.x0-e,W.z0-e);L(W.x0-e,W.z0-e,W.x0-e,W.z1+e);L(HX+e,O.z1+e,O.x1+e,O.z1+e);L(O.x1+e,O.z0-e,HX+e,O.z0-e);L(O.x1+e,O.z1+e,O.x1+e,O.z0-e)}
// Galerie
STUFE=4;
{const y=F+G,z0=-HZ,zf=GZ;M('dielen',lum(.92,.03));grid([-HX,y,zf+.05],X,NZ,2*HX,zf-z0+.05,.26,[.4,.2]);M('dielen',lum(.66,.06));grid([-HX,y-.07,z0],X,Z,2*HX,zf-z0+.05,.28);
 for(let x=-6.3;x<6.9;x+=1.05){M('stamm',lum(.6,.05));log([x,y-.17,z0],[x,y-.17,zf+.22],.1,.095,{nr:9,caps:2})}M('stamm',lum(.66,.05));log([-HX,y-.36,zf-.1],[HX,y-.36,zf-.1],.16,.155,{nr:12,caps:0});M('eiche',lum(.6,.06));box([.62,y-.04,zf+.05],[2*HX-1.28,.17,.06],{r:.012});
 for(const x of[-3.5,3.5,6.75]){M('stamm',lum(.7,.05));log([x,F,zf-.1],[x,y-.5,zf-.1],.155,.145,{nr:13,caps:0,seg:.4});M('fels',lum(.7,.04));box([x,F+.07,zf-.1],[.44,.16,.44],{r:.03});M('stamm',lum(.62,.05));for(const s of[-1,1])if(x+s<HX)log([x,y-1.15,zf-.1],[x+s*.72,y-.42,zf-.1],.075,.07,{nr:8,caps:0})}
 rail([[-5.62,y,zf],[HX-.05,y,zf]],{post:1.55})}
// Treppe an der Westwand
{const n=18,rz=1.55,run=(rz-GZ)/17,ri=G/n,x0=-HX+.02,x1=-5.68,xm=(x0+x1)/2;for(let i=1;i<n;i++){const y=F+ri*i,z=rz-run*(i-1);M('eiche',lum(rr(.68,.8),.05));box([xm,y-.03,z-run/2+.02],[x1-x0-.06,.06,run+.05],{r:.022,seg:.4});M('eiche',lum(.5,.06));box([xm,y-ri/2-.03,z-.012],[x1-x0-.1,ri-.04,.022],{r:.004,skip:'y+y-'})}
 M('eiche',lum(.6,.06));const D=norm([0,G-ri,-(rz-GZ-run)]);for(const x of[x1+.0,x0+.03])beam([x,F+ri*.6,rz+.1],[x,F+G-.06,GZ+.03],.07,.3,Y,{r:.015,seg:.4});
 // Verkleidung unter der Treppe
 M('dielen',lum(.7,.08));const w={o:[x1-.05,F,GZ],U:Z,N:NX,L:rz-GZ,top:u=>clamp((rz-GZ-u)/run*ri+.02,0,G-.2)};wall(w,0,true,[],.3,0,null,1,true);M('stamm',lum(.72,.05));log([x1-.04,F,GZ-.02],[x1-.04,F+G-.1,GZ-.02],.09,.09,{nr:9,caps:0});
 rail([[x1,F+ri*.9,rz-.02],[x1,F+G+.02,GZ+.02]],{post:1.4,h:.95});M('stamm',lum(.8,.05));log([x1,F,rz+.12],[x1,F+1.25,rz+.12],.1,.09,{nr:11,caps:2});ball([x1,F+1.27,rz+.12],.105,{nr:12});
 // Geländer Galerie zur Treppe
}
// ---------- Kamine ----------
STUFE=2;
function fire(c,D,sc=1){const S=norm(cross(Y,D)),q=(a,y,d)=>add(add(add(c,S,a*sc),Y,y*sc),D,d*sc);M('eisen');for(const a of[-.36,.36]){tube([q(a,.0,.26),q(a,.12,.24),q(a,.13,-.2),q(a,.0,-.22)],.014);tube([q(a,.1,.25),q(a,.3,.27)],.016);ball(q(a,.32,.27),.03)}
 const l=(a,b,r)=>{M('stamm',lum(.4));log(a,b,r,r*.9,{nr:9,wob:.08,seg:.18})};l(q(-.5,.2,.1),q(.5,.21,.12),.075*sc);l(q(-.48,.2,-.12),q(.46,.2,-.1),.08*sc);l(q(-.36,.33,.04),q(.4,.35,-.06),.065*sc);l(q(-.2,.42,-.1),q(.28,.47,.12),.05*sc);M('glut');for(let i=0;i<34;i++){const a=rr(-.42,.42),d=rr(-.2,.2);ball(q(a,.03+rr(0,.05),d),rr(.025,.055),{nr:5})}}
function fireplace(c,D,{w,d,h,bw,bh,upW,upD,H,mant}){ // c = Fuß Wandmitte, D = in den Raum
 const S=norm(cross(Y,D)),q=(a,y,e)=>add(add(add(c,S,a),Y,y),D,e),fr=q(-w/2,0,d);const hole=(x,y,cw,ch)=>{const a=x-w/2,r=bw/2,t=bh-r*.28*0;const arch=yy=>bh-(Math.abs(a)/r)**2*.22;return Math.abs(a)-cw*.75<r&&y-ch*.7<arch()};
 // Front mit Bogen
 stones(fr,S,Y,w,h,{hole,d:.09});M('fels',lum(.36,.05));{const ww={o:q(-w/2,0,d-.002),U:S,N:D,L:w,top:()=>h};wall(ww,0,false,[{a:w/2-bw/2,b:w/2+bw/2,lo:0,hi:u=>bh-((u-w/2)/(bw/2))**2*.22}],.2)}
 stones(q(w/2,0,d),mul(D,-1),Y,d,h,{});stones(q(-w/2,0,0),D,Y,d,h,{});
 // Bogensteine
 const n=11;for(let i=0;i<n;i++){const t=(i+.5)/n*2-1,a=t*bw/2,y=bh-t*t*.22,an=Math.atan2(-2*t*.22,bw/2),U=add(mul(S,Math.cos(an)),Y,Math.sin(an)),Vv=add(mul(S,-Math.sin(an)),Y,Math.cos(an));stone(add(add(q(a,y,d),Vv,.13),D,.02),U,Vv,D,bw/n*1.08,rr(.26,.31),.1)}
 // Feuerraum
 M('fels',lum(.2,.06));const bd=Math.min(d-.06,.62);grid(q(-bw/2,0,d-bd),S,Y,bw,bh+.1,.15);grid(q(-bw/2,0,d),mul(D,-1),Y,bd,bh+.1,.15);grid(q(bw/2,0,d-bd),D,Y,bd,bh+.1,.15);grid(q(-bw/2,bh+.02,d),S,mul(D,-1),bw,bd,.2);M('fels',lum(.3));grid(q(-bw/2,.03,d),S,mul(D,-1),bw,bd,.12);
 fire(q(0,.03,d-bd*.5),D,Math.min(1,bw/1.45));
 // Kaminplatte
 {let a=-w/2-.2;while(a<w/2+.2){let k=rr(.4,.62);if(w/2+.2-a-k<.25)k=w/2+.2-a;M('fels',lum(rr(.55,.8),rr(0,.08)));const ax=[S,Y,D];box(q(a+k/2,.035,d+.3),[k-.012,.09,.62],{ax,r:.022,seg:.3});a+=k}}
 // Sims
 M('eiche',lum(.72,.07));box(q(0,mant,d+.1),[w+.36,.17,.42],{ax:[S,Y,D],r:.035,seg:.3});M('eiche',lum(.55,.07));for(const s of[-1,1])for(let k=0;k<3;k++)box(q(s*(w/2-.22),mant-.13-k*.075,d+.13-k*.045),[.2,.075,.24-k*.075],{ax:[S,Y,D],r:.02});
 // Oberteil
 if(H>h){M('fels',lum(.6));const hw=(w-upW)/2;for(const s of[-1,1]){let y=h;for(let k=0;k<3;k++)box(q(s*(upW/2+hw*(1-k/3)/2),y+.07+k*.14,(upD+(d-upD)*.4)/2),[hw*(1-k/3),.14,upD+(d-upD)*.4*(1-k/3)],{ax:[S,Y,D],r:.03,seg:.3})}
  stones(q(-upW/2,h,upD),S,Y,upW,H-h,{d:.085});stones(q(upW/2,h,upD),mul(D,-1),Y,upD,H-h);stones(q(-upW/2,h,0),D,Y,upD,H-h);box(q(0,h+.05,(d+upD)/2-.1),[w-.1,.1,d-.05-upD+.35],{ax:[S,Y,D],r:.03,seg:.3})}}
fireplace([0,F,-HZ],Z,{w:3.0,d:.95,h:2.85,bw:1.55,bh:1.15,upW:2.2,upD:.7,H:HE+HX*HS+.2,mant:1.75});
fireplace([W.x0,F,Wc],X,{w:2.3,d:.75,h:2.3,bw:1.25,bh:.95,upW:1.5,upD:.55,H:W.E+Wh*W.S+.2,mant:1.5});
function chimney(x,z,w,d,y0,y1){stoneBox([x,(y0+y1)/2,z],[w,y1-y0,d]);M('fels',lum(.6,.03));box([x,y1+.05,z],[w+.26,.13,d+.26],{r:.03,seg:.3});box([x,y1+.17,z],[w+.1,.12,d+.1],{r:.03,seg:.3});M('erde',lum(.4));for(const s of[-.24,.24])lathe([x+s*w*.9,y1+.22,z],[[.13,0],[.14,.05],[.115,.09],[.105,.38],[.13,.42],[.13,.47],[.09,.47],[.09,.2]],14)}
STUFE=3;chimney(0,-HZ+.35,1.7,1.05,F+HE+HX*HS-1.4,F+HE+HX*HS+1.75);chimney(W.x0+.28,Wc,1.25,.9,F+W.E+Wh*W.S-.9,F+W.E+Wh*W.S+1.6);
// ---------- Terrasse, Vordach, Stufen ----------
STUFE=1;
{const y=F-.03,A={x0:-HX-T-.02,x1:HX+T+.02,z0:HZ+T,z1:8.55},C={x0:-13.2,x1:A.x0,z0:W.z1+T,z1:6.7};M('dielen',lum(.6,-.0));grid([A.x0,y,A.z1],X,NZ,A.x1-A.x0,A.z1-A.z0+.1,.28,[0,.1]);grid([C.x0,y,C.z1],X,NZ,C.x1-C.x0,C.z1-C.z0+.1,.28,[.3,.4]);
 const s=(x0,z0,x1,z1)=>{const U=norm([x1-x0,0,z1-z0]),L=Math.hypot(x1-x0,z1-z0);stones([x0,-.15,z0],U,Y,L,y+.06,{d:.09,big:1.1});M('eiche',lum(.5,.03));const N=cross(U,Y);beam(add([x0,y-.055,z0],N,.06),add([x1,y-.055,z1],N,.06),.12,.13,Y,{r:.02})};
 s(A.x0,A.z1,A.x1,A.z1);s(A.x1,A.z1,A.x1,A.z0);s(A.x0,C.z1,A.x0,A.z1);s(C.x0,C.z1,C.x1,C.z1);s(C.x0,C.z0,C.x0,C.z1);
 rail([[-1.75,y,A.z1-.1],[A.x0+.1,y,A.z1-.1],[A.x0+.1,y,C.z1-.1],[C.x0+.1,y,C.z1-.1],[C.x0+.1,y,C.z0+.12]],{post:1.65,h:.95});rail([[1.75,y,A.z1-.1],[A.x1-.1,y,A.z1-.1],[A.x1-.1,y,A.z0+.12]],{post:1.65,h:.95});
 for(let i=0;i<4;i++){let x=-1.85;const top=y-.02-(i+1)*.135,z=A.z1+.06+i*.36;while(x<1.8){let w=rr(.5,.95);if(1.85-x-w<.35)w=1.85-x;M('fels',lum(rr(.62,.88),rr(0,.07)));box([x+w/2,top-.2,z+.2],[w-.012,.4,.46],{r:.028,seg:.3});x+=w}}
 for(const s2 of[-1,1]){stoneBox([s2*2.12,.42,A.z1+.72],[.5,1.15,1.4],'x+x-z+z-',{d:.07});M('fels',lum(.68,.03));box([s2*2.12,1.03,A.z1+.72],[.66,.1,1.56],{r:.03,seg:.3})}
 // Vordach mit Rundholzpfosten
STUFE=3;
 const pe=F+2.62,ps=.52,ph=2.75,z1=8.95;for(const s2 of[-1,1]){for(const z of[8.3]){stoneBox([s2*2.5,F+.42,z],[.52,.9,.52],'x+x-z+z-',{d:.06,big:.85});M('fels',lum(.7,.03));box([s2*2.5,F+.9,z],[.66,.09,.66],{r:.03});M('stamm',lum(.78,.05));log([s2*2.5,F+.93,z],[s2*2.5,pe+.05,z],.15,.14,{nr:13,seg:.4,caps:0});log([s2*2.5,pe-.75,z],[s2*1.65,pe+.02,z],.075,.07,{nr:8,caps:0});log([s2*2.5,pe-.75,z],[s2*2.5,pe+.02,z-.85],.075,.07,{nr:8,caps:0})}log([s2*2.5,pe+.14,HZ+T-.1],[s2*2.5,pe+.14,z1-.12],.14,.135,{nr:11,caps:2})}
 M('stamm',lum(.75,.05));log([-2.95,pe+.12,8.3],[2.95,pe+.12,8.3],.15,.145,{nr:12});log([0,pe+.1,8.3],[0,pe+ph*ps-.08,8.3],.11,.1,{nr:10,caps:0});for(const s2 of[-1,1])log([s2*.1,pe+.3,8.3],[s2*1.25,pe+.75,8.3],.075,.07,{nr:8,caps:0});
 roof({ax:'z',c:0,half:ph,E:pe+.05,S:ps,a0:HZ+T-.02,a1:z1,ov:.4,gable0:false,th:.12})}
// ---------- Leuchten ----------
STUFE=4;
const LAMPS=[];const lamp=(p,i,r=.12)=>LAMPS.push([...p,i,r]);
function lantern(p){const[x,y,z]=p;M('eisen');for(const a of[-.075,.075])for(const b of[-.075,.075])box([x+a,y,z+b],[.014,.26,.014],{r:.003});box([x,y-.13,z],[.19,.02,.19],{r:.006});lathe([x,y+.13,z],[[.145,0],[.13,.02],[.05,.09],[.02,.1],[.02,.13]],4);M('schirm');lathe([x,y-.1,z],[[.001,0],[.03,.01],[.035,.09],[.012,.15],[.001,.17]],10);lamp([x,y-.02,z],1.0)}
function wallLamp(p,D){M('eisen');const c=add(p,D,.2);box(add(p,D,.015),[.09,.2,.03],{ax:[norm(cross(Y,D)),Y,D],r:.01});tube([add(p,D,.02),add(add(p,D,.1),Y,.09),add(add(p,D,.2),Y,.08),add(add(p,D,.2),Y,.05)],.009);M('schirm');const o=add(c,Y,-.13);lathe(o,[[.095,0],[.1,.01],[.065,.16],[.06,.17]],18);lathe(o,[[.06,.17],[.064,.16],[.096,.01],[.093,0]],18);lamp(add(c,Y,-.06),.42)}
function chandelier(x,y,z,yt,r=.95,n=8){M('eiche',lum(.5,.06));const P=[];for(let i=0;i<40;i++){const a=i/40*2*Math.PI;P.push([x+Math.cos(a)*r,y,z+Math.sin(a)*r])}for(let i=0;i<20;i++){const a=(i)/20*2*Math.PI,b=(i+1)/20*2*Math.PI;beam([x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(b)*r,y,z+Math.sin(b)*r],.07,.1,Y,{r:.012})}for(let i=0;i<8;i++){const a=i/8*2*Math.PI;log([x+Math.cos(a)*.1,y,z+Math.sin(a)*.1],[x+Math.cos(a)*(r-.03),y,z+Math.sin(a)*(r-.03)],.026,.022,{nr:8,caps:0,wob:.01})}lathe([x,y-.12,z],[[.001,0],[.05,.01],[.1,.04],[.12,.12],[.1,.2],[.05,.24],[.03,.3]],16);
 M('eisen');for(const dy of[.056,-.056]){const Q=P.map(p=>[x+(p[0]-x)*1.038,y+dy*.8,z+(p[2]-z)*1.038]);tube(Q,.008,{closed:true})}for(let i=0;i<4;i++){const a=(i+.5)/4*2*Math.PI;tube([[x+Math.cos(a)*r,y+.05,z+Math.sin(a)*r],[x+Math.cos(a)*r*.5,y+.55,z+Math.sin(a)*r*.5],[x,y+1.05,z]],.009)}tube([[x,y+1.0,z],[x,yt,z]],.012);
 for(let i=0;i<n;i++){const a=(i+.5)/n*2*Math.PI,q=[x+Math.cos(a)*r,y+.05,z+Math.sin(a)*r];M('eisen');lathe(q,[[.02,0],[.055,.02],[.06,.035],[.02,.04]],12);M('stoff',lum(1));lathe(add(q,Y,.035),[[.019,0],[.019,.1],[.001,.102]],9);M('schirm');lathe(add(q,Y,.137),[[.004,0],[.017,.02],[.013,.05],[.001,.085]],8);if(i%2==0)lamp(add(q,Y,.2),n>6?.75:.5)}}
chandelier(0,F+4.35,0,F+HE-.2,1.05,10);chandelier(-11,F+2.45,Wc+.1,F+W.E+.05,.62,6);chandelier(10.9,F+2.5,-2.3,F+O.E+.05,.5,6);lantern([10.9,F+2.35,1.65]);M('eisen');tube([[10.9,F+2.6,1.65],[10.9,F+O.E+.0,1.65]],.007);
for(const s of[-1,1]){lantern([s*1.95,F+2.25,HZ+T+.24]);M('eisen');tube([[s*1.95,F+2.5,HZ+T+.24],[s*1.95,F+2.55,HZ+T+.05]],.01)}
for(const[p,D]of[[[-HX+.0,F+2.2,5.0],X],[[HX,F+2.2,5.0],NX],[[HX,F+2.1,-.35],NX],[[-1.45,F+G+1.75,-HZ+.02],Z],[[1.45,F+G+1.75,-HZ+.02],Z],[[-5.6,F+G+1.75,-HZ],Z],[[5.6,F+G+1.75,-HZ],Z],[[-5.9,F+2.1,HZ],NZ],[[5.9,F+2.1,HZ],NZ],[[-12.6,F+1.85,W.z1],NZ],[[-8.6,F+1.85,W.z0],Z],[[-14.3,F+1.85,W.z0],Z],[[O.x1,F+1.95,-.55],NX]])wallLamp(p,D);
LAMPS.push([0,F+.45,-HZ+.95,1.5,.2,1],[W.x0+.75,F+.4,Wc,1.2,.18,1]);
const PLAETZE=[],SOL=[],PFOSTEN=[];for(const s of[-1,1])for(const z of[-2.9,0,2.9])PFOSTEN.push([s*HX,z,.17]);const sol=(x0,x1,z0,z1,y0=F,y1=y0+1)=>SOL.push([Math.min(x0,x1),Math.max(x0,x1),Math.min(z0,z1),Math.max(z0,z1),y0,y1].map(v=>+v.toFixed(3)));
const solR=(c,ry,w,d,h=1)=>{const C=Math.abs(Math.cos(ry)),S=Math.abs(Math.sin(ry)),a=(w*C+d*S)/2,b=(w*S+d*C)/2,k=(C>.2&&S>.2)?.82:1;sol(c[0]-a*k,c[0]+a*k,c[2]-b*k,c[2]+b*k,c[1],c[1]+h)};
for(const k in WL){const w=WL[k],ds=OPS[k].filter(o=>o.lo===0).sort((a,b)=>a.a-b.a);let c=0;for(const o of[...ds,{a:w.L}]){const p=wp(w,c,0,0),q=wp(w,o.a,0,T);sol(p[0],q[0],p[2],q[2],F-.6,F+9);c=o.b}}
sol(O.x0+T,O.x1,-.09,.09,F,F+4);sol(-5.76,-5.6,GZ,1.62,F,F+G+1);sol(-5.6,HX,GZ-.06,GZ+.06,F+G,F+G+1.1);for(const x of[-3.5,3.5,6.75])sol(x-.16,x+.16,GZ-.26,GZ+.06,F,F+G-.6);
sol(-1.5,1.5,-HZ,-HZ+.95,F,F+2.9);sol(-1.1,1.1,-HZ,-HZ+.7,F+G,F+9);sol(W.x0,W.x0+.75,Wc-1.15,Wc+1.15,F,F+3);
for(const s of[-1,1]){sol(s*1.0,s*1.2,HZ-1.02,HZ,F,F+2.4);sol(s*2.2,s*2.8,8.0,8.6,F-.1,F+3);sol(s*1.85,s*2.4,8.55,10,-.2,1.2)}
{const y0=F-.1,y1=F+1;sol(-1.75,-7.4,8.4,8.55,y0,y1);sol(1.75,7.4,8.4,8.55,y0,y1);sol(7.25,7.4,5.9,8.55,y0,y1);sol(-7.4,-7.25,6.7,8.55,y0,y1);sol(-13.2,-7.4,6.55,6.7,y0,y1);sol(-13.2,-13.05,4,6.7,y0,y1);
 sol(-7.42,7.42,5.9,8.5,-.2,F-.45);sol(-13.2,-7.4,4,6.65,-.2,F-.45)}
// ---------- Möbel ----------
const at=(c,ry)=>{const C=Math.cos(ry),S=Math.sin(ry),A=[C,0,-S],D=[S,0,C];return{A,D,ax:[A,Y,D],q:(a,y,d)=>add(add(add(c,A,a),Y,y),D,d)}};
function nail(c,D,r){const S=norm(cross(Math.abs(D[1])>.9?X:Y,D)),U=cross(D,S),k=V(add(c,D,r*.8),D,0,0),a=[];for(let i=0;i<5;i++){const w=i/5*6.2832,n=add(mul(S,Math.cos(w)),U,Math.sin(w));a.push(V(add(c,n,r),norm(add(n,D,.5)),0,0))}for(let i=0;i<5;i++)tri(k,a[i],a[(i+1)%5])}
function sofa(c,ry,n){solR(c,ry,n*.62+.45,1.0);const f=at(c,ry),{q,ax}=f,sw=.62,w=n*sw,arm=.2,L=lum(1);const bx=(a,y,d,s,o)=>box(q(a,y,d),s,{ax,r:.05,seg:.16,...o});
 M('leder',lum(.85));bx(0,.27,-.02,[w+.16,.2,.8],{r:.04});for(let i=0;i<n;i++){M('leder',lum(rr(.96,1.1)));const a=-w/2+sw*(i+.5);bx(a,.445,.06,[sw-.012,.17,.7],{r:.06,puff:.035,sub:7});const lean=.2,by=norm(add(Y,f.D,-lean)),bd=norm(cross(f.A,by));box(q(a,.74,-.32),[sw-.012,.5,.2],{ax:[f.A,by,bd],r:.075,puff:.045,sub:7})}
 M('leder',lum(.88));{const by=norm(add(Y,f.D,-.2)),bd=norm(cross(f.A,by));box(q(0,.62,-.44),[w+.12,.78,.14],{ax:[f.A,by,bd],r:.06,seg:.2})}log(q(-w/2-.02,1.0,-.53),q(w/2+.02,1.0,-.53),.085,.085,{nr:14,wob:.004,seg:.2,cap:'leder'});
 for(const s of[-1,1]){M('leder',lum(.92));bx(s*(w/2+arm/2),.36,.0,[arm-.02,.42,.82],{r:.05});log(q(s*(w/2+arm/2+.015),.6,-.5),q(s*(w/2+arm/2+.015),.6,.41),.115,.115,{nr:18,wob:.004,seg:.12,cap:'leder'});M('messing',lum(.8));for(let i=0;i<14;i++){const t=i/13*Math.PI*1.55-Math.PI*.275;nail(q(s*(w/2+arm/2+.015)+Math.cos(t)*.1,.6+Math.sin(t)*.1,.414),f.D,.0085)}for(let i=0;i<8;i++)for(const e of[-.075,.075])nail(q(s*(w/2+arm/2)+e,.2+i*.038,.41),f.D,.0085)}
 M('messing',lum(.8));for(let i=0;i<=w/.045;i++)nail(q(-w/2+i*.045,.2,.38),f.D,.0085);M('eiche',lum(.45,.08));for(const a of[-1,1])for(const d of[-.36,.34])lathe(q(a*(w/2+.1),0,d),[[.022,0],[.034,.02],[.03,.05],[.045,.09],[.04,.17]],12)}
function table(c,ry,w,d,h){solR(c,ry,w,d,h);const{q,ax}=at(c,ry);M('eiche',lum(.68,.07));box(q(0,h-.025,0),[w,.05,d],{ax,r:.018,seg:.25});M('eiche',lum(.55,.07));for(const s of[-1,1]){box(q(0,h-.1,s*(d/2-.07)),[w-.2,.1,.025],{ax,r:.005});box(q(s*(w/2-.07),h-.1,0),[.025,.1,d-.2],{ax,r:.005});for(const e of[-1,1])lathe(q(s*(w/2-.08),0,e*(d/2-.08)),[[.025,0],[.036,.02],[.022,.06],[.035,.14],[.04,h*.5],[.026,h*.62],[.036,h*.68],[.036,h-.05]],12)}box(q(0,.13,0),[w-.2,.03,d-.2],{ax,r:.01})}
function rug(c,w,d,ry=0){M('teppich');const{q,A,D}=at(c,ry),nx=14,ny=10,id=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)id.push(V(q(-w/2+w*i/nx,.014,d/2-d*j/ny),Y,i/nx,j/ny));for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*(nx+1)+i;quad(id[k],id[k+1],id[k+nx+2],id[k+nx+1])}M('stoff',lum(.85));for(const s of[-1,1])for(let i=0;i<d/.045;i++){const z=-d/2+i*.045;tube([q(s*w/2,.012,z),q(s*(w/2+.075),.007,z+rr(-.014,.014))],.006,{nr:3})}}
function shelf(c,ry,w,h,d,{glass=false,books=true}={}){solR(c,ry,w,d,h);const{q,ax,A,D}=at(c,ry);M('eiche',lum(.55,.08));for(const s of[-1,1])box(q(s*(w/2-.02),h/2,0),[.04,h,d],{ax,seg:.35});box(q(0,h/2,-d/2+.01),[w-.06,h,.02],{ax,seg:.35});box(q(0,.05,0),[w+.03,.1,d+.03],{ax});box(q(0,h+.01,0),[w+.08,.05,d+.07],{ax,r:.018});box(q(0,h+.05,0),[w+.14,.035,d+.12],{ax,r:.014});const n=Math.round((h-.1)/.38);for(let i=0;i<=n;i++){const y=.12+(h-.16)*i/n;if(i<n){M('eiche',lum(.58,.08));box(q(0,y,0),[w-.08,.024,d-.03],{ax,r:.005})}if(books&&i<n){let a=-w/2+.06;const cols=[[.5,.16,.1],[.16,.26,.18],[.2,.22,.32],[.5,.34,.16],[.3,.12,.1],[.55,.48,.36],[.18,.13,.1]];const stop=w/2-.08-rr(0,w*.35);while(a<stop){const t=rr(.022,.05),bh=rr(.2,.3);M('stoff',cols[Math.floor(rr(0,7))]);box(q(a+t/2,y+.012+bh/2,.01),[t-.002,bh,rr(.16,.2)],{ax,r:.006,seg:.5});if(R()<.5){M('messing',lum(.7));for(const e of[.2,.8])box(q(a+t/2,y+.012+bh*e,.105),[t-.001,.007,.006],{ax,r:.001})}a+=t}}}
 if(glass){M('eiche',lum(.6,.08));for(const s of[-1,0,1])box(q(s*(w/2-.035),h/2+.03,d/2),[.06,h-.14,.03],{ax,r:.006});for(const y of[.14,h*.5,h-.06])box(q(0,y,d/2),[w-.04,.055,.03],{ax,r:.006});M('glas');grid(q(-w/2+.04,.14,d/2+.002),A,Y,w-.08,h-.2,2);M('messing');for(const s of[-1,1])ball(q(s*.055,h*.42,d/2+.03),.014)}}
function floorLamp(c){solR(c,0,.3,.3,1.5);M('messing',lum(.75));lathe(c,[[.001,.03],[.15,.028],[.155,.012],[.15,0]].reverse(),24);lathe(c,[[.03,.02],[.014,.08],[.012,.7],[.022,.72],[.012,.75],[.011,1.42]],10);const o=add(c,Y,1.36);M('schirm');lathe(o,[[.24,0],[.245,.01],[.15,.3]],26);lathe(o,[[.146,.3],[.24,.01],[.24,0]],26);lamp(add(c,Y,1.5),.85)}
function painting(p,D,w,h,k){const S=norm(cross(Y,D)),ax=[S,Y,D];M('eiche',lum(.5,.1));for(const s of[-1,1]){box(add(add(p,Y,s*(h/2+.035)),D,.03),[w+.16,.08,.055],{ax,r:.02});box(add(add(p,S,s*(w/2+.035)),D,.03),[.08,h+.02,.055],{ax,r:.02})}M('messing',lum(.7));for(const s of[-1,1]){box(add(add(p,Y,s*(h/2-.004)),D,.032),[w,.012,.03],{ax,r:.004});box(add(add(p,S,s*(w/2-.004)),D,.032),[.012,h,.03],{ax,r:.004})}M('bild'+k);const o=add(add(add(p,S,-w/2),Y,-h/2),D,.025);const id=[];for(const[i,j]of[[0,0],[1,0],[1,1],[0,1]])id.push(V(add(add(o,S,w*i),Y,h*j),D,i,j));quad(...id)}
function woodpile(c,ry,w,h,l=.38){solR(c,ry,w,l,h);const{q}=at(c,ry),r=.062;let row=0;for(let y=r;y<h-r;y+=r*1.76,row++)for(let a=-w/2+r+(row%2?r:0);a<w/2-r*.9;a+=r*2.03){const s=rr(.85,1.05);M('stamm',lum(rr(.6,1.0),rr(0,.08)));log(q(a,y,-l/2+rr(-.02,.02)),q(a,y,l/2+rr(-.03,.03)),r*s,r*s*rr(.88,1),{nr:7,seg:.4,wob:.07})}}
function curtain(w,u,lo,hi,wd,s){M('stoff',[.42,.2,.13]);const nx=30,ny=9,id=[],same=dot(cross(w.U,Y),w.N)<0;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const t=i/nx,y=lo+(hi-lo)*j/ny,ti=Math.exp(-1*(((y-lo)/(hi-lo)-.42)/.16)**2)*.45,uu=u+s*(t*wd*(1-ti)),d=-.11-.035*Math.sin(t*34+.5*Math.sin(y*2)),sl=.035*34*Math.cos(t*34)/wd*.6,n=norm(add(mul(w.N,-1),w.U,-s*sl*-1*-1));id.push(V(wp(w,uu,y,d),n,t,y))}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*(nx+1)+i;(same===(s>0))?quad(id[k],id[k+1],id[k+nx+2],id[k+nx+1]):quad(id[k],id[k+nx+1],id[k+nx+2],id[k+1])}}
// ---------- Pflanzen ----------
function leafTri(a,b,c,n){const i=[V(a,n,0,0),V(b,n,1,0),V(c,n,.5,1)];tri(...i)}
function fern(c,s,n=9,g=1){for(let k=0;k<n;k++){const a=k/n*2*Math.PI+rr(-.3,.3),L=s*rr(.75,1.15),el=rr(.9,1.25),D=[Math.cos(a),0,Math.sin(a)],S=[-D[2],0,D[0]];const f=t=>add(add(c,D,L*t*(.35+.6*t)),Y,L*el*(t*1.15-t*t*1.0));M('laub',[g*rr(.8,1.25),g*rr(.85,1.2),g*.8]);const m=9;for(let i=1;i<=m;i++){const t=i/m,p=f(t),q=f(Math.min(1,t+.085)),w=L*.26*Math.sin(Math.PI*Math.min(.97,t*.86+.1));for(const e of[-1,1]){const tip=add(add(add(p,S,e*w),sub(q,p),1.0),Y,-w*.22);leafTri(p,q,tip,norm(add(add(Y,S,e*.35),D,.25)))}}}}
function tuft(c,s,n,g=[1,1,1]){for(let i=0;i<n;i++){const a=rr(0,6.28),l=s*rr(.6,1.2),D=[Math.cos(a),0,Math.sin(a)],S=[-D[2]*.007,0,D[0]*.007],b=add(c,D,rr(0,.04)),m=add(add(b,D,l*.18),Y,l*.6),t=add(add(b,D,l*rr(.3,.6)),Y,l);M('laub',mul(g,rr(.8,1.4)));const N=norm(add(Y,D,-.4));const k=[V(sub(b,S),N,0,0),V(add(b,S),N,1,0),V(sub(m,mul(S,.8)),N,0,.5),V(add(m,mul(S,.8)),N,1,.5),V(t,N,.5,1)];quad(k[0],k[1],k[3],k[2]);tri(k[2],k[3],k[4])}}
// ---------- Plätze für Präparate ----------

function rope(p,A,r){for(let k=0;k<4;k++){const P=[],S=Math.abs(A[1])>.9?X:Y,C=norm(cross(S,A)),D=cross(A,C);for(let i=0;i<12;i++){const w=i/12*2*Math.PI;P.push(add(add(add(p,A,(k-1.5)*.027),C,Math.cos(w)*(r+.01)),D,Math.sin(w)*(r+.01)))}M('stoff',[.72,.62,.45]);tube(P,.0135,{closed:true,nr:5})}}
function podest(x,z,w,d,{y=F,art,seedy=0,hoch=2}={}){const r=.085,c=[x,y,z];sol(x-w/2-.05,x+w/2+.05,z-d/2-.05,z+d/2+.05,y,y+1);for(let k=0;k<hoch;k++){const yy=y+r+k*r*1.8;M('stamm',lum(rr(.8,.95),.05));for(const s of[-1,1]){log([x-w/2-.17,yy,z+s*(d/2-r)],[x+w/2+.17,yy,z+s*(d/2-r)],r,r*.95,{nr:12,seg:.35});M('stamm',lum(rr(.8,.95),.05));log([x+s*(w/2-r),yy+r*.9,z-d/2-.17],[x+s*(w/2-r),yy+r*.9,z+d/2+.17],r,r*.95,{nr:12,seg:.35})}}
 const top=y+r*2+(hoch-1)*r*1.8+r*.9;for(const a of[-1,1])for(const b of[-1,1]){rope([x+a*(w/2-r-.15),top-r,z+b*(d/2-r)],X,r);rope([x+a*(w/2-r),top-r*.1,z+b*(d/2-r-.17)],Z,r)}
 const sh=seedy*2.7,H=(u,v)=>{const X1=(u-.5)*w,Z1=(v-.5)*d,e=Math.min(1,Math.min(u*w,(1-u)*w,v*d,(1-v)*d)/.35);return top-.07+e*(.035+.03*Math.sin(X1*2.1+sh)*Math.cos(Z1*2.6+sh)+.014*Math.sin(X1*7+sh)*Math.sin(Z1*6)+.02*Math.sin(X1*3.3+Z1*2.2+sh))},ww=w-r*2.2,dd=d-r*2.2;
 const nx=Math.round(ww/.07),nz=Math.round(dd/.07),id=[];name='erde';cur=B.erde;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/nz,h=H(u,v),e=.01,n=norm([-(H(u+e,v)-H(u-e,v))/(2*e*w),1,-(H(u,v+e)-H(u,v-e))/(2*e*d)]),mo=clamp(.5+.6*Math.sin(u*w*2.3+sh*1.3)*Math.sin(v*d*3.1+sh)+.25*Math.sin(u*w*9)*Math.cos(v*d*8),0,1);tint=[1.25-.55*mo,1.15+.35*mo,1.0-.45*mo];id.push(V([x-ww/2+ww*u,h+rr(-.004,.004),z+dd/2-dd*v],n,u*w,v*d))}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*(nx+1)+i;quad(id[k],id[k+1],id[k+nx+2],id[k+nx+1])}
 const P=(u,v)=>[x-ww/2+ww*u,H(u,1-v),z-dd/2+dd*v],edge=()=>{const s=R(),t=rr(.07,.93),k=rr(.06,.17);return s<.25?[t,k]:s<.5?[t,1-k]:s<.75?[k*d/w,t]:[1-k*d/w,t]};const A=w*d;
 for(let i=0;i<A*2.2;i++)fern(P(...edge()),rr(.17,.33),8,1);for(let i=0;i<A*13;i++)tuft(P(...(R()<.6?edge():[rr(.05,.95),rr(.05,.95)])),rr(.07,.17),6,R()<.5?[1.5,1.25,.7]:[1.1,1.25,.6]);
 for(let i=0;i<A*4;i++){const p=P(...(R()<.7?edge():[rr(.1,.9),rr(.1,.9)])),s=rr(.03,.095);M('fels',lum(rr(.6,1),rr(0,.08)));ball(add(p,Y,s*.15),s,{nr:9,sq:[rr(.9,1.4),rr(.5,.75),rr(.8,1.2)]})}
 for(let i=0;i<A*9;i++){const p=P(rr(.05,.95),rr(.05,.95)),a=rr(0,6.3),s=rr(.02,.035);M('laub',R()<.5?[5,1.7,.8]:[3.4,1.9,1]);const D=[Math.cos(a)*s,.006,Math.sin(a)*s],S=[-D[2]*.6,.004,D[0]*.6],q=add(p,Y,.008),k=[V(sub(q,D),Y,0,0),V(add(q,S),Y,1,0),V(add(q,D),Y,1,1),V(sub(q,S),Y,0,1)];quad(k[0],k[3],k[2],k[1])}
 {const u=rr(.15,.3),v=rr(.2,.35),a=P(u,v),b=P(u+.5*Math.min(1,1.2/w),v+.1);M('stamm',lum(.7,.0));tube([add(a,Y,.03),add(mix(a,b,.4),Y,.055),add(mix(a,b,.75),Y,.035),add(b,Y,.03)],t=>.028*(1-.6*t),{nr:7});tube([add(mix(a,b,.4),Y,.055),add(add(mix(a,b,.55),Y,.13),Z,.1),add(add(mix(a,b,.62),Y,.15),Z,.17)],t=>.012*(1-.6*t),{nr:5})}
 M('messing');box([x,y+.17,z+d/2+.012],[.3,.085,.012],{r:.005});PLAETZE.push({art,x,y:top-.03,z,w,d,typ:'podest'})}
function sockel(x,z,r,art,y=F){sol(x-r*.86,x+r*.86,z-r*.86,z+r*.86,y,y+1);M('eiche',lum(.62,.09));lathe([x,y,z],[[r,0],[r,.09],[r-.025,.115],[r-.05,.12],[r-.06,.15],[r-.06,.42],[r-.03,.44],[r-.005,.47],[r-.005,.52],[r-.02,.54],[.001,.54]],36);M('erde',[.9,1.35,.6]);lathe([x,y+.54,z],[[r-.06,0],[r-.1,.03],[r*.5,.055],[.001,.06]],30);for(let i=0;i<r*7;i++){const a=rr(0,6.3),q=r*rr(.25,.75);fern([x+Math.cos(a)*q,y+.57,z+Math.sin(a)*q],rr(.13,.22),8)}for(let i=0;i<r*26;i++){const a=rr(0,6.3),q=r*rr(.2,.82);tuft([x+Math.cos(a)*q,y+.56,z+Math.sin(a)*q],rr(.06,.13),6,[1.3,1.35,.65])}for(let i=0;i<9;i++){const a=i*.7;tuft([x+Math.cos(a)*(r-.13),y+.56,z+Math.sin(a)*(r-.13)],.1,7,[1.3,1.3,.7])}M('messing');box([x,y+.28,z+r-.055],[.24,.075,.012],{r:.005});PLAETZE.push({art,x,y:y+.6,z,w:r*2,d:r*2,typ:'sockel'})}
// Eichenschild (leer)
function schild(p,D,s,art){const S=norm(cross(Y,D)),pts=[],n=19;const pr=t=>{ // Wappenform, t 0..1 von oben Mitte bis Spitze
  const K=[[0,.5],[.13,.47],[.24,.5],[.33,.46],[.345,.36],[.33,.22],[.345,.05],[.32,-.12],[.25,-.29],[.14,-.42],[0,-.53]],f=t*(K.length-1),i=Math.min(K.length-2,Math.floor(f)),u=f-i,a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],d=K[Math.min(K.length-1,i+2)];return[0,1].map(k=>.5*((2*b[k])+(-a[k]+c[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(-a[k]+3*b[k]-3*c[k]+d[k])*u*u*u))};
 for(let i=0;i<n;i++)pts.push(pr(i/n));for(let i=0;i<n;i++){const q=pr(1-i/n);pts.push([-q[0],q[1]])}
 M('eiche',lum(.78,.12));const lay=[[1,.0],[1,.013],[.95,.029],[.9,.022],[.85,.027],[0,.028]],N=pts.length,uo=J();const P=(k,i)=>{const[a,b]=pts[i%N],m=lay[k][0];return add(add(add(p,S,a*m*s),Y,b*m*s),D,lay[k][1]*1.2)};
 for(let k=0;k<lay.length-1;k++){const a=[],b=[];for(let i=0;i<=N;i++){const T1=sub(P(k,i+1===N+1?1:i+1),P(k,(i-1+N)%N)),W1=sub(P(k+1,i),P(k,i));let nn=norm(cross(W1,T1));if(k===lay.length-2)nn=D;else if(dot(nn,D)<-.01)nn=mul(nn,-1);const uv=(z)=>{const[x,y]=pts[i%N];return[uo[0]*2+y*lay[z][0]*s,uo[1]+x*lay[z][0]*s]};a.push(V(P(k,i),nn,...uv(k)));b.push(V(P(k+1,i),nn,...uv(k+1)))}
  const sg=dot(cross(sub(cur.p.slice(a[1]*3,a[1]*3+3),cur.p.slice(a[0]*3,a[0]*3+3)),sub(cur.p.slice(b[0]*3,b[0]*3+3),cur.p.slice(a[0]*3,a[0]*3+3))),cur.n.slice(a[0]*3,a[0]*3+3))>0;for(let i=0;i<N;i++)sg?quad(a[i],a[i+1],b[i+1],b[i]):quad(a[i],b[i],b[i+1],a[i+1])}
 M('messing');box(add(add(p,Y,-.40*s),D,.045),[.12*s+.03,.035,.008],{ax:[S,Y,D],r:.003});PLAETZE.push({art,x:p[0],y:p[1],z:p[2],n:D,s,typ:'schild'})}
// ============================ EINRICHTUNG ============================
// weggelassene Möbel: rechnen (damit alle Zufallswerte danach gleich bleiben), aber nicht behalten
function ohne(f){const m=Object.keys(B).map(k=>[B[k],['p','n','u','t','i','s'].map(q=>[q,B[k][q].length])]),a=SOL.length,l=LAMPS.length;f();for(const[b,L]of m)for(const[q,n]of L)b[q].length=n;SOL.length=a;LAMPS.length=l}
rug([0,F,.35],6.2,4.2);podest(0,.35,4.3,2.5,{art:'Großes Podest – Gruppe oder kapitaler Hirsch',seedy:1});
podest(4.95,3.95,2.3,1.5,{art:'Podest – einzelnes starkes Stück',seedy:2});podest(-4.75,4.15,2.1,1.4,{art:'Podest – einzelnes starkes Stück',seedy:3});
sofa([-2.95,F,-3.35],.75,1);sofa([2.95,F,-3.35],-.75,1);rug([0,F,-3.55],2.4,1.35);
woodpile([-1.95,F,-HZ+.24],0,.7,.75);woodpile([1.95,F,-HZ+.24],0,.7,.62);
shelf([5.6,F,-HZ+.21],0,1.5,2.1,.36);table([-5.0,F,-HZ+.42],0,1.6,.5,.82);M('stoff',[.5,.3,.18]);lathe([-5.35,F+.82,-HZ+.42],[[.06,0],[.1,.02],[.13,.1],[.1,.2],[.05,.24],[.065,.27]],18);fern([-5.35,F+1.06,-HZ+.42],.34,10);
for(const[x,y]of[[-5.7,2.95],[-3.1,3.55],[3.1,3.55],[5.7,2.95]])schild([x,F+y,HZ-.0],NZ,.78,'Wandschild – Schädel oder Kopf-Schulter');
for(const[z,y]of[[-1.75,4.55],[.95,3.25],[4.0,2.6]])schild([-HX,F+y,z],X,.82,'Wandschild – Kopf-Schulter');for(const[z,y]of[[-1.8,3.3],[1.35,3.3],[4.0,2.6]])schild([HX,F+y,z],NX,.82,'Wandschild – Kopf-Schulter');schild([HX,F+4.6,-1.8],NX,.7,'Wandschild');schild([HX,F+4.6,1.35],NX,.7,'Wandschild');
schild([0,F+2.45,-HZ+1.03],Z,.6,'Ehrenplatz über dem Kamin');
// Galerie oben
for(const x of[-4.75,4.75]){schild([x,F+G+1.5,-HZ],Z,.7,'Galerie – Schädel');}for(const s of[-1,1]){schild([s*HX,F+G+1.45,-4.6],[-s,0,0],.62,'Galerie – Schädel');schild([s*HX,F+G+1.45,-3.7],[-s,0,0],.62,'Galerie – Schädel')}
podest(5.3,-4.55,1.7,1.0,{y:F+G,art:'Galerie – Rehbock',seedy:4,hoch:1});sofa([-2.6,F+G,-4.75],0,2);sofa([2.75,F+G,-4.75],0,1);
// Kaminzimmer
rug([-11.1,F,-.2],4.0,2.7);sofa([-10.9,F,2.05],Math.PI,3);ohne(()=>sofa([-10.9,F,-2.5],0,3));sofa([-8.95,F,-.25],-Math.PI/2,1);table([-11.1,F,-.2],0,1.35,.72,.44);floorLamp([-9.05,F,2.75]);ohne(()=>floorLamp([-9.15,F,-2.95]));
podest(-13.55,2.4,1.5,1.15,{art:'Podest – Keiler oder Bache',seedy:5,hoch:1});ohne(()=>shelf([-14.05,F,-3.79],0,1.4,2.05,.36,{glass:true}));for(const[x,z]of[[-10.3,W.z1]])painting([-10.25-.7,F+1.75,z],NZ,.62,.42,0);
schild([-HX-T,F+1.8,-2.6],NX,.72,'Kaminzimmer – Keilerhaupt');schild([-HX-T,F+1.8,-.7],NX,.72,'Kaminzimmer – Keilerhaupt');schild([-HX-T,F+1.8,.6],NX,.72,'Kaminzimmer');schild([W.x0+.62,F+2.0,Wc],X,.55,'Ehrenplatz Kaminzimmer');
{const w=WL.wF;for(const o of OPS.wF){curtain(w,o.a-.22,.12,2.42,.5,1);curtain(w,o.b+.22,.12,2.42,.5,-1);M('eisen');tube([wp(w,o.a-.35,2.45,-.11),wp(w,o.b+.35,2.45,-.11)],.013);for(const u of[o.a-.37,o.b+.37])ball(wp(w,u,2.45,-.11),.03)}}
// Rehzimmer (Ost vorn)
podest(9.8,3.8,1.7,1.1,{art:'Rehzimmer – Bock oder Ricke mit Kitz',seedy:6,hoch:1});podest(13.1,2.95,1.9,1.4,{art:'Rehzimmer – Sprung Rehe',seedy:7,hoch:1});for(let i=0;i<7;i++)schild([8.2+i*.85,F+1.5+((i+1)%2)*.55,.09],Z,.46,'Rehzimmer – Gehörn');sofa([11.2,F,.62],0,1);
painting([O.x0+T,F+1.8,.65],X,.6,.4,1);
// Raritätenkabinett (Ost hinten)
sockel(10.9,-2.3,.78,'Rarität – z. B. abnormer Hirsch');rug([10.9,F,-2.3],3.2,2.4);shelf([13.95,F,-1.05],-Math.PI/2,1.3,2.0,.36,{glass:true,books:false});sockel(13.35,-3.6,.45,'Rarität – kleines Stück');sockel(8.35,-3.6,.45,'Rarität – kleines Stück');for(const x of[8.15,9.53,10.38,13.45])schild([x,F+1.55,-.09],NZ,.62,'Rarität – abnormes Geweih');schild([11.85,F+1.75,-.09],NZ,.8,'Rarität – Glanzstück');
// Terrasse: Bänke, Holz
function bank(c,ry,w=1.6){solR(c,ry,w,.6);const{q,ax,A,D}=at(c,ry);M('stamm',lum(.85,.05));for(const d of[-.12,.06,.24])log(q(-w/2,.43,d),q(w/2,.43,d),.075,.072,{nr:9});for(const s of[-1,1]){log(q(s*(w/2-.18),0,-.12),q(s*(w/2-.18),.95,-.26),.055,.05,{nr:9});log(q(s*(w/2-.18),0,.22),q(s*(w/2-.18),.38,.2),.055,.055,{nr:9})}for(const y of[.65,.84])log(q(-w/2,y,-.2),q(w/2,y,-.2),.055,.05,{nr:9})}
bank([-4.6,F-.03,6.35],0);bank([4.6,F-.03,6.35],0);bank([-10.5,F-.03,4.6],0,1.9);woodpile([6.75,F-.03,6.2],0,1.0,1.2,.4);table([-8.6,F-.03,5.0],0,.7,.7,.5);
for(const x of[-2.12,2.12]){M('erde',[2.6,1.5,1]);const c=[x,1.08,9.05];lathe(c,[[.1,0],[.13,.02],[.17,.22],[.19,.24],[.19,.28],[.165,.28],[.16,.2]],18);fern(add(c,Y,.2),.42,12);}
// Außen: Platten, Findlinge, Zaun, Gelände
{let z=10.2;for(let i=0;i<11;i++){for(let k=0;k<3;k++){const w=rr(.5,.85),x=-.95+k*.95+rr(-.12,.12)+Math.sin(z*.18)*.8-.8*Math.sin(10.2*.18);stone([x,.0,z+rr(-.12,.12)],X,NZ,Y,w,rr(.5,.75),.045)}z+=.8}
 for(const[x,z2,s]of[[-9.8,8.4,.6],[-9.1,8.9,.35],[8.9,8.0,.55],[9.7,7.5,.38],[16.4,4.2,.5],[-16.6,4.6,.45],[3.4,11.2,.3],[-3.6,11.6,.36]]){M('fels',lum(rr(.7,.95),.03));ball([x,s*.18,z2],s,{nr:16,sq:[1.25,.72,.95]})}
 for(let i=0;i<170;i++){const s=Math.floor(rr(0,4)),k=rr(-16,16);let x,z2;if(s==0){x=k;z2=-HZ-rr(.7,1.3)}else if(s==1){x=k;z2=rr(8.9,10)}else if(s==2){x=-15.6-rr(.1,.8);z2=k*.4}else{x=15+rr(.1,.8);z2=k*.4}if(Math.abs(x)<2.9&&z2>8)continue;if(z2<0&&Math.abs(x)>7.5)z2+=1.1;if(Math.abs(x)>7.8&&z2>8)z2-=1.6;R()<.32?fern([x,0,z2],rr(.3,.55),9,.9):tuft([x,0,z2],rr(.15,.4),9,[1.2,1.3,.6])}
 M('stamm',lum(.7,.0));for(const s of[-1,1])(s<0?ohne:f=>f())(()=>{const P=[];for(let i=0;i<6;i++)P.push([s*(3.2+i*2.7),0,15.5+i*.35]);for(let i=0;i<6;i++){log(add(P[i],Y,-.1),add(P[i],Y,1.12),.075,.07,{nr:9});if(i<5)for(const y of[.45,.88])log(add(P[i],Y,y),add(P[i+1],Y,y+rr(-.05,.05)),.048,.042,{nr:8,seg:.8})}})   // links (s<0) steht jetzt der Zaun des Parkplatzes (revier_lodge.js)
 name='gras';cur=B.gras;const S=40,n=110,id=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=-S/2-0+S*i/n,z2=S/2+2-S*j/n;const g=1+.16*Math.sin(x*.7+1)*Math.sin(z2*.6)+.1*Math.sin(x*1.9+z2*1.3);tint=[g*1.02,g,g*.95];id.push(V([x,0,z2],Y,x,z2))}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*(n+1)+i;quad(id[k],id[k+1],id[k+n+2],id[k+n+1])}}
// ---------- Schlafecke im Kaminzimmer: Bett mit dem Kopf an der Rückwand, Nachttisch mit Lampe, kleiner Teppich ----------
STUFE=4;{const bx=-9.1,z0=W.z0+.06,LB=2.12,BB=1.6,z1=z0+LB,xs=[bx-BB/2-.04,bx+BB/2+.04];sol(bx-BB/2-.12,bx+BB/2+.12,W.z0,z1+.08);
 M('stamm',lum(.95,.05));for(const x of xs){log([x,F,z0+.06],[x,F+1.32,z0+.06],.078,.066,{nr:12,seg:.25,wob:.05});log([x,F,z1-.04],[x,F+.80,z1-.04],.078,.066,{nr:12,seg:.25,wob:.05})}
 for(const y of[.40,1.22])log([xs[0]-.13,F+y,z0+.06],[xs[1]+.13,F+y,z0+.06],.058,.052,{nr:11,seg:.3,wob:.04});for(const y of[.30,.68])log([xs[0]-.12,F+y,z1-.04],[xs[1]+.12,F+y,z1-.04],.058,.052,{nr:11,seg:.3,wob:.04});
 for(let i=0;i<9;i++){M('eiche',lum(rr(.60,.74),.08));box([xs[0]+.14+i*(xs[1]-xs[0]-.28)/8,F+.81,z0+.06],[.17,.80,.035],{r:.01,seg:.4})}
 for(let i=0;i<7;i++){M('stamm',lum(rr(.8,.95),.05));const x=xs[0]+.2+i*(xs[1]-xs[0]-.4)/6;log([x,F+.32,z1-.04],[x,F+.66,z1-.04],.03,.027,{nr:8,seg:.2,caps:0})}
 for(const x of xs){M('eiche',lum(.55,.07));box([x,F+.36,(z0+z1)/2],[.06,.2,LB-.1],{r:.015})}
 M('stoff',lum(1.1));box([bx,F+.47,(z0+z1)/2+.01],[BB-.05,.26,LB-.2],{r:.06,seg:.2,puff:.012});                                                        // Matratze
 for(const s of[-1,1]){M('stoff',lum(1.22));box([bx+s*.38,F+.69,z0+.40],[.68,.17,.44],{ax:[X,norm([0,1,.28]),norm([0,-.28,1])],r:.075,puff:.05,sub:8})}     // Kissen
 const dz0=z0+.66,dz1=z1-.12,nx=26,nz=22,D1=(z,w)=>.60+.028*Math.sin(z*5+w*3)*Math.sin(w*7+1)+.012*Math.sin(z*17+w*5),id=[];                                      // Decke: Loden, hängt an den Seiten herunter
 M('stoff',[.34,.42,.27]);for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=i/nx*2-1,z=dz0+(dz1-dz0)*j/nz,f=q=>{const a=Math.abs(q)*(BB/2+.30),e=BB/2-.02,sg=Math.sign(q)||1;if(a<e-.06)return[sg*a,D1(z,sg*a)];const t=Math.min(1,(a-e+.06)/.12),y0=D1(z,sg*e);return[sg*(e-.06+.085*Math.sin(t*1.57)+.012*Math.sin(z*9)*t),y0-.085*(1-Math.cos(t*1.57))-Math.max(0,a-e-.06)]},[x,y]=f(u),[xa,ya]=f(u-.02),[xb,yb]=f(u+.02);id.push(V([bx+x,F+y,z],norm([-(yb-ya),xb-xa,.03*Math.cos(z*5)]),u,j/nz*1.6))}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*(nx+1)+i;quad(id[k],id[k+1],id[k+nx+2],id[k+nx+1])}
 M('stoff',lum(1.18));box([bx,F+.645,dz0+.02],[BB-.03,.05,.26],{r:.024,seg:.15,puff:.012});                                                                    // umgeschlagenes Laken
 M('stoff',[.62,.16,.10]);box([bx,F+.665,z1-.42],[BB+.06,.055,.52],{r:.026,seg:.14,puff:.014});M('stoff',[1.1,.95,.7]);for(const d of[-.17,.17])box([bx,F+.688,z1-.42+d],[BB+.05,.03,.035],{r:.008,seg:.2});  // Wolldecke am Fußende
 const nx0=-7.80,nz0=W.z0+.27;solR([nx0,F,nz0],0,.46,.42,.62);M('eiche',lum(.6,.08));box([nx0,F+.60,nz0],[.50,.04,.46],{r:.014});for(const a of[-1,1])box([nx0+a*.205,F+.30,nz0],[.03,.58,.38],{r:.006});box([nx0,F+.30,nz0-.18],[.40,.58,.02]);box([nx0,F+.20,nz0],[.40,.025,.38]);M('eiche',lum(.7,.08));box([nx0,F+.49,nz0+.185],[.385,.15,.022],{r:.008});M('messing');ball([nx0,F+.49,nz0+.21],.015);
 M('stoff',[.5,.16,.1]);box([nx0-.02,F+.235,nz0+.05],[.2,.04,.27],{r:.006});M('stoff',[.16,.26,.18]);box([nx0,F+.27,nz0+.04],[.19,.03,.26],{ax:[norm([1,0,.15]),Y,norm([-.15,0,1])],r:.006});
 M('messing',lum(.8));lathe([nx0,F+.62,nz0-.02],[[.085,0],[.08,.012],[.03,.03],[.018,.06],[.034,.11],[.03,.15],[.012,.18],[.010,.27]],18);M('schirm');lathe([nx0,F+.86,nz0-.02],[[.135,0],[.14,.008],[.085,.17]],22);lathe([nx0,F+.86,nz0-.02],[[.082,.17],[.136,.008],[.135,0]],22);lamp([nx0,F+.93,nz0-.02],.62)}
{const c=[-10.62,F,-2.75];M('teppich');const n=8,id=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)id.push(V([c[0]-.42+.84*i/n,F+.016,c[2]+.72-1.44*j/n],Y,.08+.84*j/n,.1+.8*i/n));for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*(n+1)+i;quad(id[k],id[k+1],id[k+n+2],id[k+n+1])}}
// ---------- Waffenschrank im Kaminzimmer: Rückwand links vom Fenster, neben dem Bett, von der Zimmertür aus zu sehen ----------
{const c=[-13.15,F,W.z0+.30],w=.94,h=2.02,d=.44,{q,ax,A,D}=at(c,0),O1=L=>M('eiche',lum(L,.08));solR(c,0,w,d,h);
 O1(.52);for(const s of[-1,1])box(q(s*(w/2-.02),h/2,0),[.04,h-.06,d],{ax,seg:.35});for(let i=0;i<5;i++){O1(rr(.5,.6));box(q(-w/2+.115+i*.177,h/2,-d/2+.012),[.172,h-.08,.024],{ax,r:.006,seg:.5})}
 O1(.48);box(q(0,.06,.005),[w+.05,.12,d+.04],{ax,r:.012});box(q(0,h-.02,.005),[w+.08,.05,d+.05],{ax,r:.016});box(q(0,h+.025,.01),[w+.16,.04,d+.11],{ax,r:.016});box(q(0,h+.09,.17),[w*.62,.10,.03],{ax,r:.02});O1(.6);box(q(0,.64,0),[w-.07,.035,d-.03],{ax});
 for(const s of[-1,1]){O1(rr(.62,.7));box(q(s*(w/4-.012),.375,d/2),[w/2-.045,.47,.03],{ax,r:.008});O1(.5);box(q(s*(w/4-.012),.375,d/2+.018),[w/2-.17,.33,.014],{ax,r:.01});M('messing');ball(q(s*.055,.42,d/2+.034),.016);   // unten zwei Türen
  O1(.6);for(const e of[-1,1])box(q(s*(w/4-.012)+e*(w/4-.045),1.31,d/2),[.055,1.29,.03],{ax,r:.008});for(const y of[.69,1.93])box(q(s*(w/4-.012),y,d/2),[w/2-.04,.06,.03],{ax,r:.008});M('glas');grid(q(s*(w/4-.012)-(w/4-.07),.72,d/2+.003),A,Y,w/2-.14,1.18,2);M('messing');ball(q(s*.03,1.25,d/2+.03),.015)}
 M('stoff',[.20,.34,.20]);grid(q(-w/2+.045,.66,-d/2+.03),A,Y,w-.09,1.3,.3);box(q(0,.672,-.01),[w-.09,.02,d-.08],{ax,r:.004});O1(.58);box(q(0,1.42,-.07),[w-.09,.05,.05],{ax,r:.01});
 for(let i=0;i<5;i++){const a=-.32+i*.16,p=(y,z)=>q(a,y,z),k=[.62,.75,.55,.7,.48][i],hh=[1.80,1.74,1.84,1.77,1.70][i];M('eiche',[1.15*k,.72*k,.5*k]);tube([p(.69,.055),p(.80,.05),p(.90,.035),p(.985,.012),p(1.03,-.002),p(1.12,-.01),p(1.32,-.026)],t=>t<.35?.036-.03*Math.abs(t-.05):t<.66?.017:.021-.012*(t-.66),{nr:8});   // Schaft
  M('eisen',lum(1.4));tube([p(1.05,.018),p(1.2,.006),p(1.4,-.014),p(hh,-.045)],t=>t<.4?.013:.0085,{nr:8});if(i%2===0){tube([p(1.04,.052),p(1.10,.047),p(1.22,.036),p(1.28,.031)],t=>t<.1||t>.9?.021:.0135,{nr:9})}tube([q(a+.01,1.05,.012),q(a+.045,1.03,.03)],.005,{nr:5});M('messing',lum(.6));box(p(.683,.055),[.05,.012,.06],{ax,r:.004})}
 lamp(q(0,1.86,.08),.16,.05)}
// ---------- Ausgabe ----------
for(const k in B){const b=B[k];for(let i=0;i<b.i.length;i+=3){const[a,c,d]=[b.i[i],b.i[i+1],b.i[i+2]].map(q=>b.p.slice(q*3,q*3+3)),g=cross(sub(c,a),sub(d,a)),m=[0,1,2].map(e=>b.n[b.i[i]*3+e]+b.n[b.i[i+1]*3+e]+b.n[b.i[i+2]*3+e]);if(dot(g,m)<0){const t=b.i[i+1];b.i[i+1]=b.i[i+2];b.i[i+2]=t;}}}
let nv=0,ni=0;const list=Object.keys(B).filter(k=>B[k].i.length);for(const k of list){nv+=B[k].p.length/3;ni+=B[k].i.length;console.log(k.padEnd(9),B[k].p.length/3|0,B[k].i.length/3|0)}console.log('gesamt',nv,ni/3);
for(const k of list)for(const a of['p','n','u'])for(const v of B[k][a])if(!isFinite(v))throw k+' '+a+' NaN';
{const a=[];for(const k of list){if(B[k].s.length*3!==B[k].i.length)throw k+' Stufen';a.push(...[Uint8Array.from(B[k].s)])}fs.writeFileSync('stufe.raw',Buffer.concat(a.map(q=>Buffer.from(q.buffer))))}
const vb=new Float32Array(nv*9),ib=new Uint32Array(ni),mb=new Int32Array(ni/3);let o=0,q=0;const parts=[];for(const[m,k]of list.entries()){const b=B[k],c=b.p.length/3,al=MATS[k][1];parts.push({k,v0:o,nv:c,i0:q,ni:b.i.length});for(let i=0;i<c;i++){for(let d=0;d<3;d++){vb[(o+i)*9+d]=b.p[i*3+d];vb[(o+i)*9+3+d]=b.n[i*3+d];vb[(o+i)*9+6+d]=Math.min(.85,al[d]*b.t[i*3+d])}}for(let i=0;i<b.i.length;i++){ib[q+i]=b.i[i]+o;if(i%3==0)mb[(q+i)/3]=k==='glas'?1:(k==='laub'||k==='schirm'||k==='stoff')?2:0}o+=c;q+=b.i.length}
const hd=new Int32Array([nv,ni/3,LAMPS.length]);const lb=new Float32Array(LAMPS.length*5);LAMPS.forEach((l,i)=>lb.set(l.slice(0,5),i*5));fs.writeFileSync('scene.raw',Buffer.concat([hd,lb,vb,ib,mb].map(a=>Buffer.from(a.buffer))));
{const a=new Float32Array(nv*5);let o=0;for(const k of list){const b=B[k];for(let i=0;i<b.p.length/3;i++){a[o++]=b.u[i*2];a[o++]=b.u[i*2+1];a[o++]=b.t[i*3];a[o++]=b.t[i*3+1];a[o++]=b.t[i*3+2]}}fs.writeFileSync('uv.raw',Buffer.from(a.buffer))}
module.exports={B,parts,LAMPS,PLAETZE,nv,ni};
if(require.main===module)fs.writeFileSync('meta.json',JSON.stringify({parts,LAMPS,PLAETZE,SOL,PFOSTEN}));
