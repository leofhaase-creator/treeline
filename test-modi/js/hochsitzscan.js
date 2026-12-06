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
function loadHochsitz(){
  if(HS.loading||HS.ready||typeof fetch!=='function')return;HS.loading=true;
  const dec=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
  fetch('models/hochsitz.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(D=>{
    const TL=new THREE.TextureLoader(),lin=t=>{if(THREE.LinearEncoding)t.encoding=THREE.LinearEncoding;return t};
    const tex=lin(TL.load('models/hochsitz_2k.jpg'));
    const G=new THREE.Group();G.name='hochsitzScan';
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(dec(D.v,Float32Array),3));g.setAttribute('uv',new THREE.BufferAttribute(dec(D.uv,Float32Array),2));
    g.setIndex(new THREE.BufferAttribute(dec(D.i,Uint32Array),1));g.computeVertexNormals();
    // Fenster-Ausschnitt: gedrehte Kästen je Fenster
    const {Y0,Y1}=HSK,CUT=HS.walls.filter(w=>w.win).map(w=>{const tc=(w.win.t0+w.win.t1)/2,c=w.p0.clone().add(w.a.clone().multiplyScalar(tc)).add(w.n.clone().multiplyScalar(.02));
      return {c:new THREE.Vector3(c.x,(Y0+Y1)/2,c.y),a:new THREE.Vector3(w.a.x,0,w.a.y),n:new THREE.Vector3(w.n.x,0,w.n.y),h:new THREE.Vector3((w.win.t1-w.win.t0)/2,(Y1-Y0)/2,.14)}});
    const cutShader=s=>{s.uniforms.cC={value:CUT.map(c=>c.c)};s.uniforms.cA={value:CUT.map(c=>c.a)};s.uniforms.cN={value:CUT.map(c=>c.n)};s.uniforms.cH={value:CUT.map(c=>c.h)};
      s.vertexShader='varying vec3 vHs;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vHs=position;');
      s.fragmentShader='varying vec3 vHs;uniform vec3 cC[5];uniform vec3 cA[5];uniform vec3 cN[5];uniform vec3 cH[5];\n'+s.fragmentShader.replace('void main() {',
        'void main() {\n for(int i=0;i<5;i++){vec3 d=vHs-cC[i];if(abs(dot(d,cA[i]))<cH[i].x&&abs(d.y)<cH[i].y&&abs(dot(d,cN[i]))<cH[i].z)discard;}')};
    const m=new THREE.MeshStandardMaterial({map:tex,roughness:.95,metalness:0});m.onBeforeCompile=cutShader;m.customProgramCacheKey=()=>'hochsitz-fenster';
    const scan=new THREE.Mesh(g,m);scan.castShadow=true;scan.receiveShadow=true;G.add(scan);
    if(THREE.MeshDepthMaterial){const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});dm.onBeforeCompile=cutShader;dm.customProgramCacheKey=()=>'hochsitz-fenster-d';scan.customDepthMaterial=dm}
    // Innenraum
    const wallTex=lin(hsPlankTex([128,108,84],7)),floorTex=lin(hsPlankTex([112,94,72],3)),darkTex=lin(hsPlankTex([92,78,62],11));
    const wood=(t,rx,ry)=>{const c=t.clone();c.needsUpdate=true;if(c.repeat)c.repeat.set(rx,ry);return new THREE.MeshStandardMaterial({map:c,roughness:.92,metalness:0})};
    const wm=wood(wallTex,2.4,1.6),fm=wood(floorTex,2,2),dm2=wood(darkTex,1,1),cm=wood(darkTex,2,2),sill=wood(floorTex,1,.2);
    const {FLOOR,CEIL,WI,TH}=HSK;
    const board=(w,s0,s1,y0,y1,d0,d1,mat)=>{const mm=new THREE.Mesh(new THREE.BoxGeometry(s1-s0,y1-y0,d1-d0),mat);
      const c=w.p0.clone().add(w.a.clone().multiplyScalar((s0+s1)/2)).sub(w.n.clone().multiplyScalar((d0+d1)/2));
      mm.position.set(c.x,(y0+y1)/2,c.y);mm.rotation.y=-Math.atan2(w.a.y,w.a.x);mm.castShadow=true;mm.receiveShadow=true;G.add(mm);return mm};
    // Rahmen ragen 1,2 cm in die Öffnung und 10 cm nach außen: sie decken die Schnittkanten des Scans ab (kein Flimmern)
    // Nachbarfenster: Bretter je Fenster um 3 mm in der Höhe versetzt (keine gleich hohen Flächen, die sich an den Ecken überlappen)
    const o=.012,out=-.088;
    for(const w of HS.walls){const d0=WI,d1=WI+TH,s0=-.015,s1=w.L+.015;
      if(!w.win){board(w,s0,s1,FLOOR,CEIL,d0,d1,wm);continue}
      const {t0,t1}=w.win,dy=w.idx*.003;
      board(w,s0,s1,FLOOR,Y0,d0,d1,wm);board(w,s0,s1,Y1,CEIL,d0,d1,wm);board(w,s0,t0,Y0,Y1,d0,d1,wm);board(w,t1,s1,Y0,Y1,d0,d1,wm);
      board(w,t0-.045,t0+o,Y0,Y1,out,d1+.004,dm2);board(w,t1-o,t1+.045,Y0,Y1,out,d1+.004,dm2);board(w,t0-.045,t1+.045,Y1-o-dy,Y1+.04-dy,out,d1+.004,dm2);
      board(w,t0-.045,t1+.045,Y0-.035+dy,Y0+o+dy,out,.18,sill)}
    {const sh=new THREE.Shape();HSK.poly.forEach((p,i)=>{const x=p[0]*.95,z=p[1]*.95;i?sh.lineTo(x,-z):sh.moveTo(x,-z)});
     const fl=new THREE.Mesh(new THREE.ShapeGeometry(sh),fm);fl.rotation.x=-Math.PI/2;fl.position.y=FLOOR;fl.receiveShadow=true;G.add(fl);
     const ce=new THREE.Mesh(new THREE.ShapeGeometry(sh),cm);ce.rotation.x=Math.PI/2;ce.position.y=CEIL;G.add(ce)}
    // Tür (Rückwand)
    {const back=HS.walls.find(w=>w.n.x<-.9),mid=back.L/2,dd=WI+TH;HS.door={w:back,s0:mid-.44,s1:mid+.44};
     board(back,mid-.44,mid-.39,FLOOR,FLOOR+1.85,dd,dd+.03,dm2);board(back,mid+.39,mid+.44,FLOOR,FLOOR+1.85,dd,dd+.03,dm2);board(back,mid-.44,mid+.44,FLOOR+1.82,FLOOR+1.87,dd,dd+.03,dm2);
     for(const y of [.25,1.6])board(back,mid-.38,mid+.38,FLOOR+y-.05,FLOOR+y+.05,dd,dd+.035,dm2);
     const br=board(back,mid-.06,mid+.06,FLOOR+.3,FLOOR+1.55,dd,dd+.035,dm2);br.rotation.z=.48;
     board(back,mid+.22,mid+.36,FLOOR+1.02,FLOOR+1.06,dd+.03,dd+.07,new THREE.MeshStandardMaterial({color:0x2a2a2a,roughness:.5,metalness:.6}))}
    // Bank
    {const bm=wood(floorTex,.6,.6),by=FLOOR+.45,x0=-.716+WI+TH,B=(w,h,d,x,y,z,mt)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mt);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;G.add(b)};
     B(.36,.045,1.2,x0+.2,by,0,bm);for(const z of [-.52,.52])B(.32,.45,.04,x0+.2,FLOOR+.225,z,dm2)}
    // Klappen
    HS.flaps=[];
    for(const w of HS.walls){if(!w.win)continue;const {t0,t1}=w.win,len=t1-t0+.04,h=Y1-Y0+.06;
      const ft=lin(TL.load('models/klappe_'+w.idx+'.jpg')),front=new THREE.MeshStandardMaterial({map:ft,roughness:.95}),back=wood(darkTex,len,.5);
      const r=new THREE.Vector3(w.n.y,0,-w.n.x),n3=new THREE.Vector3(w.n.x,0,w.n.y),basis=new THREE.Matrix4().makeBasis(r,new THREE.Vector3(0,1,0),n3);
      const hc=w.p0.clone().add(w.a.clone().multiplyScalar((t0+t1)/2)).add(w.n.clone().multiplyScalar(.1));
      const piv=new THREE.Group();piv.quaternion.setFromRotationMatrix(basis);piv.position.set(hc.x,Y1+.045,hc.y);G.add(piv);
      const hinge=new THREE.Group();piv.add(hinge);
      const pl=new THREE.Mesh(new THREE.BoxGeometry(len,h,.025),[back,back,back,back,front,back]);pl.position.set(0,-h/2,.0125);pl.castShadow=true;pl.receiveShadow=true;hinge.add(pl);
      HS.flaps[w.idx]=hinge}
    HS.g=G;G.rotation.y=Math.PI/2;G.updateMatrixWorld(true);scene.add(G);HS.ready=true;HS.loading=false;hsPlace();
  }).catch(e=>{HS.loading=false;console.warn('Hochsitz-Scan nicht geladen',e)});
}
// Kanzel an den Platz des alten Hochsitzes, Front zum Revier (−z)
function hsPlace(){if(!HS.g)return;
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
        else if(HS.door&&w===HS.door.w&&h.t>HS.door.s0&&h.t<HS.door.s1&&h.y<HSK.FLOOR+1.95)t={k:'door',label:'Abbaumen'}}}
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
        if(dist<2.6&&(vx*d.x+vz*d.z)/(dist*hl+1e-6)>Math.cos(.8))t={k:'ladder',label:'Aufbaumen'}}}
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
