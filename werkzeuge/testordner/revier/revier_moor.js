'use strict';
// ===================== Revier (Test) 7/8: Moor – Pfosten, Knüppeldamm, Einsinken und Festfahren, Seilwinde, Bauer. NUR im Testordner bei test/?revier=1 =====================
// Spielstand: optionales Feld revier.m = {fahrzeug:[x,z,Richtung,Einsinken 0–1,fest 0/1], bauer:[fahrzeug,Sekunden bis er da ist]} (fehlt = kein Fahrzeug steckt im Moor). Gekaufte Winden: ausruestung.extras „winde_quad“, „winde_carry“, „winde_truck“ (Verkauf: testladen.js).
REVIER.MOOR=(()=>{
// ---------- Werte (hier ändern) ----------
const SINK={quad:.0128,carry:.0327,truck:.0188};   // Einsinken je Sekunde bei ruhiger Fahrt (1 = festgefahren). Schmale Reifen: der Carry sinkt am schnellsten, dann der Truck, das Quad kommt am weitesten
const STEHT=.93,GEPARKT=.27;                       // Faktor beim Stehenbleiben mit laufendem Motor und für abgestellte Fahrzeuge
const TIEFE={quad:.2,carry:.23,truck:.32};          // so tief steckt das Fahrzeug, wenn es fest ist (m)
const TEMPO={quad:3.9,carry:3.35,truck:2.8};        // Höchsttempo neben dem Weg (m/s): 14, 12 und 10 km/h
const SEIL=40,ABSTAND=33,BAUER=REVIER_PREISE.bauer,BAUER_S=30;    // Seillänge, größter Abstand zum nächsten Pfosten, Preis und Wartezeit (echte Sekunden) für den Bauern
const VORNE={quad:[.52,-1.06],carry:[.42,-1.76],truck:[.56,-2.42]};   // Platz der Winde am Fahrzeug [Höhe, vorn]
const R0=REVIER,B=R0.WELTB,M=R0.M,BC=R0.BC,$=id=>document.getElementById(id),D={pfosten:[],W:null,warte:null,stat:{}};
const frei=()=>started&&!ended&&!paused&&isIsle()&&B.fertig&&!(typeof WK!=='undefined'&&WK.in);
const usd=n=>typeof fmtD==='function'?fmtD(n):Math.round(n)+' $',grp=new THREE.Group();grp.name='moor';
const nass=(x,z)=>R0.belag(x,z)===BC.WASSER;
// Freie Seilbahn: kein Wasserloch zwischen Fahrzeug und Festmachpunkt
function klar(x,z,a,b){const L=Math.hypot(a-x,b-z),n=Math.ceil(L/1.2);for(let i=1;i<n;i++)if(nass(x+(a-x)*i/n,z+(b-z)*i/n))return false;return true}
// ---------- Pfosten: an den Moorwegen in Reihe, sonst einzeln, bis überall einer in Reichweite steht ----------
function pfostenPlan(){const L=[],rn=R0.zufall(4711),gut=(x,z,w)=>R0.imMoor(x,z)&&R0.wegAbst(x,z)>w&&![[0,0],[1.6,0],[-1.6,0],[0,1.6],[0,-1.6]].some(([a,b])=>nass(x+a,z+b));
  const setz=(x,z,alt)=>L.push([x,z,.15,1.5,{alt,h:alt?.85+rn()*.35:1.15+rn()*.25,dx:(rn()-.5)*(alt?.42:.2),dz:(rn()-.5)*(alt?.42:.2),ry:rn()*6.28,d:.92+rn()*.22}]);
  R0.WEGE.forEach((w,i)=>{let s=8,seite=1;const l=w.l;for(let k=1;k<l.length;k++){const a=l[k-1],b=l[k],d=Math.hypot(b[0]-a[0],b[1]-a[1]);while(s<d){const t=s/d,q=(w.b||1.5)+1.5+rn()*.5,x=a[0]+(b[0]-a[0])*t-(b[1]-a[1])/d*q*seite,z=a[1]+(b[1]-a[1])*t+(b[0]-a[0])/d*q*seite;if(gut(x,z,2.8)&&!L.some(p=>Math.hypot(p[0]-x,p[1]-z)<11))setz(x,z,false);seite=-seite;s+=19+rn()*9}s-=d}});
  const da=(x,z)=>L.some(p=>{const d=Math.hypot(p[0]-x,p[1]-z);return d<ABSTAND&&klar(x,z,p[0],p[1])});
  for(let z=290;z<850;z+=6)for(let x=-280;x<580;x+=6){if(!R0.imMoor(x,z)||nass(x,z)||da(x,z))continue;let ok=false;for(const [a,b] of [[15,15],[8,17],[17,5],[0,16],[10,8],[-10,10],[5,4],[0,0],[-3,0],[3,0],[0,3],[0,-3]]){const X=x+a+(rn()-.5)*2,Z=z+b+(rn()-.5)*2;if(gut(X,Z,2.8)&&klar(x,z,X,Z)){setz(X,Z,true);ok=true;break}}if(!ok)D.stat.luecke=(D.stat.luecke||0)+1}
  return L}
function eintragen(L){for(const e of L){const k=Math.floor(e[0]/8)+','+Math.floor(e[1]/8);let c=B.tg.get(k);if(!c)B.tg.set(k,c=[]);if(!c.includes(e))c.push(e)}}
// kräftiger, leicht kantiger Eichenpfosten mit schrägem Kopf und Seilrille
function pfostenGeo(){const b=M.kasten();b.roll('holz',.135,.165,1.9,0,-.05,0,0xb89a78,9);b.roll('holz',.085,.135,.1,.005,.95,0,0xd8bf98,9,.08);b.roll('matt',.147,.15,.05,0,.62,0,0x6a5742,9);b.box('holz',.05,1.2,.035,.135,.1,.03,0x927654,.3,0,.03);return b.geos()}
const dm=new THREE.Object3D();
// eigenes Material: three.js r128 verträgt dasselbe Material nicht mit und ohne Farbe je Stück
const PF=[];   // Pfosten: werden nur in der Nähe des Moors gezeichnet
function pfostenBauen(){const geo=pfostenGeo();for(const k in geo){const im=new THREE.InstancedMesh(geo[k],M.MAT[k].clone(),D.pfosten.length);D.pfosten.forEach((p,i)=>{const e=p[4],y=heightAt(p[0],p[1]);dm.position.set(p[0],y+e.h-.95,p[1]);dm.rotation.set(e.dx,e.ry,e.dz,'YXZ');dm.scale.set(e.d,1,e.d);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);im.setColorAt(i,new THREE.Color().setScalar(e.alt?.78:1))});im.receiveShadow=true;im.frustumCulled=false;PF.push(im);grp.add(im)}}
// Knüppeldamm: Stücke aus quer liegenden Rundhölzern, nur in der Nähe sichtbar
const DAMM=[];
function dammBauen(){const rn=R0.zufall(815),geo=new THREE.CylinderGeometry(.085,.1,1,7,1);geo.rotateZ(Math.PI/2);const mat=M.MAT.holz.clone();mat.vertexColors=false;
  R0.WEGE.forEach(w=>{if(!w.moor)return;const l=w.l;let s=0,ab=26+rn()*20,len=11+rn()*9,im=[],naechst=0;const P=[];
    for(let k=1;k<l.length;k++){const a=l[k-1],b=l[k],d=Math.hypot(b[0]-a[0],b[1]-a[1]),r=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);for(;naechst<s+d;naechst+=.205){if(naechst<ab)continue;if(naechst>ab+len){if(im.length>20)P.push(im);im=[];ab=naechst+34+rn()*42;len=10+rn()*12;continue}const t=(naechst-s)/d,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;if(!R0.imMoor(x,z))continue;im.push([x,z,r+Math.PI/2])}s+=d}if(im.length>20)P.push(im);
    for(const L of P){const g=new THREE.InstancedMesh(geo,mat,L.length);let mx=0,mz=0;L.forEach((q,i)=>{const br=2*(w.b+.25)+rn()*.7,v=(rn()-.5)*.3;dm.position.set(q[0]+Math.cos(q[2])*v,heightAt(q[0],q[1])-.015+rn()*.03,q[1]-Math.sin(q[2])*v);dm.rotation.set(rn()*6,q[2]+(rn()-.5)*.07,(rn()-.5)*.03,'YXZ');const k=.85+rn()*.35;dm.scale.set(br,k,k);dm.updateMatrix();g.setMatrixAt(i,dm.matrix);const h=.62+rn()*.35;g.setColorAt(i,new THREE.Color(.5*h,.42*h,.33*h));mx+=q[0];mz+=q[1]});g.receiveShadow=true;g.frustumCulled=false;g.userData={x:mx/L.length,z:mz/L.length};g.visible=false;DAMM.push(g);grp.add(g)}})}
