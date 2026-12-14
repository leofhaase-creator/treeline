'use strict';
// ===================== Treeline – Prüfseite „Jahreszeiten-Atlas“ (nur Testordner) =====================
// Jedes Stück Wild und jede Pflanze in jedem der 12 Monate – mit denselben Spiel-Dateien (test/js/…): Modelle aus glbassets.js,
// Geweih/Fell aus geweihfell.js, Laub/Schnee/Gras aus jahreslauf.js, alle Monatswerte aus JZW (jahreszeit_werte.js).
// Regler ändern JZW direkt (sofort sichtbar), Änderungen bleiben im Speicher des Geräts, bis man zurücksetzt.
// „Werte kopieren“ gibt einen kurzen JSON-Block nur mit den geänderten Werten – mit  node werkzeuge/atlas_einspielen.js  in die Tabelle.
// Adresse: test/atlas.html?art=hirsch-4&monat=3 (&grund=wald, &fell=dunkler). Gezeichnet wird nur, wenn sich etwas ändert (iPad).
// Nach außen nur ATLAS (für die Tests) und vmLights (applyDay erwartet es).
const vmLights=[];
const ATLAS=(()=>{
MP=MAPS.mittel;cfg.map='mittel';heightAt=()=>0;
const Q=new URLSearchParams(location.search),$g=id=>document.getElementById(id);
const SPEICHER='tl-atlas-jzw',JAHR=5,MON3=['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
const toast=(t,s)=>{const e=$g('toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',(s||2)*1000)};
const r3=v=>Math.round(v*1000)/1000;

// ---------- Licht, Himmel, Schatten ----------
// Alles, was world.js schon in die Szene gesetzt hat (Hochsitz, Revier …), ausblenden – nur Himmel und Licht bleiben
for(const o of scene.children)if(o!==sky&&!o.isLight&&o!==sun.target)o.visible=false;
// Licht: Waldboden = Licht des Spiels um 12 Uhr in diesem Monat (tdSet aus tageslauf.js, läuft bei JL.setzen mit);
// grau = neutrales weißes Licht (Farben ohne Tageszeit beurteilen). Uhr fest auf Mittag = Werte genau des Monats (kein Übergang).
TD.min=720;tdSet(720,true);
function licht(){if(grund==='wald'){TD.phase='';tdSet(720,true)}
  else{sun.color.setRGB(1,1,1);sun.intensity=1.05;hemi.color.setRGB(1,1,1);hemi.groundColor.setRGB(.42,.42,.42);hemi.intensity=.95;skyU.sunDir.value.set(-.45,.75,-.5).normalize()}
  placeSun(0,0);nebel()}
// Monat setzen (Spiel-Code) und danach Licht/Nebel der Ansicht
function jl(m){JL.setzen(m,JAHR,true);licht()}
sun.castShadow=true;renderer.shadowMap.enabled=true;Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:400});sun.shadow.camera.updateProjectionMatrix();
const FOG={near:scene.fog.near,far:scene.fog.far};

// ---------- Auswahl (Katalog) ----------
const KAT=[];const add=(g,e)=>{let G=KAT.find(x=>x.g===g);if(!G)KAT.push(G={g,L:[]});e.g=g;G.L.push(e)};
function katalogWild(){
  add('Rotwild',{id:'kalb',n:'Kalb',kk:'kalb'});add('Rotwild',{id:'schmaltier',n:'Schmaltier',kk:'schmaltier'});add('Rotwild',{id:'alttier',n:'Alttier',kk:'alttier'});
  HT.ST.forEach((s,i)=>add('Rotwild',{id:'hirsch-'+i,n:s.n,kk:'hirsch',st:i}));
  add('Damwild',{id:'damkalb',n:'Kalb',kk:'damkalb'});add('Damwild',{id:'damschmaltier',n:'Schmaltier',kk:'damschmaltier'});add('Damwild',{id:'damtier',n:'Alttier',kk:'damtier'});
  DSS.TIERS.forEach((n,i)=>add('Damwild',{id:'damhirsch-'+i,n:n[0].toUpperCase()+n.slice(1),kk:'damhirsch',st:i}));
  add('Rehwild',{id:'kitz',n:'Kitz',kk:'kitz'});add('Rehwild',{id:'schmalreh',n:'Schmalreh',kk:'schmalreh'});add('Rehwild',{id:'ricke',n:'Ricke',kk:'ricke'});
  [[1,'Jährling'],[2,'Bock 2-jährig'],[4,'Bock 4-jährig'],[6,'Bock 6-jährig (reif)'],[9,'Bock 9-jährig (alt)']].forEach(([j,n])=>add('Rehwild',{id:'rehbock-'+j,n,kk:'rehbock',jahre:j}));
  add('Schwarzwild',{id:'frischling',n:'Frischling',kk:'frischling'});add('Schwarzwild',{id:'ueberl',n:'Überläufer',kk:'ueberl'});add('Schwarzwild',{id:'bache',n:'Bache',kk:'bache'});add('Schwarzwild',{id:'keiler',n:'Keiler',kk:'keiler'});
  add('Fuchs',{id:'fuchs',n:'Fuchs',kk:'fuchs'})}
const sortN=(a,b)=>a.localeCompare(b,'de',{numeric:true});
function katalogPflanzen(){const N=Object.keys(PLANT);
  N.filter(n=>/^Tree-/.test(n)).sort(sortN).forEach(n=>add('Laubbäume',{id:n,n:n.replace('Tree-','Laubbaum '),pf:n,s:2.45}));
  const tee={A:'alt',M:'mittel',Y:'jung'};N.filter(n=>/^Teebaum_.*_LOD2$/.test(n)).sort(sortN).forEach(n=>add('Nadelbäume',{id:n,n:'Teebaum '+(tee[n[8]]||n[8]),pf:n,s:1.12}));
  N.filter(n=>/^(Bush|Hedge)/.test(n)).sort(sortN).forEach(n=>add('Büsche',{id:n,n:n.replace('Bush-','Busch ').replace('Hedge-','Hecke '),pf:n,s:1.6}));
  if(PLANT.Busch)add('Büsche',{id:'Busch',n:'Feldbusch',pf:'Busch',s:1.05});
  N.filter(n=>/^(Flowers|Clover)/.test(n)).sort(sortN).forEach(n=>add('Pflanzen',{id:n,n:n.replace('Flowers-','Blumen ').replace('Clover-','Klee '),pf:n,s:/^Flowers/.test(n)?.9:1.05}));
  N.filter(n=>/^Grass-/.test(n)).sort(sortN).forEach(n=>add('Gras',{id:n,n:n.replace('Grass-','Gras '),pf:n,s:.65}));
  if(typeof GRAS2!=='undefined'&&GRAS2.ready)GRAS2.types.forEach((t,i)=>add('Gras',{id:'gras2:'+t.name,n:'Gras · '+t.name.replace(/_/g,' '),gras2:i}));
  add('Boden',{id:'boden',n:'Wiese und Waldboden',boden:1});
  if(FOREST.ready)add('Boden',{id:'steine',n:'Steine, Stümpfe, Äste',steine:1})}

// ---------- Kamera: drehen (ein Finger), zoomen (zwei Finger / Mausrad) ----------
const cv={yaw:.75,pitch:.12,dist:4,tgt:new THREE.Vector3(0,.8,0),nah:false};
let dirty=true;const neu=()=>{dirty=true};
// Texturen laden nachträglich: dann neu zeichnen; das Raster wartet, bis nichts mehr lädt
const LM=THREE.DefaultLoadingManager,WARTE=[];let laedt=0;
{const st=LM.onStart,pr=LM.onProgress;LM.onStart=function(u,l,t){laedt=t-l;if(st)st.apply(this,arguments)};
  LM.onProgress=function(u,l,t){laedt=t-l;neu();if(laedt<=0)WARTE.splice(0).forEach(f=>f());if(pr)pr.apply(this,arguments)}}
const ruhe=()=>new Promise(res=>{if(laedt<=0)res();else{WARTE.push(res);setTimeout(res,8000)}});
function kamera(c,asp){c.aspect=asp;c.updateProjectionMatrix();const cp=Math.cos(cv.pitch);
  c.position.set(cv.tgt.x+Math.sin(cv.yaw)*cp*cv.dist,cv.tgt.y+Math.sin(cv.pitch)*cv.dist,cv.tgt.z+Math.cos(cv.yaw)*cp*cv.dist);c.lookAt(cv.tgt)}
{const el=renderer.domElement,P=new Map();let pinch0=0,dist0=0;
  el.addEventListener('pointerdown',e=>{try{el.setPointerCapture(e.pointerId)}catch(x){}P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size===2){const [a,b]=[...P.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y);dist0=cv.dist}});
  el.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;
    if(P.size===1){cv.yaw-=(e.clientX-p.x)*.008;cv.pitch=Math.max(-.25,Math.min(1.35,cv.pitch+(e.clientY-p.y)*.006));neu()}
    p.x=e.clientX;p.y=e.clientY;
    if(P.size===2){const [a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch0>0){cv.dist=Math.max(DMIN(),Math.min(DMAX(),dist0*pinch0/d));neu()}}});
  const up=e=>{P.delete(e.pointerId);if(P.size<2)pinch0=0};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{e.preventDefault();cv.dist=Math.max(DMIN(),Math.min(DMAX(),cv.dist*Math.exp(e.deltaY*.0012)));neu()},{passive:false})}
