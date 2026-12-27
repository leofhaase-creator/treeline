'use strict';
// ===================== Testseite Geländelaster: Ansehen, Fahren, zu Fuß, Kran-Bedienung =====================
LASTER.SEITE=(()=>{
const W=LASTER.W,$q=id=>document.getElementById(id),kl=(x,a,b)=>Math.max(a,Math.min(b,x)),V=(x,y,z)=>new THREE.Vector3(x,y,z),F=LASTER.FAHRT,f=F.f,LAD=LASTER.LAD,KN=LASTER.KRAN,G=LASTER.G,LB=LASTER.LEBEN;
const D={modus:'ansehen',farbe:'creme',licht:false,tuer:0,wand:0,fern:false,fertig:false,bilder:0,ablauf:0};let M,mt=0;
const orb={az:.75,el:.24,d:9.5,z:V(0,1.3,0)},tuerK={vl:0,vr:0,hl:0,hr:0},wandK={l:0,r:0,h:0},wandZ={l:0,r:0,h:0};
D.meldung=(t,d)=>{const m=$q('msg');m.textContent=t;m.classList.add('show');mt=d||2.6};
// ---------- Welt ----------
function welt(){ISLE.kanz.length=0;document.body.classList.toggle('pc',!('ontouchstart' in window));renderer.autoClear=true;renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
  LASTER.ZEIT.setzen('tag');scene.fog.near=110;scene.fog.far=420;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.02;Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:20,far:120});sun.shadow.camera.updateProjectionMatrix();
  G.bauen();LASTER.STOFF.himmel();M=LASTER.modell();D.M=M;F.einbauen(M);KN.einbauen(M);LB.einbauen(M,f);LASTER.INNEN.einbauen(M,f);
  F.setzen(f,G.orte.Hof[0]-3,G.orte.Hof[1],0);vehSync();const w=setInterval(()=>{const q=FZ.by.truck;if(q.ready){clearInterval(w);F.setzen(q,G.HOF.x+11,G.HOF.z-4,0);q.g.traverse(o=>{if(o.isMesh)o.castShadow=true})}},100)}
