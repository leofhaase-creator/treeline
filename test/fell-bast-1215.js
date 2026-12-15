'use strict';
// ===================== Treeline – Prüfseite „Fell Rotwild + Bast-Wachstum“ (nur Testordner, 15.12.2026) =====================
// 1. Fellfarbe Rotwild nach dem Foto (Grundfarbe je Körperteil über einen Shader am vorhandenen Material, keine neue Textur),
//    der Sommer/Winter-Wechsel aus JZW (jahreszeit_werte.js) läuft darüber. Kälber mit Flecken bis September.
// 2. Bast-Wachstum: Das fertige Geweih des Stücks (gleicher Seed) ist das Ziel. Über die Mittellinie (Abstand vom Rosenstock entlang
//    der Oberfläche) wird es von unten nach oben „ausgefahren“: Stange schiebt, Sprossen treiben nacheinander als Knubbel aus und werden
//    länger, oben zuletzt die Krone/Schaufel. Alles, was noch nicht gewachsen ist, liegt als runder Kolben auf der Wachstumsspitze.
//    Kein Skalieren, keine Löcher (Punkte werden nur verschoben, Dreiecke bleiben verbunden).
// 3. Fegen: ein paar Spieltage Bastfetzen am Geweih, dann blank.
// Nichts davon ist im Spiel. Die Seite nutzt die Spiel-Dateien aus test/js/ nur zum Bauen der Stücke.
// Adresse: test/fell-bast-1215.html?art=hirsch-4&monat=6&w=50   Nach außen: FB (für die Tests) und vmLights (applyDay erwartet es).
const vmLights=[];
const FB=(()=>{
MP=MAPS.mittel;cfg.map='mittel';heightAt=()=>0;
const Q=new URLSearchParams(location.search),$g=id=>document.getElementById(id);
const JAHR=5,MON3=['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
const toast=(t,s)=>{const e=$g('toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',(s||2)*1000)};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),c01=v=>clamp(v,0,1),sstep=(a,b,x)=>{const t=c01((x-a)/(b-a));return t*t*(3-2*t)};
const hexRGB=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);

// ---------- Farben aus dem Foto (Richtwerte des Auftrags) ----------
const FARBE={koerper:'#b8927b',ruecken:'#bd967d',kopf:'#b19e95',aeser:'#b2a8a1',ohr:'#cdc8c3',maehne:'#795d49',fleck:'#e0d3bf',bast:'#978577',bastEnde:'#977764'};
// Bast je Monat (neue Werte dieser Seite, Vorschlag für JZW): Wachstum 0–1. Zustand (abgeworfen/Bast/gefegt) kommt aus JZW.
const WACHS={hirsch:{4:.15,5:.45,6:.75,7:1},damhirsch:{6:.3,7:.65,8:1},rehbock:{1:.3,2:.6,3:.85,4:1}};
const NAME_GEW={hirsch:'Geweih',damhirsch:'Schaufeln',rehbock:'Gehörn'};
// Fegen: erster gefegter Monat nach dem Bast
function fegeMonat(kk){const e=JZW.T['g:'+kk];if(!e)return 0;for(let m=1;m<=12;m++){const v=(m+10)%12+1;if(Math.round(e.zustand[v-1])===1&&Math.round(e.zustand[m-1])===2)return m}return 0}
function zustand(kk,mo){const Z=JZW.geweih(kk,mo);if(!Z)return null;if(Z.z==='fegt'&&mo===fegeMonat(kk))return {z:'fegen'};return {z:Z.z,g:Z.z==='bast'?(WACHS[kk][mo]!=null?WACHS[kk][mo]:Z.g):Z.z==='ab'?0:1}}

// ---------- Licht, Bühne ----------
for(const o of scene.children)if(o!==sky&&!o.isLight&&o!==sun.target)o.visible=false;
TD.min=720;tdSet(720,true);
function licht(){sun.color.setRGB(1,.98,.95);sun.intensity=1.05;hemi.color.setRGB(1,1,1);hemi.groundColor.setRGB(.42,.42,.42);hemi.intensity=.95;skyU.sunDir.value.set(-.45,.75,-.5).normalize();placeSun(0,0);
  scene.fog.color.setHex(0x5c5a57);scene.fog.near=RAD*7+6;scene.fog.far=RAD*16+20}
sun.castShadow=true;renderer.shadowMap.enabled=true;Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:400});sun.shadow.camera.updateProjectionMatrix();
const grau=new THREE.Mesh(new THREE.CircleGeometry(400,64),new THREE.MeshLambertMaterial({color:0x7c7a76}));grau.rotation.x=-Math.PI/2;grau.receiveShadow=true;scene.add(grau);
sky.visible=false;scene.background=new THREE.Color(0x5c5a57);

// ---------- Kamera: drehen (ein Finger), zoomen (zwei Finger / Mausrad) ----------
const cv={yaw:.75,pitch:.12,dist:4,tgt:new THREE.Vector3(0,.8,0),nah:false};
let dirty=true;const neu=()=>{dirty=true};
let RAD=1;const DMIN=()=>RAD*.12,DMAX=()=>RAD*8;
function kamera(c,asp){c.aspect=asp;c.updateProjectionMatrix();const cp=Math.cos(cv.pitch);
  c.position.set(cv.tgt.x+Math.sin(cv.yaw)*cp*cv.dist,cv.tgt.y+Math.sin(cv.pitch)*cv.dist,cv.tgt.z+Math.cos(cv.yaw)*cp*cv.dist);c.lookAt(cv.tgt)}
{const el=renderer.domElement,P=new Map();let pinch0=0,dist0=0;
  el.addEventListener('pointerdown',e=>{try{el.setPointerCapture(e.pointerId)}catch(x){}P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size===2){const [a,b]=[...P.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y);dist0=cv.dist}});
  el.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;
    if(P.size===1){cv.yaw-=(e.clientX-p.x)*.008;cv.pitch=clamp(cv.pitch+(e.clientY-p.y)*.006,-.25,1.35);neu()}
    p.x=e.clientX;p.y=e.clientY;
    if(P.size===2){const [a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch0>0){cv.dist=clamp(dist0*pinch0/d,DMIN(),DMAX());neu()}}});
  const up=e=>{P.delete(e.pointerId);if(P.size<2)pinch0=0};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{e.preventDefault();cv.dist=clamp(cv.dist*Math.exp(e.deltaY*.0012),DMIN(),DMAX());neu()},{passive:false})}

// =====================================================================================================================
// WACHSTUM ÜBER DIE MITTELLINIE
// Vorbereitung je Geweih-Mesh (einmal): Punkte verschweißen, Abstand vom Rosenstock entlang der Oberfläche (Dijkstra),
// Querschnitte („Ringe“) je Abstandsstufe → Mittellinie mit Verzweigungen (Stange, Sprossen, Krone/Schaufel).
// Jede Verzweigung bekommt eine Startzeit (wenn die Stange dort vorbeigewachsen ist) und eine Dauer.
// Anwenden (je Wachstumswert): Punkte jenseits der Wachstumsspitze liegen auf einem runden Kolben über dem Ring an der Spitze.
// =====================================================================================================================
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

