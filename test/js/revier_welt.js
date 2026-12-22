'use strict';
// ===================== Revier (Test) 3/4: Welt – Kacheln laden und freigeben, Boden, Pflanzen, Felder, Ort, Ferne =====================
// NUR im Testordner bei test/?revier=1. Ersetzt buildIsland (die Insel wird dann nicht gebaut).
// Kacheln (100 × 100 m) in drei Stufen um den Spieler: Boden fein (4-m-Raster) bis 260 m · Bäume/Büsche bis 760 m (ab 150 m als flaches Bild)
// · Gras, Blumen, Steine bis 130 m. Arbeit läuft als Aufträge (Generatoren) mit fester Zeit je Bild (REVIER.WELTB.BUDGET), nächste Kachel zuerst.
// Bäume, Büsche, Gras, Blumen, Steine: dieselben Modelle wie auf der Insel (PLANT, GRAS2, FOREST.props).
REVIER.WELTB=(()=>{
const R0=REVIER,K=R0.K,Z4=R0.ZELLE,WE=R0.WELT,M=R0.M,B={BUDGET:2.4,MESS:null,stat:{},fertig:false};
const grp=new THREE.Group();grp.name='revierWelt';
const now=()=>performance.now();
// Reichweiten (m): laden / freigeben
const RW={fein:[270,340],baum:[760,860],boden:[130,205]},NAH=150,NAHZ=330;
// ---------- Aufträge ----------
const Q=[];let lauf=null;
function auftrag(key,prio,gen){Q.push({key,prio,gen})}
function arbeiten(ms){const t0=now();let n=0;while(true){if(!lauf){if(!Q.length)break;let b=0;for(let i=1;i<Q.length;i++)if(Q[i].prio()<Q[b].prio())b=i;lauf=Q.splice(b,1)[0];lauf.it=lauf.gen()}
  const r=lauf.it.next();n++;if(r.done)lauf=null;if(now()-t0>=ms)break}return n}
// ---------- Boden ----------
const farb=(()=>{const g1=new THREE.Color(0x667f34),g2=new THREE.Color(0x8b9a4a),fo=new THREE.Color(0x4a5427),c=new THREE.Color();
  return (x,z,C,o)=>{const f=R0.waldAn(x,z);c.copy(g1).lerp(g2,fbm(x/45,z/45,3));c.lerp(fo,smooth(.5,.62,f)*.8);c.multiplyScalar(.92+.16*hsh(Math.round(x/3),Math.round(z/3),2));C[o]=c.r;C[o+1]=c.g;C[o+2]=c.b;return f}})();
function bodenWerte(x,z,i,A){A.uv[i*2]=x/2.6;A.uv[i*2+1]=z/2.6;const f=farb(x,z,A.col,i*3),n2=fbm2(x*.22+40,z*.22),n3=fbm2(x*.5+9,z*.5+21);let d=smooth(.58,.72,n3*.6+n2*.4)*.6;d=Math.max(d,smooth(.53,.66,f)*(.55+.4*smooth(.35,.7,n2)));
  const h=Math.hypot(x-ISLE.lodge.x+3,z-ISLE.lodge.z-7);if(h<17)d=Math.max(d,(1-smooth(9,17,h))*.75);A.dirt[i]=Math.min(1,d);
  const nf=!R0.flaeche(x,z)&&f<.52?R0.nachbarFeld(x,z):null;if(nf){A.nf[i*4]=nf[0];A.nf[i*4+1]=nf[1];A.nf[i*4+2]=nf[2];A.nf[i*4+3]=.9*(1-smooth(.4,.52,f))}}
const arrs=n=>({pos:new Float32Array(n*3),nor:new Float32Array(n*3),col:new Float32Array(n*3),uv:new Float32Array(n*2),dirt:new Float32Array(n),nf:new Float32Array(n*4)});
function geoAus(A,ix){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(A.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(A.nor,3));g.setAttribute('color',new THREE.BufferAttribute(A.col,3));g.setAttribute('uv',new THREE.BufferAttribute(A.uv,2));g.setAttribute('dirt',new THREE.BufferAttribute(A.dirt,1));g.setAttribute('nfeld',new THREE.BufferAttribute(A.nf,4));if(ix)g.setIndex(ix);return g}
const HR=(i,j)=>{const w=R0.R4.n+1;return R0.R4.H[Math.max(0,Math.min(R0.R4.n,j))*w+Math.max(0,Math.min(R0.R4.n,i))]};
function punkt(A,k,i,j,st,x,z,unten){const y=HR(i,j);A.pos[k*3]=x;A.pos[k*3+1]=y-(unten||0);A.pos[k*3+2]=z;const nx=HR(i-st,j)-HR(i+st,j),nz=HR(i,j-st)-HR(i,j+st),ny=2*st*Z4,l=1/Math.hypot(nx,ny,nz);A.nor[k*3]=nx*l;A.nor[k*3+1]=ny*l;A.nor[k*3+2]=nz*l}
// Gitter mit n×n Zellen + Schürze (Rand nach unten gezogen, damit zwischen feinen und groben Kacheln nie eine Lücke entsteht)
function gitterIx(n,off){const w=n+1,ix=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=off+j*w+i;ix.push(a,a+w,a+1,a+1,a+w,a+w+1)}
  const s=off+w*w,rand=[];for(let i=0;i<=n;i++)rand.push(i);for(let j=1;j<=n;j++)rand.push(j*w+n);for(let i=n-1;i>=0;i--)rand.push(n*w+i);for(let j=n-1;j>=0;j--)rand.push(j*w);
  for(let q=0;q+1<rand.length;q++){const a=off+rand[q],b=off+rand[q+1],c=s+q,d=s+q+1;ix.push(a,b,c,b,d,c)}return {ix,rand}}
const N4=K/Z4,NG=5,FEIN_IX=gitterIx(N4,0),FEIN_ATT=new THREE.BufferAttribute(new Uint16Array(FEIN_IX.ix),1);
let bodenMat=null,grob=null,ringM=null;
// ---- Belag als Bild: R = Acker, G = Feldweg, B = Asphalt; zweites Bild = Feld-Nummer ----
const FU=[0,1,2,3,4,5,6].map(()=>new THREE.Vector4(1,0,0,1)),FT=[0,1,2,3,4,5,6].map(()=>new THREE.Vector3(1,1,1));
function belagBilder(){const S=2048,W=808,k=S/W,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,S,S);x.globalCompositeOperation='lighter';
  const P=(px,pz)=>[(px+204)*k,(pz+604)*k],zug=l=>{x.beginPath();l.forEach((q,i)=>{const [a,b]=P(q[0],q[1]);i?x.lineTo(a,b):x.moveTo(a,b)})};x.lineCap='round';x.lineJoin='round';
  x.fillStyle='#f00';for(const f of R0.ACKER){zug(f.poly);x.closePath();x.fill()}
  // Feldwege: zwei Fahrspuren, dazwischen Grasstreifen
  R0.WEGE.forEach((w,wi)=>{if(wi===2){x.strokeStyle='rgb(0,150,0)';x.lineWidth=.9*k;zug(w.l);x.stroke();return}x.strokeStyle='rgb(0,70,0)';x.lineWidth=w.b*2*k;zug(w.l);x.stroke();
    for(const s of [-1,1]){const l=w.l.map((q,i)=>{const a=w.l[Math.max(0,i-1)],b=w.l[Math.min(w.l.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [q[0]-(b[1]-a[1])/L*s*.78,q[1]+(b[0]-a[0])/L*s*.78]});x.strokeStyle='rgb(0,180,0)';x.lineWidth=.75*k;zug(l);x.stroke()}});
  // Hofplatz an der Hütte
  {const L=ISLE.lodge;for(const [dx,dz,r,g] of [[-4,8,5,110],[3,10,6,90],[12,8,6,80]]){const [a,b]=P(L.x+dx,L.z+dz),q=x.createRadialGradient(a,b,0,a,b,r*k);q.addColorStop(0,'rgb(0,'+g+',0)');q.addColorStop(1,'rgb(0,0,0)');x.fillStyle=q;x.fillRect(a-r*k,b-r*k,2*r*k,2*r*k)}}
  x.strokeStyle='#00f';x.lineWidth=R0.STR.b*2*k;zug(R0.STR.l);x.stroke();
  // Einfahrten (Pflaster)
  for(const l of R0.ORT.lots){const zS=R0.strZ(l.hx),gx=l.gx,[a,b]=P(gx-1.5,Math.min(zS,l.hz)),[a2,b2]=P(gx+1.5,Math.max(zS,l.hz));x.fillStyle='rgb(0,120,120)';x.fillRect(a,b,a2-a,b2-b)}
  const t=new THREE.CanvasTexture(c);t.flipY=false;t.anisotropy=8;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;
  const id=new Uint8Array(W*W*4),nr=new Uint8Array(W*W);for(let j=0;j<W;j++)for(let i=0;i<W;i++){const b=R0.belag(i-204+.5,j-604+.5);if(b>=1&&b<=4)nr[j*W+i]=b}
  let cur=nr;for(let q=0;q<4;q++){const n2=cur.slice();for(let j=1;j<W-1;j++)for(let i=1;i<W-1;i++){const o=j*W+i;if(!cur[o])n2[o]=cur[o-1]||cur[o+1]||cur[o-W]||cur[o+W]}cur=n2}
  for(let o=0;o<W*W;o++){id[o*4]=cur[o];id[o*4+3]=255}const ti=new THREE.DataTexture(id,W,W,THREE.RGBAFormat);ti.magFilter=ti.minFilter=THREE.NearestFilter;ti.generateMipmaps=false;ti.needsUpdate=true;return {t,ti}}
function bodenMaterial(){const m=groundMaterial(),ob=m.onBeforeCompile,b=belagBilder(),U={rvM:{value:b.t},rvI:{value:b.ti},rvA:{value:M.T.acker},rvS:{value:M.T.stoppel},rvG:{value:M.T.saat},rvW:{value:M.T.weg},rvT:{value:M.T.asphalt},rvF:{value:FU},rvC:{value:FT}};
  m.onBeforeCompile=function(sh){ob.call(this,sh);Object.assign(sh.uniforms,U);
    sh.vertexShader='attribute vec4 nfeld;varying vec4 vNf;varying vec2 rvP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvNf=nfeld;rvP=position.xz;');
    sh.fragmentShader='varying vec4 vNf;varying vec2 rvP;uniform sampler2D rvM,rvI,rvA,rvS,rvG,rvW,rvT;uniform vec4 rvF[7];uniform vec3 rvC[7];\n'+sh.fragmentShader.replace('diffuseColor.rgb=mix(g,tx*vec3(1.02,1.,.97),vDirt);',`diffuseColor.rgb=mix(g,tx*vec3(1.02,1.,.97),vDirt);
      if(vNf.a>.01){float st=.9+.1*sin((rvP.x*.31+rvP.y*.95)*2.1);diffuseColor.rgb=mix(diffuseColor.rgb,vNf.rgb*(.62+.8*L)*st,smoothstep(.25,.6,vNf.a));}
      vec2 bu=(rvP-vec2(-204.,-604.))/808.;
      if(bu.x>0.&&bu.y>0.&&bu.x<1.&&bu.y<1.){vec4 bm=texture2D(rvM,bu);float rau=(L-.32)*.55;
        float fk=smoothstep(.34,.6,bm.r+rau*step(.02,bm.r));float idf=floor(texture2D(rvI,bu).r*255.+.5);
        vec4 F=vec4(1.,0.,0.,1.);vec3 Ft=vec3(1.);for(int i=1;i<5;i++)if(abs(idf-float(i))<.5){F=rvF[i];Ft=rvC[i];}
        vec2 fu=vec2(rvP.x*F.x+rvP.y*F.y,rvP.y*F.x-rvP.x*F.y)/3.;vec3 fa=F.z<.5?texture2D(rvA,fu).rgb:F.z<1.5?texture2D(rvS,fu).rgb:texture2D(rvG,fu).rgb;
        float gr=dot(tB,vec3(.3,.59,.11));if(fk>.001)diffuseColor.rgb=mix(diffuseColor.rgb,fa*Ft*(.78+.75*gr),fk);
        float wk=smoothstep(.16,.62,bm.g+rau*.8*step(.02,bm.g));if(wk>.001)diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(rvW,rvP/2.3).rgb*(.7+.9*gr),wk*.92);
        float ak=smoothstep(.4,.6,bm.b);if(ak>.001)diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(rvT,rvP/3.1).rgb*(.85+.5*gr)*mix(vec3(1.),vec3(1.5,1.42,1.32),step(.2,bm.g)),ak);}`)};
  m.customProgramCacheKey=()=>'revier-boden';return m}
function* feinGen(i,j,T){const n=N4,w=n+1,A=arrs(w*w+FEIN_IX.rand.length),bi=i*n,bj=j*n;
  for(let q=0;q<=n;q++){for(let p=0;p<=n;p++){const k=q*w+p,x=WE.x0+(bi+p)*Z4,z=WE.z0+(bj+q)*Z4;punkt(A,k,bi+p,bj+q,1,x,z);bodenWerte(x,z,k,A)}if(q%2)yield}
  kopieRand(A,FEIN_IX.rand,0,w*w);const g=geoAus(A,FEIN_ATT);T.feinG=g;kugel(g,A,w*w);const m=new THREE.Mesh(g,bodenMat);m.receiveShadow=true;m.matrixAutoUpdate=false;grp.add(m);T.fein=m;grobIndex()}
function kugel(g,A,n){let a=1e9,b=-1e9;for(let i=0;i<n;i++){const y=A.pos[i*3+1];a=Math.min(a,y);b=Math.max(b,y)}const x=(A.pos[0]+A.pos[(n-1)*3])/2,z=(A.pos[2]+A.pos[(n-1)*3+2])/2;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(x,(a+b)/2,z),Math.hypot(x-A.pos[0],z-A.pos[2],(b-a)/2)+3)}
function kopieRand(A,rand,off,s){rand.forEach((r,q)=>{const a=off+r,b=s+q;for(const [k,v] of [['pos',3],['nor',3],['col',3],['uv',2],['dirt',1],['nf',4]])for(let e=0;e<v;e++)A[k][b*v+e]=A[k][a*v+e];A.pos[b*3+1]-=4})}
// grobe Fassung der ganzen Karte (20-m-Raster): Dreiecke einer Kachel fallen weg, sobald ihre feine Fassung da ist
function grobBauen(){const w=NG+1,per=w*w+(NG*4+1),A=arrs(per*WE.n*WE.n),teile=[],st=K/NG/Z4;
  for(let j=0;j<WE.n;j++)for(let i=0;i<WE.n;i++){const off=(j*WE.n+i)*per,I=gitterIx(NG,off);for(let q=0;q<w;q++)for(let p=0;p<w;p++){const k=off+q*w+p,x=WE.x0+i*K+p*K/NG,z=WE.z0+j*K+q*K/NG;punkt(A,k,i*N4+p*st,j*N4+q*st,2,x,z);bodenWerte(x,z,k,A)}
    const s=off+w*w;kopieRand(A,I.rand,off,s);teile.push(I.ix)}
  const per2=teile[0].length,buf=new Uint32Array(per2*teile.length),at=new THREE.BufferAttribute(buf,1);at.setUsage(THREE.DynamicDrawUsage);const g=geoAus(A,at);grob={mesh:new THREE.Mesh(g,bodenMat),teile,buf,at,g};grob.mesh.frustumCulled=false;grob.mesh.receiveShadow=true;grp.add(grob.mesh);grobIndex()}
