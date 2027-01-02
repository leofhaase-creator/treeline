'use strict';
// ===================== Treeline-Insel: Lodge, drei Kanzeln, Wegpunkte, große Karte =====================
// Lodge (Izba) in der Mitte. Innen: Waffenschrank (Shop), Bett (Schlafen: 1 Monat 100 $ oder 1 Jahr 1000 $), Trophäenwand + Schild „Trophäen ansehen“, Tür zum Schießstand.
// Der Innenraum liegt abseits der Insel (bei z = 6000) und wird beim Betreten mit kurzem Abblenden erreicht.
const LODGE={in:false,ready:false,loading:false,ext:null,int:null,IX:0,IZ:6000,FY:50,spots:[],win:[],rects:[],obst:[],outPos:null};
const isleG=new THREE.Group();isleG.name='treelineInsel';scene.add(isleG);
const WP=[];let wpN=1;
try{const s=JSON.parse(localStorage.getItem('treeline-wp')||'null');if(s&&Array.isArray(s.list)){for(const w of s.list)if(isFinite(w.x)&&isFinite(w.z))WP.push({id:w.id,n:w.n,x:w.x,z:w.z});wpN=s.n||WP.length+1}}catch(e){}
function wpSave(){try{localStorage.setItem('treeline-wp',JSON.stringify({n:wpN,list:WP}))}catch(e){}}

// ---------- Gelände-Hilfen ----------
const inInterior=(x,z)=>Math.abs(x-LODGE.IX)<14&&Math.abs(z-LODGE.IZ)<14;
function isleAfterBuild(){
  const base=heightAt;heightAt=(x,z)=>inInterior(x,z)?LODGE.FY:base(x,z);
  isleG.visible=true;if(LODGE.ext)placeLodge();
}
function isleVisible(){const on=isIsle();isleG.visible=on;if(!on&&LODGE.in)lodgeLeave(true)}
// Wild kommt zur Lichtung der Kanzel, auf der man sitzt
function isleSeatZone(){if(!isIsle()||PL.onFoot||LODGE.in||ISLE.cur==null)return null;const k=ISLE.kanz[ISLE.cur];
  return {x:k.cl.x,z:k.cl.z,rx:k.cl.rx,rz:k.cl.rz,kx:k.x,kz:k.z,cl:k.cl,min:[10,30,120][ISLE.cur]}}

// ---------- Start und Ankunft ----------
function isleSetup(){
  if(!isIsle())return;isleVisible();
  if(LODGE.in)lodgeLeave(true);
  // Spielstart: vor der Lodge (Leopold 03.12.)
  if(!ISLE.booted){ISLE.booted=true;if(!ISLE.arrive)ISLE.arrive='lodge'}
  const arr=ISLE.arrive;ISLE.arrive=null;
  if(arr==='lodgeIn'&&LODGE.ready){lodgeEnter(true,'stand');return}
  if(arr){const d=lodgeDoorWorld();PL.onFoot=true;PL.x=d.x;PL.z=d.z+.8;yaw=Math.PI;pitch=-.05;document.body.classList.add('walk');cam.position.set(PL.x,heightAt(PL.x,PL.z)+1.68,PL.z);scatterGrass(PL.x,PL.z,52,grassFilter);return}
  // sonst: auf der Kanzel sitzen (Standard: Waldwiese)
  if(ISLE.cur==null)ISLE.cur=1;const k=ISLE.kanz[ISLE.cur];
  PL.onFoot=false;PL.x=k.x;PL.z=k.z;PL.moving=false;PL.crouch=false;PL.noise=0;yaw=k.yaw;pitch=-.08;document.body.classList.remove('walk');
  cam.position.set(k.x,heightAt(k.x,k.z)+5.5,k.z);scatterGrass(k.x,k.z,52,grassFilter);placeSun(k.x,k.z);
  if(typeof hsPlace==='function')hsPlace();
}

// ---------- Kanzeln: echte Kanzel dort, wo man ist; Kopien an den anderen Plätzen ----------
const kanzClones=[];
function isleKanzelClones(){
  if(HS.kg){hsPlace();return}   // neue Kanzeln (Liste 3): jede steht als eigenes Modell, keine Kopien
  if(!HS.g)return;
  if(!kanzClones.length)for(let i=0;i<3;i++){const c=HS.g.clone(true);c.name='kanzelKopie'+i;isleG.add(c);kanzClones.push(c)}
  ISLE.kanz.forEach((k,i)=>{const c=kanzClones[i];c.position.set(k.x,heightAt(k.x,k.z),k.z);c.rotation.y=Math.PI/2+k.yaw;c.visible=isIsle()&&i!==ISLE.cur;c.updateMatrixWorld(true)});
}

// ---------- Modelle laden ----------
function cleanMats(root){root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;const ms=Array.isArray(o.material)?o.material:[o.material];
  for(const m of ms){if(m.map&&THREE.sRGBEncoding)m.map.encoding=THREE.sRGBEncoding;if(m.metalness>.6&&!m.metalnessMap)m.metalness=.6}}})}
async function isleLoadAssets(){
  if(LODGE.loading||LODGE.ready)return;LODGE.loading=true;LODGE.t0=performance.now();
  try{
    const izba=await parseGLB('lodge_izba.b64.txt');LODGE.ext=izba.scene;cleanMats(LODGE.ext);
    LODGE.ext.traverse(o=>{if(o.name==='ground_plane')o.visible=false});isleG.add(LODGE.ext);placeLodge();
    const A={};
    for(const [k,f] of [['schrank','waffenschrank.b64.txt'],['bett','bett.b64.txt'],['wohn','wohnzimmer.b64.txt'],['retro','retro_moebel.b64.txt']]){
      try{A[k]=(await parseGLB(f)).scene;cleanMats(A[k])}catch(e){console.warn('Lodge-Modell fehlt',f,e)}}
    LODGE.A=A;buildInterior(A);LODGE.ready=true;LODGE.loadMs=Math.round(performance.now()-LODGE.t0);
  }catch(e){LODGE.failed=true;console.warn('Lodge nicht geladen',e)}
  LODGE.loading=false;
}
function placeLodge(){if(!LODGE.ext)return;const L=ISLE.lodge;LODGE.ext.position.set(L.x,heightAt(L.x,L.z),L.z);LODGE.ext.rotation.y=0;LODGE.ext.updateMatrixWorld(true)}
const lodgeDoorWorld=()=>({x:ISLE.lodge.x-5.6,z:ISLE.lodge.z+5.5});
// Hausgrundriss (Welt): man läuft nicht durch die Wände
let lodgeFoot=(x,z)=>{const L=ISLE.lodge,lx=x-L.x,lz=z-L.z;return lx>-7.7&&lx<5.1&&lz>-4.25&&lz<4.65};

// ---------- Innenraum ----------
function plankTex(rgb,seed,rx,ry){const t=hsPlankTex(rgb,seed);if(THREE.LinearEncoding)t.encoding=THREE.LinearEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(t.repeat&&t.repeat.set)t.repeat.set(rx,ry);return t}
function signTex(lines,w,h,bg,fg){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext&&c.getContext('2d');
  if(x){x.fillStyle=bg;x.fillRect(0,0,w,h);x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=6;x.strokeRect(6,6,w-12,h-12);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';
    lines.forEach((l,i)=>{x.font=(i?'500 ':'700 ')+Math.round(h*(i?.16:.34)/Math.max(1,lines.length*.62))+'px "Barlow Condensed",sans-serif';x.fillText(l,w/2,h*(lines.length===1?.5:(i?.74:.38)))})}
  const t=new THREE.CanvasTexture(c);if(THREE.sRGBEncoding)t.encoding=THREE.sRGBEncoding;return t}
function pick(root,name){let f=null;root.traverse(o=>{if(!f&&o.name===name)f=o});return f}
// einzelnes Möbelstück aus einem Paket: auf Boden stellen, Mitte auf 0, Vorderseite = +z
function piece(root,name,scale){const n=pick(root,name);if(!n)return null;const c=n.clone(true);c.position.set(0,0,0);c.rotation.set(0,0,0);
  const w=new THREE.Group(),inner=new THREE.Group();inner.add(c);w.add(inner);c.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(c);
  inner.position.set(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);w.scale.setScalar(scale);return w}
