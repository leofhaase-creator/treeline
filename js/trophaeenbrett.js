'use strict';
// ===================== Trophäe auf dem Schild (Dezember 2026) =====================
// Aufbau: Eichenschild flach an der Wand, darauf der gebleichte Schädel FLACH (so wie im Scan: Rückseite plan auf dem Schild, Nase nach unten, nichts gekippt). Das Geweih wird NIE gebogen,
// gestaucht oder sonst verformt:
//   • Die Stangen sind dieselben Netze in derselben Lage zueinander wie am lebenden Stück (RWS.paar / RSC.paar / DSS.build mit der Lage des lebenden Kopfes).
//   • Eine einzige starre Drehung (neigung, Winkel des Geweihs zur Wand) um die Waagerechte stellt das ganze Geweih schräg; es wird nur verschoben, bis die Rosen auf den Rosenstöcken sitzen.
//   • Den Übergang Schädel/Rose passt allein der Schädel an: jede Rose bekommt einen kurzen Rosenstock in Richtung der Rosenachse (siehe rosenstock()).
// Schädel, Rosenstöcke: „Deer skull“ von Giebel (Sketchfab, CC BY-SA 4.0), bearbeitet (Brett abgetrennt, gebleicht). Das Schild entsteht im Spiel (Eiche, ohne fremdes Modell).
// Einstellbar: ?neigung=30 (Grad, in der Adresse) oder TBR.neigung = 30. Neuer globaler Name: TBR.
const TBR=(()=>{
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const NEIG_STD=30;                                   // Grad: Winkel des Geweihs zur Wand (0 = Stangen stehen senkrecht von der Wand ab); der Schädel bleibt immer flach
const DAM_BH=3.3133,DAM_TILT=.18;                    // Damhirsch am lebenden Kopf: halber Abstand der Rosenböden (cm) und Neigung (damwild_spiel.js: DAM.pedicles / mountAntler)
const EINSTECK=1.8;                                  // die Rose sitzt so tief (cm) im oberen Rand des Rosenstocks
const BRETT_Z=-9.75;                                 // im Scan: alles unterhalb dieser Höhe (z, cm) ist das alte Brett
const S={neigung:null,skull:null,tex:null,holz:null,lum:null};
const NEIG_MAX=35;                                   // darüber stößt das Geweih an die Wand (Prüfung: 40° → 0,4 cm, 45° → in der Wand)
function neigung(){if(S.neigung!=null)return clamp(S.neigung,0,NEIG_MAX);try{const q=new URLSearchParams(location.search).get('neigung');if(q!=null&&isFinite(+q))return clamp(+q,0,NEIG_MAX)}catch(e){}return NEIG_STD}

// ---------- Schädel aus dem Scan: Brett abtrennen, größtes zusammenhängendes Stück behalten ----------
function schaedel(){if(S.skull)return S.skull;const g0=HT.SCH,P=g0.attributes.position,I=g0.index.array,n=P.count;
  const lage=new Map(),rep=new Int32Array(n);for(let i=0;i<n;i++){const k=Math.round(P.getX(i)*1000)+','+Math.round(P.getY(i)*1000)+','+Math.round(P.getZ(i)*1000),r=lage.get(k);if(r==null){lage.set(k,i);rep[i]=i}else rep[i]=r}
  const keep=[];for(let t=0;t<I.length;t+=3){const zc=(P.getZ(I[t])+P.getZ(I[t+1])+P.getZ(I[t+2]))/3;if(zc>BRETT_Z)keep.push(I[t],I[t+1],I[t+2])}
  const par=new Int32Array(n).map((_,i)=>i),f=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i};
  for(let t=0;t<keep.length;t+=3){const a=f(rep[keep[t]]),b=f(rep[keep[t+1]]),c=f(rep[keep[t+2]]);par[b]=a;par[f(c)]=a}
  const cnt=new Map();for(let t=0;t<keep.length;t+=3){const r=f(rep[keep[t]]);cnt.set(r,(cnt.get(r)||0)+1)}
  let best=-1,bn=0;for(const [r,c] of cnt)if(c>bn){bn=c;best=r}
  const ix=[];for(let t=0;t<keep.length;t+=3)if(f(rep[keep[t]])===best)ix.push(keep[t],keep[t+1],keep[t+2]);
  const map=new Int32Array(n).fill(-1);let m=0;for(const i of ix)if(map[i]<0)map[i]=m++;
  const pos=new Float32Array(m*3),uv=new Float32Array(m*2),U=g0.attributes.uv;
  for(let i=0;i<n;i++){const j=map[i];if(j<0)continue;pos[j*3]=P.getX(i);pos[j*3+1]=P.getY(i);pos[j*3+2]=P.getZ(i);uv[j*2]=U.getX(i);uv[j*2+1]=U.getY(i)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(new THREE.BufferAttribute(new Uint16Array(ix.map(i=>map[i])),1));g.computeVertexNormals();g.computeBoundingBox();
  return S.skull=g}
// Gebleichter Schädel: Textur des Scans aufgehellt und entsättigt (Knochen weiß, dunkle Stellen bleiben als Schatten), eigene Kopie – das Geweih nutzt sie nicht
function schaedelTextur(){if(S.tex)return S.tex;const im=HT.TEX.image,c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.drawImage(im,0,0,1024,1024);
  const d=x.getImageData(0,0,1024,1024),D=d.data;
  for(let i=0;i<D.length;i+=4){const r=D[i],g=D[i+1],b=D[i+2],l=(r*.3+g*.59+b*.11),w=clamp((l-62)/40,0,1),k=clamp(.62+l/230,.62,1.08);
    const tr=138*k,tg=131*k,tb=118*k,m=w*.93;D[i]=clamp(r+(tr-r)*m,0,255);D[i+1]=clamp(g+(tg-g)*m,0,255);D[i+2]=clamp(b+(tb-b)*m,0,255)}
  x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.flipY=false;t.encoding=THREE.LinearEncoding;t.anisotropy=4;t.geteilt=true;return S.tex=t}
// Eichenholz (Maserung): senkrechte, leicht wellige Linien auf warmem Braun, gezeichnet im Spiel
function holzTextur(){if(S.holz)return S.holz;const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');
  x.fillStyle='#7c5a37';x.fillRect(0,0,512,512);let s=12345;const R=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff};
  for(let i=0;i<150;i++){const px=R()*512,w=.6+R()*2.4,a=.05+R()*.14,dark=R()<.7;x.strokeStyle=dark?'rgba(52,30,12,'+a+')':'rgba(170,130,78,'+a+')';x.lineWidth=w;x.beginPath();
    const ph=R()*6,am=1+R()*3;for(let y=0;y<=512;y+=16){const xx=px+Math.sin(y*.012+ph)*am+Math.sin(y*.05+ph*2)*.6;if(y===0)x.moveTo(xx,y);else x.lineTo(xx,y)}x.stroke()}
  for(let i=0;i<14;i++){const px=R()*512,py=R()*512,r=4+R()*10;x.save();x.translate(px,py);x.scale(.45,1.5);x.strokeStyle='rgba(84,50,20,.22)';x.lineWidth=1.3;for(let k=1;k<4;k++){x.beginPath();x.arc(0,0,r*k*.4,0,7);x.stroke()}x.restore()}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.LinearEncoding;t.anisotropy=4;t.geteilt=true;return S.holz=t}

// ---------- Schild: Wappenform, abgeschrägte Kante, flach (Rückseite z = 0) ----------
function schild(W,H,Dk){const sh=new THREE.Shape(),w=W/2,h=H/2;
  sh.moveTo(0,-h);
  sh.bezierCurveTo(w*.28,-h*.96,w*.9,-h*.5,w,-h*.12);          // rechte Seite unten: Spitze → größte Breite
  sh.bezierCurveTo(w*1.04,h*.22,w*.96,h*.62,w*.55,h*.9);        // rechte Schulter
  sh.bezierCurveTo(w*.36,h*1.0,w*.14,h*.99,0,h*.93);            // oberer Rand (leicht eingezogen in der Mitte)
  sh.bezierCurveTo(-w*.14,h*.99,-w*.36,h*1.0,-w*.55,h*.9);
  sh.bezierCurveTo(-w*.96,h*.62,-w*1.04,h*.22,-w,-h*.12);
  sh.bezierCurveTo(-w*.9,-h*.5,-w*.28,-h*.96,0,-h);
  const bv=Math.min(1.1,Dk*.45),g=new THREE.ExtrudeGeometry(sh,{depth:Dk-2*bv,bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelSegments:1,curveSegments:28});
  g.translate(0,0,bv);   // Rückseite bei z = 0
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:holzTextur(),roughness:.78,metalness:0}));
  // Holz-UV: ein Muster je 40 cm, Maserung senkrecht
  const U=g.attributes.uv,P=g.attributes.position;for(let i=0;i<U.count;i++)U.setXY(i,P.getX(i)/36+.13,P.getY(i)/60);
  m.raycast=()=>{};m.castShadow=true;m.receiveShadow=true;return m}