let RAD=1;const DMIN=()=>RAD*.35,DMAX=()=>RAD*8;

// ---------- Bühne: Boden grau oder Waldboden des Monats ----------
let grund=Q.get('grund')==='wald'?'wald':'grau';
const grau=new THREE.Mesh(new THREE.CircleGeometry(400,64),new THREE.MeshLambertMaterial({color:0x7c7a76}));grau.rotation.x=-Math.PI/2;grau.receiveShadow=true;scene.add(grau);
let wald=null;
function waldBoden(){if(wald||!FOREST.ready)return wald;const X0=MP.rx*.98,Z0=MP.cz;
  const geo=groundPatch(X0-14,X0+14,Z0-14,Z0+14,.4,0);geo.translate(-X0,0,-Z0);
  const m=groundMaterial();JL.patch(m,'g',{dirt:true});wald=new THREE.Mesh(geo,m);wald.receiveShadow=true;scene.add(wald);return wald}
// Nebel: grau = Horizont verschwimmt im Hintergrund, Wald = wie im Spiel
function nebel(){if(grund==='wald'){scene.fog.near=FOG.near;scene.fog.far=FOG.far}else{scene.fog.color.setHex(0x5c5a57);scene.fog.near=RAD*7+6;scene.fog.far=RAD*16+20}}
function grundZeigen(){const w=grund==='wald'&&waldBoden();grau.visible=!w;if(wald)wald.visible=!!w;sky.visible=!!w;
  scene.background=w?null:new THREE.Color(0x5c5a57);licht();
  $g('bGrund').textContent='Hintergrund: '+(w?'Waldboden':'grau');neu()}

