'use strict';
// ===================== Treeline – Geschoss-Test (nur Prüfseite test/organe.html) =====================
// Vereinfachte Wundballistik: Geschoss fliegt in kleinen Schritten durch das Stück. Je Stoff (Wildbret, Lunge, Knochen …)
// bremst es nach dem Staudruck-Gesetz (Dichte · Querschnitt · v²), pilzt ab einer Mindestgeschwindigkeit auf, verliert Masse
// (Teilmantel/Zerlegung → Splitter), wird an Knochen leicht abgelenkt. Am Ende: Durchschuss oder Steckschuss.
// Keine Wirkung im Spiel – nur zum Vergleichen.

// Waffen wie im Spiel (world.js WEAPONS): Kaliber, Geschossgewicht, v0, Abbremsung k (v = v0·(1 − k·d))
const GW={
  r222:{n:'.222 Rem',d:5.7,m:3.6,v0:960,k:.0011},
  w65:{n:'6,5 Creedmoor',d:6.7,m:9.1,v0:850,k:.0005},
  r308:{n:'.308 Win',d:7.8,m:11.7,v0:820,k:.0007},
  kipp:{n:'7×65 R',d:7.2,m:11.2,v0:800,k:.0008},
  r3006:{n:'.30-06',d:7.8,m:11.7,v0:870,k:.0007},
  m300:{n:'.300 Win Mag',d:7.8,m:11.7,v0:900,k:.0006},
  r93:{n:'9,3×62',d:9.3,m:18.5,v0:740,k:.0011}};
// Geschossarten wie im Shop: Aufpilz-Faktor, Restgewicht, Mindestgeschwindigkeit fürs Aufpilzen, Aufpilz-Weg, Splitter, Ablenkung an Knochen (Grad)
const GT={
  tm:{n:'Teilmantel',dx:1.9,ret:.68,vmin:430,lexp:.025,frag:7,defl:7},
  bf:{n:'Bleifrei Deformation',dx:2,ret:.97,vmin:560,lexp:.04,frag:0,defl:3},
  kz:{n:'Kupfer-Zerlegung',dx:1.3,ret:.6,vmin:520,lexp:.012,frag:10,defl:5}};
// Stoffe: Dichte (g/cm³), Widerstandsbeiwert
const STOFF={wild:[1.05,.38],herz:[1.06,.38],lungeL:[.45,.38],lungeR:[.45,.38],drossel:[.5,.38],zwerch:[1.05,.38],leber:[1.06,.38],niere:[1.05,.38],milz:[1.05,.38],
  magen:[1,.38],gescheide:[1,.38],gehirn:[1.04,.38]};
