'use strict';
// ===================== Testseite Aufbrechen (test/aufbrechen/) – nicht Teil des Spiels =====================
const SEITE=(()=>{
const V=(x,y,z)=>new THREE.Vector3(x,y,z),GR=Math.PI/180,$q=s=>document.querySelector(s),kl=(x,a,b)=>Math.max(a,Math.min(b,x));
const ARTEN=[['rehbock','Rehbock'],['ricke','Ricke'],['kitz','Kitz'],['hirsch','Rothirsch'],['alttier','Alttier'],['kalb','Kalb'],['damhirsch','Damhirsch'],['damtier','Damtier'],['keiler','Keiler'],['bache','Bache'],['frischling','Frischling']];
const NAME={herz:'Herz',lunge:'Lunge',drossel:'Drossel mit Schlund',zwerch:'Zwerchfell',leber:'Leber',niere:'Nieren mit Fett',milz:'Milz',magen:'Pansen',gescheide:'Gescheide',gehirn:'Gehirn',schaedel:'Schädel',hals:'Halswirbel',brustw:'Brustwirbel',lende:'Lendenwirbel',rippen:'Rippen',brustbein:'Brustbein',schulter:'Schulterblätter',vlauf:'Vorderläufe',becken:'Becken',keule:'Hinterläufe'};
const TEILE=['alles','organe','knochen','magen','gescheide','milz','leber','niere','zwerch','herz','lunge','drossel','gehirn','schaedel','hals','brustw','lende','rippen','brustbein','schulter','vlauf','becken','keule'];
const ZU=k=>k==='lungeL'||k==='lungeR'?'lunge':k==='nierenfett'?'niere':k;
const S=new THREE.Scene(),K=new THREE.PerspectiveCamera(38,1,.03,120),Z={teil:'ab',art:'rehbock',ablauf:'A',abend:false,grad:0,nr:0,st:'alles',sicht:'neu',haut:true};
let tier=null,neu=true,fertig=false,vor=null,ansicht=null,fertigT=null;
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.autoClear=true;renderer.outputEncoding=THREE.LinearEncoding;
// ---------- Licht, Wiese ----------
const him=new THREE.HemisphereLight(0xffffff,0x6d6a55,.72),so=new THREE.DirectionalLight(0xfff1dc,.72);so.castShadow=true;so.shadow.mapSize.set(2048,2048);so.shadow.bias=-.0004;so.shadow.normalBias=.012;Object.assign(so.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:1,far:24});S.add(him,so,so.target);
const halmM=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}),wiese=new THREE.Group();S.add(wiese);const HG={tag:new THREE.Color(0xaebbc0),abend:new THREE.Color(0x4a5468),teile:new THREE.Color(0x868e87)};
function wieseBauen(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),r=HALTUNG.zufall('wiese');x.fillStyle='#66703a';x.fillRect(0,0,512,512);
  for(let i=0;i<30000;i++){const h=62+r()*34,l=17+r()*25,s=22+r()*24;x.strokeStyle=`hsla(${h},${s}%,${l}%,.34)`;x.lineWidth=.7+r()*1.3;const a=r()*512,b=r()*512,w=r()*6.3,n=5+r()*15;for(const [dx,dy] of [[0,0],[512,0],[0,512],[-512,0],[0,-512]]){x.beginPath();x.moveTo(a+dx,b+dy);x.lineTo(a+dx+Math.cos(w)*n,b+dy+Math.sin(w)*n);x.stroke()}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(16,16);t.anisotropy=8;const b=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshStandardMaterial({map:t,color:0xe2dcc6,roughness:1}));t.repeat.set(37,37);b.rotation.x=-Math.PI/2;b.receiveShadow=true;wiese.add(b);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.004,0,0,.004,0,0,.006,1,.25],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3));
  const N=9000,m=new THREE.InstancedMesh(g,halmM,N),o=new THREE.Object3D(),f=new THREE.Color();
  for(let i=0;i<N;i++){const d=Math.sqrt(r())*8,w=r()*6.283;o.position.set(Math.cos(w)*d,0,Math.sin(w)*d);o.rotation.set((r()-.5)*.8,r()*6.283,0);o.scale.set(1+r(),(.015+r()*.022)*(d>2.2?2.1:1),.05);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,f.setHSL(.19+r()*.06,.24+r()*.16,.24+r()*.17))}wiese.add(m)}
