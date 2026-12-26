'use strict';
// ===================== Aufbrechen, Teil 5: Rückenlage, Bauchschnitt am Fell, offene Bauch- und Brusthöhle (erweitert AUFBRUCH) =====================
(()=>{
const {V,kl,mix,weich,rausch,stoff,fertig,roh,fm}=AUFBRUCH._,M4=()=>new THREE.Matrix4(),GR=Math.PI/180;
// ---------- Rückenlage: Läufe gestreckt und gespreizt, Haupt auf dem Boden (Schrittfolge, damit kein Bild stockt) ----------
const LAGE={deer:{v:[14,44,30,4],h:[-14,-62,-44,-62],pv:[26,34],ph:[34,46]},boar:{v:[10,38,22,0],h:[-10,-54,-40,-58],pv:[24,30],ph:[30,40]}};
AUFBRUCH._.rueckenlage=function*(a,ry,ort,seite,boden){const h=HALTUNG._,H=h.geruest(a),K=H.B,s=a.g.scale.x,LG=LAGE[H.src]||LAGE.deer,EIN=.009;h.grund(H);h.ruecken(H,0,0);
  for(const k of ['v','h'])for(const S of ['L','R']){const sx=Math.sign(H.R.get(K[k][S][1]).o.x-H.R.get(K.brust).o.x)||(S==='L'?1:-1),z=(S==='L'?1:-1)*2;h.lauf(H,k,S,LG[k].map(w=>(w+z)*GR),LG['p'+k].map(w=>w*GR*sx))}
  h.hals(H,{hals:0,haupt:0,hl:0,kl:0,tau:0});if(K.wedel.length)for(const b of K.wedel)h.stelle(H,b,h.dreh(h.X,0),h.dreh(h.X,0));h.basis(H);yield;
  const len=.55*s,c=Math.cos(ry),sn=Math.sin(ry),b=boden,hz=(b(ort.x+sn*len,ort.z+c*len)-b(ort.x-sn*len,ort.z-c*len))/(2*len),hx=(b(ort.x+c*len,ort.z-sn*len)-b(ort.x-c*len,ort.z+sn*len))/(2*len),vz=V(0,hz,1).normalize(),vx=V(1,hx,0),vy=vz.clone().cross(vx).normalize();vx.crossVectors(vy,vz).normalize();
  const QE=h.dreh(h.Y,ry).multiply(h.Q().setFromRotationMatrix(M4().makeBasis(vx,vy,vz))),mitte=H.R.get(K.brust).o.clone().add(H.R.get(K.becken).o).multiplyScalar(.5),QB=h.Q(),P=V(0,0,0),t=V(0,0,0);let nick=0,py=0;
  const setz=()=>{QB.copy(QE).multiply(h.dreh(h.X,nick)).multiply(h.dreh(h.Z,seite*170*GR));t.copy(mitte).multiplyScalar(s).applyQuaternion(QB);P.set(ort.x-t.x,py,ort.z-t.z)},hoehe=x=>{h.ort(x,t).multiplyScalar(s).applyQuaternion(QB).add(P);return t.y-b(t.x,t.z)},tief=L=>{let m=1e9;for(const x of L){const q=hoehe(x);if(q<m)m=q}return m};
  const vorn=['t1','vL1','vR1'].flatMap(g=>H.G[g]||[]),hin=['t0','hL1','hR1'].flatMap(g=>H.G[g]||[]),lang=(H.R.get(K.brust).o.z-H.R.get(K.becken).o.z)*s*1.15;
  for(let i=0;i<8;i++){setz();const a1=tief(vorn),a0=tief(hin);nick=kl(nick-(a1-a0)/lang*-.8,-.3,.3);py-=(a1+a0)/2+EIN;setz()}py-=Math.min(tief(vorn),tief(hin))+EIN;setz();yield;
  // Läufe, die in den Boden reichen, weiter anheben (steiler Hang)
  for(const k of ['v','h'])for(const S of ['L','R']){const G=[2,3,4].flatMap(i=>H.G[k+S+i]||[]),sx=Math.sign(H.R.get(K[k][S][1]).o.x-H.R.get(K.brust).o.x)||1;for(let i=0;i<8&&tief(G)<.0;i++){const f=1-(i+1)*.13;h.lauf(H,k,S,LG[k].map(w=>w*GR*mix(1,f,.4)),LG['p'+k].map(w=>w*GR*sx*f));h.basis(H)}yield}
  // Hals und Haupt ablegen; Geweih dreht das Haupt zur Seite
  const KG=[...H.G.k||[]],NG=H.G.n||[],GG=H.geweih||[],nw=K.hals[0],M=h.MODELL[H.src];
  const kosten=x=>{h.hals(H,{hals:kl(x[0],M.hals[0]*GR,M.hals[1]*GR),haupt:kl(x[1],-60*GR,70*GR),hl:x[2],kl:x[3],tau:x[4]});h.ast(nw);let e=0,m=0,mi=1e9;for(const q of KG){const d=hoehe(q);m+=d;if(d<mi)mi=d;if(d<-EIN)e+=(d+EIN)*(d+EIN)*4e4}e+=m/KG.length*5;m=0;for(const q of NG){const d=hoehe(q);m+=d;if(d<-EIN)e+=(d+EIN)*(d+EIN)*4e4}if(NG.length)e+=m/NG.length*2;for(const q of GG){const d=hoehe(q);if(d<-EIN)e+=(d+EIN)*(d+EIN)*4e4}if(mi>0)e+=mi*mi*2e3;
    return e+x[0]*x[0]*.7+x[1]*x[1]*.7+x[2]*x[2]*.8+(x[3]-x[2])*(x[3]-x[2])*1.0+(Math.abs(x[4])-(GG.length?0:.0))*(Math.abs(x[4]))*.25};
  let best=null,bk=1e18;const gr=GG.length>0&&H.src==='deer',ST=gr?[[.1,.1,.35*seite,.5*seite,1.35*seite],[.1,.1,-.35*seite,-.5*seite,-1.35*seite],[.2,.4,.2*seite,.3*seite,2*seite]]:[[.1,-.1,.05,.1,.35*seite],[.25,.2,.2*seite,.3*seite,.9*seite]];
  for(const st of ST){let x=st.slice(),k=kosten(x),sw=.24;for(let n=0;n<24&&sw>.006;n++){let bes=false;for(let i=0;i<5;i++)for(const v of [1,-1]){const y=x.slice();y[i]+=v*sw;const q=kosten(y);if(q<k-1e-6){k=q;x=y;bes=true;break}yield}if(!bes)sw*=.5}if(k<bk){bk=k;best=x}}kosten(best);
  return {H,P:P.clone(),Q:QB.clone(),tief}};

// ---------- Schnitt: gleiche Lage und gleicher Endzustand wie HALTUNG.zustand(tier,'auf'), dazu Länge, Weite und Einfallen einzeln ----------
// Halbe Weite (Anteil der Rumpflänge uSW) an der Stelle f
const GW=`float saum(float f){float g=(f-.035)/max(uLang-.035,.001);if(g<=0.||g>=1.||uLang<.06)return 0.;float e=smoothstep(0.,.09,g)*smoothstep(1.,.86,g)*min(1.,uLang/.3);return (.012+.026*sin(g*3.14159))*e*uAuf+.0010*sin(f*31.)*e*uAuf+uWeit*.155*pow(max(0.,sin(3.14159*pow(g,.85))),.75)*mix(1.,.62,smoothstep(.45,.85,f));}
 vec3 klaff(float f,float q,float h){float w=saum(f),zone=smoothstep(-.02,.25,f)*(1.-smoothstep(.55,.95,f))*smoothstep(-.42,-.02,h)*smoothstep(.36,.10,abs(q));float n=clamp(1.-(abs(q)-w-.05)/.15,0.,1.)*step(-.30,h)*uWeit*smoothstep(0.,.03,w);n*=n;
  float lippe=smoothstep(.10,.0,abs(q))*smoothstep(-.12,.0,h)*smoothstep(.0,.12,f)*(1.-smoothstep(.88,1.,f));return -uSU*zone*uLeer*uAuf*uSW*.065+uSQ*sign(q)*(lippe*uAuf*.022*step(.001,w)+n*.030)*uSW+uSU*n*.026*uSW;}`;
const wJS=(U,f)=>{const g=(f-.035)/Math.max(U.uLang.value-.035,.001);if(g<=0||g>=1||U.uLang.value<.06)return 0;const e=weich(0,.09,g)*weich(1,.86,g)*Math.min(1,U.uLang.value/.3),A=U.uAuf.value;return (.012+.026*Math.sin(g*Math.PI))*e*A+U.uWeit.value*.155*Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(g,.85))),.75)*mix(1,.62,weich(.45,.85,f))};
const KOPF='uniform float uAuf,uSW,uLang,uWeit,uLeer;uniform vec3 uSA,uSB,uSQ,uSU;\n'+GW+'\n';
const FKOPF='uniform float uAuf,uLang,uWeit;varying vec4 vSch;varying float vSaum;\n';
const TAB=new Map();
// Oberfläche des Bauchs im Rohraum: Höhe h an (f,q), aus den Dreiecken der Haut
function tabelle(H,U){const g=H.haut.geometry,key=g.uuid+'|'+H.a.kk;if(TAB.has(key))return TAB.get(key);const P=g.attributes.position,I=g.index?g.index.array:null,A=U.uSA.value,ab=U.uSB.value.clone().sub(A),sl=ab.length(),ad=ab.clone().divideScalar(sl),q=U.uSQ.value,u=U.uSU.value,W=U.uSW.value,n=P.count,F=new Float32Array(n),G=new Float32Array(n),Z=new Float32Array(n),v=V(0,0,0);
  for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).sub(A);F[i]=v.dot(ad)/sl;G[i]=v.dot(q)/W;Z[i]=v.dot(u)/W}const NF=40,NQ=8,DQ=.045,T=new Float32Array((NF+1)*(NQ*2+1)).fill(-9),m=I?I.length:n;
  for(let t=0;t<m;t+=3){const a=I?I[t]:t,b=I?I[t+1]:t+1,c=I?I[t+2]:t+2;if(Math.max(Z[a],Z[b],Z[c])<-.35)continue;const f0=Math.max(0,Math.ceil(Math.min(F[a],F[b],F[c])*NF)),f1=Math.min(NF,Math.floor(Math.max(F[a],F[b],F[c])*NF)),q0=Math.max(-NQ,Math.ceil(Math.min(G[a],G[b],G[c])/DQ)),q1=Math.min(NQ,Math.floor(Math.max(G[a],G[b],G[c])/DQ)),D=(F[b]-F[a])*(G[c]-G[a])-(F[c]-F[a])*(G[b]-G[a]);if(Math.abs(D)<1e-12)continue;
    for(let i=f0;i<=f1;i++)for(let j=q0;j<=q1;j++){const x=i/NF-F[a],y=j*DQ-G[a],s=(x*(G[c]-G[a])-y*(F[c]-F[a]))/D,r=(y*(F[b]-F[a])-x*(G[b]-G[a]))/D;if(s<-1e-4||r<-1e-4||s+r>1.0001)continue;const z=Z[a]+(Z[b]-Z[a])*s+(Z[c]-Z[a])*r,k=i*(NQ*2+1)+j+NQ;if(z>T[k]&&z<.12)T[k]=z}}
  // Läufe am Rand (Sprünge) und Lücken glätten: von der Mitte nach außen darf es nur fallen
  for(let i=0;i<=NF;i++){const o=i*(NQ*2+1)+NQ;if(T[o]<-5)T[o]=i?T[o-(NQ*2+1)]:0;for(const s of [1,-1])for(let j=1;j<=NQ;j++){const k=o+s*j,vo=T[o+s*(j-1)];if(T[k]<-5||T[k]>vo+.012)T[k]=vo-(T[k]<-5?.02:-.004);else if(T[k]<vo-.05)T[k]=vo-.05}}
  const h=(f,x)=>{const a=kl(f,0,1)*NF,b=kl(x/DQ,-NQ,NQ)+NQ,i=Math.min(NF-1,Math.floor(a)),j=Math.min(NQ*2-1,Math.floor(b)),k=i*(NQ*2+1)+j,w=NQ*2+1;return mix(mix(T[k],T[k+1],b-j),mix(T[k+w],T[k+w+1],b-j),a-i)};
  // Gewichte der Haut an der Stelle (nächster Punkt)
  const nah=(f,x)=>{const z=h(f,x);let b=0,bd=1e9;for(let i=0;i<n;i++){const d=((F[i]-f)*sl/W)**2+(G[i]-x)**2+(Z[i]-z)**2;if(d<bd){bd=d;b=i}}return b},S=g.attributes.skinIndex,SW=g.attributes.skinWeight,ua=u.dot(ad),lg=ad.clone().addScaledVector(u,-ua).normalize(),la=lg.dot(ad),roh1=(f,x,o,z1)=>{const z=(z1==null?h(f,x):z1)*W;return o.copy(A).addScaledVector(lg,(f*sl-z*ua)/la).addScaledVector(q,x*W).addScaledVector(u,z)};
  // genaue Stelle auf der Haut: Dreieck suchen, Höhe und Gewichte daraus mischen (höchstens 4 Knochen)
  const LI=[];for(let t=0;t<m;t+=3){const a=I?I[t]:t,b=I?I[t+1]:t+1,c=I?I[t+2]:t+2;if(Math.max(Z[a],Z[b],Z[c])>-.35&&Math.max(F[a],F[b],F[c])>-.02&&Math.min(F[a],F[b],F[c])<1.02&&Math.min(Math.abs(G[a]),Math.abs(G[b]),Math.abs(G[c]))<.24)LI.push(a,b,c)}
  const genau=(f,x)=>{const zt=h(f,x);let be=null,bd=.05;for(let t=0;t<LI.length;t+=3){const a=LI[t],b=LI[t+1],c=LI[t+2];if(G[a]<x&&G[b]<x&&G[c]<x||G[a]>x&&G[b]>x&&G[c]>x||F[a]<f&&F[b]<f&&F[c]<f||F[a]>f&&F[b]>f&&F[c]>f)continue;const D=(F[b]-F[a])*(G[c]-G[a])-(F[c]-F[a])*(G[b]-G[a]);if(Math.abs(D)<1e-12)continue;const X=f-F[a],Y=x-G[a],s=(X*(G[c]-G[a])-Y*(F[c]-F[a]))/D,r=(Y*(F[b]-F[a])-X*(G[b]-G[a]))/D;if(s<-1e-3||r<-1e-3||s+r>1.001)continue;const z=Z[a]+(Z[b]-Z[a])*s+(Z[c]-Z[a])*r,d=Math.abs(z-zt);if(d<bd){bd=d;be=[a,b,c,1-s-r,s,r,z]}}
    if(!be){const i=nah(f,x);be=[i,i,i,1,0,0,zt]}const W4=new Map();for(let k=0;k<3;k++)for(const q of ['X','Y','Z','W']){const w=SW['get'+q](be[k])*be[3+k];if(w>0){const b=S['get'+q](be[k]);W4.set(b,(W4.get(b)||0)+w)}}const l=[...W4].sort((a,b)=>b[1]-a[1]).slice(0,4),su=l.reduce((a,b)=>a+b[1],0);while(l.length<4)l.push([0,0]);return {z:be[6],i:l.map(a=>a[0]),w:l.map(a=>a[1]/su)}};
  const E={h,nah,genau,S,SW,roh:roh1,sl,W,streifen:null};TAB.set(key,E);return E}
