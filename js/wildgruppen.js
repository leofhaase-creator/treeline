'use strict';
// ===================== Wildgruppen (Update 12/2026) =====================
// - Wild erscheint nur im Wald (Insel), nie im Blickfeld des Spielers, und tritt von dort auf Wiese/Lichtung aus
// - Neue Stücke: Schmaltier (Rotwild), Schmalreh (Rehwild) – frei, nie führend
// - Gemischte, größere Gruppen: Rotwild 4–8, Rehwild 2–4, Sauen 5–10; Gesamtzahl gedeckelt (iPad)
// - Jungtier vor Muttertier: jedes Jungtier hat sein Muttertier (a.mutter); führend = hat noch lebende Jungtiere
// - Zustand des Wildes: entspannt / aufmerksam / flüchtig (Zeile im Fernglas)
// - Schalldämpfer: Wild flüchtet nur ca. 50 m, bleibt stehen und sichert
// Wird nach allen anderen Spiel-Skripten geladen und hängt sich an bestehende Funktionen (wie tageslauf.js).
const WG={max:24,blickRand:22*Math.PI/180,waldMin:.6,
  mutterVon:{kitz:'ricke',kalb:'alttier',frischling:'bache'},
  daempferWeg:50,gid:0,offenMax:.3};

// ---------- Neue Wildarten ----------
KINDS.schmaltier={need:5,body:'rot',name:'Schmaltier',s:.79,pts:15,kg:[55,75],free:yes,yearling:1};
KINDS.schmalreh={need:2,body:'reh',name:'Schmalreh',s:.86,pts:8,kg:[11,15],free:yes,yearling:1};
GLB_VAR.schmaltier=Object.assign({},GLB_VAR.alttier,{s:GLB_VAR.alttier.s*.9,tint:[1.34,.97,.74]});
GLB_VAR.schmalreh=Object.assign({},GLB_VAR.ricke,{s:GLB_VAR.ricke.s*.9,tint:[1.06,1,.95]});
BOUNTY.schmaltier=440;BOUNTY.schmalreh=160;
KK_SEX.schmaltier='weiblich';KK_SEX.schmalreh='weiblich';
WK_SMALL.schmalreh=1;
if(typeof WEIBLICH!=='undefined'){WEIBLICH.schmaltier=1;WEIBLICH.schmalreh=1}
if(typeof ANA!=='undefined'){ANA.GROUP_OF.schmaltier='rot';ANA.GROUP_OF.schmalreh='reh';ANA.KG_TYP.schmaltier=65;ANA.KG_TYP.schmalreh=13}
if(typeof TLPROG!=='undefined'&&TLPROG.XP_WILD){TLPROG.XP_WILD.schmaltier=75;TLPROG.XP_WILD.schmalreh=40}

// ---------- Jungtier vor Muttertier ----------
const wgLebt=a=>a&&!a.removed&&a.state!=='down';
// lebende Jungtiere eines Muttertiers (feste Zuordnung; ohne Zuordnung zählt ein Jungtier, das ihm folgt – z. B. Jagdschein-Prüfung)
function wgJunge(m){return animals.filter(j=>wgLebt(j)&&j.k.young&&(j.mutter===m||(!j.mutter&&j.leader===m&&WG.mutterVon[j.kk]===m.kk)))}
function wgFuehrend(m){return wgJunge(m).length>0}
const WG_MUTTER=['ricke','alttier','bache'];
for(const kk of WG_MUTTER){
  // Beim ersten Treffer wird festgehalten, ob das Stück führte – das zählt für die Auswertung
  KINDS[kk].free=a=>!(a.fuehrend!=null?a.fuehrend:wgFuehrend(a));
}
KINDS.ricke.why='führende Ricke – Kitz vor Ricke!';
KINDS.alttier.why='führendes Alttier – Kalb vor Alttier!';
KINDS.bache.why='führende Bache – Frischlinge vor Bache!';
{const _h=hitAnimal;hitAnimal=function(a){
  if(a&&a.state!=='down'&&a.fuehrend==null&&WG_MUTTER.includes(a.kk))a.fuehrend=wgFuehrend(a);
  return _h.apply(this,arguments)}}
