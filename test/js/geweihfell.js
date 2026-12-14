'use strict';
// ===================== Geweih und Fell nach Monat (Jahreszeiten 12/2026) =====================
// Geweih: Rothirsch Abwurf Feb–März (nur Rosenstöcke), Bast Apr–Jul (wächst sichtbar, dunkel, matt, dicker, stumpfe Enden), ab Aug gefegt.
//         Damhirsch Abwurf Apr–Mai, Bast Jun–Aug, ab Sep gefegt. Rehbock Abwurf Nov–Dez, Bast Jan–Apr, ab Mai gefegt.
// Fell:   Rotwild Sommer rotbraun, Winter graubraun · Rehwild Sommer rot, Winter grau · Damwild Winter dunkler mit schwachen Flecken,
//         Sommer heller mit deutlichen Flecken · Kitze gefleckt bis etwa September · Frischlinge gestreift bis etwa 4 Monate.
//         Nur über Farben/Shader-Werte der vorhandenen Materialien, keine neuen Texturen.
// Auswertung: ohne Geweih oder im Bast keine Trophäe zum Präparieren, Hinweis „Geweih abgeworfen“ bzw. „im Bast“.
// Neuer globaler Name: GWF.
const GWF=(()=>{
// Geweih-Zustand je Art und Monat: z = 'ab' | 'bast' | 'fegt', g = Wachstum im Bast (0–1)
const PLAN={hirsch:{ab:[2,3],bast:{4:.35,5:.6,6:.85,7:1}},damhirsch:{ab:[4,5],bast:{6:.45,7:.75,8:1}},rehbock:{ab:[11,12],bast:{1:.35,2:.6,3:.85,4:1}}};
function zustand(kk,mo){const P=PLAN[kk];mo=mo||JL.monat;if(!P)return null;if(P.ab.includes(mo))return {z:'ab',g:0};if(P.bast[mo]!=null)return {z:'bast',g:P.bast[mo]};return {z:'fegt',g:1}}
// Winterfell-Anteil je Monat (0 Sommer … 1 Winter)
const WINTER={rot:[1,1,1,1,.5,0,0,0,0,.5,1,1],reh:[1,1,1,.6,.2,0,0,0,.3,.7,1,1],dam:[1,1,1,.8,.4,0,0,0,.2,.6,1,1]};
const ROT={hirsch:1,alttier:1,kalb:1,schmaltier:1},REH={rehbock:1,ricke:1,kitz:1,schmalreh:1},DAM={damhirsch:1,damtier:1,damschmaltier:1,damkalb:1};
const VELVET=[.2,.15,.12];

// ---------- Bast-Material: per Stück, Wachstum um den Rosenboden, Verdickung entlang der Normalen ----------
function bastMat(src,U,opt){const m=src.clone();m.roughness=1;m.metalness=0;m.userData.gwU=U;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
    if(opt.grow)sh.vertexShader='uniform vec3 gwA0,gwA1;uniform float gwG,gwT;\n'+sh.vertexShader.replace('#include <begin_vertex>',['#include <begin_vertex>',
      'float gwM=(gwA0.x+gwA1.x)*.5;vec3 gwA=(transformed.x-gwM)*(gwA0.x-gwM)>0.?gwA0:gwA1;',
      'transformed=gwA+(transformed-gwA)*gwG;transformed+=objectNormal*gwT*gwG;'].join('\n'));
    sh.fragmentShader='uniform vec3 gwVel;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float L=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=gwVel*(.75+.5*L);}')};
  m.customProgramCacheKey=()=>'gwBast'+(opt.grow?1:0)+(src.vertexColors?'v':'')+(src.map?'m':'');m.needsUpdate=true;return m}

// ---------- Rothirsch (Scan-Geweih aus hirschtrophaeen.js) ----------
function hirsch(a,Z){const w=a.htW;if(!w||!a.ht)return false;const m=w.children[0];if(!m||!m.isMesh)return false;
  if(!a.gwH){const G=typeof HT!=='undefined'&&HT.GEW;if(!G)return false;const S=a.ht.S,anc=[],rings=[];
    m.children.forEach((f,s)=>{if(s>1)return;const L=G.st[S.sides[s]].loop[s];anc.push(L.c.clone().applyMatrix4(f.matrix));
      f.traverse(o=>{if(o.isMesh&&o.material===m.material)rings.push(o)});a.gwR=(a.gwR||0)+L.r.reduce((p,q)=>p+q,0)/L.r.length});
    if(anc.length<2)return false;
    const U={gwA0:{value:anc[0]},gwA1:{value:anc[1]},gwG:{value:1},gwT:{value:(a.gwR/2)*.22},gwVel:{value:new THREE.Vector3(...VELVET)}};
    a.gwH={orig:m.material,rings,U,bast:bastMat(m.material,U,{grow:true}),ringBast:bastMat(m.material,{gwVel:U.gwVel},{grow:false})}}
  const H=a.gwH,b=Z.z!=='fegt';m.material=b?H.bast:H.orig;H.U.gwG.value=Z.z==='ab'?0:Z.g;
  for(const r of H.rings){r.visible=Z.z!=='ab';r.material=b?H.ringBast:H.orig}
  m.castShadow=Z.z!=='ab';return true}