const KNOCHEN_D=[1.9,1.1];
const RICHTUNG=[['kamera','aus Blickrichtung'],['breit','breit (quer)'],['schraegV','schräg von vorn'],['schraegH','schräg von hinten'],['spitzV','spitz von vorn'],['spitzH','spitz von hinten']];
const GS={w:'r308',t:'tm',dist:100,dir:'breit',hoch:0,last:null,log:[]};
let gsObj=null;
const fmt=(x,n)=>x.toLocaleString('de-DE',{maximumFractionDigits:n||0,minimumFractionDigits:n||0});
function rng(seed){let a=seed>>>0;return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// Liegt ein Weltpunkt im Körper (Rumpf, Hals, Kopf)?
function imKoerper(pw){const s=A.V.s,M=A.M,z=pw.z/s,y=pw.y/s,x=pw.x/s;if(z<M.z0||z>M.z1)return false;if(y<M.B(z)||y>M.T(z))return false;return Math.abs(x-M.cx(z))<M.hw(z,y)}
// Strecken je Teil entlang eines Strahls (Eintritt/Austritt paarweise, einzelne Treffer = dünne Haut)
function strecken(o,dir){ray.set(o,dir);ray.far=4;const hs=ray.intersectObjects(A.parts,false);ray.far=Infinity;const by=new Map();
  for(const h of hs){if(!by.has(h.object))by.set(h.object,[]);by.get(h.object).push(h.distance)}
  const out=[];for(const [m,ts] of by){ts.sort((a,b)=>a-b);const k=m.userData.part,bone=PART[k].g==='bone';
    for(let i=0;i<ts.length;i+=2){const a=ts[i],b=i+1<ts.length?ts[i+1]:ts[i]+.004,sc=A.V.s;
      // Schädel ist eine Schale (ca. 1 cm Knochen), innen Gehirn bzw. Gewebe
      if(k==='schaedel'&&b-a>.025*sc){const th=.012*sc;out.push({m,k,bone,a,b:a+th},{m,k,bone,a:b-th,b})}else out.push({m,k,bone,a,b})}}return out}
function stoffAt(iv,t){let best=null;for(const s of iv){if(t<s.a||t>s.b)continue;if(!best||(s.bone&&!best.bone)||(s.bone===best.bone&&(STOFF[s.k]||KNOCHEN_D)[0]>(STOFF[best.k]||KNOCHEN_D)[0]))best=s}return best}
function dreh(dir,deg,r){const ax=V3(r()-.5,r()-.5,r()-.5).cross(dir).normalize();return dir.clone().applyAxisAngle(ax,deg*Math.PI/180).normalize()}

// ---------- Schuss berechnen ----------
function feuer(P0,dir){if(!A)return null;clearShot();
  const W0=GW[GS.w],T0=Object.assign({},GT[GS.t],GS.w==='r222'&&typeof ANA!=='undefined'?ANA.T222[GS.t]||{}:{});
  const r=rng(Math.round(P0.x*1e4)*73856093^Math.round(P0.y*1e4)*19349663^Math.round(P0.z*1e4)*83492791^GS.w.length*977^GS.t.charCodeAt(0)*31^GS.dist);
  const vImp=W0.v0*(1-Math.min(.6,W0.k*GS.dist)),m0=W0.m/1000,d0=W0.d/1000,E0=.5*m0*vImp*vImp;
  // Eintritt suchen: von weit vorn entlang der Flugbahn
  dir=dir.clone().normalize();const start=P0.clone().addScaledVector(dir,-1.6);let tIn=-1;
  for(let t=0;t<3.2;t+=.004){const p=start.clone().addScaledVector(dir,t);if(imKoerper(p)){tIn=t;break}}
  const res={w:W0,t:T0,vImp,E0,dist:GS.dist,richt:GS.dir,hoch:GS.hoch,miss:false,weg:[],splitter:[],durch:false};
  if(tIn<0){res.miss=true;zeigen(res,null);return res}
  // Schritt für Schritt
  let o=start.clone().addScaledVector(dir,tIn-.003),iv=strecken(o,dir),t=0,v=vImp,m=m0,d=d0,e=0,fragDone=false,drin=false,left=0,lastBone=null,cm=0;
  const ds=.002,pts=[o.clone()],rad=[d0/2],seen=new Set(),add=(n,k,bone)=>{if(!seen.has(n)){seen.add(n);res.weg.push({n,k,bone,cm:Math.round(cm*100)})}};
  let pIn=null,pOut=null,stopIn=null,eAbg=0,frags=[];const acc=(typeof ANA!=='undefined')?ANA.musAcc(vImp):null;
  for(let i=0;i<2000;i++){t+=ds;const p=o.clone().addScaledVector(dir,t),seg=stoffAt(iv,t),koerper=imKoerper(p);
    let rho=0,cd=0,bone=false,name=null;
    if(seg){bone=seg.bone;[rho,cd]=bone?KNOCHEN_D:STOFF[seg.k];name=partName(seg.m)}else if(koerper){[rho,cd]=STOFF.wild;name='Wildbret'}
    if(!rho){if(drin){left+=ds;if(left>.04&&!iv.some(s=>s.b>t)){pOut=o.clone().addScaledVector(dir,t-left);res.durch=true;break}}if(t>3.5)break;continue}
    if(!drin){drin=true;pIn=p.clone()}left=0;cm+=ds;if(name)add(name,seg?seg.k:'wild',bone);
    // Aufpilzen und Masseverlust
    const rate=clamp((v-.6*T0.vmin)/(.4*T0.vmin),0,1);if(rate>0&&e<1){e=Math.min(1,e+ds/T0.lexp*rate*(bone?4:rho<.6?.45:1))}
    d=d0*(1+(T0.dx-1)*e);const mNew=m0*(1-(1-T0.ret)*e);
    if(T0.frag&&!fragDone&&e>.5){fragDone=true;frags=splitter(p,dir,v,T0,r,res)}
    m=Math.min(m,mNew);
    // Abbremsen (Staudruck) – Knochen bremsen stärker
    const A2=Math.PI*d*d/4,Ev=.5*m*v*v,dv=rho*1000*cd*A2/(2*m)*v*ds,v1=v;v=Math.max(0,v-dv);eAbg+=Ev-.5*m*v*v;if(acc)acc.step(p,Ev-.5*m*v*v,ds,bone?seg.k:null,v1);
    // Ablenkung beim Eintritt in einen Knochen
    if(bone&&seg.m!==lastBone){lastBone=seg.m;const ndir=dreh(dir,T0.defl*(.4+r()*.9)*(e>.5?1.3:1),r);dir=ndir;o=p.clone().addScaledVector(dir,-.05);t=.05;iv=strecken(o,dir)}
    if(!bone)lastBone=null;
    if(i%4===0){pts.push(o.clone().addScaledVector(dir,t));rad.push(Math.min(.03*A.V.s*A.Lb,(d/2)*(1.3+5*clamp(dv/(vImp*.004),0,2.5))))}
    if(v<(typeof ANA!=='undefined'?ANA.vStop(m0):55)){stopIn=name;pOut=o.clone().addScaledVector(dir,t);break}}
  pts.push((pOut||o.clone().addScaledVector(dir,t)).clone());rad.push(d/2);
  Object.assign(res,{pIn,pOut,vEnd:v,mEnd:m,dEnd:d,e,stopIn,eAbg:res.durch?E0-.5*m*v*v:E0,cm:Math.round(cm*100),frags});
  res.aus=res.durch?Math.max(d*1000*(1+.9*e)*(v>300?1.3:1),W0.d*1.1)/10:0;
  // Muskeln: zerstörte Teilstücke und Wertverlust (gleiche Rechnung wie im Spiel)
  if(acc&&A.mus){const t0=performance.now();for(const [a,b] of frags)acc.frag(a,b);const s=A.V.s;
    res.musLoss=ANA.volKg(ANA.musEval(A.mus,acc.S.map(x=>({p:A.g.worldToLocal(x.p.clone()),rD:x.rD/s,rB:x.rB/s,f:x.f}))),s);
    res.musV=ANA.musValue(A.kk,ANA.KG_TYP[A.kk],res.musLoss,A.src==='fox'?ANA.balgLossOf({durch:res.durch,aus:res.aus,spl:res.splitter}):0);
    const mn=acc.S.filter(x=>!x.f);res.musDmg={P:mn.map(x=>x.p),rD:mn.map(x=>x.rD),rB:mn.map(x=>x.rB),F:frags.map(([a,b])=>({P:[a,b],rD:[.005,.005],rB:[.02,.02]}))};res.musMs=Math.round(performance.now()-t0)}
  GS.log.unshift(res);GS.log.length=Math.min(GS.log.length,4);zeichnen(res,pts,rad,start,dir);zeigen(res);return res}
// Splitter: kleine Teile im Kegel, kurze Wege, was sie treffen
function splitter(p,dir,v,T0,r,res){const out=[],n=T0.frag,Lmax=(GS.t==='kz'?.16:.11)*Math.pow(v/800,1.4)*Math.max(.6,A.V.s);
  for(let i=0;i<n;i++){const dd=dreh(dir,12+r()*28,r),L=Lmax*(.4+r()*.6);ray.set(p,dd);ray.far=L;const hs=ray.intersectObjects(A.parts,false);ray.far=Infinity;
    let end=L;for(let t=.005;t<L;t+=.005){if(!imKoerper(p.clone().addScaledVector(dd,t))){end=t;break}}
    for(const h of hs){if(h.distance>end)break;const nm=partName(h.object);if(!res.splitter.includes(nm))res.splitter.push(nm)}
    out.push([p.clone(),p.clone().addScaledVector(dd,end)])}return out}

// ---------- Zeichnen ----------
function zeichnen(res,pts,rad,start,dir){const g=new THREE.Group(),H=A.Lb*A.V.s;
  const mat=(c,op,dt)=>new THREE.MeshBasicMaterial({color:c,transparent:op<1,opacity:op,depthTest:dt!==false});
  // Flugbahn vor dem Einschuss
  if(res.pIn){const v=res.pIn.clone().sub(start),c=new THREE.Mesh(new THREE.CylinderGeometry(H*.004,H*.004,v.length(),6),mat(0xffe0a0,.6));c.position.copy(start).addScaledVector(v,.5);c.quaternion.setFromUnitVectors(V3(0,1,0),v.clone().normalize());g.add(c)}
  // Wundkanal mit wechselnder Dicke (dicker, wo viel Energie abgegeben wird)
  if(pts.length>2){const P=[pts[0]];const R=[rad[0]];for(let i=1;i<pts.length;i++)if(pts[i].distanceTo(P[P.length-1])>1e-4){P.push(pts[i]);R.push(rad[i])}
    if(P.length>2){const core=new THREE.Mesh(tubeVar(P,R.map(x=>Math.max(x*.45,H*.006)),Math.min(160,P.length*2),8),mat(0xff2a1a,1,false));core.renderOrder=6;g.add(core);
      const halo=new THREE.Mesh(tubeVar(P,R.map(x=>Math.max(x,H*.012)),Math.min(160,P.length*2),10),mat(0xff7a3a,.32,false));halo.renderOrder=5;g.add(halo)}}
  for(const [a,b] of res.frags||[]){const v=b.clone().sub(a);if(v.length()<1e-4)continue;const c=new THREE.Mesh(new THREE.CylinderGeometry(H*.0035,H*.0035,v.length(),5),mat(0xffb020,.95,false));c.position.copy(a).addScaledVector(v,.5);c.quaternion.setFromUnitVectors(V3(0,1,0),v.normalize());c.renderOrder=7;g.add(c)}
  const dot=(p,r,col)=>{if(!p)return;const m=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),mat(col,1,false));m.position.copy(p);m.renderOrder=8;g.add(m)};
  dot(res.pIn,Math.max(res.w.d/2000,H*.012),0x5a0000);
  if(res.durch)dot(res.pOut,Math.max(res.dEnd*.8,H*.018),0x8a0000);else dot(res.pOut,H*.02,0xffd27a);
  if(res.musDmg&&(typeof ANA!=='undefined')){const z=ANA.musDamageMesh(res.musDmg,H);z.userData.musZone=1;z.visible=showMus;g.add(z)}
  scene.add(g);gsObj=g;shotObj=g}