function buildInterior(A){
  const G=new THREE.Group();G.position.set(LODGE.IX,LODGE.FY,LODGE.IZ);G.visible=false;isleG.add(G);LODGE.int=G;
  const logM=new THREE.MeshStandardMaterial({map:plankTex([138,98,62],5,3,1.4),roughness:.9}),logM2=new THREE.MeshStandardMaterial({map:plankTex([126,90,58],9,2,1.4),roughness:.9});
  const floorM=new THREE.MeshStandardMaterial({map:plankTex([112,80,52],3,4,3),roughness:.85}),ceilM=new THREE.MeshStandardMaterial({map:plankTex([96,72,50],11,3,2),roughness:.95});
  const beamM=new THREE.MeshStandardMaterial({color:0x5a3e26,roughness:.9}),brass=new THREE.MeshStandardMaterial({color:0xc9a25a,roughness:.35,metalness:.6,emissive:0x3a2a10});
  const H=3.0,T=.2;
  const box=(w,h,d,x,y,z,m,ry)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);if(ry)b.rotation.y=ry;b.receiveShadow=true;G.add(b);return b};
  // Wand von (x1,z1) nach (x2,z2) mit Öffnungen [t0,t1,unten,oben] (t in m entlang der Wand)
  const wall=(x1,z1,x2,z2,gaps,m)=>{const L=Math.hypot(x2-x1,z2-z1),ax=(x2-x1)/L,az=(z2-z1)/L,ry=-Math.atan2(az,ax);
    const seg=(t0,t1,y0,y1)=>{if(t1-t0<.01||y1-y0<.01)return;const c=(t0+t1)/2;box(t1-t0,y1-y0,T,x1+ax*c,(y0+y1)/2,z1+az*c,m,ry)};
    let t=0;for(const [g0,g1,y0,y1] of (gaps||[]).slice().sort((a,b)=>a[0]-b[0])){seg(t,g0,0,H);seg(g0,g1,0,y0);seg(g0,g1,y1,H);t=g1}seg(t,L,0,H)};
  // Halle 8,4 × 6,4 m, Schlafzimmer rechts
  wall(-4.2,-3.2,4.2,-3.2,[],logM);
  wall(-4.2,3.2,4.2,3.2,[[1.05,2.15,0,2.18],[3.5,4.9,1.0,2.1],[6.25,7.35,0,2.18]],logM);
  wall(-4.2,-3.2,-4.2,3.2,[[1.0,2.3,1.0,2.1]],logM2);
  wall(4.2,-3.2,4.2,3.2,[[2.25,3.25,0,2.18]],logM2);
  wall(4.2,-3.2,8.0,-3.2,[],logM);wall(8.0,-3.2,8.0,1.0,[[1.6,2.8,1.0,2.1]],logM2);wall(4.2,1.0,8.0,1.0,[],logM);
  {const f=new THREE.Mesh(new THREE.PlaneGeometry(8.4,6.4),floorM);f.rotation.x=-Math.PI/2;f.receiveShadow=true;G.add(f);
   const f2=new THREE.Mesh(new THREE.PlaneGeometry(3.8,4.2),floorM);f2.rotation.x=-Math.PI/2;f2.position.set(6.1,0,-1.1);G.add(f2);
   const c=new THREE.Mesh(new THREE.PlaneGeometry(8.4,6.4),ceilM);c.rotation.x=Math.PI/2;c.position.y=H;G.add(c);
   const c2=new THREE.Mesh(new THREE.PlaneGeometry(3.8,4.2),ceilM);c2.rotation.x=Math.PI/2;c2.position.set(6.1,H,-1.1);G.add(c2);
   for(const x of [-2.6,0,2.6])box(.22,.24,6.4,x,H-.12,0,beamM);box(8.4,.26,.26,0,H-.13,-3.05,beamM);box(8.4,.26,.26,0,H-.13,3.05,beamM)}
  // Fenster (Himmel draußen, Farbe folgt der Tageszeit)
  const winM=new THREE.MeshBasicMaterial({color:0x2a3550});LODGE.winM=winM;
  const pane=(w,h,x,y,z,ry)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),winM);p.position.set(x,y,z);p.rotation.y=ry;G.add(p);
    for(const [ww,hh,dx,dy] of [[w+.12,.08,0,h/2],[w+.12,.08,0,-h/2],[.08,h,w/2,0],[.08,h,-w/2,0],[.05,h,0,0]]){const b=box(ww,hh,.08,0,0,0,beamM,ry);b.position.set(x+Math.cos(ry)*dx,y+dy,z-Math.sin(ry)*dx)}};
  pane(1.4,1.1,0,1.55,3.25,Math.PI);pane(1.3,1.1,-4.25,1.55,-1.85,Math.PI/2);pane(1.2,1.1,8.05,1.55,-1.0,-Math.PI/2);
  // Teppich
  {const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext&&c.getContext('2d');if(x){x.fillStyle='#6b2a1e';x.fillRect(0,0,128,128);x.strokeStyle='#c9a25a';x.lineWidth=5;x.strokeRect(10,10,108,108);x.strokeStyle='#2c3a2a';x.lineWidth=3;x.strokeRect(22,22,84,84);x.fillStyle='rgba(201,162,90,.55)';for(const [cx,cy] of [[40,40],[88,40],[40,88],[88,88],[64,64]]){x.beginPath();x.moveTo(cx,cy-7);x.lineTo(cx+7,cy);x.lineTo(cx,cy+7);x.lineTo(cx-7,cy);x.closePath();x.fill()}}
   const t=new THREE.CanvasTexture(c);const r=new THREE.Mesh(new THREE.PlaneGeometry(2.6,3.2),new THREE.MeshStandardMaterial({map:t,roughness:1}));r.rotation.x=-Math.PI/2;r.position.set(-2.55,.01,.35);G.add(r)}
  // Waffenschrank – ausgeschildert, mit Messingrahmen und eigenem Licht
  if(A.schrank)for(const x of [-1.4,-.62]){const s=A.schrank.clone(true);s.position.set(x-.14,0,-2.8);G.add(s)}
  else for(const x of [-1.4,-.62])box(.52,1.83,.37,x,.92,-2.95,new THREE.MeshStandardMaterial({color:0x2e3236,metalness:.5,roughness:.5}));
  box(1.95,.05,.05,-1.01,1.98,-2.6,brass);box(.05,1.98,.05,-1.97,.99,-2.6,brass);box(.05,1.98,.05,-.05,.99,-2.6,brass);
  {const s=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.42),new THREE.MeshBasicMaterial({map:signTex(['WAFFEN & MUNITION','Antippen zum Öffnen'],512,128,'#2a1d12','#e8c98a')}));s.position.set(-1.01,2.35,-3.08);G.add(s)}
  // Trophäenwand: ein Hirsch (hirschtrophaeen.js), darunter das Schild „Trophäen ansehen“
  box(2.5,1.5,.06,2.3,1.75,-3.07,new THREE.MeshStandardMaterial({map:plankTex([92,62,40],21,2,1),roughness:.8}));
  for(const x of [1.5,2.3,3.1]){const sh=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.05,6),new THREE.MeshStandardMaterial({color:0x6b4428,roughness:.6}));sh.rotation.x=Math.PI/2;sh.position.set(x,1.85,-3.0);G.add(sh)}
  {const s=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.3),new THREE.MeshBasicMaterial({map:signTex(['TROPHÄEN'],384,96,'#3a2716','#e8c98a')}));s.position.set(2.3,2.68,-3.03);G.add(s)}
  {const s=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.4),new THREE.MeshBasicMaterial({map:signTex(['TROPHÄEN ANSEHEN','Antippen oder E'],480,128,'#2a1d12','#e8c98a')}));s.position.set(2.3,.78,-3.03);G.add(s)}
  // Schild über der Schießstand-Tür
  {const s=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.32),new THREE.MeshBasicMaterial({map:signTex(['SCHIESSSTAND','Tür antippen'],416,120,'#2a1d12','#e8c98a')}));s.position.set(2.6,2.45,3.08);s.rotation.y=Math.PI;G.add(s)}
  // Möbel (Vorderseite der Modelle zeigt nach +z; ry=PI/2 → Front nach +x, -PI/2 → -x, PI → -z)
  const darkWood=new THREE.MeshStandardMaterial({color:0x4a3020,roughness:.7});
  const put=(pk,n,s,x,y,z,ry)=>{const p=A[pk]&&piece(A[pk],n,1);if(!p)return null;if(Array.isArray(s))p.scale.set(s[0],s[1],s[2]);else p.scale.setScalar(s);p.position.set(x,y,z);p.rotation.y=ry;G.add(p);return p};
  // Sitzecke links: Sofa an der Wand, Sessel gegenüber dem Fenster, Tisch dazwischen
  put('wohn','SM_Koltuk_1',.62,-3.58,0,.75,Math.PI/2);
  put('wohn','SM_Koltuk_2',.62,-2.35,0,-1.25,0);
  box(.62,.05,1.1,-2.35,.43,.75,darkWood);for(const [dx,dz] of [[-.26,-.5],[.26,-.5],[-.26,.5],[.26,.5]])box(.05,.41,.05,-2.35+dx,.205,.75+dz,darkWood);
  put('wohn','Cube544',1.0,-3.8,0,-.62,0);
  // Anrichte unter dem Fenster, Kommode mit Büchern rechts, Uhr über dem Fenster
  put('wohn','SM_Tv_Unitesi',.6,0,0,2.85,Math.PI);
  put('wohn','SM_Sifonyer',.75,3.88,0,1.55,-Math.PI/2);put('retro','Cube006',.45,-.25,.41,2.85,Math.PI);
  // Fernseher: alle bisherigen Schüsse ansehen
  {const tvM=new THREE.MeshStandardMaterial({color:0x151515,roughness:.45,metalness:.2});
   box(.1,.62,1.06,3.92,.84+.36,1.55,tvM);box(.18,.04,.36,3.92,.86,1.55,tvM);box(.06,.07,.06,3.92,.9,1.55,tvM);
   const c=document.createElement('canvas');c.width=512;c.height=300;const x=c.getContext&&c.getContext('2d');
   if(x){const g=x.createLinearGradient(0,0,0,300);g.addColorStop(0,'#1d2a33');g.addColorStop(1,'#0c1217');x.fillStyle=g;x.fillRect(0,0,512,300);
     x.fillStyle='#e8c98a';x.font='bold 46px sans-serif';x.textAlign='center';x.fillText('SCHÜSSE',256,130);x.font='28px sans-serif';x.fillStyle='#cdd6dc';x.fillText('alle bisherigen ansehen',256,182);
     x.strokeStyle='rgba(232,201,138,.6)';x.lineWidth=4;x.strokeRect(14,14,484,272)}
   const sc=new THREE.Mesh(new THREE.PlaneGeometry(.96,.54),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));sc.position.set(3.865,1.2,1.55);sc.rotation.y=-Math.PI/2;G.add(sc)}
  put('retro','Cylinder001',.45,0,2.38,3.06,Math.PI);
  // Türen: Ausgang links, Schießstand rechts (füllen die Öffnungen 1,1 × 2,18 m)
  const doorS=[1.1/1.37,2.18/3.34,.63];
  for(const x of [-2.6,2.6]){put('retro','Cube002',doorS,x,0,3.2,Math.PI);
    box(1.28,.1,.26,x,2.23,3.2,beamM);box(.09,2.28,.26,x-.6,1.14,3.2,beamM);box(.09,2.28,.26,x+.6,1.14,3.2,beamM)}
  {const s=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.3),new THREE.MeshBasicMaterial({map:signTex(['AUSGANG','Tür antippen'],384,120,'#2a1d12','#e8c98a')}));s.position.set(-2.6,2.5,3.08);s.rotation.y=Math.PI;G.add(s)}
  // Durchgang ins Schlafzimmer: Rahmen
  box(.26,.1,1.18,4.2,2.23,-.45,beamM);box(.26,2.28,.09,4.2,1.14,-1.0,beamM);box(.26,2.28,.09,4.2,1.14,.1,beamM);
  {const s=new THREE.Mesh(new THREE.PlaneGeometry(1.0,.26),new THREE.MeshBasicMaterial({map:signTex(['SCHLAFEN'],384,100,'#2a1d12','#e8c98a')}));s.position.set(4.08,2.5,-.45);s.rotation.y=-Math.PI/2;G.add(s)}
  // Schlafzimmer: Kleiderschrank an der Wand gegenüber dem Bett
  put('retro','Cube001',.63,6.9,0,.58,Math.PI);
  if(A.bett){const b=A.bett.clone(true);b.scale.setScalar(.8);b.position.set(6.15,0,-3.1+1.04*.8);G.add(b)}
  // Licht
  const lamp=(x,y,z,i,d)=>{const l=new THREE.PointLight(0xffc58a,i,d,1.4);if(l.position)l.position.set(x,y,z);G.add(l);
    const bulb=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),new THREE.MeshBasicMaterial({color:0xffe2b0}));bulb.position.set(x,y+.05,z);G.add(bulb)};
  lamp(-1.2,2.65,.3,1.0,10);lamp(2.2,2.65,-.6,.9,9);lamp(6.1,2.6,-.6,1.15,7);lamp(-1.0,2.2,-2.1,.7,3.5);
  {const l=new THREE.PointLight(0xffb870,.6,4,1.6);if(l.position)l.position.set(-3.8,1.55,-.62);G.add(l)}
  G.add(new THREE.AmbientLight(0xffe0c0,.22));
  // begehbare Flächen und Hindernisse (lokal)
  LODGE.rects=[[-3.9,3.9,-2.9,2.9],[3.7,4.7,-.95,-.05],[4.5,7.7,-2.9,.7]];
  LODGE.obst=[[1.6,3.0,-3.3,-2.75],[-2.05,0,-3.3,-2.4],[-4.2,-3.05,-.4,1.9],[-2.7,-2.0,.15,1.35],[-3.1,-1.6,-1.8,-.7],[-4.0,-3.6,-.85,-.4],[3.55,4.2,.75,2.35],[-.65,.65,2.55,3.3],[4.95,7.35,-3.3,-1.1],[6.2,7.6,.2,1.1]];
  // Stellen zum Antippen (lokal): x,z, Radius, Text
  LODGE.spots=[{k:'out',x:-2.6,z:2.7,r:1.7,label:'Lodge verlassen'},{k:'stand',x:2.6,z:2.7,r:1.7,label:'Zum Schießstand'},
    {k:'shop',x:-1.0,z:-2.55,r:2.1,label:'Waffenschrank öffnen'},{k:'troph',x:2.3,z:-2.9,r:2.0,label:'Trophäen ansehen'},{k:'bed',x:6.15,z:-1.6,r:2.4,label:'Schlafen'},{k:'tv',x:3.0,z:1.55,r:1.7,label:'Fernseher: alle Schüsse'}];
}

