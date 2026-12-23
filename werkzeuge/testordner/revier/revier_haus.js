'use strict';
// ===================== Revier (Test): Gebäude im Spiel – NUR im Testordner bei test/?revier=1 =====================
// Verwaltet alle Gebäude-Modelle aus gebaeude/ (GEBAEUDE): erst in der Nähe laden, in der Ferne einfache Fassung, Laufen auf Böden und Stufen, Anstoßen (zu Fuß und mit Fahrzeug), Licht am Abend.
// Dazu die Jagdhütte (begehbar, ohne Ladebild) mit Schrank, Bett, Fernseher, Trophäenwand, Hintertür zum Schießstand, der Holzschuppen mit überdachter Futter-Palette und die Trophäe am Giebel.
// Metzger, Werkstoffhof und eigenes Schlachthaus: revier_handel.js. Kein eigener globaler Name: REVIER.HAUS.
REVIER.HAUS=(()=>{
const R0=REVIER,B=R0.WELTB,$=id=>document.getElementById(id),L=ISLE.lodge,H={liste:[],drin:null,stand:0},smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const frei=()=>started&&!ended&&!paused&&isIsle();
// ---------- Ein Gebäude: {id, typ, name, x, z, ry, y, G (Halter in der Insel-Gruppe), nah, fern, A} ----------
const NAH=[92,112],LADEN=520,ZOOM=2.6;                                       // nah unter 92 m, wieder einfach ab 112 m (mit Fernglas weiter), Dateien ab 520 m holen
function neu(o){const e=Object.assign({ry:0,tore:null,nah:null,fern:null,A:null,zeit:0},o);e.c=Math.cos(e.ry);e.s=Math.sin(e.ry);e.G=new THREE.Group();e.G.name='rv_'+e.typ;
  e.welt=(lx,lz)=>({x:e.x+lx*e.c+lz*e.s,z:e.z-lx*e.s+lz*e.c});e.lokal=(x,z)=>{const dx=x-e.x,dz=z-e.z;return {x:dx*e.c-dz*e.s,z:dx*e.s+dz*e.c}};
  H.liste.push(e);if(H.steht)stellen(e);return e}
function stellen(e){if(!e.festY){let h=0,n=0;for(const [a,b] of [[0,0],[3,0],[-3,0],[0,3],[0,-3]]){const p=e.welt(a,b);h+=heightAt(p.x,p.z);n++}e.y=h/n}e.G.position.set(e.x,e.y,e.z);e.G.rotation.y=e.ry;e.G.updateMatrixWorld(true)}
function weg(e){const i=H.liste.indexOf(e);if(i>=0)H.liste.splice(i,1);if(e.A)e.A.weg();if(e.G.parent)e.G.parent.remove(e.G);e.tot=true}
// Grundfläche (lokal) mit Rand m
const FL={huette:[-5.3,5.3,-4.3,6.6],schuppen:[-1.95,1.95,-1.55,1.65],schlachthaus:[-10.4,10.4,-4.5,5.2],handel:[-12.5,12.5,-9,9],eigenes:[-3.8,3.8,-2.9,3.6]};
function grund(e,x,z,m){const f=FL[e.typ];if(!f||e.leer||Math.abs(x-e.x)>18+m||Math.abs(z-e.z)>18+m)return false;const p=e.lokal(x,z);return p.x>f[0]-m&&p.x<f[1]+m&&p.z>f[2]-m&&p.z<f[3]+m}
H.grundAn=(x,z,m)=>{for(const e of H.liste)if(grund(e,x,z,m||0))return e;return null};
let fahrFrage=false;
lodgeFoot=()=>false;lodgeFootW=(x,z,m)=>{if(fahrFrage)return false;if(H.grundAn(x,z,m||0)||H.pflaster&&H.pflaster(x,z))return true;for(const q of KLEIN)if(Math.abs(x-q[0])<q[2]+(m||0)&&Math.abs(z-q[1])<q[3]+(m||0))return true;return false};
const KLEIN=[];                                                               // kleine feste Dinge [x,z,halbe Breite,halbe Tiefe]
// ---------- Laden, Nah/Fern, Licht ----------
const abendlicht=()=>smooth(-.05,.45,typeof dayT==='number'?dayT:0);
let lichtAn=-1,schAn=null;
function bauNah(e){const A0=GEBAEUDE[e.typ].bauen({schatten:schattenAn(),tore:e.tore||undefined,licht:abendlicht()});e.nah=A0;e.A=A0.userData.gebaeude;if(e.typ==='eigenes'&&e.fort)e.A.fortschritt(...e.fort());if(e.beiNah)e.beiNah(e);
  A0.traverse(o=>{if(o.isMesh)o.matrixAutoUpdate=false});e.G.add(A0);e.G.updateMatrixWorld(true);A0.traverse(o=>{if(o.isMesh){o.updateMatrix()}})}
const schattenAn=()=>!!(typeof renderer!=='undefined'&&renderer.shadowMap.enabled&&typeof sun!=='undefined'&&sun.castShadow);
function takt(){if(!isIsle())klasse();if(!isIsle()||typeof isleG==='undefined'||!B.fertig)return;if(!H.steht){H.steht=true;H.liste.forEach(stellen)}const c=cam.position,f=cam.fov<35?ZOOM:1,a=abendlicht(),sch=schattenAn(),lichtNeu=Math.abs(a-lichtAn)>.004||sch!==schAn;if(lichtNeu){lichtAn=a;schAn=sch}
  for(const e of H.liste){if(e.eigen)continue;if(e.G.parent!==isleG)isleG.add(e.G);const d=Math.hypot(c.x-e.x,c.z-e.z);
    if(!e.da){if(d<(e.typ==='huette'?1e9:LADEN)&&!e.laedt&&performance.now()>e.zeit){e.laedt=true;GEBAEUDE[e.typ].laden().then(()=>{e.da=true;e.laedt=false},x=>{e.laedt=false;e.zeit=performance.now()+4000;console.warn('Gebäude nicht geladen, neuer Versuch',e.typ,x)})}continue}
    const fertig=!e.fort||e.fort().every(q=>q>=1),nah=d<(e.nah&&e.nah.visible?NAH[1]:NAH[0])*f||!fertig&&d<240;
    if(nah&&!e.nah){if(H.bauBild===renderer.info.render.frame&&d>30)continue;H.bauBild=renderer.info.render.frame;bauNah(e);e.A.licht(a);e.A.schatten(sch)}   // je Bild höchstens ein Gebäude aufbauen
    if(!nah&&fertig&&!e.fern){e.fern=GEBAEUDE[e.typ].fern({schatten:sch,licht:a});e.fernA=e.fern.userData.gebaeude;e.G.add(e.fern)}
    if(e.nah){if(e.nah.visible!==nah)e.nah.visible=nah}if(e.fern)e.fern.visible=!nah&&fertig;if(e.schmuck)e.schmuck.visible=nah;
    if(lichtNeu){if(e.A)e.A.licht(a).schatten(sch);if(e.fernA)e.fernA.licht(a).schatten(sch)}
    if(e.nah&&!nah&&d>300){e.A.weg();e.nah=e.A=null}}}
H.takt=takt;
// Kein Schneefall unter den Dächern: Höhenkarte aus der einfachen Fassung (schneefrei.js)
if(typeof SCHNEEFREI!=='undefined')SCHNEEFREI.quellen.push(()=>{const L=[];for(const e of H.liste)if(e.da&&(!e.fort||e.fort().every(q=>q>=1))){const k='haus_'+e.typ;let m=e.fern||e.nah;if(!SCHNEEFREI.karten.has(k)&&!e.fern){m=GEBAEUDE[e.typ].fern({schatten:false,licht:0});e.G.add(m);e.G.updateMatrixWorld(true);m.visible=false;e.fern=m;e.fernA=m.userData.gebaeude}L.push({key:k,G:e.G,modell:m})}return L});
(function schleife(){try{if(started)takt()}catch(e){if(!H.fehler){H.fehler=e;console.error('Revier-Gebäude',e)}}requestAnimationFrame(schleife)})();
// ---------- Laufen: Wände, Böden, Stufen ----------
const RADIUS=.22;let boden=0;                                                 // boden: Höhe der Füße über dem Gelände (geglättet)
function nahe(x,z,r){for(const e of H.liste)if(e.A&&e.nah&&Math.abs(x-e.x)<r&&Math.abs(z-e.z)<r)return e;return null}
function laufen(px,pz,dt){const e=nahe(PL.x,PL.z,19);if(!e){H.drin=H.bei=H.stand=null;boden=0;return}
  const A=e.A,gel=(x,z)=>heightAt(x,z)-e.y;let y=H.stand==null?gel(px,pz):H.stand;let dx=PL.x-px,dz=PL.z-pz,d=Math.hypot(dx,dz);if(e!==H.bei||Math.hypot(px-H.lx,pz-H.lz)>1.5)d=99;H.bei=e;   // neu angekommen (gereist, versetzt)
  if(d>3){y=H.ankunft!=null?H.ankunft:gel(PL.x,PL.z);H.ankunft=null;const p=e.lokal(PL.x,PL.z),b=e.boden?e.boden(p.x,p.z,y+.4):GEBAEUDE.bodenHoehe(A,p.x,p.z,y+.4);H.stand=b!=null&&b>y?b:y}
  else{const n=Math.max(1,Math.ceil(d/.14));let x=px,z=pz;for(let i=0;i<n;i++){x+=dx/n;z+=dz/n;const p=e.lokal(x,z);GEBAEUDE.schieben(A,p,RADIUS,y);if(e.extra)GEBAEUDE.schieben({hindernisse:()=>e.extra},p,RADIUS,y);const w=e.welt(p.x,p.z);
      const b=boedenHoehe(e,p.x,p.z,y),g=gel(w.x,w.z);if(b!=null&&b>g-.05)y=b;else if(g<=y+.6)y=g;else{x-=dx/n;z-=dz/n;continue}   // Boden im Haus oder Gelände
      x=w.x;z=w.z}
    PL.x=x;PL.z=z;H.stand=y}H.lx=PL.x;H.lz=PL.z;
  const p=e.lokal(PL.x,PL.z),f=e.innen;H.drin=f&&(typeof f==='function'?f(p):p.x>f[0]&&p.x<f[1]&&p.z>f[2]&&p.z<f[3])?e:null;
  const ziel=H.stand-gel(PL.x,PL.z);boden+=(ziel-boden)*Math.min(1,dt*11);if(Math.abs(ziel-boden)<.002||d>3)boden=ziel;
  cam.position.x=PL.x;cam.position.z=PL.z;cam.position.y+=boden}
function boedenHoehe(e,x,z,y){if(e.boden)return e.boden(x,z,y);let b=GEBAEUDE.bodenHoehe(e.A,x,z,y);if(e.rampe){const q=e.rampe;if(x>q.x0&&x<q.x1&&z>q.z0&&z<=q.z1){const h=q.y0+(q.y1-q.y0)*(z-q.z0)/(q.z1-q.z0);if(b==null||h>b)b=h}}return b}
{const _u=updatePirsch;updatePirsch=function(dt){const px=PL.x,pz=PL.z,r=_u.apply(this,arguments);if(isIsle()&&PL.onFoot&&!LODGE.in&&!(typeof FZ!=='undefined'&&FZ.driving))laufen(px,pz,dt);else{H.drin=H.bei=H.stand=null;boden=0}klasse();return r}}
// ---------- Fahrzeuge stoßen an Wände, Tische, Pfosten; auf Hausböden wird nicht gefahren ----------
function fahrFest(x,z){for(const e of H.liste){if(e.leer)continue;const f=FL[e.typ];if(Math.abs(x-e.x)>19||Math.abs(z-e.z)>19)continue;const p=e.lokal(x,z);
    if(!e.A){if(e.typ!=='handel'&&p.x>f[0]-.5&&p.x<f[1]+.5&&p.z>f[2]-.5&&p.z<f[3]+.5)return e.name;continue}
    for(const b of e.A.daten.boeden)if(b.y>.1&&p.x>b.x0-.35&&p.x<b.x1+.35&&p.z>b.z0-.35&&p.z<b.z1+.35)return e.name;
    for(const q of e.A.hindernisse().concat(e.extra||[]))if(q.y0<1.9&&q.y1>.35&&p.x>q.x0-.55&&p.x<q.x1+.55&&p.z>q.z0-.55&&p.z<q.z1+.55)return e.name}
  for(const q of KLEIN)if(Math.abs(x-q[0])<q[2]+.5&&Math.abs(z-q[1])<q[3]+.5)return 'Futterplatz';return null}
H.fahrFest=fahrFest;
{const _v=vehBlocked;vehBlocked=function(x,z){if(!isIsle())return _v.apply(this,arguments);fahrFrage=true;let r;try{r=_v.apply(this,arguments)}finally{fahrFrage=false}return r||fahrFest(x,z)}}
// Fahrzeuge, die nach dem Laden in einem Bau stehen würden: auf den Parkplatz
H.fahrzeugeFrei=()=>{for(const f of FZ.list){if(!f.ready||f.driving)continue;const s=Math.sin(f.h),c=Math.cos(f.h);if(!fzCircles(f).some(([o])=>fahrFest(f.x+s*o,f.z+c*o)))continue;const p=fzParkSpot(f.id);f.x=p.x;f.z=p.z;f.h=p.h;f.v=0;vehPose(1,f)}};
// ---------- Im Haus: Waffe weg ----------
const WEG='In der Hütte ist die Waffe weggesteckt',imHaus=()=>H.drin&&isIsle()?H.drin:null;
let kl=null;function klasse(){const e=isIsle()?imHaus():null,k=e?(e.typ==='huette'||e.typ==='lodge'?'rvDrin':'rvDrin2'):'';if(k===kl)return;if(kl)document.body.classList.remove(kl);if(k)document.body.classList.add(k);kl=k;
  if(e&&(optWant||optKind&&optP>.02)){optWant=null;try{zl=1}catch(x){}}if(e&&typeof setProne==='function'&&PL.prone)setProne(false)}
const nein=()=>{const e=imHaus();if(!e)return false;msg(e.typ==='huette'?WEG:'Hier drin ist die Waffe weggesteckt',2);return true};
{const _u=updateViewmodel;updateViewmodel=function(){const r=_u.apply(this,arguments);if(imHaus())rifle.visible=false;return r}}
{const _w=wantOptic;wantOptic=function(k){if(k&&nein())return;return _w.apply(this,arguments)}}
{const _r=reload;reload=function(){if(imHaus())return;return _r.apply(this,arguments)}}
{const _s=swpTo;swpTo=function(){if(nein())return;return _s.apply(this,arguments)}}
{const _f=fire;fire=function(){if(nein())return;return _f.apply(this,arguments)}}
{const _p=setProne;setProne=function(an){if(an&&imHaus())return;return _p.apply(this,arguments)}}
{const c=document.createElement('style');c.textContent=`body.rvDrin #fire,body.rvDrin #zoom,body.rvDrin #stick,body.rvDrin #glass,body.rvDrin #wpn,body.rvDrin #ammo,body.rvDrin #prone,body.rvDrin #swBtn,body.rvDrin #call,body.rvDrin #breath,body.rvDrin #mmBox,body.rvDrin #bauBtn,body.rvDrin #lampBtn,body.rvDrin #schBtn,body.rvDrin #wpLayer,
body.rvDrin2 #fire,body.rvDrin2 #zoom,body.rvDrin2 #stick,body.rvDrin2 #glass,body.rvDrin2 #prone,body.rvDrin2 #swBtn,body.rvDrin2 #call,body.rvDrin2 #breath,body.rvDrin2 #bauBtn{display:none!important}
#rvFen{display:none;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;width:min(600px,94vw);max-height:calc(100vh - 24px);overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 14px;border-radius:16px;background:rgba(16,20,18,.74);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#fff6ea;font:16px/1.25 'Barlow Condensed',sans-serif;box-sizing:border-box}
#rvFen h2{margin:0;font-size:22px}#rvFen .sub{opacity:.78;font-size:14px}#rvFen .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#rvFen .x{margin-left:auto}
#rvFen button{font:600 16px 'Barlow Condensed',sans-serif;color:#fff6ea;background:rgba(255,246,234,.1);border:1px solid rgba(255,236,210,.25);border-radius:10px;padding:6px 12px;min-height:42px}
#rvFen button.buy{background:rgba(70,110,40,.6);border-color:#a8d070;min-width:96px}#rvFen button.big{width:100%;font-size:19px;font-weight:700;background:rgba(70,110,40,.65);border-color:#a8d070;margin-top:8px;min-height:48px}#rvFen button.rot{background:rgba(150,50,30,.6);border-color:#e09070}#rvFen button:disabled{opacity:.35}
#rvFen .tabs{margin:6px 0 2px}#rvFen .tabs button.on{background:rgba(216,166,64,.4);border-color:#e8c070}#rvFen .it{display:flex;align-items:center;gap:10px;padding:7px 0;border-top:1px solid rgba(255,255,255,.1)}#rvFen .it .t{flex:1;min-width:0}
#rvFen .bar{height:10px;border-radius:5px;background:rgba(255,255,255,.15);overflow:hidden;flex:1;min-width:80px}#rvFen .bar b{display:block;height:100%;background:#d8a640}#rvFen .geld{text-align:right;white-space:nowrap}#rvFen .frage{margin-top:8px;padding:8px;border-radius:10px;border:1px solid rgba(255,160,120,.4);background:rgba(120,40,20,.25)}
@media (max-height:520px){#rvFen{font-size:15px;padding:8px 12px}#rvFen h2{font-size:19px}#rvFen .it{padding:4px 0}#rvFen button{min-height:38px;padding:4px 10px}#rvFen button.big{min-height:42px;font-size:17px;margin-top:5px}}`;document.head.appendChild(c)}
// ---------- Fenster (Milchglas) ----------
const F={auf:null};
H.auf=function(zeichnen,klick){F.auf=zeichnen;F.klick=klick;let o=$('rvFen');if(!o){o=document.createElement('div');o.id='rvFen';document.body.appendChild(o);for(const ev of ['pointerdown','touchstart','mousedown'])o.addEventListener(ev,e=>e.stopPropagation(),{passive:true});
    o.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;e.stopPropagation();if(b.dataset.a==='zu')return H.zu();if(F.klick){F.klick(b.dataset.a,b.dataset.k,b);H.neuZeichnen()}})}
  document.body.classList.add('wkov');try{if(typeof pcUnlock==='function')pcUnlock(true)}catch(e){}H.neuZeichnen();o.style.display='block';o.scrollTop=0};