// ---------- Tiefe, schlammige Spuren ----------
const SP={n:1400,i:0,letzte:{}};
function spurBauen(){const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d'),im=x.createImageData(64,64);for(let j=0;j<64;j++)for(let i=0;i<64;i++){const u=Math.abs(i/63-.5)*2,n=vnoise(i/5,j/5)*.3+vnoise(i/2,j/2+9)*.2,st=((j%16)<6?.12:0),o=(j*64+i)*4,rand=smooth(.6,.8,u),a=(1-smooth(.6,1,u+n*.4));const h=rand?.2+n*.3:.1+n*.16+st*.4;im.data[o]=255*h*.86;im.data[o+1]=255*h*.68;im.data[o+2]=255*h*.48;im.data[o+3]=255*a*.93}x.putImageData(im,0,0);
  const t=new THREE.CanvasTexture(c);t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;const g=new THREE.BufferGeometry(),p=new Float32Array(SP.n*18),u=new Float32Array(SP.n*12),no=new Float32Array(SP.n*18);for(let i=1;i<no.length;i+=3)no[i]=1;g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setAttribute('normal',new THREE.BufferAttribute(no,3));
  SP.m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.42,metalness:0,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}));SP.m.frustumCulled=false;SP.m.receiveShadow=true;SP.m.visible=false;SP.m.renderOrder=1;grp.add(SP.m)}
function spur(f){const t=f.t,q={x:f.x,z:f.z,h:f.h,s:0},a=SP.letzte[f.id];if(!a||Math.hypot(a.x-q.x,a.z-q.z)>3){SP.letzte[f.id]=q;return}const d=Math.hypot(a.x-q.x,a.z-q.z);if(d<.4)return;q.s=a.s+d;const br=f.id==='truck'?.21:f.id==='quad'?.17:.16,P=SP.m.geometry.attributes.position,U=SP.m.geometry.attributes.uv,eck=(o,lx,lz)=>{const c=Math.cos(o.h),s=Math.sin(o.h),x=o.x+c*lx+s*lz,z=o.z-s*lx+c*lz;return [x,heightAt(x,z)+.035,z]};
  for(const lz of [t.fz,t.rz])for(const sx of [-1,1]){const l=sx*t.track/2,E=[eck(a,l-br,lz),eck(a,l+br,lz),eck(q,l+br,lz),eck(q,l-br,lz)],uv=[[0,a.s],[1,a.s],[1,q.s],[0,q.s]],oben=((E[1][2]-E[0][2])*(E[2][0]-E[0][0])-(E[1][0]-E[0][0])*(E[2][2]-E[0][2]))>0;(oben?[0,1,2,0,2,3]:[0,2,1,0,3,2]).forEach((e,k)=>{P.setXYZ(SP.i*6+k,E[e][0],E[e][1],E[e][2]);U.setXY(SP.i*6+k,uv[e][0],uv[e][1])});SP.i=(SP.i+1)%SP.n}
  P.needsUpdate=U.needsUpdate=true;SP.m.visible=true;SP.letzte[f.id]=q}