function grobIndex(){if(!grob)return;let o=0;for(let j=0;j<WE.n;j++)for(let i=0;i<WE.n;i++){const T=kach.get(i+','+j);if(T&&T.fein)continue;grob.buf.set(grob.teile[j*WE.n+i],o);o+=grob.teile[0].length}
  grob.g.setDrawRange(0,o);grob.at.needsUpdate=true;grob.at.updateRange.offset=0;grob.at.updateRange.count=Math.max(1,o)}
// Außenring (100-m-Raster) und zwei Hügelketten am Horizont
function ringBauen(){const n=58,x0=WE.x0-2000,z0=WE.z0-2000,w=n+1,A=arrs(w*w),ix=[];const inn=(x,z,m)=>x>WE.x0+m&&x<WE.x1-m&&z>WE.z0+m&&z<WE.z1-m;
  for(let q=0;q<w;q++)for(let p=0;p<w;p++){const k=q*w+p,x=x0+p*K,z=z0+q*K,a=R0.aussen(x,z);const H=(u,v)=>R0.hoehe(u,v)+smooth(520,1900,R0.aussen(u,v))*70*fbm(u/420+3,v/420-8,2);A.pos[k*3]=x;A.pos[k*3+1]=H(x,z)-(inn(x,z,-1)?0:0)-(inn(x,z,50)?7:0);A.pos[k*3+2]=z;A.nor[k*3+1]=1;bodenWerte(x,z,k,A)}
  for(let q=0;q<n;q++)for(let p=0;p<n;p++){const x=x0+(p+.5)*K,z=z0+(q+.5)*K;if(inn(x,z,K))continue;const a=q*w+p;ix.push(a,a+w,a+1,a+1,a+w,a+w+1)}
  const g=geoAus(A,new THREE.BufferAttribute(new Uint16Array(ix),1));ringM=new THREE.Mesh(g,bodenMat);ringM.frustumCulled=false;grp.add(ringM);
  B.ketten=[[1480,.80,95,3],[1800,.90,150,9]].map(([r,mi,h,s])=>{const N=260,p=[],ix=[];for(let i=0;i<=N;i++){const a=i/N*6.28318,c=Math.cos(a),d=Math.sin(a),y=25+h*(.25+.9*fbm(c*2.1+s,d*2.1-s,3))+4*fbm(c*60,d*60,2);p.push(200+c*r,-60,-200+d*r,200+c*r,y,-200+d*r);if(i<N){const q=i*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}}
    const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));gg.setIndex(ix);const m=new THREE.Mesh(gg,new THREE.MeshBasicMaterial({fog:false,side:THREE.DoubleSide,depthWrite:false}));m.renderOrder=-3;m.frustumCulled=false;m.userData.mi=mi;grp.add(m);return m})}