const boden=(x,z)=>x*Math.tan(Z.grad*GR);
function licht(){const t=Z.teil==='teile',a=Z.abend&&!t;S.background=t?HG.teile:a?HG.abend:HG.tag;him.color.set(a?0x9fb0d8:0xffffff);him.groundColor.set(a?0x2c2a2a:0x6d6a55);him.intensity=a?.85:.72;so.color.set(a?0xffa562:0xfff1dc);so.intensity=a?.62:.72;so.position.set(...(a?[5.5,2.6,3.5]:[2.4,7,3.2]));AUFBRUCH.hell(a?.70:1);wiese.visible=!t;halmM.color.set(a?0x7a7484:0xffffff);neu=true}
// ---------- Stück ----------
function mach(art,nr){const z=HALTUNG.zufall('t'+nr),mr=Math.random;HT.sofort=true;if(art==='hirsch'||art==='damhirsch')HT.next={st:3+Math.floor(z()*3),seed:1+Math.floor(z()*9999),kg:.3+z()*.6,alt:0,aw:1};if(art==='rehbock')RSC.next={seed:1+Math.floor(z()*9999),jahre:4+Math.floor(z()*3),staerke:.5+z()*.4};
  let a;Math.random=z;try{a=makeGLBAnimal(art)}finally{Math.random=mr;HT.next=RSC.next=null;HT.sofort=false}a.g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false}});return a}
function weg(){AUFBRUCH.abbrechen();if(vor){S.remove(vor.gruppe);vor=null}if(tier){S.remove(tier.g);if(tier.aufbruchHaufen)S.remove(tier.aufbruchHaufen)}tier=null;if(ansicht){S.remove(ansicht);ansicht=null}melden('')}
function liegend(){const n=Z.art+'-'+Z.nr;tier=mach(Z.art,n);S.add(tier.g);HALTUNG.liegen(tier,n,boden,{lage:0,ry:.35,ort:{x:0,z:0}});
  // Kamera steht auf der Bauchseite
  const q=V(0,-1,0).applyQuaternion(tier.g.quaternion);O.w=Math.atan2(q.x,q.z)+.35}
function zeigen(){if(!fertig)return;weg();wiese.rotation.z=Z.grad*GR;licht();if(Z.teil==='ab'){liegend();kamera()}else{ansichtBauen();kameraT()}leiste();neu=true}
const ABL={A:'tippen',B:'allein',C:'finger'};
function los(){if(!fertig)return;if(!tier||tier.aufgebrochen||vor||AUFBRUCH.laeuft){weg();liegend();kamera()}fertigT=null;blick();AUFBRUCH.start(tier,{ablauf:ABL[Z.ablauf],kamera:K,szene:S,boden,dom:$q('#game'),fertig:(a,gut)=>{SEITE.ende=gut;leiste();neu=true}});SEITE.ende=null;leiste()}
let mT=0;function melden(t){const s=$q('#schritt');s.style.display=t?'flex':'none';if(t){s.querySelector('b').textContent=t;s.querySelector('span').textContent='Vorher (jetzt im Spiel)'}mT=t?1.6:0}
function vorher(){weg();liegend();kamera();blick();vor=VORHER.start(tier,S,boden,{x:K.position.x,z:K.position.z},melden);vor.an=true;melden('Aufbrechen …');leiste();neu=true}
// ---------- Reiter „Organe und Knochen“ ----------
const geist=new THREE.MeshStandardMaterial({color:0xb9a58c,roughness:1,transparent:true,opacity:.17,depthWrite:false,side:THREE.FrontSide});geist.skinning=true;
const ALTM={};const altMat=(k,ueber)=>{const n=k+(ueber?'u':'');if(ALTM[n])return ALTM[n];const m=ANA.MAT[k].clone();if(ueber){m.color.set(0x3f8cff);m.wireframe=true;m.transparent=true;m.opacity=.4;m.depthWrite=false}return ALTM[n]=m};
function gruppeVon(st,sicht){const T=AUFBRUCH._.bauen(Z.art),g=new THREE.Group(),org=new Set(T.organe.map(e=>e.key)),ok=k=>st==='alles'||(st==='organe'?org.has(k)||k==='nierenfett':st==='knochen'?!org.has(k):ZU(k)===st);
  if(sicht!=='alt')for(const e of [...T.organe,...T.knochen])if(ok(e.key)){const m=new THREE.Mesh(e.koerper,e.mat);g.add(m)}
  if(sicht!=='neu')for(const e of T.alt)if(ok(e.key)){const m=new THREE.Mesh(e.g,altMat(e.key,sicht==='beide'));m.renderOrder=3;g.add(m)}
  return g}
