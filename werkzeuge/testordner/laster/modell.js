'use strict';
// ===================== Geländelaster: Modell (ganz aus Formen im Code, kein Fremdmodell, keine Marke) =====================
// LASTER.modell() → {g, lack, uni, teile, tueren, waende, raeder, achsen, federn, kran, stuetzen, fern, dreiecke}
// Ein einziges Material für alles Undurchsichtige: Farbe je Eckpunkt, Rauheit/Art in aP.w (0–1 = Teil, 2–3 = Lack, 4 = Scheinwerfer, 5 = Rücklicht).
// Schmutz rechnet der Shader aus der Lage am Fahrzeug (aP.xyz): unten viel, oben kaum. Vorne = −z, Boden y = 0.
(()=>{
const W=LASTER.W,V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI;
const FARBEN={creme:[.77,.73,.62],gruen:[.215,.27,.165]};
const DK=0x34373a,DKK=0x222426,GUM=0x1d1d1c,FEL=0x3b3e40,STAHL=0x8d9294,INN=0x2b2c2d,SITZ=0x4a4238,SCHWARZ=0x141516,HOLZ=0x63594b;
const LACK=2.55,MATT=.88,HALB=.6,GUMMI=.97,LAMPE=4.5,ROT=5.5;

// ---------- Grundformen ----------
// Kasten mit gebrochenen Kanten (44 Dreiecke), flache Flächen
function kb(w,h,d,r){r=Math.min(r==null?.012:r,w*.45,h*.45,d*.45);const H=[w/2,h/2,d/2],P=[],N=[];
  const e=(s,ax)=>[0,1,2].map(i=>s[i]*(i===ax?H[i]:H[i]-r)),flaeche=L=>{const a=V(...L[0]),n=V(...L[1]).sub(a).cross(V(...L[2]).sub(a)).normalize(),m=L.reduce((q,p)=>q.add(V(...p)),V(0,0,0)).divideScalar(L.length);if(n.dot(m)<0){L.reverse();n.negate()}
    for(let i=1;i<L.length-1;i++)for(const p of [L[0],L[i],L[i+1]]){P.push(...p);N.push(n.x,n.y,n.z)}};
  for(let a=0;a<3;a++)for(const s of [-1,1]){const b=(a+1)%3,c=(a+2)%3,L=[];for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const q=[0,0,0];q[a]=s;q[b]=i;q[c]=j;L.push(e(q,a))}flaeche(L);
    for(const t of [-1,1]){const K=[];for(const k of [-1,1]){const q=[0,0,0];q[a]=s;q[b]=t;q[c]=k;K.push(q)}flaeche([e(K[0],a),e(K[1],a),e(K[1],b),e(K[0],b)])}}
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])flaeche([0,1,2].map(a=>e([x,y,z],a)));
  return roh(P,N)}
function roh(P,N){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(N)g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));else g.computeVertexNormals();return g}
const zyl=(r1,r2,h,n,offen)=>new THREE.CylinderGeometry(r1,r2,h,n||12,1,!!offen);
const rohr=(L,r,n,seg)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map(p=>V(...p)),false,'catmullrom',.12),seg||L.length*4,r,n||7,false);
const dreh=(L,n)=>new THREE.LatheGeometry(L.map(p=>new THREE.Vector2(p[0],p[1])),n||24);
// Platte aus Umriss (x,y) mit Löchern, Dicke nach +z
function platte(P,L,d,f){const s=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],p[1])));for(const l of L||[])s.holes.push(new THREE.Path(l.map(p=>new THREE.Vector2(p[0],p[1]))));f=f==null?.006:f;const g=new THREE.ExtrudeGeometry(s,{depth:d-2*f,bevelEnabled:f>0,bevelThickness:f,bevelSize:f,bevelOffset:-f,bevelSegments:1,curveSegments:14});g.translate(0,0,f);return g}
// Umriss nach innen (a>0) oder außen versetzen
function versatz(P,a){let fl=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];fl+=p[0]*q[1]-q[0]*p[1]});const s=fl>0?1:-1,n=P.length;return P.map((p,i)=>{const o=P[(i+n-1)%n],q=P[(i+1)%n],e1=[p[0]-o[0],p[1]-o[1]],e2=[q[0]-p[0],q[1]-p[1]],l1=Math.hypot(...e1),l2=Math.hypot(...e2),n1=[-e1[1]/l1*s,e1[0]/l1*s],n2=[-e2[1]/l2*s,e2[0]/l2*s],k=1+n1[0]*n2[0]+n1[1]*n2[1];return [p[0]+(n1[0]+n2[0])/k*a,p[1]+(n1[1]+n2[1])/k*a]})}
// Körper aus Querschnitten [[z,[[x,y]…]]…], flach schattiert, geschlossen
function koerper(S){const P=[],m=V(0,0,0);let c=0;for(const [z,L] of S)for(const p of L){m.add(V(p[0],p[1],z));c++}m.divideScalar(c);const tri=(a,b,d)=>{const n=b.clone().sub(a).cross(d.clone().sub(a)),q=a.clone().add(b).add(d).divideScalar(3).sub(m);n.dot(q)<0?P.push(a,d,b):P.push(a,b,d)};
  for(let i=1;i<S.length;i++){const A=S[i-1],B=S[i],n=A[1].length;for(let k=0;k<n;k++){const l=(k+1)%n,a=V(...A[1][k],A[0]),b=V(...A[1][l],A[0]),d=V(...B[1][l],B[0]),e=V(...B[1][k],B[0]);tri(a,b,d);tri(a,d,e)}}
  for(const E of [S[0],S[S.length-1]])for(let k=1;k<E[1].length-1;k++)tri(V(...E[1][0],E[0]),V(...E[1][k],E[0]),V(...E[1][k+1],E[0]));
  return roh(P.flatMap(p=>[p.x,p.y,p.z]))}

