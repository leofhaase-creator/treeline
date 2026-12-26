'use strict';
// ===================== Wild-Haltung: liegen, umfallen, hängen (22.12.2026) =====================
// Einziger globaler Name: HALTUNG. Braucht three.js r128 und ein Stück aus makeGLBAnimal (glbassets.js). Es werden nur Knochen gedreht;
// Modelle, Fell und Geweihe bleiben, wie sie sind.
//   HALTUNG.liegen(tier, nummer, boden, opt)   legt das Stück hin        boden = Funktion (x,z)→Höhe, Zahl oder leer (= heightAt)
//   HALTUNG.fallen(tier, nummer, von, opt)     Übergang bis zur Lage     von = 'stehen' oder 'flucht'; danach HALTUNG.tick(dt) je Bild
//   HALTUNG.haengen(tier, nummer, haken, opt)  am Spreizhaken            haken = {x,y,z,ry} im Raum des Elternteils von tier.g
//   HALTUNG.anstossen(tier, kraft)             pendelt kurz              HALTUNG.zustand(tier,'decke'|'auf'|'ohne')  → haltung_zustand.js
//   HALTUNG.masse(art)                         Platzbedarf in Metern
// Winkel der Haltungen (Grad, in der Seitenebene des Stücks): Läufe 0 = nach unten, + = nach vorn, − = nach hinten; Hals und Haupt 0 = geradeaus, + = zum Rücken.
const HALTUNG=(()=>{
const V=(x,y,z)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),GR=Math.PI/180,kl=(x,a,b)=>Math.max(a,Math.min(b,x)),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
const weich=(a,b,x)=>{const t=kl((x-a)/(b-a),0,1);return t*t*(3-2*t)},dreh=(ax,w)=>Q().setFromAxisAngle(ax,w);
// ---------- Zufall aus der Nummer: gleiches Stück → immer gleiche Haltung ----------
function keim(n){const t=String(n==null?0:n);let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0}
function zufall(n){let s=keim(n);return ()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}

// ---------- Haltungen im Liegen ----------
// o = oberer Lauf, u = unterer (am Boden). Vorn: [Oberarm, Unterarm, Röhre, Schale], hinten: [Oberschenkel, Unterschenkel, Röhre, Schale]
const LAGEN=[
 {id:'flach',name:'Flach auf der Seite',roll:91,ruecken:-16,vo:[-22,12,2,-22],vu:[-8,34,24,2],ho:[2,-46,-14,-38],hu:[16,-26,4,-22],hals:14,haupt:-26},
 {id:'gestreckt',name:'Läufe lang, Rücken krumm',roll:93,ruecken:-30,vo:[-26,6,-4,-26],vu:[-14,24,14,-8],ho:[-26,-72,-48,-68],hu:[-10,-54,-32,-54],hals:46,haupt:26},
 {id:'zurueck',name:'Haupt zurückgelegt',roll:88,ruecken:-10,vo:[-16,46,36,14],vu:[-26,18,-22,-58],ho:[16,-40,0,-32],hu:[30,-16,22,-6],hals:82,haupt:62},
 {id:'gebrochen',name:'Zusammengebrochen',roll:66,ruecken:-20,vo:[-46,46,-72,-112],vu:[-40,58,-52,-96],ho:[40,-58,24,-14],hu:[52,-44,40,4],hals:6,haupt:-14},
 {id:'strecke',name:'Streckenlage (rechte Seite)',roll:90,ruecken:-8,seite:1,ordentlich:1,vo:[-24,8,2,-16],vu:[-14,24,17,0],ho:[2,-42,-12,-34],hu:[12,-28,3,-20],hals:20,haupt:-14}];
const HAENGEN={ruecken:3,v:[0,61,56,37],h:[-62,-104,-84,-66],hals:23,haupt:-16};   // Vorbild IMG_5479
// Grenzen und Eigenheiten je Modell (Schwarzwild: kurzer, steifer Hals)
const MODELL={deer:{hals:[-20,86],haupt:[-60,70]},boar:{hals:[-14,24],haupt:[-46,8]},fox:{hals:[-10,80],haupt:[-55,60]}};
// Regler (Grad, wird auf die Haltung aufgeschlagen)
const REGLER0={hals:0,haupt:0,vorn:0,hinten:0,ruecken:0};

// ---------- Skelett lesen ----------
const NAMEN={
 deer:{becken:'Pelvis',r:['Spine1','Spine2','Chest'],hals:['Neck1','Neck2','Neck3'],kopf:'Head',nase:'Nose',kiefer:'Jaw',ohr:['EarL1','EarR1'],wedel:['Tail1','Tail2','Tail3'],
   v:s=>['LegF'+s+'Collarbone','LegF'+s+'1','LegF'+s+'2','LegF'+s+'3','LegF'+s+'Ankle','LegF'+s+'Digit11'],h:s=>[null,'LegB'+s+'1','LegB'+s+'2','LegB'+s+'3','LegB'+s+'Ankle','LegB'+s+'Digit11']},
 fox:{becken:'Spine_02',r:['Spine_04','Spine_05'],hinterR:1,hals:['neck'],kopf:'head',nase:'mouth',kiefer:null,ohr:['EarL','EarR'],wedel:['tail_01','tail_02','tail_03','tail_04'],
   v:s=>['hip_f'+s,'thigh_f'+s,'leg_f'+s,'shin_f'+s,'foot_f'+s,'claws_f'+s],h:s=>['hip_b'+s,'thigh_b'+s,'leg_b'+s,'shin_b'+s,'foot_b'+s,'claws_b'+s]}};
NAMEN.boar=Object.assign({},NAMEN.deer,{hals:['Neck1','Neck2']});
function geruest(a){if(a._halt)return a._halt;const G=a.glb;if(!G||!G.root)return null;const src=G.src,N=NAMEN[src];if(!N)return null;
  // Bezugs-Haltung wie im Spiel (wkModel): erstes Bild der Steh-Animation bzw. Grundhaltung
  if(G.mixer){G.mixer.stopAllAction();if(src==='deer'){const c=G.acts.Deer_Idle||Object.values(G.acts)[0];if(c){c.reset();c.play();c.time=0;G.mixer.update(0)}}}
  const n1=G.neck[0];if(n1)n1.scale.set(G.V.neck,1,G.V.neck);if(G.head)G.head.scale.set(G.V.head/G.V.neck,G.V.head,G.V.head/G.V.neck);
  const L=[];G.root.traverse(o=>{if(o.isBone)L.push(o)});const B=p=>p?L.find(b=>b.name===p||b.name.startsWith(p)&&!/^\d/.test(b.name.slice(p.length))&&(b.name.length===p.length||b.name[p.length]==='_'))||null:null;
  const H={a,src,L,B:{},D:new Map(),R:new Map(),satz:[],geweih:[]};
  const K=H.B;K.becken=B(N.becken);K.ruecken=N.r.map(B).filter(Boolean);K.brust=K.ruecken[K.ruecken.length-1];K.hals=N.hals.map(B).filter(Boolean);K.kopf=B(N.kopf);K.nase=B(N.nase);K.kiefer=B(N.kiefer);K.ohr=N.ohr.map(B);K.wedel=N.wedel.map(B).filter(Boolean);
  K.v={L:N.v('L').map(B),R:N.v('R').map(B)};K.h={L:N.h('L').map(B),R:N.h('R').map(B)};
  // Bezug merken: Lage im Elternknochen und Drehung im Körper-Raum
  a.g.matrixWorld.identity();G.root.updateMatrixWorld(true);for(const c of a.g.children)if(c!==G.root)c.updateMatrixWorld(true);
  const kq=(o)=>{const q=Q();let p=o;while(p&&p!==a.g){q.premultiply(p.quaternion);p=p.parent}return q};
  for(const b of L)H.R.set(b,{p:b.position.clone(),q:b.quaternion.clone(),w:kq(b),pw:kq(b.parent),o:V(0,0,0).setFromMatrixPosition(b.matrixWorld)});
  if(G.mixer)G.mixer.stopAllAction();
  punkte(H);H.gruppeVon=b=>gruppe(H,b);a._halt=H;return H}
// Stützpunkte: je Knochen die äußersten Hautpunkte in vielen Richtungen. Damit wird die Auflage genau gerechnet, ohne alle 7.000 Punkte zu bewegen.
const RICHT=(()=>{const o=[];for(let i=0;i<64;i++){const y=1-2*(i+.5)/64,r=Math.sqrt(1-y*y),f=i*2.39996;o.push([Math.cos(f)*r,y,Math.sin(f)*r])}return o})(),PCACHE=new Map();
function gruppe(H,b){const K=H.B;for(let p=b;p&&p.isBone;p=p.parent){if(p===K.ohr[0])return 'o0';if(p===K.ohr[1])return 'o1';if(p===K.kopf)return 'k';if(K.hals.includes(p))return 'n';if(K.wedel.includes(p))return 'w';
    for(const [n,l] of [['vL',K.v.L],['vR',K.v.R],['hL',K.h.L],['hR',K.h.R]]){const i=l.indexOf(p);if(i>=0)return i===0?'t1':n+Math.min(i,4)}
    if(p===K.brust)return 't1';if(p===K.becken)return 't0'}
  return H.R.get(b).o.z>(H.R.get(K.becken).o.z+H.R.get(K.brust).o.z)/2?'t1':'t0'}
function hautDaten(haut,kk){const g=haut.geometry,key=g.uuid+'|'+kk;let C=PCACHE.get(key);if(C)return C;
    const P=g.attributes.position,S=g.attributes.skinIndex,W=g.attributes.skinWeight,n=P.count,dom=new Int16Array(n),lage=new Float32Array(n*3),v=V(0,0,0);
    for(let i=0;i<n;i++){let m=0,mb=0;for(const k of ['X','Y','Z','W']){const w=W['get'+k](i);if(w>m){m=w;mb=S['get'+k](i)}}dom[i]=mb;v.fromBufferAttribute(P,i).applyMatrix4(haut.bindMatrix);lage[i*3]=v.x;lage[i*3+1]=v.y;lage[i*3+2]=v.z}
    const je=new Map();for(let i=0;i<n;i++){let l=je.get(dom[i]);if(!l)je.set(dom[i],l=[]);l.push(i)}
    const wahl=new Map();for(const [b,l] of je){const s=new Set();for(const r of RICHT){let bd=-1e9,bi=-1;for(const i of l){const d=lage[i*3]*r[0]+lage[i*3+1]*r[1]+lage[i*3+2]*r[2];if(d>bd){bd=d;bi=i}}s.add(bi)}for(const i of s)wahl.set(i,b)}
    for(let i=0;i<n;i+=6)if(!wahl.has(i))wahl.set(i,dom[i]);   // dazu eine gleichmäßige Auswahl (weiche Stellen an Schulter und Keule)
    C={n,liste:[...wahl],lage,S,W};PCACHE.set(key,C);return C}
// Vorarbeit je Wildart, bevor ein Stück fällt (ändert am Tier nichts)
function warm(a){let haut=null;if(!a.glb||!a.glb.root||!NAMEN[a.glb.src])return;a.glb.root.traverse(o=>{if(o.isSkinnedMesh&&!(o.userData&&o.userData.ana)&&(!haut||o.geometry.attributes.position.count>haut.geometry.attributes.position.count))haut=o});if(haut)hautDaten(haut,a.kk)}
function punkte(H){const a=H.a;let haut=null;a.glb.root.traverse(o=>{if(o.isSkinnedMesh&&!(o.userData&&o.userData.ana)&&(!haut||o.geometry.attributes.position.count>haut.geometry.attributes.position.count))haut=o});H.haut=haut;
  const sk=haut.skeleton,C=hautDaten(haut,a.kk);
  const m=(i)=>{const v=V(C.lage[i*3],C.lage[i*3+1],C.lage[i*3+2]),o=[];for(const k of ['X','Y','Z','W']){const w=C.W['get'+k](i);if(w<.02)continue;const bi=C.S['get'+k](i);o.push({b:sk.bones[bi],w,l:v.clone().applyMatrix4(sk.boneInverses[bi])})}const t=o.reduce((s,x)=>s+x.w,0);for(const x of o)x.w/=t;return o};
  H.alle=()=>{const out=[];for(let i=0;i<C.n;i++){let mw=0,mb=0;for(const k of ['X','Y','Z','W']){const w=C.W['get'+k](i);if(w>mw){mw=w;mb=C.S['get'+k](i)}}out.push({g:gruppe(H,sk.bones[mb]),e:m(i)})}return out};
  const gr=new Map();H.satz=C.liste.map(([i,b])=>{const bn=sk.bones[b];if(!gr.has(bn))gr.set(bn,gruppe(H,bn));return {g:gr.get(bn),e:m(i)}});
  H.G={};for(const x of H.satz)(H.G[x.g]=H.G[x.g]||[]).push(x);geweihPunkte(H)}
// Geweih/Gehörn/Waffen: starr am Haupt, äußerste Punkte
function geweihPunkte(H){const kopf=H.B.kopf,P=[];H.geweih=[];if(!kopf)return;H.a.g.matrixWorld.identity();H.a.glb.root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(kopf.matrixWorld).invert(),M=new THREE.Matrix4();
  kopf.traverseVisible(o=>{if(!o.isMesh||o.isSkinnedMesh||!o.geometry||!o.geometry.attributes.position||o.userData.zone||o.userData.ana||(o.material&&o.material.visible===false))return;const p=o.geometry.attributes.position;M.multiplyMatrices(inv,o.matrixWorld);const st=Math.max(1,Math.floor(p.count/6000));for(let i=0;i<p.count;i+=st)P.push(V(0,0,0).fromBufferAttribute(p,i).applyMatrix4(M))});
  if(!P.length)return;const s=new Set(),mitte=P.reduce((m,p)=>m.add(p),V(0,0,0)).divideScalar(P.length);
  for(const r of RICHT)for(const seite of [-1,1]){let bd=-1e9,bi=null;const rv=V(...r);for(const p of P){const d=p.dot(rv);if(d>bd){bd=d;bi=p}}s.add(bi)}
  // dazu eine gleichmäßige Auswahl (Sprossen liegen innerhalb der Hülle, können aber zuerst aufsetzen)
  for(let i=0;i<P.length;i+=Math.max(1,Math.floor(P.length/160)))s.add(P[i]);H.geweih=[...s].map(p=>({g:'g',e:[{b:kopf,w:1,l:p}]}));H.G.g=H.geweih;H.geweihMitte=mitte}
const _t=V(0,0,0);
function ort(x,out){out.set(0,0,0);for(const e of x.e){_t.copy(e.l).applyMatrix4(e.b.matrixWorld);out.addScaledVector(_t,e.w)}return out}   // im Körper-Raum (tier.g = Einheit)

// ---------- Gelenke stellen ----------
// Jeder Knochen bekommt seine Drehung im Körper-Raum relativ zum Gürtel (Becken/Brust): D. Daraus folgt die Drehung im Elternknochen.
function stelle(H,b,D,Dp){if(!b)return;const r=H.R.get(b),q=Q();if(Dp)q.copy(Dp).invert().multiply(D);else q.copy(D);b.quaternion.copy(r.pw).invert().multiply(q).multiply(r.w)}
function grund(H){for(const b of H.L){const r=H.R.get(b);b.position.copy(r.p);b.quaternion.copy(r.q)}}
function basis(H){H.a.g.matrixWorld.identity();H.a.glb.root.updateMatrixWorld(true)}
const ast=(b)=>b&&b.updateMatrixWorld(true);
// Richtung eines Knochenstücks: Winkel in der Seitenebene (th) und seitlich (ph)
function winkelVon(H,b,c){const d=H.R.get(c).o.clone().sub(H.R.get(b).o);return {th:Math.atan2(d.z,-d.y),ph:Math.asin(kl(d.x/d.length(),-1,1))}}
function richt(th,ph,ref,tau){const d0=V(0,-Math.cos(th),Math.sin(th)),ax=d0.clone().cross(X).normalize(),q=dreh(ax,ph-ref.ph).multiply(dreh(X,-(th-ref.th)));if(tau){const d=d0.applyQuaternion(dreh(ax,ph));q.premultiply(dreh(d,tau))}return q}
// Lauf: w = 4 Winkel (Bogenmaß), ph = [oben, unten] seitlich
function lauf(H,k,s,w,ph){const l=H.B[k][s],r=[1,2,3,4].map(i=>l[i]&&l[i+1]?winkelVon(H,l[i],l[i+1]):{th:0,ph:0});const p=ph.length===4?ph:[ph[0],ph[0],ph[1],ph[1]];
  let vor=null;if(l[0]){const g=k==='v'?.28:.12,D=dreh(X,-(w[0]-r[0].th)*g);stelle(H,l[0],D);vor=D}   // Schulterblatt geht ein Stück mit, sonst knickt das Fell
  const fuchs=H.src==='fox';
  for(let i=0;i<4;i++){if(!l[i+1])break;const D=fuchs&&vor&&(i===3||k==='v'&&i===2)?vor.clone().multiply(dreh(X,i===3?.55:0)):richt(w[i],p[i],r[i]);   // Fuchs: Pfote statt Schale, hängt locker
    stelle(H,l[i+1],D,vor);vor=D}}
const HALSW={3:[.8,1.02,1.12],2:[.85,1.1],1:[1]};
function hals(H,x){// x: {hals,haupt,hl,kl,tau} Bogenmaß; hl/kl seitlich, tau Drehung des Haupts um seine Länge
  const K=H.B,n=K.hals,rn=winkelVon(H,n[0],K.kopf),rk=K.nase?winkelVon(H,K.kopf,K.nase):rn,th=Math.PI/2+x.hals,W=HALSW[n.length]||[1];let vor=null;
  n.forEach((b,i)=>{const D=richt(rn.th+(th-rn.th)*W[i],rn.ph+(x.hl-rn.ph)*W[i],rn,(x.tau||0)*.55*(i+1)/n.length);stelle(H,b,D,vor);vor=D});
  stelle(H,K.kopf,richt(Math.PI/2+x.haupt,x.kl,rk,x.tau||0),vor)}
function ruecken(H,g,seit){const K=H.B,n=K.ruecken.length;K.ruecken.forEach((b,i)=>{const r=dreh(X,-g/n).multiply(dreh(Y,(seit||0)/n));stelle(H,b,r)});}

// ---------- Liegen ----------
const bodenFn=b=>typeof b==='function'?b:typeof b==='number'?()=>b:b&&typeof b.h==='function'?b.h:typeof heightAt==='function'?(x,z)=>heightAt(x,z):()=>0;
function lageVon(a,nummer,opt){const z=zufall(nummer),r=z();let i=opt&&opt.lage!=null?(typeof opt.lage==='string'?LAGEN.findIndex(l=>l.id===opt.lage):opt.lage):[0,1,2,3][Math.floor(r*4)];if(i<0)i=0;const L=LAGEN[i],s=z(),j=n=>(z()*2-1)*n*(L.ordentlich?.35:1);
  return {i,L,seite:L.seite||(s<.5?1:-1),j,z}}
// Berechnet die Lage. Ergebnis: Knochen sind gestellt; zurück kommt Ort und Drehung für tier.g
const EIN=.009;   // so tief drückt sich das Stück in den Boden (m)
// Als Schrittfolge geschrieben: beim Umfallen verteilt sich die Rechnung auf mehrere Bilder (kein Ruckeln beim Schuss)
function rechneLage(a,nummer,boden,opt){const it=rechneSchritte(a,nummer,boden,opt);let r;do r=it.next();while(!r.done);return r.value}
function* rechneSchritte(a,nummer,boden,opt){opt=opt||{};const H=geruest(a);if(!H)return null;const h=bodenFn(boden),W=lageVon(a,nummer,opt),{L,seite,j}=W,rg=Object.assign({},REGLER0,opt.regler),K=H.B,s=a.g.scale.x,M=MODELL[H.src];
  if(H.geweih.length===0||opt.geweihNeu)geweihPunkte(H);
  grund(H);const oS=seite>0?'L':'R',uS=seite>0?'R':'L';   // seite 1 = liegt auf der rechten Seite
  const run=seite>0?-1:1;   // Boden liegt im Körper-Raum auf dieser x-Seite
  ruecken(H,(L.ruecken*(H.src==='boar'?.6:1)+j(4)+rg.ruecken)*GR,j(3)*GR);
  const lw={};for(const [k,rr] of [['v','vorn'],['h','hinten']])for(const [n,S] of [['o',oS],['u',uS]]){const g=j(6),kn=j(6);lw[k+S]=L[k+n].map((w,i)=>(w+g+(i>1?kn:0)+rg[rr])*GR)}
  for(const k of ['v','h'])for(const S of ['L','R'])lauf(H,k,S,lw[k+S],[0,0]);
  const hb=kl(L.hals+j(7)+rg.hals,...M.hals)*GR,kb=kl(L.haupt+j(7)+rg.haupt,...M.haupt)*GR;
  hals(H,{hals:hb,haupt:kb,hl:0,kl:0,tau:0});basis(H);
  // Rumpf auflegen: Neigung des Bodens, dann Höhe und Längsneigung, bis Schulter und Keule aufliegen
  const p0=opt.ort||(a.haltung&&a.haltung.art==='liegen'&&a.haltung.ort)||a.g.position,ry=opt.ry!=null?opt.ry:a.haltung&&a.haltung.ry!=null?a.haltung.ry:a.g.rotation.y,len=.55*s*(H.src==='fox'?.4:1),c=Math.cos(ry),sn=Math.sin(ry);
  const hz=(h(p0.x+sn*len,p0.z+c*len)-h(p0.x-sn*len,p0.z-c*len))/(2*len),hx=(h(p0.x+c*len,p0.z-sn*len)-h(p0.x-c*len,p0.z+sn*len))/(2*len);
  const vz=V(0,hz,1).normalize(),vx=V(1,hx,0),vy=vz.clone().cross(vx).normalize();vx.crossVectors(vy,vz).normalize();
  const QE=dreh(Y,ry).multiply(Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(vx,vy,vz)));   // Ebene des Hangs mit Blickrichtung
  const rolle=dreh(Z,seite*(L.roll+j(3))*GR),mitte=H.R.get(K.brust).o.clone().add(H.R.get(K.becken).o).multiplyScalar(.5);
  let nick=0,py=0;const QB=Q(),P=V(0,0,0),t=V(0,0,0);
  const setz=()=>{QB.copy(QE).multiply(dreh(X,nick)).multiply(rolle);t.copy(mitte).multiplyScalar(s).applyQuaternion(QB);P.set(p0.x-t.x,py,p0.z-t.z)};
  const hoehe=x=>{ort(x,t).multiplyScalar(s).applyQuaternion(QB).add(P);return t.y-h(t.x,t.z)};
  const tief=L=>{let m=1e9;for(const x of L){const q=hoehe(x);if(q<m)m=q}return m};
  const vorn=['t1','vL1','vR1'].flatMap(g=>H.G[g]||[]),hin=['t0','hL1','hR1'].flatMap(g=>H.G[g]||[]),lang=(H.R.get(K.brust).o.z-H.R.get(K.becken).o.z)*s*1.15;
  const legen=()=>{for(let i=0;i<7;i++){const a1=tief(vorn),a0=tief(hin),m=(a1+a0)/2;nick=kl(nick+(a1-a0)/lang*.8,-.35,.35);py-=m+EIN;setz()}
    py-=Math.min(tief(vorn),tief(hin))+EIN;setz()};setz();legen();
  // Läufe: erst der untere, dann der obere. Jeder sinkt aus Schulter und Hüfte, bis er auf dem Boden oder auf dem unteren Lauf aufliegt.
  const phi={},auf=[];   // auf = Laufstücke, auf denen der obere Lauf liegen kann: [Punkt, Punkt, Halbmesser]
  const senke=(f,G,lo,hi)=>{f(hi);if(tief(G)>=-EIN*.6)return hi;f(lo);if(tief(G)<-EIN*.6)return lo;for(let i=0;i<13;i++){const m=(lo+hi)/2;f(m);if(tief(G)>=-EIN*.6)lo=m;else hi=m}f(lo);return lo};   // lo = hoch, hi = tief
  // Abstand eines Hautpunkts nach unten: Boden oder Oberseite des unteren Laufs
  const frei=x=>{let d=hoehe(x);for(const [A,B,r] of auf){const bx=B.x-A.x,bz=B.z-A.z,u=kl(((t.x-A.x)*bx+(t.z-A.z)*bz)/(bx*bx+bz*bz||1),0,1),q=Math.hypot(A.x+bx*u-t.x,A.z+bz*u-t.z);if(q<r)d=Math.min(d,t.y-(A.y+(B.y-A.y)*u)-Math.sqrt(r*r-q*q))}return d};
  const welt=b=>V(0,0,0).setFromMatrixPosition(b.matrixWorld).multiplyScalar(s).applyQuaternion(QB).add(P);
  const GEW=[0,0,1,2.2,2.6],MAX=[46,17,15,13].map(g=>g*GR);
  const laeufe=function*(fein){for(const k of ['v','h']){auf.length=0;for(const S of [uS,oS]){const l=H.B[k][S],n=k+S,w=lw[n],wur=l[0]||l[1],T=[2,3,4].map(i=>{const G=H.G[n+i]||[],m=Math.max(1,Math.floor(G.length/(fein?(i===4?400:46):20)));return m>1?G.filter((q,j)=>j%m===0):G});
      // x = seitliche Winkel der vier Laufstücke (als Unterschied zum Stück davor) und Drehung im Gelenk oben und in der Mitte
      const st=x=>{const p1=x[0],p2=p1+x[1],p3=p2+x[2],p4=p3+x[3];lauf(H,k,S,[w[0]+x[4],w[1]+x[4]+x[5],w[2]+x[4]+x[5],w[3]+x[4]+x[5]],[run*p1,run*p2,run*p3,run*p4]);ast(wur)};
      const kosten=x=>{st(x);let e=0;T.forEach((G,i)=>{if(!G.length)return;let m=0,mi=1e9;for(const q of G){const d=frei(q);m+=d;if(d<mi)mi=d;if(d<-EIN)e+=(d+EIN)*(d+EIN)*3e4/G.length*8}e+=GEW[i+2]*(m/G.length*5+(mi>0?mi*mi*(i?900:160)+mi*6:0))});
        for(let i=0;i<4;i++){const u=Math.abs(x[i])-MAX[i];e+=x[i]*x[i]*(i?.7:.12)+(u>0?u*u*900:0)}return e+x[4]*x[4]*1.1+x[5]*x[5]*1.4};
      let best=null,bk=1e18;for(const s0 of phi[n]?[phi[n]]:[[.15,.05,0,0,0,0],[.4,.1,.05,0,0,0]]){let x=s0.slice(),c=kosten(x),sw=.2;for(let i=0;i<40&&sw>(fein?.004:.03);i++){let bes=false;for(let j=0;j<6;j++)for(const v of [1,-1]){const y=x.slice();y[j]+=v*sw;const q=kosten(y);if(q<c-1e-6){c=q;x=y;bes=true;break}}yield;if(!bes)sw*=.5}if(c<bk){bk=c;best=x}}
      phi[n]=best;st(best);
      if(S===uS)for(let i=1;i<=4;i++){if(!l[i+1])continue;const A=welt(l[i]),B=welt(l[i+1]),G=H.G[n+i]||[];if(!G.length)continue;   // Halbmesser aus der Haut
        const ab=[],d=B.clone().sub(A),L2=d.lengthSq()||1,c=V(0,0,0);for(const q of G){hoehe(q);const u=kl(c.copy(t).sub(A).dot(d)/L2,0,1);if(u>.02&&u<.98||i===4)ab.push(c.copy(A).addScaledVector(d,u).distanceTo(t))}ab.sort((a,b)=>a-b);if(ab.length){if(i===4)B.addScaledVector(d,.9);auf.push([A,B,ab[Math.floor(ab.length*.6)]])}}}}auf.length=0};
  yield* laeufe(false);legen();yield;yield* laeufe(false);legen();yield;yield* laeufe(true);   // die Läufe ziehen die Schulterhaut mit → mehrmals
  {const u=Math.min(tief(vorn),tief(hin));if(u<-.012){py-=u+.011;setz()}}
  // Hals und Haupt: so tief wie möglich, ohne einzudringen; das Geweih stützt. Kleine Suche über 5 Winkel.
  const KG=[...H.G.k||[]],NG=H.G.n||[],GG=H.G.g||[],OG=[...H.G.o0||[],...H.G.o1||[]],nw=K.hals[0];
  const kosten=x=>{hals(H,{hals:hb+x[0],haupt:kb+x[1],hl:run*x[2],kl:run*x[3],tau:run*x[4]});ast(nw);let e=0,m=0,mi=1e9;
    for(const q of KG){const d=hoehe(q);m+=d;if(d<mi)mi=d;if(d<-EIN)e+=(d+EIN)*(d+EIN)*4e4}e+=m/KG.length*6;
    m=0;for(const q of NG){const d=hoehe(q);m+=d;if(d<-EIN)e+=(d+EIN)*(d+EIN)*4e4}if(NG.length)e+=m/NG.length*3;
    let gi=1e9;for(const q of GG){const d=hoehe(q);if(d<gi)gi=d;if(d<-EIN)e+=(d+EIN)*(d+EIN)*4e4}
    for(const q of OG){const d=hoehe(q);if(d<-.03)e+=(d+.03)*(d+.03)*2e3}
    if(mi>0)e+=mi*mi*3e3;   // Haupt soll aufliegen
    const wn=a.kk==='hirsch'||a.kk==='damhirsch'?.5:1;
    return e+x[0]*x[0]*3+x[1]*x[1]*2*wn+x[2]*x[2]*.6+(x[3]-x[2])*(x[3]-x[2])*1.2+x[4]*x[4]*.35*wn+(Math.abs(x[2])>.75?50*(Math.abs(x[2])-.75):0)+(Math.abs(x[3]-x[2])>.7?50*(Math.abs(x[3]-x[2])-.7):0)};
  let best=null,bk=1e18;const grossG=GG.length&&H.src==='deer',starts=grossG?[[0,0,.2,.2,0],[0,0,.1,0,.8],[0,0,.1,0,-.8],[0,.2,0,-.2,1.3],[0,.2,0,-.2,-1.3]]:[[0,0,.2,.25,0]];
  for(const st of starts){let x=st.slice(),k=kosten(x),sw=.24;for(let n=0;n<(grossG?26:22)&&sw>.004;n++){let bes=false;for(let i=0;i<5;i++)for(const v of [1,-1]){const y=x.slice();y[i]+=v*sw;const q=kosten(y);if(q<k-1e-6){k=q;x=y;bes=true;break}yield}if(!bes)sw*=.5}if(k<bk){bk=k;best=x}}
  kosten(best);
  // Lauscher: der untere legt sich an, der obere hängt locker
  K.ohr.forEach((o,i)=>{if(!o)return;const G=H.G['o'+i]||[],zu=(i===0?-1:1);let w=(i===0?-1:1)*(8+j(8))*GR;for(let n=0;n<9;n++){stelle(H,o,dreh(Z,w).multiply(dreh(Y,zu*.25)));ast(o);if(!G.length||tief(G)>-.012)break;w-=zu*-1*.0;w+=(i===0?1:-1)*.16}});
  // Wedel/Pürzel/Lunte: liegt auf
  if(K.wedel.length){const w0=K.wedel[0],Gw=H.G.w||[],rw=winkelVon(H,w0,K.wedel[K.wedel.length-1]),lf=H.src==='fox'?-78:-38;const fw=q=>{let vor=null;K.wedel.forEach((b,i)=>{const D=richt((lf+j0*GR*0)*GR,run*q*(H.src==='fox'?1:Math.min(1,.5+i*.4)),i?{th:rw.th,ph:rw.ph}:rw);stelle(H,b,D,vor);vor=D});ast(w0)};const j0=0;if(Gw.length)senke(fw,Gw,-60*GR,60*GR)}
  return {H,P:P.clone(),QB:QB.clone(),ry,ort:{x:p0.x,z:p0.z},mitte,W,L,phi,lw,kopf:best}}