const lichtFolgt=(x,z)=>{const d=skyU.sunDir.value,y=heightAt(x,z);sun.target.position.set(x,y,z);sun.position.set(x+d.x*60,y+d.y*60,z+d.z*60);sun.target.updateMatrixWorld()};
// ---------- Knöpfe ----------
function kn(p,t,tu,an,kl2){const b=document.createElement('button');b.className='k'+(an?' an':'')+(kl2?' '+kl2:'');b.textContent=t;b.addEventListener('click',e=>{e.stopPropagation();tu()});p.appendChild(b);return b}
let schluessel='';
function leiste(){const nah=naheZum(),L=naheLaster(),k=[D.modus,D.farbe,D.licht,D.tuer,D.wand,D.fern,LB.blink,KN.phase,KN.selbst,KN.seite,nah&&nah.id,L.kran,L.wand,FZ.driving&&FZ.driving.id,f.fest].join('|');if(k===schluessel)return;schluessel=k;const m=$q('modus'),w=$q('werk'),t=$q('tun');m.textContent=w.textContent=t.textContent='';
  const kran=D.modus==='kran',bereit=KN.phase==='bereit';
  if(!kran){kn(m,'Ansehen',()=>setze('ansehen'),D.modus==='ansehen');kn(m,'Fahren',()=>setze('fahren'),D.modus==='fahren')}else kn(m,'Fertig',()=>kranEnde(),0,'fertig');
  if(D.modus==='ansehen'){kn(w,D.farbe==='creme'?'Farbe: Creme':'Farbe: Grün',()=>{D.farbe=D.farbe==='creme'?'gruen':'creme';M.farbe(D.farbe)});kn(w,'Licht',licht,D.licht);kn(w,'Wetter …',wahlLeben);kn(w,'Türen',()=>{D.tuer=1-D.tuer},D.tuer);kn(w,'Bordwände',()=>{D.wand=1-D.wand;for(const n in wandZ)wandZ[n]=D.wand},D.wand);kn(w,'Fernstufe',()=>{D.fern=!D.fern},D.fern);kn(w,'Ladung',wahlLadung)}
  else if(D.modus==='fahren'){kn(w,'◀',()=>blink(-1),LB.blink===-1,'pfeil').setAttribute('aria-label','Blinker links');kn(w,'▶',()=>blink(1),LB.blink===1,'pfeil').setAttribute('aria-label','Blinker rechts');kn(w,'Licht',licht,D.licht);kn(w,'Wetter …',wahlLeben);kn(w,'Ort',wahlOrt);kn(w,'Ladung',wahlLadung);kn(w,FZ.driving&&FZ.driving.id==='truck'?'Laster fahren':'Truck fahren',tausch);kn(w,'Zurücksetzen',zurueck)}
  else if(D.modus==='fuss'){kn(w,'Ladung holen',wahlLadung);if(L.wand)kn(t,wandZ[L.wand]?'Bordwand hoch':'Bordwand runter',()=>{wandZ[L.wand]=1-wandZ[L.wand];schluessel=''});if(nah)kn(t,'Einsteigen ('+nah.t.name+')',()=>einsteigen(nah),0,L.kran?'':'haupt');if(L.kran)kn(t,'Kran benutzen',kranStart,0,'haupt')}
  else if(kran){if(!KN.selbst){kn(w,'Ladung holen',wahlLadung).disabled=!bereit;kn(w,'Alles auf',()=>KN.alles(true)).disabled=!bereit;kn(w,'Alles ab',()=>KN.alles(false)).disabled=!bereit;kn(w,'Ablage: '+(KN.seite<0?'links':'rechts'),()=>{KN.seite*=-1})}kn(w,'Selbst steuern',()=>{if(!KN.selbstAn(!KN.selbst))D.meldung(KN.last?'Erst die Last ablegen':'Einen Moment, der Kran arbeitet noch',2)},KN.selbst)}
  for(const [id,d] of [['hl','flex'],['hh','flex'],['hr','grid']])$q(id).style.display=kran&&KN.selbst?d:'none';$q('joy').style.display=D.modus==='fuss'?'block':'none';$q('info').style.bottom=kran&&KN.selbst?'112px':''}
