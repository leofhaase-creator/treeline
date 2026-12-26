'use strict';
// ===================== Jagdlodge: Präparate aufstellen – NUR im Testordner bei test/?revier=1 =====================
// Einrichten mit Podesten, Gruppen, Racks und Wandplätzen (vom fertigen Testmodell übernommen, material/jagdlodge/praeparate.js). Eigene Stücke kommen über L.stuecke() (alle Modi), Schädel mit Geweih sind die echte Trophäe aus dem Spiel (L.echt).
// Wird von revier_lodge.js gestartet: REVIER.PRAEP(L) → {start, oeffne, uebersicht, schliesse, …}. Kein eigener globaler Name.
// Zustand: AUF[platz] = {form,auf,reihen,items:[{id,art,pose,mir,x,z,r}]} · Formen: Podest/Sockel = einzel | gruppe | gestell (Rack) · Wand = einzel | rack. Jedes Stück steht nur einmal im Haus.
// Alle Lagen sind Haus-Koordinaten (L.sc = Gruppe des Hauses); Kamera und Strahlen werden umgerechnet.
REVIER.PRAEP=L=>{
const {sc,cam,ren,meta,U}=L,$=id=>document.getElementById(id==='pan'?'lgPan':id==='ladt'?'lgLadt':id),el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),kopie=o=>JSON.parse(JSON.stringify(o));
let J=null;                                    // stuecke.json: Modelle, Haltungen, Maße
// ---------- Eigene Stücke ----------
const ART={rot:'Rotwild',dam:'Damwild',reh:'Rehwild',sau:'Schwarzwild',fuchs:'Fuchs'};
let STUECKE=[],ST={};const bestand=()=>{STUECKE=L.stuecke(AUF);ST=Object.fromEntries(STUECKE.map(s=>[s.id,s]))};const mod=s=>J.modelle[s.m],MED={gold:'Gold',silber:'Silber',bronze:'Bronze',diamant:'Diamant'};
const cic=s=>s.p==null?null:s.p,medal=s=>MED[s.med]?s.med:null;
const HALT={stehend:'Stehend',sichernd:'Sichernd',aesend:'Äsend',ziehend:'Ziehend',ruhend:'Ruhend',roehrend:'Röhrend',h_gerade:'Geradeaus',h_seite:'Zur Seite',h_roehrend:'Röhrend'};
const haltName=(s,h)=>mod(s).art==='sau'?({aesend:'Brechend',roehrend:'Drohend',h_roehrend:'Drohend'}[h]||HALT[h]):mod(s).art==='fuchs'?({aesend:'Mausend',ziehend:'Schnürend'}[h]||HALT[h]):HALT[h];
const PNAME={ganz:'Ganzes Stück',haupt:'Kopf-Schulter',schaedel:'Schädel'};
// Haltungen, die es für ein Präparat gibt (Geweih darf nicht in der Wand stecken)
const posen=(s,a)=>a==='schaedel'?['schaedel']:Object.keys(mod(s).box).filter(h=>a==='ganz'?h[0]!=='h'&&h!=='schaedel':/^h_/.test(h)&&mod(s).box[h][0][2]>-.03);
const arten=(s,wand)=>wand?['haupt','schaedel'].filter(a=>a==='schaedel'?mod(s).box.schaedel:posen(s,a).length):['ganz'];

// ---------- Plätze ----------
const PL=[];const FRONT=[[-.8,1],[-.55,-1],[.55,-1],[0,1],[.5,-1],[0,-1],[-1,-.35],[-1,.25],[-1,1],[1,1]];
const RAUM=[['Große Halle',-7,7,-5.5,5.5],['Kaminzimmer',-15,-7.38,-4,3.6],['Rehzimmer',7.38,14.4,.09,4.6],['Raritätenkabinett',7.38,14.4,-4.4,-.09]];
const GLAS=[];   // Fenster als Kästen (damit ein Rack nie vor einem Fenster hängt)
function plaetze(){let pi=0;const zahl={};
 for(const o of L.netze())if(o.name==='glas'){const p=o.geometry.attributes.position,ix=o.geometry.index.array;const n=p.count,gr=new Map(),par=Int32Array.from({length:n},(_,i)=>i),fi=i=>{while(par[i]!==i)i=par[i];return i};for(let t=0;t<ix.length;t+=3){par[fi(ix[t])]=fi(ix[t+1]);par[fi(ix[t+1])]=fi(ix[t+2])}for(let i=0;i<n;i++){const r=fi(i);let b=gr.get(r);if(!b)gr.set(r,b=new THREE.Box3());b.expandByPoint(new THREE.Vector3().fromBufferAttribute(p,i))}GLAS.push(...gr.values())}
 meta.PLAETZE.forEach((p,i)=>{const o={id:'p'+i,i,x:p.x,y:p.y,z:p.z,typ:p.typ,wand:p.typ==='schild',s:p.s,w:p.w,d:p.d,wunsch:p.art};
  const rx=p.n?p.x+p.n[0]*.3:p.x,rz=p.n?p.z+p.n[2]*.3:p.z;o.raum=RAUM.find(r=>rx>=r[1]&&rx<=r[2]&&rz>=r[3]&&rz<=r[4])||RAUM[0];o.gal=p.y>3.9&&p.z<-2.8&&o.raum===RAUM[0];o.rn=o.gal?'Galerie':o.raum[0];
  if(o.wand)o.n=[p.n[0],p.n[2]];else{const f=FRONT[pi++]||[0,1],l=Math.hypot(...f);o.f=[f[0]/l,f[1]/l]}
  const art=o.wand?(/Ehren|Glanz/.test(p.art)?'Ehrenplatz':'Wandplatz'):p.typ==='sockel'?'Sockel':p.w>3?'Großes Podest':'Podest',k=o.rn+art;zahl[k]=(zahl[k]||0)+1;o.nr=zahl[k];o.art=art;PL.push(o)});
 for(const o of PL){o.name=o.art+(zahl[o.rn+o.art]>1?' '+o.nr:'');if(o.wand)o.breite=freieBreite(o)}}
// Wie breit darf ein Rack hier sein? Bis zur Mitte zum Nachbarplatz, bis zur Ecke, nie über ein Fenster
function freieBreite(o){const ax=o.n[0]?'z':'x',u=o[ax],r=o.raum,halle=r===RAUM[0]&&ax==='z',lo=ax==='x'?r[1]:halle&&u>-2.8?-2.62:r[3],hi=ax==='x'?r[2]:halle&&u<-2.8?-2.95:r[4];let h=Math.min(u-lo,hi-u)-.12;
 for(const q of PL)if(q!==o&&q.wand&&q.n[0]===o.n[0]&&q.n[1]===o.n[1]&&Math.abs(q[ax==='x'?'z':'x']-o[ax==='x'?'z':'x'])<.3&&Math.abs(q.y-o.y)<.95&&Math.abs(q[ax]-u)>.1)h=Math.min(h,Math.abs(q[ax]-u)/2-.03);
 for(const g of GLAS){const c=ax==='x'?[g.min.z,g.max.z,o.z]:[g.min.x,g.max.x,o.x];if(c[2]<c[0]-.6||c[2]>c[1]+.6||g.max.y<o.y-.5||g.min.y>o.y+.5)continue;const a=g.min[ax]-.12,b=g.max[ax]+.12;if(a>u)h=Math.min(h,a-u);else if(b<u)h=Math.min(h,u-b);else h=Math.min(h,.4)}
 for(const f of meta.PFOSTEN||[])if(ax==='z'&&Math.abs(f[0]-o.x)<.3)h=Math.min(h,Math.abs(f[1]-u)-f[2]-.04);   // nie in einen Wandpfosten
 if(Math.abs(o.x)<.1&&o.z<-4)h=Math.min(h,.95);return Math.max(.4,h*2)}
const P=id=>PL.find(p=>p.id===id);
const masse=o=>o.wand?'Bis '+o.breite.toFixed(1).replace('.',',')+' m breit':o.typ==='sockel'?'Rund, '+(o.w).toFixed(1).replace('.',',')+' m':o.w.toFixed(1).replace('.',',')+' × '+o.d.toFixed(1).replace('.',',')+' m';

// ---------- Aufstellung (Zustand) ----------
let AUF={},ZUR=[];const sichern=()=>L.sichern(AUF);
const laden=()=>{AUF={};const a=L.lesen();if(a&&typeof a==='object')for(const k in a)if(P(k)&&a[k]&&Array.isArray(a[k].items)){const q=kopie(a[k]);q.items=q.items.filter(i=>ST[i.id]&&mod(ST[i.id])&&(i.art==='schaedel'?mod(ST[i.id]).box.schaedel:mod(ST[i.id]).box[i.pose]));if(q.items.length)AUF[k]=q}};
const merke=()=>{ZUR.push(JSON.stringify(AUF));if(ZUR.length>40)ZUR.shift()};
const wo=id=>{for(const k in AUF)if(AUF[k].items.some(i=>i.id===id))return k;return null};
const frei=s=>!wo(s.id);
function nimmWeg(id){const k=wo(id);if(!k)return;AUF[k].items=AUF[k].items.filter(i=>i.id!==id);if(!AUF[k].items.length)delete AUF[k];else ordne(P(k),AUF[k]);baue(k)}

// ---------- Anordnen: Stellprobe auf dem Podest ----------
// Jedes ganze Stück belegt den Streifen seiner Läufe (vorn bis hinten, halbe Breite). Häupter und Träger dürfen über den Rand ragen.
const fuss=(it)=>{const s=ST[it.id],f=mod(s).fuss[it.pose];return{a:f[0]*s.s,b:f[1]*s.s,r:f[2]*s.s*.8+.05,c:(f[0]+f[1])/2*s.s,h:(f[1]-f[0])/2*s.s}};
const enden=it=>{const f=fuss(it),q=Math.max(.02,f.h-f.r*.4),S=Math.sin(it.r)*q,C=Math.cos(it.r)*q;return[[it.x-S,it.z-C],[it.x+S,it.z+C],f.r]};
function naechst(a,b){// kürzeste Strecke zwischen zwei Streifen
 let best=[9,0,0];const pt=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],pr=(p,q,x)=>{const d=[q[0]-p[0],q[1]-p[1]],l=d[0]*d[0]+d[1]*d[1]||1e-9;return clamp(((x[0]-p[0])*d[0]+(x[1]-p[1])*d[1])/l,0,1)};
 const nimm=(u,v)=>{const dx=v[0]-u[0],dz=v[1]-u[1],l=Math.hypot(dx,dz);if(l<best[0])best=[l,dx,dz]};
 for(const e of[a[0],a[1]])nimm(e,pt(b[0],b[1],pr(b[0],b[1],e)));for(const e of[b[0],b[1]])nimm(pt(a[0],a[1],pr(a[0],a[1],e)),e);
 const c=(o,p,q)=>(p[0]-o[0])*(q[1]-o[1])-(p[1]-o[1])*(q[0]-o[0]);if(c(a[0],a[1],b[0])*c(a[0],a[1],b[1])<0&&c(b[0],b[1],a[0])*c(b[0],b[1],a[1])<0)best=[0,b[0][0]+b[1][0]-a[0][0]-a[1][0],b[0][1]+b[1][1]-a[0][1]-a[1][1]];return best}