// ---------- Schlammspritzer ----------
const KL={n:36,L:[]};
function spritzBauen(){KL.m=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.045,0),new THREE.MeshLambertMaterial({color:0x3a2d1f}),KL.n);KL.m.frustumCulled=false;KL.m.visible=false;for(let i=0;i<KL.n;i++)KL.L.push({t:0});grp.add(KL.m)}
function spritzen(f,k){for(let n=0;n<k;n++){const e=KL.L.find(q=>q.t<=0);if(!e)return;const t=f.t,sx=Math.random()<.5?-1:1,lz=Math.random()<.5?t.fz:t.rz,lx=sx*t.track/2,c=Math.cos(f.h),s=Math.sin(f.h),v=1.5+Math.random()*2.5;e.t=.8;e.x=f.x+c*lx+s*(lz+t.WR*.8);e.z=f.z-s*lx+c*(lz+t.WR*.8);e.y=heightAt(e.x,e.z)+.08;e.vx=s*v+c*sx*.7;e.vz=c*v-s*sx*.7;e.vy=1.6+Math.random()*2;e.g=.5+Math.random()}}
function spritzTakt(dt){let an=false;KL.L.forEach((e,i)=>{if(e.t>0){an=true;e.t-=dt;e.vy-=9.8*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;e.z+=e.vz*dt;dm.position.set(e.x,e.y,e.z);dm.rotation.set(e.t*9,e.t*5,0);dm.scale.setScalar(e.g)}else dm.scale.setScalar(0);dm.updateMatrix();KL.m.setMatrixAt(i,dm.matrix)});KL.m.visible=an;if(an)KL.m.instanceMatrix.needsUpdate=true}
// ---------- Einsinken ----------
const imWeichen=f=>R0.weich(f.x,f.z),last=f=>{try{return fzLoadKg(f)/f.t.kg}catch(e){return 0}};
let hinT=-9;const sag=(t,d,immer)=>{if(!immer&&time-hinT<2)return;hinT=time;msg(t,d||4)};
function sinken(f,dt,k){const vor=f.sink||0;if(f.fest)return;f.sink=Math.min(1,vor+SINK[f.id]*(1+1.2*Math.min(1.5,last(f)))*k*dt);const s=f.sink;
  if(FZ.driving===f){if(vor<.02&&s>=.02&&!D.erst){D.erst=true;sag(f.id==='carry'?'Weicher Boden – der Carry sinkt hier schnell ein, zurück auf den Weg':'Weicher Boden – nur langsam, nicht stehen bleiben',4)}for(const g of [.35,.6,.82])if(vor<g&&s>=g)sag(g<.5?'Der Boden gibt nach! Zurück auf den Weg':g<.8?'Der Boden gibt nach! Das Fahrzeug sinkt ein – sofort umkehren':'Der Boden gibt nach! Gleich steckst du fest',4,true)}
  if(s>=1){f.fest=true;f.v=0;if(FZ.driving===f)sag('Festgefahren! '+(hatWinde(f.id)?'Aussteigen und die Seilwinde nehmen – oder den Bauern rufen':'Der Bauer kann dein Fahrzeug herausziehen'),7,true);else sag((f.t.der||'Dein Fahrzeug')+' ist im Moor eingesunken',5,true);saveSoon('moor')}}
{const _p=vehPose;vehPose=function(snap,f){f=f||fzCur();const r=_p.call(this,0,f);if(isIsle()&&f.sink>0){const s=f.sink*f.sink*(3-2*f.sink);r.ty-=TIEFE[f.id]*s;r.tp+=.045*s;r.tr+=.05*s*(f.schief||(f.schief=Math.random()<.5?-1:1))}if(snap){f.pitch=r.tp;f.roll=r.tr;f.y=r.ty;if(f.g)vehApply(f)}return r}}
{const _v=vehStep;vehStep=function(dt){const f=FZ.driving;if(!isIsle()||!f||!B.fertig)return _v.apply(this,arguments);
  const kb=typeof keys!=='undefined'?keys:{},gas=!!(QIN.gas||kb.w||kb.arrowup),rueck=!!(QIN.brake||kb.s||kb.arrowdown);
  if(D.W&&D.W.phase==='zieht'&&D.W.f===f){PL.x=f.x;PL.z=f.z;PL.moving=false;PL.speed=0;PL.noise=2;vehAudio(.5);return {gear:'N'}}
  if(f.fest){const x=f.x,z=f.z,h=f.h,y=yaw;f.v=0;const r=_v.apply(this,arguments);f.x=x;f.z=z;f.h=h;yaw=y;f.v=0;PL.x=x;PL.z=z;PL.moving=false;PL.speed=0;if(gas||rueck){f.spin+=(gas?11:-7)*dt;if(Math.random()<dt*22)spritzen(f,1);if(time-(D.fT||-9)>5){D.fT=time;sag('Die Räder drehen durch – das Fahrzeug steckt fest',3)}}vehPose(1,f);r.gear=gas?'D':rueck?'R':'N';return r}
  if(imWeichen(f)){const v0=TEMPO[f.id]*(1-.6*(f.sink||0));if(Math.abs(f.v)>v0)f.v-=Math.sign(f.v)*Math.min(Math.abs(f.v)-v0,(3+Math.abs(f.v)*2.2)*dt);f.gasT=gas||rueck?(f.gasT||0)+dt:Math.max(0,(f.gasT||0)-dt*2);
    f.stT=Math.abs(f.v)<.35?(f.stT||0)+dt:0;const voll=f.gasT>2.6,steht=f.stT>1.2;const vv=f.v,r=_v.apply(this,arguments);if(Math.abs(f.v)>v0&&Math.abs(vv)<=v0+.05)f.v=Math.sign(f.v)*v0;sinken(f,dt,(steht?STEHT:1)*(voll?1.9:1));spur(f);
    if((voll||f.sink>.3)&&(gas||rueck)){f.spin+=(gas?1:-1)*(3+9*f.sink)*dt;if(Math.random()<dt*(4+16*f.sink))spritzen(f,1)}return r}
  SP.letzte[f.id]=null;f.gasT=0;if(f.sink>0){f.sink=Math.max(0,f.sink-dt*(.05+.12*Math.min(3,Math.abs(f.v))))}return _v.apply(this,arguments)}}
{const _a=fzParkAll;fzParkAll=function(){const L=isIsle()?FZ.list.filter(f=>f.fest).map(f=>[f,f.x,f.z,f.h]):[],r=_a.apply(this,arguments);for(const [f,x,z,h] of L){f.x=x;f.z=z;f.h=h;if(f.ready)vehPose(1,f)}return r}}
// ---------- Seilwinde ----------
const hatWinde=id=>{try{return SH.extras.includes('winde_'+id)}catch(e){return false}};
function windeBauen(f){const b=M.kasten(),dk=0x24272a,gr=0x6d7276,st=0xb9b3a4;b.box('matt',.5,.03,.2,0,-.09,0,dk);for(const s of [-1,1]){b.roll('blech',.082,.082,.018,s*.125,.0,0,gr,18,0,Math.PI/2);b.box('matt',.03,.17,.17,s*.142,-.01,0,dk)}
  b.roll('blech',.04,.04,.25,0,0,0,gr,12,0,Math.PI/2);for(let i=0;i<9;i++)b.roll('matt',.062+(i%2)*.004,.062+(i%2)*.004,.026,-.105+i*.026,0,0,i%2?st:0x9b9587,14,0,Math.PI/2);
  b.roll('matt',.062,.062,.13,.225,0,0,dk,14,0,Math.PI/2);b.roll('blech',.05,.062,.02,.3,0,0,gr,14,0,Math.PI/2);b.box('matt',.1,.13,.13,-.21,-.005,0,0x9c2b20);
  b.box('blech',.34,.02,.025,0,.065,-.125,gr);b.box('blech',.34,.02,.025,0,-.075,-.125,gr);for(const s of [-1,1]){b.roll('blech',.014,.014,.13,s*.11,-.005,-.13,0xd4d7d8,8);}b.roll('blech',.014,.014,.2,0,.045,-.13,0xd4d7d8,8,0,Math.PI/2);b.roll('blech',.014,.014,.2,0,-.055,-.13,0xd4d7d8,8,0,Math.PI/2);
  const g=b.gruppe(true),h=M.kasten(),hk=new THREE.TorusGeometry(.036,.011,6,14,Math.PI*1.45);h.roll('matt',.009,.009,.07,0,-.005,-.155,st,6,Math.PI/2);h.add('blech',hk,0xb02a1c,M.lage(0,-.03,-.215,Math.PI/2,0,-.6));h.roll('blech',.014,.014,.035,0,-.004,-.185,0xb02a1c,8,Math.PI/2);const hg=h.gruppe(true);g.add(hg);g.userData.haken=hg;const v=VORNE[f.id];g.position.set(0,v[0],v[1]);if(f.id==='quad')g.scale.setScalar(.8);g.name='winde';return g}
