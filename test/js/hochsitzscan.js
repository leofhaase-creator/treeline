'use strict';
// ===================== Hochsitz aus dem Foto-Scan (Waldlichtung) =====================
// Kanzel: Rückwand mit Tür, zwei Seiten, zwei Schrägen, Front – vermessen aus dem Scan. Fenster per Shader ausgeschnitten,
// Klappen außen oben angeschlagen. Innen: Bretterwände, Boden, Decke, Tür, Bank, Auflagebretter.
const HSK={poly:[[-.716,.702],[.306,.702],[.718,.29],[.718,-.29],[.306,-.702],[-.716,-.702]],
  win:[{p0:[-.716,.702],t0:.27,t1:.93},{p0:[.306,.702],t0:.07,t1:.51},{p0:[.718,.29],t0:.07,t1:.51},{p0:[.718,-.29],t0:.07,t1:.51},{p0:[.306,-.702],t0:.086,t1:.756}],
  Y0:5.27,Y1:5.73,FLOOR:4.43,CEIL:6.25,WI:.035,TH:.03,EYE:[-.36,5.55,0],LADDER:[-2.75,0,-.42],STAND:[-3.45,0,-.42]};
const HS={g:null,ready:false,loading:false,walls:[],flaps:[],open:[false,false,true,false,false],openT:[0,0,1,0,0],door:null};
const isIsle=()=>MP.mode==='pirsch'&&cfg.map==='insel';
const hsActive=()=>HS.ready&&((MP.mode==='ansitz'&&cfg.map==='mittel')||(isIsle()&&ISLE.cur!=null&&!(typeof LODGE!=='undefined'&&LODGE.in)));
const hsSeated=()=>hsActive()&&!PL.onFoot;
function hsPlankTex(base,seed){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext&&c.getContext('2d');
  if(x){let s=seed||1;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;const n=5;
    for(let i=0;i<n;i++){const w=256/n,l=.85+rnd()*.3;x.fillStyle='rgb('+Math.round(base[0]*l)+','+Math.round(base[1]*l)+','+Math.round(base[2]*l)+')';x.fillRect(i*w,0,w,256);
      for(let k=0;k<30;k++){x.strokeStyle='rgba(0,0,0,'+(.04+rnd()*.07)+')';x.lineWidth=.5+rnd();const xx=i*w+rnd()*w;x.beginPath();x.moveTo(xx,0);x.bezierCurveTo(xx+rnd()*4-2,90,xx+rnd()*4-2,170,xx,256);x.stroke()}
      x.fillStyle='rgba(15,10,6,.75)';x.fillRect(i*w,0,2,256)}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
function hsBuildWalls(){
  const P=HSK.poly.map(p=>new THREE.Vector2(p[0],p[1]));HS.walls=[];
  for(let i=0;i<6;i++){const p0=P[i],p1=P[(i+1)%6],L=p0.distanceTo(p1),a=p1.clone().sub(p0).normalize();const n=new THREE.Vector2(a.y,-a.x);
    if(n.dot(p0.clone().add(p1).multiplyScalar(.5))<0)n.negate();
    const wi=HSK.win.findIndex(q=>Math.abs(q.p0[0]-p0.x)<1e-3&&Math.abs(q.p0[1]-p0.y)<1e-3);
    HS.walls.push({p0,p1,L,a,n,win:wi>=0?{t0:HSK.win[wi].t0,t1:HSK.win[wi].t1}:null,idx:wi})}
}
hsBuildWalls();
// Liste 3 (12.12.2026): Die alte Scan-Kanzel (models/hochsitz.json) ist aus dem Spiel. An den drei Kanzel-Plätzen stehen jetzt die kleinen
// Hochsitze aus dem Bauen-Update (ISLE.kanz[].typ: Dickung + Waldwiese „Hochsitz Spitzdach“, Feldwiese „Ansitz Wellblech“).
// Sitz, Leiter und Stand kommen aus den Modell-Maßen (Front −z, Leiter hinten +z). Keine Fenster mehr: man schießt frei nach vorn,
// abbaumen: nach unten oder nach hinten schauen. HS.g ist die Kanzel, auf der man sitzt (bzw. zuletzt saß); HS.kg = alle drei.
const HS_NEU={EYE:[0,4.75,-.45],LADDER:[0,0,2.4],STAND:[0,0,3.4]};
function loadHochsitz(){
  if(HS.loading||HS.ready)return;HS.loading=true;HS.walls.length=0;HS.door=null;HS.open=[true,true,true,true,true];HS.openT=[1,1,1,1,1];
  Object.assign(HSK,HS_NEU);
  (function warte(){
    if(typeof BAU==='undefined'||typeof isleG==='undefined'||!BAU.laden){setTimeout(warte,300);return}
    const es=ISLE.kanz.map(k=>BAU.laden(k.typ));if(es.some(e=>e.fail)){HS.loading=false;console.warn('Kanzel-Modell fehlt');return}
    if(!es.every(e=>e.ready)){setTimeout(warte,300);return}
    HS.kg=ISLE.kanz.map((k,i)=>{const G=new THREE.Group();G.name='kanzel_'+k.id;G.add(es[i].scene.clone(true));isleG.add(G);return G});
    HS.g=HS.kg[ISLE.cur||0];HS.ready=true;HS.loading=false;hsPlace()})();
}
// Kanzel an den Platz des alten Hochsitzes, Front zum Revier (−z)
function hsPlace(){if(!HS.g)return;
  if(HS.kg){HS.g=HS.kg[ISLE.cur!=null?ISLE.cur:0]||HS.g;if(typeof hochsitz!=='undefined')hochsitz.visible=false;
    ISLE.kanz.forEach((k,i)=>{const G=HS.kg[i];if(!G)return;G.position.set(k.x,heightAt(k.x,k.z),k.z);G.rotation.y=k.yaw;G.visible=isIsle();G.updateMatrixWorld(true)});
    if(isIsle()&&ISLE.cur!=null&&!PL.onFoot)hsSeat();return}
  if(isIsle()){const k=ISLE.kanz[ISLE.cur||0];HS.g.visible=true;if(typeof hochsitz!=='undefined')hochsitz.visible=false;
    HS.g.position.set(k.x,heightAt(k.x,k.z),k.z);HS.g.rotation.y=Math.PI/2+k.yaw;HS.g.updateMatrixWorld(true);
    if(typeof isleKanzelClones==='function')isleKanzelClones();if(!PL.onFoot)hsSeat();return}
  const on=MP.mode==='ansitz'&&cfg.map==='mittel';HS.g.visible=on;if(typeof hochsitz!=='undefined')hochsitz.visible=MP.mode==='ansitz'&&!on;
  HS.g.rotation.y=Math.PI/2;HS.g.position.set(0,heightAt(0,0),0);HS.g.updateMatrixWorld(true);if(typeof isleKanzelClones==='function')isleKanzelClones();if(on&&!PL.onFoot)hsSeat()}
const hsYaw=()=>isIsle()?ISLE.kanz[ISLE.cur||0].yaw:0;
const hsW=v=>HS.g.localToWorld(new THREE.Vector3(v[0],v[1],v[2]));
function hsSeat(){const e=hsW(HSK.EYE);cam.position.copy(e)}
function hsToLocal(v){return HS.g.worldToLocal(v.clone())}
// Blickstrahl (Welt) → erste Kanzelwand von innen: {wall,t,y,s}
function hsWallHit(o,d){
  const lo=hsToLocal(o),ld=hsToLocal(o.clone().add(d)).sub(lo);let best=null;
  for(const w of HS.walls){const nx=w.n.x,nz=w.n.y,den=ld.x*nx+ld.z*nz;if(den<=1e-6)continue;
    const s=((w.p0.x*nx+w.p0.y*nz)-(lo.x*nx+lo.z*nz))/den;if(s<0||(best&&s>=best.s))continue;
    const px=lo.x+ld.x*s,pz=lo.z+ld.z*s,y=lo.y+ld.y*s,t=(px-w.p0.x)*w.a.x+(pz-w.p0.y)*w.a.y;
    if(t<-.02||t>w.L+.02)continue;best={wall:w,t,y,s}}
  return best;
}
// Schuss aus der Kanzel: geht er durch ein offenes Fenster?
function hsShotBlocked(o,d){
  if(!hsSeated())return null;const h=hsWallHit(o,d);if(!h)return null;
  if(h.y<HSK.FLOOR||h.y>HSK.CEIL+.4)return null;
  const w=h.wall;if(w.win&&h.t>w.win.t0&&h.t<w.win.t1&&h.y>HSK.Y0&&h.y<HSK.Y1&&HS.open[w.idx])return null;
  return {point:o.clone().addScaledVector(d,h.s),closed:!!(w.win&&h.t>w.win.t0&&h.t<w.win.t1&&h.y>HSK.Y0&&h.y<HSK.Y1)};
}
function hsUpdateFlaps(dt){if(!HS.ready)return;for(let i=0;i<5;i++){const tgt=HS.open[i]?1:0;HS.openT[i]+=(tgt-HS.openT[i])*Math.min(1,dt*3);if(HS.flaps[i])HS.flaps[i].rotation.x=-HS.openT[i]*1.25}}
// ---------- Blick-Knopf: was der Punkt in der Mitte anschaut ----------
let actTarget=null;
function lookDir(){return new THREE.Vector3(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))}
function updateInteract(){
  let t=null;
  if(hsActive()&&started&&!ended&&!paused&&!searching&&optKind!=='scope'&&optKind!=='glass'){
    const o=cam.position.clone(),d=lookDir();
    if(!PL.onFoot){const h=hsWallHit(o,d);
      if(h&&h.s<1.6){const w=h.wall;
        if(w.win&&h.t>w.win.t0-.05&&h.t<w.win.t1+.05&&h.y>HSK.Y0-.15&&h.y<HSK.Y1+.15)t={k:'win',i:w.idx,label:HS.open[w.idx]?'Fenster zu':'Fenster auf'};
        else if(HS.door&&w===HS.door.w&&h.t>HS.door.s0&&h.t<HS.door.s1&&h.y<HSK.FLOOR+1.95)t={k:'door',label:'Abbaumen'}}
      // neue Kanzeln (Liste 3): abbaumen, wenn man nach unten oder nach hinten schaut
      if(!t&&HS.kg){let dy=yaw-hsYaw();dy=Math.atan2(Math.sin(dy),Math.cos(dy));if(pitch<-.42||Math.abs(dy)>2.2)t={k:'door',label:'Abbaumen'}}}
    else{
      // Stück bergen: liegendes Stück nah und im Blick
      let best=null;
      for(const a of animals){if(a.state!=='down'||a.harvested)continue;const p=a.g.position.clone();p.y+=.3;const v=p.sub(o),dist=v.length();if(dist>4)continue;
        v.normalize();const ang=Math.acos(clamp(v.x*d.x+v.y*d.y+v.z*d.z,-1,1));if(ang<.5&&(!best||ang<best.ang))best={a,ang}}
      if(isIsle())best=null; // auf der Insel birgt der eigene Bergen-Knopf
      const an=!best&&anschussTarget(o,d);
      if(best)t={k:'bergen',a:best.a,label:'Stück bergen'};
      else if(an)t={k:'ans',s:an,label:an.done?'Anschuss nochmal ansehen':'Anschuss untersuchen'};
      else{const L=hsW(HSK.LADDER),vx=L.x-o.x,vz=L.z-o.z,dist=Math.hypot(vx,vz),hl=Math.hypot(d.x,d.z)||1;
        if(dist<2.6&&(vx*d.x+vz*d.z)/(dist*hl+1e-6)>Math.cos(.8))t={k:'ladder',label:'Aufbaumen'+(typeof SITZNAME!=='undefined'&&isIsle()&&ISLE.kanz[ISLE.cur]?' ('+ISLE.kanz[ISLE.cur].name+')':'')}}}
  }
  actTarget=t;const b=$('act');
  if(!t){if(b.style.display!=='none')b.style.display='none';return}
  if(b.textContent!==t.label)b.textContent=t.label;if(b.style.display!=='grid')b.style.display='grid';
}
function fadeDo(fn){const f=$('fade');f.classList.add('on');setTimeout(()=>{fn();setTimeout(()=>f.classList.remove('on'),80)},420)}
function doAct(){const t=actTarget;if(!t)return;
  if(t.k==='win'){HS.open[t.i]=!HS.open[t.i];clothSound&&clothSound();msg(HS.open[t.i]?'Fenster geöffnet':'Fenster geschlossen',1.4)}
  else if(t.k==='door')fadeDo(()=>{PL.onFoot=true;const s=hsW(HSK.STAND);PL.x=s.x;PL.z=s.z;yaw=hsYaw();pitch=-.1;optWant=null;document.body.classList.add('walk');
    // Wild in der Nähe hört dich abbaumen
    for(const a of animals)if(a.state!=='down'&&a.g.position.distanceTo(cam.position)<90)startle(a,R(.2,1));
    msg('Abgebaumt – links ziehen zum Gehen. Zum Weiterjagen zurück auf den Sitz.',4)})
  else if(t.k==='ladder')fadeDo(()=>{PL.onFoot=false;document.body.classList.remove('walk');hsSeat();yaw=hsYaw();pitch=-.08;
    if(isIsle()){const k=ISLE.kanz[ISLE.cur];PL.x=k.x;PL.z=k.z;PL.moving=false;PL.noise=0;PL.crouch=false;if(typeof setProne==='function'&&PL.prone)setProne(false);placeSun(k.x,k.z);scatterGrass(k.x,k.z,52,grassFilter);msg(k.name+' · '+k.kurz,2.6)}
    else msg('Wieder auf dem Sitz',1.6)})
  else if(t.k==='bergen'){harvestA=t.a;collectAnimal(t.a)}
  else if(t.k==='ans'){if(t.s.done)showAnschuss(t.s);else searchAnschuss(t.s)}
}
