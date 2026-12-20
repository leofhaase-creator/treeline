'use strict';
// ===================== Trophäen: Gehörn (Rehbock), Geweih (Rothirsch), Gewaff (Keiler) =====================
// Stufe nach Alter, Gewicht und Seltenheit · Maße mit Zufall je Stück · CIC-Punkte (an die CIC-Formeln angelehnt,
// fürs Spiel vereinfacht) · Medaillen · 3D-Modelle im Code gebaut.
// Einheiten: cm. Trophäen-Raum: x = rechts, y = oben, z = vorne (Blickrichtung des Stücks).
// Einziger globaler Name: TRO.
const TRO=(()=>{
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),UP=V3(0,1,0);
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100;
function rng(seed){let s=(seed>>>0)||0x9e3779b9;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
function hash(a,b,c,d){let h=(a*374761393+b*668265263+c*1274126177+d*2246822519)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296}
function noise3(x,y,z,s){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),fx=x-X,fy=y-Y,fz=z-Z,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz);
  const c=(i,j,k)=>hash(X+i,Y+j,Z+k,s);
  return lerp(lerp(lerp(c(0,0,0),c(1,0,0),u),lerp(c(0,1,0),c(1,1,0),u),v),lerp(lerp(c(0,0,1),c(1,0,1),u),lerp(c(0,1,1),c(1,1,1),u),v),w)}

// ---------- Stufen ----------
// a = Gewicht der Stufe je Alter (jung/mittel/alt), sp = besondere Stufe (1 = 1 von 60, 2 = 1 von 150), ages = erlaubtes Alter
const KINDS={
 rehbock:{name:'Rehbock',what:'Gehörn',price:300,med:{b:105,s:115,g:130,d:150},tiers:[
  {n:'Knopfbock',a:[.30,0,0]},{n:'Spießer',a:[.28,.04,0]},{n:'Gabler',a:[.22,.12,.02]},{n:'schwacher Sechser',a:[.20,.26,.06]},
  {n:'mittlerer Sechser',a:[0,.30,.14]},{n:'guter Sechser',a:[0,.20,.26]},{n:'starker Sechser',a:[0,.08,.32]},{n:'kapitaler Sechser',a:[0,0,.20]},
  {n:'abnormer Bock',sp:1,ages:['mittel','alt']},{n:'Perückenbock',sp:2,ages:['alt']}]},
 hirsch:{name:'Rothirsch',what:'Geweih',price:800,med:{b:170,s:190,g:210,d:226},tiers:[
  {n:'Spießer',a:[.26,0,0]},{n:'Gabler',a:[.26,0,0]},{n:'Sechser',a:[.24,.02,0]},{n:'Achter',a:[.18,.20,.02]},
  {n:'Zehner',a:[.06,.38,.06]},{n:'Zwölfer (Kronenhirsch)',a:[0,.30,.34]},{n:'Vierzehner',a:[0,.10,.34]},{n:'kapitaler Sechzehnender+',a:[0,0,.24]},
  {n:'abnormer Hirsch',sp:1,ages:['jung','mittel','alt']},{n:'kapitaler Abnormer',sp:2,ages:['alt']}]},
 keiler:{name:'Keiler',what:'Gewaff',price:450,med:{b:110,s:115,g:120,d:136},tiers:[
  {n:'junger Keiler',a:[.40,0,0]},{n:'Dreijähriger',a:[.38,.02,0]},{n:'angehender Keiler',a:[.22,.22,0]},{n:'mittelalter Keiler',a:[0,.42,.06]},
  {n:'guter Keiler',a:[0,.34,.14]},{n:'starker Keiler',a:[0,0,.38]},{n:'Hauptschwein',a:[0,0,.28]},{n:'kapitaler Keiler',a:[0,0,.14]},
  {n:'Säbelkeiler',sp:1,ages:['mittel','alt']},{n:'Ringkeiler',sp:2,ages:['alt']}]}};
const SP_P={1:1/60,2:1/150},AGES=['jung','mittel','alt'];
const MEDAL={none:{n:'keine Medaille',c:'#9a8f82',i:''},bronze:{n:'Bronze',c:'#c98a55',i:'🥉'},silber:{n:'Silber',c:'#c9cfd6',i:'🥈'},gold:{n:'Gold',c:'#e8c35a',i:'🥇'},diamant:{n:'Diamant',c:'#9fe6ff',i:'💎'}};

// Stufe würfeln: Alter (jung/mittel/alt), kgFrac (0 = leicht, 1 = schwer innerhalb der Wildart)
function pickTier(kk,age,kgFrac,rnd){
  const K=KINDS[kk];if(!K)return -1;rnd=rnd||Math.random;
  for(const sp of [2,1]){const i=K.tiers.findIndex(t=>t.sp===sp);if(K.tiers[i].ages.includes(age)&&rnd()<SP_P[sp])return i}
  const ai=Math.max(0,AGES.indexOf(age)),kf=kgFrac==null?.5:clamp(kgFrac,0,1);
  const ws=K.tiers.map((t,i)=>t.sp?0:t.a[ai]*(t.a[ai]>0?Math.max(.15,1+1.4*(kf-.5)*(i-3.5)/3.5):0));
  let s=ws.reduce((a,b)=>a+b,0)*rnd();for(let i=0;i<ws.length;i++){if(ws[i]<=0)continue;if((s-=ws[i])<=0)return i}
  return ws.findIndex(w=>w>0);
}
function medalOf(kk,pts,sp){const m=KINDS[kk].med;if(sp)return 'diamant';return pts>=m.d?'diamant':pts>=m.g?'gold':pts>=m.s?'silber':pts>=m.b?'bronze':'none'}