// ---------- Anzeige ----------
function zeigen(res){const el=$('hits');el.style.display='block';
  const kopf='<b>'+res.w.n+' · '+res.t.n+' '+fmt(res.w.m,1)+' g</b> · '+res.dist+' m · '+richtName(res.richt)+(res.hoch&&res.richt!=='kamera'?' · '+res.hoch+'° von oben':'');
  if(res.miss){el.innerHTML=kopf+'<div><b>Vorbei</b> – die Flugbahn trifft das Stück nicht.</div>'+vergleich();return}
  const weg=res.weg.map((h,i)=>'<span class="h"><i style="background:'+(h.k==='wild'?'#7a4a32':hex(PART[h.k].c))+'"></i>'+(i+1)+'. '+h.n+'</span>').join('');
  const mPct=Math.round(res.mEnd/(res.w.m/1000)*100),dmm=fmt(res.dEnd*1000,1);
  let erg;
  if(res.durch){const aus=Math.max(res.dEnd*1000*(1+.9*res.e)*(res.vEnd>300?1.3:1),res.w.d*1.1);
    erg='<b style="color:#7fc46a">Durchschuss</b> nach '+res.cm+' cm · Ausschuss ≈ '+fmt(aus/10,1)+' cm · Rest '+fmt(res.vEnd)+' m/s ('+fmt(.5*res.mEnd*res.vEnd*res.vEnd)+' J)'}
  else erg='<b style="color:#ffb35a">Steckschuss</b> – steckt nach '+res.cm+' cm '+(res.stopIn?'in '+res.stopIn:'');
  const pilz=res.e<.15?'nicht aufgepilzt (zu langsam für '+res.t.n+')':'aufgepilzt auf '+dmm+' mm';
  el.innerHTML=kopf+' · Auftreffen '+fmt(res.vImp)+' m/s, '+fmt(res.E0)+' J'+
    '<div class="l">'+weg+'</div>'+(res.splitter.length?'<div style="margin-top:3px">Splitter treffen: '+res.splitter.join(', ')+'</div>':'')+
    '<div style="margin-top:3px">'+erg+'</div><div>Im Stück abgegeben '+Math.round(res.eAbg/res.E0*100)+' % · '+pilz+' · Restgewicht '+fmt(res.mEnd*1000,1)+' g ('+mPct+' %)</div>'+
    (res.musV?ANA.cutsHTML(res.musV)+'<div style="font-size:13px;opacity:.6">Gewicht wie ein mittleres Stück ('+fmt(ANA.KG_TYP[A.kk],1)+' kg). Dunkelrot = zerstört, rosa = Bluterguss – zu sehen mit „Muskeln“.</div>':'')+vergleich()}
