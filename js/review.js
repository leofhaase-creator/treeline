'use strict';
// ===================== Shot Review: Treffer am durchsichtigen Stück ansehen =====================
// Beim Treffer wird das Stück in genau der Haltung kopiert, dazu Einschuss, Ausschuss und der Weg der Kugel (in Tierkoordinaten).
const reviews=[];let revOpen=false,revI=0,revXray=true,revList=null,revMus=false,revFur='halb',revOrg=true,revBone=true;
try{revMus=localStorage.getItem('treeline-revmus')==='1';const v=JSON.parse(localStorage.getItem('treeline-revshow')||'null');if(v){revFur=['halb','an','aus'].includes(v.f)?v.f:'halb';revOrg=v.o!==0;revBone=v.b!==0}}catch(e){}
function revShowSave(){try{localStorage.setItem('treeline-revshow',JSON.stringify({f:revFur,o:revOrg?1:0,b:revBone?1:0}))}catch(e){}}
const RL=()=>revList||reviews;
const ORG_COL={lunge:0x3d86d6,herz:0xe8524a,leber:0x8a4038,niere:0x1d4a66,pansen:0x3f9a45};
const ORG_SHAPE={lunge:[.21,.56,.25,.4],herz:[.17,.3,.13,.24],leber:[.5,.55,.11,.3],niere:[.62,.88,.075,.09],pansen:[.74,.45,.27,.42]};
const ORG_PRIO=['herz','wirbel','lunge','niere','leber','pansen','keule','muskel','krell'];
// Weg der Kugel durch das Stück: Ausschuss = letzte Trefferfläche, wenn man von hinten zurück auf den Einschuss schaut
function bulletPath(a,h,dir){
  const D=dir.clone().normalize(),far=h.point.clone().addScaledVector(D,6),back=D.clone().multiplyScalar(-1);
  let exitW=null;
  try{ray.set(far,back);const hs=ray.intersectObject(a.g,true).filter(x=>x.object&&x.object.userData&&x.object.userData.zone&&x.distance<5.98);if(hs.length)exitW=hs[0].point.clone()}catch(e){}
  const f=bodyFrame(a),inL=a.g.worldToLocal(h.point.clone());
  if(!exitW||exitW.distanceTo(h.point)<.02){const dl=a.g.worldToLocal(h.point.clone().add(D)).sub(inL).normalize();return {inL,outL:inL.clone().addScaledVector(dl,(f.yT-f.yB)*.7),f}}
  return {inL,outL:a.g.worldToLocal(exitW),f};
}
// Organe entlang des Schusskanals (Seitenansicht), das wichtigste entscheidet
// Mit 3D-Organen: Schusskanal punktweise prüfen, ob er in Herz, Lunge, Leber, Niere oder Pansen liegt
function organsOnPath(a,p){
  const seen=[],push=o=>{if(seen[seen.length-1]!==o)seen.push(o)};
  const O3=(a.organs3d||[]).map(o=>{const m=new THREE.Matrix4().multiplyMatrices(o.bone.matrixWorld,o.rel);return {n:o.n,inv:m.clone().invert()}});
  a.g.updateMatrixWorld(true);
  for(let i=0;i<=24;i++){const q=p.inL.clone().lerp(p.outL,i/24);
    if(O3.length){const w=a.g.localToWorld(q.clone());let hit=null;
      for(const o of O3){const l=w.clone().applyMatrix4(o.inv);if(l.lengthSq()<1&&(!hit||ORG_PRIO.indexOf(o.n)<ORG_PRIO.indexOf(hit)))hit=o.n}
      if(hit){push(hit);continue}
      const r=organAt(a,q);push(r==='herz'||r==='lunge'?'muskel':r==='leber'||r==='niere'?'pansen':r);continue}
    push(organAt(a,q))}
  return seen}