// Auswertung: Zeile „führend / nicht führend“
{const _rp=revPanels;revPanels=function(r){_rp.apply(this,arguments);
  const a=r&&r.animal;if(!a||!WG_MUTTER.includes(r.kk||a.kk))return;
  const f=a.fuehrend!=null?a.fuehrend:wgFuehrend(a),t=$('revFacts');if(!t)return;
  t.insertAdjacentHTML('beforeend','<tr><td>Muttertier</td><td style="color:'+(f?'var(--bad,#e2553a)':'inherit')+'">'+(f?'führend':'nicht führend')+'</td></tr>')}}

// ---------- Gemischte Gruppen ----------
function wgRotwild(){const n=RI(4,8),L=[];let al=Math.min(RI(1,3),Math.floor(n/2));
  for(let i=0;i<al;i++)L.push('alttier','kalb');
  while(L.length<n)L.push('schmaltier');
  if(Math.random()<.18){const i=L.lastIndexOf('schmaltier');if(i>=0)L[i]='hirsch';else L.push('hirsch')}
  return L}
function wgRehwild(){const L=['ricke',...rep('kitz',RI(1,2))];
  if(L.length<4&&Math.random()<.55)L.push('schmalreh');
  if(L.length<4&&Math.random()<.35)L.push('rehbock');
  return L}
function wgSauen(){const n=RI(5,10),b=n>=8&&Math.random()<.6?2:1,L=[];
  for(let i=0;i<b;i++){const f=RI(2,Math.max(2,Math.min(4,Math.floor((n-b)/b))));L.push('bache',...rep('frischling',f))}
  while(L.length<n)L.push('ueberl');
  if(Math.random()<.12){const i=L.lastIndexOf('ueberl');if(i>=0)L[i]='keiler'}
  return L}
for(const g of GROUPS){
  if(g.k==='alttier')g.m=wgRotwild;
  else if(g.k==='ricke')g.m=wgRehwild;
  else if(g.k==='bache')g.m=wgSauen;
  else if(g.k==='hirsch')g.m=()=>Math.random()<.3?['hirsch','hirsch']:['hirsch'];
}
// Gesamtzahl begrenzen: über die Grenze werden zuerst einzelne Stücke (Schmal-/Überläufer, Hirsch, Bock) weggelassen,
// dann ganze Muttertier-Familien; Jungtiere bleiben immer bei ihrem Muttertier.
function wgKappen(list,platz){
  if(list.length<=platz)return list;
  const L=list.slice(),ext=['schmaltier','schmalreh','ueberl','hirsch','rehbock','keiler'];
  for(let i=L.length-1;i>0&&L.length>platz;i--)if(ext.includes(L[i]))L.splice(i,1);
  while(L.length>platz){let m=-1;for(let i=L.length-1;i>0;i--)if(WG_MUTTER.includes(L[i])){m=i;break}
    if(m<0)break;let e=m+1;while(e<L.length&&KINDS[L[e]].young)e++;L.splice(m,e-m)}
  // erste Familie zu groß: Jungtiere kürzen (mind. 1)
  while(L.length>platz&&L.length>2&&KINDS[L[L.length-1]].young)L.pop();
  return L.length<=platz?L:null}
function wgLebend(){let n=0;for(const a of animals)if(wgLebt(a))n++;return n}
function wgMax(){return Math.min(WG.max,typeof tdMaxWild==='function'?tdMaxWild():WG.max)}
{const _t=typeof tdMaxWild==='function'?tdMaxWild:null;if(_t)tdMaxWild=function(){return Math.min(WG.max,_t.apply(this,arguments))}}

