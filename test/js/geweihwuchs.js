'use strict';
// ===================== Geweih-Wachstum im Bast und Fegen (Release 12/2026) =====================
// Gilt für Rothirsch, Damhirsch und Rehbock (auch für die Scan-Geweihe). Aus der Prüfseite test/fell-bast-1215 ins Spiel übernommen.
// Wachstum: Das fertige Geweih des Stücks (gleicher Seed) ist das Ziel. Über die Mittellinie (Abstand vom Rosenstock entlang der Oberfläche) wird es
// von unten nach oben „ausgefahren“: Stange schiebt, Sprossen treiben nacheinander als Knubbel aus und werden länger, Krone/Gabel/Schaufel zuletzt.
// Alles, was noch nicht gewachsen ist, liegt als runder Kolben auf der Wachstumsspitze. Kein Skalieren, keine Löcher (Punkte werden nur verschoben,
// Dreiecke bleiben verbunden). Bast: dick, samtig-matt, Enden als Kolben. Fegen: ein Spieltag lang Bastfetzen, danach blank.
// Rechnen (WG.prep, einmal je Geweih) und Anwenden (WG.apply, nur beim Monatswechsel) laufen nie pro Bild.
// Neuer globaler Name: GWW.
const GWW=(()=>{
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),c01=v=>clamp(v,0,1),sstep=(a,b,x)=>{const t=c01((x-a)/(b-a));return t*t*(3-2*t)};
const FARBE={bast:'#978577',bastEnde:'#977764'};
const WG=(()=>{
function heapPush(H,D,n){H.push(n);let i=H.length-1;while(i>0){const p=(i-1)>>1;if(D[H[p]]<=D[H[i]])break;[H[p],H[i]]=[H[i],H[p]];i=p}}
function heapPop(H,D){const top=H[0],last=H.pop();if(H.length){H[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<H.length&&D[H[l]]<D[H[m]])m=l;if(r<H.length&&D[H[r]]<D[H[m]])m=r;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m}}return top}
// P: Positionen (Float32Array), I: Dreiecke (nur sichtbare), seed(i, x,y,z) → Startabstand ≥ 0 oder −1, axis(x,y,z) → Richtung vom Kopf weg
// opt: bin (Stufenhöhe), minAst (kürzeste eigene Sprosse), dur (Dauer einer Sprosse, Anteil 0–1)
function prep(P,I,seed,axis,opt){
  const nV=P.length/3,used=new Uint8Array(nV);for(let t=0;t<I.length;t++)used[I[t]]=1;
  // verschweißen (Nähte der Textur)
  const node=new Int32Array(nV).fill(-1),map=new Map(),NP=[],eps=opt.eps||1e-4;let nN=0;
  for(let i=0;i<nV;i++){if(!used[i])continue;const k=Math.round(P[i*3]/eps)+','+Math.round(P[i*3+1]/eps)+','+Math.round(P[i*3+2]/eps);let n=map.get(k);
    if(n==null){n=nN++;map.set(k,n);NP.push(P[i*3],P[i*3+1],P[i*3+2])}node[i]=n}
  const X=new Float32Array(NP);
  // Nachbarn (CSR)
  const deg=new Int32Array(nN+1);for(let t=0;t<I.length;t+=3){const a=node[I[t]],b=node[I[t+1]],c=node[I[t+2]];deg[a]+=2;deg[b]+=2;deg[c]+=2}
  const off=new Int32Array(nN+1);for(let n=0;n<nN;n++)off[n+1]=off[n]+deg[n];const fill=off.slice(0,nN),adj=new Int32Array(off[nN]);
  const addE=(a,b)=>{adj[fill[a]++]=b;adj[fill[b]++]=a};
  for(let t=0;t<I.length;t+=3){const a=node[I[t]],b=node[I[t+1]],c=node[I[t+2]];addE(a,b);addE(b,c);addE(c,a)}
  const dist=(a,b)=>Math.hypot(X[a*3]-X[b*3],X[a*3+1]-X[b*3+1],X[a*3+2]-X[b*3+2]);
  // Abstand vom Rosenstock entlang der Oberfläche
  const D=new Float64Array(nN).fill(Infinity),H=[];
  for(let i=0;i<nV;i++){const n=node[i];if(n<0)continue;const s=seed(i,P[i*3],P[i*3+1],P[i*3+2]);if(s>=0&&s<D[n])D[n]=s}
  for(let n=0;n<nN;n++)if(D[n]<Infinity)heapPush(H,D,n);
  const done=new Uint8Array(nN),pred=new Int32Array(nN).fill(-1);
  while(H.length){const a=heapPop(H,D);if(done[a])continue;done[a]=1;for(let j=off[a];j<off[a+1];j++){const b=adj[j];if(done[b])continue;const nd=D[a]+dist(a,b);if(nd<D[b]){D[b]=nd;pred[b]=a;heapPush(H,D,b)}}}
  // nicht erreichte Teile (lose Stücke im Scan): Abstand des nächsten erreichten Punkts
  let lose=0;{const R=[];for(let n=0;n<nN;n++)if(D[n]<Infinity)R.push(n);for(let n=0;n<nN;n++)if(D[n]===Infinity){lose++;let best=1e18,bd=0;for(let j=0;j<R.length;j+=3){const r=R[j],q=dist(n,r);if(q<best){best=q;bd=D[r]}}D[n]=bd}}
  // Stufen und Ringe (zusammenhängende Teile je Stufe)
  let el=0;for(let t=0;t<I.length;t+=3)el+=dist(node[I[t]],node[I[t+1]]);el/=Math.max(1,I.length/3);
  const h=Math.max(opt.bin,el*1.8),B=new Int32Array(nN);for(let n=0;n<nN;n++)B[n]=Math.floor(D[n]/h);
  const uf=new Int32Array(nN);for(let n=0;n<nN;n++)uf[n]=n;const find=x=>{while(uf[x]!==x){uf[x]=uf[uf[x]];x=uf[x]}return x};
  for(let a=0;a<nN;a++)for(let j=off[a];j<off[a+1];j++){const b=adj[j];if(B[a]===B[b]){const ra=find(a),rb=find(b);if(ra!==rb)uf[ra]=rb}}
  const cid=new Int32Array(nN).fill(-1),root2c=new Map();let nC=0;const cBin=[];
  for(let n=0;n<nN;n++){const r=find(n);let c=root2c.get(r);if(c==null){c=nC++;root2c.set(r,c);cBin.push(B[n])}cid[n]=c}
  const cnt=new Float64Array(nC),cen=new Float64Array(nC*3),maxD=new Float64Array(nC);
  for(let n=0;n<nN;n++){const c=cid[n];cnt[c]++;cen[c*3]+=X[n*3];cen[c*3+1]+=X[n*3+1];cen[c*3+2]+=X[n*3+2];if(D[n]>maxD[c])maxD[c]=D[n]}
  for(let c=0;c<nC;c++){cen[c*3]/=cnt[c];cen[c*3+1]/=cnt[c];cen[c*3+2]/=cnt[c]}
  // Kovarianz (Querschnitt-Form)
  const S=new Float64Array(nC*6);
  for(let n=0;n<nN;n++){const c=cid[n],x=X[n*3]-cen[c*3],y=X[n*3+1]-cen[c*3+1],z=X[n*3+2]-cen[c*3+2];S[c*6]+=x*x;S[c*6+1]+=y*y;S[c*6+2]+=z*z;S[c*6+3]+=x*y;S[c*6+4]+=x*z;S[c*6+5]+=y*z}
  for(let c=0;c<nC;c++)for(let k=0;k<6;k++)S[c*6+k]/=cnt[c];
  // Eltern-Ring (eine Stufe tiefer, am meisten verbunden)
  const link=new Map();
  for(let a=0;a<nN;a++)for(let j=off[a];j<off[a+1];j++){const b=adj[j];if(B[a]<B[b]){const ca=cid[a],cb=cid[b];const k=cb*nC+ca;link.set(k,(link.get(k)||0)+1)}}
  const par=new Int32Array(nC).fill(-1),pbest=new Float64Array(nC).fill(-1);
  for(const [k,v] of link){const cb=Math.floor(k/nC),ca=k-cb*nC,sc=cBin[ca]*1e6+v;if(sc>pbest[cb]){pbest[cb]=sc;par[cb]=ca}}
  // Ringe ohne Eltern (über Stufe 0): nächster tieferer Ring
  for(let c=0;c<nC;c++)if(par[c]<0&&cBin[c]>0){let best=1e18;for(let d=0;d<nC;d++){if(cBin[d]>=cBin[c])continue;const q=(cen[c*3]-cen[d*3])**2+(cen[c*3+1]-cen[d*3+1])**2+(cen[c*3+2]-cen[d*3+2])**2-cBin[d]*1e-3;if(q<best){best=q;par[c]=d}}}
  const kids=Array.from({length:nC},()=>[]);for(let c=0;c<nC;c++)if(par[c]>=0)kids[par[c]].push(c);
  const order=[...Array(nC).keys()].sort((a,b)=>cBin[a]-cBin[b]);
  const leaf=Float64Array.from(maxD);for(let i=nC-1;i>=0;i--){const c=order[i];if(par[c]>=0&&leaf[c]>leaf[par[c]])leaf[par[c]]=leaf[c]}
  // Richtung der Mittellinie je Ring, Ahnen je Stufe
  const anc=new Array(nC);for(const c of order){const p=par[c];const a=p>=0?anc[p].slice():[];while(a.length<cBin[c])a.push(a.length?a[a.length-1]:c);a[cBin[c]]=c;anc[c]=a}
  const dir=new Float64Array(nC*3);
  for(let c=0;c<nC;c++){const a=anc[c],k=Math.max(0,cBin[c]-3),b=a[k];let x=cen[c*3]-cen[b*3],y=cen[c*3+1]-cen[b*3+1],z=cen[c*3+2]-cen[b*3+2],l=Math.hypot(x,y,z);
    if(l<h*.8||b===c){const ax=axis(cen[c*3],cen[c*3+1],cen[c*3+2]);if(l<1e-6){x=ax[0];y=ax[1];z=ax[2]}else{x=x/l+ax[0]*.5;y=y/l+ax[1]*.5;z=z/l+ax[2]*.5}l=Math.hypot(x,y,z)}
    dir[c*3]=x/l;dir[c*3+1]=y/l;dir[c*3+2]=z/l}
  // Querschnitt im Ring: Radius in einer Richtung u (senkrecht zur Mittellinie) und kleinster Radius (Dicke)
  const rho=(c,ux,uy,uz)=>{const s=c*6;return Math.sqrt(Math.max(1e-8,2*(ux*ux*S[s]+uy*uy*S[s+1]+uz*uz*S[s+2]+2*(ux*uy*S[s+3]+ux*uz*S[s+4]+uy*uz*S[s+5]))))};
  const thin=new Float64Array(nC),rad=new Float64Array(nC);
  for(let c=0;c<nC;c++){const tx=dir[c*3],ty=dir[c*3+1],tz=dir[c*3+2];let ex=Math.abs(tx)<.9?1:0,ey=ex?0:1,ez=0;const dp=ex*tx+ey*ty;ex-=dp*tx;ey-=dp*ty;ez-=dp*tz;let l=Math.hypot(ex,ey,ez);ex/=l;ey/=l;ez/=l;
    const fx=ty*ez-tz*ey,fy=tz*ex-tx*ez,fz=tx*ey-ty*ex;
    const s=c*6,q=(ax,ay,az,bx,by,bz)=>ax*bx*S[s]+ay*by*S[s+1]+az*bz*S[s+2]+(ax*by+ay*bx)*S[s+3]+(ax*bz+az*bx)*S[s+4]+(ay*bz+az*by)*S[s+5];
    const a=q(ex,ey,ez,ex,ey,ez),b=q(ex,ey,ez,fx,fy,fz),d=q(fx,fy,fz,fx,fy,fz),tr=a+d,dt=Math.sqrt(Math.max(0,(a-d)*(a-d)/4+b*b));
    thin[c]=Math.sqrt(Math.max(1e-8,2*(tr/2-dt)));rad[c]=Math.sqrt(Math.max(1e-8,tr))}
  // Verzweigungen: Hauptast = Kind mit der längsten Fortsetzung; andere Kinder ab minAst Länge = eigene Sprosse
  const br=new Int32Array(nC).fill(-1),BR=[];
  for(const c of order){const p=par[c];
    if(p<0){br[c]=BR.length;BR.push({par:-1,d0:0,c0:c,L:leaf[c]});continue}
    let main=-1;for(const k of kids[p])if(main<0||leaf[k]>leaf[main])main=k;
    const d0=cBin[c]*h,len=leaf[c]-d0;
    let rt=br[p];while(BR[rt].par>=0)rt=BR[rt].par;
    // Perlen/Riefen dicht am Ansatz (Rehgehörn) sind keine Sprossen
    if(c===main||len<opt.minAst||d0<(opt.astAb||0)*BR[rt].L)br[c]=br[p];else{br[c]=BR.length;BR.push({par:br[p],d0,c0:c,L:len})}}
  // Gabel: Punkte im gemeinsamen Ring kurz unter dem Ansatz einer Sprosse gehören schon zur Sprosse – entschieden über den kürzesten
  // Weg vom Rosenstock (wohin führt der Weg weiter?). Sonst wäre die Spitze an der Gabel ein breiter Trichter.
  const nb=new Int32Array(nN),leafN=Float64Array.from(D);for(let n=0;n<nN;n++)nb[n]=br[cid[n]];
  {const ord=Array.from({length:nN},(_,i)=>i).sort((a,b)=>D[b]-D[a]),V=new Array(nN);
    for(const n of ord){const own=br[cid[n]];let best=own,tot=1;const M=V[n];
      if(M){for(const w of M.values())tot+=w;const J=Math.max(2*h,rad[cid[n]]*1.6);let bw=(M.get(own)||0)+1;
        for(const [b,w] of M)if(b!==own&&BR[b].par===own&&BR[b].d0>D[n]&&BR[b].d0-D[n]<=J&&w>bw){bw=w;best=b}V[n]=null}
      nb[n]=best;const p=pred[n];if(p>=0){let P=V[p];if(!P)P=V[p]=new Map();P.set(best,(P.get(best)||0)+tot);if(leafN[n]>leafN[p])leafN[p]=leafN[n]}}
    const mn=BR.map(()=>Infinity),mx=BR.map(()=>0);for(let n=0;n<nN;n++){const b=nb[n];if(D[n]<mn[b])mn[b]=D[n];if(D[n]>mx[b])mx[b]=D[n]}
    BR.forEach((b,i)=>{if(b.par>=0&&mn[i]<Infinity)b.d0=Math.min(b.d0,mn[i]);b.L=Math.max(h*.5,mx[i]-b.d0)})}
  // Zeiten: Hauptstange 0 → 1, Sprosse ab dem Zeitpunkt, an dem die Stange dort vorbei ist
  // Startdicke je Verzweigung: Dicke ein Stück über dem Ansatz (nicht die Rose, nicht der verschmolzene Ring an der Gabel)
  const tief=new Int32Array(BR.length).fill(-1);for(let c=0;c<nC;c++){const b=br[c];if(tief[b]<0||cBin[c]>cBin[tief[b]])tief[b]=c}
  BR.forEach((b,i)=>{const cl=tief[i],k=Math.min(cBin[cl],Math.floor((b.d0+Math.min(b.L*.3,7))/h)),c=anc[cl][k];b.R0=thin[c!=null&&br[c]===i?c:b.c0]});
  for(const b of BR){
    if(b.par<0){b.T0=0;b.dur=1}else{const p=BR[b.par],fr=c01((b.d0-p.d0)/Math.max(1e-6,p.L));b.T0=Math.min(.95,p.T0+p.dur*fr);b.dur=Math.max(.05,Math.min(opt.dur,1-b.T0))}
    b.chain=[];for(let x=BR.indexOf(b);x>=0;x=BR[x].par)b.chain.unshift(x)}
  // Mittellinie je Verzweigung und Stufe: alle Ringe derselben Verzweigung in einer Stufe zusammen (Bruchstücke eines Rings,
  // kleine Beulen) → ruhige Mitte, Richtung und Querschnitt-Form
  const skMap=new Map(),skN=new Int32Array(nN),SK=[];
  for(let n=0;n<nN;n++){const b=nb[n],k=B[n],key=b*100000+k;let i=skMap.get(key);if(i==null){i=SK.length;skMap.set(key,i);SK.push({b,k,n:0,s:[0,0,0],q:[0,0,0,0,0,0],c:cid[n],cn:0})}
    const e=SK[i],x=X[n*3],y=X[n*3+1],z=X[n*3+2];e.n++;e.s[0]+=x;e.s[1]+=y;e.s[2]+=z;e.q[0]+=x*x;e.q[1]+=y*y;e.q[2]+=z*z;e.q[3]+=x*y;e.q[4]+=x*z;e.q[5]+=y*z;skN[n]=i}
  for(const e of SK){const m=e.n,cx=e.s[0]/m,cy=e.s[1]/m,cz=e.s[2]/m;e.C=[cx,cy,cz];e.S=[e.q[0]/m-cx*cx,e.q[1]/m-cy*cy,e.q[2]/m-cz*cz,e.q[3]/m-cx*cy,e.q[4]/m-cx*cz,e.q[5]/m-cy*cz]}
  for(let c=0;c<nC;c++){const e=SK[skMap.get(br[c]*100000+cBin[c])];if(e&&cnt[c]>e.cn){e.cn=cnt[c];e.c=c}}
  const skFind=(b,k)=>{for(let kk=k;kk>=0;kk--){const i=skMap.get(b*100000+kk);if(i!=null)return i}const p=BR[b].par;return p>=0?skFind(p,k):0};
  for(const e of SK){const a=anc[e.c],k3=Math.max(0,e.k-3),c3=a[k3],o=SK[skFind(br[c3],k3)];let x=e.C[0]-o.C[0],y=e.C[1]-o.C[1],z=e.C[2]-o.C[2],l=Math.hypot(x,y,z);
    if(l<h*.8){const ax=axis(...e.C);if(l<1e-6){x=ax[0];y=ax[1];z=ax[2]}else{x=x/l+ax[0]*.5;y=y/l+ax[1]*.5;z=z/l+ax[2]*.5}l=Math.hypot(x,y,z)}
    e.T=[x/l,y/l,z/l];const S6=e.S,tx=e.T[0],ty=e.T[1],tz=e.T[2];
    let ex=Math.abs(tx)<.9?1:0,ey=ex?0:1,ez=0;const dp=ex*tx+ey*ty;ex-=dp*tx;ey-=dp*ty;ez-=dp*tz;const ll=Math.hypot(ex,ey,ez);ex/=ll;ey/=ll;ez/=ll;
    const fx=ty*ez-tz*ey,fy=tz*ex-tx*ez,fz=tx*ey-ty*ex,q=(ax,ay,az,bx,by,bz)=>ax*bx*S6[0]+ay*by*S6[1]+az*bz*S6[2]+(ax*by+ay*bx)*S6[3]+(ax*bz+az*bx)*S6[4]+(ay*bz+az*by)*S6[5];
    const qa=q(ex,ey,ez,ex,ey,ez),qb=q(ex,ey,ez,fx,fy,fz),qd=q(fx,fy,fz,fx,fy,fz),tr=qa+qd,dt=Math.sqrt(Math.max(0,(qa-qd)*(qa-qd)/4+qb*qb));
    e.thin=Math.sqrt(Math.max(1e-8,2*(tr/2-dt)));e.rad=Math.sqrt(Math.max(1e-8,tr));
    // Richtung der Dicke (flache Seite der Schaufel)
    const lm=tr/2-dt;let va=qb,vb=lm-qa;if(Math.abs(va)+Math.abs(vb)<1e-9){va=lm-qd;vb=qb}if(Math.abs(va)+Math.abs(vb)<1e-9){va=1;vb=0}const vl=Math.hypot(va,vb);e.Np=[(ex*va+fx*vb)/vl,(ey*va+fy*vb)/vl,(ez*va+fz*vb)/vl]}
  const skRho=(i,ux,uy,uz)=>{const S6=SK[i].S;return Math.sqrt(Math.max(1e-8,2*(ux*ux*S6[0]+uy*uy*S6[1]+uz*uz*S6[2]+2*(ux*uy*S6[3]+ux*uz*S6[4]+uy*uz*S6[5]))))};
  // Startdicke je Verzweigung neu aus der Mittellinie (ein Stück über dem Ansatz)
  {const best=BR.map(()=>0);for(const e of SK){const b=BR[e.b],d=e.k*h-b.d0;if(d>=h&&d<=Math.max(2*h,Math.min(b.L*.4,8))&&e.thin>best[e.b])best[e.b]=e.thin}
   BR.forEach((b,i)=>{b.R0=best[i]>0?best[i]:(b.par>=0?BR[b.par].R0*.5:Math.max(b.R0,h*.5))})}
  // Schaufel (Damhirsch): breite Querschnitte
  const Rm=Math.max(...BR.filter(b=>b.par<0).map(b=>b.R0)),palm=new Float64Array(SK.length),mainLvor=Math.max(...BR.filter(b=>b.par<0).map(b=>b.L));let palmD=Infinity;
  // Beginn der Schaufel: erste breite Stelle der Hauptstange; ab dort (weich) gilt alles als Schaufel, auch die Enden daran
  if(opt.schaufel){SK.forEach(e=>{const m=e.rad/Math.max(1e-6,e.thin)*.5+e.rad/Rm*.5;if(m>2.15&&BR[e.b].par<0&&e.k*h>mainLvor*.2)palmD=Math.min(palmD,e.k*h)});
    if(palmD<Infinity)SK.forEach((e,i)=>{const b=BR[e.b];if(b.par<0||b.d0>=palmD-2*h)palm[i]=sstep(palmD-2*h,palmD+6,e.k*h)})}
  // geglättete Mitte (±2 Stufen) für das Verbreitern der Schaufel – sonst Stufen zwischen den Ringen
  for(const e of SK){let sx=0,sy=0,sz=0,sn=0;for(let k=e.k-2;k<=e.k+2;k++){const i=skMap.get(e.b*100000+k);if(i==null)continue;const o=SK[i];sx+=o.C[0]*o.n;sy+=o.C[1]*o.n;sz+=o.C[2]*o.n;sn+=o.n}e.Cs=[sx/sn,sy/sn,sz/sn]}
  const mainL=Math.max(...BR.filter(b=>b.par<0).map(b=>b.L));
  // Schaufel je Punkt: Anteil nach dem Abstand (weich), Bezug immer die Mitte der Hauptstange in dieser Stufe (alle Enden mit)
  const palmN=new Float32Array(nN),palmR=new Int32Array(nN);
  if(palmD<Infinity)for(let n=0;n<nN;n++){palmN[n]=sstep(palmD-2*h,palmD+6,D[n]);if(palmN[n]>0)palmR[n]=skFind(BR[nb[n]].chain[0],B[n])}
  // Dreiecke auf Knoten, Normalen der fertigen Form
  const tri=new Int32Array(I.length);for(let t=0;t<I.length;t++)tri[t]=node[I[t]];
  const N0=new Float32Array(nN*3);
  for(let t=0;t<tri.length;t+=3){const a=tri[t]*3,b=tri[t+1]*3,c=tri[t+2]*3;const ux=X[b]-X[a],uy=X[b+1]-X[a+1],uz=X[b+2]-X[a+2],vx=X[c]-X[a],vy=X[c+1]-X[a+1],vz=X[c+2]-X[a+2];
    const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(const k of [a,b,c]){N0[k]+=nx;N0[k+1]+=ny;N0[k+2]+=nz}}
  for(let n=0;n<nN;n++){const l=Math.hypot(N0[n*3],N0[n*3+1],N0[n*3+2])||1;N0[n*3]/=l;N0[n*3+1]/=l;N0[n*3+2]/=l}
  return {palmD,palmN,palmR,adj,off,nV,nN,node,X,D,B,cid,cBin,leaf,leafN,nb,anc,br,BR,SK,skN,skFind,skRho,palm,tPalm:palmD<Infinity?palmD/mainL:1,h,tri,N0,lose,nC,mainL,
    pos:new Float32Array(nN*3),tip:new Float32Array(nN),nrm:new Float32Array(nN*3)}}

// Anwenden: g = Wachstum 0–1; o: {rund (Bast: Enden als Kolben), dick (Bast-Verdickung, Anteil der Sprossen-Dicke), kolben (kleinster Kolben-Radius
//   × Dicke der Sprosse), kmax (höchste Verdickung der Enden), streck (Kolbenlänge), zone (Länge des Anschwellens), breit (Schaufel-Breite 0–1)}
function apply(W,g,o,geo){const {BR,h,leafN,nb,X,D,SK,skN,skFind,palm,N0}=W;
  const F=new Float64Array(BR.length),act=new Uint8Array(BR.length),capL=new Float64Array(BR.length),Rmin=new Float64Array(BR.length);
  BR.forEach((b,i)=>{act[i]=g>=b.T0-1e-9?1:0;Rmin[i]=b.R0*o.kolben;capL[i]=o.rund?Math.max(Rmin[i]*1.1,h*1.5):0;
    let f=b.d0+b.L*c01((g-b.T0)/b.dur);if(o.rund)f=Math.min(f,b.d0+Math.max(b.L-capL[i],h*.5));F[i]=f});
  // je Ring: wirksame Verzweigung, Grenze und Stelle der Mittellinie an der Wachstumsspitze
  const nBR=BR.length,dF=new Float64Array(nBR),inact=new Uint8Array(nBR),eb=new Int32Array(nBR),fs=new Int32Array(nBR),fa=new Int32Array(nBR);
  for(let c=0;c<nBR;c++){const ch=BR[c].chain;let e=ch[0],lim=F[e],ia=0;
    for(let j=1;j<ch.length;j++){const bj=ch[j];if(act[bj]&&BR[bj].d0<=F[ch[j-1]]+h){e=bj;lim=F[bj]}else{lim=Math.min(F[ch[j-1]],BR[bj].d0);
      // Stange schon vorbei, Sprosse treibt noch nicht: alles davon an ihren Ansatz (kleiner Knubbel); sonst mit auf den Kolben der Stange
      if(F[ch[j-1]]>=BR[bj].d0-h){ia=1;fa[c]=skFind(bj,Math.floor(BR[bj].d0/h)+1)}break}}
    dF[c]=lim;inact[c]=ia;eb[c]=e;fs[c]=skFind(e,Math.floor(lim/h))}
  const Pn=W.pos,Tp=W.tip,breit=o.breit==null?1:o.breit;
  for(let n=0;n<W.nN;n++){const c=nb[n],d=D[n],e=eb[c],t=fs[c],ST=SK[t];const x=X[n*3],y=X[n*3+1],z=X[n*3+2];
    const kf=o.rund&&palm[t]<.5?clamp(Rmin[e]/Math.max(1e-6,ST.thin),1,o.kmax):1,dick=o.dick*BR[e].R0;
    if(!inact[c]&&d<=dF[c]){
      // gewachsen: entlang der Normale etwas dicker (Bast), kurz vor der Spitze zum Kolben anschwellen
      const cut=o.rund||dF[c]<leafN[n]-1e-6,near=cut?sstep(capL[e]*(o.zone||1.6)+h,0,dF[c]-d):0,auf=dick+near*(kf-1)*ST.thin;
      let px=x,py=y,pz=z;
      // kurz vor der Spitze: Querschnitt rund und nicht breiter als ein Kolben (sonst Trichter, wo die Stange später breit wird)
      const si=skN[n];if(near>0&&palm[si]<.5){const E=SK[si],[cx,cy,cz]=E.C,[tx,ty,tz]=E.T;let ox=x-cx,oy=y-cy,oz=z-cz;const a=ox*tx+oy*ty+oz*tz;ox-=a*tx;oy-=a*ty;oz-=a*tz;
        const l=Math.hypot(ox,oy,oz);if(l>1e-5){const ru=W.skRho(si,ox/l,oy/l,oz/l),Rc=Math.max(BR[e].R0*1.3,E.thin*1.1),f=1+(Math.min(1,Rc/ru)-1)*near;px=cx+a*tx+ox*f;py=cy+a*ty+oy*f;pz=cz+a*tz+oz*f}}
      px+=N0[n*3]*auf;py+=N0[n*3+1]*auf;pz+=N0[n*3+2]*auf;
      // Schaufel: Breite quer zur Mittellinie (Dicke bleibt)
      Pn[n*3]=px;Pn[n*3+1]=py;Pn[n*3+2]=pz;Tp[n]=near}
    else{
      // noch nicht gewachsen: auf den Kolben über dem Querschnitt an der Spitze
      if(inact[c]){const A0=SK[fa[c]],r=A0.thin*.35;let vx=x-A0.C[0],vy=y-A0.C[1],vz=z-A0.C[2];const l=Math.hypot(vx,vy,vz)||1;
        Pn[n*3]=A0.C[0]+vx/l*r;Pn[n*3+1]=A0.C[1]+vy/l*r;Pn[n*3+2]=A0.C[2]+vz/l*r;Tp[n]=1;continue}
      const [tx,ty,tz]=ST.T,[Cx,Cy,Cz]=ST.C,O=SK[skN[n]];
      let ux=x-O.C[0],uy=y-O.C[1],uz=z-O.C[2],a=ux*tx+uy*ty+uz*tz;ux-=a*tx;uy-=a*ty;uz-=a*tz;let l=Math.hypot(ux,uy,uz);
      if(l<1e-5){ux=x-Cx;uy=y-Cy;uz=z-Cz;a=ux*tx+uy*ty+uz*tz;ux-=a*tx;uy-=a*ty;uz-=a*tz;l=Math.hypot(ux,uy,uz)}
      if(l<1e-5){ux=Math.abs(tx)<.9?1:0;uy=ux?0:1;uz=0;a=ux*tx+uy*ty;ux-=a*tx;uy-=a*ty;uz-=a*tz;l=Math.hypot(ux,uy,uz)}
      ux/=l;uy/=l;uz/=l;
      const w=c01((d-dF[c])/Math.max(1e-3,leafN[n]-dF[c])),q=w*Math.PI/2,pw=1;
      // Sprosse, die noch nicht treibt: klein im Inneren der Stange (unsichtbar), sonst Kolben
      const Rc=palm[t]<.5?Math.max(BR[e].R0*1.3,ST.thin*1.1):1e9,ru=Math.min(W.skRho(t,ux,uy,uz),Rc),rC=Math.min(ST.rad,Rc);
      const r=ru*pw+dick+(kf-1)*ST.thin,len=(Math.max(ST.thin,palm[t]<.5?rC*.8:0)+dick)*kf*o.streck;
      Pn[n*3]=Cx+tx*len*Math.sin(q)+ux*r*Math.cos(q);Pn[n*3+1]=Cy+ty*len*Math.sin(q)+uy*r*Math.cos(q);Pn[n*3+2]=Cz+tz*len*Math.sin(q)+uz*r*Math.cos(q);Tp[n]=1}}
  // Kolben glätten: viele Punkte liegen dicht auf der Kuppel – kurz zum Mittel der Nachbarn ziehen (keine Knitter)
  // Schaufel erst schmal, dann breit: alle Punkte ab dem Schaufel-Beginn quer zur Hauptstange zusammenrücken (die flache Seite bleibt),
  // gleicher Bezug für Gewachsenes, Kolben und Knubbel – keine Risse. Bezug: geglättete Mitte der Hauptstange in der Stufe der (neuen) Lage.
  if(W.palmD<Infinity&&breit<1)for(let n=0;n<W.nN;n++){const c=nb[n],dd=Tp[n]>=.999?Math.min(D[n],dF[c]):D[n],pn=sstep(W.palmD-2*h,W.palmD+6,dd);if(pn<=0)continue;
    const E=SK[skFind(BR[c].chain[0],Math.floor(dd/h))],[cx,cy,cz]=E.Cs,[tx,ty,tz]=E.T,[nx,ny,nz]=E.Np,pw=1-pn*(1-breit);
    let ox=Pn[n*3]-cx,oy=Pn[n*3+1]-cy,oz=Pn[n*3+2]-cz;const a=ox*tx+oy*ty+oz*tz,dn=ox*nx+oy*ny+oz*nz;const lx=ox-a*tx-dn*nx,ly=oy-a*ty-dn*ny,lz=oz-a*tz-dn*nz;
    Pn[n*3]=cx+a*tx+dn*nx+lx*pw;Pn[n*3+1]=cy+a*ty+dn*ny+ly*pw;Pn[n*3+2]=cz+a*tz+dn*nz+lz*pw}
  glaetten(W,o.glatt==null?6:o.glatt,o.glattT==null?.999:o.glattT);
  schreiben(W,geo,true)}
function glaetten(W,it,tg){const {adj,off,nN}=W,P=W.pos,T=W.tip;let Q=W._q||(W._q=new Float32Array(nN*3));
  for(let k=0;k<it;k++){Q.set(P);for(let n=0;n<nN;n++){if(T[n]<tg)continue;let sx=0,sy=0,sz=0,m=0;for(let j=off[n];j<off[n+1];j++){const b=adj[j];sx+=Q[b*3];sy+=Q[b*3+1];sz+=Q[b*3+2];m++}
    const f=k%2?-.53:.5;   // abwechselnd glätten und wieder aufblähen (Taubin): glatt, ohne zu schrumpfen
    if(m){P[n*3]+=(sx/m-Q[n*3])*f;P[n*3+1]+=(sy/m-Q[n*3+1])*f;P[n*3+2]+=(sz/m-Q[n*3+2])*f}}}}
// Ursprünglich (gefegt): Punkte unverändert
function original(W,geo){W.pos.set(W.X);W.tip.fill(0);schreiben(W,geo,false)}
// Knoten → Punkte der Geometrie, Normalen über verschweißte Knoten (keine harten Kanten an Nähten)
function schreiben(W,geo,tipAttr){const {node,tri,nN}=W,Pn=W.pos,N=W.nrm;N.fill(0);
  for(let t=0;t<tri.length;t+=3){const a=tri[t]*3,b=tri[t+1]*3,c=tri[t+2]*3;const ux=Pn[b]-Pn[a],uy=Pn[b+1]-Pn[a+1],uz=Pn[b+2]-Pn[a+2],vx=Pn[c]-Pn[a],vy=Pn[c+1]-Pn[a+1],vz=Pn[c+2]-Pn[a+2];
    const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(const k of [a,b,c]){N[k]+=nx;N[k+1]+=ny;N[k+2]+=nz}}
  for(let n=0;n<nN;n++){const l=Math.hypot(N[n*3],N[n*3+1],N[n*3+2])||1;N[n*3]/=l;N[n*3+1]/=l;N[n*3+2]/=l}
  const P=geo.attributes.position.array,NN=geo.attributes.normal.array;let T=geo.attributes.bastEnde;
  if(!T){T=new THREE.BufferAttribute(new Float32Array(W.nV),1);geo.setAttribute('bastEnde',T)}const TA=T.array;
  for(let i=0;i<W.nV;i++){const n=node[i];if(n<0)continue;P[i*3]=Pn[n*3];P[i*3+1]=Pn[n*3+1];P[i*3+2]=Pn[n*3+2];NN[i*3]=N[n*3];NN[i*3+1]=N[n*3+1];NN[i*3+2]=N[n*3+2];TA[i]=W.tip[n]}
  geo.attributes.position.needsUpdate=true;geo.attributes.normal.needsUpdate=true;T.needsUpdate=true;geo.computeBoundingSphere()}
return {prep,apply,original};
})();
const BAST_U={uBast:{value:new THREE.Color(FARBE.bast)},uEnde:{value:new THREE.Color(FARBE.bastEnde)},uCov:{value:1}};
function bastMaterial(fetzen){const m=new THREE.MeshStandardMaterial({roughness:1,metalness:0,side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,BAST_U);
    sh.vertexShader='attribute float bastEnde;varying float vEnde;varying vec3 vBp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvEnde=bastEnde;vBp=position;'+(fetzen?'transformed+=objectNormal*.16;':''));
    const noise='float fbH(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\nfloat fbN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(fbH(i),fbH(i+vec3(1,0,0)),f.x),mix(fbH(i+vec3(0,1,0)),fbH(i+vec3(1,1,0)),f.x),f.y),mix(mix(fbH(i+vec3(0,0,1)),fbH(i+vec3(1,0,1)),f.x),mix(fbH(i+vec3(0,1,1)),fbH(i+vec3(1,1,1)),f.x),f.y),f.z);}\n';
    sh.fragmentShader='uniform vec3 uBast,uEnde;uniform float uCov;varying float vEnde;varying vec3 vBp;\n'+noise+sh.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n{float n=fbN(vBp*1.7)*.6+fbN(vBp*5.3)*.4;'+(fetzen?'float m=fbN(vBp*.32)*.7+fbN(vBp*1.1)*.3;if(m>uCov)discard;':'')+'diffuseColor.rgb=mix(uBast,uEnde,clamp(vEnde,0.,1.))*(.9+.2*n);}')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float fr=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));totalEmissiveRadiance+=uBast*.12*pow(fr,2.2);}')};
  m.customProgramCacheKey=()=>'fbBast'+(fetzen?1:0);return m}
