'use strict';
// ===================== Treeline: Quad im Spiel =====================
// Gekauft im Shop (S.vehicles enthält 'quad') → steht an der Lodge. Antippen = aufsitzen, Knopf „Absteigen“.
// Steuerung wie auf der Teststrecke: Lenkrad links, Bremse und Gas rechts, Tacho unten Mitte.
// Vorne am Quad = −z (wie yaw 0). Der Motor ist laut: Wild hört ihn weit (PL.noise hoch).
const VEHG={g:null,uni:{uSteer:{value:0},uSpin:{value:0}},ready:false,loading:false,owned:false,driving:false,
  x:0,z:0,h:0,v:0,y:0,pitch:0,roll:0,steer:0,spin:0,lastSave:0};
const QV={VMAX:40/3.6,VREV:8/3.6,WB:1.25,WR:.31,STEER:.55};
const QIN={gas:0,brake:0,wheel:0,wheelTouch:null};

// ---------- Parkplatz ----------
function vehDefaultPark(){const d=lodgeDoorWorld();return {x:d.x+5.2,z:d.z+4.2,h:Math.PI*.5}}
function vehLoadPark(){try{const p=JSON.parse(localStorage.getItem('treeline-quad')||'null');if(p&&isFinite(p.x)&&isFinite(p.z)&&Math.hypot(p.x,p.z)<ISL)return p}catch(e){}return vehDefaultPark()}
function vehSavePark(){try{localStorage.setItem('treeline-quad',JSON.stringify({x:+VEHG.x.toFixed(2),z:+VEHG.z.toFixed(2),h:+VEHG.h.toFixed(3)}))}catch(e){}}

