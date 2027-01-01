'use strict';
// ===================== Revier: Schilf im Moor – nur im Revier =====================
// Lädt nach revier_frucht.js und vor revier_welt.js. Ein globaler Name bleibt REVIER (REVIER.SCHILF).
// Wo Schilf steht, sagt ein 1-m-Raster (dicht): Gürtel um alle Wasserlöcher, große Flächen dazwischen, mit Lücken, Gassen und ausgefranstem Rand.
// Frei bleiben Wege, Dämme, Wechsel der Sauen, feste Blickschneisen und der Platz um eigene Bauten.
// Drei Stufen wie bei den Feldern: nah volle Halme, dann einfache Halme (beide mit Wind und Umknicken aus dem Fenster-Bild), ab gut 20 m Büschel als Bild.
REVIER.SCHILF=(()=>{
const R0=REVIER,FR=R0.FRUCHT,BC=R0.BC,S={stat:{}};
const L=2,A=6.5,BIS=25,KART=19;                         // Stück 2 × 2 m, Reichweite volle und einfache Halme (m), ab hier Bilder
const HOCH=2.75;                                        // mittlere Höhe der Halme (m)
// ---------- Raster ----------
const X0=-290,Z0=286,NW=880,NH=580;let RA=null;
const BLICKE=[];                                        // Schneisen [x,z,Richtung x,Richtung z,Länge,halbe Breite] – von Wegen über das Moor
function blickePlan(){const rn=R0.zufall(2121);for(const w of R0.WEGE){if(!w.moor)continue;let s=30;for(let i=2;i<w.l.length-2;i++){const a=w.l[i-1],b=w.l[i],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;if((s-=d)>0||!R0.imMoor(b[0],b[1]))continue;s=80+rn()*55;const q=rn()<.5?-1:1,t=(rn()-.5)*.7,nx=-(b[1]-a[1])/d*q,nz=(b[0]-a[0])/d*q,c=Math.cos(t),e=Math.sin(t);BLICKE.push([b[0],b[1],nx*c-nz*e,nx*e+nz*c,70+rn()*50,4.5+rn()*2.5])}}}
function raster(){blickePlan();RA=new Uint8Array(NW*NH);const kd=new Float32Array(NW*NH).fill(99),sn=new Float32Array(NW*NH).fill(9);
  const strecke=(F,ax,az,bx,bz,r)=>{const i0=Math.max(0,Math.floor(Math.min(ax,bx)-r-X0)),i1=Math.min(NW-1,Math.ceil(Math.max(ax,bx)+r-X0)),j0=Math.max(0,Math.floor(Math.min(az,bz)-r-Z0)),j1=Math.min(NH-1,Math.ceil(Math.max(az,bz)+r-Z0)),dx=bx-ax,dz=bz-az,q=dx*dx+dz*dz||1;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=X0+i+.5,z=Z0+j+.5,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/q)),d=Math.hypot(ax+dx*t-x,az+dz*t-z),o=j*NW+i;if(d<F[o])F[o]=d}};
  for(const k of R0.KOLKE)k.p.forEach((a,i)=>{const b=k.p[(i+1)%k.p.length];strecke(kd,a[0],a[1],b[0],b[1],26)});
  for(const w of R0.WECHSEL)for(let i=1;i<w.l.length;i++)strecke(sn,w.l[i-1][0],w.l[i-1][1],w.l[i][0],w.l[i][1],3);
  let n=0;for(let j=0;j<NH;j++)for(let i=0;i<NW;i++){const x=X0+i+.5,z=Z0+j+.5;if(!R0.imMoor(x,z))continue;const o=j*NW+i,wa=R0.wegAbst(x,z),f2=vnoise(x/3.1,z/3.1);if(wa<2.9+f2*1.3||sn[o]<1.1+f2*.6)continue;
    const nass=R0.belag(x,z)===BC.WASSER,kr=kd[o];if(nass&&kr>1.4)continue;
    const g=fbm(x/17+31,z/17-12,2),breit=9+16*fbm(x/33-4,z/33+9,2);let d=1-smooth(breit-5,breit+2,kr+(g-.5)*9);           // Gürtel am Wasser
    const fl=fbm(x/58+3.7,z/58-8.1,3)+(g-.5)*.2;d=Math.max(d,smooth(.455,.5,fl));                                          // große Flächen
    const wald=R0.waldAn(x,z);d*=1-.75*smooth(.5,.62,wald);
    const ga=Math.abs(vnoise(x/21+60,z/21-17)-.5)*(1+.6*f2);if(kr>5||nass)d*=smooth(.022,.05,ga);                           // Gassen
    const lo=fbm(x/8.5-20,z/8.5+44,2);d*=1-smooth(.66,.74,lo);                                                              // Lücken
    d*=smooth(1,6,R0.grenzAbst(x,z)+(f2-.5)*4);
    if(d>.05)for(const b of BLICKE){const px=x-b[0],pz=z-b[1],t=px*b[2]+pz*b[3];if(t<0||t>b[4])continue;const q=Math.abs(px*b[3]-pz*b[2])+(f2-.5)*2.4;if(q<b[5]*(.65+.5*t/b[4])){d*=smooth(.8,1,t/b[4]);break}}
    RA[o]=Math.round(255*Math.max(0,Math.min(1,d)));if(RA[o]>127)n++}
  S.stat.flaeche=n}
