'use strict';
// ===================== Aufbrechen im Spiel (nur Testordner, Insel und Revier) =====================
// Setzt AUFBRUCH statt der einfachen Formen aus js/wildkammer.js ein: Ablauf „von allein“ (10 Sekunden) mit „Schnell“ und „Abbrechen“.
// Fehlt etwas (Haltung, Modell, Fahrt im Fahrzeug), läuft das alte Aufbrechen. Kein neues Spielstand-Feld, kein neuer globaler Name.
if(typeof AUFBRUCH!=='undefined'&&typeof HALTUNG!=='undefined'){(()=>{
const _=AUFBRUCH._,ABLAUF='allein',MAX=4,WEIT=70;
let blick=null,letzt=0;
const st=document.createElement('style');st.textContent='body.aufbruchAn>*:not(#game):not(#aufbruchUi):not(#msg):not(#rotate){visibility:hidden!important;pointer-events:none!important}body.aufbruchAn #stBub,body.aufbruchAn #stRing,body.aufbruchAn #stZiel,body.aufbruchAn #stAns{display:none!important}';document.head.appendChild(st);
const geht=a=>!!(a&&a.glb&&a.glb.root&&a.haltung&&a.g.parent&&a.kk!=='fuchs'&&started&&!ended&&PL.onFoot&&!(typeof LODGE!=='undefined'&&LODGE.in)&&!(typeof VEHG!=='undefined'&&VEHG.driving));
// ---------- Start und Ende ----------
{const alt=wkAufbrechen;wkAufbrechen=function(a,dann){if(!a||a.aufgebrochen||WK.aufbrLauf)return;if(!geht(a))return alt.apply(this,arguments);
  if(typeof wantOptic==='function')wantOptic(null);try{pcUnlock(true)}catch(e){}
  joy.id=null;joy.x=joy.y=0;drag.id=null;$('joy').classList.remove('on');for(const k in keys)keys[k]=false;PL.moving=false;
  WK.aufbrLauf=true;WK.aufbrA=a;blick={yaw,pitch};letzt=performance.now();
  let da=false;try{da=AUFBRUCH.start(a,{kamera:cam,ablauf:ABLAUF,fertig:(x,gut)=>ende(x,gut,dann)})}catch(e){console.warn('Aufbrechen',e)}
  if(!da){WK.aufbrLauf=false;blick=null;return alt.apply(this,arguments)}
  document.body.classList.add('aufbruchAn')}}
function ende(a,gut,dann){document.body.classList.remove('aufbruchAn');WK.aufbrLauf=false;if(blick){yaw=blick.yaw;pitch=blick.pitch;blick=null}
  if(!gut){msg('Nicht aufgebrochen – das Stück liegt wie vorher',2.2);return}
  if(a.wkItem)a.wkItem.aufg=true;a.fall=1;a._hf=1;const G=a.aufbruchHaufen;if(G){if(typeof isleG!=='undefined')isleG.add(G);WK.aufbr.push(G);while(WK.aufbr.length>MAX)weg(WK.aufbr.shift())}
  msg((a.k&&a.k.name||'Stück')+' ist aufgebrochen – hält jetzt länger frisch',2.6);saveSoon('aufbrechen');if(dann)try{dann()}catch(e){console.warn('Aufbrechen:',e)}}
function weg(G){if(G.parent)G.parent.remove(G);const a=G.userData.tier;if(!a)return;if(a.aufbruchHaufen===G)a.aufbruchHaufen=null;G.traverse(o=>{if(o.isMesh)o.geometry.dispose()})}
// Nachts wird es beim Knien etwas heller (die Augen gewöhnen sich), sonst sieht man seine Hände nicht; applyDay setzt das Licht jedes Bild neu.
// ---------- Takt: nach der Kamera des Spiels, vor dem Zeichnen ----------
{const _b=updateBdc;updateBdc=function(){const r=_b.apply(this,arguments);if(!AUFBRUCH.laeuft)return r;const t=performance.now(),dt=Math.min(.05,(t-letzt)/1000);letzt=t;
  if(ended||WK.aufbrA.removed){AUFBRUCH.abbrechen();return r}
  rifle.visible=false;yaw=blick.yaw;pitch=blick.pitch;
  try{AUFBRUCH.hell(Math.max(.25,1-Math.min(1,dayT)*.8));AUFBRUCH.tick(dt);niedertreten();
    const l=_.lauf(),nah=l&&l.ein||0;if(hemi.intensity<.62)hemi.intensity+=(.62-hemi.intensity)*nah}catch(e){console.warn('Aufbrechen',e);try{AUFBRUCH.abbrechen()}catch(x){document.body.classList.remove('aufbruchAn');WK.aufbrLauf=false}}
  return r}}
// ---------- Gras an der Stelle ist niedergetreten, sonst verdeckt es Hände und Aufbruch ----------
// Greift kurz vor dem Zeichnen in die gestreuten Pflanzen ein (Insel, Revier und altes Gras gleich); Bäume und große Büsche bleiben stehen
const stellen=AUFBRUCH.tritt=[];let netze=[],netzT=-1e9,neu=false;const gesehen=new WeakMap(),hoch=new WeakMap();
function niedertreten(){const l=_.lauf();if(!l||!l.R||l.tritt)return;l.tritt=true;const R=l.R,k=R.at(0,.75),h=R.haufenMitte;stellen.push([R.mi.x,R.mi.z,R.M*.62+.25],[h.x,h.z,R.M*.5+.35],[k.x,k.z,.55+R.M*.2]);while(stellen.length>18)stellen.shift();neu=true}
function flach(){if(!stellen.length||!stellen.some(s=>Math.hypot(s[0]-cam.position.x,s[1]-cam.position.z)<45))return;const t=performance.now();
  if(neu||t-netzT>4000){netzT=t;netze=[];scene.traverse(o=>{if(o.isInstancedMesh&&Math.abs(o.matrixWorld.elements[12])+Math.abs(o.matrixWorld.elements[14])<.01)netze.push(o)})}
  for(const im of netze){const at=im.instanceMatrix;if(!im.count||!neu&&gesehen.get(im)===at.version)continue;let H=hoch.get(im.geometry);if(H==null){if(!im.geometry.boundingBox)im.geometry.computeBoundingBox();H=im.geometry.boundingBox.max.y;hoch.set(im.geometry,H)}
    const e=at.array;let da=false;for(let i=0,n=im.count*16;i<n;i+=16){const x=e[i+12],z=e[i+14];for(const s of stellen){const dx=x-s[0],dz=z-s[1];if(dx*dx+dz*dz>s[2]*s[2])continue;const sy=Math.hypot(e[i+4],e[i+5],e[i+6]),sx=Math.hypot(e[i],e[i+1],e[i+2]);if(sy*H<1.9&&sy>sx*.3){e[i+4]*=.1;e[i+5]*=.1;e[i+6]*=.1;da=true}break}}
    if(da)at.needsUpdate=true;gesehen.set(im,at.version)}neu=false}
{const _r=renderer.render;renderer.render=function(s,c){if(s===scene&&c===cam&&stellen.length)flach();return _r.apply(this,arguments)}}
// Der Jäger kniet: nicht laufen, nicht schießen, nicht umsehen
{const _u=updatePirsch;updatePirsch=function(){if(AUFBRUCH.laeuft){PL.moving=false;return}return _u.apply(this,arguments)}}
{const _f=fire;fire=function(){if(AUFBRUCH.laeuft)return;return _f.apply(this,arguments)}}
for(const n of ['pointerdown','mousedown','touchstart','click','wheel'])addEventListener(n,e=>{if(AUFBRUCH.laeuft&&!(e.target.closest&&e.target.closest('#aufbruchUi')))e.stopImmediatePropagation()},{capture:true,passive:true});
addEventListener('keydown',e=>{if(!AUFBRUCH.laeuft)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(e.key==='Escape')AUFBRUCH.abbrechen();else if(e.key==='Enter'||e.key===' ')AUFBRUCH.schnell()},true);
// ---------- Vorbauen: sobald ein Stück liegt, in kleinen Schritten nebenher ----------
const bereit=new Set();let bau=null,T=0;
function* vor(kk){HAND();yield* _.bauenG(kk);yield;_.hoehle(kk);yield;
  // Shader einmal winzig mitzeichnen, damit der erste Schnitt nicht ruckelt
  const M=[...new Set(_.bauen(kk).organe.map(e=>e.mat).concat(_.stoff('hoehle')))],g=new THREE.BoxGeometry(1e-4,1e-4,1e-4),n=g.attributes.position.count;g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3),3));for(const k of ['ruhe','ruheN'])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*3),3));
  for(const m of M){const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true;o.raycast=()=>{};o.position.set(0,-2,0).add(cam.position);scene.add(o);yield 'bild';scene.remove(o)}g.dispose()}