// ---------- Material: Räder und Lenker bewegen sich im Shader ----------
function vehMaterial(m){
  m.onBeforeCompile=sh=>{
    sh.uniforms.uSteer=VEHG.uni.uSteer;sh.uniforms.uSpin=VEHG.uni.uSpin;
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
function vehGrip(side){return new THREE.Vector3(side*.37,1.2,-.24).sub(Q_HB_PIV).applyAxisAngle(Q_HB_AX,VEHG.steer*QV.STEER).add(Q_HB_PIV).applyMatrix4(VEHG.g.matrixWorld)}

// ---------- Laden ----------
function vehSync(){
  try{if(typeof shopLoad==='function')shopLoad()}catch(e){}
  VEHG.owned=!!(typeof SH!=='undefined'&&SH&&SH.vehicles&&SH.vehicles.includes('quad'));
  if(VEHG.owned&&!VEHG.ready&&!VEHG.loading&&typeof parseGLB==='function'&&typeof THREE!=='undefined'&&THREE.GLTFLoader){
    VEHG.loading=true;
    parseGLB('quad.b64.txt').then(q=>{
      const g=new THREE.Group();g.name='quad';
      q.scene.traverse(o=>{if(o.isMesh){o.material.side=THREE.DoubleSide;o.material.roughness=.95;o.material.metalness=0;o.material.color.setScalar(.82);vehMaterial(o.material);o.frustumCulled=false}});
      g.add(q.scene);VEHG.g=g;scene.add(g);VEHG.ready=true;VEHG.loading=false;
      const p=vehLoadPark();VEHG.x=p.x;VEHG.z=p.z;VEHG.h=p.h;VEHG.y=0;vehPose(1);vehArmsBuild();vehSync();
    }).catch(e=>{VEHG.loading=false;console.warn('Quad',e)});
  }
  if(VEHG.ready)VEHG.g.visible=VEHG.owned&&isIsle();
}

// ---------- Fahrphysik (wie Teststrecke, mit Inselgelände) ----------
function vehBlocked(x,z){
  if(heightAt(x,z)<.7)return 'Wasser';
  if(typeof lodgeFoot==='function'&&lodgeFoot(x,z))return 'Lodge';
  if(typeof lodgeFootW==='function'&&lodgeFootW(x,z,.3))return 'Lodge';
  for(const k of ISLE.kanz)if(Math.hypot(x-k.x,z-k.z)<2.6)return 'Kanzel';
  return null}
function vehTree(x,z){if(typeof treeGrid==='undefined'||!treeGrid)return null;
  for(let ox=-1;ox<=1;ox++)for(let oz=-1;oz<=1;oz++){const L=treeGrid.get((Math.floor(x/8)+ox)+','+(Math.floor(z/8)+oz));if(!L)continue;
    for(const t of L){const d=Math.hypot(x-t[0],z-t[1]),min=(t[2]||.4)+.8;if(d<min)return {t,d,min}}}return null}
function vehPose(snap){
  const s=Math.sin(VEHG.h),cs=Math.cos(VEHG.h),P=(lx,lz)=>heightAt(VEHG.x+cs*lx+s*lz,VEHG.z-s*lx+cs*lz);
  const fl=P(-.5,-.6),fr=P(.5,-.6),rl=P(-.5,.65),rr=P(.5,.65);
  const tp=Math.atan2((fl+fr)/2-(rl+rr)/2,QV.WB),tr=Math.atan2((fl+rl)/2-(fr+rr)/2,1.0),ty=(fl+fr+rl+rr)/4;
  const k=snap?1:Math.min(1,(snap===0?0:1));
  return {tp,tr,ty}}
let vehRev=0;
function vehStep(dt){
  const kb=typeof keys!=='undefined'?keys:{};
  const gas=QIN.gas||kb.w||kb.arrowup?1:0,brk=QIN.brake||kb.s||kb.arrowdown?1:0;
  if(kb.a||kb.arrowleft)QIN.wheel=clamp(QIN.wheel-2.6*dt,-2.4,2.4);if(kb.d||kb.arrowright)QIN.wheel=clamp(QIN.wheel+2.6*dt,-2.4,2.4);
  if(QIN.wheelTouch==null&&!(kb.a||kb.d||kb.arrowleft||kb.arrowright))QIN.wheel*=Math.pow(.02,dt);
  const want=-QIN.wheel/2.4;VEHG.steer+=(want-VEHG.steer)*Math.min(1,dt*8);
  let v=VEHG.v;
  // Ladung (Wildkammer, VEHG.load in kg): langsamer, träger, längerer Bremsweg, Hang zieht stärker
  const lf=clamp((VEHG.load||0)/200,0,1),VMX=QV.VMAX*(1-.35*lf),BR=8.5*(1-.42*lf),AC=3.6*(1-.45*lf);
  if(brk&&!gas){if(v>.15){v=Math.max(0,v-BR*dt);vehRev=0}else{vehRev+=dt;if(vehRev>.35)v=Math.max(-QV.VREV,v-2.6*dt)}}else{vehRev=0;if(brk&&v>0)v=Math.max(0,v-BR*dt)}
  if(gas&&!brk){if(v<-.05)v=Math.min(0,v+BR*dt);else v+=AC*(1-Math.pow(Math.max(0,v)/VMX,2))*dt}
  if(!gas&&!brk){const d=(.45+.018*v*v)*dt;v=Math.abs(v)<d?0:v-Math.sign(v)*d}
  v-=9.81*Math.sin(VEHG.pitch)*.55*(1+.7*lf)*dt;v=clamp(v,-QV.VREV,QV.VMAX);
  const sa=VEHG.steer*QV.STEER*(1-.4*Math.abs(v)/QV.VMAX),dh=v/QV.WB*Math.tan(sa)*dt;
  VEHG.h+=dh;yaw+=dh;   // Blick dreht mit dem Quad
  let nx=VEHG.x-Math.sin(VEHG.h)*v*dt,nz=VEHG.z-Math.cos(VEHG.h)*v*dt;
  const tr=vehTree(nx,nz);let hit=null;
  if(tr){const ux=(nx-tr.t[0])/(tr.d||1),uz=(nz-tr.t[1])/(tr.d||1);nx=tr.t[0]+ux*tr.min;nz=tr.t[1]+uz*tr.min;hit='Baum'}
  const bl=vehBlocked(nx,nz);if(bl){nx=VEHG.x;nz=VEHG.z;hit=bl}
  if(hit){if(Math.abs(v)>2.5)msg(hit==='Wasser'?'Hier geht es ins Wasser – umdrehen':hit+'! Langsamer fahren',1.4);v=hit==='Baum'&&Math.abs(v)>2.5?-v*.25:0}
  VEHG.x=nx;VEHG.z=nz;VEHG.v=v;VEHG.spin+=v/QV.WR*dt;
  const P=vehPose();VEHG.pitch+=(P.tp-VEHG.pitch)*Math.min(1,dt*10);VEHG.roll+=(P.tr-VEHG.roll)*Math.min(1,dt*10);VEHG.y+=(P.ty-VEHG.y)*Math.min(1,dt*14);
  vehApply();
  // Motor: Wild hört das Quad weit (Gehör = 8 + Lärm·80 m → im Leerlauf ~130 m, bei Vollgas ~240 m)
  PL.x=VEHG.x;PL.z=VEHG.z;PL.moving=Math.abs(v)>.3;PL.speed=Math.abs(v);PL.crouch=false;PL.prone=false;
  PL.noise=1.5+1.25*Math.min(1,Math.abs(v)/QV.VMAX)+.25*gas;PL.hr=Math.max(0,PL.hr-dt*.05);
  vehAudio(gas);
  if((VEHG.lastSave-=dt)<=0){VEHG.lastSave=2;vehSavePark()}
  return {gear:v<-.1?'R':gas||v>.1?'D':'N'};
}
function vehApply(){const g=VEHG.g;g.position.set(VEHG.x,VEHG.y,VEHG.z);g.rotation.set(0,0,0);g.rotateY(VEHG.h);g.rotateX(VEHG.pitch);g.rotateZ(VEHG.roll);
  VEHG.uni.uSteer.value=VEHG.steer*QV.STEER;VEHG.uni.uSpin.value=VEHG.spin;g.updateMatrixWorld(true)}
{const _p=vehPose;vehPose=function(snap){const P=_p();if(snap){VEHG.pitch=P.tp;VEHG.roll=P.tr;VEHG.y=P.ty;if(VEHG.g)vehApply()}return P}}

// ---------- Motorgeräusch ----------
let VAU=null;
function vehAudio(load){try{if(!VAU){const C=typeof ac!=='undefined'&&ac?ac:new (window.AudioContext||window.webkitAudioContext)();const o=C.createOscillator(),o2=C.createOscillator(),f=C.createBiquadFilter(),g=C.createGain();
    o.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=420;g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g);g.connect(C.destination);o.start();o2.start();VAU={C,o,o2,f,g}}
  const t=VAU.C.currentTime;if(load<0){VAU.g.gain.setTargetAtTime(0,t,.15);return}
  const s=Math.abs(VEHG.v)/QV.VMAX,hz=34+s*70+load*12;VAU.o.frequency.setTargetAtTime(hz,t,.08);VAU.o2.frequency.setTargetAtTime(hz*.5,t,.08);
  VAU.f.frequency.setTargetAtTime(300+s*700+load*300,t,.1);VAU.g.gain.setTargetAtTime(.035+load*.03+s*.025,t,.1)}catch(e){}}

// ---------- Arme am Lenker ----------
const QARMS={rig:null,bones:[],byName:{},rest:null};
function vehArmsBuild(){
  if(QARMS.rig||!VEHG.g||typeof ARMS==='undefined'||!ARMS.data){if(!QARMS.rig)setTimeout(vehArmsBuild,1500);return}
  const a=ARMS.data,src=ARMS.mesh;
  const bones=a.joints.map(n=>{const b=new THREE.Bone();b.name=n;return b});a.parent.forEach((p,k)=>{if(p>=0)bones[p].add(bones[k])});
  const rig=new THREE.Group(),root=new THREE.Group();root.matrixAutoUpdate=false;root.matrix.fromArray(a.root);rig.add(root);a.parent.forEach((p,k)=>{if(p<0)root.add(bones[k])});
  const inv=src.skeleton.boneInverses.map(m=>m.clone());
  const mesh=new THREE.SkinnedMesh(src.geometry,src.material);mesh.frustumCulled=false;rig.add(mesh);mesh.bind(new THREE.Skeleton(bones,inv),new THREE.Matrix4());
  const G=a.guns.r308||a.guns[Object.keys(a.guns)[0]];for(let k=0;k<bones.length;k++){const d=G.idle[k];bones[k].position.fromArray(d[0]);bones[k].quaternion.fromArray(d[1]);bones[k].scale.fromArray(d[2])}
  rig.scale.set(-.01,.01,-.01);VEHG.g.add(rig);VEHG.g.updateMatrixWorld(true);bones.forEach(b=>QARMS.byName[b.name]=b);
  for(const [n,sx] of [['L_arm_01',-1],['R_arm_024',1]]){const b=QARMS.byName[n];const w=VEHG.g.localToWorld(new THREE.Vector3(sx*.19,1.43,.24));b.parent.updateMatrixWorld(true);b.position.copy(b.parent.worldToLocal(w))}
  Object.assign(QARMS,{rig,bones,mesh,rest:bones.map(b=>b.quaternion.clone())});rig.visible=false;
}
const qwp=(b,o)=>b.getWorldPosition(o||new THREE.Vector3());
function qSetWorldQ(b,qw){const pw=b.parent.getWorldQuaternion(new THREE.Quaternion());b.quaternion.copy(pw.invert().multiply(qw));b.updateMatrixWorld(true)}
function qAim(b,child,dir){const cur=qwp(child).sub(qwp(b)).normalize();const q=new THREE.Quaternion().setFromUnitVectors(cur,dir.clone().normalize());qSetWorldQ(b,q.multiply(b.getWorldQuaternion(new THREE.Quaternion())))}
function vehArmsUpdate(){
  if(!QARMS.rig)return;QARMS.rig.visible=VEHG.driving;if(!VEHG.driving)return;
  QARMS.bones.forEach((b,k)=>b.quaternion.copy(QARMS.rest[k]));VEHG.g.updateMatrixWorld(true);
  const B=QARMS.byName,vq=VEHG.g.getWorldQuaternion(new THREE.Quaternion());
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

// ---------- Anzeigen: Lenkrad, Pedale, Tacho, Absteigen ----------
(function vehHud(){
  const css=document.createElement('style');css.textContent=`
body.drive #joy,body.drive #joyHint,body.drive #call,body.drive #stance,body.drive #glass,body.drive #zoom,body.drive #breath,body.drive #fire,body.drive #harvest,body.drive #act,body.drive #wpn,body.drive #prone,body.drive #ammo,body.drive #wpBtn,body.drive #thBtn{display:none!important}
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
#drvOff{position:fixed;right:calc(max(22px,env(safe-area-inset-right)) + min(15vh,100px) + 16px);bottom:calc(22px + min(22vh,140px) + 14px);width:min(22vh,140px);padding:10px 0;border-radius:22px;text-align:center;font-size:14px;font-weight:500;z-index:3;color:#f4efe6;background:rgba(12,14,12,.4);border:1px solid rgba(255,255,255,.3);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);cursor:pointer}`;
  document.head.appendChild(css);
  const mk=(h)=>{const d=document.createElement('div');d.innerHTML=h;const e=d.firstChild;document.body.appendChild(e);return e};
  const wheel=mk('<div id="drvWheel" class="drv"><div class="bg"></div><svg viewBox="0 0 200 200" id="drvWheelSvg"><circle class="rim" cx="100" cy="100" r="86"/><line class="spoke" x1="100" y1="100" x2="22" y2="112"/><line class="spoke" x1="100" y1="100" x2="178" y2="112"/><line class="spoke" x1="100" y1="100" x2="100" y2="180"/><circle class="hub" cx="100" cy="104" r="24"/><rect class="mark" x="95" y="8" width="10" height="16" rx="3"/></svg></div>');
  const brake=mk('<div id="drvBrake" class="drvPedal drv panel"><div class="ribs"></div><span>BREMSE</span></div>');
  const gasE=mk('<div id="drvGas" class="drvPedal drv panel"><div class="ribs"></div><span>GAS</span></div>');
  const tacho=mk('<div id="drvTacho" class="drv panel"><svg viewBox="0 0 300 168" id="drvTachoSvg"></svg></div>');
  const off=mk('<button id="drvOff" class="drv">Absteigen</button>');
  // Lenkrad
  let last=null;const ang=e=>{const r=wheel.getBoundingClientRect();return Math.atan2(e.clientX-(r.left+r.width/2),-(e.clientY-(r.top+r.height/2)))};
  wheel.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();QIN.wheelTouch=e.pointerId;last=ang(e);try{wheel.setPointerCapture(e.pointerId)}catch(_){}});
  wheel.addEventListener('pointermove',e=>{if(e.pointerId!==QIN.wheelTouch)return;e.stopPropagation();const a=ang(e);let d=a-last;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;last=a;QIN.wheel=clamp(QIN.wheel+d,-2.4,2.4)});
  const wup=e=>{if(e.pointerId===QIN.wheelTouch)QIN.wheelTouch=null};wheel.addEventListener('pointerup',wup);wheel.addEventListener('pointercancel',wup);
  for(const [el,k] of [[gasE,'gas'],[brake,'brake']]){let pid=null;
    el.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();pid=e.pointerId;QIN[k]=1;el.classList.add('on');try{el.setPointerCapture(e.pointerId)}catch(_){}});
    const up=e=>{if(e.pointerId===pid){QIN[k]=0;pid=null;el.classList.remove('on')}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
  off.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();vehDismount()});
  // Tacho
  const s=document.getElementById('drvTachoSvg'),cx=150,cy=150,r=118,A=v=>Math.PI*(1-v/40);let h='';
  for(let v=0;v<=40;v+=2){const a=A(v),big=v%10===0,r1=big?r-16:r-9;h+=`<line class="${big?'tickB':'tick'}" x1="${cx+Math.cos(a)*r1}" y1="${cy-Math.sin(a)*r1}" x2="${cx+Math.cos(a)*r}" y2="${cy-Math.sin(a)*r}"/>`;if(big)h+=`<text class="num" x="${cx+Math.cos(a)*(r-32)}" y="${cy-Math.sin(a)*(r-32)+5}">${v}</text>`}
  h+=`<line class="needle" id="drvNeedle" x1="${cx}" y1="${cy}" x2="${cx-r+20}" y2="${cy}"/><circle cx="${cx}" cy="${cy}" r="7" fill="#e8a64a"/><text class="v" id="drvV" x="${cx}" y="${cy-42}">0</text><text class="u" id="drvG" x="${cx}" y="${cy-20}">KM/H · N</text>`;
  s.innerHTML=h;
  VEHG.hud=(kmh,gear)=>{const a=A(clamp(Math.abs(kmh),0,40)),rr=r-20,n=document.getElementById('drvNeedle');n.setAttribute('x2',cx+Math.cos(a)*rr);n.setAttribute('y2',cy-Math.sin(a)*rr);
    document.getElementById('drvV').textContent=String(Math.round(Math.abs(kmh)));document.getElementById('drvG').textContent='KM/H · '+gear;
    document.getElementById('drvWheelSvg').style.transform='rotate('+QIN.wheel+'rad)'};
})();