function weg(a){const T=a.haltung;if(T&&T.geraet&&T.geraet.parent)T.geraet.parent.remove(T.geraet);aktiv.delete(a)}
function merken(a,o){a.haltung=o;return o}
function liegen(a,nummer,boden,opt){wach(a);weg(a);const r=rechneLage(a,nummer,boden,opt);if(!r)return null;a.g.position.copy(r.P);a.g.quaternion.copy(r.QB);
  const T=merken(a,{art:'liegen',nummer,lage:r.L.id,name:r.L.name,seite:r.W.seite,ry:r.ry,ort:r.ort,werte:r});ruhe(a);return T}

// ---------- Umfallen: Läufe knicken ein, dann der Rumpf, zuletzt das Haupt ----------
const bild=H=>new Map(H.L.map(b=>[b,b.quaternion.clone()]));
const setzen=(H,m)=>{for(const [b,q] of m)b.quaternion.copy(q)};
function fallen(a,nummer,von,opt){opt=opt||{};if(!a.glb||!a.glb.root)return null;wach(a);weg(a);
  const vor=[];a.glb.root.traverse(o=>{if(o.isBone)vor.push([o,o.quaternion.clone(),o.position.clone()])});   // Haltung im Augenblick des Schusses
  const p0=a.g.position.clone(),q0=a.g.quaternion.clone(),ry=new THREE.Euler().setFromQuaternion(q0,'YXZ').y,neuR=!a._halt,H=geruest(a);if(!H)return null;const h=bodenFn(opt.boden),s=a.g.scale.x,K=H.B;
  const flucht=von==='flucht',v=opt.v!=null?opt.v:flucht?Math.max(3,a.v||6):0,z=zufall('f'+nummer),dauer=opt.dauer||(flucht?.78:.95)+z()*.16,weit=Math.min(2.4,v*.24);
  // Ziel: seitlich neben den Tritten, bei Flucht ein Stück weiter vorn
  const W=lageVon(a,nummer,opt),seitl=.28*(H.R.get(K.brust).o.y)*s*-W.seite,c=Math.cos(ry),sn=Math.sin(ry);
  const ort={x:p0.x+sn*weit+c*seitl,z:p0.z+c*weit-sn*seitl,y:p0.y};
  // Endlage: Schrittfolge, rechnet in den ersten Bildern des Einknickens nebenher (halt = sofort, für Prüfungen)
  const it=rechneSchritte(a,nummer,opt.boden,Object.assign({},opt,{ort,ry}));let r=null,ende=null,kn=new Map(),halb=null;const mitte=H.R.get(K.brust).o.clone().add(H.R.get(K.becken).o).multiplyScalar(.5);
  const rechne=ms=>{if(r)return;const jetzt=new Map(H.L.map(b=>[b,[b.quaternion.clone(),b.position.clone()]]));if(halb)for(const [b,q] of halb){b.quaternion.copy(q[0]);b.position.copy(q[1])}basis(H);
    const t0=performance.now();let e;do e=it.next();while(!e.done&&performance.now()-t0<ms);
    if(e.done){r=e.value;ende=bild(H);mE.y=m0.clone().applyQuaternion(r.QB).y+r.P.y;T.werte=r}else halb=new Map(H.L.map(b=>[b,[b.quaternion.clone(),b.position.clone()]]));
    for(const [b,q] of jetzt){b.quaternion.copy(q[0]);b.position.copy(q[1])}};
  // Zwischenbild: eingeknickt, Hals noch oben
  grund(H);const kw={v:[-52,52,-70,-118],h:[56,-84,48,-6]},js=[z()*14-7,z()*14-7];
  for(const k of ['v','h'])['L','R'].forEach((S,i)=>lauf(H,k,S,kw[k].map(w=>(w+(i?js[0]:js[1]))*GR),[0,0]));hals(H,{hals:kl(H.src==='boar'?-4:24,...MODELL[H.src].hals)*GR,haupt:kl(-8,...MODELL[H.src].haupt)*GR,hl:0,kl:0,tau:0});
  for(const [b,q] of bild(H))kn.set(b,q);
  const start=new Map(vor.map(x=>[x[0],x[1]])),ps=new Map(vor.map(x=>[x[0],x[2]]));setzen(H,start);
  // Zeitfenster je Knochengruppe [einknicken von,bis, hinlegen von,bis]
  const F={v:[0,.36,.42,.86],h:[.08,.46,.46,.9],r:[.1,.4,.34,.82],n:[.12,.5,.46,1]},gr=new Map();
  for(const b of H.L){let t='r';for(let p=b;p&&p.isBone;p=p.parent){if(K.hals.includes(p)||p===K.kopf){t='n';break}if(K.v.L.includes(p)||K.v.R.includes(p)){t='v';break}if(K.h.L.includes(p)||K.h.R.includes(p)){t='h';break}}gr.set(b,t)}
  const beruehrt=['t0','t1','vL1','vR1','vL2','vR2','vL3','vR3','vL4','vR4','hL1','hR1','hL2','hR2','hL3','hR3','hL4','hR4'].flatMap(g=>(H.G[g]||[]).filter((x,i)=>g[0]!=='t'||i%2===0)),kopfP=[...H.G.k||[],...H.G.g||[]];
  const bV=beruehrt.filter(x=>x.g==='t1'||x.g[0]==='v'),bH=beruehrt.filter(x=>x.g==='t0'||x.g[0]==='h'),lang=(H.R.get(K.brust).o.z-H.R.get(K.becken).o.z)*s*1.15,quer=V(Math.cos(ry),0,-Math.sin(ry));
  const t3=V(0,0,0),m0=mitte.clone().multiplyScalar(s),mS=m0.clone().applyQuaternion(q0).add(p0),mE=V(ort.x,0,ort.z);
  const QA=Q(),PA=V(0,0,0),tief=L=>{let m=1e9;for(const x of L){ort2(x);const d=t3.y-h(t3.x,t3.z);if(d<m)m=d}return m},ort2=x=>ort3(x,t3).multiplyScalar(s).applyQuaternion(QA).add(PA);
  const ort3=(x,o)=>{o.set(0,0,0);for(const e of x.e){_t.copy(e.l).applyMatrix4(e.b.matrixWorld);o.addScaledVector(_t,e.w)}return o};
  let t=0,luft0=null;const T=merken(a,{art:'fallen',nummer,lage:W.L.id,name:W.L.name,seite:W.seite,ry,ort:{x:ort.x,z:ort.z},dauer,werte:null});
  const bildBei=u=>{for(const b of H.L){const f=F[gr.get(b)],q=b.quaternion;q.copy(start.get(b)).slerp(kn.get(b),weich(f[0],f[1],u));if(ende)q.slerp(ende.get(b),weich(f[2],f[3],u));const pr=H.R.get(b).p,p1=ps.get(b);if(p1&&u<.3)b.position.lerpVectors(p1,pr,weich(0,.3,u));else b.position.copy(pr)}
    const x=kl((u-.24)/.56,0,1),er=1-Math.cos(x*Math.PI/2),eg=x<1?er*.9+.1*x*x*(3-2*x):1;QA.copy(q0);if(r)QA.slerp(r.QB,eg);
    const g=flucht?1-Math.pow(1-kl(u/.8,0,1),1.7):weich(.22,.8,u);
    a.g.matrixWorld.identity();a.glb.root.updateMatrixWorld(true);
    const QG=QA.clone(),ort1=()=>{PA.copy(m0).applyQuaternion(QA).negate();PA.x+=mS.x+(mE.x-mS.x)*g;PA.z+=mS.z+(mE.z-mS.z)*g;PA.y=p0.y},an=weich(.02,.25,u)*(1-weich(.72,.93,u));ort1();
    // vorn und hinten sinken getrennt: knicken die Vorderläufe zuerst ein, neigt sich der Rumpf nach vorn
    let nick=0;for(let i=0;i<3&&an>0;i++){nick=kl(nick+(tief(bV)-tief(bH))/lang*.8,-.5,.5);QA.copy(QG).premultiply(dreh(quer,nick*an));ort1()}
    const d=Math.min(tief(bV),tief(bH))+EIN;if(luft0===null)luft0=Math.max(-.05,d);PA.y-=d-luft0*(1-weich(0,.3,u));
    if(r)PA.y+=(r.P.y-PA.y)*weich(.84,.97,u);
    // Haupt mit Geweih und Wedel/Lunte nicht in den Boden: am Ansatz ein wenig anheben
    if(u<1)for(const [n,ziel,P1,mal] of [[K.hals[0],K.kopf,kopfP,5],[K.wedel[0],K.wedel[K.wedel.length-1],H.G.w||[],4]]){if(!n||!P1.length)continue;for(let i=0;i<mal;i++){const e=tief(P1);if(e>-EIN*1.4)break;const w=V(0,0,0).setFromMatrixPosition(n.matrixWorld),k=V(0,0,0).setFromMatrixPosition(ziel.matrixWorld).sub(w),l=Math.max(.05,k.length()*1.5),auf=V(0,1,0).applyQuaternion(QA.clone().invert()),ax=k.clone().cross(auf).normalize();
      const pq=Q();let p=n.parent;while(p&&p!==a.g){pq.premultiply(p.quaternion);p=p.parent}ax.applyQuaternion(pq.invert());n.quaternion.premultiply(dreh(ax,Math.min(.5,(-e-EIN)/(l*s))));n.updateMatrixWorld(true)}}
    a.g.position.copy(PA);a.g.quaternion.copy(QA);a._haltNeu=true;a.g.updateMatrixWorld(true)};
  const fertig=()=>{setzen(H,ende);for(const b of H.L)b.position.copy(H.R.get(b).p);a.g.position.copy(r.P);a.g.quaternion.copy(r.QB);T.art='liegen';ruhe(a);if(opt.fertig)opt.fertig(a)};
  T.bei=u=>{rechne(1e9);if(u>=1)fertig();else bildBei(u)};   // für Prüfungen: Bild bei Anteil u
  if(opt.halt)rechne(1e9);bildBei(0);let uhr=0;if(!opt.halt)aktiv.set(a,dt=>{uhr+=dt;rechne(uhr>.7?1e9:opt.ms||Math.max(5,dt*260));t+=dt;if(!r)t=Math.min(t,dauer*.235);if(t>=dauer){fertig();return false}bildBei(t/dauer);return true});return T}