H.neuZeichnen=()=>{if(F.auf){const h=F.auf();if(h==null)H.zu();else $('rvFen').innerHTML=h}};
H.zu=()=>{F.auf=F.klick=null;const o=$('rvFen');if(o)o.style.display='none';if(!(WK.ov||BAU.ov||KIRRUNG.ov))document.body.classList.remove('wkov')};
H.offen=()=>!!F.auf;
addEventListener('keydown',e=>{if(e.key==='Escape'&&F.auf){H.zu();e.preventDefault();e.stopImmediatePropagation()}},true);
// ---------- Antippen: das nächste Ziel, auf das man schaut ----------
H.ziele=[];H.aktionen=()=>{const L=[];if(frei()&&PL.onFoot&&!FZ.driving&&!F.auf&&!BAU.plan&&!(H.drin&&H.drin.typ==='huette'))for(const f of H.ziele)for(const t of f())L.push({k:'rv',rv:t.tun,label:t.label});return L};window.REVIER_AKT=H.aktionen;                                                                   // Funktionen → Liste von {label, tun} (revier_handel.js hängt sich hier ein)
H.stelle=function(e,L){const d=lookDir(),hl=Math.hypot(d.x,d.z)||1;let b=null;for(const s of L){const w=e.welt(s.x,s.z),vx=w.x-PL.x,vz=w.z-PL.z,di=Math.hypot(vx,vz);if(di>s.r)continue;const an=di<.35?.9:Math.acos(Math.max(-1,Math.min(1,(vx*d.x+vz*d.z)/(di*hl))));if(an>1)continue;const sc=an+di*.25;if(!b||sc<b.sc)b={s,sc}}return b&&b.s};
function zeige(t){const b=$('act');if(!t){actTarget=null;if(b.style.display!=='none')b.style.display='none';return}actTarget={k:'rv',rv:t.tun||t.rv,label:t.label};if(b.textContent!==t.label)b.textContent=t.label;if(b.style.display!=='grid')b.style.display='grid';document.body.classList.remove('aktReihe')}
{const _u=updateInteract;updateInteract=function(){const r=_u.apply(this,arguments);try{if(!frei()||LODGE.in||FZ.driving||!PL.onFoot||optKind==='scope'||optKind==='glass'||F.auf||BAU.plan)return r;
    if(H.drin&&H.drin.typ==='huette'){const s=H.stelle(H.drin,STELLEN.filter(q=>!q.wenn||q.wenn()));zeige(s);return r}
    const L=H.aktionen();if(L.length&&!document.body.classList.contains('aktReihe'))zeige(L[0])}catch(e){if(!H.fehler2){H.fehler2=e;console.error('Revier-Ziel',e)}}return r}}
{const _d=doAct;doAct=function(){const t=actTarget;if(t&&t.k==='rv')return t.rv();return _d.apply(this,arguments)}}
// ===================== Jagdhütte =====================
const huette=neu({id:'huette',typ:'huette',name:'Jagdhütte',x:L.x-5.6,z:L.z-4,tore:{haustuer:1},innen:[-4.55,4.55,-3.7,3.7]});H.huette=huette;
const alsDrinnen=f=>{LODGE.in=true;try{return f()}finally{LODGE.in=false}};   // Laden, Schlafen und Fernseher fragen, ob man „in der Lodge“ ist
const STELLEN=[
  {x:4.05,z:.72,r:2.1,label:'Waffenschrank öffnen',tun:()=>alsDrinnen(()=>openShop())},
  {x:3.44,z:2.35,r:2.3,label:'Schlafen',tun:()=>openSleep()},
  {x:-4.0,z:2.55,r:2.4,label:'Fernseher: alle Schüsse',tun:()=>{if(!reviews.length){msg('Noch keine Schüsse auf Wild',2.5);return}alsDrinnen(()=>openReview(null,null,true))}},
  {x:-1.5,z:-3.3,r:2.7,label:'Trophäen ansehen',tun:()=>{if(typeof HT!=='undefined'&&HT.ansicht)HT.ansicht();else msg('Trophäen werden noch geladen – gleich nochmal',2.4)}},
  {x:3.46,z:-3.4,r:1.7,label:'Zum Schießstand',tun:()=>fadeDo(()=>travel('stand'))}];
