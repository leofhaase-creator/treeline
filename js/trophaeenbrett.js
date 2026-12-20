'use strict';
// ===================== Trophäe auf dem Schild (Dezember 2026) =====================
// Aufbau wie am Foto: Eichenschild flach an der Wand, darauf der gebleichte Schädel SCHRÄG (Nase nach unten, Stirn nach vorn-oben); die Stangen wachsen aus den Rosenstöcken
// und stehen darum von selbst nach oben und leicht nach vorn. Das Geweih wird NIE gebogen, gestaucht oder sonst verformt:
//   • Die Stangen sind dieselben Netze in derselben Lage zueinander wie am lebenden Stück (RWS.paar / RSC.paar / DSS.build mit der Lage des lebenden Kopfes).
//   • Eine einzige starre Drehung (NEIGUNG um die Waagerechte) stellt den ganzen Kopf (Schädel + Geweih) schräg auf das Schild.
//   • Der Schädel wird dem Geweih angepasst (gleichmäßig skaliert, auf die Rosenstöcke gesetzt), nie umgekehrt.
// Schädel, Rosenstöcke: „Deer skull“ von Giebel (Sketchfab, CC BY-SA 4.0), bearbeitet (Brett abgetrennt, gebleicht). Das Schild entsteht im Spiel (Eiche, ohne fremdes Modell).
// Einstellbar: ?neigung=30 (Grad, in der Adresse) oder TBR.neigung = 30. Neuer globaler Name: TBR.
const TBR=(()=>{
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const NEIG_STD=30;                                   // Grad: wie stark der Kopf schräg auf das Schild gesetzt wird (0 = flach, 90 = Stirn nach oben)
const DAM_BH=3.3133,DAM_TILT=.18;                    // Damhirsch am lebenden Kopf: halber Abstand der Rosenböden (cm) und Neigung (damwild_spiel.js: DAM.pedicles / mountAntler)
const EINSTECK=1.8;                                  // die Rose sitzt so tief (cm) im oberen Rand des Rosenstocks
const BRETT_Z=-9.75;                                 // im Scan: alles unterhalb dieser Höhe (z, cm) ist das alte Brett
const S={neigung:null,skull:null,tex:null,holz:null};
function neigung(){if(S.neigung!=null)return S.neigung;try{const q=new URLSearchParams(location.search).get('neigung');if(q!=null&&isFinite(+q))return clamp(+q,0,80)}catch(e){}return NEIG_STD}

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
  x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.flipY=false;t.encoding=THREE.LinearEncoding;t.anisotropy=4;return S.tex=t}
// Eichenholz (Maserung): senkrechte, leicht wellige Linien auf warmem Braun, gezeichnet im Spiel
function holzTextur(){if(S.holz)return S.holz;const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');
  x.fillStyle='#7c5a37';x.fillRect(0,0,512,512);let s=12345;const R=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff};
  for(let i=0;i<150;i++){const px=R()*512,w=.6+R()*2.4,a=.05+R()*.14,dark=R()<.7;x.strokeStyle=dark?'rgba(52,30,12,'+a+')':'rgba(170,130,78,'+a+')';x.lineWidth=w;x.beginPath();
    const ph=R()*6,am=1+R()*3;for(let y=0;y<=512;y+=16){const xx=px+Math.sin(y*.012+ph)*am+Math.sin(y*.05+ph*2)*.6;if(y===0)x.moveTo(xx,y);else x.lineTo(xx,y)}x.stroke()}
  for(let i=0;i<14;i++){const px=R()*512,py=R()*512,r=4+R()*10;x.save();x.translate(px,py);x.scale(.45,1.5);x.strokeStyle='rgba(84,50,20,.22)';x.lineWidth=1.3;for(let k=1;k<4;k++){x.beginPath();x.arc(0,0,r*k*.4,0,7);x.stroke()}x.restore()}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.LinearEncoding;t.anisotropy=4;return S.holz=t}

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