function ansichtBauen(){const T=AUFBRUCH._.bauen(Z.art),G=new THREE.Group();const gross=['alles','organe','knochen'].includes(Z.st);
  if(gross&&Z.haut){const h=mach(Z.art,'geist'),H=HALTUNG._.geruest(h);HALTUNG._.grund(H);h.g.position.set(0,0,0);h.g.quaternion.identity();h.g.scale.setScalar(1);const L=[];h.g.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh)L.push(o)});for(const o of L)o.visible=false;H.haut.material=geist;H.haut.castShadow=false;H.haut.renderOrder=5;G.add(h.g)}
  if(Z.sicht==='neben'){const a=gruppeVon(Z.st,'alt'),b=gruppeVon(Z.st,'neu'),bx=new THREE.Box3().setFromObject(b),br=bx.getSize(V(0,0,0)),d=Math.max(br.z,br.x)*.62+.02;a.position.z=d;b.position.z=-d;if(G.children[0]){const h=G.children[0];h.position.z=-d}G.add(a,b)}else G.add(gruppeVon(Z.st,Z.sicht));
  ansicht=G;S.add(G);const T2=T;SEITE.dreiecke=T2.dreiecke}
function kameraT(){const b=new THREE.Box3();ansicht.updateMatrixWorld(true);ansicht.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.visible)b.expandByObject(o)});const s=b.getBoundingSphere(new THREE.Sphere()),sz=b.getSize(V(0,0,0));O.z.copy(s.center);const as=innerWidth/innerHeight,t=Math.tan(19*GR);O.d=Math.max(sz.y*.62/t,Math.max(sz.z,sz.x)*.56/(t*as))+sz.x*.5;O.d=kl(O.d*1.12,.08,16);O.w=Math.PI*.5;O.h=.12;O.min=Math.max(.05,s.radius*.7);neu=true}
// ---------- Kamera: ein Finger/Maus dreht, zwei Finger/Rad zoomen und schieben ----------
const O={w:.5,h:.42,d:4,z:V(0,.2,0),min:.5};
function kamera(){const m=HALTUNG.masse(Z.art);O.h=.50;{const v=Math.max(m.liegen.lang,m.liegen.breit)*.16;O.z.set(Math.sin(O.w)*v,m.liegen.hoch*.2,Math.cos(O.w)*v);O.z.y+=boden(O.z.x)}O.d=Math.max(m.liegen.lang,m.liegen.breit)*1.42+.4;O.min=.5;neu=true}
function blick(){const c=Math.cos(O.h);K.fov=38;K.position.set(O.z.x+Math.sin(O.w)*c*O.d,O.z.y+Math.sin(O.h)*O.d,O.z.z+Math.cos(O.w)*c*O.d);if(Z.teil==='ab'&&K.position.y<boden(K.position.x)+.06)K.position.y=boden(K.position.x)+.06;K.near=Z.teil==='ab'?.03:Math.max(.005,O.d*.02);K.aspect=innerWidth/innerHeight;K.updateProjectionMatrix();K.lookAt(O.z);K.updateMatrixWorld()}
const F=new Map();let ab=0,mi=null;const cv=$q('#game');
cv.addEventListener('pointerdown',e=>{if(AUFBRUCH.laeuft)return;try{cv.setPointerCapture(e.pointerId)}catch(_){ }F.set(e.pointerId,[e.clientX,e.clientY]);ab=0});
cv.addEventListener('pointermove',e=>{const f=F.get(e.pointerId);if(!f||AUFBRUCH.laeuft)return;const dx=e.clientX-f[0],dy=e.clientY-f[1];f[0]=e.clientX;f[1]=e.clientY;
  if(F.size===1&&!(e.buttons&2)){O.w-=dx*.0075;O.h=kl(O.h+dy*.006,Z.teil==='ab'?.02:-1.5,1.5)}else if(F.size===1)schieb(dx,dy);
  else{const [p,q]=[...F.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]),m=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(ab){O.d=kl(O.d*ab/d,O.min,16);schieb(m[0]-mi[0],m[1]-mi[1])}ab=d;mi=m}neu=true});