// ---------- Shop nur am Waffenschrank, alle Schüsse nur am Fernseher ----------
{const _os=openShop;openShop=function(){if(isIsle()&&!LODGE.in){msg('Den Shop gibt es nur am Waffenschrank in der Lodge',2.6);return}return _os.apply(this,arguments)}}
{const _or=openReview;openReview=function(rec,list,tv){if(isIsle()&&!tv&&!list){msg('Alle Schüsse siehst du am Fernseher in der Lodge',2.6);return}return _or.apply(this,arguments)}}
setTimeout(()=>{for(const id of ['sShop','sRev','pmShop','pmRev','shopBtn','revBtn']){const e=document.getElementById(id);if(e&&e.style)e.style.display='none'}},0);
// ---------- Betreten / Verlassen ----------
// Sonne und Himmelslicht wirken drinnen kaum (sonst überstrahlt der Raum)
if(typeof applyDay==='function'){const _ad=applyDay;applyDay=function(t){_ad(t);if(LODGE.in){sun.intensity=0;hemi.intensity=.22;vmLights.forEach((l,j)=>l.intensity=j?.35:.55)}}}
const lodgeLight=()=>{try{applyDay(typeof dayT!=='undefined'?dayT:.3)}catch(e){}};
function lodgeEnter(quick,at){
  const go=()=>{LODGE.in=true;LODGE.int.visible=true;if(LODGE.ext)LODGE.ext.visible=true;optWant=null;if(typeof setProne==='function'&&PL.prone)setProne(false);PL.crouch=false;
    const sp=at==='stand'?{x:2.6,z:2.2}:{x:-2.6,z:2.2};PL.onFoot=true;PL.x=LODGE.IX+sp.x;PL.z=LODGE.IZ+sp.z;yaw=0;pitch=-.05;
    cam.position.set(PL.x,LODGE.FY+1.68,PL.z);document.body.classList.add('inLodge','walk');scene.fog.near=200;scene.fog.far=1200;
    for(const a of animals)if(a.state!=='down'&&!a.wounded){scene.remove(a.g);a.removed=true}for(let i=animals.length-1;i>=0;i--)if(animals[i].removed)animals.splice(i,1);
    lodgeLight();msg('Willkommen in der Lodge',2.2)};
  if(quick)go();else fadeDo(go);
}
function lodgeLeave(quick){
  const go=()=>{LODGE.in=false;if(LODGE.int)LODGE.int.visible=false;document.body.classList.remove('inLodge');scene.fog.near=MP.fog[0];scene.fog.far=MP.fog[1];
    if(isIsle()){const d=lodgeDoorWorld();PL.x=d.x;PL.z=d.z+.8;yaw=Math.PI;pitch=-.05;cam.position.set(PL.x,heightAt(PL.x,PL.z)+1.68,PL.z);scatterGrass(PL.x,PL.z,52,grassFilter);placeSun(PL.x,PL.z);spawnT=2}lodgeLight()};
  if(quick)go();else fadeDo(go);
}

// ---------- Bewegung: Wände der Lodge ----------
{const _u=updatePirsch;updatePirsch=function(dt){const px=PL.x,pz=PL.z;const r=_u.apply(this,arguments);
  if(isIsle()){
    if(LODGE.in){const lx=PL.x-LODGE.IX,lz=PL.z-LODGE.IZ,ok=(x,z)=>LODGE.rects.some(q=>x>q[0]&&x<q[1]&&z>q[2]&&z<q[3])&&!LODGE.obst.some(q=>x>q[0]-.25&&x<q[1]+.25&&z>q[2]-.25&&z<q[3]+.25);
      if(!ok(lx,lz)){if(ok(lx,pz-LODGE.IZ))PL.z=pz;else if(ok(px-LODGE.IX,lz))PL.x=px;else{PL.x=px;PL.z=pz}cam.position.x=PL.x;cam.position.z=PL.z}}
    else if(lodgeFoot(PL.x,PL.z)){if(!lodgeFoot(PL.x,pz))PL.z=pz;else if(!lodgeFoot(px,PL.z))PL.x=px;else{PL.x=px;PL.z=pz}cam.position.x=PL.x;cam.position.z=PL.z}
  }
  return r}}

