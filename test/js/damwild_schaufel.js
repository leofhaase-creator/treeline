'use strict';
// ===================== Damhirsch-Geweih (Spieß, Knieper, Schaufel) aus Formen im Code =====================
// Aufbau wie ein echtes Damhirsch-Geweih: Rose, Stange, Augspross (vorn unten), Mittelspross, oben die Schaufel
// mit Daumen (vorn unten an der Schaufel) und Schaufelenden am Hinterrand.
// Technik: Abstandsfeld (Röhren + flache Schaufel, weich verschmolzen) → „Surface Nets“ → geschlossene,
// glatte Oberfläche ohne Löcher und ohne Fransen. Normalen aus dem Feld.
// Einheiten: cm. Stangen-Raum: Ursprung = Rosenboden, y = oben, z = vorne, x = nach außen (rechte Stange).
// Einziger globaler Name: DSCH.
const DSCH=(()=>{
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const len=a=>Math.hypot(a[0],a[1],a[2]),nrm=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l]},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function rng(seed){let s=(seed>>>0)||0x9e3779b9;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
function hash3(x,y,z){let h=(x*374761393+y*668265263+z*1274126177)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296}
function vnoise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),fx=x-X,fy=y-Y,fz=z-Z,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz);
  const c=(i,j,k)=>hash3(X+i,Y+j,Z+k);
  return lerp(lerp(lerp(c(0,0,0),c(1,0,0),u),lerp(c(0,1,0),c(1,1,0),u),v),lerp(lerp(c(0,0,1),c(1,0,1),u),lerp(c(0,1,1),c(1,1,1),u),v),w)}
// weiches Minimum (Übergang ohne Kante)
function smin(a,b,k){const h=clamp(.5+.5*(b-a)/k,0,1);return lerp(b,a,h)-k*h*(1-h)}

// ---------- Röhre mit sich änderndem Radius (iq: round cone) ----------
function roundCone(p,a,b,r1,r2,pre){
  const ba=pre.ba,l2=pre.l2,rr=r1-r2,a2=pre.a2,il2=1/l2;
  const pa=sub(p,a),y=dot(pa,ba),z=y-l2;const xv=sub(mul(pa,l2),mul(ba,y));const x2=dot(xv,xv),y2=y*y*l2,z2=z*z*l2;
  const k=Math.sign(rr)*rr*rr*x2;
  if(Math.sign(z)*a2*z2>k)return Math.sqrt(x2+z2)*il2-r2;
  if(Math.sign(y)*a2*y2<k)return Math.sqrt(x2+y2)*il2-r1;
  return (Math.sqrt(x2*a2*il2)+y*rr)*il2-r1}
function coneSeg(a,b,r1,r2,tag,t0,t1){const ba=sub(b,a),l2=dot(ba,ba);return {kind:'cone',a,b,r1,r2,pre:{ba,l2,a2:l2-(r1-r2)*(r1-r2)},tag,t0,t1,
  box:[Math.min(a[0]-r1,b[0]-r2),Math.min(a[1]-r1,b[1]-r2),Math.min(a[2]-r1,b[2]-r2),Math.max(a[0]+r1,b[0]+r2),Math.max(a[1]+r1,b[1]+r2),Math.max(a[2]+r1,b[2]+r2)]}}
// Kurve (quadratische Bézier) als Kette von Röhren, Radius r(t)
let CHN=0;function tineChain(P0,P1,P2,rf,n,tag){const out=[],chain=++CHN,pt=t=>add(add(mul(P0,(1-t)*(1-t)),mul(P1,2*t*(1-t))),mul(P2,t*t));
  for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,c=coneSeg(pt(t0),pt(t1),rf(t0),rf(t1),tag,t0,t1);c.chain=chain;out.push(c)}return out}