{const _sg=spawnGroup;spawnGroup=function(list){
  if(!Array.isArray(list)||!list.length)return _sg.apply(this,arguments);
  const platz=WG.max+2-wgLebend();if(platz<1)return null;
  const L=wgKappen(list,platz);if(!L||!L.length)return null;
  const n0=animals.length,leader=_sg.call(this,L);if(!leader)return leader;
  const grp=animals.slice(n0).filter(a=>a===leader||a.leader===leader);
  // Muttertier zuordnen (Liste: Muttertier gefolgt von seinen Jungtieren)
  let last={};grp.forEach(a=>{if(WG_MUTTER.includes(a.kk))last[a.kk]=a;else if(a.k.young){const m=last[WG.mutterVon[a.kk]];if(m)a.mutter=m}});
  // Aufstellung: lockere Reihen hinter dem Leittier, Jungtiere dicht beim Muttertier
  let r=0;grp.forEach(a=>{if(a===leader||a.mutter)return;r++;a.off=new THREE.Vector3(((r-1)%3-1)*2.4+R(-.7,.7),0,-(Math.floor((r-1)/3)+1)*2.6-R(0,1))});
  grp.forEach(a=>{if(!a.mutter)return;const mo=a.mutter.off||new THREE.Vector3();a.off=mo.clone().add(new THREE.Vector3(R(-.9,.9),0,-R(.9,1.6)))});
  const p=leader.g.position,ry=leader.g.rotation.y;
  grp.forEach(a=>{if(a===leader||!a.off)return;const o=a.off.clone().applyAxisAngle(UP,ry);a.g.position.set(p.x+o.x,0,p.z+o.z);a.g.position.y=heightAt(a.g.position.x,a.g.position.z);a.g.rotation.y=ry;if(a.home)a.home.copy(leader.home||p)});
  // Gruppe merken (bleibt auch nach Flucht/Schuss): gemeinsame Flucht, danach wieder zusammenfinden
  const G={id:++WG.gid,glieder:grp,lt:leader};grp.forEach(a=>{a.wgG=G;a.wgOff=a===leader?null:(a.off?a.off.clone():null)});
  // Austreten: aus dem Wald zuerst ins Offene (Lichtung vor der Kanzel, sonst nächste Wiese/Feld)
  if(wgInsel()){const z=wgOffen(leader.g.position);if(z){leader.wgAus=z.clone();for(const a of grp){a.target=z.clone()}
    const ry2=Math.atan2(z.x-leader.g.position.x,z.z-leader.g.position.z);for(const a of grp)a.g.rotation.y=ry2}}
  return leader}}
// offener Platz (forestD klein) zum Austreten
function wgOffen(p){
  const z=typeof isleSeatZone==='function'?isleSeatZone():null;
  if(z)for(let n=0;n<30;n++){const an=R(0,6.28),r=Math.sqrt(Math.random())*.8,x=z.x+Math.cos(an)*z.rx*r,y=z.z+Math.sin(an)*z.rz*r;
    if(landOK(x,y)&&Math.hypot(x-z.kx,y-z.kz)>z.min&&(!z.cl||isleClEll(z.cl,x,y)<.9)&&forestD(x,y)<WG.offenMax)return new THREE.Vector3(x,0,y)}
  let best=null,bd=1e9;
  for(let n=0;n<90;n++){const an=R(0,6.28),d=R(25,230),x=p.x+Math.sin(an)*d,y=p.z+Math.cos(an)*d,x2=p.x+Math.sin(an)*(d+12),y2=p.z+Math.cos(an)*(d+12);
    if(d>=bd||Math.hypot(x,y)>ISL*.93||!landOK(x,y)||forestD(x,y)>WG.offenMax||forestD(x2,y2)>WG.offenMax)continue;
    bd=d;best=new THREE.Vector3(x,0,y)}
  return best}

// ---------- Wild erscheint nur im Wald und außerhalb des Blickfelds ----------
function wgImBlick(x,z){
  const dx=x-cam.position.x,dz=z-cam.position.z,d=Math.hypot(dx,dz);if(d<45)return true;
  const f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);const fl=Math.hypot(f.x,f.z)||1;
  const cos=(f.x*dx+f.z*dz)/(fl*d),fov=Math.max(cam.fov,60)*Math.PI/180,half=Math.atan(Math.tan(fov/2)*Math.max(1,cam.aspect||1.5));
  return cos>Math.cos(Math.min(Math.PI*.95,half+WG.blickRand))}
function wgWaldOK(p){return p&&typeof forestD==='function'&&forestD(p.x,p.z)>WG.waldMin&&landOK(p.x,p.z)&&!wgImBlick(p.x,p.z)}
function wgInsel(){return typeof isIsle==='function'&&isIsle()}
{const _sp=spawnPoint0;spawnPoint0=function(isSau){
  if(!wgInsel())return _sp.apply(this,arguments);
  // 1) übliche Plätze (Ring um die Lichtung bzw. 90–230 m um den Spieler), wenn sie im Wald und außer Sicht liegen
  for(let n=0;n<10;n++){const p=_sp.apply(this,arguments);if(wgWaldOK(p))return p}
  // 2) eigener Suchlauf: Wald rund um die Lichtung der Kanzel, sonst rund um den Spieler
  const z=typeof isleSeatZone==='function'?isleSeatZone():null;
  for(let n=0;n<70;n++){let x,y;
    if(z&&n<45){const an=R(0,6.28),k=R(1.1,2.3);x=z.x+Math.cos(an)*z.rx*k;y=z.z+Math.sin(an)*z.rz*k}
    else{const an=R(0,6.28),d=R(70,260);x=PL.x+Math.sin(an)*d;y=PL.z+Math.cos(an)*d}
    if(Math.hypot(x,y)>ISL*.95)continue;
    const p=new THREE.Vector3(x,0,y);if(wgWaldOK(p))return p}
  return null}}   // kein Platz gefunden: dieses Mal kein Wild (nächster Versuch in wenigen Sekunden)

