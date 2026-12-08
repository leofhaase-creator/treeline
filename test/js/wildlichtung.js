'use strict';
// ===================== Mehr Wild auf den Lichtungen vor den Kanzeln =====================
// - Auf der Kanzel kommt Wild schneller: Rudel erscheinen im Wald dicht um die Lichtung (nicht weit weg) und ziehen auf die Lichtung.
// - Weit entferntes, nicht gesehenes Wild (über 320 m, gesund, nicht beschossen) verschwindet, damit Platz für neues Wild nahe der Kanzel ist.
// - Steht länger kein Wild auf/an der Lichtung, kommt das nächste Rudel sofort (spätestens nach ca. 25 s).
// - Tagsüber zieht Wild öfter auf die Lichtung als bisher; mehr Rot- und Damwild.
// Wird nach wildgruppen.js und damwild_spiel.js geladen. Einziger globaler Name: WLICHT.
const WLICHT=(()=>{
const S={leer:0,weit:320,leerMax:25,ring:[1.05,1.55]};
// mehr Rot- und Damwild auf allen Karten
if(typeof MAPS!=='undefined')for(const M of Object.values(MAPS)){if(!M||!M.weights)continue;const w=M.weights;
  if(w.hirsch!=null)w.hirsch*=1.7;if(w.alttier!=null)w.alttier*=1.9;
  w.damtier=(w.alttier!=null?w.alttier:1.2)*1.1;w.damhirsch=(w.hirsch!=null?w.hirsch:1.4)*.8}
if(typeof GROUPS!=='undefined')for(const g of GROUPS){if(g.k==='alttier')g.w*=1.8;if(g.k==='hirsch')g.w*=1.6;if(g.k==='damtier')g.w*=1.6;if(g.k==='damhirsch')g.w*=1.5}
// tagsüber öfter auf die Lichtung
if(typeof TD_WILD!=='undefined'){if(TD_WILD.tag){const t=TD_WILD.tag;t.lich=.62;t.max=Math.max(t.max,16);Object.assign(t.w,{hirsch:.6,alttier:.65,damtier:.6,damhirsch:.5})}for(const p of ['morgen','abend','nacht'])if(TD_WILD[p])TD_WILD[p].lich=Math.max(TD_WILD[p].lich,.85)}
const lebt=a=>a&&!a.removed&&a.state!=='down';
// Rudel nah an der Lichtung erscheinen lassen (im Wald, außer Sicht)
if(typeof spawnPoint0==='function'){const _sp=spawnPoint0;spawnPoint0=function(isSau){
  const z=typeof isleSeatZone==='function'?isleSeatZone():null;
  if(z&&typeof wgWaldOK==='function')for(let n=0;n<40;n++){const an=R(0,6.28),k=R(S.ring[0],S.ring[1]),x=z.x+Math.cos(an)*z.rx*k,y=z.z+Math.sin(an)*z.rz*k;
    const p=new THREE.Vector3(x,0,y);if(wgWaldOK(p))return p}
  return _sp.apply(this,arguments)}}
// weit entferntes Wild aufräumen (nicht im Blick, nicht beschossen, nicht in der Nachsuche)
function aufraeumen(){let n=0;
  for(let i=animals.length-1;i>=0;i--){const a=animals[i];if(!lebt(a)||a.wounded||a.hit||a.blood>0||a.wkItem)continue;
    const d=Math.hypot(a.g.position.x-PL.x,a.g.position.z-PL.z);if(d<S.weit)continue;
    if(typeof wgImBlick==='function'&&wgImBlick(a.g.position.x,a.g.position.z))continue;
    scene.remove(a.g);a.removed=true;animals.splice(i,1);n++}
  return n}
// steht Wild auf oder an der Lichtung?
function anLichtung(z){for(const a of animals){if(!lebt(a))continue;const dx=(a.g.position.x-z.x)/(z.rx*1.6),dz=(a.g.position.z-z.z)/(z.rz*1.6);if(dx*dx+dz*dz<1)return true}return false}
let tAuf=0;
function tick(dt){if(typeof isIsle!=='function'||!isIsle()||!started||ended||paused)return;
  if((tAuf-=dt)<=0){tAuf=6;aufraeumen()}
  const z=typeof isleSeatZone==='function'?isleSeatZone():null;if(!z){S.leer=0;return}
  if(anLichtung(z)){S.leer=0;return}
  S.leer+=dt;
  if(S.leer>S.leerMax&&typeof spawnT!=='undefined'){S.leer=S.leerMax*.4;spawnT=0;
    // kein Platz mehr: das am weitesten entfernte, nicht sichtbare gesunde Stück macht Platz
    const max=typeof tdMaxWild==='function'?tdMaxWild():24,alive=animals.filter(lebt).length;
    if(alive>=max){let far=null,fd=0;for(const a of animals){if(!lebt(a)||a.wounded||a.blood>0)continue;const d=Math.hypot(a.g.position.x-PL.x,a.g.position.z-PL.z);
      if(d>fd&&d>120&&!(typeof wgImBlick==='function'&&wgImBlick(a.g.position.x,a.g.position.z))){fd=d;far=a}}
      if(far){const L=far.leader||far;for(let i=animals.length-1;i>=0;i--){const b=animals[i];if((b===L||b.leader===L)&&lebt(b)&&!b.wounded){scene.remove(b.g);b.removed=true;animals.splice(i,1)}}}}}}
// an die Hauptschleife hängen (wie die anderen Erweiterungen: über updateAnimals)
if(typeof updateAnimals==='function'){const _ua=updateAnimals;updateAnimals=function(dt){const r=_ua.apply(this,arguments);try{tick(dt)}catch(e){}return r}}
return S;
})();
// ---------- Tag/Nacht (Nachbesserung 08.12. abends): nachts deutlich mehr Sauen, weniger Rot-, Dam- und Rehwild; tagsüber und in der Dämmerung mehr Rot-, Dam- und Rehwild ----------
// Faktoren auf die Grundgewichte der Rudel (GROUPS). Steht hier am Ende, weil Damwild und Lichtung vorher eigene Werte setzen.
if(typeof TD_WILD!=='undefined'){const T=(reh,rot,dam,sau,fuchs,keiler)=>({rehbock:reh,ricke:reh,hirsch:rot,alttier:rot,damtier:dam,damhirsch:dam,bache:sau,ueberl:sau,keiler:keiler==null?sau:keiler,fuchs});
  const neu={tag:{max:16,w:T(1.4,1,1,.06,.25)},morgen:{max:26,w:T(1.6,1.4,1.4,.35,.7)},abend:{max:29,w:T(1.6,1.4,1.4,.5,.9)},nacht:{max:24,w:T(.2,.3,.25,3.2,1.3,3)}};
  for(const p in neu)if(TD_WILD[p]){TD_WILD[p].max=neu[p].max;TD_WILD[p].w=neu[p].w}}