// ---------- Rose: dunkler, geperlter Ring um den Fuß der Stange (die Scans haben keine eigene Rose) ----------
// Fuß der Stange (Stangen-Raum, y = Achse): Kreis durch die untersten 1,1 cm (das ist die Rose des Scans, Kreis nach kleinsten Quadraten); Rückgabe im Kopf-Raum: Mitte c, Achse n, Radius rb (cm)
function fuss(mesh){const P=mesh.geometry.attributes.position;let y0=1e9;for(let i=0;i<P.count;i++)if(P.getY(i)<y0)y0=P.getY(i);
  const X=[],Z=[];for(let i=0;i<P.count;i++)if(P.getY(i)<y0+1.1){X.push(P.getX(i));Z.push(P.getZ(i))}
  // Kreis: x² + z² + a·x + b·z + c = 0 (kleinste Quadrate), Mitte (−a/2, −b/2)
  let sx=0,sz=0,sxx=0,szz=0,sxz=0,sr=0,srx=0,srz=0;const n=X.length;for(let i=0;i<n;i++){const x=X[i],z=Z[i],r=x*x+z*z;sx+=x;sz+=z;sxx+=x*x;szz+=z*z;sxz+=x*z;sr+=r;srx+=r*x;srz+=r*z}
  // Normalengleichung (a,b,c): [sxx sxz sx; sxz szz sz; sx sz n]·(a,b,c) = −(srx, srz, sr)
  const m=[[sxx,sxz,sx,-srx],[sxz,szz,sz,-srz],[sx,sz,n,-sr]];for(let i=0;i<3;i++){let p=i;for(let j=i+1;j<3;j++)if(Math.abs(m[j][i])>Math.abs(m[p][i]))p=j;[m[i],m[p]]=[m[p],m[i]];for(let j=i+1;j<3;j++){const f=m[j][i]/m[i][i];for(let k=i;k<4;k++)m[j][k]-=f*m[i][k]}}
  const c=[0,0,0];for(let i=2;i>=0;i--){let v=m[i][3];for(let k=i+1;k<3;k++)v-=m[i][k]*c[k];c[i]=v/m[i][i]}
  const cx=-c[0]/2,cz=-c[1]/2,rr=Math.sqrt(Math.max(0,cx*cx+cz*cz-c[2]));
  const M=mesh.matrixWorld,sc=new THREE.Vector3().setFromMatrixScale(M),cc=V3(cx,y0,cz).applyMatrix4(M),nn=V3(0,1,0).transformDirection(M);return {c:cc,n:nn,rb:rr*(sc.x+sc.y+sc.z)/3}}