// ---------- Zustand: entspannt / aufmerksam / flüchtig ----------
function wgZustand(a){
  if(!a||a.state==='down')return null;
  if(a.state==='flee'||a.state==='deathrun'||(a.state==='stand'&&a.after==='flee'&&!a.dfSichern))return 'flüchtig';
  if(a.state==='alert'||a.dfSichern>0||(a.state==='stand'&&(a.aware>.3||a.wounded))||a.aware>.45)return 'aufmerksam';
  return 'entspannt'}
const WG_ZTXT={entspannt:['entspannt – äst','#9fd38a'],aufmerksam:['aufmerksam – sichert','#e2c13a'],'flüchtig':['flüchtig','#ff8a6a']};
{const _sc=showCard;showCard=function(a){_sc.apply(this,arguments);
  let e=document.getElementById('cZust');
  if(!e){const c=$('card');if(!c)return;e=document.createElement('div');e.id='cZust';e.style.cssText='font-size:12px;margin-top:2px;opacity:.95';const ref=$('cFree');(ref&&ref.parentNode===c?c.insertBefore(e,ref.nextSibling):c.appendChild(e))}
  const z=optKind==='glass'?wgZustand(a):null;
  if(!z){e.style.display='none';return}
  let t=WG_ZTXT[z][0];if(z==='entspannt'&&a.state==='walk')t='entspannt – zieht';if(z==='entspannt'&&a.state==='stand')t='entspannt – steht';
  e.textContent='Zustand: '+t;e.style.color=WG_ZTXT[z][1];e.style.display='block'}}

// ---------- Schalldämpfer: kurze Flucht (ca. 50 m), dann stehen und sichern ----------
{const _f=fire;fire=function(){
  const n0=shots.length,r=_f.apply(this,arguments);
  if(shots.length>n0){const sp=typeof curSupp==='function'?curSupp():null,o=cam.position;
    for(const a of animals){if(!wgLebt(a))continue;
      if(!sp||a.state==='flee'||a.state==='alert'||a.wounded){a.dfSchuss=null;continue}
      const d=Math.hypot(a.g.position.x-o.x,a.g.position.z-o.z);
      if(d<320){a.dfSchuss={x:o.x,z:o.z};startle(a,d/343+R(.05,.45))}}}
  return r}}
{const _ds=doStartle;doStartle=function(a){
  const s=a.dfSchuss;
  if(!s||a.wounded||a.state==='down'||a.state==='deathrun')return _ds.apply(this,arguments);
  a.dfSchuss=null;
  // gemeinsame Fluchtrichtung der Gruppe: weg vom Schützen
  const L=a.wgG||(a.leader&&wgLebt(a.leader)?a.leader:a),lp=a.wgG?wgMitte(a.wgG):L.g.position;let ang=L.dfAng;
  if(ang==null||time-(L.dfAngT||-99)>3){ang=Math.atan2(lp.x-s.x,lp.z-s.z)+R(-.35,.35);L.dfAng=ang;L.dfAngT=time}
  let tx,tz,ok=false;
  for(let k=0;k<7&&!ok;k++){const an=ang+(k%2?1:-1)*.4*Math.ceil(k/2),d=WG.daempferWeg+R(-6,10);tx=a.g.position.x+Math.sin(an)*d;tz=a.g.position.z+Math.cos(an)*d;ok=typeof landOK!=='function'||landOK(tx,tz)}
  a.leader=null;a.state='flee';a.target=new THREE.Vector3(tx,0,tz);a.dfFlucht=true;a.verhofft=true;a.fleeDist=0;a.aware=.6;
  if(a.k.body==='reh'&&schreckT<=0&&Math.random()<.7){schreckT=3;schreck(a.g.position)}}}
{const _ua=updateAnimals;updateAnimals=function(dt){
  for(const a of animals){
    if(a.dfFlucht&&a.state==='flee'&&a.target&&!a.wounded&&Math.hypot(a.target.x-a.g.position.x,a.target.z-a.g.position.z)<2.5){
      a.dfFlucht=false;a.state='stand';a.after='walk';a.wait=R(14,26);a.dfSichern=a.wait;a.aware=.4;a.verhofft=false;a.fleeDist=0;a.home=a.g.position.clone()}
    else if(a.dfFlucht&&(a.state!=='flee'||a.wounded))a.dfFlucht=false;
    if(a.dfSichern>0){a.dfSichern-=dt;if(a.state!=='stand'&&a.state!=='alert')a.dfSichern=0;else if(a.aware<.32)a.aware=.32}
  }
  return _ua.apply(this,arguments)}}

