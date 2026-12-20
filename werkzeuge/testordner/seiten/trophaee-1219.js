'use strict';
// ===================== Treeline – Prüfseite „Trophäe auf Eichenschild“ (nur Testordner, 19.12.2026) =====================
// Zeigt jede Trophäe so, wie sie im Spiel (Lodge-Wand, Trophäenansicht, Trophäenraum) gebaut wird: TBR.bau(T) aus js/trophaeenbrett.js.
// Das Geweih ist dasselbe Netz wie am lebenden Stück (nie gebogen, gestaucht oder verformt); der Schädel liegt flach auf dem Eichenschild, nur das Geweih steht im Winkel zur Wand (Neigung).
// „Alle Stücke“ = jede Stufe in schwach/mittel/stark (Damhirsch: drei Varianten), antippen = Einzelansicht (drehen, zoomen).
// „Kopf“ zeigt dieselben Stangen am Schädel in der Kopf-Lage (ohne Schild), wie am lebenden Stück.
// Adresse: test/trophaee-1219.html?neigung=30 · ?art=dam|reh|rot · ?alle=1 · ?st=4&kg=.5&seed=777
// Nach außen: TP (für die Tests).
const vmLights=[];
const TP=(()=>{
const Q=new URLSearchParams(location.search),$g=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const BASIS='';

// ---------- Bühne ----------
const host=$g('game'),renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));while(host.firstChild)host.removeChild(host.firstChild);   // world.js hat schon eine Zeichenfläche angelegt
host.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x4a4036);
scene.add(new THREE.HemisphereLight(0xfff1dc,0x3a2a1c,.95));
const sun=new THREE.DirectionalLight(0xffe6c4,1.05);sun.position.set(80,140,220);scene.add(sun);
const sun2=new THREE.DirectionalLight(0xbcd2ff,.3);sun2.position.set(-120,60,-80);scene.add(sun2);
const wand=new THREE.Mesh(new THREE.BoxGeometry(600,500,10),new THREE.MeshStandardMaterial({color:0x6a5a4a,roughness:1}));wand.position.set(0,60,-5.001);scene.add(wand);
const cam=new THREE.PerspectiveCamera(32,1,.3,4000);
const cv={yaw:.7,pitch:.12,dist:200,tgt:V3(0,30,20)};
function kamera(){const cp=Math.cos(cv.pitch);cam.position.set(cv.tgt.x+Math.sin(cv.yaw)*cp*cv.dist,cv.tgt.y+Math.sin(cv.pitch)*cv.dist,cv.tgt.z+Math.cos(cv.yaw)*cp*cv.dist);cam.lookAt(cv.tgt)}
function groesse(){const W=innerWidth,H=innerHeight;renderer.setSize(W,H);cam.aspect=W/H;cam.updateProjectionMatrix();dirty=true}
let dirty=true;
function zeichnen(){if(dirty){dirty=false;kamera();renderer.render(scene,cam)}requestAnimationFrame(zeichnen)}

// ---------- Stücke ----------
const ART={rot:'Rothirsch',dam:'Damhirsch',reh:'Rehbock'};
let art=Q.get('art')||'rot';if(!ART[art])art='rot';
let SEEDV=Q.get('seed')!=null?+Q.get('seed')>>>0:0x2f6a91c3;   // „Neue Varianz“ ändert nur diesen Wert
const SPALTEN={rot:[['schwach',.12],['mittel',.5],['stark',.95]],dam:[['Variante 1',0],['Variante 2',1],['Variante 3',2]],reh:[['schwach',.1],['mittel',.5],['stark',.9]]};
// Zeilen: Rothirsch Stufe 0–6 + alter Hirsch, Damhirsch Stufe 0–6, Rehbock nach Alter
const ZEILEN={rot:[0,1,2,3,4,5,6,'alt'],dam:[0,1,2,3,4,5,6],reh:[1,2,3,5,8]};
function zeilenName(a,z){if(a==='rot')return z==='alt'?'alter Hirsch':['Spießer','Sechser','Achter','Zehner','Zwölfer','Vierzehner','Sechzehner'][z]||('Stufe '+z);
  if(a==='dam')return DSS.TIERS[z];return z+' Jahre'}
function mischen(n){let s=(SEEDV^Math.imul(n+1,0x9e3779b1))>>>0;s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s}
// Trophäen-Daten (T) für ein Stück: derselbe Weg wie im Spiel (HT.make / DAMSPIEL.trophae / RBS.bock)
function daten(a,z,sp,nr){const seed=mischen(nr||0);
  if(a==='rot'){const alt=z==='alt';return HT.make(alt?3:z,seed,SPALTEN.rot[sp][1],alt,.5)}
  if(a==='dam')return DAMSPIEL.trophae(z,mischen(nr*7+sp));
  return Object.assign(RBS.bock(seed,z,SPALTEN.reh[sp][1]),{kk:'rehbock'})}