function bestOrgan(list){let b=list[0];for(const o of list)if(ORG_PRIO.indexOf(o)>=0&&(ORG_PRIO.indexOf(b)<0||ORG_PRIO.indexOf(o)<ORG_PRIO.indexOf(b)))b=o;return b}
// Stück kopieren: die Verknüpfung zum lebenden Tier (userData.animal) vorher abnehmen – Three.js kopiert userData per JSON
function cloneAnimal(a){
  const keep=a.g.userData;a.g.userData={};let g=null;
  try{g=THREE.SkeletonUtils.clone(a.g)}catch(e){try{g=a.g.clone(true)}catch(_){g=null}}
  a.g.userData=keep;if(!g)return null;g.position.set(0,0,0);g.rotation.set(0,0,0);return g;
}
function recordShot(a,h,dir,zone,path,onPath,miss){
  const g=cloneAnimal(a);if(!g)return null;
  const r={g,o3:(a.organs3d||[]).map(o=>({n:o.n,b:o.bone.name,rel:o.rel})),miss:miss||null,name:a.k.name,age:a.ageLabel,kg:a.kg,zone,onPath,path,dist:Math.round(h.distance),weapon:W().name,ammo:ammoName(),result:'',time:clockText(),
    ax:a.g.position.x,az:a.g.position.z,tag:typeof tdTag==='function'?tdTag():null,kk:Object.keys(KINDS).find(k=>KINDS[k]===a.k)||a.kk};
  Object.defineProperty(r,'animal',{value:a,enumerable:false,writable:true});reviews.push(r);if(reviews.length>20)reviews.shift();revI=reviews.length-1;return r;
}
function recordMiss(o,dir,dist){
  let best=null;
  for(const a of animals){if(a.removed)continue;const f=bodyFrame(a),c=a.g.localToWorld(new THREE.Vector3(0,(f.yB+f.yT)/2,(f.zf+f.zr)/2)),t=c.clone().sub(o).dot(dir);if(t<0)continue;
    const p=o.clone().addScaledVector(dir,t),d=p.distanceTo(c);if(d<4&&(!best||d<best.d))best={a,d,t,p,c,f}}
  if(!best)return null;
  const a=best.a,f=best.f,Lw=(f.zf-f.zr)*a.g.scale.x*1.1,inL=a.g.worldToLocal(o.clone().addScaledVector(dir,best.t-Lw)),outL=a.g.worldToLocal(o.clone().addScaledVector(dir,best.t+Lw));
  const off=a.g.worldToLocal(best.p.clone()).sub(a.g.worldToLocal(best.c.clone())),cm=Math.round(best.d*100);
  const dirs=[];if(Math.abs(off.y)>.05)dirs.push(off.y>0?'zu hoch':'zu tief');if(Math.abs(off.z)>.05)dirs.push(off.z>0?'zu weit vorn':'zu weit hinten');
  return recordShot(a,{distance:best.t},dir,'vorbei',{inL,outL,f},[],{cm,txt:dirs.join(' und ')||'knapp daneben'});
}
// ---------- Szene ----------
const revScene=new THREE.Scene();revScene.background=new THREE.Color(0x1a1714);
const revCam=new THREE.PerspectiveCamera(40,1,.01,200);
revScene.add(new THREE.HemisphereLight(0xfff2e0,0x403830,1.1));
const revSun=new THREE.DirectionalLight(0xffffff,.9);revSun.position.set(3,5,4);revScene.add(revSun);
const revFloor=new THREE.Mesh(new THREE.CircleGeometry(4,48),new THREE.MeshStandardMaterial({color:0x2a2520,roughness:1}));revFloor.rotation.x=-Math.PI/2;revScene.add(revFloor);
const revBullet=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshBasicMaterial({color:0xffd27a}));
let revRoot=null,revObj=null;const orb={yaw:-Math.PI/2,pitch:.18,dist:3,c:new THREE.Vector3()};
function revMat(m,col,op){const x=new THREE.MeshStandardMaterial({color:col,roughness:.55,metalness:0,transparent:op<1,opacity:op});return x}
function buildReview(){
  if(revRoot)revScene.remove(revRoot);
  const r=RL()[revI];if(!r)return;
  revRoot=new THREE.Group();revScene.add(revRoot);
  const g=r.g;revRoot.add(g);
  const f=r.path.f,H=f.yT-f.yB,L=f.zf-f.zr,wid=H*.3,P=(u,v)=>new THREE.Vector3(0,f.yB+v*H,f.zf-u*L);
  // Fell durchsichtig (Röntgen) oder normal
  revXray=revFur==='halb';
  g.traverse(o=>{if(o.isMesh&&o.userData&&!o.userData.ana&&!o.userData.zone){if(o.userData.revVis==null)o.userData.revVis=o.visible;o.visible=o.userData.revVis&&revFur!=='aus'}});
  g.traverse(o=>{if(!o.isMesh||!o.material||o.material.visible===false||(o.userData&&o.userData.ana))return;
    if(!o.userData.revOrig)o.userData.revOrig=o.material;
    if(revXray){const ms=Array.isArray(o.userData.revOrig)?o.userData.revOrig:[o.userData.revOrig];
      const cl=ms.map(m=>{const c=m.clone();c.transparent=true;c.opacity=.22;c.depthWrite=false;return c});o.material=Array.isArray(o.userData.revOrig)?cl:cl[0];o.renderOrder=3}
    else{o.material=o.userData.revOrig;o.renderOrder=0}});
  // Körperhülle aus den Trefferkörpern des Stücks (als Ellipsoide), damit die Organe innen bleiben
  g.updateMatrixWorld(true);const hull=[];
  g.traverse(o=>{if(!o.isMesh||!o.userData||!(o.userData.zone==='body'||o.userData.zone==='vital')||!o.geometry)return;
    try{const gb=o.geometry;if(!gb.boundingBox&&gb.computeBoundingBox)gb.computeBoundingBox();const bb=gb.boundingBox;if(!bb)return;
      hull.push({inv:new THREE.Matrix4().copy(o.matrixWorld).invert(),c:bb.min.clone().add(bb.max).multiplyScalar(.5),h:bb.max.clone().sub(bb.min).multiplyScalar(.5)})}catch(e){}});
  const inside=(wp,thr)=>{for(const q of hull){const l=wp.clone().applyMatrix4(q.inv).sub(q.c);if((l.x/q.h.x)**2+(l.y/q.h.y)**2+(l.z/q.h.z)**2<thr)return true}return false};
  const DIRS=[];for(let i=0;i<26;i++){const t=Math.acos(1-2*(i+.5)/26),ph=i*2.39996;DIRS.push(new THREE.Vector3(Math.sin(t)*Math.cos(ph),Math.cos(t),Math.sin(t)*Math.sin(ph)))}
  // Organ so weit verkleinern (und zur Körpermitte schieben), bis seine ganze Oberfläche im Körper liegt
  const fit=m=>{try{fit0(m)}catch(e){m.scale.multiplyScalar(.7)}};
  const fit0=m=>{if(!hull.length){m.scale.multiplyScalar(.7);return}
    const c0=m.position.clone(),mid=P(.5,.5),s0=m.scale.clone();
    for(let step=0;step<14;step++){let ok=true;
      for(const d of DIRS){const lp=new THREE.Vector3(d.x*m.scale.x,d.y*m.scale.y,d.z*m.scale.z).add(m.position);if(!inside(g.localToWorld(lp),.6)){ok=false;break}}
      if(ok)return;
      m.scale.multiplyScalar(.88);if(step>=4)m.position.lerp(mid,.12)}
    m.scale.copy(s0).multiplyScalar(.25);m.position.copy(c0).lerp(mid,.5)};
  // Organe wie auf der Schusszeichen-Tafel
  const org=new THREE.Group();g.add(org);
  if(r.ana&&typeof ANA!=='undefined'){ANA.review(g,r.ana,H,{mus:revMus,org:revOrg,bone:revBone,fur:revFur})}
  else if(r.o3&&r.o3.length){
    for(const o of r.o3){const b=g.getObjectByName(o.b);if(!b)continue;const k=o.n,hit=r.onPath.includes(k);
      const m=new THREE.Mesh(new THREE.SphereGeometry(1,28,18),revMat(null,ORG_COL[k],hit?1:.85));if(hit)m.material.emissive=new THREE.Color(ORG_COL[k]).multiplyScalar(.35);
      m.matrixAutoUpdate=false;m.matrix.copy(o.rel);b.add(m)}
  }else
  for(const k in ORG_SHAPE){const [cu,cv,ru,rv]=ORG_SHAPE[k],hit=r.onPath.includes(k),m=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),revMat(null,ORG_COL[k],hit?1:.8));
    m.scale.set(wid*(k==='niere'?.35:k==='herz'?.55:k==='lunge'?.9:.85),rv*H,ru*L);m.position.copy(P(cu,cv));if(k==='niere'){m.position.x=wid*.3;fit(m);const m2=new THREE.Mesh(m.geometry,m.material);m2.scale.copy(m.scale);m2.position.copy(m.position);m2.position.x=-m.position.x;org.add(m2)}
    if(hit){m.material.emissive=new THREE.Color(ORG_COL[k]).multiplyScalar(.35)}fit(m);org.add(m)}
  // Wirbelsäule
  let spL=L*1.25,spV=.9;
  if(hull.length)try{for(let n=0;n<16;n++){let ok=true;for(let i=0;i<=8;i++){const q=P(.45,spV);q.z+=(i/8-.5)*spL;if(!inside(g.localToWorld(q),.6)){ok=false;break}}if(ok)break;spL*=.92;spV-=.015}}catch(e){spL=L*.9;spV=.85}
  if(!r.ana){const sp=new THREE.Mesh(new THREE.CylinderGeometry(H*.03,H*.03,spL,10),revMat(null,0xeeeadf,1));sp.rotation.x=Math.PI/2;sp.position.copy(P(.45,spV));org.add(sp)}
  if(revFur==='an')org.visible=false;   // Fell deckend: nichts Inneres (auch nicht bei älteren Schüssen ohne Anatomie)
  // Schusskanal
  const A=r.path.inL,B=r.path.outL,d=B.clone().sub(A),len=d.length(),dn=d.clone().normalize();
  const tube=(p,q,rad,col,op)=>{const v=q.clone().sub(p),l=v.length();const c=new THREE.Mesh(new THREE.CylinderGeometry(rad,rad,l,10),new THREE.MeshBasicMaterial({color:col,transparent:op<1,opacity:op,depthTest:op>=1}));
    c.position.copy(p).addScaledVector(v,.5);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());c.renderOrder=5;g.add(c);return c};
  if(r.miss){tube(A,B,H*.012,0xffd27a,.9)}else if(!r.ana){tube(A,B,H*.018,0xff2a1a,1);tube(A,B,H*.03,0xff6a3a,.35)}
  tube(A.clone().addScaledVector(dn,-H*1.4),A,H*.006,0xffe0a0,.7);tube(B,B.clone().addScaledVector(dn,H*1.4),H*.006,0xffe0a0,.7);
  const ring=(p,rad,col)=>{const s=new THREE.Mesh(new THREE.SphereGeometry(rad,16,12),new THREE.MeshBasicMaterial({color:col,depthTest:false}));s.position.copy(p);s.renderOrder=6;g.add(s);return s};
  if(!r.miss){ring(A,H*.035,0x5a0000);ring(B,H*.06,r.ana&&!r.ana.durch?0xffd27a:0x8a0000)}
  g.add(revBullet);revBullet.scale.setScalar(H*.03);revBullet.renderOrder=7;revBullet.material.depthTest=false;
  revObj={g,A,B,dn,H,len};
  // Kamera auf die Körpermitte (Platz zwischen den Seitenfenstern)
  g.updateMatrixWorld(true);orb.c.copy(g.localToWorld(P(.5,.5)));orb.dist=L*g.scale.x*(innerWidth/innerHeight<1.5?7:6.2);revFloor.position.y=0;
  // Text (links Daten, rechts Treffer/Wildbret/Legende, unten Aktionen)
  revPanels(r);
  $('revTitle').textContent=r.name+(typeof MARKE!=='undefined'?MARKE.titel(r.animal):'');   // markiertes Stück: Name dazu (marken.js)
  const names=r.onPath.map(o=>ZONE_NAME[o]||o).join(' → ');
  if(!r.ana)$('revInfo').textContent=(r.miss?'Vorbei: '+r.miss.cm+' cm an der Körpermitte vorbei, '+r.miss.txt:'Schusskanal: '+names)+'\n'+r.result;
  $('revIn').textContent=r.miss?'Kugel':'Einschuss';$('revOut').textContent=r.ana&&!r.ana.durch?'Geschoss steckt':'Ausschuss';$('revOut').style.visibility=r.miss?'hidden':'visible';
  {const lg=$('revLeg');if(lg){if(!lg.dataset.alt)lg.dataset.alt=lg.innerHTML;lg.innerHTML=revFur==='an'?'<div style="opacity:.75">Fell ist „an“ – Organe, Knochen und Muskeln sind verdeckt. Stell das Fell auf „halb“ oder „aus“.</div>':r.ana&&typeof ANA!=='undefined'?(revMus&&r.ana.musV?ANA.musLegendHTML():ANA.legendHTML(r.ana.src||'')):lg.dataset.alt}}
  // Schicht „Muskeln“ und Reiter „Wildbret“: Liste Teilstück · verwertbar · Wertverlust
  {const mb=$('revMus'),cl=$('revCuts'),has=!!(r.ana&&r.ana.musV&&typeof ANA!=='undefined');if(mb){mb.style.display=has?'':'none';mb.classList.toggle('on',revMus)}
    if(cl)cl.innerHTML=has?ANA.cutsHTML(r.ana.musV)+'<div class="cutNote">Stand nach diesem Schuss'+(r.kg?' · '+r.kg+' kg':'')+' · Werte = zerwirkt verkauft. Mit „Muskeln“ siehst du die Teilstücke am Stück.</div>':'<div class="cutNote">Für dieses Stück gibt es keine Teilstück-Liste.</div>'}$('revVIn').textContent=r.miss?'Seite':'Einschuss';$('revVOut').disabled=!!r.miss;
  $('revPrev').disabled=revI<=0;$('revNext').disabled=revI>=RL().length-1;$('revXray').classList.toggle('on',revFur!=='an');$('revXray').textContent='Fell: '+revFur;
  {const ob=$('revOrg'),bb=$('revBone'),has=!!(r.ana&&typeof ANA!=='undefined');if(ob){ob.style.display=has?'':'none';ob.classList.toggle('on',revOrg)}if(bb){bb.style.display=has?'':'none';bb.classList.toggle('on',revBone)}
    for(const x of [ob,bb,$('revMus')])if(x){x.style.opacity=revFur==='an'?'.45':'';x.title=revFur==='an'?'Bei „Fell: an“ ist nichts Inneres zu sehen – Fell auf „halb“ oder „aus“ stellen':''}}
  revLabels();
}
function revView(k){const r=RL()[revI];if(!r||!revObj)return;
  if(k==='top'){orb.pitch=1.35;return}
  // Ein-/Ausschussseite: Blick quer auf die Seite, auf der der Punkt liegt
  const p=k==='in'?revObj.A:revObj.B;orb.yaw=p.x>=0?-Math.PI/2:Math.PI/2;orb.pitch=.12}
