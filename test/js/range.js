'use strict';
// ===================== Schießstand und Einschießen =====================
// Eigenes Revier „Schießstand“: Schießbank mit Dach, eine Scheibe auf 50–300 m, Ring- oder Wildscheibe,
// Spektiv für die Trefferlage, Türme am Zielfernrohr zum Verstellen der Treffpunktlage (1 Klick = 1 cm auf 100 m).
MAPS.stand={name:'Schießstand',sub:'Einschießen · Scheibe auf 50–300 m',desc:'Schießbank mit Dach. Stell die Scheibe auf 50 bis 300 m, schieß auf Ring- oder Wildscheibe, kontrolliere die Treffer im Spektiv und schieß deine Waffe über die Türme am Zielfernrohr ein. Patronen werden verbraucht.',
  mode:'stand',fog:[600,1800],shadow:40,dur:1e9,scent:0,weights:{},rec:{weapon:'r308',glass:'g8'},cz:-150,rx:40,rz:170,hillR:700,wpX:10,wpZ:[-50,-300],lureZ:-100,grass:[0,-40,60,3000]};
const RG={dist:100,kind:'ring',holes:[],board:null,tex:null,cv:null,ctx:null,zones:null,stand:null,last:null,wildImg:null};
const RG_DISTS=[50,100,150,200,300];
const RG_EYE=1.28;
const RG_SPEC={ring:{w:.6,h:.6,px:1024,py:1024,yc:RG_EYE},wild:{w:2.0,h:1.5,px:1600,py:1200,yc:1.05}};
const isStand=()=>MP&&MP.mode==='stand';

// ---------- Treffpunktlage je Waffe (Montage-Fehler + Turmklicks) ----------
function zeroInfo(id){
  id=id||cfg.weapon;const f=SH.fit[id]||(SH.fit[id]={glass:null,ammo:null,stock:'holz',supp:null});const g=f.glass||'ohne';
  if(f.zg!==g){const k=f.zg===undefined?.3:.7;f.zh=+R(-k,k).toFixed(2);f.zv=+R(-k,k).toFixed(2);f.ch=0;f.cv=0;f.zg=g;shopSave()}
  return f;
}
function poiMrad(id){const f=zeroInfo(id);return {h:f.zh+f.ch*.1,v:f.zv+f.cv*.1}}
// Schussrichtung um die Treffpunktlage drehen (gilt auf der Jagd und auf dem Stand)
function applyPoi(s){
  if(s.poi)return;s.poi=1;const p=poiMrad();const d=s.d;let rx=-d.z,rz=d.x;const rl=Math.hypot(rx,rz)||1;rx/=rl;rz/=rl;
  // oben = rechts × Richtung
  const ux=-rz*d.y,uy=rz*d.x-rx*d.z,uz=rx*d.y;const k=p.h/1000,m=p.v/1000;
  s.d=new THREE.Vector3(d.x+rx*k+ux*m,d.y+uy*m,d.z+rz*k+uz*m).normalize();
}