// ---------- Antippen: Lodge-Tür, Schrank, Bett … ----------
{const _ui=updateInteract;updateInteract=function(){
  _ui.apply(this,arguments);if(actTarget||!isIsle()||!started||ended||paused||!PL.onFoot||optKind==='scope'||optKind==='glass')return;
  let t=null;const d=lookDir(),hl=Math.hypot(d.x,d.z)||1;
  const facing=(x,z,max)=>{const vx=x-PL.x,vz=z-PL.z,dist=Math.hypot(vx,vz);return dist<.6||(vx*d.x+vz*d.z)/(dist*hl)>Math.cos(max)};
  // in der Lodge: das Ziel, auf das du am ehesten schaust (Winkel zählt mehr als Abstand)
  if(LODGE.in){let best=null;for(const s of LODGE.spots){const x=LODGE.IX+s.x,z=LODGE.IZ+s.z,vx=x-PL.x,vz=z-PL.z,dist=Math.hypot(vx,vz);if(dist>=s.r)continue;
      const ang=dist<.35?.9:Math.acos(clamp((vx*d.x+vz*d.z)/(dist*hl),-1,1));if(ang>1.0)continue;const sc=ang+dist*.25;if(!best||sc<best.sc)best={s,sc}}
    if(best)t={k:'isle_'+best.s.k,label:best.s.label}}
  else{const dw=lodgeDoorWorld();if(Math.hypot(dw.x-PL.x,dw.z-PL.z)<3.4&&facing(ISLE.lodge.x-5.6,ISLE.lodge.z+3.5,1.1))t={k:'isle_in',label:LODGE.ready?'Lodge betreten':'Lodge wird eingerichtet…'}}
  if(!t)return;actTarget=t;const b=$('act');if(b.textContent!==t.label)b.textContent=t.label;if(b.style.display!=='grid')b.style.display='grid';
}}
{const _da=doAct;doAct=function(){const t=actTarget;if(!t||String(t.k).indexOf('isle_')!==0)return _da.apply(this,arguments);
  const k=t.k.slice(5);
  if(k==='in'){if(!LODGE.ready){msg('Die Lodge wird noch eingerichtet – gleich geht’s',2.5);return}lodgeEnter()}
  else if(k==='out')lodgeLeave();
  else if(k==='shop')openShop();
  else if(k==='bed')openSleep();
  else if(k==='tv'){if(!reviews.length){msg('Noch keine Schüsse auf Wild',2.5);return}openReview(null,null,true)}
  else if(k==='troph'){if(typeof HT!=='undefined'&&HT.ansicht)HT.ansicht();else msg('Trophäen werden noch geladen – gleich nochmal',2.4)}
  else if(k==='stand')fadeDo(()=>{LODGE.in=false;document.body.classList.remove('inLodge');if(LODGE.int)LODGE.int.visible=false;scene.fog.near=MP.fog[0];scene.fog.far=MP.fog[1];travel('stand')});
}}
// In der Lodge wird nicht geschossen
{const _f=fire;fire=function(){if(LODGE.in){msg('In der Lodge wird nicht geschossen',2);return}return _f.apply(this,arguments)}}
// Vom Schießstand zurück: in die Lodge
{const _t=travel;travel=function(k){let a=null;if(k==='insel'&&MP.mode==='stand')a=ISLE.arrive=LODGE.ready?'lodgeIn':'lodge';
  // Uhrzeit und Punkte bleiben beim Wechsel zwischen Insel und Schießstand erhalten
  const keep=started&&!ended?{dayT,score}:null;
  const r=_t.apply(this,arguments);
  if(keep){if(k==='insel')dayT=keep.dayT;else TRAVEL_KEEP=keep.dayT;score=keep.score;if(typeof renderHud==='function')renderHud()}
  if(k==='insel'&&typeof TRAVEL_KEEP!=='undefined'&&TRAVEL_KEEP!=null){dayT=TRAVEL_KEEP;TRAVEL_KEEP=null}
  if(a&&isIsle()){ISLE.arrive=a;isleSetup()}return r}}
var TRAVEL_KEEP=null;

// ---------- Schlafen (12/2026): 1 Monat (100 $, Aufwachzeit wählbar) oder 1 Jahr (1000 $, Aufwachen am Morgen) ----------
// Jeder tdNewDay() ist ein Spielmonat (jahreslauf.js: JL.weiter → Wildbestand WB.monat). „1 Monat“ = genau einmal, „1 Jahr“ = genau zwölfmal –
// unabhängig von der Uhrzeit beim Einschlafen. Nicht gekühltes, nicht abgegebenes Wildbret verdirbt (WK.verdirbt in wildkammer.js).
const SLEEP_COST={monat:100,jahr:1000};
const SLEEP_PHASEN=[['morgen','Morgen'],['tag','Mittag'],['abend','Abend'],['nacht','Nacht']];
// Aufwachzeiten (Minuten) im Zielmonat: nach Sonnenauf- und -untergang des Monats (JL.SONNE), damit die Tageszeit auch stimmt
function sleepZeiten(mo){const [sr,ss]=JL.SONNE[mo],r5=x=>Math.round(x/5)*5;
  return {morgen:r5(sr),tag:r5((sr+ss)/2),abend:r5(ss-30),nacht:Math.min(1435,Math.max(1380,r5(ss+125)))}}
function sleepZiel(n){return ((JL.monat-1+n)%12)+1}            // Zielmonat nach n Monaten
function openSleep(){
  if(typeof tdOn!=='function'||!tdOn()){msg('Schlafen geht nur auf der Insel',2.5);return}
  const ov=$('sleepOv');paused=true;optWant=null;ov.dataset.ask='';sleepRender();ov.style.display='flex';
}
// Verderbendes Wildbret als Text (leer = nichts verdirbt)
function sleepWarn(){if(typeof STUT!=='undefined'&&STUT.on)return '';     // im Jagdschein-Tutorial wird nicht geschlafen
  const L=typeof WK!=='undefined'&&WK.verdirbt?WK.verdirbt(false):[];if(!L.length)return '';
  const t=L.slice(0,4).map(x=>x.name+(x.kg?' ('+x.kg+' kg)':'')+' – '+x.wo).join('; ')+(L.length>4?' und '+(L.length-4)+' weitere':'');
  return (L.length>1?L.length+' Stücke verderben':'1 Stück verdirbt')+': '+t+'. Gekühltes Wildbret an den Haken, Teilstücke im Kühlhaus und deine Trophäen bleiben.'}
function sleepRender(){
  const ov=$('sleepOv'),g=SH.money,ziel=sleepZiel(1),Z=sleepZeiten(ziel),zj=sleepZeiten(sleepZiel(12));
  const arm=ov.dataset.ask?ov.dataset.ask.split(':'):null;
  $('slMonatT').textContent='1 Monat schlafen · '+SLEEP_COST.monat+' $';
  $('slMonatS').textContent='Es wird '+JL.name(ziel,ziel<JL.monat?JL.jahr+1:JL.jahr)+'. Wann willst du aufwachen?';
  for(const b of document.querySelectorAll('#slQuick button')){const k=b.dataset.p,m=Z[k];
    b.innerHTML=SLEEP_PHASEN.find(x=>x[0]===k)[1]+'<small>'+tdClock(m)+' Uhr</small>';b.classList.toggle('off',g<SLEEP_COST.monat);b.classList.toggle('arm',!!arm&&arm[0]==='monat'&&arm[1]===k)}
  $('slJahrT').textContent='1 Jahr schlafen · '+SLEEP_COST.jahr+' $';
  $('slJahrS').textContent='Es wird wieder '+JL.MON[JL.monat-1]+', aber ein Jahr später. Du wachst am Morgen auf.';
  const jb=$('slJahr');jb.innerHTML='Aufwachen am Morgen<small>'+tdClock(zj.morgen)+' Uhr · '+JL.name(JL.monat,JL.jahr+1)+'</small>';jb.classList.toggle('off',g<SLEEP_COST.jahr);jb.classList.toggle('arm',!!arm&&arm[0]==='jahr');
  const w=sleepWarn(),wb=$('slWarn');wb.style.display=w?'block':'none';wb.textContent=w?'Achtung: '+w+(arm?' Wirklich schlafen? Tippe noch einmal auf den Knopf.':''):'';wb.classList.toggle('ask',!!(w&&arm));$('slInfo').style.display=w?'none':'block';
  $('slKurz').textContent='Du hast '+fmtD(Math.round(g))+'.'+(g<SLEEP_COST.monat?' Zu wenig Geld zum Schlafen.':g<SLEEP_COST.jahr?' Für 1 Jahr fehlen dir '+fmtD(Math.ceil(SLEEP_COST.jahr-g))+'.':'');
  const h=$('slHint');h.textContent=!hasThermal()?'Nachts jagst du nur mit Wärmebild – im Shop unter Ferngläser oder Zielfernrohre.':'';
}
// Knopf gedrückt: Geld prüfen, bei verderbendem Wildbret erst noch einmal nachfragen (zweiter Druck auf denselben Knopf schläft wirklich)
function sleepWahl(art,phase){
  const ov=$('sleepOv'),kosten=SLEEP_COST[art];
  if(typeof STUT!=='undefined'&&STUT.on){msg('Heute noch nicht – erst den Jagdschein machen',2.5);return}
  if(SH.money<kosten){msg('Zu wenig Geld: '+(art==='jahr'?'1 Jahr':'1 Monat')+' schlafen kostet '+fmtD(kosten),2.8);return}
  const key=art+':'+(phase||'');
  if(sleepWarn()&&ov.dataset.ask!==key){ov.dataset.ask=key;sleepRender();return}
  sleepGo(art,phase)}