// ---------- Stück / Pflanze bauen ----------
const SEED=0x2f6b1d3;let SEL=null,OBJ=null,A=null,MO=Math.max(1,Math.min(12,+Q.get('monat')||new Date().getMonth()+1));
let damFell=['normal','dunkler','schwarz'].includes(Q.get('fell'))?Q.get('fell'):'normal';
const JUNG={kitz:1,frischling:1,kalb:1,damkalb:1};
const absM=m=>JAHR*12+m-1;
// Bestand-Eintrag zum Stück (Alter): Jungtiere zum Setzmonat geboren, Rehböcke mit festem Alter (Gehörn eines Jahres)
function wbStueck(E,m){const a={kitz:'h',rehbock:'h',frischling:'s',kalb:'r',damkalb:'d'}[E.kk];if(!a)return null;
  let b;if(E.jahre)b=absM(5)-12*E.jahre;   // Rehbock: im Mai genau E.jahre alt (Gehörn wird mit dem Alter zu Beginn des Jahres gerechnet)
  else{const g=JZW.GEBURT[E.kk];b=absM(g);if(g>m)b-=12}
  return {id:-1,a,w:0,b,s:60,m:0,seed:SEED,p:0,lw:-999}}
function weg(){if(OBJ){scene.remove(OBJ);const i=animals.indexOf(A);if(i>=0)animals.splice(i,1)}OBJ=null;A=null}
function wildBauen(E){weg();const kk=E.kk,x=wbStueck(E,MO);
  // Rehbock: Gehörn-Größe wird beim ersten Anwenden aus dem Alter im Mai gerechnet, danach gilt der gewählte Monat
  JL.setzen(E.jahre?5:MO,JAHR,true);
  if(x){WB.S.q={[kk]:[x]}}
  if(kk==='hirsch')HT.next={st:E.st,seed:SEED,kg:.6};
  if(DAMSPIEL.istDam(kk))DAMSPIEL.setNext({seed:SEED,tier:kk==='damhirsch'?E.st:null,fell:damFell});
  // feste Zufallszahlen: dasselbe Stück (Größe, Gewicht, Haltung) in jedem Monat
  const rs=Math.random;let z=SEED>>>0;Math.random=()=>{z=(z+0x6D2B79F5)>>>0;let t=z;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296};
  let a;try{a=makeAnimal(kk)}finally{Math.random=rs;WB.S.q=null;HT.next=null;DAMSPIEL.setNext(null)}
  jl(MO);
  // ruhig stehend, Animation am Anfang (immer dasselbe Bild)
  a.state='stand';a.v=0;a.hp.rotation.x=a.t.tilt;a.hd.rotation.x=a.t.headTilt;
  if(a.glb.mixer){for(const c of Object.values(a.glb.acts)){c.time=0}a.glb.mixer.update(0)}
  a.g.position.set(0,0,0);a.g.rotation.set(0,0,0);scene.add(a.g);animals.push(a);
  glbPose(a,0);GWF.anwenden(a,MO,true);
  A=a;OBJ=a.g;return a}
function pflanzeBauen(E){weg();jl(MO);const g=new THREE.Group(),dm=new THREE.Object3D();
  const prims=E.gras2!=null?GRAS2.types[E.gras2].prims:E.pf?PLANT[E.pf]:null;
  if(prims){const s=E.gras2!=null?2.6:E.s;
    for(const p of prims){const r=E.pf?JL.pflanzenMat(E.pf,p.mat):null,mat=r?r.m:p.mat;   // wie im Spiel: eigene Blätter, wenn eine Art sie mit einer anderen Gruppe teilt
      const im=new THREE.InstancedMesh(p.geo,mat,1);dm.position.set(0,-.04,0);dm.scale.setScalar(s);dm.updateMatrix();im.setMatrixAt(0,dm.matrix);
      im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;g.add(im);const k=r||JL.kindOf(im,mat);if(k&&!mat.userData.jl)JL.patch(mat,k.k,{art:k.art})}}
  if(E.boden){/* nur der Waldboden */}
  if(E.steine){if(!FOREST.mats)FOREST.mats={stone:propMat('stone','A'),stoneC:propMat('stone','C'),wood:propMat('wood')};if(!FOREST.pebble)FOREST.pebble=pebbleGeo();
    const L=[['rock',FOREST.mats.stone,-1.2,0,1.1,.4],['stones',FOREST.mats.stoneC,1.1,.5,.8,1.2],['stump1',FOREST.mats.wood,.4,-1.3,1.1,2],['branch1',FOREST.mats.wood,.2,1.4,1,.3]];
    for(const [k,mat,x,z,s,r] of L){const P=FOREST.props[k];if(!P)continue;const m=new THREE.Mesh(P.geo,mat);m.position.set(x,-.05*s,z);m.scale.setScalar(s);m.rotation.y=r;m.castShadow=m.receiveShadow=true;g.add(m)}
    for(let i=0;i<9;i++){const m=new THREE.Mesh(FOREST.pebble,FOREST.mats.stoneC),s=.06+.07*((i*37)%10)/10;m.position.set(-.3+((i*53)%17)/17*1.4,-s*.12,.2+((i*29)%13)/13*.9);m.scale.setScalar(s);g.add(m)}
    g.traverse(o=>{if(o.isMesh){const k=JL.kindOf(o,o.material);if(k)JL.patch(o.material,k.k,{art:k.art})}})}
  scene.add(g);OBJ=g;return g}
