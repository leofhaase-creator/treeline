'use strict';
// ===================== Treeline: Fahrzeuge im Spiel (Quad, Carry Pick-up, Truck) =====================
// Gekauft im Laden (S.vehicles enthält 'quad' / 'carry' / 'truck') → steht an der Lodge. Antippen bzw. E = einsteigen, Knopf bzw. E = aussteigen.
// Steuerung für alle gleich: Lenkrad links, Bremse und Gas rechts, Tacho unten Mitte. Kamera-Knopf (PC: V) wechselt Fahrersicht ↔ hinter dem Fahrzeug.
// Gemeinsame Logik für alle Fahrzeuge; Unterschiede stehen nur in FZT (Tempo, Beschleunigung, Maße, Sitz, Ladeplatz).
// Vorne = −z (wie yaw 0). Motoren sind laut: Wild hört sie weit (PL.noise hoch).
// Beim Spielstart (und nach dem Laden eines Spielstands) stehen alle Fahrzeuge nebeneinander vor der Lodge (FZ_PARK).
// VEHG = „das gerade wichtige Fahrzeug“: beim Fahren das gefahrene, zu Fuß das nächste gekaufte (für Wildkammer/Kirrung, die nur VEHG kennen).
const FZT={
  // hw/hl = halbe Breite/Länge (Kollision, Abstand), fz/rz = Vorder-/Hinterachse (z), track = Spurweite, eye = Fahreraugen, aussen = [Abstand, Höhe] der Kamera hinten
  quad:{id:'quad',name:'Quad',lang:'Quad MXU 550',file:'quad.b64.txt',vmax:40,VREV:8/3.6,WR:.31,STEER:.55,AC:3.6,BR:8.5,kg:300,plaetze:0,
    auf:'aufs Quad',vom:'vom Quad',der:'Das Quad',ein:'Aufsitzen',aus:'Absteigen',eye:[0,1.68,.2],pitch:-.36,aussen:[4.0,1.5],hw:.62,hl:1.1,track:1,fz:-.6,rz:.65,tacho:40},
  carry:{id:'carry',name:'Carry',lang:'Carry Pick-up',file:'carry.b64.txt',vmax:35,VREV:7/3.6,WR:.257,STEER:.6,AC:2.5,BR:7.5,kg:400,plaetze:5,
    auf:'auf den Carry',vom:'vom Carry',der:'Der Carry',ein:'Einsteigen',aus:'Aussteigen',eye:[-.33,1.3,-.62],pitch:-.1,aussen:[5.2,1.9],hw:.74,hl:1.73,track:1.24,fz:-.925,rz:.925,tacho:40,
    bed:{y:.56,x:0,z:[-.18,.22,.62,1.02,1.42]}},
  truck:{id:'truck',name:'Truck',lang:'Pick-up Truck',file:'truck.b64.txt',vmax:55,VREV:9/3.6,WR:.36,STEER:.6,AC:2.8,BR:8,kg:500,plaetze:3,
    auf:'auf den Truck',vom:'vom Truck',der:'Der Truck',ein:'Einsteigen',aus:'Aussteigen',eye:[-.39,1.37,.02],pitch:-.08,aussen:[6.4,2.2],hw:.87,hl:2.4,track:1.39,fz:-1.426,rz:1.426,tacho:60,
    bed:{y:.73,x:0,z:[1.05,1.6,2.15]}}};
for(const k in FZT){const t=FZT[k];t.VMAX=t.vmax/3.6;t.WB=t.rz-t.fz}
// Parkplätze vor der Lodge (relativ zur Tür, alle mit der Nase von der Lodge weg, nebeneinander ohne Überlappung)
const FZ_PARK={quad:[2.2,3.6],carry:[5.0,4.25],truck:[8.2,4.9]};
function fzMake(id){return {id,t:FZT[id],g:null,uni:{uSteer:{value:0},uSpin:{value:0}},ready:false,loading:false,owned:false,driving:false,
  x:0,z:0,h:0,v:0,y:0,pitch:0,roll:0,steer:0,spin:0,lastSave:0,wheels:[],lenk:null}}
const FZ={list:['quad','carry','truck'].map(fzMake),by:{},driving:null,kamera:'innen',hud:null};
for(const f of FZ.list)FZ.by[f.id]=f;
const FZQ=FZ.by.quad;
// wirksamer Abstand Spieler ↔ Fahrzeug: Quad ab Mitte, Pick-ups ab Karosserie + 1,1 m (damit dieselben Grenzen wie beim Quad passen)
function fzDist(f,x,z){const dx=x-f.x,dz=z-f.z;if(f.id==='quad')return Math.hypot(dx,dz);
  const s=Math.sin(f.h),c=Math.cos(f.h),lx=dx*c-dz*s,lz=dx*s+dz*c;return Math.hypot(Math.max(0,Math.abs(lx)-f.t.hw),Math.max(0,Math.abs(lz)-f.t.hl))+1.1}
function fzCur(){if(FZ.driving)return FZ.driving;let best=null,bd=1e9;const px=typeof PL!=='undefined'?PL.x:0,pz=typeof PL!=='undefined'?PL.z:0;
  for(const f of FZ.list){if(!f.ready||!f.owned)continue;const d=fzDist(f,px,pz);if(d<bd){bd=d;best=f}}return best||FZQ}
const VEHG=new Proxy({},{get(_,k){return fzCur()[k]},set(_,k,v){fzCur()[k]=v;return true}});
const QIN={gas:0,brake:0,wheel:0,wheelTouch:null};

// ---------- Parkplatz ----------
function fzParkSpot(id){const d=lodgeDoorWorld(),p=FZ_PARK[id]||[2,4];return {x:d.x+p[0],z:d.z+p[1],h:Math.PI}}
function vehDefaultPark(){return fzParkSpot('quad')}
function vehLoadPark(){return fzParkSpot(fzCur().id)}
function fzParkAll(){for(const f of FZ.list){if(!f.ready||f.driving)continue;const p=fzParkSpot(f.id);f.x=p.x;f.z=p.z;f.h=p.h;f.v=0;vehPose(1,f)}}
function vehSavePark(){try{localStorage.setItem('treeline-quad',JSON.stringify({x:+FZQ.x.toFixed(2),z:+FZQ.z.toFixed(2),h:+FZQ.h.toFixed(3)}))}catch(e){}}