// ---------- Aufsitzen / Absteigen ----------
function vehMount(){
  if(!VEHG.ready||VEHG.driving)return;
  VEHG.driving=true;actTarget=null;const b=$('act');if(b)b.style.display='none';$('harvest').style.display='none';
  optWant=null;yaw=VEHG.h;pitch=-.36;VEHG.v=0;QIN.wheel=0;QIN.gas=QIN.brake=0;
  document.body.classList.add('drive');if(joy){joy.id=null;joy.x=joy.y=0}
  msg('Aufgesessen – Gas rechts, lenken links. Das Wild hört den Motor weit!',3);
}
function vehDismount(){
  if(!VEHG.driving)return;
  if(Math.abs(VEHG.v)>2.2){msg('Erst anhalten',1.2);return}
  // links neben das Quad, sonst rechts
  let spot=null;for(const sx of [-1.4,1.4,0]){const lx=sx,lz=sx?0:2.2,x=VEHG.x+Math.cos(VEHG.h)*lx+Math.sin(VEHG.h)*lz,z=VEHG.z-Math.sin(VEHG.h)*lx+Math.cos(VEHG.h)*lz;
    if(!vehBlocked(x,z)&&!vehTree(x,z)){spot={x,z};break}}
  if(!spot)spot={x:VEHG.x+1.4,z:VEHG.z};
  VEHG.driving=false;VEHG.v=0;QIN.gas=QIN.brake=0;vehAudio(-1);document.body.classList.remove('drive');
  PL.x=spot.x;PL.z=spot.z;PL.noise=.3;pitch=-.05;vehSavePark();if(QARMS.rig)QARMS.rig.visible=false;
  msg('Abgestiegen',1.2);
}