const flaeche=o=>o.typ==='sockel'?[(o.w/2-.1)*.8,(o.d/2-.1)*.8]:[o.w/2-.1,o.d/2-.1];
function randhalten(o,it){const[W,D]=flaeche(o);let f=0;for(let k=0;k<2;k++){for(const e of enden(it).slice(0,2)){const dx=clamp(e[0],-W,W)-e[0],dz=clamp(e[1],-D,D)-e[1];it.x+=dx;it.z+=dz}}for(const e of enden(it).slice(0,2))f=Math.max(f,Math.abs(clamp(e[0],-W,W)-e[0]),Math.abs(clamp(e[1],-D,D)-e[1]));return f}
function fehler(o,I){let f=0;for(const it of I){const[W,D]=flaeche(o);for(const e of enden(it).slice(0,2))f=Math.max(f,Math.abs(e[0])-W,Math.abs(e[1])-D)}for(let i=0;i<I.length;i++)for(let j=0;j<i;j++){const a=enden(I[i]),b=enden(I[j]);f=Math.max(f,a[2]+b[2]-naechst(a,b)[0])}return f}
function entzerre(o,I,n=90,fest=-1){for(let q=0;q<n;q++){let m=0;for(let i=0;i<I.length;i++)for(let j=0;j<i;j++){const a=enden(I[i]),b=enden(I[j]),[l,dx,dz]=naechst(a,b),t=a[2]+b[2]-l;if(t<=0)continue;m=Math.max(m,t);const k=Math.hypot(dx,dz)||1,w=t*.55,ex=dx/k||.7,ez=dz/k||.7,wi=i===fest?0:j===fest?1:.5;I[i].x-=ex*w*wi;I[i].z-=ez*w*wi;I[j].x+=ex*w*(1-wi);I[j].z+=ez*w*(1-wi)}for(const it of I)randhalten(o,it);if(m<.005)break}return fehler(o,I)}
// Aufstellungen: Winkel zur Blickseite + Startlage; danach rückt die Stellprobe die Stücke zurecht
const WIN={reihe:[[.3],[1.25],[-1.25]],versetzt:[[1.25,-1.25],[1.0,-1.35],[.7,-.7]],rudel:[[1.15,-.95,.45,-.5,1.5,-1.4],[-1.15,.95,-.45,.5,-1.5],[1.35,.5,-1.2,-.4,.9]]};
function stelle(o,A){const I=A.items,n=I.length,phi=Math.atan2(o.f[0],o.f[1]),[W,D]=flaeche(o),sicht=T=>{let q=0;for(let a=0;a<T.length;a++)for(let b=0;b<T.length;b++){const g=fuss(T[a]).h-fuss(T[b]).h;if(g<=.02)continue;const dx=T[b].x-T[a].x,dz=T[b].z-T[a].z,t=dx*F[0]+dz*F[1],l=Math.abs(dx*R[0]+dz*R[1]);if(t<.15&&l<.75)q+=.035}for(const a of T){const K=mod(ST[a.id]).box[a.pose][1][2]*ST[a.id].s-fuss(a).c,hx=a.x+Math.sin(a.r)*K,hz=a.z+Math.cos(a.r)*K;for(const b of T)if(b!==a){const e=enden(b);for(const m of[e[0],e[1],[b.x,b.z]]){const dx=m[0]-hx,dz=m[1]-hz,t=dx*F[0]+dz*F[1];if(t>.1&&Math.abs(dx*R[0]+dz*R[1])<e[2]+.16){q+=.05;break}}}}return q},R=[Math.cos(phi),-Math.sin(phi)],F=[Math.sin(phi),Math.cos(phi)];
 const ord=I.map((_,i)=>i).sort((a,b)=>fuss(I[b]).h-fuss(I[a]).h);let best=null;let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647-.5};
 const ws=n===1?[[1.3],[-1.3],[.95],[.6],[.2],[1.5708]]:WIN[A.auf||'rudel'];
 ws.forEach((w,wi)=>{for(let v=0;v<(n===1?1:12);v++){const T=I.map(i=>({...i}));ord.forEach((k,j)=>{const it=T[k],u=n===1?0:A.auf==='reihe'?(k-(n-1)/2)/n*2:(j===0?0:((j%2?1:-1)*(.35+.3*Math.floor((j+1)/2)))),t=n===1?0:A.auf==='reihe'?0:j===0?-.55:A.auf==='versetzt'?(j%2?.5:-.2):.45-.35*(j%3===2);
   it.r=phi+w[(A.auf==='reihe'?k:j)%w.length];const lat=u+(v?rnd()*.5:0),tie=t+(v?rnd()*.6:0);it.x=(R[0]*lat*W+F[0]*tie*W);it.z=(R[1]*lat*D+F[1]*tie*D)});
   const e=entzerre(o,T),f=(e>.045?1+e:0)+sicht(T)+wi*.004+Math.max(0,e)*.2;if(!best||f<best.f-.002)best={f,e,T}}});
 best.T.forEach((t,i)=>Object.assign(I[i],{x:t.x,z:t.z,r:t.r}));return best.e<.045}
// Racks: Breite je Stück, Reihen. Geweihe dürfen sich leicht überlappen, wie an einer echten Wand
// Kopf-Schulter: eigenes Eichenschild, so groß wie Wildart und Stück (K.brett aus lodge/bau/praep_haupt.py). Die Ansatzfläche liegt um den Ursprung, etwas über der Brettmitte, darunter das Messingschild.
const brettS=it=>{const s=ST[it.id];return J.koerper[mod(s).k].brett*s.s};
const kasten=it=>{const s=ST[it.id],E=it.art==='schaedel'&&L.echt(s);if(E)return E;const b=mod(s).box[it.art==='schaedel'?'schaedel':it.pose],m=it.mir?-1:1,x0=b[0][0]*s.s,x1=b[1][0]*s.s;const K={l:-(m>0?x0:-x1),r:m>0?x1:-x0,u:-b[0][1]*s.s,o:b[1][1]*s.s,t:b[1][2]*s.s};
 if(it.art==='haupt'){const S=brettS(it);K.l=Math.max(K.l,S*.5);K.r=Math.max(K.r,S*.5);K.u=Math.max(K.u,S*.555);K.o=Math.max(K.o,S*.475)}return K};
const brettH=it=>{const s=ST[it.id],E=it.art==='schaedel'&&L.echt(s);if(E)return E.bh;if(it.art==='haupt')return brettS(it)*1.03;if(it.art!=='schaedel')return .5*s.s;const t=J.schaedel[mod(s).s].teile.find(t=>t.brett);return t.ex[1]*s.s};
const mitteY=it=>{const s=ST[it.id];if(it.art==='haupt')return-.025*brettS(it);if(it.art!=='schaedel')return 0;const E=L.echt(s);if(E)return E.m;const t=J.schaedel[mod(s).s].teile.find(t=>t.brett);return(t.lo[1]+t.ex[1]/2)*s.s};
function reihe(I){let x=0,u=[];I.forEach((it,i)=>{const k=kasten(it);if(i){const p=kasten(I[i-1]);x+=(p.r+k.l)*.84+.05}u.push(x)});const a=I.length?kasten(I[0]).l:0,b=I.length?kasten(I[I.length-1]).r:0,B=x+a+b;return{u:u.map(q=>q+a-B/2),B}}
function rackplan(o,A){const I=A.items,n=I.length,max=o.wand?o.breite:Math.abs(o.f[1])>=Math.abs(o.f[0])?o.w-.25:o.d-.25,rn=o.wand?1:clamp(A.reihen||1,1,2);const R=[];if(rn===2){const m=Math.ceil(n/2);R.push(I.slice(0,m),I.slice(m))}else R.push(I);
 const rows=R.filter(r=>r.length).map(r=>{const q=reihe(r),K=r.map(it=>{const k=kasten(it),m=mitteY(it);return{o:k.o-m,u:Math.max(k.u+m,brettH(it)/2)}});return{I:r,...q,ob:Math.max(...K.map(k=>k.o)),un:Math.max(...K.map(k=>k.u)),bh:Math.max(...r.map(brettH))}});
 const B=Math.max(...rows.map(r=>r.B),.3),H=rows.reduce((s,r)=>s+r.ob+r.un+.04,.1);return{rows,B,H,max,ok:B<=max+.02&&(o.wand||H<(o.gal?2.2:2.45))}}
