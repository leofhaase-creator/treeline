'use strict';
// ===================== Aufbrechen, Teil 1: Organe und Knochen (nur Anzeige) =====================
// Einziger globaler Name: AUFBRUCH (die anderen Dateien erweitern ihn). Braucht three.js r128, glbassets.js und anatomie.js.
//   AUFBRUCH.organe(art) / AUFBRUCH.knochen(art) → [{key,side,bone,geo,mat,koerper}]  gleicher Aufbau wie ANA.kindData(art).entries:
//     geo in Knochen-Koordinaten (zum Anhängen an a.glb-Knochen), koerper = dieselbe Form im Körper-Raum (Bezugs-Haltung, Maßstab 1)
// Jedes neue Teil wird aus dem ALTEN Teil abgeleitet (Mitte, Ausdehnung, Achsen). Die alten Formen bleiben unberührt, nur sie zählen für Treffer.
const AUFBRUCH=(()=>{
const V=(x,y,z)=>new THREE.Vector3(x,y,z),kl=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,weich=(a,b,x)=>{const t=kl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const zuf=s=>{s=s>>>0;return ()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}};
// ---------- Rauschen (für Form und Farbverlauf) ----------
const hs=(x,y,z)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,2147483647)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296};
function rausch(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-i),v=f(y-j),w=f(z-k);
  return mix(mix(mix(hs(i,j,k),hs(i+1,j,k),u),mix(hs(i,j+1,k),hs(i+1,j+1,k),u),v),mix(mix(hs(i,j,k+1),hs(i+1,j,k+1),u),mix(hs(i,j+1,k+1),hs(i+1,j+1,k+1),u),v),w)}

// ---------- Textur: eine Kachel für alles, im Gerät erzeugt (kein Download) ----------
// Rot = Flecken, Grün = Adern, Blau = Fasern, Alpha bleibt 1
let TEX=null;
function textur(){if(TEX)return TEX;const N=512,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true}),r=zuf(71);x.fillStyle='#000';x.fillRect(0,0,N,N);x.lineCap='round';
  const strich=(a,b,p,q,w,h)=>{x.strokeStyle='rgba(255,255,255,'+h+')';x.lineWidth=w;for(const dx of [-N,0,N])for(const dy of [-N,0,N]){if(Math.max(a,p)+dx<-9||Math.min(a,p)+dx>N+9||Math.max(b,q)+dy<-9||Math.min(b,q)+dy>N+9)continue;x.beginPath();x.moveTo(a+dx,b+dy);x.lineTo(p+dx,q+dy);x.stroke()}};
  const ader=(a,b,w,d,n)=>{for(let i=0;i<n&&d>0;i++){w+=(r()-.5)*.55;const l=5+r()*5,p=a+Math.cos(w)*l,q=b+Math.sin(w)*l;strich(a,b,p,q,d,.35+Math.min(.6,d*.18));a=p;b=q;d*=.985;if(r()<.13&&d>.7)ader(a,b,w+(r()<.5?-1:1)*(.5+r()*.6),d*.62,n*.6)}};
  for(let i=0;i<9;i++)ader(r()*N,r()*N,r()*6.3,2.2+r()*2.4,60);
  const D=x.getImageData(0,0,N,N),p=D.data,gr=zuf(5),G={};
  const kach=(nx,ny,s)=>{const k=nx+','+ny+','+s,T=G[k]||(G[k]=Float32Array.from({length:nx*ny},gr));return (u,v)=>{const a=u*nx,b=v*ny,i=Math.floor(a),j=Math.floor(b),f=a-i,g=b-j,h=f*f*(3-2*f),l=g*g*(3-2*g),i1=(i+1)%nx,j1=(j+1)%ny;return mix(mix(T[j*nx+i],T[j*nx+i1],h),mix(T[j1*nx+i],T[j1*nx+i1],h),l)}};
  const f1=kach(8,8,1),f2=kach(19,19,2),f3=kach(47,47,3),f4=kach(120,120,4),z1=kach(7,90,5),z2=kach(13,200,6);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=i/N,v=j/N,o=(j*N+i)*4,g=p[o];p[o]=255*(f1(u,v)*.36+f2(u,v)*.28+f3(u,v)*.2+f4(u,v)*.16);p[o+1]=g;p[o+2]=255*(z1(u,v)*.6+z2(u,v)*.4);p[o+3]=255}
  x.putImageData(D,0,0);TEX=new THREE.CanvasTexture(c);TEX.wrapS=TEX.wrapT=THREE.RepeatWrapping;TEX.anisotropy=4;return TEX}