function rose(sitz,seed,k){const R=HT.rng((seed^(0x51ed27+k*977))>>>0),r=sitz.rb,n=sitz.n.clone().normalize(),e1=Math.abs(n.x)<.9?V3(1,0,0):V3(0,1,0);e1.addScaledVector(n,-e1.dot(n)).normalize();const e2=new THREE.Vector3().crossVectors(n,e1);
  const NU=72,NV=10,t0=clamp(r*.2,.55,1.1),Rm=r*1.0,PERL=13+Math.floor(R()*5),ph=R()*6.28,pos=[],idx=[],uv=[];const pe=[];for(let i=0;i<NU;i++)pe.push(.8+R()*.32);
  for(let i=0;i<=NU;i++){const u=(i%NU)/NU*Math.PI*2,perle=.72+.5*Math.pow(Math.abs(Math.sin(u*PERL/2+ph)),.7),t=t0*perle*pe[i%NU];
    for(let j=0;j<=NV;j++){const v=j/NV*Math.PI*2,d=e1.clone().multiplyScalar(Math.cos(u)).addScaledVector(e2,Math.sin(u));
      const P=sitz.c.clone().addScaledVector(n,t0*.95).addScaledVector(d,Rm+Math.cos(v)*t).addScaledVector(n,Math.sin(v)*t*.8);pos.push(P.x,P.y,P.z);uv.push(i/NU,j/NV)}}
  for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=i*(NV+1)+j,b=a+NV+1;idx.push(a,b,a+1,a+1,b,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:new THREE.Color(.2,.135,.09),roughness:.72,metalness:0,side:THREE.DoubleSide}));m.raycast=()=>{};m.frustumCulled=false;m.castShadow=true;return m}