// ---------- Kacheln ----------
const kach=new Map(),TK=(i,j)=>{const k=i+','+j;let t=kach.get(k);if(!t){t={i,j,k,x:WE.x0+(i+.5)*K,z:WE.z0+(j+.5)*K};kach.set(k,t)}return t};
// ---------- Pflanzen-Typen ----------
const TYP={},TL=[];
function typ(name,prims,maxD,cap,opt){if(!prims||!prims.length)return;opt=opt||{};const ims=prims.map(p=>{let mat=p.mat;if(typeof JL!=='undefined'){const r=JL.pflanzenMat&&!opt.gras?JL.pflanzenMat(name,mat):null;if(r){mat=r.m;if(!mat.userData.jl)JL.patch(mat,r.k,{art:r.art})}}
    const im=new THREE.InstancedMesh(p.geo,mat,cap);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.count=0;im.frustumCulled=false;im.castShadow=false;im.receiveShadow=true;im.matrixAutoUpdate=false;grp.add(im);return im});
  const t={name,ims,cap,max2:maxD*maxD,maxD,baum:!!opt.baum,dy:opt.dy==null?-.05:opt.dy,tilt:opt.tilt||0,sy:opt.sy||[.92,1.08],stufe:opt.stufe||'boden',n:0,bild:-1,tr:prims.reduce((a,p)=>a+(p.geo.index?p.geo.index.count:p.geo.attributes.position.count)/3,0)};TYP[name]=t;TL.push(t);return t}
const BUESCHE=['Bush-01','Bush-02','Bush-03','Bush-04','Bush-05'];let BAEUME=[];
function typenAnlegen(){BAEUME=Object.keys(PLANT).filter(n=>/^Tree-/.test(n));for(const n of BAEUME)typ(n,PLANT[n],NAH,700,{baum:1,stufe:'baum'});
  for(const n of ['Teebaum_M_LOD2','Teebaum_Y_LOD2'])typ(n,PLANT[n],90,60,{baum:1,stufe:'baum',nah:90});
  for(const n of BUESCHE.concat('Hedge-01'))typ(n,PLANT[n],200,900,{stufe:'baum'});typ('Busch',PLANT.Busch,200,60,{stufe:'baum'});
  for(const n of ['Grass-01','Grass-02','Grass-03'])typ(n,PLANT[n],90,3600,{dy:-.02});for(const n of ['Flowers-01','Flowers-02','Flowers-03','Flowers-04'])typ(n,PLANT[n],70,420,{dy:-.02});for(let i=1;i<=5;i++)typ('Clover-0'+i,PLANT['Clover-0'+i],50,260,{dy:-.02});
  if(typeof GRAS2!=='undefined'&&GRAS2.ready)GRAS2.types.forEach((T,k)=>typ('gras2_'+T.name,T.prims,GRAS2.distOf(k),900,{dy:-.01,sy:[.85,1.15],gras:1}));
  if(FOREST.ready&&FOREST.props){if(!FOREST.mats)FOREST.mats={stone:propMat('stone','A'),stoneC:propMat('stone','C'),wood:propMat('wood')};if(!FOREST.pebble)FOREST.pebble=pebbleGeo();
    typ('kiesel',[{geo:FOREST.pebble,mat:FOREST.mats.stoneC}],60,700,{dy:-.12,tilt:.3,sy:[1,1]});
    for(const k of ['stump1','stump2','rock','stones','branch1','branch2'])if(FOREST.props[k])typ(k,[{geo:FOREST.props[k].geo,mat:k==='rock'?FOREST.mats.stone:k==='stones'?FOREST.mats.stoneC:FOREST.mats.wood}],k==='rock'?120:75,120,{dy:-.06,tilt:.05,sy:[.9,1.1]})}}
// Liste [x,z,s,ry] → Matrizen
const dm=new THREE.Object3D();
function satz(name,L,rnd){const t=TYP[name];if(!t||!L.length)return null;const A=new Float32Array(L.length*16);L.forEach(([x,z,s,r],i)=>{dm.position.set(x,heightAt(x,z)+t.dy*s,z);dm.rotation.set(t.tilt?(rnd()-.5)*2*t.tilt:0,r,t.tilt?(rnd()-.5)*2*t.tilt:0);dm.scale.set(s,s*(t.sy[0]+rnd()*(t.sy[1]-t.sy[0])),s);dm.updateMatrix();dm.matrix.toArray(A,i*16)});return {t,A,n:L.length}}
function* saetze(by,rnd){const o=[];for(const n in by){const L=by[n];for(let a=0;a<L.length;a+=500){const s=satz(n,L.slice(a,a+500),rnd);if(s)o.push(s);yield}}return o}
// ---- Sichtschneise der Kanzeln ----
const schneise=ISLE.kanz.map(k=>{const dx=k.cl.x-k.x,dz=k.cl.z-k.z,L=Math.hypot(dx,dz);return {x:k.x,z:k.z,ux:dx/L,uz:dz/L,L}});
const versperrt=(x,z)=>schneise.some(v=>{const px=x-v.x,pz=z-v.z,t=px*v.ux+pz*v.uz;if(t<-3||t>v.L)return false;return Math.abs(px*v.uz-pz*v.ux)<6+t*.4});
// ---- Hecken und Gärten: feste Plätze, nach Kachel sortiert ----
const FEST=new Map();
function festBauen(){const rnd=R0.zufall(501),put=(n,x,z,s,r)=>{const k=Math.floor((x-WE.x0)/K)+','+Math.floor((z-WE.z0)/K);if(!FEST.has(k))FEST.set(k,[]);FEST.get(k).push([n,x,z,s,r==null?rnd()*6.28:r])};
  for(const h of R0.HECKEN){let d=0,t=6;for(let i=1;i<h.l.length;i++){const a=h.l[i-1],b=h.l[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),r=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);for(;d<L;d+=1.35+rnd()*.7){const x=a[0]+(b[0]-a[0])*d/L+(rnd()-.5)*1.3,z=a[1]+(b[1]-a[1])*d/L+(rnd()-.5)*1.3;if(R0.belag(x,z)===10||R0.belag(x,z)===11||rnd()<.06)continue;
      put(rnd()<.34?'Hedge-01':BUESCHE[Math.floor(rnd()*5)],x,z,1.15+rnd()*.95,rnd()<.3?r:null);if((t-=1.5)<0){t=9+rnd()*17;put(BAEUME[Math.floor(rnd()*BAEUME.length)],x,z,1.6+rnd()*.9)}}d-=L}}
  // einzelne Bäume an Feldweg und Wiese
  for(const [x,z] of [[338,54],[366,41],[418,-30],[412,-84],[404,-128],[436,-150],[500,92],[540,93],[262,54],[300,60],[250,-150],[520,150],[448,-216],[470,-250],[372,-330],[330,-430],[290,-452]])if(![10,11,12].includes(R0.belag(x,z)))put(BAEUME[Math.floor(rnd()*BAEUME.length)],x,z,1.9+rnd()*.9);
  // Gärten: Hecke hinten und seitlich, Obstbaum, Sträucher
  for(const l of R0.ORT.lots){const hin=l.sg>0?l.z1-1:l.z0+1;for(let x=l.x0+1;x<l.x1-1;x+=1.15)if(l.nr%2)put('Hedge-01',x,hin,1.05+rnd()*.15,0);
    for(let i=0;i<5;i++){const x=l.x0+3+rnd()*(l.x1-l.x0-6),z=l.hz+l.sg*(9+rnd()*9);put(BUESCHE[Math.floor(rnd()*5)],x,z,.9+rnd()*.6)}put(BAEUME[Math.floor(rnd()*BAEUME.length)],l.x0+5+rnd()*(l.x1-l.x0-10),l.hz+l.sg*(12+rnd()*5),1.05+rnd()*.4);
    for(let i=0;i<4;i++)put(BUESCHE[Math.floor(rnd()*5)],l.hx+(rnd()-.5)*12,l.hz-l.sg*6.2,.45+rnd()*.25)}}
// ---- Bäume und Büsche einer Kachel ----
function* baumGen(T){const rnd=R0.kZufall(T.i,T.j,1),x0=WE.x0+T.i*K,z0=WE.z0+T.j*K,by={},gr=[],LB=[],innen=T.i>=0&&T.j>=0&&T.i<WE.n&&T.j<WE.n,st=innen?7.7:11;const add=(n,x,z,s,r)=>{(by[n]=by[n]||[]).push([x,z,s,r])};
  const baum=(x,z,sk)=>{const t=rnd()<.02&&TYP.Teebaum_M_LOD2,n=t?(rnd()<.55?'Teebaum_M_LOD2':'Teebaum_Y_LOD2'):BAEUME[Math.floor(rnd()*BAEUME.length)],s=t?.95+rnd()*.35:(sk||2+rnd()*.9),r=rnd()*6.28;add(n,x,z,s,r);if(innen)gr.push([x,z,t?.18:.22*s,t?.6*s:s*.9])};
  const busch=(x,z)=>{const s=1.1+rnd();add(rnd()<.14?'Hedge-01':BUESCHE[Math.floor(rnd()*5)],x,z,s,rnd()*6.28);if(innen)gr.push([x,z,.75*s,-1])};
  for(let z=0;z<K;z+=st){for(let x=0;x<K;x+=st){const px=x0+x+rnd()*st*.95,pz=z0+z+rnd()*st*.95,a=rnd(),b=rnd(),c=rnd(),f=R0.waldAn(px,pz);if(px>x0+K||pz>z0+K)continue;
      if(R0.belag(px,pz)||R0.lotAn(px,pz,1.5)||Math.hypot(px-ISLE.lodge.x-4,pz-ISLE.lodge.z)<30||ISLE.kanz.some(k=>Math.hypot(px-k.x,pz-k.z)<6)||versperrt(px,pz)||R0.strasseAn(px,pz,3.5))continue;
      if(f>.55){if(a<(f>.64?.86:.55))baum(px,pz);if(b<(f>.6?.42:.6)){const bx=px+(c-.5)*5,bz=pz+(rnd()-.5)*5;if(!R0.belag(bx,bz)&&!versperrt(bx,bz))busch(bx,bz)}}
      else if(f>.47){if(a<.5)busch(px,pz)}else if(a<.012&&!R0.feldAn(px,pz))baum(px,pz)}yield}
  for(const [n,x,z,s,r] of FEST.get(T.k)||[]){add(n,x,z,s,r);gr.push(/^Tree/.test(n)?[x,z,.22*s,s*.9]:[x,z,.75*s,-1])}
  T.baum=yield* saetze(by,rnd);
  // Fernbilder: x, y, z, Größe, Bildnummer
  let nb=0;for(const s of T.baum)if(s.t.baum)nb+=s.n;const F=new Float32Array(nb*5);let o=0;for(const s of T.baum)if(s.t.baum)for(let i=0;i<s.n;i++){const q=i*16,A=s.A;F[o++]=A[q+12];F[o++]=A[q+13];F[o++]=A[q+14];F[o++]=A[q+5];F[o++]=s.t.bild}T.fern=F;
  if(innen){T.gr=gr;for(const e of gr){const m=e[3]<0?B.bg:B.tg,k=Math.floor(e[0]/8)+','+Math.floor(e[1]/8);let c=m.get(k);if(!c)m.set(k,c=[]);c.push(e)}}B.neu=true}