// ---------- Schaufel: 2D-Umriss als Abstandsfeld auf einem Raster ----------
// (s = entlang der Schaufel nach oben, t = vom Vorderrand nach hinten)
function seg2(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,h=clamp(((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy),0,1);return [Math.hypot(px-ax-dx*h,py-ay-dy*h),h]}
// Breite des Hinterrands über der Länge (u = 0 unten … 1 oben): unten so breit wie die Stange, bauchig, oben rund
function palmW(u,B,rN){u=clamp(u,0,1);const rise=Math.pow(sstep(.03,.62,u),1.15),top=Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,u-.6)/.4,2)));return rN*(.5+.5*sstep(0,.12,u))*(1-u*.8)+B*rise*top}
function palm2D(P){
  // Grundform: Vorderrand fast gerade (Fortsetzung der Stange), Hinterrand bauchig, oben rund
  const Lp=P.Lp,B=P.Bp,rN=P.rTop,poly=[];const N=48;
  const wR=u=>palmW(u,B,rN),wF=u=>rN*(.5+.5*sstep(0,.12,u))*(1-u*.4)*Math.sqrt(Math.max(.02,1-Math.pow(u,6)));
  for(let i=0;i<=N;i++){const u=i/N;poly.push([u*Lp,wR(u)])}
  for(let i=N;i>=0;i--){const u=i/N;poly.push([u*Lp,-wF(u)])}
  // Raster
  const pad=Math.max(6,P.maxTine+2),s0=-rN*2,s1=Lp+pad,t0=-rN-P.thumbL-3,t1=B+rN+pad,h=.25;
  const W=Math.ceil((s1-s0)/h)+1,H=Math.ceil((t1-t0)/h)+1,F=new Float32Array(W*H),T=new Float32Array(W*H);
  for(let j=0;j<H;j++){const t=t0+j*h;for(let i=0;i<W;i++){const s=s0+i*h;
    let d=1e9,c=false;for(let k=0,m=poly.length,l=m-1;k<m;l=k++){const a=poly[l],b=poly[k];const q=seg2(s,t,a[0],a[1],b[0],b[1])[0];if(q<d)d=q;if((a[1]>t)!==(b[1]>t)&&s<(b[0]-a[0])*(t-a[1])/(b[1]-a[1])+a[0])c=!c}
    let v=c?-d:d,tip=0;
    // Enden am Hinterrand und oben, Daumen vorn: spitz zulaufende Zapfen, weich angesetzt
    for(const e of P.ends){const [q,hh]=seg2(s,t,e.x0,e.y0,e.x1,e.y1);const r=lerp(e.r0,e.r1,hh);const de=q-r;if(de<v+1.5){const nv=smin(v,de,1.1);if(de<0)tip=Math.max(tip,hh);v=nv}}
    F[j*W+i]=v;T[j*W+i]=tip}}
  const at=(G,s,t)=>{const x=clamp((s-s0)/h,0,W-1.001),y=clamp((t-t0)/h,0,H-1.001),i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,o=j*W+i;
    return lerp(lerp(G[o],G[o+1],fx),lerp(G[o+W],G[o+W+1],fx),fy)};
  return {sdf:(s,t)=>(s<s0||s>s1||t<t0||t>t1)?1e3:at(F,s,t),tip:(s,t)=>at(T,s,t),box:[s0,t0,s1,t1],wR,wF}}