// ---------- Gemeinsame Flucht der Gruppe (ohne Dämpfer) ----------
// Alle gesunden Stücke einer Gruppe flüchten in dieselbe Richtung (weg vom Schützen), verhoffen gemeinsam
// und finden danach wieder zum Leittier zusammen. Kranke Stücke gehen eigene Wege (Nachsuche).
function wgMitte(G){let x=0,z=0,n=0;for(const a of G.glieder)if(wgLebt(a)&&!a.wounded){x+=a.g.position.x;z+=a.g.position.z;n++}
  if(!n){const p=G.lt.g.position;return {x:p.x,z:p.z}}return {x:x/n,z:z/n}}
function wgFluchtStart(G){
  if(G.fT!=null&&time-G.fT<6)return G;
  const m=wgMitte(G),o=cam.position;G.fAng=Math.atan2(m.x-o.x,m.z-o.z)+R(-.45,.45);G.fD=R(170,230);G.fT=time;
  G.f0={x:m.x,z:m.z};G.vAt=R(30,60);G.vStop=Math.random()<.75;G.vDone=false;return G}
{const _ex=exitFor;exitFor=function(a,flee){
  const G=a&&a.wgG;
  if(!flee||!G||a.wounded||a.dfFlucht||MP.mode!=='pirsch'||G.glieder.length<2)return _ex.apply(this,arguments);
  wgFluchtStart(G);a.verhofft=true;a.fleeDist=0;a.wgFlieht=G.fT;
  const p=a.g.position;
  for(let k=0;k<9;k++){const an=G.fAng+(k%2?1:-1)*.25*Math.ceil(k/2),x=p.x+Math.sin(an)*G.fD,z=p.z+Math.cos(an)*G.fD;
    if(Math.hypot(x,z)<ISL*.95&&landOK(x,z))return new THREE.Vector3(x,0,z)}
  return _ex.apply(this,arguments)}}
function wgFuehrer(G){
  const ok=a=>wgLebt(a)&&!a.wounded&&!a.nsLiegt;
  if(ok(G.lt))return G.lt;
  const n=G.glieder.find(a=>ok(a)&&!a.k.young)||G.glieder.find(ok);if(n){G.lt=n;n.leader=null}return n||null}
{const _ua=updateAnimals;updateAnimals=function(dt){
  const ruhig=s=>s==='walk'||s==='graze'||s==='stand';
  for(const a of animals){const G=a.wgG;if(!G||!wgLebt(a)||a.wounded)continue;
    // gemeinsam verhoffen: nach 30–60 m Flucht bleibt die ganze Gruppe kurz stehen (meistens)
    if(a.state==='flee'&&a.wgFlieht===G.fT&&!G.vDone&&G.f0){const m=wgMitte(G);
      if(Math.hypot(m.x-G.f0.x,m.z-G.f0.z)>G.vAt){G.vDone=true;
        if(G.vStop){const w=R(2.5,5.5);for(const b of G.glieder)if(wgLebt(b)&&!b.wounded&&b.state==='flee'&&b.wgFlieht===G.fT){b.after='flee';b.state='stand';b.wait=w+R(0,.7)}}}}
    // nach der Flucht wieder zum Leittier
    if(!a.leader&&ruhig(a.state)&&!(a.dfSichern>0)&&!(a.state==='stand'&&a.after==='flee')){
      const L=wgFuehrer(G);if(!L||L===a||L.leader||!ruhig(L.state)||L.dfSichern>0||(L.state==='stand'&&L.after==='flee'))continue;
      if(Math.hypot(L.g.position.x-a.g.position.x,L.g.position.z-a.g.position.z)>150)continue;
      a.leader=L;a.off=a.wgOff?a.wgOff.clone():new THREE.Vector3(R(-3,3),0,-R(2.5,5));a.wgFlieht=null}
  }
  return _ua.apply(this,arguments)}}