H.STELLEN=STELLEN;
isleLoadAssets=async function(){if(LODGE.loading||LODGE.ready)return;LODGE.loading=true;LODGE.t0=performance.now();
  for(let n=0;n<40&&!LODGE.ready;n++){try{await GEBAEUDE.huette.laden();huette.da=true;LODGE.ready=true}catch(e){console.warn('Hütte nicht geladen, neuer Versuch',e);await new Promise(r=>setTimeout(r,3000))}}
  LODGE.loadMs=LODGE.bereitMs=Math.round(performance.now()-LODGE.t0);LODGE.loading=false};
// Vom Schießstand zurück: innen an der Hintertür
lodgeEnter=function(quick,at){const go=()=>{const p=huette.welt(at==='stand'?3.3:0,at==='stand'?-2.7:2.4);if(huette.da&&!huette.A)takt();if(huette.da&&!huette.A)bauNah(huette);PL.onFoot=true;PL.crouch=false;PL.x=p.x;PL.z=p.z;yaw=at==='stand'?Math.PI:0;pitch=-.05;optWant=null;
    H.stand=.45;boden=0;H.ankunft=.45;cam.position.set(p.x,huette.y+.45+1.68,p.z);document.body.classList.add('walk');scatterGrass(p.x,p.z,52,grassFilter);placeSun(p.x,p.z);spawnT=Math.max(typeof spawnT==='number'?spawnT:0,2)};if(quick)go();else fadeDo(go)};