const licht=()=>D.setzeLicht(!D.licht);
D.setzeLicht=j=>{D.licht=LB.licht=!!j;schluessel=''};D.zeit='tag';D.setzeZeit=n=>{D.zeit=n;LASTER.ZEIT.setzen(n);LB.dunkel=LASTER.ZEIT.wert.dunkel;LASTER.STOFF.himmel();schluessel=''};
function fenster(titel,zeilen){const w=$q('wahl');w.textContent='';const p=document.createElement('div');p.className='panel';w.appendChild(p);for(const [h,L] of zeilen){const a=document.createElement('h3');a.textContent=h;p.appendChild(a);const z=document.createElement('div');z.className='z';p.appendChild(z);for(const [t,tu,an,bleibt] of L)kn(z,t,()=>{if(!bleibt)w.style.display='none';tu()},an)}w.style.display='grid'}
$q('wahl').addEventListener('click',e=>{if(e.target===$q('wahl'))$q('wahl').style.display='none'});
const blink=n=>{LB.blink=LB.blink===n?0:n;schluessel=''};
function wahlLeben(){const neu=t=>()=>{t();wahlLeben()};fenster('',[['Tageszeit',[['tag','Tag'],['abend','Abend'],['nacht','Nacht']].map(([k,t])=>[t,neu(()=>{D.setzeZeit(k);if(k!=='tag')D.setzeLicht(true)}),D.zeit===k,true])],['Wetter',[['klar','Trocken'],['regen','Regen'],['schnee','Schnee']].map(([k,t])=>[t,neu(()=>LB.wetter(k)),LB.art===k,true])],['Lampen',[['Scheinwerfer',neu(licht),D.licht,true],['Blinker links',neu(()=>blink(-1)),LB.blink===-1,true],['Blinker rechts',neu(()=>blink(1)),LB.blink===1,true],['Warnblinker',neu(()=>blink(2)),LB.blink===2,true],['Rundumleuchte',neu(()=>{LB.rund=!LB.rund}),LB.rund,true]]],['Laster',[['Waschen',()=>{LB.waschen();D.meldung('Frisch gewaschen',2)}],['Schließen',()=>{}]]]])}
D.wahlLeben=wahlLeben;let wo='rechts';
function wahlLadung(){const L=Object.keys(LAD.WAHL).map(k=>[LAD.WAHL[k][0],()=>holen(k,wo)]);fenster('',[['Wohin?',[['rechts','Rechts vom Laster'],['links','Links'],['auf','Gleich aufgeladen']].map(([k,t])=>[t,()=>{wo=k;wahlLadung()},wo===k,true])],['Was? (ersetzt die Ladung, die jetzt da ist)',L.concat([['Alles weg',()=>{LAD.leeren();KN.frisch()}]])],['',[['Schließen',()=>{}]]]])}
function wahlOrt(){fenster('',[['Hinfahren (sofort)',Object.keys(G.orte).map(k=>[k,()=>ort(k)])],['',[['Schließen',()=>{}]]]])}
function ort(k){const q=FZ.driving||f,o=G.orte[k],p=o;F.setzen(q,p[0],p[1],p[2]);yaw=q.h;const a=FZ.list.find(x=>x!==q&&x.ready&&x.owned&&x.g&&Math.hypot(x.x-q.x,x.z-q.z)<8);if(a)F.setzen(a,G.HOF.x+11,G.HOF.z-4,0)}
function zurueck(){const q=FZ.driving||f,b=G.belag(q.x,q.z);if(b==='moor')F.setzen(q,91.5,-60+(q===f?0:8),0);else F.setzen(q,G.HOF.x-2,G.HOF.z,0);yaw=q.h;D.meldung('Steht wieder auf festem Boden',2)}
function tausch(){const a=FZ.driving,b=a===f?FZ.by.truck:f;if(!a||!b.ready)return;if(Math.abs(a.v)>2){D.meldung('Erst anhalten',1.5);return}a.v=0;const p=[a.x,a.z,a.h],q=[b.x,b.z,b.h];FZ.driving=null;a.driving=false;F.setzen(a,...(Math.hypot(p[0]-q[0],p[1]-q[1])<9?q:[G.HOF.x+(a===f?-2:11),G.HOF.z-4,0]));F.setzen(b,...p);vehMount(b);schluessel=''}
// ---------- Ladung bereitlegen ----------
async function holen(k,wohin){const L=LAD.WAHL[k][1];if(D.holt)return;D.holt=true;D.meldung('Wird geholt …',20);try{LAD.leeren();KN.frisch();const da=[];for(let i=0;i<L.length;i++){const it=await LAD.machen(L[i],i);da.push(it)}
    let n=0,auf=0;if(wohin==='auf'){for(const it of da.slice().sort((a,b)=>b.plaetze-a.plaetze||b.F.l*b.F.b-a.F.l*a.F.b)){const p=LAD.finde(it);if(p){LAD.aufBett(it,p,M.lade);auf++}else LAD.weg(it)}D.meldung(auf+' von '+L.length+' aufgeladen',2.5)}
    else{for(const it of da){let p=KN.bodenplatz(it,wohin==='links'?-1:1),s=wohin;if(!p){p=KN.bodenplatz(it,wohin==='links'?1:-1);s='andere'}if(p){LAD.aufBoden(it,p.wx,p.wz,p.ry);n++;KN.frisch()}else LAD.weg(it)}
      D.meldung(n<L.length?n+' von '+L.length+' passen in Reichweite':D.modus==='kran'?'Last antippen – der Kran lädt sie auf':'Liegt neben dem Laster. Aussteigen, zum Kran gehen, „Kran benutzen“',4)}}catch(e){console.error(e);D.meldung('Modell konnte nicht geladen werden',3)}
  D.holt=false;LAD.zaehlen();KN.frisch()}