// ---------- Trophäe bauen ----------
// T = fertiges Stück (HT.full: Rothirsch HT.make, Rehbock RBS.bock, Damhirsch DAMSPIEL.trophae). Ergebnis: Gruppe in cm, Wand = Ebene z = 0, Blick nach +z, Mitte x = 0.
function bau(T,opt){opt=opt||{};const pa=paar(T);if(!pa)return null;
  const neig=(opt.neigung!=null?opt.neigung:neigung())*Math.PI/180,g=new THREE.Group(),kopf=new THREE.Group();
  pa.updateMatrixWorld(true);const sz=pa.userData.sitz;sz.forEach((q,k)=>{if(q.mesh){Object.assign(q,fuss(q.mesh));pa.add(rose(q,T.seed||1,k))}else q.rb=q.r||3});
  const sg=schaedel(),fit=einpassen(sz);
  const sk=new THREE.Mesh(sg,new THREE.MeshStandardMaterial({map:schaedelTextur(),roughness:.8,metalness:0,side:THREE.DoubleSide}));sk.matrixAutoUpdate=false;sk.matrix.copy(fit.M);sk.raycast=()=>{};sk.castShadow=true;
  kopf.add(sk);kopf.add(pa);
  // Kopf-Raum → Schild-Raum: x bleibt, oben (y) wird „zum Betrachter“ (+z), vorn (z) wird „nach unten“ (−y)
  const HB=new THREE.Matrix4().makeBasis(V3(1,0,0),V3(0,0,1),V3(0,-1,0));
  kopf.matrixAutoUpdate=false;kopf.matrix.copy(HB);kopf.updateMatrixWorld(true);
  // Schädel in Schild-Raum: Grenzen und Drehpunkt (oberer, hinterer Rand des Schädels bleibt am Schild, die Nase schwingt nach vorn)
  const v=V3(0,0,0),P=sg.attributes.position,bb=new THREE.Box3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(sk.matrix).applyMatrix4(HB);bb.expandByPoint(v)}
  const piv=V3((bb.min.x+bb.max.x)/2,bb.max.y,bb.min.z),Mt=new THREE.Matrix4().makeTranslation(piv.x,piv.y,piv.z).multiply(new THREE.Matrix4().makeRotationX(-neig)).multiply(new THREE.Matrix4().makeTranslation(-piv.x,-piv.y,-piv.z));
  kopf.matrix.premultiply(Mt);kopf.updateMatrixWorld(true);
  // Schädel nach der Drehung: tiefster Punkt auf die Schildfläche
  let zmin=1e9,ymin=1e9,ymax=-1e9,xmax=0;sk.updateMatrixWorld(true);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(sk.matrixWorld);if(v.z<zmin)zmin=v.z;if(v.y<ymin)ymin=v.y;if(v.y>ymax)ymax=v.y;xmax=Math.max(xmax,Math.abs(v.x))}
  const Dk=2.2,W=Math.max(2*xmax*2.05,30),H=(ymax-ymin)*1.5+14,board=schild(W,H,Dk);
  // Schild: Rückseite z = 0, Mitte so, dass der Schädel mittig sitzt
  board.position.set(0,(ymin+ymax)/2+(ymax-ymin)*.02,0);
  kopf.matrix.premultiply(new THREE.Matrix4().makeTranslation(0,0,Dk-zmin));kopf.updateMatrixWorld(true);
  g.add(board);g.add(kopf);g.userData={brett:board,kopf,neigung:neig,fit:fit.s,sitz:pa.userData.sitz,paar:pa,schaedel:sk,schild:{W,H,D:Dk}};
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false}});return g}

return {bau,schaedel,schaedelTextur,paar,einpassen,get neigung(){return neigung()},set neigung(v){S.neigung=v==null?null:+v},NEIG_STD,DAM_BH,DAM_TILT,EINSTECK};
})();