// Bauen + Kamera einrichten
function bauen(E,kamNeu){SEL=E;if(E.kk)wildBauen(E);else pflanzeBauen(E);if(E.boden&&grund!=='wald'){grund='wald';grundZeigen()}
  if(kamNeu){const b=new THREE.Box3(),c=new THREE.Vector3(),sz=new THREE.Vector3();OBJ.updateMatrixWorld(true);
    OBJ.traverse(o=>{if(!o.isMesh||!o.geometry||o.userData.zone)return;if(o.isSkinnedMesh){b.expandByObject(o);return}const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();
      const bb=g.boundingBox.clone(),M=o.matrixWorld.clone();if(o.isInstancedMesh){const im=new THREE.Matrix4();o.getMatrixAt(0,im);M.multiply(im)}b.union(bb.applyMatrix4(M))});
    if(E.boden){c.set(0,.3,0);sz.set(8,1,8)}else{b.getCenter(c);b.getSize(sz)}
    RAD=Math.max(.5,Math.max(sz.x,sz.y,sz.z)*.62);nebel();cv.tgt.copy(c);cv.dist=RAD*2.3;cv.pitch=E.kk?.12:.22;cv.nah=false;
    sun.shadow.camera.left=sun.shadow.camera.bottom=-RAD*2;sun.shadow.camera.right=sun.shadow.camera.top=RAD*2;sun.shadow.camera.updateProjectionMatrix()}
  $g('bKopf').style.display=E.kk&&JZW.T['g:'+E.kk]?'':'none';$g('bKopf').classList.toggle('on',cv.nah);
  markieren();regler();hinweis();adresse();neu()}

// ---------- Monat ----------
function monat(m){MO=((m-1)%12+12)%12+1;jl(MO);
  if(SEL&&SEL.kk){if(JUNG[SEL.kk])bauen(SEL,false);else{GWF.anwenden(A,MO,true);regler();hinweis();adresse();neu()}}
  else{JL.saison();regler();hinweis();adresse();neu()}
  [...$g('monate').children].forEach((b,i)=>b.classList.toggle('on',i+1===MO))}
// Werte geändert → wieder anwenden (Wild: Fell/Geweih, Pflanzen: Shader-Werte)
function anwenden(){if(SEL&&SEL.kk)GWF.anwenden(A,MO,true);JL.saison();hinweis();neu()}

// ---------- Hinweis oben: was gerade gilt ----------
function fellText(kk){const F=JZW.fell(kk,MO),w=F.winter;if(JZW.WILD[kk]==='sau'||kk==='fuchs')return '';return w>=.75?'Winterfell':w<=.25?'Sommerfell':'Haarwechsel'}
function lebensmonat(kk){const x=A&&A.wbI;return x?WB.alterM(x,absM(MO)):null}
function stueckName(E){return E.kk==='hirsch'?'Rothirsch · '+E.n:E.kk==='damhirsch'?'Damhirsch · '+E.n:E.kk==='rehbock'?'Rehbock · '+E.n:E.g===E.n?E.n:E.g+' · '+E.n}
function hinweis(){if(!SEL)return;const T=[];
  if(SEL.kk){T.push(stueckName(SEL));T.push(JZW.MON[MO-1]);const Z=JZW.geweih(SEL.kk,MO);
    if(Z)T.push(Z.z==='ab'?(SEL.kk==='rehbock'?'Gehörn abgeworfen':'Geweih abgeworfen'):Z.z==='bast'?'im Bast ('+Math.round(Z.g*100)+' %)':'gefegt');
    const f=fellText(SEL.kk);if(f)T.push(f);
    if(SEL.kk==='kitz'||SEL.kk==='frischling'){const lm=lebensmonat(SEL.kk);T.push((lm==null?'':(lm+1)+'. Lebensmonat · ')+(SEL.kk==='kitz'?(JZW.jung('kitz',lm,MO)>.5?'gefleckt':'ohne Flecken'):(JZW.jung('frischling',lm,MO)>.5?'gestreift':JZW.jung('frischling',lm,MO)>0?'Streifen verblassen':'ohne Streifen')))}
    if(DAMSPIEL.istDam(SEL.kk)&&damFell!=='normal')T.push('Fell '+damFell)}
  else{T.push(SEL.n);T.push(JZW.MON[MO-1]);const k=kindVon(SEL),K=keysVon(SEL),w=p=>JZW.wert(K,p,MO);
    if(k==='l'||k==='b'){const kahl=w('kahl');T.push(kahl>=.85?'kahl':kahl>.05?'Laub '+Math.round((1-kahl)*100)+' %':'volles Laub');if(w('herbst')>.2)T.push('Herbstfarbe '+Math.round(w('herbst')*100)+' %');if(w('frueh')>.2)T.push('Frühlingsgrün')}
    if(k==='r'||k==='g'){if(w('duerr')>.25)T.push('trocken');if(w('frueh')>.3)T.push('frisches Grün')}
    if(k==='e'&&w('frueh')>.3)T.push('Maitriebe');
    if(JZW.hat(K,'schnee')&&w('schnee')>.1)T.push('Schnee '+Math.round(w('schnee')*100)+' %')}
  $g('hinweis').textContent=T.join(' · ');document.title='Atlas · '+T.slice(0,2).join(' · ')}