function baumWeg(T){T.baum=null;T.fern=null;if(T.gr){for(const e of T.gr){const m=e[3]<0?B.bg:B.tg,k=Math.floor(e[0]/8)+','+Math.floor(e[1]/8),c=m&&m.get(k);if(c){const i=c.indexOf(e);if(i>=0)c.splice(i,1);if(!c.length)m.delete(k)}}T.gr=null}}
// ---- Bodenbewuchs einer Kachel (Regeln wie auf der Insel, dazu Feldränder und Gärten) ----
function* bodenGen(T){const rnd=R0.kZufall(T.i,T.j,2),x0=WE.x0+T.i*K,z0=WE.z0+T.j*K,by={},add=(n,x,z,s)=>{if(TYP[n])(by[n]=by[n]||[]).push([x,z,s,rnd()*6.28])},ri=(a,b)=>a+Math.floor(rnd()*(b-a+1)),r=(a,b)=>a+rnd()*(b-a);
  const fuss=(x,z)=>lodgeFootW(x,z,1)||ISLE.kanz.some(k=>Math.hypot(x-k.x,z-k.z)<3)||B.hausAn(x,z);const licht=(x,z)=>ISLE.kanz.some(k=>isleClEll(k.cl,x,z)<1.02);
  const g2=nur=>{const L=GRAS2.types;let su=0;for(const t of L)if(!nur||nur.includes(t.name))su+=t.w;let q=rnd()*su;for(const t of L)if(!nur||nur.includes(t.name)){if((q-=t.w)<=0)return t}return L[0]};
  const G2=typeof GRAS2!=='undefined'&&GRAS2.ready,kGr=(t,s)=>{const m=GRAS2.scaleOf;return t.h?(MASS[t.name]||[1,1.5])[0]*s+((MASS[t.name]||[1,1.5])[1]-(MASS[t.name]||[1,1.5])[0])*rnd()*s:s};
  for(let z=0;z<K;z+=2.2){for(let x=0;x<K;x+=2.2){const px=x0+x+rnd()*2.2,pz=z0+z+rnd()*2.2,p=rnd(),b=R0.belag(px,pz);if((b>=1&&b<=4)||b===10||b===11||fuss(px,pz))continue;const f=R0.waldAn(px,pz);
      if(b===12){if(p<.3)add('Grass-0'+ri(1,3),px,pz,r(.2,.32))}else if(b===15||b===16){if(p<.85)add('Grass-0'+ri(1,3),px,pz,r(.75,1.25))}
      else if(licht(px,pz)){if(p<.4)add('Grass-0'+ri(1,3),px,pz,r(.32,.55))}else if(f<.55){if(p<.7)add('Grass-0'+ri(1,3),px,pz,r(.5,.85))}else if(f<.62&&p<.45)add('Grass-0'+(rnd()<.5?1:3),px,pz,r(.8,1.2));else if(p<.12)add('Grass-0'+(rnd()<.5?1:3),px,pz,r(.6,1))}yield}
  for(let z=0;z<K;z+=5.5){for(let x=0;x<K;x+=5.5){const px=x0+x+rnd()*5.5,pz=z0+z+rnd()*5.5,b=R0.belag(px,pz);if((b>=1&&b<=4)||(b>=10&&b<=12)||fuss(px,pz))continue;const f=R0.waldAn(px,pz),rand=b===15;
      if(f<.55&&rnd()<(rand?.6:.2))add(['Flowers-01','Flowers-03','Flowers-01','Flowers-03','Flowers-02','Flowers-04'][ri(0,5)],px,pz,r(.7,1.1));if(f<.6&&rnd()<.15)add('Clover-0'+ri(1,5),px,pz,r(.8,1.3))}yield}
  if(G2)for(let z=0;z<K;z+=1.5){for(let x=0;x<K;x+=1.5){const px=x0+x+rnd()*1.5,pz=z0+z+rnd()*1.5,p=rnd(),b=R0.belag(px,pz);if((b>=1&&b<=4)||b===10||b===11||fuss(px,pz))continue;const f=R0.waldAn(px,pz),cl=licht(px,pz);
      if(b===12){if(p<.4){const t=g2(['gras_klein','gras_duo','loewenzahn']);add('gras2_'+t.name,px,pz,kGr(t,.55))}continue}
      if(p>(b===15||b===16?.95:cl?.55:f<.55?.75:f<.62?.4:.05))continue;const t=b===15||b===16?g2(['wiese_gross','trocken_hoch','buschel','kraut','margeriten','klee_rot','gras']):cl?g2(['gras_klein','gras_duo','klee','loewenzahn','gras']):f<.55?g2():g2(['wiese_gross','trocken','trocken_hoch','buschel','kraut']);
      add('gras2_'+t.name,px,pz,kGr(t,b===15?1.15:cl?.8:1))}yield}
  for(let i=0;i<26;i++){const px=x0+rnd()*K,pz=z0+rnd()*K,v=rnd(),q=rnd();if(R0.belag(px,pz)||fuss(px,pz)||versperrt(px,pz))continue;const f=R0.waldAn(px,pz);if(f>.55){if(q<(f>.64?.55:.3)){const k=v<.17?'stump1':v<.34?'stump2':v<.52?'rock':v<.6?'stones':v<.8?'branch1':'branch2';add(k,px,pz,k==='rock'?r(.7,1.6):k==='stones'?r(.5,.8):r(.7,1.3))}}else if(q<.02)add('rock',px,pz,r(.3,.8))}
  for(let i=0;i<130;i++){const px=x0+rnd()*K,pz=z0+rnd()*K,b=R0.belag(px,pz),ho=Math.hypot(px-ISLE.lodge.x-2,pz-ISLE.lodge.z-6)<20;if(!(ho||b===10||licht(px,pz)&&rnd()<.4)||lodgeFootW(px,pz,0))continue;for(let j=0,m=ri(1,5);j<m;j++)add('kiesel',px+r(-.6,.6),pz+r(-.6,.6),r(.04,.15))}
  T.boden=yield* saetze(by,rnd);B.neu=true}
const MASS={wiese_gross:[2,2.9],buschel:[2.2,3.2],gras:[2.4,3.4],gras_klein:[3.2,4.6],gras_duo:[2.4,3.4],trocken:[1.5,2.1],trocken_hoch:[.9,1.3],klee:[1.6,2.3],klee_rot:[1.4,2],margeriten:[1.6,2.2],loewenzahn:[1.3,1.8],kraut:[1.6,2.3]};
// ---------- Fernbilder: jeder Baum einmal in ein Bild gezeichnet (aus dem echten Modell, je Monat neu) ----------
const AT={n:4,px:256,rt:null,sc:null,cam:null,mesh:null,uv:null,cap:9000,masse:{},todo:[],frucht:null};
function atlasBauen(){const S=AT.n*AT.px;AT.rt=new THREE.WebGLRenderTarget(S,S,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter});AT.sc=new THREE.Scene();AT.sc.add(new THREE.AmbientLight(0xffffff,.62));const l=new THREE.DirectionalLight(0xffffff,.55);l.position.set(.4,1,.6);AT.sc.add(l);AT.cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,100);
  const T=[...BAEUME,'Teebaum_M_LOD2','Teebaum_Y_LOD2'].filter(n=>TYP[n]).slice(0,12);T.forEach((n,i)=>TYP[n].bild=i);AT.namen=T;
  const g=new THREE.PlaneGeometry(1,1);g.translate(0,.5,0);const no=g.attributes.normal;for(let i=0;i<4;i++)no.setXYZ(i,0,1,0);
  const uv=new THREE.InstancedBufferAttribute(new Float32Array(AT.cap*2),2);uv.setUsage(THREE.DynamicDrawUsage);g.setAttribute('zelle',uv);AT.uv=uv;AT.mat=bildMat();AT.mesh=new THREE.InstancedMesh(g,AT.mat,AT.cap);AT.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);AT.mesh.frustumCulled=false;AT.mesh.count=0;AT.mesh.matrixAutoUpdate=false;grp.add(AT.mesh)}