const istRack=A=>A.form==='rack'||A.form==='gestell';
function ordne(o,A){if(!A.items.length)return true;if(istRack(A)){let r=rackplan(o,A);if(!r.ok&&!o.wand&&(A.reihen||1)===1&&A.items.length>1){A.reihen=2;r=rackplan(o,A);if(!r.ok)A.reihen=1}return r.ok}if(o.wand)return true;return stelle(o,A)}
function neuesStueck(o,A,s,wunsch){const w=o.wand||istRack(A),a=arten(s,w);if(!a.length)return null;const art=wunsch&&a.includes(wunsch)?wunsch:w&&(istRack(A)&&a.includes('schaedel'))?'schaedel':a[0],p=posen(s,art);return{id:s.id,art,pose:p.includes('sichernd')&&A.items.length%2===0?'sichernd':p[0],mir:0,x:0,z:0,r:0}}
// Passt das Stück hier dazu? null = ja, sonst der Grund in Worten
function stoesst(o,A){if(!o.wand||!A.items.length)return false;const ax=o.n[0]?'z':'x',hi=A=>Math.max(...A.items.map(i=>kasten(i).o-mitteY(i))),lo=A=>Math.max(...A.items.map(i=>Math.max(kasten(i).u+mitteY(i),brettH(i)/2)));for(const q of PL){const B=AUF[q.id];if(q===o||!q.wand||!B||q.n[0]!==o.n[0]||q.n[1]!==o.n[1]||Math.abs(q[ax]-o[ax])>.6||q.raum!==o.raum||Math.abs(q[ax==='x'?'z':'x']-o[ax==='x'?'z':'x'])>.5)continue;const d=q.y-o.y;if(d>0?hi(A)+lo(B)>d+.08:hi(B)+lo(A)>-d+.08)return true}return false}
const zuHoch=(o,A)=>!!o.decke&&A.items.some(q=>o.y+kasten(q).o-mitteY(q)>o.decke);   // unter der Galerie
const PC=new Map();function grund(o,A,s,ersetzt){const I=A.items.filter((_,i)=>i!==ersetzt&&_.id!==s.id),k=o.id+A.form+(A.reihen||1)+(A.auf||'')+I.map(i=>i.id+i.pose+i.art).join()+'|'+s.id;if(PC.has(k))return PC.get(k);
 const T=kopie({...A,items:I}),it=neuesStueck(o,T,s);let g=null;if(!it)g='nur als ganzes Stück';else{if(A.form==='einzel')T.items=[];T.items.push(it);if(T.items.length>12)g='Platz ist voll';else if(zuHoch(o,T))g='zu hoch, darüber ist der Boden der Galerie';else if(stoesst(o,T))g='stößt an das Stück darüber oder darunter';else if(!ordne(o,T))g=I.length&&A.form!=='einzel'?'kein Platz mehr daneben':'zu groß für diesen Platz'}PC.set(k,g);return g}

// ---------- Kombinationen ----------
const M=(...m)=>s=>m.includes(s.m),best=(f,n=1)=>STUECKE.filter(f).sort((a,b)=>(cic(b)||0)-(cic(a)||0)||b.kg-a.kg).slice(0,n);
const KOMBI=[
 {n:'Brunftrudel',t:'Röhrender Hirsch mit Kahlwild',w:0,z:[['rot','roehrend'],['alttier','sichernd'],['alttier','aesend']]},
 {n:'Rotwild-Familie',t:'Zwei Alttiere und Kalb',w:0,z:[['alttier','sichernd'],['alttier','aesend'],['kalb','stehend']]},
 {n:'Alttier mit Kalb',t:'Zwei Stücke, ruhig',w:0,z:[['alttier','aesend'],['kalb','stehend']]},
 {n:'Damwild-Brunft',t:'Schaufler mit Tieren',w:0,z:[['dam','roehrend'],['damtier','sichernd'],['damtier','aesend']]},
 {n:'Rotte',t:'Bache führt Frischlinge',w:0,z:[['bache','sichernd'],['frischling','aesend'],['frischling','ziehend'],['frischling','stehend']]},
 {n:'Keiler und Bache',t:'Der Keiler droht',w:0,z:[['keiler','roehrend'],['bache','aesend']]},
 {n:'Sprung Rehe',t:'Bock, Ricke und ruhendes Kitz',w:0,z:[['reh','sichernd'],['ricke','aesend'],['kitz','ruhend']]},
 {n:'Ricke mit Kitz',t:'Kleine Gruppe',w:0,z:[['ricke','sichernd'],['kitz','stehend']]},
 {n:'Fuchspaar',t:'Rüde und Fähe',w:0,z:[['fuchs','aesend'],['fuchs','sichernd']]},
 {n:'Die stärksten Hirsche',t:'Rothirsche nach Punkten',w:1,r:s=>mod(s).art==='rot',max:4},
 {n:'Vom Sechser zum Kapitalen',t:'Rothirsche, schwach nach stark',w:1,r:s=>mod(s).art==='rot',max:6,auf:1},
 {n:'Schaufler-Reihe',t:'Damhirsche nach Stärke',w:1,r:s=>mod(s).art==='dam',max:3},
 {n:'Rehbock-Reihe',t:'Gehörne nach Stärke',w:1,r:s=>mod(s).art==='reh',max:5},
 {n:'Keilerwaffen',t:'Gewehre und Haderer',w:1,r:s=>s.m==='keiler',max:3},
 {n:'Bunte Strecke',t:'Das Beste jeder Wildart',w:1,bunt:1}];
const passtRolle=(s,r)=>r.length===3?s.m.startsWith(r)&&/\d$/.test(s.m):s.m===r;
function kombiBauen(o,K,eigene){const ok=s=>frei(s)||(eigene&&eigene.has(s.id));
 if(!K.w){if(o.wand)return null;const I=[],da=new Set();for(const[r,h]of K.z){const s=best(q=>passtRolle(q,r)&&ok(q)&&!da.has(q.id))[0];if(!s)return{fehlt:'Stücke stehen schon woanders'};da.add(s.id);I.push({id:s.id,art:'ganz',pose:h,mir:I.length%2,x:0,z:0,r:0})}for(const auf of['rudel','versetzt','reihe']){const A={form:'gruppe',auf,items:kopie(I)};if(ordne(o,A))return A}return{fehlt:'Platz ist zu klein'}}
 let S;if(K.bunt)S=['rot','dam','reh','keiler'].map(a=>best(s=>(a==='keiler'?s.m===a:passtRolle(s,a))&&ok(s))[0]).filter(Boolean);else S=best(s=>K.r(s)&&mod(s).box.schaedel&&ok(s),K.max);if(S.length<2)return{fehlt:'Stücke stehen schon woanders'};
 for(let n=S.length;n>1;n--)for(const reihen of o.wand?[1]:[1,2]){let q=S.slice(0,n);if(K.auf){q=n<S.length?Array.from({length:n},(_,i)=>S[Math.round(i*(S.length-1)/(n-1))]):q.slice();q.reverse()}else if(n>2){const m=[];q.forEach((s,i)=>i%2?m.push(s):m.unshift(s));q=m}const A={form:o.wand?'rack':'gestell',reihen,items:q.map(s=>({id:s.id,art:'schaedel',pose:'schaedel',mir:0,x:0,z:0,r:0}))};if(rackplan(o,A).ok)return A}return{fehlt:'Platz ist zu klein'}}
function allesVorschlagen(){merke();const besetzt=new Set(Object.keys(AUF));const leer=o=>!besetzt.has(o.id),setz=(o,A)=>{if(o&&A&&A.items&&A.items.length&&!zuHoch(o,A)){AUF[o.id]=A;besetzt.add(o.id);return true}return false},kom=(o,...N)=>{if(o&&leer(o))for(const n of N)if(setz(o,kombiBauen(o,KOMBI.find(k=>k.n===n))))return};
 const pod=(rn,a,n=1)=>PL.find(p=>p.rn===rn&&p.art===a&&p.nr===n);
 kom(pod('Große Halle','Großes Podest'),'Brunftrudel','Rotwild-Familie');kom(pod('Kaminzimmer','Podest'),'Keiler und Bache','Rotte');kom(pod('Rehzimmer','Podest',2),'Sprung Rehe','Ricke mit Kitz');kom(pod('Raritätenkabinett','Sockel',1),'Rehbock-Reihe','Rotte');
 for(const o of PL)if(leer(o)&&!o.wand){const f=/Reh/.test(o.wunsch)?s=>/^(ricke|reh)/.test(s.m):/kleines/.test(o.wunsch)?s=>/fuchs|frisch|kitz/.test(s.m):s=>/^(rot|dam|keiler|alttier)/.test(s.m);for(const s of best(q=>f(q)&&frei(q),6)){const A={form:'einzel',items:[]};if(!grund(o,A,s)){A.items=[neuesStueck(o,A,s)];stelle(o,A);setz(o,A);break}}}
 const W=PL.filter(o=>o.wand&&leer(o)).sort((a,b)=>(b.art==='Ehrenplatz')-(a.art==='Ehrenplatz')||b.s-a.s);
 for(const o of W){const f=/Keiler/.test(o.wunsch)?s=>s.m==='keiler'||s.m==='bache':/Reh/.test(o.wunsch)?s=>mod(s).art==='reh':()=>true,A={form:'einzel',items:[]};for(const s of best(q=>f(q)&&frei(q)&&arten(q,1).length,o.decke?99:5)){A.items=[neuesStueck(o,A,s,o.s<.7?'schaedel':'haupt')];if(!stoesst(o,A)&&setz(o,A))break}}
 PL.forEach(o=>baue(o.id));sichern()}

// ---------- 3D: Licht des Hauses auf bewegliche Stücke übertragen ----------
// Aus den vorberechneten Lichtwerten der Wände, Böden und Möbel rund um den Platz entsteht ein Lichtwürfel (6 Richtungen: Tageslicht RGB, Lampen A)
const LW={};function lichtwuerfel(o){if(LW[o.id])return LW[o.id];const c=[o.x+(o.n?o.n[0]*.5:0),o.y+(o.wand?.1:.7),o.z+(o.n?o.n[1]*.5:0)],S=Array.from({length:6},()=>[0,0,0,0,0]),al=[0,0,0,0,0],r=o.raum,rad=2.6;
 for(const m of L.netze()){if(!m.isMesh||!m.geometry.attributes.aB||m.name==='gras'||m.name==='glut'||m.name==='schirm')continue;const p=m.geometry.attributes.position.array,n=m.geometry.attributes.normal.array,b=m.geometry.attributes.aB.array;
  for(let i=0,k=p.length/3;i<k;i+=5){const x=p[i*3],y=p[i*3+1],z=p[i*3+2];if(x<r[1]-.05||x>r[2]+.05||z<r[3]-.05||z>r[4]+.05)continue;const d=(x-c[0])**2+(y-c[1])**2+(z-c[2])**2;if(d>rad*rad)continue;const l=b[i*4]*b[i*4]/65025,g=b[i*4+1]**2/65025,q=b[i*4+2]**2/65025,a=b[i*4+3]**2/65025,w=(l+g+a+.015)/(d+.35);
   for(let e=0;e<3;e++){const v=n[i*3+e]/127;if(Math.abs(v)<.45)continue;const T=S[e*2+(v<0?1:0)],W=w*v*v;T[0]+=l*W;T[1]+=g*W;T[2]+=q*W;T[3]+=a*W;T[4]+=W}al[0]+=l*w;al[1]+=g*w;al[2]+=q*w;al[3]+=a*w;al[4]+=w}}
 const D=al[4]||1;return LW[o.id]=S.map((s,i)=>{const g=s[4]/(s[4]+D*.04);return new THREE.Vector4(...[0,1,2,3].map(k=>{const m=al[k]/D*(i===3?.55:1);return m+(s[4]?(s[k]/s[4]-m)*g:0)}))})}
