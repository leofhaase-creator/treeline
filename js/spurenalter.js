'use strict';
// ===================== Anschüsse und Schweiß verschwinden – NUR im Testordner (Insel und Revier) =====================
// 1 Spieltag = 1 Monat (Mitternacht, Schlafen, Test-Sprung zählen gleich, gerechnet wird mit tdTag()).
// - Anschuss (Fleck am Boden, Zeichen auf den Karten, „untersuchen“): nach einem Monat blass, nach zwei Monaten weg. Wundbetten: nach zwei Monaten weg.
// - Schweiß auf der Fährte: weiter die kürzeren Zeiten aus blood.js (3 Spielstunden, mit „Spuren lesen“ bis 8), nie länger als zwei Monate.
// - Offene Nachsuche: Anschuss, Fährte, Wundbett und das kranke Stück bleiben, auch beim Schlafen. Die Tropfen werden nach der Zeit aus blood.js nur kleiner.
//   Offen heißt: das Stück ist krank oder liegt, und der Jäger war noch nicht bei ihm. Verdirbt oder verschwindet das Stück, ist die Suche ohne Strafe vorbei.
// - Tutorial (Jagdschein, erster Ansitz): nichts verschwindet.
// Kein Feld im Spielstand: Anschüsse und kranke Stücke werden nicht gespeichert, nach dem Neuladen ist also nichts Altes da.
const SPURALTER=(()=>{
const X={BLASS:1,WEG:2,GEFUNDEN:7,alpha:.42};
const tut=()=>(typeof STUT!=='undefined'&&STUT.on)||(typeof TUT!=='undefined'&&TUT.on),tag=()=>tdTag();
const offen=X.offen=a=>!!a&&!a.removed&&!a.harvested&&!a.spGef&&(a.wounded||a.state==='down'||a.state==='deathrun')&&animals.includes(a);
X.tut=tut;
// ---------- Zu welchem Stück gehört ein Fleck? ----------
let akt=null;const mit=(f,wer)=>function(a){const v=akt;akt=wer?wer(a):a;try{return f.apply(this,arguments)}finally{akt=v}};
anschuss=mit(anschuss);bloodTrail=mit(bloodTrail);bloodPool=mit(bloodPool);nsuBettZeigen=mit(nsuBettZeigen);
const nahe=p=>{let b=null,d=9;for(const s of ANSCHUSS){const q=Math.hypot(s.x-p.x,s.z-p.z);if(q<d&&time-s.t<6){d=q;b=s.a}}return b};   // fliegende Spritzer landen etwas später
{const _a=addDecal;addDecal=function(m){m.userData.tier=akt||nahe(m.position);m.userData.tag=tag();
  if(decals.length>=800){const i=decals.findIndex(d=>!offen(d.userData.tier));if(i>0)decals.unshift(decals.splice(i,1)[0])}   // blood.js wirft den ersten weg: das soll keiner aus einer offenen Suche sein
  return _a.apply(this,arguments)}}
{const _b=nsuBettZeigen;nsuBettZeigen=function(a){const r=_b.apply(this,arguments),g=NSU.betten[NSU.betten.length-1];if(g){g.userData.tier=a;g.userData.tag=tag()}return r}}
{const _a=addAnschuss;addAnschuss=function(a,x,z){if(ANSCHUSS.length>=30){const i=ANSCHUSS.findIndex(s=>!offen(s.a));if(i>0)ANSCHUSS.unshift(ANSCHUSS.splice(i,1)[0])}
  const r=_a.apply(this,arguments),s=ANSCHUSS[ANSCHUSS.length-1];s.tag=tag();for(let i=decals.length-1;i>=0&&i>decals.length-60;i--){const d=decals[i];if(d.userData.own&&d.userData.tier===a&&Math.hypot(d.position.x-x,d.position.z-z)<.1){s.fleck=d;d.userData.ans=s;break}}return r}}
// ---------- Altern: einmal je Sekunde (Aufruf aus blood.js updateBlood) ----------
const fort=(i,d)=>{scene.remove(d);d.geometry.dispose();if(d.userData.own)d.material.dispose();decals.splice(i,1)};
function alter(s){return s.tag==null?0:tag()-s.tag}
X.stufe=s=>tut()||offen(s.a)?0:alter(s)>=X.WEG?2:alter(s)>=X.BLASS?1:0;
function weg(i){const s=ANSCHUSS[i];ANSCHUSS.splice(i,1);if(searching&&searching.s===s){searching=null;$('ansSearch').style.display='none'}
  if(X.karte===s)$('ansCard').style.display='none';if(actTarget&&actTarget.s===s)actTarget=null;
  for(let k=NSU.liste.length-1;k>=0;k--)if(NSU.liste[k].a===s.a)NSU.liste.splice(k,1)}   // keine Strafe für einen Anschuss, den es nicht mehr gibt
{const _s=showAnschuss;showAnschuss=function(s){X.karte=s;return _s.apply(this,arguments)}}
function lauf(sofort){if(tut())return;const T=SPUR.std[spurStufe()]*60,now=spurMin(),off=new Map(),auf=a=>{if(!a)return false;let v=off.get(a);if(v===undefined)off.set(a,v=offen(a));return v};
  if(PL.onFoot)for(const a of animals)if(a.state==='down'&&!a.spGef&&!a.harvested&&Math.hypot(a.g.position.x-PL.x,a.g.position.z-PL.z)<X.GEFUNDEN)a.spGef=true;
  for(let i=ANSCHUSS.length-1;i>=0;i--){const s=ANSCHUSS[i],st=auf(s.a)?0:X.stufe(s),f=s.fleck;
    if(f&&f.parent){const z=st===2?0:st===1?X.alpha:1,o=f.material.opacity;f.material.opacity=sofort?z:o>z?Math.max(z,o-.2):z}
    if(st===2&&(sofort||!f||!f.parent||f.material.opacity<=.01)){weg(i);if(f){const k=decals.indexOf(f);if(k>=0)fort(k,f)}}}
  for(let i=decals.length-1;i>=0;i--){const d=decals[i],u=d.userData;if(u.gm==null)continue;if(u.ans&&ANSCHUSS.includes(u.ans))continue;
    if(u.ans){u.ans=null;u.gm=Math.max(u.gm,now-.7*T);u.tag=tag()}                     // Stück geborgen: der Fleck versickert jetzt wie die Fährte
    if(auf(u.tier)){if(now-u.gm>.9*T)u.gm=now-.9*T;u.tag=tag()}
    const age=now-u.gm;if(age>=T||tag()-u.tag>=X.WEG){fort(i,d);continue}
    const k=age<.6*T?1:1-.65*(age-.6*T)/(.4*T);if(d.scale.x!==k)d.scale.set(k,1,k)}
  for(let i=NSU.betten.length-1;i>=0;i--){const g=NSU.betten[i],u=g.userData;if(u.tag!=null&&tag()-u.tag>=X.WEG&&!auf(u.tier)){scene.remove(g);g.traverse(o=>{if(o.isMesh)o.geometry.dispose()});NSU.betten.splice(i,1)}}}
spurAltern=()=>lauf(false);X.lauf=lauf;
// ---------- Schlafen und Test-Sprung: das kranke Stück einer offenen Suche überlebt das Neuverteilen; verdorbene Stücke beenden ihre Suche ----------
let sprung=false,warten=[];
const zurueck=()=>{for(const a of warten)if(!a.removed&&!animals.includes(a))animals.push(a);warten=[];sprung=false};
{const _v=WK.verdirbt;WK.verdirbt=function(tun){const r=_v.apply(this,arguments);if(tun){sprung=true;for(let i=NSU.liste.length-1;i>=0;i--)if(NSU.liste[i].a.removed)NSU.liste.splice(i,1)}return r}}
{const _t=tdSet;tdSet=function(){const r=_t.apply(this,arguments);if(sprung&&!warten.length){warten=animals.filter(a=>a.wounded&&offen(a));for(const a of warten)animals.splice(animals.indexOf(a),1);setTimeout(zurueck,0)}return r}}
{const _r=tdRedistribute;tdRedistribute=function(){const s=sprung;zurueck();const r=_r.apply(this,arguments);if(s)lauf(true);return r}}
// ---------- Karten: alte Anschüsse blass ----------
{const _s=isleShots;isleShots=function(){const L=_s.apply(this,arguments);for(const q of L)if(q.kind==='ans'){const s=ANSCHUSS.find(s=>s.x===q.x&&s.z===q.z);if(s&&X.stufe(s)){q.blass=1;q.label='Alter Anschuss'}}return L}}
{const _d=drawShotIcon;drawShotIcon=function(x,px,py,s,q){if(!q.blass)return _d.apply(this,arguments);x.save();x.globalAlpha=X.alpha;const r=_d.apply(this,arguments);x.restore();return r}}
return X})();