function sleepGo(art,phase){
  const kosten=SLEEP_COST[art],n=art==='jahr'?12:1;
  if(SH.money<kosten){msg('Zu wenig Geld: '+fmtD(kosten),2.5);return}
  const mm=sleepZeiten(sleepZiel(n))[art==='jahr'?'morgen':phase];     // Aufwachzeit im Zielmonat
  $('sleepOv').style.display='none';
  SH.money-=kosten;shopSave();renderHud();
  const f=$('fade'),t=$('slFadeT');t.textContent=art==='jahr'?'Ein Jahr vergeht …':'Ein Monat vergeht …';f.classList.add('on','sleep');
  setTimeout(()=>{
    let weg=0;try{if(typeof WK!=='undefined'&&WK.verdirbt)weg=WK.verdirbt(true).length}catch(e){console.warn('Schlafen: Verderben',e)}
    try{if(typeof anschuesseLoeschen==='function')anschuesseLoeschen()}catch(e){console.warn('Schlafen: Anschüsse',e)}   // nach einer Nacht über einen Monat ist die Nachsuche vorbei
    for(let i=0;i<n;i++)tdNewDay();                                  // JL.weiter(): Monat, Jahreszeit, Wildbestand
    TD.phase='';tdSet(mm,true);TD.phase=tdPhaseOf(mm);
    // Wild neu verteilen: alles Lebende verschwindet, neue Gruppen kommen aus dem fortgeschriebenen Bestand (Alter, Setzzeit, Verluste)
    for(const a of animals)if(a.state!=='down'&&!a.removed){a.removed=true;try{scene.remove(a.g)}catch(e){}}
    for(let i=animals.length-1;i>=0;i--)if(animals[i].removed)animals.splice(i,1);
    try{tdRedistribute(0)}catch(e){}
    if(typeof spawnT!=='undefined')spawnT=Math.min(spawnT,1.5);
    PL.hr=0;paused=false;
    if(typeof saveSoon==='function')saveSoon('schlafen');
    setTimeout(()=>{f.classList.remove('on','sleep');msg('Gut geschlafen – '+tdClock(mm)+' Uhr, '+JL.name()+' · −'+kosten+' $'+(weg?' · '+(weg>1?weg+' Stücke':'1 Stück')+' verdorben':''),3.8)},1100);
  },520);
}

// ---------- Wegpunkte ----------
function wpMark(){
  if(!glassOn()){msg('Erst das Fernglas ansetzen',2);return}
  cam.updateMatrixWorld();const o=cam.position.clone(),d=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);
  const h=worldHit(o,d,1500,true);if(!h||h.kind==='water'){msg('Kein Punkt im Blick – auf Boden oder Bäume zielen',2.4);return}
  const w={id:Date.now()+''+Math.floor(Math.random()*1000),n:wpN++,x:+h.point.x.toFixed(1),z:+h.point.z.toFixed(1)};WP.push(w);wpSave();
  msg('Wegpunkt '+w.n+' gesetzt · '+Math.round(h.dist)+' m',2.4);try{click(3000,.3)}catch(e){}
}
function wpDelete(id){const i=WP.findIndex(w=>w.id===id);if(i>=0){const n=WP[i].n;WP.splice(i,1);wpSave();msg('Wegpunkt '+n+' gelöscht',2)}}
// Koordinaten bezogen auf die Lodge: Nord/Süd, Ost/West
function coordText(x,z){const n=-(z-ISLE.lodge.z),e=x-ISLE.lodge.x;return Math.abs(Math.round(n))+' m '+(n>=0?'Nord':'Süd')+' · '+Math.abs(Math.round(e))+' m '+(e>=0?'Ost':'West')}

// ---------- Minikarte: Lodge, Kanzeln, Wegpunkte ----------
// Eigene Position und Blickrichtung für beide Karten (Blickrichtung aus der echten Kamera)
function isleMe(){if(typeof LODGE!=='undefined'&&LODGE.in)return lodgeDoorWorld();return PL.onFoot?{x:PL.x,z:PL.z}:{x:cam.position.x,z:cam.position.z}}
// Anschüsse und Markierungen für die Karten: {x,z,kind,col,dir,label}
function isleShots(){const L=[];
  // Nur der Anschuss selbst – kein Zustand, keine Fluchtrichtung (wie in echt: selbst herausfinden)
  if(typeof ANSCHUSS!=='undefined')for(const s of ANSCHUSS)L.push({x:s.x,z:s.z,kind:'ans',label:'Anschuss',sub:''});
  return L}
function drawShotIcon(x,px,py,s,q){x.save();x.translate(px,py);x.scale(s,s);
  if(q.kind==='ans'){if(false){const fx=-Math.sin(q.dir),fz=-Math.cos(q.dir);x.strokeStyle='rgba(226,85,58,.95)';x.lineWidth=2;x.setLineDash&&x.setLineDash([4,3]);x.beginPath();x.moveTo(0,0);x.lineTo(fx*26,fz*26);x.stroke();x.setLineDash&&x.setLineDash([]);
      x.fillStyle='#e2553a';x.beginPath();x.moveTo(fx*32,fz*32);x.lineTo(fx*24-fz*5,fz*24+fx*5);x.lineTo(fx*24+fz*5,fz*24-fx*5);x.closePath();x.fill()}
    x.fillStyle='#e2553a';x.strokeStyle='rgba(0,0,0,.8)';x.lineWidth=2.5;x.beginPath();x.arc(0,0,8,0,6.283);x.stroke();x.fill();
    x.strokeStyle='#fff6ea';x.lineWidth=2.2;x.beginPath();x.moveTo(-4,-4);x.lineTo(4,4);x.moveTo(4,-4);x.lineTo(-4,4);x.stroke()}
  else{x.fillStyle=q.col;x.strokeStyle='rgba(0,0,0,.75)';x.lineWidth=2;x.beginPath();x.arc(0,0,6,0,6.283);x.stroke();x.fill()}
  x.restore()}
function drawMeArrow(x,px,py,h,s){x.save();x.translate(px,py);x.rotate(-h);x.scale(s,s);{const g=x.createRadialGradient(0,0,4,0,0,70);g.addColorStop(0,'rgba(255,246,234,.5)');g.addColorStop(1,'rgba(255,246,234,0)');x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.arc(0,0,70,-Math.PI/2-.42,-Math.PI/2+.42);x.closePath();x.fill()}x.fillStyle='#fff6ea';x.strokeStyle='rgba(0,0,0,.8)';x.lineWidth=2.5;x.beginPath();x.moveTo(0,-13);x.lineTo(9,10);x.lineTo(0,5);x.lineTo(-9,10);x.closePath();x.stroke();x.fill();x.restore()}
function isleMiniPins(x,toP,S){
  if(!isIsle())return;const inV=(p)=>p[0]>-10&&p[1]>-10&&p[0]<S+10&&p[1]<S+10;
  {const p=toP(ISLE.lodge.x,ISLE.lodge.z);if(inV(p))drawLodgeIcon(x,p[0],p[1],1)}
  if(typeof SITZNAME!=='undefined')SITZNAME.mini(x,toP,S);else ISLE.kanz.forEach((k,i)=>{const p=toP(k.x,k.z);if(inV(p))drawKanzIcon(x,p[0],p[1],1,i+1)});
  for(const w of WP){const p=toP(w.x,w.z);if(inV(p))drawWpIcon(x,p[0],p[1],1,w.n)}
  for(const q of isleShots()){const p=toP(q.x,q.z);if(inV(p))drawShotIcon(x,p[0],p[1],1,q)}
}
function drawLodgeIcon(x,px,py,s){x.save();x.translate(px,py);x.scale(s,s);x.fillStyle='#e8c98a';x.strokeStyle='rgba(0,0,0,.75)';x.lineWidth=2.5;
  x.beginPath();x.moveTo(-10,2);x.lineTo(0,-9);x.lineTo(10,2);x.lineTo(7,2);x.lineTo(7,10);x.lineTo(-7,10);x.lineTo(-7,2);x.closePath();x.stroke();x.fill();x.restore()}