function windenZeigen(){for(const f of FZ.list){const an=isIsle()&&f.ready&&f.owned&&hatWinde(f.id);if(an&&!f.winde){f.winde=windeBauen(f);f.g.add(f.winde)}if(f.winde){f.winde.visible=an;f.winde.userData.haken.visible=!(D.W&&D.W.f===f)}}}
const vorn=f=>{const v=VORNE[f.id];return new THREE.Vector3(0,v[0],v[1]-.14).applyMatrix4(f.g.matrixWorld)};
// Seil als dünner Schlauch, je Bild neu gelegt
const SL={n:22,s:5};
function seilBauen(){const g=new THREE.BufferGeometry(),ix=[];for(let i=0;i<SL.n;i++)for(let k=0;k<SL.s;k++){const a=i*SL.s+k,b=i*SL.s+(k+1)%SL.s;ix.push(a,b,a+SL.s,b,b+SL.s,a+SL.s)}g.setIndex(ix);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((SL.n+1)*SL.s*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array((SL.n+1)*SL.s*3),3));SL.m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0xc9c1ac,emissive:0x4a4434,roughness:.7,side:THREE.DoubleSide}));SL.m.frustumCulled=false;SL.m.castShadow=true;SL.m.visible=false;grp.add(SL.m);
  SL.r=new THREE.Mesh(new THREE.TorusGeometry(1,.09,6,22),new THREE.MeshStandardMaterial({color:0xd07a22,roughness:.7}));SL.r.visible=false;grp.add(SL.r);
  // Leuchtringe an allen erreichbaren Bäumen und Pfosten
  SL.z=new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1,.24,20,1,true),new THREE.MeshBasicMaterial({color:0xffa630,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false,depthTest:false}),90);SL.z.renderOrder=6;SL.z.frustumCulled=false;SL.z.visible=false;grp.add(SL.z)}