// ---------- Sammler: je beweglichem Teil EINE Fläche ----------
function sammler(){const T={};let cur=null;const c=new THREE.Color(),v=V(),n=V(),nm=new THREE.Matrix3(),o=new THREE.Object3D();
  const S={form:null,
    teil(name,px,py,pz,hoch){cur=T[name]||(T[name]={P:[],N:[],C:[],A:[],I:[],px:px||0,py:py||0,pz:pz||0,hoch:hoch||0});return S},
    add(g,farbe,art,p,r,s,mat){o.position.set(...(p||[0,0,0]));o.rotation.set(...(r||[0,0,0]));const k=s||[1,1,1];o.scale.set(...k);o.updateMatrix();const m=mat?mat.clone().multiply(o.matrix):o.matrix,neg=m.determinant()<0,t=cur,b=t.P.length/3,pa=g.attributes.position,na=g.attributes.normal;nm.getNormalMatrix(m);c.set(farbe);
      for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(m);if(S.form)S.form(v);n.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();t.P.push(v.x-t.px,v.y-t.py,v.z-t.pz);t.N.push(n.x,n.y,n.z);t.C.push(c.r,c.g,c.b);t.A.push(v.x,v.y+t.hoch,v.z,art)}
      const ix=g.index,z=ix?ix.count:pa.count;for(let i=0;i<z;i+=3){const a=ix?ix.getX(i):i,d=ix?ix.getX(i+1):i+1,e=ix?ix.getX(i+2):i+2;neg?t.I.push(b+a,b+e,b+d):t.I.push(b+a,b+d,b+e)}return S},
    spiegel(fn){for(const s of [-1,1])fn(s,(g,f,a,p,r,k)=>S.add(g,f,a,p,r,k,new THREE.Matrix4().makeScale(s,1,1)))},
    netz(name,mat){const t=T[name],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(t.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(t.N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(t.C,3));g.setAttribute('aP',new THREE.Float32BufferAttribute(t.A,4));g.setIndex(t.I);const m=new THREE.Mesh(g,mat);m.name=name;m.position.set(t.px,t.py,t.pz);m.castShadow=m.receiveShadow=true;S.dreiecke+=t.I.length/3;return m},T,dreiecke:0};return S}