// ---------- Maße und CIC ----------
const frustum=(L,a,b)=>Math.PI*L*(a*a+a*b+b*b)/3;
function measureReh(i,R,sp){
  const q=sp?lerp(.55,.95,R()):clamp((i+R())/8,0,1),m={q,typ:'normal'};
  const LR=[[1.2,3],[7,13],[13,18],[16,20],[18.5,22],[20,24],[22,26],[24,29]][sp?6:i];
  const L0=lerp(LR[0],LR[1],R());m.L=[L0*(1+(R()-.5)*.07),L0*(1+(R()-.5)*.07)];
  m.r0=i===0&&!sp?lerp(.45,.65,R()):lerp(.45,1.18,Math.pow(q,.9))*(.92+.16*R());m.rt=i===0&&!sp?m.r0*.7:.28;
  m.perl=clamp(.1+.8*q+(R()-.5)*.3,0,1);m.col=clamp(Math.round(q*4+(R()-.5)*1.4),0,4);
  m.roseR=i===0&&!sp?m.r0*1.1:m.r0*1.3+.15+.25*q;m.roseT=i===0&&!sp?.2:.35+.3*q;
  m.spread=(m.L[0]+m.L[1])*.5*lerp(.3,.68,R());m.bh=2+.4*q;
  m.vs=[0,0];m.hs=[0,0];m.vh=lerp(.42,.55,R());m.hh=lerp(.6,.72,R());
  const tl=()=>lerp(2.5,7.5,q)*(.8+.4*R());
  if(!sp){if(i===2){if(R()<.75){m.vs=[tl(),tl()]}else{m.hs=[tl(),tl()]}}else if(i>=3){m.vs=[tl(),tl()];m.hs=[tl(),tl()]}}
  if(sp===1){m.typ=['drei','widder','korken'][Math.floor(R()*3)];m.vs=[tl(),tl()];m.hs=[tl(),tl()];if(m.typ==='widder'){m.L=m.L.map(x=>x*1.25)}}
  if(sp===2){m.typ='peruecke';m.wig={h:lerp(7,12,R()),w:lerp(11,16,R()),n:Math.round(lerp(18,30,R()))};m.perl=1;m.col=2}
  // Volumen (cm³): Stangen, Rosen, Sprossen (Perlen vergrößern)
  let vol=0;for(let s=0;s<2;s++){vol+=frustum(m.L[s],m.r0,m.rt)*(1+.4*m.perl);vol+=2*Math.PI*m.roseR*Math.PI*m.roseT*m.roseT;
    vol+=frustum(m.vs[s],m.r0*.55,.2)+frustum(m.hs[s],m.r0*.55,.2)}
  if(m.typ==='drei')vol+=frustum(m.L[0]*.6,m.r0*.8,.25);
  if(m.typ==='peruecke')vol+=Math.PI*4/3*m.wig.w*.5*m.wig.h*.55*m.wig.w*.42*.55;
  m.vol=vol;m.g=vol*2.1+70+110*q;
  return m;
}
function cicReh(m,sp){
  const Lø=(m.L[0]+m.L[1])/2,ratio=m.spread/Lø*100;
  const ausl=ratio<30?0:ratio<35?1:ratio<40?2:ratio<45?3:ratio<=75?4:2;
  const tips=(m.vs[0]+m.vs[1]+m.hs[0]+m.hs[1])>0?clamp(Math.round(m.q*2+.2),0,2):0;
  const asym=Math.abs(m.L[0]-m.L[1])/Lø,ends=(m.vs[0]>0)+(m.vs[1]>0)+(m.hs[0]>0)+(m.hs[1]>0)+2;
  const regel=sp?0:ends===6?clamp(Math.round(5-asym*40-(1-m.q)*1.5),1,5):ends===4?2:ends===2&&Lø>5?1:0;
  const rose=clamp(Math.round(m.q*4+.2),0,4),perl=clamp(Math.round(m.perl*4),0,4);
  const beauty=m.col+perl+rose+tips+regel,abzug=sp===1?-3:0;
  const rows=[['Gewicht (mit Schädel)',Math.round(m.g)+' g','× 0,1',m.g*.1],['Volumen',Math.round(m.vol)+' cm³','× 0,3',m.vol*.3],
   ['Stangenlänge Ø',r1(Lø)+' cm','× 0,5',Lø*.5],['Auslage',Math.round(ratio)+' % der Länge','0–4',ausl],
   ['Farbe · Perlung · Rosen',m.col+' · '+perl+' · '+rose,'je 0–4',m.col+perl+rose],['Enden · Regelmäßigkeit',tips+' · '+regel,'0–2 · 0–5',tips+regel]];
  if(abzug)rows.push(['Abzug abnorm','','',abzug]);
  return {pts:rows.reduce((a,r)=>a+r[3],0),rows,ends,size:Lø};
}
function measureHirsch(i,R,sp){
  const q=sp===2?lerp(.85,1,R()):sp?lerp(.35,.9,R()):clamp((i+R())/8,0,1),m={q,typ:'normal'},ti=sp===2?7:sp?Math.min(7,Math.round(q*7)):i;
  const LR=[[28,50],[40,60],[55,74],[68,86],[78,94],[86,104],[94,110],[102,120]][ti];
  const L0=lerp(LR[0],LR[1],R());m.L=[L0*(1+(R()-.5)*.06),L0*(1+(R()-.5)*.06)];
  const has={aug:ti>=1,eis:ti>=4,mit:ti>=2};const tl=(a,b)=>lerp(a,b,q)*(.85+.3*R());
  m.aug=has.aug?[tl(14,40),tl(14,40)]:[0,0];m.eis=has.eis?[tl(10,30),tl(10,30)]:[0,0];m.mit=has.mit?[tl(12,36),tl(12,36)]:[0,0];
  if(ti===4&&!sp){if(R()<.5){m.eis=[0,0];m.typ='kronenzehner'}else m.typ='eiszehner'}else if(has.eis&&ti<=5&&R()<.25)m.eis[R()<.5?0:1]=0;
  m.roseC=[lerp(11,27.5,q)+R()*1.5,0];m.roseC[1]=m.roseC[0]*(.96+.08*R());m.uU=lerp(7.5,17.5,q)*(.95+.1*R());m.oU=lerp(6.5,16.5,q)*(.95+.1*R());
  const E=[1,2,3,4,5,6,7,8][ti]+(ti===7&&R()<.25?1:0);m.E=[E,E];if(ti>=3&&!sp&&R()<.25)m.E[R()<.5?0:1]--;
  if(sp===2){m.E=[Math.round(lerp(10,14,R())),Math.round(lerp(10,14,R()))]}
  m.crown=m.E.map((e,s)=>Math.max(0,e-(m.aug[s]>0)-(m.eis[s]>0)-(m.mit[s]>0)-1));
  m.A=lerp(45,100,q)*(.85+.3*R())*(ti<2?.6:1);m.bh=5.5+1*q;
  m.kg=lerp(.45,10.5,Math.pow(q,1.35))*(.9+.2*R());m.perl=clamp(.1+.8*q+(R()-.5)*.3,0,1);m.col=clamp(Math.round(q*2+(R()-.5)),0,2);
  if(sp===1){m.typ=R()<.5?'krumm':'widder';m.extra=Math.round(lerp(2,5,R()))}
  if(sp===2){m.typ=R()<.5?'becher':'doppel';m.kg=lerp(11,13.5,R());m.extra=Math.round(lerp(2,4,R()))}
  if(m.extra){m.E=m.E.map(e=>e);m.xE=m.extra}
  return m;
}
function cicHirsch(m,sp){
  const ø=a=>(a[0]+a[1])/2,ends=m.E[0]+m.E[1]+(m.xE||0)+(m.typ==='becher'?6:m.typ==='doppel'?4:0);
  const crownTips=Math.max(m.crown[0],m.crown[1])+1;
  const krone=sp===2?10:crownTips>=5?clamp(Math.round(7+m.q*3),7,10):crownTips===4?clamp(Math.round(5+m.q*3),5,8):crownTips===3?clamp(Math.round(3+m.q*2),3,5):0;
  const eis=(m.eis[0]>0)+(m.eis[1]>0),tips=clamp(Math.round(m.q*2+.2),0,2),perl=clamp(Math.round(m.perl*2),0,2);
  const rat=m.A/ø(m.L);const ausl=rat<.6?0:rat<.7?1:rat<.8?2:3;const abzug=sp===1?-5:0;
  const rows=[['Stangenlänge Ø',r1(ø(m.L))+' cm','× 0,5',ø(m.L)*.5],['Augsprossen Ø',r1(ø(m.aug))+' cm','× 0,25',ø(m.aug)*.25],
   ['Mittelsprossen Ø',r1(ø(m.mit))+' cm','× 0,25',ø(m.mit)*.25],['Rosenumfang L + R',r1(m.roseC[0])+' + '+r1(m.roseC[1])+' cm','× 1',m.roseC[0]+m.roseC[1]],
   ['Stangenumfang unten/oben Ø',r1(m.uU)+' / '+r1(m.oU)+' cm','× 1',m.uU+m.oU],['Enden',m.E[0]+' + '+m.E[1]+(ends>m.E[0]+m.E[1]?' (+'+(ends-m.E[0]-m.E[1])+' abnorm)':''),'× 1',ends],
   ['Geweihgewicht',r2(m.kg)+' kg','× 2',m.kg*2],['Krone · Auslage',krone+' · '+ausl,'0–10 · 0–3',krone+ausl],['Farbe · Perlung · Spitzen · Eissprossen',m.col+' · '+perl+' · '+tips+' · '+eis,'je 0–2',m.col+perl+tips+eis]];
  if(abzug)rows.push(['Abzug abnorm','','',abzug]);
  return {pts:rows.reduce((a,r)=>a+r[3],0),rows,ends,size:ø(m.L)};
}
function measureKeiler(i,R,sp){
  const q=sp?lerp(.55,.95,R()):clamp((i+R())/8,0,1),m={q,typ:'normal'};
  const LR=[[12,15],[14,16.5],[15.5,18.5],[17.5,20],[19,21.5],[20.5,23],[22.5,24.5],[24,27]][sp?6:i];
  const L0=lerp(LR[0],LR[1],R());m.L=[L0*(1+(R()-.5)*.05),L0*(1+(R()-.5)*.05)];
  const B0=lerp(1.6,3.05,q)*(.95+.1*R());m.B=[B0*(.97+.06*R()),B0*(.97+.06*R())];
  const H0=lerp(4.6,8.6,q)*(.94+.12*R());m.HU=[H0*(.97+.06*R()),H0*(.97+.06*R())];m.HL=lerp(5,10,q)*(.9+.2*R());
  m.theta=lerp(2.55,2.85,R());m.drift=.25;m.exitF=.56;m.col=clamp(Math.round(q*2+(R()-.5)),0,2);m.wear=clamp(Math.round(q*2+(R()-.3)),0,2);
  if(sp===1){m.typ='saebel';m.L=m.L.map(()=>lerp(28,33,R()));m.B=m.B.map(()=>lerp(2.25,2.7,R()));m.theta=lerp(1.5,1.8,R());m.exitF=.5}
  if(sp===2){m.typ='ring';m.L=m.L.map(()=>lerp(30,38,R()));m.B=m.B.map(()=>lerp(1.9,2.4,R()));m.theta=lerp(5.4,6.0,R());m.drift=1.0;m.exitF=.38;m.HL=lerp(3,6,R())}
  return m;
}
function cicKeiler(m,sp){
  const beauty=m.col+m.wear;
  const rows=[['Gewehrlänge L + R',r1(m.L[0])+' + '+r1(m.L[1])+' cm','× 1',m.L[0]+m.L[1]],['Gewehrbreite L + R',r2(m.B[0])+' + '+r2(m.B[1])+' cm','× 10',(m.B[0]+m.B[1])*10],
   ['Haderer-Umfang L + R',r1(m.HU[0])+' + '+r1(m.HU[1])+' cm','× 1',m.HU[0]+m.HU[1]],['Farbe · Schliff',m.col+' · '+m.wear,'je 0–2',beauty]];
  return {pts:rows.reduce((a,r)=>a+r[3],0),rows,ends:0,size:(m.L[0]+m.L[1])/2};
}
const MEAS={rehbock:[measureReh,cicReh],hirsch:[measureHirsch,cicHirsch],keiler:[measureKeiler,cicKeiler]};
const TYP_NAME={kronenzehner:'Kronenzehner',eiszehner:'Eissprossenzehner',drei:'Dreistangen',widder:'Widder',korken:'Korkenzieher',peruecke:'Perücke',krumm:'Krummstange',becher:'Becherkrone',doppel:'Doppelkrone',saebel:'Säbel',ring:'Ring'};