// Platz um eigene Bauten bleibt frei (Hochsitze, Kirrungen): Liste [x,z,Radius]
let FREI=[],FK='';
function freiLesen(){const F=[];try{for(const b of (BAU.obj||[]).concat(BAU.fest||[]))if(R0.imMoor(b.x,b.z))F.push([b.x,b.z,/^hs_/.test(b.typ)?4.5:6.5])}catch(e){}const k=F.map(q=>q.map(v=>v.toFixed(1)).join()).join(';');if(k===FK)return false;FK=k;FREI=F;return true}
// 0…1: wie dicht das Schilf an dieser Stelle steht
S.dicht=(x,z)=>{const i=Math.floor(x-X0),j=Math.floor(z-Z0);if(i<0||j<0||i>=NW||j>=NH)return 0;if(!RA)raster();const v=RA[j*NW+i];if(!v)return 0;for(const f of FREI)if((x-f[0])**2+(z-f[1])**2<f[2]*f[2])return 0;return v/255};
S.an=(x,z)=>S.dicht(x,z)>.5;
// ---------- Umgeknickt (nur bis zum nächsten Monat, zählt nicht als Flurschaden) ----------
const PL_=new Map(),pk=(ix,iz)=>(ix>>6)+','+(iz>>6);
S.richtung=(ix,iz)=>{const c=PL_.get(pk(ix,iz)),v=c?c[(iz&63)*64+(ix&63)]:0;return v?(v-1)/253*6.2832:false};
S.platt=(x,z)=>S.richtung(Math.floor(x*4),Math.floor(z*4))!==false;
function druecken(x,z,r){if(S.dicht(x,z)<.1)return;const ix=Math.floor(x*4),iz=Math.floor(z*4),k=pk(ix,iz);let c=PL_.get(k);if(!c)PL_.set(k,c=new Uint8Array(4096));const o=(iz&63)*64+(ix&63);if(c[o])return;c[o]=1+Math.round((((r%6.2832)+6.2832)%6.2832)/6.2832*253);R0.WELTB.fensterZelle(ix,iz)}
let vor=null;
S.fahren=function(f){if(!f||!S.nah){vor=null;return}const q={x:f.x,z:f.z,h:f.h,id:f.id},p=vor;vor=q;if(!p||p.id!==q.id)return;const D=Math.hypot(q.x-p.x,q.z-p.z);if(D<.001||D>12)return;const t=f.t,n=Math.ceil(D/.14),r=Math.atan2(q.z-p.z,q.x-p.x);
  for(let k=1;k<=n;k++){const s=k/n,x=p.x+(q.x-p.x)*s,z=p.z+(q.z-p.z)*s,c=Math.cos(q.h),si=Math.sin(q.h);for(const lz of [t.fz,t.rz])for(const sx of [-1,1])for(const b of [-.2,-.07,.07,.2]){const lx=sx*t.track/2+b;druecken(x+c*lx+si*lz,z-si*lx+c*lz,r)}}};