// ---------- Geweih-Paar im Kopf-Raum (x quer, y oben, z nach vorn), je Art wie am lebenden Kopf ----------
// Rückgabe: {g: Gruppe der Stangen, sitz: [{c, n, r}] je Stange (0 = +x): Mitte der Rose unten, Rosenachse, Rosenradius}
function paarDam(T){const T2=Object.assign({},T,{bh:DAM_BH}),ant=DSS.build(T2,{farbe:0,ansatz:false}),inner=new THREE.Group();inner.rotation.x=-DAM_TILT;inner.add(ant);inner.updateMatrixWorld(true);
  ant.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.raycast=()=>{};o.castShadow=true}});
  const sitz=ant.userData.stangen.map(st=>{const a=st.H.ansatz,M=st.mesh.matrixWorld,p=V3(...a.pos).applyMatrix4(M),d=V3(...a.dir).transformDirection(M).negate();return {c:p,n:d,r:st.H.rose/(2*Math.PI),mesh:st.mesh}});
  const g=new THREE.Group();g.add(inner);g.userData={sitz};return g}
function paar(T){
  if(T.kk==='damhirsch'&&typeof DSS!=='undefined'&&DSS.ready)return paarDam(T);
  if(T.kk==='rehbock'&&typeof RSC!=='undefined'&&RSC.ready)return RSC.paar(T);
  if(T.kk!=='damhirsch'&&T.kk!=='rehbock'&&typeof RWS!=='undefined'&&RWS.ready)return RWS.paar(T);
  return null}