// Trophäe eines Stücks erzeugen: tier = Stufe (0–9), seed = Zufall des Stücks
function make(kk,tier,seed,info){
  const K=KINDS[kk];if(!K)return null;seed=(seed>>>0)||Math.floor(Math.random()*4294967295);const R=rng(seed),t=K.tiers[tier],sp=t.sp||0;
  const m=MEAS[kk][0](tier,R,sp),c=MEAS[kk][1](m,sp),pts=Math.round(c.pts*100)/100,medal=medalOf(kk,pts,sp);
  return Object.assign({kk,kind:K.name,what:K.what,tier,name:t.n,sp,typ:m.typ,typName:TYP_NAME[m.typ]||'',seed,m,rows:c.rows,ends:c.ends,pts,medal,medalName:MEDAL[medal].n,medalCol:MEDAL[medal].c,medalIcon:MEDAL[medal].i,price:K.price},info||{});
}
function roll(kk,age,kgFrac,seed){
  if(!KINDS[kk])return null;seed=(seed>>>0)||Math.floor(Math.random()*4294967295);const R=rng(seed^0x5bd1e995);
  return make(kk,pickTier(kk,age,kgFrac,R),seed,{age});
}

// ---------- Geometrie ----------
// Röhre entlang einer Kurve: radF(t) Radius, bump(p,t,dir) Faktor, col(t,cmBisSpitze,bumpH) Farbe [r,g,b]
function tube(pts,radF,o){
  o=o||{};const closed=!!o.closed,curve=new THREE.CatmullRomCurve3(pts,closed,'centripetal'),L=curve.getLength();
  const N=Math.max(4,Math.min(o.maxSeg||160,Math.round(L/(o.step||1.1)))),RS=o.rs||10,R1=RS+1,fr=curve.computeFrenetFrames(N,closed);
  const pos=[],col=[],uv=[],idx=[],p=V3(0,0,0),d=V3(0,0,0),vs=o.vScale||7;let vol=0,prevA=0;
  const rows=N+1;
  for(let i=0;i<rows;i++){const t=i/N;curve.getPointAt(closed?t%1:Math.min(t,1),p);const r=radF(t),n=fr.normals[i%fr.normals.length],b=fr.binormals[i%fr.binormals.length];let area=0;
    for(let j=0;j<=RS;j++){const a=(j%RS)/RS*Math.PI*2;d.copy(n).multiplyScalar(Math.cos(a)).addScaledVector(b,Math.sin(a));const k=o.bump?o.bump(p,t,d):1,rr=r*k;
      pos.push(p.x+d.x*rr,p.y+d.y*rr,p.z+d.z*rr);const c=o.col?o.col(t,(1-t)*L,k-1,d):[.5,.4,.3];col.push(c[0],c[1],c[2]);uv.push(j/RS*(o.uRep||1),t*L/vs+(o.vOff||0));if(j<RS)area+=rr*rr}
    area=Math.PI*area/RS;if(i>0)vol+=(area+prevA)/2*(L/N);prevA=area}
  for(let i=0;i<N;i++)for(let j=0;j<RS;j++){const a=i*R1+j,b=a+1,c=a+R1,e=c+1;idx.push(a,c,b,b,c,e)}
  let tipI=-1;
  if(!closed){
    const tp=curve.getPointAt(1),tg=curve.getTangentAt(1),rEnd=radF(1);tipI=pos.length/3;tp.addScaledVector(tg,Math.max(.15,rEnd*(o.tipLen||1.4)));
    pos.push(tp.x,tp.y,tp.z);const ct=o.col?o.col(1,0,0,tg):[.5,.4,.3];col.push(ct[0],ct[1],ct[2]);uv.push(.5,L/vs+.2);for(let j=0;j<RS;j++)idx.push(N*R1+j,tipI,N*R1+j+1);
    if(o.cap!==false){const bp=curve.getPointAt(0),bi=pos.length/3;pos.push(bp.x,bp.y,bp.z);const cb=o.col?o.col(0,L,0,tg):[.5,.4,.3];col.push(cb[0],cb[1],cb[2]);uv.push(.5,0);for(let j=0;j<RS;j++)idx.push(j+1,bi,j)}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  // Naht glätten (erster und letzter Punkt jedes Rings sind gleich)
  const nr=g.attributes.normal;for(let i=0;i<rows;i++){const a=i*R1,b=a+RS;const x=nr.getX(a)+nr.getX(b),y=nr.getY(a)+nr.getY(b),z=nr.getZ(a)+nr.getZ(b),l=Math.hypot(x,y,z)||1;nr.setXYZ(a,x/l,y/l,z/l);nr.setXYZ(b,x/l,y/l,z/l)}
  if(closed){for(let j=0;j<=RS;j++){const a=j,b=N*R1+j;const x=nr.getX(a)+nr.getX(b),y=nr.getY(a)+nr.getY(b),z=nr.getZ(a)+nr.getZ(b),l=Math.hypot(x,y,z)||1;nr.setXYZ(a,x/l,y/l,z/l);nr.setXYZ(b,x/l,y/l,z/l)}}
  g.userData={vol,L,curve};return g;
}
function blob(c,rx,ry,rz,seed,amp,colF,seg){
  const g=new THREE.SphereGeometry(1,seg||16,Math.round((seg||16)*.7)),p=g.attributes.position,col=[],v=V3(0,0,0);
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=amp?1+amp*(noise3(v.x*2.2+seed,v.y*2.2,v.z*2.2,seed|0)-.5):1;const w=V3(v.x*rx*n,v.y*ry*n,v.z*rz*n);p.setXYZ(i,c.x+w.x,c.y+w.y,c.z+w.z);const cc=colF?colF(v,n-1):[.9,.88,.82];col.push(cc[0],cc[1],cc[2])}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g;
}
function merge(list){list=list.filter(Boolean);if(!list.length)return null;let nv=0,ni=0;for(const g of list){if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);nv+=g.attributes.position.count;ni+=g.index.count}
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),C=new Float32Array(nv*3),U=new Float32Array(nv*2),I=new Uint32Array(ni);let ov=0,oi=0,vol=0;
  for(const g of list){const n=g.attributes.position.count;P.set(g.attributes.position.array,ov*3);N.set(g.attributes.normal.array,ov*3);
    if(g.attributes.color)C.set(g.attributes.color.array,ov*3);else C.fill(.8,ov*3,(ov+n)*3);if(g.attributes.uv)U.set(g.attributes.uv.array,ov*2);const ix=g.index.array;for(let k=0;k<ix.length;k++)I[oi+k]=ix[k]+ov;ov+=n;oi+=ix.length;vol+=(g.userData&&g.userData.vol)||0;g.dispose()}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(new THREE.BufferAttribute(I,1));g.userData={vol};return g;
}
const hex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255],mixc=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const IVORY=hex(0xd9cdb0),BONE=hex(0xcfc6b2);
// Geweih-Farben: dunkel (Perlen/Rinnen), mittel, helle Enden
function antlerCol(dark,mid,tipCm,colPts){const D=hex(dark),M=hex(mid);return(t,cm,bh)=>{let c=mixc(M,D,clamp(bh*3.2+.25+colPts*.08,0,1));if(cm<tipCm)c=mixc(c,IVORY,sstep(tipCm,tipCm*.15,cm));return c}}
// Spross: von start in Richtung dir, biegt nach oben; Ansatz verdickt und in der Stange versenkt → weicher Übergang
function tine(start,dir,len,r0,o){o=o||{};const d=dir.clone().normalize(),up=(o.bendDir||UP).clone(),bend=o.bend==null?.45:o.bend,sink=o.sink==null?r0*.9:o.sink;
  const s0=start.clone().addScaledVector(d,-sink),p1=start.clone().addScaledVector(d,len*.3),p2=start.clone().addScaledVector(d,len*.62).addScaledVector(up,len*bend*.18),
    p3=start.clone().addScaledVector(d.clone().addScaledVector(up,bend).normalize(),len);
  const Lt=len+sink,fl=o.flare==null?.75:o.flare;
  return tube([s0,start.clone().addScaledVector(d,r0*.4),p1,p2,p3],t=>{const cm=t*Lt-sink;const base=lerp(r0,o.rt||.25,Math.pow(clamp(t,0,1),o.taper||.9));return base*(1+fl*Math.exp(-Math.max(0,cm)/(r0*1.3)))},
    {rs:o.rs||12,step:o.step||.8,bump:o.bump,col:o.col,cap:false,tipLen:1.8,vScale:o.vScale})}