function bildMat(){const m=new THREE.MeshLambertMaterial({map:AT.rt.texture,alphaTest:.42,side:THREE.DoubleSide});m.onBeforeCompile=sh=>{sh.vertexShader='attribute vec2 zelle;\n'+sh.vertexShader.replace('#include <uv_vertex>','vUv=(uv*.984+.008+zelle)/4.;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','vec4 tq=texture2D(map,vUv);diffuseColor.rgb*=tq.rgb/max(tq.a,.35);diffuseColor.a=tq.a;').split(': vLightBack').join(': vLightFront').split(': vIndirectBack').join(': vIndirectFront')};m.customProgramCacheKey=()=>'revier-bild';return m}
// Ein Modell in Zelle c zeichnen
function backen(c,teile,w,h){const S=AT.px,old=renderer.getRenderTarget(),oa=renderer.getClearAlpha(),oc=new THREE.Color();renderer.getClearColor(oc);const g=new THREE.Group();for(const p of teile){const m=new THREE.Mesh(p.geo,p.mat);if(p.x)m.position.set(p.x,0,p.z||0);g.add(m)}AT.sc.add(g);
  const cx=AT.cam;cx.left=-w/2;cx.right=w/2;cx.bottom=0;cx.top=h;cx.position.set(0,0,50);cx.lookAt(0,0,0);cx.updateProjectionMatrix();const X=(c%4)*S,Y=Math.floor(c/4)*S,sh=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;
  AT.rt.viewport.set(X,Y,S,S);AT.rt.scissor.set(X,Y,S,S);AT.rt.scissorTest=true;renderer.setRenderTarget(AT.rt);renderer.setClearColor(0x000000,0);const ac=renderer.autoClear;renderer.autoClear=true;const f=AT.sc.fog;renderer.render(AT.sc,cx);renderer.autoClear=ac;renderer.setRenderTarget(old);renderer.setClearColor(oc,oa);renderer.shadowMap.autoUpdate=sh;AT.sc.remove(g)}
function baumBacken(i){const n=AT.namen[i],t=TYP[n];if(!AT.masse[n]){const b=new THREE.Box3();for(const im of t.ims){im.geometry.computeBoundingBox();b.union(im.geometry.boundingBox)}AT.masse[n]=[2*Math.max(-b.min.x,b.max.x,.1)*1.02,b.max.y*1.02]}const [w,h]=AT.masse[n];backen(i,t.ims.map(im=>({geo:im.geometry,mat:im.material})),w,h)}
// ---------- Felder ----------
const FRU={art:{},nah:[],karte:null,mo:0,zelle:{mais:12,weizen:13,raps:14,stoppel:15}};
const REIHE={mais:.75,weizen:.85,raps:.8,stoppel:.5},FRW={mais:34,weizen:24,raps:26,stoppel:22};
const cardGeo=(()=>{const a=new THREE.PlaneGeometry(1,1);a.translate(0,.5,0);const b=a.clone().rotateY(Math.PI/2),p=[],u=[],ix=[0,2,1,2,3,1,4,6,5,6,7,5];for(const g of [a,b]){p.push(...g.attributes.position.array);u.push(...g.attributes.uv.array)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(new Array(8).fill([0,1,0]).flat(),3));g.setIndex(ix);return g})();
function* feldGen(mo){// alle Feldfrüchte für einen Monat neu aufbauen
  const neu=[];for(const f of R0.ACKER){const a=f.art,r=M.fruchtGeo(a,mo);yield;const e={f,a,geo:r&&r.geo,h:r?r.h:0,st:!!(r&&r.stoppel),K:null};
    e.r=e.st?(a==='mais'?.75:.42):REIHE[a];e.R=e.st?17:e.h<.3?18:FRW[a];
    if(r&&!e.st&&e.h>.34){// Fernkarten
      const L=[],c=Math.cos(f.rw),s=Math.sin(f.rw),rnd=R0.zufall(900+f.nr),dv=a==='mais'?2.2:2.6,w=4.8,rad=Math.hypot(f.b.x1-f.b.x0,f.b.z1-f.b.z0)/2+3;let q=0;
      for(let v=-rad;v<rad;v+=dv){for(let u=-rad;u<rad;u+=w){const uu=u+(rnd()-.5)*1.5,x=f.mx+uu*c-v*s,z=f.mz+uu*s+v*c;let ok=0;for(const o of [-2.1,0,2.1])if(R0.belag(x+o*c,z+o*s)===f.nr)ok++;if(ok<2)continue;L.push(x,z,.94+rnd()*.14)}if(++q%6===0)yield}
      e.K=new Float32Array(L.length/3*4);for(let i=0;i<L.length/3;i++){const x=L[i*3],z=L[i*3+1];e.K[i*4]=x;e.K[i*4+1]=heightAt(x,z)-.05;e.K[i*4+2]=z;e.K[i*4+3]=L[i*3+2];if(i%400===399)yield}}
    neu.push(e)}
  yield;
  for(const e of neu){const alt=FRU.nah.find(q=>q.f===e.f);if(alt&&alt.im){grp.remove(alt.im);alt.im.geometry.dispose();alt.im.dispose&&alt.im.dispose()}
    if(e.geo){e.cap=e.a==='mais'&&!e.st?2300:2600;e.im=new THREE.InstancedMesh(e.geo,M.FRUCHT_MAT,e.cap);e.im.count=0;e.im.frustumCulled=false;e.im.receiveShadow=true;e.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);grp.add(e.im)}
    if(e.K)backen(FRU.zelle[e.a],[-1.2,1.2].flatMap(x=>[-.4,.0,.4].map(z=>({geo:e.geo,mat:M.FRUCHT_MAT,x,z}))),4.8,e.h*1.2)}
  FRU.nah=neu;FRU.mo=mo;
  // Boden der Felder: x,y = Reihenrichtung, z = 0 Acker / 1 Stoppel / 2 junge Saat
  for(const e of neu){const a=e.f.art,k=e.f.nr;let t=0,c=[1,1,1];if(e.st&&!(a==='mais'&&(mo>=12||mo<5)))t=1;if(a==='weizen'&&(mo>=10||mo<=4))t=2;if(a==='raps'&&(mo>=9||mo<=3))t=2;if(a==='mais'&&(mo===5||mo===6)||a==='stoppel'&&mo===5)t=2;
    if(a==='mais'&&e.st)c=[.9,.86,.8];if(a==='weizen'&&mo>=5&&mo<=7)c=mo===7?[1.35,1.15,.75]:[.85,1.05,.6];if(a==='raps'&&mo>=4&&mo<=7)c=mo===5?[1.3,1.25,.5]:[.8,1,.6];if(a==='stoppel'&&(mo===6||mo===7))c=[.75,1,.6];FU[k].set(Math.cos(e.f.rw),Math.sin(e.f.rw),t,1);FT[k].set(...c)}
  B.neu=true}
