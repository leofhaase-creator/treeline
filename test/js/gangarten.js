'use strict';
// ===================== Gangarten: gehend · laufend · flüchtend – ohne Rutschen =====================
// Für alles Wild mit echtem Modell (glbassets.js). Wird nach glbassets.js geladen.
// Ablauf je Stück und Bild (gangPose, aus glbPose):
//   1. echte Geschwindigkeit aus der Bewegung messen (auch Kirrung, Rudel, Bremsen, Kurven)
//   2. Gangart nach Tempo wählen (Tabelle GANG, kleinere Stücke wechseln früher), Übergänge weich überblenden
//   3. Takt = Tempo / Weg pro Schrittfolge (gemessen, × Modell-Maßstab) – die Beine laufen genau so schnell wie der Boden
//   4. Füße in der Standphase fest am Boden (Zwei-Gelenk-Rechnung je Lauf), Körper hebt/senkt sich danach, auch am Hang
//   Gehend (Rot-, Reh-, Damwild): Beinbewegung aus dem Reh-Video (gehen.js), Tempo und Schrittlänge wie im Video
// Neue globale Namen: GANG, gangArt, gangTempo, gangMix, gangInit, gangKoerper, gangBeine, gangMessen, gangReset (Hilfen gekapselt)
const GANG={
  // Tempo in m/s für ein ausgewachsenes Stück (ref = Modell-Maßstab dieses Stücks). geh = ziehen, lauf = beunruhigt (Trab, Fuchs schnürt), flucht
  // gaits: [gehend, laufend, flüchtend] (Gangarten unten in GANG.g), weit: längere Fluchtschritte, sprung: Höhe der Fluchtsprünge (0 = flach)
  art:{
    // Gang-Evolution (12/2026, Sieger „Nur Vorlagen“): ik:false = keine Fußrechnung, die Läufe folgen nur den Vorlagen (Video-Schritt,
    // Sau-Clip, Trab-/Galoppkurven), der Takt hängt genau am Tempo. Ziehen: reifer Hirsch (Größe 1,1) 1,4 m/s, die anderen Arten
    // im gleichen Verhältnis (Wurzel der Größe). Vorher: rot .9, dam .76, reh .72 mit Fußrechnung.
    reh:  {geh:1.07,lauf:3, flucht:11,ref:.61,gaits:['geh','trab','sprung'],    weit:1.1, sprung:1,  ik:false,name:'Rehwild'},
    rot:  {geh:1.335,lauf:4,flucht:12,ref:1.0,gaits:['geh','trab','galopp'],    weit:1,   sprung:.45,ik:false,name:'Rotwild'},
    dam:  {geh:1.13,lauf:4, flucht:12,ref:.72,gaits:['geh','trab','galopp'],    weit:1.08,sprung:.7, ik:false,name:'Damwild'},
    sau:  {geh:1.0,lauf:3,  flucht:10,ref:.8, gaits:['sauclip','trab','sgalopp'],weit:1,  sprung:0,  ik:false,kopf:.42,name:'Schwarzwild'},   // kopf: Kopf in Trab/Flucht so viel heben (rad) = gerade wie im Schritt
    fuchs:{geh:.8, lauf:2.2,flucht:12,ref:1,  gaits:['fgeh','schnueren','fgalopp'],weit:1,sprung:.2, name:'Fuchs'}},
  // Gangarten: off = Phase je Lauf [rechts vorn, links vorn, rechts hinten, links hinten] (Aufsetzen bei Phase −off), duty = Bodenanteil,
  // A = Hüftschwung (rad), K = Beugen in der Schwebe, hub = Fußhub (× Hüfthöhe)
  g:{
    geh:      {off:[.25,.75,.5,0],   duty:.68,A:.36,K:.75,hub:.14},  // Schritt in Lateralfolge (LH, LF, RH, RF)
    fgeh:     {off:[.25,.75,.5,0],   duty:.6, A:.42,K:.8, hub:.16},  // Fuchs: kurze Läufe, weiter Schwung
    trab:     {off:[0,.5,.5,0],      duty:.4, A:.38,K:1,  hub:.24},  // diagonale Paare
    schnueren:{off:[0,.5,.5,0],      duty:.38,A:.46,K:1,  hub:.22},  // Fuchs schnürt (Trab, Tritte in einer Linie)
    galopp:   {off:[.48,.58,.9,0],   duty:.2, A:.5, K:1.25,hub:.3},  // Rot-/Damwild: Quergalopp (LH, RH, LF, RF)
    sprung:   {off:[.55,.62,.95,0],  duty:.18,A:.55,K:1.3,hub:.32},  // Rehwild: Fluchtsprünge (Hinterläufe fast gleichzeitig)
    sgalopp:  {off:[.6,.48,.88,0],   duty:.18,A:.45,K:1,  hub:.22},  // Sau: schneller, flacher Dreh-Galopp
    fgalopp:  {off:[.58,.48,.9,0],   duty:.1, A:.6, K:1.2,hub:.28},  // Fuchs: Dreh-Galopp mit langer Schwebe
    sauclip:  {off:[.3125,.8125,.5,0],duty:.5,A:.3, K:.6, hub:.12,clip:1}},  // Sau: eigene Geh-Animation (gemessen)
  // Weg pro Schrittfolge in m bei Modellgröße 1 (gangMessen: Fußspitze über einen Zyklus, Weg in der Standphase ÷ Bodenanteil)
  // sauclip 1,15 (12/2026, ohne Fußrechnung im Körper-Raum gemessen: Huf-Weg in der Stützphase ÷ Bodenanteil; vorher 1,492 → Takt 7 % zu hoch, Schalen rutschten)
  schritt:{deer:{geh:1.32,trab:1.611,galopp:4.14,sprung:4.985},boar:{sauclip:1.15,trab:1.482,sgalopp:3.27},fox:{fgeh:.316,schnueren:.542,fgalopp:2.6}},
  clipTd:.25,       // Uhrzeit (Anteil) des Sau-Clips, an der der linke Hinterlauf aufsetzt = Phase 0
  beschl:{geh:1.2,flucht:7,brems:6},einblend:.65,   // Anfahren/Bremsen in m/s²; einblend: Gehen aus Video weich ein-/ausblenden (s)
  far:110,          // weiter weg (oder Art mit ik:false): nur Takt und Winkel, keine Fußrechnung (spart Rechenzeit)
  takt0:.9          // kleinster Takt beim Anlaufen/Stehenbleiben (Schrittfolgen/s, Bezug ref-Größe)
};
// Spieltempo in die Wild-Vorlagen
(function(){const set=(b,a)=>{if(!b)return;b.walk=a.geh;b.trot=a.lauf;b.run=a.flucht;b.sm={walk:1,trot:1,run:1}};
  set(BODY.rehG,GANG.art.reh);set(BODY.deerG,GANG.art.rot);set(BODY.boarG,GANG.art.sau);set(BODY.foxG,GANG.art.fuchs)})();