lodgeLeave=function(){LODGE.in=false;document.body.classList.remove('inLodge')};
// Jagdschein (Story): die Schritte in der Lodge fragen nach LODGE.in und den alten Zielen – hier zählt, ob man in der begehbaren Hütte ist
if(typeof STUT_STEPS!=='undefined'){const schritt=(id,o)=>{const q=STUT_STEPS.find(q=>q.id===id);if(q)Object.assign(q,o(q))},an=l=>!!actTarget&&actTarget.k==='rv'&&actTarget.label===l,drin=()=>H.drin===huette;
  schritt('laufen',q=>{const d=q.done;return {done:()=>d()||drin()}});schritt('betreten',q=>{const z=q.ziel;return {t:'Jagdhütte betreten',d:'Geh die Stufen hoch und durch die offene Tür in die Jagdhütte.',pc:'Geh die Stufen hoch und durch die offene Tür in die Jagdhütte.',ziel:()=>drin()?null:z(),done:drin}});
  for(const [id,l] of [['schrank','Waffenschrank öffnen'],['bett','Schlafen'],['tv','Fernseher: alle Schüsse'],['tuer','Zum Schießstand']])schritt(id,()=>({el:()=>an(l)?'act':null}));schritt('tuer',()=>({done:()=>!!STUT.f.tuer||an('Zum Schießstand')}))}