B.maisHoch=()=>FRU.mo>=7&&FRU.mo<=9;
B.frucht=(x,z)=>{const n=R0.belag(x,z);if(n<1||n>4)return 0;const e=FRU.nah.find(q=>q.f.nr===n);return e&&!e.st?e.h:0};
// ---------- Nachsortieren: nur Sichtbares in die Instanzen ----------
const L0={x:1e9,z:1e9,yaw:0,pitch:0,fov:0,t:0};
function fertigIm(im,n){im.count=n;const a=im.instanceMatrix;a.updateRange.offset=0;a.updateRange.count=Math.max(16,n*16);a.needsUpdate=true}
function sortieren(){const cx=cam.position.x,cz=cam.position.z;L0.x=cx;L0.z=cz;L0.yaw=yaw;L0.fov=cam.fov;L0.t=now();B.neu=false;
  const fahr=typeof FZ!=='undefined'&&!!FZ.driving,fx=-Math.sin(yaw),fz=-Math.cos(yaw),hv=cam.fov*Math.PI/360,hh=Math.atan(Math.tan(hv)*(cam.aspect||1.5)),wi=Math.min(3.1,hh+(fahr?.3:.24)),thr=Math.cos(wi),zoom=cam.fov<35,nah=fahr?120:zoom?NAHZ:NAH,nah2=nah*nah,bf=fahr?.36:1;
  for(const t of TL){t.n=0;t.d2=t.baum?(t.maxD<NAH?t.max2*(zoom?4:1):nah2):t.stufe==='baum'?(fahr?110:zoom?300:t.maxD)**2:t.max2*bf}
  const E=AT.mesh.instanceMatrix.array,UV=AT.uv.array;let nf=0,tris=0;const rx=Math.cos(yaw),rz=-Math.sin(yaw);
  const nimm=(sz)=>{for(const s of sz){const t=s.t,A=s.A,D=t.d2,ims=t.ims,cap=t.cap;let k=t.n;for(let i=0,o=0;i<s.n&&k<cap;i++,o+=16){const dx=A[o+12]-cx,dz=A[o+14]-cz,d2=dx*dx+dz*dz;if(d2>D)continue;if(d2>196&&dx*fx+dz*fz<thr*Math.sqrt(d2))continue;const w=k*16;for(const im of ims){const a=im.instanceMatrix.array;for(let q=0;q<16;q++)a[w+q]=A[o+q]}k++}t.n=k}};
  for(const T of kach.values()){const dx=T.x-cx,dz=T.z-cz,d=Math.hypot(dx,dz);if(d>75&&dx*fx+dz*fz<Math.cos(Math.min(3.14,wi+Math.asin(Math.min(1,72/d))))*d)continue;
    if(T.boden&&d<92+72)nimm(T.boden);if(T.baum&&d<nah+72+60)nimm(T.baum);
    if(T.fern&&d>nah-75){const F=T.fern;for(let o=0;o<F.length&&nf<AT.cap;o+=5){const X=F[o]-cx,Z=F[o+2]-cz,d2=X*X+Z*Z,c=F[o+4],lim=c>=BAEUME.length?(zoom?180:90)**2:nah2;if(d2<=lim||X*fx+Z*fz<thr*Math.sqrt(d2))continue;const nm=AT.masse[AT.namen[c]];if(!nm)continue;const s=F[o+3],w=nm[0]*s,h=nm[1]*s,q=nf*16;
      E[q]=rx*w;E[q+2]=rz*w;E[q+5]=h;E[q+8]=fx*w;E[q+10]=fz*w;E[q+12]=F[o];E[q+13]=F[o+1];E[q+14]=F[o+2];E[q+15]=1;UV[nf*2]=c%4;UV[nf*2+1]=c>>2;nf++}}}
  for(const t of TL){for(const im of t.ims)fertigIm(im,t.n);tris+=t.n*t.tr}
  // Felder: nah echte Pflanzen in Reihen, weiter weg Karten
  for(const e of FRU.nah){const f=e.f;if(!e.geo)continue;const gx=Math.max(f.b.x0-cx,0,cx-f.b.x1),gz=Math.max(f.b.z0-cz,0,cz-f.b.z1),dist=Math.hypot(gx,gz);let k=0;const R=e.R*(zoom?1.7:1)*(fahr?.6:1);
    if(dist<R&&e.im){const a=e.im.instanceMatrix.array,c=Math.cos(f.rw),s=Math.sin(f.rw),L=2.4,r=e.r,u0=(cx-f.mx)*c+(cz-f.mz)*s,v0=-(cx-f.mx)*s+(cz-f.mz)*c,iu0=Math.floor((u0-R)/L),iu1=Math.ceil((u0+R)/L),iv0=Math.floor((v0-R)/r),iv1=Math.ceil((v0+R)/r),R2=R*R;
      for(let iv=iv0;iv<=iv1&&k<e.cap;iv++)for(let iu=iu0;iu<=iu1&&k<e.cap;iu++){const u=iu*L,v=iv*r,x=f.mx+u*c-v*s,z=f.mz+u*s+v*c,dx=x-cx,dz=z-cz,d2=dx*dx+dz*dz;if(d2>R2||(d2>16&&dx*fx+dz*fz<thr*Math.sqrt(d2)))continue;if(R0.belag(x,z)!==f.nr||R0.belag(x+c*1.1,z+s*1.1)!==f.nr||R0.belag(x-c*1.1,z-s*1.1)!==f.nr)continue;
        const y=heightAt(x,z),st=(heightAt(x+c,z+s)-heightAt(x-c,z-s))/2,q=k*16,h=.9+.2*hsh(iu,iv,3),sp=((iu*7+iv*13)&1)?1:-1;a[q]=c*sp;a[q+1]=st*sp;a[q+2]=s*sp;a[q+3]=0;a[q+4]=0;a[q+5]=h;a[q+6]=0;a[q+7]=0;a[q+8]=-s;a[q+9]=0;a[q+10]=c;a[q+11]=0;a[q+12]=x;a[q+13]=y-.03;a[q+14]=z;a[q+15]=1;k++}}
    if(e.im){fertigIm(e.im,k);tris+=k*e.geo.attributes.position.count/3}
    e.karte0=R}
  {const E2=FRU.karte.instanceMatrix.array,U2=FRU.uv.array;let n=0;for(const e of FRU.nah){if(!e.K)continue;const f=e.f,c=Math.cos(f.rw),s=Math.sin(f.rw),R=(e.karte0-2)**2,z4=FRU.zelle[e.a];for(let o=0;o<e.K.length&&n<FRU.cap;o+=4){const X=e.K[o]-cx,Z=e.K[o+2]-cz,d2=X*X+Z*Z;if(d2<R||X*fx+Z*fz<thr*Math.sqrt(d2)-4)continue;const q=n*16,h=e.h*1.2*e.K[o+3];
      E2[q]=c*4.8;E2[q+2]=s*4.8;E2[q+5]=h;E2[q+8]=-s*4.8;E2[q+10]=c*4.8;E2[q+12]=e.K[o];E2[q+13]=e.K[o+1];E2[q+14]=e.K[o+2];E2[q+15]=1;U2[n*2]=z4%4;U2[n*2+1]=z4>>2;n++}}fertigIm(FRU.karte,n);FRU.uv.updateRange.offset=0;FRU.uv.updateRange.count=Math.max(2,n*2);FRU.uv.needsUpdate=true;tris+=n*4}
  fertigIm(AT.mesh,nf);AT.uv.updateRange.offset=0;AT.uv.updateRange.count=Math.max(2,nf*2);AT.uv.needsUpdate=true;B.stat.pflanzenDreiecke=Math.round(tris+nf*2);B.stat.fernbilder=nf}