const TX={},tl=new THREE.TextureLoader();let warteTex=0;const tex=(f,srgb,flip)=>{if(TX[f])return TX[f];warteTex++;const fertig=()=>{warteTex--;};const t=TX[f]=tl.load(L.basis+f,fertig,undefined,fertig);t.flipY=!!flip;t.encoding=srgb?THREE.sRGBEncoding:THREE.LinearEncoding;t.anisotropy=6;return t};
const HOLZ=()=>{const a=tex('eiche.jpg',true,true),b=tex('eiche_n.jpg',false,true);for(const t of[a,b])t.wrapS=t.wrapT=THREE.RepeatWrapping;return[a,b]};
const MC={};function pmat(o,q){const key=[o?o.id:'-',q.map,q.nor,q.vc,q.col,q.fell,q.mess,q.holz?'holz':''].join();if(MC[key])return MC[key];
 const m=new THREE.MeshStandardMaterial({color:q.col||0xffffff,roughness:q.mess?.3:q.rau||.85,metalness:0,side:q.dop?2:0,shadowSide:THREE.DoubleSide});if(q.holz){const[a,b]=HOLZ();m.map=a;m.normalMap=b;m.normalScale.set(.6,.6)}else{if(q.map)m.map=tex('stk/'+q.map,true);if(q.nor)m.normalMap=tex('stk/'+q.nor)}
 const u={uW:{value:o?lichtwuerfel(o):Array.from({length:6},(_,i)=>new THREE.Vector4(.34,.34,.34,.03).multiplyScalar(i===2?1.5:i===3?.4:1))},uSel:{value:0}};m.userData.u=u;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uTag:U.uTag,uLampe:U.uLampe,uL:U.uL,uZeit:U.uZeit,uHI:U.uHI},u);
  s.vertexShader=(q.vc?'attribute vec4 aC;varying vec3 vC;':'')+'uniform mat3 uHI;attribute float aE;varying float vE;varying vec3 vWN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(q.vc?'vC=pow(aC.rgb,vec3(2.2));':'')+'vE=aE;vWN=uHI*(mat3(modelMatrix)*normal);');
  s.fragmentShader=(q.vc?'varying vec3 vC;':'')+'varying float vE;varying vec3 vWN;uniform vec4 uW[6];uniform vec3 uTag,uLampe,uL;uniform float uSel,uZeit;\n'+s.fragmentShader
  .replace('#include <color_fragment>','#include <color_fragment>\n'+(q.vc?'diffuseColor.rgb*=vC;':''))
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(q.fell?'float auge=smoothstep(.55,.95,vE);roughnessFactor=mix(roughnessFactor,.12,auge);':''))
  .replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace('irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometry );',''))
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   {vec3 g=normalize(vWN)*(gl_FrontFacing?1.:-1.),k=g*g;vec4 B=(g.x>0.?uW[0]:uW[1])*k.x+(g.y>0.?uW[2]:uW[3])*k.y+(g.z>0.?uW[4]:uW[5])*k.z;
   vec3 gn=normalize((viewMatrix*vec4(g,0.)).xyz);float re=clamp(1.+.9*dot(normal-gn,uL)+.16*dot(gn,uL),.3,1.8);
   vec3 irr=B.rgb*2.2*uTag+B.a*5.*uLampe+.026*uTag;irr=pow(irr,vec3(.72))*.80*re;reflectedLight.indirectDiffuse+=irr*material.diffuseColor;
   vec3 V=normalize(vViewPosition);float fr=pow(1.-clamp(dot(normal,V),0.,1.),3.);vec3 rv=reflect(-V,normal);float hot=pow(clamp(dot(rv,normalize(vec3(uL.xy*1.1,.55))),0.,1.),${q.mess?'9.':q.fell?'5.':'12.'});
   reflectedLight.indirectSpecular+=irr*(fr*${q.fell?'.10*sqrt(material.diffuseColor)':'.22'}+hot*${q.mess?'.8':q.fell?'.035':'.16'})*${q.mess?'vec3(1.,.74,.36)':'vec3(1.)'};
   ${q.fell?'float gl=pow(clamp(dot(rv,normalize(vec3(-.25,.45,.85))),0.,1.),60.);reflectedLight.indirectSpecular+=auge*gl*vec3(.9)*(irr+.05);':''}}`)
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float f=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),4.);totalEmissiveRadiance+=uSel*vec3(1.,.45,.08)*(.7*f);}');L.ausgabe(s,true)};m.customProgramCacheKey=()=>'lgp_'+[!!q.vc,!!q.fell,!!q.mess].join();
 return MC[key]=m}

// Vorhandenes Material aus dem Spiel (echte Trophäe) im selben Hauslicht: Farben liegen dort unverrechnet vor, hier wird linear gerechnet
function lichtmat(a,W){const m=a.clone(),lin=a.map&&a.map.encoding===THREE.sRGBEncoding,alt=a.onBeforeCompile,eig=/shader|fragment/i.test(alt.toString()),u={uW:{value:W},uSel:{value:0}};m.userData={u};m.shadowSide=THREE.DoubleSide;
 m.onBeforeCompile=(s,r)=>{if(eig)alt.call(a,s,{outputEncoding:THREE.sRGBEncoding});Object.assign(s.uniforms,{uTag:U.uTag,uLampe:U.uLampe,uL:U.uL,uHI:U.uHI},u);
  s.vertexShader='uniform mat3 uHI;varying vec3 vWN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWN=uHI*(mat3(modelMatrix)*normal);');
  s.fragmentShader='varying vec3 vWN;uniform vec4 uW[6];uniform vec3 uTag,uLampe,uL;uniform float uSel;\n'+s.fragmentShader
  .replace('#include <roughnessmap_fragment>',(eig||lin?'':'diffuseColor.rgb=pow(diffuseColor.rgb,vec3(2.2));\n')+'#include <roughnessmap_fragment>')
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   {vec3 g=normalize(vWN)*(gl_FrontFacing?1.:-1.),k=g*g;vec4 B=(g.x>0.?uW[0]:uW[1])*k.x+(g.y>0.?uW[2]:uW[3])*k.y+(g.z>0.?uW[4]:uW[5])*k.z;
   vec3 gn=normalize((viewMatrix*vec4(g,0.)).xyz);float re=clamp(1.+.9*dot(normal-gn,uL)+.16*dot(gn,uL),.3,1.8);
   vec3 irr=B.rgb*2.2*uTag+B.a*5.*uLampe+.026*uTag;irr=pow(irr,vec3(.72))*.80*re;reflectedLight.indirectDiffuse+=irr*material.diffuseColor;
   float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);reflectedLight.indirectSpecular+=irr*fr*.18;}`)
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float f=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),4.);totalEmissiveRadiance+=uSel*vec3(1.,.45,.08)*(.7*f);}');L.ausgabe(s,true)};
 m.customProgramCacheKey=()=>'lge_'+(eig?alt.toString().length:lin?1:0);return m}
// ---------- 3D: Dateien laden ----------
const BC={},datei=n=>BC[n]||(BC[n]=fetch(L.basis+'stk/'+n+'.bin?v=2').then(r=>{if(!r.ok)throw Error(n);return r.arrayBuffer()}).catch(e=>{delete BC[n];throw e}));
const GC={};function ecken(b,x,n){const q=new Uint16Array(b,x.p,n*3),F=new Float32Array(n*3);for(let i=0;i<n*3;i++)F[i]=q[i]/65535*x.ex[i%3]+x.lo[i%3];return new THREE.BufferAttribute(F,3)}
function normalen(g,b,o,n){const q=new Int8Array(b,o,n*4),N=new Int8Array(n*3),E=new Uint8Array(n);for(let i=0;i<n;i++){N[i*3]=q[i*4];N[i*3+1]=q[i*4+1];N[i*3+2]=q[i*4+2];E[i]=q[i*4+3]*2}g.setAttribute('normal',new THREE.BufferAttribute(N,3,true));g.setAttribute('aE',new THREE.BufferAttribute(E,1,true))}
function netz(key,b,x,basis){if(GC[key])return GC[key];const g=new THREE.BufferGeometry(),n=x.nv||basis.nv,B=x.nv?x:basis;g.setAttribute('position',ecken(b,x,n));normalen(g,b,x.q,n);if(B.u!=null)g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(b,B.u,n*2),2,true));if(B.c!=null)g.setAttribute('aC',new THREE.BufferAttribute(new Uint8Array(b,B.c,n*4),4,true));g.setIndex(new THREE.BufferAttribute(B.w===4?new Uint32Array(b,B.i,B.ni):new Uint16Array(b,B.i,B.ni),1));return GC[key]=g}
const mesh=(g,m)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=false;return o};
const FELL={rot:0xc9b79f,dam:0xdcd2c6,reh:0xd6cabd,sau:0xdcd6d0,fuchs:0xdcd2c8};
// Teile mit gleichem Material zu einem Netz zusammenlegen (beide Stangen, beide Rosenstöcke): halbiert die Zeichenaufrufe
function fuegen(G){G.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(G.matrixWorld).invert(),M=new Map();G.traverseVisible(m=>{if(!m.isMesh||m.material.isShaderMaterial||Object.values(m.geometry.attributes).some(a=>a.isInterleavedBufferAttribute))return;const k=m.material.uuid+Object.keys(m.geometry.attributes).sort().join();M.has(k)?M.get(k).push(m):M.set(k,[m])});
 for(const L of M.values()){if(L.length<2)continue;const g=new THREE.BufferGeometry(),nV=L.reduce((n,m)=>n+m.geometry.attributes.position.count,0),ix=[],a0=L[0].geometry.attributes;let ab=0;const D={};
  for(const n in a0){const a=a0[n],echtF=n==='position'||n==='normal',T=echtF?Float32Array:a.array.constructor;D[n]={A:new T(nV*a.itemSize),z:a.itemSize,nm:echtF?false:a.normalized}}
  for(const m of L){const q=m.geometry,mw=new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld),nm=new THREE.Matrix3().getNormalMatrix(mw),dreh=mw.determinant()<0,n0=q.attributes.position.count,v=new THREE.Vector3();
   for(const n in D){const a=q.attributes[n],d=D[n];if(n==='position'||n==='normal')for(let i=0;i<n0;i++){v.set(a.getX(i),a.getY(i),a.getZ(i));if(n==='normal'){if(a.normalized)v.multiplyScalar(1/127);v.applyMatrix3(nm).normalize()}else v.applyMatrix4(mw);v.toArray(d.A,(ab+i)*3)}else d.A.set(a.array.subarray(0,n0*d.z),ab*d.z)}
   const I=q.index,n=I?I.count:n0,h=k=>ab+(I?I.getX(k):k);for(let k=0;k<n;k+=3)dreh?ix.push(h(k),h(k+2),h(k+1)):ix.push(h(k),h(k+1),h(k+2));ab+=n0}
  for(const n in D)g.setAttribute(n,new THREE.BufferAttribute(D[n].A,D[n].z,D[n].nm));g.setIndex(nV>65535?new THREE.Uint32BufferAttribute(ix,1):new THREE.Uint16BufferAttribute(ix,1));
  const m=new THREE.Mesh(g,L[0].material);m.userData.eigen=1;m.castShadow=m.receiveShadow=false;for(const q of L){if(q.userData.eigen)q.geometry.dispose();q.parent.remove(q)}G.add(m)}
 return G}