// ---------- Quad: Räder und Lenker bewegen sich im Shader (ein Mesh) ----------
function vehMaterial(m,uni){uni=uni||FZQ.uni;
  m.onBeforeCompile=sh=>{
    sh.uniforms.uSteer=uni.uSteer;sh.uniforms.uSpin=uni.uSpin;
    sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
attribute vec2 _part;uniform float uSteer;uniform float uSpin;
vec3 qRotY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
vec3 qRotX(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
vec3 qRotAx(vec3 p,vec3 k,float a){float c=cos(a),s=sin(a);return p*c+cross(k,p)*s+k*dot(k,p)*(1.0-c);}
void qPart(inout vec3 p,inout vec3 n){
  float id=_part.x,w=_part.y;if(w<0.001)return;
  if(id<4.5){vec3 cen=vec3(id<1.5||(id>2.5&&id<3.5)?-0.5:0.5,0.31,id<2.5?-0.60:0.65);
    vec3 q=qRotX(p-cen,-uSpin),m=qRotX(n,-uSpin);if(id<2.5){q=qRotY(q,uSteer);m=qRotY(m,uSteer);}
    p=mix(p,q+cen,w);n=normalize(mix(n,m,w));
  }else{vec3 piv=vec3(0.0,0.95,-0.36),ax=normalize(vec3(0.0,1.0,0.42));
    vec3 q=qRotAx(p-piv,ax,uSteer)+piv,m=qRotAx(n,ax,uSteer);p=mix(p,q,w);n=normalize(mix(n,m,w));}
}`);
    sh.vertexShader=sh.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal = vec3( normal );vec3 _qp=position;qPart(_qp,objectNormal);\n#ifdef USE_TANGENT\nvec3 objectTangent = vec3( tangent.xyz );\n#endif')
      .replace('#include <begin_vertex>','vec3 transformed = _qp;');
  };m.needsUpdate=true;
}
const Q_HB_PIV=new THREE.Vector3(0,.95,-.36),Q_HB_AX=new THREE.Vector3(0,1,.42).normalize();
function vehGrip(side){return new THREE.Vector3(side*.37,1.2,-.24).sub(Q_HB_PIV).applyAxisAngle(Q_HB_AX,FZQ.steer*FZT.quad.STEER).add(Q_HB_PIV).applyMatrix4(FZQ.g.matrixWorld)}

// ---------- Pick-ups: Räder als eigene Teile (Lenken = Drehung um y, Rollen = Drehung um x), Lenkrad ----------
function fzPrepCar(f,root){
  root.traverse(o=>{if(o.isMesh){const m=o.material;m.metalness=0;m.roughness=Math.max(.6,m.roughness||.8);if(m.map){m.map.encoding=THREE.LinearEncoding;m.needsUpdate=true}
    if(m.name==='glas'){m.transparent=true;m.opacity=.16;m.depthWrite=false;o.renderOrder=3}}});
  f.wheels=['wheel_fl','wheel_fr','wheel_rl','wheel_rr'].map((n,k)=>{const w=root.getObjectByName(n);if(!w)return null;const sp=new THREE.Group();
    while(w.children.length)sp.add(w.children[0]);w.add(sp);return {steer:w,spin:sp,front:k<2}}).filter(Boolean);
  const l=root.getObjectByName('lenkrad');if(l)f.lenk={g:l,q0:l.quaternion.clone()};else fzInnenBauen(f,root);
}
// Carry: innen leer → Armaturenbrett, Tacho, Lenksäule, Lenkrad und Sitzbank selbst gebaut (dunkler Kunststoff)
function fzInnenBauen(f,root){
  const dk=new THREE.MeshStandardMaterial({color:0x2b2d2f,roughness:.85,metalness:0}),gr=new THREE.MeshStandardMaterial({color:0x4a4c4e,roughness:.9,metalness:0}),
    sitz=new THREE.MeshStandardMaterial({color:0x3a3530,roughness:.95,metalness:0});
  const G=new THREE.Group();G.name='innen';root.add(G);
  const box=(w,h,d,x,y,z,m,rx)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);if(rx)b.rotation.x=rx;G.add(b);return b};
  box(1.34,.14,.26,0,.93,-1.47,dk);box(1.34,.05,.3,0,1.0,-1.44,gr,-.18);     // Armaturenbrett mit Ablage
  box(.36,.13,.08,-.33,1.0,-1.3,dk,-.5);                                     // Haube über dem Tacho
  // Tacho-Scheibe (Leinwand-Textur)
  const cv=document.createElement('canvas');cv.width=256;cv.height=128;const x=cv.getContext('2d');x.fillStyle='#111';x.fillRect(0,0,256,128);
  for(const [cx,r] of [[86,50],[190,38]]){x.strokeStyle='#ddd';x.lineWidth=3;x.beginPath();x.arc(cx,72,r,Math.PI*.8,Math.PI*2.2);x.stroke();
    for(let i=0;i<=8;i++){const a=Math.PI*(.8+1.4*i/8);x.beginPath();x.moveTo(cx+Math.cos(a)*(r-9),72+Math.sin(a)*(r-9));x.lineTo(cx+Math.cos(a)*r,72+Math.sin(a)*r);x.stroke()}
    x.strokeStyle='#e8a64a';x.lineWidth=4;x.beginPath();x.moveTo(cx,72);x.lineTo(cx-r*.7,72-r*.3);x.stroke()}
  const tx=new THREE.CanvasTexture(cv);const pl=new THREE.Mesh(new THREE.PlaneGeometry(.3,.15),new THREE.MeshBasicMaterial({map:tx}));pl.position.set(-.33,.975,-1.335);pl.rotation.x=-.5;G.add(pl);
  // Lenksäule + Lenkrad (flach geneigt wie im Kleinlaster)
  const ax=new THREE.Vector3(0,.62,.78).normalize(),c=new THREE.Vector3(-.33,1.02,-1.1);
  const col=new THREE.Mesh(new THREE.CylinderGeometry(.03,.035,.4,10),dk);col.position.copy(c).addScaledVector(ax,-.2);col.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),ax);G.add(col);
  const L=new THREE.Group();L.position.copy(c);L.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),ax);G.add(L);
  L.add(new THREE.Mesh(new THREE.TorusGeometry(.17,.017,8,32),dk));const hub=new THREE.Mesh(new THREE.CylinderGeometry(.045,.05,.04,14),gr);hub.rotation.x=Math.PI/2;L.add(hub);
  for(const a of [0,Math.PI*.83,Math.PI*1.17]){const sp=new THREE.Mesh(new THREE.BoxGeometry(.16,.022,.012),dk);sp.position.set(Math.sin(a)*.09,-Math.cos(a)*.09,0);sp.rotation.z=a+Math.PI/2;L.add(sp)}
  f.lenk={g:L,q0:L.quaternion.clone()};
  // Sitzbank
  box(1.2,.1,.46,0,.6,-.66,sitz);box(1.2,.5,.09,0,.9,-.47,sitz,.12);
}

// ---------- Laden der Modelle ----------
function vehSync(){
  try{if(typeof shopLoad==='function')shopLoad()}catch(e){}
  const own=typeof SH!=='undefined'&&SH&&SH.vehicles?SH.vehicles:[];
  if(own.length&&typeof scene!=='undefined'&&scene&&typeof THREE!=='undefined')FZLICHT.bereit();
  for(const f of FZ.list){f.owned=own.includes(f.id);
    if(f.owned&&!f.ready&&!f.loading&&typeof parseGLB==='function'&&typeof THREE!=='undefined'&&THREE.GLTFLoader){
      f.loading=true;
      parseGLB(f.t.file).then(q=>{
        const g=new THREE.Group();g.name=f.id;
        if(f.id==='quad')q.scene.traverse(o=>{if(o.isMesh){o.material.side=THREE.DoubleSide;o.material.roughness=.95;o.material.metalness=0;o.material.color.setScalar(.82);vehMaterial(o.material,f.uni);o.frustumCulled=false}});
        else fzPrepCar(f,q.scene);
        g.add(q.scene);f.g=g;scene.add(g);f.ready=true;f.loading=false;
        const p=fzParkSpot(f.id);f.x=p.x;f.z=p.z;f.h=p.h;f.y=0;vehPose(1,f);if(f.id==='quad')vehArmsBuild();vehSync();
      }).catch(e=>{f.loading=false;console.warn('Fahrzeug '+f.id,e)});
    }
    if(f.ready)f.g.visible=f.owned&&isIsle();
  }
}

// ---------- Fahrphysik (für alle gleich, Werte aus FZT) ----------
function vehBlocked(x,z){
  if(heightAt(x,z)<.7)return 'Wasser';
  if(typeof lodgeFoot==='function'&&lodgeFoot(x,z))return 'Lodge';
  if(typeof lodgeFootW==='function'&&lodgeFootW(x,z,.3))return 'Lodge';
  for(const k of ISLE.kanz)if(Math.hypot(x-k.x,z-k.z)<2.6)return 'Kanzel';
  return null}
function vehTree(x,z,r){if(typeof treeGrid==='undefined'||!treeGrid)return null;r=r==null?.8:r;
  for(let ox=-1;ox<=1;ox++)for(let oz=-1;oz<=1;oz++){const L=treeGrid.get((Math.floor(x/8)+ox)+','+(Math.floor(z/8)+oz));if(!L)continue;
    for(const t of L){const d=Math.hypot(x-t[0],z-t[1]),min=(t[2]||.4)+r;if(d<min)return {t,d,min}}}return null}
// Kollisionskreise entlang der Längsachse (Quad: einer in der Mitte)
function fzCircles(f){if(f.id==='quad')return [[0,.8]];const t=f.t,r=t.hw*.85,o=t.hl-r;return [[-o,r],[0,r],[o,r]]}
function fzOther(f,nx,nz){const s=Math.sin(f.h),c=Math.cos(f.h);for(const o of FZ.list){if(o===f||!o.ready||!o.owned||!o.g||!o.g.visible)continue;
  for(const [off,r] of fzCircles(f)){const cx=nx+s*off,cz=nz+c*off,d=o.id==='quad'?Math.hypot(cx-o.x,cz-o.z)-.75:fzDist(o,cx,cz)-1.1;if(d<r*.9)return o}}return null}
function vehPose(snap,f){f=f||fzCur();const t=f.t,s=Math.sin(f.h),cs=Math.cos(f.h),P=(lx,lz)=>heightAt(f.x+cs*lx+s*lz,f.z-s*lx+cs*lz),w=t.track/2;
  const fl=P(-w,t.fz),fr=P(w,t.fz),rl=P(-w,t.rz),rr=P(w,t.rz);
  const tp=Math.atan2((fl+fr)/2-(rl+rr)/2,t.WB),tr=Math.atan2((fl+rl)/2-(fr+rr)/2,t.track),ty=(fl+fr+rl+rr)/4;
  if(snap){f.pitch=tp;f.roll=tr;f.y=ty;if(f.g)vehApply(f)}
  return {tp,tr,ty}}
let vehRev=0;
function fzLoadKg(f){let kg=0;const id=f.id;
  if(typeof WK!=='undefined'&&WK.ql)for(const it of WK.ql)if((it.fz||'quad')===id)kg+=it.kg||0;
  if(typeof KIRRUNG!=='undefined'&&KIRRUNG.ql)for(const it of KIRRUNG.ql)if((it.fz||'quad')===id)kg+=25*(+it.menge||0);
  return kg}
// ---------- Ladung (gemeinsam für Wildkammer und Kirrung) ----------
// Quad: Sonderregeln in wildkammer.js/kirrung.js (hinten/vorne). Carry/Truck: Plätze auf der Ladefläche – 1 Wildstück = 1 Platz, 1 Bütt = 1 Platz, 2 Futtersäcke = 1 Platz.
function fzLadung(f){const id=f.id;return {w:typeof WK!=='undefined'&&WK.ql?WK.ql.filter(i=>(i.fz||'quad')===id):[],k:typeof KIRRUNG!=='undefined'&&KIRRUNG.ql?KIRRUNG.ql.filter(i=>(i.fz||'quad')===id):[]}}
function fzButt(it){try{return !!KIRRUNG.ARTEN[it.art].butt}catch(e){return false}}
function fzBelegung(f){const {w,k}=fzLadung(f),pos=new Map();let s=0,half=null;
  for(const it of w)pos.set(it,{slot:s++,sub:0});
  for(const it of k){if(fzButt(it))pos.set(it,{slot:s++,sub:0});else if(half!=null){pos.set(it,{slot:half,sub:1});half=null}else{half=s++;pos.set(it,{slot:half,sub:0})}}
  return {pos,used:s,half:half!=null}}
function fzPlatz(f,art){if(!f||f.id==='quad')return true;const B=fzBelegung(f);return (art==='sack'&&B.half)||B.used<f.t.plaetze}
function fzSlotPos(f,slot){const b=f.t.bed;return new THREE.Vector3(b.x,b.y,b.z[Math.max(0,Math.min(slot,b.z.length-1))])}
function fzLadeGruppe(f,key){f.lg=f.lg||{};let g=f.lg[key];if(!g){g=new THREE.Group();g.name='ladung_'+key;g.userData.key='';f.lg[key]=g}if(f.g&&g.parent!==f.g)f.g.add(g);return g}
function vehStep(dt){
  const f=FZ.driving,t=f.t,kb=typeof keys!=='undefined'?keys:{};
  const gas=QIN.gas||kb.w||kb.arrowup?1:0,brk=QIN.brake||kb.s||kb.arrowdown?1:0;
  if(kb.a||kb.arrowleft)QIN.wheel=clamp(QIN.wheel-2.6*dt,-2.4,2.4);if(kb.d||kb.arrowright)QIN.wheel=clamp(QIN.wheel+2.6*dt,-2.4,2.4);
  if(QIN.wheelTouch==null&&!(kb.a||kb.d||kb.arrowleft||kb.arrowright))QIN.wheel*=Math.pow(.02,dt);
  const want=-QIN.wheel/2.4;f.steer+=(want-f.steer)*Math.min(1,dt*8);
  let v=f.v;
  // Ladung (kg): langsamer, träger, längerer Bremsweg, Hang zieht stärker
  const lf=clamp(fzLoadKg(f)/t.kg,0,1),VMX=t.VMAX*(1-.35*lf),BR=t.BR*(1-.42*lf),AC=t.AC*(1-.45*lf);
  if(brk&&!gas){if(v>.15){v=Math.max(0,v-BR*dt);vehRev=0}else{vehRev+=dt;if(vehRev>.35)v=Math.max(-t.VREV,v-2.6*dt)}}else{vehRev=0;if(brk&&v>0)v=Math.max(0,v-BR*dt)}
  if(gas&&!brk){if(v<-.05)v=Math.min(0,v+BR*dt);else v+=AC*(1-Math.pow(Math.max(0,v)/VMX,2))*dt}
  if(!gas&&!brk){const d=(.45+.018*v*v)*dt;v=Math.abs(v)<d?0:v-Math.sign(v)*d}
  v-=9.81*Math.sin(f.pitch)*.55*(1+.7*lf)*dt;v=clamp(v,-t.VREV,t.VMAX);
  const sa=f.steer*t.STEER*(1-.4*Math.abs(v)/t.VMAX),dh=v/t.WB*Math.tan(sa)*dt;
  f.h+=dh;yaw+=dh;   // Blick dreht mit dem Fahrzeug
  let nx=f.x-Math.sin(f.h)*v*dt,nz=f.z-Math.cos(f.h)*v*dt,hit=null;
  const s=Math.sin(f.h),c=Math.cos(f.h);
  for(const [o,r] of fzCircles(f)){const cx=nx+s*o,cz=nz+c*o,tr=vehTree(cx,cz,r);
    if(tr){const ux=(cx-tr.t[0])/(tr.d||1),uz=(cz-tr.t[1])/(tr.d||1);nx+=tr.t[0]+ux*tr.min-cx;nz+=tr.t[1]+uz*tr.min-cz;hit='Baum'}}
  let bl=null;for(const [o] of fzCircles(f)){bl=vehBlocked(nx+s*o,nz+c*o);if(bl)break}
  if(!bl&&f.id!=='quad'){const fx=nx-s*(t.hl-.15),fzz=nz-c*(t.hl-.15),bx=nx+s*(t.hl-.15),bz=nz+c*(t.hl-.15);bl=vehBlocked(fx,fzz)||vehBlocked(bx,bz)}
  if(!bl){const o=fzOther(f,nx,nz);if(o&&!fzOther(f,f.x,f.z))bl=o.t.name}
  if(bl){nx=f.x;nz=f.z;hit=bl}
  if(hit){if(Math.abs(v)>2.5)msg(hit==='Wasser'?'Hier geht es ins Wasser – umdrehen':hit+'! Langsamer fahren',1.4);v=hit==='Baum'&&Math.abs(v)>2.5?-v*.25:0}
  f.x=nx;f.z=nz;f.v=v;f.spin+=v/t.WR*dt;
  const P=vehPose(0,f);f.pitch+=(P.tp-f.pitch)*Math.min(1,dt*10);f.roll+=(P.tr-f.roll)*Math.min(1,dt*10);f.y+=(P.ty-f.y)*Math.min(1,dt*14);
  vehApply(f);
  // Motor: Wild hört ihn weit (Gehör = 8 + Lärm·80 m → im Leerlauf ~130 m, bei Vollgas ~240 m)
  PL.x=f.x;PL.z=f.z;PL.moving=Math.abs(v)>.3;PL.speed=Math.abs(v);PL.crouch=false;PL.prone=false;
  PL.noise=1.5+1.25*Math.min(1,Math.abs(v)/t.VMAX)+.25*gas;PL.hr=Math.max(0,PL.hr-dt*.05);
  vehAudio(gas);
  if(f.id==='quad'&&(f.lastSave-=dt)<=0){f.lastSave=2;vehSavePark()}
  return {gear:v<-.1?'R':gas||v>.1?'D':'N'};
}
function vehApply(f){f=f||fzCur();const g=f.g;g.position.set(f.x,f.y,f.z);g.rotation.set(0,0,0);g.rotateY(f.h);g.rotateX(f.pitch);g.rotateZ(f.roll);
  const sa=f.steer*f.t.STEER;
  if(f.id==='quad'){f.uni.uSteer.value=sa;f.uni.uSpin.value=f.spin}
  else{for(const w of f.wheels){w.steer.rotation.y=w.front?sa:0;w.spin.rotation.x=-f.spin}
    if(f.lenk)f.lenk.g.quaternion.copy(f.lenk.q0).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),f.steer*2.4))}
  g.updateMatrixWorld(true)}

// ---------- Motorgeräusch (Pick-ups tiefer) ----------
let VAU=null;
function vehAudio(load){try{if(!VAU){const C=typeof ac!=='undefined'&&ac?ac:new (window.AudioContext||window.webkitAudioContext)();const o=C.createOscillator(),o2=C.createOscillator(),fl=C.createBiquadFilter(),g=C.createGain();
    o.type='sawtooth';o2.type='square';fl.type='lowpass';fl.frequency.value=420;g.gain.value=0;o.connect(fl);o2.connect(fl);fl.connect(g);g.connect(C.destination);o.start();o2.start();VAU={C,o,o2,f:fl,g}}
  const t=VAU.C.currentTime;if(load<0||!FZ.driving){VAU.g.gain.setTargetAtTime(0,t,.15);return}
  const f=FZ.driving,tief=f.id==='quad'?1:.72,s=Math.abs(f.v)/f.t.VMAX,hz=(34+s*70+load*12)*tief;VAU.o.frequency.setTargetAtTime(hz,t,.08);VAU.o2.frequency.setTargetAtTime(hz*.5,t,.08);
  VAU.f.frequency.setTargetAtTime((300+s*700+load*300)*tief,t,.1);VAU.g.gain.setTargetAtTime(.035+load*.03+s*.025,t,.1)}catch(e){}}

// ---------- Arme am Lenker ----------
const QARMS={rig:null,bones:[],byName:{},rest:null};
function vehArmsBuild(){
  if(QARMS.rig||!FZQ.g||typeof ARMS==='undefined'||!ARMS.data){if(!QARMS.rig)setTimeout(vehArmsBuild,1500);return}
  const a=ARMS.data,src=ARMS.mesh;
  const bones=a.joints.map(n=>{const b=new THREE.Bone();b.name=n;return b});a.parent.forEach((p,k)=>{if(p>=0)bones[p].add(bones[k])});
  const rig=new THREE.Group(),root=new THREE.Group();root.matrixAutoUpdate=false;root.matrix.fromArray(a.root);rig.add(root);a.parent.forEach((p,k)=>{if(p<0)root.add(bones[k])});
  const inv=src.skeleton.boneInverses.map(m=>m.clone());
  const mesh=new THREE.SkinnedMesh(src.geometry,src.material);mesh.frustumCulled=false;rig.add(mesh);mesh.bind(new THREE.Skeleton(bones,inv),new THREE.Matrix4());
  const G=a.guns.r308||a.guns[Object.keys(a.guns)[0]];for(let k=0;k<bones.length;k++){const d=G.idle[k];bones[k].position.fromArray(d[0]);bones[k].quaternion.fromArray(d[1]);bones[k].scale.fromArray(d[2])}
  rig.scale.set(-.01,.01,-.01);FZQ.g.add(rig);FZQ.g.updateMatrixWorld(true);bones.forEach(b=>QARMS.byName[b.name]=b);
  for(const [n,sx] of [['L_arm_01',-1],['R_arm_024',1]]){const b=QARMS.byName[n];const w=FZQ.g.localToWorld(new THREE.Vector3(sx*.19,1.43,.24));b.parent.updateMatrixWorld(true);b.position.copy(b.parent.worldToLocal(w))}
  Object.assign(QARMS,{rig,bones,mesh,rest:bones.map(b=>b.quaternion.clone())});rig.visible=false;
}
const qwp=(b,o)=>b.getWorldPosition(o||new THREE.Vector3());
function qSetWorldQ(b,qw){const pw=b.parent.getWorldQuaternion(new THREE.Quaternion());b.quaternion.copy(pw.invert().multiply(qw));b.updateMatrixWorld(true)}
function qAim(b,child,dir){const cur=qwp(child).sub(qwp(b)).normalize();const q=new THREE.Quaternion().setFromUnitVectors(cur,dir.clone().normalize());qSetWorldQ(b,q.multiply(b.getWorldQuaternion(new THREE.Quaternion())))}
function vehArmsUpdate(){
  if(!QARMS.rig)return;const on=FZQ.driving&&FZ.kamera!=="aussen";QARMS.rig.visible=on;if(!on)return;
  QARMS.bones.forEach((b,k)=>b.quaternion.copy(QARMS.rest[k]));FZQ.g.updateMatrixWorld(true);
  const B=QARMS.byName,vq=FZQ.g.getWorldQuaternion(new THREE.Quaternion());
  for(const side of [-1,1]){const L=side<0;
    const sh=B[L?'L_arm_01':'R_arm_024'],el=B[L?'L_elbow_02':'R_elbow_025'],wr=B[L?'L_wrist_03':'R_wrist_026'];
    const tgt=vehGrip(side).add(new THREE.Vector3(0,.03,.05).applyQuaternion(vq));
    const pole=new THREE.Vector3(side*.35,-.45,.15).applyQuaternion(vq).add(tgt);
    const S=qwp(sh),l1=S.distanceTo(qwp(el)),l2=qwp(el).distanceTo(qwp(wr));let d=clamp(S.distanceTo(tgt),Math.abs(l1-l2)+.01,l1+l2-.005);
    const dir=tgt.clone().sub(S).normalize(),an=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));
    const pl=pole.clone().sub(S);pl.sub(dir.clone().multiplyScalar(pl.dot(dir))).normalize();
    qAim(sh,el,dir.clone().multiplyScalar(Math.cos(an)).add(pl.multiplyScalar(Math.sin(an))));qAim(el,wr,tgt.clone().sub(qwp(el)));
    // Hand: Knöchel vorn-unten, Daumen nach innen
    const W=qwp(wr),f=qwp(B[L?'L_middle1_011':'R_middle1_035']).sub(W).normalize(),t0=qwp(B[L?'L_thumb1_04':'R_thumb1_027']).sub(W),t=t0.sub(f.clone().multiplyScalar(t0.dot(f))).normalize();
    const fW=new THREE.Vector3(side*.25,-.55,-1).normalize().applyQuaternion(vq);let tW=new THREE.Vector3(-side,.35,0).applyQuaternion(vq);tW.sub(fW.clone().multiplyScalar(tW.dot(fW))).normalize();
    const q1=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f,t,f.clone().cross(t))),q2=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(fW,tW,fW.clone().cross(tW)));
    qSetWorldQ(wr,q2.multiply(q1.invert()).multiply(wr.getWorldQuaternion(new THREE.Quaternion())));
    if(!L){const J=ARMS.data.joints;for(let k=0;k<J.length;k++){const m=/^R_(point|middle|ring|pink)([123])_/.exec(J[k]);if(!m)continue;const b=QARMS.bones[k];
      qSetWorldQ(b,new THREE.Quaternion().setFromAxisAngle(tW.clone().multiplyScalar(-1),.45*(m[2]==='1'?.75:m[2]==='2'?1:.8)).multiply(b.getWorldQuaternion(new THREE.Quaternion())))}}
  }
}

// ---------- Anzeigen: Lenkrad, Pedale, Tacho, Aussteigen, Kamera ----------
(function vehHud(){
  const css=document.createElement('style');css.textContent=`
body.drive #joy,body.drive #joyHint,body.drive #call,body.drive #stance,body.drive #glass,body.drive #zoom,body.drive #breath,body.drive #fire,body.drive #harvest,body.drive #act,body.drive #wpn,body.drive #prone,body.drive #stick,body.drive #lampBtn,body.drive #ammo,body.drive #wpBtn,body.drive #thBtn{display:none!important}
.drv{display:none}body.drive .drv{display:block}
#drvWheel{position:fixed;left:max(22px,env(safe-area-inset-left));bottom:22px;width:min(34vh,220px);height:min(34vh,220px);touch-action:none;z-index:3}
#drvWheel .bg{position:absolute;inset:6%;border-radius:50%;background:rgba(12,14,12,.18);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
#drvWheel svg{position:absolute;inset:0;width:100%;height:100%}
#drvWheel .rim{fill:none;stroke:rgba(255,255,255,.34);stroke-width:15}#drvWheel .spoke{stroke:rgba(255,255,255,.3);stroke-width:13;stroke-linecap:round}
#drvWheel .hub{fill:rgba(12,14,12,.55);stroke:rgba(255,255,255,.34);stroke-width:2}#drvWheel .mark{fill:#e8a64a}
.drvPedal{position:fixed;bottom:22px;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;padding:12px 10px;border-radius:16px;touch-action:none;z-index:3}
body.drive .drvPedal{display:flex}
.drvPedal .ribs{flex:1;width:100%;border-radius:10px;background:repeating-linear-gradient(90deg,rgba(255,255,255,0) 0 9px,rgba(255,255,255,.22) 9px 12px)}
.drvPedal span{font-size:12px;letter-spacing:.06em;opacity:.8}.drvPedal.on{background:rgba(232,166,74,.32)!important;border-color:rgba(255,220,170,.6)!important}
#drvGas{right:max(22px,env(safe-area-inset-right));width:min(15vh,100px);height:min(34vh,220px);border-radius:16px 16px 16px 40px}
#drvBrake{right:calc(max(22px,env(safe-area-inset-right)) + min(15vh,100px) + 16px);width:min(22vh,140px);height:min(22vh,140px)}
#drvTacho{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);width:min(44vh,280px);height:min(25vh,158px);border-radius:150px 150px 14px 14px;overflow:hidden;z-index:3}
#drvTacho svg{width:100%;height:100%}
#drvTacho .tick{stroke:rgba(255,255,255,.55);stroke-width:2}#drvTacho .tickB{stroke:rgba(255,255,255,.85);stroke-width:3}
#drvTacho .num{fill:rgba(255,255,255,.8);font-size:15px;font-weight:600;text-anchor:middle}#drvTacho .needle{stroke:#e8a64a;stroke-width:4;stroke-linecap:round}
#drvTacho .v{fill:#fff;font-size:40px;font-weight:700;text-anchor:middle}#drvTacho .u{fill:rgba(255,255,255,.7);font-size:13px;text-anchor:middle;letter-spacing:.1em}
#drvOff,#drvCam{position:fixed;bottom:calc(22px + min(22vh,140px) + 14px);padding:10px 0;border-radius:22px;text-align:center;font-size:14px;font-weight:500;z-index:3;color:#f4efe6;background:rgba(12,14,12,.4);border:1px solid rgba(255,255,255,.3);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);cursor:pointer}
#drvOff{right:calc(max(22px,env(safe-area-inset-right)) + min(15vh,100px) + 16px);width:min(22vh,140px)}
#drvCam{right:max(22px,env(safe-area-inset-right));bottom:calc(22px + min(34vh,220px) + 14px);width:min(15vh,100px)}`;
  document.head.appendChild(css);
  const mk=(h)=>{const d=document.createElement('div');d.innerHTML=h;const e=d.firstChild;document.body.appendChild(e);return e};
  const wheel=mk('<div id="drvWheel" class="drv"><div class="bg"></div><svg viewBox="0 0 200 200" id="drvWheelSvg"><circle class="rim" cx="100" cy="100" r="86"/><line class="spoke" x1="100" y1="100" x2="22" y2="112"/><line class="spoke" x1="100" y1="100" x2="178" y2="112"/><line class="spoke" x1="100" y1="100" x2="100" y2="180"/><circle class="hub" cx="100" cy="104" r="24"/><rect class="mark" x="95" y="8" width="10" height="16" rx="3"/></svg></div>');
  const brake=mk('<div id="drvBrake" class="drvPedal drv panel"><div class="ribs"></div><span>BREMSE</span></div>');
  const gasE=mk('<div id="drvGas" class="drvPedal drv panel"><div class="ribs"></div><span>GAS</span></div>');
  const tacho=mk('<div id="drvTacho" class="drv panel"><svg viewBox="0 0 300 168" id="drvTachoSvg"></svg></div>');
  const off=mk('<button id="drvOff" class="drv">Absteigen</button>');
  const camB=mk('<button id="drvCam" class="drv">Kamera</button>');
  // Lenkrad
  let last=null;const ang=e=>{const r=wheel.getBoundingClientRect();return Math.atan2(e.clientX-(r.left+r.width/2),-(e.clientY-(r.top+r.height/2)))};
  wheel.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();QIN.wheelTouch=e.pointerId;last=ang(e);try{wheel.setPointerCapture(e.pointerId)}catch(_){}});
  wheel.addEventListener('pointermove',e=>{if(e.pointerId!==QIN.wheelTouch)return;e.stopPropagation();const a=ang(e);let d=a-last;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;last=a;QIN.wheel=clamp(QIN.wheel+d,-2.4,2.4)});
  const wup=e=>{if(e.pointerId===QIN.wheelTouch)QIN.wheelTouch=null};wheel.addEventListener('pointerup',wup);wheel.addEventListener('pointercancel',wup);
  for(const [el,k] of [[gasE,'gas'],[brake,'brake']]){let pid=null;
    el.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();pid=e.pointerId;QIN[k]=1;el.classList.add('on');try{el.setPointerCapture(e.pointerId)}catch(_){}});
    const up=e=>{if(e.pointerId===pid){QIN[k]=0;pid=null;el.classList.remove('on')}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
  off.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();vehDismount()});
  camB.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();fzKamera()});
  // Tacho (Skala je Fahrzeug: 40 bzw. 60 km/h)
  const s=document.getElementById('drvTachoSvg'),cx=150,cy=150,r=118;let MAX=0;const A=v=>Math.PI*(1-v/MAX);
  const build=max=>{if(MAX===max)return;MAX=max;let h='';
    for(let v=0;v<=max;v+=2){const a=A(v),big=v%10===0,r1=big?r-16:r-9;h+=`<line class="${big?'tickB':'tick'}" x1="${cx+Math.cos(a)*r1}" y1="${cy-Math.sin(a)*r1}" x2="${cx+Math.cos(a)*r}" y2="${cy-Math.sin(a)*r}"/>`;if(big)h+=`<text class="num" x="${cx+Math.cos(a)*(r-32)}" y="${cy-Math.sin(a)*(r-32)+5}">${v}</text>`}
    h+=`<line class="needle" id="drvNeedle" x1="${cx}" y1="${cy}" x2="${cx-r+20}" y2="${cy}"/><circle cx="${cx}" cy="${cy}" r="7" fill="#e8a64a"/><text class="v" id="drvV" x="${cx}" y="${cy-42}">0</text><text class="u" id="drvG" x="${cx}" y="${cy-20}">KM/H · N</text>`;
    s.innerHTML=h};
  build(40);
  FZ.hudSetup=f=>{build(f.t.tacho);off.textContent=f.t.aus};
  FZ.hud=(kmh,gear)=>{const a=A(clamp(Math.abs(kmh),0,MAX)),rr=r-20,n=document.getElementById('drvNeedle');n.setAttribute('x2',cx+Math.cos(a)*rr);n.setAttribute('y2',cy-Math.sin(a)*rr);
    document.getElementById('drvV').textContent=String(Math.round(Math.abs(kmh)));document.getElementById('drvG').textContent='KM/H · '+gear;
    document.getElementById('drvWheelSvg').style.transform='rotate('+QIN.wheel+'rad)'};
})();
// PC: E = aussteigen, V = Kamera
addEventListener('keydown',e=>{if(!FZ.driving||e.repeat||/input|textarea|select/i.test((e.target&&e.target.tagName)||''))return;const k=(e.key||'').toLowerCase();
  if(k==='e'){e.stopImmediatePropagation();vehDismount()}else if(k==='v')fzKamera()},true);