// ---------- Schädel auf die Rosenstöcke des Geweihs setzen (starr + gleichmäßiger Maßstab) ----------
// Gesucht: s, R, t mit  p_Kopf = s·R·p_Scan + t,  sodass die oberen Ränder der beiden Rosenstöcke unter den Rosen liegen und ihre Achsen mit den Rosenachsen übereinstimmen.
function einpassen(sitz){const rim=HT.ROSEN,A=[V3(...rim.c[0]),V3(...rim.c[1])],An=[V3(...rim.n[0]).normalize(),V3(...rim.n[1]).normalize()];   // 0 = −x, 1 = +x
  const B=[sitz[1].c.clone().addScaledVector(sitz[1].n,EINSTECK),sitz[0].c.clone().addScaledVector(sitz[0].n,EINSTECK)],Bn=[sitz[1].n.clone().normalize(),sitz[0].n.clone().normalize()];
  const rahmen=(p0,p1,n0,n1)=>{const ex=p1.clone().sub(p0).normalize(),ny=n0.clone().add(n1).normalize(),ey=ny.addScaledVector(ex,-ny.dot(ex)).normalize(),ez=new THREE.Vector3().crossVectors(ex,ey);return new THREE.Matrix4().makeBasis(ex,ey,ez)};
  const Fr=rahmen(A[0],A[1],An[0],An[1]),Fp=rahmen(B[0],B[1],Bn[0],Bn[1]),s=B[1].distanceTo(B[0])/A[1].distanceTo(A[0]);
  const R=new THREE.Matrix4().multiplyMatrices(Fp,Fr.clone().transpose()),mA=A[0].clone().add(A[1]).multiplyScalar(.5),mB=B[0].clone().add(B[1]).multiplyScalar(.5);
  const M=new THREE.Matrix4().makeScale(s,s,s).premultiply(R);M.premultiply(new THREE.Matrix4().makeTranslation(0,0,0));
  const t=mB.clone().sub(mA.clone().applyMatrix4(M));M.setPosition(t);return {M,s,B,Bn}}

// ---------- Rosenstöcke: nur der Übergang am Schädel wird angepasst, nie das Geweih ----------
// Der Schädel liegt flach (so wie im Scan) auf dem Schild, das Geweih steht im Winkel (neigung) zur Wand. Die Rosenstöcke des Scans zeigen aber gerade nach oben und passen darum nicht zu den
// gekippten Rosen. Darum bekommt jede Rose einen eigenen, kurzen Rosenstock (Knochen, unter der Rose wulstig verbreitert, nach unten bis auf die Schädelfläche geführt), der genau in Richtung
// der Rosenachse steht. Am Scan-Schädel wird nur eingegriffen, wo er in Stange oder Rose hineinragen würde: dort wird er flach unter die Rose gedrückt (keine Dreiecke entfernt, keine Löcher).
// ziel[k] = {c: Fuß der Stange (Mitte der Rose unten), n: Rosenachse, rb: Radius} im Scan-Raum des Schädels.
const RS_PROFIL=[[.30,.80],[0,.92],[-.2,1.1],[-.4,1.28],[-.6,1.38],[-.8,1.3],[-.95,1.0],[-1.05,.5]];    // (Höhe, Radius) in Vielfachen von rb; Höhe 0 = Fuß der Stange, nach unten in den Schädel
const sstep=(a,b,x)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)};
const RS_CAP_K=3,RS_CAP_R0=1.15,RS_CAP_R1=2.2;          // Kappe um die Rose (Vielfache von rb): bis RS_CAP_R0 auf Höhe des Stangenfußes, bis RS_CAP_R1 sanft ansteigend auf RS_CAP_K
// Helligkeit der Schädeltextur an jedem Eckpunkt (einmal gelesen, für die Farbe der Rosenstöcke)
function eckLicht(sg){if(S.lum&&S.lum.n===sg.attributes.position.count)return S.lum.a;
  const D=schaedelTextur().image.getContext('2d').getImageData(0,0,1024,1024).data,U=sg.attributes.uv,n=sg.attributes.position.count,a=new Float32Array(n);
  for(let i=0;i<n;i++){const x=clamp(Math.floor(U.getX(i)*1024),0,1023),y=clamp(Math.floor(U.getY(i)*1024),0,1023),o=(y*1024+x)*4;a[i]=D[o]*.3+D[o+1]*.59+D[o+2]*.11}
  S.lum={n,a};return a}