const VOLL={uLang:{value:1},uAuf:{value:1},uWeit:{value:1}};
function* streifen(E){if(E.streifen)return E.streifen;const N=64,g=roh(),at={p1:[],p2:[],zu:[],si:[],sw:[],si2:[],sw2:[],wq:[]},v=V(0,0,0),F=[[.74,.62,.50],[.90,.83,.70],[.80,.60,.50],[.50,.17,.14],[.40,.12,.11]];
  for(const s of [1,-1])for(let i=0;i<=N;i++){if(i%16===15)yield;const f=i/N,wo=Math.max(.024,wJS(VOLL,f)),g0=E.genau(f,s*.001),g1=E.genau(f,s*.09),g2=E.genau(f,s*.18),fg=Math.max(f,.04),ga=E.genau(fg,s*.02),gb=E.genau(fg,s*wo);for(let l=0;l<5;l++){E.roh(f,0,v,g0.z);g.p.push(v.x,v.y,v.z);E.roh(f,s*.09,v,g1.z);at.p1.push(v.x,v.y,v.z);E.roh(f,s*.18,v,g2.z);at.p2.push(v.x,v.y,v.z);at.zu.push(f,s,l);const n=rausch(f*40,l,s);g.c.push(...F[l].map(c=>c*(.88+.24*n)));at.si.push(...ga.i);at.sw.push(...ga.w);at.si2.push(...gb.i);at.sw2.push(...gb.w);at.wq.push(wo)}}
  const je=(N+1)*5;for(let s=0;s<2;s++)for(let i=0;i<N;i++)for(let l=0;l<4;l++){const a=s*je+i*5+l,b=a+1,c=a+5,d=c+1;g.i.push(a,c,b,b,c,d)}
  const G=fertig(g,E.W*1.3),n=g.p.length/3;G.attributes.ruheN.array.forEach((_,i,A)=>A[i]=.577);for(const k of ['p1','p2','zu'])G.setAttribute(k,new THREE.Float32BufferAttribute(at[k],3));G.setAttribute('si2',new THREE.Float32BufferAttribute(at.si2,4));G.setAttribute('sw2',new THREE.Float32BufferAttribute(at.sw2,4));G.setAttribute('wq',new THREE.Float32BufferAttribute(at.wq,1));G.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(at.si,4));G.setAttribute('skinWeight',new THREE.Float32BufferAttribute(at.sw,4));return E.streifen=G}