// ---------- Material: Farbe je Eckpunkt + Kachel von drei Seiten, Adern, Fasern, feuchter Glanz ----------
const HELL={value:1};   // Helligkeit der Umgebung (Abend dunkler), gilt für den feuchten Glanz
const STOFF={ // m = Maß der Kachel (je Körperlänge), a = Adern, f = Flecken, z = Fasern, n = Nässe, r = Rauheit, h = Relief, c = Aderfarbe
  gehirn:{m:9,a:.35,f:.14,z:0,n:.5,r:.5,h:.4,c:[.52,.16,.15]},herz:{m:5,a:.5,f:.22,z:.16,n:.62,r:.42,h:.5,c:[.30,.03,.05]},lunge:{m:7,a:.32,f:.26,z:0,n:.4,r:.55,h:.55,c:[.56,.16,.17]},
  drossel:{m:7,a:.3,f:.12,z:.1,n:.5,r:.5,h:.25,c:[.62,.24,.2]},zwerch:{m:4,a:.4,f:.14,z:.34,n:.55,r:.45,h:.4,c:[.42,.07,.07]},leber:{m:4,a:.1,f:.26,z:0,n:.8,r:.34,h:.22,c:[.16,.02,.02]},niere:{m:7,a:.3,f:.2,z:0,n:.72,r:.38,h:.2,c:[.22,.03,.03]},
  fett:{m:6,a:.3,f:.2,z:.06,n:.42,r:.55,h:.65,c:[.72,.42,.32]},milz:{m:6,a:.18,f:.24,z:0,n:.66,r:.42,h:.3,c:[.14,.04,.09]},magen:{m:3.4,a:.55,f:.24,z:.1,n:.5,r:.52,h:.5,c:[.46,.19,.17]},gescheide:{m:7,a:.5,f:.2,z:.05,n:.62,r:.42,h:.35,c:[.54,.15,.15]},
  knochen:{m:6,a:0,f:.17,z:.12,n:.1,r:.68,h:.3,c:[.5,.4,.3]},hoehle:{m:3.4,a:.4,f:.26,z:.22,n:.42,r:.55,h:.45,c:[.30,.04,.05]}};
const MATS={};
function stoff(name,skin){const k=name+(skin?'|s':'');if(MATS[k])return MATS[k];const S=STOFF[name],m=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:S.r,metalness:0,side:THREE.DoubleSide});m.name='aufbruch_'+name;m.skinning=!!skin;m.extensions={derivatives:true};
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{tK:{value:textur()},uW:{value:new THREE.Vector4(S.a,S.f,S.z,S.h)},uM:{value:S.m},uN:{value:S.n},uC:{value:V(...S.c)},uH:HELL});
    sh.vertexShader='attribute vec3 ruhe,ruheN;varying vec3 vR;varying vec3 vRN;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=ruhe;vRN=ruheN;');
    sh.fragmentShader='uniform sampler2D tK;uniform vec4 uW;uniform float uM,uN,uH;uniform vec3 uC;varying vec3 vR;varying vec3 vRN;vec3 gK;\n'+sh.fragmentShader
     .replace('#include <color_fragment>',`#include <color_fragment>
       {vec3 w=pow(abs(normalize(vRN)),vec3(3.));w/=w.x+w.y+w.z;vec3 q=vR*uM;gK=texture2D(tK,q.zy).rgb*w.x+texture2D(tK,q.zx+.37).rgb*w.y+texture2D(tK,q.xy+.71).rgb*w.z;
        diffuseColor.rgb*=1.+(gK.r-.5)*2.2*uW.y+(gK.b-.5)*1.6*uW.z;diffuseColor.rgb=mix(diffuseColor.rgb,uC,smoothstep(.16,.8,gK.g)*uW.x);}`)
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       {float hK=(gK.r*.8+gK.b*uW.z*1.5+gK.g*.35*uW.x)*uW.w*.0085/uM;vec3 sx=dFdx(vViewPosition),sy=dFdy(vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dFdx(hK)*r1+dFdy(hK)*r2);float ad=abs(dt);if(ad>1e-12)normal=normalize(ad*normal-gr);}`)
     .replace('#include <tonemapping_fragment>',`{vec3 v=normalize(vViewPosition);float f=pow(1.-clamp(dot(normal,v),0.,1.),3.);vec3 o=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),rf=reflect(-v,normal);float him=smoothstep(.15,.95,dot(rf,o)+(gK.r-.5)*.5);gl_FragColor.rgb+=vec3(.86,.93,1.)*uN*uH*(him*(.085+.38*f)+.045*f);}
       #include <tonemapping_fragment>`)};
  m.customProgramCacheKey=()=>'aufbruch-stoff';return MATS[k]=m}