// ---------- Regler (rechts) ----------
// Welche Werte zeigt der Atlas je Pflanzen-Gruppe (nur die, die der Shader dieser Gruppe nutzt)
const PW={g:['schnee','duerr','frueh','hell','saett'],r:['schnee','duerr','frueh','hell','saett'],l:['kahl','herbst','frueh','hell','saett'],
  b:['kahl','herbst','frueh','schnee','hell','saett'],e:['frueh','schnee','hell','saett'],s:['schnee','hell','saett']};
const GNAME={g:'Boden (Wiese und Waldboden)',r:'alles Gras, Blumen, Klee',l:'alle Laubbäume',b:'alle Büsche',e:'alle Nadelbäume',s:'Steine, Stümpfe, Äste'};
const WNAME={rot:'alles Rotwild',reh:'alles Rehwild',dam:'alles Damwild',sau:'alles Schwarzwild',fuchs:'Fuchs'};
// Blatt-Materialien einer Art (wie im Spiel, mit eigener Kopie, wenn eine Art sie mit einer anderen Gruppe teilt)
const pfl=E=>{const pr=E.pf&&PLANT[E.pf],L=[];if(pr)for(const p of pr){const r=JL.pflanzenMat(E.pf,p.mat);if(r)L.push(r)}return L};
function kindVon(E){if(E.boden)return 'g';if(E.steine)return 's';if(E.gras2!=null)return 'r';const L=pfl(E);return L.length?L[0].k:'r'}
// Art-Schlüssel (alle Blatt-Materialien der Art; meist einer, z. B. Tree-02 für Laubbaum 02-1…4)
function artenVon(E){if(E.boden||E.steine)return [];if(E.gras2!=null)return ['gras2:'+GRAS2.types[E.gras2].name];return [...new Set(pfl(E).map(r=>r.art))]}
const artVon=E=>artenVon(E)[0]||null;
// Einträge mit denselben Art-Schlüsseln: gelten gemeinsam
function gleicheArt(E){const a=artenVon(E),L=[];for(const G of KAT)for(const x of G.L)if(x!==E&&x.pf&&!x.kk&&artenVon(x).some(y=>a.includes(y)))L.push(x.n);return L}
// Ebene: true = nur diese Art / dieses Stück, false = ganze Gruppe
let nurArt=JSON.parse(localStorage.getItem('tl-atlas-ebene')||'{"wild":false,"pflanze":true}');
function keysVon(E){if(E.kk)return nurArt.wild?JZW.fellKette(E.kk):[JZW.fellKette(E.kk)[1]];const k=kindVon(E),art=artVon(E);
  return nurArt.pflanze&&art?JZW.pflanzeKette(art,k):JZW.pflanzeKette(null,k)}
// weitere Ketten, die beim Ändern mitgeschrieben werden (Art mit mehreren Blatt-Materialien)
function mitKeys(E){if(E.kk||!nurArt.pflanze)return [];const k=kindVon(E);return artenVon(E).slice(1).map(a=>JZW.pflanzeKette(a,k))}
function gruppen(E){const G=[];
  if(E.kk){const wa=JZW.WILD[E.kk],FK=keysVon(E),fp=['winter','hell','saett'].concat(wa==='dam'?['flecken']:[]).filter(p=>JZW.hat(JZW.fellKette(E.kk),p));
    G.push({t:'Fell',keys:FK,ps:fp,ebene:'wild',eb:['nur '+E.n,WNAME[wa]]});
    if(E.kk==='kitz'||E.kk==='frischling'){const lm=lebensmonat(E.kk);G.push({t:'Jungtier-Zeichnung · '+(lm==null?'':(lm+1)+'. Lebensmonat'),keys:['j:'+E.kk],ps:[E.kk==='kitz'?'flecken':'streifen'],idx:lm==null?null:lm+1,q:'Wert gilt je Lebensmonat (nicht je Kalendermonat) – für alle '+(E.kk==='kitz'?'Kitze':'Frischlinge')+' im Spiel.'})}
    if(JZW.T['g:'+E.kk]){const Z=JZW.geweih(E.kk,MO),ps=['zustand'];if(Z.z==='bast'){ps.push('wachs');if(JZW.T['g:'+E.kk].dicke)ps.push('dicke');ps.push('bastFarbe')}
      G.push({t:E.kk==='rehbock'?'Gehörn (alle Rehböcke)':E.kk==='hirsch'?'Geweih (alle Rothirsche)':'Schaufeln (alle Damhirsche)',keys:['g:'+E.kk],ps})}}
  else{const k=kindVon(E),gl=gleicheArt(E);G.push({t:'Jahreszeit',keys:keysVon(E),mit:mitKeys(E),ps:PW[k],ebene:artVon(E)?'pflanze':null,eb:['nur '+E.n,GNAME[k]],
    q:gl.length&&nurArt.pflanze?'Gleiche Blätter wie '+gl.join(', ')+' – gilt dort mit.':''})}
  return G}