function updateReview(dt){
  if(!revObj)return;
  const t=(time*.45)%1,p=revObj.A.clone().addScaledVector(revObj.dn,-revObj.H*1.4+t*(revObj.len+revObj.H*2.8));revBullet.position.copy(p);
  const cp=Math.cos(orb.pitch);revCam.position.set(orb.c.x+Math.sin(orb.yaw)*cp*orb.dist,orb.c.y+Math.sin(orb.pitch)*orb.dist,orb.c.z+Math.cos(orb.yaw)*cp*orb.dist);revCam.lookAt(orb.c);
  revCam.aspect=innerWidth/innerHeight;revViewOffset();revLabels();
}
// Bildmitte zwischen die Fenster schieben (links Daten, rechts Treffer, unten Knöpfe)
function revViewOffset(){const W=innerWidth,H=innerHeight,l=$('revLP'),r=$('revRP'),b=$('revBot');const lw=l?l.offsetWidth+10:0,rw=r?r.offsetWidth+10:0,bh=b?b.offsetHeight+10:0;
  revCam.setViewOffset(W,H,(rw-lw)/2,bh/2,W,H);revCam.updateProjectionMatrix()}
// Linke und rechte Seite füllen
const KK_SEX={rehbock:'männlich',hirsch:'männlich',keiler:'männlich',ricke:'weiblich',alttier:'weiblich',bache:'weiblich'};
function revPanels(r){const esc=t=>String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;');const row=(k,v)=>'<tr><td>'+esc(k)+'</td><td>'+esc(v)+'</td></tr>';
  const a=r.animal,A=r.ana,hasA=!!(A&&typeof ANA!=='undefined');
  $('revSub').textContent='Insel Treeline'+(r.tag?' · Tag '+r.tag:'')+' · '+r.time+' · Schuss '+(revI+1)+' von '+RL().length;
  let f=row('Alter',r.age)+row('Gewicht',r.kg+' kg');const sx=KK_SEX[r.kk];if(sx)f+=row('Geschlecht',sx);
  f+=row('Entfernung',r.dist+' m');
  if(a&&a.g&&r.ax!=null){const d=Math.hypot(a.g.position.x-r.ax,a.g.position.z-r.az);if(d>1.5)f+=row('Nachsuche',Math.round(d)+' m')}
  if(!r.miss){f+=row('Trefferzone',ZONE_NAME[r.zone]||r.zone);if(hasA)f+=row('Schuss',A.durch?'Durchschuss':'Steckschuss')}else f+=row('Ergebnis','vorbei');
  if(a&&a.state)f+=row('Zustand',a.state==='down'?(a.harvested?'geborgen':'liegt'):'lebt / flüchtig');
  if(a&&a.trophy)f+=row('Trophäe',a.trophy.name);
  $('revFacts').innerHTML=f;
  // Zusammenfassung unten links
  let sm='';const rp=a&&a.rep;
  if(rp)sm+='<div class="big"><span>Punkte</span><b class="'+(rp.p<0?'neg':'')+'">'+(rp.p>=0?'+':'')+rp.p+'</b></div>';
  if(hasA&&A.musV){const V=A.musV,wh=typeof ANA.WHOLE==='number'?ANA.WHOLE:1;
    if(V.grp==='fuchs')sm+='<div class="big"><span>Balg</span><b>'+Math.round(V.got*wh)+' $</b></div>';
    else sm+='<div class="big"><span>Wert ganz</span><b>'+Math.round(V.got*wh)+' $</b></div><div class="big"><span>zerwirkt</span><b>'+Math.round(V.got)+' $</b></div>';
    if(V.lost>.5)sm+='<div class="big"><span>Wildbret zerschossen</span><b class="neg">−'+Math.round(V.lost)+' $</b></div>'}
  if(rp&&rp.bad)sm+='<div class="big"><span>Fehlabschuss</span><b class="neg">Strafe</b></div>';
  $('revSum').innerHTML=sm;
  // Treffer-Reiter
  let h='';
  if(r.miss)h='<div class="zb"><span>Vorbei</span><span>'+r.miss.cm+' cm</span></div>';
  else h='<div class="zb"><span>'+esc(ZONE_NAME[r.zone]||r.zone)+'</span><span>entscheidend</span></div>';
  if(hasA){h+='<div class="weg">'+esc(A.weg.map(x=>x.n).join(' → '))+'</div><table>'+row('Waffe',A.w)+row('Munition',A.ammo+' · '+String(A.gm).replace('.',',')+' g')+row('Entfernung',A.dist+' m')+row('Winkel',A.winkel)+row('Einschuss',A.seite)
      +row('Auftreffen',A.vImp+' m/s · '+A.E0+' J')+(A.durch?row('Durchschuss','nach '+A.cm+' cm')+row('Ausschuss','≈ '+String(Math.round(A.aus*10)/10).replace('.',',')+' cm')+row('Rest',Math.round(A.vEnd)+' m/s'):row('Steckschuss','nach '+A.cm+' cm'+(A.stopIn?' · '+A.stopIn:'')))
      +row('Abgegeben',A.abg+' %')+row('Aufpilzung',A.e<.15?'nicht aufgepilzt':'auf '+String(Math.round(A.dEnd*10)/10).replace('.',',')+' mm')+row('Restgewicht',A.mPct+' %')+(A.spl.length?row('Splitter',A.spl.join(', ')):'')+'</table>';
    $('revInfo').textContent=r.result||''}
  else h+='<table>'+row('Waffe',r.weapon)+row('Munition',r.ammo)+row('Entfernung',r.dist+' m')+'</table>';
  $('revHit').innerHTML=h;
  // Aktionen (Bergen, Verkaufen …) kommen aus wildkammer.js
  const ax=$('revActX');ax.innerHTML='';const acts=typeof window.revActions==='function'?window.revActions(r)||[]:[];
  for(const x of acts){const b=document.createElement('button');b.className='panel '+(x.cls||'');b.innerHTML=esc(x.label)+(x.sub?'<small>'+esc(x.sub)+'</small>':'');b.disabled=!!x.off;b.addEventListener('click',e=>{e.stopPropagation();x.fn&&x.fn()});ax.appendChild(b)}
  $('revClose').textContent=acts.length?'Zurück':'← Zurück zur Jagd';
  // Höhe der Knopfleiste → Abstand der Fenster
  requestAnimationFrame(()=>{const b=$('revBot');if(b)$('revOv').style.setProperty('--rb',b.offsetHeight+'px');revViewOffset()})}