function richtName(k){const r=RICHTUNG.find(x=>x[0]===k);return r?r[1]:k}
function vergleich(){const L=GS.log.filter(x=>!x.miss);if(L.length<1)return '';
  return '<div style="margin-top:6px;opacity:.85;font-size:15px"><b>Letzte Schüsse:</b><br>'+L.map(x=>x.w.n+' '+x.t.n.split(' ')[0]+' · '+x.dist+' m · '+richtName(x.richt)+' → '+(x.durch?'Durchschuss':'Steckschuss')+', '+Math.round(x.eAbg/x.E0*100)+' % abgegeben'+(x.musV?', Wildbret −'+Math.round(x.musV.lost)+' $':'')).join('<br>')+'</div>'}

// ---------- Zielen ----------
function richtungsVektor(){const sg=cam.position.x>=orb.c.x?1:-1;let d;
  switch(GS.dir){case 'breit':d=V3(-sg,0,0);break;case 'schraegV':d=V3(-sg*.707,0,-.707);break;case 'schraegH':d=V3(-sg*.707,0,.707);break;case 'spitzV':d=V3(0,0,-1);break;case 'spitzH':d=V3(0,0,1);break;
    default:d=V3(0,0,0);cam.getWorldDirection(d);return d}
  d.y=-Math.tan(GS.hoch*Math.PI/180);return d.normalize()}