// ---------- Netz-Werkzeuge ----------
const ICO={};
function kugel(n){if(ICO[n])return ICO[n];const t=(1+Math.sqrt(5))/2,E=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(e=>V(...e).normalize()),F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  const P=[],I=[],M=new Map(),pt=v=>{v.normalize();const k=Math.round(v.x*1e4)+','+Math.round(v.y*1e4)+','+Math.round(v.z*1e4);let i=M.get(k);if(i==null){M.set(k,i=P.length);P.push(v)}return i};
  for(const f of F){const [a,b,c]=f.map(i=>E[i]),G=[];for(let i=0;i<=n;i++){G.push([]);for(let j=0;j<=n-i;j++)G[i].push(pt(a.clone().multiplyScalar(n-i-j).addScaledVector(b,i).addScaledVector(c,j)))}
    for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){I.push(G[i][j],G[i+1][j],G[i][j+1]);if(j<n-i-1)I.push(G[i+1][j],G[i+1][j+1],G[i][j+1])}}
  const nb=P.map(()=>new Set());for(let i=0;i<I.length;i+=3)for(let k=0;k<3;k++){nb[I[i+k]].add(I[i+(k+1)%3]);nb[I[i+k]].add(I[i+(k+2)%3])}return ICO[n]={P,I,nb:nb.map(s=>[...s])}}
// g: {p:[x,y,z..], c:[r,g,b..], i:[..]} – leichte Rohform, am Ende zu einer Geometrie
const roh=()=>({p:[],c:[],i:[]});
function dazu(z,g){const o=z.p.length/3;for(const v of g.p)z.p.push(v);for(const v of g.c)z.c.push(v);for(const v of g.i)z.i.push(v+o);return z}
function fertig(g,Lb){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));G.setAttribute('color',new THREE.Float32BufferAttribute(g.c,3));G.setAttribute('ruhe',new THREE.Float32BufferAttribute(g.p.map(v=>v/Lb),3));G.setIndex(g.i);G.computeVertexNormals();G.setAttribute('ruheN',G.attributes.normal.clone());G.computeBoundingSphere();G.computeBoundingBox();return G}
// Strahl von der Mitte gegen die alte Form: größter Treffer je Richtung
function weite(alt,c,D){const P=alt.attributes.position.array,I=alt.index?alt.index.array:null,n=I?I.length:P.length/3,R=new Float32Array(D.length),T=[];
  for(let t=0;t<n;t+=3){const a=(I?I[t]:t)*3,b=(I?I[t+1]:t+1)*3,q=(I?I[t+2]:t+2)*3,A=[P[a]-c.x,P[a+1]-c.y,P[a+2]-c.z],e=[P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]],f=[P[q]-P[a],P[q+1]-P[a+1],P[q+2]-P[a+2]],N=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];T.push([A,e,f,N,A[0]*N[0]+A[1]*N[1]+A[2]*N[2]])}
  D.forEach((d,k)=>{let m=0;for(const [A,e,f,N,dn] of T){const q=d.x*N[0]+d.y*N[1]+d.z*N[2];if(q>-1e-14&&q<1e-14)continue;const s=dn/q;if(s<=m)continue;const x=d.x*s-A[0],y=d.y*s-A[1],z=d.z*s-A[2],ee=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],ff=f[0]*f[0]+f[1]*f[1]+f[2]*f[2],ef=e[0]*f[0]+e[1]*f[1]+e[2]*f[2],xe=x*e[0]+y*e[1]+z*e[2],xf=x*f[0]+y*f[1]+z*f[2],D2=ee*ff-ef*ef,u=(ff*xe-ef*xf)/D2,v=(ee*xf-ef*xe)/D2;if(u>=-.001&&v>=-.001&&u+v<=1.002)m=s}R[k]=m});return R}