// ---------- Ort, Hütte, Tafel, Zäune, Pfähle ----------
B.haeuser=[];B.hausAn=(x,z,m)=>{m=m||0;for(const h of B.haeuser)if(Math.abs(x-h.x)<h.w/2+m&&Math.abs(z-h.z)<h.d/2+m)return h;return null};
function hausMasse(){for(const l of R0.ORT.lots){const w=[11.2,13.2,9.6,13.6][l.form],d=[8.6,9.2,9,8.8][l.form],seite=l.nr%2?1:-1;l.gx=l.form===1?l.hx-seite*(w/2-2.6):seite>0?l.x1-3.6:l.x0+3.6;l.hx=l.form===1?l.hx:l.hx-seite*2.2;if(l.form!==1)l.hx=Math.max(l.x0+w/2+(seite<0?6.2:1.6),Math.min(l.x1-w/2-(seite>0?6.2:1.6),l.hx));if(l.form===1)l.gx=seite>0?Math.min(l.x1-2.4,l.hx+w/2+2.8):Math.max(l.x0+2.4,l.hx-w/2-2.8);B.haeuser.push({x:l.hx,z:l.hz,w,d,h:[7.2,5.2,8,8.6][l.form],l});l.gar=l.form!==1;if(l.gar)B.haeuser.push({x:l.gx,z:l.hz-l.sg*.4,w:3.4,d:6,h:2.9,l,g:1})}}
function instanzen(geos,L,opt){opt=opt||{};const o=[];for(const k in geos){const im=new THREE.InstancedMesh(geos[k],opt.mat&&opt.mat[k]||M.MAT[k],L.length);L.forEach((q,i)=>{dm.position.set(q[0],q[1],q[2]);dm.rotation.set(q[4]||0,q[3]||0,q[5]||0,'YXZ');dm.scale.setScalar(1);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);if(k==='lack'&&q[6]!=null)im.setColorAt(i,new THREE.Color(q[6]))});im.frustumCulled=false;im.castShadow=!!opt.schatten;im.receiveShadow=true;o.push(im)}return o}
function ortBauen(){const G=B.ortG=new THREE.Group(),F=B.ortF=new THREE.Group();grp.add(G,F);const fern=M.kasten(),rot=l=>l.sg>0?Math.PI:0;
  // drei Blöcke, damit nur der sichtbare Teil gezeichnet wird
  const blk=[0,1,2,3].map(()=>M.kasten());
  for(const l of R0.ORT.lots){const y=heightAt(l.hx,l.hz),b=blk[(l.nr%5<3?0:1)+(l.sg>0?0:2)],c=M.FARBEN[(l.nr*5+2)%M.FARBEN.length],r=R0.zufall(l.nr+31),w=[11.2,13.2,9.6,13.6][l.form],d=[8.6,9.2,9,8.8][l.form],mx=M.lage(l.hx,y+.05,l.hz,rot(l));
    b.in(mx,()=>M.HAUS[l.form](b,c,r));if(l.gar)b.in(M.lage(l.gx,heightAt(l.gx,l.hz)+.02,l.hz-l.sg*.4,rot(l)),()=>M.garage(b,3.4,c.wand,c.dach,r));
    b.in(M.lage(l.hx+(l.nr%2?-1:1)*(l.nr%3?5:3),heightAt(l.hx,l.hz+l.sg*15),l.hz+l.sg*15.5,rot(l)+(l.nr%3-1)*.3),()=>M.schuppen(b,[0x8a6242,0x6f7f5a,0x9a5a44][l.nr%3]));
    // Ferne: einfache Form
    const n=[.77,.44,.42,.87][l.form],h=[3.15,2.85,5.75,3][l.form],yr=h+d/2*Math.tan(n),walm=l.form===1||l.form===2,xr=walm?Math.max(.4,w/2-d/2+.3):w/2+.4;fern.in(mx,()=>{fern.box('matt',w,h,d,0,h/2,0,c.wand,0,0,0,0);const D=d/2+.55,ye=h-.55*Math.tan(n),X=w/2+.5,V=M.V;for(const s of [1,-1]){const p=[V(-X,ye,D*s),V(X,ye,D*s),V(xr,yr,0),V(-xr,yr,0)];if(s<0)p.reverse();fern.flaeche('matt',p,c.dach);const q=[V(X*s,ye,D),V(X*s,ye,-D),V(xr*s,yr,0)];if(s<0)q.reverse();fern.flaeche('matt',q,walm?c.dach:c.wand)}
      for(const s of [1,-1])for(let i=0;i<4;i++)fern.box(r()<.5?'licht':'glas',1.1,1.2,.05,-w/2+w*(i+.5)/4,1.65,s*(d/2+.02),0x3a4048,0,0,0,0)})}
  for(const b of blk){const g=b.gruppe(true);g.traverse(o=>o.matrixAutoUpdate=false);G.add(g)}{const g=fern.gruppe(false);F.add(g)}
  // Zäune: vorn am Gehweg (Lücke an Tür und Einfahrt), seitlich und teils hinten
  const zf=[],rnd=R0.zufall(66);for(const l of R0.ORT.lots){const reihe=(x0,z0,x1,z1,aus)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.floor(L/2),ry=-Math.atan2(z1-z0,x1-x0);for(let i=0;i<n;i++){const t=(i+.5)/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;if(aus&&aus(x))continue;zf.push([x,heightAt(x,z)-.03,z,ry,0,Math.atan2(heightAt(x+(x1-x0)/L,z+(z1-z0)/L)-heightAt(x-(x1-x0)/L,z-(z1-z0)/L),2)])}},vz=l.sg>0?l.z0+.8:l.z1-.8,hz=l.sg>0?l.z1:l.z0,x0=l.x0,x1=l.x1;
    reihe(x0,R0.strZ(x0)+l.sg*5.6,x1,R0.strZ(x1)+l.sg*5.6,x=>Math.abs(x-l.gx)<2.6||Math.abs(x-l.hx)<1.3);if(l.nr%5<4)reihe(x1+.4,R0.strZ(x1)+l.sg*6.6,x1+.4,hz);if(l.nr%5===0)reihe(x0-.2,R0.strZ(x0)+l.sg*6.6,x0-.2,hz);if(!(l.nr%2))reihe(x0,hz,x1,hz)}
  const add=(L,g)=>{for(const m of L)g.add(m)};add(instanzen(M.zaunfeld(),zf,{schatten:true}),G);B.zaeune=zf.length;
  // Laternen, Leitpfosten, Autos, Ortsschilder
  const la=[],glow=[];for(let x=R0.ORT.x0-6,i=0;x<R0.ORT.x1+8;x+=26,i++){const s=i%2?1:-1,z=R0.strZ(x)+s*4.3;la.push([x,heightAt(x,z)-.05,z,s>0?Math.PI:0]);glow.push([x,z-s*1.24])}add(instanzen(M.laterne(),la,{schatten:true}),G);
  const lp=[];for(let x=-190;x<760;x+=25){if(x>R0.ORT.x0-14&&x<R0.ORT.x1+14)continue;for(const s of [-1,1]){const z=R0.strZ(x)+s*(R0.STR.b+.9);if(Math.abs(x-311)<6&&s>0)continue;const a=Math.atan2(R0.strZ(x+2)-R0.strZ(x-2),4);lp.push([x,heightAt(x,z)-.05,z,-a+Math.PI/2])}}B.pfostenG=new THREE.Group();grp.add(B.pfostenG);add(instanzen(M.leitpfosten(),lp),B.pfostenG);
  const FA=[0x8c1d1a,0x2f4f6e,0xb9bdc0,0x23272b,0xe7e7e2,0x3f5a44,0x8a7a5a],au=[[],[]];for(const l of R0.ORT.lots){if(l.nr%4===3)continue;const z=l.hz-l.sg*(l.gar?7.6:6.5);au[l.nr%2].push([l.gx,heightAt(l.gx,z)+.02,z,l.sg>0?0:Math.PI,0,0,FA[(l.nr*3+1)%7]])}
  for(const [x,s,t] of [[372,1,0],[455,-1,1],[528,1,1]]){const z=R0.strZ(x)+s*2.2,a=Math.atan2(R0.strZ(x+2)-R0.strZ(x-2),4);au[t].push([x,heightAt(x,z)+.02,z,Math.PI/2-a+(s>0?0:Math.PI),0,0,FA[(x*3)%7]])}
  B.autos=[...au[0],...au[1]].map(q=>({x:q[0],z:q[2]}));for(const t of [0,1])add(instanzen(M.auto(t),au[t],{schatten:true}),G);
  for(const [x,s] of [[R0.ORT.x0-10,1],[R0.ORT.x1+10,-1]]){const z=R0.strZ(x)+s*(R0.STR.b+1.6),o=M.ortsschild(R0.ORT.name);o.position.set(x,heightAt(x,z)-.1,z);o.rotation.y=(s>0?-Math.PI/2:Math.PI/2);G.add(o)}
  // Straßenmarkierung: unterbrochene Mittellinie, Randlinien
  {const p=[],n=[],ix=[],band=(a,b,off,br)=>{const L=[];for(let x=a;x<b+.01;x+=Math.min(2,b-a)||2){const t=Math.atan2(R0.strZ(x+1)-R0.strZ(x-1),2),z=R0.strZ(x),nx=-Math.sin(t),nz=Math.cos(t);L.push([x+nx*(off-br),z+nz*(off-br),x+nx*(off+br),z+nz*(off+br)])}for(let i=0;i<L.length;i++){const o=p.length/3,q=L[i];p.push(q[0],heightAt(q[0],q[1])+.02,q[1],q[2],heightAt(q[2],q[3])+.02,q[3]);n.push(0,1,0,0,1,0);if(i+1<L.length)ix.push(o,o+1,o+2,o+2,o+1,o+3)}};
    for(let x=-300;x<760;x+=9)band(x,x+4,0,.065);for(let x=-300;x<760;x+=40)for(const s of [-1,1])band(x,x+40,s*(R0.STR.b-.28),.06);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(ix);const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0xd9d9d2,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,side:THREE.DoubleSide}));m.receiveShadow=true;B.pfostenG.add(m)}
  // Lichtschein: Fleck am Boden und Schein um die Lampe (nur abends)
  const gt=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,214,150,1)');g.addColorStop(.35,'rgba(255,190,110,.42)');g.addColorStop(1,'rgba(255,170,90,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
  B.scheinM=new THREE.MeshBasicMaterial({map:gt,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0,fog:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});const sg=new THREE.PlaneGeometry(1,1,6,6);sg.rotateX(-Math.PI/2);
  const gp=[],gu=[],gi=[];for(const [x,z] of glow){const o=gp.length/3,P=sg.attributes.position,U=sg.attributes.uv;for(let i=0;i<P.count;i++){const X=x+P.getX(i)*15,Z=z+P.getZ(i)*15;gp.push(X,heightAt(X,Z)+.05,Z);gu.push(U.getX(i),U.getY(i))}for(let i=0;i<sg.index.count;i++)gi.push(o+sg.index.getX(i))}
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(gp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(gu,2));g.setIndex(gi);B.schein=new THREE.Mesh(g,B.scheinM);B.schein.renderOrder=2;grp.add(B.schein)}
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(glow.flatMap(([x,z],i)=>[x,la[i][1]+5.9,z]),3));B.punkteM=new THREE.PointsMaterial({map:gt,size:2.6,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0,fog:false});B.punkte=new THREE.Points(g,B.punkteM);grp.add(B.punkte)}
  JLp(G);JLp(F)}
function JLp(){for(const k of ['putz','ziegel','matt','holz','schindel','lack'])if(typeof JL!=='undefined')JL.patch(M.MAT[k],'s')}
// Grenzpfähle: an jeder Grenze zwischen eigenem und fremdem Land, je Kauf neu gesetzt
function grenzen(){if(B.grenzG){grp.remove(B.grenzG);B.grenzG.traverse(o=>{if(o.isInstancedMesh&&o.dispose)o.dispose()})}const G=B.grenzG=new THREE.Group(),L=[],S=[];
  for(const f of R0.FL){if(!R0.besitz.has(f.id))continue;const k=[[f.x0,f.z0,f.x1,f.z0,0,-1],[f.x1,f.z0,f.x1,f.z1,1,0],[f.x0,f.z1,f.x1,f.z1,0,1],[f.x0,f.z0,f.x0,f.z1,-1,0]];
    for(const [x0,z0,x1,z1,nx,nz] of k){const n=20,D=400/n;for(let i=0;i<=n;i++){let x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n;const mx=Math.max(f.x0+2,Math.min(f.x1-2,x)),mz=Math.max(f.z0+2,Math.min(f.z1-2,z));if(R0.eigen(mx+nx*5,mz+nz*5))continue;x-=nx*.6;z-=nz*.6;if([10,11,12].includes(R0.belag(x,z))){x+=nz?3.4:0;z+=nx?3.4:0}if(B.hausAn(x,z,1)||R0.lotAn(x,z,0))continue;L.push([x,heightAt(x,z)-.08,z,Math.atan2(-nx,-nz)])}}}
  B.pfahlListe=L;if(!B.pfahlGeo){B.pfahlGeo=M.grenzpfahl();const s=M.grenzschild();B.pfahlSchild=s}
  for(const m of instanzen(B.pfahlGeo,L))G.add(m);for(const m of instanzen({s:B.pfahlSchild.geo},L.filter((q,i)=>i%2===0),{mat:{s:B.pfahlSchild.mat}}))G.add(m);grp.add(G)}
B.grenzen=grenzen;
function tafelBauen(){const L=ISLE.lodge,t=B.tafel=M.reviertafel(),x=L.x-11.5,z=L.z+7;t.position.set(x,heightAt(x,z)-.05,z);t.rotation.y=.55;grp.add(t);B.tafelPos={x,z}}
// ---------- Licht am Abend ----------
let lichtT=0;
function licht(){const d=typeof dayT==='number'?dayT:0,a=smooth(-.05,.45,d);M.MAT.licht.emissiveIntensity=a*1.15;B.scheinM.opacity=a*.5;B.punkteM.opacity=a*.85;B.schein.visible=B.punkte.visible=a>.02;
  const fc=scene.fog.color;for(const k of B.ketten)k.material.color.copy(fc).multiplyScalar(k.userData.mi).lerp(TMPC.setRGB(fc.g*.62,fc.g*.78,fc.b*.85),.35)}