const hex=c=>'#'+c.map(v=>Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,'0')).join('');
const unhex=h=>[1,3,5].map(i=>r3(parseInt(h.slice(i,i+2),16)/255));
const D_WERT=(keys,p,mo)=>{for(const k of keys){const d=JZW.D[k]&&JZW.D[k][p];if(d)return d[mo-1]}return undefined};
function regler(){const box=$g('regler');if(!SEL){box.innerHTML='';return}let h='';
  if(SEL.kk&&DAMSPIEL.istDam(SEL.kk))h+='<h4>Fellart (Ansicht)</h4><div class="seg" id="dFell">'+['normal','dunkler','schwarz'].map(f=>'<button data-f="'+f+'"'+(f===damFell?' class="on"':'')+'>'+f+'</button>').join('')+'</div>';
  const G=gruppen(SEL);G.forEach((g,gi)=>{h+='<h4>'+g.t+(g.idx==null?' · '+JZW.MON[MO-1]:'')+'</h4>';
    if(g.q)h+='<div class="q">'+g.q+'</div>';
    if(g.ebene)h+='<div class="seg" data-eb="'+g.ebene+'"><button data-v="1"'+(nurArt[g.ebene]?' class="on"':'')+'>'+g.eb[0]+'</button><button data-v="0"'+(!nurArt[g.ebene]?' class="on"':'')+'>'+g.eb[1]+'</button></div>';
    for(const p of g.ps){const I=JZW.INFO[p],mo=g.idx||MO,v=JZW.wert(g.keys,p,mo),d=D_WERT(g.keys,p,mo),ch=JSON.stringify(v)!==JSON.stringify(d),id='r'+gi+'_'+p;
      if(I.farbe)h+='<div class="rg"><div class="k'+(ch?' ch':'')+'"><b>'+I.n+'</b><i>'+hex(v)+'</i></div><input type="color" id="'+id+'" value="'+hex(v)+'"></div>';
      else if(I.w)h+='<div class="rg"><div class="k'+(ch?' ch':'')+'"><b>'+I.n+'</b></div><div class="seg" id="'+id+'">'+I.w.map((t,i)=>'<button data-v="'+i+'"'+(Math.round(v)===i?' class="on"':'')+'>'+t+'</button>').join('')+'</div></div>';
      else h+='<div class="rg"><div class="k'+(ch?' ch':'')+'"><b>'+I.n+'</b><i id="'+id+'v">'+fmt(v)+'</i></div><input type="range" id="'+id+'" min="'+I.min+'" max="'+I.max+'" step="'+I.st+'" value="'+v+'"></div>'}});
  const n=zahl();
  h+='<div class="knoepfe"><button id="kZur">Zurücksetzen (dieses Stück)</button><button id="kNach">Auf Nachbarmonate übertragen</button><button id="kKop">Werte kopieren'+(n?' ('+n+')':'')+'</button></div>';
  h+='<div id="stand">'+(n?n+' Werte geändert (bleiben auf diesem Gerät)':'keine Änderungen')+(n?' · <u id="kAlle">alle löschen</u>':'')+'</div>';
  box.innerHTML=h;
  // Ereignisse
  const df=$g('dFell');if(df)df.onclick=e=>{const b=e.target.closest('button');if(!b)return;damFell=b.dataset.f;bauen(SEL,false)};
  box.querySelectorAll('[data-eb]').forEach(s=>s.onclick=e=>{const b=e.target.closest('button');if(!b)return;nurArt[s.dataset.eb]=b.dataset.v==='1';localStorage.setItem('tl-atlas-ebene',JSON.stringify(nurArt));regler()});
  G.forEach((g,gi)=>{for(const p of g.ps){const el=$g('r'+gi+'_'+p),I=JZW.INFO[p],mo=g.idx||MO;if(!el)continue;
    const setz=v=>{JZW.setzen(g.keys,p,mo,v);for(const K of g.mit||[])JZW.setzen(K,p,mo,JSON.parse(JSON.stringify(v)));speichern();anwenden();const k=el.closest('.rg').querySelector('.k');k.classList.toggle('ch',JSON.stringify(JZW.wert(g.keys,p,mo))!==JSON.stringify(D_WERT(g.keys,p,mo)));
      const vv=$g('r'+gi+'_'+p+'v');if(vv)vv.textContent=fmt(v);stand()};
    if(I.farbe)el.oninput=()=>setz(unhex(el.value));
    else if(I.w)el.onclick=e=>{const b=e.target.closest('button');if(!b)return;setz(+b.dataset.v);regler();hinweis()};
    else el.oninput=()=>setz(r3(+el.value))}});
  $g('kZur').onclick=()=>{const K=new Set();for(const g of G){K.add(g.keys[0]);for(const x of g.mit||[])K.add(x[0])}if(SEL.kk){K.add('f:'+SEL.kk);K.add('f:'+JZW.WILD[SEL.kk])}JZW.zuruecksetzen([...K]);speichern();anwenden();regler();toast('Zurückgesetzt')};
  $g('kNach').onclick=()=>{let n=0;for(const g of G){if(g.idx!=null)continue;for(const p of g.ps){const v=JZW.wert(g.keys,p,MO);for(const m of [MO===1?12:MO-1,MO===12?1:MO+1]){JZW.setzen(g.keys,p,m,JSON.parse(JSON.stringify(v)));n++}}}
    speichern();anwenden();regler();toast('Werte von '+JZW.MON[MO-1]+' auf '+MON3[(MO+10)%12]+' und '+MON3[MO%12]+' übertragen')};
  $g('kKop').onclick=kopieren;const ka=$g('kAlle');if(ka)ka.onclick=alleLoeschen}