// ---------- Trophäen: Giebel (fester Schmuck) und Wand (Stücke des Spielers) ----------
function loesen(g){if(!g)return;if(g.parent)g.parent.remove(g);g.traverse(o=>{if(o.isMesh&&o.geometry&&!HT.geteilt(o.geometry))o.geometry.dispose()})}
const GIEBEL={st:6,seed:271828,kg:.97};                                      // starker Sechzehnender, immer derselbe; zählt nicht zu den Trophäen des Spielers
let giebel=null,wand=null,wandKey=null;H.GIEBEL=GIEBEL;
function schmuck(){if(!huette.schmuck){huette.schmuck=new THREE.Group();huette.schmuck.name='huetteSchmuck';huette.G.add(huette.schmuck)}return huette.schmuck}
function giebelBauen(){if(giebel||!HT.ready)return;const F=HT.make(GIEBEL.st,GIEBEL.seed,GIEBEL.kg,false,HT.auslage(GIEBEL.seed)),g=HT.trophyGroup(F);if(!g)return;HT.haengen(g,0,4.5,2.2,1.9,3.67,.0135,1.2);giebel=new THREE.Group();giebel.userData.rvGiebel=true;giebel.add(g);schmuck().add(giebel);giebel.updateMatrixWorld(true)}
// Wand: Mitte der stärkste Hirsch, daneben die nächsten beiden; über der linken Wand bis zu drei Rehböcke
const PLATZ=[[-1.9,2.5,1.9,1.75,0],[-3.5,2.55,1.25,1.4,0],[-.3,2.55,1.25,1.4,0]],PLATZL=[[-.6,3.05,.95,.8],[-1.7,3.05,.95,.8],[.5,3.05,.95,.8]];
function wandBauen(){if(!HT.ready)return;const p=t=>t.p==null?-1:t.p,A=HT.list(),S=A.filter(t=>t.kk!=='rehbock').sort((a,b)=>p(b)-p(a)||b.t-a.t).slice(0,3),K=A.filter(t=>t.kk==='rehbock').sort((a,b)=>p(b)-p(a)||b.t-a.t).slice(0,3),key=S.concat(K).map(t=>t.id).join('|');if(key===wandKey)return;
  const W=new THREE.Group();let ok=true;const haenge=(T,q,links)=>{const F=HT.full(T),g=F&&HT.trophyGroup(F);if(!g){ok=false;return}if(links){const D=new THREE.Group();D.rotation.y=Math.PI/2;D.position.set(-4.4,0,q[0]);HT.haengen(g,0,q[1],q[2],q[3],.02,.0115,.6);D.add(g);W.add(D)}else{HT.haengen(g,q[0],q[1],q[2],q[3],-3.4,.0115,.75);W.add(g)}};
  S.forEach((T,i)=>haenge(T,PLATZ[i],false));K.forEach((T,i)=>haenge(T,PLATZL[i],true));if(!ok){loesen(W);return}loesen(wand);wand=W;wandKey=key;schmuck().add(W);W.updateMatrixWorld(true)}
