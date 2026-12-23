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
// ---------- Fenster ----------
let tab='liste';const punkt=(n,t)=>'<div class="it"><div class="t">'+n+'</div><span class="sub">'+t+'</span></div>',kn=(a,k,t,aus)=>'<button class="buy" style="min-width:58px" data-a="'+a+'" data-k="'+k+'"'+(aus?' disabled':'')+'>'+t+'</button>';
const text={
  liste(){const L=C.liste();if(!L.B.length)return '<div class="sub">Du hast keine offene Baustelle. Kauf einen Bauplan und such mit „Planen“ einen Platz.</div>';let h='<div class="sub">Das brauchen deine Baustellen noch:</div>';
    for(const b of L.B)h+=punkt('<b>'+b.name+'</b>',(b.holz?b.holz+' Holz':ART.map(([n],k)=>b.m[k]?b.m[k]+' '+n:'').filter(Boolean).join(' · ')));
    const f=[L.fh?L.fh+' Holz':''].concat(L.fm.map((n,k)=>n?n+' '+ART[k][0]:'')).filter(Boolean);h+=punkt('<b>Fahrten</b>',L.f?'etwa '+nenn(L.fahrten)+' '+dem(L.f):'Zum Fahren brauchst du ein Fahrzeug (Waffenschrank)');
    h+=f.length?punkt('<b>Noch zu kaufen</b>',f.join(' · ')):'<div class="it"><div class="t">Alles ist schon gekauft – auf dem Hof oder auf deinen Fahrzeugen.</div></div>';
    return h+(f.length?'<button class="big" data-a="alles"'+(L.preis>SH.money?' disabled':'')+'>Alles Fehlende kaufen · '+fmt(L.preis)+'</button>':'')},
  holz(){return '<div class="sub">'+fmt(PR.holz)+' je Holz · auf dem Hof liegen '+S.holz+'. Kleiner Hochsitz 9, Ansitzturm 18, Futterschale 4, Salzlecke 2.</div>'+[2,4,9,18].map(n=>'<div class="it"><div class="t"><b>'+n+' Holz</b></div>'+kn('holz',n,fmt(n*PR.holz),n*PR.holz>SH.money||n>D.platzHolz())+'</div>').join('')},
  mat(){return '<div class="sub">Ein Schlachthaus braucht je 10 Steine, Balken und Dachziegel (zusammen '+fmt(10*(PR.steine+PR.balken+PR.ziegel))+').</div>'+ART.map(([n,,p],k)=>'<div class="it"><div class="t"><b>'+n+'</b><div class="sub">'+fmt(p)+' je Paket · auf dem Hof '+S.mat[k]+'</div></div>'+[1,5,10].map(q=>kn('mat',k+'_'+q,'+'+q,q*p>SH.money||q>D.platzMat(k))).join('')+'</div>').join('')},
  futter(){const n=D.hofFutter().length,W=K.WILD,wirkt=a=>['sau','rot','dam','reh'].filter(q=>(K.ARTEN[a].w[q]||0)>=.25).map(q=>W[q]+(K.ARTEN[a].w[q]>=.95?' ++':K.ARTEN[a].w[q]>=.55?' +':'')).join(' · ');
    return '<div class="sub">Steht danach auf der Palette im Hof ('+n+' von '+K.plaetze.length+' Plätzen belegt). Von Hand trägst du einen Sack.</div>'+K.REIHE.filter(a=>a!=='reste').map(a=>{const A=K.ARTEN[a];return '<div class="it"><div class="t"><b>'+A.name+'</b><div class="sub">'+wirkt(a)+' · hält '+(A.tage||K.salzTage)+' Monate'+(a==='salz'?' (an der ersten Kirrung dauerhaft)':'')+'</div></div>'+kn('futter',a,fmt(A.preis),A.preis>SH.money)+'</div>'}).join('')+'<div class="sub">Schlachtreste gibt es kostenlos an jeder Schlachterei.</div>'},
  plan(){let h='<div class="sub">Ein Plan gilt für beliebig viele Bauten (Schlachthaus: bis zu 3). Gekaufte Pläne findest du unter „Planen“.</div>';for(const t of BAU.REIHE){const T=BAU.TYP[t],hat=BAU.plaene.includes(t),sp=!hat&&C.sperre(t);
      h+='<div class="it"><div class="t"><b>'+T.name+'</b><div class="sub">'+T.kurz+' · '+(T.mat||'braucht '+T.holz+' Holz')+'</div></div>'+(hat?'<button disabled>gekauft ✓</button>':sp?'<button disabled>🔒 '+(sp.name||'Forschung')+(sp.lv?' · ab Level '+sp.lv:'')+'</button>':kn('plan',t,fmt(T.plan),T.plan>SH.money))+'</div>'}
    return h+C.extraPlaene.map(f=>f.zeile()).join('')}};
C.sperre=t=>typeof TLPROG!=='undefined'?TLPROG.sperre('bauplan',t):null;C.extraPlaene=[];   // Lodge: {zeile() → HTML, klick(k)}
const TABS=[['liste','Einkaufsliste'],['holz','Holz'],['mat','Baumaterial'],['futter','Futter und Salz'],['plan','Baupläne']];
const kasse={x:10.2,z:-5.3,r:2.1},an=()=>H.drin===handel&&Math.hypot(handel.lokal(PL.x,PL.z).x-kasse.x,handel.lokal(PL.x,PL.z).z-kasse.z)<3.4;
C.fenster=function(k){tab=k||(alle().length?'liste':BAU.plaene.length?'holz':'plan');H.auf(()=>{if(!an())return null;shopLoad();return '<div class="row"><h2>Kasse · Werkstoffhof Haasenbrück</h2><span class="sub">Konto '+fmt(SH.money)+'</span><button class="x" data-a="zu">✕ Schließen</button></div><div class="row tabs">'+TABS.map(([k,n])=>'<button data-a="tab" data-k="'+k+'"'+(k===tab?' class="on"':'')+'>'+n+'</button>').join('')+'</div>'+text[tab]()},
  (a,k)=>{if(a==='tab')tab=k;else if(a==='alles')kaufAlles();else if(a==='holz')kaufHolz(+k);else if(a==='mat'){const [i,n]=k.split('_').map(Number),m=[0,0,0];m[i]=n;kaufMat(m)}else if(a==='futter')K.bestellen(k);else if(a==='plan')BAU.kaufPlan(k);else for(const f of C.extraPlaene)f.klick(a,k)})};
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
{const c=document.createElement('style');c.textContent='#rvFen button,#bauOv button,#bauBar button,#krgOv button,#krgCarry button,#mapPop .sec,#sleepOv button{min-height:44px!important}#rvFen .tabs{gap:6px}@media (max-height:520px){#rvFen .tabs button{padding:4px 9px}}#mapPop.rvFl{max-width:330px;width:310px}#mapPop.rvFl{z-index:6}';document.head.appendChild(c)}
return C})();