// ---------- Kamera: Fahrersicht (innen) ↔ hinter dem Fahrzeug (außen) ----------
function fzKamera(m){FZ.kamera=m||(FZ.kamera==='aussen'?'innen':'aussen');const f=FZ.driving;
  if(f){pitch=FZ.kamera==='aussen'?-.22:f.t.pitch;yaw=f.h}
  if(!m)msg(FZ.kamera==='aussen'?'Kamera: hinter dem Fahrzeug':'Kamera: Fahrersicht',1.2)}

// ---------- Einsteigen / Aussteigen ----------
function vehMount(f){
  f=f&&f.t?f:fzCur();
  if(!f||!f.ready||FZ.driving)return;
  FZ.driving=f;f.driving=true;actTarget=null;const b=$('act');if(b)b.style.display='none';$('harvest').style.display='none';
  optWant=null;yaw=f.h;pitch=FZ.kamera==='aussen'?-.22:f.t.pitch;f.v=0;QIN.wheel=0;QIN.gas=QIN.brake=0;
  document.body.classList.add('drive');if(joy){joy.id=null;joy.x=joy.y=0}FZ.hudSetup&&FZ.hudSetup(f);
  const pc=document.body.classList.contains('pc');
  msg((f.id==='quad'?'Aufgesessen':'Eingestiegen')+(pc?' – W/S Gas und Bremse, A/D lenken, V Kamera, E '+f.t.aus.toLowerCase():' – Gas rechts, lenken links, Kamera-Knopf wechselt die Sicht')+'. Das Wild hört den Motor weit!',3);
}
function vehDismount(){
  const f=FZ.driving;if(!f)return;
  if(Math.abs(f.v)>2.2){msg('Erst anhalten',1.2);return}
  // links neben das Fahrzeug, sonst rechts, sonst hinten
  const t=f.t,sx=f.id==='quad'?1.4:t.hw+.8;let spot=null;
  for(const [lx,lz] of [[-sx,f.id==='quad'?0:t.fz+.3],[sx,f.id==='quad'?0:t.fz+.3],[0,t.hl+1.1]]){const x=f.x+Math.cos(f.h)*lx+Math.sin(f.h)*lz,z=f.z-Math.sin(f.h)*lx+Math.cos(f.h)*lz;
    if(!vehBlocked(x,z)&&!vehTree(x,z)){spot={x,z};break}}
  if(!spot)spot={x:f.x+Math.cos(f.h)*sx,z:f.z-Math.sin(f.h)*sx};
  FZ.driving=null;f.driving=false;f.v=0;QIN.gas=QIN.brake=0;vehAudio(-1);document.body.classList.remove('drive');
  PL.x=spot.x;PL.z=spot.z;PL.noise=.3;pitch=-.05;if(f.id==='quad')vehSavePark();if(QARMS.rig)QARMS.rig.visible=false;
  msg(f.id==='quad'?'Abgestiegen':'Ausgestiegen',1.2);
}