const mitteVon=g=>{const p=g.attributes.position,c=V(0,0,0),v=V(0,0,0);for(let i=0;i<p.count;i++)c.add(v.fromBufferAttribute(p,i));return c.divideScalar(p.count)};
// Neue Form auf der alten: Halbmesser der alten Form je Richtung, geglättet, dann f(d,r,k) → [Halbmesser, Farbe]
function stern(alt,n,f,o){o=o||{};const K=kugel(n),c=o.c||mitteVon(alt);let R=weite(alt,c,K.P);const g=roh();
  for(let z=0;z<(o.glatt==null?1:o.glatt)+1;z++){const N=R.slice();K.nb.forEach((l,i)=>{let s=0,m=0;for(const j of l)if(R[j]>0){s+=R[j];m++}if(m&&(R[i]<=0||z))N[i]=R[i]<=0?s/m:mix(R[i],s/m,.5)});R=N}
  const E=K.P.map((d,i)=>f(d,R[i],i));for(let i=0;i<K.P.length;i++){const d=K.P[i],[r,col,v]=E[i];g.p.push(c.x+d.x*r+(v?v.x:0),c.y+d.y*r+(v?v.y:0),c.z+d.z*r+(v?v.z:0));g.c.push(col[0],col[1],col[2])}
  g.i=K.I.slice();g.mitte=c;g.R=R;g.K=K;return g}
// Schlauch/Stab mit zwei Halbmessern je Stelle: pts Vector3[], rad [[quer,hoch]…] oder f(t), quer = Bezugsrichtung
function zug(pts,rad,quer,nr,farbe,o){o=o||{};const g=roh(),N=pts.length,cl=(p,a,b)=>p.clone().sub(a).normalize();
  let q0=null;for(let i=0;i<N;i++){const t=i/(N-1),tg=pts[Math.min(N-1,i+1)].clone().sub(pts[Math.max(0,i-1)]).normalize(),q=(q0||quer).clone();q.addScaledVector(tg,-q.dot(tg)).normalize();if(o.mit)q0=q;const h=tg.clone().cross(q),R=typeof rad==='function'?rad(t,i):rad[i],F=typeof farbe==='function'?null:farbe;
    for(let j=0;j<nr;j++){const a=j/nr*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),k=o.form?o.form(t,a):1,p=pts[i];g.p.push(p.x+(q.x*ca*R[0]+h.x*sa*R[1])*k,p.y+(q.y*ca*R[0]+h.y*sa*R[1])*k,p.z+(q.z*ca*R[0]+h.z*sa*R[1])*k);const C=F||farbe(t,a);g.c.push(C[0],C[1],C[2])}}
  for(let i=0;i<N-1;i++)for(let j=0;j<nr;j++){const a=i*nr+j,b=i*nr+(j+1)%nr;g.i.push(a,b,a+nr,b,b+nr,a+nr)}
  for(const [i,e] of [[0,0],[N-1,1]]){const s=g.p.length/3,p=pts[i];g.p.push(p.x,p.y,p.z);const C=typeof farbe==='function'?farbe(e,0):farbe;g.c.push(...C.slice(0,3));for(let j=0;j<nr;j++){const a=i*nr+j,b=i*nr+(j+1)%nr;e?g.i.push(a,b,s):g.i.push(b,a,s)}}
  return g}
const kurve=(P,n)=>{const c=new THREE.CatmullRomCurve3(P,false,'centripetal');return Array.from({length:n+1},(_,i)=>c.getPoint(i/n))};
const ball=(c,r,n,col,f)=>{const K=kugel(n),g=roh();for(const d of K.P){const k=f?f(d):1;g.p.push(c.x+d.x*k*(r.x||r),c.y+d.y*k*(r.y||r),c.z+d.z*k*(r.z||r));g.c.push(...col)}g.i=K.I.slice();return g};
const fm=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];