AUFBRUCH._.schnitt=function*(a){if(a._aufSchnitt)return a._aufSchnitt;const H=HALTUNG._.geruest(a),m=H.haut.material;
  // Maße aus HALTUNG holen (legt m.userData.schnitt an und hängt den eigenen Zusatz ein); hier wird er durch die Fassung mit Länge und Weite ersetzt
  const alt=m.onBeforeCompile,altK=m.customProgramCacheKey,z0=a.haltZustand;let vor=null,vorK=null;if(!m.userData.schnitt){vor=alt;vorK=altK;HALTUNG.zustand(a,'auf');HALTUNG.zustand(a,'decke');a.haltZustand=z0}else{vor=m.userData.vorSchnitt||null;vorK=m.userData.vorSchnittK||null}
  const U=m.userData.schnitt;Object.assign(U,{uLang:{value:1},uWeit:{value:0},uLeer:{value:1}});
  m.onBeforeCompile=function(sh,r){if(vor)vor.call(this,sh,r);Object.assign(sh.uniforms,U);
    sh.vertexShader=KOPF+'varying vec4 vSch;varying float vSaum;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     {vec3 ab=uSB-uSA;float sl=length(ab);vec3 d=position-uSA;float f=dot(d,ab)/(sl*sl),q=dot(d,uSQ)/uSW,h=dot(d,uSU)/uSW;vSch=vec4(f,q,h,0.);vSaum=0.;transformed+=klaff(f,q,h);}`);
    sh.fragmentShader='uniform float uSW,uLeer;uniform vec3 uSA,uSB,uSQ,uSU;\n'+FKOPF+GW+'\n'+sh.fragmentShader.replace('#include <color_fragment>',`
     float sf=vSch.x,sBr=0.;if(uAuf>.01&&sf>0.&&sf<1.&&vSch.z>-.30){sBr=saum(sf);if(sBr>.0005&&abs(vSch.y)<sBr)discard;}
     #include <color_fragment>
     if(uAuf>.01){if(!gl_FrontFacing&&vSch.z<.30&&sf>-.8&&sf<1.3){float ri=smoothstep(.35,.9,sin(sf*46.+vSch.z*9.));vec3 hoehle=mix(vec3(.33,.085,.075),vec3(.62,.36,.31),ri*step(.42,sf)*.55);diffuseColor.rgb=mix(hoehle,vec3(.17,.03,.03),smoothstep(.0,-.32,vSch.z)*.7);}
      else if(gl_FrontFacing&&sBr>.0005&&vSch.z>-.30){float k=abs(vSch.y)-sBr;float rand=1.-smoothstep(.003,.008,k);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.66,.58),rand*.9);
       float schw=(1.-smoothstep(.006,.022+.012*sin(sf*37.),k))*(1.-rand)*smoothstep(.35,.95,sf);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.28,.045,.035),schw*.45);}}`)};
  m.customProgramCacheKey=()=>(vorK?vorK.call(m):'')+'|aufbruch';m.side=THREE.DoubleSide;m.needsUpdate=true;U.uAuf.value=0;
  // Schnittrand: Decke, Feist, Bauchmuskel als umgeschlagener Saum
  yield;const E=tabelle(H,U);yield;const st=yield* streifen(E),mt=stoff('hoehle',true).clone(),b0=stoff('hoehle',true).onBeforeCompile;mt.onBeforeCompile=sh=>{b0(sh);Object.assign(sh.uniforms,U);sh.vertexShader=KOPF+'attribute vec3 p1,p2,zu;attribute vec4 si2,sw2;attribute float wq;\n'+sh.vertexShader.replace('#include <skinning_vertex>',`#include <skinning_vertex>
     {vec4 v0=bindMatrix*vec4(ohne,1.),z=vec4(0.);z+=getBoneMatrix(si2.x)*v0*sw2.x;z+=getBoneMatrix(si2.y)*v0*sw2.y;z+=getBoneMatrix(si2.z)*v0*sw2.z;z+=getBoneMatrix(si2.w)*v0*sw2.w;transformed=mix(transformed,(bindMatrixInverse*z).xyz,clamp((saum(zu.x)-.02)/max(.004,wq-.02),0.,1.));}`).replace('#include <beginnormal_vertex>','vec3 objectNormal=zu.z<.5?uSU:zu.z<1.5?normalize(uSU*.8-uSQ*zu.y):zu.z<3.5?-uSQ*zu.y:uSU;').replace('#include <begin_vertex>',`#include <begin_vertex>
     vec3 ohne;{float f=zu.x,s=zu.y,l=zu.z,w=saum(f);vec3 p=w<.09?mix(position,p1,w/.09):mix(p1,p2,min(1.,(w-.09)/.09));float h=dot(p-uSA,uSU)/uSW,an=smoothstep(.0,.012,w);
      p+=klaff(f,s*max(w,.0005),h);vec3 nq=-uSQ*s,nu=uSU;float dk=.020*uSW*an*mix(.35,1.,uWeit);vec3 v0=nu*.10*dk-nq*.06*dk,v1=nu*.02*dk+nq*.22*dk,v2=-nu*.40*dk+nq*.34*dk,v3=-nu*.95*dk+nq*.10*dk,v4=-nu*1.5*dk-nq*1.2*dk;
      transformed=p+(l<.5?v0:l<1.5?v1:l<2.5?v2:l<3.5?v3:v4);ohne=transformed;}`)};mt.customProgramCacheKey=()=>'aufbruch-saum';
  const sa=new THREE.SkinnedMesh(st,mt);sa.frustumCulled=false;sa.raycast=()=>{};sa.userData.aufbruch=1;sa.position.copy(H.haut.position);sa.quaternion.copy(H.haut.quaternion);sa.scale.copy(H.haut.scale);H.haut.parent.add(sa);sa.bind(H.haut.skeleton,H.haut.bindMatrix);sa.visible=false;
  const v=V(0,0,0),t=V(0,0,0),o=V(0,0,0),X=M4(),KK=['X','Y','Z','W'];
  // Punkt auf dem Bauch in der Welt: f entlang des Schnitts, q quer (Anteil der Rumpflänge); mit dem Klaffen des Schnitts
  const punkt=(f,q)=>{const i=E.nah(f,q);E.roh(f,q,v);const w=wJS(U,f),n=w>0?Math.pow(kl(1-(Math.abs(q)-w-.05)/.15,0,1),2)*U.uWeit.value*weich(0,.03,w):0;v.addScaledVector(U.uSQ.value,Math.sign(q)*n*.030*E.W).addScaledVector(U.uSU.value,n*.026*E.W).applyMatrix4(H.haut.bindMatrix);o.set(0,0,0);for(const k of KK){const g=E.SW['get'+k](i);if(!g)continue;const bi=E.S['get'+k](i);o.addScaledVector(t.copy(v).applyMatrix4(X.multiplyMatrices(H.haut.skeleton.bones[bi].matrixWorld,H.haut.skeleton.boneInverses[bi])),g)}return o.clone()};
  return a._aufSchnitt={U,E,saum:sa,punkt,weite:f=>wJS(U,f)}};