// ---------- Geweih-Bauplan aus den Maßen einer Seite ----------
// m: {kind:'spiess'|'knieper'|'schaufel', L (Stangenlänge), r0 (Radius über der Rose), aug, mit, Lp, Bp, nEnds, thumb, seed, spread, back}
function plan(m){
  const R=rng(m.seed||1),parts=[],r0=m.r0,L=m.L;
  if(m.kind==='spiess'){
    // Spieß: kurz, leicht nach hinten/außen gebogen, stumpfe Spitze
    const H=L,tip=[H*.12*(m.spread||1),H*.96,-H*.2*(m.back||1)];
    parts.push(...tineChain([0,0,0],[H*.02,H*.55,-H*.02],tip,t=>lerp(r0,r0*.42,Math.pow(t,1.3)),8,'spitz'));
    return {parts,palm:null,r0}}
  // Stange: vom Rosenboden nach oben, außen und etwas hinten, dann in die Schaufel
  const isK=m.kind==='knieper',Lb=isK?L*.62:Math.max(L-m.Lp*.92,L*.36);
  const sp=m.spread||1,bk=m.back||1;
  const P0=[0,0,0],P1=[Lb*.10*sp,Lb*.45,-Lb*.03*bk],P2=[Lb*.24*sp,Lb*.98,-Lb*.17*bk];
  const rTop=r0*(isK?.62:.78);
  const beam=tineChain(P0,P1,P2,t=>lerp(r0,rTop,Math.pow(t,.8)),9,'stange');parts.push(...beam);
  const pt=t=>add(add(mul(P0,(1-t)*(1-t)),mul(P1,2*t*(1-t))),mul(P2,t*t));
  // Augspross: knapp über der Rose nach vorn, Spitze nach oben gebogen
  if(m.aug>0){const b=pt(.09),A=m.aug,d0=nrm([.12*sp,.2,1]);const e=add(b,add(mul(d0,A*.86),[A*.04,A*.36,0]));
    parts.push(...tineChain(b,add(b,mul(d0,A*.62)),e,t=>lerp(r0*.72,r0*.22,Math.pow(t,.9)),7,'aug'))}
  // Mittelspross (Mittelsprosse/Eissprosse): weiter oben nach vorn
  if(m.mit>0){const b=pt(.66),A=m.mit,d0=nrm([.18*sp,.25,1]);const e=add(b,add(mul(d0,A*.8),[A*.08,A*.42,0]));
    parts.push(...tineChain(b,add(b,mul(d0,A*.6)),e,t=>lerp(rTop*.85,rTop*.28,Math.pow(t,.9)),6,'mit'))}
  // Schaufel-Rahmen: a = Längsachse (weiter nach oben/hinten/außen), b = Breite (nach hinten), n = Fläche
  const tan=nrm(sub(P2,pt(.85)));const a=nrm(add(mul(tan,.35),[.22*sp,1,-.3*bk]));
  let bb=nrm([1,-.05,-.38]);bb=nrm(sub(bb,mul(a,dot(bb,a))));const n=cross(a,bb);
  const Lp=m.Lp,Bp=m.Bp,ends=[],nE=m.nEnds|0;
  // Enden: gleichmäßig über Hinterrand und Kappe verteilt, Länge mit leichtem Zufall, nach oben geneigt
  const pal={Lp,Bp,rTop:rTop,thumbL:m.thumb||0,ends,maxTine:0,rearBulge:0};
  const span0=isK?.55:.42,span1=isK?1.0:1.02;
  for(let k=0;k<nE;k++){const u=nE===1?(span0+span1)/2:lerp(span0,span1,k/(nE-1))+(R()-.5)*.05;
    const top=u>.93;const el=(isK?lerp(2.4,4.2,R()):lerp(1.8,4.2,R())*lerp(.75,1.6,sstep(span0,1,u))*(m.endF||1));
    // Austrittspunkt am Rand: ungefähre Breite an u (gleiche Form wie palm2D)
    const wb=palmW(Math.min(u,.995),Bp,rTop);const s=u*Lp,t=wb*.9;
    const ang=lerp(.25,1.05,sstep(span0,1.02,u))+(R()-.5)*.18;// 0 = nach hinten, π/2 = nach oben
    const dx=Math.sin(ang),dy=Math.cos(ang);
    ends.push({x0:s-dx*1.5,y0:t-dy*1.5,x1:s+dx*el,y1:t+dy*el,r0:isK?1.05:1.45,r1:.5});pal.maxTine=Math.max(pal.maxTine,el)}
  if(m.thumb>0){const s=Lp*.16,tl=m.thumb;ends.push({x0:s+tl*.1,y0:-rTop*.4,x1:s+tl*.55,y1:-rTop-tl*.82,r0:1.15,r1:.38})}
  // Stange läuft als Wulst am Vorderrand in die Schaufel hinein (kein Knick, keine Einschnürung)
  parts.push(...tineChain(P2,add(P2,mul(a,Lp*.22)),add(P2,mul(a,Lp*.5)),t=>lerp(rTop,rTop*.5,t),5,'stange').map(c=>(c.chain=beam[0].chain,c)));
  const palm={seed:(m.seed%97)*1.7,P:P2,a,b:bb,n,shape:palm2D(pal),Lp,Bp,rTop,cup:m.cup==null?.010:m.cup,twist:m.twist==null?.010:m.twist,isK};
  return {parts,palm,r0,P2}}