// ---------- Bast-Material: samtig-matt, graubraun, Enden wärmer, heller Saum im Streiflicht ----------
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

// =====================================================================================================================
// FELL ROTWILD: Grundfarbe je Körperteil (Foto), Feinheiten aus der Textur (Helligkeit relativ zum Mittel der Körperstelle)
// Körperteile im Modell-Raum (x nach vorn, y nach oben, z seitlich): Kopf ab x≈88, Äser ab x≈110, Hals x 42–90, Rücken y > 86.
// =====================================================================================================================
const ROT={hirsch:1,alttier:1,schmaltier:1,kalb:1};
const GL_W=`
float fbW_kopf(vec3 p){return smoothstep(84.,93.,p.x);}
float fbW_aeser(vec3 p){return smoothstep(108.,115.,p.x)*smoothstep(84.,93.,p.x);}
float fbW_hals(vec3 p){return smoothstep(40.,56.,p.x)*(1.-smoothstep(84.,93.,p.x));}
float fbW_ruecken(vec3 p){return smoothstep(84.,95.,p.y)*(1.-smoothstep(40.,56.,p.x))*smoothstep(-48.,-30.,p.x);}`;
const W_JS={kopf:p=>sstep(84,93,p[0]),aeser:p=>sstep(108,115,p[0])*sstep(84,93,p[0]),hals:p=>sstep(40,56,p[0])*(1-sstep(84,93,p[0])),
  ruecken:p=>sstep(84,95,p[1])*(1-sstep(40,56,p[0]))*sstep(-48,-30,p[0])};
// mittlere Textur-Helligkeit je Körperteil (für „relativ“): einmal aus Textur und Modell gemessen
let REF=null;
function refMessen(sk){if(REF)return REF;REF={koerper:.5,ruecken:.5,hals:.5,kopf:.5,aeser:.5};const img=sk.material.map&&sk.material.map.image;if(!img)return REF;
  try{const W=256,cv2=document.createElement('canvas');cv2.width=cv2.height=W;const x=cv2.getContext('2d');x.drawImage(img,0,0,W,W);const d=x.getImageData(0,0,W,W).data;
    const P=sk.geometry.attributes.position,U=sk.geometry.attributes.uv,S={},N={};for(const k in REF){S[k]=0;N[k]=0}
    for(let i=0;i<P.count;i++){const p=[P.getX(i),P.getY(i),P.getZ(i)],u=U.getX(i),v=U.getY(i);const px=clamp(Math.floor(u*W),0,W-1),py=clamp(Math.floor(v*W),0,W-1),j=(py*W+px)*4;
      const L=(.3*d[j]+.59*d[j+1]+.11*d[j+2])/255;if(p[1]<55)continue;   // Läufe zählen nicht mit
      const wk=W_JS.kopf(p),wa=W_JS.aeser(p),wh=W_JS.hals(p),wr=W_JS.ruecken(p),wb=(1-wk)*(1-wh)*(1-wr);
      const add=(k,w)=>{S[k]+=w*L;N[k]+=w};add('koerper',wb);add('ruecken',wr);add('hals',wh);add('kopf',wk*(1-wa));add('aeser',wa)}
    for(const k in REF)if(N[k]>1)REF[k]=S[k]/N[k];
    // Textur-Helligkeit am Rosenstock (Haut um den Rosenstock)
    if(typeof HT!=='undefined'&&HT.pedicles){REF.uvAt=(u,v)=>{const px=clamp(Math.floor(u*W),0,W-1),py=clamp(Math.floor(v*W),0,W-1),j=(py*W+px)*4;return (.3*d[j]+.59*d[j+1]+.11*d[j+2])/255}}}catch(e){console.warn('Fell-Messung:',e)}
  return REF}
function fellShader(a){if(!ROT[a.kk]||!a.glb)return;let sk=null;a.glb.root.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o});if(!sk)return;const R=refMessen(sk);
  const U={uNeu:{value:1},uMaehne:{value:a.kk==='hirsch'?1:0},uFleck:{value:0},uWin:{value:0},uHS:{value:new THREE.Vector2(1,1)},
    uRef:{value:new THREE.Vector4(R.koerper,R.ruecken,R.hals,R.kopf)},uRefA:{value:R.aeser}};
  const C=k=>'vec3('+hexRGB(FARBE[k]).map(v=>v.toFixed(4)).join(',')+')';
  a.glb.root.traverse(o=>{if(!o.isSkinnedMesh)return;const m=o.material;m.userData.fbU=U;
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
      sh.vertexShader='varying vec3 vRaw;varying vec3 vRawN;uniform float uMaehne;\n'+GL_W+'\n'+sh.vertexShader.replace('#include <begin_vertex>',['#include <begin_vertex>','vRaw=position;vRawN=normal;',
        // Mähne (Hirsch): Hals etwas voller und zottig (Haarbüschel nach unten/hinten), weicher Übergang
        'if(uMaehne>.5){float mw=fbW_hals(position)*(1.-smoothstep(-.6,.2,normal.y))+fbW_hals(position)*.35;float zz=sin(position.x*.9+position.z*1.7)*sin(position.y*1.3-position.x*.4);transformed+=normal*uMaehne*mw*(1.1+.9*zz);}'].join('\n'));
      sh.fragmentShader='varying vec3 vRaw;varying vec3 vRawN;uniform float uNeu,uMaehne,uFleck,uRefA;uniform float uWin;uniform vec2 uHS;uniform vec4 uRef;\n'+GL_W+`
vec3 fbH3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
`+sh.fragmentShader.replace('#include <map_fragment>',`
vec4 tx=texture2D(map,vUv);
if(uNeu<.5){diffuseColor*=tx;}else{
 vec3 p=vRaw;float L=dot(tx.rgb,vec3(.3,.59,.11));
 float wk=fbW_kopf(p),wa=fbW_aeser(p),wh=fbW_hals(p),wr=fbW_ruecken(p);
 vec3 c=mix(${C('koerper')},${C('ruecken')},wr);float Lr=mix(uRef.x,uRef.y,wr);
 vec3 hc=mix(${C('koerper')},${C('maehne')},uMaehne);float wm=wh*(uMaehne>.5?smoothstep(42.,62.,p.x):1.);
 c=mix(c,hc,wm);Lr=mix(Lr,uRef.z,wh);
 c=mix(c,${C('kopf')},wk);Lr=mix(Lr,uRef.w,wk);c=mix(c,${C('aeser')},wa);Lr=mix(Lr,uRefA,wa);
 float ohr=step(100.5,p.y)*smoothstep(5.,8.,abs(p.z))*wk*smoothstep(.0,.45,vRawN.x);c=mix(c,${C('ohr')},ohr*.85);
 float rel=clamp(pow(L/max(Lr,.02),.65),.08,1.4);
 if(uMaehne>.5){float st=sin(p.z*2.3+p.y*.55+sin(p.x*.7)*1.6)*.5+.5;rel*=mix(1.,.82+.32*st,wm);}
 vec3 col=c*rel;
 if(uFleck>0.){float sp=0.;vec3 q=p/6.2;vec3 i0=floor(q);for(int ix=-1;ix<=1;ix++)for(int iy=-1;iy<=1;iy++)for(int iz=-1;iz<=1;iz++){vec3 ce=i0+vec3(float(ix),float(iy),float(iz));vec3 r=fbH3(ce);
   if(r.z<.25)continue;vec3 pt=(ce+.2+.6*r)*6.2;sp=max(sp,1.-smoothstep(1.2,1.95,distance(p,pt)));}
   float reg=smoothstep(-44.,-30.,p.x)*(1.-smoothstep(36.,50.,p.x))*smoothstep(68.,80.,p.y)*(1.-smoothstep(1.2,2.6,abs(p.z))*smoothstep(94.,98.,p.y));
   col=mix(col,${C('fleck')}*clamp(rel,.85,1.15),sp*reg*uFleck);}
 // Winterfell: graubraun und etwas dunkler (Sommer = Foto)
 float Lw=dot(col,vec3(.3,.59,.11));col=mix(col,Lw*vec3(1.05,.96,.86)*.86,uWin*.75);
 col*=uHS.x;float Lc=dot(col,vec3(.3,.59,.11));col=mix(vec3(Lc),col,uHS.y);
 diffuseColor.rgb=col;}`)};
    m.customProgramCacheKey=()=>'fbFell';m.needsUpdate=true});
  // Rosenstock mit Decke (Hirsch): Farbe wie die Stirn
  if(a.htW){const map=sk.material.map,k=hexRGB(FARBE.kopf);try{const P=HT.pedicles(a.glb.root,a.glb.head);if(P&&P.uv[0]&&REF.uvAt)REF.stock=(REF.uvAt(...P.uv[0])+REF.uvAt(...P.uv[1]))/2}catch(e){}a.htW.traverse(o=>{if(o.isMesh&&o.material.map===map&&!o.material.userData.fbStock){o.material.userData.fbStock=o.material.color.clone();const Lp=REF.stock!=null?REF.stock:R.kopf;o.material.color.setRGB(...k.map(v=>v/Math.max(.05,Lp)*.9));o.material.userData.fbNeu=o.material.color.clone()}})}}