// ---------- Fahrzeuglicht ----------
// Nur das Fahrzeug, das man selbst fährt: im Dunkeln von selbst an, beim Aussteigen aus (weich). Ein einziger Lichtkegel ohne Schatten.
// Er liegt von Anfang an (hinter dem Ladebild) in der Szene und wird nur hell/dunkel geschaltet – so ruckelt das Einschalten nicht.
// Lampen je Fahrzeug: [halber Abstand, Höhe, z, Halbmesser] vorn und hinten (vorn = −z)
const FZLICHT={l:null,t:null,k:0,f:null,schein:null,
  LAMPEN:{quad:{v:[.31,.73,-.915,.05],h:[.34,.81,.935,.035]},carry:{v:[.5,.8,-1.665,.085],h:[.455,.48,1.685,.06]},truck:{v:[.555,.83,-2.055,.085],h:[.695,.87,2.49,.06]}},
  bereit(){if(!this.l){this.l=new THREE.SpotLight(0xfff0d4,0,68,.5,.55,.85);this.l.castShadow=false;this.t=new THREE.Object3D();this.l.target=this.t}
    if(this.l.parent!==scene)scene.add(this.l,this.t)},
  dunkel(){if(typeof JL==='undefined'||typeof TD==='undefined')return typeof dayT!=='undefined'&&dayT>.6;const s=JL.SONNE[JL.monat],m=((TD.min%1440)+1440)%1440;return m<s[0]+10||m>s[1]-10},
  lampen(f){if(f.lampen)return f.lampen;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);
    g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
    if(!this.schein)this.schein=deckTex(c,true);
    const G=new THREE.Group(),L=this.LAMPEN[f.id],alle=[],halo=[];G.name='fzlicht';
    for(const [wo,farbe,hof,staerke] of [['v',0xfff6da,0xffe9b0,.8],['h',0xff2a18,0xff1c0c,.55]]){const [bx,y,z,r]=L[wo],vorn=wo==='v';
      for(const sx of [-1,1]){const d=new THREE.Mesh(new THREE.CircleGeometry(r,16),new THREE.MeshBasicMaterial({color:farbe,transparent:true,opacity:0,depthWrite:false,fog:false}));
        d.position.set(sx*bx,y,z);d.scale.x=vorn?1.25:1.4;if(vorn)d.rotation.y=Math.PI;G.add(d);alle.push([d.material,1]);
        const h=new THREE.Sprite(new THREE.SpriteMaterial({...this.schein,color:hof,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
        h.position.set(sx*bx,y,z+(vorn?-.04:.04));h.scale.set(r*7,r*7,1);G.add(h);halo.push(h);alle.push([h.material,staerke])}}
    G.visible=false;f.g.add(G);return f.lampen={G,alle,halo}},
  // Lampen gleich nach dem Laden ein paar Bilder lang unsichtbar mitzeichnen: die Shader sind dann beim Einschalten fertig
  vorbauen(){for(const f of FZ.list){if(!f.ready||!f.g)continue;const P=this.lampen(f);if(P.warm===0)continue;if(P.warm===undefined)P.warm=4;
    const an=--P.warm>0;P.G.visible=an;P.G.traverse(o=>{o.frustumCulled=!an})}},
  tick(dt){this.vorbauen();const f=FZ.driving,an=f&&isIsle()&&this.dunkel();
    if(f&&this.f!==f){if(this.f&&this.f.lampen)this.f.lampen.G.visible=false;this.f=f;this.k=0}
    if(!this.f||!this.f.g)return;if(!this.l&&!an)return;this.bereit();
    this.k+=((an?1:0)-this.k)*Math.min(1,dt*4);if(this.k<.004)this.k=0;
    const F=this.f,P=this.lampen(F),k=this.k,[,y,z]=this.LAMPEN[F.id].v;
    this.l.intensity=4.2*k;P.G.visible=k>0;for(const [m,s] of P.alle)m.opacity=k*s;
    for(const h of P.halo)h.visible=!(F===FZ.driving&&FZ.kamera!=='aussen');   // aus der Fahrersicht blendet nichts
    if(k>0){F.g.updateMatrixWorld(true);this.l.position.set(0,y+.25,z-.1).applyMatrix4(F.g.matrixWorld);this.t.position.set(0,.2,z-26).applyMatrix4(F.g.matrixWorld);this.t.updateMatrixWorld(true)}}};

// ---------- Einbindung ins Spiel ----------
{const _u=updatePirsch;updatePirsch=function(dt){
  if(!FZ.driving)return _u.apply(this,arguments);
  if(!isIsle()||LODGE.in){vehDismount();if(FZ.driving){FZ.driving.v=0;FZ.driving.driving=false;FZ.driving=null;document.body.classList.remove('drive')}return _u.apply(this,arguments)}
  const st=vehStep(dt);FZ.hud&&FZ.hud(FZ.driving.v*3.6,st.gear);
  if(grassCenter&&Math.hypot(PL.x-grassCenter.x,PL.z-grassCenter.z)>14)scatterGrass(PL.x,PL.z,52,grassFilter);
  placeSun(PL.x,PL.z);harvestA=null;
}}
// Kamera: innen = Augen des Fahrers (folgt Neigung), außen = hinter dem Fahrzeug; Gewehr weg; Arme am Lenker (nur Quad, innen)
{const _u=updateViewmodel;updateViewmodel=function(dt,sm){
  _u.apply(this,arguments);
  FZLICHT.tick(dt||.016);
  const f=FZ.driving;if(!f)return;
  rifle.visible=false;optWant=null;const fov=FZ.kamera==='aussen'?62:72;if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
  if(FZ.kamera==='aussen'){const a=f.t.aussen,p=Math.min(.35,Math.max(-.9,pitch)),cp=Math.cos(p),d=new THREE.Vector3(-Math.sin(yaw)*cp,Math.sin(p),-Math.cos(yaw)*cp);
    const tg=new THREE.Vector3(f.x,f.y+a[1]*.6,f.z),pos=tg.clone().addScaledVector(d,-a[0]);pos.y+=a[1]*.4;
    const gy=heightAt(pos.x,pos.z)+.5;if(pos.y<gy)pos.y=gy;cam.position.copy(pos);cam.lookAt(tg.x,tg.y+a[1]*.15,tg.z);cam.updateMatrixWorld(true)}
  else{const e=f.t.eye,eye=new THREE.Vector3(e[0],e[1],e[2]).applyMatrix4(f.g.matrixWorld);cam.position.copy(eye);
    const vq=f.g.getWorldQuaternion(new THREE.Quaternion());
    cam.quaternion.copy(vq).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch,yaw-f.h,0,'YXZ')));cam.updateMatrixWorld(true)}
  vehArmsUpdate();
}}
{const _f=fire;fire=function(){if(FZ.driving){msg('Aus dem Fahrzeug wird nicht geschossen',1.4);return}return _f.apply(this,arguments)}}
// Antippen: am Fahrzeug „Aufsitzen“ / „Einsteigen“
{const _ui=updateInteract;updateInteract=function(){
  if(FZ.driving){actTarget=null;const b=$('act');if(b&&b.style.display!=='none')b.style.display='none';return}
  _ui.apply(this,arguments);
  if(actTarget||!isIsle()||!started||ended||paused||!PL.onFoot||LODGE.in||optKind==='scope'||optKind==='glass')return;
  const f=fzCur();if(!f||!f.ready||!f.owned)return;
  const dist=fzDist(f,PL.x,PL.z);if(dist>(f.id==='quad'?3.2:2.7))return;
  if(f.id==='quad'){const dx=f.x-PL.x,dz=f.z-PL.z,d=lookDir(),hl=Math.hypot(d.x,d.z)||1;if(dist>1&&(dx*d.x+dz*d.z)/(dist*hl)<.4)return}
  const lab=f.t.ein+(FZ.list.filter(o=>o.owned).length>1&&f.id!=='quad'?' ('+f.t.name+')':'');
  actTarget={k:'veh_quad',fz:f.id,label:lab};const b=$('act');if(b.textContent!==lab)b.textContent=lab;if(b.style.display!=='grid')b.style.display='grid';
}}
{const _da=doAct;doAct=function(){if(actTarget&&actTarget.k==='veh_quad'){vehMount(FZ.by[actTarget.fz]);return}return _da.apply(this,arguments)}}
// Laden geschlossen → vielleicht gerade gekauft
{const _c=closeShop;closeShop=function(){const vor=FZ.list.filter(f=>f.owned).map(f=>f.id);const r=_c.apply(this,arguments);vehSync();
  const neu=FZ.list.filter(f=>f.owned&&!vor.includes(f.id));if(neu.length)msg((neu.length>1?'Deine neuen Fahrzeuge stehen':(neu[0].id==='quad'?'Dein Quad steht':'Dein '+neu[0].t.name+' steht'))+' vor der Lodge',2.8);return r}}