// ---------- Ruhe: ein liegendes oder hängendes Stück kostet je Bild keine Rechenzeit ----------
// Skelett-Matrizen bleiben stehen, bis das Stück als Ganzes bewegt wird (Tragen, Fahrzeug): dann wird nur das Ganze verschoben.
const UMW=THREE.Object3D.prototype.updateMatrixWorld;
function ruhe(a){const g=a.g;wach(a);if(g.parent)g.parent.updateWorldMatrix(true,false);g.updateMatrixWorld(true);const sk=[];g.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton){o.skeleton.update();sk.push(o)}});
  for(const m of sk){m.updateMatrixWorld=function(f){UMW.call(this,f)};m.boneTransform=btRuhe;if(m.skeleton.update!==leer){m.skeleton.update=leer}}
  const letzte=g.matrixWorld.clone(),neu=new THREE.Matrix4();const kopf=a._halt&&a._halt.B.kopf,zahl=()=>g.children.length+(kopf?kopf.children.length*1e3:0);let kinder=zahl();   // Geweihe kommen im Spiel oft erst später dazu
  g.updateMatrixWorld=function(f){if(this.matrixAutoUpdate)this.updateMatrix();if(this.parent)neu.multiplyMatrices(this.parent.matrixWorld,this.matrix);else neu.copy(this.matrix);
    if(kinder===zahl()&&neu.equals(letzte)&&!a._haltNeu)return;letzte.copy(neu);kinder=zahl();a._haltNeu=false;UMW.call(this,true)};
  a._ruht=sk}