// Monatswerte (Sommer/Winter aus JZW, Flecken der Kälber bis September)
function fellMonat(a,mo,neu){if(!ROT[a.kk]||!a.glb)return;let U=null;a.glb.root.traverse(o=>{if(o.isSkinnedMesh&&o.material.userData.fbU)U=o.material.userData.fbU});if(!U)return;
  const F=JZW.fell(a.kk,mo),w=F.winter,K=JZW.FELL.rot;U.uNeu.value=neu?1:0;U.uWin.value=w;U.uHS.value.set(F.hell,F.saett);
  U.uMaehne.value=neu&&a.kk==='hirsch'?1:0;
  if(a.htW)a.htW.traverse(o=>{const d=o.isMesh&&o.material.userData;if(d&&d.fbStock)o.material.color.copy(neu?d.fbNeu:d.fbStock)});
  // Kalb: gesetzt im Juni; Flecken Juni–August voll, September verblassend, ab Oktober weg
  let f=0;if(a.kk==='kalb'){const lm=((mo-6)%12+12)%12;f=lm<=2?1:lm===3?.55:0}U.uFleck.value=neu?f:0}

// =====================================================================================================================
// STÜCKE
// =====================================================================================================================
const KAT=[];const add=(g,e)=>{let G=KAT.find(x=>x.g===g);if(!G)KAT.push(G={g,L:[]});e.g=g;G.L.push(e)};
function katalog(){HT.ST.forEach((s,i)=>add('Rothirsch',{id:'hirsch-'+i,n:s.n,kk:'hirsch',st:i}));
  add('Rotwild weiblich / jung',{id:'alttier',n:'Alttier',kk:'alttier'});add('Rotwild weiblich / jung',{id:'schmaltier',n:'Schmaltier',kk:'schmaltier'});add('Rotwild weiblich / jung',{id:'kalb',n:'Kalb',kk:'kalb'});
  DSS.TIERS.forEach((n,i)=>add('Damhirsch',{id:'damhirsch-'+i,n:n[0].toUpperCase()+n.slice(1),kk:'damhirsch',st:i}));
  add('Rehbock',{id:'reh-reihe',n:'Stufenreihe (6 Böcke)',kk:'rehbock',reihe:true});
  [[1,'Jährling'],[3,'Bock 3-jährig'],[6,'Bock 6-jährig (reif)']].forEach(([j,n])=>add('Rehbock',{id:'rehbock-'+j,n,kk:'rehbock',jahre:j,seed:SEED,staerke:.6}));
  REIH.forEach(e=>add('Rehbock-Stufen einzeln',e))}
const finde=id=>{for(const G of KAT)for(const e of G.L)if(e.id===id)return e;return null};
const SEED=0x2f6b1d3;
// Die sechs Böcke der Stufenreihe: feste Seeds (aus der Regel gefunden, nicht erzwungen), Stärke = Erbwert des Seeds
const REIH=[{id:'reh-spiesser',n:'Spießer (1 Jahr)',kk:'rehbock',jahre:1,seed:210916838},{id:'reh-vorder',n:'Vordergabler (2 Jahre)',kk:'rehbock',jahre:2,seed:3622113032},
  {id:'reh-hinter',n:'Hintergabler (2 Jahre)',kk:'rehbock',jahre:2,seed:3929864219},{id:'reh-sechser',n:'Sechser (5 Jahre)',kk:'rehbock',jahre:5,seed:3240188032},
  {id:'reh-achter',n:'Achter (5 Jahre)',kk:'rehbock',jahre:5,seed:408739336},{id:'reh-alt',n:'Alter Bock (9 Jahre, derselbe Bock wie der Sechser links)',kk:'rehbock',jahre:9,seed:3240188032}];
let SEL=null,A=null,MO=clamp(+Q.get('monat')||6,1,12),NEU=Q.get('vorher')!=='1';
const absM=m=>JAHR*12+m-1;
function wbStueck(E,m){const a={rehbock:'h',kalb:'r'}[E.kk];if(!a)return null;let b;if(E.jahre)b=absM(5)-12*E.jahre;else{b=absM(6);if(6>m)b-=12}
  return {id:-1,a,w:0,b,s:60,m:0,seed:SEED,p:0,lw:-999}}
function weg(){if(A){scene.remove(A.g);const i=animals.indexOf(A);if(i>=0)animals.splice(i,1)}A=null;reiheWeg()}
function tierBauen(E,px,ry){const kk=E.kk,x=wbStueck(E,MO);JL.setzen(E.jahre?5:MO,JAHR,true);
  if(x){WB.S.q={[kk]:[x]}}
  if(kk==='hirsch')HT.next={st:E.st,seed:SEED,kg:.6};
  if(DAMSPIEL.istDam(kk))DAMSPIEL.setNext({seed:SEED,tier:kk==='damhirsch'?E.st:null,fell:'normal'});
  const rs=Math.random;let z=SEED>>>0;Math.random=()=>{z=(z+0x6D2B79F5)>>>0;let t=z;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296};
  let a;try{a=makeAnimal(kk)}finally{Math.random=rs;WB.S.q=null;HT.next=null;DAMSPIEL.setNext(null)}
  JL.setzen(MO,JAHR,true);licht();
  a.state='stand';a.v=0;a.hp.rotation.x=a.t.tilt;a.hd.rotation.x=a.t.headTilt;a.fbE=E;
  if(a.glb.mixer){for(const c of Object.values(a.glb.acts))c.time=0;a.glb.mixer.update(0)}
  a.g.position.set(px||0,0,0);a.g.rotation.set(0,ry||0,0);scene.add(a.g);animals.push(a);glbPose(a,0);GWF.anwenden(a,MO,true);
  fellShader(a);return a}
