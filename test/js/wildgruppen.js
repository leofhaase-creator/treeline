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
  daempferWeg:50,gid:0,offenMax:.3,fehlXp:150};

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
// Fehlabschuss führendes Muttertier: keine Punkte mehr, sondern −150 XP (Story-Modus) und wie bisher −300 $; für dieses Stück gibt es beim Bergen keine XP
{const _b=bagIt;bagIt=function(a){
  const mut=a&&WG_MUTTER.includes(a.kk)&&!a.k.free(a),s0=score;let r=_b.apply(this,arguments);
  if(mut&&a.rep){const lg=typeof legalOn!=='function'||legalOn(W(),a),pNeu=lg?0:-30;
    if(!a.rep.pend)score=s0+pNeu;a.rep.p=pNeu;a.tlmXp=1;
    let xp=0;try{if(typeof TLPROG!=='undefined'&&TLPROG.story()&&TLPROG.xpAbzug)xp=TLPROG.xpAbzug(WG.fehlXp,'Fehlabschuss')}catch(x){}
    a.rep.xp=-xp;if(xp)a.rep.how+=' · −'+xp+' XP';
    if(typeof r==='string')r=r.replace(' · −40 · ',xp?' · −'+xp+' XP · ':' · ').replace(/· \+?-?\d+ Punkte und /,'· '+(xp?'−'+xp+' XP, ':''));
    if(typeof renderHud==='function')renderHud()}
  return r}}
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

// ---------- Zustand + Nervosität (Fernglas) ----------
// Nervosität 0…1 (grün → rot) aus der Wahrnehmung (a.aware) und dem Verhalten. Zustände:
// entspannt (äst/steht) · ziehend · neugierig (äugt her) · aufmerksam (sichert) · beunruhigt (schreckt/stampft) · flüchtig · krank
function wgNervos(a){
  if(!a||a.state==='down')return 0;
  if(a.state==='flee'||a.state==='deathrun')return 1;
  let n=Math.max(0,Math.min(1,a.aware||0));
  if(a.state==='alert')n=Math.max(n,.9);
  if(a.state==='stand'&&a.after==='flee')n=Math.max(n,.85);
  if(a.dfSichern>0)n=Math.max(n,.55);
  if(a.wounded)n=Math.max(n,.7);
  return n}
function wgZustand(a){
  if(!a||a.state==='down')return null;
  if(a.wounded)return 'krank';
  if((a.state==='flee'||a.state==='deathrun'||(a.state==='stand'&&a.after==='flee'))&&!(a.dfSichern>0))return 'flüchtig';
  if(a.state==='alert')return 'beunruhigt';
  const n=a.aware||0;
  if(n>=.75)return 'beunruhigt';
  if(n>=.45||a.dfSichern>0||(a.state==='stand'&&n>.3))return 'aufmerksam';
  if(n>=.15)return 'neugierig';
  if(a.state==='walk'||a.state==='leave')return 'ziehend';
  return 'entspannt'}
const WG_ZTXT={entspannt:['entspannt – äst','#9fd38a'],ziehend:['ziehend','#b9d98a'],neugierig:['neugierig – äugt her','#d8d36a'],
  aufmerksam:['aufmerksam – sichert','#e2c13a'],beunruhigt:['beunruhigt – stampft','#f0953a'],'flüchtig':['flüchtig','#ff6a4a'],krank:['krank','#d77be6']};
function wgZText(a,z){
  if(z==='entspannt'&&a.state==='stand')return 'entspannt – steht';
  if(z==='beunruhigt'&&a.k.body==='reh')return 'beunruhigt – schreckt';
  if(z==='krank')return a.nsLiegt?'krank – hat sich niedergetan':(a.state==='flee'||a.state==='deathrun')?'krank – flüchtig':'krank – steht schlecht';
  return WG_ZTXT[z][0]}