const TMPC=new THREE.Color();
// ---------- Kacheln verwalten ----------
let ktX=1e9,ktZ=1e9;
function kacheln(x,z){ktX=x;ktZ=z;const ci=Math.floor((x-WE.x0)/K),cj=Math.floor((z-WE.z0)/K),dd=T=>Math.hypot(Math.max(Math.abs(T.x-B.px)-50,0),Math.max(Math.abs(T.z-B.pz)-50,0));B.px=x;B.pz=z;const r=9;
  for(let i=ci-r;i<=ci+r;i++)for(let j=cj-r;j<=cj+r;j++){const T=TK(i,j),d=dd(T),inn=i>=0&&j>=0&&i<WE.n&&j<WE.n;
    if(inn&&d<RW.fein[0]&&!T.fein&&!T.qf){T.qf=1;auftrag('f'+T.k,()=>dd(T),function*(){if(dd(T)<RW.fein[1])yield* feinGen(i,j,T);T.qf=0})}
    if(d<RW.baum[0]&&!T.baum&&!T.qb){T.qb=1;auftrag('b'+T.k,()=>dd(T)+(d>200?120:20),function*(){if(dd(T)<RW.baum[1])yield* baumGen(T);T.qb=0})}
    if(inn&&d<RW.boden[0]&&!T.boden&&!T.qg){T.qg=1;auftrag('g'+T.k,()=>dd(T)*1.2+5,function*(){if(dd(T)<RW.boden[1])yield* bodenGen(T);T.qg=0})}}
  let idx=false;for(const [k,T] of kach){const d=dd(T);if(T.fein&&d>RW.fein[1]){grp.remove(T.fein);T.fein.geometry.index=null;T.fein.geometry.dispose();T.fein=null;T.feinG=null;idx=true}if(T.baum&&d>RW.baum[1])baumWeg(T);if(T.boden&&d>RW.boden[1])T.boden=null;if(!T.fein&&!T.baum&&!T.boden&&!T.qf&&!T.qb&&!T.qg&&d>RW.baum[1])kach.delete(k)}if(idx)grobIndex()}
// ---------- Aufbau ----------
// Stämme und Büsche des Reviers merken: der Schießstand ersetzt treeGrid durch seine eigenen Bäume
function aufbau(){if(B.fertig){treeGrid=B.tg;bushGrid=B.bg;return}const t0=now();treeGrid=B.tg=new Map();bushGrid=B.bg=new Map();
  hausMasse();bodenMat=bodenMaterial();if(typeof JL!=='undefined')JL.patch(bodenMat,'g',{dirt:true});grobBauen();ringBauen();typenAnlegen();festBauen();atlasBauen();AT.namen.forEach((n,i)=>baumBacken(i));
  {const g=cardGeo,uv=new THREE.InstancedBufferAttribute(new Float32Array(9000*2),2);uv.setUsage(THREE.DynamicDrawUsage);g.setAttribute('zelle',uv);FRU.uv=uv;FRU.cap=9000;FRU.karte=new THREE.InstancedMesh(g,AT.mat,9000);FRU.karte.instanceMatrix.setUsage(THREE.DynamicDrawUsage);FRU.karte.count=0;FRU.karte.frustumCulled=false;grp.add(FRU.karte)}
  ortBauen();tafelBauen();grenzen();for(const _ of feldGen(typeof JL!=='undefined'?JL.monat:9));FRU.soll=FRU.mo;B.fertig=true;B.stat.aufbauMs=Math.round(now()-t0);
  if(typeof JL!=='undefined')JL.onMonat(()=>{// je Auftrag nur einer in der Schlange, der Monat wird erst beim Ausführen gelesen (ein Jahr schlafen = 12 Wechsel auf einmal)
    if(JL.monat===FRU.soll)return;FRU.soll=JL.monat;const da=k=>Q.some(q=>q.key===k);if(!da('feld'))auftrag('feld',()=>-1,()=>feldGen(JL.monat));for(let i=0;i<AT.namen.length;i++)if(!da('bild'+i))auftrag('bild'+i,()=>1,function*(){baumBacken(i);yield})})}
// Einmal alles Nötige zur Grafikkarte schicken, solange das Ladebild steht (sonst ruckelt der erste Blick auf den Ort)
function aufwaermen(){try{const v=[];grp.traverse(o=>{if(o.isMesh||o.isPoints){v.push([o,o.visible,o.frustumCulled,o.isInstancedMesh?o.count:null]);o.visible=true;o.frustumCulled=false;if(o.isInstancedMesh&&!o.count)o.count=1}});const g=[B.ortG,B.ortF,B.pfostenG].map(q=>[q,q.visible]);for(const [q] of g)q.visible=true;
    const rt=new THREE.WebGLRenderTarget(16,16),old=renderer.getRenderTarget();renderer.setRenderTarget(rt);_thRender(scene,cam);renderer.setRenderTarget(old);rt.dispose();for(const [o,s,f,c] of v){o.visible=s;o.frustumCulled=f;if(c!=null)o.count=c}for(const [q,s] of g)q.visible=s}catch(e){console.warn('Revier aufwärmen',e&&e.message)}}
{const _d=disposeWorld;disposeWorld=function(){if(grp.parent)grp.parent.remove(grp);return _d.apply(this,arguments)}}
buildIsland=function(){R0.raster();heightAt=R0.hoeheAn;TG=null;const echt=typeof isfKitReady==='function'&&isfKitReady()&&FOREST.ready;
  if(typeof ISF!=='undefined'){ISF.on=false;ISF.types.length=0}grassMesh=null;water=null;mapImg=null;
  if(!echt){// Modelle noch nicht geladen: schlichter Boden, das Ladebild steht noch davor
    treeGrid=new Map();bushGrid=new Map();ground=new THREE.Mesh(new THREE.PlaneGeometry(1800,1800),new THREE.MeshLambertMaterial({color:0x667f34}));ground.rotation.x=-Math.PI/2;world.add(ground);isleAfterBuild();return}
  aufbau();world.add(grp);ground=grob.mesh;isleAfterBuild();B.sofort=true;L0.x=1e9};
// ---------- Takt ----------
const steht=()=>PL.onFoot===false&&PL.x!=null&&cam.position.z<4000?cam.position:cam.position;
function takt(){const an=B.fertig&&grp.parent&&isIsle();if(!an)return;const drin=typeof LODGE!=='undefined'&&LODGE.in;grp.visible=!drin;const p=drin?{x:lodgeDoorWorld().x,z:lodgeDoorWorld().z}:cam.position,t0=now();
  if(!B.warm&&started){B.warm=true}
  if(Math.abs(p.x)>3000||Math.abs(p.z)>3000)return;
  const sprung=Math.hypot(p.x-(B.lx==null?1e9:B.lx),p.z-(B.lz==null?1e9:B.lz))>70;B.lx=p.x;B.lz=p.z;
  if(sprung||B.sofort){// Ankunft (Start, Reisen, Aufwachen): Nähe sofort fertig bauen, dahinter läuft es verteilt
    B.sofort=false;kacheln(p.x,p.z);const dd=q=>q.prio(),halt=now()+6000;while((lauf||Q.some(q=>dd(q)<(B.erst?170:900)))&&now()<halt)arbeiten(50);if(!B.erst){B.erst=true;sortieren();aufwaermen()}sortieren();B.stat.ankunftMs=Math.round(now()-t0);return}
  if(Math.hypot(p.x-ktX,p.z-ktZ)>12)kacheln(p.x,p.z);
  if(Q.length||lauf)arbeiten(B.BUDGET);
  if(!drin){const mv=Math.hypot(p.x-L0.x,p.z-L0.z),dy=Math.abs(Math.atan2(Math.sin(yaw-L0.yaw),Math.cos(yaw-L0.yaw))),fahr=typeof FZ!=='undefined'&&!!FZ.driving,jetzt=now();
    if(mv>(fahr?6:3.5)||dy>.1||Math.abs(cam.fov-L0.fov)>.5||(B.neu&&jetzt-L0.t>450)||jetzt-L0.t>2500)sortieren()}
  if((lichtT-=1)<0){lichtT=12;licht();const d=Math.hypot(Math.max(R0.ORT.x0-p.x,0,p.x-R0.ORT.x1),Math.abs(p.z-R0.strZ(p.x))),zoom=cam.fov<35,nah=d<(zoom?520:230);B.ortG.visible=nah;B.ortF.visible=!nah;B.pfostenG.visible=d<420}
  const dt=now()-t0;if(B.MESS)B.MESS.push(dt);B.stat.max=Math.max(B.stat.max||0,dt)}
(function schleife(){try{takt()}catch(e){if(!B.fehler){B.fehler=e;console.error('Revier-Welt',e)}}requestAnimationFrame(schleife)})();
// Mais gibt Deckung: für Wild und Sicht zählt hoher Mais wie lichter Wald
{const _f=forestD;forestD=function(x,z){return B.maisHoch()&&R0.belag(x,z)===1?.62:_f(x,z)}}
Object.assign(B,{grp,kach,Q,TYP,TL,AT,FRU,RW,sortieren,arbeiten,kacheln,aufwaermen,feldGen,licht});return B;
})();
