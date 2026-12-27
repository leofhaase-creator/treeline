'use strict';
// ===================== Geländelaster: Modell (ganz aus Formen im Code, kein Fremdmodell, keine Marke) =====================
// LASTER.modell() → {g, nah, fern, mittel, uni, teile, raeder, achsen, federn, kran, stuetzen, wischer, zeiger, lenk, …}
// Alles Feste ist EINE Fläche mit Knochen (ein Zeichenaufruf), alles Glas eine zweite. Die Knochen heißen und bewegen sich wie die Teile aus Runde 1.
// Vorne = −z, Boden y = 0, links (Fahrer) = −x.
(()=>{
const W=LASTER.W,F=LASTER.form,V=F.V,PI=Math.PI,{kb,rkb,zyl,stab,kegel,kugel,ring,rohr,dreh,platte,rund,versatz,haut,tafel,YZ}=F,X=[0,0,PI/2],Z=[PI/2,0,0];
const MV=W.mass.vorn,MH=W.mass.hinten,RAD=W.mass.rad;
// ---------- Umrisse der Kabine von der Seite (z,y) ----------
const SEITE=[[-1.70,1.10],[-.50,1.10],[-.50,2.58],[-1.84,2.58],[-2.06,1.94],[-2.06,1.30],[-1.90,1.24]],
  TVL=[[-1.65,1.16],[-1.20,1.16],[-1.20,2.50],[-1.815,2.50],[-1.995,1.95],[-1.995,1.36],[-1.86,1.29]],THL=[[-1.13,1.16],[-.57,1.16],[-.57,2.50],[-1.13,2.50]],
  FVL=[[-1.27,1.965],[-1.27,2.43],[-1.775,2.43],[-1.925,1.965]],FHL=[[-1.065,1.965],[-.635,1.965],[-.635,2.43],[-1.065,2.43]];
const einwaerts=v=>{if(v.y>1.94)v.x*=1-(v.y-1.94)*.085};
const SCHR=new THREE.Matrix4().makeTranslation(0,1.94,-2.06).multiply(new THREE.Matrix4().makeRotationX(Math.atan2(.22,.64))),WF=[[-.90,.055],[.90,.055],[.90,.60],[-.90,.60]],RF=[[-.62,1.98],[.62,1.98],[.62,2.42],[-.62,2.42]];
LASTER.masse={SEITE,TVL,THL,FVL,FHL,einwaerts,SCHR,WF};

// ---------- Rad: Stollen, Schulter, Flanke, tiefe Stahlfelge ----------
function rad(S){const R=RAD,B=W.mass.reifen/2,m=new THREE.Matrix4().makeRotationZ(-PI/2),nah=!F.grob,add=(g,st,f,p,r,s,x)=>S.add(g,st,f,p,r,s,m,x);
  // Flanke mit umlaufenden Rillen, runde Schulter; außen = +x (Drehachse y → x)
  const fl=nah?[[.283,-B*.80],[.300,-B*.93],[.325,-B*.985],[.332,-B*.960],[.343,-B*.960],[.350,-B*1.0],[.404,-B*1.02],[.411,-B*.99],[.421,-B*.99],[.428,-B*1.01],[.470,-B*.955],[.498,-B*.82],[.507,-B*.55]]:[[.283,-B*.8],[.33,-B],[.43,-B],[.49,-B*.9],[.507,-B*.6]];
  const ein=nah?[[.507,B*.55],[.49,B*.9],[.41,B*1.01],[.33,B*.97],[.283,B*.8]]:fl.slice().reverse().map(p=>[p[0],-p[1]]);add(dreh([...ein.slice().reverse().map(p=>[p[0],-p[1]]),[.510,0],...(nah?fl.slice().reverse().map(p=>[p[0],-p[1]]):ein)],nah?36:20),'reifen');
  // Stollen: je Seite 18 geknickte Blöcke (Mitte schräg, Schulter gerade), unten breiter; versetzt
  const n=18,wick=(x,s,r)=>[x,Math.cos(s/R)*r,Math.sin(s/R)*r];
  const block=(P,r0,r1,ein)=>{const Q=[],I=[],E=[],k=P.length,c=P.reduce((q,p)=>[q[0]+p[0]/k,q[1]+p[1]/k],[0,0]),lage=(e,r,kr)=>P.map(p=>{const x=p[0]+(c[0]-p[0])*e,s=p[1]+(c[1]-p[1])*e,rr=r-Math.pow(Math.min(1.06,Math.abs(x)/B),4)*(kr?.030:r0>.49?.060:0);return wick(x,s,rr)});const U=lage(-.10,r0),M=lage(0,r1-.007,1),T=lage(.10,r1,1);
    const N=[],push=(p,n,e)=>{Q.push(...p);N.push(...n);E.push(e);return E.length-1},nor=(a,b,d)=>{const q=V(...b).sub(V(...a)).cross(V(...d).sub(V(...a))).normalize();return [q.x,q.y,q.z]};const oben=[0,Math.cos(c[1]/R),Math.sin(c[1]/R)];
    const o=T.map(p=>push(p,oben,0));for(let i=1;i<k-1;i++)I.push(o[0],o[i],o[i+1]);
    for(let i=0;i<k;i++){const j=(i+1)%k,nn=nor(U[i],U[j],M[j]),a=push(U[i],nn,0),b=push(U[j],nn,0),d=push(M[j],nn,1),e=push(M[i],nn,1),f=push(T[j],oben,1),g=push(T[i],oben,1);I.push(a,b,d,a,d,e,e,d,f,e,f,g)}
    // Drehsinn nach außen richten
    const p=i=>V(Q[i*3],Q[i*3+1],Q[i*3+2]);for(let i=0;i<I.length;i+=3){const a=p(I[i]),q=p(I[i+1]).sub(a).cross(p(I[i+2]).sub(a)),nn=V(N[I[i]*3],N[I[i]*3+1],N[I[i]*3+2]);const mi=V(c[0],oben[1]*(r0-.05),oben[2]*(r0-.05));if(q.dot(a.sub(mi))<0){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}}
    for(let i=0;i<N.length;i+=3){const a=V(Q[i],Q[i+1],Q[i+2]).sub(V(c[0],oben[1]*(r0-.05),oben[2]*(r0-.05)));if(a.x*N[i]+a.y*N[i+1]+a.z*N[i+2]<0){N[i]*=-1;N[i+1]*=-1;N[i+2]*=-1}}
    return F.roh(Q,N,I,E)};
  const u=2*PI*R/n;for(const s of [-1,1]){const P=(nah?[[.085,-.012],[B*1.0,-.022],[B*1.0,.036],[.085,.048],[.012,.024],[.012,-.030]]:[[.012,-.03],[B,-.02],[B,.036],[.012,.024]]).map(p=>[p[0]*s,p[1]]);const g=block(P,.502,R,.1),sch=nah?block([[B*.985,-.034],[B*1.035,-.026],[B*1.035,.040],[B*.985,.050]].map(p=>[p[0]*s,p[1]]),.425,.512,.12):null,zw=nah?block([[.016,-.014],[.072,.004],[.072,.022],[.016,.006]].map(p=>[p[0]*s,p[1]]),.503,R-.012,.1):null;
    for(let i=0;i<n;i++){const w=(i+(s>0?.5:0))*u/R;S.add(g,'reifen',null,null,[w,0,0]);if(sch)S.add(sch,'reifen',null,null,[w,0,0]);if(zw)S.add(zw,'reifen',null,null,[w+u/R*.5,0,0])}}
  // Felge: tief, mit Horn, Schüssel, acht Muttern, Nabe mit Radgetriebe-Deckel, Ventil
  add(dreh([[.283,-B*.80],[.268,-B*.5],[.260,.0],[.262,B*.45],[.283,B*.74],[.297,B*.80],[.299,B*.90],[.292,B*.93],[.284,B*.88],[.276,B*.70],[.262,B*.62],[.252,.045],[.236,.022],[.205,.018],[.178,.040],[.150,.052],[.122,.055]],nah?38:16,[7]),'felge');
  add(dreh([[.122,.040],[.122,.072],[.112,.080],[.094,.082],[.090,.128],[.080,.138],[.046,.140],[.042,.150],[0,.151]],nah?18:10,[4]),'felge',0x55595b);add(dreh([[0,-B*.45],[.262,-B*.45],[.284,-B*.80]],nah?18:10),'fahrwerk');
  if(nah){for(let i=0;i<8;i++){const w=i/8*2*PI,c=Math.cos(w)*.150,q=Math.sin(w)*.150;S.add(kegel(.0195,.0175,.008,8),'guss',null,[.057,c,q],[0,0,-PI/2]);S.add(kegel(.0150,.0135,.024,6),'stahl',0x8a8d8d,[.070,c,q],[0,0,-PI/2]);S.add(kegel(.007,.006,.012,6),'stahl',null,[.087,c,q],[0,0,-PI/2])}
    for(let i=0;i<8;i++){const w=(i+.5)/8*2*PI;S.add(kegel(.029,.029,.003,9),'loch',null,[.0225,Math.cos(w)*.215,Math.sin(w)*.215],[0,0,-PI/2])}
    for(let i=0;i<6;i++){const w=i/6*2*PI;S.add(kegel(.009,.006,.007,6),'stahl',null,[.1415,Math.cos(w)*.063,Math.sin(w)*.063],[0,0,-PI/2])}
    S.add(stab(.006,.05,6),'glatt',null,[.10,.245,.02],[0,0,1.2]);S.add(zyl(.009,.012,8,.003),'stahl',null,[.122,.236,.02],[0,0,1.2])}}

// ---------- Portalachse: Rohr hoch, Radgetriebe außen, Lenkgestänge, Kardanwelle, untere Dämpfer ----------
function achse(S,vorn){const a=(...q)=>S.add(...q),s0=vorn?1:-1,nah=!F.grob;
  a(dreh([[.058,-.70],[.058,-.20],[.075,-.14],[.165,-.04],[.175,.03],[.165,.10],[.075,.22],[.058,.28],[.058,.70]],nah?16:10),'fahrwerk',0x2b2e30,[0,.13,0],[0,0,-PI/2]);
  a(zyl(.125,.07,16,.012),'fahrwerk',0x2b2e30,[.03,.13,s0*.15],Z);if(nah)for(let i=0;i<8;i++){const w=i/8*2*PI;a(kegel(.011,.009,.012,6),'stahl',0x808484,[.03+Math.cos(w)*.103,.13+Math.sin(w)*.103,s0*.190],Z)}
  S.spiegel((s,b)=>{b(rkb(.11,.40,.22,.045,1),'fahrwerk',0x2b2e30,[.695,.065,0]);b(zyl(.155,.07,16,.012),'fahrwerk',null,[.775,0,0],X);b(zyl(.115,.05,14,.01),'guss',null,[.735,.13,0],X);if(nah)for(let i=0;i<6;i++){const w=(i+.5)/6*2*PI;b(kegel(.010,.008,.010,6),'stahl',0x808484,[.754,.065+Math.cos(w)*.15*(1),Math.sin(w)*.085],X)}
    b(kb(.045,.055,.86,.012),'fahrwerk',null,[.42,.05,vorn?.46:-.46],[vorn?-.36:.36,0,0]);b(zyl(.075,.03,14),'fahrwerk',null,[.52,.215,0]);b(kb(.12,.03,.14,.008),'fahrwerk',null,[.52,.195,0]);
    if(nah){b(zyl(.036,.40,12,.005),'lackDunkel',0x7b1d16,[.60,.33,s0*.16],[s0*-.12,0,0]);b(ring(.024,.010,6,12),'guss',null,[.60,.12,s0*.135],[0,PI/2,0])}});
  a(stab(.017,1.30,10),'stahl',0x73787a,[0,-.005,vorn?-.23:.23],X);S.spiegel((s,b)=>{b(kugel(.026,10,8),'guss',null,[.64,-.005,vorn?-.23:.23]);if(vorn&&nah)b(kb(.05,.03,.22,.01),'guss',null,[.65,.0,-.12])});if(vorn){a(zyl(.026,.42,12),'lackDunkel',null,[-.22,.035,-.255],X);a(stab(.013,.5,8),'chrom',null,[.2,.035,-.255],X)}
  // Kardanwelle mit Gelenken
  const kw=[vorn?PI/2+.16:PI/2-.16,0,0];a(zyl(.034,.92,12),'fahrwerk',0x303335,[.03,.215,s0*.76],kw);if(nah)for(const k of [.30,1.21]){a(kb(.075,.045,.05,.01),'guss',null,[.03,.14+.16*(k-.2),s0*k],[kw[0]-PI/2,0,0]);a(stab(.015,.10,8),'stahl',null,[.03,.14+.16*(k-.2),s0*k],X)}}

const bogen=(r,d,w0,w1,br,f)=>{const P=[],n=F.grob?8:15;for(let i=0;i<=n;i++){const w=w0+(w1-w0)*i/n;P.push([Math.cos(w)*r,Math.sin(w)*r])}for(let i=n;i>=0;i--){const w=w0+(w1-w0)*i/n;P.push([Math.cos(w)*(r-d),Math.sin(w)*(r-d)])}return platte(P,null,br,{f:f||0,h:f||0,n:1})};
const an=(s,x,y,z)=>new THREE.Matrix4().makeScale(s,1,1).multiply(new THREE.Matrix4().makeTranslation(x,y,z)).multiply(YZ);
// Hohler Trichter (Reflektor), Öffnung nach −z
function trichter(w,h,w2,h2,d){const a=[[-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0]],b=[[-w2/2,-h2/2,d],[w2/2,-h2/2,d],[w2/2,h2/2,d],[-w2/2,h2/2,d]],P=[],N=[],I=[];const mit=V(0,0,-d*1.5);const q=(L)=>{const o=P.length/3;for(const p of L){P.push(...p);const n=mit.clone().sub(V(...p)).normalize();N.push(n.x,n.y,n.z)}const n=V(...L[1]).sub(V(...L[0])).cross(V(...L[2]).sub(V(...L[0])));n.dot(mit.clone().sub(V(...L[0])))>0?I.push(o,o+1,o+2,o,o+2,o+3):I.push(o,o+2,o+1,o,o+3,o+2)};for(let i=0;i<4;i++){const j=(i+1)%4;q([a[i],a[j],b[j],b[i]])}q(b);return F.roh(P,N,I)}

// ==================== Alles Feste ====================
function fest(S,fein){const a=(...q)=>S.add(...q),nah=!F.grob;S.teil('aufbau');
const B=W.bett,BL=B.z1-B.z0,BM=(B.z0+B.z1)/2,K=W.kran;
// ---------- Leiterrahmen mit Nieten ----------
S.spiegel((s,b)=>{b(kb(.012,.19,5.56,.004),'nieten',null,[.414,.98,.07],null,null,null,{fest:1});for(const y of [.891,1.069])b(kb(.075,.012,5.56,.003),'fahrwerk',null,[.38,y,.07]);b(kb(.07,.1,2.95,.01),'fahrwerk',0x1f2123,[.38,1.13,1.42])});
for(const z of [-2.6,-1.55,-.75,.3,.95,2.35,2.72])a(stab(.045,.74,10),'fahrwerk',null,[0,.98,z],X);
// Motor, Getriebe, Verteilergetriebe
a(haut([[-2.68,rund([[-.36,.80],[.36,.80],[.42,1.28],[-.42,1.28]],.05,2)],[-2.1,rund([[-.38,.74],[.38,.74],[.44,1.58],[-.44,1.58]],.05,2)],[-1.7,rund([[-.28,.74],[.28,.74],[.31,1.08],[-.31,1.08]],.05,2)]]),'guss',0x333638);
a(dreh([[0,-.36],[.16,-.36],[.19,-.2],[.17,.1],[.13,.36],[0,.36]],nah?16:8),'guss',0x3c4042,[.03,.88,-1.35],Z);a(rkb(.36,.28,.34,.05,1),'guss',0x3c4042,[.05,.86,-.62]);if(nah){for(let i=0;i<7;i++)a(kb(.345,.012,.31,.004),'guss',0x3c4042,[.05,.76+i*.034,-.62]);for(const z of [-.99,-1.71])a(zyl(.205,.03,18,.006),'guss',0x4a4e50,[.03,.88,z],Z)}
a(zyl(.034,1.05,12),'fahrwerk',0x303335,[.05,.83,.02],[PI/2-.05,0,0]);
// ---------- Tank links: Spannbänder, Deckel; Luftkessel und Batteriekasten rechts ----------
a(rkb(.44,.46,.80,.085,nah?3:1),'alu',0x9a9fa1,[-.76,.80,.18]);for(const z of [-.08,.44]){a(rkb(.452,.472,.045,.022,1),'stahl',0x777b7d,[-.76,.80,z]);if(nah)a(kb(.03,.05,.055,.008),'guss',null,[-.98,.98,z])}a(zyl(.052,.05,16,.008),'glatt',null,[-.88,1.045,.06]);if(nah){a(kb(.09,.014,.02,.005),'glatt',null,[-.88,1.075,.06]);a(rohr([[-.86,1.03,.13],[-.80,1.05,.2],[-.80,1.035,.27]],.004,5,6),'stahl')}a(kb(.32,.05,.62,.01),'fahrwerk',null,[-.53,1.055,.18]);
for(const [y,x] of [[.97,.86],[.735,.86]]){a(dreh([[0,-.40],[.06,-.39],[.108,-.34],[.108,.34],[.06,.39],[0,.40]],nah?16:8),'lackDunkel',0x2a2d2f,[x,y,.17],Z);if(nah){for(const z of [-.08,.42])a(dreh([[.108,-.014],[.1125,-.014],[.1125,.014],[.108,.014]],20),'stahl',0x777b7d,[x,y,z],Z);a(kegel(.012,.012,.03,6),'stahl',0xa98b45,[x,y-.112,.17])}}
a(kb(.28,.05,.72,.01),'fahrwerk',null,[.58,.92,.17]);a(kb(.38,.27,.40,.02),'kunst',0x232526,[.66,.84,-.86]);a(kb(.40,.05,.42,.015),'kunst',0x2b2d2e,[.66,.985,-.86]);if(nah)for(const z of [-.98,-.74]){a(kb(.014,.09,.03,.004),'stahl',null,[.862,.945,z]);a(kb(.008,.05,.022,.003),'glatt',null,[.872,.93,z])}
// Leitungen mit Schellen am Rahmen
if(nah)S.spiegel((s,b)=>{[[1.035,.0085],[1.012,.0065],[.992,.0065]].forEach(([y,r],i)=>b(rohr([[.427,y,-1.5],[.428,y,-.2],[.427,y+.004,.9],[.427,y,2.3],[.36,y-.04,2.62]],r,4,9),i===1?'stahl':'glatt',i===1?0xa87850:null));for(let i=0;i<9;i++)b(kb(.022,.075,.022,.004),'stahl',0x777b7d,[.428,1.013,-1.3+i*.42]);});
// Trittstufen aus Riffelblech
S.spiegel((s,b)=>{b(kb(.24,.03,.60,.008),'riffel',null,[1.0,.80,-1.06]);b(kb(.20,.03,.46,.008),'riffel',null,[1.03,.555,-1.06]);if(nah)for(const [y,w,x,l] of [[.80,.24,1.0,.60],[.555,.2,1.03,.46]])b(kb(w+.008,.045,l+.012,.006),'fahrwerk',null,[x,y-.011,-1.06]);for(const z of [-1.30,-.82])b(kb(.028,.34,.045,.006),'fahrwerk',null,[.92,.96,z]);for(const z of [-1.24,-.88])b(kb(.022,.26,.035,.005),'fahrwerk',null,[.95,.68,z])});
// Auspuff mit leichtem Rost
a(rohr([[-.2,.72,-1.5],[-.3,.67,-.9],[-.32,.66,-.62]],.036,nah?9:5,6),'rost');a(dreh([[0,-.29],[.05,-.29],[.10,-.25],[.105,-.23],[.105,.23],[.10,.25],[.05,.29],[0,.29]],nah?18:8),'rost',0x6b5a4e,[-.32,.66,-.33],Z);a(rohr([[-.32,.66,-.05],[-.36,.65,.30],[-.56,.64,.70],[-.80,.63,.86],[-1.05,.62,.88]],.036,nah?9:5,11),'rost');if(nah){a(dreh([[.036,-.02],[.036,.05],[.030,.05],[.030,-.02]],12),'rost',0x3a2c24,[-1.09,.62,.88],X);for(const p of [[-.32,.66,-.60],[-.32,.66,-.06]])a(zyl(.044,.025,12),'stahl',null,p,Z);a(kb(.02,.20,.03,.004),'fahrwerk',null,[-.34,.80,-.2])}
// ---------- Kotflügel aus grobem Kunststoff mit Schrauben, Spritzlappen ----------
S.spiegel((s,b)=>{for(const [z,r0,x0,x1,w0,w1] of [[MV,.735,.72,1.165,.10,PI*.93],[MH,.655,.70,1.16,.30,PI*.90]]){S.add(bogen(r0,.018,w0,w1,x1-x0),'kunst',null,null,null,null,an(s,x0,RAD,z));S.add(bogen(r0+.018,.075,w0,w1,.022,.007),'kunst',0x2f3132,null,null,null,an(s,x1-.018,RAD,z));
   if(nah)for(let i=0;i<8;i++){const w=w0+.12+(w1-w0-.24)*i/7;b(kegel(.0125,.008,.008,6),'stahl',0x5b5e60,[x1+.007,RAD+Math.sin(w)*(r0-.020),z+Math.cos(w)*(r0-.020)],[0,0,-PI/2])}}
  b(kb(.40,.40,.014,.004),'rippen',0x1d1e1e,[.94,.61,MH+.70],null,null,null,{dreh:0});b(kb(.42,.035,.03,.005),'fahrwerk',null,[.94,.815,MH+.70]);b(kb(.03,.28,.035,.006),'fahrwerk',null,[.80,.96,MH+.70]);b(kb(.36,.03,.02,.004),'stahl',0x777b7d,[.94,.43,MH+.70])});
// ---------- Stoßstange, Trittstufen, Ösen, Warntafeln, Kennzeichen ----------
a(platte(rund([[-.075,-.12],[.055,-.12],[.055,.12],[-.045,.12],[-.075,.085]],[.02,.01,.01,.03,.03],3),null,2.24,{f:.012,h:.012,n:2}),'lackDunkel',0x2c2f31,[-1.12,.92,-2.85],[0,PI/2,0],[1,1,1],new THREE.Matrix4());
S.spiegel((s,b)=>{b(kb(.46,.012,.12,.003),'riffel',null,[.80,1.046,-2.862]);b(kb(.055,.17,.30,.012),'fahrwerk',null,[.38,.95,-2.66]);
  // Abschleppöse
  b(kb(.09,.11,.03,.008),'guss',null,[.40,.90,-2.94]);b(ring(.042,.0145,nah?8:4,nah?16:8),'guss',0x6a6d6f,[.40,.86,-2.945],[0,PI/2,0]);if(nah)for(const x of [.37,.43])b(kegel(.009,.007,.01,6),'stahl',null,[x,.935,-2.958],[-PI/2,0,0]);
  b(kb(.215,.215,.010,.004),'alu',null,[.985,.925,-2.937]);b(tafel(.205,.205,LASTER.BLATT.F.warn),'blatt',null,[.985,.925,-2.9455],[0,PI,0]);
  // Schutzbügel
  b(rohr([[.395,1.03,-2.86],[.395,1.30,-2.895],[.395,1.50,-2.895],[.395,1.612,-2.895]],.019,nah?8:4,12),'lackDunkel')});
a(rohr([[-.94,1.03,-2.86],[-.94,1.52,-2.892],[-.86,1.62,-2.895],[.86,1.62,-2.895],[.94,1.52,-2.892],[.94,1.03,-2.86]],.023,nah?7:4,nah?26:14),'lackDunkel');
a(kb(.535,.125,.012,.004),'kunst',null,[0,.915,-2.935]);a(tafel(.52,.110,LASTER.BLATT.F.kenn),'blatt',null,[0,.915,-2.9445],[0,PI,0]);
a(kb(1.1,.012,.5,.004),'fahrwerk',null,[0,.76,-2.60],[.35,0,0]);
// ---------- Haube ----------
const hs=(b,y,u)=>rund([[-b,u],[b,u],[b,y-.06],[b-.09,y],[-b+.09,y],[-b,y-.06]],[0,0,.05,.05,.05,.05],4);
a(haut([[-2.045,hs(.832,1.918,1.19)],[-2.60,hs(.792,1.793,1.19)],[-2.71,hs(.787,1.738,1.19)]]),'glatt',0x0b0c0c);
a(haut([[-2.062,hs(.845,1.932,1.20)],[-2.10,hs(.843,1.925,1.20)],[-2.58,hs(.806,1.808,1.20)],[-2.66,hs(.801,1.782,1.20)],[-2.702,hs(.797,1.752,1.20)]],.7),'lack');
a(platte(rund([[-.42,-.20],[.42,-.20],[.36,.22],[-.36,.22]],.05,4),null,.026,{f:.014,h:0,n:3}),'lack',null,[0,1.868,-2.33],[-PI/2-.244,0,0]);if(nah)for(let i=0;i<5;i++){a(kb(.40-.012*i,.004,.026,.0015),'glatt',0x080808,[0,1.9255-.0117*i,-2.21-.048*i],[-.244,0,0]);a(kb(.40-.012*i,.012,.012,.004),'lack',null,[0,1.931-.0117*i,-2.226-.048*i],[-.55,0,0])}
S.spiegel((s,b)=>{b(kb(.010,.33,.34,.004),'glatt',0x0a0a0a,[.8135,1.545,-2.36],[0,.076,0]);for(let i=0;i<7;i++)b(kb(.020,.012,.335,.004),'lack',null,[.822,1.675-.042*i,-2.36],[0,.076,.62]);if(nah){for(const [w,h,y,z] of [[.35,.016,1.713,0],[.35,.016,1.377,0]])b(kb(.018,h,w,.005),'lack',null,[.820,y,-2.36],[0,.076,0]);for(const z of [-.176,.176])b(kb(.018,.35,.016,.005),'lack',null,[.820+z*.076,1.545,-2.36+z],[0,.076,0])}
  // Haubenverschluss, Scharniere
  b(kb(.018,.10,.045,.007),'gummi',null,[.815,1.70,-2.62]);if(nah){b(kb(.022,.03,.055,.006),'stahl',null,[.816,1.645,-2.62]);b(zyl(.012,.10,10),'fahrwerk',null,[.50,1.945,-2.075],X)}});
// ---------- Maske: Kühlergrill, Scheinwerfer, Blinker ----------
const gl=[[-.41,1.13],[.41,1.13],[.36,1.64],[-.36,1.64]],lo=s=>rund([[s*.60-.128,1.262],[s*.60+.128,1.262],[s*.60+.128,1.478],[s*.60-.128,1.478]],.022,3);
a(platte(rund([[-.80,1.045],[.80,1.045],[.80,1.66],[.735,1.735],[-.735,1.735],[-.80,1.66]],[.03,.03,.05,.05,.05,.05],4),[rund(gl,.03,3),lo(-1),lo(1)],.075,{f:.020,h:0,n:3,fl:.007}),'lack',null,[0,0,-2.715],[0,PI,0]);
a(kb(1.55,.62,.02,.002),'glatt',0x090a0a,[0,1.39,-2.70]);a(platte(versatz(gl,-.02),null,.004,{f:0,h:0}),'netz',null,[0,0,-2.722],[0,PI,0]);
a(platte(rund(versatz(gl,-.012),.035,3),[rund(versatz(gl,.022),.02,3)],.028,{f:.008,h:0,n:2}),'kunst',null,[0,0,-2.782],[0,PI,0]);
for(let i=0;i<7;i++){const y=1.190+i*.0665,b=.41-(y-1.13)*.098-.018;a(kb(b*2,.016,.062,.006),'kunst',0x25272a,[0,y,-2.772],[.42,0,0])}a(kb(.075,.50,.030,.012),'kunst',0x25272a,[0,1.385,-2.793]);for(const x of [-.2,.2])a(kb(.012,.49,.03,.004),'kunst',0x1d1f20,[x,1.385,-2.765]);
S.spiegel((s,b)=>{const l=s<0?6:7;b(trichter(.250,.210,.120,.095,.062),'reflektor',null,[.60,1.37,-2.782],null,null,null,{lampe:1});if(nah){b(zyl(.022,.020,10),'chrom',null,[.60,1.37,-2.745],Z);b(kb(.25,.006,.006,.002),'chrom',null,[.60,1.300,-2.775]);b(kb(.006,.21,.006,.002),'chrom',null,[.515,1.37,-2.775])}else b(kb(.24,.20,.01),'leuchte',0xdfe4e4,[.60,1.37,-2.775],null,null,null,{lampe:1});
  b(platte(versatz(lo(1).map(p=>[p[0]-.60,p[1]-1.37]),-.016),[versatz(lo(1).map(p=>[p[0]-.60,p[1]-1.37]),.004)],.018,{f:.007,h:0,n:2}),'kunst',0x232526,[.60,1.37,-2.786],[0,PI,0]);
  b(rkb(.225,.074,.034,.012,1),'kunst',0x1c1e1f,[.60,1.165,-2.795]);b(rkb(.200,.052,.022,.009,2),'leuchte',0xc8701c,[.60,1.165,-2.810],null,null,null,{lampe:l});if(nah)for(let i=0;i<9;i++)b(kb(.004,.046,.004,.0015),'leuchte',0xe08a30,[.60-.08+i*.02,1.165,-2.8215],null,null,null,{lampe:l});
  b(rkb(.03,.045,.09,.012,2),'leuchte',0xc8701c,[1.172,1.215,-2.28],null,null,null,{lampe:l})});
// ---------- Kabine ----------
S.form=einwaerts;
S.spiegel((s)=>{S.add(platte(rund(SEITE,[.02,.02,.05,.06,.05,.05,.05],nah?3:2),[rund(TVL,.02,2),rund(THL,.02,2)],.05,{f:.030,h:.004,n:nah?3:1,fl:.006}),'lack',null,null,null,null,an(s,.97,0,0));
  for(const t of [TVL,THL])S.add(platte(versatz(t,-.006),[versatz(t,.03)],.012,{f:0,h:0}),'gummi',null,null,null,null,an(s,.960,0,0))});
if(nah)for(const [y,l] of [[1.36,1.7],[1.50,1.7],[1.64,1.7],[1.78,1.7]])a(kb(l,.045,.022,.008),'lack',null,[0,y,-.494]);a(platte(rund([[-.99,1.10],[.99,1.10],[.99,2.58],[-.99,2.58]],.02,2),[rund(RF,.04,3)],.05,{f:.008,h:.004}),'lack',null,[0,0,-.545]);a(platte(rund(versatz(RF,-.028),.06,4),[rund(versatz(RF,.012),.035,3)],.066,{f:.010,h:.004,n:2}),'gummi',null,[0,0,-.553]);
S.add(platte([[-.985,0],[.985,0],[.985,.677],[-.985,.677]],[rund(WF,.05,3)],.05,{f:.004,h:.012,n:2}),'lack',null,[0,0,.004],null,null,SCHR);S.add(platte(rund(versatz(WF,-.030),.07,4),[rund(versatz(WF,.012),.045,3)],.066,{f:.004,h:.011,n:2}),'gummi',null,[0,0,-.010],null,null,SCHR);
a(kb(1.975,.655,.05,.012),'lack',null,[0,1.612,-2.034]);if(nah)a(kb(1.70,.035,.05,.012),'kunst',null,[0,1.952,-2.085]);
a(rkb(2.055,.125,1.44,.055,nah?3:1),'lack',null,[0,2.622,-1.165]);S.form=null;
for(const x of [-.60,-.30,0,.30,.60])a(rkb(.085,.03,1.16,.014,1),'lack',null,[x,2.682,-1.15]);S.spiegel((s,b)=>{b(kb(.022,.016,1.40,.005),'gummi',null,[.977,2.557,-1.165]);b(kb(.024,.055,1.16,.01),'kunst',null,[1.012,1.128,-1.08])});
a(kb(1.94,.05,1.25,.01),'fahrwerk',0x1c1e1f,[0,1.105,-1.14]);a(kb(1.94,.03,.42,.008),'fahrwerk',0x1c1e1f,[0,1.22,-1.87],[.52,0,0]);S.form=einwaerts;a(kb(1.92,.02,1.25,.005),'himmel',null,[0,2.548,-1.16]);S.form=null;
// Ansaugrohr rechts: Schellen, Halter, Kappe
a(rohr([[.76,1.60,-2.30],[.92,1.64,-2.28],[1.035,1.73,-2.20],[1.068,1.92,-2.13],[1.055,2.2,-2.06],[1.03,2.56,-1.965]],.045,nah?11:6,nah?22:12),'kunst',0x222425);a(zyl(.052,.05,16),'gummi',null,[1.03,2.575,-1.962],[-.24,0,0]);a(dreh([[0,-.065],[.062,-.065],[.086,-.04],[.088,.03],[.070,.055],[0,.065]],nah?20:8),'kunst',0x242628,[1.028,2.645,-1.945]);if(nah){for(let i=0;i<14;i++){const w=i/14*2*PI;a(kb(.010,.055,.010,.002),'glatt',0x0c0d0d,[1.028+Math.cos(w)*.086,2.638,-1.945+Math.sin(w)*.086],[0,-w,0])}for(const [p,r] of [[[1.058,2.02,-2.103],-.24],[[1.045,2.36,-2.02],-.24]]){a(zyl(.050,.022,16,.004),'stahl',null,p,[r,0,0]);a(kb(.035,.02,.03,.005),'stahl',null,[p[0]+.048,p[1],p[2]]);a(kb(.07,.022,.04,.005),'fahrwerk',null,[p[0]-.055,p[1],p[2]+.03])}a(zyl(.055,.09,14,.006),'gummi',null,[.80,1.605,-2.297],[0,0,1.35])}
// Spiegel mit Halterohren
S.spiegel((s,b)=>{b(rohr([[1.0,1.88,-2.015],[1.17,1.87,-2.055],[1.238,1.92,-2.062],[1.238,2.42,-2.02],[1.18,2.475,-1.98],[.965,2.45,-1.89]],.0125,nah?6:4,nah?18:12),'lackDunkel');if(nah)for(const p of [[1.0,1.88,-2.012],[.965,2.45,-1.888]])b(zyl(.028,.012,12),'fahrwerk',null,p,X);
  b(rkb(.225,.36,.075,.034,nah?2:1),'kunst',0x232526,[1.228,2.19,-2.030]);b(platte(rund([[-.097,-.162],[.097,-.162],[.097,.162],[-.097,.162]],.022,3),null,.004,{f:0,h:0}),'spiegel',null,[1.228,2.19,-1.9945]);b(rkb(.20,.135,.065,.03,1),'kunst',0x232526,[1.228,1.905,-2.045]);b(platte(rund([[-.083,-.052],[.083,-.052],[.083,.052],[-.083,.052]],.018,3),null,.004,{f:0,h:0}),'spiegel',null,[1.228,1.905,-2.0145]);if(nah)for(const y of [2.10,2.28])b(zyl(.020,.045,10),'glatt',null,[1.238,y,-2.050])});
// Arbeitsscheinwerfer am Dach hinten
if(nah)S.spiegel((s,b)=>{b(kb(.17,.10,.05,.008),'kunst',null,[.62,2.60,-.500]);b(tafel(.14,.074,LASTER.BLATT.F.reflexG),'reflektor',0xe6eaec,[.62,2.60,-.4745],null,null,null,{lampe:12})});
// Rundumleuchte, Antenne
a(zyl(.058,.022,18,.005),'kunst',null,[-.60,2.700,-.78]);a(dreh([[.046,-.022],[.050,-.018],[.047,.012],[.034,.024],[0,.027]],nah?20:8),'leuchte',0xd98a14,[-.60,2.732,-.78],null,null,null,{lampe:9});
if(nah){a(kegel(.018,.010,.03,10),'gummi',null,[-.80,2.695,-1.66]);a(stab(.0032,.30,5),'glatt',null,[-.80,2.85,-1.625],[.23,0,0]);a(kugel(.006,6,5),'glatt',null,[-.80,2.996,-1.591])}
// ---------- Heck ----------
S.spiegel((s,b)=>{const l=s<0?6:7,BF=LASTER.BLATT.F;b(rkb(.41,.135,.075,.014,1),'kunst',0x1b1d1e,[.835,1.095,2.915]);const t=(f,x,w,la)=>b(tafel(w,.104,f),'leuchte',null,[x,1.095,2.9555],null,null,null,{lampe:la});
  S.add(tafel(.118,.104,[10,378,112,108]),'leuchte',null,[s*.965,1.095,2.9555],null,null,null,{lampe:l});S.add(tafel(.128,.104,[130,378,120,108]),'leuchte',null,[s*.838,1.095,2.9555],null,null,null,{lampe:3});S.add(tafel(.118,.104,[258,378,116,108]),'leuchte',null,[s*.711,1.095,2.9555],null,null,null,{lampe:5});
  if(nah){for(const x of [.9035,.772])b(kb(.007,.108,.006,.002),'kunst',0x1b1d1e,[x,1.095,2.955]);b(platte(rund([[-.206,-.068],[.206,-.068],[.206,.068],[-.206,.068]],.016,2),[rund([[-.190,-.053],[.190,-.053],[.190,.053],[-.190,.053]],.010,2)],.014,{f:.005,h:0,n:2}),'kunst',0x1b1d1e,[.835,1.095,2.945])}
  b(kb(.07,.07,.012,.004),'kunst',0x1b1d1e,[.52,1.10,2.940]);S.add(tafel(.056,.056,BF.reflexR),'leuchte',null,[s*.52,1.10,2.9505]);b(kb(.012,.05,.10,.004),'kunst',0x1b1d1e,[1.106,1.10,1.02]);S.add(tafel(.085,.04,BF.reflexG),'leuchte',null,[s*1.1165,1.10,1.02],[0,s*PI/2,0]);
  b(kb(.05,.30,.05,.008),'fahrwerk',null,[.56,.88,2.82]);b(kb(.05,.05,.14,.01),'fahrwerk',null,[.75,1.07,2.80]);
  b(kb(.165,.165,.010,.004),'alu',null,[.945,.77,2.895]);b(tafel(.155,.155,BF.warn),'blatt',null,[.945,.77,2.9035])});
a(kb(2.06,.10,.09,.018),'lackDunkel',0x2c2f31,[0,.77,2.845]);a(kb(.40,.125,.010,.003),'kunst',null,[-.27,1.105,2.915]);a(tafel(.385,.105,LASTER.BLATT.F.kenn),'blatt',null,[-.27,1.105,2.9235],null,null,null,{lampe:11});if(nah)a(rkb(.10,.022,.03,.008,2),'glatt',null,[-.27,1.180,2.925]);
// Maulkupplung
a(kb(.26,.17,.05,.012),'guss',null,[0,.93,2.855]);a(rkb(.15,.13,.13,.03,2),'guss',0x4a4d4f,[0,.94,2.93]);for(const y of [-.05,.05])a(platte(rund([[-.085,0],[.085,0],[.06,.085],[-.06,.085]],.025,3),null,.02,{f:.006,h:.006}),'guss',0x55585a,[0,.94+y+.01,2.965],[PI/2,0,0]);if(nah){a(zyl(.016,.19,12),'stahl',null,[0,.955,3.005]);a(kb(.07,.014,.018,.005),'stahl',null,[.03,1.05,3.005]);for(const x of [-.105,.105])for(const y of [-.06,.06])a(kegel(.013,.010,.012,6),'stahl',null,[x,.93+y,2.884],Z)}
// ---------- Pritsche: Rahmen, Boden aus Siebdruckholz, Zurrösen, Stirnwand ----------
a(kb(B.x1-B.x0,.034,BL+.05,.003),'holz',null,[0,B.y-.017,BM-.02],null,null,null,{fest:1});a(kb(2.14,.03,BL+.04,.006),'fahrwerk',null,[0,B.y-.05,BM]);if(nah)for(const x of [-.35,.35])a(kb(.014,.003,BL-.01,.001),'stahl',0x6a6e70,[x,B.y+.001,BM]);
S.spiegel((s,b)=>{b(kb(.055,.115,BL+.09,.012),'lackDunkel',0x2c2f31,[1.078,B.y-.06,BM]);for(let i=0;i<4;i++){const z=.30+i*.76;b(dreh([[.0,.0012],[.040,.0012],[.044,.005],[.060,.005],[.065,.0]],nah?12:8),'stahl',0xaeb3b5,[.94,B.y,z]);if(nah){b(dreh([[0,.0022],[.040,.0022]],10),'loch',null,[.94,B.y,z]);b(ring(.028,.0075,4,7,PI),'stahl',0xeef1f2,[.94,B.y+.003,z],[PI/2-.12,0,PI])}}});a(kb(2.2,.115,.05,.012),'lackDunkel',0x2c2f31,[0,B.y-.06,B.z1+.022]);
for(const [z,w] of [[.12,2.02],[.70,2.02],[1.30,1.34],[1.95,1.34],[2.42,2.02],[2.80,2.02]])a(kb(w,.075,.06,.008),'fahrwerk',null,[0,1.19,z]);
const pr=(h,d,n)=>{const P=[[0,0]];const t=h/n;for(let i=0;i<n;i++){const y=i*t;P.push([d,y+.004],[d,y+t*.30],[d-.006,y+t*.34],[d-.006,y+t*.40],[d,y+t*.44],[d,y+t*.60],[d-.006,y+t*.64],[d-.006,y+t*.70],[d,y+t*.74],[d,y+t-.006],[d-.008,y+t-.003]);}P.push([0,h]);for(let i=n-1;i>=0;i--)P.push([0,i*t+.006],[.005,i*t+.003],[0,i*t]);P.pop();return nah?P:[[0,0],[d,0],[d,h],[0,h]]};
const brett=L=>platte(pr(B.wand,.032,3),null,L,{f:0,h:0});
a(brett(2.12),'alu',null,[-1.06,B.y,B.z0-.006],[0,PI/2,0]);a(kb(2.2,.035,.06,.01),'lackDunkel',null,[0,B.y+B.wand+.018,B.z0-.022]);
S.spiegel((s,b)=>{for(const z of [B.z1+.018,B.z0-.026]){b(kb(.055,B.wand+.07,.05,.010),'lackDunkel',0x2c2f31,[1.078,B.y+B.wand/2-.005,z]);if(nah)b(kb(.05,.008,.045,.003),'stahl',null,[1.078,B.y+B.wand+.034,z])}});
// ---------- Kranbock, Stützenkasten, Bedienhebel ----------
S.frei=false;a(kb(.92,.10,.26,.015),'kranlack',null,[0,1.10,K.z]);a(rkb(.38,.24,.30,.03,1),'kranlack',null,[K.x,1.15,K.z]);if(nah){for(const x of [-.17,.17])a(kb(.02,.10,.02,.004),'naht',null,[K.x+x*1.12,1.265,K.z],Z);for(let i=0;i<8;i++){const w=i/8*2*PI+.2;a(zyl(.014,.018,6,.003),'stahl',null,[K.x+Math.cos(w)*.142,1.278,K.z+Math.sin(w)*.125])}}
S.spiegel((s,b)=>{b(kb(.76,.10,.12,.012),'kranlack',null,[.70,.985,-.41]);b(zyl(.052,.84,nah?16:8,.008),'kranlack',null,[1.06,1.195,-.41]);if(nah){b(zyl(.058,.03,16,.006),'glatt',null,[1.06,.785,-.41]);S.add(tafel(.40,.075,LASTER.BLATT.F.gelb),'blatt',null,[s*.76,.985,-.4735],[0,PI,0]);S.add(tafel(.40,.075,LASTER.BLATT.F.gelb),'blatt',null,[s*.76,.985,-.3465])}});
a(kb(.13,.13,.30,.015),'kranlack',null,[-1.0,1.28,-.315]);if(nah){a(kb(.09,.012,.26,.004),'gummi',null,[-1.0,1.35,-.315]);for(let i=0;i<4;i++){const z=-.41+i*.063;a(kegel(.017,.010,.035,10),'gummi',null,[-1.0,1.368,z]);a(stab(.0055,.15,7),'stahl',null,[-1.018,1.44,z],[0,0,.24]);a(kugel(.0185,12,10),'glatt',[0x8a1a12,0x141414,0x8a1a12,0x141414][i],[-1.036,1.52,z])}
  for(let i=0;i<4;i++)a(rohr([[-.95,1.23,-.41+i*.06],[-.90,1.12,-.38+i*.03],[-.84,1.13,-.34+i*.02]],.008,6,8),'seil')}
// ==================== Türen ====================
for(const s of [-1,1])for(const [k,T,Fe,pz] of [['v',TVL,FVL,-1.995],['h',THL,FHL,-1.13]]){S.teil('tuer_'+k+(s<0?'l':'r'));const sm=new THREE.Matrix4().makeScale(s,1,1),b=(g,st,f,p,r,x)=>S.add(g,st,f,p,r,null,sm,x);S.form=einwaerts;
  S.add(platte(rund(versatz(T,.0065),.028,3),[rund(Fe,.03,3)],.047,{f:.011,h:0,n:nah?2:1,fl:.004}),'lack',null,null,null,null,an(s,.978,0,0));S.add(platte(rund(versatz(Fe,-.024),.045,3),[rund(versatz(Fe,.012),.022,2)],.060,{f:.009,h:0,n:2}),'gummi',null,null,null,null,an(s,.972,0,0));
  const v=T===TVL,z0=v?-1.60:-1.07,z1=v?-1.26:-.63,zm=(z0+z1)/2,zb=z1-z0;
  // Sicke, Griffmulde mit Griff und Schloss, Scharniere mit Bolzen
  b(rkb(.016,.055,zb+(v?.30:.06),.007,2),'lack',null,[1.0225,1.46,zm-(v?.09:0)]);const zg=v?-1.315:-.685;b(platte([[-.085,-.024],[-.077,-.032],[.077,-.032],[.085,-.024],[.085,.024],[.077,.032],[-.077,.032],[-.085,.024]],[[[-.075,-.022],[.075,-.022],[.075,.022],[-.075,.022]]],.008,{f:.004,h:0,n:1,fl:.001}),'kunst',0x1b1d1e,[1.0225,1.80,zg],[0,PI/2,0]);b(kb(.004,.050,.155,.001),'glatt',0x070707,[1.0245,1.80,zg]);b(rkb(.020,.026,.125,.009,2),'lackDunkel',null,[1.040,1.806,zg]);if(nah){for(const q of [-.055,.055])b(kb(.022,.018,.014,.004),'lackDunkel',null,[1.032,1.806,zg+q]);b(zyl(.0085,.006,10,.002),'chrom',null,[1.0275,1.745,zg+.045],X)}
  for(const y of [1.42,1.84]){b(zyl(.0135,.085,10),'lackDunkel',0x1d1f20,[1.031,y,pz+.016]);b(kb(.010,.060,.075,.003),'lackDunkel',0x1d1f20,[1.0275,y,pz+.058]);if(nah)for(const q of [.040,.078])b(kegel(.0065,.005,.004,6),'stahl',null,[1.0345,y,pz+q],[0,0,-PI/2])}S.form=null;
  // Innen: Verkleidung mit Armlehne
  b(kb(.022,.62,zb+(v?.12:.02),.010),'kunst',null,[.964,1.60,zm-(v?.05:0)]);b(rkb(.055,.05,zb*.75,.018,2),'kunstFein',null,[.935,1.70,zm]);if(fein){b(kb(.014,.024,.10,.006),'chrom',null,[.948,1.835,zm+.03]);b(zyl(.030,.02,14),'kunstFein',null,[.945,1.52,zm-.02],X);b(kb(.012,.018,.10,.005),'kunstFein',null,[.930,1.50,zm-.055],[.4,0,0]);b(rkb(.05,.10,zb*.8,.02,2),'kunst',null,[.940,1.36,zm])}}
// ==================== Bordwände (Drehpunkt = Scharnier unten außen) ====================
const verschluss=(b,p,ry)=>{b(kb(.020,.115,.045,.006),'lackDunkel',null,p,[0,ry,0]);if(nah){b(kb(.016,.075,.018,.005),'chrom',0xc4c8ca,[p[0]+Math.cos(ry)*.014,p[1]+.004,p[2]-Math.sin(ry)*.014],[0,ry,0]);b(zyl(.010,.052,8),'stahl',null,[p[0]+Math.cos(ry)*.008,p[1]-.040,p[2]-Math.sin(ry)*.008],[PI/2,0,ry])}};
for(const s of [-1,1]){S.teil('wand_'+(s<0?'l':'r'));const sm=new THREE.Matrix4().makeScale(s,1,1),b=(g,st,f,p,r,x)=>S.add(g,st,f,p,r,null,sm,x),L=BL-.02;
  b(brett(L),'alu',null,[1.053,B.y+.002,B.z0+.01]);b(kb(.046,.028,L,.008),'alu',0xa4a9ab,[1.071,B.y+B.wand+.006,BM]);for(const z of [B.z0+.075,B.z1-.075])verschluss(b,[1.095,B.y+B.wand-.085,z],0);
  for(let i=0;i<5;i++){const z=.12+i*.66;b(zyl(.013,.10,10),'lackDunkel',null,[1.108,B.y-.024,z],Z);b(kb(.010,.10,.060,.003),'lackDunkel',null,[1.090,B.y+.030,z]);if(nah)for(const y of [.022,.058])b(kegel(.008,.006,.005,6),'stahl',null,[1.0965,B.y+y,z],[0,0,-PI/2])}
  for(let i=1;i<4;i++)b(kb(.014,B.wand-.04,.050,.005),'alu',0xa4a9ab,[1.090,B.y+B.wand/2+.006,B.z0+.02+i*L/4])}
S.teil('wand_h');{const b=(g,st,f,p,r)=>S.add(g,st,f,p,r),z=B.z1+.002;b(brett(2.08),'alu',null,[1.04,B.y+.002,z],[0,-PI/2,0]);b(kb(2.08,.028,.046,.008),'alu',0xa4a9ab,[0,B.y+B.wand+.006,z+.018]);for(const x of [-.96,.96])verschluss(b,[x,B.y+B.wand-.085,z+.042],-PI/2);
  for(const x of [-.80,-.27,.27,.80]){b(zyl(.013,.10,10),'lackDunkel',null,[x,B.y-.024,z+.056],X);b(kb(.060,.10,.010,.003),'lackDunkel',null,[x,B.y+.030,z+.037]);if(nah)for(const y of [.022,.058])b(kegel(.008,.006,.005,6),'stahl',null,[x,B.y+y,z+.0435],Z)}for(const x of [-.52,0,.52])b(kb(.050,B.wand-.04,.014,.005),'alu',0xa4a9ab,[x,B.y+B.wand/2+.006,z+.037])}
// ==================== Räder, Achsen, Federn, Stützen, Wischer ====================
S.frei=true;S.teil('rad0');const r0=S.stand();rad(S);const r1=S.stand();for(const i of [1,2,3])S.kopie(r0,r1,'rad'+i);S.frei=false;
S.teil('achse_v');achse(S,true);S.teil('achse_h');achse(S,false);
{const L=[];for(let i=0;i<=78;i++){const t=i/78,w=t*5.2*2*PI;L.push(V(Math.cos(w)*.072,t,Math.sin(w)*.072))}const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L),nah?40:24,.0135,nah?4:3,false);for(let i=0;i<4;i++)S.teil('feder'+i).add(g,'lackDunkel',0x4d5254)}
S.teil('aufbau');if(nah)for(const [z,s0] of [[MV,1],[MH,-1]])S.spiegel((s,b)=>{b(zyl(.026,.24,12),'chrom',null,[.60,1.0,z+s0*.175],[s0*-.12,0,0]);b(kb(.20,.07,.07,.012),'fahrwerk',null,[.52,1.135,z+s0*.18]);b(zyl(.085,.05,16),'fahrwerk',null,[.52,1.145,z])});else for(const z of [MV,MH])S.spiegel((s,b)=>b(zyl(.085,.05,8),'fahrwerk',null,[.52,1.145,z]));
for(let i=0;i<2;i++){S.teil('stuetze'+i);a(stab(.034,.98,nah?16:6),'chrom',null,[0,.51,0]);a(dreh([[0,0],[.085,0],[.098,.012],[.098,.022],[.060,.036],[.040,.050],[0,.052]],nah?20:8),'kranlack');if(nah)a(kugel(.040,12,8),'guss',null,[0,.045,0])}
for(let i=0;i<2;i++){S.teil('wischer'+i);a(zyl(.016,.03,12),'glatt',null,[0,0,.004],Z);a(kb(.12,.016,.012,.004),'glatt',null,[.06,0,-.012]);if(nah)a(zyl(.007,.022,8),'stahl',null,[.12,0,-.012],Z);a(kb(.20,.010,.008,.003),'glatt',null,[.215,.004,-.014]);a(kb(.41,.010,.012,.003),'glatt',null,[.310,.012,-.008]);a(kb(.41,.005,.012,.001),'gummi',null,[.310,.012,.001])}
// ==================== Kran (Teile liegen um ihr Gelenk, entlang +x) ====================
S.frei=true;const KL='kranlack',bolzen=(p,l,r,sp)=>{a(kegel(r,r,l,nah?12:6),'stahl',0xb4b8ba,p,Z);a(kegel(r,r,.001,nah?12:6),'stahl',0xb4b8ba,[p[0],p[1],p[2]-l/2],[-PI/2,0,0]);if(nah){for(const q of [-1,1]){a(kegel(r*1.62,r*1.5,.008,14),'guss',null,[p[0],p[1],p[2]+q*(l/2-.010)],[q*PI/2,0,0]);a(kegel(r*2.1,r*1.7,.004,12),'glatt',0x120f0a,[p[0],p[1],p[2]+q*(l/2-.017)],[q*PI/2,0,0])}a(stab(.0028,r*3.2,5),'stahl',0xd0d2d2,[p[0],p[1],p[2]+l/2-.003]);a(ring(r*.7,.0024,3,7),'stahl',0xd0d2d2,[p[0],p[1]-r*1.9,p[2]+l/2-.003])}},nahtL=(p,l,rz,ry)=>{if(nah)a(kb(l,.011,.011,.003),'naht',null,p,[0,ry||0,rz||0],null,null,{fest:1})};
S.teil('saeule');{const h=K.hoehe-1.24;a(zyl(.112,h-.12,nah?22:8,.01),KL,null,[0,-h/2-.02,0]);a(zyl(.155,.045,22,.008),KL,0x2c2f31,[0,-h+.028,0]);a(zyl(.128,.035,22,.008),'guss',null,[0,-h+.075,0]);if(nah){a(ring(.115,.007,6,24),'naht',null,[0,-h+.098,0],Z);for(const y of [-.42,-.78])a(ring(.114,.0035,5,24),KL,0x2a2d2f,[0,y,0],Z)}
  for(const z of [-.098,.098]){a(platte(rund([[-.12,-.18],[.13,-.18],[.10,.06],[.045,.115],[-.045,.115],[-.11,.05]],.03,3),null,.024,{f:.006,h:.006}),KL,null,[0,0,z-.012]);nahtL([0,-.17,z+(z>0?.014:-.014)],.22)}bolzen([0,0,0],.27,.036);
  for(const z of [-.115,.115])a(platte(rund([[-.09,-.06],[.05,-.06],[.05,.04],[-.09,.06]],.025,3),null,.028,{f:.006,h:.006}),KL,null,[.18,-.61,z-.014]);a(kb(.12,.10,.24,.01),KL,null,[.09,-.61,0]);bolzen([.2,-.62,0],.32,.022);
  if(nah){S.add(tafel(.10,.20,[260,116,60,60]),'blatt',null,[0,-.30,-.1145],[0,PI,0]);for(const z of [.03,-.02])a(rohr([[-.105,-h+.10,z],[-.135,-.6,z],[-.132,-.16,z],[-.095,.03,z]],.011,5,9),'seil');for(const y of [-.30,-.62])a(kb(.05,.022,.10,.005),'stahl',0x777b7d,[-.118,y,.005])}}
S.teil('arm1');{const u=[[-.09,-.075],[.5,-.092],[1.42,-.072],[1.5,-.072],[1.5,.055],[.45,.092],[-.05,.075]];a(platte(rund(u,[.04,.05,.05,.02,.03,.05,.04],3),null,.112,{f:.010,h:.010,n:nah?2:1}),KL,null,[0,0,-.056]);
  for(const z of [-.078,.078]){a(platte(rund([[1.28,.05],[1.5,.055],[1.73,-.12],[1.74,-.2],[1.68,-.265],[1.6,-.255],[1.28,-.06]],.03,3),null,.020,{f:.005,h:.005}),KL,null,[0,0,z-.010]);a(rkb(.13,.10,.022,.010,2),KL,null,[.45,-.09,z]);nahtL([.72,-.060,z*.77],.80,.016);nahtL([.72,.066,z*.77],.80,-.020)}
  for(const z of [-.032,.032])a(platte(rund([[-.07,-.07],[.07,-.07],[.045,.07],[-.045,.07]],.025,3),null,.014,{f:.004,h:.004}),KL,null,[.42,.13,z-.007]);
  bolzen([K.arm1,-K.knick,0],.23,.030);bolzen([.45,-.10,0],.32,.020);bolzen([.42,.15,0],.10,.016);if(nah){for(const s of [-1,1])S.add(tafel(.34,.07,LASTER.BLATT.F.gelb),'blatt',null,[1.02,-.006,s*.0595],[0,s>0?0:PI,0]);for(const z of [-.028,-.050])a(rohr([[.02,.108,z],[.18,.100,z],[.36,.107,z],[.52,.103,z],[.95,.088,z],[1.40,.072,z]],.0095,5,10),'seil');for(const x of [.24,.75,1.2])a(kb(.026,.030,.062,.005),'stahl',0x777b7d,[x,.100-(x>.5?(x-.45)*.036:0),-.039]);for(const q of [[.0,.082,.03],[1.62,-.02,.09]])a(kegel(.008,.004,.014,6),'stahl',0xb89a4a,q)}}
S.teil('arm2');{const l=K.arm2;a(kb(l-.02,.128,.108,.012),KL,null,[l/2,0,0]);a(platte(rund([[-.19,.05],[-.17,.075],[.12,.080],[.12,-.06],[-.04,-.055]],.018,3),null,.056,{f:.005,h:.005}),KL,null,[0,0,-.028]);a(zyl(.040,.11,14),KL,null,[0,0,0],Z);bolzen([-.167,.03,0],.09,.017);a(kb(.055,.150,.130,.010),KL,0x2c2f31,[l-.03,0,0]);for(const z of [-.05,.05]){nahtL([l*.52,.060,z],.82);nahtL([l*.52,-.060,z],.82)}if(nah)for(const z of [-.066,.066])for(const y of [-.04,.04])a(kegel(.008,.006,.007,6),'stahl',null,[l-.03,y,z],[z>0?PI/2:-PI/2,0,0]);
  a(zyl(.027,l-.24,12),KL,0x2c2f31,[l/2+.05,-.088,0],X);a(kb(.03,.05,.06,.006),KL,null,[.12,-.075,0]);a(kb(.03,.05,.06,.006),KL,null,[l-.10,-.075,0])}
S.teil('aus1');a(kb(1.07,.102,.084,.008),KL,0x4b4f52,[-.535,0,0]);a(kb(.040,.120,.102,.008),KL,0x2c2f31,[-.016,0,0]);a(stab(.0135,1.0,10),'chrom',null,[-.50,-.088,0],X);a(kb(.03,.075,.045,.006),KL,null,[-.012,-.070,0]);
S.teil('aus2');a(kb(1.07,.078,.062,.006),KL,0x5a5e61,[-.535,0,0]);a(rkb(.085,.105,.080,.014,2),KL,0x2c2f31,[-.022,-.008,0]);bolzen([-.02,-.048,0],.11,.014);
S.teil('kette');{const n=8,l=.043;for(let i=0;i<n;i++)a(ring(.0165,.0052,nah?5:3,nah?10:6),'stahl',0x8e9293,[0,-.02-i*l,0],[0,i%2?PI/2:0,0],[1,1.62,1]);
  a(rkb(.05,.05,.034,.012,1),'lackDunkel',0xb98a1e,[0,-.365,0]);a(zyl(.012,.05,10,.003),'stahl',null,[0,-.352,0],Z);const H=[];for(let i=0;i<=14;i++){const w=PI*.60-i/14*PI*1.42;H.push([Math.cos(w)*.043+(i<2?-.013*(2-i)/2+.013:0),-.437+Math.sin(w)*.047,0])}H.unshift([0,-.382,0]);a(rohr(H,.0125,nah?7:4,nah?18:10),'lackDunkel',0xb98a1e);a(kugel(.0125,8,6),'lackDunkel',0xb98a1e,H[H.length-1]);if(nah){a(platte(rund([[-.005,-.032],[.005,-.032],[.006,.032],[-.006,.032]],.003,2),null,.015,{f:.002,h:.002}),'stahl',0xc4c8c8,[-.030,-.413,-.0075],[0,0,-.34]);a(zyl(.005,.026,8),'stahl',null,[-.018,-.383,0],Z)}}
for(let i=0;i<2;i++){S.teil('zylH'+i);a(zyl(.038,.55,nah?18:7,.006),KL,0x2c2f31,[0,.275,0]);a(zyl(.044,.035,18,.006),KL,null,[0,.538,0]);if(nah){a(ring(.024,.006,6,16),'glatt',0x0e0d0b,[0,.557,0],Z);a(zyl(.033,.055,14),'guss',null,[0,0,0],Z);a(kegel(.012,.012,.03,8),'stahl',0xb89a4a,[.042,.05,0],X);a(rohr([[.056,.05,0],[.062,.10,0],[.050,.30,0],[.046,.50,0]],.006,4,6),'stahl')}S.teil('stgH'+i);a(stab(.0225,.56,nah?18:6),'chrom',null,[0,-.28,0]);a(zyl(.032,.055,14),'guss',null,[0,0,0],Z)}
S.teil('zylK');a(zyl(.036,.98,nah?18:7,.006),KL,0x2c2f31,[0,.49,0]);a(zyl(.042,.035,18,.006),KL,null,[0,.965,0]);if(nah){a(ring(.022,.006,6,16),'glatt',0x0e0d0b,[0,.985,0],Z);a(zyl(.030,.055,14),'guss',null,[0,0,0],Z);a(rohr([[.05,.08,0],[.052,.14,0],[.044,.5,0],[.042,.90,0]],.006,4,6),'stahl')}S.teil('stgK');a(stab(.020,.8,nah?18:6),'chrom',null,[0,-.4,0]);a(zyl(.030,.055,14),'guss',null,[0,0,0],Z);S.frei=false;
// ---------- Einfacher Innenraum (von außen durch die Scheiben zu sehen; in der Fahrersicht ersetzt ihn innen.js) ----------
S.teil('aufbau');S.marke=S.D.I.length;
a(rkb(1.88,.22,.30,.05,1),'kunst',null,[0,1.80,-1.88]);a(rkb(.52,.14,.12,.03,1),'kunst',null,[-.47,1.90,-1.76]);for(const x of [-.47,.47]){a(kb(.46,.22,.4,.02),'kunst',null,[x,1.24,-1.24]);a(rkb(.50,.14,.48,.05,1),'stoff',null,[x,1.40,-1.26],[.05,0,0]);a(rkb(.48,.58,.13,.05,1),'stoff',null,[x,1.70,-1.0],[.13,0,0]);a(rkb(.28,.16,.09,.035,1),'stoff',null,[x,2.07,-.955],[.1,0,0]);for(const k of [-.07,.07])a(stab(.007,.12,6),'stahl',null,[x+k,1.98,-.97])}
a(kb(1.7,.24,.3,.02),'kunst',null,[0,1.24,-.74]);a(rkb(1.74,.13,.36,.045,1),'stoff',null,[0,1.40,-.75]);a(rkb(1.74,.5,.09,.04,1),'stoff',null,[0,1.70,-.605],[.08,0,0]);
S.teil('lenkrad');a(ring(.215,.015,nah?8:4,nah?30:14),'glatt');a(zyl(.055,.045,14),'kunst',null,[0,0,-.005],Z);for(let i=0;i<4;i++){const w=PI/4+i*PI/2;a(kb(.045,.17,.014,.005),'kunst',null,[Math.sin(w)*-.12,Math.cos(w)*.12,-.004],[0,0,w])}}