// ---------- Abstandsfeld ----------
function palmSDF(pl,p){const q=sub(p,pl.P);const s=dot(q,pl.a),t=dot(q,pl.b);let w=dot(q,pl.n);
  // Wölbung: Schaufel leicht schalenförmig, oben etwas nach außen gedreht
  w-=pl.cup*(t-pl.Bp*.35)*(t-pl.Bp*.35)*.8+pl.twist*s*(t)*.9;w+=(vnoise(s*.18,t*.45,pl.seed)-.5)*.5*sstep(0,pl.Lp*.3,s);
  const d2=pl.shape.sdf(s,t);if(d2>6)return {d:Math.max(d2,Math.abs(w)-1),s,t,e:0};
  const e=Math.max(0,-d2);
  // halbe Dicke: Rand ~0,45 cm, Mitte ~1 cm, unten Übergang in die Stange
  const hMid=lerp(pl.rTop*.62,pl.isK?.75:1.05,sstep(0,pl.Lp*.3,s));const ridge=pl.rTop*.55*Math.exp(-(t*t)/(pl.rTop*pl.rTop*2.2))*sstep(pl.Lp*.95,pl.Lp*.4,s)*sstep(0,pl.Lp*.18,s);const h=lerp(.62,hMid,sstep(0,3.2,e))+ridge;
  const rr=.45,qx=d2+rr,qy=Math.abs(w)-(h-rr);
  const d=Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-rr;return {d,s,t,e}}