// Kurve mit Länge L: Form in Einheiten, y/z werden so gestreckt, dass die Kurvenlänge L ergibt
function fitLen(base,shape,L){let k=L;for(let it=0;it<4;it++){const pts=shape.map(s=>V3(base.x+s[0],base.y+s[1]*k,base.z+s[2]*k));const len=new THREE.CatmullRomCurve3(pts,false,'centripetal').getLength();k*=L/Math.max(1e-3,len)}
  return shape.map(s=>V3(base.x+s[0],base.y+s[1]*k,base.z+s[2]*k))}


// Oberfläche für Geweih/Gehörn: Längsrillen (Rinnen) und feine Perlung als Farb- und Normalen-Karte, einmal im Code gemalt
let TEX=null;
function antlerTex(){if(TEX)return TEX;const W=128,H=512,hgt=new Float32Array(W*H),R=rng(77);
  const n2=(x,y,s)=>noise3(x,y,0,s);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=x/W,v=y/H;
    // Rinnen: wellige Längslinien, kachelbar in x (u) und y (v)
    let h=0;for(let k=0;k<3;k++){const f=[9,17,31][k],a=[.5,.3,.2][k];const wob=n2(Math.cos(v*Math.PI*2)*2+k*5,Math.sin(v*Math.PI*2)*2,11+k)*1.8;h+=a*Math.pow(Math.abs(Math.sin((u*f+wob)*Math.PI)),.6)}
    // Perlen: kleine Knoten
    const pr=n2(Math.cos(u*Math.PI*2)*6+Math.sin(v*Math.PI*8)*.5,Math.sin(u*Math.PI*2)*6+v*64,3);h+=Math.max(0,pr-.62)*2.2;
    h+=(n2(u*40,v*160,9)-.5)*.25;hgt[y*W+x]=h}
  let mn=1e9,mx=-1e9;for(const h of hgt){mn=Math.min(mn,h);mx=Math.max(mx,h)}
  const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};const cc=mk(),cn=mk(),xc=cc.getContext('2d'),xn=cn.getContext('2d'),ic=xc.createImageData(W,H),inn=xn.createImageData(W,H);
  const Hh=(x,y)=>(hgt[((y+H)%H)*W+((x+W)%W)]-mn)/(mx-mn);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,h=Hh(x,y),l=Math.round(150+105*h);ic.data[i]=l;ic.data[i+1]=Math.round(l*.97);ic.data[i+2]=Math.round(l*.92);ic.data[i+3]=255;
    const dx=(Hh(x+1,y)-Hh(x-1,y))*3.2,dy=(Hh(x,y+1)-Hh(x,y-1))*3.2,l2=Math.hypot(dx,dy,1);inn.data[i]=Math.round((-dx/l2*.5+.5)*255);inn.data[i+1]=Math.round((-dy/l2*.5+.5)*255);inn.data[i+2]=Math.round(1/l2*255);inn.data[i+3]=255}
  xc.putImageData(ic,0,0);xn.putImageData(inn,0,0);
  const t1=new THREE.CanvasTexture(cc),t2=new THREE.CanvasTexture(cn);for(const t of [t1,t2]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4}
  return TEX={map:t1,nrm:t2};
}