// Zielpunkt: angetippte Stelle in der Körpermitte (Ebene durch die Mitte, quer zur Blickrichtung)
tapShot=function(x,y){if(!A)return;ray.setFromCamera({x:x/innerWidth*2-1,y:-(y/innerHeight)*2+1},cam);
  const n=V3(0,0,0);cam.getWorldDirection(n);const plane=new THREE.Plane().setFromNormalAndCoplanarPoint(n,orb.c),p=V3(0,0,0);if(!ray.ray.intersectPlane(plane,p))return;
  GS.last=p.clone();return feuer(p,richtungsVektor())};
// Alte Schnittstelle (Browsertests): Punkt in Modellmaßen, breit von links (+1) oder rechts (−1)
shootAt=function(zL,yL,side){if(!A)return null;const s=A.V.s,p=V3(A.M.cx(zL),yL,zL).multiplyScalar(s);GS.last=p.clone();
  const keep=GS.dir;GS.dir='breit';const sg0=cam.position.x>=orb.c.x?1:-1;let d=richtungsVektor();if(side&&side!==sg0)d.x=-d.x;GS.dir=keep;
  const r=feuer(p,d);if(r&&!r.miss){r.side=side;r.list=r.weg.filter(h=>h.k!=='wild').map(h=>({n:h.n,c:PART[h.k].c,k:h.k}))}return r};