const fmt=v=>typeof v==='number'?(Math.round(v*100)/100).toLocaleString('de-DE'):String(v);
const zahl=()=>{let n=0;const o=JZW.aenderungen();for(const e of Object.values(o))for(const m of Object.values(e))n+=Object.keys(m).length;return n};
function stand(){const n=zahl(),s=$g('stand'),k=$g('kKop');if(k)k.textContent='Werte kopieren'+(n?' ('+n+')':'');
  if(s){s.innerHTML=(n?n+' Werte geändert (bleiben auf diesem Gerät) · <u id="kAlle">alle löschen</u>':'keine Änderungen');const ka=$g('kAlle');if(ka)ka.onclick=alleLoeschen}}
function alleLoeschen(){const ka=$g('kAlle');if(!ka.dataset.c){ka.dataset.c=1;ka.textContent='wirklich alle löschen? nochmal tippen';return}JZW.zuruecksetzen();speichern();anwenden();regler();toast('Alle Änderungen gelöscht')}

// ---------- Speichern / Kopieren ----------
function speichern(){try{const a=JZW.aenderungen();if(Object.keys(a).length)localStorage.setItem(SPEICHER,JSON.stringify({a,erbt:JZW.ERBT}));else localStorage.removeItem(SPEICHER)}catch(e){}}
function laden(){try{const s=JSON.parse(localStorage.getItem(SPEICHER)||'null');if(s&&s.a)JZW.einspielen(s.a,s.erbt)}catch(e){console.warn('Atlas: gespeicherte Werte',e)}}
function kopierText(){const a=JZW.aenderungen(),erbt={};for(const k of Object.keys(a))if(JZW.ERBT[k])erbt[k]=JZW.ERBT[k];
  const o=Object.assign({jzw:1},a);if(Object.keys(erbt).length)o.erbt=erbt;return JSON.stringify(o)}
function kopieren(){const t=kopierText();$g('kopieT').value=t;$g('kopie').classList.add('on');
  try{navigator.clipboard.writeText(t).then(()=>toast('In der Zwischenablage'),()=>{})}catch(e){}}
$g('kopieK').onclick=()=>{const ta=$g('kopieT');ta.focus();ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}
  try{navigator.clipboard.writeText(ta.value).then(()=>toast('Kopiert'),()=>{if(!ok)toast('Bitte markieren und kopieren')})}catch(e){toast(ok?'Kopiert':'Bitte markieren und kopieren')}};
$g('kopieX').onclick=()=>$g('kopie').classList.remove('on');

// ---------- Liste (links) ----------
function liste(){const s=$g('side');s.innerHTML=KAT.map(G=>'<h3>'+G.g+'</h3>'+G.L.map(E=>'<button data-id="'+E.id+'">'+E.n+'</button>').join('')).join('');
  s.onclick=e=>{const b=e.target.closest('button');if(!b)return;const E=finde(b.dataset.id);if(E){spielStop();bauen(E,true);if(innerHeight<=520){document.body.classList.remove('links');neu()}}}}
const finde=id=>{for(const G of KAT)for(const E of G.L)if(E.id===id)return E;return null};
function markieren(){$g('side').querySelectorAll('button').forEach(b=>b.classList.toggle('on',SEL&&b.dataset.id===SEL.id))}
function adresse(){if(!SEL)return;const u=new URLSearchParams();u.set('art',SEL.id);u.set('monat',MO);if(grund==='wald')u.set('grund','wald');if(SEL.kk&&DAMSPIEL.istDam(SEL.kk)&&damFell!=='normal')u.set('fell',damFell);
  history.replaceState(null,'','?'+u.toString())}

// ---------- Kopfleiste ----------
{const mb=$g('monate');MON3.forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{spielStop();monat(i+1)};mb.appendChild(b)})}
$g('bZur').onclick=()=>{spielStop();monat(MO-1)};$g('bVor').onclick=()=>{spielStop();monat(MO+1)};
let spielT=0;function spielStop(){if(spielT){clearInterval(spielT);spielT=0;$g('bSpiel').classList.remove('on');$g('bSpiel').textContent='▷ Jahr abspielen'}}
$g('bSpiel').onclick=()=>{if(spielT){spielStop();return}$g('bSpiel').classList.add('on');$g('bSpiel').textContent='❚❚ Anhalten';let n=0;monat(MO+1);
  spielT=setInterval(()=>{if(++n>=12){spielStop();return}monat(MO+1)},1000)};
$g('bGrund').onclick=()=>{grund=grund==='wald'?'grau':'wald';grundZeigen();adresse()};
$g('bKopf').onclick=()=>{if(!A)return;cv.nah=!cv.nah;$g('bKopf').classList.toggle('on',cv.nah);
  if(cv.nah){A.g.updateMatrixWorld(true);const h=A.glb.head.getWorldPosition(new THREE.Vector3());cv.tgt.copy(h);cv.tgt.y+=.12*A.s;cv.dist=RAD*.55;cv.pitch=.18;cv.yaw=.95}
  else bauen(SEL,true);neu()};