// ---------- Material: Lack, Teile, Lampen, Schmutz ----------
function material(uni){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0});
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,uni);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aP;varying vec4 vAP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAP=aP;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec4 vAP;uniform vec3 uLack;uniform vec3 uMatsch;uniform float uSchmutz;uniform float uLicht;uniform float uBrems;float lSch=0.;
float lH(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float lN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(lH(i),lH(i+vec3(1,0,0)),f.x),mix(lH(i+vec3(0,1,0)),lH(i+vec3(1,1,0)),f.x),f.y),mix(mix(lH(i+vec3(0,0,1)),lH(i+vec3(1,0,1)),f.x),mix(lH(i+vec3(0,1,1)),lH(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
    .replace('#include <color_fragment>',`#include <color_fragment>
 float lA=vAP.w,lF=step(1.5,lA)*step(lA,3.5);vec3 lq=vAP.xyz+vec3(20.);float n1=lN(lq*2.7),n2=lN(lq*11.),n3=lN(lq*37.);
 if(lF>.5)diffuseColor.rgb*=uLack*(.95+.08*n1);
 float hh=vAP.y+(n1-.5)*.75+(n2-.5)*.25;
 lSch=clamp((1.-smoothstep(.62,1.62,hh))*(.42+.5*n2)+(1.-smoothstep(.9,2.1,hh))*smoothstep(.70,.86,n3)*.55+.05*n2,0.,.92)*uSchmutz;
 if(lA>3.5)lSch*=.35;
 diffuseColor.rgb=mix(diffuseColor.rgb,uMatsch*(.75+.5*n2),lSch);`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(fract(vAP.w),.97,min(1.,lSch*1.4));')
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(vAP.w>4.9)totalEmissiveRadiance+=vec3(1.,.09,.05)*(uLicht*.45+uBrems*.8);else if(vAP.w>3.9)totalEmissiveRadiance+=vec3(1.,.95,.8)*uLicht*1.1;')};
  return m}

// ---------- Rad: Grobstollen, tiefe Felge ----------
function rad(S,name){const R=W.mass.rad,B=W.mass.reifen/2;S.teil(name);const m=new THREE.Matrix4().makeRotationZ(-PI/2);   // Lathe-Achse y → x
  const add=(g,f,a,p,r,s)=>S.add(g,f,a,p,r,s,m);
  add(dreh([[.285,-B*.86],[.33,-B*.98],[.43,-B],[.495,-B*.9],[.515,-B*.6],[.518,0],[.515,B*.6],[.495,B*.9],[.43,B],[.33,B*.98],[.285,B*.86]],36),GUM,GUMMI);
  // Stollen: zwei Reihen, schräg versetzt, dazu Schulterblöcke
  for(let i=0;i<18;i++)for(const s of [-1,1]){const w=(i+(s>0?.5:0))/18*2*PI,q=new THREE.Matrix4().makeRotationX(w),t=(g,x,y,ry)=>S.add(g,GUM,GUMMI,[x,y,0],[0,ry,0],null,q);
    t(kb(.155,.05,.082,.008),s*.082,R-.025-.004,s*.5);t(kb(.035,.11,.075,.008),s*(B-.004),R-.082,0)}
  // Felge: außen = +x
  add(dreh([[.285,-B*.8],[.27,-B*.5],[.262,.02],[.285,B*.86]],28),FEL,HALB);add(dreh([[.286,B*.86],[.298,B*.94],[.288,B*.99],[.272,B*.84],[.262,.05],[.2,.035],[.165,.075],[.105,.085],[.10,.13],[.055,.14],[0,.14]],28),FEL,HALB);
  add(dreh([[0,-B*.45],[.262,-B*.45]],20),DKK,MATT);
  for(let i=0;i<8;i++){const w=i/8*2*PI;S.add(zyl(.014,.014,.03,6),STAHL,.5,[.078,Math.cos(w)*.185,Math.sin(w)*.185],[0,0,PI/2])}
  for(let i=0;i<6;i++){const w=(i+.5)/6*2*PI;S.add(zyl(.034,.034,.012,10),SCHWARZ,MATT,[.048,Math.cos(w)*.232,Math.sin(w)*.232],[0,0,PI/2])}}

function achse(S,name,vorn){S.teil(name,0,0,0,W.mass.rad);const a=(...q)=>S.add(...q);
  a(zyl(.062,.062,1.42,12),DK,MATT,[0,.12,0],[0,0,PI/2]);a(new THREE.SphereGeometry(.165,16,10),DK,MATT,[.1,.11,0],null,[1,1,.92]);a(zyl(.12,.12,.14,14),DKK,MATT,[.1,.11,vorn?.16:-.16],[PI/2,0,0]);a(zyl(.105,.13,.2,14),DK,MATT,[.22,.11,0],[0,0,PI/2]);
  S.spiegel((s,b)=>{b(kb(.1,.36,.2,.03),DK,MATT,[.7,.06,0]);b(zyl(.2,.2,.09,18),DKK,MATT,[.785,0,0],[0,0,PI/2]);b(kb(.05,.05,.72,.012),DK,MATT,[.42,.02,vorn?.42:-.42],[vorn?-.42:.42,0,0]);b(kb(.13,.03,.16,.008),DK,MATT,[.55,.195,0])});
  a(zyl(.018,.018,1.36,8),STAHL,.55,[0,.02,vorn?-.2:.2],[0,0,PI/2]);if(vorn)a(zyl(.028,.028,.5,8),DKK,MATT,[-.25,.05,-.23],[0,0,PI/2]);
  a(zyl(.035,.035,1.05,10),DKK,MATT,[.1,.2,vorn?.72:-.72],[vorn?PI/2+.15:PI/2-.15,0,0]);}

// ---------- Umrisse der Kabine von der Seite (z,y) ----------
const SEITE=[[-1.70,1.10],[-.50,1.10],[-.50,2.58],[-1.84,2.58],[-2.06,1.94],[-2.06,1.30],[-1.90,1.24]],
  TVL=[[-1.65,1.16],[-1.20,1.16],[-1.20,2.50],[-1.815,2.50],[-1.995,1.95],[-1.995,1.36],[-1.86,1.29]],THL=[[-1.13,1.16],[-.57,1.16],[-.57,2.50],[-1.13,2.50]],
  FVL=[[-1.27,1.965],[-1.27,2.43],[-1.775,2.43],[-1.925,1.965]],FHL=[[-1.065,1.965],[-.635,1.965],[-.635,2.43],[-1.065,2.43]];
const YZ=new THREE.Matrix4().set(0,0,1,0, 0,1,0,0, 1,0,0,0, 0,0,0,1);   // (z,y,Dicke) → (x,y,z)
const einwaerts=v=>{if(v.y>1.94)v.x*=1-(v.y-1.94)*.085};

function bauen(){
const S=sammler(),uni={uLack:{value:V(...FARBEN.creme)},uMatsch:{value:V(.30,.235,.165)},uSchmutz:{value:.72},uLicht:{value:0},uBrems:{value:0}};
const mat=material(uni),glasM=new THREE.MeshStandardMaterial({color:0x9db4b9,roughness:.12,metalness:0,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide});
// ==================== Rahmen, Motor, Anbauteile ====================
S.teil('aufbau');const a=(...q)=>S.add(...q);
S.spiegel((s,b)=>{b(kb(.07,.19,5.5,.01),DK,MATT,[.38,.98,.06]);b(kb(.07,.1,2.95,.01),DKK,MATT,[.38,1.13,1.42])});
for(const z of [-2.6,-1.55,-.75,.3,.95,1.7,2.35,2.75])a(kb(.72,.12,.09,.01),DK,MATT,[0,.98,z]);
a(koerper([[-2.72,[[-.4,.78],[.4,.78],[.44,1.3],[-.44,1.3]]],[-2.1,[[-.42,.7],[.42,.7],[.46,1.62],[-.46,1.62]]],[-1.7,[[-.3,.72],[.3,.72],[.33,1.08],[-.33,1.08]]]]),DKK,MATT);
a(kb(.4,.3,.75,.05),DKK,MATT,[.05,.86,-.95]);a(zyl(.045,.045,.95,8),DKK,MATT,[.1,.8,-.1],[PI/2-.1,0,0]);
// Tank links, Luftkessel und Batteriekasten rechts, Trittstufen, Auspuff
a(kb(.44,.46,.78,.07),DK,HALB,[-.76,.82,.12]);for(const z of [-.12,.36])a(kb(.46,.48,.035,.07),DKK,MATT,[-.76,.82,z]);a(zyl(.05,.05,.05,14),DKK,MATT,[-.86,1.07,.0]);a(kb(.3,.05,.6,.01),DK,MATT,[-.53,1.05,.12]);
for(const [y,x] of [[.98,.84],[.74,.84]]){a(zyl(.105,.105,.74,16),DK,HALB,[x,y,.1],[PI/2,0,0]);for(const e of [-1,1])a(new THREE.SphereGeometry(.105,16,6),DK,HALB,[x,y,.1+e*.37],null,[1,1,.4]);for(const z of [-.12,.32])a(zyl(.11,.11,.03,16),DKK,MATT,[x,y,z],[PI/2,0,0])}
a(kb(.28,.05,.7,.01),DK,MATT,[.56,.92,.1]);a(kb(.4,.3,.42,.02),DK,MATT,[.62,.86,-.85]);
S.spiegel((s,b)=>{b(kb(.24,.03,.62,.008),DKK,MATT,[.98,.82,-1.02]);for(const z of [-1.28,-.76])b(kb(.03,.32,.04,.006),DK,MATT,[.9,.98,z]);b(kb(.2,.03,.5,.008),DKK,MATT,[1.0,.55+.04,-1.02]);for(const z of [-1.22,-.82])b(kb(.02,.24,.03,.005),DK,MATT,[.95,.71,z])});
a(rohr([[-.2,.72,-1.4],[-.3,.68,-.6],[-.56,.66,.62],[-.62,.66,.85],[-1.0,.62,.85]],.04,8,18),DKK,MATT);a(zyl(.1,.1,.5,14),DK,MATT,[-.32,.68,-.25],[PI/2,0,0]);
// Stoßstange, Unterfahrschutz, Schutzgitter, Abschlepphaken
a(kb(2.2,.22,.13,.03),DK,HALB,[0,.92,-2.825]);a(kb(1.1,.03,.5,.01),DKK,MATT,[0,.76,-2.62],[.35,0,0]);S.spiegel((s,b)=>{b(kb(.1,.07,.06,.015),STAHL,.6,[.62,.92,-2.88]);b(kb(.2,.05,.3,.01),DK,MATT,[.4,.92,-2.68]);
  b(rohr([[.36,1.0,-2.83],[.36,1.30,-2.865],[.36,1.62,-2.865],[.34,1.7,-2.84]],.021,8,14),DKK,HALB)});
a(rohr([[-.92,1.02,-2.83],[-.92,1.5,-2.862],[-.84,1.6,-2.865],[.84,1.6,-2.865],[.92,1.5,-2.862],[.92,1.02,-2.83]],.024,8,40),DKK,HALB);for(const y of [1.18,1.40])a(zyl(.016,.016,1.84,8),DKK,HALB,[0,y,-2.862],[0,0,PI/2]);
// Kotflügel: runde Bögen
const bogen=(r,d,w0,w1,br)=>{const P=[],n=16;for(let i=0;i<=n;i++){const w=w0+(w1-w0)*i/n;P.push([Math.cos(w)*r,Math.sin(w)*r])}for(let i=n;i>=0;i--){const w=w0+(w1-w0)*i/n;P.push([Math.cos(w)*(r-d),Math.sin(w)*(r-d)])}return platte(P,null,br,0)};
S.spiegel((s,b)=>{const m=(x,z)=>new THREE.Matrix4().makeScale(s,1,1).multiply(new THREE.Matrix4().makeTranslation(x,W.mass.rad,z)).multiply(YZ);
  S.add(bogen(.725,.025,.12,PI*.93,.42),DK,MATT,null,null,null,m(.725,W.mass.vorn));S.add(bogen(.74,.055,.12,PI*.93,.02),DKK,MATT,null,null,null,m(1.13,W.mass.vorn));
  S.add(bogen(.665,.02,.25,PI*.92,.40),DK,MATT,null,null,null,m(.71,W.mass.hinten));S.add(bogen(.675,.045,.25,PI*.92,.018),DKK,MATT,null,null,null,m(1.095,W.mass.hinten));
  b(kb(.36,.34,.015,.004),SCHWARZ,GUMMI,[.92,.6,2.06]);b(kb(.03,.2,.03,.005),DK,MATT,[.8,1.0,2.04]);
  // Heck: Leuchten, Unterfahrschutz
  b(kb(.34,.12,.07,.012),DKK,MATT,[.82,1.1,2.9]);b(kb(.13,.085,.02,.006),0x8a1510,ROT,[.9,1.1,2.94]);b(kb(.1,.085,.02,.006),0xb06018,.5,[.76,1.1,2.94]);b(kb(.05,.2,.05,.008),DK,MATT,[.5,.88,2.82])});
a(kb(1.9,.09,.07,.012),DK,MATT,[0,.76,2.84]);a(kb(.2,.14,.1,.02),DKK,MATT,[0,.93,2.86]);a(zyl(.03,.03,.14,10),STAHL,.5,[0,.96,2.92]);
// ==================== Haube und Front ====================
const hs=(b,y,u)=>[[-b,u],[b,u],[b,y-.05],[b-.07,y],[-b+.07,y],[-b,y-.05]];
a(koerper([[-2.05,hs(.84,1.93,1.18)],[-2.62,hs(.80,1.80,1.18)],[-2.72,hs(.795,1.745,1.18)]]),0xffffff,LACK);
a(kb(.9,.022,.44,.008),0xf4f4f4,LACK,[0,1.884,-2.3],[-.226,0,0]);for(let i=0;i<4;i++)a(kb(.5,.012,.025,.004),SCHWARZ,MATT,[0,1.9+.0-(.05*i)*.23,-2.2-.05*i],[-.226,0,0]);
S.spiegel((s,b)=>{for(let i=0;i<5;i++)b(kb(.012,.03,.3,.004),SCHWARZ,MATT,[.822-.003*i,1.66-.055*i,-2.34],null);b(kb(.02,.07,.05,.006),DKK,MATT,[.80,1.76,-2.5])});
// Maske mit eigenem Kühlergrill: Trapez mit Streckgitter und drei Querstegen, mittig eine glatte Strebe
a(platte([[-.80,1.04],[.80,1.04],[.80,1.66],[.74,1.735],[-.74,1.735],[-.80,1.66]],[[[-.40,1.13],[.40,1.13],[.33,1.62],[-.33,1.62]]],.075,.012),0xffffff,LACK,[0,0,-2.79]);
a(platte([[-.41,1.12],[.41,1.12],[.34,1.63],[-.34,1.63]],null,.02,0),SCHWARZ,MATT,[0,0,-2.735]);
for(let i=-7;i<=7;i++)for(const s of [-1,1]){const x0=i*.055,L=.50;const cx=Math.max(-.32,Math.min(.32,x0));if(Math.abs(x0)<.33)a(kb(.009,L,.008,.002),0x4b4f52,MATT,[cx*.92,1.375,-2.752],[0,0,s*.13])}
for(const [y,b] of [[1.25,.385],[1.375,.365],[1.5,.348]])a(kb(b*2,.034,.026,.007),DK,HALB,[0,y,-2.772]);a(kb(.085,.5,.034,.01),0xffffff,LACK,[0,1.375,-2.778]);
S.spiegel((s,b)=>{b(kb(.27,.25,.05,.02),DKK,MATT,[.60,1.37,-2.785]);b(kb(.21,.19,.02,.012),0xe9ebe6,LAMPE,[.60,1.37,-2.808]);for(const x of [-.06,.06])b(kb(.008,.18,.006,.002),0xb9bdbb,.3,[.60+x,1.37,-2.818]);b(kb(.2,.07,.03,.01),0xc8741c,.4,[.60,1.175,-2.79])});
// ==================== Kabine (hohl) ====================
S.form=einwaerts;
S.spiegel((s,b)=>{const m=x=>new THREE.Matrix4().makeScale(s,1,1).multiply(new THREE.Matrix4().makeTranslation(x,0,0)).multiply(YZ);
  S.add(platte(SEITE,[TVL,THL],.05,.008),0xffffff,LACK,null,null,null,m(.97));
  for(const t of [TVL,THL])S.add(platte(versatz(t,-.004),[versatz(t,.03)],.012,0),SCHWARZ,GUMMI,null,null,null,m(.962));
  b(kb(.035,.05,1.36,.012),0xe8e8e8,LACK,[1.025,2.545,-1.18]);b(kb(.02,.06,1.18,.006),DKK,MATT,[1.02,1.125,-1.08])});
S.form=null;
// Rückwand, Windschutzscheiben-Rahmen, Stirnwand, Boden, Dach
S.form=einwaerts;
const rf=[[-.62,1.98],[.62,1.98],[.62,2.42],[-.62,2.42]];a(platte([[-1.0,1.10],[1.0,1.10],[1.0,2.58],[-1.0,2.58]],[rf],.05,.008),0xffffff,LACK,[0,0,-.55]);a(platte(versatz(rf,-.025),[versatz(rf,.012)],.066,.004),SCHWARZ,GUMMI,[0,0,-.558]);
const schr=new THREE.Matrix4().makeTranslation(0,1.94,-2.06).multiply(new THREE.Matrix4().makeRotationX(Math.atan2(.22,.64))),wf=[[-.90,.055],[.90,.055],[.90,.60],[-.90,.60]];
S.add(platte([[-1.0,0],[1.0,0],[1.0,.677],[-1.0,.677]],[wf],.05,.008),0xffffff,LACK,null,null,null,schr);S.add(platte(versatz(wf,-.028),[versatz(wf,.012)],.066,.004),SCHWARZ,GUMMI,[0,0,-.008],null,null,schr);
a(kb(2.02,.66,.05,.012),0xffffff,LACK,[0,1.615,-2.04]);
a(kb(1.955,.10,1.41,.04),0xffffff,LACK,[0,2.612,-1.165]);S.form=null;for(const x of [-.62,-.31,0,.31,.62])a(kb(.07,.022,1.14,.01),0xf6f6f6,LACK,[x,2.665,-1.15]);
S.spiegel((s,b)=>{b(kb(.015,.02,1.36,.004),DKK,MATT,[.985,2.578,-1.165])});
a(kb(1.94,.05,1.25,.01),INN,GUMMI,[0,1.105,-1.14]);a(kb(1.94,.03,.42,.008),INN,GUMMI,[0,1.22,-1.87],[.52,0,0]);a(kb(1.92,.02,1.2,.005),0xb8b4a6,MATT,[0,2.545,-1.15],null,[.95,1,1]);
// Scheibenwischer
for(const x of [-.5,.42]){S.add(kb(.012,.012,.02,.002),SCHWARZ,MATT,[x,.03,-.02],null,null,schr);S.add(kb(.5,.014,.012,.003),SCHWARZ,MATT,[x+.18,.075,-.018],[0,0,.08],null,schr);S.add(kb(.012,.1,.012,.003),SCHWARZ,MATT,[x+.1,.045,-.022],[0,0,-1.1],null,schr)}
// Ansaugrohr rechts neben der Scheibe
a(rohr([[.78,1.62,-2.3],[.93,1.66,-2.28],[1.03,1.74,-2.2],[1.055,1.92,-2.13],[1.045,2.2,-2.06],[1.02,2.6,-1.955]],.044,10,26),DKK,HALB);a(kb(.12,.17,.16,.03),DKK,HALB,[1.02,2.69,-1.945]);for(let i=0;i<4;i++)a(kb(.095,.012,.01,.002),SCHWARZ,MATT,[1.02,2.64+i*.032,-2.028]);a(kb(.05,.03,.05,.006),DK,MATT,[1.0,2.3,-2.02]);
// Spiegel
S.spiegel((s,b)=>{b(rohr([[1.0,1.9,-2.02],[1.2,1.88,-2.06],[1.235,1.93,-2.06],[1.235,2.42,-2.02],[1.2,2.46,-1.98],[.97,2.44,-1.9]],.012,6,24),SCHWARZ,HALB);b(kb(.23,.36,.055,.02),SCHWARZ,HALB,[1.225,2.18,-2.03]);b(kb(.195,.32,.006,.002),0x9fb0b6,.12,[1.225,2.18,-2.0]);b(kb(.19,.13,.05,.018),SCHWARZ,HALB,[1.225,1.91,-2.05]);b(kb(.16,.1,.006,.002),0x9fb0b6,.12,[1.225,1.91,-2.022])});
// ==================== Innenraum ====================
a(kb(1.9,.2,.26,.03),INN,MATT,[0,1.80,-1.89]);a(kb(1.88,.03,.3,.01),0x363839,MATT,[0,1.905,-1.88],[.06,0,0]);a(kb(.56,.18,.1,.03),0x242526,MATT,[-.47,1.88,-1.76],[-.35,0,0]);a(kb(.42,.2,.05,.012),0x323435,MATT,[.12,1.77,-1.75]);a(kb(.44,.15,.03,.01),0x323435,MATT,[.62,1.79,-1.755]);
for(let i=0;i<4;i++){a(zyl(.016,.016,.03,10),0x111111,MATT,[-.03+i*.1,1.72,-1.72],[PI/2,0,0]);a(kb(.04,.025,.02,.004),i===1?0xb5651d:0x55585a,MATT,[-.03+i*.1,1.80,-1.722])}
for(const x of [-.47,.47]){a(kb(.46,.22,.4,.02),INN,MATT,[x,1.24,-1.24]);a(kb(.5,.12,.48,.045),SITZ,.95,[x,1.40,-1.26],[.05,0,0]);a(kb(.48,.56,.12,.05),SITZ,.95,[x,1.70,-1.0],[.13,0,0]);a(kb(.28,.15,.08,.035),SITZ,.95,[x,2.06,-.955],[.1,0,0]);for(const k of [-.012,.012])a(kb(.012,.12,.012,.003),STAHL,.5,[x+k*6,1.98,-.97])}
a(kb(1.7,.24,.3,.02),INN,MATT,[0,1.24,-.74]);a(kb(1.74,.11,.36,.04),SITZ,.95,[0,1.40,-.75]);a(kb(1.74,.5,.08,.035),SITZ,.95,[0,1.70,-.605],[.08,0,0]);
a(zyl(.012,.014,.42,8),STAHL,.5,[-.1,1.36,-1.52],[.25,0,0]);a(new THREE.SphereGeometry(.028,10,8),SCHWARZ,HALB,[-.1,1.565,-1.47]);a(kb(.22,.12,.34,.03),INN,MATT,[-.02,1.18,-1.55]);
for(const x of [-.62,-.47,-.34])a(kb(.06,.09,.02,.006),DKK,MATT,[x,1.42,-1.86],[-.5,0,0]);
a(zyl(.024,.03,.34,10),INN,MATT,[-.47,1.70,-1.69],[.93,0,0]);
// ==================== Pritsche: Boden, Stirnwand, Eckpfosten ====================
const B=W.bett,BL=B.z1-B.z0,BM=(B.z0+B.z1)/2;
a(kb(2.18,.035,BL+.08,.006),DKK,MATT,[0,B.y-.055,BM]);const nB=10,bb=(B.x1-B.x0)/nB;for(let i=0;i<nB;i++)a(kb(bb-.007,.036,BL-.002,.005),[0x63594b,0x5b5246,0x6a6051,0x575047][(i*7)%4],GUMMI,[B.x0+bb*(i+.5),B.y-.018,BM]);
S.spiegel((s,b)=>{b(kb(.055,.11,BL+.09,.01),DK,MATT,[1.078,B.y-.055,BM]);for(let i=0;i<4;i++)b(zyl(.018,.018,.012,8),STAHL,.5,[.96,B.y+.002,.35+i*.72])});a(kb(2.2,.11,.05,.01),DK,MATT,[0,B.y-.055,B.z1+.022]);
for(const z of [.12,.66,1.9,2.45,2.8])a(kb(2.0,.075,.06,.008),DK,MATT,[0,1.19,z]);
a(kb(2.2,B.wand+.02,.04,.008),0xffffff,LACK,[0,B.y+B.wand/2,B.z0-.022]);for(const x of [-.8,-.27,.27,.8])a(kb(.06,B.wand-.02,.018,.006),0xf3f3f3,LACK,[x,B.y+B.wand/2,B.z0-.046]);a(kb(2.2,.035,.055,.01),DK,MATT,[0,B.y+B.wand+.02,B.z0-.022]);
S.spiegel((s,b)=>{b(kb(.05,B.wand+.06,.045,.008),DK,MATT,[1.078,B.y+B.wand/2,B.z1+.024]);b(kb(.05,B.wand+.06,.045,.008),DK,MATT,[1.078,B.y+B.wand/2,B.z0-.03])});
// Kran-Bock
a(kb(.9,.1,.26,.015),DK,MATT,[0,1.10,W.kran.z]);a(kb(.36,.24,.29,.03),DK,MATT,[W.kran.x,1.15,W.kran.z]);a(kb(.3,.1,.24,.015),DK,MATT,[-.5,1.10,W.kran.z]);S.spiegel((s,b)=>{b(kb(.74,.09,.1,.012),DK,MATT,[.72,.985,-.41]);b(zyl(.05,.05,.36,12),DKK,MATT,[1.06,.98,-.41])});
// Bedienhebel am Kran
for(let i=0;i<4;i++){a(zyl(.007,.007,.16,6),STAHL,.5,[-1.02,1.42,-.40+i*.055],[0,0,.25]);a(new THREE.SphereGeometry(.016,8,6),0x8a1a12,HALB,[-1.04,1.505,-.40+i*.055])}a(kb(.14,.12,.26,.015),DKK,MATT,[-.98,1.30,-.315]);
// ==================== Türen ====================
const glas={};const glasAdd=(name,g,m)=>{const q=g.clone();q.applyMatrix4(m);(glas[name]=glas[name]||[]).push(q)};
for(const s of [-1,1])for(const [k,T,F,pz] of [['v',TVL,FVL,-1.995],['h',THL,FHL,-1.13]]){const n='tuer_'+k+(s<0?'l':'r'),px=s*1.0;S.teil(n,px,1.2,pz);const m=x=>new THREE.Matrix4().makeScale(s,1,1).multiply(new THREE.Matrix4().makeTranslation(x,0,0)).multiply(YZ);S.form=einwaerts;
  S.add(platte(versatz(T,.008),[F],.046,.007),0xffffff,LACK,null,null,null,m(.978));S.add(platte(versatz(F,-.022),[versatz(F,.012)],.058,.004),SCHWARZ,GUMMI,null,null,null,m(.972));
  const zv=T===TVL?[-1.60,-1.26]:[-1.07,-.63],zm=(zv[0]+zv[1])/2,zb=zv[1]-zv[0],b=(g,f,a,p,r)=>S.add(g,f,a,p,r,null,new THREE.Matrix4().makeScale(s,1,1));
  b(kb(.022,.62,zb,.01),INN,MATT,[.966,1.6,zm]);b(kb(.05,.045,zb*.7,.015),0x1e1f20,MATT,[.945,1.72,zm]);b(kb(.014,.02,.09,.004),STAHL,.4,[.95,1.82,zm+.05]);
  b(kb(.024,.035,.13,.008),SCHWARZ,HALB,[1.036,1.86,(T===TVL?-1.29:-.66)]);b(kb(.012,.04,zb+.26,.005),0xededed,LACK,[1.027,1.42,zm-(T===TVL?.08:0)]);for(const y of [1.42,1.84])b(zyl(.014,.014,.07,8),DKK,MATT,[1.03,y,pz+.012]);
  S.form=null;const fg=new THREE.ShapeGeometry(new THREE.Shape(versatz(F,-.006).map(p=>new THREE.Vector2(p[0],p[1]))));const g=fg.clone();g.applyMatrix4(m(1.0));{const p=g.attributes.position,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);einwaerts(v);p.setXYZ(i,v.x-px,v.y-1.2,v.z-pz)}g.computeVertexNormals()}glas[n]=[g]}
// ==================== Bordwände (Drehpunkt = Scharnier unten außen) ====================
for(const s of [-1,1]){const n='wand_'+(s<0?'l':'r');S.teil(n,s*1.115,B.y-.03,0);const b=(g,f,a,p,r)=>S.add(g,f,a,p,r,null,new THREE.Matrix4().makeScale(s,1,1)),L=BL-.02,y=B.y+B.wand/2;
  b(kb(.03,B.wand-.008,L,.006),0xffffff,LACK,[1.067,y,BM]);b(kb(.04,.035,L,.008),DK,MATT,[1.07,B.y+B.wand-.0,BM]);for(const yy of [.1,.3])b(kb(.016,.035,L-.06,.006),0xf2f2f2,LACK,[1.088,B.y+yy,BM]);for(let i=0;i<6;i++)b(kb(.022,B.wand-.05,.055,.007),0xf6f6f6,LACK,[1.092,y,B.z0+.16+i*(L-.3)/5]);
  for(const z of [B.z0+.05,B.z1-.05]){b(kb(.02,.1,.035,.006),DKK,MATT,[1.096,B.y+B.wand-.08,z]);}for(let i=0;i<4;i++)b(kb(.035,.05,.09,.008),DKK,MATT,[1.1,B.y-.02,.25+i*.83])}
S.teil('wand_h',0,B.y-.03,B.z1+.062);{const y=B.y+B.wand/2,z=B.z1+.017;a(kb(2.08,B.wand-.008,.03,.006),0xffffff,LACK,[0,y,z]);a(kb(2.08,.035,.04,.008),DK,MATT,[0,B.y+B.wand,z+.003]);for(const yy of [.1,.3])a(kb(2.02,.035,.014,.005),0xf2f2f2,LACK,[0,B.y+yy,z+.018]);for(const x of [-.92,-.46,0,.46,.92])a(kb(.055,B.wand-.05,.018,.007),0xf6f6f6,LACK,[x,y,z+.02]);for(const x of [-.99,.99])a(kb(.035,.1,.016,.005),DKK,MATT,[x,B.y+B.wand-.08,z+.024]);for(const x of [-.75,-.25,.25,.75])a(kb(.09,.05,.03,.008),DKK,MATT,[x,B.y-.02,z+.03])}
// ==================== Lenkrad ====================
S.teil('lenkrad');a(new THREE.TorusGeometry(.215,.015,8,36),SCHWARZ,HALB);a(zyl(.05,.055,.045,16),0x2a2b2c,HALB,[0,0,-.005],[PI/2,0,0]);for(const w of [0,2.3,-2.3])a(kb(.03,.2,.014,.005),0x3a3c3d,HALB,[Math.sin(w)*-.11,-Math.cos(w)*.11,-.004],[0,0,-w]);
// ==================== Räder, Achsen, Federn, Stützen ====================
rad(S,'rad');achse(S,'achse_v',true);achse(S,'achse_h',false);
S.teil('feder',0,0,0,.95);{const L=[];for(let i=0;i<=66;i++){const t=i/66,w=t*5.2*2*PI;L.push(V(Math.cos(w)*.07,t,Math.sin(w)*.07))}S.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L),84,.0125,5,false),0x4d5254,HALB)}
S.teil('stuetze',0,0,0,.6);a(zyl(.032,.032,.62,10),STAHL,.4,[0,.31,0]);a(zyl(.09,.1,.035,14),DK,MATT,[0,.0175,0]);
// ==================== Kran (Teile liegen in Ruhe entlang +x) ====================
const K=W.kran,HO=1.6;
S.teil('saeule',0,0,0,HO);{const h=K.hoehe-1.24;a(zyl(.105,.125,h-.1,16),DK,HALB,[0,-h/2-.03,0]);a(zyl(.15,.15,.05,18),DKK,MATT,[0,-h+.03,0]);for(let i=0;i<8;i++){const w=i/8*2*PI;a(zyl(.012,.012,.02,6),STAHL,.5,[Math.cos(w)*.132,-h+.062,Math.sin(w)*.132])}
  for(const z of [-.095,.095])a(kb(.24,.3,.022,.012),DK,HALB,[0,-.02,z]);a(zyl(.035,.035,.235,12),STAHL,.4,[0,0,0],[PI/2,0,0]);for(const z of [-.115,.115])a(kb(.11,.1,.03,.01),DK,HALB,[.17,-.60,z]);a(kb(.14,.09,.2,.01),DK,HALB,[.09,-.60,0]);a(zyl(.022,.022,.29,10),STAHL,.4,[.2,-.62,0],[PI/2,0,0]);
  a(rohr([[-.1,-h+.1,.03],[-.135,-.5,.03],[-.13,-.12,.03],[-.06,.13,.03],[.06,.15,.03]],.011,6,22),SCHWARZ,HALB);a(rohr([[-.1,-h+.1,-.02],[-.13,-.5,-.02],[-.125,-.12,-.02],[-.05,.12,-.02],[.06,.14,-.02]],.011,6,22),SCHWARZ,HALB)}