// Karte im Fernglas: führend / nicht führend (Muttertiere), Zustand, Nervositäts-Balken
{const _sc=showCard;showCard=function(a){_sc.apply(this,arguments);
  const c=$('card');if(!c)return;
  let f=document.getElementById('cFuehr'),z=document.getElementById('cZust'),nv=document.getElementById('cNerv');
  if(!z){f=document.createElement('div');f.id='cFuehr';f.style.cssText='font-size:14px;font-weight:700;margin-top:2px';
    z=document.createElement('div');z.id='cZust';z.style.cssText='font-size:13px;font-weight:600;margin-top:4px';
    nv=document.createElement('div');nv.id='cNerv';nv.style.cssText='display:flex;align-items:center;gap:6px;font-size:11px;opacity:.9;margin-top:3px';
    nv.innerHTML='<span>Nervosität</span><span style="flex:1;height:6px;border-radius:3px;background:linear-gradient(90deg,#4caf50,#e2c13a 50%,#e2553a);position:relative;min-width:90px"><i style="position:absolute;top:-3px;width:4px;height:12px;border-radius:2px;background:#fff;box-shadow:0 0 3px #000;left:0"></i></span>';
    const ref=$('cFree');if(ref&&ref.parentNode===c){c.insertBefore(f,ref.nextSibling);c.insertBefore(z,$('cHp')||null);c.insertBefore(nv,$('cHp')||null)}else{c.appendChild(f);c.appendChild(z);c.appendChild(nv)}}
  const glas=optKind==='glass',zz=glas?wgZustand(a):null;
  // führend nur, wenn angesprochen
  if(glas&&a.known&&a.state!=='down'&&WG_MUTTER.includes(a.kk)){const fu=a.fuehrend!=null?a.fuehrend:wgFuehrend(a);f.textContent=fu?'führend':'nicht führend';f.style.color=fu?'var(--bad,#e2553a)':'var(--ok,#7fb069)';f.style.display='block'}
  else f.style.display='none';
  if(!zz){z.style.display='none';nv.style.display='none';return}
  z.textContent='Zustand: '+wgZText(a,zz);z.style.color=WG_ZTXT[zz][1];z.style.display='block';
  const n=wgNervos(a);nv.lastChild.firstChild.style.left='calc('+Math.round(n*100)+'% - 2px)';nv.style.display='flex'}}
// Haltung passend zum Zustand (nach der normalen Bewegung; wirkt auch bei den 3D-Modellen über hp/hd/legs)
{const _ua=updateAnimals;updateAnimals=function(dt){
  for(const a of animals)if(a.wgZ==='neugierig'&&a.state==='graze')a.sich=Math.max(a.sich||0,.3);   // neugierig: beim Äsen den Kopf heben
  const r=_ua.apply(this,arguments),k=Math.min(1,dt*6);
  for(const a of animals){if(a.state==='down'||a.removed||a.nsLiegt||!a.hp)continue;
    const z=wgZustand(a),t=a.t,pz=a.pz||{ph:0},ruht=a.state==='graze'||a.state==='stand';
    if(z==='beunruhigt'&&a.wgZ!=='beunruhigt'&&a.k.body==='reh'&&schreckT<=0&&Math.random()<.6){schreckT=3;schreck(a.g.position)}
    a.wgZ=z;
    if(z==='neugierig'){
      if(ruht){a.hp.rotation.x+=(t.tilt-.24-a.hp.rotation.x)*k;a.hd.rotation.x+=(t.headTilt-a.hd.rotation.x)*k}
      if(ruht||a.state==='walk')lookAtPlayer(a,Math.min(1,dt*6))}
    else if(z==='beunruhigt'&&(ruht||a.state==='alert')){
      a.hp.rotation.x+=(t.tilt-.38-a.hp.rotation.x)*k;a.hd.rotation.x+=(t.headTilt-a.hd.rotation.x)*k;
      // Vorderlauf heben und aufstampfen (etwa alle 1,6 s)
      a.wgSt=(a.wgSt||pz.ph||0)+dt;const ph=(a.wgSt%1.6)/1.6,s=ph<.3?Math.sin(ph/.3*Math.PI):0,L=a.legs&&a.legs.find(l=>l.front);
      if(L&&s>0){L.hip.rotation.x=L.hb-.5*s;L.knee.rotation.x=L.kb+1.1*s}}
    else if(z==='krank'&&ruht){a.hp.rotation.x+=(t.tilt+.3-a.hp.rotation.x)*k;a.hd.rotation.x+=(t.headTilt+.15-a.hd.rotation.x)*k}
  }
  return r}}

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