function wildBauen(E){weg();const a=tierBauen(E,0,0);A=a;return a}

// ---------- Geweih eines Stücks: Wachstums-Daten je Mesh ----------
// Liefert [{mesh, geo (eigene Kopie), orig (Geometrie vorher), W, matOrig}] oder null (noch nicht geladen)
function geweihTeile(a){if(a.fbT)return a.fbT;const T=[];a.g.updateMatrixWorld(true);
  if(a.kk==='hirsch'){const w=a.htW;if(!w||!a.ht)return null;const m=w.children[0];if(!m||!m.isMesh)return null;
    m.onBeforeRender=()=>{};   // immer volle Auflösung (keine leichte Fassung in der Ferne)
    const G=HT.GEW,S=a.ht.S,orig=m.geometry,geo=orig.clone(),side=G.side;
    const seiten=[0,1].map(s=>{const f=m.children[s],L=G.st[S.sides[s]].loop[s];f.updateMatrix();const c=L.c.clone().applyMatrix4(f.matrix),n=L.n.clone().transformDirection(f.matrix);return {c,n}});
    const P=orig.attributes.position.array,I=orig.index.array,hmin=[1e9,1e9],h=(i,x,y,z)=>{const s=seiten[side[i]];return -((x-s.c.x)*s.n.x+(y-s.c.y)*s.n.y+(z-s.c.z)*s.n.z)};
    const used=new Uint8Array(P.length/3);for(let t=0;t<I.length;t++)used[I[t]]=1;for(let i=0;i<used.length;i++)if(used[i])hmin[side[i]]=Math.min(hmin[side[i]],h(i,P[i*3],P[i*3+1],P[i*3+2]));
    const W=WG.prep(P,I,(i,x,y,z)=>{const v=h(i,x,y,z)-hmin[side[i]];return v<.7?v:-1},(x,y,z)=>{let best=null,bd=1e18;for(const s of seiten){const d=s.c.distanceToSquared(new THREE.Vector3(x,y,z));if(d<bd){bd=d;best=s}}return [-best.n.x,-best.n.y,-best.n.z]},{bin:1.1,minAst:3,dur:.42});
    const mo=a.gwH?a.gwH.orig:m.material,rings=a.gwH?a.gwH.rings.slice():[];if(!a.gwH)m.children.forEach(f=>f.traverse(o=>{if(o.isMesh&&o.material===mo)rings.push(o)}));
    T.push({mesh:m,geo,orig,W,matOrig:mo,rings,unten:abwaerts(m)})}
  else if(a.kk==='damhirsch'){const w=a.damAnt;if(!w)return null;let grp=null;w.traverse(o=>{if(!grp&&o.userData&&o.userData.stangen)grp=o});if(!grp)return null;
    for(const s of grp.userData.stangen){const me=s.mesh,orig=me.geometry,geo=orig.clone(),an=s.H.ansatz,ap=new THREE.Vector3(...an.pos),ad=new THREE.Vector3(...an.dir).normalize();
      const P=orig.attributes.position.array,I=orig.index.array;let hmin=1e9;const h=(x,y,z)=>-((x-ap.x)*ad.x+(y-ap.y)*ad.y+(z-ap.z)*ad.z);
      for(let i=0;i<P.length/3;i++)hmin=Math.min(hmin,h(P[i*3],P[i*3+1],P[i*3+2]));
      const W=WG.prep(P,I,(i,x,y,z)=>{const v=h(x,y,z)-hmin;return v<.6?v:-1},()=>[-ad.x,-ad.y,-ad.z],{bin:.9,minAst:2.4,dur:.36,schaufel:true});
      const d=a.gwD&&a.gwD.find(x=>x.s===s);T.push({mesh:me,geo,orig,W,matOrig:d?d.orig:me.material,unten:abwaerts(me)})}}
  else if(a.kk==='rehbock'){const R=rehTeil(a);if(!R)return null;T.push({mesh:R.mesh,geo:R.full,orig:R.full,W:null,matOrig:R.mesh.material,unten:abwaerts(R.mesh)})}
  if(!T.length)return null;a.fbT=T;return T}
// Richtung „nach unten“ im Raum eines Meshes (für hängende Bastfetzen)
function abwaerts(m){m.updateWorldMatrix(true,false);const inv=new THREE.Matrix4().copy(m.matrixWorld).invert();return new THREE.Vector3(0,-1,0).transformDirection(inv)}

// ---------- Rehbock-Gehörn nach Stufen (RBS, test/rehbock-stufen.js): ersetzt das Modell-Gehörn (GLBA.roeAnt) ----------
// Das Gehörn hängt wie TRO.mountOnHead am Kopfknochen (Ort [0,9,−10], Achsen getauscht, Maßstab 1/Tierskala). Seed, Alter, Stärke → Stufe.
function rehTeil(a){if(a.rbs)return a.rbs;const hb=a.glb&&a.glb.head,E=a.fbE;if(!hb||!E)return null;
  const T=RBS.bock(E.seed||SEED,E.jahre||3,E.staerke!=null?E.staerke:-1),G=RBS.gehoern(T),w=new THREE.Group();
  w.position.set(0,9,-14.2);w.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(1,0,0),new THREE.Vector3(0,0,-1),new THREE.Vector3(0,1,0)));w.scale.setScalar(1/a.s);
  const full=G.bauen(1,false),mesh=new THREE.Mesh(full,RBS.material());mesh.castShadow=true;mesh.frustumCulled=false;mesh.raycast=()=>{};w.add(mesh);hb.add(w);a.g.updateMatrixWorld(true);
  full.computeBoundingBox();return a.rbs={T,G,w,mesh,full,fetzen:null}}
// Modell-Gehörn des Tieres (Vorher-Fassung) ein- oder ausblenden
function roeAlt(a,on){const hd=a.glb&&a.glb.head;if(!hd)return;const am=a.gwRB?a.gwRB.am:hd.children.find(o=>o.isMesh&&GLBA.roeAnt&&o.geometry===GLBA.roeAnt);if(am)am.visible=on}
function rehAus(a){const R=a.rbs;if(R){R.w.visible=false}}
function rehZeigen(a,Z){const R=rehTeil(a);if(!R)return;roeAlt(a,false);R.w.visible=Z.z!=='ab';const z=Z.z,v=WERT!=null?WERT:z==='fegen'?.35:Z.g;
  if(R.fetzen)R.fetzen.grp.visible=false;
  if(z==='ab')return;
  if(z==='bast'){R.mesh.geometry=R.G.bauen(v,true);R.mesh.material=BAST_M}
  else{R.mesh.geometry=R.full;R.mesh.material=RBS.material();
    if(z==='fegen'){const F=fetzenReh(R);F.grp.visible=v<.98;BAST_U.uCov.value=.78*(1-v)*(1-v)+.04;F.strips.forEach(q=>q.visible=q.userData.ab>v*1.15)}}}
