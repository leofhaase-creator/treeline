'use strict';
// ===================== Wild-Haltung im Spiel (nur Testordner, Insel und Revier) =====================
// Setzt HALTUNG ein: Umfallen (knockDown), abgelegtes Wild, Ladung auf Fahrzeugen, Haken in allen Schlachthäusern.
// Fehlt HALTUNG oder das Modell, bleibt überall die alte Haltung. Neue Spielstand-Felder: keine (die Nummer ist it.id).
if(typeof HALTUNG!=='undefined'){(()=>{
const kopfKinder=a=>{const k=a._halt&&a._halt.B.kopf;return k?k.children.length:0};
let naechste=1;
// ---------- Umfallen und Liegen ----------
function hinlegen(a){const T=a.haltung,o=T&&T.ort||a.g.position,ry=T?T.ry:a.g.rotation.y;HALTUNG.liegen(a,a.haltNr,null,{ort:{x:o.x,z:o.z},ry});a.fall=1;a._hf=1;a._hk=kopfKinder(a);if(a.aufgebrochen||a.wkItem&&a.wkItem.aufg)aufSchnitt(a)}
function aufSchnitt(a){if(a.kk!=='fuchs')try{HALTUNG.zustand(a,'auf')}catch(e){console.warn('Haltung auf',e)}}
{const _k=knockDown;knockDown=function(a){const v=a.v||0,r=_k.apply(this,arguments);if(!a.glb||!a.glb.root||!a.g.parent)return r;
  try{a.haltNr=a.haltNr||'w'+Date.now().toString(36)+(naechste++);
    if(HALTUNG.fallen(a,a.haltNr,v>2.2?'flucht':'stehen',{v:v>2.2?Math.min(v,9):0,fertig:x=>{x.fall=1;x._hf=1;x._hk=kopfKinder(x)}})){a.fall=a._hf=.01;a.v=0}}
  catch(e){console.warn('Haltung',e);HALTUNG.aktiv.delete(a);a.haltung=null}
  return r}}
{const _s=wkSpawnField;wkSpawnField=function(it){const a=_s.apply(this,arguments);if(a&&a.haltung){a.haltNr=it.id||a.haltNr;a.haltung=Object.assign({},a.haltung,{ort:{x:it.x,z:it.z},ry:it.ry||0});try{hinlegen(a)}catch(e){console.warn('Haltung ablegen',e)}}return a}}
{const _a=wkAufbrechen;wkAufbrechen=function(a){const vor=a&&a.aufgebrochen,r=_a.apply(this,arguments);if(a&&!vor&&a.aufgebrochen&&a.haltung)setTimeout(()=>aufSchnitt(a),700);return r}}
// Takt: einmal je Bild. Wer von außen a.fall setzt (Jagdschein, Laden), bekommt sofort die Endlage.
let warmT=0;const warm=new Set();
{const _u=updateAnimals;updateAnimals=function(dt){const r=_u.apply(this,arguments);HALTUNG.tick(dt);
  for(const a of animals){const T=a.haltung;if(a.state!=='down'||!T)continue;
    if(T.art==='fallen'){if(a.fall!==a._hf&&a.fall>.9)hinlegen(a);else a.fall=a._hf=Math.min(.99,a.fall+dt/(T.dauer||1))}
    else if(T.art==='liegen'&&a._hk!=null&&a._hk!==kopfKinder(a)){a._hk=kopfKinder(a);HALTUNG.geweihNeu(a)}}   // Geweih kam erst nach dem Hinlegen
  // Vorarbeit je Wildart, eine je halbe Sekunde, damit der erste Schuss nicht ruckelt
  if((warmT-=dt)<=0){warmT=.5;for(const a of animals)if(a.glb&&!warm.has(a.kk)){warm.add(a.kk);HALTUNG.warm(a);break}}
  return r}}
// ---------- Modelle auf Fahrzeugen: Streckenlage ----------
{const _m=wkModel;wkModel=function(it,how){const a=_m.apply(this,arguments);if(!a||how!=='quer')return a;
  try{HALTUNG.liegen(a,it.id,0,{lage:'strecke',ort:{x:0,z:0},ry:Math.PI/2});if(it.aufg)aufSchnitt(a);a.g.position.set(0,0,0);a.g.updateMatrixWorld(true)}catch(e){console.warn('Haltung quer',e)}return a}}
// ---------- Haken ----------
// p = Öse im Raum von m.g.parent, boden = Höhe des Bodens dort. Passt ein Stück nicht, hängt es etwas kleiner (nur die Anzeige).
function anHaken(m,it,p,boden,breit){const M=HALTUNG.masse(it.kk);if(!M)return false;const s=m.g.scale.x,frei=p.y-boden-.06,f=Math.min(1,frei/(M.haken.unten));if(f<1)m.g.scale.setScalar(s*f);
  const eng=M.haken.abstand*f>breit;   // starke Geweihe: schräg hängen, damit sie den Nachbarn nicht berühren
  if(!HALTUNG.haengen(m,it.id,{x:p.x,y:p.y,z:p.z,ry:(p.ry||0)+(eng?.7:0)}))return false;aussehen(m,it);return true}
function aussehen(m,it){HALTUNG.zustand(m,it.skinned&&it.kk!=='fuchs'?'ohne':it.aufg&&it.kk!=='fuchs'?'auf':'decke');wkLook(m,it);HALTUNG.nachLook(m)}
HALTUNG.anHaken=anHaken;HALTUNG.aussehen=aussehen;
const zeichnen=wkHooksBuild;
wkHooksBuild=function(){const r=zeichnen.apply(this,arguments);if(WK.models&&WK.int&&WK.hookG)WK.models.forEach((x,i)=>{if(!x||x.m.g.parent!==WK.hookG||x.m.haltung)return;
  try{x.m.g.position.set(0,0,0);if(anHaken(x.m,x.it,{x:WK_HOOK_X[i],y:WK_HOOK_Y,z:WK_HOOK_Z,ry:0},.14,1.35)){x.m.g.updateMatrixWorld(true);x.bb=wkBox(x.m.g)}}catch(e){console.warn('Haltung Haken',e)}});return r};
{const _r=wkRefreshHook;wkRefreshHook=function(i){const x=WK.models&&WK.models[i];if(x&&x.m.haltung){aussehen(x.m,x.it);return}return _r.apply(this,arguments)}}
})()}
