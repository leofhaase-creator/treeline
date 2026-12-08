'use strict';
// ===================== Nachsuche mit Wundbett (Update 12/2026, nur auf der Insel) =====================
// - Ein krank geschossenes Stück flüchtet in den Wald und tut sich dort nieder (Wundbett: niedergedrücktes Gras/Laub, etwas Schweiß).
//   Die Schweißspur führt dorthin. Tödlich getroffen → es verendet im Wundbett (bergbar wie bisher).
//   Noch genug Leben → nach einer Weile steht es auf und flüchtet weiter ins nächste Wundbett (höchstens 3).
//   Wird es im Wundbett hochgemacht, flüchtet es ebenfalls ins nächste Wundbett.
// - Keine Sofortstrafe. Strafe (keine Punkte mehr: −100 XP im Story-Modus und −300 $) nur, wenn man innerhalb von 10 echten Minuten
//   nach dem Schuss nicht beim Anschuss UND beim ersten Wundbett war (je 5 m). Endet die Jagd vorher, zählt der Stand bis dahin.
// Hängt sich an updateAnimals / updateHealth / endHunt / clearBlood (wird nach den anderen Spiel-Skripten geladen).
const NSU={liste:[],betten:[],umkreis:5,frist:10*60*1000,strafeXp:100,strafeUsd:300,maxBetten:3,ruhe:[60,120],checkT:0};   // Frist in echten Millisekunden
function nsuAn(){return typeof isIsle==='function'&&isIsle()&&!(typeof STUT!=='undefined'&&STUT.on)}
function nsuJetzt(){return Date.now()}   // echte Zeit (Frist 10 Minuten, läuft auch bei Pause/Schlafen weiter)
// ---------- Wundbett-Platz: im Wald, weg vom Jäger ----------
function nsuBettPlatz(a,erstes){
  const p=a.g.position,o=cam.position,base=Math.atan2(p.x-o.x,p.z-o.z);
  for(let k=0;k<26;k++){const an=base+(k%2?1:-1)*.28*Math.ceil(k/2)+R(-.2,.2),d=erstes?R(60,140):R(80,170),x=p.x+Math.sin(an)*d,z=p.z+Math.cos(an)*d;
    if(Math.hypot(x,z)>ISL*.93||!landOK(x,z))continue;if(k<20&&forestD(x,z)<.6)continue;return new THREE.Vector3(x,0,z)}
  return null}
// ---------- Wundbett sichtbar machen ----------
// Mulde: weicher dunkler Fleck (niedergedrücktes Gras/Laub) mit Flecken, Rand läuft aus
const NSU_MULDE=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext&&c.getContext('2d');
  if(x){const g=x.createRadialGradient(64,64,6,64,64,63);g.addColorStop(0,'rgba(48,40,20,.95)');g.addColorStop(.62,'rgba(62,52,26,.85)');g.addColorStop(.8,'rgba(120,104,58,.55)');g.addColorStop(1,'rgba(120,104,58,0)');
    x.fillStyle=g;x.fillRect(0,0,128,128);for(let i=0;i<140;i++){const r=Math.sqrt(Math.random())*48,an=Math.random()*6.28;x.fillStyle=Math.random()<.5?'rgba(30,24,12,.5)':'rgba(140,122,70,.45)';x.fillRect(64+Math.cos(an)*r,64+Math.sin(an)*r,R(2,5),R(1,3))}}
  return new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3})})();