// ---------- Welt ----------
function rgText(t,size){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#f3efe2';x.fillRect(0,0,256,128);x.strokeStyle='#3a2a1a';x.lineWidth=8;x.strokeRect(4,4,248,120);
  x.fillStyle='#2a2018';x.font='bold '+(size||72)+'px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,128,68);const tx=new THREE.CanvasTexture(c);return tx}
function buildRange(){
  heightAt=()=>0;TG=null;
  const M=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
  const box=(w,h,d,x,y,z,m,par)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=true;b.receiveShadow=true;(par||world).add(b);return b};
  ground=new THREE.Mesh(new THREE.PlaneGeometry(3000,3000),M(0x748a3e,{map:groundTex}));groundTex.repeat.set(700,700);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;world.add(ground);
  const lane=new THREE.Mesh(new THREE.PlaneGeometry(16,330),M(0x8d8a6c,{map:groundTex}));lane.rotation.x=-Math.PI/2;lane.position.set(0,.02,-160);lane.receiveShadow=true;world.add(lane);
  const earth=M(0x5f4f3a,{map:groundTex}),wood=M(0x6b4a2e,{map:groundTex}),wood2=M(0x553a24,{map:groundTex}),roofM=M(0x3d3a36);
  // Seitenwälle und Kugelfang
  for(const sx of [-1,1]){const w=box(5,3,330,sx*10.5,1.2,-160,earth);w.rotation.z=sx*.25}
  box(36,9,8,0,3.5,-326,earth);box(36,4,6,0,1.5,-318,earth);
  // Entfernungsschilder
  for(const d of RG_DISTS){const p=box(.12,1.6,.12,-7.2,.8,-d,wood2);const s=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.7),new THREE.MeshBasicMaterial({map:rgText(d+' m')}));s.position.set(-7.2,1.85,-d+.07);world.add(s)}
  // Schießhütte mit Bank
  const hut=new THREE.Group();world.add(hut);
  box(4.4,.12,3.6,0,2.75,.3,roofM,hut);for(const sx of [-1,1])for(const sz of [-1.3,1.8])box(.14,2.75,.14,sx*2.05,1.375,sz,wood,hut);
  box(4.2,2.6,.08,0,1.3,2.05,wood2,hut);for(const sx of [-1,1])box(.08,1.2,3.3,sx*2.1,.6,.35,wood2,hut);
  box(1.5,.07,.85,0,.93,-.55,wood,hut);box(.1,.9,.1,-.6,.45,-.85,wood2,hut);box(.1,.9,.1,.6,.45,-.85,wood2,hut);box(.1,.9,.1,-.6,.45,-.25,wood2,hut);box(.1,.9,.1,.6,.45,-.25,wood2,hut);
  const sack=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.32,12),M(0x9c8a5c));sack.rotation.z=Math.PI/2;sack.position.set(.05,1.03,-.75);hut.add(sack);
  box(.5,.05,.35,0,.62,.55,wood,hut);
  // Scheibenständer
  RG.stand=new THREE.Group();world.add(RG.stand);
  for(const sx of [-1,1])box(.08,2.2,.08,sx*1.12,1.1,-.05,wood2,RG.stand);box(2.32,.08,.08,0,2.1,-.05,wood2,RG.stand);box(2.32,.08,.08,0,.25,-.05,wood2,RG.stand);
  rgMakeBoard();rgSetDist(RG.dist,true);
  // Wald ringsum
  const list=[];for(let i=0;i<420;i++){let x,z;do{x=R(-160,160);z=R(-420,90)}while(Math.abs(x)<17&&z>-335&&z<12);list.push([x,z,Math.random()<.35?'d':'c',R(.8,1.5)])}
  addTrees(list);buildGrass(2600);scatterGrass(0,-30,45,(x,z)=>Math.abs(x)<8.5?0:1);
  placeSun(0,-150);
}
{const _bw=buildWorld;buildWorld=function(key){
  if(MAPS[key]&&MAPS[key].mode==='stand'){disposeWorld();MP=MAPS[key];grassMesh=null;water=null;scene.fog.near=MP.fog[0];scene.fog.far=MP.fog[1];
    sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40,near:1,far:400});sun.shadow.camera.updateProjectionMatrix();
    hochsitz.visible=false;buildRange();if(typeof hsPlace==='function')try{hsPlace()}catch(e){}document.body.classList.add('stand');return}
  document.body.classList.remove('stand');return _bw.apply(this,arguments)}}
{const _sm=setupMode;setupMode=function(){
  if(isStand()){document.body.classList.remove('pirsch');document.body.classList.add('stand');PL.onFoot=false;document.body.classList.remove('walk');
    cam.position.set(0,RG_EYE,.15);yaw=0;pitch=0;placeSun(0,-150);rgPanel();return}
  document.body.classList.remove('stand');return _sm.apply(this,arguments)}}
{const _sg=spawnGroup;spawnGroup=function(){if(isStand())return null;return _sg.apply(this,arguments)}}