// ==================== Alles Glas (eine Fläche) ====================
function glas(S,innen){S.frei=true;S.teil('aufbau');const q=(m,L,art,zd)=>{const p=L.map(l=>V(l[0],l[1],zd||0).applyMatrix4(m));p.forEach(einwaerts);const P=[];for(const i of [0,1,2,0,2,3])P.push(p[i].x,p[i].y,p[i].z);S.add(F.roh(P),art||'leuchte')};
  LASTER.STOFF.ST.front=LASTER.STOFF.ST.front||Object.assign({},LASTER.STOFF.ST.leuchte,{art:6});q(SCHR,versatz(WF,-.006),'front',.025);q(new THREE.Matrix4(),versatz(RF,-.006),null,-.52);
  for(const s of [-1,1])S.add(platte(rund([[-.122,-.103],[.122,-.103],[.122,.103],[-.122,.103]],.018,3),null,.006,{f:0,h:0}),'leuchte',null,[s*.60,1.37,-2.792]);
  for(const s of [-1,1])for(const [k,Fe] of [['v',FVL],['h',FHL]]){S.teil('tuer_'+k+(s<0?'l':'r'));q(an(s,1.0,0,0),versatz(Fe,-.006))}}

// ==================== Fernstufe ====================
function fern(S){const a=(...q)=>S.add(...q);S.teil('aufbau');const L=LASTER.STOFF.ST;const f=(w,h,d,x,y,z,st,c,la)=>a(kb(w,h,d,0),st,c,[x,y,z],null,null,null,la?{lampe:la}:null);
  a(haut([[-2.06,[[-1,1.1],[1,1.1],[1,1.94],[-1,1.94]]],[-.5,[[-1,1.1],[1,1.1],[1,1.94],[-1,1.94]]]]),'lack');{const v=[[-1,1.94,-2.06],[1,1.94,-2.06],[1,1.94,-.5],[-1,1.94,-.5],[-.95,2.6,-1.84],[.95,2.6,-1.84],[.95,2.6,-.5],[-.95,2.6,-.5]],P=[];for(const [i,j,k,l] of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]])for(const e of [i,k,j,i,l,k])P.push(...v[e]);a(F.roh(P),'glatt',0x2b3638)}
  for(const x of [-.96,.96]){f(.05,.68,.07,x,2.26,-1.165,'lack');f(.05,.68,.08,x,2.26,-.54,'lack');a(kb(.05,.70,.07),'lack',null,[x,2.26,-1.95],[.33,0,0])}f(1.99,.11,1.42,0,2.62,-1.17,'lack');a(haut([[-2.05,[[-.84,1.18],[.84,1.18],[.84,1.92],[-.84,1.92]]],[-2.75,[[-.80,1.05],[.80,1.05],[.80,1.72],[-.80,1.72]]]]),'lack');
  f(.8,.5,.03,0,1.385,-2.77,'glatt',0x0c0d0d);for(const x of [-.6,.6]){f(.24,.2,.03,x,1.37,-2.78,'leuchte',0xe4e8e8,1);f(.2,.05,.03,x,1.165,-2.78,'leuchte',0xc8701c,x<0?6:7);f(.36,.1,.04,x*1.39,1.095,2.94,'leuchte',0x96120f,3)}f(2.24,.24,.13,0,.92,-2.86,'lackDunkel');f(.85,.3,5.5,0,1.0,.1,'fahrwerk');
  for(const x of [-1,1]){for(const [z,r] of [[MV,.735],[MH,.655]])a(bogen(r,.06,.2,PI*.9,.42),'kunst',null,null,null,null,an(x,.73,RAD,z));f(.42,.42,.8,x*.8,.8,.17,'alu',0x7a7f81);f(.24,.36,.08,x*1.228,2.15,-2.03,'kunst');a(stab(.012,.5,4),'lackDunkel',null,[x*1.1,2.45,-1.95],[0,0,1.3])}
  f(2.1,.1,3.06,0,1.25,1.42,'holz');for(const x of [-1.07,1.07])f(.035,.45,3.0,x,1.525,1.42,'alu');for(const z of [-.1,2.95])f(2.16,.45,.035,0,1.525,z,'alu');f(.24,1.2,.24,-.72,1.75,-.3,'kranlack');f(1.7,.18,.14,.1,2.34,-.3,'kranlack');f(1.5,.13,.12,.2,2.14,-.3,'kranlack');a(stab(.045,.9,6),'kunst',null,[1.05,2.15,-2.07],[.24,0,0]);
  S.frei=true;for(let i=0;i<4;i++){S.teil('rad'+i);const m=new THREE.Matrix4().makeRotationZ(-PI/2);a(dreh([[.283,-.17],[.44,-.19],[.545,-.12],[.545,.12],[.44,.19],[.283,.17]],18),'reifen',null,null,null,null,m);a(dreh([[.29,.15],[.24,.03],[.12,.05],[.10,.13],[0,.14]],12),'felge',null,null,null,null,m)}}