// Bastfetzen beim Fegen: Flecken (Bast über dem Gehörn, löchrig) und hängende Streifen entlang der Stangen
function fetzenReh(R){if(R.fetzen)return R.fetzen;const grp=new THREE.Group(),ov=new THREE.Mesh(R.full,FETZEN_M);ov.castShadow=true;ov.frustumCulled=false;ov.raycast=()=>{};grp.add(ov);
  let z=0x5bd1e995;const rnd=()=>{z^=z<<13;z>>>=0;z^=z>>>17;z^=z<<5;z>>>=0;return z/4294967296};R.mesh.updateWorldMatrix(true,false);
  const dn=abwaerts(R.mesh).normalize(),strips=[],m=R.T.m;
  for(let k=0;k<12;k++){const P=R.G.pfade[k%2],s=P.off+P.Lvis*(.12+.8*rnd()),at=P.PF.at(s),a=rnd()*Math.PI*2,nr=at.n.clone().multiplyScalar(Math.cos(a)).addScaledVector(at.b,Math.sin(a)),
      rel=(s-P.off)/P.Lvis,rb=THREE.MathUtils.lerp(m.r0,m.rt,Math.pow(rel,1.5)),p=at.p.clone().addScaledVector(nr,rb*.9),len=P.Lvis*(.14+.2*rnd()),wid=rb*(.22+.2*rnd()),seg=6,pos=[],uv=[],idx=[],side=new THREE.Vector3().crossVectors(dn,nr).normalize();
    if(side.lengthSq()<.5)side.set(0,0,1);
    for(let i=0;i<=seg;i++){const q=i/seg,c=p.clone().addScaledVector(nr,.08+q*len*.18).addScaledVector(dn,q*len).addScaledVector(side,Math.sin(q*2.4+k)*len*.12),w=wid*(1-q*.55);
      const a1=c.clone().addScaledVector(side,w),b1=c.clone().addScaledVector(side,-w);pos.push(a1.x,a1.y,a1.z,b1.x,b1.y,b1.z);uv.push(0,q,1,q);if(i<seg){const o=i*2;idx.push(o,o+1,o+2,o+1,o+3,o+2)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('bastEnde',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3).fill(.6),1));g.setIndex(idx);g.computeVertexNormals();
    const sm=new THREE.Mesh(g,BAST_M);sm.castShadow=true;sm.frustumCulled=false;sm.raycast=()=>{};sm.userData.ab=rnd();grp.add(sm);strips.push(sm)}
  R.mesh.add(grp);return R.fetzen={grp,ov,strips}}

// ---------- Stufenreihe: sechs Böcke nebeneinander (nur Kopf und Hals, der Rest ist abgeschnitten), Namen/Alter/CIC darunter ----------
const REIHE=[],LAB_H=84;let REIHE_PL=null;
function reiheWeg(){for(const r of REIHE){scene.remove(r.a.g);if(r.cap){scene.remove(r.cap);r.cap.material.dispose()}const i=animals.indexOf(r.a);if(i>=0)animals.splice(i,1);r.a.g.traverse(o=>{if(o.isMesh&&o.userData.reiheCap)o.geometry.dispose()})}REIHE.length=0;
  const L=document.getElementById('reihe');if(L){L.innerHTML='';L.style.display='none'}}
function reiheBauen(){weg();const n=REIH.length,GAP=.5;renderer.localClippingEnabled=true;
  REIH.forEach((E,i)=>{const px=(i-(n-1)/2)*GAP,a=tierBauen(E,px,.4);a.fbE=E;REIHE.push({a,E,px});
    // nur Kopf und Hals: Schnittebene quer zum Hals, dahinter eine dunkle Scheibe (Kappe)
    a.g.updateMatrixWorld(true);const hp=a.glb.head.getWorldPosition(new THREE.Vector3()),nk=a.glb.neck.length?a.glb.neck[Math.min(1,a.glb.neck.length-1)].getWorldPosition(new THREE.Vector3()):hp.clone().add(new THREE.Vector3(-.3,-.2,0)),
      dir=hp.clone().sub(nk).normalize(),q=hp.clone().addScaledVector(dir,-.06*a.s/.62),pl=new THREE.Plane().setFromNormalAndCoplanarPoint(dir,q);
    a.glb.root.traverse(o=>{if(o.isSkinnedMesh){o.material.clippingPlanes=[pl];o.material.clipShadows=true;o.material.needsUpdate=true}});
    const cap=new THREE.Mesh(new THREE.CircleGeometry(.1*a.s/.62,28),new THREE.MeshStandardMaterial({color:0x3a2a20,roughness:1,side:THREE.DoubleSide}));cap.position.copy(q);cap.lookAt(q.clone().add(dir));cap.userData.reiheCap=1;cap.raycast=()=>{};a.g.parent.add(cap);REIHE[REIHE.length-1].cap=cap});
  const L=document.getElementById('reihe');L.innerHTML='';REIHE.forEach((r,i)=>{const d=document.createElement('div');d.className='lab glass';d.onclick=()=>{spielStop();bauen(r.E,true)};L.appendChild(d);r.lab=d});L.style.display='block'}
function reiheAnzeigen(){const Z=zustand('rehbock',MO);
  for(const r of REIHE){const a=r.a;GWF.anwenden(a,MO,true);
    if(!Z){roeAlt(a,false);rehAus(a);continue}
    if(!NEU){vorher(Z,a);rehAus(a)}else rehZeigen(a,Z);
    const R=a.rbs||rehTeil(a);if(r.lab&&R){const T=R.T,st=T.keine?'keine Wertung':T.text;
      r.lab.innerHTML='<b>'+T.name+'</b><span>'+T.jahre+(T.jahre===1?' Jahr':' Jahre')+(T.zurueck?' · zurückgesetzt':'')+'</span><span class="'+(T.keine?'kein':'cic')+'">'+st+'</span>'+(T.keine?'<span class="pre">Präparieren 300 $</span>':'<span class="pre">'+(T.medal==='none'?'keine Medaille':'Medaille '+{bronze:'Bronze',silber:'Silber',gold:'Gold',diamant:'Diamant'}[T.medal])+'</span>')}}
  neu()}
function reiheLabels(){if(!REIHE.length)return;const W=innerWidth,H=innerHeight,p=new THREE.Vector3();
  const xs=REIHE.map(r=>{p.copy(r.a.glb.head.getWorldPosition(new THREE.Vector3())).project(cam);return (p.x+1)/2*W});
  const gap=Math.min(...xs.slice(1).map((x,i)=>x-xs[i]));
  REIHE.forEach((r,i)=>{r.lab.style.left=xs[i]+'px';r.lab.style.width=Math.max(70,Math.min(170,gap-6))+'px'})}