const HAND=()=>_.HAND.laden();
{const _u=updateAnimals;updateAnimals=function(dt){const r=_u.apply(this,arguments);
  if(!AUFBRUCH.laeuft){if(!bau){const a=animals.find(a=>a.state==='down'&&a.fall>=1&&a.haltung&&a.glb&&a.kk!=='fuchs'&&!a.aufgebrochen&&!bereit.has(a.kk));if(a){bereit.add(a.kk);bau=vor(a.kk)}}
    if(bau)try{const t=performance.now();let e;do e=bau.next();while(!e.done&&e.value!=='bild'&&performance.now()-t<3);if(e.done)bau=null}catch(e){console.warn('Aufbrechen vorbauen',e);bau=null}}
  // Haufen: weit weg nicht zeichnen; der dunkle Grund gehört unter das Stück und geht mit ihm
  if((T-=dt)<=0){T=.4;for(const G of WK.aufbr){const a=G.userData.tier;if(!a)continue;G.visible=Math.hypot(G.position.x-cam.position.x,G.position.z-cam.position.z)<WEIT;if(G.userData.grund)G.userData.grund.visible=!a.removed&&a.g.visible}}
  return r}}
// neuer Monat: alte Aufbrüche sind weg
if(typeof tdNewDay==='function'){const _n=tdNewDay;tdNewDay=function(){const r=_n.apply(this,arguments);if(typeof SPURALTER!=='undefined'&&SPURALTER.tut())return r;stellen.length=0;for(const G of WK.aufbr.splice(0))if(G.userData.tier)weg(G);else if(G.parent)G.parent.remove(G);return r}}
})()}