function rosenstock(sg,ziel){
  const P=sg.attributes.position,U=sg.attributes.uv,I=sg.index.array,n=P.count,v=V3(0,0,0),d=V3(0,0,0),lum=eckLicht(sg),NU=40,J=RS_PROFIL.length;
  // 1) Was um die Rose herum höher steht als eine flache Kappe, wird entlang der Rosenachse auf die Kappe gedrückt (die Kappe liegt unter Stange und Rose)
  const pos=Array.from(P.array),uv=Array.from(U.array),idx=Array.from(I);let z0=1e9;for(let i=0;i<n;i++)z0=Math.min(z0,pos[i*3+2]);   // z0 = Rückseite des Scan-Schädels
  for(let i=0;i<n;i++){v.set(pos[i*3],pos[i*3+1],pos[i*3+2]);let ch=false;
    for(const z of ziel){d.copy(v).sub(z.c);const h=d.dot(z.n)/z.rb,rho=Math.sqrt(Math.max(0,d.lengthSq()/(z.rb*z.rb)-h*h));
      if(rho<RS_CAP_R1){const cap=RS_CAP_K*sstep(RS_CAP_R0,RS_CAP_R1,rho);if(h>cap){v.addScaledVector(z.n,(cap-h)*z.rb);ch=true}}}
    if(ch){pos[i*3]=v.x;pos[i*3+1]=v.y;pos[i*3+2]=v.z}}
  // 2) Rosenstöcke (Drehkörper um die Rosenachse), je Winkel eine Linie von oben bis auf die Schädelfläche
  const ray=new THREE.Ray(),hp=V3(0,0,0),tri=new THREE.Triangle(),cp=V3(0,0,0);
  ziel.forEach(z=>{const nn=z.n.clone().normalize(),e1=Math.abs(nn.x)<.9?V3(1,0,0):V3(0,1,0);e1.addScaledVector(nn,-e1.dot(nn)).normalize();const e2=new THREE.Vector3().crossVectors(nn,e1);
    // Farbe: hellste Stelle der Schädeltextur in der Nähe (saubere Knochenfarbe)
    let best=-1,bu=.5,bv=.5;for(let i=0;i<n;i++){v.set(pos[i*3],pos[i*3+1],pos[i*3+2]);if(v.distanceTo(z.c)<3*z.rb&&lum[i]>best){best=lum[i];bu=U.getX(i);bv=U.getY(i)}}
    const base=pos.length/3;
    // Dreiecke des Schädels in der Nähe der Rose (für die Schnitte der Linien mit der Schädelfläche)
    const nah=[];{const A=V3(0,0,0),B=V3(0,0,0),C=V3(0,0,0);for(let t=0;t<I.length;t+=3){A.set(pos[I[t]*3],pos[I[t]*3+1],pos[I[t]*3+2]);B.set(pos[I[t+1]*3],pos[I[t+1]*3+1],pos[I[t+1]*3+2]);C.set(pos[I[t+2]*3],pos[I[t+2]*3+1],pos[I[t+2]*3+2]);
      if(A.distanceTo(z.c)<4*z.rb||B.distanceTo(z.c)<4*z.rb||C.distanceTo(z.c)<4*z.rb)nah.push([A.clone(),B.clone(),C.clone()])}}
    const treffer=(o,dir,len)=>{ray.origin.copy(o);ray.direction.copy(dir);let best2=1e9;for(const [A,B,C] of nah)if(ray.intersectTriangle(A,B,C,false,hp)){const dd=hp.distanceTo(o);if(dd<best2&&dd<=len)best2=dd}return best2};
    let lose=false;const L=[];for(let i=0;i<=NU;i++){const a=i/NU*Math.PI*2,jit=1+.025*Math.sin(a*5+z.c.x),lin=RS_PROFIL.map(([h,r])=>z.c.clone().addScaledVector(nn,h*z.rb).addScaledVector(e1,Math.cos(a)*r*z.rb*jit).addScaledVector(e2,Math.sin(a)*r*z.rb*jit));
      // Linie endet an der Schädelfläche (+ kleiner Einlass); trifft sie den Schädel nicht, wird sie unten entlang der Achse bis zur Fläche verlängert
      let cut=false;for(let j=0;j<J-1&&!cut;j++){const dv=lin[j+1].clone().sub(lin[j]),len=dv.length();dv.normalize();const t=treffer(lin[j],dv,len);
        if(t<1e9){const e=lin[j].clone().addScaledVector(dv,t+.1*z.rb);for(let m=j+1;m<J;m++)lin[m].copy(e);cut=true}}
      if(!cut){const dn=nn.clone().negate(),t=treffer(lin[J-1],dn,1.6*z.rb);
        if(t<1e9)lin[J-1].addScaledVector(dn,t+.1*z.rb);
        else{let bd=1e9;const bp=V3(0,0,0);for(const [A,B,C] of nah){tri.set(A,B,C);tri.closestPointToPoint(lin[J-1],cp);const dd=cp.distanceTo(lin[J-1]);if(dd<bd){bd=dd;bp.copy(cp)}}   // Schädel seitlich: zur nächsten Stelle der Fläche
          if(bd<1.6*z.rb){const r=bp.clone().sub(lin[J-1]).normalize();lin[J-1].copy(bp).addScaledVector(r,.1*z.rb)}else lose=true}}
      L.push(lin)}
    if(lose)console.warn('Rosenstock: Schädelfläche nicht erreicht (Rose',z.c.toArray().map(x=>+x.toFixed(1)).join(','),')');
    for(let j=0;j<J;j++)for(let i=0;i<=NU;i++){const q=L[i][j],a=i/NU*Math.PI*2;pos.push(q.x,q.y,q.z);uv.push(bu+Math.cos(a)*RS_PROFIL[j][1]*.006,bv+Math.sin(a)*RS_PROFIL[j][1]*.006+RS_PROFIL[j][0]*.01)}
    for(let j=0;j<J-1;j++)for(let i=0;i<NU;i++){const a=base+j*(NU+1)+i,b=a+NU+1;idx.push(a,b,a+1,a+1,b,b+1)}
    const mitte=pos.length/3,q0=V3(0,0,0);for(let i=0;i<NU;i++)q0.add(L[i][J-1]);q0.multiplyScalar(1/NU);pos.push(q0.x,q0.y,q0.z);uv.push(bu,bv+RS_PROFIL[J-1][0]*.01);   // Boden zu
    const letzt=base+(J-1)*(NU+1);for(let i=0;i<NU;i++)idx.push(letzt+i,mitte,letzt+i+1)});
  for(let i=2;i<pos.length;i+=3)if(pos[i]<z0)pos[i]=z0;   // nichts hinter die Rückseite des Schädels (sonst höbe es den ganzen Schädel vom Schild)
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingBox();return g}