// ----- Rehgehörn -----
function buildReh(T,mount){
  const m=T.m,R=rng(T.seed^0x2c1b3c6d),parts=[],perl=m.perl,ns=T.seed&1023;
  const col=antlerCol(m.col>=3?0x2b1d13:0x3f2b1c,m.col>=3?0x5a4029:0x7a5a3c,1.6,m.col);
  const bump=(w0,w1)=>(p,t,d)=>{const w=1-sstep(w0,w1,t);if(w<=0||perl<=0)return 1;const n=noise3(p.x*2.6,p.y*2.6,p.z*2.6,ns)-.45;return 1+perl*.95*Math.max(-.2,n)*w*(1+.7*Math.max(0,-d.z))};
  if(m.typ==='peruecke'){
    const W=m.wig;for(let k=0;k<W.n;k++){const a=R()*Math.PI*2,rr=Math.sqrt(R())*W.w*.42,h=(1-rr/(W.w*.5))*W.h*R()*.8;
      parts.push(blob(V3(Math.cos(a)*rr,h*.6+.8,Math.sin(a)*rr*.8-.5),lerp(1.4,3.2,R()),lerp(1.2,2.6,R()),lerp(1.4,3,R()),ns+k*7,.7,(v,n)=>mixc(hex(0x3e2e22),hex(0x6a5340),clamp(.5+n*2+v.y*.2,0,1)),12))}
    for(let s=-1;s<=1;s+=2)parts.push(tube([V3(s*m.bh,1,0),V3(s*(m.bh+1),W.h*.6,-.5),V3(s*(m.bh+1.6),W.h*.95,.3)],t=>lerp(m.r0*1.2,.4,t),{bump:bump(.0,.9),col:(t,cm,bh)=>mixc(hex(0x4a3828),hex(0x806650),clamp(.5+bh*2,0,1)),rs:9}));
  }else for(let si=0;si<2;si++){const s=si?1:-1,L=m.L[si],b=V3(s*m.bh,0,0),sx=m.spread*.5;
    if(T.tier===0&&!T.sp){parts.push(tube([b,V3(s*(m.bh+.2),L*.5,0),V3(s*(m.bh+.3),L,.1)],t=>lerp(m.r0,m.r0*.55,t),{rs:9,col,tipLen:.9}));
      parts.push(tube(ring(b,m.roseR,0.25,10),()=>m.roseT,{closed:true,rs:6,step:.5,col}));continue}
    let pts;
    if(m.typ==='widder')pts=[b,V3(s*(m.bh+1),L*.3,-L*.12),V3(s*(m.bh+2.4),L*.45,-L*.38),V3(s*(m.bh+3.6),L*.28,-L*.55),V3(s*(m.bh+4.4),L*.02,-L*.46)];
    else if(m.typ==='korken'){pts=[];for(let k=0;k<=8;k++){const t=k/8,a=t*Math.PI*3.2;pts.push(V3(s*(m.bh+(sx-m.bh)*t+Math.cos(a)*1.4*t),L*.92*t,Math.sin(a)*1.4*t-L*.05*t))}}
    else pts=fitLen(b,[[0,0,0],[s*(sx-m.bh)*.22,.33,-.06],[s*(sx-m.bh)*.68,.66,-.085],[s*(sx-m.bh),.97,.02]],L);
    const rAt=t=>lerp(m.r0,m.rt,Math.pow(t,1.5)),stg=tube(pts,rAt,{rs:12,bump:bump(.55,.88),col,step:.5});parts.push(stg);
    const C=stg.userData.curve;
    if(m.vs[si]>0){const t=m.vh;parts.push(tine(C.getPointAt(t),V3(s*.12,.5,.86),m.vs[si],rAt(t)*.82,{bend:.55,col,bump:bump(.2,.6),rt:.2}))}
    if(m.hs[si]>0){const t=m.hh;parts.push(tine(C.getPointAt(t),V3(s*.08,.62,-.78),m.hs[si],rAt(t)*.8,{bend:.5,col,bump:bump(.2,.6),rt:.2}))}
    parts.push(tube(ring(b,m.roseR,.2,12),()=>m.roseT,{closed:true,rs:7,step:.45,col,bump:(p,t,d)=>1+.9*perl*Math.max(0,noise3(p.x*3,p.y*3,p.z*3,ns+5)-.35)}));
  }
  if(m.typ==='drei'){const L=m.L[0]*.6,b=V3(0,.2,-1.2);parts.push(tube([b,V3(.3,L*.5,-1.8),V3(.1,L,-1)],t=>lerp(m.r0*.8,.25,t),{rs:9,col,bump:bump(.4,.8)}));parts.push(tube(ring(b,m.roseR*.8,.2,10),()=>m.roseT*.8,{closed:true,rs:6,step:.5,col}))}
  return {geo:merge(parts),skull:mount==='brett'?skullDeer(m.bh,.6,m.roseR):null,size:Math.max(m.L[0],m.L[1])+(m.typ==='peruecke'?m.wig.h:0)};
}
function ring(c,r,y,n){const pts=[];for(let k=0;k<n;k++){const a=k/n*Math.PI*2;pts.push(V3(c.x+Math.cos(a)*r,c.y+y,c.z+Math.sin(a)*r))}return pts}

