'use strict';
// ===================== Wind auf der Insel und im Revier =====================
// Jeder Spieltag hat eine Hauptrichtung. Alle 10 bis 15 echten Minuten ändert sich der Wind ein wenig (höchstens 25° um die
// Hauptrichtung) und gleitet langsam dorthin. Neuer Tag: neue Hauptrichtung, ebenfalls gleitend – nur nach dem Schlafen sofort.
// Die Hauptrichtung wird so gewählt, dass jeder Sitz, von dem gejagt werden darf, höchstens an etwa jedem fünften Tag schlecht steht.
// Es gibt nur EINEN Wert (windDir, windSpd aus player.js): Kompass, Windpfeil und Witterung des Wildes nutzen denselben.
// windDir = wohin der Wind weht, (sin, cos) in (x, z); −z = Norden, +x = Osten. Spielstand-Feld: wind. Ein globaler Name: WIND.
const WIND=(()=>{
const G=Math.PI/180,SCHLECHT=36*G,DRIFT=25*G,TEMPO=.5*G;   // schlecht = Wind weht höchstens 36° neben der Blickrichtung ins Blickfeld
const NAMEN=['Nord','Nordost','Ost','Südost','Süd','Südwest','West','Nordwest'];
let W=null,schlaf=false;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const zw=(a,b)=>a+Math.random()*(b-a);
// Alle Sitze, von denen man jagen darf: [{name, fx, fz}] (f = Blickrichtung)
function sitze(){
  const L=[],plus=(name,dx,dz)=>{const l=Math.hypot(dx,dz);if(l>.01)L.push({name,fx:dx/l,fz:dz/l})};
  if(typeof ISLE!=='undefined')for(const k of ISLE.kanz)if(k.cl)plus(k.name,k.cl.x-k.x,k.cl.z-k.z);
  if(typeof BAU!=='undefined'){
    const eigene=(BAU.obj||[]).filter(o=>o.fertig),fest=(BAU.fest||[]).filter(o=>typeof REVIER==='undefined'||!REVIER.besitz||REVIER.besitz.has(o.f));
    for(const o of eigene.concat(fest))if(BAU.TYP[o.typ]&&BAU.TYP[o.typ].art==='hochsitz')plus(o.name||o.id,-Math.sin(o.yaw),-Math.cos(o.yaw));
  }
  return L}
const schlechtFuer=(s,d)=>Math.sin(d)*s.fx+Math.cos(d)*s.fz>Math.cos(SCHLECHT);
// Wahrscheinlichkeit je Richtung (72 Stück): fast gleichverteilt, aber kein Sitz öfter als etwa 18 % schlecht; Richtungen, bei denen alle schlecht stehen, fallen weg
function verteilung(L){
  const N=72,d=i=>i*2*Math.PI/N,bad=L.map(s=>Array.from({length:N},(_,i)=>schlechtFuer(s,d(i)))),p=new Array(N).fill(1/N);
  if(!L.length)return p;
  const gut=i=>bad.some(b=>!b[i]);
  if(p.some((_,i)=>gut(i)))for(let i=0;i<N;i++)if(!gut(i))p[i]=0;
  const norm=()=>{const s=p.reduce((a,b)=>a+b,0);for(let i=0;i<N;i++)p[i]/=s};norm();
  for(let n=0;n<400;n++){let ok=true;for(const b of bad){let q=0;for(let i=0;i<N;i++)if(b[i])q+=p[i];if(q>.18){ok=false;for(let i=0;i<N;i++)if(b[i])p[i]*=.97;norm()}}if(ok)break}
  return p}
function haupt(){const p=verteilung(sitze());let x=Math.random(),i=0;while(i<p.length-1&&(x-=p[i])>0)i++;return wrap(i*2*Math.PI/p.length+zw(-2.4,2.4)*G)}
const tag=()=>typeof SAVE!=='undefined'&&SAVE.tag?SAVE.tag:1;
// Richtung und Stärke kommen aus dem Monats-Plan (wetter.js), damit die Vorhersage im Handy zum späteren Wind passt
const staerke=()=>typeof WETTER!=='undefined'?Math.max(.4,Math.min(3.8,WETTER.plan(0).v+zw(-.4,.4))):zw(.6,3.5);
function neuerTag(sofort){
  const h=typeof WETTER!=='undefined'?WETTER.plan(0).h:haupt(),vz=staerke();
  if(!W)W={c:h,v:vz};
  W.t=tag();W.h=h;W.z=h;W.r=zw(600,900);W.vz=vz;
  if(sofort){W.c=h;W.v=vz}
}
// dt Sekunden weiter; setzt windDir/windSpd
function takt(dt){
  if(!W)neuerTag(true);
  else if(W.t!==tag()){neuerTag(schlaf);schlaf=false}
  if((W.r-=dt)<=0){W.r=zw(600,900);W.z=wrap(W.h+zw(-DRIFT,DRIFT));W.vz=staerke()}
  const d=wrap(W.z-W.c),s=TEMPO*dt;W.c=wrap(W.c+Math.max(-s,Math.min(s,d)));
  const e=.02*dt;W.v+=Math.max(-e,Math.min(e,W.vz-W.v));
  windDir=W.c;windTarget=W.c;windSpd=W.v;windT=1e9;
}
// „aus“ ist die Gegenrichtung von windDir; in Grad ab Norden im Uhrzeigersinn
const ausGrad=()=>(((-windDir/G)%360)+360)%360;
const ausName=()=>NAMEN[Math.round(ausGrad()/45)%8];
const aktiv=()=>typeof isIsle==='function'&&isIsle();

// ---------- Kleiner Kompass an beiden Karten ----------
const css=document.createElement('style');css.textContent=`
.wdK{display:flex;align-items:center;gap:6px;color:#fff6ea;font:600 13px 'Barlow Condensed',sans-serif;white-space:nowrap;line-height:1.1}
.wdK svg{width:34px;height:34px;flex:none}
#mmInfo .wdK{margin-top:3px}
#wdBig{position:absolute;right:12px;top:calc(env(safe-area-inset-top) + 72px);padding:6px 12px 6px 7px;border-radius:12px;background:rgba(16,18,15,.7);border:1px solid rgba(255,255,255,.25);font-size:16px;pointer-events:none;z-index:2}
#wdBig svg{width:52px;height:52px}
`;document.head.appendChild(css);
const bild=()=>'<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="rgba(0,0,0,.35)" stroke="rgba(255,255,255,.35)"/>'+
  '<g fill="#fff6ea" font-family="Barlow Condensed,sans-serif" font-size="9" font-weight="700" text-anchor="middle"><text x="20" y="9">N</text><text x="34.5" y="23">O</text><text x="20" y="37">S</text><text x="5.5" y="23">W</text></g>'+
  '<g class="wdP"><path d="M20 10 L25.5 20 L22 19 L22 29 L18 29 L18 19 L14.5 20 Z" fill="#8fd0ff" stroke="rgba(0,0,0,.6)" stroke-width="1"/></g></svg>';
function baue(eltern,id){let e=document.getElementById(id);if(e||!eltern)return e;e=document.createElement('div');e.id=id;e.className='wdK';e.innerHTML=bild()+'<span></span>';eltern.appendChild(e);return e}
function zeig(){
  const an=aktiv()&&W;
  for(const e of [baue(document.getElementById('mmInfo'),'wdMini'),baue(document.getElementById('mapWrap'),'wdBig')]){
    if(!e)continue;const d=an?'flex':'none';if(e.style.display!==d)e.style.display=d;if(!an)continue;
    const a=Math.round(180-windDir/G),t='Wind aus '+ausName();
    const k=a+t;if(e.dataset.k===k)continue;e.dataset.k=k;
    e.querySelector('.wdP').setAttribute('transform','rotate('+a+' 20 20)');e.querySelector('span').textContent=t}
}
{const _u=updateWind;updateWind=function(dt){
  if(aktiv()){takt(dt);const r=_u.apply(this,arguments);zeig();return r}
  if(windT>1e8)windT=0;zeig();return _u.apply(this,arguments)}}
if(typeof mapRender==='function'){const _m=mapRender;mapRender=function(){const r=_m.apply(this,arguments);try{zeig()}catch(e){}return r}}
if(typeof sleepGo==='function'){const _s=sleepGo;sleepGo=function(art){if(typeof SH!=='undefined'&&SH.money>=SLEEP_COST[art])schlaf=true;return _s.apply(this,arguments)}}
// ---------- Spielstand ----------
{const _c=saveCollect;saveCollect=function(){const s=_c.apply(this,arguments);
  if(W){if(W.t!==tag())takt(0);const r=x=>+x.toFixed(4);s.wind={t:W.t,h:r(W.h),c:r(W.c),z:r(W.z),r:Math.round(W.r),v:r(W.v),vz:r(W.vz)}}return s}}
{const _a=saveApply;saveApply=function(){const r=_a.apply(this,arguments),w=SAVE.base&&SAVE.base.wind;W=w?Object.assign({},w):null;schlaf=false;
  if(W){windDir=windTarget=W.c;windSpd=W.v}return r}}
return {sitze,verteilung,schlechtFuer,takt,haupt,ausName,ausGrad,zeig,get stand(){return W},set stand(w){W=w}}})();
