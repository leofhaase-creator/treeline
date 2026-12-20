'use strict';
// ===================== Auswertung: Knopf „Haupt ansehen“ (orange, unten rechts neben „Zurück“) =====================
// Kamera fährt in sanftem Flug nah an Kopf und Geweih/Gehörn/Gewaff des erlegten Stücks (Kopfknochen aus dem Tiermodell, Größe aus dem Kopf samt Geweih).
// Danach wie immer: mit einem Finger drehen, mit zwei Fingern (oder Mausrad) zoomen. Wer die Ansicht anfasst, beendet den Flug.
// Hängt sich nur an review.js (revObj, orb, updateReview, buildReview). Einziger neuer globaler Name: HAUPT.
const HAUPT=(()=>{
let fly=null;
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function ziel(){const r=typeof RL==='function'?RL()[revI]:null;if(!r||!revObj)return null;const a=r.animal,g=r.g;g.updateMatrixWorld(true);
  let c=null,rad=0;
  // Der Kopf wird am Abbild g gesucht (das Stück selbst ist nach dem Schuss meist weitergelaufen); gleiche Knochennamen durch das Klonen
  const hn=a&&a.glb&&a.glb.head,hd=hn&&hn.name?g.getObjectByName(hn.name):null;
  if(hd){const box=new THREE.Box3().setFromObject(hd);if(!box.isEmpty()){c=box.getCenter(V3(0,0,0));rad=box.getSize(V3(0,0,0)).length()/2}
    // Kopfknochen allein: Mitte des Kopfs (Geweih soll nicht die Mitte nach oben ziehen)
    const hp=hd.getWorldPosition(V3(0,0,0));if(!c)c=hp;else c.lerp(hp,.35)}
  if(!c){const f=r.path.f,H=f.yT-f.yB;c=g.localToWorld(V3(0,f.yB+.82*H,f.zf));rad=H*g.scale.x*.45}
  const s=(a&&a.s)||1;rad=clamp(rad,.22*s,2.2*s);
  const ry=g.rotation.y;                         // Blickrichtung des Stücks: lokal +z
  return {c,dist:clamp(rad*2.0,.5,6),yaw:ry+.62,pitch:.14,rad}}
function los(){const z=ziel();if(!z)return false;fly={yaw:z.yaw,pitch:z.pitch,dist:z.dist,c:z.c};return true}
function stop(){fly=null}
const ang=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
{const _u=updateReview;updateReview=function(dt){
  if(fly&&revObj){const k=1-Math.exp(-4.5*Math.min(dt||.016,.1));orb.yaw+=ang(orb.yaw,fly.yaw)*k;orb.pitch+=(fly.pitch-orb.pitch)*k;orb.dist+=(fly.dist-orb.dist)*k;orb.c.lerp(fly.c,k);
    if(Math.abs(ang(orb.yaw,fly.yaw))<.01&&Math.abs(orb.dist-fly.dist)<.01&&orb.c.distanceTo(fly.c)<.005)fly=null}
  return _u.apply(this,arguments)}}
{const _b=buildReview;buildReview=function(){stop();return _b.apply(this,arguments)}}
function knopf(){const act=document.getElementById('revAct'),zu=document.getElementById('revClose');if(!act||!zu||document.getElementById('revHaupt'))return;
  // Unten rechts direkt vor „Zurück“ (nicht in #revActX: das wird bei jedem Aufbau der Auswertung geleert). Orange wie „Trophäe präparieren lassen“.
  const st=document.createElement('style');st.textContent='#revBot #revHaupt{display:inline-block;min-height:44px;padding:0 20px;font:600 18px "Barlow Condensed",sans-serif;color:var(--ink);background:#5a3a1c;border-color:#e0a060;box-shadow:0 0 0 1px rgba(224,160,96,.25),0 4px 14px rgba(0,0,0,.35)}#revBot #revHaupt:active{background:#7a4f26}';document.head.appendChild(st);
  const b=document.createElement('button');b.className='panel';b.id='revHaupt';b.textContent='Haupt ansehen';
  act.insertBefore(b,zu);
  b.addEventListener('click',e=>{e.stopPropagation();const ok=los();if(!ok&&typeof msg==='function')msg('Kein Kopf zu sehen',1.8)});
  for(const id of ['revDrag','revVIn','revVOut','revVTop'])(e=>{if(e)e.addEventListener('pointerdown',stop)})(document.getElementById(id))}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',knopf);else setTimeout(knopf,0);
return {los,stop,ziel,get fliegt(){return !!fly}};
})();