// ---------- Offene Höhle: Innenwand mit Rippen, Rückenmuskeln und Feist (starr im Rumpf, nur in Rückenlage sichtbar) ----------
const HOE=new Map();
AUFBRUCH._.hoehle=function(kk){if(HOE.has(kk))return HOE.get(kk);const T=AUFBRUCH._.bauen(kk),M=T.D.M,l=T.D.land,Lb=T.Lb,g=roh(),NZ=60,NA=40,z0=l.Hh.z-.05*Lb,z1=l.zFirst+.03*Lb,zRi=(l.zFirst-l.zLast)/(T.src==='boar'?14:13);
  for(let i=0;i<=NZ;i++){const z=mix(z0,z1,i/NZ),b=M.B(z),D=M.D(z),yo=M.T(z)-mix(.235,.195,weich(l.zFirst,l.zLast,z))*D,yu=b+.05*D,ym=(yo+yu)/2,ry=(yo-yu)/2,en=weich(0,.10,i/NZ)*weich(1,.93,i/NZ),br=weich(l.zLast-.08*Lb,l.zLast+.05*Lb,z);
    for(let j=0;j<=NA;j++){const a=mix(-2.02,2.02,j/NA),y=ym+Math.cos(a)*ry*en,w=M.hw(z,kl(y,b+.1*D,yo))*.845,ri=Math.pow(Math.max(0,Math.cos(((z-l.zFirst)/zRi-(1-Math.cos(a))*.55)*Math.PI*2)),2)*br*weich(.35,.7,Math.abs(a)),wi=Math.exp(-((a/.30)**2)),x=Math.sin(a)*w*en*(1-.05*ri),n=rausch(z/Lb*14,a*4,1),n2=rausch(z/Lb*40,a*9,4);
      g.p.push(M.cx(z)+x,y-wi*ry*.16-(1-Math.abs(Math.cos(a)))*0,z);let c=fm([.46,.16,.14],[.60,.28,.24],n);c=fm(c,[.70,.50,.43],ri*.75);c=fm(c,[.34,.085,.08],br*(1-ri)*.45);c=fm(c,[.86,.77,.62],kl(weich(.55,.75,n)*(1-br)*weich(.9,.2,Math.abs(a))*1.1+wi*(1-br)*.35*n2,0,.9));c=fm(c,[.72,.55,.48],wi*br*.5);c=c.map(x=>x*mix(.62,1,weich(-1,.6,-Math.cos(a)))*mix(.7,1,weich(0,.15,i/NZ)));g.c.push(...c)}}
  for(let i=0;i<NZ;i++)for(let j=0;j<NA;j++){const a=i*(NA+1)+j,b=a+1,c=a+NA+1,d=c+1;g.i.push(a,b,c,b,d,c)}const G=fertig(g,Lb);HOE.set(kk,G);return G};
})();