function revTab(t){for(const b of document.querySelectorAll('#revTabs button'))b.classList.toggle('on',b.dataset.t===t);for(const k of ['T','W','L'])$('revTab'+k).classList.toggle('on',k===t);try{localStorage.setItem('treeline-revtab',t)}catch(e){}}
function revLabels(){if(!revObj)return;const r=RL()[revI];
  for(const [id,pt] of [['revIn',revObj.A],['revOut',revObj.B]]){const v=revObj.g.localToWorld(pt.clone()).project(revCam),el=$(id);
    el.style.left=((v.x*.5+.5)*innerWidth)+'px';el.style.top=((-v.y*.5+.5)*innerHeight)+'px';el.style.display=v.z<1?'block':'none'}
  // Beschriftungen nicht übereinander: liegen Ein- und Ausschuss nah beieinander, steht „Ausschuss“ unter dem Punkt
  const a=$('revIn'),b=$('revOut'),dx=Math.abs(parseFloat(a.style.left)-parseFloat(b.style.left)),dy=Math.abs(parseFloat(a.style.top)-parseFloat(b.style.top));
  b.style.transform=dx<130&&dy<40?'translate(-50%,60%)':''}
function openReview(rec,list){
  revList=list&&list.length?list:null;
  if(!RL().length){msg('Noch kein Schuss auf Wild – danach kannst du ihn hier ansehen',3);return}
  revOpen=true;shopWasPaused=paused;paused=true;optWant=null;const ri=rec?RL().indexOf(rec):-1;revI=ri>=0?ri:RL().length-1;$('revOv').style.display='block';document.body.classList.add('rev');buildReview();
}
function closeReview(){revOpen=false;$('revOv').style.display='none';document.body.classList.remove('rev');if(revRoot){revScene.remove(revRoot);revRoot=null}paused=shopWasPaused}
// Drehen mit dem Finger, Zoom mit zwei Fingern oder Mausrad
{const pts=new Map();let pd=0;const ov=()=>$('revDrag');
  const down=e=>{pts.set(e.pointerId,{x:e.clientX,y:e.clientY});try{ov().setPointerCapture(e.pointerId)}catch(_){}};
  const move=e=>{const p=pts.get(e.pointerId);if(!p)return;
    if(pts.size===1){orb.yaw-=(e.clientX-p.x)*.008;orb.pitch=clamp(orb.pitch+(e.clientY-p.y)*.006,-.2,1.45)}
    else{const o=[...pts.values()];const d0=Math.hypot(o[0].x-o[1].x,o[0].y-o[1].y);p.x=e.clientX;p.y=e.clientY;const o2=[...pts.values()],d1=Math.hypot(o2[0].x-o2[1].x,o2[0].y-o2[1].y);if(d0>0)orb.dist=clamp(orb.dist*d0/d1,.3,30);return}
    p.x=e.clientX;p.y=e.clientY};
  const up=e=>pts.delete(e.pointerId);
  addEventListener('DOMContentLoaded',()=>{});
  setTimeout(()=>{for(const [id,f] of [['revOrg',()=>{revOrg=!revOrg}],['revBone',()=>{revBone=!revBone}]]){const b=$(id);if(b)b.addEventListener('click',()=>{f();revShowSave();buildReview()})}
    for(const b of document.querySelectorAll('#revTabs button'))b.addEventListener('click',()=>revTab(b.dataset.t));let t0='T';try{t0=localStorage.getItem('treeline-revtab')||'T'}catch(e){}revTab(['T','W','L'].includes(t0)?t0:'T');
    const mb=$('revMus');if(mb)mb.addEventListener('click',()=>{revMus=!revMus;try{localStorage.setItem('treeline-revmus',revMus?'1':'0')}catch(e){}buildReview()});
    const el=ov();if(!el)return;el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
    el.addEventListener('wheel',e=>{e.preventDefault();orb.dist=clamp(orb.dist*(e.deltaY>0?1.1:.9),.3,30)},{passive:false})},0);
}