function entsorgen(g){if(!g)return;g.traverse(o=>{if(o.isMesh&&o.geometry&&!HT.geteilt(o.geometry))o.geometry.dispose()})}

// ---------- Einzelansicht ----------
let akt=null,G=null,KOPF=false,ans='schraeg';   // akt = {art,z,sp,nr,T}
function bauen(){if(G){scene.remove(G);entsorgen(G);G=null}if(!akt)return;
  akt.T=daten(akt.art,akt.z,akt.sp,akt.nr);if(!akt.T)return;
  G=TBR.bau(akt.T,KOPF?{kopf:true}:null);if(!G)return;
  if(KOPF){G.userData.brett.visible=false;wand.visible=false}else wand.visible=true;
  scene.add(G);G.updateMatrixWorld(true);ansicht(ans,true);hinweis()}
function masse(){return HT.masse(G)}
function ansicht(a,ohneRueck){ans=a;const m=masse(),c=V3((m.min.x+m.max.x)/2,(m.min.y+m.max.y)/2,(m.min.z+m.max.z)/2),r=Math.max(m.max.x-m.min.x,m.max.y-m.min.y,(m.max.z-m.min.z)*1.1)/2;
  if(KOPF){const t=c.clone();cv.tgt.copy(t)}else cv.tgt.copy(c);
  const d=r/Math.tan(cam.fov*Math.PI/360)*1.5;
  if(a==='vorn'){cv.yaw=KOPF?0:0;cv.pitch=KOPF?.05:0;cv.dist=d}
  else if(a==='seite'){cv.yaw=1.5708;cv.pitch=0;cv.dist=d}
  else if(a==='rose'){const s=G.userData.sitz[0],p=s.c.clone().applyMatrix4(G.userData.kopf.matrix);cv.tgt.copy(p);cv.yaw=.55;cv.pitch=.4;cv.dist=Math.max(85,(s.rb||3)*24)}
  else{cv.yaw=.75;cv.pitch=.18;cv.dist=d}
  if(!ohneRueck)for(const b of document.querySelectorAll('#ansichten button'))b.classList.toggle('on',b.dataset.a===a);
  dirty=true}
function hinweis(){const T=akt&&akt.T;$g('hinweis').textContent=T?(ART[akt.art]+' · '+(T.name||'')+(T.pts!=null?' · '+(Math.round(T.pts*10)/10)+' CIC':'')+' · Geweihwinkel '+Math.round(TBR.neigung)+'°'+(KOPF?' · Kopf':'')):''}
function einzel(a,z,sp,nr){akt={art:a,z,sp,nr};$g('alle').style.display='none';bauen()}

// ---------- Übersicht ----------
const vorschau=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false});vorschau.setSize(360,270);vorschau.setPixelRatio(1);
const vs=new THREE.Scene();vs.background=new THREE.Color(0x4f4b47);vs.add(new THREE.HemisphereLight(0xfff1dc,0x3a2a1c,.95));const vl=new THREE.DirectionalLight(0xffe6c4,1.05);vl.position.set(80,140,220);vs.add(vl);
const vc=new THREE.PerspectiveCamera(30,360/270,.3,4000);
let GEN=0;
function vorschauBild(T,cvs){const g=TBR.bau(T);if(!g)return;vs.add(g);g.updateMatrixWorld(true);const m=HT.masse(g),c=V3((m.min.x+m.max.x)/2,(m.min.y+m.max.y)/2,(m.min.z+m.max.z)/2),r=Math.max(m.max.x-m.min.x,m.max.y-m.min.y,(m.max.z-m.min.z)*1.1)/2,d=r/Math.tan(vc.fov*Math.PI/360)*1.15,yaw=.75,pt=.18;
  vc.position.set(c.x+Math.sin(yaw)*Math.cos(pt)*d,c.y+Math.sin(pt)*d,c.z+Math.cos(yaw)*Math.cos(pt)*d);vc.lookAt(c);vorschau.render(vs,vc);
  cvs.width=360;cvs.height=270;cvs.getContext('2d').drawImage(vorschau.domElement,0,0);vs.remove(g);entsorgen(g)}