function seilLegen(a,b,durch){const P=SL.m.geometry.attributes.position,N=SL.m.geometry.attributes.normal,L=Math.hypot(b.x-a.x,b.z-a.z)||1,qx=-(b.z-a.z)/L,qz=(b.x-a.x)/L,r=.013;for(let i=0;i<=SL.n;i++){const t=i/SL.n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;let y=a.y+(b.y-a.y)*t-durch*4*t*(1-t);y=Math.max(y,heightAt(x,z)+.03);for(let k=0;k<SL.s;k++){const w=k/SL.s*6.283,c=Math.cos(w),s=Math.sin(w),o=i*SL.s+k;P.setXYZ(o,x+qx*c*r,y+s*r,z+qz*c*r);N.setXYZ(o,qx*c,s,qz*c)}}P.needsUpdate=N.needsUpdate=true;SL.m.visible=true}
function punkte(f){const o=vorn(f),L=[],R=5;for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++){const c=B.tg.get((Math.floor(o.x/8)+i)+','+(Math.floor(o.z/8)+j));if(c)for(const e of c){const d=Math.hypot(e[0]-o.x,e[1]-o.z);if((e[2]||0)>=.09&&d<SEIL-.5&&d>2.2&&klar(o.x,o.z,e[0],e[1]))L.push([d,e])}}return L.sort((a,b)=>a[0]-b[0]).slice(0,90).map(q=>q[1])}
function punkteZeigen(L){L.forEach((e,i)=>{dm.position.set(e[0],heightAt(e[0],e[1])+(e[4]?e[4].h*.72:1.05),e[1]);dm.rotation.set(0,0,0);const r=(e[4]?.17:e[2])+.13;dm.scale.set(r,1,r);dm.updateMatrix();SL.z.setMatrixAt(i,dm.matrix)});SL.z.count=L.length;SL.z.instanceMatrix.needsUpdate=true;SL.z.visible=L.length>0}
function seilNehmen(f){if(D.W)return;if(!hatWinde(f.id))return;D.W={phase:'seil',f,L:punkte(f)};punkteZeigen(D.W.L);sag(D.W.L.length?'Seil in der Hand – geh zu einem leuchtenden Baum oder Pfosten (höchstens 40 m)':'Hier ist nichts zum Festmachen in Reichweite – ruf den Bauern',5,true)}
function festmachen(){const w=D.W;if(!w||w.phase!=='seil')return;const e=nahPunkt();if(!e)return;w.phase='fest';w.ziel=e;SL.z.visible=false;sag('Seil ist fest. Zurück zum Fahrzeug und „Winde an“',5,true)}
function windeAn(){const w=D.W;if(!w||w.phase!=='fest')return;w.phase='zieht';w.t=0;w.steht=0;w.f.v=0;sag('Die Winde zieht …',3,true)}
function abbrechen(t){if(!D.W)return;const f=D.W.f;D.W=null;SL.m.visible=SL.r.visible=SL.z.visible=false;if(FZ.driving!==f&&VAU)vehAudio(-1);if(t)sag(t,3.5,true);saveSoon('moor')}
function nahPunkt(){const w=D.W;if(!w)return null;let b=null,bd=1.9;for(const e of w.L){const d=Math.hypot(e[0]-PL.x,e[1]-PL.z)-(e[2]||.2);if(d<bd){bd=d;b=e}}return b}
const knoten=e=>{const h=e[4]?e[4].h*.65:.7;return new THREE.Vector3(e[0],heightAt(e[0],e[1])+h,e[1])};
function ziehen(dt){const w=D.W,f=w.f,e=w.ziel;w.t+=dt;const o=vorn(f),dx=e[0]-o.x,dz=e[1]-o.z,d=Math.hypot(dx,dz)||1;f.sink=Math.max(0,(f.sink||0)-dt*.085);if(f.sink<.75)f.fest=false;
  if(d>1.5){const h=Math.atan2(-(e[0]-f.x),-(e[1]-f.z)),dh=clamp(Math.atan2(Math.sin(h-f.h),Math.cos(h-f.h)),-.3*dt,.3*dt);f.h+=dh;if(FZ.driving===f)yaw+=dh;const v=.12+.6*(1-f.sink);let nx=f.x+dx/d*v*dt,nz=f.z+dz/d*v*dt;const s=Math.sin(f.h),c=Math.cos(f.h);for(const [q,r] of fzCircles(f)){const cx=nx+s*q,cz=nz+c*q,t=vehTree(cx,cz,r);if(t&&t.t!==e){nx+=t.t[0]+(cx-t.t[0])/(t.d||1)*t.min-cx;nz+=t.t[1]+(cz-t.t[1])/(t.d||1)*t.min-cz}}
    const zu=fzCircles(f).some(([q])=>vehBlocked(nx+s*q,nz+c*q)&&!vehBlocked(f.x+s*q,f.z+c*q))||fzOther(f,nx,nz)&&!fzOther(f,f.x,f.z);const gew=zu?0:Math.hypot(nx-f.x,nz-f.z);if(!zu){f.x=nx;f.z=nz;f.spin+=v/f.t.WR*dt}w.steht=gew<v*dt*.25?w.steht+dt:0;spur(f)}
  if(Math.random()<dt*8*f.sink)spritzen(f,1);const P=vehPose(0,f);f.pitch+=(P.tp-f.pitch)*Math.min(1,dt*5);f.roll+=(P.tr-f.roll)*Math.min(1,dt*5);f.y+=(P.ty-f.y)*Math.min(1,dt*7);vehApply(f);if(FZ.driving!==f)PL.noise=Math.max(PL.noise||0,1.6);
  if(f.sink<=0&&(d<=1.5||!imWeichen(f)||w.steht>3)){f.fest=false;abbrechen(imWeichen(f)?'Das Fahrzeug ist frei – jetzt langsam zurück auf den Weg':'Das Fahrzeug ist frei und steht wieder auf festem Boden')}}