const schieb=(dx,dy)=>{const s=O.d*.0011,r=V(1,0,0).applyQuaternion(K.quaternion),u=V(0,1,0).applyQuaternion(K.quaternion);O.z.addScaledVector(r,-dx*s).addScaledVector(u,dy*s)};
for(const n of ['pointerup','pointercancel'])addEventListener(n,e=>{F.delete(e.pointerId);ab=0});
cv.addEventListener('wheel',e=>{e.preventDefault();if(AUFBRUCH.laeuft)return;O.d=kl(O.d*Math.exp(e.deltaY*.0012),O.min,16);neu=true},{passive:false});cv.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());
// ---------- Knöpfe ----------
const knopf=(t,f,an,k)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;b.className=(an?'an ':'')+(k||'');return b};
const wahl=(L,w,f,l)=>{const s=document.createElement('select');s.setAttribute('aria-label',l);for(const [k,t] of L){const o=document.createElement('option');o.value=k;o.textContent=t;s.append(o)}s.value=w;s.onchange=e=>f(e.target.value);return s};
function leiste(){document.querySelectorAll('[data-t]').forEach(b=>b.className=b.dataset.t===Z.teil?'an':'');const u=$q('#unten'),o=$q('#ol'),lauft=AUFBRUCH.laeuft;u.textContent='';o.textContent='';u.style.display=lauft?'none':'flex';$q('#oben').style.display=lauft?'none':'flex';if(lauft)return;const kurz=innerWidth<1000;
  if(Z.teil==='ab'){for(const [k,t] of [['A','A Antippen'],['B','B Von allein'],['C','C Mit dem Finger']])o.append(knopf(kurz?t.replace('Mit dem ',''):t,()=>{Z.ablauf=k;leiste()},Z.ablauf===k));
    const h=document.createElement('label');h.id='hang';h.className='g';h.innerHTML='Hang<input type="range" min="0" max="20" step="1"><output></output>';const i=h.querySelector('input'),ou=h.querySelector('output');i.value=Z.grad;ou.textContent=Z.grad+'°';i.oninput=()=>{Z.grad=+i.value;ou.textContent=Z.grad+'°';planen()};
    u.append(knopf(Z.abend?'Abend':'Tag',()=>{Z.abend=!Z.abend;licht();leiste()},Z.abend),h,knopf('Anderes Stück',()=>{Z.nr++;zeigen()}),knopf('Vorher',vorher,!!vor,'weit'),knopf(tier&&(tier.aufgebrochen||vor)?'Nochmal':'Aufbrechen',los,true))}
  else{const L=TEILE.map(k=>[k,k==='alles'?'Alles im Stück':k==='organe'?'Alle Organe':k==='knochen'?'Alle Knochen':k==='magen'&&/keiler|bache|frischling/.test(Z.art)?'Magen':NAME[k]]),set=k=>{Z.st=k;zeigen()},n=d=>set(TEILE[(TEILE.indexOf(Z.st)+d+TEILE.length)%TEILE.length]);
    u.append(knopf('◀',()=>n(-1)),wahl(L,Z.st,set,'Teil'),knopf('▶',()=>n(1)));for(const [k,t] of [['neu','Neu'],['alt','Alt'],['neben','Alt neben neu'],['beide','Übereinander']])u.append(knopf(t,()=>{Z.sicht=k;zeigen()},Z.sicht===k,k==='neu'?'weit':''));if(['alles','organe','knochen'].includes(Z.st))u.append(knopf('Haut',()=>{Z.haut=!Z.haut;zeigen()},Z.haut))}}