function uebersicht(){const my=++GEN,gt=$g('gitter');gt.innerHTML='';
  const kopf=document.createElement('div');kopf.className='zeile kopf';kopf.innerHTML='<div></div>'+SPALTEN[art].map(s=>'<div class="sp">'+s[0]+'</div>').join('');gt.appendChild(kopf);
  const jobs=[];
  ZEILEN[art].forEach((z,zi)=>{const row=document.createElement('div');row.className='zeile';const nm=document.createElement('div');nm.className='name';nm.textContent=zeilenName(art,z);row.appendChild(nm);
    SPALTEN[art].forEach((s,sp)=>{const cell=document.createElement('div');cell.className='zelle';const cv2=document.createElement('canvas');cv2.width=360;cv2.height=270;const t=document.createElement('div');t.className='t';t.textContent='…';cell.append(cv2,t);
      cell.onclick=()=>einzel(art,z,sp,zi*3+sp);row.appendChild(cell);jobs.push({z,sp,nr:zi*3+sp,cv:cv2,t})});gt.appendChild(row)});
  $g('alle').style.display='block';
  let i=0;const schritt=()=>{if(my!==GEN||i>=jobs.length)return;const j=jobs[i++];
    try{const T=daten(art,j.z,j.sp,j.nr);if(T){vorschauBild(T,j.cv);j.t.textContent=(T.name||'')+(T.pts!=null?' · '+(Math.round(T.pts*10)/10)+' CIC':'')}else j.t.textContent='nicht geladen'}catch(e){j.t.textContent='Fehler';console.warn(e)}
    setTimeout(schritt,8)};schritt();
  $g('hinweis').textContent=ART[art]+' – alle Stücke · Geweihwinkel '+Math.round(TBR.neigung)+'° · antippen für Einzelansicht'}

// ---------- Eingabe ----------
const pts=new Map();let pinch=0;
renderer.domElement.addEventListener('pointerdown',e=>{pts.set(e.pointerId,{x:e.clientX,y:e.clientY});try{renderer.domElement.setPointerCapture(e.pointerId)}catch(_){}pinch=0});
renderer.domElement.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;
  if(pts.size===1){cv.yaw-=(e.clientX-p.x)*.008;cv.pitch=clamp(cv.pitch+(e.clientY-p.y)*.006,-1.2,1.3);p.x=e.clientX;p.y=e.clientY;dirty=true}
  else{p.x=e.clientX;p.y=e.clientY;const o=[...pts.values()],d=Math.hypot(o[0].x-o[1].x,o[0].y-o[1].y);if(pinch>0&&d>0){cv.dist=clamp(cv.dist*pinch/d,6,1500);dirty=true}pinch=d}});
const ende=e=>{pts.delete(e.pointerId);pinch=0};renderer.domElement.addEventListener('pointerup',ende);renderer.domElement.addEventListener('pointercancel',ende);
renderer.domElement.addEventListener('wheel',e=>{cv.dist=clamp(cv.dist*(1+e.deltaY*.001),6,1500);dirty=true;e.preventDefault()},{passive:false});
addEventListener('resize',groesse);

function neigungSetzen(w){TBR.neigung=clamp(w,0,TBR.NEIG_MAX);$g('nW').textContent=Math.round(TBR.neigung)+'°';if($g('alle').style.display==='block')uebersicht();else bauen()}
$g('nM').onclick=()=>neigungSetzen(TBR.neigung-5);$g('nP').onclick=()=>neigungSetzen(TBR.neigung+5);
$g('bAlle').onclick=()=>uebersicht();
$g('bVar').onclick=()=>{SEEDV=(Math.imul(SEEDV,1664525)+1013904223)>>>0;if($g('alle').style.display==='block')uebersicht();else if(akt){akt.nr=(akt.nr||0)+100;bauen()}};
$g('bKT').onclick=()=>{KOPF=!KOPF;$g('bKT').textContent=KOPF?'Kopf':'Trophäe';$g('bKT').classList.toggle('on',!KOPF);if(akt&&$g('alle').style.display!=='block')bauen()};
for(const b of document.querySelectorAll('#ansichten button'))b.onclick=()=>{if(G)ansicht(b.dataset.a)};
for(const b of document.querySelectorAll('#tabs button'))b.onclick=()=>{art=b.dataset.art;for(const x of document.querySelectorAll('#tabs button'))x.classList.toggle('on',x===b);akt=null;$g('alle').scrollTop=0;uebersicht()};