// ---------- Modelle: Farbe je Monat (Halm unten, Halm oben, Blatt, Rispe), dazu junge Triebe im Frühjahr ----------
const FARBE={1:['b59f6c','cdb988','bda673','a08c70'],2:['b49d69','cbb684','b9a26e','9c886c'],3:['b19a63','c8b27c','b49d64','98846a'],4:['a99a5c','c3b074','8f9a4c','98846a'],5:['8d9450','b5ad68','6f9440','98876a'],6:['6d8c42','93a858','5f8c3a','9a8a66'],7:['5f8640','86a352','55843a','8a7355'],8:['648443','8fa657','5d863c','7c6258'],9:['7f8c48','a9ab62','7d9344','86705a'],10:['a18f4e','c3aa66','b09a4c','907a60'],11:['b09a60','c9b27a','bb9f5c','94796a'],12:['b49e69','ccb783','bca571','9c866c']};
const rgb=h=>{const v=parseInt(h,16);return [(v>>16)/255,(v>>8&255)/255,(v&255)/255]},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),dun=(a,k)=>a.map(v=>v*k);
function stueck(mo,v,fein){const b=FR.bau(),[c0,c1,cb,cr]=FARBE[mo].map(rgb),N=28,jung=mo===4||mo===5;
  for(let i=0;i<N;i++){const r=R0.zufall(12000+v*331+i*977),x=((i%7)+.5+(r()-.5)*1.1)/7*L-L/2,z=((i/7|0)+.5+(r()-.5)*1.1)/4*L-L/2,h=HOCH*(.8+r()*.36),w=r()*6.283,le=.14+r()*.26,k=.85+r()*.3,u=dun(mix(c0,c1,r()*.4),k*.8),o=dun(mix(c0,c1,.5+r()*.5),k),bl=dun(mix(cb,c1,r()*.45),k);b.fuss(x,z);
    const am=t=>[x+Math.cos(w)*le*t*t,h*t,z+Math.sin(w)*le*t*t],m=am(.55),e=am(1);
    if(fein){b.stab([x,0,z],m,.0062,.005,u,mix(u,o,.6),3);b.stab(m,e,.005,.003,mix(u,o,.6),o,3)}else{b.halm([x,0,z],m,.0115,u,mix(u,o,.6),w+.8);b.halm(m,e,.009,mix(u,o,.6),o,w+.8)}
    const nb=fein?8:4;for(let q=0;q<nb;q++){const t=(fein?.18:.28)+q*(fein?.095:.17),p=am(t),a=w+q*2.75+(r()-.5)*.5,ll=(.46+r()*.2)*(1-.3*t);b.blatt(p[0],p[1],p[2],a,ll,fein?.024:.042,ll*(.75+r()*.35),ll*(.12+r()*.34),mix(bl,o,q*.05),fein?5:2,{flach:!fein,falz:.35,dreh:(r()-.5)*.9})}
    // Rispe: dichtes, nach einer Seite hängendes Büschel aus feinen Ästen
    if(r()<.75){const f=dun(cr,.85+r()*.3),g=mix(f,c1,.4),n=fein?15:5,nx=Math.cos(w),nz=Math.sin(w);for(let q=0;q<n;q++){const u=q/(n-1),a=w+Math.sin(q*2.4)*(fein?1.5:.9),l=(.13+.1*Math.sin(u*3))*(fein?1:1.15),y=-.12+u*.2,s=[e[0]+nx*u*.03,e[1]+y,e[2]+nz*u*.03],m2=[s[0]+Math.cos(a)*l*.34+nx*.02,s[1]+l*.62,s[2]+Math.sin(a)*l*.34+nz*.02],t=[m2[0]+Math.cos(a)*l*.26+nx*.05,m2[1]+l*(.16-.3*Math.abs(Math.sin(q*2.4))),m2[2]+Math.sin(a)*l*.26+nz*.05];b.halm(s,m2,fein?.0075:.019,f,mix(f,g,.5),a+1.57);b.halm(m2,t,fein?.011:.024,mix(f,g,.5),g,a+1.2)}}
    if(jung&&i%2===0){const jh=mo===4?.55:1.15,gg=rgb('6f9a3e');for(let q=0;q<(fein?3:2);q++){const a=r()*6.28;b.blatt(x+.06,.02,z+.05,a,.3,.04,jh,.02,gg,fein?3:1,{flach:!fein})}}}
  return b.geo(HOCH*.62)}
