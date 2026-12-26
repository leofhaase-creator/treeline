'use strict';
// ===================== Geländelaster: Kran – Bewegung der Arme, Zylinder, Haken =====================
// Alles in Fahrzeug-Koordinaten. Spitze = Winkel phi (0 = nach hinten, +90° = rechts), Abstand r von der Säule, Höhe h über dem Hubgelenk.
// LASTER.kran(modell): .ziel(phi,r,h) → Gelenkwinkel oder null (nicht erreichbar) · .stelle(q) · .ruhe() · .spitze(q) → Punkt · .punkte(q) → Armpunkte zum Prüfen
LASTER.kran=M=>{
const K=LASTER.W.kran,G=Math.PI/180,L1=Math.hypot(K.arm1,K.knick),D1=Math.atan2(-K.knick,K.arm1),A=M.kran,V=(x,y,z)=>new THREE.Vector3(x,y,z),kl=(x,a,b)=>Math.max(a,Math.min(b,x));
const RUHE={phi:90*G,a:0,b:180*G,e:0};
// Gelenkwinkel aus der Lage der Armspitze (Ellbogen oben); Ausschub so klein wie möglich, bei Bedarf in Stufen probiert
function ziel(phi,r,h){const D=Math.hypot(r,h);if(phi<K.schwenk[0]*G-1e-6||phi>K.schwenk[1]*G+1e-6)return null;const e0=kl(D-2.15,0,K.ausschub);let best=null;
  for(const de of [0,.15,-.15,.3,-.3,.5,-.5,.8,-.8,1.2,-1.2,1.7]){const e=e0+de;if(e<-1e-9||e>K.ausschub+1e-9)continue;const L=K.arm2+Math.max(0,e);if(D>=L1+L-.01||D<=Math.abs(L1-L)+.01)continue;const g=Math.acos(kl((L1*L1+D*D-L*L)/(2*L1*D),-1,1)),a1=Math.atan2(h,r)+g,a=a1-D1,ex=Math.cos(a1)*L1,ey=Math.sin(a1)*L1,b=a-Math.atan2(h-ey,r-ex);
    if(a<K.alpha[0]*G-1e-6||a>K.alpha[1]*G||b<K.beta[0]*G||b>K.beta[1]*G)continue;best={phi,a,b,e:Math.max(0,e)};break}
  return best}
const xz=(phi,r)=>[K.x+Math.sin(phi)*r,K.z+Math.cos(phi)*r];
function gelenke(q){const a1=q.a+D1,ex=Math.cos(a1)*L1,ey=Math.sin(a1)*L1,w=q.a-q.b,L=K.arm2+q.e;return {ex,ey,r:ex+Math.cos(w)*L,h:ey+Math.sin(w)*L}}
function spitze(q){const g=gelenke(q),[x,z]=xz(q.phi,g.r);return V(x,K.hoehe+g.h,z)}
function punkte(q){const g=gelenke(q),P=[],n=8;const pt=(r,h)=>{const [x,z]=xz(q.phi,r);P.push(V(x,K.hoehe+h,z))};for(let i=1;i<=n;i++)pt(Math.cos(q.a)*K.arm1*i/n,Math.sin(q.a)*K.arm1*i/n);for(let i=0;i<=14;i++)pt(g.ex+(g.r-g.ex)*i/14,g.ey+(g.h-g.ey)*i/14);return P}
const UP=V(0,1,0),ri=V();function zylinder([z,s],ax,ay,bx,by,off){z.position.set(ax,ay,off);s.position.set(bx,by,off);ri.set(bx-ax,by-ay,0);const l=ri.length();z.quaternion.setFromUnitVectors(UP,ri.normalize());s.quaternion.copy(z.quaternion);return l}
const S={q:Object.assign({},RUHE),hubH:0,hubK:0};
function stelle(q){S.q=q;A.dreh.rotation.y=q.phi-Math.PI/2;A.arm1.rotation.z=q.a;A.arm2.rotation.z=-q.b;A.aus1.position.x=K.arm2+q.e/2;A.aus2.position.x=.0+q.e/2;if(q.e<=0)A.aus2.position.x=.03;else A.aus2.position.x=.03+q.e/2-.03*Math.min(1,q.e*4);A.aus1.position.x=K.arm2+.01+q.e/2;
  const c=Math.cos(q.a),s=Math.sin(q.a);A.zylH.forEach((z,i)=>{S.hubH=zylinder(z,.12,-.60,.62*c+.10*s,.62*s-.10*c,i?.115:-.115)});
  const cb=Math.cos(q.b),sb=Math.sin(q.b),hx=-.167,hy=.03;S.hubK=zylinder(A.zylK,.42,.15,K.arm1+hx*cb+hy*sb,-K.knick-hx*sb+hy*cb,0);
  const p=spitze(q);A.kette.position.copy(p);A.kette.position.y-=.045}
const w=q=>Object.assign({},q);
stelle(w(RUHE));
return Object.assign(S,{ziel,stelle,spitze,punkte,RUHE,gelenke,xz,ruhe:()=>stelle(w(RUHE)),vonSpitze:q=>{const g=gelenke(q);return {phi:q.phi,r:g.r,h:g.h}}})};