S.teil('arm1',0,0,0,HO);{a(koerper([[-.055,[[-.09,-.075],[.5,-.09],[1.42,-.07],[1.5,-.07],[1.5,.055],[.45,.09],[-.05,.075]]],[.055,[[-.09,-.075],[.5,-.09],[1.42,-.07],[1.5,-.07],[1.5,.055],[.45,.09],[-.05,.075]]]]),DK,HALB);
  for(const z of [-.075,.075]){a(platte([[1.3,.05],[1.5,.05],[1.73,-.12],[1.735,-.2],[1.68,-.26],[1.6,-.25],[1.3,-.06]],null,.018,.004),DK,HALB,[0,0,z-.009]);a(kb(.12,.09,.02,.01),DK,HALB,[.45,-.09,z])}
  a(zyl(.03,.03,.2,12),STAHL,.4,[K.arm1,-K.knick,0],[PI/2,0,0]);a(zyl(.02,.02,.3,10),STAHL,.4,[.45,-.10,0],[PI/2,0,0]);for(const z of [-.03,.03])a(kb(.1,.12,.014,.006),DK,HALB,[.42,.13,z]);a(zyl(.016,.016,.085,8),STAHL,.4,[.42,.15,0],[PI/2,0,0]);
  for(const z of [-.064,-.082])a(rohr([[.06,.14,z*.4],[.2,.07,z],[.7,.05,z],[1.35,.0,z],[1.62,-.04,z],[1.72,-.13,z],[1.66,-.2,z]],.010,6,30),SCHWARZ,HALB)}
