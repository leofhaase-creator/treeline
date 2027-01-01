'use strict';
// ===================== Geländelaster: Fahren, Federung, Moor (hängt sich an js/vehicle.js, das unverändert geladen wird) =====================
LASTER.FAHRT=(()=>{
const W=LASTER.W,kl=(x,a,b)=>Math.max(a,Math.min(b,x)),m=W.mass;
const t=FZT.laster={id:'laster',name:W.name,lang:W.lang,file:null,vmax:W.tempo.strasse,VREV:W.rueckwaerts/3.6,WR:m.rad,STEER:W.lenkung,AC:W.gas,BR:W.bremse,kg:W.nutzlast,plaetze:W.plaetze,auf:'auf den Laster',vom:'vom Laster',der:'Der Laster',ein:'Einsteigen',aus:'Aussteigen',
  eye:W.auge,pitch:W.blick,aussen:W.aussen,hw:m.hw,hl:m.hl,track:m.spur,fz:m.vorn,rz:m.hinten,tacho:60,bed:{y:W.bett.y,x:0,z:[.3,.7,1.1,1.5,1.9,2.3,2.6,2.8]}};
t.VMAX=t.vmax/3.6;t.WB=t.rz-t.fz;FZ_PARK.laster=[9,5];
const f=fzMake('laster');FZ.list.push(f);FZ.by.laster=f;Object.assign(f,{loading:true,vy:0,vp:0,vr:0,sink:0,stand:0,fest:false,last:0,plaetze:0,kg:0,ay:0,ax:0});
let M=null;const D={f,stufe:0};
D.einbauen=modell=>{M=modell;f.g=M.g;f.ready=true;f.loading=false;f.owned=true;f.lenk=M.lenk;f.wheels=M.raeder;scene.add(M.g)};
// Bodenhöhen unter den vier Rädern
function raeder(){const s=Math.sin(f.h),c=Math.cos(f.h),w=m.spur/2,P=(lx,lz)=>LASTER.G.rad(f.x+c*lx+s*lz,f.z-s*lx+c*lz);const q=f.sink*f.sink*(3-2*f.sink)*W.moor.tiefe;return [P(-w,m.vorn)-q*.85,P(w,m.vorn)-q*.9,P(-w,m.hinten)-q*1.1,P(w,m.hinten)-q]}
// Achsen folgen dem Boden, der Aufbau schwingt auf den Federn träge nach (wankt)
function federn(dt,ax,ay){const [vl,vr,hl,hr]=raeder(),F=W.feder,zv=(vl+vr)/2,zh=(hl+hr)/2,ty0=(zv*m.hinten-zh*m.vorn)/t.WB,tp=Math.atan2(zv-zh,t.WB),tr=Math.atan2((vr+hr-vl-hl)/2,m.spur),ty=ty0-F.einfedern*f.last,zp=tp+kl(ax*F.nick,-.05,.05),zr=tr+kl(ay*F.seite,-.085,.085)+(f.kranlast||0);
  if(dt===0){f.y=ty;f.pitch=tp;f.roll=tr+(f.kranlast||0);f.vy=f.vp=f.vr=0}else{const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n,w1=F.hz*6.2832,w2=F.wankHz*6.2832*(1-.12*f.last);
    for(let i=0;i<n;i++){f.vy+=((ty-f.y)*w1*w1-2*F.daempfung*w1*f.vy)*h;f.y+=f.vy*h;f.vp+=((zp-f.pitch)*w1*w1*.8-2*F.daempfung*w1*f.vp)*h;f.pitch+=f.vp*h;f.vr+=((zr-f.roll)*w2*w2-2*F.wankDaempfung*w2*f.vr)*h;f.roll+=f.vr*h}
    f.pitch=kl(f.pitch,tp-.045,tp+.045);f.roll=kl(f.roll,tr-.10,tr+.10)}
  // Anschlag: die Räder dürfen nie im Boden oder Kotflügel stecken → der Aufbau wird angehoben
  let heb=0;for(const [z,a,b] of [[m.vorn,vl,vr],[m.hinten,hl,hr]]){const auf=f.y-z*Math.sin(f.pitch);heb=Math.max(heb,(a+b)/2-auf-F.weg)}if(heb>0){f.y+=heb;f.vy=Math.max(0,f.vy)}
  f.rad=[vl,vr,hl,hr]}
function zeigen(){const g=f.g;g.position.set(f.x,f.y,f.z);g.rotation.set(0,0,0);g.rotateY(f.h);g.rotateX(f.pitch);g.rotateZ(f.roll);const [vl,vr,hl,hr]=f.rad||raeder();
  for(const [A,z,a,b] of [[M.achsen.achse_v,m.vorn,vl,vr],[M.achsen.achse_h,m.hinten,hl,hr]]){const auf=f.y-z*Math.sin(f.pitch),dy=(a+b)/2-auf;A.position.y=m.rad+kl(dy,-.24,.12);A.rotation.z=kl(Math.atan2(b-a,m.spur)-f.roll,-.17,.17);
    for(const q of M.federn)if((q.position.z<0)===(z<0)){const u=A.position.y+.225+Math.sin(A.rotation.z)*q.position.x;q.position.y=u;q.scale.y=Math.max(.08,1.125-u)}}
  const sa=f.steer*t.STEER;for(const w of M.raeder){w.steer.rotation.y=w.front?sa:0;w.spin.rotation.x=-f.spin}
  M.lenk.g.quaternion.copy(M.lenk.q0).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),f.steer*4.2));g.updateMatrixWorld(true)}
