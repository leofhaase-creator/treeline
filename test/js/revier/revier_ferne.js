'use strict';
// ===================== Revier: Gras, Felder und Büsche bis in die Ferne =====================
// Nur im Revier (?revier=1). Lädt vor revier_welt.js, das die Funktionen hier aufruft (bauen, sortieren, monat).
// Vorbild ist das Schilf: feine Halme (bis 17 m) · einfache Halme (bis etwa 60 m) · Büschel als Bild (bis 270 m, aus denselben Halmen gezeichnet).
// Alle drei Stufen stehen auf denselben Plätzen. Jeder Platz hat einen Rang; mit der Entfernung schrumpfen erst die hohen Ränge weg, darum taucht nichts plötzlich auf.
// Das Bild-Netz zeichnet auch Feldfrüchte und Büsche in der Ferne: ein einziger Zeichenaufruf für alles. Halme sind echte Dreiecke ohne durchsichtige Ränder.
// S.alt = true zeigt die alte Darstellung (Vergleich im Test-Menü). Stufen Niedrig/Mittel/Hoch: S.stufe, Bedienung in revier_grafik.js.
REVIER.FERNE=(()=>{
const R0=REVIER,BC=R0.BC,FR=R0.FRUCHT,S={alt:false,stufe:1,stat:{},an:()=>!S.alt&&!!grp};
let W=null,grp=null;const now=()=>performance.now();
// D0: bis hierher volle Dichte · N: feine Halme bis · M: einfache Halme bis · bis: Büschel-Bilder bis · busch: Büsche als Bild bis · g2: Reichweite der alten Gras-Büschel · feld: Reichweite echter Feldpflanzen
const STUFEN=[{D0:11,N:9,M:42,bis:200,busch:330,g2:.42,feld:.7,dicht:.8,h:1.04},{D0:20,N:13,M:60,bis:270,busch:430,g2:.46,feld:.76,dicht:1,h:.89},{D0:26,N:15,M:70,bis:330,busch:520,g2:.6,feld:.88,dicht:1,h:.83},{D0:9,N:7,M:34,bis:160,busch:280,g2:.36,feld:.65,dicht:.6,h:1.18}];   // [3] „Sparsam“: nur über Grafik Sparsam/Automatisch
const P=()=>STUFEN[S.stufe];S.P=P;
// ---------- Farbflecken der Wiese: ein kleines Rauschbild für Boden und Halme (dadurch immer dieselbe Farbe) ----------
const flT=(()=>{const n=128,d=new Uint8Array(n*n*4),r=R0.zufall(8841),lage=(p)=>{const g=Array.from({length:p*p},()=>r());return (x,y)=>{const u=x*p,v=y*p,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,s=a*a*(3-2*a),t=b*b*(3-2*b),G=(q,w)=>g[((w+p)%p)*p+(q+p)%p];return (G(i,j)*(1-s)+G(i+1,j)*s)*(1-t)+(G(i,j+1)*(1-s)+G(i+1,j+1)*s)*t}};
  for(let k=0;k<4;k++){const A=lage(5),Bq=lage(11),C=lage(23);for(let j=0;j<n;j++)for(let i=0;i<n;i++)d[(j*n+i)*4+k]=255*(A(i/n,j/n)*.5+Bq(i/n,j/n)*.32+C(i/n,j/n)*.18)}
  const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
const FLECK=`uniform sampler2D rvFl;
vec4 rvRausch(vec2 p){return texture2D(rvFl,p/113.)*.6+texture2D(rvFl,p.yx/37.+.37)*.4;}
vec3 rvFleck(vec3 c,vec4 r){float L=dot(c,vec3(.3,.59,.11));
  c*=.85+.3*smoothstep(.34,.66,r.x);
  c=mix(c,vec3(L*1.34,L*1.1,L*.5),smoothstep(.52,.7,r.y)*.42);
  c=mix(c,vec3(L*.72,L*1.08,L*.42),smoothstep(.52,.7,r.z)*.42);
  return c;}
`;
const uNeu={value:1},uFl={value:flT},U={uSp:FR.U.uSp,uTime:null,uD:{value:new THREE.Vector4(20,13,60,270)},uE:{value:new THREE.Vector4(1,1,0,430)},uAuto:FR.U.uAuto,uAutoM:FR.U.uAutoM,uTr:{value:[...Array(6)].map(()=>new THREE.Vector3(1e6,1e6,0))},rvFl:uFl};
// Boden: Farbflecken in die Wiese mischen (aus revier_welt.js beim Bau des Bodenmaterials)
S.boden={kopf:FLECK+'uniform float rvNeu;\n',vor:'if(rvNeu>.5){g=rvFleck(g,rvRausch(rvP))*(.76+.24*smoothstep(7.,24.,distance(rvP,rvS2)));}',U:{rvFl:uFl,rvNeu:uNeu}};
// ---------- Halme (Formen) ----------
// Je Eckpunkt: position = Mitte des Halms, hal = Seite x/z, Rang im Stück, Art (0 grün, 1 Rispe, 2 trocken), ton = Helligkeit
function halme(seed,n,rad,o){const r=R0.zufall(seed),p=[],h=[],t=[],ix=[];
  const punkt=(x,y,z,sx,sz,e,a,l)=>{p.push(x,y,z);h.push(sx,sz,e,a);t.push(l);return p.length/3-1};
  const halm=(x,z,ho,br,w,le,e,a,k,seg)=>{const sx=-Math.sin(w)*br/2,sz=Math.cos(w)*br/2,c=Math.cos(w),s=Math.sin(w);let v=null;for(let i=0;i<=seg;i++){const u=i/seg,X=x+c*le*u*u,Z=z+s*le*u*u,Y=ho*(u-.18*le/ho*u*u),l=k*(.62+.6*u);
      if(i===seg){const q=punkt(X,Y,Z,0,0,e,a,l);ix.push(v[0],v[1],q)}else{const f=1-.35*u,q=[punkt(X,Y,Z,-sx*f,-sz*f,e,a,l),punkt(X,Y,Z,sx*f,sz*f,e,a,l)];if(v)ix.push(v[0],v[1],q[0],q[0],v[1],q[1]);v=q}}return [x+c*le,ho*(1-.18*le/ho),z+s*le]};
  for(let i=0;i<n;i++){const a=r()*6.283,d=Math.sqrt(r())*rad,x=Math.cos(a)*d,z=Math.sin(a)*d,u=r();halm(x,z,(o.h0+r()*(o.h1-o.h0))*(u<.12?1.5:1),o.br*(.7+r()*.6),r()*6.283,.03+r()*o.le,i/n,0,.82+r()*.36,o.seg)}
  for(let i=0;i<o.rispen;i++){const a=r()*6.283,d=Math.sqrt(r())*rad,x=Math.cos(a)*d,z=Math.sin(a)*d,e=(i+.5)/o.rispen,w=r()*6.283,ho=.34+r()*.26,k=.85+r()*.3,q=halm(x,z,ho,o.br*.55,w,.05+r()*.09,e,1,k,o.seg);
    // Rispe: schmale Raute, bei feinen Halmen zwei über Kreuz
    for(let m=0;m<(o.seg>1?2:1);m++){const b=w+m*1.57,br=o.br*(o.seg>1?1.15:1.2),sx=Math.cos(b)*br/2,sz=Math.sin(b)*br/2,c=Math.cos(w)*.03,s=Math.sin(w)*.03,l=.1+r()*.07,A=punkt(q[0]-c,q[1]-l*.45,q[2]-s,0,0,e,3,k),B1=punkt(q[0],q[1]+l*.1,q[2],-sx,-sz,e,3,k*1.1),C=punkt(q[0],q[1]+l*.1,q[2],sx,sz,e,3,k*.9),D=punkt(q[0]+c,q[1]+l*.6,q[2]+s,0,0,e,3,k*1.15);ix.push(A,B1,C,B1,C,D)}}
  for(let i=0;i<o.trocken;i++){const a=r()*6.283,d=Math.sqrt(r())*rad;halm(Math.cos(a)*d,Math.sin(a)*d,.18+r()*.28,o.br*.8,r()*6.283,.06+r()*.16,(i+.5)/o.trocken,2,.85+r()*.35,o.seg)}
  return {p:new Float32Array(p),h:new Float32Array(h),t:new Float32Array(t),ix:new Uint16Array(ix)}}
const FEIN=()=>halme(11,125,.8,{h0:.06,h1:.22,br:.0175,le:.13,seg:2,rispen:7,trocken:7}),EINF=()=>halme(12,24,.95,{h0:.11,h1:.27,br:.034,le:.15,seg:1,rispen:4,trocken:4});
const FARBE_GL=`vec3 halmFarbe(vec3 c,float a,float l){vec3 q=a<.5?c:a<1.5?c*vec3(1.12,1.,1.05):a<2.5?c*vec3(1.42,1.1,1.12):c*vec3(1.2,1.02,1.25);return q*l;}\n`;
// ---------- Instanzen: 8 Zahlen je Platz: x, y, z, Farbe (24 Bit) · Rang, Gefälle x/z, Bildnummer*4 + Höhe ----------
function netz(name,cap,F,mat){const g=new THREE.InstancedBufferGeometry();if(F.p){g.setAttribute('position',new THREE.BufferAttribute(F.p,3));g.setAttribute('hal',new THREE.BufferAttribute(F.h,4));g.setAttribute('ton',new THREE.BufferAttribute(F.t,1));const no=new Float32Array(F.p.length);for(let i=1;i<no.length;i+=3)no[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(no,3));g.setIndex(new THREE.BufferAttribute(F.ix,1))}
  else{const q=new THREE.PlaneGeometry(1,1);q.translate(0,.5,0);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);const no=new Float32Array(12);for(let i=0;i<4;i++)no[i*3+1]=1;g.setAttribute('normal',new THREE.BufferAttribute(no,3))}
  const b=new THREE.InstancedInterleavedBuffer(new Float32Array(cap*8),8,1);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute('g0',new THREE.InterleavedBufferAttribute(b,4,0));g.setAttribute('g1',new THREE.InterleavedBufferAttribute(b,4,4));g.instanceCount=0;
  const m=new THREE.Mesh(g,mat);m.name=name;m.frustumCulled=false;m.matrixAutoUpdate=false;m.visible=false;return {m,b,a:b.array,cap,n:0,tr:g.index.count/3}}
const KOPF='attribute vec4 g0;attribute vec4 g1;uniform vec2 uSp;uniform float uTime;uniform vec4 uD;uniform vec4 uE;varying vec3 vGf;\n'+
  'vec3 gFarbe(float f){return vec3(floor(f/65536.),floor(mod(f,65536.)/256.),mod(f,256.))/255.;}\nfloat gRang(float r,float d){float l=uE.x*pow(uD.x/max(d,uD.x),1.1);return 1.-smoothstep(l*.7,l,r);}\n';
const hinten=s=>s.split(': vLightBack').join(': vLightFront').split(': vIndirectBack').join(': vIndirectFront');
function halmMat(fein){const m=new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide});m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
    sh.vertexShader='attribute vec4 hal;attribute float ton;varying float vG;uniform vec4 uAuto;uniform vec4 uAutoM;uniform vec3 uTr[6];\n'+KOPF+FLECK+FARBE_GL+sh.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;{
      float kd=distance(g0.xz,uSp),hk=gRang(g1.x,kd),v=floor(g1.w/4.),ho=(g1.w-v*4.),a=hal.w,e=hal.z;vec4 ra=rvRausch(g0.xz);
      // Rispen und trockene Halme stehen in Trupps
      float da=a<.5?1.:a==2.?step(e,.12+.9*smoothstep(.44,.62,ra.y)):step(e,1.15*smoothstep(.4,.62,ra.w)*step(.55,ho));
      float br=${fein?'clamp((uD.y-3.5*e-kd)/1.6,0.,1.)*(1.+kd*.09)':'clamp((kd-(uD.y-3.5*e-2.2))/1.6,0.,1.)*clamp((uD.z-uD.z*.17*e-kd)/2.5,0.,1.)*(.8+kd*.036)'}*da;
      float w=fract(g1.x*977.13+g0.x*.37)*6.2832,c=cos(w),s=sin(w);mat2 D=mat2(c,s,-s,c);vec2 q=D*position.xz,se=D*hal.xy;
      hk*=ho*uE.y*(.72+.56*smoothstep(.35,.65,ra.z));
      vec2 p=g0.xz+q*(.6+.4*hk);for(int i=0;i<6;i++){vec2 d=p-uTr[i].xy;if(dot(d,d)<uTr[i].z*uTr[i].z)hk*=.1;}
      if(uAutoM.w>.5){vec2 d=p-uAuto.xy;float l=dot(d,uAuto.zw),t=dot(d,vec2(-uAuto.w,uAuto.z));if(abs(l)<uAutoM.y&&abs(t)<uAutoM.x)hk*=.3;}
      float y=position.y*hk;float wi=(sin(uTime*1.7+g0.x*.45+g0.z*.3)*.6+sin(uTime*3.1+e*9.+g0.x)*.3)*y*y*uE.z;
      p+=se*br+vec2(wi,wi*.45);transformed=vec3(p.x,g0.y+dot(p-g0.xz,g1.yz)+y-.015,p.y);
      vG=a<.5?1.:.45;vGf=halmFarbe(rvFleck(gFarbe(g0.w),ra),a,ton);if(hk<.03||br<.01)transformed.y=-400.;}`);
    sh.fragmentShader='varying vec3 vGf;varying float vG;\n'+hinten(sh.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=vGf;').replace('#include <specularmap_fragment>','diffuseColor.rgb=mix(vGf,diffuseColor.rgb,vG);\n#include <specularmap_fragment>'))};
  m.customProgramCacheKey=()=>'revier-halm'+(fein?1:0);return m}
// ---------- Bilder für die Ferne (4 × 4 Zellen): 0–3 Gras, 4–7 Feldfrüchte, 8–12 Büsche, 13 Hecke ----------
const PX=256,BILD={rt:null,sc:null,cam:null},ART={mais:4,weizen:5,raps:6,rueben:7},BUSCH={'Bush-01':8,'Bush-02':9,'Bush-03':10,'Bush-04':11,'Bush-05':12,'Hedge-01':13};
// je Zelle: Breite, Höhe (m), ab, bis (Entfernung; bei Gras und Büschen aus der Stufe)
const MA=[...Array(16)].map(()=>new THREE.Vector4(1,1,0,0));
function bildMat(){const m=new THREE.MeshLambertMaterial({map:BILD.rt.texture,alphaTest:.3,side:THREE.DoubleSide});m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,{uMa:{value:MA},rvM:{value:W.MASKE.t}});
    sh.vertexShader='uniform vec4 uMa[16];uniform sampler2D rvM;varying float vF;varying float vA;varying float vG;\n'+KOPF+FLECK+sh.vertexShader.replace('#include <uv_vertex>','').replace('#include <begin_vertex>',`vec3 transformed=position;{
      float v=floor(g1.w/4.),ho=g1.w-v*4.,kd=distance(g0.xz,uSp);vec4 A=uMa[int(v+.5)];float hk=1.,gr=step(v,3.5),bu=step(7.5,v);
      if(bu<.5)hk=gRang(g1.x,kd);hk*=1.-smoothstep(A.w*.78,A.w,kd);float ste=(cameraPosition.y-g0.y)/max(kd,1.);if(gr>.5)hk*=1.-smoothstep(.09,.2,ste);vF=smoothstep(A.z,A.z*1.16+2.,kd)*1.02;
      vec4 ra=rvRausch(g0.xz);vec3 c=gFarbe(g0.w)*2.;if(gr>.5)c=rvFleck(c,ra)*.96;if(v>4.5&&v<5.5)c*=1.14;if(v>6.5&&v<7.5)c*=.88;vGf=c;vG=gr*.82;
      float ran=step(abs(g0.w-8355710.),.4)*(1.-gr);if(ran>.5&&v<6.5)vF=smoothstep(uE.w,uE.w*1.3,kd)*1.02;float h=A.y*ho*hk*(ran>.5?(v<4.5?.8+.35*fract(g1.x*71.7):.68+.24*fract(g1.x*71.7))*(v<4.5?1.:1.-smoothstep(.2,.4,ste)):1.);if(gr>.5)h*=uE.y*(.72+.56*smoothstep(.35,.65,ra.z));
      // platt gefahrene Stellen im Feld bleiben auch in der Ferne frei
      if(gr<.5&&bu<.5&&texture2D(rvM,(g0.xz-vec2(${R0.BE.x0.toFixed(1)},${R0.BE.z0.toFixed(1)}))/2048.).a>.42)h=0.;
      vec2 bl=normalize(cameraPosition.xz-g0.xz+vec2(.001,0.)),re=vec2(bl.y,-bl.x)*(fract(g1.x*57.3+g0.z*.31)<.5||bu>.5?1.:-1.);
      vec2 vo=ran>.5?bl*(v<4.5?.9:.75):vec2(0.);vec2 o=re*position.x*A.x*(bu>.5?g1.x:(1.+gr*.5*smoothstep(90.,260.,kd))*(ran>.5?(v<4.5?.72+.5*fract(g1.x*39.1):.72):1.));o+=vec2(sin(uTime*1.35+g0.x*.32+g0.z*.2),cos(uTime*1.1+g0.x*.16)*.6)*.06*position.y*h*uE.z;
      o+=vo;transformed=vec3(g0.x+o.x,g0.y+dot(o,g1.yz)+position.y*h-.03,g0.z+o.y);
      vUv=(vec2(uv.x*.96+.02,uv.y*.98+.01)+vec2(mod(v,4.),floor(v/4.)))/4.;vA=mix(1.,2.4,smoothstep(40.,230.,kd));if(h<=.02||vF<=0.)transformed.y=-400.;}`);
    sh.fragmentShader='varying vec3 vGf;varying float vF;varying float vA;varying float vG;\nfloat dHash(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n'+hinten(sh.fragmentShader.replace('#include <map_fragment>','if(vF<dHash(gl_FragCoord.xy))discard;vec4 tq=texture2D(map,vUv);diffuseColor.rgb=tq.rgb/max(tq.a,.2)*vGf;diffuseColor.a=tq.a*vA;vec3 vor=diffuseColor.rgb;').replace('#include <specularmap_fragment>','diffuseColor.rgb=mix(vor,diffuseColor.rgb,vG);\n#include <specularmap_fragment>'))};
  m.customProgramCacheKey=()=>'revier-ferne';return m}
function zelle(c,g,w,h){const X=c%4*PX,Y=(c>>2)*PX,C=BILD.cam,old=renderer.getRenderTarget(),oa=renderer.getClearAlpha(),oc=new THREE.Color(),ac=renderer.autoClear,sh=renderer.shadowMap.autoUpdate;renderer.getClearColor(oc);renderer.shadowMap.autoUpdate=false;renderer.autoClear=true;
  C.left=-w/2;C.right=w/2;C.top=h;C.bottom=0;C.updateProjectionMatrix();BILD.sc.add(g);BILD.rt.viewport.set(X,Y,PX,PX);BILD.rt.scissor.set(X,Y,PX,PX);BILD.rt.scissorTest=true;
  try{renderer.setRenderTarget(BILD.rt);renderer.setClearColor(0,0);renderer.render(BILD.sc,C)}finally{renderer.setRenderTarget(old);renderer.setClearColor(oc,oa);renderer.autoClear=ac;renderer.shadowMap.autoUpdate=sh;BILD.sc.remove(g)}}
// Gras-Büschel: dieselben Halme, mit halber Helligkeit gezeichnet (die Farbe des Platzes kommt im Spiel dazu)
const BMAT=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:false});
function grasBacken(k){const F=halme(40+k,[190,150,140,170][k],1.05,{h0:.1,h1:[.26,.28,.3,.2][k],br:.03,le:.15,seg:2,rispen:[8,34,10,3][k],trocken:[8,12,44,4][k]}),n=F.t.length,p=new Float32Array(n*3),c=new Float32Array(n*3);
  const TO=[[1,1,1],[1.12,1,1.05],[1.42,1.1,1.12],[1.2,1.02,1.25]];for(let i=0;i<n;i++){p[i*3]=F.p[i*3]+F.h[i*4];p[i*3+1]=F.p[i*3+1];p[i*3+2]=F.p[i*3+2]+F.h[i*4+1];const t=TO[F.h[i*4+3]];for(let e=0;e<3;e++)c[i*3+e]=Math.min(1,.5*F.t[i]*t[e])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setIndex(new THREE.BufferAttribute(F.ix,1));zelle(k,new THREE.Mesh(g,BMAT),2.3,.76);g.dispose();MA[k].set(2.3,.76,0,0)}
function fruchtBacken(art,mo){const h=FR.hoehe(art,mo);if(FR.stoppel(art,mo)||!(h>=.3)){MA[ART[art]].set(1,0,1e6,1);return}const M0=FR.MASS[art],G=new THREE.Group(),w=M0.L+2;for(let i=0;i<5;i++){const p=FR.patch(art,mo,i%3,0),m=new THREE.Mesh(p.geo,FR.BILDMAT);m.position.set((i-2)*.23,0,(i%2)*.5-.25);m.scale.setScalar(.92+.16*((i*7)%5)/4);G.add(m)}zelle(ART[art],G,w,h*1.3);MA[ART[art]].set(w,h*1.3,82,0)}
function buschBacken(n){const t=W.TYP[n];if(!t)return;if(!t.mass){const b=new THREE.Box3();for(const im of t.ims){im.geometry.computeBoundingBox();b.union(im.geometry.boundingBox)}t.mass=[2*Math.max(-b.min.x,b.max.x)*1.02,b.max.y*1.02]}const G=new THREE.Group();// Winter: Laub fällt in groben Stücken weg, darum mehrere gedrehte Lagen übereinander
  const kahl=JL.monat>10||JL.monat<4;for(let k=0;k<(kahl?3:1);k++)for(const im of t.ims){const m=new THREE.Mesh(im.geometry,im.material);m.rotation.y=k*1.1;m.position.set(k*.17,0,k*3.1);G.add(m)}zelle(BUSCH[n],G,t.mass[0],t.mass[1]);MA[BUSCH[n]].set(t.mass[0],t.mass[1],0,0)}
S.monat=function*(mo){if(!grp)return;for(const a in ART){fruchtBacken(a,mo);yield}for(const n in BUSCH){buschBacken(n);yield}for(const c of ZE.values())c.feld=-1;mitJahr();lx=1e9;W.neu()};
// Wuchs im Jahr: im Winter niedergedrückt, im Frühsommer am höchsten
const HOCH=[0,.55,.5,.6,.75,.95,1.08,1.05,1,.95,.85,.72,.6];let jahrH=1;function mitJahr(){jahrH=HOCH[JL.monat]}
// ---------- Plätze: Zellen von 20 m, Reihenfolge überall gleichmäßig verteilt (goldener Schnitt in 2D), Rang = Nummer/Anzahl ----------
const ZG=20,NZ=400,ZE=new Map(),fc=[0,0,0];
function platz(x,z,rang,A,o){const b=R0.belag(x,z);if(b===BC.STR||b===BC.WASSER)return 0;
  const f=R0.ackerAn(x,z);let v=0,h=1,farbe=0;
  if(f){// Feld: Büschel der Frucht, nie in einer Fahrgasse; am Rand bleibt mehr stehen (ausgefranst)
    const e=W.stand(f);if(!e||e.st||!(e.h>=.3)||R0.gasseAn(f,x,z))return 0;const fs=R0.FS[R0.oBE(x,z)];v=ART[e.a];if(fs<(v===4?118:142))return 0;h=(v===5?.8:.86)+(v===5?.22:.34)*R0.zufall(((x*31|0)*7919^(z*31|0)*104729)>>>0)();farbe=8355711;if(fs<215){rang*=.13;farbe=8355710}}
  else{if(b>0&&b<BC.WIESE||W.imHaus(x,z)||R0.SCHILF.dicht(x,z)>.35)return 0;const wa=R0.wegAbst(x,z);if(wa<1.7||R0.strasseAn(x,z,1.2)&&b!==BC.GARTEN)return 0;const F=R0.waldAn(x,z);
    if(F>.55&&(JL.monat===12||JL.monat<3))return 0;const di=W.bodenFarbe(x,z,fc),rnd=fbm(x/9+7,z/9-4,2);let d=(1-di*.95);if(F>.55)d*=F>.62?.1:.35;if(R0.imMoor(x,z))d*=.55;else if(b===BC.GARTEN||b===BC.PLATZ)d*=.5;if(rang>d*1.02)return 0;rang/=Math.max(.2,d);
    for(const q of FREI)if((x-q[0])**2+(z-q[1])**2<q[2]*q[2])return 0;
    if(b===BC.GARTEN){h=.42;v=3}else if(W.licht(x,z)||b===BC.PLATZ){h=.62;v=3}else{h=.62+.9*Math.max(0,Math.min(1,(rnd-.25)*1.7));if(wa<3.4)h*=.8;v=F>.55?3:rnd>.55?1:fbm(x/13-3,z/13+9,2)>.52?2:0}
    farbe=(Math.min(255,fc[0]*232|0)<<16)+(Math.min(255,fc[1]*232|0)<<8)+Math.min(255,fc[2]*232|0)}
  const y=heightAt(x,z);A[o]=x;A[o+1]=y;A[o+2]=z;A[o+3]=farbe;A[o+4]=Math.min(.999,rang);A[o+5]=(heightAt(x+.8,z)-heightAt(x-.8,z))/1.6;A[o+6]=(heightAt(x,z+.8)-heightAt(x,z-.8))/1.6;A[o+7]=v*4+Math.min(3.9,h);return 1}
// Rang gilt nach Dichte korrigiert (rang/d): darum je Zelle nach Rang sortiert halten → Anfang der Liste reicht für die Ferne
function* fuelle(c,soll){let k=c.k,n=c.n;if(!c.A||c.A.length<soll*8){const a=new Float32Array(Math.min(NZ,Math.max(soll,c.A?NZ:soll))*8);if(c.A)a.set(c.A.subarray(0,n*8));c.A=a}
  for(;k<soll;k++){const x=c.x0+((c.s+k*.7548776662)%1)*ZG,z=c.z0+((c.t+k*.5698402910)%1)*ZG;n+=platz(x,z,(k+.5)/NZ,c.A,n*8);if(k%60===59){c.k=k+1;c.n=n;yield}}c.k=soll;c.n=n}
const grenze=d=>Math.min(1,P().dicht*Math.pow(P().D0/Math.max(d,P().D0),1.1));
let FREI=[],FK='',freiT=0,laeuft=false,lx=1e9,lz=1e9;
function freiLesen(){const F=[];try{for(const b of (BAU.obj||[]).concat(BAU.fest||[]))F.push([b.x,b.z,/^hs_/.test(b.typ)?2.2:2.6]);for(const st of KIRRUNG.stellen||[])if(isFinite(st.x))F.push([st.x,st.z,2.4]);const m=KIRRUNG.stelle&&KIRRUNG.stelle();if(m&&isFinite(m.x))F.push([m.x,m.z,2.4])}catch(e){}const k=F.map(q=>q.map(v=>v.toFixed(1)).join()).join(';');if(k===FK)return false;FK=k;FREI=F;return true}
S.leeren=(x,z,r)=>{for(const [k,c] of ZE)if(x==null||Math.hypot(c.x0+10-x,c.z0+10-z)<r+15)ZE.delete(k);lx=1e9};
// Zellen um den Spieler füllen: nächste zuerst, höchstens bis zur gebrauchten Dichte
function* zellenGen(cx,cz){const R=P().bis+10,i0=Math.floor((cx-R)/ZG),i1=Math.floor((cx+R)/ZG),j0=Math.floor((cz-R)/ZG),j1=Math.floor((cz+R)/ZG),L=[];
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x0=i*ZG,z0=j*ZG,d=Math.hypot(Math.max(x0-cx,0,cx-x0-ZG),Math.max(z0-cz,0,cz-z0-ZG));if(d>R)continue;const soll=Math.min(NZ,Math.ceil(NZ*grenze(Math.max(0,d-14))*1.04)+2),k=i+','+j;let c=ZE.get(k);if(!c)ZE.set(k,c={x0,z0,s:Math.abs(i*.618+j*.273)%1,t:Math.abs(i*.391+j*.837)%1,k:0,n:0,A:null,feld:JL.monat});if(c.feld!==JL.monat){c.feld=JL.monat;c.k=c.n=0}if(c.k<soll)L.push([d,c,soll])}
  yield;L.sort((a,b)=>a[0]-b[0]);let q=0;for(const [,c,soll] of L){yield* fuelle(c,soll);if(++q%6===0){W.neu();yield}}
  for(const [k,c] of ZE)if(Math.abs(c.x0-cx)>R+70||Math.abs(c.z0-cz)>R+70)ZE.delete(k);W.neu();laeuft=false}
S.takt=(x,z)=>{if(!grp||S.alt)return;const t=now();if(t>freiT){freiT=t+2000;if(freiLesen())S.leeren()}if(laeuft||Math.hypot(x-lx,z-lz)<9)return;lx=x;lz=z;laeuft=true;W.auftrag('gras',()=>12,()=>zellenGen(x,z))};
S.jetzt=(x,z)=>{if(!grp||S.alt)return;freiLesen();lx=x;lz=z;for(const _ of zellenGen(x,z));};
// ---------- Aufbau ----------
let NF=null,NM=null,NB=null;
S.bauen=function(g,w){W=w;U.uTime=windU;BILD.rt=new THREE.WebGLRenderTarget(1024,1024,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter});BILD.sc=new THREE.Scene();BILD.sc.add(new THREE.AmbientLight(0xffffff,.62));const l=new THREE.DirectionalLight(0xffffff,.55);l.position.set(.4,1,.6);BILD.sc.add(l);BILD.cam=new THREE.OrthographicCamera(-1,1,1,0,.1,60);BILD.cam.position.set(0,0,30);BILD.cam.lookAt(0,0,0);BILD.cam.position.y=0;BILD.cam.updateMatrixWorld();
  for(let k=0;k<4;k++)grasBacken(k);const jl=(m,k)=>{if(typeof JL!=='undefined')JL.patch(m,k);return W.lampe(m)};
  NF=netz('grasFein',900,FEIN(),jl(halmMat(1),'g'));NM=netz('grasEinfach',5200,EINF(),jl(halmMat(0),'g'));const bm=bildMat();NB=netz('grasBild',16000,{},jl(bm,'g'));NF.m.receiveShadow=NM.m.receiveShadow=true;NB.m.receiveShadow=false;
  grp=g;for(const n of [NF,NM,NB])g.add(n.m);mitJahr();for(const _ of S.monat(JL.monat));};
// Nach verlorener Grafik: alle selbst gezeichneten Bilder neu (js/bildschutz.js)
S.neuBacken=()=>{if(!grp)return;for(let k=0;k<4;k++)grasBacken(k);for(const _ of S.monat(JL.monat));};
S.frisch=()=>{lx=1e9;if(W)W.neu();if(grp&&!S.alt)S.takt(cam.position.x,cam.position.z)};   // nach dem Umschalten der Stufe oder Darstellung
S.zielbild=()=>BILD.rt;
S.bilder=()=>BILD.rt?[BILD.rt.texture,flT]:[];
// Büsche einer Kachel für die Ferne: x, y, z, Größe, Zelle (aus revier_welt.js beim Bau der Kachel)
S.buesche=T=>{const L=[];for(const s of T.baum){const c=BUSCH[s.t.name];if(c==null)continue;for(let i=0;i<s.n;i++){const q=i*16,A=s.A;L.push(A[q+12],A[q+13],A[q+14],5263440,Math.hypot(A[q],A[q+1],A[q+2]),0,0,c*4+Math.min(3.9,A[q+5]))}}return new Float32Array(L)};
// ---------- Nach jedem Nachsortieren: sichtbare Zellen einsetzen ----------
S.reichBusch=(fahr,zoom)=>fahr?72:zoom?230:112;
S.sortieren=function(cx,cz,fx,fz,thr,fahr,zoom,kach,cosW){if(!NF)return 0;const an=!S.alt;uNeu.value=an?1:0;if(!an){for(const n of [NF,NM,NB])n.m.visible=false;return 0}
  const p=P(),hoch=Math.max(0,cam.position.y-heightAt(cx,cz)),N=fahr?p.N*.6:p.N,M=fahr?p.M*.8:zoom?p.M*1.5:p.M,ab=M*.8,bB=S.reichBusch(fahr,zoom),RA=fahr?12:15;
  // Auge dicht am Boden (liegend): Gras in der Ferne niedriger, damit es Wild nicht mehr verdeckt als bisher
  // h: gleicht aus, dass dichteres Gras mehr verdeckt – Wild ist auf allen Stufen gleich gut zu sehen
  U.uE.value.set(p.dicht,p.h*jahrH*(.5+.5*Math.min(1,Math.max(0,(hoch-.35)/.9))),1,RA);U.uD.value.set(p.D0,N,M,p.bis);
  for(let k=0;k<4;k++){MA[k].z=ab;MA[k].w=p.bis}for(let k=4;k<8;k++)MA[k].w=p.bis+20;for(let k=8;k<14;k++){MA[k].z=bB*.86;MA[k].w=p.busch}for(let k=4;k<8;k++)if(MA[k].y>0)MA[k].z=FR.MASS[['mais','weizen','raps','rueben'][k-4]].B*p.feld*(fahr?.72:zoom?1.35:1)*.8;
  {const st=typeof AUFBRUCH!=='undefined'&&AUFBRUCH.tritt||[],V=U.uTr.value;for(let i=0;i<6;i++){const s=st[st.length-1-i];s?V[i].set(s[0],s[1],s[2]):V[i].set(1e6,1e6,0)}}
  let a=0,b=0,c=0;const F=NF.a,G=NM.a,H=NB.a,R=p.bis+5;
  const lege=(Q,A,o,n)=>{const w=n*8;for(let e=0;e<8;e++)Q[w+e]=A[o+e]};
  for(const Z of ZE.values()){if(!Z.n)continue;const mx=Z.x0+10-cx,mz=Z.z0+10-cz,m=Math.hypot(mx,mz);if(m>R+14.2||m>16&&mx*fx+mz*fz<thr*m-14.2)continue;const di=Math.max(0,m-14.2),lim=grenze(di),A=Z.A;
    if(di>M+2){// ganze Zelle auf einmal
      let n=Math.min(Z.n,Math.ceil(Z.n*Math.min(1,lim*NZ/Z.k))+1);if(c+n>NB.cap)n=NB.cap-c;if(n>0){H.set(A.subarray(0,n*8),c*8);c+=n}continue}
    for(let i=0,o=0;i<Z.n;i++,o+=8){const x=A[o]-cx,z=A[o+2]-cz,d2=x*x+z*z;if(d2>9&&x*fx+z*fz<thr*Math.sqrt(d2)-1.2)continue;const d=Math.sqrt(d2);if(A[o+4]>grenze(Math.max(0,d-4)))continue;const v=A[o+7]>>2;
      if(v>3){if(d>(A[o+3]===8355710&&v<7?RA:MA[v].z)*.95&&MA[v].y>0&&c<NB.cap)lege(H,A,o,c++);continue}
      if(d<N+(fahr?4:2.2)&&a<NF.cap)lege(F,A,o,a++);if(d>N-10&&d<M+4&&b<NM.cap)lege(G,A,o,b++);if(d>ab-4&&c<NB.cap)lege(H,A,o,c++)}}
  // Büsche
  for(const T of kach.values()){const L=T.busch;if(!L||!L.length)continue;const mx=T.x-cx,mz=T.z-cz,m=Math.hypot(mx,mz);if(m>p.busch+72||m+72<bB*.8||m>75&&mx*fx+mz*fz<Math.cos(Math.min(3.14,cosW+Math.asin(Math.min(1,72/m))))*m)continue;
    for(let o=0;o<L.length&&c<NB.cap;o+=8){const x=L[o]-cx,z=L[o+2]-cz,d2=x*x+z*z;if(d2<bB*bB*.7||d2>p.busch*p.busch||x*fx+z*fz<thr*Math.sqrt(d2))continue;lege(H,L,o,c++)}}
  let tr=0;for(const [n,k] of [[NF,a],[NM,b],[NB,c]]){n.n=k;n.m.visible=k>0;n.m.geometry.instanceCount=k;if(k){n.b.updateRange.offset=0;n.b.updateRange.count=k*8;n.b.needsUpdate=true}tr+=k*n.tr}S.stat.n=[a,b,c];return tr};
return S})();