HT.wall=function(){wandKey=null};   // neue Stücke bemerkt langsam() von selbst
H.trophaeen=()=>({giebel,wand,wandKey});
// ===================== Schuppen, Futterplatz, Parkplatz =====================
const schuppen=neu({id:'schuppen',typ:'schuppen',name:'Schuppen',x:L.x+4.6,z:L.z-4.2});H.schuppen=schuppen;
const K=KIRRUNG,ALT={plaetze:K.plaetze.map(p=>p.slice()),lager:Object.assign({},K.lager)},LG=[9.0,-4.1];
// Futter gibt es nur noch im Werkstoffhof (dort liegt auch die Palette mit der Ware, siehe revier_kasse.js). An der Hütte bleibt das Dach mit einer Palette: hier liegt das Futter aus früheren Ständen.
const HUETTE_PL=ALT.plaetze.map(([x,z])=>[x-ALT.lager.x+LG[0],z-ALT.lager.z+LG[1]]);K.palette=[1e5,0];K.orderTabs=null;K.orderExtra=null;K.orderKlick=null;
KLEIN.push([L.x+LG[0],L.z+LG[1],1.75,1.45]);
Object.assign(FZ_PARK,{quad:[18.4,-4.9],carry:[21.6,-4.4],truck:[25.2,-3.8]});
for(const p of Object.values(FZ_PARK))for(let n=0;n<4&&R0.ALTBAU.some(o=>Math.hypot(o[0]-L.x-p[0],o[1]-L.z-p[1])<5);n++)p[0]+=10.5;   // alter Hochsitz auf dem Parkplatz: daneben parken
// kleines Schleppdach über der Futter-Palette (einfache Formen, passt zum Holzschuppen)
function futterDach(){const b=R0.M.kasten(),y0=heightAt(L.x+LG[0],L.z+LG[1]),h=2.35,n=2.0,w=1.75,d=1.45;for(const [x,z,q] of [[-w,-d,n],[w,-d,n],[-w,d,h],[w,d,h]])b.box('holz',.12,q,.12,x,q/2-.05,z,0x7a5a3c);
  b.box('holz',2*w+.3,.12,.12,0,h,d,0x6d4f34);b.box('holz',2*w+.3,.12,.12,0,n,-d,0x6d4f34);const a=Math.atan2(h-n,2*d);b.box('schindel',2*w+.7,.06,2*d+.9,0,(h+n)/2+.12,0,0x6a5a4a,0,-a);
  for(let i=0;i<9;i++)b.box('holz',2*w,.17,.03,0,.18+i*.2,-d-.03,i%2?0x76573a:0x806042);const G=b.gruppe(true);G.position.set(L.x+LG[0],y0,L.z+LG[1]);G.add(K.paletteMesh(ALT.lager.w,ALT.lager.d));G.name='rv_futterdach';return G}