function reiheKamera(halten){const b=new THREE.Box3(),pts=[];
  for(const r of REIHE){const a=r.a;a.g.updateMatrixWorld(true);const R=rehTeil(a);R.full.computeBoundingBox();const bb=R.full.boundingBox.clone().applyMatrix4(R.mesh.matrixWorld);b.union(bb);
    const hp=a.glb.head.getWorldPosition(new THREE.Vector3());b.expandByPoint(hp);
    for(let i=0;i<8;i++)pts.push(new THREE.Vector3(i&1?bb.max.x:bb.min.x,i&2?bb.max.y:bb.min.y,i&4?bb.max.z:bb.min.z));
    pts.push(hp.clone().add(new THREE.Vector3(0,-.28,0)),hp.clone().add(new THREE.Vector3(.12,0,.15)),hp.clone().add(new THREE.Vector3(-.12,0,-.1)))}
  const sz=new THREE.Vector3();b.getSize(sz);RAD=Math.max(.5,sz.x*.5);if(!halten){cv.pitch=.05;cv.yaw=0}cv.nah=false;einpassen(b,RAD,pts);
  sun.shadow.camera.left=sun.shadow.camera.bottom=-RAD*2;sun.shadow.camera.right=sun.shadow.camera.top=RAD*2;sun.shadow.camera.updateProjectionMatrix();licht()}

// ---------- Bastfetzen beim Fegen: Flecken (Bast über dem Geweih, löchrig) und hängende Streifen ----------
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

// ---------- Anzeigen: Monat + Wachstum/Fegen (neu) oder alte Fassung (vorher) ----------
const BAST_O={hirsch:{rund:true,dick:.16,kolben:.85,kmax:2.3,streck:1.1,zone:2.4},damhirsch:{rund:true,dick:.14,kolben:.75,kmax:2,streck:1.05,zone:2},rehbock:{rund:true,dick:.16,kolben:.8,kmax:2.2,streck:1.05,zone:2.2,glatt:14,glattT:.35}};
let WERT=null;   // Wachstum bzw. Fegen 0–1 (Regler), null = Wert des Monats
function anzeigen(){if(SEL&&SEL.reihe){reiheAnzeigen();return}if(!A)return;const kk=A.kk;fellMonat(A,MO,NEU);
  const Z=zustand(kk,MO);
  if(!Z){neu();return}
  if(!NEU){vorher(Z);if(kk==='rehbock')rehAus(A);neu();return}
  if(kk==='rehbock'){rehZeigen(A,Z);neu();return}
  const T=geweihTeile(A);if(!T){neu();return}
  for(const t of T){t.mesh.geometry=t.geo;t.mesh.visible=true;
    if(t.fetzen)t.fetzen.grp.visible=false}
  if(kk==='damhirsch'&&A.gwD)for(const d of A.gwD)d.s.g.scale.copy(d.sc);
  if(kk==='rehbock'&&A.gwRB){const R=A.gwRB;R.am.scale.setScalar(R.k);R.am.position.copy(R.base).multiplyScalar(1-R.k)}
  if(kk==='damhirsch'&&A.damAnt)A.damAnt.visible=true;
  const z=Z.z,v=WERT!=null?WERT:z==='fegen'?.35:Z.g;
  for(const t of T){const W=t.W;
    if(z==='ab'){t.geo.setDrawRange(0,0);if(kk==='damhirsch'&&A.damAnt)A.damAnt.visible=false;if(kk==='rehbock')t.mesh.visible=false;setRings(t,false);continue}
    t.geo.setDrawRange(0,Infinity);setRings(t,true);
    if(z==='bast'){const o=Object.assign({},BAST_O[kk]);if(kk==='damhirsch'){const tp=W.tPalm;o.breit=.3+.7*sstep(tp,Math.min(1,tp+(1-tp)*.85),v)}
      WG.apply(W,v,o,t.geo);t.mesh.material=BAST_M;setRingMat(t,BAST_M)}
    else{WG.original(W,t.geo);t.mesh.material=t.matOrig;setRingMat(t,t.matOrig);
      if(z==='fegen'){const F=fetzenBauen(t);F.grp.visible=v<.98;BAST_U.uCov.value=.78*(1-v)*(1-v)+.04;F.strips.forEach(s=>s.visible=s.userData.ab>v*1.15)}}}
  neu()}
function setRings(t,on){if(t.rings)for(const r of t.rings)r.visible=on}
function setRingMat(t,m){if(t.rings)for(const r of t.rings)r.material=m===BAST_M?BAST_M:t.matOrig}
// Alte Fassung (wie bisher im Spiel: geweihfell.js) – zum Vergleich. Regler-Wert geht als Wachstum in die alte Rechnung.
function vorher(Z,a){a=a||A;const T=a.fbT;if(T&&a.kk!=='rehbock')for(const t of T){t.mesh.geometry=t.orig;t.geo.setDrawRange(0,Infinity);if(t.fetzen)t.fetzen.grp.visible=false}
  const e=JZW.T['g:'+a.kk],i=MO-1,alt=e.wachs[i];if(Z.z==='bast'&&WERT!=null)e.wachs[i]=WERT;
  try{GWF.anwenden(a,MO,true)}finally{e.wachs[i]=alt}}

// =====================================================================================================================
// OBERFLÄCHE
// =====================================================================================================================
function liste(){const s=$g('side');s.innerHTML='';for(const G of KAT){const h=document.createElement('h3');h.textContent=G.g;s.appendChild(h);
  for(const e of G.L){const b=document.createElement('button');b.textContent=e.n;b.dataset.id=e.id;b.onclick=()=>{spielStop();bauen(e,true);document.body.classList.remove('links')};s.appendChild(b)}}}
function markieren(){[...$g('side').querySelectorAll('button')].forEach(b=>b.classList.toggle('on',SEL&&b.dataset.id===SEL.id))}
function kameraNeu(halten){if(SEL&&SEL.reihe){reiheKamera(halten);return}const b=new THREE.Box3(),c=new THREE.Vector3(),sz=new THREE.Vector3();A.g.updateMatrixWorld(true);
  A.g.traverse(o=>{if(o.isSkinnedMesh)b.expandByObject(o)});b.getCenter(c);b.getSize(sz);RAD=Math.max(.5,Math.max(sz.x,sz.y,sz.z)*.62);
  cv.tgt.copy(c);if(!halten){cv.pitch=.12;cv.yaw=.75}cv.nah=false;if(A.fbT||JZW.T['g:'+A.kk]){const T=geweihTeile(A);if(T)for(const t of T){if(!t.orig.boundingBox)t.orig.computeBoundingBox();b.union(t.orig.boundingBox.clone().applyMatrix4(t.mesh.matrixWorld))}}einpassen(b,RAD,koerperPunkte());sun.shadow.camera.left=sun.shadow.camera.bottom=-RAD*2;sun.shadow.camera.right=sun.shadow.camera.top=RAD*2;sun.shadow.camera.updateProjectionMatrix();licht()}