async function stueck3d(o,it,mitBrett){return fuegen(await stueck3dRoh(o,it,mitBrett))}
async function stueck3dRoh(o,it,mitBrett){const s=ST[it.id]||it.probe,mo=J.modelle[s.m],G=new THREE.Group(),teil=(t,key,b)=>mesh(netz(key,b,t),pmat(o,{map:t.map,nor:t.nor,vc:t.c!=null?1:0,rau:t.rau,dop:1}));
 if(it.art==='schaedel'&&L.geweih(s)){const q=await L.echtBau(s,mitBrett,lichtwuerfel(o));if(q)return q}if(it.art==='schaedel'){const b=await datei('s_'+mo.s);J.schaedel[mo.s].teile.forEach((t,i)=>{if(t.brett&&!mitBrett)return;G.add(teil(t,'s'+mo.s+i,b))})}
 else{const k=J.koerper[mo.k],x=k.posen[it.pose],[b,g]=await Promise.all([datei('k_'+mo.k),mo.g?datei('g_'+mo.g):null]);G.add(mesh(netz('k'+mo.k+it.pose,b,x,k),pmat(o,{map:k.tex,fell:1,rau:.82,col:FELL[mo.art]})));
  const an=(m,bn)=>{m.matrixAutoUpdate=false;m.matrix.fromArray(x.b[bn]);G.add(m)};k.starr.forEach((t,i)=>an(teil(t,'r'+mo.k+i,b),t.b));if(g)J.geweih[mo.g].teile.forEach((t,i)=>an(teil(t,'g'+mo.g+i,g),k.kopf))}
 G.scale.set(it.mir?-s.s:s.s,s.s,s.s);return G}
// ---------- 3D: Holzteile der Racks ----------
function holzbau(o){const T={h:[],m:[],w:[],g:[]};const box=(k,c,s,far=1,quer)=>T[k].push([c,s,far,quer]);const fertig=()=>{const G=new THREE.Group();for(const k in T){if(!T[k].length)continue;const P=[],N=[],V=[],C=[],I=[];T[k].forEach(([c,s,f,quer],bi)=>{const r=Math.min(.008,s[0]/4,s[1]/4,s[2]/4),h=s.map(v=>v/2);for(let a=0;a<3;a++)for(const sg of[-1,1]){const u=(a+1)%3,v=(a+2)%3,b=P.length/3;for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=[0,0,0],n=[0,0,0];p[a]=sg*h[a];p[u]=x*(h[u]-r);p[v]=y*(h[v]-r);n[a]=1*sg;n[u]=x*.18;n[v]=y*.18;P.push(p[0]+c[0],p[1]+c[1],p[2]+c[2]);const l=Math.hypot(...n);N.push(n[0]/l,n[1]/l,n[2]/l);const w=[p[0]+c[0],p[1]+c[1],p[2]+c[2]],lang=quer?1:s[0]>=s[1]?0:1,q=lang===0?[w[0],w[1]+w[2]]:[w[1],w[0]+w[2]];if(a===lang){V.push(w[(a+1)%3],w[(a+2)%3])}else V.push(q[0]+bi*.37,q[1]+bi*.23);const g=Math.round(255*f);C.push(g,g*.95,g*.88,255)}sg>0?I.push(b,b+1,b+2,b,b+2,b+3):I.push(b,b+2,b+1,b,b+3,b+2)}});
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(V,2));g.setAttribute('aC',new THREE.BufferAttribute(new Uint8Array(C),4,true));g.setAttribute('aE',new THREE.BufferAttribute(new Uint8Array(P.length/3),1,true));g.setIndex(I);const m=mesh(g,k==='h'?pmat(o,{holz:1,map:'',vc:1,rau:.55}):k==='m'?pmat(o,{col:0xc79a48,mess:1}):pmat(o,{vc:1,rau:.95,col:k==='w'?0xf2ead8:0x51664a}));m.userData.eigen=1;G.add(m)}return G};return{box,fertig}}
function rackHolz(o,R){const H=holzbau(o),pos=[];const D=.07;
 if(o.wand){const r=R.rows[0],B=Math.max(r.B*.86,r.u.length>1?0:.5)+.16,h=Math.max(r.bh+.16,(o.s||.6)*1.06),n=Math.max(3,Math.round(h/.2));const bw=Math.min(o.breite,Math.max(B,(o.s||.6)*.75));
  H.box('h',[0,0,.02],[bw-.02,h-.02,.03],.3);for(let i=0;i<n;i++)H.box('h',[0,-h/2+h/n*(i+.5),D/2],[bw,h/n-.006,D-.012],.62+.1*((i*7)%3)/2);H.box('h',[0,h/2+.025,D/2+.015],[bw+.07,.05,D+.03],.5);H.box('h',[0,-h/2-.025,D/2+.012],[bw+.05,.05,D+.024],.5);for(const s of[-1,1])H.box('h',[s*(bw/2+.005),0,D/2+.008],[.05,h,D+.016],.52);
  r.I.forEach((it,i)=>{H.box('m',[r.u[i],-h/2-.025,D+.028],[.15,.03,.006]);pos.push({it,x:r.u[i],y:-mitteY(it),z:D-.006})});return{G:H.fertig(),pos,h,b:bw}}
 // Gestell auf dem Podest: zwei Pfosten, je Reihe eine Bohlenbahn
 const B=Math.min(R.max,R.B*.92+.12);let y=.1,top=0;R.rows.slice().reverse().forEach(r=>{const m=y+r.un,h=Math.min(r.bh*.62,.5),n=3;H.box('h',[0,m,-.008],[B-.02,h-.02,.028],.3);for(let i=0;i<n;i++)H.box('h',[0,m-h/2+h/n*(i+.5),0],[B,h/n-.006,.05],.64+.1*((i*5)%3)/2);r.I.forEach((it,i)=>{pos.push({it,x:r.u[i],y:m-mitteY(it),z:.027});H.box('m',[r.u[i],m-Math.max(brettH(it)/2,h/2)-.03,.034],[.13,.03,.01])});H.box('h',[0,m-r.bh/2-.03,.0],[B,.055,.075],.5);y=m+r.ob+.04;top=m+h/2});
 for(const s of[-1,1]){H.box('h',[s*(B/2),top/2+.05,-.055],[.085,top+.12,.085],.5,1);H.box('h',[s*(B/2),.035,-.02],[.1,.07,.52],.46);H.box('h',[s*(B/2),top+.125,-.055],[.12,.035,.12],.42)}return{G:H.fertig(),pos,h:y,b:B}}