D.federn=federn;D.zeigen=zeigen;
const imMoor=()=>LASTER.G.belag(f.x,f.z)==='moor';
// Moor: fahrend sinkt er nie ein. Nur VOLL beladen und im STAND: Warnung, dann langsam tiefer.
function moor(dt){const Q=W.moor,voll=f.plaetze>=W.plaetze,steht=Math.abs(f.v)<.25;
  if(imMoor()&&voll&&steht){const vor=f.stand;f.stand+=dt;if(vor<Q.warnung&&f.stand>=Q.warnung)msg('Der Boden wird weich – in '+(Q.stand-Q.warnung)+' Sekunden sinkt der volle Laster ein. Weiterfahren!',5);if(vor<Q.stand&&f.stand>=Q.stand)msg('Der Laster sinkt langsam ein – jetzt losfahren!',5);
    if(f.stand>Q.stand&&!f.fest){const s=f.sink;f.sink=Math.min(1,f.sink+dt/Q.dauer);if(s<.5&&f.sink>=.5)msg('Der Laster steckt schon tief – sofort losfahren!',5);if(f.sink>=1){f.fest=true;msg('Festgefahren! Zurücksetzen hilft hier auf der Testseite',6)}}}
  else if(!f.fest){if(!steht||!imMoor()||!voll)f.stand=0;if(!steht||!imMoor())f.sink=Math.max(0,f.sink-dt*Q.heraus*(1+Math.abs(f.v)))}
  D.stufe=f.fest?3:f.sink>0?2:f.stand>=Q.warnung?1:0}