const BAST_M=bastMaterial(false),FETZEN_M=bastMaterial(true);
function fetzenBauen(t){if(t.fetzen)return t.fetzen;const W=t.W,X=W.X,D=W.D,grp=new THREE.Group();
  const ov=new THREE.Mesh(t.geo,FETZEN_M);ov.castShadow=true;ov.frustumCulled=false;ov.raycast=()=>{};grp.add(ov);
  // Streifen: an zufälligen Stellen der Stange (fester Zufall), hängen nach unten, leicht gedreht
  let z=0x5bd1e995;const rnd=()=>{z^=z<<13;z>>>=0;z^=z>>>17;z^=z<<5;z>>>=0;return z/4294967296};
  const L=W.mainL,dn=t.unten.clone().normalize(),strips=[];
  const cand=[];for(let n=0;n<W.nN;n+=7)if(D[n]>L*.12&&D[n]<L*.92)cand.push(n);
  for(let k=0;k<14&&cand.length;k++){const n=cand[Math.floor(rnd()*cand.length)],p=new THREE.Vector3(X[n*3],X[n*3+1],X[n*3+2]);
    const nr=new THREE.Vector3(W.nrm[n*3],W.nrm[n*3+1],W.nrm[n*3+2]);if(nr.lengthSq()<.5)nr.set(1,0,0);
    const len=L*(.05+.09*rnd()),wid=L*(.012+.012*rnd()),seg=6,pos=[],uv=[],idx=[],side=new THREE.Vector3().crossVectors(dn,nr).normalize();if(side.lengthSq()<.5)side.set(0,0,1);
    for(let i=0;i<=seg;i++){const s=i/seg,c=p.clone().addScaledVector(nr,.25+s*len*.18).addScaledVector(dn,s*len).addScaledVector(side,Math.sin(s*2.4+k)*len*.12),w=wid*(1-s*.55);
      const a=c.clone().addScaledVector(side,w),b=c.clone().addScaledVector(side,-w);pos.push(a.x,a.y,a.z,b.x,b.y,b.z);uv.push(0,s,1,s);if(i<seg){const q=i*2;idx.push(q,q+1,q+2,q+1,q+3,q+2)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('bastEnde',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3).fill(.6),1));g.setIndex(idx);g.computeVertexNormals();
    const sm=new THREE.Mesh(g,BAST_M);sm.castShadow=true;sm.frustumCulled=false;sm.raycast=()=>{};sm.userData.ab=rnd();grp.add(sm);strips.push(sm)}
  t.mesh.add(grp);t.fetzen={grp,ov,strips};return t.fetzen}