// ---------- Bauer ----------
function wegPlatz(x,z,f){const L=[];for(const w of R0.WEGE){if(w.pfad)continue;const l=w.l;for(let k=1;k<l.length;k++){const a=l[k-1],b=l[k],dx=b[0]-a[0],dz=b[1]-a[1],q=dx*dx+dz*dz||1,t=clamp(((x-a[0])*dx+(z-a[1])*dz)/q,0,1),X=a[0]+dx*t,Z=a[1]+dz*t;L.push([Math.hypot(X-x,Z-z),X,Z,Math.atan2(-dx,-dz)])}}L.sort((a,b)=>a[0]-b[0]);
  for(const q of L){const s=Math.sin(q[3]),c=Math.cos(q[3]);if(!fzCircles(f).some(([o,r])=>vehBlocked(q[1]+s*o,q[2]+c*o)||vehTree(q[1]+s*o,q[2]+c*o,r))&&!R0.weich(q[1],q[2])&&!FZ.list.some(o=>o!==f&&o.ready&&o.owned&&Math.hypot(o.x-q[1],o.z-q[2])<5))return q}return L[0]}
// Ablauf: rufen → 30 s Anzeige (man bewegt sich frei) → er ist da: kurz abblenden, Fahrzeug auf den Weg, erst jetzt bezahlen.
function bauerFragen(f){if(D.bestellt)return;const zu=()=>bauer(f);if(typeof STEU!=='undefined'&&STEU.frage){shopLoad();const g=Math.max(0,SH.money);STEU.frage('Bauer rufen?','Er kommt in etwa '+BAUER_S+' Sekunden und zieht dein Fahrzeug samt Ladung mit dem Trecker auf den nächsten Weg. Das kostet '+usd(BAUER)+', bezahlt wird erst, wenn er da ist.'+(g<BAUER?' Dein Geld reicht nicht – '+usd(BAUER-g)+' kommen zu deiner Schuld beim Bauern.':''),[['Nein',null],['Bauer rufen',zu]])}else zu()}
function bauer(f){if(D.blende||D.bestellt||!f)return;D.bestellt={id:f.id,t:BAUER_S};saveSoon('moor')}
function bauerAb(t){D.bestellt=null;if(t)sag(t,5,true);saveSoon('moor')}
function bauerTakt(dt){const q=D.bestellt;let e=$('rvBauer');const an=q&&started&&!ended&&isIsle();if(!an){if(e&&e.style.display!=='none')e.style.display='none';if(!q)return}
  const f=FZ.by[q.id];if(!D.blende&&f&&f.ready&&!D.warte){if(!f.owned)return bauerAb();if(!f.fest)return bauerAb('Dein Fahrzeug ist frei – der Bauer dreht wieder um, du zahlst nichts')}
  if(!an)return;if(!D.blende)q.t-=dt;const s=Math.max(0,Math.ceil(q.t));if(!e){e=document.createElement('div');e.id='rvBauer';e.innerHTML='<span></span><div><b></b></div>';document.body.appendChild(e)}
  const zeigen=!D.blende&&!LODGE.in&&!document.body.classList.contains('mapOpen');if(e.style.display!==(zeigen?'flex':'none'))e.style.display=zeigen?'flex':'none';const T='Der Bauer kommt … '+s+' s';if(e.firstChild.textContent!==T)e.firstChild.textContent=T;e.querySelector('b').style.width=Math.round(100-Math.max(0,q.t)/BAUER_S*100)+'%';
  if(q.t<=0&&f&&f.ready&&!D.warte&&!D.blende)bauerDa(f)}
// Nur wer im Fahrzeug sitzt oder daneben steht, sieht das Abblenden und steht danach neben dem Fahrzeug auf dem Weg. Alle anderen bleiben, wo sie sind.
function bauerDa(f){const dabei=!LODGE.in&&(FZ.driving===f||!FZ.driving&&PL.onFoot&&Math.hypot(PL.x-f.x,PL.z-f.z)<25);D.blende=true;const los=()=>{try{if(!D.bestellt||!f.fest||!f.owned)return bauerAb();
      abbrechen();const q=wegPlatz(f.x,f.z,f);f.x=q[1];f.z=q[2];f.h=q[3];f.v=0;f.sink=0;f.fest=false;vehPose(1,f);const s=Math.sin(f.h),c=Math.cos(f.h);if(FZ.driving===f){yaw=f.h;PL.x=f.x;PL.z=f.z}else if(dabei&&PL.onFoot&&!FZ.driving&&!LODGE.in){const l=-(f.t.hw+1);PL.x=f.x+c*l;PL.z=f.z-s*l;yaw=f.h-Math.PI/2}
      shopLoad();const z=Math.min(Math.max(0,SH.money),BAUER);SH.money-=z;shopSave();R0.FLUR.schuld+=BAUER-z;D.stat.bauer=[z,BAUER-z];D.bestellt=null;vehSavePark();try{renderHud()}catch(e){}saveSoon('moor');
      setTimeout(()=>sag('Der Bauer hat dein Fahrzeug auf den Weg gestellt ('+usd(BAUER)+(z<BAUER?', davon '+usd(BAUER-z)+' als Schuld':'')+')',6,true),dabei?500:0)}catch(e){console.error('Bauer',e);D.bestellt=null}};
  if(!dabei){los();D.blende=false;return}let b=$('rvBlende');if(!b){b=document.createElement('div');b.id='rvBlende';document.body.appendChild(b)}b.style.display='grid';b.innerHTML='<span>Der Bauer zieht dein Fahrzeug heraus …</span>';requestAnimationFrame(()=>b.classList.add('an'));
  setTimeout(()=>{los();b.classList.remove('an');setTimeout(()=>{b.style.display='none';D.blende=false},500)},1100)}