function schritt(dt){const kb=keys,gas=QIN.gas||kb.w||kb.arrowup?1:0,brk=QIN.brake||kb.s||kb.arrowdown?1:0;
  if(kb.a||kb.arrowleft)QIN.wheel=clamp(QIN.wheel-2.6*dt,-2.4,2.4);if(kb.d||kb.arrowright)QIN.wheel=clamp(QIN.wheel+2.6*dt,-2.4,2.4);if(QIN.wheelTouch==null&&!(kb.a||kb.d||kb.arrowleft||kb.arrowright))QIN.wheel*=Math.pow(.02,dt);
  f.steer+=kl(-QIN.wheel/2.4-f.steer,-W.lenkTempo*dt,W.lenkTempo*dt);
  const b=LASTER.G.belag(f.x,f.z),l=f.last,vm=W.tempo[b]/3.6*(1-(1-W.vollTempo)*l),AC=W.gas*(1-(1-W.vollGas)*l),BR=W.bremse*(1-(1-W.vollBremse)*l),v0=f.v;let v=v0;f.belag=b;
  if(f.fest){v=0;f.spin+=(gas?7:brk?-5:0)*dt}
  else{if(brk&&!gas){if(v>.15){v=Math.max(0,v-BR*dt);f.rev=0}else{f.rev=(f.rev||0)+dt;if(f.rev>.4)v=Math.max(-t.VREV*(b==='moor'?.6:1),v-1.5*dt)}}else{f.rev=0;if(brk&&v>0)v=Math.max(0,v-BR*dt)}
    if(gas&&!brk){if(v<-.05)v=Math.min(0,v+BR*dt);else if(v<vm)v=Math.min(vm,v+AC*(1-Math.pow(v/vm,3)*.93)*dt)}
    if(v>vm)v=Math.max(vm,v-(W.abbremsen+(v-vm)*.5)*dt);
    if(!gas&&!brk){const d=(W.rollen+.006*v*v+(b==='moor'?1.1:b==='wiese'?.4:0))*dt;v=Math.abs(v)<d?0:v-Math.sign(v)*d}
    const hz=9.81*Math.sin(f.pitch)*W.hang;if(Math.abs(v)>.05||gas||Math.abs(hz)>1.4)v-=hz*(1+.35*l)*dt*(gas||brk?1:.8)}
  const qm=3.1,sa0=f.steer*t.STEER*(1-.45*Math.abs(v)/t.VMAX);let dh=v/t.WB*Math.tan(sa0);const aq=Math.abs(v*dh);if(aq>qm)dh*=qm/aq;f.h+=dh*dt;yaw+=dh*dt;
  let nx=f.x-Math.sin(f.h)*v*dt,nz=f.z-Math.cos(f.h)*v*dt,hit=null,streif=0;const s=Math.sin(f.h),c=Math.cos(f.h);
  for(const [o,r] of fzCircles(f)){const cx=nx+s*o,cz=nz+c*o,tr=vehTree(cx,cz,r+.12);if(tr){const ux=(cx-tr.t[0])/(tr.d||1),uz=(cz-tr.t[1])/(tr.d||1);nx+=tr.t[0]+ux*tr.min-cx;nz+=tr.t[1]+uz*tr.min-cz;const auf=(s*ux+c*uz)*Math.sign(v);// 1 = frontal auf den Stamm, 0 = er streift nur die Seite
    if(auf>.8)hit='Baum';else if(auf>0)streif=Math.max(streif,auf)}}if(streif&&!hit)v-=v*streif*streif*Math.min(1,dt*5);
  const o=fzOther(f,nx,nz);if(o&&!fzOther(f,f.x,f.z))hit=o.t.name;const G=LASTER.G.grenzen;if(nx<G[0]||nx>G[1]||nz<G[2]||nz>G[3])hit='Hier endet die Strecke';
  if(LASTER.LAD&&LASTER.LAD.imWeg(nx,nz,f.h)&&!LASTER.LAD.imWeg(f.x,f.z,f.h))hit='Ladung im Weg';
  if(hit&&hit!=='Baum'){nx=f.x;nz=f.z}if(hit){if(Math.abs(v)>2)msg(hit+'! Langsamer fahren',1.4);v=hit==='Baum'&&Math.abs(v)>2.5?-v*.2:0}
  f.x=nx;f.z=nz;f.v=v;if(!f.fest)f.spin+=v/t.WR*dt;const ax=(v-v0)/dt;f.ax+=(kl(ax,-7,7)-f.ax)*Math.min(1,dt*7);f.ay+=(v*dh-f.ay)*Math.min(1,dt*6);
  moor(dt);federn(dt,f.ax,-f.ay);zeigen();if(b==='moor'||b==='wiese'&&Math.abs(v)>1)LASTER.G.spuren(f,.17);
  LASTER.LEBEN.brems=!!(brk&&v>=0&&!(f.rev>.4));LASTER.LEBEN.rueck=v<-.1||f.rev>.4;
  PL.x=f.x;PL.z=f.z;PL.moving=Math.abs(v)>.3;PL.speed=Math.abs(v);vehAudio(gas);return {gear:v<-.1?'R':gas||v>.1?'D':'N'}}