// Futter, das auf der alten Palette (oder auf den Plätzen davor) lag, zieht auf die neue um; was sonst im neuen Bau läge, kommt davor
function wareUmziehen(){let n=0;for(const w of K.ware){const lx=w.x-L.x,lz=w.z-L.z;const i=ALT.plaetze.findIndex(([a,b])=>Math.hypot(a-lx,b-lz)<.45);if(i>=0){w.x=L.x+HUETTE_PL[i][0];w.z=L.z+HUETTE_PL[i][1];w.h=ALT.lager.h;w.ry=Math.PI/2;n++}
    else if((H.grundAn(w.x,w.z,.2)||{typ:'handel'}).typ!=='handel'&&!HUETTE_PL.some(([a,b])=>Math.hypot(a-lx,b-lz)<.45)){w.x=L.x+9+n%4*.7;w.z=L.z-1.6+Math.floor(n/4)*.7;w.h=0;n++}}if(n)K.dirty=true}
{const _a=saveApply;saveApply=function(){const r=_a.apply(this,arguments);try{wareUmziehen()}catch(e){console.error('Futter umziehen',e)}return r}}
wareUmziehen();
// Alte Holz-Palette: bleibt, bis das Holz abgeholt ist
const PALX=BAU.PAL.x;
// Das alte Schlachthaus gibt es im Revier nicht: kein Haus, keine Sperrflächen, keine Tür. WK.ext/int bleiben als leere Gruppen (andere Dateien fragen danach).
WK_FOOT.rects=[];WK_FOOT.doorX=1e6;
WK.ext=new THREE.Group();WK.ext.name='rv_ohneSchlachthaus';WK.int=new THREE.Group();WK.hookG=new THREE.Group();WK.int.add(WK.hookG);isleG.add(WK.ext);isleG.add(WK.int);
let langT=0;function langsam(){if(BAU.S.pal)BAU.S.pal.visible=BAU.holz>0;BAU.PAL.x=BAU.holz>0?PALX:1e5;
  if(!H.dach&&B.fertig){H.dach=futterDach();isleG.add(H.dach)}
  if(huette.A&&Math.hypot(cam.position.x-huette.x,cam.position.z-huette.z)<110){try{giebelBauen();wandBauen()}catch(e){if(!H.fehler3){H.fehler3=e;console.error('Trophäen der Hütte',e)}}}}
{const _ua=updateAnimals;updateAnimals=function(dt){const r=_ua.apply(this,arguments);if((langT-=dt)<0&&started&&isIsle()){langT=.5;langsam()}return r}}
// Texte: was früher „hinter der Hütte“ oder „am Schuppen“ lag
const TEXTE=[[/Hof und Wege an der Lodge/g,'Hof und Wege an der Jagdhütte'],[/gleich im Revier 50 %/g,'Metzger 75 % · Wildhändler 50 %'],[/hat Holz geladen( \(0\))?/g,m=>H.material&&H.material()?'hat Baumaterial geladen':m],
  [/liegt auf der Palette hinter der Hütte/g,'steht auf dem Hof bereit'],[/Die Palette hinter der Hütte ist voll/g,'Der Futter-Platz auf dem Hof ist voll'],[/Ware liegt hinter der Hütte beim Anbau/g,'Ware steht auf dem Hof'],[/Futter bestellst du an der Palette hinter dem Schlachthaus/g,'Futter kaufst du im Werkstoffhof Haasenbrück'],[/Futter-Bestellung am Schuppen/g,'Werkstoffhof Haasenbrück'],[/Salzleckstein bestellen und aufsetzen/g,'Salzleckstein kaufen und aufsetzen'],
  [/Bring es zum Schlachthaus östlich der (Lodge|Jagdhütte)\./g,'Verkauf es dem Wildhändler, bring es zum Metzger nach Haasenbrück oder in dein eigenes Schlachthaus.'],[/ – erst am Schlachthaus abladen/g,' – erst abladen (Metzger oder eigenes Schlachthaus)'],[/erst an der Wildkammer abladen/g,'erst beim Metzger oder am eigenen Schlachthaus abladen'],
  [/Erst einen Bauplan am Schuppen kaufen/g,'Erst einen Bauplan im Werkstoffhof Haasenbrück kaufen'],[/Holz und weitere Pläne gibt es am Schuppen \(„Bestellen“\)\. Holz auf der Palette: \d+\./g,'Holz, Baumaterial und weitere Pläne gibt es im Werkstoffhof Haasenbrück.'],[/von der Palette vor dem Schuppen/g,'vom Werkstoffhof in Haasenbrück'],[/Wildbret-Erlös erst beim Verkauf \(Revier, Schlachthaus oder zerwirkt\)/g,'Geld gibt es beim Verkauf (Wildhändler, Metzger oder eigenes Schlachthaus)'],
  [/nicht gekühlt im Schlachthaus hängt/g,'nicht gekühlt in deinem Schlachthaus hängt'],[/im Schlachthaus abziehen bringt Geld/g,'der Metzger zahlt für den Balg'],[/Geld nur abgezogen im Schlachthaus/g,'Geld beim Metzger oder im eigenen Schlachthaus']];