// ==================== Knochen, Zusammenbau ====================
function bauen(){const st=LASTER.STOFF,uni=st.uni,g=new THREE.Group();g.name='laster';const nah=new THREE.Group();g.add(nah);const K=W.kran,KN={liste:[],index:{},gelenk:[],ort:[]};
const kn=(name,o,gel)=>{KN.index[name]=KN.liste.length;KN.liste.push(o);KN.gelenk.push(gel?1:0);return o},gr=(p,x,y,z)=>{const q=new THREE.Group();q.position.set(x||0,y||0,z||0);p.add(q);return q},T={};
kn('aufbau',nah);for(const [n,x,z] of [['vl',-1,-1.995],['vr',1,-1.995],['hl',-1,-1.13],['hr',1,-1.13]])T['tuer_'+n]=kn('tuer_'+n,gr(nah,x,1.2,z));const B=W.bett;for(const [n,x,z] of [['l',-1.115,0],['r',1.115,0],['h',0,B.z1+.062]])T['wand_'+n]=kn('wand_'+n,gr(nah,x,B.y-.03,z));
const lg=gr(nah,-.47,1.765,-1.545);lg.quaternion.setFromUnitVectors(V(0,0,1),V(0,.70,.714).normalize());kn('lenkrad',lg,1);
const raeder=[],achsen={};for(const [n,z] of [['achse_v',MV],['achse_h',MH]]){const A=kn(n,gr(nah,0,RAD,z),1);achsen[n]=A;for(const s of [-1,1]){const steer=gr(A,s*W.mass.spur/2,0,0),spin=gr(steer),r=gr(spin);if(s<0)r.rotation.y=PI;kn('rad'+raeder.length,r,1);raeder.push({steer,spin,front:z<0,netz:r})}}
const federn=[];for(const z of [MV,MH])for(const s of [-1,1]){const f=gr(nah,s*.52,.76,z);f.scale.y=.37;f.userData={s,vorn:z<0};kn('feder'+federn.length,f,1);federn.push(f)}
const stuetzen=[-1,1].map((s,i)=>kn('stuetze'+i,gr(nah,s*1.06,.62,-.41),1));
const kg=kn('saeule',gr(nah,K.x,K.hoehe,K.z),1),kran={dreh:kg};kran.arm1=kn('arm1',gr(kg),1);kran.arm2=kn('arm2',gr(kran.arm1,K.arm1,-K.knick,0),1);kran.aus1=kn('aus1',gr(kran.arm2),1);kran.aus2=kn('aus2',gr(kran.aus1),1);kran.kette=kn('kette',gr(nah),1);kran.zylH=[0,1].map(i=>[kn('zylH'+i,gr(kg),1),kn('stgH'+i,gr(kg),1)]);kran.zylK=[kn('zylK',gr(kran.arm1),1),kn('stgK',gr(kran.arm1),1)];
const wischer=[-.62,.22].map((x,i)=>{const h=gr(nah);h.applyMatrix4(SCHR);const w=gr(h,x,.012,-.020);return kn('wischer'+i,w,1)});
// Zeiger, Hebel, Pedale für die Fahrersicht
const zeiger={};for(const n of ['tacho','drehzahl','tank','temp'])zeiger[n]=kn('zeiger_'+n,gr(nah),1);const hebel=kn('blinkhebel',gr(nah,-.47,1.80,-1.55),1),gas=kn('gas',gr(nah),1),bremse=kn('bremse',gr(nah),1);LASTER.INNEN.orte&&LASTER.INNEN.orte({zeiger,hebel,gas,bremse,lg});
const M={g,nah,uni,teile:T,raeder,achsen,federn,stuetzen,kran,wischer,zeiger,hebel,pedal:{gas,bremse},lenk:{g:lg,q0:lg.quaternion.clone()},KN,FARBEN:st.FARBEN};LASTER.kran(M);g.updateMatrixWorld(true);KN.ort=KN.liste.map(o=>o.matrixWorld.clone());
const skel=new THREE.Skeleton(KN.liste,KN.ort.map(m=>m.clone().invert()));M.skelett=skel;
const netz=(geo,mat,name)=>{const m=new THREE.SkinnedMesh(geo,mat);m.name=name;m.raycast=()=>{};m.bindMode='attached';m.skeleton=skel;m.bindMatrix.identity();m.bindMatrixInverse.identity();m.customDepthMaterial=st.tiefe();return m};M.netz=netz;
const sammeln=f=>{const S=F.sammler(st.ST,KN);S.stand=()=>({p:S.punkte,i:S.D.I.length});S.kopie=(a,b,n)=>S.kopiere(a,b,KN.index[n]);f(S);const geo=S.fertig();return [geo,S]};M.sammeln=sammeln;
F.grob=false;const [g1,S1]=sammeln(S=>{fest(S,true);schlaeuche(S,M)});const A=netz(g1,st.material(),'nah');A.castShadow=A.receiveShadow=true;nah.add(A);A.userData.einfach=[S1.marke,S1.markeEnde];M.fest=A;{const I=g1.index.array,b=g1.attributes.aB.array,u=new Set(KN.liste.map((_,i)=>i).filter(i=>/^(rad|achse|feder)/.test(Object.keys(KN.index)[i]))),x=[],y=[],pp=g1.attributes.position.array;let mk=0;for(let i=0;i<I.length;i+=3){const unten=[0,1,2].every(k=>pp[I[i+k]*3+1]<1.04&&Math.abs(pp[I[i+k]*3])<.92),z=u.has(b[I[i]])||unten&&!b[I[i]]?y:x;z.push(I[i],I[i+1],I[i+2]);if(i+3===S1.marke)mk=x.length}g1.setIndex(new THREE.BufferAttribute(new Uint32Array(x.concat(y)),1));S1.marke=mk;M.marke=[mk,x.length]}M.dreiecke=g1.index.count/3;
const [g2]=sammeln(S=>glas(S));const Gl=netz(g2,st.glas(),'glas');Gl.renderOrder=3;nah.add(Gl);M.dreieckeGlas=g2.index.count/3;
F.grob=true;const [g3]=sammeln(S=>fest(S,false)),Mi=netz(g3,st.material(),'mittel');Mi.castShadow=Mi.receiveShadow=true;Mi.visible=false;nah.add(Mi);M.mittel=Mi;M.dreieckeMittel=g3.index.count/3;
const [g4]=sammeln(fern),Fe=netz(g4,st.material(),'fern');Fe.castShadow=true;Fe.visible=false;nah.add(Fe);M.fern=Fe;M.dreieckeFern=g4.index.count/3;F.grob=false;
const lade=new THREE.Group();lade.name='ladung';g.add(lade);M.lade=lade;M.glasNetz=Gl;
// Entfernungsstufe: 0 nah, 1 mittel, 2 fern
M.stufe=n=>{A.visible=n===0;Mi.visible=n===1;Gl.visible=n<2;Fe.visible=n===2;M.st=n};M.stufe(0);
// Fahrersicht: der einfache Innenraum entfällt (letzter Abschnitt der Fläche)
M.ohneInnen=j=>{g1.setDrawRange(0,j?S1.marke:Infinity)};
return Object.assign(M,{farbe(n){uni.uLack.value.set(...st.FARBEN[n])},
  tuer(n,k){const m=T['tuer_'+n],s=n[1]==='l'?-1:1;m.rotation.y=s*k*(n[0]==='v'?1.15:1.05)},
  wand(n,k){const m=T['wand_'+n];if(n==='h')m.rotation.x=k*3.1;else m.rotation.z=(n==='l'?1:-1)*k*3.1}})}