// ---------- Bilder für die Ferne: drei Büschel, aus den echten Modellen gezeichnet ----------
const KA={n:3,w:3.6,h:3.5};
function kartenBild(mo){if(!KA.rt){KA.rt=new THREE.WebGLRenderTarget(768,256,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter});KA.sc=new THREE.Scene();KA.sc.add(new THREE.AmbientLight(0xffffff,.62));const l=new THREE.DirectionalLight(0xffffff,.55);l.position.set(.4,1,.6);KA.sc.add(l);KA.cam=new THREE.OrthographicCamera(-KA.w/2,KA.w/2,KA.h,0,.1,60);KA.cam.position.set(0,0,30);KA.cam.lookAt(0,0,0)}
  const g=new THREE.Group();KA.sc.add(g);const old=renderer.getRenderTarget(),oa=renderer.getClearAlpha(),oc=new THREE.Color(),ac=renderer.autoClear,sh=renderer.shadowMap.autoUpdate;renderer.getClearColor(oc);renderer.shadowMap.autoUpdate=false;renderer.autoClear=true;
  try{for(let k=0;k<KA.n;k++){g.clear();for(const [x,z] of [[-.78,-.6],[.8,-.4],[0,.35]]){const m=new THREE.Mesh(S.pool.find(p=>!p.fein&&p.v===(k+(x>0?1:0))%3).im.geometry,FR.BILDMAT);m.position.set(x*.86,0,z);m.rotation.y=k+x*2;m.scale.set(.8,.94+.1*((k+x)&1),.8);g.add(m)}
    KA.rt.viewport.set(k*256,0,256,256);KA.rt.scissor.set(k*256,0,256,256);KA.rt.scissorTest=true;renderer.setRenderTarget(KA.rt);renderer.setClearColor(0,0);renderer.render(KA.sc,KA.cam)}
  }finally{renderer.setRenderTarget(old);renderer.setClearColor(oc,oa);renderer.autoClear=ac;renderer.shadowMap.autoUpdate=sh;KA.sc.remove(g)}}