// ---------- Einstellungen je Art (Bast-Optik) und je Geweih-Art (Vorbereitung) ----------
const BAST_O={hirsch:{rund:true,dick:.16,kolben:.85,kmax:2.3,streck:1.1,zone:2.4},damhirsch:{rund:true,dick:.14,kolben:.75,kmax:2,streck:1.05,zone:2},
  rehbock:{rund:true,dick:.16,kolben:.8,kmax:2.2,streck:1.05,zone:2.2,glatt:14,glattT:.35}};
const PREP_O={hirsch:{bin:1.1,minAst:3,dur:.42},damhirsch:{bin:.9,minAst:2.4,dur:.36,schaufel:true},rehbock:{bin:.32,minAst:1.1,dur:.4,astAb:.18}};
// Richtung „nach unten“ im Raum eines Meshes (für hängende Bastfetzen)
function abwaerts(m){m.updateWorldMatrix(true,false);const inv=new THREE.Matrix4().copy(m.matrixWorld).invert();return new THREE.Vector3(0,-1,0).transformDirection(inv)}
// Ein Teil = eine Stange: {kk, mesh, geo (eigene, veränderbare Geometrie), matOrig, seed(i,x,y,z) → Startabstand ≥ 0 oder −1, axis(x,y,z) → Richtung vom Kopf weg}
function vorbereiten(t){if(t.W)return t.W;const P=t.geo.attributes.position.array,I=t.geo.index.array;
  t.W=WG.prep(P,I,t.seed,t.axis,Object.assign({},PREP_O[t.kk],t.prep||{}));t.unten=t.unten||abwaerts(t.mesh);return t.W}