// ---------- 3D: Eichenschild für Kopf-Schulter (Form wie schild() in lodge/bau/geo.js) und das eingebaute Schild darunter ausblenden ----------
function schildNetz(o,S){const K=[[0,.5],[.13,.47],[.24,.5],[.33,.46],[.345,.36],[.33,.22],[.345,.05],[.32,-.12],[.25,-.29],[.14,-.42],[0,-.53]],n=19,pts=[];
 const pr=t=>{const f=t*(K.length-1),i=Math.min(K.length-2,Math.floor(f)),u=f-i,a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],d=K[Math.min(K.length-1,i+2)];return[0,1].map(k=>.5*((2*b[k])+(-a[k]+c[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(-a[k]+3*b[k]-3*c[k]+d[k])*u*u*u))};
 for(let i=0;i<n;i++)pts.push(pr(i/n));for(let i=0;i<n;i++){const q=pr(1-i/n);pts.push([-q[0],q[1]])}
 const lay=[[1,0],[1,.0156],[.95,.0312],[.9,.0264],[.85,.032],[0,.0332]],N=pts.length,P=[],V=[],C=[],I=[];
 for(let k=0;k<lay.length;k++)for(let i=0;i<N;i++){const[a,b]=pts[i],m=lay[k][0];P.push(a*m*S,b*m*S,lay[k][1]);V.push(b*m*S/2.4,a*m*S/.8);const h=k<2?150:k===3?165:200;C.push(h,h*.95,h*.88,255)}
 for(let k=0;k<lay.length-1;k++)for(let i=0;i<N;i++){const a=k*N+i,b=k*N+(i+1)%N,c=a+N,d=b+N;I.push(a,d,b,a,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(V,2));g.setAttribute('aC',new THREE.BufferAttribute(new Uint8Array(C),4,true));g.setAttribute('aE',new THREE.BufferAttribute(new Uint8Array(P.length/3),1,true));g.setIndex(I);
 const flach=g.toNonIndexed();g.dispose();flach.computeVertexNormals();if(flach.attributes.normal.getZ(flach.attributes.normal.count-1)<0){const p=flach.attributes.position;for(let t=0;t<p.count;t+=3)for(const k in flach.attributes){const A=flach.attributes[k],z=A.itemSize,a=A.array,x=a.slice((t+1)*z,(t+2)*z);a.copyWithin((t+1)*z,(t+2)*z,(t+3)*z);a.set(x,(t+2)*z)}flach.computeVertexNormals()}return flach}
function schild3d(o,it){const S=brettS(it),H=holzbau(o);H.box('m',[0,-.43*S,.044],[.12*S+.03,.034,.008]);const G=H.fertig(),m=mesh(schildNetz(o,S),pmat(o,{holz:1,map:'',vc:1,rau:.55}));m.userData.eigen=1;G.add(m);G.userData.brett=S;
 // goldener Rahmen um das Brett: die Markierung beim Einrichten (das Fell bleibt unverfärbt)
 const r=new THREE.Mesh(schildNetz(o,S*1.075),new THREE.MeshBasicMaterial({color:0xc8952f,side:THREE.DoubleSide}));r.scale.z=.2;r.visible=false;G.add(r);G.userData.rahmen=r;return G}
// Das leere Schild des Hauses an diesem Platz: Dreiecke merken und wegnehmen bzw. wiederherstellen (das Haus selbst bleibt unverändert)
const HS_=new Map();
function hausSchild(o,aus){if(!o.wand)return;const netze=L.netze();if(!netze.length)return;let M=HS_.get(o.id);
 if(!M||M.netz!==netze[0]){if(!aus)return;M={netz:netze[0],teile:[],aus:false};const s=o.s||.6,tx=o.n[1],tz=-o.n[0];
  for(const m of netze){if(m.name!=='eiche'&&m.name!=='messing')continue;const p=m.geometry.attributes.position.array,ix=m.geometry.index.array,drin=i=>{const x=p[i*3]-o.x,y=p[i*3+1]-o.y,z=p[i*3+2]-o.z,u=x*tx+z*tz,d=x*o.n[0]+z*o.n[1];return Math.abs(u)<=s*.52+.02&&y>=-s*.56&&y<=s*.53&&d>=-.004&&d<=.056},T=[];
   for(let t=0;t<ix.length;t+=3)if(drin(ix[t])&&drin(ix[t+1])&&drin(ix[t+2]))T.push(t,ix[t],ix[t+1],ix[t+2]);if(T.length)M.teile.push([m,T])}HS_.set(o.id,M)}
 if(M.aus===aus)return;M.aus=aus;for(const[m,T]of M.teile){const I=m.geometry.index,ix=I.array;for(let i=0;i<T.length;i+=4){const t=T[i];ix[t]=T[i+1];ix[t+1]=aus?T[i+1]:T[i+2];ix[t+2]=aus?T[i+1]:T[i+3]}I.needsUpdate=true}}
// ---------- 3D: Platz aufbauen ----------
const SZ={},NR={};let laeuft=0;const schattenMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float r=length(u);gl_FragColor=vec4(0.,0.,0.,.62*pow(max(0.,1.-r),1.3));}'}),ebene=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
function lage(o,it,G){const f=fuss(it),s=G.userData;G.rotation.y=it.r;G.position.set(it.x-Math.sin(it.r)*f.c,(o.typ==='sockel'?-.045:-.012),it.z-Math.cos(it.r)*f.c);if(s.sch){s.sch.position.set(it.x,.012,it.z);s.sch.rotation.y=it.r;s.sch.scale.set(f.r*(it.pose==='ruhend'?4.2:5),1,f.h*2+f.r*3)}}
async function baue(id){const o=P(id),nr=NR[id]=(NR[id]||0)+1,A=AUF[id]&&kopie(AUF[id]);PC.clear();laeuft++;status();try{const G=new THREE.Group();G.userData.platz=id;G.userData.teile=[];
  if(A&&A.items.length){const teile=await Promise.all(A.items.map(it=>stueck3d(o,it,istRack(A))));if(NR[id]!==nr)return;const T=G.userData.teile;
   const W=(o.wand?Math.atan2(o.n[0],o.n[1]):Math.abs(o.f[1])>=Math.abs(o.f[0])?(o.f[1]>0?0:Math.PI):(o.f[0]>0?1:-1)*Math.PI/2);
   if(istRack(A)){const R=rackplan(o,A),h=rackHolz(o,R);G.rotation.y=W;G.add(h.G);h.pos.forEach(p=>{const i=A.items.indexOf(p.it),g=teile[i];g.position.set(p.x,p.y,p.z);G.add(g);T[i]=g});if(!o.wand){const v=.12;G.position.set(-Math.sin(W)*v,-.02,-Math.cos(W)*v)}}
   else if(o.wand){const it=A.items[0],g=teile[0],a=it.art==='schaedel';g.position.set(0,-mitteY(it),a?.012:.032);G.rotation.y=W;if(!a){const sch=schild3d(o,it);G.add(sch);G.userData.rahmen=sch.userData.rahmen}G.add(g);T[0]=g}
   else A.items.forEach((it,i)=>{const g=teile[i];g.userData.sch=new THREE.Mesh(ebene,schattenMat);g.userData.sch.renderOrder=2;G.add(g.userData.sch);lage(o,it,g);G.add(g);T[i]=g})}
  if(NR[id]!==nr)return;G.position.add(new THREE.Vector3(o.x,o.y,o.z));weg(id);SZ[id]=G;sc.add(G);hausSchild(o,!!(o.wand&&A&&A.form!=='rack'&&A.items.length&&A.items[0].art==='haupt'));G.updateMatrixWorld(true);markiere();L.neu()}catch(e){console.error(e);hinweis('Ein Präparat konnte nicht geladen werden. Bitte noch einmal wählen.')}finally{laeuft--;status()}}
function weg(id){const g=SZ[id];if(!g)return;const o=P(id);if(o)hausSchild(o,false);sc.remove(g);g.traverse(m=>{if(m.userData.eigen)m.geometry.dispose()});delete SZ[id]}
// Auswahl leuchtet am Rand: eigener Klon des Materials nur für das gewählte Stück
let glueh=[];function markiere(){for(const[m,a]of glueh)m.material=a;glueh=[];for(const id in SZ){const r=SZ[id].userData.rahmen;if(r)r.visible=false}if(!ed||ed.sel==null||ansicht!=='platz')return;const G=SZ[ed.id],g=G&&G.userData.teile[ed.sel];if(!g)return;if(G.userData.rahmen){G.userData.rahmen.visible=true;return}g.traverse(m=>{if(!m.isMesh||!m.material.userData.u)return;const a=m.material;let k=a.userData.sel;if(!k){k=a.clone();k.onBeforeCompile=(s,r)=>{a.onBeforeCompile(s,r);if(s.uniforms.uSel)s.uniforms.uSel=SELU};k.customProgramCacheKey=()=>'sel_'+a.customProgramCacheKey();a.userData={...a.userData};a.userData.sel=k}glueh.push([m,a]);m.material=k})}
const SELU={value:0};

// ---------- Bedienung ----------
let ed=null,ansicht='platz',filter='alle',nurFrei=true,tausch=null,zurueckZu=null;const pan=()=>$('pan');
function status(){const e=$('ladt');if(e)e.classList.toggle('an',laeuft>0)}
let hT;function hinweis(t){L.hilfe(t)}
const A0=()=>AUF[ed.id]||(ed.leer=ed.leer||{form:'einzel',items:[]});
function oeffne(id){bestand();const o=P(id);ed={id,sel:AUF[id]&&AUF[id].items.length===1?0:null,yaw:0,pitch:o.wand?-.02:.17,zoom:1,t:0};ansicht='platz';if(!AUF[id])ed.leer={form:'einzel',items:[]};tausch=null;L.anfang();zeige();markiere()}
function schliesse(){ed=null;ansicht='platz';tausch=null;pan().classList.remove('an');document.body.classList.remove('lgEin');cam.clearViewOffset();markiere();L.zurueck()}
function tu(f,nurBild){merke();f();const id=ed.id,A=AUF[id];if(A&&!A.items.length)delete AUF[id];sichern();if(!nurBild)baue(id);zeige()}
function setzeA(A){AUF[ed.id]=A;ed.leer=null}
// Ein Stück wählen: hinzufügen oder tauschen. Steht es woanders, zieht es um.
function waehle(s){const o=P(ed.id);merke();if(wo(s.id)&&wo(s.id)!==ed.id)nimmWeg(s.id);const A=A0();let k=A.items.findIndex(i=>i.id===s.id);if(tausch!=null&&A.items[tausch]){const alt=A.items[tausch],n=neuesStueck(o,A,s,alt.art);if(posen(s,n.art).includes(alt.pose))n.pose=alt.pose;if(k>=0&&k!==tausch){A.items[k]={...n,...A.items[tausch]};}A.items[tausch]=n;k=tausch}else if(k<0){if(A.form==='einzel')A.items=[];A.items.push(neuesStueck(o,A,s));k=A.items.length-1}
 setzeA(A);ordne(o,A);ed.sel=k;tausch=null;ansicht='platz';sichern();baue(ed.id);zeige()}
function form(f){const o=P(ed.id),A=kopie(A0());if(A.form===f)return;const alt=A.items;A.form=f;A.auf=A.auf||'rudel';A.reihen=1;A.items=[];const w=o.wand||istRack(A);let raus=0;for(const it of alt){const s=ST[it.id];if(f==='einzel'&&A.items.length){raus++;continue}const a=arten(s,w);let n=a.includes(it.art)?it:neuesStueck(o,A,s);if(!n){raus++;continue}const T=kopie(A);T.items.push({...n});if(!ordne(o,T)){raus++;continue}A.reihen=T.reihen;A.items=T.items}
 tu(()=>{setzeA(A);if(!A.items.length){delete AUF[ed.id];ed.leer=A}});ed.sel=A.items.length===1?0:null;zeige();markiere();if(raus)hinweis(raus===1?'Ein Stück passt so nicht und liegt wieder im Bestand.':raus+' Stücke passen so nicht und liegen wieder im Bestand.')}
const FORMEN=o=>o.wand?[['einzel','Einzeln'],['rack','Rack']]:[['einzel','Einzeln'],['gruppe','Gruppe'],['gestell','Rack']];
const bild=s=>'<img alt="" src="'+L.basis+'stk/v_'+(s.m==='ueberl'?'bache':s.m)+'.jpg">',med=s=>medal(s)?'<i class="med '+medal(s)+'" title="'+MED[medal(s)]+'"></i>':'';
const zeile=s=>(cic(s)?cic(s).toFixed(1).replace('.',',')+' Punkte':s.kg+' kg')+(s.alter?', '+s.alter:'')+(s.wo?' · '+s.wo:'');
function seg(L0,akt,f){const d=el('div','seg');for(const[k,n]of L0){const b=el('button',k===akt?'an':'',n);b.setAttribute('aria-pressed',k===akt);b.onclick=()=>f(k);d.append(b)}return d}
function block(t,...k){const d=el('section');if(t)d.append(el('h3','',t));d.append(...k);return d}
function zeige(){const p=pan();document.body.classList.toggle('lgEin',!!ed||ansicht==='haus');p.classList.toggle('an',!!ed||ansicht==='haus');if(!ed&&ansicht!=='haus')return;const alt=p.querySelector('.roll'),sy=alt&&p.dataset.a===ansicht+(ed?ed.id:'')?alt.scrollTop:0;p.dataset.a=ansicht+(ed?ed.id:'');p.innerHTML='';const kopf=el('header'),roll=el('div','roll'),fu=el('footer');p.append(kopf,roll,fu);
 const titel=(a,b,z)=>{if(z){const q=el('button','ic','‹');q.setAttribute('aria-label','Zurück');q.onclick=z;kopf.append(q)}kopf.append(el('div','ti','<b>'+a+'</b><span>'+b+'</span>'));const x=el('button','ic','✕');x.setAttribute('aria-label','Schließen');x.onclick=schliesse;kopf.append(x)};
 const undo=()=>{const b=el('button','','Rückgängig');b.disabled=!ZUR.length;b.onclick=()=>{const v=JSON.parse(ZUR.pop()),alle=new Set([...Object.keys(v),...Object.keys(AUF)]),vor=AUF;AUF=v;for(const k of alle)if(JSON.stringify(v[k])!==JSON.stringify(vor[k]))baue(k);if(ed){ed.sel=null;ed.leer=null}sichern();zeige()};return b};
 if(ansicht==='haus')haus(titel,roll,fu,undo);else if(ansicht==='liste')liste(titel,roll,fu);else if(ansicht==='kombi')kombis(titel,roll);else platz(titel,roll,fu,undo);roll.scrollTop=sy}
function platz(titel,roll,fu,undo){const o=P(ed.id),A=A0(),n=A.items.length;titel(o.name,o.rn+' · '+masse(o),()=>{ed=null;ansicht='haus';cam.clearViewOffset();markiere();L.zurueck();zeige()});
 roll.append(block('Anordnung',seg(FORMEN(o),A.form,form)));
 // Steckplätze
 const S=el('div','slots');A.items.forEach((it,i)=>{const s=ST[it.id],b=el('button','slot'+(ed.sel===i?' an':''),bild(s)+'<span>'+(i+1)+'</span>');b.setAttribute('aria-label',s.name);b.onclick=()=>{ed.sel=ed.sel===i?null:i;zeige();markiere()};S.append(b)});
 if(!(A.form==='einzel'&&n)){const b=el('button','slot plus','+');b.setAttribute('aria-label','Stück hinzufügen');b.onclick=()=>{tausch=null;ansicht='liste';zeige()};S.append(b)}
 const kb=el('button','breit','Fertige Kombinationen');kb.onclick=()=>{ansicht='kombi';zeige()};roll.append(block(A.form==='einzel'?'Stück':istRack(A)?'Stücke, links nach rechts':'Stücke',S,kb));
 if(A.form==='gruppe'&&n>1)roll.append(block('Aufstellung',seg([['reihe','Reihe'],['versetzt','Versetzt'],['rudel','Rudel']],A.auf,k=>{const T=kopie(A);T.auf=k;if(!stelle(o,T))return hinweis('Dafür ist das Podest zu klein.');tu(()=>setzeA(T))})));
 if(A.form==='gestell'&&n>1)roll.append(block('Reihen',seg([[1,'Eine'],[2,'Zwei']],A.reihen||1,k=>{const T=kopie(A);T.reihen=k;if(!rackplan(o,T).ok)return hinweis(k===1?'Nebeneinander ist das zu breit.':'Übereinander ist das zu hoch.');tu(()=>setzeA(T))})));
 const it=A.items[ed.sel];if(it){const s=ST[it.id],d=el('section','wahl'),w=o.wand||istRack(A);d.append(el('div','wk','<b>'+s.name+med(s)+'</b><span>'+zeile(s)+'</span>'));
  const aend=(f)=>{const T=kopie(A),q=T.items[ed.sel];f(q);if(istRack(T)){if(!rackplan(o,T).ok&&!ordne(o,T)){const v=rackplan(o,A),n=rackplan(o,T);if(v.ok||n.B>v.B+.005||n.H>v.H+.005)return hinweis('So passt es nicht mehr ins Rack.')}}else if(!o.wand){if(entzerre(o,T.items,90,ed.sel)>.05&&!stelle(o,T))return hinweis('Dafür ist hier kein Platz.')}tu(()=>setzeA(T))};
  const ar=arten(s,w);if(ar.length>1)d.append(el('h3','','Präparat'),seg(ar.map(a=>[a,PNAME[a]]),it.art,a=>aend(q=>{q.art=a;q.pose=posen(s,a)[0]})));
  const ps=posen(s,it.art);if(ps.length>1){d.append(el('h3','','Haltung'));const c=el('div','chips');for(const h of ps){const b=el('button',h===it.pose?'an':'',haltName(s,h));b.onclick=()=>aend(q=>q.pose=h);c.append(b)}d.append(c)}
  const c2=el('div','chips');if(it.art!=='schaedel'){const b=el('button',it.mir?'an':'','Spiegeln');b.onclick=()=>aend(q=>q.mir=q.mir?0:1);c2.append(b)}
  if(istRack(A)&&n>1)for(const[t,k,lb]of[['‹ Nach links',-1],['Nach rechts ›',1]]){const b=el('button','',t);b.disabled=!A.items[ed.sel+k];b.onclick=()=>{const T=kopie(A),i=ed.sel;[T.items[i],T.items[i+k]]=[T.items[i+k],T.items[i]];if(!rackplan(o,T).ok)return hinweis('In dieser Reihenfolge wird das Rack zu breit.');ed.sel=i+k;tu(()=>setzeA(T))};c2.append(b)}
  if(!w){d.append(el('h3','','Drehen'));const r=el('input');r.type='range';r.min=-180;r.max=180;r.step=3;r.setAttribute('aria-label','Drehen');const phi=Math.atan2(o.f[0],o.f[1]);let g=((it.r-phi)*180/Math.PI+540)%360-180;r.value=g;let start=null;r.oninput=()=>{if(!start){start=1;merke()}const a=AUF[ed.id].items,q=a[ed.sel],T=kopie(a);T[ed.sel].r=phi+r.value*Math.PI/180;if(entzerre(o,T,60,ed.sel)<.05){T.forEach((t,i)=>Object.assign(a[i],t));schieb3d();r.classList.remove('rot')}else r.classList.add('rot')};r.onchange=()=>{start=null;r.classList.remove('rot');sichern();zeige()};d.append(r,el('p','klein','Verschieben: Stück im Raum mit dem Finger ziehen.'))}
  const tb=el('button','','Tauschen');tb.onclick=()=>{tausch=ed.sel;ansicht='liste';zeige()};const rb=el('button','','Entfernen');rb.onclick=()=>{const T=kopie(A);T.items.splice(ed.sel,1);ed.sel=null;tu(()=>{if(T.items.length){ordne(o,T);setzeA(T)}else{delete AUF[ed.id];ed.leer=T}})};c2.append(tb,rb);d.append(c2);roll.append(d)}
 else if(n>1)roll.append(el('p','klein','Stück antippen, um Haltung, Präparat und Lage zu ändern.'));
 const lb=el('button','','Platz leeren');lb.disabled=!n;lb.onclick=()=>{ed.sel=null;tu(()=>{delete AUF[ed.id];ed.leer={form:A.form,auf:A.auf,items:[]}})};fu.append(undo(),lb)}
function liste(titel,roll,fu){const o=P(ed.id),A=A0();titel(tausch!=null?'Stück tauschen':'Stück wählen',o.name,()=>{ansicht='platz';tausch=null;zeige();markiere()});
 const c=el('div','chips fest');for(const[k,n]of[['alle','Alle'],...Object.entries(ART)]){const b=el('button',k===filter?'an':'',n);b.onclick=()=>{filter=k;zeige()};c.append(b)}roll.append(c);
 const E=STUECKE.filter(s=>(filter==='alle'||mod(s).art===filter)&&(!nurFrei||frei(s))&&!A.items.some(i=>i.id===s.id)).map(s=>({s,g:grund(o,A,s,tausch),k:frei(s)?null:wo(s.id)}));E.sort((a,b)=>!!a.g-!!b.g||(cic(b.s)||0)-(cic(a.s)||0)||b.s.kg-a.s.kg);
 const l=el('div','liste');for(const e of E){const b=el('button','zl',bild(e.s)+'<div><b>'+e.s.name+med(e.s)+'</b><span>'+(e.g?e.g[0].toUpperCase()+e.g.slice(1):zeile(e.s))+'</span>'+(e.k&&!e.g?'<em>Umsetzen von: '+P(e.k).rn+', '+P(e.k).name+'</em>':'')+'</div>');b.disabled=!!e.g;b.onclick=()=>waehle(e.s);l.append(b)}
 if(!E.length)l.append(el('p','klein',''+(STUECKE.length?'Kein freies Stück. Blende unten auch die aufgestellten ein, dann kannst du eins umsetzen.':'Noch nichts präpariert. Nach dem Bergen findest du in der Auswertung „Präparieren lassen“.')+''));roll.append(l);
 const f=el('button',nurFrei?'':'an',nurFrei?'Auch aufgestellte zeigen':'Aufgestellte ausblenden');f.onclick=()=>{nurFrei=!nurFrei;zeige()};fu.append(f)}
function kombis(titel,roll){const o=P(ed.id),A=A0(),eig=new Set(A.items.map(i=>i.id));titel('Kombinationen',o.name,()=>{ansicht='platz';zeige();markiere()});const E=KOMBI.map(K=>({K,B:kombiBauen(o,K,eig)})).filter(e=>e.B).sort((a,b)=>!!a.B.fehlt-!!b.B.fehlt);const l=el('div','liste');
 for(const{K,B}of E){const b=el('button','kz','<div><b>'+K.n+'</b><span>'+(B.fehlt||K.t)+'</span></div>'+(B.items?'<div class="kb">'+B.items.slice(0,6).map(i=>bild(ST[i.id])).join('')+'</div>':''));b.disabled=!!B.fehlt;b.onclick=()=>{ansicht='platz';ed.sel=null;tu(()=>setzeA(B))};l.append(b)}roll.append(l)}
function haus(titel,roll,fu,undo){const voll=Object.keys(AUF).length;titel('Jagdlodge einrichten',voll+' von '+PL.length+' Plätzen belegt',null);
 for(const rn of['Große Halle','Galerie','Kaminzimmer','Rehzimmer','Raritätenkabinett']){const g=el('div','plg');for(const o of PL.filter(p=>p.rn===rn).sort((a,b)=>a.wand-b.wand)){const A=AUF[o.id],b=el('button','lgPl'+(A?' voll':''),(A?'<div class="kb">'+A.items.slice(0,3).map(i=>bild(ST[i.id])).join('')+'</div>':'<div class="kb leer">+</div>')+'<b>'+o.name+'</b><span>'+(A?(A.items.length===1?ST[A.items[0].id].name:A.items.length+' Stücke'):'Frei')+'</span>');b.onclick=()=>oeffne(o.id);g.append(b)}roll.append(block(rn,g))}
 roll.append(el('p','klein','Deine präparierten Stücke aus Freier Jagd, Story und Revier. Geweihe und Schädel unter anderem aus „Deer skull“ (Giebel, CC BY-SA 4.0), „Cervus canadensis #1, Crania“ (University of Wyoming Libraries, CC BY 4.0) und „Realistic (Stag) Deer“ (iRahulRajput, CC BY 4.0). Alle Quellen stehen im Spiel.'));const v=el('button','an','Freie Plätze füllen');v.onclick=()=>{allesVorschlagen();zeige()};const x=el('button','','Alles leeren');x.disabled=!voll;x.onclick=()=>{merke();const k=Object.keys(AUF);AUF={};k.forEach(baue);sichern();zeige()};fu.append(v,undo(),x)}
function schieb3d(){const G=SZ[ed.id],A=AUF[ed.id];if(!G||!A)return;A.items.forEach((it,i)=>{const g=G.userData.teile[i];if(g)lage(P(ed.id),it,g)});G.updateMatrixWorld(true)}

// ---------- Kamera am Platz ----------
const zi=new THREE.Vector3(),po=new THREE.Vector3(),akt=new THREE.Vector3();let vo=0,vh=0;
function kamera(dt){if(!ed)return;const o=P(ed.id),G=SZ[ed.id],A=AUF[ed.id],hoch=innerWidth<innerHeight||innerWidth<700;let B=o.wand?1.5:Math.max(o.w,o.d)+.5,H=o.wand?1.5:2.1,cy=o.wand?.15:.75;
 if(o.wand&&A&&A.items.length){const K=A.items.map(i=>[kasten(i).o-mitteY(i),kasten(i).u+mitteY(i)]),a=Math.max(.45,...K.map(k=>k[0])),b=Math.max(.45,...K.map(k=>k[1]));H=a+b+.35;cy=(a-b)/2;if(A.form==='rack')B=Math.max(1.6,rackplan(o,A).B+.4)}if(!o.wand&&A&&A.items.length){H=1.2;for(const it of A.items){const s=ST[it.id],b=mod(s).box[it.art==='schaedel'?'schaedel':it.pose];H=Math.max(H,istRack(A)?rackplan(o,A).H+.5:b[1][1]*s.s+.4)}cy=H*.45}
 const frW=hoch?1:1-Math.min(.44,372/innerWidth),frH=hoch?.52:1,tf=Math.tan(cam.fov*Math.PI/360),d0=Math.max(H/2/tf/frH,B/2/(tf*cam.aspect*frW))*(o.wand?1.12:1.08)+(o.wand?.35:o.d*.35),d=Math.max(1.1,d0)*ed.zoom,w=(o.wand?Math.atan2(o.n[0],o.n[1])+.22:Math.atan2(o.f[0],o.f[1])+.12)+ed.yaw;
 zi.set(o.x,o.y+cy,o.z);if(o.wand)zi.add(new THREE.Vector3(o.n[0]*.2,0,o.n[1]*.2));po.set(zi.x+Math.sin(w)*Math.cos(ed.pitch)*d,zi.y+Math.sin(ed.pitch)*d,zi.z+Math.cos(w)*Math.cos(ed.pitch)*d);
 // nicht durch die Wände: Abstand entlang der Blickrichtung kürzen
 const r=o.raum,q=[[r[1]+.25,r[2]-.25],[o.gal||(o.wand&&o.y>3.9)?.9:.95,o.raum===RAUM[0]?8.2:3.55],[r[3]+.25,r[4]-.2]];if(o.gal)q[1][0]=4.1;let k=1;['x','y','z'].forEach((a,i)=>{const v=po[a]-zi[a];if(po[a]<q[i][0])k=Math.min(k,(q[i][0]-zi[a])/v);if(po[a]>q[i][1])k=Math.min(k,(q[i][1]-zi[a])/v)});po.sub(zi).multiplyScalar(clamp(k,.25,1)).add(zi);
 const e=ed.t?1-Math.exp(-dt*5):0;if(!ed.t){ed.t=1;ed.k=L.lokal(cam.position.clone());ed.a=L.lokal(cam.position.clone().add(cam.getWorldDirection(akt).multiplyScalar(2)))}ed.k.lerp(po,L.sofort?1:e);ed.a.lerp(zi,L.sofort?1:e);cam.position.copy(L.welt(ed.k.clone()));cam.up.set(0,1,0);cam.lookAt(L.welt(ed.a.clone()));
 const X=hoch?0:Math.min(innerWidth*.22,186),Y=hoch?innerHeight*.23:0;vo+=(X-vo)*(L.sofort?1:e||.1);vh+=(Y-vh)*(L.sofort?1:e||.1);cam.setViewOffset(innerWidth,innerHeight,vo,vh,innerWidth,innerHeight);SELU.value=.35+.1*Math.sin(U.uZeit.value*3)}
// ---------- Finger und Maus ----------
let lr=null;const ray=new THREE.Raycaster(),mv=new THREE.Vector2(),FI=new Map();let zieh=null,pi0=0;
const strahl=e=>{mv.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);cam.updateMatrixWorld();ray.setFromCamera(mv,cam);lr=ray.ray.clone().applyMatrix4(L.inv())};
function triff(id){const G=SZ[id];if(!G)return-1;const h=ray.intersectObjects(G.userData.teile.filter(Boolean),true);if(!h.length)return-1;let q=h[0].object;while(q.parent&&q.parent!==G)q=q.parent;return G.userData.teile.indexOf(q)}
const boden=o=>{const pl=new THREE.Plane(new THREE.Vector3(0,1,0),-o.y),v=new THREE.Vector3();return lr.intersectPlane(pl,v)?[v.x-o.x,v.z-o.z]:null};
function runter(e){if(!ed)return;FI.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now()});if(FI.size===2){zieh=null;const[a,b]=[...FI.values()];pi0=Math.hypot(a.x-b.x,a.y-b.y)/ed.zoom;return}
 const o=P(ed.id),A=AUF[ed.id];strahl(e);if(A&&ansicht==='platz'){const i=triff(ed.id);if(i>=0){zieh={i,neu:ed.sel!==i};if(!o.wand&&!istRack(A)){const b=boden(o);if(b)zieh.d=[A.items[i].x-b[0],A.items[i].z-b[1]]}}}}