// Alle Büschel liegen fest in einem Netz; das Grafikprogramm dreht sie zum Betrachter und lässt sie nach Rang mit der Entfernung ausdünnen (kein plötzliches Auftauchen)
const uK={value:new THREE.Vector4(KART,BIS,1,0)};
function kartenListe(){const P=[],rn=R0.zufall(5151),st=1.75;for(let z=Z0;z<Z0+NH;z+=st)for(let x=X0;x<X0+NW;x+=st){const px=x+rn()*st,pz=z+rn()*st,a=rn(),b=rn(),c=rn(),d=S.dicht(px,pz);if(d<.3||a>d*1.1||a>.62)continue;const rand=Math.min(S.dicht(px+1.2,pz),S.dicht(px-1.2,pz),S.dicht(px,pz+1.2),S.dicht(px,pz-1.2))<.3;if(rand&&R0.wegAbst(px,pz)<4.6)continue;P.push(px,heightAt(px,pz)-.06,pz,(rand?.72:.9)+b*.26,c,Math.floor(rn()*3))}return P}
function kartenBauen(grp){const P=kartenListe(),n=P.length/6;S.stat.buesche=n;if(!KA.m){const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(1,1);q.translate(0,.5,0);g.index=q.index;for(const k of ['position','uv'])g.setAttribute(k,q.attributes[k]);const no=new Float32Array(12);for(let i=0;i<4;i++)no[i*3+1]=1;g.setAttribute('normal',new THREE.BufferAttribute(no,3));
    const m=new THREE.MeshLambertMaterial({map:KA.rt.texture,alphaTest:.36,side:THREE.DoubleSide});m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uTime:windU,uSp:FR.U.uSp,uK});sh.fragmentShader='varying float vD;varying float vF;\nfloat dHash(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n'+sh.fragmentShader.replace('#include <map_fragment>','if(vF<dHash(gl_FragCoord.xy))discard;vec4 tq=texture2D(map,vUv);diffuseColor.rgb*=tq.rgb/max(tq.a,.35)*vD;diffuseColor.a=tq.a;').split(': vLightBack').join(': vLightFront').split(': vIndirectBack').join(': vIndirectFront');
      sh.vertexShader='attribute vec4 ort;attribute vec2 rang;uniform float uTime;uniform vec2 uSp;uniform vec4 uK;varying float vD;varying float vF;\n'+sh.vertexShader.replace('#include <uv_vertex>','vUv=vec2((uv.x*.98+.01+rang.y)/3.,uv.y*.99+.005);').replace('#include <project_vertex>',`
        float kd=distance(ort.xz,uSp),lim=(rang.x<.25?520.:rang.x<.55?230.:95.)*uK.z,hk=1.-smoothstep(lim*.72,lim,kd);vF=smoothstep(uK.x,uK.y,kd)*1.02;vD=.82+.3*fract(rang.x*7.3);
        vec2 bl=normalize(cameraPosition.xz-ort.xz+vec2(.001,0.)),re=vec2(bl.y,-bl.x);float br=${KA.w.toFixed(1)}*ort.w*(1.+.35*smoothstep(80.,260.,kd));
        vec4 kw=vec4(ort.xyz,1.);kw.xz+=re*transformed.x*br;kw.y+=transformed.y*${KA.h.toFixed(1)}*ort.w*hk;kw.xz+=vec2(sin(uTime*1.35+ort.x*.32+ort.z*.2),cos(uTime*1.1+ort.x*.16-ort.z*.27)*.7)*.09*transformed.y*transformed.y;
        if(hk<=.02||vF<=0.)kw.y=-400.;vec4 mvPosition=viewMatrix*modelMatrix*kw;gl_Position=projectionMatrix*mvPosition;`)};m.customProgramCacheKey=()=>'revier-schilf';
    KA.g=g;KA.m=new THREE.Mesh(g,m);KA.m.frustumCulled=false;KA.m.matrixAutoUpdate=false;KA.m.name='schilfFern';grp.add(KA.m)}
  const o=new Float32Array(n*4),r=new Float32Array(n*2);for(let i=0;i<n;i++){const q=i*6;o.set([P[q],P[q+1],P[q+2],P[q+3]],i*4);r.set([P[q+4],P[q+5]],i*2)}KA.g.setAttribute('ort',new THREE.InstancedBufferAttribute(o,4));KA.g.setAttribute('rang',new THREE.InstancedBufferAttribute(r,2));KA.g.instanceCount=n}