function drawKanzIcon(x,px,py,s,n){x.save();x.translate(px,py);x.scale(s,s);x.fillStyle='#ffd27a';x.strokeStyle='rgba(0,0,0,.75)';x.lineWidth=2.5;
  x.beginPath();x.moveTo(0,-11);x.lineTo(10,7);x.lineTo(-10,7);x.closePath();x.stroke();x.fill();x.fillStyle='#2a1d12';x.font='700 12px "Barlow Condensed",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(String(n),0,2);x.restore()}
function drawWpIcon(x,px,py,s,n){x.save();x.translate(px,py);x.scale(s,s);x.fillStyle='#5fd0ff';x.strokeStyle='rgba(0,0,0,.75)';x.lineWidth=2.5;
  x.beginPath();x.moveTo(0,-11);x.lineTo(8,0);x.lineTo(0,11);x.lineTo(-8,0);x.closePath();x.stroke();x.fill();x.fillStyle='#08202a';x.font='700 11px "Barlow Condensed",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(String(n),0,1);x.restore()}

// ---------- Große Karte: wischen, zoomen, Punkte antippen ----------
const MAPV={cx:0,cz:0,z:0,pins:[],img:null,imgS:0,ptr:new Map(),moved:false,pinch:null,sel:null};
function mapBaseImg(){
  const N=720,S=ISL*2+80,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),img=x.createImageData(N,N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const wx=(i/N-.5)*S,wz=(j/N-.5)*S,h=heightAt(wx,wz),k=(j*N+i)*4;let r,g,b;
    if(h<0){r=44;g=90;b=104}else if(h<1.6){r=205;g=185;b=138}else{const f=forestD(wx,wz),fd=f>.64?2:f>.55?1:0;r=fd===2?46:fd===1?70:116;g=fd===2?66:fd===1?92:140;b=fd===2?32:fd===1?44:64;
      const l=1+h/120;r*=l;g*=l;b*=l;if(Math.round(h)%10===0){r*=.84;g*=.84;b*=.84}}
    img.data[k]=r;img.data[k+1]=g;img.data[k+2]=b;img.data[k+3]=255}
  x.putImageData(img,0,0);MAPV.img=c;MAPV.imgS=S;
}
// Größe der großen Karte nur einmal ausmessen (jedes Ausmessen rechnet die Oberfläche neu); neu nach Öffnen oder Drehen
function mapSize(){if(MAPV.ms&&MAPV.ms.cv.isConnected)return MAPV.ms;const cv=$('mapCv'),w=cv.clientWidth,h=cv.clientHeight,s={cv,w:w||600,h:h||400};if(w&&h)MAPV.ms=s;return s}
window.addEventListener('resize',()=>{MAPV.ms=null});
function mapW2S(wx,wz){const {w,h}=mapSize();return [w/2+(wx-MAPV.cx)*MAPV.z,h/2+(wz-MAPV.cz)*MAPV.z]}
function mapS2W(sx,sy){const {w,h}=mapSize();return [MAPV.cx+(sx-w/2)/MAPV.z,MAPV.cz+(sy-h/2)/MAPV.z]}
function mapClampZ(){const {w,h}=mapSize(),S=ISL*2+80;MAPV.z=clamp(MAPV.z,Math.min(w,h)/S,5);MAPV.cx=clamp(MAPV.cx,-S/2,S/2);MAPV.cz=clamp(MAPV.cz,-S/2,S/2)}
function mapRender(){
  const {cv,w,h}=mapSize(),dpr=Math.min(2,window.devicePixelRatio||1);if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
  const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle='#1c3a44';x.fillRect(0,0,w,h);
  if(!MAPV.img)mapBaseImg();const S=MAPV.imgS,[ox,oy]=mapW2S(-S/2,-S/2);x.imageSmoothingEnabled=MAPV.z<1.2;x.drawImage(MAPV.img,ox,oy,S*MAPV.z,S*MAPV.z);
  // Raster alle 100 m
  x.strokeStyle='rgba(255,255,255,.07)';x.lineWidth=1;const st=MAPV.z<.6?200:100;
  for(let g=-1100;g<=1100;g+=st){const [a]=mapW2S(g,0),[,b]=mapW2S(0,g);x.beginPath();x.moveTo(a,0);x.lineTo(a,h);x.stroke();x.beginPath();x.moveTo(0,b);x.lineTo(w,b);x.stroke()}
  MAPV.pins=[];const sc=clamp(.8+MAPV.z*.5,1,1.6);
  {const [px,py]=mapW2S(ISLE.lodge.x,ISLE.lodge.z);drawLodgeIcon(x,px,py,sc*1.2);MAPV.pins.push({t:'lodge',px,py,name:'Lodge',x:ISLE.lodge.x,z:ISLE.lodge.z});
   if(MAPV.z>.45){x.font='600 14px "Barlow Condensed",sans-serif';x.fillStyle='#fff6ea';x.strokeStyle='rgba(0,0,0,.8)';x.lineWidth=3;x.textAlign='center';x.strokeText('Lodge',px,py+24);x.fillText('Lodge',px,py+24)}}
  // Zeichen und Namen aller Hochsitze (js/sitznamen.js)
  if(typeof SITZNAME!=='undefined')SITZNAME.karte(x,sc);else ISLE.kanz.forEach((k,i)=>{const [px,py]=mapW2S(k.x,k.z);drawKanzIcon(x,px,py,sc*1.2,i+1);MAPV.pins.push({t:'kanz',px,py,name:k.name,sub:k.kurz,x:k.x,z:k.z});
    if(MAPV.z>.45){x.font='600 14px "Barlow Condensed",sans-serif';x.fillStyle='#ffe6b0';x.strokeStyle='rgba(0,0,0,.8)';x.lineWidth=3;x.textAlign='center';x.strokeText(k.name,px,py+24);x.fillText(k.name,px,py+24)}});
  for(const wp of WP){const [px,py]=mapW2S(wp.x,wp.z);drawWpIcon(x,px,py,sc*1.15,wp.n);MAPV.pins.push({t:'wp',px,py,name:'Wegpunkt '+wp.n,id:wp.id,x:wp.x,z:wp.z})}
  for(const q of isleShots()){const [px,py]=mapW2S(q.x,q.z);drawShotIcon(x,px,py,sc,q);MAPV.pins.push({t:'shot',px,py,name:q.label,sub:q.sub,x:q.x,z:q.z})}
  // du: Pfeil zeigt in die echte Blickrichtung der Kamera
  {const me=isleMe(),[px,py]=mapW2S(me.x,me.z);drawMeArrow(x,px,py,hudHeading(),sc)}
  // Maßstab
  {const m=MAPV.z<.6?200:100,len=m*MAPV.z;x.fillStyle='rgba(0,0,0,.45)';x.fillRect(14,h-38,len+16,26);x.fillStyle='#fff6ea';x.fillRect(22,h-20,len,3);x.font='600 13px "Barlow Condensed",sans-serif';x.textAlign='left';x.fillText(m+' m',24,h-25)}
  x.font='700 18px "Barlow Condensed",sans-serif';x.fillStyle='rgba(255,246,234,.85)';x.textAlign='center';x.fillText('N',w/2,24);
  if(MAPV.sel)mapPopShow(MAPV.sel,false);
}
// Die große Karte in ein anderes Fenster zeichnen (Lieferort im Handy): genau dasselbe Bild mit Wegen, Gebäuden, Hochsitzen,
// eigenen Flächen und dem eigenen Pfeil. Verschieben, Zoomen und Tippen wie auf der großen Karte. v merkt sich den Ausschnitt.
function FARBKARTE(cv,o){
  const v=o.sicht||{};o.sicht=v;
  const mit=f=>{const a={ms:MAPV.ms,cx:MAPV.cx,cz:MAPV.cz,z:MAPV.z,pins:MAPV.pins,sel:MAPV.sel},w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
    MAPV.ms={cv,w,h};MAPV.sel=null;if(v.z==null){const me=isleMe(),m=o.mitte||[me.x,me.z];v.x=m[0];v.cz=m[1];v.z=o.zoom||w/520}
    // Einige Karten-Ergänzungen malen direkt auf „mapCv“: für diesen Augenblick heißt das Zielfenster so
    const gross=document.getElementById('mapCv'),alt=cv.id;if(gross&&gross!==cv)gross.id='mapCvRuht';cv.id='mapCv';
    MAPV.cx=v.x;MAPV.cz=v.cz;MAPV.z=v.z;try{mapClampZ();v.x=MAPV.cx;v.cz=MAPV.cz;v.z=MAPV.z;f(w,h)}finally{Object.assign(MAPV,a);cv.id=alt;if(gross&&gross!==cv)gross.id='mapCv'}};
  const malen=()=>{if(!cv.isConnected)return;mit(()=>{mapRender();if(o.malen)o.malen(cv.getContext('2d'),mapW2S)})};
  const ort=(e)=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*cv.clientWidth/r.width,(e.clientY-r.top)*cv.clientHeight/r.height]};
  const zoomen=(f,px,py)=>{mit((w,h)=>{if(px==null){px=w/2;py=h/2}const [x,z]=mapS2W(px,py);MAPV.z*=f;mapClampZ();MAPV.cx=x-(px-w/2)/MAPV.z;MAPV.cz=z-(py-h/2)/MAPV.z;mapClampZ();v.x=MAPV.cx;v.cz=MAPV.cz;v.z=MAPV.z});malen()};
  const P=new Map();let weg=0,ab=null,start=null;
  cv.style.touchAction='none';
  cv.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(x){}P.set(e.pointerId,ort(e));if(P.size===1){weg=0;start=ort(e)}else weg=99;ab=null});
  cv.addEventListener('pointermove',e=>{const q=P.get(e.pointerId);if(!q)return;e.preventDefault();const n=ort(e);P.set(e.pointerId,n);
    if(P.size===1){weg=Math.max(weg,Math.hypot(n[0]-start[0],n[1]-start[1]));if(weg<8)return;mit(()=>{MAPV.cx-=(n[0]-q[0])/MAPV.z;MAPV.cz-=(n[1]-q[1])/MAPV.z;mapClampZ();v.x=MAPV.cx;v.cz=MAPV.cz});malen()}
    else{const [a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(ab&&d>8&&ab>8)zoomen(d/ab,(a[0]+b[0])/2,(a[1]+b[1])/2);ab=d}});
  const ende=e=>{if(!P.has(e.pointerId))return;e.stopPropagation();P.delete(e.pointerId);ab=null;
    if(e.type==='pointerup'&&!P.size&&weg<8&&o.tipp){let w=null;const p=ort(e);mit(()=>{w=mapS2W(p[0],p[1])});if(w)o.tipp(w[0],w[1])}};
  cv.addEventListener('pointerup',ende);cv.addEventListener('pointercancel',ende);
  cv.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();const p=ort(e);zoomen(e.deltaY<0?1.2:1/1.2,p[0],p[1])},{passive:false});
  // Kacheln des Reviers entstehen nach und nach: so lange nachzeichnen, wie das Fenster offen ist
  if(typeof REVIER!=='undefined'&&REVIER.KARTENBILD)REVIER.KARTENBILD.fremd={cv,malen};
  if(!MAPV.img&&typeof REVIER==='undefined')mapBaseImg();
  malen();
  return {malen,zoomen,zuMir(){const me=isleMe();mit(()=>{v.x=me.x;v.cz=me.z;MAPV.cx=me.x;MAPV.cz=me.z;mapClampZ();v.x=MAPV.cx;v.cz=MAPV.cz});malen()}};
}
function mapPopShow(p,fresh){
  const pop=$('mapPop');MAPV.sel=p;const [px,py]=mapW2S(p.x,p.z),{w,h}=mapSize();
  if(fresh){$('mpT').textContent=p.name+(p.sub?' · '+p.sub:'');$('mpC').textContent=coordText(p.x,p.z);
    const me=isleMe();$('mpD').textContent='Entfernung von dir: '+Math.round(Math.hypot(p.x-me.x,p.z-me.z))+' m';
    $('mpDel').style.display=p.t==='wp'?'':'none'}
  pop.style.display='block';const pw=pop.offsetWidth||220,ph=pop.offsetHeight||110;
  pop.style.left=clamp(px-pw/2,8,w-pw-8)+'px';pop.style.top=(py-ph-22<8?py+22:py-ph-22)+'px';
}
function mapPopHide(){MAPV.sel=null;$('mapPop').style.display='none'}
toggleMap=function(show){
  if(MP.mode!=='pirsch')return;const ov=$('mapOv');const on=show===undefined?ov.style.display!=='flex':show;
  if(!on){ov.style.display='none';mapPopHide();return}
  const opening=ov.style.display!=='flex';ov.style.display='flex';if(opening)MAPV.ms=null;
  if(opening){const me=isleMe();MAPV.cx=me.x;MAPV.cz=me.z;const {w}=mapSize();MAPV.z=w/800;mapClampZ();mapPopHide();
    if(!MAPV.img){$('mapWait').style.display='block';setTimeout(()=>{mapBaseImg();$('mapWait').style.display='none';mapRender()},30);return}}
  mapRender();
};
(()=>{try{
  // Karten-Oberfläche neu aufbauen (alte "Tippen zum Schließen"-Logik entfernen)
  const old=$('mapOv');old.id='mapOvAlt';old.style.display='none';{const oc=document.getElementById('mapCv');if(oc&&oc.id)oc.id='mapCvAlt'}const ov=document.createElement('div');ov.className='ov';ov.id='mapOv';ov.style.display='none';document.body.appendChild(ov);
  ov.innerHTML='<div id="mapWrap"><canvas id="mapCv"></canvas><div id="mapWait">Karte wird gezeichnet…</div>'+
    '<div id="mapBar"><button id="mapMe" class="mBtn" aria-label="Zu mir">◎</button><button id="mapIn" class="mBtn" aria-label="Vergrößern">+</button><button id="mapOut" class="mBtn" aria-label="Verkleinern">−</button><button id="mapX" class="mBtn" aria-label="Schließen">✕</button></div>'+
    '<div id="mapLeg"><span><i class="lg l"></i>Lodge</span><span><i class="lg k"></i>Kanzel</span><span><i class="lg w"></i>Wegpunkt</span><span><i class="lg a"></i>Anschuss</span></div>'+
    '<div id="mapPop"><b id="mpT"></b><div id="mpC"></div><div id="mpD"></div><div class="mpR"><button id="mpDel" class="sec">Löschen</button><button id="mpClose" class="sec">Schließen</button></div></div></div>';
  const cv=$('mapCv');
  $('mapX').addEventListener('click',()=>toggleMap(false));
  $('mapIn').addEventListener('click',()=>{MAPV.z*=1.5;mapClampZ();mapRender()});
  $('mapOut').addEventListener('click',()=>{MAPV.z/=1.5;mapClampZ();mapRender()});
  $('mapMe').addEventListener('click',()=>{const me=isleMe();MAPV.cx=me.x;MAPV.cz=me.z;mapClampZ();mapRender()});
  $('mpClose').addEventListener('click',mapPopHide);
  $('mpDel').addEventListener('click',()=>{if(MAPV.sel&&MAPV.sel.t==='wp'){wpDelete(MAPV.sel.id);mapPopHide();mapRender()}});
  cv.addEventListener('pointerdown',e=>{e.preventDefault();cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);MAPV.ptr.set(e.pointerId,{x:e.offsetX,y:e.offsetY,sx:e.offsetX,sy:e.offsetY});MAPV.moved=false;
    if(MAPV.ptr.size===2){const [a,b]=[...MAPV.ptr.values()];MAPV.pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:MAPV.z}}});
  cv.addEventListener('pointermove',e=>{const p=MAPV.ptr.get(e.pointerId);if(!p)return;const dx=e.offsetX-p.x,dy=e.offsetY-p.y;p.x=e.offsetX;p.y=e.offsetY;
    if(Math.hypot(p.x-p.sx,p.y-p.sy)>6)MAPV.moved=true;
    if(MAPV.ptr.size===2&&MAPV.pinch){const [a,b]=[...MAPV.ptr.values()];MAPV.z=MAPV.pinch.z*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(10,MAPV.pinch.d);mapClampZ();mapRender();return}
    if(MAPV.moved){MAPV.cx-=dx/MAPV.z;MAPV.cz-=dy/MAPV.z;mapClampZ();mapRender()}});
  const up=e=>{const p=MAPV.ptr.get(e.pointerId);MAPV.ptr.delete(e.pointerId);if(MAPV.ptr.size<2)MAPV.pinch=null;
    if(p&&!MAPV.moved&&MAPV.ptr.size===0){let best=null;for(const q of MAPV.pins){const d=Math.hypot(q.px-p.x,q.py-p.y);if(d<26&&(!best||d<best.d))best={q,d}}
      if(best)mapPopShow(best.q,true);else mapPopHide()}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{e.preventDefault();const [wx,wz]=mapS2W(e.offsetX,e.offsetY);MAPV.z*=e.deltaY<0?1.15:1/1.15;mapClampZ();const [nx,nz]=mapS2W(e.offsetX,e.offsetY);MAPV.cx+=wx-nx;MAPV.cz+=wz-nz;mapClampZ();mapRender()},{passive:false});
  addEventListener('resize',()=>{if($('mapOv').style.display==='flex')mapRender()});

  // Schlafen-Dialog: zwei große Wahlmöglichkeiten (Milchglas)
  const sl=document.createElement('div');sl.className='ov';sl.id='sleepOv';sl.style.display='none';
  sl.innerHTML='<div class="sp" id="sleepBox"><h2>Schlafen</h2>'+
    '<div id="slCards"><div class="slC" id="slMonat"><b id="slMonatT"></b><span id="slMonatS"></span>'+
      '<div id="slQuick">'+SLEEP_PHASEN.map(x=>'<button data-p="'+x[0]+'"></button>').join('')+'</div></div>'+
    '<div class="slC" id="slJ"><b id="slJahrT"></b><span id="slJahrS"></span><div id="slQuick2"><button id="slJahr"></button></div></div></div>'+
    '<div id="slWarn"></div><div id="slKurz"></div><div id="slInfo">Wildbret, das nicht gekühlt im Schlachthaus hängt, verdirbt beim Schlafen. Trophäen und Teilstücke im Kühlhaus bleiben.</div><div id="slHint"></div><div class="slRow"><button class="sec" id="sleepNo">Doch nicht</button></div></div>';
  document.body.appendChild(sl);$('sleepNo').addEventListener('click',()=>{sl.style.display='none';sl.dataset.ask='';paused=false});
  for(const b of sl.querySelectorAll('#slQuick button'))b.addEventListener('click',e=>{e.stopPropagation();sleepWahl('monat',b.dataset.p)});
  $('slJahr').addEventListener('click',e=>{e.stopPropagation();sleepWahl('jahr')});
  {const ft=document.createElement('div');ft.id='slFadeT';$('fade').appendChild(ft)}
  {const st=document.createElement('style');st.textContent='#sleepOv #sleepBox{max-width:760px}#sleepOv h2{margin-bottom:10px}'+
    '#slCards{display:grid;grid-template-columns:1.6fr 1fr;gap:12px;margin-bottom:10px}'+
    '.slC{display:flex;flex-direction:column;gap:6px;text-align:left;padding:12px 14px;border-radius:14px;background:rgba(12,14,12,.5);border:1px solid rgba(255,255,255,.2);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}'+
    '.slC b{font-size:22px;font-weight:600;color:#ffd9a8}.slC>span{font-size:15px;opacity:.85;line-height:1.25;min-height:38px}'+
    '#slQuick{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:auto}#slQuick2{display:grid;margin-top:auto}'+
    '#slQuick button,#slQuick2 button{display:block;min-height:58px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.3);color:#fff6ea;border-radius:12px;padding:6px 4px;font:600 17px "Barlow Condensed",sans-serif;line-height:1.15;margin:0}'+
    '#slQuick small,#slQuick2 small{display:block;opacity:.75;font-weight:500;font-size:13px;margin-top:2px}'+
    '#slQuick button:active,#slQuick2 button:active{background:rgba(255,255,255,.2)}#slQuick button.off,#slQuick2 button.off{opacity:.35;filter:grayscale(1)}'+
    '#slQuick button.arm,#slQuick2 button.arm{background:#5a3a1c;border-color:#e0a060}'+
    '#slWarn{display:none;margin:0 0 8px;padding:8px 12px;border-radius:12px;background:rgba(90,58,28,.6);border:1px solid #e0a060;color:#ffe2bd;font-size:15px;line-height:1.3;text-align:left}#slWarn.ask{background:rgba(140,50,30,.6);border-color:#ff9a6a}'+
    '#slKurz{font-size:14px;opacity:.8;margin-bottom:2px}#slInfo{font-size:13px;opacity:.65;margin-bottom:4px}#slHint{min-height:16px;font-size:13px;color:#ffcf8a;text-align:center;margin-bottom:6px}.slRow{display:flex;gap:8px;justify-content:center}.slRow button{margin:0!important;min-height:46px;min-width:200px}'+
    '@media(max-height:480px){#sleepOv{padding:10px}#sleepOv h2{font-size:22px!important;margin-bottom:6px}.slC{padding:8px 12px;gap:4px}.slC b{font-size:19px}.slC>span{font-size:13px;min-height:0}#slQuick button,#slQuick2 button{min-height:48px;font-size:16px}#slWarn{font-size:13px;padding:5px 10px;margin-bottom:4px}#slInfo{font-size:12px;margin-bottom:2px}#slKurz{font-size:13px}#slCards{margin-bottom:6px}.slRow button{min-height:40px}}'+
    '#slFadeT{position:absolute;inset:0;display:none;align-items:center;justify-content:center;color:#fff;font-size:28px;font-weight:700;letter-spacing:.04em}#fade.sleep #slFadeT{display:flex}';document.head.appendChild(st)}

  // Wegpunkt-Knopf (im Fernglas) und Markierungen im Bild
  const wb=document.createElement('button');wb.className='btn ico';wb.id='wpBtn';try{wb.setAttribute('aria-label','Wegpunkt setzen')}catch(e){}
  wb.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-6.2-6.5-11A6.5 6.5 0 0 1 18.5 10c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>';
  document.body.appendChild(wb);wb.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();wpMark()});
  const wl=document.createElement('div');wl.id='wpLayer';document.body.appendChild(wl);

  // Einstellungen: Uhrzeit und Shop gibt es jetzt in der Lodge
  const ot=$('oTime');if(ot){ot.style.display='none';const h=ot.previousElementSibling;if(h&&h.tagName==='H3')h.style.display='none'}
  const ss=$('sShop');if(ss)ss.style.display='none';

  const st=document.createElement('style');st.textContent=`
#mapOv{padding:0!important;background:rgba(8,10,8,.86)!important}
#mapWrap{position:relative;width:min(96vw,1400px);height:min(92vh,1000px)}
#mapCv{width:100%!important;height:100%!important;border-radius:14px;border:1px solid rgba(255,255,255,.18);touch-action:none;display:block;cursor:grab}
#mapWait{position:absolute;inset:0;display:none;place-items:center;text-align:center;padding-top:40vh;color:#f3ece2;font-size:18px}
#mapBar{position:absolute;top:12px;right:12px;display:flex;gap:8px}
.mBtn{width:44px;height:44px;border-radius:50%;background:rgba(12,14,12,.55);border:1px solid rgba(255,255,255,.32);color:#fff6ea;font-size:20px;line-height:1;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
#mapLeg{position:absolute;left:12px;top:12px;display:flex;gap:12px;flex-wrap:wrap;background:rgba(12,14,12,.55);border:1px solid rgba(255,255,255,.16);border-radius:10px;padding:6px 10px;font-size:13px;color:#f3ece2}
#mapLeg span{display:flex;align-items:center;gap:5px}.lg{display:inline-block;width:11px;height:11px;border:1.5px solid #000}
.lg.l{background:#e8c98a}.lg.k{background:#ffd27a;clip-path:polygon(50% 0,100% 100%,0 100%)}.lg.w{background:#5fd0ff;transform:rotate(45deg)}.lg.a{background:#e2553a;border-radius:50%}
#mapPop{position:absolute;display:none;min-width:210px;max-width:280px;background:rgba(14,15,13,.92);border:1px solid rgba(255,255,255,.22);border-radius:12px;padding:10px 12px;color:#f3ece2;font-size:14px;line-height:1.35;z-index:2}
#mapPop b{font-size:17px;display:block;margin-bottom:3px}#mpD{opacity:.7;font-size:13px}.mpR{display:flex;gap:6px;margin-top:8px}.mpR .sec{flex:1;margin:0!important;min-height:38px;padding:6px 10px}
#mpDel{border-color:rgba(226,85,58,.7)!important;color:#ffb3a3}
#wpBtn{display:none;right:max(138px,calc(env(safe-area-inset-right) + 118px));bottom:calc(max(20px,env(safe-area-inset-bottom)) + 246px);width:64px;height:64px}
body.wpOn #wpBtn{display:grid}
#wpLayer{position:fixed;inset:0;pointer-events:none;z-index:1}
#wpLayer .wpm{position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;font:600 13px 'Barlow Condensed',sans-serif;color:#d8f3ff;text-shadow:0 1px 3px #000;white-space:nowrap}
#wpLayer .wpm i{width:12px;height:12px;background:#5fd0ff;border:1.5px solid #08202a;transform:rotate(45deg);margin-top:3px}
body.inLodge #mmBox,body.inLodge #wpLayer{display:none!important}
body.menu #wpLayer,body.menu #wpBtn{visibility:hidden}`;
  document.head.appendChild(st);
}catch(e){console.warn('Insel-Oberfläche:',e&&e.message)}})();