S.teil('arm2',0,0,0,HO);{a(kb(K.arm2-.02,.125,.105,.012),DK,HALB,[K.arm2/2-.0,0,0]);a(platte([[-.19,.05],[-.17,.075],[.1,.075],[.1,-.06],[-.04,-.05]],null,.05,.004),DK,HALB,[0,0,-.025]);a(zyl(.018,.018,.075,8),STAHL,.4,[-.167,.03,0],[PI/2,0,0]);a(kb(.05,.145,.125,.01),DKK,HALB,[K.arm2-.03,0,0]);
  a(zyl(.021,.021,K.arm2-.2,8),DKK,HALB,[K.arm2/2,-.083,0],[0,0,PI/2])}
S.teil('aus1',0,0,0,HO);a(kb(1.07,.1,.082,.01),0x474b4e,HALB,[-.535,0,0]);a(kb(.035,.115,.098,.008),DKK,HALB,[-.016,0,0]);
S.teil('aus2',0,0,0,HO);a(kb(1.07,.075,.06,.008),0x55595c,HALB,[-.535,0,0]);a(kb(.07,.1,.07,.012),DK,HALB,[-.02,-.01,0]);a(zyl(.016,.016,.09,10),STAHL,.4,[-.02,-.045,0],[PI/2,0,0]);
S.teil('kette',0,0,0,HO);{const n=8,l=.043;for(let i=0;i<n;i++)a(new THREE.TorusGeometry(.017,.0055,5,10),STAHL,.5,[0,-.02-i*l,0],[0,i%2?PI/2:0,0],[1,1.6,1]);
  a(kb(.05,.05,.03,.01),0xb98a1e,HALB,[0,-.365,0]);a(new THREE.TorusGeometry(.042,.0125,7,18,PI*1.5),0xb98a1e,HALB,[0,-.435,0],[0,0,-PI*.98]);a(kb(.006,.06,.012,.002),STAHL,.5,[.03,-.41,0],[0,0,.35])}