// ---------- Einbindung ins Spiel ----------
{const _u=updatePirsch;updatePirsch=function(dt){
  if(!VEHG.driving)return _u.apply(this,arguments);
  if(!isIsle()||LODGE.in){vehDismount();return _u.apply(this,arguments)}
  const st=vehStep(dt);VEHG.hud&&VEHG.hud(VEHG.v*3.6,st.gear);
  if(grassCenter&&Math.hypot(PL.x-grassCenter.x,PL.z-grassCenter.z)>14)scatterGrass(PL.x,PL.z,52,grassFilter);
  placeSun(PL.x,PL.z);harvestA=null;
}}
// Kamera: Augen des Fahrers, folgt Neigung des Quads; Gewehr weg; Arme am Lenker
{const _u=updateViewmodel;updateViewmodel=function(dt,sm){
  _u.apply(this,arguments);
  if(!VEHG.driving)return;
  rifle.visible=false;optWant=null;if(cam.fov!==72){cam.fov=72;cam.updateProjectionMatrix()}
  const eye=new THREE.Vector3(0,1.68,.2).applyMatrix4(VEHG.g.matrixWorld);cam.position.copy(eye);
  const vq=VEHG.g.getWorldQuaternion(new THREE.Quaternion());
  cam.quaternion.copy(vq).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch,yaw-VEHG.h,0,'YXZ')));cam.updateMatrixWorld(true);
  vehArmsUpdate();
}}
{const _f=fire;fire=function(){if(VEHG.driving){msg('Vom Quad wird nicht geschossen',1.4);return}return _f.apply(this,arguments)}}
// Antippen: am Quad „Aufsitzen“
{const _ui=updateInteract;updateInteract=function(){
  if(VEHG.driving){actTarget=null;const b=$('act');if(b&&b.style.display!=='none')b.style.display='none';return}
  _ui.apply(this,arguments);
  if(actTarget||!VEHG.ready||!VEHG.owned||!isIsle()||!started||ended||paused||!PL.onFoot||LODGE.in||optKind==='scope'||optKind==='glass')return;
  const dx=VEHG.x-PL.x,dz=VEHG.z-PL.z,dist=Math.hypot(dx,dz);if(dist>3.2)return;
  const d=lookDir(),hl=Math.hypot(d.x,d.z)||1;if(dist>1&&(dx*d.x+dz*d.z)/(dist*hl)<.4)return;
  actTarget={k:'veh_quad',label:'Aufsitzen'};const b=$('act');if(b.textContent!=='Aufsitzen')b.textContent='Aufsitzen';if(b.style.display!=='grid')b.style.display='grid';
}}
{const _da=doAct;doAct=function(){if(actTarget&&actTarget.k==='veh_quad'){vehMount();return}return _da.apply(this,arguments)}}
// Shop geschlossen → vielleicht gerade gekauft
{const _c=closeShop;closeShop=function(){const r=_c.apply(this,arguments);vehSync();if(VEHG.owned&&VEHG.ready)msg('Dein Quad steht vor der Lodge',2.5);return r}}
// Reisen/Neuaufbau: Quad wieder in die Szene
{const _b=buildWorld;buildWorld=function(){const r=_b.apply(this,arguments);if(VEHG.g&&VEHG.g.parent!==scene)scene.add(VEHG.g);VEHG.driving&&vehDismount();vehSync();if(VEHG.ready)vehPose(1);return r}}