const NSU_HALM=new THREE.MeshLambertMaterial({color:0x6f6236,side:THREE.DoubleSide});
function nsuBettZeigen(a){
  const p=a.g.position,ry=a.g.rotation.y,sz=Math.max(1.3,a.t.len*a.s*1.5),h0=heightAt(p.x,p.z);
  const g=new THREE.Group();
  const flach=(geo,m,dy)=>{geo.rotateX(-Math.PI/2);geo.rotateY(ry);const pos=geo.attributes.position;for(let i=0;i<pos.count;i++)pos.setY(i,heightAt(p.x+pos.getX(i),p.z+pos.getZ(i))-h0+dy);const me=new THREE.Mesh(geo,m);me.renderOrder=2;g.add(me);return me};
  // dunkle, niedergedrückte Mulde, am Rand umgeknickte Halme
  {const geo=new THREE.PlaneGeometry(1,1,6,6);geo.scale(sz*.75,sz*1.15,1);flach(geo,NSU_MULDE,.035)}
  // umgeknickte Halme am Rand (flach nach außen gelegt)
  for(let i=0;i<20;i++){const an=i/20*6.283+R(-.15,.15),rx=Math.sin(an)*sz*.62*R(.42,.56),rz=Math.cos(an)*sz*R(.42,.56),l=R(.1,.26);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(.04,l),NSU_HALM);m.rotation.order='YXZ';m.rotation.set(-Math.PI/2+.2,ry+an+R(-.7,.7),0);
    const wx=Math.cos(ry)*rx+Math.sin(ry)*rz,wz=-Math.sin(ry)*rx+Math.cos(ry)*rz;m.position.set(wx,heightAt(p.x+wx,p.z+wz)-h0+.05,wz);g.add(m)}
  g.position.set(p.x,h0,p.z);scene.add(g);NSU.betten.push(g);
  while(NSU.betten.length>14){const o=NSU.betten.shift();scene.remove(o)}
  // etwas Schweiß im Bett
  const zone=(a.bleed&&a.bleed.zone)||'leg';
  if(typeof bloodDrop==='function')for(let i=0;i<RI(4,6);i++)bloodDrop(p.x+R(-.45,.45)*sz,p.z+R(-.45,.45)*sz,R(.2,.42),zone);
  return {x:p.x,z:p.z};
}
// ---------- Ablauf ----------
function nsuEintrag(a){return NSU.liste.find(e=>e.a===a)}
function nsuNieder(a){
  a.state='stand';a.wait=1e9;a.after='stand';a.v=0;a.nsZiel=null;a.nsLiegt=true;a.nsBetten=(a.nsBetten||0)+1;a.aware=Math.min(a.aware,.2);
  a.nsAuf=a.hpFloor!=null&&a.hpFloor>=HP_DEATH&&a.nsBetten<NSU.maxBetten?time+R(NSU.ruhe[0],NSU.ruhe[1]):null;
  const b=nsuBettZeigen(a),e=nsuEintrag(a);if(e&&!e.bett)e.bett=b;
}
function nsuFlucht(a){
  const z=nsuBettPlatz(a,!a.nsBetten);if(!z)return false;
  a.nsLiegt=false;a.nsZiel=z;a.target=z.clone();a.state='flee';a.verhofft=true;a.fleeDist=0;
  if(a.bleed&&a.nsBetten)a.bleed.left=Math.max(a.bleed.left,90);   // nach dem Aufstehen wieder etwas Schweiß auf der Fährte
  return true}
{const _ua=updateAnimals;updateAnimals=function(dt){
  if(nsuAn())for(const a of animals){
    if(!a.wounded||a.state==='down'||a.removed||a.tutEx)continue;
    if(!nsuEintrag(a)&&a.anschuss)NSU.liste.push({a,name:a.k.name,age:a.ageLabel,dist:a.shotDist,ax:a.anschuss.x,az:a.anschuss.z,t0:nsuJetzt(),an:false,bettOK:false,bett:null,fertig:false});
    if(a.state==='flee'&&a.nsZiel&&a.target&&Math.hypot(a.target.x-a.nsZiel.x,a.target.z-a.nsZiel.z)>1)a.target=a.nsZiel.clone();   // Nachschuss/Schreck: Ziel bleibt das Wundbett
    if(a.state==='flee'&&!a.nsZiel)nsuFlucht(a);                       // neue Flucht (Schuss, hochgemacht) → nächstes Wundbett
    if(a.state==='flee'&&a.nsZiel&&Math.hypot(a.nsZiel.x-a.g.position.x,a.nsZiel.z-a.g.position.z)<2.5)nsuNieder(a);
    if(a.nsLiegt&&a.state!=='stand')a.nsLiegt=false;
    if(a.nsLiegt&&a.nsAuf&&time>a.nsAuf&&hpOf(a)>=HP_DEATH){a.nsAuf=null;nsuFlucht(a)}
  }
  const r=_ua.apply(this,arguments);
  // Haltung im Wundbett: niedergetan (Läufe untergeschlagen, Haupt oben)
  for(const a of animals)if(a.nsLiegt&&a.state==='stand'&&!a.removed){
    const s=a.s,t=a.t;a.g.position.y=heightAt(a.g.position.x,a.g.position.z)-t.leg*.55*s;a.g.rotation.x=.04;
    for(const L of a.legs){L.hip.rotation.x=L.hb+(L.front?-.25:.38);L.knee.rotation.x=L.kb+1.65}}
  return r}}