// Zustand anzeigen. Z = {z:'ab'|'bast'|'fegen'|'fegt', g: Wachstum 0–1 (Bast) bzw. Fortschritt 0–1 (Fegen)}, farbe = Bastfarbe [r,g,b]
function zeigen(T,Z,farbe){const z=Z.z,v=Z.g==null?1:Z.g;if(farbe){BAST_U.uBast.value.setRGB(farbe[0],farbe[1],farbe[2])}
  for(const t of T){const m=t.mesh;
    if(z==='ab'){m.visible=false;if(t.fetzen)t.fetzen.grp.visible=false;t.stand='ab';continue}
    m.visible=true;
    if(z==='bast'){const key='b'+Math.round(v*1000);m.userData.gwFix=true;if(t.stand!==key){const o=Object.assign({},BAST_O[t.kk]);if(t.kk==='damhirsch'){const W0=vorbereiten(t),tp=W0.tPalm;o.breit=.3+.7*sstep(tp,Math.min(1,tp+(1-tp)*.85),v)}
        WG.apply(vorbereiten(t),v,o,t.geo);t.stand=key}
      m.geometry=t.geo;m.material=BAST_M;if(t.fetzen)t.fetzen.grp.visible=false;continue}
    // gefegt oder beim Fegen: fertige Form, Fetzen darüber
    m.userData.gwFix=false;if(t.stand&&t.stand[0]==='b'){WG.original(t.W,t.geo);m.geometry=t.geo}t.stand='o';m.material=t.matOrig;
    if(z==='fegen'){vorbereiten(t);const F=fetzenBauen(t);F.grp.visible=v<.98;BAST_U.uCov.value=.78*(1-v)*(1-v)+.04;F.strips.forEach(s=>s.visible=s.userData.ab>v*1.15)}
    else if(t.fetzen)t.fetzen.grp.visible=false}}