// Alles Weitere gekapselt; nach außen nur die gang…-Funktionen (Namen oben)
(()=>{
function gangArt(a){if(a.kk&&/^dam/.test(a.kk))return 'dam';const b=a.k&&a.k.body;return GANG.art[b]?b:(a.glb&&a.glb.src==='boar'?'sau':a.glb&&a.glb.src==='fox'?'fuchs':'rot')}
// Tempo-Stufen dieses Stücks (kleinere Stücke: Übergänge früher, wie bei echten Tieren – Wurzel der Größe)
function gangTempo(a){const A=GANG.art[gangArt(a)],r=clamp(a.s/A.ref,.3,1.4),k=Math.sqrt(r);return {geh:A.geh*k,lauf:A.lauf*k,flucht:A.flucht*Math.pow(r,.25),A}}
// Gangart-Mischung nach Tempo: [Gangart A, Gangart B, Anteil B, Name]
function gangMix(a,v){const T=gangTempo(a),N=T.A.gaits;
  if(a.forceGait){const i=a.forceGait==='walk'?0:a.forceGait==='trot'?1:2;return [N[i],N[i],0,T]}
  const W=T.geh,L=T.lauf;
  if(v<=W*1.1)return [N[0],N[0],0,T];
  if(v<=L*.8)return [N[0],N[1],smooth(W*1.1,L*.8,v),T];
  if(v<=L*1.2)return [N[1],N[1],0,T];
  if(v<=L*1.9)return [N[1],N[2],smooth(L*1.2,L*1.9,v),T];
  return [N[2],N[2],0,T]}
const _gv=new THREE.Vector3(),_gw=new THREE.Vector3(),_gm=new THREE.Matrix4(),_gq=new THREE.Quaternion(),_gx=new THREE.Vector3();
const wrapA=x=>Math.atan2(Math.sin(x),Math.cos(x));
const fr=x=>x-Math.floor(x);
function lerpOff(a,b,w){let d=b-a;d-=Math.round(d);return fr(a+d*w)}
// ---------- Einrichten: Lauf-Knochen, Längen, Ruhehöhe ----------
function gangInit(a){
  const G=a.glb;if(!G||!G.legBones)return null;
  const lo=G.legBones;if(lo.some(l=>!l.up||!l.low))return null;
  G.aff.forEach((bn,i)=>bn.quaternion.copy(G.rest[i]));if(G.mixer)G.mixer.update(0);
  const g=a.g;g.updateMatrixWorld(true);_gm.copy(g.matrixWorld).invert();
  const L=p=>p.applyMatrix4(_gm);
  const tip=b=>{let t=b;for(;;){const ch=t.children.filter(c=>c.isBone);if(!ch.length)return t;
    t=ch.reduce((m,c)=>c.getWorldPosition(_gv).y<m.getWorldPosition(_gw).y?c:m,ch[0])}};
  // Vorderläufe: Drehpunkt am Schulterblatt (mehr Reichweite, die Schulter schwingt mit), Hinterläufe: Hüftgelenk
  const scap=j=>{const p=lo[j].up.parent;return j<2&&p&&p.isBone&&/Collarbone|^hip_f/.test(p.name)?p:null};
  lo.forEach((lb,j)=>{const sb=scap(j);if(sb&&!G.aff.includes(sb)){G.aff.push(sb);G.rest.push(sb.quaternion.clone())}});
  const dig=b=>{let f=null;if(G.src==='deer')b.traverse(o=>{if(!f&&o.isBone&&/Digit11/.test(o.name)&&!/end/.test(o.name))f=o});return f};
  const legs=lo.map((lb0,j)=>{const lb={up:scap(j)||lb0.up,low:lb0.low},ft=dig(lb.low)||tip(lb.low),H=L(lb.up.getWorldPosition(new THREE.Vector3())),J=L(lb.low.getWorldPosition(new THREE.Vector3())),T=L(ft.getWorldPosition(new THREE.Vector3()));
    const l1=Math.hypot(J.z-H.z,J.y-H.y),l2=Math.hypot(T.z-J.z,T.y-J.y);
    return {up:lb.up,low:lb.low,ft,front:j<2,l1,l2,hz:H.z,hy:H.y,ty:T.y,tz:T.z,sig:0,plant:null,start:null,st:null,short:0,lift:0}});
  // Beugerichtung des Gelenks: so, wie die Gangart (Kniewinkel) es beugt
  _lat.set(1,0,0).applyQuaternion(g.quaternion);
  legs.forEach(l=>{boneRotate(l.low,_lat,.8*(l.front?1:-1)*.8);l.up.updateMatrixWorld(true);
    const H=L(l.up.getWorldPosition(new THREE.Vector3())),J=L(l.low.getWorldPosition(new THREE.Vector3())),T=L(l.ft.getWorldPosition(new THREE.Vector3()));
    l.sig=Math.sign((J.z-H.z)*(T.y-H.y)-(J.y-H.y)*(T.z-H.z))||(l.front?1:-1)});
  G.aff.forEach((bn,i)=>bn.quaternion.copy(G.rest[i]));
  const fz=(legs[0].hz+legs[1].hz)/2,bz=(legs[2].hz+legs[3].hz)/2,hh=legs.reduce((s,l)=>s+l.hy-l.ty,0)/4;
  a.gang={legs,fz,bz,hh,phase:a.phase||0,off:null,duty:.6,w:0,wc:0,vr:0,px:g.position.x,pz:g.position.z,settle:0,drop:[0,0],kor:[0,0],bob:0,yx:0,ok:true,gA:'',gB:'',mixW:0,f:0,amp:0,ts:0,clip:'',lastSt:[],vid:null,vw:0};
  if(typeof GEHV!=='undefined')GEHV.init(a,a.gang);   // Gehen aus Video (gehen.js): nur Wild aus dem Hirsch-Modell
  return a.gang
}
function gangReset(a){const N=a.gang;if(!N)return;for(const l of N.legs){l.plant=null;l.start=null}N.px=a.g.position.x;N.pz=a.g.position.z;N.vr=0;N.w=0;N.wl=0}
// ---------- Takt, Körperhöhe, Neigung (vor dem Stellen der Knochen) ----------
function gangKoerper(a,dt){
  const N=a.gang||gangInit(a);if(!N)return null;const g=a.g,G=a.glb;
  // echte Geschwindigkeit (vorwärts) aus der Bewegung
  const dx=g.position.x-N.px,dz=g.position.z-N.pz;N.px=g.position.x;N.pz=g.position.z;
  if(Math.hypot(dx,dz)>4||dt<=0){gangReset(a);return N}
  const fwd=(dx*Math.sin(g.rotation.y)+dz*Math.cos(g.rotation.y))/Math.max(dt,1e-4),vr=Math.max(0,Math.hypot(dx,dz)/Math.max(dt,1e-4))*(fwd<0?.3:1);
  N.vr+=(vr-N.vr)*Math.min(1,dt*12);const v=N.vr;N.dt=dt;
  // Gangart
  const [gA,gB,w,T]=gangMix(a,v),A=GANG.g[gA],B=GANG.g[gB],NG=T.A.gaits,wf=x=>x===NG[2]?T.A.weit:1;
  N.gA=gA;N.gB=gB;N.mixW=w;N.vw=N.vid?GEHV.anteil(N):0;
  const off=A.off.map((o,j)=>lerpOff(o,B.off[j],w));
  if(!N.off)N.off=off.slice();else for(let j=0;j<4;j++)N.off[j]=lerpOff(N.off[j],off[j],Math.min(1,dt*6));
  N.duty+=((A.duty+(B.duty-A.duty)*w)-N.duty)*Math.min(1,dt*6);
  const S=GANG.schritt[G.src];
  const Snom=((S[gA]||1)*wf(gA)*(1-w)+(S[gB]||1)*wf(gB)*w)*a.s;
  const iA=NG.indexOf(gA),iB=NG.indexOf(gB),VN=[T.geh,T.lauf,T.flucht],vn=VN[iA]+(VN[iB]-VN[iA])*w;
  const Seff=Snom*clamp(Math.sqrt(v/Math.max(.1,vn)),.45,1.15-.15*N.vw);   // Video-Schritt: nicht länger als im Video (sonst reichen die Läufe nicht)
  const fmin=GANG.takt0*Math.sqrt(T.A.ref/a.s)*(1-.45*N.vw);   // Video-Schritt: ruhiger Takt (Hirsch 0,65 Schrittfolgen/s)
  // Nachtreten im Stand: nach Drehung (Kirrung, Umschauen) oder kleinem Versatz einmal umtreten statt die Füße mitzuschieben
  if(N.w<.05&&!(N.nach>0)){if(!N.anker)N.anker={x:g.position.x,z:g.position.z,r:g.rotation.y};
    else if(Math.abs(wrapA(g.rotation.y-N.anker.r))>.35||Math.hypot(g.position.x-N.anker.x,g.position.z-N.anker.z)>.18*a.s)N.nach=1}
  const fx=G.src==='fox',moving=(v>(N.wT?(fx?.02:.05):(fx?.035:.1))||N.nach>0)&&a.state!=='down';   // Fuchs (12/2026): Beine laufen schon ab 0,035 m/s – kein Gleiten beim Anschleichen und Losgehen
  let f=v/Math.max(.05,Seff);
  if(moving){N.settle=0;f=Math.max(f,fmin);N.wT=1;N.anker=null;if(N.nach>0)N.nach-=f*dt}
  else{// Stehenbleiben: noch einen Zyklus mit kleinem Takt, damit jeder Lauf auf seinen Platz tritt
    if(N.w>.01&&N.settle<1){f=fmin;N.settle+=f*dt}else{f=0;N.wT=0}}
  N.f=f;N.amp=Math.min(1.2,v/Math.max(.05,f*Snom));N.S=Snom;
  N.phase=fr(N.phase+f*dt);a.phase=N.phase;
  // Gehen aus Video: weich ein- und ausblenden (0,65 s, sanfter Anfang und sanftes Ende); sonst wie bisher
  if(N.vw>.5){if(N.wl==null)N.wl=N.w;N.wl=clamp(N.wl+clamp((N.wT||0)-N.wl,-dt/GANG.einblend,dt/GANG.einblend),0,1);N.w=smooth(0,1,N.wl)}
  else{N.w+=((N.wT||0)-N.w)*Math.min(1,dt*(N.wT?5:3));N.wl=N.w}
  // Clip-Anteil (nur Schwarzwild: eigene Geh-Animation)
  N.wc=(A.clip?1-w:0)+(B.clip?w:0);
  // Beinstellung (Winkel) aus der Gangart – Grundlage für Schwebephase und weit entfernte Stücke
  const gp={duty:N.duty,A:A.A*wf(gA)+(B.A*wf(gB)-A.A*wf(gA))*w,K:A.K+(B.K-A.K)*w};
  const hubF=Math.max(.35,Math.min(1,N.amp));
  a.legs.forEach((L,j)=>{const q=legPose(N.phase+N.off[j],gp,L.front);N.legs[j].ang=[q[0]*N.amp,q[1]*hubF]});
  // Körper: Höhe am Boden (Mitte zwischen Vorder- und Hinterhand), Neigung am Hang
  const s=a.s,sy=Math.sin(g.rotation.y),cy=Math.cos(g.rotation.y);
  const gF=heightAt(g.position.x+sy*N.fz*s,g.position.z+cy*N.fz*s),gB2=heightAt(g.position.x+sy*N.bz*s,g.position.z+cy*N.bz*s);
  const span=Math.max(.05,(N.fz-N.bz)*s),slope=Math.atan2(gF-gB2,span);
  // Schwebephase der Flucht: Körper fliegt im Bogen, Höhe aus der Flugzeit (+ Fluchtsprünge je Wildart)
  let flight=0;
  if(f>0){const st=N.off.map(o=>[fr(-o),N.duty]);let p=N.phase,inSt=st.some(([a0,d])=>fr(p-a0)<d);
    if(!inSt){// Lücke suchen: Start = letztes Abheben, Ende = nächstes Aufsetzen
      let back=1,fwd2=1;for(const [a0,d] of st){back=Math.min(back,fr(p-(a0+d)));fwd2=Math.min(fwd2,fr(a0-p))}
      const gap=back+fwd2,u=back/gap,Tf=gap/f,sp=T.A.sprung*(N.legs.length?1:0)*clamp((v-T.lauf)/(T.flucht-T.lauf),0,1);
      flight=(9.81*Tf*Tf/8+sp*.09*N.hh*s*(1+.6*Math.sin(N.phase*0+((N.cyc||0)%3)*2.1)))*4*u*(1-u)}}
  if(N.lastP!=null&&N.phase<N.lastP)N.cyc=(N.cyc||0)+1;N.lastP=N.phase;
  N.bob+=(flight-N.bob)*Math.min(1,dt*30);
  // Reichweite: Standbeine dürfen nicht zu kurz sein – Körper senkt sich (Vorder-/Hinterhand getrennt → Nicken)
  const dr=[0,0];
  if(N.w>.01&&!(N.vw>.5))for(const l of N.legs){if(!l.plant||!l.st)continue;
    _gv.set(l.plant.x-g.position.x,0,l.plant.z-g.position.z);const loc=_gv.x*sy+_gv.z*cy,dzl=loc-l.hz*s,Lm=(l.lm||l.l1+l.l2)*.985*s,hg=l.plant.y-l.ty*s-(l.front?gF:gB2);
    const need=Math.max(0,(l.hy-l.ty)*s+N.bob-hg-Math.sqrt(Math.max(0,Lm*Lm-dzl*dzl)));dr[l.front?0:1]=Math.max(dr[l.front?0:1],need)}
  // Nachführen: was die Standbeine im letzten Bild nicht erreicht haben, senkt den Körper zusätzlich
  const sh=[0,0];if(!(N.vw>.5))for(const l of N.legs)if(l.st&&l.short>0)sh[l.front?0:1]=Math.max(sh[l.front?0:1],l.short*s);   // Gehen aus Video: Rumpf nie absenken
  const hm=N.hh*s;for(let i=0;i<2;i++){N.kor[i]=clamp(N.kor[i]+sh[i]*.35-N.kor[i]*dt*2.5,0,hm*.04);N.drop[i]+=(Math.min(hm*.1,dr[i]+N.kor[i])-N.drop[i])*Math.min(1,dt*18)}
  const w2=N.w;
  N.y=((gF+gB2)/2+(N.bob-(N.drop[0]+N.drop[1])/2))*w2;N.yW=w2;
  N.pitch=(-slope+Math.atan2(N.drop[0]-N.drop[1],span))*w2;
  if(N.vw>0)GEHV.koerper(a,N);
  return N}
// ---------- Läufe: Füße in der Standphase festhalten, sonst im Bogen zum nächsten Tritt ----------
const _D=new THREE.Vector3(),_fw=new THREE.Vector3(),_H=new THREE.Vector3(),_J=new THREE.Vector3(),_T=new THREE.Vector3(),_P=new THREE.Vector3(),_W=new THREE.Vector3();
function ik2(l,P,inv,axisW,wk,fwdW){
  // alles in Körper-Koordinaten (z vorn, y oben); Drehung um die Querachse
  l.up.updateMatrixWorld(true);
  _H.copy(l.up.getWorldPosition(_W)).applyMatrix4(inv);_J.copy(l.low.getWorldPosition(_W)).applyMatrix4(inv);_T.copy(l.ft.getWorldPosition(_W)).applyMatrix4(inv);
  const l1=Math.hypot(_J.z-_H.z,_J.y-_H.y),l2=Math.hypot(_T.z-_J.z,_T.y-_J.y);l.lm=l1+l2;
  let pz=P.z-_H.z,py=P.y-_H.y,d=Math.hypot(pz,py);const dmax=(l1+l2)*.9995,dmin=Math.abs(l1-l2)*1.05+1e-4;
  l.short=d>dmax&&wk>.5?d-dmax:0;
  // zu weit: Fuß lieber anheben (Abrollen) als über den Boden ziehen – waagerechte Lage bleibt, solange möglich
  if(d>dmax){if(Math.abs(pz)<dmax*.999){py=-Math.sqrt(dmax*dmax-pz*pz)*(py<0?1:-1)}else{pz=Math.sign(pz)*dmax*.999;py=-Math.sqrt(dmax*dmax-pz*pz)}d=dmax}else if(d<dmin){pz*=dmin/d;py*=dmin/d;d=dmin}
  const al=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));
  const aJ=Math.atan2(_J.y-_H.y,_J.z-_H.z),aP=Math.atan2(py,pz),want=aP+l.sig*al;
  const d1=wrapA(want-aJ)*wk;boneRotate(l.up,axisW,-d1);
  l.up.updateMatrixWorld(true);
  _J.copy(l.low.getWorldPosition(_W)).applyMatrix4(inv);_T.copy(l.ft.getWorldPosition(_W)).applyMatrix4(inv);
  const d2=wrapA(Math.atan2(_H.y+py-_J.y,_H.z+pz-_J.z)-Math.atan2(_T.y-_J.y,_T.z-_J.z))*wk;boneRotate(l.low,axisW,-d2);
  // seitlich: Lauf etwas abspreizen, damit der Fuß auch quer am Tritt bleibt (Körper pendelt, Kurven)
  if(fwdW){l.up.updateMatrixWorld(true);_T.copy(l.ft.getWorldPosition(_W)).applyMatrix4(inv);
    const q=(P.x-_T.x)/Math.max(.05,_H.y-_T.y);l.quer=q;const th=clamp(q,-.25,.25)*wk;if(th)boneRotate(l.up,fwdW,th)}
}
function gangBeine(a,dt){
  const N=a.gang;if(!N||!GANG.g[N.gA]||!N.off)return;const g=a.g,s=a.s;
  const far=GANG.art[gangArt(a)].ik===false||typeof cam!=='undefined'&&cam.position&&Math.hypot(cam.position.x-g.position.x,cam.position.z-g.position.z)>GANG.far;   // ik:false = immer ohne Fußrechnung
  const vw=N.vw||0,wvid=vw*N.w;   // Anteil „Gehen aus Video“
  if(far){for(const l of N.legs){l.plant=null;l.start=null;l.real=null}if(wvid>.01){GEHV.fern(a,N,wvid);GEHV.kopf(a,N)}return}
  g.updateMatrixWorld(true);const inv=_gm.copy(g.matrixWorld).invert();
  _lat.set(1,0,0).applyQuaternion(g.quaternion);_fw.set(0,0,1).applyQuaternion(g.quaternion);
  const sy=Math.sin(g.rotation.y),cy=Math.cos(g.rotation.y),w=N.w,hubG=(GANG.g[N.gA].hub*(1-N.mixW)+GANG.g[N.gB].hub*N.mixW)*N.hh*s*Math.max(.4,Math.min(1,N.amp));
  N.legs.forEach((l,j)=>{
    const dj=vw>0?N.duty+(N.vid[j].duty-N.duty)*vw:N.duty,ph=fr(N.phase+N.off[j]),win=ph<dj,yR=l.ty*s,dP=N.f*dt;   // yR: Höhe der Fußspitze über dem Boden im Stand
    // Stand-/Schwebephase je Lauf: Standdauer wird beim Aufsetzen festgelegt (beim Bremsen/Wechsel der Gangart bleibt kein Fuß zurück)
    let st=l.st;
    if(st==null){st=win;l.sp=ph/dj;l.su=(ph-dj)/(1-dj);l.armed=!win;l.dTD=dj}
    else if(st){l.sp+=dP/Math.max(.05,l.dTD);if(l.sp>=1||(l.short*s>(vw>.5?.0002:.05)&&l.sp>(vw>.5?.2:.6))||(Math.abs(l.quer||0)>.22&&l.sp>.25)){st=false;l.su=0;l.armed=!win}}
    else{l.su+=dP/Math.max(.05,1-dj);if(!win)l.armed=true;   // Gehen aus Video: erreicht der Huf den Tritt noch nicht, setzt er etwas später auf
      if((l.armed&&win&&!(vw>.5&&(l.hubS||0)*s>.0002))||l.su>1.6){st=true;l.sp=0;l.dTD=dj}}
    l.up.updateMatrixWorld(true);l.ft.getWorldPosition(_P);  // Fußspitze nach Animation
    // Standbild: Fuß auf den Boden unter ihm (auch am Hang); angehobene Läufe (Stampfen, Zusammenbrechen) bleiben frei
    _W.copy(_P).applyMatrix4(inv);const lift=Math.max(0,(_W.y-l.ty)*s),kS=1-smooth(.025,.07,lift);
    const sx=_P.x,sz=_P.z,sh=heightAt(sx,sz)+yR+lift;
    if(w<=.01){l.plant=null;l.start=null;l.st=null;l.real=null;if(kS>0){_P.set(sx,sh,sz);ik2(l,_P.applyMatrix4(inv),inv,_lat,kS*.999)}return}
    if(st){if(!l.st||!l.plant){const q=l.real||_P;l.plant={x:q.x,z:q.z,y:heightAt(q.x,q.z)+yR}}   // Aufsetzen: Tritt dort, wo der Fuß wirklich ist
      l.start=null;l.tdF=null;_P.set(l.plant.x,l.plant.y,l.plant.z)}
    else{if(l.st||!l.start)l.start=l.plant?{x:l.plant.x,z:l.plant.z}:{x:_P.x,z:_P.z};   // Abheben am Tritt
      // nächster Tritt: so weit vor dem Lauf, dass er die halbe Standphase vor und die halbe hinter dem Lauf steht (seitlich wie die Animation)
      l.plant=null;let u=clamp(l.armed?Math.max(l.su,win?1:(ph-dj)/(1-dj)):l.su,0,1);if(vw>0&&u+dP/Math.max(.05,1-dj)>=1)u=1;   // Video: letztes Schwungbild schon am Tritt
      const v=N.vr,fq=Math.max(.2,N.f),tr=(1-u)*(1-dj)/fq,vor=l.tz*s+v*tr+v*dj/(2*fq);
      _W.copy(_P).applyMatrix4(inv);let lx=_W.x*s,vo=vor;
      if(vw>0){const M=N.vid[j];lx+=(-M.Dz*.01*s-lx)*vw;vo+=(M.xc*.01*s-l.tz*s)*vw}   // Video: Tritt unter der Schulter/Hüfte wie in der Prüfseite
      let tdx=g.position.x+sy*vo+cy*lx,tdz=g.position.z+cy*vo-sy*lx;
      if(vw>.5&&u>=1){if(!l.tdF)l.tdF={x:tdx,z:tdz};tdx=l.tdF.x;tdz=l.tdF.z}else l.tdF=null;   // Video: Tritt festhalten, bis der Huf ihn erreicht (setzt dann etwas später auf)
      const k=smooth(0,1,u)*(1-vw)+(vw>0?GEHV.lin(N.vid[j].sw.s,u)*vw:0),x=l.start.x+(tdx-l.start.x)*k,z=l.start.z+(tdz-l.start.z)*k;
      const hb=hubG*Math.pow(Math.sin(Math.PI*u),.85)*(1-vw)+(vw>0?GEHV.lin(N.vid[j].sw.h,u)*.01*s*GEHV.amp(N)*vw:0);
      _P.set(x,heightAt(x,z)+yR+hb,z);l.u=u}
    l.st=st;
    if(w<.999&&!(st&&vw>.5))_P.lerp(_W.set(sx,sh,sz),1-w);   // Übergang Stehen ↔ Gehen (Gehen aus Video: Standlauf bleibt fest auf seinem Tritt)
    // Video-Pose; beim Überblenden (Trab, Stehen) danach Zwei-Gelenk-Rechnung, damit der Huf trotzdem genau auf dem Tritt bleibt
    if(wvid>.01){_D.copy(_P);GEHV.bein(a,j,_D,st,st?l.sp:l.u,wvid,N)}
    if(wvid<.999){const sv=l.short;ik2(l,_P.applyMatrix4(inv),inv,_lat,w<.999?Math.max(w,kS):1,_fw);if(wvid>.5)l.short=Math.max(l.short||0,sv||0)}   // Video: Abheben-Signal aus gehen.js behalten
    l.up.updateMatrixWorld(true);l.real=l.ft.getWorldPosition(l.real||new THREE.Vector3())});
  if(wvid>.01)GEHV.kopf(a,N);
}
// ---------- Messen: Weg pro Schrittfolge je Gangart bei Modellgröße 1 ----------
// Stellt die Gangart Bild für Bild ein (ohne Fußrechnung), verfolgt die Fußspitzen und teilt den Weg in der Standphase durch den Bodenanteil.
function gangMessen(a,gname,n,A){n=n||64;const G=a.glb,gp=A?Object.assign({},GANG.g[gname],{A}):GANG.g[gname],N=a.gang||gangInit(a);if(!N||!gp)return null;
  const inv=new THREE.Matrix4(),out=[[],[],[],[]];
  const act=gp.clip&&G.acts.Boar_WalkFast_F,idle=G.acts.Boar_Idle||G.acts.Deer_Idle;
  for(let i=0;i<=n;i++){const p=i/n;G.aff.forEach((bn,k)=>bn.quaternion.copy(G.rest[k]));
    if(act){G.mixer.stopAllAction();act.reset();act.play();act.setEffectiveWeight(1);act.time=fr(p+GANG.clipTd)*act.getClip().duration;G.mixer.update(0)}
    else if(G.mixer)G.mixer.update(0);
    a.g.updateMatrixWorld(true);inv.copy(a.g.matrixWorld).invert();_lat.set(1,0,0).applyQuaternion(a.g.quaternion);
    if(!act)a.legs.forEach((L,j)=>{const q=legPose(p+gp.off[j],gp,L.front),lb=G.legBones[j];boneRotate(lb.up,_lat,q[0]);boneRotate(lb.low,_lat,q[1]*(L.front?1:-1)*.8)});
    N.legs.forEach((l,j)=>{l.up.updateMatrixWorld(true);out[j].push(l.ft.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv))})}
  if(act){G.mixer.stopAllAction();if(idle){idle.reset();idle.play()}}
  G.aff.forEach((bn,k)=>bn.quaternion.copy(G.rest[k]));
  const tr=out.map((o,j)=>{const s0=Math.round(fr(-gp.off[j])*n),s1=Math.round(fr(-gp.off[j]+gp.duty)*n);return o[s0].z-o[s1].z});
  return {S:+(tr.reduce((x,y)=>x+y,0)/4/gp.duty).toFixed(3),travel:tr.map(x=>+x.toFixed(3)),hh:+N.hh.toFixed(3),bahn:out.map(o=>o.map(v=>[+v.z.toFixed(3),+v.y.toFixed(3)]))}}
Object.assign(window,{gangArt,gangTempo,gangMix,gangInit,gangReset,gangKoerper,gangBeine,gangMessen});
})();