$g('bLinks').onclick=()=>{document.body.classList.toggle('links');document.body.classList.remove('rechts');neu()};
$g('bRechts').onclick=()=>{document.body.classList.toggle('rechts');document.body.classList.remove('links');neu()};

// ---------- Zeichnen (nur wenn sich etwas geändert hat) ----------
// Die Ansicht zielt auf die freie Mitte zwischen Liste und Reglern (Bild verschoben, nicht beschnitten)
function versatz(){const W=innerWidth,H=innerHeight,L=$g('side').offsetParent?$g('side').getBoundingClientRect().right:0,
  R=$g('regler').offsetParent?W-$g('regler').getBoundingClientRect().left:0,T=$g('top').getBoundingClientRect().bottom;
  return {x:(L-R)/2,y:T/2}}
function zeichne(){const W=innerWidth,H=innerHeight;renderer.setViewport(0,0,W,H);renderer.setScissorTest(false);renderer.setClearColor(0x5c5a57);renderer.clear();
  const v=versatz();kamera(cam,W/H);cam.setViewOffset(W,H,-v.x,-v.y,W,H);renderer.render(scene,cam);cam.clearViewOffset()}
function frame(){requestAnimationFrame(frame);if(!dirty)return;dirty=false;zeichne()}
addEventListener('resize',()=>{resize();neu()});

// ---------- 12 Monate: einmal je Monat zeichnen, als Bild zeigen ----------
async function raster(){spielStop();if(!SEL)return;$g('rasterT').textContent='Bilder werden gezeichnet…';
  await ruhe();const m0=MO,cols=innerWidth/innerHeight>1.2?4:3,rows=12/cols,pr=renderer.getPixelRatio();
  const maxW=innerWidth-24,maxH=innerHeight-70,tw=Math.floor(Math.min(maxW/cols,maxH/rows*1.25)),th=Math.floor(tw/1.25);
  const cvs=$g('rasterC'),x=cvs.getContext('2d');cvs.width=tw*cols*pr;cvs.height=th*rows*pr;cvs.style.width=tw*cols+'px';cvs.style.height=th*rows+'px';
  const W=innerWidth,H=innerHeight;
  for(let i=0;i<12;i++){monat(i+1);dirty=false;
    renderer.setViewport(0,0,tw,th);renderer.setScissor(0,0,tw,th);renderer.setScissorTest(true);renderer.setClearColor(0x5c5a57);renderer.clear();
    const d0=cv.dist;cv.dist*=cv.nah?1:.8;kamera(cam,tw/th);cv.dist=d0;renderer.render(scene,cam);renderer.setScissorTest(false);
    const cx=(i%cols)*tw*pr,cy=Math.floor(i/cols)*th*pr;
    x.drawImage(renderer.domElement,0,renderer.domElement.height-th*pr,tw*pr,th*pr,cx,cy,tw*pr,th*pr);
    x.fillStyle='rgba(20,16,13,.66)';x.fillRect(cx+6*pr,cy+6*pr,96*pr,24*pr);x.fillStyle='#fff6ea';x.font=(600*1)+' '+16*pr+'px "Barlow Condensed",system-ui,sans-serif';x.fillText(JZW.MON[i],cx+12*pr,cy+23*pr);
    x.strokeStyle='rgba(255,236,210,.25)';x.lineWidth=pr;x.strokeRect(cx+.5,cy+.5,tw*pr-1,th*pr-1)}
  monat(m0);
  $g('rasterT').textContent=(SEL.kk?stueckName(SEL):SEL.n)+' · 12 Monate'+(cv.nah?' · Kopf nah':'');$g('raster').classList.add('on');
  cvs.onclick=e=>{const r=cvs.getBoundingClientRect(),c=Math.floor((e.clientX-r.left)/r.width*cols),rw=Math.floor((e.clientY-r.top)/r.height*rows),i=rw*cols+c;
    $g('raster').classList.remove('on');if(i>=0&&i<12)monat(i+1)};neu()}
$g('bRaster').onclick=raster;$g('rasterX').onclick=()=>$g('raster').classList.remove('on');

// ---------- Start ----------
(async()=>{
  laden();
  const ok=await loadGLBAssets(t=>{$g('load').textContent=t});
  if(!ok){$g('load').textContent='Die Modelle konnten nicht geladen werden.';return}
  $g('load').textContent='Geweihe und Schaufeln werden geladen…';
  await Promise.all([DAMSPIEL.laden(),new Promise(res=>{if(HT.ready)res();else HT.onReady.push(res)})]);
  katalogWild();katalogPflanzen();liste();
  [...$g('monate').children].forEach((b,i)=>b.classList.toggle('on',i+1===MO));
  grundZeigen();
  const E=finde(Q.get('art')||'')||finde('hirsch-4');bauen(E,true);monat(MO);
  $g('load').style.display='none';resize();frame();
  ATLAS.bereit=true})();
return {get SEL(){return SEL},get A(){return A},get MO(){return MO},cv,KAT,finde,bauen:(id,k)=>bauen(finde(id),k!==false),monat,raster,kopierText,regler,get dirty(){return dirty},neu,
  zeichneJetzt(){zeichne()},bereit:false};
})();