// ==================== Schläuche: hängen zwischen zwei Teilen, werden nur bei Kranbewegung neu gelegt ====================
// [Teil A, Ort, Richtung] → [Teil B, Ort, Richtung], Länge
const SCHL=[['saeule',[-.095,.03,.03],[0,1,0],'arm1',[.02,.108,-.028],[-1,.35,0],.46],['saeule',[-.095,.03,-.02],[0,1,0],'arm1',[.02,.108,-.050],[-1,.35,0],.48],['arm1',[1.40,.072,-.028],[1,-.05,0],'arm2',[-.10,.082,.0],[-.5,1,0],.66],['arm1',[1.40,.072,-.050],[1,-.05,0],'arm2',[.10,.082,-.03],[-.5,1,0],.80],['arm2',[.95,.068,.03],[1,.25,0],'aus1',[-.035,.060,.03],[-1,.8,0],.55]];
const SEG=14,RI=5;let leer=null;
function schlaeuche(S,M){S.markeEnde=S.D.I.length;S.teil('aufbau');S.frei=true;M.schl={start:S.punkte};for(const s of SCHL){const P=[],N=[],I=[],U=[];for(let i=0;i<=SEG;i++)for(let k=0;k<=RI;k++){P.push(i*.01,Math.cos(k/RI*2*PI)*.01,Math.sin(k/RI*2*PI)*.01);N.push(0,Math.cos(k/RI*2*PI),Math.sin(k/RI*2*PI));U.push(i/SEG*8,k/RI)}for(let i=0;i<SEG;i++)for(let k=0;k<RI;k++){const a=i*(RI+1)+k,b=a+RI+1;I.push(a,a+1,b,a+1,b+1,b)}S.add(F.roh(P,N,I,null,U),'seil')}
  // Der einfache Innenraum muss am Ende stehen: Schläuche davor einsortieren
  const D=S.D,sch=D.I.splice(S.markeEnde);D.I.splice(S.marke,0,...sch);const n=sch.length;S.marke+=n;S.markeEnde+=n;
  let altKey='';const mA=new THREE.Matrix4(),mB=new THREE.Matrix4(),lokal=(o,m)=>{m.identity();while(o&&o!==M.nah){o.updateMatrix();m.premultiply(o.matrix);o=o.parent}return m};
  // Reihenfolge der Eckpunkte: add() legt sie in der Reihenfolge der Dreiecke an → Zuordnung merken
  const ord=[];{let c=M.schl.start;for(let q=0;q<SCHL.length;q++){const seen=new Map();const I=[];for(let i=0;i<SEG;i++)for(let k=0;k<RI;k++){const a=i*(RI+1)+k,b=a+RI+1;I.push(a,a+1,b,a+1,b+1,b)}for(const i of I)if(!seen.has(i)){seen.set(i,c);ord.push([c,q,Math.floor(i/(RI+1)),i%(RI+1)]);c++}}M.schl.ende=c}
  M.schlauch=()=>{const q=M.kran.q||{},key=M.kran.dreh.rotation.y.toFixed(4)+M.kran.arm1.rotation.z.toFixed(4)+M.kran.arm2.rotation.z.toFixed(4)+M.kran.aus1.position.x.toFixed(3);if(key===altKey)return false;altKey=key;const G=M.fest.geometry,p=G.attributes.position,nn=G.attributes.normal,K=[];
    for(const [an1,pa,da,bn,pb,db,len] of SCHL){lokal(M.KN.liste[M.KN.index[an1]],mA);lokal(M.KN.liste[M.KN.index[bn]],mB);const A=V(...pa).applyMatrix4(mA),B=V(...pb).applyMatrix4(mB),u=V(...da).transformDirection(mA),v=V(...db).transformDirection(mB),d=A.distanceTo(B),h=Math.max(.05,Math.min(.55*len,.30*len+Math.max(0,len-d)*.42)),C=A.clone().addScaledVector(u,h),E=B.clone().addScaledVector(v,h),ha=Math.sqrt(Math.max(0,len*len-d*d))*.10;const L=[],kv=new THREE.CubicBezierCurve3(A,C,E,B);for(let i=0;i<=SEG;i++){const t=i/SEG,x=kv.getPoint(t);x.y-=ha*4*t*(1-t);L.push(x)}
      const R=[];let nv=V(0,0,1);if(Math.abs(u.z)>.8)nv=V(1,0,0);for(let i=0;i<=SEG;i++){const t=L[Math.min(SEG,i+1)].clone().sub(L[Math.max(0,i-1)]).normalize();nv=nv.clone().sub(t.clone().multiplyScalar(nv.dot(t))).normalize();R.push([L[i],nv,t.cross(nv)])}K.push(R)}
    for(const [c,q,i,k] of ord){const [m,a,b]=K[q][i],w=k/RI*2*PI,x=Math.cos(w),y=Math.sin(w),nx=a.x*x+b.x*y,ny=a.y*x+b.y*y,nz=a.z*x+b.z*y;p.setXYZ(c,m.x+nx*.0095,m.y+ny*.0095,m.z+nz*.0095);nn.array[c*4]=nx*127;nn.array[c*4+1]=ny*127;nn.array[c*4+2]=nz*127}
    const n=M.schl.ende-M.schl.start;p.updateRange={offset:M.schl.start*3,count:n*3};nn.updateRange={offset:M.schl.start*4,count:n*4};p.needsUpdate=nn.needsUpdate=true;return true}}
LASTER.modell=bauen;
})();