D.holen=holen;
// ---------- Betriebsart ----------
function setze(m){if(m===D.modus)return;if(m==='ansehen'){if(FZ.driving){FZ.driving.v=0;vehDismount();if(FZ.driving)return}orb.d=9.5;orb.el=.24;orb.az=f.h+.75}
  else if(m==='fahren'){D.tuer=0;D.fern=false;einsteigen(f);return}D.modus=m;schluessel=''}
D.setze=setze;
function einsteigen(q){D.modus='fahren';FZ.kamera=FZ.kamera||'innen';D.tuer=0;vehMount(q);schluessel=''}
{const _d=vehDismount;vehDismount=function(){const q=FZ.driving,r=_d.apply(this,arguments);if(q&&!FZ.driving&&D.modus==='fahren'){D.modus='fuss';PL.onFoot=true;yaw=q.h-Math.PI/2;schluessel=''}return r}}
const naheZum=()=>{if(D.modus!=='fuss')return null;let b=null,bd=2.9;for(const q of FZ.list){if(!q.ready||!q.owned)continue;const d=fzDist(q,PL.x,PL.z);if(d<bd){bd=d;b=q}}if(b===f){const l=KN.lokal({x:PL.x,y:0,z:PL.z,ry:0});if(l.z>.4)return null}return b};
function naheLaster(){if(D.modus!=='fuss')return {};const l=KN.lokal({x:PL.x,y:0,z:PL.z,ry:0}),ax=Math.abs(l.x),o={};if(ax<2.8&&l.z>-1.35&&l.z<.95)o.kran=true;if(l.z>.4&&l.z<3&&ax<2.7&&ax>1)o.wand=l.x<0?'l':'r';else if(l.z>=3&&l.z<4.8&&ax<1.4)o.wand='h';return o}
function kranStart(){if(KN.schraeg()>W.kran.schraeg){D.meldung('Der Laster steht zu schief – auf ebenen Boden stellen',3);return}D.modus='kran';const l=KN.lokal({x:PL.x,y:0,z:PL.z,ry:0});KN.seite=l.x<0?-1:1;orb.az=f.h+KN.seite*1.05;orb.el=.42;orb.d=9.5;schluessel='';KN.start(()=>D.meldung(LAD.unten().length||LAD.auf().length?'Last antippen – der Kran holt sie. Oder „Selbst steuern“':'Mit „Ladung holen“ etwas bereitlegen',4))}
D.kranStart=kranStart;
function kranEnde(){if(!KN.ende(()=>{D.modus='fuss';schluessel=''}))D.meldung(KN.last?'Erst die Last ablegen':'Einen Moment, der Kran arbeitet noch',2)}
D.kranEnde=kranEnde;KN.fertig=(it,z)=>{if(!KN.schlange.length)D.meldung(it.name+(z==='bett'?' liegt auf der Pritsche':' abgeladen')+' – Plätze '+LAD.belegt()+'/'+W.plaetze,2.4)};
// ---------- zu Fuß ----------
D.gehen=dt=>{if(D.modus!=='fuss')return;const kx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy.x,kz=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-joy.y,l=Math.hypot(kx,kz);if(l>.08){const v=3.4*Math.min(1,l)/l*dt,s=Math.sin(yaw),c=Math.cos(yaw);let x=PL.x+(kx*c-kz*s)*v,z=PL.z+(-kx*s-kz*c)*v;const g=G.grenzen;x=kl(x,g[0],g[1]);z=kl(z,g[2],g[3]);const t=vehTree(x,z,.3);if(!t){PL.x=x;PL.z=z}}
  for(const q of FZ.list){if(!q.ready||!q.owned)continue;const s=Math.sin(q.h),c=Math.cos(q.h),dx=PL.x-q.x,dz=PL.z-q.z,lx=dx*c-dz*s,lz=dx*s+dz*c,a=q.t.hw+.32,b=q.t.hl+.32;if(Math.abs(lx)<a&&Math.abs(lz)<b){const ux=a-Math.abs(lx),uz=b-Math.abs(lz),nx=ux<uz?Math.sign(lx||1)*a:lx,nz=ux<uz?lz:Math.sign(lz||1)*b;PL.x=q.x+nx*c+nz*s;PL.z=q.z-nx*s+nz*c}}};