function kopfNah(on,halten){if(SEL&&SEL.reihe)on=false;cv.nah=on;$g('bKopf').classList.toggle('on',on);if(!A)return;
  if(on){A.g.updateMatrixWorld(true);const h=A.glb.head.getWorldPosition(new THREE.Vector3()),T=JZW.T['g:'+A.kk]&&geweihTeile(A);
    // Kopf und fertiges Geweih ganz im Bild (Größe aus der Geometrie vor dem Wachstum)
    const b=new THREE.Box3().setFromCenterAndSize(h,new THREE.Vector3(.25,.25,.25).multiplyScalar(A.g.scale.x));if(T)for(const t of T){if(!t.orig.boundingBox)t.orig.computeBoundingBox();b.union(t.orig.boundingBox.clone().applyMatrix4(t.mesh.matrixWorld))}
    const sz=new THREE.Vector3();b.getSize(sz);if(!halten){cv.pitch=.12;cv.yaw=1.15}einpassen(b,Math.max(sz.x,sz.y,sz.z,.5*A.g.scale.x),kopfPunkte());if(!T)cv.dist*=1.6}
  else kameraNeu(halten);neu()}
// Kamera so weit weg, dass die Box ganz in die freie Fläche passt (rechts der Liste, unter der Kopfleiste), dann mittig
function einpassen(b,gr,pts){const W=innerWidth,H=innerHeight,Hb=H-(SEL&&SEL.reihe?LAB_H:0),v=versatz(),L=listeRechts(),T=$g('top').getBoundingClientRect().bottom,
    F=$g('foto').offsetParent?$g('foto').getBoundingClientRect().left:W,R=Math.max(L+200,Math.min(W,F+40)),rand=30,p=new THREE.Vector3();
  if(!pts){pts=[];for(let i=0;i<8;i++)pts.push(new THREE.Vector3(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z))}
  b.getCenter(cv.tgt);
  const box=()=>{kamera(cam,W/H);cam.setViewOffset(W,H,-v.x,-v.y,W,H);cam.updateMatrixWorld();let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    for(const e of pts){p.copy(e).project(cam);const x=(p.x+1)/2*W,y=(1-p.y)/2*H;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}cam.clearViewOffset();return {x0,x1,y0,y1}};
  const mitte=()=>{for(let k=0;k<4;k++){const q=box(),dx=(L+R)/2-(q.x0+q.x1)/2,dy=(T+Hb)/2-(q.y0+q.y1)/2,s=2*cv.dist*Math.tan(cam.fov*Math.PI/360)/H;
    const rr=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,0),u=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,1);cv.tgt.addScaledVector(rr,-dx*s).addScaledVector(u,dy*s)}};
  cv.dist=gr*1.2;for(let k=0;k<80;k++){mitte();const q=box();if(q.x0>L+rand&&q.x1<R-rand&&q.y0>T+rand&&q.y1<Hb-rand)break;cv.dist*=1.05}}
// Punkte des ganzen Stücks (Haut mit Knochen-Stellung) und des fertigen Geweihs
function koerperPunkte(){const P=[];A.g.updateMatrixWorld(true);A.glb.root.traverse(o=>{if(!o.isSkinnedMesh)return;const pa=o.geometry.attributes.position;for(let i=0;i<pa.count;i+=9){const v=new THREE.Vector3().fromBufferAttribute(pa,i);o.boneTransform(i,v);P.push(v.applyMatrix4(o.matrixWorld))}});
  const T=JZW.T['g:'+A.kk]&&geweihTeile(A);if(T)for(const t of T){const a=t.orig.attributes.position,I=t.orig.index.array;for(let k=0;k<I.length;k+=301)P.push(new THREE.Vector3().fromBufferAttribute(a,I[k]).applyMatrix4(t.mesh.matrixWorld))}return P}
// Punkte des fertigen Geweihs (Welt) und Kopf – für „Kopf nah“
function kopfPunkte(){const P=[];let sk=null;A.glb.root.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o});
  if(sk){const pa=sk.geometry.attributes.position;for(let i=0;i<pa.count;i+=5){if(pa.getX(i)<86||pa.getY(i)>104)continue;const v=new THREE.Vector3().fromBufferAttribute(pa,i);sk.boneTransform(i,v);P.push(v.applyMatrix4(sk.matrixWorld))}}
  const T=JZW.T['g:'+A.kk]&&geweihTeile(A);if(T)for(const t of T){const a=t.orig.attributes.position,I=t.orig.index.array;for(let k=0;k<I.length;k+=97){const v=new THREE.Vector3().fromBufferAttribute(a,I[k]).applyMatrix4(t.mesh.matrixWorld);P.push(v)}}
  return P}
function bauen(E,kam){SEL=E;WERT=null;document.body.classList.toggle('keinFoto',E.kk==='rehbock');const nah=cv.nah;if(E.reihe)reiheBauen();else wildBauen(E);if(kam)kameraNeu();if(nah)kopfNah(true);markieren();monatsLeiste();regler();anzeigen();hinweis();adresse()}
function monat(m){MO=((m-1)%12+12)%12+1;WERT=null;
  if(SEL&&SEL.reihe){JL.setzen(MO,JAHR,true);regler();anzeigen();hinweis();adresse()}
  else if(SEL&&(SEL.kk==='kalb'||SEL.jahre))bauen(SEL,false);else{JL.setzen(MO,JAHR,true);if(A){GWF.anwenden(A,MO,true)}regler();anzeigen();hinweis();adresse()}
  [...$g('monate').children].forEach((b,i)=>b.classList.toggle('on',i+1===MO))}
function monatsLeiste(){const kk=SEL&&SEL.kk,fm=kk?fegeMonat(kk):0;[...$g('monate').children].forEach((b,i)=>{const Z=kk&&JZW.geweih(kk,i+1);b.classList.toggle('bast',!!Z&&Z.z==='bast');b.classList.toggle('fegen',i+1===fm);b.classList.toggle('on',i+1===MO)})}
function aktWert(){const Z=SEL&&zustand(SEL.kk,MO);if(!Z)return null;return WERT!=null?WERT:Z.z==='fegen'?.35:Z.g}
function regler(){const Z=SEL&&zustand(SEL.kk,MO),r=$g('wachsR'),n=$g('wachsN'),w=$g('wachsW'),sp=$g('bSpiel');
  $g('wachs').style.display=Z?'flex':'none';if(!Z){return}
  n.textContent=Z.z==='fegen'?'Fegen':'Wachstum';r.disabled=Z.z==='ab'||Z.z==='fegt';const v=aktWert();r.value=Math.round((Z.z==='fegt'?1:v)*100);w.textContent=(Z.z==='ab'?'–':Math.round(r.value)+' %');
  sp.textContent=spielA?'❚❚ Anhalten':Z.z==='fegen'?'▷ Fegen abspielen':'▷ Wachstum abspielen';$g('bKopf').style.display=SEL&&SEL.reihe?'none':'inline-flex'}
function hinweis(){if(!SEL)return;const T=[SEL.kk==='hirsch'?'Rothirsch · '+SEL.n:SEL.kk==='damhirsch'?'Damhirsch · '+SEL.n:SEL.kk==='rehbock'?'Rehbock · '+SEL.n:SEL.n,JZW.MON[MO-1]];
  const Z=zustand(SEL.kk,MO),G=NAME_GEW[SEL.kk];
  if(Z){const v=aktWert();T.push(Z.z==='ab'?G+' abgeworfen':Z.z==='bast'?'im Bast '+Math.round(v*100)+' %':Z.z==='fegen'?'Fegen – Bastfetzen ('+Math.round(v*100)+' %)':'gefegt')}
  if(ROT[SEL.kk]){const w=JZW.fell(SEL.kk,MO).winter;T.push(w>=.75?'Winterfell':w<=.25?'Sommerfell':'Haarwechsel');if(SEL.kk==='kalb'){const lm=((MO-6)%12+12)%12;T.push(lm<=2?'gefleckt':lm===3?'Flecken verblassen':'ohne Flecken')}}
  if(SEL.kk==='rehbock'&&NEU&&A&&A.rbs&&!SEL.reihe)T.push(A.rbs.T.name+' · '+A.rbs.T.jahre+(A.rbs.T.jahre===1?' Jahr':' Jahre')+' · '+A.rbs.T.text);
  T.push(NEU?'neu':'VORHER (bisher)');$g('hinweis').textContent=T.join(' · ');document.title='Fell + Bast · '+T.slice(0,2).join(' · ')}