const leer=function(){};
// Hautpunkt aus den stehenden Skelett-Matrizen (wie der Grafikchip); die Fassung von three.js mischt sonst alten und neuen Ort
const _bp=V(0,0,0),_bq=V(0,0,0),_bm=new THREE.Matrix4();
function btRuhe(i,z){const g=this.geometry.attributes,bm=this.skeleton.boneMatrices;_bp.fromBufferAttribute(g.position,i).applyMatrix4(this.bindMatrix);z.set(0,0,0);for(const k of ['X','Y','Z','W']){const w=g.skinWeight['get'+k](i);if(w)z.addScaledVector(_bq.copy(_bp).applyMatrix4(_bm.fromArray(bm,g.skinIndex['get'+k](i)*16)),w)}return z.applyMatrix4(this.bindMatrixInverse)}
function wach(a){if(!a._ruht)return;delete a.g.updateMatrixWorld;for(const m of a._ruht){delete m.updateMatrixWorld;delete m.boneTransform;delete m.skeleton.update}a._ruht=null}

// Geweih erst nach dem Hinlegen dazugekommen: neu auflegen, damit es das Haupt stützt
function geweihNeu(a,boden){const T=a.haltung;if(T&&T.art==='liegen')return liegen(a,T.nummer,boden,{lage:T.lage,ort:T.ort,ry:T.ry,geweihNeu:true});if(a._halt)geweihPunkte(a._halt);return T||null}
const aktiv=new Map();
function tick(dt){for(const [a,f] of aktiv)if(f(dt)===false&&aktiv.get(a)===f)aktiv.delete(a);return aktiv.size}
return {liegen,fallen,geweihNeu,warm,LAGEN,HAENGEN,REGLER0,lageVon,keim,zufall,tick,ruhe,wach,aktiv,
  _:{V,Q,GR,kl,X,Y,Z,weich,dreh,geruest,grund,basis,ast,ort,lauf,hals,ruecken,stelle,richt,winkelVon,weg,merken,rechneLage,bodenFn,MODELL,geweihPunkte}};
})();