// Zylinder: Rohr und Stange einzeln, werden je Bild ausgerichtet (Länge 1 entlang +y)
S.teil('zylH',0,0,0,HO);a(zyl(.036,.036,.55,12),DKK,HALB,[0,.275,0]);a(zyl(.04,.04,.03,12),DK,HALB,[0,.54,0]);S.teil('stgH',0,0,0,HO);a(zyl(.021,.021,.56,10),0xc6cbcd,.25,[0,-.28,0]);a(new THREE.SphereGeometry(.032,10,8),DK,HALB);
S.teil('zylK',0,0,0,HO);a(zyl(.034,.034,.98,12),DKK,HALB,[0,.49,0]);a(zyl(.038,.038,.03,12),DK,HALB,[0,.97,0]);S.teil('stgK',0,0,0,HO);a(zyl(.019,.019,.8,10),0xc6cbcd,.25,[0,-.4,0]);a(new THREE.SphereGeometry(.03,10,8),DK,HALB);

// ==================== Zusammensetzen ====================
const g=new THREE.Group();g.name='laster';const nah=new THREE.Group();g.add(nah);const T={},netz=(n,p)=>{const m=S.netz(n,mat);(p||nah).add(m);T[n]=m;return m};
netz('aufbau');for(const n of ['tuer_vl','tuer_vr','tuer_hl','tuer_hr','wand_l','wand_r','wand_h'])netz(n);
for(const n in glas){const m=new THREE.Mesh(glas[n][0],glasM);m.renderOrder=3;T[n].add(m)}
// feste Scheiben: vorn und hinten in einer Fläche
{const P=[],q=(m,L)=>{const p=L.map(l=>V(l[0],l[1],l[2]||0).applyMatrix4(m));p.forEach(einwaerts);for(const i of [0,1,2,0,2,3])P.push(p[i].x,p[i].y,p[i].z)};q(schr,versatz(wf,-.006).map(p=>[p[0],p[1],.025]));q(new THREE.Matrix4(),versatz(rf,-.006).map(p=>[p[0],p[1],-.525]));const m=new THREE.Mesh(roh(P),glasM);m.renderOrder=3;nah.add(m)}
const lr=netz('lenkrad'),lg=new THREE.Group();lg.position.set(-.47,1.80,-1.55);lg.quaternion.setFromUnitVectors(V(0,0,1),V(0,.80,.60).normalize());lg.add(lr);nah.add(lg);
// Armaturen
{const c=document.createElement('canvas');c.width=256;c.height=96;const x=c.getContext('2d');x.fillStyle='#0e0f10';x.fillRect(0,0,256,96);const uhr=(cx,r,n,z,rot)=>{x.strokeStyle='#d8d8d2';x.lineWidth=2;x.beginPath();x.arc(cx,50,r,PI*.75,PI*2.25);x.stroke();for(let i=0;i<=n;i++){const w=PI*(.75+1.5*i/n);x.strokeStyle=rot&&i>n-2?'#d2452b':'#d8d8d2';x.beginPath();x.moveTo(cx+Math.cos(w)*(r-7),50+Math.sin(w)*(r-7));x.lineTo(cx+Math.cos(w)*r,50+Math.sin(w)*r);x.stroke()}x.strokeStyle='#e8a64a';x.lineWidth=3;const w=PI*(.75+1.5*z);x.beginPath();x.moveTo(cx,50);x.lineTo(cx+Math.cos(w)*(r-9),50+Math.sin(w)*(r-9));x.stroke()};uhr(60,38,8,0);uhr(150,38,8,.15,1);uhr(216,22,4,.6);
  const t=new THREE.CanvasTexture(c),m=new THREE.Mesh(new THREE.PlaneGeometry(.46,.15),new THREE.MeshLambertMaterial({map:t,emissive:0x222018}));m.position.set(-.47,1.898,-1.704);m.rotation.x=-.35;nah.add(m)}