// ---------- Scheibe ----------
function rgMakeBoard(){
  const sp=RG_SPEC[RG.kind];
  if(RG.board){RG.stand.remove(RG.board);try{RG.board.geometry.dispose();RG.board.material.dispose();if(RG.tex)RG.tex.dispose()}catch(e){}}
  RG.cv=document.createElement('canvas');RG.cv.width=sp.px;RG.cv.height=sp.py;RG.ctx=RG.cv.getContext('2d');
  RG.tex=new THREE.CanvasTexture(RG.cv);if(THREE.LinearEncoding)RG.tex.encoding=THREE.LinearEncoding;RG.tex.anisotropy=8;
  RG.board=new THREE.Mesh(new THREE.PlaneGeometry(sp.w,sp.h),new THREE.MeshLambertMaterial({map:RG.tex}));RG.board.position.set(0,sp.yc,0);RG.board.receiveShadow=true;RG.stand.add(RG.board);
  RG.holes=[];RG.last=null;rgDraw();
}
function rgLoadWild(cb){
  if(RG.wildImg){cb();return}
  const im=new Image();im.onload=()=>{RG.wildImg=im;const z=new Image();z.onload=()=>{const c=document.createElement('canvas');c.width=z.width;c.height=z.height;const x=c.getContext('2d');x.drawImage(z,0,0);RG.zones={w:z.width,h:z.height,d:x.getImageData(0,0,z.width,z.height).data};cb()};z.src='models/wild_zones.png'};im.src='models/wild_target.jpg';
}
function rgDrawRing(x,W){
  const cx=W/2,pm=W/60;x.fillStyle='#f4f1e6';x.fillRect(0,0,W,W);
  for(let n=1;n<=10;n++){const r=(11-n)*2.5*pm;x.beginPath();x.arc(cx,cx,r,0,7);x.fillStyle=n>=7?'#151515':'#f4f1e6';x.fill();x.lineWidth=2;x.strokeStyle=n>=7?'#e9e4d4':'#151515';x.stroke()}
  x.font='bold '+Math.round(pm*1.4)+'px sans-serif';x.textAlign='center';x.textBaseline='middle';
  for(let n=1;n<=9;n++){const r=(10.5-n)*2.5*pm;x.fillStyle=n>=7?'#e9e4d4':'#151515';for(const [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]])x.fillText(String(n),cx+dx*r,cx+dy*r)}
  x.strokeStyle='#e9e4d4';x.lineWidth=2;x.beginPath();x.moveTo(cx-pm*.6,cx);x.lineTo(cx+pm*.6,cx);x.moveTo(cx,cx-pm*.6);x.lineTo(cx,cx+pm*.6);x.stroke();
  x.fillStyle='#3a2a1a';x.font=Math.round(pm*1.1)+'px sans-serif';x.fillText('Ringscheibe · 10er Ø 5 cm · Ringbreite 2,5 cm',cx,W-pm*1.6);
}
function rgDraw(){
  const sp=RG_SPEC[RG.kind],x=RG.ctx,W=sp.px,H=sp.py;
  if(RG.kind==='ring')rgDrawRing(x,W);
  else{if(!RG.wildImg){x.fillStyle='#e9e4d6';x.fillRect(0,0,W,H);rgLoadWild(rgDraw)}else x.drawImage(RG.wildImg,0,0,W,H)}
  const ppm=W/sp.w;
  for(const h of RG.holes){const px=W/2+h.x*ppm,py=H/2-h.y*ppm,r=Math.max(2.5,h.cal/2000*ppm),R2=Math.max(r*2.6,.011*ppm),last=h===RG.last;
    // orangefarbener Trefferaufkleber mit Einschussloch, der letzte mit weißem Rand
    x.beginPath();x.arc(px,py,R2,0,7);x.fillStyle='#ff7a12';x.fill();x.lineWidth=Math.max(2,R2*.18);x.strokeStyle=last?'#ffffff':'#7a3400';x.stroke();
    x.beginPath();x.arc(px,py,r,0,7);x.fillStyle='#0b0907';x.fill()}
  if(RG.tex)RG.tex.needsUpdate=true;
}
function rgSetDist(d,instant){RG.dist=d;if(RG.stand)RG.stand.position.set(0,0,-d);RG.holes=[];RG.last=null;if(RG.ctx)rgDraw();if(!instant)msg('Scheibe auf '+d+' m',2);rgPanel()}
function rgSetKind(k){RG.kind=k;rgMakeBoard();msg(k==='ring'?'Ringscheibe':'Wildscheibe Rotwild',2);rgPanel()}
function rgClear(){RG.holes=[];RG.last=null;rgDraw();msg('Scheibe abgeklebt',1.6)}
const calMm=w=>{const m=/([\d,]+)\s*mm/.exec(w.cal||'');return m?parseFloat(m[1].replace(',','.')):7.8};
const ZONE_TXT=['Fehlschuss','Wildkörper – Weidwund','Lauf','Träger/Haupt','Lunge','Herz','Leber','Pansen – Weidwund'];
function rgZone(h){if(!RG.zones)return 0;const sp=RG_SPEC.wild,Z=RG.zones,u=Math.floor((h.x/sp.w+.5)*Z.w),v=Math.floor((.5-h.y/sp.h)*Z.h);if(u<0||v<0||u>=Z.w||v>=Z.h)return 0;return Math.round(Z.d[(v*Z.w+u)*4]/30)}
function rgRing(h){const r=Math.hypot(h.x,h.y)*100;return r>=25?0:10-Math.floor(r/2.5)}
// Schuss auf dem Stand auswerten
function rgResolve(s){
  const sp=RG_SPEC[RG.kind],zt=-RG.dist;if(s.d.z>=-1e-4){msg('Vorbei!');return}
  const t=(zt-s.o.z)/s.d.z,P=s.o.clone().addScaledVector(s.d,t);P.y-=dropAt(t,s.w);
  const h={x:P.x,y:P.y-sp.yc,cal:calMm(s.w),d:RG.dist};
  if(Math.abs(h.x)>sp.w/2||Math.abs(h.y)>sp.h/2){msg('Scheibe verfehlt – '+(Math.abs(h.y)>sp.h/2?(h.y>0?'zu hoch':'zu tief'):(h.x>0?'zu weit rechts':'zu weit links')),2.6);
    const pf=new THREE.Mesh(new THREE.SphereGeometry(.4,8,6),new THREE.MeshBasicMaterial({color:0x8a6a45,transparent:true,opacity:.8}));pf.position.set(P.x,Math.max(.3,P.y),-322);scene.add(pf);puffs.push({m:pf,t:0});return}
  RG.holes.push(h);RG.last=h;rgDraw();
  const cm=v=>Math.abs(v*100).toFixed(1).replace('.',',')+' cm';
  const lage=(Math.abs(h.y)<.005?'':cm(h.y)+(h.y>0?' hoch':' tief'))+(Math.abs(h.x)<.005?'':(Math.abs(h.y)<.005?'':', ')+cm(h.x)+(h.x>0?' rechts':' links'));
  if(RG.kind==='ring'){const n=rgRing(h);msg((n?n+'er':'Fahrkarte')+(lage?' · '+lage:' · Mitte'),3)}
  else{const z=rgZone(h);msg(ZONE_TXT[z]+(z===4||z===5?' – sitzt':''),3)}
  if(document.getElementById('spekOv').style.display==='flex')rgSpektivDraw();
}
{const _rs=resolveShot;resolveShot=function(s){applyPoi(s);if(isStand())return rgResolve(s);return _rs.apply(this,arguments)}}

