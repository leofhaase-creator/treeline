'use strict';
// ===================== Revier (Test): Kasse im Werkstoffhof – NUR im Testordner bei test/?revier=1 =====================
// Im Büro des Werkstoffhofs steht die Kasse. Nur dort öffnet sich das Kauffenster: Einkaufsliste, Holz, Baumaterial, Futter und Salz, Baupläne.
// Gekauftes steht auf dem Hof bereit und wird dort verladen (hofFenster in revier_handel.js). Dazu: Futter-Palette auf dem Hof, Futter und Salz an der ersten Kirrung im neuen Spielstand.
// Weitere Baustellen (Lodge) tragen sich in REVIER.KASSE.baustellen ein: Funktion → Liste von {name, m:[Steine,Balken,Ziegel], von}. Kein eigener globaler Name: REVIER.KASSE.
REVIER.KASSE=(()=>{
const R0=REVIER,H=R0.HAUS,D=R0.HANDEL,PR=REVIER_PREISE,K=KIRRUNG,S=D.S,{ART,CAP,handel,summe,rest,dirty,zahlen,nenn,dem}=D,fmt=n=>fmtD(Math.round(n)),C={baustellen:[]};
// ---------- Was allen Baustellen noch fehlt ----------
C.baustellen.push(()=>BAU.obj.filter(o=>!o.fertig&&BAU.TYP[o.typ].holz>o.holz).map(o=>({name:BAU.TYP[o.typ].name,holz:BAU.TYP[o.typ].holz-o.holz,von:BAU.TYP[o.typ].holz})),
  ()=>S.haus.filter(h=>!h.f&&summe(rest(h))>0).map(h=>({name:'Schlachthaus',m:rest(h),von:D.BEDARF*3})));
const alle=C.alle=()=>[].concat(...C.baustellen.map(f=>f()));
const werte=o=>Object.values(o).reduce((s,n)=>s+n,0);
// Liste: gebraucht − auf Fahrzeugen − auf dem Hof (Holz auch Stapel im Revier und die alte Palette an der Hütte)
C.liste=function(){const B=alle(),m=[0,0,0];let holz=0;for(const b of B){holz+=b.holz||0;if(b.m)b.m.forEach((n,k)=>m[k]+=n)}const f=D.bestesFz();
  const da=S.holz+werte(BAU.lad)+BAU.holz+BAU.stapel.reduce((s,q)=>s+q.n,0),fm=m.map((n,k)=>Math.max(0,n-S.mat[k]-Object.values(S.lad).reduce((s,l)=>s+l[k],0))),fh=Math.max(0,holz-da);
  return {B,f,holz,m,fh,fm,preis:fh*PR.holz+fm.reduce((s,n,k)=>s+n*ART[k][2],0),fahrten:f?B.reduce((s,b)=>s+Math.ceil(((b.holz||0)+(b.m?summe(b.m):0))/CAP[f.id]),0):0}};
// ---------- Kaufen ----------
function kaufHolz(n){if(!(n>0))return false;if(n>D.platzHolz()){msg('Auf dem Hof ist nur noch Platz für '+D.platzHolz()+' Holz – erst abholen',3);return false}if(!zahlen(n*PR.holz))return false;S.holz+=n;dirty();msg(n+' Holz gekauft · −'+fmt(n*PR.holz)+' – es liegt auf dem Hof bereit',2.8);saveSoon('holz kaufen');return true}
function kaufMat(m){const n=summe(m);if(!n)return false;for(let k=0;k<3;k++)if(m[k]>D.platzMat(k)){msg('Auf dem Hof ist nur noch Platz für '+D.platzMat(k)+' '+ART[k][1].replace('Paket','Pakete')+' – erst abholen',3);return false}const p=m.reduce((s,q,k)=>s+q*ART[k][2],0);if(!zahlen(p))return false;m.forEach((q,k)=>S.mat[k]+=q);dirty();msg(n+(n>1?' Pakete':' Paket')+' gekauft · −'+fmt(p)+' – auf dem Hof bereit',2.8);saveSoon('baumaterial');return true}
function kaufAlles(){const L=C.liste();if(L.fh>D.platzHolz()||L.fm.some((n,k)=>n>D.platzMat(k))){msg('So viel passt nicht auf den Hof – erst etwas abholen',3);return false}if(!L.preis||!zahlen(L.preis))return false;S.holz+=L.fh;L.fm.forEach((n,k)=>S.mat[k]+=n);dirty();msg('Alles Fehlende gekauft · −'+fmt(L.preis)+' – es steht auf dem Hof bereit',3);saveSoon('baumaterial');return true}
Object.assign(C,{kaufHolz,kaufMat,kaufAlles});
// ---------- Fenster: alles auf einer Seite in drei Spalten (Baustellen · Material und Futter · Baupläne) ----------
const titel=(t,n)=>'<h3>'+t+(n?'<span class="sub">'+n+'</span>':'')+'</h3>';
const zeile=C.zeile=(name,unter,rechts)=>'<div class="it"><div class="t"><b>'+name+'</b>'+(unter?'<div class="sub">'+unter+'</div>':'')+'</div>'+(rechts||'')+'</div>';
const kn=(a,k,t,aus)=>'<button class="buy" data-a="'+a+'" data-k="'+k+'"'+(aus?' disabled':'')+'>'+t+'</button>';
const text={
  liste(){const L=C.liste();let h=titel('Deine Baustellen');if(!L.B.length)return h+'<div class="sub">Du hast keine offene Baustelle. Kauf rechts einen Bauplan und such mit „Planen“ einen Platz.</div>';
    for(const b of L.B)h+=zeile(b.name,'braucht noch '+(b.holz?b.holz+' Holz':ART.map(([n],k)=>b.m[k]?b.m[k]+' '+n:'').filter(Boolean).join(' · ')));
    const f=[L.fh?L.fh+' Holz':''].concat(L.fm.map((n,k)=>n?n+' '+ART[k][0]:'')).filter(Boolean);h+=zeile('Noch zu kaufen',f.length?f.join(' · '):'nichts – alles liegt auf dem Hof oder auf deinen Fahrzeugen');
    h+=zeile('Fahrten',L.f?'etwa '+nenn(L.fahrten)+' '+dem(L.f):'Zum Fahren brauchst du ein Fahrzeug (Waffenschrank)');
    return h+(f.length?'<button class="big" data-a="alles"'+(L.preis>SH.money?' disabled':'')+'>Alles Fehlende kaufen<small>'+fmt(L.preis)+'</small></button>':'')},
  holz(){return titel('Holz',fmt(PR.holz)+' je Stück · auf dem Hof '+S.holz)+'<div class="vier">'+[2,4,9,18].map(n=>kn('holz',n,n+' Holz<small>'+fmt(n*PR.holz)+'</small>',n*PR.holz>SH.money||n>D.platzHolz())).join('')+'</div>'},
  mat(){return titel('Baumaterial','Pakete')+ART.map(([n,,p],k)=>zeile(n,fmt(p)+' · Hof '+S.mat[k],'<div class="drei">'+[1,5,10].map(q=>kn('mat',k+'_'+q,'+'+q+'<small>'+fmt(q*p)+'</small>',q*p>SH.money||q>D.platzMat(k))).join('')+'</div>')).join('')},
  futter(){const n=D.hofFutter().length,W=K.WILD,wirkt=a=>['sau','rot','dam','reh'].filter(q=>(K.ARTEN[a].w[q]||0)>=.25).map(q=>W[q]+(K.ARTEN[a].w[q]>=.95?' ++':K.ARTEN[a].w[q]>=.55?' +':'')).join(' · ');
    return titel('Futter und Salz','Palette '+n+' von '+K.plaetze.length)+K.REIHE.filter(a=>a!=='reste').map(a=>{const A=K.ARTEN[a];return zeile(A.name,wirkt(a)+' · hält '+(A.tage||K.salzTage)+' Monate',kn('futter',a,fmt(A.preis),A.preis>SH.money))}).join('')},
  plan(){let h=titel('Baupläne','einmal kaufen, oft bauen');for(const t of BAU.REIHE){const T=BAU.TYP[t],hat=BAU.plaene.includes(t),sp=!hat&&C.sperre(t);
      h+=zeile(T.name,T.mat||'braucht '+T.holz+' Holz',hat?'<button disabled>gekauft ✓</button>':sp?'<button disabled>🔒 '+(sp.lv?'ab Level '+sp.lv:sp.name||'Forschung')+'</button>':kn('plan',t,fmt(T.plan),T.plan>SH.money))}
    return h+C.extraPlaene.map(f=>f.zeile()).join('')}};
C.sperre=t=>typeof TLPROG!=='undefined'?TLPROG.sperre('bauplan',t):null;C.extraPlaene=[];   // Lodge: {zeile() → HTML, klick(k)}
const kasse={x:10.2,z:-5.3,r:2.1},an=()=>H.drin===handel&&Math.hypot(handel.lokal(PL.x,PL.z).x-kasse.x,handel.lokal(PL.x,PL.z).z-kasse.z)<3.4;
C.fenster=function(){H.auf(()=>{if(!an())return null;shopLoad();return '<div class="ka"><div class="row"><h2>Kasse · Werkstoffhof Haasenbrück</h2><span class="sub">Konto '+fmt(SH.money)+'</span><button class="x" data-a="zu">✕ Schließen</button></div><div class="spalten"><section>'+text.liste()+'</section><section>'+text.holz()+text.mat()+text.futter()+'</section><section>'+text.plan()+'</section></div></div>'},
  (a,k)=>{if(a==='alles')kaufAlles();else if(a==='holz')kaufHolz(+k);else if(a==='mat'){const [i,n]=k.split('_').map(Number),m=[0,0,0];m[i]=n;kaufMat(m)}else if(a==='futter')K.bestellen(k);else if(a==='plan')BAU.kaufPlan(k);else for(const f of C.extraPlaene)f.klick(a,k)})};
H.ziele.push(()=>{if(H.drin!==handel)return [];const s=H.stelle(handel,[kasse]);return s||an()?[{label:'Kasse: einkaufen',tun:()=>C.fenster()}]:[]});
// Sack von der Palette im Hof von Hand nehmen (die Aktion „Ware verladen“ verdeckt sonst die Taste der Kirrung)
H.ziele.push(()=>{if(K.carry||WK.carry||!D.imHof())return [];let b=null,bd=3.1;for(const w of D.hofFutter()){const d=Math.hypot(w.x-PL.x,w.z-PL.z);if(d<bd){bd=d;b=w}}return b?[{label:K.itName(b)+' aufnehmen',tun:()=>K.aufnehmen(b)}]:[]});
// ---------- Kasse auf dem Schreibtisch und Schild ----------
handel.beiNah=e=>{if(C.g){e.G.add(C.g);return}const b=R0.M.kasten(),y=.98;b.box('matt',.4,.11,.38,10.78,y+.055,-5.28,0x2f3438);b.box('matt',.34,.09,.2,10.78,y+.15,-5.36,0x3c4348);b.box('matt',.3,.17,.03,10.78,y+.27,-5.4,0x22272a,0,.35);
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)b.box('matt',.045,.02,.035,10.66+i*.08,y+.12,-5.24+j*.05,i===3?0xc8452f:0xe8e4d8);b.box('matt',.36,.015,.02,10.78,y+.05,-5.085,0x9aa0a4);const G=C.g=b.gruppe(true);
  const s=new THREE.Mesh(new THREE.PlaneGeometry(.62,.2),new THREE.MeshLambertMaterial({map:signTex(['KASSE'],384,124,'#f3ead6','#8a2f1c')}));s.position.set(10.2,.72,-4.89);G.add(s);
  const w=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.34),new THREE.MeshLambertMaterial({map:signTex(['KASSE','im Büro'],480,148,'#f3ead6','#8a2f1c')}));w.position.set(9.0,1.75,-3.7);G.add(w);G.name='rv_kasse';e.G.add(G);G.updateMatrixWorld(true)};