// todkrank: nicht irgendwo auf der Wiese stehen bleiben, sondern bis ins Wundbett weiterziehen
{const _uh=updateHealth;updateHealth=function(dt){const r=_uh.apply(this,arguments);
  if(nsuAn())for(const a of animals)if(a.wounded&&a.nsZiel&&a.state==='stand'&&a.wait>1e8&&!a.nsLiegt&&Math.hypot(a.nsZiel.x-a.g.position.x,a.nsZiel.z-a.g.position.z)>6){a.state='flee';a.target=a.nsZiel.clone()}
  nsuPruefen(dt);return r}}
// Spieler beim Anschuss / beim ersten Wundbett? Frist 10 echte Minuten
function nsuPruefen(dt,ende){
  if(!ende&&(NSU.checkT-=dt)>0)return;NSU.checkT=.4;
  const px=PL.x,pz=PL.z,zuFuss=PL.onFoot,jetzt=nsuJetzt();
  for(const e of NSU.liste){if(e.fertig)continue;
    if(!e.bett&&e.a.state==='down')e.bett={x:e.a.g.position.x,z:e.a.g.position.z};   // vor dem ersten Wundbett verendet / Fangschuss: dort zählt es
    if(zuFuss){if(Math.hypot(px-e.ax,pz-e.az)<=NSU.umkreis)e.an=true;if(e.bett&&Math.hypot(px-e.bett.x,pz-e.bett.z)<=NSU.umkreis)e.bettOK=true}
    if(e.an&&e.bettOK){e.fertig=true;e.ok=true;continue}
    if(ende||jetzt-e.t0>=NSU.frist){e.fertig=true;e.ok=false;nsuStrafe(e,ende)}}
}
function nsuStrafe(e,ende){
  const fehlt=[!e.an?'Anschuss':null,!e.bettOK?'Wundbett':null].filter(Boolean).join(' und ');
  // keine Punkte: XP (nur Story-Modus) und Geld
  let xp=0;try{if(typeof TLPROG!=='undefined'&&TLPROG.story()&&TLPROG.xpAbzug)xp=TLPROG.xpAbzug(NSU.strafeXp,'Nachsuche versäumt')}catch(x){}
  earn(-NSU.strafeUsd);
  report.push({name:e.name,age:e.age,kg:'–',how:'Nachsuche versäumt ('+fehlt+' nicht kontrolliert)'+(xp?' · −'+xp+' XP':''),dist:e.dist,p:0,usd:-NSU.strafeUsd,xp:-xp,bad:1});
  if(typeof renderHud==='function')renderHud();
  if(!ende)msg('Nachsuche versäumt: '+fehlt+' nicht kontrolliert · '+(xp?'−'+xp+' XP · ':'')+'−'+fmtD(NSU.strafeUsd),4);
}
{const _e=endHunt;endHunt=function(){try{if(nsuAn()||NSU.liste.some(e=>!e.fertig))nsuPruefen(0,true)}catch(x){console.warn('Nachsuche',x)}return _e.apply(this,arguments)}}
{const _c=clearBlood;clearBlood=function(){for(const o of NSU.betten)scene.remove(o);NSU.betten.length=0;NSU.liste.length=0;return _c.apply(this,arguments)}}