// ---------- Knöpfe und Warnung ----------
{const c=document.createElement('style');c.textContent=`
#rvReihe{display:none;position:fixed;left:50%;bottom:140px;transform:translateX(-50%);z-index:5;gap:10px;justify-content:center}
#rvReihe button{position:static;display:grid;place-items:center;grid-auto-flow:column;gap:7px;height:46px;border-radius:23px;padding:0 20px;white-space:nowrap;font:500 17px 'Barlow Condensed',Barlow,sans-serif;font-family:inherit;color:#f4efe6;background:rgba(18,22,18,.62);border:1px solid rgba(255,214,150,.5);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);cursor:pointer;transform:none;width:auto}
#rvReihe button i{font-style:normal;font-size:13px;opacity:.75;border:1px solid rgba(255,236,210,.45);border-radius:6px;padding:0 5px}
#rvReihe button.haupt{background:radial-gradient(circle at 40% 35%,#8a6a3a,#4d3a1c)}
body.drive #rvReihe{bottom:calc(min(25vh,158px) + 24px)}
#rvSink{display:none;position:fixed;left:50%;top:74px;transform:translateX(-50%);z-index:4;flex-direction:column;gap:6px;padding:8px 16px 10px;border-radius:14px;color:#ffe2b8;font-size:15px;font-weight:600;text-align:center;background:rgba(40,20,10,.55);border:1px solid rgba(255,170,90,.55);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);pointer-events:none}
#rvSink div{width:170px;height:6px;border-radius:3px;background:rgba(255,255,255,.18);overflow:hidden}#rvSink div b{display:block;height:100%;background:#ff9a3c}
#rvBlende{display:none;position:fixed;inset:0;z-index:60;background:#0b0d0b;color:#f4efe6;font-size:20px;place-items:center;opacity:0;transition:opacity .5s}#rvBlende.an{opacity:1}
#rvBauer{display:none;position:fixed;left:50%;top:128px;transform:translateX(-50%);z-index:4;flex-direction:column;gap:6px;align-items:center;padding:8px 16px 10px;border-radius:14px;color:#f4efe6;font-size:16px;font-weight:600;white-space:nowrap;background:rgba(18,22,18,.62);border:1px solid rgba(255,214,150,.5);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);pointer-events:none}
#rvBauer div{width:180px;height:6px;border-radius:3px;background:rgba(255,255,255,.18);overflow:hidden}#rvBauer div b{display:block;height:100%;background:#e8a24a}
@media (max-height:480px){#rvBauer{top:98px;font-size:14px}#rvReihe{bottom:122px}#rvReihe button{height:40px;font-size:15px;padding:0 14px}#rvSink{top:52px;font-size:13px}}`;document.head.appendChild(c)}
let RL=[];
function wahl(){if(!frei()||LODGE.in||D.blende||optKind==='scope'||optKind==='glass'||document.body.classList.contains('mapOpen'))return [];const L=[],w=D.W;
  if(w){const beiF=FZ.driving===w.f||(!FZ.driving&&fzDist(w.f,PL.x,PL.z)<3.4);if(w.phase==='seil'){if(nahPunkt())L.push(['Festmachen',festmachen,1]);L.push(['Seil zurück',()=>abbrechen('Seil aufgerollt')])}else if(w.phase==='fest'){if(beiF)L.push(['Winde an',windeAn,1]);L.push(['Seil lösen',()=>abbrechen('Seil gelöst')])}else L.push(['Winde aus',()=>abbrechen('Winde aus – Seil aufgerollt')]);return L}
  let f=FZ.driving;if(!f){if(!PL.onFoot)return [];let bd=3.4;for(const o of FZ.list)if(o.ready&&o.owned){const d=fzDist(o,PL.x,PL.z);if(d<bd){bd=d;f=o}}}if(!f)return [];
  if(!FZ.driving&&hatWinde(f.id)&&(f.fest||(f.sink||0)>.25))L.push(['Seil nehmen',()=>seilNehmen(f),1]);if(f.fest&&!D.bestellt)L.push(['Bauer rufen ('+usd(BAUER)+')',()=>bauerFragen(f)]);return L}
function reihe(){RL=wahl();let r=$('rvReihe');if(!RL.length){if(r&&r.style.display!=='none')r.style.display='none';return}
  if(!r){r=document.createElement('div');r.id='rvReihe';document.body.appendChild(r);r.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const q=RL[+b.dataset.i];if(q){q[1]();reihe()}});for(const ev of ['pointerdown','touchstart'])r.addEventListener(ev,e=>e.stopPropagation(),{passive:true})}
  const pc=document.body.classList.contains('pc'),z=document.body.classList.contains('aktReihe')?4:1,key=RL.map(q=>q[0]).join('|')+pc+z;if(r.dataset.key!==key){r.dataset.key=key;r.innerHTML=RL.map((q,i)=>'<button data-i="'+i+'"'+(q[2]?' class="haupt"':'')+'>'+(pc?'<i>'+(z+i)+'</i>':'')+q[0]+'</button>').join('')}if(r.style.display!=='flex')r.style.display='flex';
  // über dem Aktions-Knopf (Einsteigen …), falls dort einer steht
  const a=[$('aktReihe'),$('act')].find(e=>e&&e.offsetHeight&&getComputedStyle(e).display!=='none'),u=a&&!FZ.driving?Math.round(innerHeight-a.getBoundingClientRect().top+10)+'px':'';if(r.style.bottom!==u)r.style.bottom=u}