let plan=0;function planen(){if(plan)return;plan=requestAnimationFrame(()=>{plan=0;const u=$q('#unten').innerHTML;weg();wiese.rotation.z=Z.grad*GR;liegend();neu=true})}
for(const [k,t] of ARTEN){const o=document.createElement('option');o.value=k;o.textContent=t;$q('#art').append(o)}$q('#art').value=Z.art;$q('#art').onchange=e=>{Z.art=e.target.value;warten(zeigen)};
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{Z.teil=b.dataset.t;warten(zeigen)});
// erster Aufbau einer Wildart dauert etwas: kurz „wird geladen“ zeigen
function warten(f){if(AUFBRUCH._.FERTIG.has(Z.art)){f();return}$q('#lade').style.display='block';setTimeout(()=>{AUFBRUCH.vorbauen(Z.art);$q('#lade').style.display='none';f()},40)}
// ---------- Schleife: gezeichnet wird nur, wenn sich etwas ändert ----------
let last=0;function bild(dt){const l=AUFBRUCH.laeuft;if(l){const t0=performance.now();AUFBRUCH.tick(dt);SEITE.ms=performance.now()-t0;neu=true;if(!AUFBRUCH.laeuft)leiste()}
  if(vor&&vor.an){vor.an=vor(dt);neu=true;if(!vor.an)leiste()}if(mT>0&&(mT-=dt)<=0)melden('');if(!neu)return;neu=false;SEITE.bilder++;if(!AUFBRUCH.laeuft)blick();else{const A=innerWidth/innerHeight;if(K.aspect!==A){K.aspect=A;K.updateProjectionMatrix()}}renderer.clear();renderer.render(S,K)}
function lauf(t){if(!SEITE.halt)requestAnimationFrame(lauf);const dt=Math.min(.05,(t-last)/1000||0);last=t;if(fertig)bild(dt)}
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);leiste();neu=true});
(async()=>{try{MP=MAPS.mittel;heightAt=()=>0;GLBA.useIn=()=>true;wieseBauen();await loadGLBAssets(null,{noPlants:1});HT.load();for(let i=0;i<300&&!(HT.ready&&RWS.ready&&RSC.ready&&DSS.ready);i++)await new Promise(r=>setTimeout(r,100));
    renderer.shadowMap.enabled=true;renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);renderer.setSize(innerWidth,innerHeight);await AUFBRUCH.vorbauen(Z.art);fertig=true;$q('#lade').style.display='none';$q('#lade').textContent='Einen Moment …';zeigen();requestAnimationFrame(lauf);SEITE.bereit=true}
  catch(e){console.error(e);$q('#lade').textContent='Laden hat nicht geklappt. Bitte die Seite neu laden.'}})();
return {Z,S,K,O,mach,zeigen,los,vorher,weg,bild,leiste,licht,boden,ARTEN,bilder:0,ms:0,halt:false,weiter(){this.halt=false;requestAnimationFrame(lauf)},get tier(){return tier},neu(){neu=true}}})();