function build(m,opt){opt=opt||{};
  const PL=plan(m),parts=PL.parts,pl=PL.palm,r0=PL.r0;
  // Rose: Ring über dem Rosenboden mit Perlen
  const roseR=r0*1.12,roseT=r0*.36,roseY=r0*.42,pearl=m.pearl==null?.5:m.pearl;
  // Rasterbereich
  let bx=[-r0*2.2,-1,-1e9,0,0,0];bx=[1e9,1e9,1e9,-1e9,-1e9,-1e9];
  const grow=(x,y,z,r)=>{bx[0]=Math.min(bx[0],x-r);bx[1]=Math.min(bx[1],y-r);bx[2]=Math.min(bx[2],z-r);bx[3]=Math.max(bx[3],x+r);bx[4]=Math.max(bx[4],y+r);bx[5]=Math.max(bx[5],z+r)};
  grow(0,0,0,roseR+roseT+1);for(const c of parts){grow(...c.a,c.r1+1);grow(...c.b,c.r2+1)}
  if(pl){const [s0,t0,s1,t1]=pl.shape.box;for(const s of [s0,s1])for(const t of [t0,t1])for(const w of [-3,3]){const p=add(add(add(pl.P,mul(pl.a,s)),mul(pl.b,t)),mul(pl.n,w+pl.cup*t*t*.8));grow(p[0],p[1],p[2],1.5)}}
  bx[1]=Math.max(bx[1],-.9);
  const h=opt.voxel||clamp(Math.max(bx[3]-bx[0],bx[4]-bx[1],bx[5]-bx[2])/170,.2,.36);
  const NX=Math.ceil((bx[3]-bx[0])/h)+2,NY=Math.ceil((bx[4]-bx[1])/h)+2,NZ=Math.ceil((bx[5]-bx[2])/h)+2,ox=bx[0]-h*.5,oy=bx[1]-h*.5,oz=bx[2]-h*.5;
  const G=new Float32Array(NX*NY*NZ).fill(4),idx=(i,j,k)=>(k*NY+j)*NX+i,K=1.0;
  const P=[0,0,0];
  // Röhren einzeichnen: je Kette (Stange, Augspross …) erst das Minimum ihrer Glieder (keine Wülste an den Gliedern),
  // dann weich mit dem Rest verschmelzen
  const chains=[];for(const c of parts){let ch=chains.find(q=>q.id===c.chain);if(!ch){ch={id:c.chain,tag:c.tag,segs:[],box:[1e9,1e9,1e9,-1e9,-1e9,-1e9]};chains.push(ch)}ch.segs.push(c);for(let q=0;q<3;q++){ch.box[q]=Math.min(ch.box[q],c.box[q]);ch.box[q+3]=Math.max(ch.box[q+3],c.box[q+3])}}
  for(const ch of chains){const kk=ch.tag==='stange'?K*1.2:K,b=ch.box;
    const i0=Math.max(0,Math.floor((b[0]-kk-ox)/h)),i1=Math.min(NX-1,Math.ceil((b[3]+kk-ox)/h)),j0=Math.max(0,Math.floor((b[1]-kk-oy)/h)),j1=Math.min(NY-1,Math.ceil((b[4]+kk-oy)/h)),k0=Math.max(0,Math.floor((b[2]-kk-oz)/h)),k1=Math.min(NZ-1,Math.ceil((b[5]+kk-oz)/h));
    for(let k=k0;k<=k1;k++){P[2]=oz+k*h;for(let j=j0;j<=j1;j++){P[1]=oy+j*h;for(let i=i0;i<=i1;i++){P[0]=ox+i*h;const o=idx(i,j,k);let d=1e9;
      for(const c of ch.segs){const e=roundCone(P,c.a,c.b,c.r1,c.r2,c.pre);if(e<d)d=e}
      if(d<G[o]+kk)G[o]=smin(G[o],d,kk)}}}}
  // Schaufel
  if(pl){for(let k=0;k<NZ;k++){P[2]=oz+k*h;for(let j=0;j<NY;j++){P[1]=oy+j*h;for(let i=0;i<NX;i++){P[0]=ox+i*h;const o=idx(i,j,k);
    const q=sub(P,pl.P),s=dot(q,pl.a);if(s<-r0*2.5||s>pl.Lp+12)continue;const d=palmSDF(pl,P).d,kp=.02+1.6*sstep(-pl.rTop*1.8,pl.rTop*.6,s);if(d<G[o]+kp)G[o]=smin(G[o],d,kp)}}}}
  // Rose + Perlung + Boden
  for(let k=0;k<NZ;k++){P[2]=oz+k*h;for(let j=0;j<NY;j++){P[1]=oy+j*h;for(let i=0;i<NX;i++){P[0]=ox+i*h;const o=idx(i,j,k);
    const rq=Math.hypot(P[0],P[2]);if(P[1]<roseY+roseT*3&&rq<roseR+roseT*2.5){const ang=Math.atan2(P[2],P[0]);const tq=roseT*(1+.28*pearl*(Math.sin(ang*13+m.seed%7)*.5+vnoise(P[0]*.9,P[1]*.9,P[2]*.9)-.5));
      const dr=Math.hypot(rq-roseR,(P[1]-roseY)*1.25)-tq;G[o]=smin(G[o],dr,.45)}
    // Perlung: unten an der Stange kräftiger
    if(G[o]<1&&G[o]>-1){const pf=pearl*sstep(18,2,P[1])*.16;if(pf>0)G[o]-=pf*(vnoise(P[0]*1.6,P[1]*1.6,P[2]*1.6)-.35)}
    // flacher Boden (Rosenboden)
    G[o]=Math.max(G[o],-(P[1]+.05))}}}
  // ---------- Surface Nets ----------
  const vid=new Int32Array(NX*NY*NZ).fill(-1),pos=[],cell=[];
  const corner=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],edges=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  const cv=new Float32Array(8);
  for(let k=0;k<NZ-1;k++)for(let j=0;j<NY-1;j++)for(let i=0;i<NX-1;i++){let m8=0;
    for(let c=0;c<8;c++){const v=G[idx(i+corner[c][0],j+corner[c][1],k+corner[c][2])];cv[c]=v;if(v<0)m8|=1<<c}
    if(m8===0||m8===255)continue;let sx=0,sy=0,sz=0,n=0;
    for(const [a,b] of edges){const va=cv[a],vb=cv[b];if((va<0)===(vb<0))continue;const t=va/(va-vb);sx+=corner[a][0]+(corner[b][0]-corner[a][0])*t;sy+=corner[a][1]+(corner[b][1]-corner[a][1])*t;sz+=corner[a][2]+(corner[b][2]-corner[a][2])*t;n++}
    vid[idx(i,j,k)]=pos.length/3;pos.push(ox+(i+sx/n)*h,oy+(j+sy/n)*h,oz+(k+sz/n)*h)}
  const ind=[];
  const quad=(a,b,c,d,flip)=>{if(a<0||b<0||c<0||d<0)return;if(flip)ind.push(a,c,b,a,d,c);else ind.push(a,b,c,a,c,d)};
  for(let k=1;k<NZ-1;k++)for(let j=1;j<NY-1;j++)for(let i=1;i<NX-1;i++){const v0=G[idx(i,j,k)],in0=v0<0;
    if(i<NX-1){const v1=G[idx(i+1,j,k)];if(in0!==(v1<0))quad(vid[idx(i,j-1,k-1)],vid[idx(i,j,k-1)],vid[idx(i,j,k)],vid[idx(i,j-1,k)],!in0)}
    if(j<NY-1){const v1=G[idx(i,j+1,k)];if(in0!==(v1<0))quad(vid[idx(i-1,j,k-1)],vid[idx(i-1,j,k)],vid[idx(i,j,k)],vid[idx(i,j,k-1)],!in0)}
    if(k<NZ-1){const v1=G[idx(i,j,k+1)];if(in0!==(v1<0))quad(vid[idx(i-1,j-1,k)],vid[idx(i,j-1,k)],vid[idx(i,j,k)],vid[idx(i-1,j,k)],!in0)}}
  // Normalen aus dem Feld (dreifach linear), Farben
  const NV=pos.length/3,nor=new Float32Array(NV*3),col=new Float32Array(NV*3);
  const gs=(x,y,z)=>{const fx=clamp((x-ox)/h,0,NX-1.001),fy=clamp((y-oy)/h,0,NY-1.001),fz=clamp((z-oz)/h,0,NZ-1.001),i=Math.floor(fx),j=Math.floor(fy),k=Math.floor(fz),u=fx-i,v=fy-j,w=fz-k;
    const g=(a,b,c)=>G[idx(i+a,j+b,k+c)];return lerp(lerp(lerp(g(0,0,0),g(1,0,0),u),lerp(g(0,1,0),g(1,1,0),u),v),lerp(lerp(g(0,0,1),g(1,0,1),u),lerp(g(0,1,1),g(1,1,1),u),v),w)};
  const dark=m.dark==null?[.24,.18,.13]:m.dark,mid=m.mid==null?[.47,.39,.30]:m.mid,ivory=[.80,.76,.66];
  for(let v=0;v<NV;v++){let x=pos[v*3],y=pos[v*3+1],z=pos[v*3+2];const e=h*.5;
    let gx=gs(x+e,y,z)-gs(x-e,y,z),gy=gs(x,y+e,z)-gs(x,y-e,z),gz=gs(x,y,z+e)-gs(x,y,z-e);const gl=Math.hypot(gx,gy,gz)||1;gx/=gl;gy/=gl;gz/=gl;
    // einmal auf die Fläche ziehen
    const d0=gs(x,y,z);x-=gx*d0;y-=gy*d0;z-=gz*d0;pos[v*3]=x;pos[v*3+1]=y;pos[v*3+2]=z;nor[v*3]=gx;nor[v*3+1]=gy;nor[v*3+2]=gz;
    // Farbe: unten dunkel, Schaufelmitte mittel, Ränder und Spitzen elfenbein
    let tip=0;for(const c of parts){if(c.tag==='stange')continue;const d=roundCone([x,y,z],c.a,c.b,c.r1,c.r2,c.pre);if(d<.4)tip=Math.max(tip,sstep(.55,1,c.t1)*sstep(.4,-.1,d))}
    let rim=0;if(pl){const ps=palmSDF(pl,[x,y,z]);if(ps.d<.5){rim=sstep(1.6,.2,ps.e)*sstep(pl.Lp*.12,pl.Lp*.35,ps.s);tip=Math.max(tip,pl.shape.tip(ps.s,ps.t)>.55?sstep(.55,.95,pl.shape.tip(ps.s,ps.t)):0)}}
    const nz=vnoise(x*.35,y*.35,z*.35);let c=[0,0,0];const base=sstep(2,26,y)*.8+nz*.35;
    for(let q=0;q<3;q++){c[q]=lerp(dark[q],mid[q],clamp(base,0,1));c[q]=lerp(c[q],ivory[q],Math.max(tip*.95,rim*.55))}
    col[v*3]=c[0];col[v*3+1]=c[1];col[v*3+2]=c[2]}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(NV>65535?new THREE.Uint32BufferAttribute(ind,1):new THREE.Uint16BufferAttribute(ind,1));
  g.computeBoundingBox();g.userData={voxel:h,grid:[NX,NY,NZ],tris:ind.length/3,palm:pl?{P:pl.P,a:pl.a,b:pl.b,n:pl.n}:null};
  return g}