function nochmal(){if(GS.last)feuer(GS.last.clone(),richtungsVektor());else hint('Erst mit „Testschuss“ aufs Stück tippen',2.5)}

// ---------- Bedienfeld ----------
{const box=document.createElement('div');
  box.innerHTML='<h3>Geschoss</h3>'+
    '<select id="gsW">'+Object.entries(GW).map(([k,w])=>'<option value="'+k+'"'+(k===GS.w?' selected':'')+'>'+w.n+' · '+fmt(w.m,1)+' g</option>').join('')+'</select>'+
    '<div class="row" style="margin-top:5px">'+Object.entries(GT).map(([k,t])=>'<button data-gt="'+k+'" class="'+(k===GS.t?'on':'')+'">'+({tm:'TM',bf:'Bleifrei',kz:'Zerleg.'})[k]+'</button>').join('')+'</div>'+
    '<div class="lab">Entfernung <b id="gsDl">'+GS.dist+' m</b></div><input id="gsD" type="range" min="25" max="300" step="25" value="'+GS.dist+'">'+
    '<h3 style="margin-top:6px">Winkel</h3><select id="gsR">'+RICHTUNG.map(([k,n])=>'<option value="'+k+'"'+(k===GS.dir?' selected':'')+'>'+n+'</option>').join('')+'</select>'+
    '<div class="lab">von oben <b id="gsHl">'+GS.hoch+'°</b></div><input id="gsH" type="range" min="0" max="45" step="5" value="'+GS.hoch+'">';
  const side=$('side'),pr=$('shotBtn').parentElement;side.insertBefore(box,pr);
  const css=document.createElement('style');css.textContent='#side select{width:100%;font:inherit;font-size:17px;color:var(--ink);background:rgba(255,246,234,.08);border:1px solid var(--line);border-radius:10px;padding:7px 8px}#side select option{color:#000}#side input[type=range]{width:100%;accent-color:#c8461f}#side .lab{font-size:15px;margin-top:6px;opacity:.85}#hits{max-height:42vh;overflow-y:auto;font-size:16px;line-height:1.25;padding:7px 12px}';document.head.appendChild(css);
  const nb=document.createElement('button');nb.id='againBtn';nb.textContent='Nochmal (gleiche Stelle)';$('clrBtn').parentElement.insertBefore(nb,$('clrBtn'));$('clrBtn').parentElement.style.flexDirection='column';
  nb.onclick=nochmal;
  $('gsW').onchange=e=>GS.w=e.target.value;$('gsR').onchange=e=>GS.dir=e.target.value;
  $('gsD').oninput=e=>{GS.dist=+e.target.value;$('gsDl').textContent=GS.dist+' m'};$('gsH').oninput=e=>{GS.hoch=+e.target.value;$('gsHl').textContent=GS.hoch+'°'};
  document.querySelectorAll('[data-gt]').forEach(b=>b.onclick=()=>{GS.t=b.dataset.gt;document.querySelectorAll('[data-gt]').forEach(x=>x.classList.toggle('on',x===b))});
  // Testschuss geht jetzt aus jeder Ansicht
  $('shotBtn').onclick=()=>{shotMode=!shotMode;$('shotBtn').classList.toggle('on',shotMode);$('shotBtn').textContent=shotMode?'Testschuss aktiv':'Testschuss';
    hint(shotMode?'Tippe auf das Stück – Winkel und Geschoss stellst du oben ein':'',3)};
  $('clrBtn').onclick=()=>{clearShot();GS.log.length=0}}
Object.assign(window.OT,{shootAt,tapShot,feuer,GS,nochmal,dirVec:richtungsVektor});