addEventListener('keydown',e=>{if(!RL.length||e.repeat||/input|textarea|select/i.test((e.target&&e.target.tagName)||'')||(typeof STEU!=='undefined'&&STEU.frageOffen&&STEU.frageOffen()))return;const q=RL[+e.key-(document.body.classList.contains('aktReihe')?4:1)];if(!q)return;e.preventDefault();e.stopImmediatePropagation();q[1]();reihe()},true);
function warnung(){const f=FZ.driving,an=frei()&&f&&(f.sink||0)>.3&&!(D.W&&D.W.phase==='zieht');let e=$('rvSink');if(!an){if(e&&e.style.display!=='none')e.style.display='none';return}if(!e){e=document.createElement('div');e.id='rvSink';e.innerHTML='<span></span><div><b></b></div>';document.body.appendChild(e)}
  const t=f.fest?'Festgefahren':'Der Boden gibt nach';if(e.firstChild.textContent!==t)e.firstChild.textContent=t;e.querySelector('b').style.width=Math.round(f.sink*100)+'%';if(e.style.display!=='flex')e.style.display='flex'}
// ---------- Takt ----------
let erst=true,langT=0;
function takt(dt){if(!B.fertig)return;if(erst){erst=false;D.pfosten=pfostenPlan();eintragen(D.pfosten);pfostenBauen();dammBauen();spurBauen();spritzBauen();seilBauen()}
  if(grp.parent!==world)world.add(grp);
  if((langT+=dt)>.4){langT=0;if(D.warte)einsetzen();{const b=R0.BY.moor.b,c=cam.position,nah=Math.hypot(Math.max(b.x0-c.x,0,c.x-b.x1),Math.max(b.z0-c.z,0,c.z-b.z1))<140;for(const m of PF)m.visible=nah}for(const g of DAMM)g.visible=Math.hypot(g.userData.x-cam.position.x,g.userData.z-cam.position.z)<120;windenZeigen();
    for(const f of FZ.list)if(f.ready&&f.owned&&FZ.driving!==f&&!f.fest&&imWeichen(f)&&!(D.W&&D.W.f===f&&D.W.phase==='zieht')){sinken(f,.4,GEPARKT);vehPose(1,f)}}
  R0.SCHILF.fahren(FZ.driving);spritzTakt(dt);bauerTakt(dt);const w=D.W;
  if(w){if(!w.f.owned||LODGE.in)abbrechen();else if(w.phase==='zieht')ziehen(dt)}
  if(D.W){const f=w.f,a=vorn(f);if(w.phase==='seil'){const d=Math.hypot(PL.x-a.x,PL.z-a.z);if(FZ.driving||PL.onFoot===false)abbrechen('Seil aufgerollt');else{if(d>SEIL){PL.x=a.x+(PL.x-a.x)/d*SEIL;PL.z=a.z+(PL.z-a.z)/d*SEIL;cam.position.x=PL.x;cam.position.z=PL.z;sag('Das Seil ist zu Ende (40 m)',3)}const c=Math.cos(yaw),s=Math.sin(yaw),b=new THREE.Vector3(PL.x-s*.55+c*.22,heightAt(PL.x,PL.z)+1.02,PL.z-c*.55-s*.22);seilLegen(a,b,Math.min(.9,.15+d*.03));SL.z.material.opacity=.55+.35*Math.sin(time*4)}}
    else{const b=knoten(w.ziel),r=(w.ziel[4]?.155:w.ziel[2])+.02;seilLegen(a,b,w.phase==='zieht'?.01:.35);SL.r.position.copy(b);SL.r.rotation.set(Math.PI/2,0,0);SL.r.scale.set(r,r,r*3);SL.r.visible=true;if(w.phase==='zieht'&&w.f!==FZ.driving&&VAU&&VAU.g){vehAudio(-1)}}}
  reihe();warnung()}
{const _u=updateAnimals;updateAnimals=function(dt){const r=_u.apply(this,arguments);if(isIsle()&&started)try{takt(dt)}catch(e){if(!D.fehler){D.fehler=e;console.error('Revier-Moor',e)}}return r}}
// ---------- Speicher ----------
D.packen=()=>{const o={};for(const f of FZ.list){if(f.owned&&f.ready&&((f.sink||0)>.02||f.fest))o[f.id]=[+f.x.toFixed(2),+f.z.toFixed(2),+f.h.toFixed(3),+(f.sink||0).toFixed(3),f.fest?1:0];else if(!f.ready&&D.warte&&D.warte[f.id])o[f.id]=D.warte[f.id]}if(D.bestellt)o.bauer=[D.bestellt.id,Math.max(0,Math.round(D.bestellt.t))];return Object.keys(o).length?o:undefined};
D.laden=o=>{abbrechen();D.bestellt=null;for(const f of FZ.list){if(f.sink||f.fest){f.sink=0;f.fest=false;if(f.ready)vehPose(1,f)}}D.warte=null;if(o&&typeof o==='object'){const w={};for(const k in o)if(FZ.by[k]&&Array.isArray(o[k])&&o[k].length===5&&o[k].every(Number.isFinite)&&R0.drin(o[k][0],o[k][1]))w[k]=o[k];if(Object.keys(w).length)D.warte=w;const b=o.bauer;if(Array.isArray(b)&&w[b[0]]&&w[b[0]][4]&&Number.isFinite(b[1]))D.bestellt={id:b[0],t:clamp(b[1],0,BAUER_S)}}};
function einsetzen(){for(const k in D.warte){const f=FZ.by[k];if(!f.ready||!f.owned)continue;const q=D.warte[k];if(FZ.driving!==f){f.x=q[0];f.z=q[1];f.h=q[2];f.v=0;f.sink=clamp(q[3],0,1);f.fest=!!q[4];vehPose(1,f)}delete D.warte[k]}if(!Object.keys(D.warte).length)D.warte=null}
return Object.assign(D,{SINK,DAMM,SP,klar,punkte,vorn,seilNehmen,festmachen,windeAn,abbrechen,bauer,bauerFragen,BAUER_S,TEMPO,wegPlatz,hatWinde,wahl,takt,gruppe:grp});
})();