// ---------- Bezugs-Haltung wie in anatomie.js (refPose), damit die Knochen-Koordinaten stimmen ----------
function bezug(kk){const G0=GLB_VAR[kk],G=G0&&GLBA[G0.src];if(!G)return null;const g=new THREE.Group(),root=THREE.SkeletonUtils.clone(G.scene);if(G0.src==='deer'){root.scale.setScalar(.01);root.rotation.y=-Math.PI/2}g.add(root);const B={};root.traverse(o=>{if(o.isBone)B[o.name]=o});
  if(G0.src==='deer'&&G.animations.length){const mx=new THREE.AnimationMixer(root),c=G.animations.find(a=>/Idle/.test(a.name))||G.animations[0];mx.clipAction(c).play();mx.update(0)}
  const Bn=p=>{const k=Object.keys(B).find(n=>n.startsWith(p));return k?B[k]:null},n1=G0.src==='fox'?Bn('neck'):Bn('Neck1'),hd=G0.src==='fox'?Bn('head'):Bn('Head');if(n1)n1.scale.set(G0.neck,1,G0.neck);if(hd)hd.scale.set(G0.head/G0.neck,G0.head,G0.head/G0.neck);g.updateMatrixWorld(true);return {src:G0.src,B}}
// ---------- Alte Knochen lesen (Aufbau aus anatomie.js: rod, tubeAlong, plate) ----------
const stabZahl=s=>2*(s+1)+2*(s+s+1)+126;
function stab(g,o,s){const p=g.attributes.position,m=k=>{const c=V(0,0,0);for(let i=0;i<s;i++)c.add(V(0,0,0).fromBufferAttribute(p,o+k*(s+1)+i));return c.divideScalar(s)},b=m(0),a=m(1);return {a,b,r:V(0,0,0).fromBufferAttribute(p,o+s+1).distanceTo(a)}}
const ringe=(g,n,s,o,je)=>Array.from({length:n},(_,i)=>{const c=V(0,0,0);for(let j=0;j<s;j++)c.add(V(0,0,0).fromBufferAttribute(g.attributes.position,(o||0)+i*(je||s+1)+j));return c.divideScalar(s)});

const _={V,kl,mix,weich,zuf,rausch,stoff,STOFF,HELL,kugel,roh,dazu,fertig,weite,mitteVon,stern,zug,kurve,ball,fm,bezug,stabZahl,stab,ringe,textur};
// ---------- Zusammenstellen je Wildart (einmal gebaut, gemerkt) ----------
const FERTIG=new Map();
// in kleinen Schritten (Generator), damit das Spiel nebenher vorbauen kann; bauen() macht alles auf einmal
function* bauenG(kk){if(FERTIG.has(kk))return FERTIG.get(kk);const D=ANA.kindData(kk),B=D&&bezug(kk);if(!D||!B)return null;const Lb=D.Lb,alt=D.entries.map(e=>{const g=e.geo.clone(),b=e.bone&&B.B[e.bone];if(b)g.applyMatrix4(b.matrixWorld);return {key:e.key,side:e.side,bone:e.bone,g}});
  const T={art:kk,src:D.src,Lb,D,B,alt,rumi:D.src==='deer',von:(k,s)=>alt.find(e=>e.key===k&&(s==null||e.side===s)),organe:[],knochen:[]};
  yield;const W=[],setz=(...x)=>W.push(x),mach=(L,key,alt0,g,mat,mehr)=>{if(!g||!g.p.length)return;const G=fertig(g,Lb),bone=alt0.bone,b=bone&&B.B[bone],geo=G.clone();if(b){const M=new THREE.Matrix4().copy(b.matrixWorld).invert();geo.applyMatrix4(M);geo.computeBoundingSphere()}L.push(Object.assign({key,side:alt0.side||0,bone,geo,koerper:G,mat:stoff(mat),stoff:mat,dreiecke:G.index.count/3},mehr))};
  _.organeBauen(T,(k,a,g,m,x)=>setz(T.organe,k,a,g,m,x));yield;_.knochenBauen(T,(k,a,g,m,x)=>setz(T.knochen,k,a,g,m,x));yield;for(const w of W){mach(...w);yield}T.dreiecke=[...T.organe,...T.knochen].reduce((s,e)=>s+e.dreiecke,0);FERTIG.set(kk,T);return T}
function bauen(kk){const it=bauenG(kk);let e;do e=it.next();while(!e.done);return e.value}
return {organe:kk=>{const T=bauen(kk);return T?T.organe:[]},knochen:kk=>{const T=bauen(kk);return T?T.knochen:[]},_:Object.assign(_,{bauen,bauenG,FERTIG})};
})();