// ---------- Start ----------
function lizenzen(){const c=$g('credits').textContent;$g('lizenz').addEventListener('click',e=>{if(e.target.closest('a'))return;$g('lizenz').classList.toggle('auf')});$g('lizenz').innerHTML='<span class="lt">Schädel, Schild-Vorbild und Geweihe aus 3D-Scans, <b>verändert</b> (zerschnitten, skaliert, verschmolzen, geglättet, neu eingefärbt). '+
  'Rothirsch: <a href="https://sketchfab.com/3d-models/cervus-canadensis-1-crania-a9b859a84a804caf9c74a6d6a3827c60" target="_blank" rel="noopener">„Cervus canadensis #1, Crania“</a> (University of Wyoming Libraries, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC-BY-4.0</a>), '+
  '<a href="https://sketchfab.com/3d-models/deer-skull-5f0bd257a7c74ca0a74516b22837be9e" target="_blank" rel="noopener">„Deer skull“</a> (Giebel, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC-BY-SA-4.0</a> – daher steht alles mit Teilen daraus ebenfalls unter CC-BY-SA-4.0), '+
  '<a href="https://sketchfab.com/3d-models/day-235-massive-elk-antler-1scanaday-a224b24f8626408481c90e5fdce0f56f" target="_blank" rel="noopener">„Day 235: Massive elk antler“</a> (emm, CC-BY-4.0), '+
  '<a href="https://sketchfab.com/3d-models/realistic-stag-deer-animal-3d-model-free-f27d14c45f2848059377cb9d7d35334f" target="_blank" rel="noopener">„Realistic (Stag) Deer animal 3d model free“</a> (iRahulRajput, CC-BY-4.0). '+
  'Rehbock: <a href="https://sketchfab.com/3d-models/capreolus-capreolus-roe-deersarna-europejska-205f1d9a11044f05a9ef1cab28a92382" target="_blank" rel="noopener">„Capreolus capreolus“</a> (Mammal Research Institute PAS), '+
  '<a href="https://sketchfab.com/3d-models/p1-cranium-6c47981216684089b8307ba73e076029" target="_blank" rel="noopener">„P1 Cranium“</a> (Dept. of Archaeology in Nitra), '+
  '<a href="https://sketchfab.com/3d-models/roe-deer-skull-bb5c4d55069d441c87ddc4f7c5fe2ad7" target="_blank" rel="noopener">„Roe deer skull“</a> (Sofia Menconero), '+
  '<a href="https://sketchfab.com/3d-models/test-scan-of-deer-skull-table-mount-453f261323814606847cb7ccc96d5381" target="_blank" rel="noopener">„test scan of deer skull table mount“</a> (Jakob.Normand), alle CC-BY-4.0. '+
  'Damhirsch-Schaufeln: siehe Lizenzen im Spiel-Menü.'+(c?' <span style="opacity:.8">'+c.replace(/</g,'&lt;')+'</span>':'')+'</span>'}
async function start(){
  groesse();
  const warte=async(f,ms)=>{const t0=performance.now();while(!f()){if(performance.now()-t0>ms)return false;await new Promise(r=>setTimeout(r,120))}return true};
  HT.load();   // im Spiel startet makeGLBAnimal das Laden; diese Seite hat kein Tier
  try{if(typeof DSS!=='undefined'&&!DSS.ready)await DSS.load(BASIS+'models/trophaeen/damhirsch_schaufeln.bin')}catch(e){console.warn('Damhirsch-Schaufeln:',e&&e.message)}
  const ok=await warte(()=>HT.ready&&RWS.ready&&RSC.ready&&DSS.ready&&typeof RBS!=='undefined',120000);
  $g('load').style.display='none';lizenzen();
  if(!ok){$g('hinweis').textContent='Modelle konnten nicht geladen werden';return}
  $g('nW').textContent=Math.round(TBR.neigung)+'°';
  for(const b of document.querySelectorAll('#tabs button'))b.classList.toggle('on',b.dataset.art===art);
  if(Q.get('st')!=null){const kg=Q.get('kg')!=null?+Q.get('kg'):.5,seed=Q.get('seed')!=null?+Q.get('seed'):777;akt={art:'rot',z:+Q.get('st'),sp:0,nr:0};SPALTEN.rot[0][1]=kg;SEEDV=seed;bauen()}
  else if(Q.get('einzel')!=null)einzel(art,ZEILEN[art][+Q.get('einzel')||0],1,0);
  else uebersicht();
  zeichnen()}
start();
return {einzel,uebersicht,ansicht,neigungSetzen,get G(){return G},get akt(){return akt},set kopf(v){KOPF=!!v;$g('bKT').textContent=KOPF?'Kopf':'Trophäe'},TBR:()=>TBR,cv,renderer,daten};
})();