// ---------- Damhirsch (Scan-Schaufeln): Stangen wachsen vom Rosenboden aus, Bast dunkel ----------
function damhirsch(a,Z){const w=a.damAnt;if(!w)return false;let grp=null;w.traverse(o=>{if(!grp&&o.userData&&o.userData.stangen)grp=o});if(!grp)return false;
  if(!a.gwD){a.gwD=grp.userData.stangen.map(s=>({s,sc:s.g.scale.clone(),orig:s.mesh.material,bast:bastMat(s.mesh.material,{gwVel:{value:new THREE.Vector3(...VELVET)}},{grow:false})}))}
  w.visible=Z.z!=='ab';for(const d of a.gwD){d.s.g.scale.copy(d.sc).multiplyScalar(Z.z==='bast'?Math.max(.3,Z.g):1);d.s.mesh.material=Z.z==='bast'?d.bast:d.orig}return true}
// ---------- Rehbock (Gehörn aus dem Modell): Größe nach Alter/Stärke, Bast, Abwurf ----------
let ROE_BASE=null;
function roeBase(){if(ROE_BASE||!GLBA.roeAnt)return ROE_BASE;const g=GLBA.roeAnt;g.computeBoundingBox();const b=g.boundingBox,c=new THREE.Vector3();b.getCenter(c);
  // Fuß des Gehörns: Mitte unten (die längste Seite ist die Höhe)
  const s=new THREE.Vector3();b.getSize(s);const ax=s.x>s.y&&s.x>s.z?'x':s.y>s.z?'y':'z';const P=g.attributes.position;let lo=1e9,hi=-1e9;
  for(let i=0;i<P.count;i++){const v=P['get'+ax.toUpperCase()](i);lo=Math.min(lo,v);hi=Math.max(hi,v)}
  // der Fuß liegt näher am Kopf-Ursprung (Kopfknochen)
  const base=c.clone();base[ax]=Math.abs(lo)<Math.abs(hi)?lo:hi;ROE_BASE=base;return base}
function rehbock(a,Z){const hd=a.glb&&a.glb.head;if(!hd||typeof GLBA==='undefined'||!GLBA.roeAnt)return false;
  if(!a.gwRB){const am=hd.children.find(o=>o.isMesh&&o.geometry===GLBA.roeAnt);if(!am)return false;const base=roeBase();
    let k=1;if(a.wbI&&typeof WB!=='undefined'){const t=JL.abs(),y=WB.alterM(a.wbI,t)/12,s=a.wbI.s/100;k=WB.jg(a.wbI,t)<=1?.55:Math.min(1.2,(.72+.1*(y-1))*(.85+.3*s));if(y>7)k-=(y-7)*.04;k=Math.max(.5,k)}
    a.gwRB={am,base,k,orig:am.material,bast:bastMat(am.material,{gwVel:{value:new THREE.Vector3(...VELVET)}},{grow:false})}}
  const R=a.gwRB,k=R.k*(Z.z==='bast'?Math.max(.3,Z.g):1);R.am.visible=Z.z!=='ab';R.am.scale.setScalar(k);R.am.position.copy(R.base).multiplyScalar(1-k);R.am.material=Z.z==='bast'?R.bast:R.orig;return true}

// ---------- Fell ----------
function fell(a,mo){if(!a.glb)return;const t=typeof JL!=='undefined'?JL.abs():0,alter=a.wbI&&typeof WB!=='undefined'?WB.alterM(a.wbI,t):null;
  if(ROT[a.kk]){const w=WINTER.rot[mo-1],V=a.glb.V.tint;
    const mul=[1-.3*w,1-.13*w,1+.02*w];a.glb.root.traverse(o=>{if(o.isSkinnedMesh)o.material.color.setRGB(V[0]*mul[0],V[1]*mul[1],V[2]*mul[2])})}
  else if(REH[a.kk]){const w=WINTER.reh[mo-1];a.glb.root.traverse(o=>{if(!o.isSkinnedMesh)return;const U=o.material.userData.roeU;
    if(U){if(!U.gwT0)U.gwT0=U.uTint.value.clone();U.uTint.value.set(U.gwT0.x*(1-.32*w),U.gwT0.y*(1-.18*w),U.gwT0.z*(1-.04*w));
      if(a.kk==='kitz')U.uKitz.value=alter==null?(mo>=5&&mo<=9?1:0):(alter<=4?1:0)}})}
  else if(DAM[a.kk]){const w=WINTER.dam[mo-1];a.glb.root.traverse(o=>{if(!o.isSkinnedMesh)return;const U=o.material.userData.damU;if(!U)return;
    if(!U.gw0)U.gw0={b:U.dBase.value.clone(),k:U.dBack.value.clone(),l:U.dLeg.value.clone(),h:U.dHead.value.clone(),s:U.dSpotAmt.value};
    const d=1.08-.36*w;U.dBase.value.copy(U.gw0.b).multiplyScalar(d);U.dBack.value.copy(U.gw0.k).multiplyScalar(d*.97);U.dLeg.value.copy(U.gw0.l).multiplyScalar(d);U.dHead.value.copy(U.gw0.h).multiplyScalar(d);
    U.dSpotAmt.value=Math.min(1,U.gw0.s*(1.1-.75*w))})}
  else if(a.kk==='frischling'){const str=alter==null?1:Math.max(0,Math.min(1,(5-alter)/1.5));a.glb.root.traverse(o=>{if(o.isSkinnedMesh&&o.material.userData.stripeU)o.material.userData.stripeU.uStr.value=str})}}