function adresse(){if(!SEL)return;const q=new URLSearchParams({art:SEL.id,monat:MO});if(WERT!=null)q.set('w',Math.round(WERT*100));if(!NEU)q.set('vorher','1');history.replaceState(null,'','?'+q)}

// Kopfleiste
{const mb=$g('monate');MON3.forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{spielStop();monat(i+1)};mb.appendChild(b)})}
$g('bZur').onclick=()=>{spielStop();monat(MO-1)};$g('bVor').onclick=()=>{spielStop();monat(MO+1)};
$g('wachsR').addEventListener('input',e=>{spielStop();WERT=e.target.value/100;$g('wachsW').textContent=e.target.value+' %';anzeigen();hinweis()});
$g('wachsR').addEventListener('change',adresse);
$g('bVN').onclick=()=>{NEU=!NEU;$g('bVN').classList.toggle('on',NEU);$g('bVN').textContent=NEU?'Nachher (neu)':'Vorher (bisher)';anzeigen();hinweis();adresse()};
$g('bKopf').onclick=()=>kopfNah(!cv.nah);
$g('bFoto').onclick=()=>{const f=$g('foto');f.classList.toggle('aus');$g('bFoto').classList.toggle('on',!f.classList.contains('aus'))};
$g('bLinks').onclick=()=>{document.body.classList.toggle('links');neu()};
// Abspielen: ca. 5 s vom Kolben bis fertig (bzw. Fegen von voll Bast bis blank). Außerhalb der Bastzeit: letzter Bastmonat.
let spielA=0;
function spielStop(){if(spielA){cancelAnimationFrame(spielA);spielA=0;regler();adresse()}}
$g('bSpiel').onclick=()=>{if(spielA){spielStop();return}const kk=SEL&&SEL.kk;if(!JZW.T['g:'+kk])return;
  let Z=zustand(kk,MO);if(Z.z!=='bast'&&Z.z!=='fegen'){const L=Object.keys(WACHS[kk]).map(Number);monat(L[L.length-1]);Z=zustand(kk,MO)}
  const t0=performance.now(),dauer=5000;WERT=0;
  const schritt=()=>{const v=c01((performance.now()-t0)/dauer);WERT=v;$g('wachsR').value=Math.round(v*100);$g('wachsW').textContent=Math.round(v*100)+' %';anzeigen();hinweis();
    if(v>=1){spielA=0;regler();adresse();return}spielA=requestAnimationFrame(schritt)};
  spielA=requestAnimationFrame(schritt);regler()};
// Foto-Ecke: Richtwerte
{const L=[['koerper','Körper / Flanke'],['ruecken','Rücken'],['kopf','Kopf / Stirn'],['aeser','Äser / Lippen'],['ohr','Ohr innen'],['maehne','Hals / Mähne (Hirsch)'],['bast','Bast'],['bastEnde','Bast-Enden']];
  $g('fotoSw').innerHTML=L.map(([k,n])=>'<i style="background:'+FARBE[k]+'"></i><span>'+n+' '+FARBE[k]+'</span>').join('')}

// Zeichnen (nur wenn sich etwas geändert hat). Die Ansicht zielt auf die freie Fläche rechts der Liste.
function listeRechts(){const e=$g('side');return e&&getComputedStyle(e).display!=='none'&&(SEL&&SEL.reihe||e.offsetParent)?e.getBoundingClientRect().right:0}
function versatz(){const L=listeRechts(),T=$g('top').getBoundingClientRect().bottom;return {x:L/2,y:T/2}}
function zeichne(){const W=innerWidth,H=innerHeight;renderer.setViewport(0,0,W,H);renderer.setClearColor(0x5c5a57);renderer.clear();
  const v=versatz();kamera(cam,W/H);cam.setViewOffset(W,H,-v.x,-v.y,W,H);renderer.render(scene,cam);if(SEL&&SEL.reihe)reiheLabels();cam.clearViewOffset()}
function frame(){requestAnimationFrame(frame);if(!dirty)return;dirty=false;zeichne()}
addEventListener('resize',()=>{resize();neu()});

// Start
(async()=>{
  const ok=await loadGLBAssets(t=>{$g('load').textContent=t});
  if(!ok){$g('load').textContent='Die Modelle konnten nicht geladen werden.';return}
  $g('load').textContent='Geweihe und Schaufeln werden geladen…';
  await Promise.all([DAMSPIEL.laden(),new Promise(res=>{if(HT.ready)res();else HT.onReady.push(res)})]);
  katalog();liste();
  if(!NEU){$g('bVN').classList.remove('on');$g('bVN').textContent='Vorher (bisher)'}
  const E=finde(Q.get('art')||'')||finde('reh-reihe');if(Q.get('w')!=null)WERT=null;
  bauen(E,true);if(Q.get('w')!=null){WERT=c01(+Q.get('w')/100);regler();anzeigen();hinweis()}
  [...$g('monate').children].forEach((b,i)=>b.classList.toggle('on',i+1===MO));
  $g('load').style.display='none';resize();frame();
  FB.bereit=true})();
return {get SEL(){return SEL},get A(){return A},get MO(){return MO},get WERT(){return WERT},get NEU(){return NEU},cv,KAT,WG,finde,
  bauen:(id,k)=>bauen(finde(id),k!==false),REIHE,REIH,rehInfo:()=>A&&A.rbs?A.rbs.T:null,monat,kopfNah,ansicht(yaw,pitch){cv.yaw=yaw;if(pitch!=null)cv.pitch=pitch;kopfNah(cv.nah,true)},anzeigen,wert(v){WERT=v;regler();anzeigen();hinweis()},vorherNachher(n){if(n!==NEU)$g('bVN').click()},
  // Nahbild auf eine Stelle des Gehörns: teil 'rose' oder 'gabel', seite 0/1, dist in Metern, Blickrichtung yaw/pitch
  nah(teil,seite,dist,yaw,pitch){const R=A&&A.rbs;if(!R)return false;R.G.bauen(1,false);const p=(R.G.marken[teil]||[])[seite||0];if(!p)return false;A.g.updateMatrixWorld(true);
    cv.tgt.copy(p.clone().applyMatrix4(R.mesh.matrixWorld));cv.dist=dist||.25;if(yaw!=null)cv.yaw=yaw;if(pitch!=null)cv.pitch=pitch;cv.nah=false;neu();return true},
  zeichneJetzt(){zeichne()},teile:()=>A&&geweihTeile(A),bereit:false};
})();