// ---------- Bedienfeld ----------
function rgPanel(){
  let p=document.getElementById('rangeBar');
  if(!p){p=document.createElement('div');p.id='rangeBar';p.className='panel';document.body.appendChild(p)}
  p.innerHTML='';
  const row=document.createElement('div');row.className='rgRow';
  for(const d of RG_DISTS){const b=document.createElement('button');b.textContent=d+' m';if(d===RG.dist)b.className='on';b.addEventListener('click',()=>rgSetDist(d));row.appendChild(b)}
  p.appendChild(row);const r2=document.createElement('div');r2.className='rgRow';
  const mk=(t,f,on)=>{const b=document.createElement('button');b.textContent=t;if(on)b.className='on';b.addEventListener('click',f);r2.appendChild(b)};
  mk('Ringscheibe',()=>rgSetKind('ring'),RG.kind==='ring');mk('Wildscheibe',()=>rgSetKind('wild'),RG.kind==='wild');
  p.appendChild(r2);const r3=document.createElement('div');r3.className='rgRow';
  for(const [t,f] of [['Spektiv',rgSpektiv],['Türme',rgTurrets],['Abkleben',rgClear]]){const b=document.createElement('button');b.textContent=t;b.addEventListener('click',f);r3.appendChild(b)}
  p.appendChild(r3);const k=document.createElement('div');k.className='pcOnly rgKeys';k.textContent='1–5 Entfernung · X Scheibe · V Spektiv · T Türme · L liegend';p.appendChild(k);
}
const rgUnlock=()=>{if(typeof pcUnlock==='function')pcUnlock(true)};
// ---------- Spektiv ----------
function rgSpektiv(){rgUnlock();optWant=null;paused=true;const o=document.getElementById('spekOv');o.style.display='flex';rgSpektivDraw()}
function rgSpektivDraw(){
  const sp=RG_SPEC[RG.kind],c=document.getElementById('spekCv'),x=c.getContext('2d'),S=c.width;
  x.fillStyle='#111';x.fillRect(0,0,S,S);x.save();x.beginPath();x.arc(S/2,S/2,S/2-6,0,7);x.clip();
  // Ausschnitt: bei der Ringscheibe die ganze Scheibe, bei der Wildscheibe die Kammer
  const src=RG.kind==='ring'?[0,0,sp.px,sp.py]:[sp.px*.2,sp.py*.1,sp.px*.6,sp.px*.6];
  x.drawImage(RG.cv,src[0],src[1],src[2],src[3],0,0,S,S);
  if(RG.last){const ppm=sp.px/sp.w,px=sp.px/2+RG.last.x*ppm,py=sp.py/2-RG.last.y*ppm;
    x.strokeStyle='#ff8a1a';x.lineWidth=3;x.beginPath();x.arc((px-src[0])*S/src[2],(py-src[1])*S/src[3],14,0,7);x.stroke()}
  const g=x.createRadialGradient(S/2,S/2,S*.3,S/2,S/2,S/2);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');x.fillStyle=g;x.fillRect(0,0,S,S);x.restore();
  const info=document.getElementById('spekInfo'),hs=RG.holes.slice(-5),n=RG.holes.length;let t='Entfernung '+RG.dist+' m · '+n+' Treffer auf der Scheibe';
  if(RG.kind==='ring'&&hs.length){const mx=hs.reduce((s,h)=>s+h.x,0)/hs.length,my=hs.reduce((s,h)=>s+h.y,0)/hs.length;let sp2=0;for(const a of hs)for(const b of hs)sp2=Math.max(sp2,Math.hypot(a.x-b.x,a.y-b.y));
    const f=v=>Math.abs(v*100).toFixed(1).replace('.',',');
    t+='\nMittlere Treffpunktlage der letzten '+hs.length+': '+(Math.abs(my)<.003?'Höhe passt':f(my)+' cm '+(my>0?'hoch':'tief'))+' · '+(Math.abs(mx)<.003?'Seite passt':f(mx)+' cm '+(mx>0?'rechts':'links'))+'\nStreukreis: '+f(sp2)+' cm · Ringe: '+hs.map(rgRing).join(', ')}
  else if(RG.kind==='wild'&&RG.last)t+='\nLetzter Schuss: '+ZONE_TXT[rgZone(RG.last)];
  info.textContent=t;
}
function rgCloseOv(id){document.getElementById(id).style.display='none';paused=false}
// ---------- Türme ----------
function rgTurrets(){rgUnlock();optWant=null;paused=true;document.getElementById('turOv').style.display='flex';rgTurDraw()}
function rgTurDraw(){
  const f=zeroInfo(),g=curGlass();
  const dial=(id,clicks)=>{const el=document.getElementById(id);el.style.transform='rotate('+(clicks*3.6)+'deg)'};
  dial('turHd',f.cv);dial('turSd',f.ch);
  const v=f.cv,h=f.ch,cm=n=>Math.abs(n)+(Math.abs(n)===1?' Klick':' Klicks');
  document.getElementById('turInfo').textContent=(g?g.name:'Ohne Zielfernrohr')+' · '+W().name+'\nHöhe: '+(v===0?'0':cm(v)+(v>0?' hoch':' tief'))+' ('+(Math.abs(v))+' cm auf 100 m) · Seite: '+(h===0?'0':cm(h)+(h>0?' rechts':' links'))+' ('+Math.abs(h)+' cm auf 100 m)';
  document.getElementById('turVal').textContent=(v>0?'+':'')+v+' / '+(h>0?'+':'')+h;
}
function rgClick(axis,n){const f=zeroInfo();if(axis==='v')f.cv+=n;else f.ch+=n;shopSave();rgTurDraw();if(typeof tone==='function')tone(4200,3800,.02,{g:.12})}
function rgBuildOverlays(){
  const sv=document.createElement('div');sv.id='spekOv';sv.className='ov';
  sv.innerHTML='<h1>Spektiv</h1><canvas id="spekCv" width="560" height="560"></canvas><p id="spekInfo"></p><div class="rgRow"><button class="sec" id="spekClear">Scheibe abkleben</button><button class="main" id="spekClose">Zurück an die Bank</button></div>';
  sv.style.display='none';document.body.appendChild(sv);
  const tv=document.createElement('div');tv.id='turOv';tv.className='ov';
  const scale=()=>{let s='';for(let i=0;i<100;i++){const a=i*3.6*Math.PI/180,L=i%10===0?16:i%5===0?11:7,r=78;s+='<line x1="'+(100+Math.sin(a)*r).toFixed(1)+'" y1="'+(100-Math.cos(a)*r).toFixed(1)+'" x2="'+(100+Math.sin(a)*(r-L)).toFixed(1)+'" y2="'+(100-Math.cos(a)*(r-L)).toFixed(1)+'" stroke="#e8e2d0" stroke-width="'+(i%10===0?2.2:1.2)+'"/>';
    if(i%10===0)s+='<text x="'+(100+Math.sin(a)*52).toFixed(1)+'" y="'+(100-Math.cos(a)*52+5).toFixed(1)+'" fill="#e8e2d0" font-size="14" text-anchor="middle" font-family="sans-serif">'+(i/10)+'</text>'}return s};
  const dialSvg=(id,lab,arrows)=>'<div class="turBox"><b>'+lab+'</b><div class="turDialWrap"><svg viewBox="0 0 200 200" class="turDial"><defs><radialGradient id="g'+id+'"><stop offset="0" stop-color="#3a3a3c"/><stop offset="1" stop-color="#141415"/></radialGradient></defs><circle cx="100" cy="100" r="96" fill="#0d0d0e"/><circle cx="100" cy="100" r="90" fill="url(#g'+id+')"/><g id="'+id+'">'+scale()+'<text x="100" y="128" fill="#c9a45a" font-size="15" text-anchor="middle" font-family="sans-serif">'+arrows[2]+'</text></g><polygon points="100,2 93,16 107,16" fill="#d8402a"/></svg></div>'+
    '<div class="rgRow"><button data-ax="'+arrows[3]+'" data-n="'+arrows[4]+'">'+arrows[0]+'</button><button data-ax="'+arrows[3]+'" data-n="'+(-arrows[4])+'">'+arrows[1]+'</button></div></div>';
  tv.innerHTML='<h1>Türme am Zielfernrohr</h1>'+
    '<svg class="turScope" viewBox="0 0 600 120"><rect x="40" y="44" width="520" height="32" rx="16" fill="#1c1c1e"/><path d="M40 60 L10 40 L10 80 Z" fill="#1c1c1e"/><path d="M560 60 L595 34 L595 86 Z" fill="#1c1c1e"/><rect x="270" y="14" width="44" height="32" rx="5" fill="#2a2a2c" stroke="#c9a45a" stroke-width="2"/><rect x="290" y="76" width="22" height="30" rx="4" fill="#2a2a2c"/><circle cx="292" cy="60" r="14" fill="#2a2a2c" stroke="#c9a45a" stroke-width="2"/><text x="292" y="10" fill="#c9a45a" font-size="12" text-anchor="middle" font-family="sans-serif">Höhe</text><text x="250" y="64" fill="#c9a45a" font-size="12" text-anchor="end" font-family="sans-serif">Seite</text></svg>'+
    '<div class="turRow">'+dialSvg('turHd','Höhenturm (oben)',['▲ hoch (U)','▼ tief','UP ↑','v',1])+dialSvg('turSd','Seitenturm (rechts)',['▶ rechts (R)','◀ links','R →','h',1])+'</div>'+
    '<p id="turInfo"></p><p class="turHelp">1 Klick verschiebt den Treffpunkt um 1 cm auf 100 m (2 cm auf 200 m). Sitzt die Gruppe zu tief, dreh den Höhenturm Richtung „hoch“. Prüfe danach mit 3 Schuss und dem Spektiv.</p>'+
    '<div class="rgRow"><span id="turVal"></span><button class="sec" id="turZero">Klicks auf 0</button><button class="main" id="turClose">Zurück an die Bank</button></div>';
  tv.style.display='none';document.body.appendChild(tv);
  (tv.querySelectorAll?tv.querySelectorAll('button[data-ax]'):[]).forEach(b=>{let iv=null,to=null;const go=()=>rgClick(b.dataset.ax,+b.dataset.n);
    b.addEventListener('pointerdown',e=>{e.preventDefault();go();to=setTimeout(()=>{iv=setInterval(go,90)},420)});
    const stop=()=>{clearTimeout(to);clearInterval(iv)};b.addEventListener('pointerup',stop);b.addEventListener('pointerleave',stop);b.addEventListener('pointercancel',stop)});
  document.getElementById('turZero').addEventListener('click',()=>{const f=zeroInfo();f.ch=0;f.cv=0;shopSave();rgTurDraw()});
  document.getElementById('turClose').addEventListener('click',()=>rgCloseOv('turOv'));
  document.getElementById('spekClose').addEventListener('click',()=>rgCloseOv('spekOv'));
  document.getElementById('spekClear').addEventListener('click',()=>{rgClear();rgSpektivDraw()});
}
rgBuildOverlays();
// Tasten am PC: 1–5 Entfernung, V Spektiv, T Türme, X Scheibe wechseln, Esc schließt
addEventListener('keydown',e=>{
  const sv=document.getElementById('spekOv'),tv=document.getElementById('turOv');
  if(e.key==='Escape'&&(sv.style.display==='flex'||tv.style.display==='flex')){e.stopImmediatePropagation();rgCloseOv(sv.style.display==='flex'?'spekOv':'turOv');return}
  if(tv.style.display==='flex'){const k=e.key;if(k==='ArrowUp'||k==='w')rgClick('v',1);if(k==='ArrowDown'||k==='s')rgClick('v',-1);if(k==='ArrowRight'||k==='d')rgClick('h',1);if(k==='ArrowLeft'||k==='a')rgClick('h',-1);return}
  if(!isStand()||!started||ended||(typeof PC!=='undefined'&&PC.menu)||/input|textarea/i.test((e.target&&e.target.tagName)||''))return;
  const n=parseInt(e.key,10);if(n>=1&&n<=5)rgSetDist(RG_DISTS[n-1]);
  const k=e.key.toLowerCase();if(k==='v')rgSpektiv();if(k==='t')rgTurrets();if(k==='x')rgSetKind(RG.kind==='ring'?'wild':'ring');
},true);
// Startbildschirm: Knopf für den Schießstand
(()=>{const gp=document.getElementById('goP');if(!gp||!gp.parentNode)return;const b=document.createElement('button');b.id='goR';b.className=gp.className||'main';b.textContent='Schießstand';b.disabled=true;const iv=setInterval(()=>{const g=document.getElementById('go');if(g&&!g.disabled){b.disabled=false;clearInterval(iv)}},300);
  try{gp.parentNode.insertBefore(b,gp.nextSibling)}catch(e){}b.addEventListener('click',()=>{startHunt('stand');if(typeof PC!=='undefined'&&PC.on)setTimeout(()=>pcLock&&pcLock(),50)})})();