// Reisen/Neuaufbau: Fahrzeuge wieder in die Szene
{const _b=buildWorld;buildWorld=function(){const r=_b.apply(this,arguments);for(const f of FZ.list)if(f.g&&f.g.parent!==scene)scene.add(f.g);FZ.driving&&vehDismount();vehSync();for(const f of FZ.list)if(f.ready)vehPose(1,f);return r}}

// ---------- Karten: Fahrzeug-Symbole ----------
function drawQuadIcon(x,px,py,s,id){x.save();x.translate(px,py);x.scale(s,s);
  x.fillStyle='rgba(20,24,20,.85)';x.strokeStyle='#e8a64a';x.lineWidth=2;x.beginPath();if(x.roundRect)x.roundRect(-10,-10,20,20,5);else x.rect(-10,-10,20,20);x.fill();x.stroke();
  x.fillStyle='#e8a64a';if(!id||id==='quad'){x.fillRect(-4,-6,8,12);x.fillStyle='#f4efe6';for(const [a,b] of [[-7,-6],[4,-6],[-7,3],[4,3]])x.fillRect(a,b,3,4)}
  else{x.fillRect(-5,-7,10,6);x.fillStyle='#f4efe6';x.fillRect(-5,0,10,6);x.fillStyle='#e8a64a';for(const [a,b] of [[-8,-5],[5,-5],[-8,2],[5,2]])x.fillRect(a,b,3,4)}x.restore()}
{const _mp=isleMiniPins;isleMiniPins=function(x,toP,S){_mp.apply(this,arguments);
  for(const f of FZ.list){if(!f.ready||!f.owned||f.driving)continue;const p=toP(f.x,f.z);if(p[0]<-10||p[1]<-10||p[0]>S+10||p[1]>S+10)continue;drawQuadIcon(x,p[0],p[1],.9,f.id)}}}
{const _mr=mapRender;mapRender=function(){const r=_mr.apply(this,arguments);
  const cv=document.getElementById('mapCv'),x=cv&&cv.getContext&&cv.getContext('2d');
  if(x)for(const f of FZ.list){if(!f.ready||!f.owned||f.driving)continue;const [px,py]=mapW2S(f.x,f.z);drawQuadIcon(x,px,py,1.1,f.id);MAPV.pins.push({t:'quad',px,py,name:f.t.name,sub:'',x:f.x,z:f.z})}
  return r}}

// Start: nach dem Laden prüfen, welche Fahrzeuge gekauft wurden
setTimeout(function chk(){if(typeof started!=='undefined'&&started&&typeof isIsle==='function'&&isIsle())vehSync();else setTimeout(chk,1500)},1500);