function orbit(dt){const z=V(0,D.modus==='kran'?1.5:1.25,D.modus==='kran'?.7:0).applyMatrix4(M.g.matrixWorld);orb.z.lerp(z,Math.min(1,dt*6));const c=Math.cos(orb.el),p=V(Math.sin(orb.az)*c,Math.sin(orb.el),Math.cos(orb.az)*c).multiplyScalar(orb.d).add(orb.z);p.y=Math.max(p.y,heightAt(p.x,p.z)+.25);cam.position.copy(p);cam.lookAt(orb.z)}
D.blick=()=>{if(D.modus==='fuss'){cam.position.set(PL.x,heightAt(PL.x,PL.z)+1.68,PL.z);cam.rotation.set(pitch,yaw,0,'YXZ')}};
D.orb=orb;
// ---------- Finger, Maus, Tasten ----------
const Z=new Map();let weg=0,abst=0;const cv=renderer.domElement;cv.style.touchAction='none';
cv.addEventListener('pointerdown',e=>{Z.set(e.pointerId,{x:e.clientX,y:e.clientY});weg=0;abst=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{const p=Z.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;weg+=Math.abs(dx)+Math.abs(dy);const orbM=D.modus==='ansehen'||D.modus==='kran';
  if(Z.size>1){const [a,b]=[...Z.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(abst&&orbM)orb.d=kl(orb.d*abst/d,3,D.modus==='kran'?16:30);abst=d;return}
  if(orbM){orb.az-=dx*.0065;orb.el=kl(orb.el+dy*.005,-.05,1.5)}else{const s=FZ.driving?.004:.0045;yaw-=dx*s;pitch=kl(pitch-dy*s,-1.2,1)}});
const los=e=>{const t=Z.size===1&&weg<9;Z.delete(e.pointerId);abst=0;if(t&&e.type==='pointerup')tippen(e.clientX,e.clientY)};cv.addEventListener('pointerup',los);cv.addEventListener('pointercancel',los);
cv.addEventListener('wheel',e=>{e.preventDefault();orb.d=kl(orb.d*(1+e.deltaY*.0011),3,D.modus==='kran'?16:30)},{passive:false});for(const n of ['gesturestart','contextmenu','dblclick'])document.addEventListener(n,e=>e.preventDefault());
const ray=new THREE.Raycaster(),bx=new THREE.Box3(),im=new THREE.Matrix4();
function treffer(x,y){ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam);let b=null,bd=1e9;for(const it of LAD.alle){it.g.updateMatrixWorld(true);im.copy(it.g.matrixWorld).invert();const r=ray.ray.clone().applyMatrix4(im),k=.05;bx.min.set(-it.F.b/2-k,0,-it.F.l/2-k);bx.max.set(it.F.b/2+k,it.F.hoehe+k,it.F.l/2+k);const p=r.intersectBox(bx,V(0,0,0));if(p){const d=p.distanceTo(r.origin);if(d<bd){bd=d;b=it}}}return b}
D.treffer=treffer;
function tippen(x,y){if(D.modus!=='kran')return;const it=treffer(x,y);if(!it||KN.selbst)return;const g=it.ort==='bett'?KN.abladen(it):it.ort==='boden'?KN.laden(it):'';if(g)D.meldung(g,3)}
for(const b of document.querySelectorAll('.hand button[data-a]')){const a=b.dataset.a,w=+b.dataset.w,an=e=>{e.preventDefault();KN.ein[a]=w;b.classList.add('an');try{b.setPointerCapture(e.pointerId)}catch(_){}},aus=()=>{if(KN.ein[a]===w)KN.ein[a]=0;b.classList.remove('an')};b.addEventListener('pointerdown',an);for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,aus)}
$q('hakenK').addEventListener('click',()=>{const h=KN.hakenInfo();if(h.tu)h.tu();else D.meldung(h.t,1.6)});
{const j=$q('joy'),i=j.firstChild;let id=null;const zieh=e=>{const r=j.getBoundingClientRect(),R=r.width/2;let x=(e.clientX-r.left-R)/R,y=(e.clientY-r.top-R)/R;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;i.style.transform=`translate(${x*R*.6}px,${y*R*.6}px)`};j.addEventListener('pointerdown',e=>{id=e.pointerId;try{j.setPointerCapture(id)}catch(_){}zieh(e)});j.addEventListener('pointermove',e=>{if(e.pointerId===id)zieh(e)});const a=()=>{id=null;joy.x=joy.y=0;i.style.transform=''};j.addEventListener('pointerup',a);j.addEventListener('pointercancel',a)}
const ta={a:['dreh',-1],arrowleft:['dreh',-1],d:['dreh',1],arrowright:['dreh',1],w:['heb',1],arrowup:['heb',1],s:['heb',-1],arrowdown:['heb',-1],e:['aus',1],q:['aus',-1]};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(/^arrow| /.test(k))e.preventDefault();if(D.modus==='kran'){if(ta[k])KN.ein[ta[k][0]]=ta[k][1];if(k===' '&&!e.repeat&&KN.selbst)$q('hakenK').click();return}keys[k]=true;if(e.repeat)return;if(k===','||k==='.')blink(k===','?-1:1);if(k==='l')licht();if(D.modus==='fuss'){if(k==='e'){const n=naheZum();if(n)setTimeout(()=>einsteigen(n))}if(k==='k'&&naheLaster().kran)kranStart()}});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=false;if(ta[k]&&KN.ein[ta[k][0]]===ta[k][1])KN.ein[ta[k][0]]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=false;KN.ein.dreh=KN.ein.heb=KN.ein.aus=0});
// ---------- Takt ----------
const ringe=[];const rG=new THREE.RingGeometry(.9,1,40).rotateX(-Math.PI/2),rM=new THREE.MeshBasicMaterial({color:0xffb040,transparent:true,opacity:.85,depthTest:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});let rt=0;
function markieren(dt){const an=D.modus==='kran'&&KN.phase!=='klappen';if((rt-=dt)>0)return;rt=.2;const L=an?LAD.unten():[];for(let i=0;i<Math.max(L.length,ringe.length);i++){let r=ringe[i];if(!r){r=new THREE.Mesh(rG,rM);scene.add(r);ringe.push(r)}const it=L[i];r.visible=!!it&&KN.reichbar(it);if(it){r.position.set(it.x,heightAt(it.x,it.z)+.03,it.z);r.scale.set(it.F.b/2+.1,1,it.F.l/2+.1);r.rotation.y=it.ry}}}
function schritt(dt){time+=dt;if(mt>0&&(mt-=dt)<=0)$q('msg').classList.remove('show');
  const za=D.tuer;for(const n in tuerK)if(Math.abs(tuerK[n]-za)>1e-3){tuerK[n]+=kl(za-tuerK[n],-dt*1.6,dt*1.6);M.tuer(n,weichT(tuerK[n]))}for(const n in wandK)if(Math.abs(wandK[n]-wandZ[n])>1e-3){wandK[n]+=kl(wandZ[n]-wandK[n],-dt*1.3,dt*1.3);M.wand(n,weichT(wandK[n]));KN.wandAuf[n]=wandK[n]}
  if(FZ.driving&&KN.an)KN.sofortRuhe();updatePirsch(dt);if(FZ.driving!==f)F.ruhe(dt);KN.takt(dt);LB.takt(dt);const q=FZ.driving;markieren(dt);if(!q)vehAudio(-1)}