function zug(e){const f=FI.get(e.pointerId);if(!f||!ed)return;const dx=e.clientX-f.x,dy=e.clientY-f.y;f.x=e.clientX;f.y=e.clientY;if(FI.size===2){const[a,b]=[...FI.values()];ed.zoom=clamp(pi0?Math.hypot(a.x-b.x,a.y-b.y)?1/(Math.hypot(a.x-b.x,a.y-b.y)/pi0)*ed.zoom*ed.zoom:1:1,.45,1.5);pi0=Math.hypot(a.x-b.x,a.y-b.y)/ed.zoom;return}
 if(!f.weit&&Math.hypot(f.x-f.x0,f.y-f.y0)>9)f.weit=1;if(!f.weit)return;
 if(zieh&&zieh.d){const o=P(ed.id),A=AUF[ed.id];strahl(e);const b=boden(o);if(!b||!A)return;if(!zieh.los){zieh.los=1;merke();if(ed.sel!==zieh.i){ed.sel=zieh.i;markiere()}}const T=kopie(A.items),q=T[zieh.i];q.x=b[0]+zieh.d[0];q.z=b[1]+zieh.d[1];randhalten(o,q);if(entzerre(o,T,40,zieh.i)<.05){T.forEach((t,i)=>Object.assign(A.items[i],t));schieb3d()}return}
 ed.yaw=clamp(ed.yaw-dx*.006,-1.35,1.35);ed.pitch=clamp(ed.pitch+dy*.004,-.35,.9)}
