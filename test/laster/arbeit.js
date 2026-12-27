'use strict';
// ===================== Geländelaster: Arbeiten mit dem Kran – Automatik, „Selbst steuern“, Pendeln, Kollision =====================
// Eine einzige Höhenfunktion hoehe(x,z) (Fahrzeug-Koordinaten) kennt Boden, Kabine, Pritsche, Bordwände, Ladung und Bodenlasten;
// Automatik, Selbststeuern und Prüfung benutzen dieselbe. Einziger Zugang: LASTER.KRAN.
LASTER.KRAN=(()=>{
const W=LASTER.W,K=W.kran,B=W.bett,LAD=LASTER.LAD,G=Math.PI/180,kl=(x,a,b)=>Math.max(a,Math.min(b,x)),V=(x,y,z)=>new THREE.Vector3(x,y,z),weich=t=>{t=kl(t,0,1);return t*t*(3-2*t)};
const D={an:false,phase:'ruhe',last:null,selbst:false,ein:{dreh:0,heb:0,aus:0},seite:1,zeit:0,schlange:[],stat:{}};let M,KR,f,sp={phi:90*G,r:2,h:.6},vs={phi:0,r:0,h:0},pend=V(0,0,0),pv=V(0,0,0),altT=null,ablauf=null,seile=[],lyaw=0,stz=0;
const HAKEN=.485,OBEN=HAKEN+K.seil;   // Haken-Mitte bzw. Oberkante der Last unter der Armspitze
D.einbauen=(modell)=>{M=modell;KR=LASTER.kran(M);f=LASTER.FAHRT.f;D.KR=KR;const m=new THREE.MeshLambertMaterial({color:0x2a2c2e}),g=new THREE.CylinderGeometry(.0085,.0085,1,6);g.translate(0,.5,0);for(let i=0;i<4;i++){const s=new THREE.Mesh(g,m);s.visible=false;M.nah.add(s);seile.push(s)}};
// ---------- Höhe von allem, was fest steht ----------
const p0=V(),inv=new THREE.Matrix4();
const boden=(x,z)=>{p0.set(x,0,z).applyMatrix4(M.g.matrixWorld);const h=heightAt(p0.x,p0.z);return (h-p0.y)/M.g.matrixWorld.elements[5]};
let karteK=null,karteV=-1,version=0;const frisch=()=>{version++};
function bettK(){if(karteV!==version){karteK=LAD.karte(D.last);karteV=version}return karteK}
let bodenL=[];function bodenListe(){inv.copy(M.g.matrixWorld).invert();bodenL=LAD.unten().filter(i=>i!==D.last).map(it=>{p0.set(it.x,it.y,it.z).applyMatrix4(inv);return {it,x:p0.x,y:p0.y,z:p0.z,ry:it.ry-f.h,r:Math.hypot(it.F.b,it.F.l)/2}})}
D.wandAuf={l:0,r:0,h:0};
function hoehe(x,z,ohneSaeule){let h=boden(x,z);const ax=Math.abs(x);
  if(ax<1.12&&z>-.16&&z<3.0){h=Math.max(h,B.y);if(z<B.z0)return Math.max(h,B.y+B.wand+.05);if(x>B.x0&&x<B.x1&&z<B.z1){const i=Math.floor((x-B.x0)/LAD.Z),j=Math.floor((z-B.z0)/LAD.Z);if(i>=0&&j>=0&&i<LAD.NX&&j<LAD.NZ)h=Math.max(h,B.y+bettK()[j*LAD.NX+i])}else{const w=z>=B.z1?'h':x<0?'l':'r';if(D.wandAuf[w]<.5)h=Math.max(h,B.y+B.wand+.03)}}
  else if(ax<1.2&&z>-.16&&z<3.05)h=Math.max(h,B.y);
  else if(ax<1.06&&z<-.47&&z>-2.92)h=Math.max(h,z>-2.1?(Math.abs(x+.80)<.07&&z<-1.52?3.04:2.80):1.95);else if(ax>.98&&ax<1.14&&z>-.49&&z<-.33)h=Math.max(h,1.64);else if(z<=-1.85&&z>-2.15&&ax<1.36)h=Math.max(h,2.82);
  else if(!ohneSaeule&&Math.abs(x-K.x)<.17&&z<=-.12&&z>-.5)h=Math.max(h,K.hoehe+.15);
  for(const o of bodenL){const dx=x-o.x,dz=z-o.z;if(dx*dx+dz*dz>o.r*o.r)continue;const s=Math.sin(o.ry),c=Math.cos(o.ry),u=dx*c-dz*s,w=dx*s+dz*c,q=o.it.F[0],i=Math.floor(u/LAD.Z+q.nx/2),j=Math.floor(w/LAD.Z+q.nz/2);if(i<0||j<0||i>=q.nx||j>=q.nz)continue;const t=q.o[j*q.nx+i];if(t>-5)h=Math.max(h,o.y+t)}
  return h}
// Last frei? Erst grob (schnelles Nein), dann jede Rasterzelle – sonst rutscht die dünne Bordwand zwischen zwei Punkten durch
function lastFrei(it,x,y,z,w,luft,a0,a1){const c=Math.cos(w),s=Math.sin(w),L=it.F[0].L,G7=7;for(let a=a0||0;a<(a1||G7);a++)for(let n=a;n<L.length;n+=G7){const q=L[n];if(y+q[2]<hoehe(x+c*q[0]+s*q[1],z-s*q[0]+c*q[1])+(luft==null?-.012:luft))return false}return true}
function armFrei(q,it,x,y,z,w){for(const p of KR.punkte(q)){if(Math.hypot(p.x-K.x,p.z-K.z)<.36)continue;if(p.y-.085<hoehe(p.x,p.z,true))return false;if(it){const c=Math.cos(w),s=Math.sin(w),dx=p.x-x,dz=p.z-z,u=dx*c-dz*s,v=dx*s+dz*c,F=it.F[0],i=Math.floor(u/LAD.Z+F.nx/2),j=Math.floor(v/LAD.Z+F.nz/2);if(i>=0&&j>=0&&i<F.nx&&j<F.nz){const t=F.o[j*F.nx+i];if(t>-5&&p.y-.08<y+t&&p.y+.08>y+F.u[j*F.nx+i])return false}}}return true}
D.plane=plane;D.pruefeLast=()=>{const it=D.last;return !it||lastFrei(it,it.lx,it.ly,it.lz,lyaw,-.03)};D.pruefeArm=()=>{const it=D.last;return armFrei(KR.q,it,it&&it.lx,it&&it.ly,it&&it.lz,lyaw)};
const pol=(x,z)=>({phi:Math.atan2(x-K.x,z-K.z),r:Math.hypot(x-K.x,z-K.z)}),lokal=it=>{inv.copy(M.g.matrixWorld).invert();p0.set(it.x,it.y,it.z).applyMatrix4(inv);return {x:p0.x,y:p0.y,z:p0.z,ry:it.ry-f.h}};
const lageVon=it=>it.ort==='bett'?{x:it.x,y:it.y,z:it.z,ry:LAD.drehung(it.yaw)}:lokal(it);
// Spitze über einem Stück, das bei (x,y,z) liegt
const ueber=(it,x,y,z)=>{const p=pol(x,z);p.h=y+it.F.hoehe+OBEN-K.hoehe;return p};
const geht=(p)=>KR.ziel(p.phi,p.r,p.h);
// ---------- Wege: erst hoch, dann seitlich, dann ab – überlappend, wenn frei ----------
function weg(a,b,H,eng,dy){return t=>{const hoch=weich(t/(eng?.30:.42)),quer=weich((t-(eng?.30:.17))/(eng?.40:.62)),ab=weich((t-(eng===2?.42:eng?.70:.6))/(eng===2?.58:eng?.30:.4)),h=a.h+(H-a.h)*hoch;return {phi:a.phi+(b.phi-a.phi)*quer,r:a.r+(b.r-a.r)*quer,h:h+(b.h-h)*ab,quer}}}
function rueck(a,b,H,eng){const w=weg(b,a,H,eng);return t=>{const p=w(1-t);return Object.assign(p,{quer:1-p.quer})}}
function pruefeWeg(w,it,y0,y1,b){const n=it?120:40,rn=it?11:3;for(let runde=it?0:1;runde<2;runde++)for(let i=0;i<=n;i++){   // Runde 0 grob über den ganzen Weg, Runde 1 alle Rasterzellen
    const p=w(i/n),q=geht(p);if(!q){D.grund=['Reichweite',i,p.r,p.h];return false}if(it){const [x,z]=KR.xz(p.phi,p.r),y=p.h+K.hoehe-OBEN-it.F.hoehe,ww=y0+(y1-y0)*p.quer,rand=i<rn||i>n-rn||p.quer<.004||p.quer>.996;   // senkrecht über Start und Ziel reicht der freie Platz selbst
      if(!lastFrei(it,x,y,z,ww,rand?-.03:.035,runde,runde?7:1)){D.grund=['Last',i,x,y,z];return false}if(!runde&&!armFrei(q,it,x,y,z,ww)){D.grund=['Arm',i,x,y,z];return false}}else{const [x,z]=KR.xz(p.phi,p.r),hk=p.h+K.hoehe-HAKEN-.05;if(i>rn&&i<n-rn&&hk<hoehe(x,z)||!armFrei(q))return false}}return true}
function plane(a,b,it,y0,y1){const ho=Math.max(a.h,b.h);for(const eng of [0,2,1])for(let H=ho+.12;H<ho+2.3;H+=.17)for(const bau of [weg,rueck]){const w=bau(a,b,H,eng);if(pruefeWeg(w,it,y0,y1,b))return {w,H,eng}}for(let H=Math.max(a.h,b.h)-.3;H>Math.min(a.h,b.h);H-=.2){const w=weg(a,b,H,1);if(pruefeWeg(w,it,y0,y1,b))return {w,H,eng:1}}return null}
// Bei Bedarf wird rückwärts geplant: der Weg vom Ziel zum Start ist oft frei, wenn der Hinweg klemmt
const nahYaw=(von,zu)=>{let d=zu-von;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return von+d};
// ---------- Bodenplatz zum Abladen ----------
function bodenplatz(it,seite){inv.copy(M.g.matrixWorld);let best=null;const andere=LAD.unten().filter(o=>o!==it);for(const w of [0,1])for(let x=1.35;x<4.9;x+=.14)for(let z=-.3;z<4.4;z+=.14){const hb=(w?it.F.l:it.F.b)/2,X=seite*(x+hb),s=Math.hypot(X-seite*2,(z-1.2)*.8)+(w?.15:0);if(best&&s>=best.s)continue;const y=boden(X,z),p=ueber(it,X,y,z);if(!geht(p))continue;const ry=f.h+w*Math.PI/2;p0.set(X,0,z).applyMatrix4(M.g.matrixWorld);const wx=p0.x,wz=p0.z,E=LAD.ecken(it,ry,wx,wz,.07);if(andere.some(o=>Math.hypot(o.x-wx,o.z-wz)<4&&!LAD.trennt(E,LAD.ecken(o,o.ry,o.x,o.z,.02))))continue;if(vehTree(wx,wz,.8))continue;if(FZ.list.some(o=>o!==f&&o.ready&&o.owned&&fzDist(o,wx,wz)<2.6))continue;const hs=E.map(e=>heightAt(e[0],e[1]));if(Math.max(...hs)-Math.min(...hs)>.32)continue;best={s,x:X,y,z,w,ry,wx,wz}}return best}
D.bodenplatz=bodenplatz;
// ---------- Ein- und Ausklappen ----------
const Q0=()=>Object.assign({},KR.RUHE);
const misch=(a,b,t)=>({phi:a.phi+(b.phi-a.phi)*t,a:a.a+(b.a-a.a)*t,b:a.b+(b.b-a.b)*t,e:a.e+(b.e-a.e)*t});
function klappen(auf,fertig){const Z={phi:90*G,r:1.9,h:.75},q1=KR.ziel(Z.phi,Z.r,Z.h),hoch=Object.assign({},KR.RUHE,{a:58*G});D.phase='klappen';
  if(auf){return {T:3.4,tick:t=>{KR.stelle(t<.45?misch(Q0(),hoch,weich(t/.45)):misch(hoch,q1,weich((t-.45)/.55)));sp=Object.assign({},Z)},ende:fertig}}
  const s0=Object.assign({},sp),w={phi:Z.phi,r:Z.r,h:Math.max(1.5,s0.h)};let pl=plane(s0,Z,null,0,0);const v=pl?pl.w:t=>({phi:s0.phi+(Z.phi-s0.phi)*weich((t-.35)/.4),r:s0.r+(Z.r-s0.r)*weich((t-.35)/.4),h:s0.h+(1.7-s0.h)*weich(t/.35)+(Z.h-1.7)*weich((t-.75)/.25)});
  return {T:4.2,tick:t=>{if(t<.45){const p=v(t/.45),q=geht(p);if(q){sp={phi:p.phi,r:p.r,h:p.h};KR.stelle(q)}}else KR.stelle(t<.75?misch(q1,hoch,weich((t-.45)/.3)):misch(hoch,Q0(),weich((t-.75)/.25)))},ende:fertig}}
D.start=(fertig)=>{if(D.an)return;D.an=true;D.selbst=false;frisch();bodenListe();ablauf=klappen(true,()=>{D.phase='bereit';fertig&&fertig()})};
D.ende=(fertig)=>{if(!D.an){fertig&&fertig();return true}if(D.last||D.phase!=='bereit')return false;D.schlange=[];D.selbst=false;ablauf=klappen(false,()=>{D.an=false;D.phase='ruhe';KR.ruhe();fertig&&fertig()});return true};
D.sofortRuhe=()=>{D.schlange=[];ablauf=null;D.an=false;D.selbst=false;D.phase='ruhe';KR.ruhe();stz=0};
// ---------- Automatik ----------
// Rückgabe: '' = läuft, sonst Grund, warum es nicht geht
function auftrag(it,zielArt,wo){if(D.phase!=='bereit'||D.last)return 'Der Kran arbeitet gerade';if(it.ort==='bett'){const o=LAD.drauf(it);if(o.length)return auftrag(o[o.length-1],zielArt,wo)}
  frisch();bodenListe();const L=lageVon(it);let Zl;D.last=it;frisch();bodenListe();const zurueck=g=>{D.last=null;frisch();bodenListe();return g};
  if(zielArt==='bett'){if(LAD.belegt()+it.plaetze>W.plaetze)return zurueck('Kein Platz mehr: '+it.name+' braucht '+it.plaetze+(it.plaetze>1?' Plätze':' Platz')+', frei sind '+(W.plaetze-LAD.belegt()));const p=wo||LAD.finde(it);if(!p)return zurueck(it.name+' passt nicht mehr auf die Ladefläche');Zl={x:p.x,y:p.y,z:p.z,ry:LAD.drehung(p.yaw),p}}
  else{const s=zielArt==='links'?-1:1,p=wo||bodenplatz(it,s)||bodenplatz(it,-s);if(!p)return zurueck('Neben dem Laster ist kein Platz zum Abladen');Zl={x:p.x,y:boden(p.x,p.z)+.004,z:p.z,ry:p.ry-f.h,p}}
  const a0=Object.assign({},sp),A=ueber(it,L.x,L.y,L.z),C=ueber(it,Zl.x,Zl.y,Zl.z);if(!geht(A))return zurueck('Zu weit weg – näher an die Last heranfahren');if(!geht(C))return zurueck('Da kommt der Kran nicht hin');
  const y1=nahYaw(L.ry,Zl.ry),yz=it.art!=='wild'&&Math.abs(y1-L.ry)>Math.PI/2+.01&&it.art!=='quad'?nahYaw(L.ry,Zl.ry+Math.PI):y1;
  const w2=plane(A,C,it,L.ry,yz);if(!w2)return zurueck('Der Weg ist versperrt – anders heranfahren');D.last=null;frisch();bodenListe();const w1=plane(a0,A,null,0,0)||{w:weg(a0,A,Math.max(a0.h,A.h)+.8,1)};D.stat.enge=w2.eng;
  const d=(p,q,H)=>Math.abs(p.phi-q.phi)*2.4*.22+Math.abs(p.r-q.r)*.25+(Math.abs(H-p.h)+Math.abs(H-q.h))*.28,T1=kl(1.0+2.2*d(a0,A,w1.H||A.h),1.8,4.6),T2=kl(2.6+d(A,C,w2.H),3.1,4.6),Tb=.45,Tl=.4,ges=T1+T2+Tb+Tl,k=kl(ges,K.auf[0],K.auf[1])/ges;let T0=T1*k;D.zeit=0;D.dauer=ges*k;D.phase='auto';
  // Zeit für die leere Fahrt aus dem echten Weg der Spitze: höchstens 2,2 m/s und 5 m/s²
  {let a=null,u=null,vm=0,am=0;const n=60;for(let i=0;i<=n;i++){const p=w1.w(i/n),q=[Math.sin(p.phi)*p.r,Math.cos(p.phi)*p.r,p.h];if(a){const w=q.map((c,j)=>(c-a[j])*n);vm=Math.max(vm,Math.hypot(...w));if(u)am=Math.max(am,Math.hypot(...w.map((c,j)=>c-u[j]))*n);u=w}a=q}T0=Math.max(1.8,vm/2.2,Math.sqrt(am/5));}
  const fahr=(w)=>t=>{const p=w(t),q=geht(p);if(q){sp={phi:p.phi,r:p.r,h:p.h};KR.stelle(q)}return p};const f1=fahr(w1.w),f2=fahr(w2.w);
  D.dauer+=T0-T1*k;ablauf={T:T0,tick:f1,ende:()=>{ablauf={T:Tb*k,tick:t=>{f1(1);if(t>.25)it.gurt.visible=true},ende:()=>{nehmen(it,L);it.ziel=zielArt==='bett'?'bett':null;ablauf={T:T2*k,tick:t=>{const p=f2(t);lyaw=L.ry+(yz-L.ry)*p.quer},ende:()=>{ablegen(it,zielArt,Zl);ablauf={T:Tl*k,tick:t=>{sp.h=C.h+weich(t)*.12;const q=geht(sp);q&&KR.stelle(q)},ende:()=>{D.phase='bereit';D.stat.dauer=D.zeit;D.fertig&&D.fertig(it,zielArt);naechster()}}}}}}}};
  return ''}
function nehmen(it,L){D.last=it;it.ort='haken';M.lade.add(it.g);lyaw=L.ry;it.gurt.visible=true;pend.set(0,0,0);pv.set(0,0,0);altT=null;frisch();bodenListe();haengen(0);LAD.zaehlen()}
function ablegen(it,zielArt,Zl){D.last=null;if(zielArt==='bett')LAD.aufBett(it,Zl.p,M.lade);else{const q=Zl.p;LAD.aufBoden(it,q.wx,q.wz,q.ry+(it.art==='quad'||it.art==='wild'?Math.round((lyaw-(q.ry-f.h))/Math.PI)*Math.PI:0))}for(const s of seile)s.visible=false;frisch();bodenListe()}
// Alles auf / alles ab: nach jedem Stück neu aussuchen (große zuerst auf, oben liegende zuerst ab)
function naechster(){const w=D.schlange[0];if(!w||D.phase!=='bereit')return;let it;if(w==='auf')it=LAD.unten().filter(i=>{const L=lokal(i);return !D.nein.has(i)&&geht(ueber(i,L.x,L.y,L.z))}).sort((a,b)=>(b.art==='quad')-(a.art==='quad')||b.F.l*b.F.b-a.F.l*a.F.b)[0];else it=LAD.auf().filter(i=>!LAD.drauf(i).length).sort((a,b)=>b.y-a.y)[0];
  if(!it){D.schlange=[];if(D.nein.size&&D.stat.halt)msg(D.stat.halt,3.5);return}const g=auftrag(it,w==='auf'?'bett':D.seite<0?'links':'rechts');if(g){D.stat.halt=g;if(w==='auf'&&D.nein.size<12&&LAD.belegt()<W.plaetze){D.nein.add(it);naechster()}else{D.schlange=[];msg(g,3.5)}}}
D.laden=it=>auftrag(it,'bett');D.abladen=it=>auftrag(it,D.seite<0?'links':'rechts');D.auftrag=auftrag;
D.alles=auf=>{if(D.phase!=='bereit')return;D.nein=new Set();D.stat.halt=null;if(!(auf?LAD.unten():LAD.auf()).length){msg(auf?'Keine Ladung in Reichweite':'Die Ladefläche ist leer',2.5);return}D.schlange=[auf?'auf':'ab'];naechster()};
// ---------- Last am Haken: Lage, Pendeln, Seile ----------
const an=V(),zu=V(),hk=V();
function haengen(dt){const it=D.last,p=KR.spitze(KR.q);if(!it){M.kran.kette.rotation.set(kl(pend.z*2,-.2,.2),0,kl(-pend.x*2,-.2,.2));return}
  const l=OBEN+it.F.hoehe*.5;let fx=pend.x,fz=pend.z;const x0=p.x,y0=p.y-OBEN-it.F.hoehe,z0=p.z;let rest=1e9;const c=Math.cos(lyaw),s=Math.sin(lyaw);for(let n=0;n<it.F[0].L.length;n+=9){const q=it.F[0].L[n];rest=Math.min(rest,y0+q[2]-hoehe(x0+c*q[0]+s*q[1],z0-s*q[0]+c*q[1]))}const k=weich((rest-.02)/.3);fx*=k;fz*=k;
  if((fx||fz)&&(!lastFrei(it,x0+fx,y0,z0+fz,lyaw,.01)||!armFrei(KR.q,it,x0+fx,y0,z0+fz,lyaw))){fx=fz=0;pv.multiplyScalar(-.25);pend.multiplyScalar(.4)}
  it.lx=x0+fx;it.ly=y0;it.lz=z0+fz;it.g.position.set(it.lx,it.ly,it.lz);it.g.rotation.set(0,lyaw,0);const w1=Math.atan2(fz,l),w2=Math.atan2(-fx,l);M.kran.kette.rotation.set(-w1,0,-w2);
  hk.set(p.x+fx*HAKEN/l,p.y-HAKEN,p.z+fz*HAKEN/l);it.haken.forEach((h,i)=>{zu.set(h[0]*c+h[2]*s,h[1],-h[0]*s+h[2]*c).add(it.g.position);const S=seile[i];an.subVectors(zu,hk);const L=an.length();S.visible=true;S.position.copy(hk);S.scale.set(1,L,1);S.quaternion.setFromUnitVectors(UP,an.divideScalar(L))})}
const UP=V(0,1,0);
function pendeln(dt){const p=KR.spitze(KR.q);if(altT&&dt>0){const vx=(p.x-altT.x)/dt,vz=(p.z-altT.z)/dt,ax=kl((vx-altT.vx)/dt,-5,5),az=kl((vz-altT.vz)/dt,-5,5),l=D.last?OBEN+D.last.F.hoehe*.5:.5,w=9.81/l,d=2*K.pendel*Math.sqrt(w)*.6,m=l*Math.tan(K.pendelMax*G);const n=Math.ceil(dt/.01);for(let i=0;i<n;i++){const h=dt/n;pv.x+=(-w*pend.x-d*pv.x-ax*.8)*h;pv.z+=(-w*pend.z-d*pv.z-az*.8)*h;pend.x+=pv.x*h;pend.z+=pv.z*h}const r=Math.hypot(pend.x,pend.z);if(r>m){pend.multiplyScalar(m/r);pv.multiplyScalar(.6)}altT={x:p.x,z:p.z,vx,vz}}else altT={x:p.x,z:p.z,vx:0,vz:0}}
// ---------- Selbst steuern ----------
function selbst(dt){const E=D.ein,z={phi:E.dreh*K.drehen*G,r:E.aus*K.ausfahren,h:E.heb*K.heben},k=Math.min(1,dt*(D.last?2.2:3.2));
  // kurz vor dem Anschlag weich abbremsen: so weit nach vorn sehen, wie der Kran in 0,6 s käme
  for(const a in vs){if(Math.abs(z[a])<.002)continue;let f=1;for(const t of [.6,.45,.3,.18,.09]){const n=Object.assign({},sp);n[a]+=z[a]*t;if(geht(n))break;f=Math.max(.06,t/.6-.12)}if(f<1){z[a]*=f;if(Math.abs(vs[a])>Math.abs(z[a])&&vs[a]*z[a]>0)vs[a]+=(z[a]-vs[a])*Math.min(1,dt*7)}}
  for(const a in vs)vs[a]+=(z[a]-vs[a])*k;D.stat.anschlag=null;
  for(const a of ['phi','r','h']){if(Math.abs(vs[a])<.002)continue;const n=Object.assign({},sp);n[a]+=vs[a]*dt;const q=geht(n);let ok=!!q;if(ok){const [x,zz]=KR.xz(n.phi,n.r),it=D.last;if(it){const y=n.h+K.hoehe-OBEN-it.F.hoehe,w=lyaw;ok=lastFrei(it,x,y,zz,w,.012)&&armFrei(q,it,x,y,zz,w)||(!lastFrei(it,x,y+.0,zz,w,.012)&&a==='h'&&vs.h>0)}else ok=n.h+K.hoehe-HAKEN-.06>hoehe(x,zz)&&armFrei(q)||a==='h'&&vs.h>0}
    if(ok){sp=n}else{vs[a]*=.2;D.stat.anschlag=a}}
  // die Last richtet sich von selbst gerade zum Laster aus, solange nichts im Weg ist
  if(D.last){const it=D.last,d=Math.round(lyaw/(Math.PI/2))*Math.PI/2-lyaw;if(Math.abs(d)>.002){const w=lyaw+kl(d,-.7*dt,.7*dt),[x,zz]=KR.xz(sp.phi,sp.r);if(lastFrei(it,x,sp.h+K.hoehe-OBEN-it.F.hoehe,zz,w,.012))lyaw=w}}
  const q=geht(sp);if(q)KR.stelle(q)}
// nächste freie Stelle am Boden, höchstens 80 cm neben der Last, notfalls quer gedreht
function freiNahe(it,x,z){const U=LAD.unten().filter(o=>o!==it);for(let e=0;e<=.81;e+=.1)for(const d of [0,Math.PI/2])for(let i=0,n=e?12:1;i<n;i++){const X=x+Math.cos(i/n*6.2832)*e,Z=z+Math.sin(i/n*6.2832)*e,w=lyaw+d;if(LAD.ecken(it,w,X,Z,.05).some(q=>Math.abs(q[0])<1.3&&q[1]<3.2))continue;p0.set(X,0,Z).applyMatrix4(M.g.matrixWorld);const wx=p0.x,wz=p0.z,ry=f.h+w,E=LAD.ecken(it,ry,wx,wz,.02);if(U.some(o=>!LAD.trennt(E,LAD.ecken(o,o.ry,o.x,o.z,0)))||vehTree(wx,wz,.6))continue;const y=boden(X,Z)+.004;if(!geht(ueber(it,X,y,Z)))continue;return {x:X,y,z:Z,ry:w,p:{wx,wz,ry},art:'boden'}}return null}
// Was passiert, wenn man „Haken“ drückt? {t:Text, tu:Funktion|null}
D.hakenInfo=()=>{if(!D.selbst||D.phase!=='bereit')return {t:'Haken',tu:null};const [x,z]=KR.xz(sp.phi,sp.r),yh=sp.h+K.hoehe-HAKEN;
  if(!D.last){let b=null,bd=.55;for(const it of LAD.alle){const L=lageVon(it),d=Math.hypot(L.x-x,L.z-z),dh=yh-(L.y+it.F.hoehe);if(d<bd&&dh>-.05&&dh<1.1){bd=d;b=[it,L]}}if(!b)return {t:'Haken: über eine Last fahren',tu:null};if(b[0].ort==='bett'&&LAD.drauf(b[0]).length)return {t:'Erst die obere Last nehmen',tu:null};
    return {t:'Anhängen: '+b[0].name,tu:()=>{const [it,L]=b,A=ueber(it,L.x,L.y,L.z),s0=Object.assign({},sp);if(!geht(A))return;D.phase='haken';ablauf={T:1.2,tick:t=>{const k=weich(t);sp={phi:s0.phi+(A.phi-s0.phi)*k,r:s0.r+(A.r-s0.r)*k,h:s0.h+(A.h-s0.h)*k};const q=geht(sp);q&&KR.stelle(q);if(t>.5)it.gurt.visible=true},ende:()=>{nehmen(it,L);D.phase='bereit'}}}}}
  const it=D.last,y=sp.h+K.hoehe-OBEN-it.F.hoehe,ueberB=x>B.x0-.1&&x<B.x1+.1&&z>B.z0-.1&&z<B.z1+.1;let Zl=null;
  if(ueberB){const r=((Math.round(lyaw/(Math.PI/2))%4)+4)%4;const key=[Math.round(x*20),Math.round(z*20),r,version].join();if(D._k!==key){D._k=key;D._p=LAD.belegt()+it.plaetze>W.plaetze?'voll':LAD.finde(it,{x,z,rad:.45,yaw:r})}const p=D._p;if(p==='voll')return {t:'Kein Platz mehr frei',tu:null};if(!p)return {t:'Hier passt es nicht',tu:null};if(y-p.y>.55)return {t:'Tiefer ablassen',tu:null};Zl={x:p.x,y:p.y,z:p.z,ry:LAD.drehung(p.yaw),p,art:'bett'}}
  else{if(Math.abs(x)<1.3+Math.min(it.F.b,it.F.l)/2&&z<3.2+it.F.b/2)return {t:'Zu nah am Laster',tu:null};if(y-boden(x,z)>.55)return {t:'Tiefer ablassen',tu:null};const key=['b',Math.round(x*20),Math.round(z*20),Math.round(lyaw*20),version].join();if(D._k!==key){D._k=key;D._p=freiNahe(it,x,z)}if(!D._p)return {t:'Da liegt schon etwas',tu:null};Zl=D._p}
  return {t:'Ablegen: '+it.name,tu:()=>{const C=ueber(it,Zl.x,Zl.y,Zl.z),s0=Object.assign({},sp),y0=lyaw,y1=nahYaw(y0,Zl.ry);if(!geht(C))return;
    // direkter Weg, wenn frei; sonst ein geplanter Bogen über das Hindernis
    const bahn=(v)=>t=>{const k=weich(t/.55),kr=v?weich(t/.35):k,kp=v?weich((t-.3)/.35):k,h=weich((t-(v?.6:.4))/(v?.4:.6));return {phi:s0.phi+(C.phi-s0.phi)*kp,r:s0.r+(C.r-s0.r)*kr,h:s0.h+(C.h-s0.h)*h,quer:kp}};
    const freiW=w=>{for(let i=1;i<40;i++){const p=w(i/40),[a,c]=KR.xz(p.phi,p.r);if(!geht(p)||!lastFrei(it,a,p.h+K.hoehe-OBEN-it.F.hoehe,c,y0+(y1-y0)*p.quer,-.02))return false}return true};
    let T=1.1,w=bahn(0);if(!freiW(w)){w=bahn(1);T=1.8;if(!freiW(w)){const P=plane(s0,C,it,y0,y1);if(!P){msg('Da klemmt etwas – ein Stück ausfahren oder höher heben',2.5);return}w=P.w;T=2.8}}
    D.phase='haken';it.ziel=Zl.art==='bett'?'bett':null;ablauf={T,tick:t=>{const p=w(t);sp={phi:p.phi,r:p.r,h:p.h};lyaw=y0+(y1-y0)*p.quer;const q=geht(sp);q&&KR.stelle(q)},ende:()=>{ablegen(it,Zl.art,Zl);sp.h+=.1;const q=geht(sp);q&&KR.stelle(q);D.phase='bereit';D.fertig&&D.fertig(it,Zl.art)}}}}};
D.selbstAn=an=>{if(D.phase!=='bereit')return false;if(!an&&D.last)return false;D.selbst=an;vs={phi:0,r:0,h:0};D.schlange=[];return true};
D.reichbar=it=>{const L=lageVon(it);return !!geht(ueber(it,L.x,L.y,L.z))};D.schraeg=()=>Math.max(Math.abs(f.pitch),Math.abs(f.roll))/G;
D.takt=dt=>{if(!M)return;const w=D.an?1:0;stz+=kl(w-stz,-dt*.9,dt*.9);M.stuetzen.forEach((s,i)=>{const x=s.position.x,b=D.an||stz>.01?boden(x,s.position.z):0;s.position.y=.62+(Math.max(b,-.16)-.62)*weich(stz)});
  if(!D.an){for(const s of seile)s.visible=false;f.kranlast=0;return}D.zeit+=dt;
  if(ablauf){const a=ablauf;a.t=(a.t||0)+dt;a.tick(Math.min(1,a.t/a.T));if(a.t>=a.T){ablauf=null;a.ende()}}else if(D.selbst&&D.phase==='bereit')selbst(dt);
  pendeln(dt);haengen(dt);const L=D.last;const z=L?-kl((L.lx||0)*L.kg/30000,-.012,.012):0;f.kranlast=(f.kranlast||0)+(z-(f.kranlast||0))*Math.min(1,dt*2)};
D.sp=()=>sp;D.hoehe=hoehe;D.lastFrei=lastFrei;D.lageVon=lageVon;D.lyaw=()=>lyaw;D.frisch=()=>{frisch();bodenListe()};D.lokal=lokal;D.boden=boden;
return D})();