// Versteckt, nur mit ?test=1: 5× schnell auf die Kontoanzeige tippen (Startbildschirm oder Punkte oben) → Kontostand 100.000 $ zum Ausprobieren
(()=>{try{if(!window.TL_TESTORDNER&&new URLSearchParams(location.search).get('test')!=='1')return}catch(e){return}  // nur auf Testseiten (?test=1)
  let taps=[];const give=()=>{SH.money=Math.max(SH.money,100000);shopSave();try{renderHud();updateStartInfo()}catch(e){}msg('Testgeld: Konto '+fmtD(SH.money),3)};
  for(const id of ['startLoad','pts']){const e=document.getElementById(id);if(!e)continue;e.style.pointerEvents='auto';e.style.cursor='default';
    e.addEventListener('click',()=>{const t=Date.now();taps=taps.filter(x=>t-x<2500);taps.push(t);if(taps.length>=5){taps=[];give()}})}})();
// Sobald ein Menü offen ist (Jagdrevier, Shop, Bericht, Pause, Spektiv, Türme …), verschwinden die Anzeigen im Bild
setInterval(()=>{const open=['settings','shopOv','report','start','pcMenu','trophy','mapOv','spekOv','turOv','ablOv'].some(id=>{const e=document.getElementById(id);return e&&getComputedStyle(e).display!=='none'});document.body.classList.toggle('menu',open)},150);