// ---------- Anwenden (beim Erscheinen, Monatswechsel, sobald ein Geweih nachgeladen ist) ----------
function anwenden(a,mo){mo=mo||JL.monat;let ok=true;
  try{if(a.gwFell!==mo){fell(a,mo);a.gwFell=mo}}catch(e){}
  const Z=zustand(a.kk,mo);if(!Z){a.gwKey='-';return true}a.gwZ=Z.z;a.gwG=Z.g;
  const key=Z.z+Z.g;if(a.gwKey===key)return true;
  try{ok=a.kk==='hirsch'?hirsch(a,Z):a.kk==='damhirsch'?damhirsch(a,Z):rehbock(a,Z)}catch(e){console.warn('Geweih/Jahreszeit',e);ok=true}
  if(ok)a.gwKey=key;return ok}
let tT=0;
function tick(dt){if((tT-=dt)>0||typeof animals==='undefined')return;tT=.4;for(const a of animals)if(!a.removed&&(a.gwKey==null||a.gwFell!==JL.monat||(a.gwZ&&a.gwKey!==a.gwZ+a.gwG)))anwenden(a)}
// Trophäe: im Bast / abgeworfen
const KEINE={ab:'Geweih abgeworfen',bast:'im Bast'};
function keine(a){return a&&PLAN[a.kk]&&a.gwZ&&a.gwZ!=='fegt'?KEINE[a.gwZ]:null}
return {PLAN,WINTER,zustand,anwenden,tick,keine,fell};
})();

// ===================== Einbau =====================
if(typeof makeAnimal==='function'&&typeof document!=='undefined'){
{const _mk=makeAnimal;makeAnimal=function(){const a=_mk.apply(this,arguments);if(a)try{GWF.anwenden(a)}catch(e){}return a}}
{const _t=JL.tick;JL.tick=function(dt){_t.apply(this,arguments);GWF.tick(dt)}}
// Wertung/Auswertung: ohne Geweih oder im Bast keine Trophäe
if(typeof HT!=='undefined'){const _w=HT.wertung;HT.wertung=function(a){const k=GWF.keine(a);if(k)return {ok:false,why:k};return _w.apply(this,arguments)}}
{const _tr=trophy;trophy=function(a){const k=GWF.keine(a);if(k)return {name:'keine Trophäe',col:'#9a8f82',keine:k};return _tr.apply(this,arguments)}}
if(typeof revPanels==='function'){const _rp=revPanels;revPanels=function(r){const x=_rp.apply(this,arguments);
  try{const a=r&&r.animal,k=GWF.keine(a),box=document.getElementById('htBox');
    if(k&&box)box.innerHTML='<div class="htH">Trophäe</div><div class="htK">Keine Trophäe zum Präparieren – '+(k==='im Bast'?'das Geweih ist noch im Bast':'das Geweih ist abgeworfen')+'</div>';
    if(k&&!box){const t=document.getElementById('revFacts');if(t&&!t.querySelector('.gwRow'))t.insertAdjacentHTML('beforeend','<tr class="gwRow"><td>Trophäe</td><td>keine – '+k+'</td></tr>')}}catch(e){}
  return x}}
// Wildkammer: Stück behält den Zustand vom Erlegen
if(typeof wkMakeItem==='function'){const _wi=wkMakeItem;wkMakeItem=function(a){const it=_wi.apply(this,arguments);if(it&&a&&a.gwFell)it.gwMo=a.gwFell;return it}}
if(typeof wkModel==='function'){const _wm=wkModel;wkModel=function(it){const a=_wm.apply(this,arguments);if(a&&it&&it.gwMo)try{GWF.anwenden(a,it.gwMo)}catch(e){}return a}}
}