// Aufräumen (Geweih wird ersetzt): Geometrien freigeben
function frei(T){for(const t of T){if(t.fetzen){t.fetzen.grp.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry!==t.geo)o.geometry.dispose()});if(t.fetzen.grp.parent)t.fetzen.grp.parent.remove(t.fetzen.grp)}t.fetzen=null}}
// Aufgaben nacheinander (eine je Takt), damit beim Erscheinen mehrerer Stücke das Bild nicht hängt (Kopf anpassen, Geweih umformen)
const JOBS=[];let pump=0;
function job(fn){JOBS.push(fn);if(!pump)pump=setTimeout(lauf,16)}
function lauf(){pump=0;const f=JOBS.shift();try{f()}catch(e){console.warn('Geweih',e)}if(JOBS.length)pump=setTimeout(lauf,16)}
// Lizenzzeile der Scans (einmal) in die Liste auf dem Startbildschirm
function lizenz(text){const c=typeof document!=='undefined'&&document.getElementById('credits');if(c&&c.textContent.indexOf(text.slice(0,30))<0)c.textContent+=' · '+text}
// Stücke, die aus dem Spiel genommen werden (a.removed), geben ihre Geweih-Geometrien frei (Speicher auf dem iPad)
const REG=[];
function melde(a,fn){REG.push({a,fn})}
function sweep(){for(let i=REG.length-1;i>=0;i--){const r=REG[i];if(r.a.removed){try{r.fn()}catch(e){}REG.splice(i,1)}}}
return {WG,BAST_M,BAST_U,vorbereiten,zeigen,frei,fetzenBauen,abwaerts,BAST_O,PREP_O,FARBE,job,lizenz,melde,sweep};
})();