D.schritt=schritt;D.moor=moor;
// ---------- Truck zum Vergleich: Moor-Regeln wie in revier_moor.js ----------
function truckMoor(dt,alt){const q=FZ.by.truck,Q=W.truckMoor,kb=keys,gas=!!(QIN.gas||kb.w||kb.arrowup),rk=!!(QIN.brake||kb.s||kb.arrowdown);q.sink=q.sink||0;
  if(q.fest){const x=q.x,z=q.z,h=q.h,y=yaw;q.v=0;const r=alt(dt);q.x=x;q.z=z;q.h=h;yaw=y;q.v=0;if(gas||rk)q.spin+=(gas?11:-7)*dt;vehPose(1,q);return r}
  if(LASTER.G.belag(q.x,q.z)==='moor'){const v0=Q.tempo*(1-.6*q.sink);if(Math.abs(q.v)>v0)q.v-=Math.sign(q.v)*Math.min(Math.abs(q.v)-v0,(3+Math.abs(q.v)*2.2)*dt);q.gasT=gas||rk?(q.gasT||0)+dt:Math.max(0,(q.gasT||0)-dt*2);q.stT=Math.abs(q.v)<.35?(q.stT||0)+dt:0;const voll=q.gasT>2.6,steht=q.stT>1.2,vv=q.v,r=alt(dt);if(Math.abs(q.v)>v0&&Math.abs(vv)<=v0+.05)q.v=Math.sign(q.v)*v0;truckSinken(dt,(steht?Q.steht:1)*(voll?Q.vollgas:1));LASTER.G.spuren(q,.14);return r}
  q.gasT=0;if(q.sink>0)q.sink=Math.max(0,q.sink-dt*(.05+.12*Math.min(3,Math.abs(q.v))));return alt(dt)}
function truckSinken(dt,k){const q=FZ.by.truck,Q=W.truckMoor,vor=q.sink||0;q.sink=Math.min(1,vor+Q.sink*k*dt);for(const g of [.35,.6,.82])if(vor<g&&q.sink>=g)msg('Der Boden gibt nach! Zurück auf den Weg',4);if(q.sink>=1&&!q.fest){q.fest=true;q.v=0;msg('Der Truck steckt fest – „Zurücksetzen“ holt ihn heraus',6)}}
{const _s=vehStep;vehStep=function(dt){const q=FZ.driving;if(q===f)return schritt(dt);if(q&&q.id==='truck')return truckMoor(dt,d=>_s.call(this,d));return _s.apply(this,arguments)}}
{const _p=vehPose;vehPose=function(snap,q){q=q||fzCur();if(q===f){if(snap){federn(0,0,0);if(f.g)zeigen()}return {tp:f.pitch,tr:f.roll,ty:f.y}}const r=_p.call(this,0,q);if(q.sink>0){const s=q.sink*q.sink*(3-2*q.sink);r.ty-=W.truckMoor.tiefe*s;r.tp+=.045*s;r.tr+=.05*s}if(snap){q.pitch=r.tp;q.roll=r.tr;q.y=r.ty;if(q.g)vehApply(q)}return r}}
{const _a=vehApply;vehApply=function(q){q=q||fzCur();if(q===f)return zeigen();return _a.call(this,q)}}
D.ruhe=dt=>{f.v=0;f.ax*=.9;f.ay*=.9;if(imMoor())moor(dt);else{f.stand=0;f.sink=Math.max(0,f.sink-dt*.1);D.stufe=0}federn(dt,0,0);zeigen();LASTER.LEBEN.brems=LASTER.LEBEN.rueck=false};
D.setzen=(q,x,z,h)=>{q.x=x;q.z=z;q.h=h;q.v=0;q.steer=0;q.sink=0;q.fest=false;q.stand=0;q.gasT=q.stT=0;vehPose(1,q)};
return D})();