function rauf(e){const f=FI.get(e.pointerId);FI.delete(e.pointerId);if(!ed||!f)return;if(zieh&&zieh.los){sichern();zeige()}else if(!f.weit&&performance.now()-f.t<600&&ansicht==='platz'){strahl(e);const i=triff(ed.id);ed.sel=i>=0&&ed.sel!==i?i:i>=0?ed.sel:null;zeige();markiere()}zieh=null}
function kurz(p){const o=PL[meta.PLAETZE.indexOf(p)],A=AUF[o.id];return{id:o.id,name:o.rn+', '+o.name,text:A?(A.items.length===1?ST[A.items[0].id].name+', '+(A.items[0].art==='ganz'?haltName(ST[A.items[0].id],A.items[0].pose):PNAME[A.items[0].art]):A.items.map(i=>ST[i.id].name).slice(0,3).join(', ')+(A.items.length>3?' …':'')):'Noch frei'}}
async function start(){J=await(await fetch(L.basis+'stk/stuecke.json?v=2')).json();J.modelle.ueberl=J.modelle.bache;plaetze();PL[15].decke=3.62;for(const o of PL)if(o.i===17)o.breite=Math.min(o.breite,4.7);bestand();laden();
 const c=L.flaeche;c.addEventListener('pointerdown',runter);c.addEventListener('pointermove',zug);c.addEventListener('pointerup',rauf);c.addEventListener('pointercancel',e=>{FI.delete(e.pointerId);zieh=null});c.addEventListener('wheel',e=>{if(ed)ed.zoom=clamp(ed.zoom*(1+e.deltaY*.001),.45,1.5)},{passive:true})}
// Bestand neu lesen (neue Trophäen, anderer Stand) und alles wegräumen; aufgebaut wird danach Platz für Platz über baue()
function neuLesen(){bestand();laden();PC.clear();ZUR=[];for(const id in SZ)weg(id)}
function uebersicht(){bestand();ed=null;ansicht='haus';L.anfang();zeige()}
return{PL,baue,lichtmat,start,neuLesen,uebersicht,bestand,schliesse,kamera,holzbau,SZ,weg,oeffne,kurz,KOMBI,allesVorschlagen,kombiBauen,zeige,rackplan,ordne,stueck3d,fehler,form,waehle,get STUECKE(){return STUECKE},get ST(){return ST},P,grund,ruhe:()=>laeuft===0&&warteTex<=0,get AUF(){return AUF},set AUF(v){AUF=v;PL.forEach(p=>baue(p.id))},get ed(){return ed},set ans(v){ansicht=v},get J(){return J}}};