// ----- Rothirschgeweih (nach Schaubild und Scan: Rose, Aug-, Eis-, Mittelspross, Gabel/Krone) -----
function buildHirsch(T,mount){
  const m=T.m,R=rng(T.seed^0x7f4a7c15),parts=[],perl=m.perl,ns=T.seed&1023;
  // Farben wie beim präparierten Geweih: dunkelbraun, Rinnen heller, Enden elfenbein
  const D=hex(m.col>=2?0x3a291c:0x473425),M=hex(m.col>=2?0x7a5c42:0x8a6c50),tipCm=lerp(3,7,m.q);
  const col=(t,cm,bh)=>{let c=mixc(M,D,clamp(.35+bh*2.5+m.col*.08,0,1));if(cm<tipCm)c=mixc(c,IVORY,Math.pow(sstep(tipCm,tipCm*.1,cm),.8));return c};
  const bump=(w0,w1)=>(p,t,d)=>{const w=1-sstep(w0,w1,t);if(w<=0)return 1;const n=noise3(p.x*1.1,p.y*1.1,p.z*1.1,ns)-.45;return 1+perl*.16*Math.max(-.25,n)*w};
  const rB=m.uU/(2*Math.PI),rU=m.oU/(2*Math.PI),weak=T.tier<=1&&!T.sp;
  for(let si=0;si<2;si++){const s=si?1:-1,L=m.L[si],b=V3(s*m.bh,0,0),ax=Math.max(1,m.A*.5-m.bh)*(.95+.1*R());
    // Stangenform (Seite: zuerst leicht nach hinten, oben wieder nach vorn; vorne: Lyra nach außen, oben leicht nach innen)
    let shape;
    if(weak)shape=[[0,0,0],[s*ax*.18,.3,-.2],[s*ax*.6,.64,-.36],[s*ax*.92,1,-.3]];
    else if(m.typ==='widder')shape=[[0,0,0],[s*ax*.25,.22,-.2],[s*ax*.7,.32,-.45],[s*ax*1.05,.12,-.58],[s*ax*1.12,-.14,-.42],[s*ax*.92,-.22,-.2]];
    else if(m.typ==='krumm'&&si===0)shape=[[0,0,0],[s*ax*.1,.2,-.12],[s*ax*.42,.4,-.22],[s*ax*.95,.36,-.24],[s*ax*1.35,.16,-.1],[s*ax*1.5,0,.06]];
    else shape=[[0,0,0],[s*ax*.1,.15,-.2],[s*ax*.38,.36,-.4],[s*ax*.72,.57,-.46],[s*ax*.95,.77,-.38],[s*ax*.97,.9,-.26],[s*ax*.86,1,-.12]];
    const pts=fitLen(b,shape,L);
    const rad=t=>{const r=t<.5?lerp(rB,rU,t/.5):lerp(rU,Math.max(1.1,rU*.72),Math.pow((t-.5)/.5,1.4));return r*(1+.18*Math.exp(-t*L/4))};
    const beam=tube(pts,rad,{rs:18,step:.7,maxSeg:200,bump:bump(.4,.8),col,cap:false,tipLen:weak?2.2:1.6});parts.push(beam);const C=beam.userData.curve,P=t=>C.getPointAt(t);
    const side=(x,y,z)=>V3(s*x,y,z),tc=(t,len,r,dir,bend,o)=>parts.push(tine(P(t),dir,len,r,Object.assign({bend,col,rt:.55,rs:13,bump:bump(.15,.55)},o||{})));
    // Augspross: dicht über der Rose, weit nach vorn, Spitze nach oben
    if(m.aug[si]>0)tc(.035,m.aug[si],rB*.78,side(.22,.08,1),.62,{taper:.8});
    // Eisspross: direkt darüber, kürzer
    if(m.eis[si]>0)tc(.1,m.eis[si],rB*.66,side(.28,.2,.95),.55);
    // Mittelspross: etwa auf 40 %, nach vorn und außen
    if(m.mit[si]>0)tc(.4,m.mit[si],rad(.4)*.75,side(.38,.18,.9),.55);
    // Gabel oder Krone am Ende
    const c=m.crown[si];
    if(c===1)tc(.83,L*.16*(.85+.3*R()),rad(.83)*.85,side(.12,.62,.78),.3);
    else if(c>=2){const dirs=[side(.05,.62,.8),side(.15,.7,-.7),side(.6,.75,.1),side(-.25,.85,.45),side(.45,.8,-.4),side(0,.95,.05)];
      for(let k=0;k<c;k++){const t=lerp(.8,.93,c>1?k/(c-1):0);tc(t,lerp(11,26,m.q)*(.8+.4*R())*(k===0?1.1:1),Math.max(1.2,rad(t)*.92),dirs[k%dirs.length],.32)}}
    if(m.typ==='becher'){const n=6+Math.floor(R()*3),t0=.86;for(let k=0;k<n;k++){const a=k/n*Math.PI*2;tc(t0,lerp(13,22,R()),rad(t0)*.7,V3(Math.cos(a)*.6,.8,Math.sin(a)*.6),.4)}}
    if(m.typ==='doppel'){for(let k=0;k<3;k++){const t=.6+.05*k;tc(t,lerp(10,18,R()),rad(t)*.7,[side(0,.6,.8),side(.6,.6,.3),side(0,.6,-.8)][k],.4)}}
    for(let k=0;k<Math.ceil((m.xE||0)/2);k++){const t=lerp(.15,.9,R());tc(t,lerp(5,12,R()),rad(t)*.55,V3((R()-.5)*1.4,R()-.3,(R()-.5)*1.4),.2+R()*.5)}
    // Rose: dicker, gekörnter Ring (Perlen)
    const rr=m.roseC[si]/(2*Math.PI);
    if(!weak||m.roseC[si]>13)parts.push(tube(ring(V3(b.x,b.y+.35,b.z),Math.max(rB*1.05,rr-.7),0,24),()=>.75+.55*m.q,{closed:true,rs:10,step:.35,col:(t,cm,bh)=>mixc(M,D,clamp(.5+bh*1.5,0,1)),
      bump:(p)=>1+.9*Math.max(0,noise3(p.x*2.2,p.y*2.2,p.z*2.2,ns+9)-.38)}));
  }
  return {geo:merge(parts),skull:mount==='brett'?skullLoft(m.bh,1,R):null,size:Math.max(m.L[0],m.L[1])};
}
// Oberschädel (abgekocht) für das Brett: Querschnitte von hinten bis zur Nase, Augenhöhlen/Nase dunkel, Rosenstöcke. k = Größe (Hirsch 1, Reh ~.45)
function skullLoft(bh,k,R,kurz,rr){
  let prof=[[-7,.55,2.2],[-4,.8,3.3],[0,.9,3.8],[5,1,3.9],[9,1.08,3.4],[13,.86,2.6],[18,.66,2.1],[24,.52,1.8],[30,.42,1.5],[35,.33,1.2],[39,.22,.8]];
  if(kurz)prof=[[-7,.5,1.6],[-5,.78,3],[-2,.9,3.7],[2,.97,3.9],[6,1,3.6],[9,.96,2.8],[10.5,.8,1.4],[11,.5,.3]];
  const NS=prof.length,RS=20,pos=[],col=[],idx=[],W=bh*1.25;
  const B1=hex(0x9a907b),B2=hex(0xc9c1ae),DK=hex(0x3a3128);
  for(let i=0;i<NS;i++){const [z,w,h]=prof[i];const y0=-1.8-z*.05;
    for(let j=0;j<=RS;j++){const a=j/RS*Math.PI;const x=-Math.cos(a)*w*W,y=y0-(1-Math.sin(a))*0+Math.sin(a)*h*.55-h*.75;
      const P=V3(x*k,(y)*k,z*k);pos.push(P.x,P.y,P.z);
      let c=mixc(B1,B2,clamp(.4+noise3(x*.4,y*.4,z*.4,5)*.8,0,1));
      const eye=Math.hypot(Math.abs(x)-w*W*.82,z-9.5)/2.4,nose=Math.hypot(x*1.6,z-37)/2.6,fis=Math.hypot(Math.abs(x)-w*W*.55,z-20)/1.4;
      c=mixc(c,DK,Math.max(sstep(1,.45,eye),sstep(1,.4,nose),sstep(1,.5,fis)*.8));col.push(c[0],c[1],c[2])}}
  for(let i=0;i<NS-1;i++)for(let j=0;j<RS;j++){const a=i*(RS+1)+j,b=a+1,c=a+RS+1,e=c+1;idx.push(a,b,c,b,e,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
  const parts=[g];for(let s=-1;s<=1;s+=2)parts.push(tube([V3(s*bh*.86*k*0+s*bh*.85,-2.6*k,-.6*k),V3(s*bh*.95,-1.2*k,-.2*k),V3(s*bh,rr?.12:-.05,0)],t=>Math.max(lerp(1.9,1.5,t)*k,(rr||0)*.95*sstep(.35,1,t)),{rs:14,cap:false,tipLen:.1,col:t=>mixc(mixc(B1,B2,.6),hex(0x6a4c33),rr?sstep(.7,.95,t):0)}));
  return merge(parts)}
function skullDeer(bh,k,rr){return skullLoft(bh,k/1.55,undefined,undefined,rr)}
// ----- Keilergewaff -----
// Bogen in der Ebene (a,b) mit seitlicher Drift: p(θ) = Rc·(sin θ, 1 − cos θ, drift·θ/Θ·… )
function tuskPts(Lt,Th,drift,n,f0,f1){const Rc=Lt/Th,pts=[];for(let k=0;k<=n;k++){const th=Th*lerp(f0,f1,k/n);pts.push(V3(Rc*Math.sin(th),Rc*(1-Math.cos(th)),drift*th))}return {pts,Rc}}
function tuskFrame(Lt,Th,drift,f){const Rc=Lt/Th,th=Th*f;const P=V3(Rc*Math.sin(th),Rc*(1-Math.cos(th)),drift*th),T=V3(Math.cos(th),Math.sin(th),drift/Rc).normalize(),N=V3(-Math.sin(th),Math.cos(th),0);N.addScaledVector(T,-N.dot(T)).normalize();return {P,T,N,B:T.clone().cross(N)}}
function placeTusk(geoPts,Lt,Th,drift,f,at,d0,n0){
  const F=tuskFrame(Lt,Th,drift,f),d=d0.clone().normalize(),n=n0.clone().addScaledVector(d,-n0.dot(d)).normalize(),bb=d.clone().cross(n);
  const M=new THREE.Matrix3().set(d.x,n.x,bb.x,d.y,n.y,bb.y,d.z,n.z,bb.z),Mi=new THREE.Matrix3().set(F.T.x,F.T.y,F.T.z,F.N.x,F.N.y,F.N.z,F.B.x,F.B.y,F.B.z);
  const R=new THREE.Matrix3().multiplyMatrices(M,Mi);return geoPts.map(p=>p.clone().sub(F.P).applyMatrix3(R).add(at))}
function buildKeiler(T,mount){
  const m=T.m,parts=[],ns=T.seed&1023;
  const IV=hex(m.col>=2?0xd8ccb2:0xcfc0a0),ROOT=hex(0xa38a5c),WEAR=hex(0xf0ebe0);
  for(let si=0;si<2;si++){const s=si?1:-1,Lt=m.L[si],B=m.B[si],Th=m.theta,ef=m.exitF;
    const colG=(f0)=>(t,cm,bh,d)=>{const f=lerp(f0,1,t);let c=f<ef?mixc(ROOT,IV,sstep(ef-.25,ef,f)):IV;if(f>.86&&d&&d.z*s>-.2)c=mixc(c,WEAR,.8);return c};
    const radG=(f0)=>t=>{const f=lerp(f0,1,t);return B*.5*(.72+.28*sstep(0,.3,f))*(1-.82*sstep(ef+.05,1,f))};
    const flat=(p,t,d)=>1-.22*Math.abs(d.y);
    // Haderer
    const Lh=m.HL+(mount==='kopf'?0:m.HL*.9),Thh=1.5,rh=m.HU[si]/(2*Math.PI),hf=mount==='kopf'?0:.47;
    const colH=(f0)=>(t,cm)=>{const f=lerp(f0,1,t);let c=f<.47?mixc(ROOT,IV,sstep(.3,.47,f)):IV;if(cm<1.6)c=mixc(c,WEAR,.85);return c};
    const radH=(f0)=>t=>{const f=lerp(f0,1,t);return rh*(1-.75*sstep(.55,1,f))};
    if(mount==='kopf'){
      const f0=ef,tp=tuskPts(Lt,Th,m.drift*s,24,f0,1).pts;
      const pts=placeTusk(tp,Lt,Th,m.drift*s,f0,V3(s*3.7,.4,.6),m.typ==='ring'?V3(s*.95,.3,.1):V3(s*.8,.55,.25),m.typ==='ring'?V3(s*-.1,.9,-.4):V3(s*-.15,.45,-.88));
      parts.push(tube(pts,radG(f0),{rs:9,step:.5,col:colG(f0),bump:flat,cap:true,tipLen:.8}));
      const hp=tuskPts(m.HL*1.9,Thh,.2*s,12,.47,1).pts;
      const ph=placeTusk(hp,m.HL*1.9,Thh,.2*s,.47,V3(s*3.9,.5,-1.0),V3(s*.8,.35,.5),V3(s*-.2,.85,-.4));
      parts.push(tube(ph,radH(.47),{rs:8,step:.5,col:colH(.47),cap:true,tipLen:.6}));
    }else{
      // auf dem Brett: Gewehre als Bogen nach außen und oben, Haderer darunter
      const tp=tuskPts(Lt,Th,m.drift,30,0,1).pts.map(p=>V3(s*(1.4+p.y),p.x-6,1.6+p.z));
      parts.push(tube(tp,radG(0),{rs:9,step:.5,col:colG(0),bump:flat,tipLen:.8}));
      const hp=tuskPts(m.HL*1.9,Thh,.2,14,0,1).pts.map(p=>V3(s*(1.1+p.y*.9),-7-p.x*.8,1.4));
      parts.push(tube(hp,radH(0),{rs:8,step:.5,col:colH(0),tipLen:.6}));
    }
  }
  return {geo:merge(parts),skull:null,size:m.L[0]*.6};
}
const BUILD={rehbock:buildReh,hirsch:buildHirsch,keiler:buildKeiler};

// Materialien (gemeinsam für alle Trophäen)
let MAT=null;function mats(){if(!MAT){const tx=typeof document!=='undefined'?antlerTex():null;MAT={ant:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0,map:tx&&tx.map,normalMap:tx&&tx.nrm,normalScale:new THREE.Vector2(.9,.9)}),bone:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0,side:THREE.DoubleSide}),
  wood:new THREE.MeshStandardMaterial({color:0x4a2e1a,roughness:.55,metalness:.05}),woodE:new THREE.MeshStandardMaterial({color:0x2c1a0e,roughness:.6,metalness:.05}),plate:new THREE.MeshStandardMaterial({color:0xcfb67a,roughness:.35,metalness:.7})}}return MAT}