// rechte Stange → linke Stange (x spiegeln, Dreiecke umdrehen)
function mirror(g){const p=g.attributes.position.array.slice(),n=g.attributes.normal.array.slice();for(let i=0;i<p.length;i+=3){p[i]=-p[i];n[i]=-n[i]}
  const ix=g.index.array,ni=new ix.constructor(ix.length);for(let i=0;i<ix.length;i+=3){ni[i]=ix[i];ni[i+1]=ix[i+2];ni[i+2]=ix[i+1]}
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.BufferAttribute(p,3));o.setAttribute('normal',new THREE.BufferAttribute(n,3));o.setAttribute('color',g.attributes.color.clone());o.setIndex(new THREE.BufferAttribute(ni,1));o.computeBoundingBox();return o}

let MAT=null;function mat(){if(!MAT)MAT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0});return MAT}
// Beide Stangen: sides = [rechts, links] Maße; bh = halber Abstand der Rosenstöcke (cm); tilt/spread je Seite eingerechnet
// Ergebnis: Gruppe im Trophäen-Raum (x rechts, y oben, z vorne), Rosenböden bei (±bh, 0, 0)
function pair(sides,bh,opt){opt=opt||{};const out=new THREE.Group();let tris=0;
  sides.forEach((m,si)=>{const g0=build(m,opt),g=si===0?g0:mirror(g0);tris+=g0.userData.tris;
    const me=new THREE.Mesh(g,opt.material||mat());me.castShadow=true;me.frustumCulled=false;
    const w=new THREE.Group();w.position.set(si===0?bh:-bh,0,0);
    // Stangen stehen leicht nach außen und hinten (Rosenstöcke)
    w.rotation.order='YXZ';w.rotation.z=(si===0?-1:1)*(m.lean==null?.32:m.lean);w.rotation.x=-(m.tilt==null?.12:m.tilt);w.rotation.y=(si===0?1:-1)*(m.yaw==null?.08:m.yaw);
    w.add(me);out.add(w)});
  out.userData.tris=tris;return out}

return {build,pair,mirror,plan,mat,rng};
})();