const text=t=>{for(const [a,b] of TEXTE)t=t.replace(a,b);return t};H.text=text;
{const _m=msg;msg=function(t,d){return _m(isIsle()&&typeof t==='string'?text(t):t,d)}}
{const nur=n=>{if(n.nodeType===3){const t=text(n.data);if(t!==n.data)n.data=t}else if(n.nodeType===1&&!/^(SCRIPT|STYLE)$/.test(n.tagName))for(const k of n.childNodes)nur(k)};
  const mo=new MutationObserver(L=>{for(const m of L){const o=m.target.nodeType===1?m.target:m.target.parentElement;if(!o||!o.closest('#krgOv,#bauOv,#bauBar,#sleepOv,#wkHinw,#wkWahl,#wkOv,#revOv,#review,#revWrap,#revSub'))continue;for(const n of m.addedNodes)nur(n);if(m.type==='characterData')nur(m.target)}});mo.observe(document.body,{childList:true,characterData:true,subtree:true})}
// ---------- Karte: Dächer ----------
const DACH={huette:[112,82,58,6.4],schuppen:[120,92,66,2.7],schlachthaus:[176,82,58,5.2],handel:[128,132,136,5],eigenes:[176,82,58,3.9],lodge:[104,78,54,9]},DFL={huette:[-4.9,4.9,-4,6.2],handel:[-12.2,7,-8.6,-1.2],lodge:[-15.6,15.2,-6.2,8.8]};
H.daecher=()=>H.liste.filter(e=>!e.fort||e.fort()[2]>=1).map(e=>{const f=DFL[e.typ]||FL[e.typ],p=e.welt((f[0]+f[1])/2,(f[2]+f[3])/2),D=DACH[e.typ];return {x:p.x,z:p.z,w:f[1]-f[0]-.7,d:f[3]-f[2]-.8,h:D[3],far:D.slice(0,3),rot:-e.ry}});
Object.assign(H,{neu,weg,stellen,grund,FL,KLEIN,frei,boedenHoehe,bauNah,abendlicht,schmuck,loesen,wareUmziehen,get boden(){return boden}});
return H})();