// Brett (Schild) hinter der Trophäe
function shield(kk,size){const M=mats(),g=new THREE.Group();let sh;
  if(kk==='keiler'){sh=new THREE.Shape();sh.absellipse(0,0,size*.95,size*1.15,0,Math.PI*2,false,0)}
  else{const w=kk==='hirsch'?22:8.5,h=kk==='hirsch'?33:13;sh=new THREE.Shape();sh.moveTo(0,-h);sh.quadraticCurveTo(w*1.05,-h*.75,w,h*.15);sh.quadraticCurveTo(w*.95,h*.75,w*.45,h);sh.quadraticCurveTo(0,h*.82,-w*.45,h);sh.quadraticCurveTo(-w*.95,h*.75,-w,h*.15);sh.quadraticCurveTo(-w*1.05,-h*.75,0,-h)}
  const depth=kk==='hirsch'?3:1.6,geo=new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelThickness:depth*.35,bevelSize:depth*.35,bevelSegments:2,curveSegments:24});
  const m=new THREE.Mesh(geo,[M.wood,M.woodE]);g.add(m);return {g,depth}}
// Trophäe als 3D-Gruppe. mount: 'brett' (präpariert mit Schild) | 'kopf' (nur Geweih/Gehörn/Gewaff fürs Stück)
function build(T,mount){
  mount=mount||'brett';const M=mats(),out=new THREE.Group(),B=BUILD[T.kk](T,mount);
  const ant=new THREE.Mesh(B.geo,M.ant);ant.castShadow=true;ant.name='trophaee';const inner=new THREE.Group();inner.add(ant);
  if(B.skull){const sk=new THREE.Mesh(B.skull,M.bone);sk.castShadow=true;inner.add(sk)}
  if(mount==='brett'){
    const S=shield(T.kk,T.kk==='keiler'?15.5:0);
    if(T.kk==='keiler'){S.g.position.set(0,0,-S.depth*1.4);inner.position.set(0,0,0)}
    else if(T.kk==='hirsch'){inner.rotation.x=.95;inner.position.set(0,14,S.depth*1.35+6);S.g.position.set(0,-8,0)}
    else{const k=.6;inner.rotation.x=.32;inner.position.set(0,2*k,S.depth*1.35+7.5*k);S.g.position.set(0,-6*k,0)}
    out.add(S.g);
    const pl=new THREE.Mesh(new THREE.BoxGeometry(T.kk==='hirsch'?9:T.kk==='keiler'?6:4,T.kk==='hirsch'?2.2:1.1,.25),M.plate);
    pl.position.set(0,T.kk==='hirsch'?-37:T.kk==='keiler'?-15:-11,(T.kk==='hirsch'?3:1.6)*.4+.2);out.add(pl);
  }
  out.add(inner);out.userData={size:B.size,tris:ant.geometry.index.count/3};return out;
}
// Ort am Kopfknochen der Modelle (Kopf-Raum der GLB-Modelle): Position, Maßstab cm → Einheiten
const MOUNT={rehbock:{at:[0,9,-10],unit:s=>1/s},hirsch:{at:[0,9,-10],unit:s=>1/s},keiler:{at:[0,32.5,10.5],unit:s=>1/(1.2*s)}};
function mountOnHead(T,headBone,s){const g=build(T,'kopf'),w=new THREE.Group(),M=MOUNT[T.kk];
  w.position.fromArray(M.at);w.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(1,0,0),V3(0,0,-1),V3(0,1,0)));w.scale.setScalar(M.unit(s));w.add(g);
  g.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.raycast=()=>{}}});headBone.add(w);return w}

return {KINDS,MEDAL,AGES,SP_P,pickTier,make,roll,build,mountOnHead,medalOf,MOUNT,rng,skullLoft,shield,mats};
})();