// ---------- laufend ----------
const wpEls=new Map();
function isleTick(){
  try{
    if(started&&isIsle()){
      if(!LODGE.ready&&!LODGE.loading&&!LODGE.failed&&typeof parseGLB==='function'&&time>1.5)isleLoadAssets();
      // Sitzend: Bedienknöpfe fürs Gehen ausblenden
      document.body.classList.toggle('pirsch',PL.onFoot);
      // Zu Fuß: die nächste Kanzel ist die "echte" (zum Aufbaumen)
      if(PL.onFoot&&!LODGE.in&&HS.ready){let bi=ISLE.cur,bd=1e9;ISLE.kanz.forEach((k,i)=>{const d=Math.hypot(k.x-PL.x,k.z-PL.z);if(d<bd){bd=d;bi=i}});if(bd<80&&bi!==ISLE.cur){ISLE.cur=bi;hsPlace()}}
      // Kanzel-Scan nie geladen: dann zu Fuß weiter
      if(!PL.onFoot&&!HS.ready&&!HS.loading&&time>8){PL.onFoot=true;const d=lodgeDoorWorld();PL.x=d.x;PL.z=d.z+.8}
      document.body.classList.toggle('wpOn',glassOn()&&!LODGE.in&&!ended);
      // Fensterfarbe in der Lodge
      if(LODGE.in&&LODGE.winM){const t=Math.max(0,Math.min(1,dayT));LODGE.winM.color.setRGB(.55-.47*t,.42-.33*t,.36-.18*t)}
    }else{document.body.classList.remove('wpOn')}
    // Wegpunkte im Bild
    const show=started&&isIsle()&&!LODGE.in;const seen=new Set();
    if(show){const v=new THREE.Vector3(),W2=innerWidth/2,H2=innerHeight/2,me=PL.onFoot?{x:PL.x,z:PL.z}:{x:cam.position.x,z:cam.position.z};
      for(const w of WP){v.set(w.x,heightAt(w.x,w.z)+2.2,w.z).project(cam);if(v.z>1||v.z<-1||Math.abs(v.x)>1.05||Math.abs(v.y)>1.05)continue;
        let el=wpEls.get(w.id);if(!el){el=document.createElement('div');el.className='wpm';el.innerHTML='<span></span><i></i>';$('wpLayer').appendChild(el);wpEls.set(w.id,el)}
        el.style.left=(W2+v.x*W2).toFixed(0)+'px';el.style.top=(H2-v.y*H2).toFixed(0)+'px';el.firstChild.textContent='W'+w.n+' · '+Math.round(Math.hypot(w.x-me.x,w.z-me.z))+' m';el.style.display='';seen.add(w.id)}}
    for(const [id,el] of wpEls){if(!WP.some(w=>w.id===id)){el.remove();wpEls.delete(id)}else if(!seen.has(id))el.style.display='none'}
  }catch(e){}
  requestAnimationFrame(isleTick);
}
requestAnimationFrame(isleTick);
// Revierwechsel: Inselteile nur auf der Insel zeigen
{const _bw=buildWorld;buildWorld=function(k){const r=_bw.apply(this,arguments);isleVisible();if(typeof isleKanzelClones==='function'&&HS.g)isleKanzelClones();MAPV.img=null;return r}}