// ---------- Futter-Palette auf dem Hof ----------
const FP={x:6.1,z:1.75};{const c=handel.welt(FP.x,FP.z),L=ISLE.lodge,alt=K.plaetze.map(p=>p.slice()),m={x:K.lager.x,z:K.lager.z};K.plaetze=alt.map(([x,z])=>{const p=handel.welt(FP.x+x-m.x,FP.z+z-m.z);return [p.x-L.x,p.z-L.z]});K.lager.x=c.x-L.x;K.lager.z=c.z-L.z;K.lager.h=.205;
  (handel.extra0=handel.extra0||[]).push({x0:FP.x-1.4,x1:FP.x+1.4,z0:FP.z-1.1,z1:FP.z+1.1,y0:0,y1:.35})}
let gerade=false;function palette(){if(gerade||typeof isleG==='undefined')return;const x=ISLE.lodge.x+K.lager.x,z=ISLE.lodge.z+K.lager.z,g=isleG.children.find(o=>o.isGroup&&Math.abs(o.position.x-x)<.01&&Math.abs(o.position.z-z)<.01&&o.children.length>5);if(!g)return;g.position.y=handel.y+.06;g.rotation.y=handel.ry;g.updateMatrixWorld(true);gerade=true}
{const _b=K.bestellen;K.bestellen=function(a){const n=K.ware.length,r=_b.apply(this,arguments);if(r&&K.ware.length>n)K.ware[K.ware.length-1].ry=handel.ry+Math.PI/2;return r}}
// ---------- Neuer Spielstand: zwei Säcke Mais im Trog der ersten Kirrung, Salzleckstein auf dem Pfahl daneben ----------
let start=false;function neuerStand(){if(start||!SAVE.gateDone)return;start=true;const b=SAVE.base;if(b&&(b.kirrung||b.revier)||K.trog.length||K.salz||K.ware.length)return;const t=wkNow();K.trog.push({art:'mais',menge:2,bis:t+K.ARTEN.mais.tage*1440,ein:null});K.salz=true;K.dirty=true;saveSoon('kirrung')}
C.neuerStand=()=>{start=false;neuerStand()};
let t=0;{const _u=updateAnimals;updateAnimals=function(dt){const r=_u.apply(this,arguments);if((t-=dt)<0&&started&&isIsle()){t=.6;palette();neuerStand()}return r}}
{const c=document.createElement('style');c.textContent='#rvFen button,#bauOv button,#bauBar button,#krgOv button,#krgCarry button,#mapPop .sec,#sleepOv button{min-height:44px!important}#rvFen:has(.ka){width:min(1160px,96vw);max-height:calc(100vh - 12px)}.ka .spalten{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.15fr) minmax(0,1fr);gap:10px;margin-top:8px;align-items:start}.ka section{background:rgba(255,246,234,.05);border:1px solid rgba(255,236,210,.16);border-radius:12px;padding:6px 10px 8px}.ka h3{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:2px 0 4px;font-size:18px;color:#e8c070}.ka h3 .sub{color:#fff6ea;font-weight:500}.ka section .it+h3{margin-top:10px}.ka .vier+h3,.ka .drei+h3{margin-top:10px}#rvFen .ka .it{padding:2px 0;gap:8px;min-height:48px}#rvFen .ka .it button{flex:0 0 auto;min-width:96px}.ka .vier{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.ka .drei{display:flex;gap:5px}#rvFen .ka .drei button{min-width:56px;padding:2px 4px}#rvFen .ka .vier button{min-width:0;padding:2px 4px}.ka small{display:block;font-size:13px;font-weight:500;opacity:.8;line-height:1.1}@media (max-width:999px),(max-height:520px){.ka .spalten{gap:6px}.ka section{padding:4px 6px 6px}#rvFen .ka .it button{min-width:72px;padding:2px 6px}#rvFen .ka .drei button{min-width:46px}.ka .drei{gap:3px}.ka h3{font-size:16px}.ka h3 .sub{font-size:13px}}@media (max-width:700px){.ka .spalten{grid-template-columns:1fr}}#mapPop.rvFl{max-width:330px;width:310px}#mapPop.rvFl{z-index:6}';document.head.appendChild(c)}
return C})();