const weichT=t=>t*t*(3-2*t);D.schritt=schritt;
function anzeige(){leiste();const i=$q('info'),q=FZ.driving;let t='';if(D.modus==='kran')t=(KN.phase==='auto'?'Der Kran arbeitet … ':'')+'Plätze '+LAD.belegt()+'/'+W.plaetze+' · '+Math.round(f.kg+(KN.last?KN.last.kg||0:0))+' kg';if(D.modus==='fuss')t='Laster: '+LAD.belegt()+'/'+W.plaetze+' Plätze';if(i.textContent!==t)i.textContent=t;i.style.display=t?'block':'none';
  if(D.modus==='kran'&&KN.selbst){const h=KN.hakenInfo(),b=$q('hakenK');if(b.textContent!==h.t)b.textContent=h.t;b.classList.toggle('an',!!h.tu)}
  const s=$q('sink'),w=q===f?F.stufe:0,tr=q&&q.id==='truck'?q.sink||0:0,an=w>0||tr>.05;s.style.display=an?'flex':'none';if(an){s.firstChild.textContent=q.fest?'Festgefahren':w===1?'Weicher Boden – bitte weiterfahren':'Der Boden gibt nach';s.querySelector('b').style.width=Math.round((w===1?(f.stand-W.moor.warnung)/(W.moor.stand-W.moor.warnung):q.sink)*100)+'%'}}