// ---------- Aufbau und Monatswechsel ----------
S.pool=[];let grp=null;
function poolNeu(mo){const neu=[];for(let v=0;v<3;v++)for(const fein of [1,0]){const cap=fein?60:420,mat=FR.material(fein?-1:A,fein?A:BIS,fein?0:5,0),im=new THREE.InstancedMesh(stueck(mo,v,fein),mat,cap);im.count=0;im.visible=false;im.frustumCulled=false;im.receiveShadow=true;im.matrixAutoUpdate=false;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);neu.push({im,mat,fein,v,cap,n:0,tr:im.geometry.attributes.position.count/3})}return neu}
S.monat=function*(mo){if(!grp)return;const neu=[];for(const p of poolNeu(mo)){neu.push(p);yield}for(const p of S.pool){grp.remove(p.im);p.im.geometry.dispose();p.im.dispose();p.mat.dispose()}S.pool=neu;for(const p of neu)grp.add(p.im);kartenBild(mo);PL_.clear();R0.WELTB.fensterNeu()};
S.neuBacken=()=>{if(grp)kartenBild(JL.monat)};
S.bauen=function(g){grp=g;freiLesen();S.pool=poolNeu(JL.monat);for(const p of S.pool)g.add(p.im);kartenBild(JL.monat);kartenBauen(g)};
const abstand=(x,z)=>{const b=R0.BY.moor.b;return Math.hypot(Math.max(b.x0-x,0,x-b.x1),Math.max(b.z0-z,0,z-b.z1))};
let freiT=0;
// aus revier_welt.js nach jedem Nachsortieren: nahe Stücke im 2-m-Raster einsetzen
S.sortieren=function(cx,cz,fx,fz,thr,fahr,zoom){if(!grp)return 0;const ab=abstand(cx,cz);S.nah=ab<40;KA.m.visible=ab<480;const RK=fahr?.8:zoom?1.2:1;uK.value.set(KART*RK,BIS*RK,fahr?.75:zoom?1.6:1,0);let tr=KA.m.visible?KA.g.instanceCount*2:0;for(const p of S.pool){p.n=0;p.mat.userData.stufe.value.set(p.fein?-1:fahr?3.5:A,p.fein?(fahr?3.5:A):BIS*RK,p.fein?0:5)}
  if(S.nah){const now=performance.now();if(now>freiT){freiT=now+1500;if(freiLesen()){kartenBauen(grp);R0.WELTB.fensterNeu()}}
    const R=BIS*RK+1.5,RA2=(fahr?3.5:A)+1.6,ab2=(fahr?3.5:A)-1.6,i0=Math.floor((cx-R)/L),i1=Math.ceil((cx+R)/L),j0=Math.floor((cz-R)/L),j1=Math.ceil((cz+R)/L);
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=(i+.5)*L,z=(j+.5)*L,dx=x-cx,dz=z-cz,d2=dx*dx+dz*dz;if(d2>R*R||(d2>20&&dx*fx+dz*fz<thr*Math.sqrt(d2)-1.6))continue;if(S.dicht(x,z)<.1&&S.dicht(x-.8,z-.8)<.1&&S.dicht(x+.8,z-.8)<.1&&S.dicht(x-.8,z+.8)<.1&&S.dicht(x+.8,z+.8)<.1)continue;
      const d=Math.sqrt(d2),h=hsh(i,j,9),v=Math.floor(h*3)%3,q=Math.floor(h*97)%4,c=[1,0,-1,0][q],s=[0,1,0,-1][q],y=heightAt(x,z),hs=.9+.22*vnoise(x/7,z/7);
      for(const p of S.pool){if(p.v!==v||(p.fein?d>RA2:d<ab2)||p.n>=p.cap)continue;const a=p.im.instanceMatrix.array,k=p.n++*16;a[k]=c;a[k+1]=0;a[k+2]=s;a[k+3]=0;a[k+4]=0;a[k+5]=hs;a[k+6]=0;a[k+7]=0;a[k+8]=-s;a[k+9]=0;a[k+10]=c;a[k+11]=0;a[k+12]=x;a[k+13]=y-.04;a[k+14]=z;a[k+15]=1}}}
  for(const p of S.pool){p.im.visible=p.n>0;p.im.count=p.n;if(p.n){const a=p.im.instanceMatrix;a.updateRange.offset=0;a.updateRange.count=p.n*16;a.needsUpdate=true}tr+=p.n*p.tr}S.stat.dreiecke=Math.round(tr);return tr};
return S})();