// ---------- Trophäe bauen ----------
// T = fertiges Stück (HT.full: Rothirsch HT.make, Rehbock RBS.bock, Damhirsch DAMSPIEL.trophae). Ergebnis: Gruppe in cm, Wand = Ebene z = 0, Blick nach +z, Mitte x = 0.
// Schädel: flach, Rückseite plan auf dem Schild (so wie auf dem Scan). Geweih: starr um die x-Achse um `neigung` gekippt (Drehpunkt = Mitte der beiden Rosensitze) und mit den Rosen auf die Rosenstöcke gesetzt.
// opt.kopf = true: nur die Kopf-Lage wie am lebenden Stück (Prüfseite „Kopf“), ohne Kippung und ohne Anpassung der Rosenstöcke.
function bau(T,opt){opt=opt||{};const pa=paar(T);if(!pa)return null;
  const kopfLage=!!opt.kopf,neig=kopfLage?0:clamp(opt.neigung!=null?opt.neigung:neigung(),0,NEIG_MAX)*Math.PI/180,g=new THREE.Group(),kopf=new THREE.Group();
  pa.updateMatrixWorld(true);const sz=pa.userData.sitz;sz.forEach((q,k)=>{if(q.mesh){Object.assign(q,fuss(q.mesh));pa.add(rose(q,T.seed||1,k))}else q.rb=q.r||3});
  const sg0=schaedel(),fit=einpassen(sz);
  // Kopf-Raum → Schild-Raum: x bleibt, oben (y) wird „zum Betrachter“ (+z), vorn (z) wird „nach unten“ (−y)
  const HB=new THREE.Matrix4().makeBasis(V3(1,0,0),V3(0,0,1),V3(0,-1,0));
  // Schädel: so wie im Scan (Rückseite plan, Nase nach unten), nur gleichmäßig skaliert (fit.s) – nichts gekippt. Mitte der beiden Rosenstock-Ränder bei x = 0, y = 0.
  const rim=HT.ROSEN,Am=V3(...rim.c[0]).add(V3(...rim.c[1])).multiplyScalar(.5),s=fit.s;
  let zb=1e9;{const P=sg0.attributes.position;for(let i=0;i<P.count;i++)zb=Math.min(zb,P.getZ(i))}
  const Hs=kopfLage?fit.M.clone():new THREE.Matrix4().makeTranslation(-s*Am.x,-s*Am.y,-s*zb).multiply(new THREE.Matrix4().makeScale(s,s,s));   // z = 0 ist hier die Rückseite des Schädels
  // Geweih: starre Drehung um die x-Achse (Winkel zur Wand = neigung), die Mitte der beiden Rosensitze liegt auf der Mitte der beiden Rosenstock-Ränder
  const Pw=fit.B[0].clone().add(fit.B[1]).multiplyScalar(.5).applyMatrix4(HB),Pt=Am.clone().applyMatrix4(Hs),
    MA=kopfLage?new THREE.Matrix4():new THREE.Matrix4().makeTranslation(Pt.x,Pt.y,Pt.z).multiply(new THREE.Matrix4().makeRotationX(-neig)).multiply(new THREE.Matrix4().makeTranslation(-Pw.x,-Pw.y,-Pw.z)).multiply(HB);
  let sg=sg0;if(!kopfLage){const Hi=Hs.clone().invert(),sc=1/s;   // Rosenstöcke im Scan-Raum des flachen Schädels
    sg=rosenstock(sg0,sz.map(q=>({c:q.c.clone().applyMatrix4(MA).applyMatrix4(Hi),n:q.n.clone().transformDirection(MA),rb:q.rb*sc})))}
  const sk=new THREE.Mesh(sg,new THREE.MeshStandardMaterial({map:schaedelTextur(),roughness:.8,metalness:0,side:THREE.DoubleSide}));sk.matrixAutoUpdate=false;sk.matrix.copy(Hs);sk.raycast=()=>{};sk.castShadow=true;sk.userData.tbr='schaedel';
  kopf.add(pa);kopf.matrixAutoUpdate=false;kopf.matrix.copy(MA);
  // Schädel in Schild-Raum: Grenzen; tiefster Punkt auf die Schildfläche
  const v=V3(0,0,0),P=sg.attributes.position;let zmin=1e9,ymin=1e9,ymax=-1e9,xmax=0;
  for(let i=0;i<sg0.attributes.position.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(Hs);if(v.z<zmin)zmin=v.z;if(v.y<ymin)ymin=v.y;if(v.y>ymax)ymax=v.y;xmax=Math.max(xmax,Math.abs(v.x))}
  const Dk=2.2,W=Math.max(2*xmax*2.05,30),H=(ymax-ymin)*1.5+14,board=schild(W,H,Dk);
  // Schild: Rückseite z = 0, Mitte so, dass der Schädel mittig sitzt
  board.position.set(0,(ymin+ymax)/2+(ymax-ymin)*.02,0);
  const Tz=new THREE.Matrix4().makeTranslation(0,0,kopfLage?0:Dk-zmin);sk.matrix.premultiply(Tz);kopf.matrix.premultiply(Tz);
  g.add(board);g.add(sk);g.add(kopf);g.updateMatrixWorld(true);
  g.userData={brett:board,kopf,neigung:neig,fit:fit.s,fitM:fit.M,sitz:pa.userData.sitz,paar:pa,schaedel:sk,schild:{W,H,D:Dk}};
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false}});return g}

return {bau,schaedel,schaedelTextur,paar,einpassen,RS_PROFIL,get neigung(){return neigung()},set neigung(v){S.neigung=v==null?null:+v},NEIG_STD,NEIG_MAX,DAM_BH,DAM_TILT,EINSTECK};
})();