// ---------- Karten: Quad-Symbol ----------
function drawQuadIcon(x,px,py,s){x.save();x.translate(px,py);x.scale(s,s);
  x.fillStyle='rgba(20,24,20,.85)';x.strokeStyle='#e8a64a';x.lineWidth=2;x.beginPath();if(x.roundRect)x.roundRect(-10,-10,20,20,5);else x.rect(-10,-10,20,20);x.fill();x.stroke();
  x.fillStyle='#e8a64a';x.fillRect(-4,-6,8,12);x.fillStyle='#f4efe6';for(const [a,b] of [[-7,-6],[4,-6],[-7,3],[4,3]])x.fillRect(a,b,3,4);x.restore()}
{const _mp=isleMiniPins;isleMiniPins=function(x,toP,S){_mp.apply(this,arguments);
  if(!VEHG.ready||!VEHG.owned||VEHG.driving)return;const p=toP(VEHG.x,VEHG.z);if(p[0]<-10||p[1]<-10||p[0]>S+10||p[1]>S+10)return;drawQuadIcon(x,p[0],p[1],.9)}}
{const _mr=mapRender;mapRender=function(){const r=_mr.apply(this,arguments);
  if(VEHG.ready&&VEHG.owned&&!VEHG.driving){const cv=document.getElementById('mapCv'),x=cv&&cv.getContext&&cv.getContext('2d');if(x){
    const [px,py]=mapW2S(VEHG.x,VEHG.z);drawQuadIcon(x,px,py,1.1);MAPV.pins.push({t:'quad',px,py,name:'Quad',sub:'',x:VEHG.x,z:VEHG.z})}}
  return r}}

// Start: nach dem Laden prüfen, ob ein Quad gekauft wurde
setTimeout(function chk(){if(typeof started!=='undefined'&&started&&typeof isIsle==='function'&&isIsle())vehSync();else setTimeout(chk,1500)},1500);