const raeder=[],achsen={};for(const [n,z] of [['achse_v',W.mass.vorn],['achse_h',W.mass.hinten]]){const A=new THREE.Group();A.position.set(0,W.mass.rad,z);A.add(S.netz(n,mat));nah.add(A);achsen[n]=A;for(const s of [-1,1]){const st=new THREE.Group(),sp=new THREE.Group(),r=raeder.length?new THREE.Mesh(raeder[0].netz.geometry,mat):S.netz('rad',mat);if(raeder.length)S.dreiecke+=r.geometry.index.count/3;r.castShadow=true;r.receiveShadow=true;if(s<0)r.rotation.y=PI;st.position.set(s*W.mass.spur/2,0,0);sp.add(r);st.add(sp);A.add(st);raeder.push({steer:st,spin:sp,front:z<0,netz:r})}}
const federn=[];for(const z of [W.mass.vorn,W.mass.hinten])for(const s of [-1,1]){const f=federn.length?new THREE.Mesh(federn[0].geometry,mat):S.netz('feder',mat);f.position.set(s*.55,1.16,z);f.userData={s,vorn:z<0};nah.add(f);federn.push(f)}S.dreiecke+=federn[0].geometry.index.count;
const stuetzen=[];for(const s of [-1,1]){const f=stuetzen.length?new THREE.Mesh(stuetzen[0].geometry,mat):S.netz('stuetze',mat);f.position.set(s*1.06,.62,-.41);nah.add(f);stuetzen.push(f)}
const kg=new THREE.Group();kg.position.set(K.x,K.hoehe,K.z);nah.add(kg);const gr=(n,p)=>{const q=new THREE.Group();q.add(S.netz(n,mat));p.add(q);return q},kran={dreh:kg};kg.add(S.netz('saeule',mat));kran.arm1=gr('arm1',kg);kran.arm2=gr('arm2',kran.arm1);kran.arm2.position.set(K.arm1,-K.knick,0);kran.aus1=gr('aus1',kran.arm2);kran.aus2=gr('aus2',kran.aus1);kran.kette=gr('kette',nah);
kran.zylH=[-1,1].map(()=>[gr('zylH',kg),gr('stgH',kg)]);kran.zylK=[gr('zylK',kran.arm1),gr('stgK',kran.arm1)];
const lade=new THREE.Group();lade.name='ladung';g.add(lade);
// ==================== Fernstufe: ein Netz, wenige hundert Dreiecke ====================
const F=sammler();F.teil('fern');const f=(w,h,d,x,y,z,c,k,r)=>F.add(new THREE.BoxGeometry(w,h,d),c,k||MATT,[x,y,z],r);
F.add(koerper([[-2.06,[[-1,1.1],[1,1.1],[1,1.94],[-1,1.94]]],[-.5,[[-1,1.1],[1,1.1],[1,1.94],[-1,1.94]]]]),0xffffff,LACK);F.add(roh(new THREE.CylinderGeometry(1,1.06,.7,4,1).toNonIndexed().attributes.position.array),0x39464a,.3,[0,2.25,-1.24],[0,0,0],[.001,.001,.001]);
{const v=[[-1,1.94,-2.06],[1,1.94,-2.06],[1,1.94,-.5],[-1,1.94,-.5],[-.95,2.6,-1.84],[.95,2.6,-1.84],[.95,2.6,-.5],[-.95,2.6,-.5]],q=[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],P=[];for(const [i,j,k,l] of q)for(const e of [i,k,j,i,l,k])P.push(...v[e]);const n=roh(P);F.add(n,0x2f3a3d,.3)}
f(1.95,.1,1.42,0,2.62,-1.17,0xffffff,LACK);f(1.6,.62,.72,0,1.48,-2.4,0xffffff,LACK);f(.8,.45,.03,0,1.37,-2.79,SCHWARZ);for(const x of [-.6,.6])f(.22,.2,.03,x,1.37,-2.8,0xe9ebe6,LAMPE);f(2.2,.22,.13,0,.92,-2.82,DK);f(.85,.3,5.5,0,1.0,.1,DKK);for(const x of [-.92,.92]){f(.42,.12,1.3,x,1.24,-2.15,DK);f(.42,.4,.8,x*.86,.8,.1,DK)}
f(2.2,.1,3.06,0,1.25,BM,HOLZ);for(const x of [-1.07,1.07])f(.05,.45,3.0,x,1.52,BM,0xffffff,LACK);for(const z of [B.z0-.02,B.z1+.02])f(2.16,.45,.05,0,1.52,z,0xffffff,LACK);f(.24,1.2,.24,K.x,1.75,K.z,DK);f(1.7,.18,.14,.1,2.34,K.z,DK);f(1.5,.13,.12,.2,2.14,K.z,DK);f(.09,.9,.09,1.03,2.3,-2.03,DKK);
for(const z of [W.mass.vorn,W.mass.hinten])for(const x of [-.93,.93])F.add(zyl(.55,.55,.36,12),GUM,GUMMI,[x,.55,z],[0,0,PI/2]);
const fern=F.netz('fern',mat);fern.visible=false;g.add(fern);
return {g,nah,fern,uni,mat,teile:T,raeder,achsen,federn,stuetzen,kran,lade,lenk:{g:lg,q0:lg.quaternion.clone()},dreiecke:S.dreiecke,dreieckeFern:F.dreiecke,
  farbe(n){uni.uLack.value.set(...FARBEN[n])},FARBEN,
  tuer(n,k){const m=T['tuer_'+n],s=n[1]==='l'?-1:1;m.rotation.y=s*k*(n[0]==='v'?1.15:1.05)},
  wand(n,k){const m=T['wand_'+n];if(n==='h')m.rotation.x=k*3.1;else m.rotation.z=(n==='l'?1:-1)*k*3.1}}}
LASTER.modell=bauen;LASTER.form={kb,zyl,rohr,roh,koerper};
})();