function bild(dt){updateViewmodel(dt);if(D.modus==='ansehen'||D.modus==='kran'){if(cam.fov!==42){cam.fov=42;cam.updateProjectionMatrix()}orbit(dt)}else if(!FZ.driving&&cam.fov!==62){cam.fov=62;cam.updateProjectionMatrix()}
  const q=FZ.driving||(D.modus==='fuss'?null:f),x=q?q.x:PL.x,z=q?q.z:PL.z;lichtFolgt(x,z);D.kameraFest&&D.kameraFest();G.takt(cam.position.x,cam.position.z);sky.position.copy(cam.position);const cd=cam.position.distanceTo(M.g.position);M.stufe(D.fern||cd>62?2:cd>17?1:0);M.schlauch();const inn=D.innenFest||!!FZ.driving&&FZ.driving===f&&FZ.kamera!=='aussen';LB.bild(inn);LASTER.INNEN.bild(inn,dt);if(D.ck!==(inn&&!!FZ.driving))document.body.classList.toggle('cockpit',D.ck=inn&&!!FZ.driving);anzeige();renderer.render(scene,cam)}
{const t=FZT.laster,p0=t.pitch,g=()=>{t.pitch=innerHeight<480?-.07:p0};g();addEventListener('resize',g)}
D.bild=bild;D.innen=async j=>{D.innenFest=!!j;if(j)await LASTER.INNEN.bauen()};D.bildFest=f=>{D.kameraFest=f;bild(.02);D.kameraFest=null};let alt=0;function loop(t){if(!D.halt){const dt=Math.min(.05,Math.max(.001,(t-alt)/1000));alt=t;const a=performance.now();schritt(dt);bild(dt);D.rechen=performance.now()-a;D.bilder++}requestAnimationFrame(loop)}
setTimeout(async()=>{try{await LASTER.STOFF.laden();welt();D.fertig=true;$q('lade').style.display='none';orb.az=f.h+Math.PI-.75;orb.z.set(f.x,f.y+1.3,f.z);requestAnimationFrame(loop)}catch(e){console.error(e);$q('lade').textContent='Fehler: '+e.message}},30);
return D})();
