'use strict';
// ===================== Revier 4/6: Welt – Kacheln laden und freigeben, Boden, Pflanzen, Felder, Ort, Ferne =====================
// Nur im Revier (?revier=1). Ersetzt buildIsland (die Insel wird dann nicht gebaut).
// Kacheln (100 × 100 m) in drei Stufen um den Spieler: Boden fein (4-m-Raster) bis 260 m · Bäume/Büsche bis 760 m (ab 150 m als flaches Bild)
// · Gras, Blumen, Steine bis 130 m. Arbeit läuft als Aufträge (Generatoren) mit fester Zeit je Bild (REVIER.WELTB.BUDGET), nächste Kachel zuerst.
// Bäume, Büsche, Gras, Blumen, Steine: dieselben Modelle wie auf der Insel (PLANT, GRAS2, FOREST.props).
REVIER.WELTB=(()=>{
const R0=REVIER,BC=R0.BC,FR=R0.FRUCHT,K=R0.K,Z4=R0.ZELLE,WE=R0.WELT,M=R0.M,B={BUDGET:2.4,MESS:null,stat:{},fertig:false};
const grp=new THREE.Group();grp.name='revierWelt';
const now=()=>performance.now();
// Reichweiten (m): laden / freigeben
const RW={fein:[270,340],baum:[760,850],boden:[130,205]},NAH=150,NAHZ=330;
// ---------- Aufträge ----------
const Q=[];let lauf=null;
function auftrag(key,prio,gen){Q.push({key,prio,gen})}
function arbeiten(ms){const t0=now();let n=0;while(true){if(!lauf){if(!Q.length)break;let b=0;for(let i=1;i<Q.length;i++)if(Q[i].prio()<Q[b].prio())b=i;lauf=Q.splice(b,1)[0];lauf.it=lauf.gen()}
  const r=lauf.it.next();n++;if(r.done)lauf=null;if(now()-t0>=ms)break}return n}
// ---------- Boden ----------
const farb=(()=>{const g1=new THREE.Color(0x667f34),g2=new THREE.Color(0x8b9a4a),fo=new THREE.Color(0x4a5427),m1=new THREE.Color(0x505229),m2=new THREE.Color(0x3e4c22),m3=new THREE.Color(0x271f15),c=new THREE.Color(),q=new THREE.Color();
  return (x,z,C,o,mo)=>{const f=R0.waldAn(x,z);c.copy(g1).lerp(g2,fbm(x/45,z/45,3));if(mo>0){q.copy(m1).lerp(m2,smooth(.35,.65,fbm(x/11,z/11,2))).lerp(m3,smooth(.56,.7,fbm(x/17+7,z/17-3,2))*.8);c.lerp(q,mo)}c.lerp(fo,smooth(.5,.62,f)*.8);c.multiplyScalar(.92+.16*hsh(Math.round(x/3),Math.round(z/3),2));C[o]=c.r;C[o+1]=c.g;C[o+2]=c.b;return f}})();
function bodenWerte(x,z,i,A){A.uv[i*2]=x/2.6;A.uv[i*2+1]=z/2.6;const moor=R0.imMoor(x,z)?smooth(0,14,R0.grenzAbst(x,z)):0,f=farb(x,z,A.col,i*3,moor),n2=fbm2(x*.22+40,z*.22),n3=fbm2(x*.5+9,z*.5+21);let d=smooth(.58,.72,n3*.6+n2*.4)*.6;d=Math.max(d,smooth(.53,.66,f)*(.55+.4*smooth(.35,.7,n2)));
  if(R0.flaecheNr(x,z)===5&&f<.5)d*=.5;d*=1-.7*moor;if(moor>0){const q=R0.SCHILF.dicht(x,z)*.62;for(let e=0;e<3;e++)A.col[i*3+e]+=([.36,.33,.17][e]-A.col[i*3+e])*q}const h=Math.hypot(x-ISLE.lodge.x+3,z-ISLE.lodge.z-7);if(h<17)d=Math.max(d,(1-smooth(9,17,h))*.75);A.dirt[i]=Math.min(1,d);
  const nf=f<.52?R0.nachbarFeld(x,z):null;if(nf){A.nf[i*4]=nf[0];A.nf[i*4+1]=nf[1];A.nf[i*4+2]=nf[2];A.nf[i*4+3]=.9*(1-smooth(.4,.52,f))}}
// Farbe der Wiese an einer Stelle, Rückgabe = Anteil offener Boden (für die Halme in revier_ferne.js)
const bfA={uv:[0,0],col:[0,0,0],dirt:[0],nf:[0,0,0,0]};B.bodenFarbe=(x,z,c)=>{bfA.nf[3]=0;bodenWerte(x,z,0,bfA);c[0]=bfA.col[0];c[1]=bfA.col[1];c[2]=bfA.col[2];return bfA.dirt[0]};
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
// ---- Bodenbild (1 m je Bildpunkt, ganze Karte): R = weicher Feldrand, G = Abstand zur Wegmitte, B = Abstand zur Straßenmitte (je 1/20 m), A = platt gefahren.
// Zweites Bild: Feld-Nummer. Reihen, Fahrgassen, Fahrspuren, Pfützen rechnet das Grafikprogramm daraus – darum ist nichts eckig.
const NF=24,FU=[...Array(NF)].map(()=>new THREE.Vector4(1,0,0,0)),FT=[...Array(NF)].map(()=>new THREE.Vector4(1,1,1,0)),FD=[...Array(NF)].map(()=>new THREE.Vector4(0,.5,.6,.3)),FE=[...Array(NF)].map(()=>new THREE.Vector4(.75,0,0,0));
const MASKE={a:null,t:null,ti:null,id:null};
function belagBilder(){const w=R0.BE.w,n=w*w,A=MASKE.a=new Uint8Array(n*4),FS=R0.FS,DW=R0.DW,DS=R0.DS;for(let o=0,q=0;o<n;o++,q+=4){A[q]=FS[o];A[q+1]=DW[o];A[q+2]=DS[o]}
  const t=MASKE.t=new THREE.DataTexture(A,w,w,THREE.RGBAFormat);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
  // Feld-Nummern vier Meter weit nach außen wachsen lassen (für den weichen Rand)
  const id=MASKE.id=new Uint8Array(n);for(let o=0;o<n;o++){const b=R0.BE.a[o];if(b<BC.WIESE)id[o]=b}
  for(let k=0;k<4;k++){const neu=[];for(const f of R0.FELDER){const i0=Math.max(1,Math.floor(f.b.x0-R0.BE.x0)-8),i1=Math.min(w-2,Math.ceil(f.b.x1-R0.BE.x0)+8),j0=Math.max(1,Math.floor(f.b.z0-R0.BE.z0)-8),j1=Math.min(w-2,Math.ceil(f.b.z1-R0.BE.z0)+8);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const o=j*w+i;if(!id[o]&&(id[o-1]===f.nr||id[o+1]===f.nr||id[o-w]===f.nr||id[o+w]===f.nr))neu.push(o,f.nr)}}for(let q=0;q<neu.length;q+=2)id[neu[q]]=neu[q+1]}
  const ti=MASKE.ti=new THREE.DataTexture(id,w,w,THREE.LuminanceFormat);ti.magFilter=ti.minFilter=THREE.NearestFilter;ti.generateMipmaps=false;ti.unpackAlignment=1;ti.needsUpdate=true;
  for(const f of R0.FELDER)FU[f.nr].set(Math.cos(f.rw),Math.sin(f.rw),f.mx,f.mz);return MASKE}
// Kleinen Ausschnitt des Bodenbildes neu zur Grafikkarte schicken (Reifenspuren), sonst müsste das ganze Bild neu geladen werden
const teilV=new THREE.Vector2();
B.maskeTeil=function(i0,j0,i1,j1){const W0=R0.BE.w;i0=Math.max(0,i0);j0=Math.max(0,j0);i1=Math.min(W0-1,i1);j1=Math.min(W0-1,j1);const w=i1-i0+1,h=j1-j0+1;if(w<1||h<1||!MASKE.t)return;const d=new Uint8Array(w*h*4);for(let j=0;j<h;j++)d.set(MASKE.a.subarray(((j0+j)*W0+i0)*4,((j0+j)*W0+i0+w)*4),j*w*4);
  const t=new THREE.DataTexture(d,w,h,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;MASKE.t.generateMipmaps=false;try{renderer.copyTextureToTexture(teilV.set(i0,j0),t,MASKE.t)}catch(e){MASKE.t.needsUpdate=true}t.dispose()};
const BE0='vec2('+R0.BE.x0.toFixed(1)+','+R0.BE.z0.toFixed(1)+')',GA=R0.GASSE;
// Fahrgassen im Grafikprogramm: 1 = in der Spur
const GASSE_GL='float rvGasse(float v,float w){float q=mod(v+'+(GA.ab/2).toFixed(1)+','+GA.ab.toFixed(1)+')-'+(GA.ab/2).toFixed(1)+';return 1.-smoothstep('+GA.b.toFixed(2)+'-w,'+GA.b.toFixed(2)+'+w,abs(abs(q)-'+GA.sp.toFixed(2)+'));}\n';
// Straßenlaternen: kein aufgesetzter Schein, das warme Licht wird direkt im Boden (Straße, Gehweg, Wiese), an Häusern, Autos und Zäunen gerechnet.
// Alle Laternen stehen im Abstand von 26 m an der Straße, daher zählen je Bildpunkt nur die nächsten vier.
const LN=1+Math.floor((R0.ORT.x1+8-(R0.ORT.x0-6)-.001)/26),LX=R0.ORT.x0-6,LAMP={rvL:{value:Array.from({length:LN},()=>new THREE.Vector3(1e6,1e6,0))},rvLa:{value:0}};
const LAMP_AN=a=>{LAMP.rvLa.value=a<.02?0:a};
const LAMP_GL='uniform vec3 rvL['+LN+'];uniform float rvLa;\nvec3 rvLampe(vec2 p){if(rvLa<=0.||p.x<'+(LX-30).toFixed(1)+'||p.x>'+(LX+LN*26+4).toFixed(1)+')return vec3(0.);int i=int(floor((p.x-('+LX.toFixed(1)+'))/26.));float s=0.;for(int k=-1;k<3;k++){int q=i+k;if(q<0||q>='+LN+')continue;vec2 d=(p-rvL[q].xy)*vec2(.86,1.);float e=36./(36.+dot(d,d));s+=e*e*smoothstep(400.,150.,dot(d,d));}return vec3(1.,.74,.44)*(s*rvLa);}\n';
function lampenLicht(m){if(!m||m.userData.rvLampe)return m;m.userData.rvLampe=1;const ob=m.onBeforeCompile,ok=m.customProgramCacheKey;m.onBeforeCompile=function(sh,r){if(ob)ob.call(this,sh,r);Object.assign(sh.uniforms,LAMP);
    sh.vertexShader='varying vec3 vLp;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 lpw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nlpw=instanceMatrix*lpw;\n#endif\nvLp=(modelMatrix*lpw).xyz;');
    sh.fragmentShader='varying vec3 vLp;\n'+LAMP_GL+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(rvLa>0.)totalEmissiveRadiance+=diffuseColor.rgb*rvLampe(vLp.xz)*.75;')};
  m.customProgramCacheKey=function(){return (ok?ok.call(this):'')+'|lampe'};m.needsUpdate=true;return m}
function bodenMaterial(){const m=groundMaterial(),ob=m.onBeforeCompile;belagBilder();const U={rvM:{value:MASKE.t},rvI:{value:MASKE.ti},rvA:{value:M.T.acker},rvS:{value:M.T.stoppel},rvG:{value:M.T.saat},rvW:{value:M.T.weg},rvT:{value:M.T.asphalt},rvF:{value:FU},rvC:{value:FT},rvD:{value:FD},rvN:{value:FR.flT},rvS2:FR.U.uSp};
  m.onBeforeCompile=function(sh){ob.call(this,sh);Object.assign(sh.uniforms,U,LAMP,R0.FERNE.boden.U);
    sh.vertexShader='attribute vec4 nfeld;varying vec4 vNf;varying vec2 rvP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvNf=nfeld;rvP=position.xz;');
    sh.fragmentShader='varying vec4 vNf;varying vec2 rvP;uniform sampler2D rvM,rvI,rvA,rvS,rvG,rvW,rvT;uniform vec4 rvF[24];uniform vec4 rvC[24];uniform vec4 rvD[24];uniform sampler2D rvN;uniform vec2 rvS2;\n'+R0.FERNE.boden.kopf+GASSE_GL+LAMP_GL+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(rvLa>0.)totalEmissiveRadiance+=(diffuseColor.rgb*.95+.045)*rvLampe(rvP)*1.25;').replace('diffuseColor.rgb=mix(g,tx*vec3(1.02,1.,.97),vDirt);',R0.FERNE.boden.vor+`diffuseColor.rgb=mix(g,tx*vec3(1.02,1.,.97),vDirt);
      if(vNf.a>.01){float st=.9+.1*sin((rvP.x*.31+rvP.y*.95)*2.1);diffuseColor.rgb=mix(diffuseColor.rgb,vNf.rgb*(.62+.8*L)*st,smoothstep(.25,.6,vNf.a));}
      vec2 bu=(rvP-${BE0})/2048.;
      if(bu.x>0.&&bu.y>0.&&bu.x<1.&&bu.y<1.){vec4 bm=texture2D(rvM,bu);float gr=dot(tB,vec3(.3,.59,.11)),rau=(L-.32),r2=(gr-.32);
        float fk=smoothstep(.45,.6,bm.r+(rau*.3+r2*.25)*step(.05,bm.r));
        if(fk>.001){int id=int(texture2D(rvI,bu).r*255.+.5);vec4 F=rvF[id],Ft=rvC[id];vec2 q=rvP-F.zw;float v=q.y*F.x-q.x*F.y;vec2 fu=vec2(q.x*F.x+q.y*F.y,v)/3.;
          vec3 fa=Ft.w<.5?texture2D(rvA,fu).rgb:Ft.w<1.5?texture2D(rvS,fu).rgb:texture2D(rvG,fu).rgb;fa*=Ft.rgb*(.78+.75*gr);
          if(Ft.w<.5||Ft.w>1.5){float g=rvGasse(v,.08+fwidth(v)*.7)*(1.-smoothstep(.25,.7,fwidth(v)));fa=mix(fa,texture2D(rvA,fu*1.3).rgb*(.62+.5*gr),g*.85);}
          if(Ft.w>.5&&Ft.w<1.5){float s=mod(v,3.6);fa*=.93+.1*smoothstep(1.6,2.,s)-.05*smoothstep(3.4,3.6,s);}
          float pl=smoothstep(.12,.6,bm.a+rau*.4*step(.02,bm.a));vec2 je=vec2(rau,r2)*.3+(fract(sin(vec2(dot(floor(rvP*45.),vec2(12.99,78.23)),dot(floor(rvP*45.),vec2(39.35,11.13))))*4375.85)-.5)*.34;float pn=texture2D(rvN,(rvP+je*.5)/64.).b;pl=mix(step(.5,pn),pl,smoothstep(25.,29.5,distance(rvP,rvS2)));
          vec3 pc=mix(rvD[id].yzw,vec3(.52,.44,.24),.35);fa=mix(fa,pc*(.45+.75*gr+.35*L),pl*.88);
          diffuseColor.rgb=mix(diffuseColor.rgb,fa,fk);}
        float wd=bm.g*12.75;if(wd<3.2){float na=texture2D(map,rvP*.037).g,b1=wd+rau*1.1+r2*.7;float wk=1.-smoothstep(1.3,1.95,b1);float sp=1.-smoothstep(.2,.62,abs(wd-.86+r2*.4));
          float mitte=mix(.28+.5*smoothstep(.3,.5,na),1.,max(sp,smoothstep(.75,.62,.8)));vec3 we=texture2D(rvW,rvP/2.3).rgb*(.7+.9*gr);
          float pf=smoothstep(.47,.6,na+rau*.12)*sp*smoothstep(.1,.5,wk);we=mix(we,vec3(.17,.17,.15)+vec3(.12,.15,.18)*gr,pf*.72);diffuseColor.rgb=mix(diffuseColor.rgb,we,wk*mitte*.94);}
        float sd=bm.b*12.75;if(sd<4.6){float ba=1.-smoothstep(3.5,4.2,sd+rau*1.5);diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(rvW,rvP/1.7).rgb*(.75+.7*gr),ba*.8);float ak=1.-smoothstep(3.02,3.14,sd+rau*.12);diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(rvT,rvP/3.1).rgb*(.85+.5*gr),ak);}}`)};
  m.customProgramCacheKey=()=>'revier-boden3';return m}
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
function ringBauen(){const n=62,x0=WE.x0-2000,z0=WE.z0-2000,w=n+1,A=arrs(w*w),ix=[];const inn=(x,z,m)=>x>WE.x0+m&&x<WE.x1-m&&z>WE.z0+m&&z<WE.z1-m;
  for(let q=0;q<w;q++)for(let p=0;p<w;p++){const k=q*w+p,x=x0+p*K,z=z0+q*K,a=R0.aussen(x,z);const H=(u,v)=>R0.hoehe(u,v)+smooth(520,1900,R0.aussen(u,v))*70*fbm(u/420+3,v/420-8,2);A.pos[k*3]=x;A.pos[k*3+1]=H(x,z)-(inn(x,z,-1)?0:0)-(inn(x,z,50)?7:0);A.pos[k*3+2]=z;A.nor[k*3+1]=1;bodenWerte(x,z,k,A)}
  for(let q=0;q<n;q++)for(let p=0;p<n;p++){const x=x0+(p+.5)*K,z=z0+(q+.5)*K;if(inn(x,z,K))continue;const a=q*w+p;ix.push(a,a+w,a+1,a+1,a+w,a+w+1)}
  const g=geoAus(A,new THREE.BufferAttribute(new Uint16Array(ix),1));ringM=new THREE.Mesh(g,bodenMat);ringM.frustumCulled=false;grp.add(ringM);
  B.ketten=[[1480,.80,95,3],[1800,.90,150,9]].map(([r,mi,h,s])=>{const N=260,p=[],ix=[];for(let i=0;i<=N;i++){const a=i/N*6.28318,c=Math.cos(a),d=Math.sin(a),y=25+h*(.25+.9*fbm(c*2.1+s,d*2.1-s,3))+4*fbm(c*60,d*60,2);p.push(c*r,-60,d*r,c*r,y,d*r);if(i<N){const q=i*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}}
    const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));gg.setIndex(ix);const m=new THREE.Mesh(gg,new THREE.MeshBasicMaterial({fog:false,side:THREE.DoubleSide,depthWrite:false}));m.renderOrder=-3;m.frustumCulled=false;m.userData.mi=mi;grp.add(m);return m})}
// ---------- Kacheln ----------
const kach=new Map(),TK=(i,j)=>{const k=i+','+j;let t=kach.get(k);if(!t){t={i,j,k,x:WE.x0+(i+.5)*K,z:WE.z0+(j+.5)*K};kach.set(k,t)}return t};
// ---------- Pflanzen-Typen ----------
const TYP={},TL=B.TL=[];
// Kleine Pflanzen: im letzten Viertel ihrer Reichweite kleiner werden (nur neue Darstellung, sonst steht die Grenze weit draußen)
function schwund(m,u){const c=m.clone(),ob=m.onBeforeCompile,ok=m.customProgramCacheKey;c.userData=Object.assign({},m.userData);c.onBeforeCompile=function(sh,r){if(ob)ob.call(this,sh,r);sh.uniforms.rvSw=u;sh.uniforms.rvSp=FR.U.uSp;sh.vertexShader='uniform float rvSw;uniform vec2 rvSp;\n'+sh.vertexShader.replace('#include <project_vertex>','#ifdef USE_INSTANCING\ntransformed*=1.-smoothstep(rvSw*.72,rvSw,distance(instanceMatrix[3].xz,rvSp));\n#endif\n#include <project_vertex>')};c.customProgramCacheKey=function(){return (ok?ok.call(m):'')+'|schw'};return c}
function typ(name,prims,maxD,cap,opt){if(!prims||!prims.length)return;opt=opt||{};const ims=prims.map(p=>{let mat=p.mat;if(typeof JL!=='undefined'){const r=JL.pflanzenMat&&!opt.gras&&!/^Birke/.test(name)?JL.pflanzenMat(name,mat):null;if(r){mat=r.m;if(!mat.userData.jl)JL.patch(mat,r.k,{art:r.art})}}
    const im=new THREE.InstancedMesh(p.geo,mat,cap);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.count=0;im.frustumCulled=false;im.castShadow=false;im.receiveShadow=true;im.matrixAutoUpdate=false;grp.add(im);return im});
  if(/^(Bush|Hedge|Busch|Flowers|Clover|gras2_)/.test(name)){const kind=/^(Flow|Clov|gras2)/.test(name)?'r':'b';for(const im of ims){const c=hell(im.material,/^gras2/.test(name)?.8:.6);if(typeof JL!=='undefined'&&(im.material.userData.jl||kind==='r')&&!c.userData.jl)JL.patch(c,kind,{art:name.replace(/-\d+$/,'').replace('gras2_','gras2:')});im.material=c}}
  let sw=null;if(/^(Flowers|Clover|gras2_)/.test(name)||opt.gras){sw={value:1e6};for(const im of ims)im.material=schwund(im.material,sw)}
  const t={name,ims,cap,max2:maxD*maxD,maxD,baum:!!opt.baum,dy:opt.dy==null?-.05:opt.dy,tilt:opt.tilt||0,sy:opt.sy||[.92,1.08],stufe:opt.stufe||'boden',sw,g2:/^gras2_/.test(name),busch:/^(Bush|Hedge)/.test(name),ersetzt:/^gras2_(wiese_gross|trocken)$/.test(name),n:0,bild:-1,tr:prims.reduce((a,p)=>a+(p.geo.index?p.geo.index.count:p.geo.attributes.position.count)/3,0)};TYP[name]=t;TL.push(t);return t}
// Eigene Wildpflanzen (revier_frucht.js): Mohn, Distel … · Farbe je Monat über JL (im Winter braun)
// Hütte, Einrichtung und Kanzeln (über 50 Zeichenaufrufe) ab 420 m weglassen: dazwischen steht Wald oder Dunst
function fernBauten(c){const g=B.insel=B.insel&&B.insel.parent?B.insel:scene.getObjectByName('treelineInsel');if(!g)return;for(const k of g.children){
  // Innenräume (Hütte, Schlachthaus) liegen technisch weit draußen: sie schaltet nur das Betreten und Verlassen, nie die Entfernung
  if(k===LODGE.int||typeof WK!=='undefined'&&k===WK.int||Math.abs(k.position.x)>3000||Math.abs(k.position.z)>3000){if(k.userData.rvFern){k.userData.rvFern=0;k.visible=LODGE.in}continue}
  const w=Math.hypot(k.position.x-c.x,k.position.z-c.z)>420;if(w&&k.visible&&!k.userData.rvFern&&Math.abs(k.position.x)+Math.abs(k.position.z)>1){k.visible=false;k.userData.rvFern=1}else if(!w&&k.userData.rvFern){k.visible=true;k.userData.rvFern=0}}}
const WPF={halm0_:[80,2600,[.8,1.2]],halm1_:[85,1700,[.75,1.2]],halm2_:[90,900,[.75,1.2]],mohn:[60,260,[.9,1.15]],hahnenfuss:[34,420,[.85,1.15]],loewe:[30,420,[.85,1.15]],distel:[75,200,[.8,1.15]],brennnessel:[70,260,[.8,1.2]],schafgarbe:[55,260,[.85,1.2]],wollgras:[70,900,[.8,1.2]],binse:[75,800,[.8,1.25]]};
function wildpflanzen(){const P=FR.pflanzenBauen(),mat=FR.pflanzenMat();if(typeof JL!=='undefined')JL.patch(mat,'r',{art:'gras2:trocken_hoch'});B.wpfMat=mat;for(const n in P)P[n].forEach((g,v)=>{const [d,cap,sy]=WPF[n];typ(n+v,[{geo:g,mat}],d,cap,{dy:-.03,sy,gras:1,stufe:'boden'})})}
const wp=(n,rnd)=>n+Math.floor(rnd()*2);
// Büsche und Blumen des Reviers: dieselben Modelle, aber weicher beleuchtet (sonst werden sie gegen die Sonne schwarz). Bäume bleiben unverändert.
const HELL=new Map();function hell(m,st){let c=HELL.get(m);if(c)return c;c=m.clone();c.onBeforeCompile=function(sh){sh.vertexShader=sh.vertexShader.replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\ntransformedNormal=normalize(mix(normalize(transformedNormal),normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),'+st.toFixed(2)+'));');sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n#ifndef FLAT_SHADED\nnormal=normalize(vNormal);\n#endif').split(': vLightBack').join(': vLightFront').split(': vIndirectBack').join(': vIndirectFront')};c.customProgramCacheKey=()=>'revier-hell'+st;c.userData={};HELL.set(m,c);return c}
function birkenAnlegen(){const st=new THREE.MeshLambertMaterial({vertexColors:true,color:0xc8cabc}),la=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,color:0xc8cabc});la.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.split(': vLightBack').join(': vLightFront').split(': vIndirectBack').join(': vIndirectFront')};la.customProgramCacheKey=()=>'revier-birke';if(typeof JL!=='undefined'){JL.patch(la,'l',{art:'Tree-01'})}
  for(let v=0;v<2;v++){const b=FR.birke(v);typ('Birke-'+(v+1),[{geo:b.holz,mat:st},{geo:b.laub,mat:la}],110,260,{baum:1,stufe:'baum'})}}
const BUESCHE=['Bush-01','Bush-02','Bush-03','Bush-04','Bush-05'];let BAEUME=[];
function typenAnlegen(){BAEUME=Object.keys(PLANT).filter(n=>/^Tree-/.test(n));for(const n of BAEUME)typ(n,PLANT[n],NAH,700,{baum:1,stufe:'baum'});birkenAnlegen();
  FR.pflanzenBauen&&wildpflanzen();
  for(const n of ['Teebaum_M_LOD2','Teebaum_Y_LOD2'])typ(n,PLANT[n],90,60,{baum:1,stufe:'baum',nah:90});
  for(const n of BUESCHE.concat('Hedge-01'))typ(n,PLANT[n],200,900,{stufe:'baum'});typ('Busch',PLANT.Busch,200,60,{stufe:'baum'});
for(let i=1;i<=5;i++)typ('Clover-0'+i,PLANT['Clover-0'+i],50,260,{dy:-.02});
  if(typeof GRAS2!=='undefined'&&GRAS2.ready)GRAS2.types.forEach((T,k)=>T.name!=='loewenzahn'&&typ('gras2_'+T.name,T.prims,GRAS2.distOf(k),900,{dy:-.01,sy:[.85,1.15],gras:1}));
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
  const frei=(x,z)=>{const b=R0.belag(x,z);return R0.wegAbst(x,z)>3&&!R0.strasseAn(x,z,2.6)&&!R0.lotAn(x,z,1)&&!R0.platzAn(x,z,4)&&b!==BC.WASSER&&!(b>0&&b<BC.WIESE)};
  // Hecken: wechselnde Höhe und Breite, Lücken, einzelne Bäume (Überhälter)
  R0.HECKEN.forEach((h,hi)=>{let d=0,t=5;for(let i=1;i<h.l.length;i++){const a=h.l[i-1],b=h.l[i],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,r=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);for(;d<L;d+=1.05+rnd()*1.1){const br=vnoise(a[0]/19+hi,a[1]/19),x=a[0]+(b[0]-a[0])*d/L+(rnd()-.5)*(1+br*2.6),z=a[1]+(b[1]-a[1])*d/L+(rnd()-.5)*(1+br*2.6),ho=fbm(x/16+hi*3,z/16,2);
      if(!frei(x,z)||fbm(x/12-hi*5,z/12+4,2)<.36||rnd()<.08)continue;put(rnd()<.2?'Hedge-01':BUESCHE[Math.floor(rnd()*5)],x,z,.65+ho*1.9+rnd()*.5,rnd()<.2?r:null);if((t-=1.4)<0){t=8+rnd()*30;put(BAEUME[Math.floor(rnd()*BAEUME.length)],x,z,1.2+rnd()*1.4)}}d-=L}});
  // einzelne Bäume und Büsche an Wegen und auf Wiesen
  for(const w of R0.WEGE){if(w.zu||w.pfad)continue;let t=20;for(let i=4;i<w.l.length-4;i++){if((t-=4)>0)continue;t=26+rnd()*70;const a=w.l[i],b=w.l[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,s=(rnd()<.5?1:-1)*(3.6+rnd()*2),x=a[0]-(b[1]-a[1])/L*s,z=a[1]+(b[0]-a[0])/L*s;if(!frei(x,z)||R0.waldAn(x,z)>.5||Math.hypot(x-ISLE.lodge.x,z-ISLE.lodge.z)<45||R0.imMoor(x,z))continue;put(rnd()<.45?BUESCHE[Math.floor(rnd()*5)]:BAEUME[Math.floor(rnd()*BAEUME.length)],x,z,1.3+rnd()*1.3)}}
  // Gärten: Hecke hinten und seitlich, Obstbaum, Sträucher
  for(const l of R0.ORT.lots){const hin=l.sg>0?l.z1-1:l.z0+1;for(let x=l.x0+1;x<l.x1-1;x+=1.15)if(l.nr%2)put('Hedge-01',x,hin,1.05+rnd()*.15,0);
    for(let i=0;i<5;i++){const x=l.x0+3+rnd()*(l.x1-l.x0-6),z=l.hz+l.sg*(9+rnd()*9);put(BUESCHE[Math.floor(rnd()*5)],x,z,.9+rnd()*.6)}put(BAEUME[Math.floor(rnd()*BAEUME.length)],l.x0+5+rnd()*(l.x1-l.x0-10),l.hz+l.sg*(12+rnd()*5),1.05+rnd()*.4);
    for(let i=0;i<4;i++)put(BUESCHE[Math.floor(rnd()*5)],l.hx+(rnd()-.5)*12,l.hz-l.sg*6.2,.45+rnd()*.25)}}
// ---- Bäume und Büsche einer Kachel ----
// Plan (nur Plätze, ohne Modelle) – denselben Plan zeichnet auch die Karte (revier_karte.js)
function* baumPlan(T){const rnd=R0.kZufall(T.i,T.j,1),x0=WE.x0+T.i*K,z0=WE.z0+T.j*K,by={},gr=[],LB=[],innen=T.i>=0&&T.j>=0&&T.i<WE.n&&T.j<WE.n,st=innen?7.7:11;const add=(n,x,z,s,r)=>{(by[n]=by[n]||[]).push([x,z,s,r])};
  const birke=(x,z,s)=>{add('Birke-'+(1+Math.floor(rnd()*2)),x,z,s,rnd()*6.28);if(innen)gr.push([x,z,.13*s,s*2])};
  const baum=(x,z,sk)=>{const t=!sk&&rnd()<.02&&TYP.Teebaum_M_LOD2,n=t?(rnd()<.55?'Teebaum_M_LOD2':'Teebaum_Y_LOD2'):BAEUME[Math.floor(rnd()*BAEUME.length)],s=t?.95+rnd()*.35:(sk||2+rnd()*.9),r=rnd()*6.28;add(n,x,z,s,r);if(innen)gr.push([x,z,t?.18:.22*s,t?.6*s:s*.9])};
  const busch=(x,z)=>{const s=1.1+rnd();add(rnd()<.14?'Hedge-01':BUESCHE[Math.floor(rnd()*5)],x,z,s,rnd()*6.28);if(innen)gr.push([x,z,.75*s,-1])};
  for(let z=0;z<K;z+=st){for(let x=0;x<K;x+=st){const px=x0+x+rnd()*st*.95,pz=z0+z+rnd()*st*.95,a=rnd(),b=rnd(),c=rnd(),f=R0.waldAlt(px,pz);if(px>x0+K||pz>z0+K)continue;const bl=R0.belag(px,pz),nr=innen?R0.flaecheNr(px,pz):9;
      if(bl&&!(bl>=BC.WIESE&&bl<80)||R0.lotAn(px,pz,1.5)||R0.platzAn(px,pz,3)||Math.hypot(px-ISLE.lodge.x-4,pz-ISLE.lodge.z)<30||ISLE.kanz.some(k=>Math.hypot(px-k.x,pz-k.z)<6)||versperrt(px,pz)||R0.wegAbst(px,pz)<2.9||R0.strasseAn(px,pz,3.5))continue;
      const nb=(p,q)=>!R0.belag(p,q)&&!versperrt(p,q)&&R0.wegAbst(p,q)>2.6;
      if(nr===4){// Moor: Birken in Gruppen, sonst einzelne kleine Birken und Büsche
        if(f>.5){if(a<.62)R0.grenzAbst(px,pz)<18&&rnd()<.4?baum(px,pz,1.5+rnd()*.7):birke(px,pz,.85+rnd()*.7);if(b<.35)busch(px+(c-.5)*4,pz+(rnd()-.5)*4)}else if(a<.045)birke(px,pz,.3+rnd()*.55);else if(a<.075&&!R0.SCHILF.an(px,pz))busch(px,pz)}
      else if(nr===5&&f>.55){// hoher Altwald, dazwischen Dickungen
        if(f>.8){if(a<.55)baum(px,pz,.75+rnd()*.7);for(let q=0;q<2;q++)if(rnd()<.72){const bx=px+(rnd()-.5)*6,bz=pz+(rnd()-.5)*6;if(nb(bx,bz))busch(bx,bz)}}else{if(a<.7)baum(px,pz,2.5+rnd()*.95);if(b<.16){const bx=px+(c-.5)*5,bz=pz+(rnd()-.5)*5;if(nb(bx,bz))busch(bx,bz)}}}
      else if(f>.55){const rand=f<.64;if(a<(rand?.5:.86))baum(px,pz,rand?1.35+rnd()*1.1:0);if(b<(rand?.75:.42)){const bx=px+(c-.5)*5,bz=pz+(rnd()-.5)*5;if(nb(bx,bz))busch(bx,bz)}}
      else if(f>.43){if(a<.5)busch(px,pz);else if(a<.56)baum(px,pz,.8+rnd()*.7)}else if(a<.01&&!R0.feldAn(px,pz))rnd()<.4?busch(px,pz):baum(px,pz)}yield}
  for(const [n,x,z,s,r] of FEST.get(T.k)||[]){add(n,x,z,s,r);if(innen)gr.push(/^Tree/.test(n)?[x,z,.22*s,s*.9]:[x,z,.75*s,-1])}
  if(innen)lichten(x0,z0,by,gr);if(R0.SITZE.nahKachel(x0,z0,K))R0.SITZE.lichten(by,gr);return {by,gr,rnd,innen}}
// Lichtungen und Schneisen: Der Plan oben rechnet mit dem alten Wald, damit alle übrigen Bäume genau dort stehen bleiben, wo sie immer standen (auch neben gebauten Hochsitzen).
// Hier fallen nur die Bäume in den offenen Stellen weg, dafür kommen Büsche und Jungwuchs am Rand und einzelne alte Bäume auf die Lichtungen.
const SICHT=[92,-72,-46,-86];                                             // Kanzel Waldlichtung → Eichenlichtung bleibt frei
function lichten(x0,z0,by,gr){let nah=false;for(let z=0;z<=K&&!nah;z+=20)for(let x=0;x<=K;x+=20)if(R0.offen(x0+x,z0+z)<14){nah=true;break}if(!nah)return;
  const weg=new Set(),rd=R0.kZufall(Math.round(x0/K)+900,Math.round(z0/K),7);for(const n in by){const b=/^Bush|^Hedge|^Busch/.test(n);by[n]=by[n].filter(e=>{const v=R0.offen(e[0],e[1]),raus=v<(b?.5:3.2);if(raus)weg.add(e[0]+','+e[1]);return !raus})}
  for(let i=gr.length-1;i>=0;i--)if(weg.has(gr[i][0]+','+gr[i][1]))gr.splice(i,1);
  const neu=(n,x,z,s,m)=>{(by[n]=by[n]||[]).push([x,z,s,rd()*6.28]);gr.push(m?[x,z,.22*s,s*.9]:[x,z,.75*s,-1])};
  const[ax,az,bx,bz]=SICHT,L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,blick=(x,z)=>{const t=(x-ax)*ux+(z-az)*uz;return t>0&&t<L+34&&Math.abs((x-ax)*uz-(z-az)*ux)<17};
  for(let z=0;z<K;z+=3.4)for(let x=0;x<K;x+=3.4){const px=x0+x+rd()*3.4,pz=z0+z+rd()*3.4,p=rd(),q=rd(),v=R0.offen(px,pz);if(v>7||px>x0+K||pz>z0+K||R0.waldAlt(px,pz)<.5||R0.belag(px,pz)||R0.wegAbst(px,pz)<3.2||R0.platzAn(px,pz,3)||versperrt(px,pz)||ISLE.kanz.some(k=>Math.hypot(px-k.x,pz-k.z)<8)||R0.ALTBAU.some(o=>Math.hypot(px-o[0],pz-o[1])<5))continue;
    const tr=fbm(px/9+4,pz/9-6,2);
    if(v>-1.2){if(blick(px,pz))continue;if(p<(tr>.5?.62:.2)){if(q<.72)neu(q<.1?'Hedge-01':BUESCHE[Math.floor(rd()*5)],px,pz,.7+rd()*.9);else neu(BAEUME[Math.floor(rd()*BAEUME.length)],px,pz,.4+rd()*.65,1)}}           // ausgefranster Rand: Büsche und Jungwuchs
    else if(v<-9&&!blick(px,pz)){if(p<.02)neu(BAEUME[Math.floor(rd()*BAEUME.length)],px,pz,1.7+rd()*1.1,1);else if(p<.032)neu(BUESCHE[Math.floor(rd()*5)],px,pz,.6+rd()*.6)}}}          // einzelne Bäume auf der Lichtung
B.baumPlan=baumPlan;B.FEST=FEST;
function* baumGen(T){const {by,gr,rnd,innen}=yield* baumPlan(T);
  T.baum=yield* saetze(by,rnd);
  // Fernbilder: x, y, z, Größe, Bildnummer
  let nb=0;for(const s of T.baum)if(s.t.baum)nb+=s.n;const F=new Float32Array(nb*5);let o=0;for(const s of T.baum)if(s.t.baum)for(let i=0;i<s.n;i++){const q=i*16,A=s.A;F[o++]=A[q+12];F[o++]=A[q+13];F[o++]=A[q+14];F[o++]=A[q+5];F[o++]=s.t.bild}T.fern=F;T.busch=R0.FERNE.buesche(T);
  if(innen){T.gr=gr;for(const e of gr){const m=e[3]<0?B.bg:B.tg,k=Math.floor(e[0]/8)+','+Math.floor(e[1]/8);let c=m.get(k);if(!c)m.set(k,c=[]);c.push(e)}}B.neu=true}
function baumWeg(T){T.baum=null;T.fern=null;T.busch=null;if(T.gr){for(const e of T.gr){const m=e[3]<0?B.bg:B.tg,k=Math.floor(e[0]/8)+','+Math.floor(e[1]/8),c=m&&m.get(k);if(c){const i=c.indexOf(e);if(i>=0)c.splice(i,1);if(!c.length)m.delete(k)}}T.gr=null}}
// ---- Bodenbewuchs einer Kachel (Regeln wie auf der Insel, dazu Feldränder und Gärten) ----
function* bodenGen(T){const rnd=R0.kZufall(T.i,T.j,2),x0=WE.x0+T.i*K,z0=WE.z0+T.j*K,by={},add=(n,x,z,s)=>{
    // Gelbe Blumen: eigene Modelle mit echten Blütenblättern statt der flachen Bilder und der eckigen Kugeln
    if(n[0]==='F'&&n.startsWith('Flowers')){n='hahnenfuss'+(n==='Flowers-01'?0:1)}else if(n==='gras2_loewenzahn'){n='loewe'+((x*7|0)&1);s=.7+s*.2}
    if(TYP[n])(by[n]=by[n]||[]).push([x,z,s,rnd()*6.28])},ri=(a,b)=>a+Math.floor(rnd()*(b-a+1)),r=(a,b)=>a+rnd()*(b-a);
  const fuss=(x,z)=>lodgeFootW(x,z,1)||B.stellAn(x,z)||ISLE.kanz.some(k=>Math.hypot(x-k.x,z-k.z)<3)||B.hausAn(x,z);const licht=(x,z)=>ISLE.kanz.some(k=>isleClEll(k.cl,x,z)<1.02);
  const g2=nur=>{const L=GRAS2.types;let su=0;for(const t of L)if(!nur||nur.includes(t.name))su+=t.w;let q=rnd()*su;for(const t of L)if(!nur||nur.includes(t.name)){if((q-=t.w)<=0)return t}return L[0]};
  const G2=typeof GRAS2!=='undefined'&&GRAS2.ready,kGr=(t,s)=>{const m=GRAS2.scaleOf;return t.h?(MASS[t.name]||[1,1.5])[0]*s+((MASS[t.name]||[1,1.5])[1]-(MASS[t.name]||[1,1.5])[0])*rnd()*s:s};
  for(let z=0;z<K;z+=2.2){for(let x=0;x<K;x+=2.2){const px=x0+x+rnd()*2.2,pz=z0+z+rnd()*2.2,p=rnd(),b=R0.belag(px,pz);if(b>0&&b<BC.WIESE||b===BC.STR||b===BC.WASSER||R0.wegAbst(px,pz)<1.5||fuss(px,pz))continue;const f=R0.waldAn(px,pz),wr=R0.wegAbst(px,pz)<3.4;
      if(b===BC.GARTEN){if(p<.3)add(wp('halm0_',rnd),px,pz,r(.35,.55))}else if(R0.imMoor(px,pz)){if(p<.4&&!R0.SCHILF.an(px,pz))add(wp(rnd()<.6?'halm1_':'halm2_',rnd),px,pz,r(.8,1.3))}else if(b===BC.PLATZ){if(p<.5)add(wp('halm0_',rnd),px,pz,r(.7,1.1))}else if(b===BC.RAND||b===BC.HECKE||b===BC.GRABEN||wr){if(p<.85)add(wp(rnd()<.45?'halm2_':'halm1_',rnd),px,pz,r(.9,1.35))}
      else if(licht(px,pz)){if(p<.4)add(wp('halm0_',rnd),px,pz,r(.6,.95))}else if(f<.55){if(p<.7)add(wp(rnd()<.62?'halm0_':rnd()<.7?'halm1_':'halm2_',rnd),px,pz,r(.85,1.3))}else if(f<.62&&p<.45)add(wp('halm1_',rnd),px,pz,r(.8,1.2));else if(p<.12)add(wp('halm0_',rnd),px,pz,r(.7,1.1))}yield}
  for(let z=0;z<K;z+=5.5){for(let x=0;x<K;x+=5.5){const px=x0+x+rnd()*5.5,pz=z0+z+rnd()*5.5,b=R0.belag(px,pz);if(b>0&&b<BC.WIESE||b===BC.GARTEN||b===BC.STR||b===BC.WASSER||R0.wegAbst(px,pz)<1.9||fuss(px,pz))continue;const f=R0.waldAn(px,pz),rand=b===BC.RAND||R0.wegAbst(px,pz)<4;if(R0.imMoor(px,pz))continue;
      if(f<.55&&rnd()<(rand?.6:.2))add(['Flowers-01','Flowers-03'][ri(0,1)],px,pz,r(.7,1.1));if(f<.6&&rnd()<.15)add('Clover-0'+ri(1,3),px,pz,r(.8,1.3))}yield}
  if(G2)for(let z=0;z<K;z+=1.5){for(let x=0;x<K;x+=1.5){const px=x0+x+rnd()*1.5,pz=z0+z+rnd()*1.5,p=rnd(),b=R0.belag(px,pz);if(b>0&&b<BC.WIESE||b===BC.STR||b===BC.WASSER||fuss(px,pz))continue;const wa=R0.wegAbst(px,pz);if(wa<1.35&&!(wa<.42&&p<.5)||R0.SCHILF.an(px,pz))continue;if(wa<.42){add('gras2_gras_klein',px,pz,kGr(g2(['gras_klein']),.6));continue}const f=R0.waldAn(px,pz),cl=licht(px,pz)||b===BC.PLATZ;
      if(b===BC.GARTEN){if(p<.4){const t=g2(['gras_klein','gras_duo','loewenzahn']);add('gras2_'+t.name,px,pz,kGr(t,.55))}continue}
      if(p>(b===BC.RAND||b===BC.HECKE||b===BC.GRABEN||wa<3.2?.95:cl?.55:f<.55?.75:f<.62?.4:.05))continue;const t=b===BC.RAND||b===BC.HECKE||b===BC.GRABEN||wa<3.2?g2(['wiese_gross','trocken_hoch','buschel','kraut','margeriten','klee_rot','gras']):cl?g2(['gras_klein','gras_duo','klee','loewenzahn','gras']):f<.55?g2():g2(['wiese_gross','trocken','trocken_hoch','buschel','kraut']);
      add('gras2_'+t.name,px,pz,kGr(t,b===BC.RAND?1.15:cl?.8:1))}yield}
  // Kräuter an Weg, Feldrand, Hecke, Graben (in Trupps): Mohn am Weizen, Disteln, Brennnesseln, Schafgarbe · Moor: Wollgras, Binsen (Schilf: revier_schilf.js)
  for(let z=0;z<K;z+=2.6){for(let x=0;x<K;x+=2.6){const px=x0+x+rnd()*2.6,pz=z0+z+rnd()*2.6,b=R0.belag(px,pz),p=rnd(),wa=R0.wegAbst(px,pz);if(b>0&&b<BC.WIESE||b===BC.STR||b===BC.GARTEN||b===BC.WASSER||b===BC.PLATZ||wa<2||fuss(px,pz)||licht(px,pz))continue;const tr=fbm(px/7+3,pz/7-9,2);
      if(R0.imMoor(px,pz)){if(R0.SCHILF.an(px,pz))continue;const we=fbm(px/14-5,pz/14+8,2);if(we<.44){if(p<.75)add(wp('wollgras',rnd),px,pz,r(.8,1.25))}else if(p<.42)add(wp('binse',rnd),px,pz,r(.7,1.15));continue}
      const rand=b===BC.RAND,am=rand||b===BC.HECKE||b===BC.GRABEN||wa<4.4;if(!am)continue;if(rand){let wz=false;for(const [u,v] of [[3,0],[-3,0],[0,3],[0,-3]]){const F=R0.ackerAn(px+u,pz+v);if(F&&F.art==='weizen')wz=true}if(wz){if(p<.62*smooth(.4,.55,tr))add(wp('mohn',rnd),px,pz,r(.8,1.2));continue}}
      if(tr>.57){if(p<.6)add(wp('brennnessel',rnd),px,pz,r(.7,1.15))}else if(tr<.4){if(p<.3)add(wp('distel',rnd),px,pz,r(.7,1.1))}else if(p<.24)add(wp('schafgarbe',rnd),px,pz,r(.8,1.2))}yield}
  for(let i=0;i<26;i++){const px=x0+rnd()*K,pz=z0+rnd()*K,v=rnd(),q=rnd();if(R0.belag(px,pz)||fuss(px,pz)||versperrt(px,pz))continue;const f=R0.waldAn(px,pz);if(f>.55){if(q<(f>.64?.55:.3)){const k=v<.17?'stump1':v<.34?'stump2':v<.52?'rock':v<.6?'stones':v<.8?'branch1':'branch2';add(k,px,pz,k==='rock'?r(.7,1.6):k==='stones'?r(.5,.8):r(.7,1.3))}}else if(q<.02)add('rock',px,pz,r(.3,.8))}
  for(let i=0;i<130;i++){const px=x0+rnd()*K,pz=z0+rnd()*K,b=R0.belag(px,pz),ho=Math.hypot(px-ISLE.lodge.x-2,pz-ISLE.lodge.z-6)<20;if(b===BC.WASSER||!(ho||b===BC.WEG||licht(px,pz)&&rnd()<.4)||lodgeFootW(px,pz,0))continue;for(let j=0,m=ri(1,5);j<m;j++)add('kiesel',px+r(-.6,.6),pz+r(-.6,.6),r(.04,.15))}
  if(R0.SITZE.nahKachel(x0,z0,K))for(const n in by)by[n]=by[n].filter(e=>!R0.SITZE.amFuss(e[0],e[1]));   // unter den festen Hochsitzen frei, ohne die Zufallsfolge zu ändern
  T.boden=yield* saetze(by,rnd);B.neu=true}
const MASS={wiese_gross:[2,2.9],buschel:[2.2,3.2],gras:[2.4,3.4],gras_klein:[3.2,4.6],gras_duo:[2.4,3.4],trocken:[1.5,2.1],trocken_hoch:[.9,1.3],klee:[1.6,2.3],klee_rot:[1.4,2],margeriten:[1.6,2.2],loewenzahn:[1.3,1.8],kraut:[1.6,2.3]};
// ---------- Fernbilder: jeder Baum einmal in ein Bild gezeichnet (aus dem echten Modell, je Monat neu) ----------
const AT={n:4,px:256,rt:null,sc:null,cam:null,mesh:null,uv:null,cap:12000,masse:{},todo:[],frucht:null};
function atlasBauen(){const S=AT.n*AT.px;AT.rt=new THREE.WebGLRenderTarget(S,S,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter});AT.sc=new THREE.Scene();AT.sc.add(new THREE.AmbientLight(0xffffff,.62));const l=new THREE.DirectionalLight(0xffffff,.55);l.position.set(.4,1,.6);AT.sc.add(l);AT.cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,100);
  const T=[...BAEUME,'Teebaum_M_LOD2','Teebaum_Y_LOD2'].filter(n=>TYP[n]).slice(0,12);T.forEach((n,i)=>TYP[n].bild=i);AT.namen=T;if(TYP['Birke-1']){T[15]='Birke-1';TYP['Birke-1'].bild=TYP['Birke-2'].bild=15}
  const g=new THREE.PlaneGeometry(1,1);g.translate(0,.5,0);const no=g.attributes.normal;for(let i=0;i<4;i++)no.setXYZ(i,0,1,0);
  const uv=new THREE.InstancedBufferAttribute(new Float32Array(AT.cap*2),2);uv.setUsage(THREE.DynamicDrawUsage);g.setAttribute('zelle',uv);AT.uv=uv;AT.mat=baumMat();AT.mesh=new THREE.InstancedMesh(g,AT.mat,AT.cap);AT.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);AT.mesh.frustumCulled=false;AT.mesh.count=0;AT.mesh.matrixAutoUpdate=false;grp.add(AT.mesh)}
// Baumbilder blenden mit einem feinen Punktmuster ein, während das Modell noch steht: kein Umspringen (uFad: Beginn Bäume, Beginn Birken, Breite)
const uFad={value:new THREE.Vector3(-1e3,-1e3,1)};
function baumMat(){const m=bildMat(),ob=m.onBeforeCompile;m.onBeforeCompile=sh=>{ob(sh);sh.uniforms.uFad=uFad;sh.uniforms.uSp=FR.U.uSp;sh.vertexShader='uniform vec3 uFad;uniform vec2 uSp;varying float vFa;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFa=(distance(instanceMatrix[3].xz,uSp)-(zelle.x*zelle.y>8.5?uFad.y:uFad.x))/uFad.z*1.02;');sh.fragmentShader='varying float vFa;\n'+sh.fragmentShader.replace('vec4 tq=texture2D(map,vUv);','if(vFa<1.&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>vFa)discard;vec4 tq=texture2D(map,vUv);')};m.customProgramCacheKey=()=>'revier-baumbild';return m}
function bildMat(){const m=new THREE.MeshLambertMaterial({map:AT.rt.texture,alphaTest:.42,side:THREE.DoubleSide});m.onBeforeCompile=sh=>{sh.vertexShader='attribute vec2 zelle;\n'+sh.vertexShader.replace('#include <uv_vertex>','vUv=(uv*.984+.008+zelle)/4.;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','vec4 tq=texture2D(map,vUv);diffuseColor.rgb*=tq.rgb/max(tq.a,.35);diffuseColor.a=tq.a;').split(': vLightBack').join(': vLightFront').split(': vIndirectBack').join(': vIndirectFront')};m.customProgramCacheKey=()=>'revier-bild';return m}
// Ein Modell in Zelle c zeichnen
function backen(c,teile,w,h){const S=AT.px,old=renderer.getRenderTarget(),oa=renderer.getClearAlpha(),oc=new THREE.Color();renderer.getClearColor(oc);const g=new THREE.Group();for(const p of teile){const m=new THREE.Mesh(p.geo,p.mat);if(p.x)m.position.set(p.x,0,p.z||0);g.add(m)}AT.sc.add(g);
  const cx=AT.cam;cx.left=-w/2;cx.right=w/2;cx.bottom=0;cx.top=h;cx.position.set(0,0,50);cx.lookAt(0,0,0);cx.updateProjectionMatrix();const X=(c%4)*S,Y=Math.floor(c/4)*S,sh=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;
  AT.rt.viewport.set(X,Y,S,S);AT.rt.scissor.set(X,Y,S,S);AT.rt.scissorTest=true;const ac=renderer.autoClear;try{renderer.setRenderTarget(AT.rt);renderer.setClearColor(0x000000,0);renderer.autoClear=true;renderer.render(AT.sc,cx)}finally{renderer.autoClear=ac;renderer.setRenderTarget(old);renderer.setClearColor(oc,oa);renderer.shadowMap.autoUpdate=sh;AT.sc.remove(g)}}
function baumBacken(i){const n=AT.namen[i],t=TYP[n];if(!t)return;if(!AT.masse[n]){const b=new THREE.Box3();for(const im of t.ims){im.geometry.computeBoundingBox();b.union(im.geometry.boundingBox)}AT.masse[n]=[2*Math.max(-b.min.x,b.max.x,.1)*1.02,b.max.y*1.02]}const [w,h]=AT.masse[n];backen(i,t.ims.map(im=>({geo:im.geometry,mat:im.material})),w,h)}
// ---------- Felder ----------
// Bestand je Monat: Pflanzen-Stücke (Pool je Frucht und Variante für alle Felder zusammen), Karten und Decke
const FRU={mo:0,pool:[],zelle:{mais:12,weizen:13,raps:14},karte:null,kmat:null,decke:null,nah:[]};
const DECK={mais:{5:[.36,.42,.18],6:[.27,.38,.13],7:[.35,.5,.18],8:[.42,.53,.21],9:[.52,.53,.25]},weizen:{3:[.32,.45,.16],4:[.3,.45,.15],5:[.33,.47,.17],6:[.52,.54,.24],7:[.76,.61,.32]},raps:{3:[.28,.4,.2],4:[.5,.56,.16],5:[.86,.78,.1],6:[.42,.52,.22],7:[.62,.52,.28]},rueben:{6:[.27,.44,.17],7:[.28,.47,.18],8:[.29,.48,.19],9:[.31,.48,.19],10:[.39,.46,.2]}};
B.fruchtStand=(f,mo)=>{const st=FR.stoppel(f.art,mo),h=FR.hoehe(f.art,mo);return {h:st?0:h,st,voll:!st&&h>0}};
function pool(art,fein,v,cap,ab,bis,aus,mo){const e=FR.patch(art,mo,v,fein);if(!e)return null;const mat=FR.material(ab,bis,aus,e.st),im=new THREE.InstancedMesh(e.geo,mat,cap);im.count=0;im.visible=false;im.frustumCulled=false;im.receiveShadow=true;im.matrixAutoUpdate=false;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);grp.add(im);return {im,mat,art,fein,v,cap,n:0,ab,bis,aus,tr:e.geo.attributes.position.count/3}}
function* feldGen(mo){// neue Wuchsstufe: erst alles bauen, dann auf einmal tauschen
  const neu=[];for(const art in FR.MASS){const st=FR.stoppel(art,mo),M0=FR.MASS[art],A=st?7:M0.A,Bw=st?19:M0.B;if(!st&&!FR.hoehe(art,mo))continue;for(let v=0;v<3;v++){const a=pool(art,1,v,st?160:260,-1,A,0,mo);yield;const b=pool(art,0,v,st?900:1100,A,Bw,5,mo);yield;if(a)neu.push(a);if(b)neu.push(b)}}
  for(const p of FRU.pool){grp.remove(p.im);p.im.dispose&&p.im.dispose();p.mat.dispose()}FRU.pool=neu;FR.raeumen(mo);
  for(const art in FRU.zelle){const h=FR.hoehe(art,mo);if(FR.stoppel(art,mo)||h<.34)continue;const M0=FR.MASS[art],T=[];for(let x=-1;x<=1;x++)for(let z=0;z<3;z++){const p=FR.patch(art,mo,((x+z)%3+3)%3,0);T.push({geo:p.geo,mat:FR.BILDMAT,x:x*M0.L,z:(z-1)*.3})}backen(FRU.zelle[art],T,4.8,h*1.25);yield}
  FRU.mo=mo;FRU.nah=[];
  for(const f of R0.FELDER){const S0=B.fruchtStand(f,mo),a=f.art,k=f.nr,h=S0.h;let t=0,c=[1,1,1];if(S0.st)t=1;else if(h&&h<.3)t=2;
    if(a==='mais'&&S0.st)c=[.92,.87,.8];if(a==='raps'&&S0.st)c=[.86,.8,.7];if(a==='rueben'&&S0.st){t=0;c=[.95,.98,.82]}if(t===0&&h)c={mais:[.68,.68,.56],weizen:mo===7?[.8,.8,.56]:[.62,.72,.44],raps:mo===7?[.76,.76,.56]:[.6,.7,.42],rueben:[.55,.6,.45]}[a];
    FT[k].set(c[0],c[1],c[2],t);const d=DECK[a][mo];FD[k].set(d&&h>=.3?h:0,...(d||[.4,.5,.2]));FE[k].set({mais:.75,weizen:.6,raps:.75,rueben:.45}[a],a==='raps'&&(mo===5||mo===4)?1:0,0,0);FRU.nah.push({f,a,h,st:S0.st,voll:S0.voll})}
  WX=1e9;B.neu=true}
B.maisHoch=()=>{const m=typeof JL!=="undefined"?JL.monat:FRU.mo;return m>=7&&m<=9};   // Monat direkt: FRU.mo zieht beim Monatswechsel erst einen Schritt später nach
B.frucht=(x,z)=>{const f=R0.ackerAn(x,z);if(!f)return 0;const e=FRU.nah[f.nr-1];return !e||e.st||R0.gasseAn(f,x,z)||R0.FLUR&&R0.FLUR.platt(x,z)?0:e.h};
// ---- Fenster-Bild um den Spieler: Wuchs (A) und platte Stellen (B, Richtung RG) je 0,25 m ----
let WX=1e9,WZ=1e9;const FA8=FR.flArr;
function zelleFuell(ix,iz){const x=(ix+.5)*.25,z=(iz+.5)*.25,o=((iz&255)*256+(ix&255))*4,u=x-R0.BE.x0-.5,v=z-R0.BE.z0-.5,i=Math.floor(u),j=Math.floor(v);let a=0,b=0,dx=128,dz=128;
  if(i>0&&j>0&&i<R0.BE.w-2&&j<R0.BE.w-2){const q=j*R0.BE.w+i,FS=R0.FS,n=MASKE.id[q];if(!n){const s=R0.SCHILF.dicht(x,z);if(s>0&&hsh(ix,iz,4)<s*1.15){a=255;const r=R0.SCHILF.richtung(ix,iz);if(r!==false){b=255;dx=128+127*Math.cos(r);dz=128+127*Math.sin(r)}}}else if(FS[q]+FS[q+1]+FS[q+R0.BE.w]>200){const p=u-i,s=v-j,w=(FS[q]*(1-p)+FS[q+1]*p)*(1-s)+(FS[q+R0.BE.w]*(1-p)+FS[q+R0.BE.w+1]*p)*s,f=R0.NR[n];if(w+(hsh(ix,iz,4)-.5)*34>136&&(FRU.nah[n-1]&&FRU.nah[n-1].st||!R0.gasseAn(f,x,z)))a=255;const r=R0.FLUR&&R0.FLUR.richtung(ix,iz);if(r!=null&&r!==false){b=255;dx=128+127*Math.cos(r);dz=128+127*Math.sin(r)}}}
  FA8[o]=dx;FA8[o+1]=dz;FA8[o+2]=b;FA8[o+3]=a}
function fenster(x,z,alles){const cx=Math.round(x/2)*8,cz=Math.round(z/2)*8;if(!alles&&cx===WX&&cz===WZ)return;const x0=cx-128,z0=cz-128;if(alles||Math.abs(cx-WX)>=200||Math.abs(cz-WZ)>=200){for(let j=0;j<256;j++)for(let i=0;i<256;i++)zelleFuell(x0+i,z0+j)}
  else{const ax=WX-128,az=WZ-128;for(let i=0;i<256;i++){const X=x0+i,nx=X<ax||X>=ax+256;for(let j=0;j<256;j++){const Z=z0+j;if(nx||Z<az||Z>=az+256)zelleFuell(X,Z)}}}WX=cx;WZ=cz;FR.flT.needsUpdate=true}
B.fensterZelle=(ix,iz)=>{if(Math.abs(ix-WX)<127&&Math.abs(iz-WZ)<127){zelleFuell(ix,iz);FR.flT.needsUpdate=true}};B.fensterNeu=()=>{WX=1e9;B.neu=true};
// ---- Karten (mittlere Entfernung): Reihen in Reihenrichtung und quer, nie in einer Fahrgasse ----
const KB=4.8;
function* kartenListe(f){const L=[],c=Math.cos(f.rw),s=Math.sin(f.rw),rnd=R0.zufall(900+f.nr),rad=Math.hypot(f.b.x1-f.b.x0,f.b.z1-f.b.z0)/2+3,setz=(u,v,quer,w)=>{const x=f.mx+u*c-v*s,z=f.mz+u*s+v*c,ax=quer?-s:c,az=quer?c:s;for(const o of [-.46,0,.46])if(R0.belag(x+ax*o*w,z+az*o*w)!==f.nr)return;const o=R0.oBE(x,z);if(R0.FS[o]<140)return;L.push(x,heightAt(x,z)-.05,z,.93+rnd()*.14,Math.atan2(az,ax),(heightAt(x+ax*2,z+az*2)-heightAt(x-ax*2,z-az*2))/4)};let q=0;
  for(let v=Math.floor(-rad/18)*18;v<rad;v+=18){for(let u=-rad;u<rad;u+=KB*.94){for(const o of [1.75,4.1,6.5,9,11.5,13.9,16.25])setz(u+(rnd()-.5)*1.2,v+o,0,KB)}for(let u=-rad;u<rad;u+=5.2)for(const o of [3.95,9,14.05])setz(u+(rnd()-.5)*1.5,v+o,1,KB);if(++q%2===0)yield}
  f.karten=new Float32Array(L);B.neu=true}
function kartenMat(){const m=bildMat(),ob=m.onBeforeCompile;m.alphaTest=.36;
  m.onBeforeCompile=sh=>{const V='float kd=distance(vKw.xz,uSp),dh=dHash(gl_FragCoord.xy);if(kd<uKf.x||kd>uKf.w||smoothstep(uKf.x,uKf.y,kd)<dh||1.-smoothstep(uKf.z,uKf.w,kd)<dh)discard;if(texture2D(rvM,(vKw.xz-'+BE0+')/2048.).a>.42)discard;';ob(sh);Object.assign(sh.uniforms,{rvM:{value:MASKE.t},uKf:FRU.kf,uSp:FR.U.uSp,uTime:windU});
    sh.vertexShader='varying vec3 vKw;uniform float uTime;\n'+sh.vertexShader.replace('#include <project_vertex>','vec4 kw=instanceMatrix*vec4(transformed,1.);kw.xz+=vec2(sin(uTime*1.3+kw.x*.3+kw.z*.2),cos(uTime*1.1+kw.x*.2))*.06*position.y;vKw=kw.xyz;vec4 mvPosition=viewMatrix*modelMatrix*kw;gl_Position=projectionMatrix*mvPosition;');
    sh.fragmentShader='varying vec3 vKw;uniform sampler2D rvM;uniform vec4 uKf;uniform vec2 uSp;float dHash(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n'+sh.fragmentShader.replace('vec4 tq=texture2D(map,vUv);',V+'vec4 tq=texture2D(map,vUv);')};
  m.customProgramCacheKey=()=>'revier-karte2';return m}
// ---- Decke: ein Netz für alle Felder, Höhe und Farbe kommen je Monat aus FD (nah abgesenkt als dichter Unterbau, fern oben) ----
function deckeBauen(){const P=[],K2=[],ix=[],w=R0.BE.w,id=MASKE.id,FS=R0.FS,at=(x,z,nr)=>{const o=R0.oBE(x,z);return o<0||id[o]!==nr?0:FS[o]/255};
  for(const f of R0.FELDER){const nr=f.nr,x0=Math.floor((f.b.x0-8)/8)*8,z0=Math.floor((f.b.z0-8)/8)*8,nx=Math.ceil((f.b.x1+8-x0)/8),nz=Math.ceil((f.b.z1+8-z0)/8),V=new Map(),pt=(i,j)=>{const k=j*999+i;let v=V.get(k);if(v==null){v=P.length/3;const x=x0+i*8,z=z0+j*8;P.push(x,heightAt(x,z),z);K2.push(nr,1);V.set(k,v)}return v};
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let da=false;for(let a=0;a<=8&&!da;a+=2)for(let b=0;b<=8;b+=2)if(at(x0+i*8+a,z0+j*8+b,nr)>.3){da=true;break}if(!da)continue;const a=pt(i,j),b=pt(i+1,j),c=pt(i,j+1),d=pt(i+1,j+1);ix.push(a,c,b,b,c,d)}
    // Seitenwand entlang des Feldrands (Höhenlinie der weichen Feldmaske, 4-m-Raster)
    const s=4,g=(i,j)=>at(x0+i*s+.01,z0+j*s+.01,nr),N=nx*2,Q=nz*2;for(let j=0;j<Q;j++)for(let i=0;i<N;i++){const A=g(i,j),Bq=g(i+1,j),C=g(i+1,j+1),D=g(i,j+1),k=(A>.5)|(Bq>.5)<<1|(C>.5)<<2|(D>.5)<<3;if(!k||k===15)continue;const X=x0+i*s,Z=z0+j*s,e=[()=>[X+s*(.5-A)/(Bq-A),Z],()=>[X+s,Z+s*(.5-Bq)/(C-Bq)],()=>[X+s*(.5-D)/(C-D),Z+s],()=>[X,Z+s*(.5-A)/(D-A)]],kr=[];if((A>.5)!==(Bq>.5))kr.push(e[0]());if((Bq>.5)!==(C>.5))kr.push(e[1]());if((D>.5)!==(C>.5))kr.push(e[2]());if((A>.5)!==(D>.5))kr.push(e[3]());
      for(let q=0;q+1<kr.length;q+=2){const o=P.length/3;for(const [x,z] of [kr[q],kr[q+1]]){const y=heightAt(x,z);P.push(x,y-.1,z,x,y,z);K2.push(nr,0,nr,1.02)}ix.push(o,o+1,o+2,o+2,o+1,o+3)}}}
  const g=new THREE.BufferGeometry(),no=new Float32Array(P.length);for(let i=1;i<no.length;i+=3)no[i]=1;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(no,3));g.setAttribute('dk',new THREE.Float32BufferAttribute(K2,2));g.setIndex(new THREE.BufferAttribute(new Uint32Array(ix),1));
  const m=new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide});m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{rvM:{value:MASKE.t},rvF:{value:FU},rvD:{value:FD},rvE:{value:FE},uSp:FR.U.uSp,uDe:FRU.de,uDh:FRU.dh,uTime:windU});sh.fragmentShader=sh.fragmentShader.split(': vLightBack').join(': vLightFront').split(': vIndirectBack').join(': vIndirectFront');
    sh.vertexShader='attribute vec2 dk;uniform vec4 rvF[24];uniform vec4 rvD[24];uniform vec4 rvE[24];uniform vec2 uSp;uniform vec4 uDe;uniform float uDh;varying vec4 vD;varying vec3 vE;varying vec2 vW;varying vec2 vV;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nint id=int(dk.x+.5);vec4 D=rvD[id],F=rvF[id];float dd=distance(position.xz,uSp);transformed.y+=D.x*dk.y*mix(uDe.x,uDh,smoothstep(uDe.y,uDe.z,dd));vD=vec4(D.yzw,dk.y);vE=vec3(rvE[id].xy,D.x);vW=position.xz;vec2 q=position.xz-F.zw;vV=vec2(q.x*F.x+q.y*F.y,q.y*F.x-q.x*F.y);');
    sh.fragmentShader='uniform sampler2D rvM;uniform vec2 uSp;uniform vec4 uDe;uniform float uDh;varying vec4 vD;varying vec3 vE;varying vec2 vW;varying vec2 vV;\n'+GASSE_GL+`float dHash(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}float vh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(vh(i),vh(i+vec2(1.,0.)),f.x),mix(vh(i+vec2(0.,1.)),vh(i+vec2(1.,1.)),f.x),f.y);}\n`+sh.fragmentShader.replace('#include <color_fragment>',`
      if(vE.z<.05)discard;vec4 bm=texture2D(rvM,(vW-${BE0})/2048.);float ob=step(.98,vD.w);float dd=distance(vW,uSp),dh=dHash(gl_FragCoord.xy);
      if(ob>.5&&bm.r<.5)discard;if(bm.a>.45)discard;if(smoothstep(uDe.w,uDe.w+8.,dd)<dh)discard;
      float fw=fwidth(vV.y),n1=vn(vW*.16)*.5+vn(vW*.55)*.3+vn(vW*2.1)*.2*(1.-smoothstep(.2,.8,fw))+.1*smoothstep(.2,.8,fw);
      float re=.5+.5*cos(vV.y*6.2832/vE.x),rk=1.-smoothstep(.12,.42,fw/vE.x);float rb=.5+.5*cos(vV.y*6.2832/3.);
      float n2=vn(vW*.045+7.)*.6+vn(vW*.11)*.4;if(uDh<.9)n1=mix(n1,n1*.6+vn(vec2(vV.x*.5,vV.y*1.6))*.75-.12,1.-.5*smoothstep(.4,1.4,fw));
      vec3 c=vD.rgb*(.74+.5*n1)*(uDh<.9?.86+.28*n2:1.)*(1.-.2*(1.-re)*rk)*(.965+.05*rb);
      if(vE.y>.5)c=mix(c,vec3(.36,.46,.14),.35*(1.-smoothstep(.3,.62,n1)));
      float ga=rvGasse(vV.y,.1+fw*.75)*(1.-smoothstep(.5,2.6,fw)*.75);c=mix(c,c*.5+vec3(.05,.04,.02),ga*.8*ob);
      if(ob<.5){float st=vn(vec2(vV.x*3.1+vV.y*2.7,vD.w*2.))*.6+vn(vec2((vV.x+vV.y)*9.,vD.w*3.))*.4;if(uDh<.9){float u=vV.x+vV.y,fu=1.-smoothstep(.02,.09,fwidth(u));st=mix(st,vn(vec2(u*24.,vD.w*1.6))*.65+vn(vec2(u*61.,vD.w*2.6))*.35,.75*fu);}c*=uDh<.9?(.58+.44*vD.w)*(.66+.62*st):(.42+.5*vD.w)*(.7+.55*st);}
      if(ob<.5&&dd<(uDh<.9?26.+10.*dh:uDe.y*.5+8.*dh))discard;c*=mix(.8,1.,smoothstep(uDe.y*.5,uDe.z,dd));diffuseColor.rgb=c;`)};
  m.customProgramCacheKey=()=>'revier-decke';const me=FRU.decke=new THREE.Mesh(g,m);me.frustumCulled=false;me.receiveShadow=false;me.matrixAutoUpdate=false;grp.add(me);B.stat.decke=ix.length/3}
// ---------- Nachsortieren: nur Sichtbares in die Instanzen ----------
const L0={x:1e9,z:1e9,yaw:0,pitch:0,fov:0,t:0};
function fertigIm(im,n){im.count=n;const a=im.instanceMatrix;a.updateRange.offset=0;a.updateRange.count=Math.max(16,n*16);a.needsUpdate=true}
function sortieren(){const cx=cam.position.x,cz=cam.position.z;L0.x=cx;L0.z=cz;L0.yaw=yaw;L0.fov=cam.fov;L0.t=now();B.neu=false;
  const fahr=typeof FZ!=='undefined'&&!!FZ.driving,fx=-Math.sin(yaw),fz=-Math.cos(yaw),hv=cam.fov*Math.PI/360,hh=Math.atan(Math.tan(hv)*(cam.aspect||1.5)),wi=Math.min(3.1,hh+(fahr?.3:.24)),thr=Math.cos(wi),zoom=cam.fov<35,nah=fahr?120:zoom?NAHZ:NAH,nah2=nah*nah,bf=fahr?.36:1;
  const FE=R0.FERNE,neu=!FE.alt,FP=FE.P();for(const t of TL){t.n=0;if(neu&&(t.busch||t.sw)){const D=t.busch?FE.reichBusch(fahr,zoom):t.maxD*(t.g2?FP.g2:t.maxD>=80?FP.g2:.85)*(fahr?.7:1);t.d2=t.ersetzt?-1:D*D;if(t.sw)t.sw.value=D;continue}if(t.sw)t.sw.value=1e6;t.d2=t.baum?(/^Birke/.test(t.name)?(fahr?1e4:t.max2):t.maxD<NAH?t.max2*(zoom?4:1):nah2):t.stufe==='baum'?(fahr?110:zoom?300:t.maxD)**2:t.max2*bf}
  const FB=neu?16:0,bi=fahr?100:110;uFad.value.set(neu?nah-FB:-1e3,neu?bi-FB:-1e3,neu?FB-3:1);const fn2=(nah-FB)*(nah-FB),fb2=(bi-FB)*(bi-FB);const E=AT.mesh.instanceMatrix.array,UV=AT.uv.array;let nf=0,tris=0;const rx=Math.cos(yaw),rz=-Math.sin(yaw);
  const nimm=(sz)=>{for(const s of sz){const t=s.t,A=s.A,D=t.d2,ims=t.ims,cap=t.cap;let k=t.n;for(let i=0,o=0;i<s.n&&k<cap;i++,o+=16){const dx=A[o+12]-cx,dz=A[o+14]-cz,d2=dx*dx+dz*dz;if(d2>D)continue;if(d2>196&&dx*fx+dz*fz<thr*Math.sqrt(d2))continue;const w=k*16;for(const im of ims){const a=im.instanceMatrix.array;for(let q=0;q<16;q++)a[w+q]=A[o+q]}k++}t.n=k}};
  for(const T of kach.values()){const dx=T.x-cx,dz=T.z-cz,d=Math.hypot(dx,dz);if(d>75&&dx*fx+dz*fz<Math.cos(Math.min(3.14,wi+Math.asin(Math.min(1,72/d))))*d)continue;
    if(T.boden&&d<100+72)nimm(T.boden);if(T.baum&&d<nah+72+60)nimm(T.baum);
    if(T.fern&&d>Math.min(nah,100)-75){const F=T.fern;for(let o=0;o<F.length&&nf<AT.cap;o+=5){const X=F[o]-cx,Z=F[o+2]-cz,d2=X*X+Z*Z,c=F[o+4],lim=c===15?fb2:fn2;if(d2<=lim||X*fx+Z*fz<thr*Math.sqrt(d2))continue;const nm=AT.masse[AT.namen[c]];if(!nm)continue;const s=F[o+3],w=nm[0]*s,h=nm[1]*s,q=nf*16;
      E[q]=rx*w;E[q+2]=rz*w;E[q+5]=h;E[q+8]=fx*w;E[q+10]=fz*w;E[q+12]=F[o];E[q+13]=F[o+1];E[q+14]=F[o+2];E[q+15]=1;UV[nf*2]=c%4;UV[nf*2+1]=c>>2;nf++}}}
  for(const t of TL){for(const im of t.ims){im.visible=t.n>0;if(t.n)fertigIm(im,t.n);else im.count=0}tris+=t.n*t.tr}
  // Felder: nah echte Pflanzen-Stücke im festen Raster des Feldes, weiter weg Karten, fern die Decke
  const RK=(fahr?.72:zoom?1.35:1)*(neu?FP.feld:1),KW=zoom?210:fahr?80:96;for(const p of FRU.pool){p.n=0;const s=p.mat.userData.stufe.value;if(!p.fein){s.y=p.bis*RK;p.R=p.bis*RK+3}else{s.y=fahr?4.5:p.bis;p.R=s.y+1.6}if(!p.fein)s.x=fahr?4.5:p.ab}
  FRU.kf.value.set(FRU.k0*RK-7,FRU.k0*RK,KW-14,KW);FRU.de.value.set(.8,KW-40,KW-4,fahr?15:10);FRU.dh.value=neu?.84:.93;
  const E2=FRU.karte.instanceMatrix.array,U2=FRU.uv.array;let nk=0;
  for(const e of FRU.nah){const f=e.f;if(!e.voll&&!e.st)continue;const gx=Math.max(f.b.x0-cx,0,cx-f.b.x1),gz=Math.max(f.b.z0-cz,0,cz-f.b.z1),dist=Math.hypot(gx,gz),M0=FR.MASS[e.a],P=FRU.pool.filter(p=>p.art===e.a);if(!P.length)continue;const PA=P.filter(p=>p.fein),PB=P.filter(p=>!p.fein),RA=PA[0].R,R=PB[0].R,ab=(fahr?4.5:PB[0].ab)-1.6;
    if(dist<R){const c=Math.cos(f.rw),s=Math.sin(f.rw),L=M0.L,r=M0.T,h2=L/2+.3,u0=(cx-f.mx)*c+(cz-f.mz)*s,v0=-(cx-f.mx)*s+(cz-f.mz)*c,iu0=Math.floor((u0-R)/L),iu1=Math.ceil((u0+R)/L),iv0=Math.floor((v0-R)/r),iv1=Math.ceil((v0+R)/r),R2=(R+h2)*(R+h2);
      for(let iv=iv0;iv<=iv1;iv++)for(let iu=iu0;iu<=iu1;iu++){const u=(iu+(iv&1)*.37)*L,v=iv*r,x=f.mx+u*c-v*s,z=f.mz+u*s+v*c,dx=x-cx,dz=z-cz,d2=dx*dx+dz*dz;if(d2>R2||(d2>30&&dx*fx+dz*fz<thr*Math.sqrt(d2)-1.4))continue;const o=R0.oBE(x,z);if(MASKE.id[o]!==f.nr||R0.FS[o]<40)continue;
        const y=heightAt(x,z),st=(heightAt(x+c,z+s)-heightAt(x-c,z-s))/2,hv2=hsh(iu,iv,f.nr),va=Math.floor(hv2*3)%3,h=.9+.2*fbm(x/14+3,z/14,2)*1.1,sp=hv2*97%1<.5?1:-1,d=Math.sqrt(d2);
        for(let q=0;q<2;q++){if(q?d+h2<ab:d-h2>RA)continue;const p=(q?PB:PA)[va];if(!p||p.n>=p.cap)continue;const a=p.im.instanceMatrix.array,k=p.n++*16;a[k]=c*sp;a[k+1]=st*sp;a[k+2]=s*sp;a[k+3]=0;a[k+4]=0;a[k+5]=h;a[k+6]=0;a[k+7]=0;a[k+8]=-s*sp;a[k+9]=0;a[k+10]=c*sp;a[k+11]=0;a[k+12]=x;a[k+13]=y-.03;a[k+14]=z;a[k+15]=1}}}
    const z4=FRU.zelle[e.a];if(!neu&&z4&&e.voll&&e.h>.34&&dist<KW){if(!f.karten){if(!f.kq){f.kq=1;auftrag('karten'+f.nr,()=>5,()=>kartenListe(f))}continue}const C=f.karten,D=(FRU.k0*RK-9)**2,D2=(KW+3)**2,hh2=e.h*1.25;for(let o=0;o<C.length&&nk<FRU.cap;o+=6){const X=C[o]-cx,Z=C[o+2]-cz,d2=X*X+Z*Z;if(d2<D||d2>D2||X*fx+Z*fz<thr*Math.sqrt(d2)-3)continue;const q=nk*16,ca=Math.cos(C[o+4]),sa=Math.sin(C[o+4]);
        E2[q]=ca*KB;E2[q+1]=C[o+5]*KB;E2[q+2]=sa*KB;E2[q+5]=hh2*C[o+3];E2[q+8]=-sa*KB;E2[q+10]=ca*KB;E2[q+12]=C[o];E2[q+13]=C[o+1];E2[q+14]=C[o+2];E2[q+15]=1;U2[nk*2]=z4%4;U2[nk*2+1]=z4>>2;nk++}}}
  for(const p of FRU.pool){p.im.visible=p.n>0;if(p.n)fertigIm(p.im,p.n);else p.im.count=0;tris+=p.n*p.tr}
  fertigIm(FRU.karte,nk);FRU.karte.visible=nk>0;FRU.uv.updateRange.offset=0;FRU.uv.updateRange.count=Math.max(2,nk*2);FRU.uv.needsUpdate=true;tris+=nk*2;
  tris+=R0.SCHILF.sortieren(cx,cz,fx,fz,thr,fahr,zoom);
  tris+=FE.sortieren(cx,cz,fx,fz,thr,fahr,zoom,kach,wi);
  fertigIm(AT.mesh,nf);AT.uv.updateRange.offset=0;AT.uv.updateRange.count=Math.max(2,nf*2);AT.uv.needsUpdate=true;B.stat.pflanzenDreiecke=Math.round(tris+nf*2);B.stat.fernbilder=nf}
// ---------- Ort, Hütte, Tafel, Zäune, Pfähle ----------
B.arbeitet=()=>!!(Q.length||lauf);B.haeuser=[];
// Stellplätze der Lodge: dort wächst nichts
B.stellAn=(x,z)=>!!R0.PARKPLATZ&&R0.PARKPLATZ.kahl(x,z);
B.hausAn=(x,z,m)=>{m=m||0;for(const h of B.haeuser)if(Math.abs(x-h.x)<h.w/2+m&&Math.abs(z-h.z)<h.d/2+m)return h;return null};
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
  const la=[],lu=[];for(let x=R0.ORT.x0-6,i=0;x<R0.ORT.x1+8;x+=26,i++){const s=i%2?1:-1,z=R0.strZ(x)+s*4.3;la.push([x,heightAt(x,z)-.05,z,s>0?Math.PI:0]);lu.push(new THREE.Vector3(x,z-s*1.24,heightAt(x,z)+5.88))}add(instanzen(M.laterne(),la,{schatten:true}),G);B.lampen=lu;lu.forEach((v,i)=>{if(i<LN)LAMP.rvL.value[i].copy(v)});
  const lp=[];for(let x=-880;x<880;x+=25){if(x>R0.ORT.x0-14&&x<R0.ORT.x1+14)continue;for(const s of [-1,1]){const z=R0.strZ(x)+s*(R0.STR.b+.9);if(R0.wegAbst(x,z)<4.2||R0.wegAbst(x,z+s*3)<4)continue;const a=Math.atan2(R0.strZ(x+2)-R0.strZ(x-2),4);lp.push([x,heightAt(x,z)-.05,z,-a+Math.PI/2])}}B.pfostenG=new THREE.Group();grp.add(B.pfostenG);add(instanzen(M.leitpfosten(),lp),B.pfostenG);
  const FA=[0x8c1d1a,0x2f4f6e,0xb9bdc0,0x23272b,0xe7e7e2,0x3f5a44,0x8a7a5a],au=[[],[]];for(const l of R0.ORT.lots){if(l.nr%4===3)continue;const z=l.hz-l.sg*(l.gar?7.6:6.5);au[l.nr%2].push([l.gx,heightAt(l.gx,z)+.02,z,l.sg>0?0:Math.PI,0,0,FA[(l.nr*3+1)%7]])}
  for(const [x,s,t] of [[372,1,0],[455,-1,1],[528,1,1]]){const z=R0.strZ(x)+s*2.2,a=Math.atan2(R0.strZ(x+2)-R0.strZ(x-2),4);au[t].push([x,heightAt(x,z)+.02,z,Math.PI/2-a+(s>0?0:Math.PI),0,0,FA[(x*3)%7]])}
  B.autos=[...au[0],...au[1]].map(q=>({x:q[0],z:q[2]}));for(const t of [0,1])add(instanzen(M.auto(t),au[t],{schatten:true}),G);
  for(const [x,s] of [[R0.ORT.x0-10,1],[R0.ORT.x1+10,-1]]){const z=R0.strZ(x)+s*(R0.STR.b+1.6),o=M.ortsschild(R0.ORT.name);o.position.set(x,heightAt(x,z)-.1,z);o.rotation.y=(s>0?-Math.PI/2:Math.PI/2);G.add(o)}
  // Straßenmarkierung: unterbrochene Mittellinie, Randlinien
  {const p=[],n=[],ix=[],band=(a,b,off,br)=>{const L=[];for(let x=a;x<b+.01;x+=Math.min(2,b-a)||2){const t=Math.atan2(R0.strZ(x+1)-R0.strZ(x-1),2),z=R0.strZ(x),nx=-Math.sin(t),nz=Math.cos(t);L.push([x+nx*(off-br),z+nz*(off-br),x+nx*(off+br),z+nz*(off+br)])}for(let i=0;i<L.length;i++){const o=p.length/3,q=L[i];p.push(q[0],heightAt(q[0],q[1])+.02,q[1],q[2],heightAt(q[2],q[3])+.02,q[3]);n.push(0,1,0,0,1,0);if(i+1<L.length)ix.push(o,o+1,o+2,o+2,o+1,o+3)}};
    for(let x=-1000;x<1000;x+=9)band(x,x+4,0,.065);for(let x=-1000;x<1000;x+=40)for(const s of [-1,1])band(x,x+40,s*(R0.STR.b-.28),.06);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(ix);const m=new THREE.Mesh(g,lampenLicht(new THREE.MeshLambertMaterial({color:0xd9d9d2,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,side:THREE.DoubleSide})));m.receiveShadow=true;B.pfostenG.add(m)}
  // Einfahrten: Pflaster vom Gehweg zur Garage
  {const b=M.kasten();for(const l of R0.ORT.lots){const zS=R0.strZ(l.gx)+l.sg*3,z1=l.hz-l.sg*3.4,n=6;for(let i=0;i<n;i++){const za=zS+(z1-zS)*i/n,zb=zS+(z1-zS)*(i+1)/n,q=[[l.gx-1.5,za],[l.gx+1.5,za],[l.gx+1.5,zb],[l.gx-1.5,zb]].map(([x,z])=>M.V(x,heightAt(x,z)+.035,z));if(l.sg>0)q.reverse();b.flaeche('putz',q,0x8f8a82)}}const g=b.gruppe(false);g.traverse(o=>{o.receiveShadow=true});G.add(g)}
  JLp(G);JLp(F)}
function JLp(){for(const k of ['putz','ziegel','matt','lack'])lampenLicht(M.MAT[k]);for(const k of ['putz','ziegel','matt','holz','schindel','lack'])if(typeof JL!=='undefined')JL.patch(M.MAT[k],'s')}
// Grenzpfähle: an jeder Grenze zwischen eigenem und fremdem Land, je Kauf neu gesetzt
function grenzen(){if(B.grenzG){grp.remove(B.grenzG);B.grenzG.traverse(o=>{if(o.isInstancedMesh&&o.dispose)o.dispose()})}const G=B.grenzG=new THREE.Group(),L=[];
  for(const id in R0.KANTEN){const k=R0.KANTEN[id],an=R0.FL.filter(f=>f.k.some(q=>q.replace('-','')===id)),mein=an.filter(f=>R0.besitz.has(f.id));if(!mein.length||mein.length===2)continue;const rnd=R0.zufall(300+id.charCodeAt(0)*7+id.charCodeAt(1)),l=k.l;let t=3+rnd()*6;
    for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],D=Math.hypot(b[0]-a[0],b[1]-a[1])||1;for(;t<D;t+=11+rnd()*rnd()*26+rnd()*6){let nx=-(b[1]-a[1])/D,nz=(b[0]-a[0])/D;const mx=a[0]+(b[0]-a[0])*t/D,mz=a[1]+(b[1]-a[1])*t/D;if(!R0.eigen(mx+nx*1.5,mz+nz*1.5)){nx=-nx;nz=-nz}const v=.35+rnd()*.7,x=mx+nx*v,z=mz+nz*v;if(R0.wegAbst(x,z)<2.4||R0.strasseAn(x,z,1.4)||R0.belag(x,z)===BC.WASSER||B.hausAn(x,z,1)||R0.lotAn(x,z,0))continue;
      L.push([x,heightAt(x,z)-.12-rnd()*.22,z,Math.atan2(-nx,-nz)+(rnd()-.5)*.35,(rnd()-.5)*.15,(rnd()-.5)*.17])}t-=D}}
  B.pfahlListe=L;if(!B.pfahlGeo){B.pfahlGeo=M.grenzpfahl();const s=M.grenzschild();B.pfahlSchild=s}
  for(const m of instanzen(B.pfahlGeo,L))G.add(m);for(const m of instanzen({s:B.pfahlSchild.geo},L.filter((q,i)=>hsh(q[0]|0,q[2]|0,3)<.45),{mat:{s:B.pfahlSchild.mat}}))G.add(m);grp.add(G)}
{const _g=grenzen;grenzen=function(){_g();lodgeSchild()}}B.grenzen=()=>grenzen();
// Schild auf dem Lodge-Grundstück, sobald die Gutsfelder gekauft sind: steht an der Zufahrt, Blick zur Landstraße
function lodgeSchild(){const an=R0.besitz.has('guts');if(!B.lodgeS){if(!an)return;const p=R0.PLAETZE.find(p=>p.id==='lodge'),x=p.x+9.5,z=p.z-p.d/2-1.6,s=B.lodgeS=M.holzschild('Hier entsteht später','deine Jagdlodge');s.position.set(x,heightAt(x,z)-.06,z);s.rotation.y=Math.PI-.12;s.traverse(o=>{o.castShadow=o.isMesh});grp.add(s)}B.lodgeS.visible=an}
// Wechsel der Sauen: schmaler, festgetretener Pfad am Boden (ein Netz für alle)
function wechselBauen(){const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d'),im=x.createImageData(64,128);for(let j=0;j<128;j++)for(let i=0;i<64;i++){const u=Math.abs(i/63-.5)*2,n=vnoise(i/7,j/7)*.5+vnoise(i/3,j/3+5)*.3,o=(j*64+i)*4,h=.55+n*.5;im.data[o]=92*h;im.data[o+1]=70*h;im.data[o+2]=46*h;im.data[o+3]=255*Math.max(0,Math.min(1,(1-u)*1.9-.15-n*.5))*.92}x.putImageData(im,0,0);
  for(let k=0;k<9;k++){const a=22+(k*13)%21,b=8+k*14;x.fillStyle='rgba(26,17,9,.55)';for(const s of [-1,1]){x.beginPath();x.ellipse(a+s*2.3,b,1.7,4,s*.16,0,6.3);x.fill()}}const t=deckTex(c,true);const p=[],u=[],n=[],ix=[];
  for(const w of R0.WECHSEL){const l=R0.glatt(w.l,1.2);let s=0,o=-1;for(let i=0;i<l.length;i++){const a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,br=.36+.12*vnoise(i/5,3);if(i)s+=Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);if(R0.wegAbst(l[i][0],l[i][1])<1.7){o=-1;continue}
      const q=p.length/3;for(const e of [-1,0,1]){const X=l[i][0]+nx*br*e,Z=l[i][1]+nz*br*e;p.push(X,heightAt(X,Z)+.03,Z);u.push((e+1)/2,s/1.6);n.push(0,1,0)}if(o>=0)for(const e of [0,1])ix.push(o+e,o+e+1,q+e,q+e,o+e+1,q+e+1);o=q}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(ix);const m=B.wechselM=new THREE.Mesh(g,new THREE.MeshLambertMaterial({...t,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}));m.receiveShadow=true;m.renderOrder=1;grp.add(m)}
function tafelBauen(){const L=ISLE.lodge,t=B.tafel=M.reviertafel(),x=L.x-11.5,z=L.z+7;t.position.set(x,heightAt(x,z)-.05,z);t.rotation.y=.55;grp.add(t);B.tafelPos={x,z}}
// ---------- Licht am Abend ----------
let lichtT=0;
function licht(){const d=typeof dayT==='number'?dayT:0,a=smooth(-.05,.45,d);M.MAT.licht.emissiveIntensity=a*1.6;LAMP_AN(a);
  B.MATW.color.setRGB(1,1,1);const fc=scene.fog.color;for(const k of B.ketten)k.position.set(cam.position.x*.62,0,cam.position.z*.62);for(const k of B.ketten)k.material.color.copy(fc).multiplyScalar(k.userData.mi).lerp(TMPC.setRGB(fc.g*.62,fc.g*.78,fc.b*.85),.35).lerp(fc,nebI)}   // im Dunst verschwinden die Hügel am Horizont
const TMPC=new THREE.Color();
// ---------- Moor: dunkle Wasserlöcher und Morgennebel ----------
function moorBauen(){const p=[],u=[],ix=[];for(const k of R0.KOLKE){const V2=k.p.map(q=>new THREE.Vector2(k.x+(q[0]-k.x)*1.3,k.z+(q[1]-k.z)*1.3)),T=THREE.ShapeUtils.triangulateShape(V2,[]),o=p.length/3;for(const v of V2){p.push(v.x,R0.MW,v.y);u.push(v.x,v.y)}for(const t of T)ix.push(o+t[0],o+t[1],o+t[2])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
  const m=B.MATW=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide});m.onBeforeCompile=sh=>{sh.uniforms.uTime=windU;sh.vertexShader='varying vec3 vWp;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader='varying vec3 vWp;uniform float uTime;\n'+sh.fragmentShader.replace('#include <fog_fragment>',`vec3 V=normalize(cameraPosition-vWp);vec2 w=vWp.xz;vec2 nn=vec2(sin(w.x*2.3+w.y*1.1+uTime*.8)+.6*sin(w.y*5.1-uTime*1.1+w.x*3.),cos(w.y*2.1-w.x*1.3+uTime*.7)+.6*cos(w.x*4.7+uTime*.9))*.018;float ve=clamp(dot(V,normalize(vec3(nn.x,1.,nn.y))),0.,1.);float fr=.03+.5*pow(1.-ve,4.);
      #ifdef USE_FOG
      vec3 him=fogColor*mix(vec3(.5,.52,.48),vec3(.85),smoothstep(.0,.05,nn.x+.02*sin(w.x*.21+w.y*.13)));
      #else
      vec3 him=vec3(.6);
      #endif
      gl_FragColor.rgb=mix(vec3(.028,.024,.016)*(.4+dot(him,vec3(.6))),him,fr);\n#include <fog_fragment>`)};m.customProgramCacheKey=()=>'revier-wasser';
  const me=new THREE.Mesh(g,m);me.renderOrder=1;me.matrixAutoUpdate=false;grp.add(me);B.wasser=me}
// Stärke des Morgennebels (0…1): ab 4 Uhr, am dichtesten um 6 Uhr, um 9 Uhr weg
B.nebel=()=>{const m=typeof TD!=='undefined'?TD.min/60:12;return smooth(3.6,5.4,m)*(1-smooth(7,8.9,m))};
// Grauer Dunst: Mit der Entfernung werden Farben blasser und Umrisse weicher (nur Farbe und Reichweite des normalen Szenen-Nebels, keine Flächen, kein Filter).
// NEBEL[0/1] = Anfang und Ende bei voller Stärke; auf 200 m trübt der Dunst rund 40 %, auf 100 m rund 15 %. Übergang 70 m vor bis 35 m hinter der Moorgrenze.
const NEBEL=[-30,500];let nebI=0;
function nebel(dt){const c=cam.position,im=R0.imMoor(c.x,c.z),d=R0.moorAbst(c.x,c.z),T=typeof WETTER!=='undefined'?WETTER.test:null,ziel=T&&T.nebel!=null?T.nebel:B.nebel()*(typeof WETTER!=='undefined'?WETTER.moorFaktor():1)*(im?.6+.4*smooth(0,30,d):.6*(1-smooth(0,70,d)));   // T: nur das Testmenü (überall Nebel)
  B.nebZiel=ziel;nebI+=(ziel-nebI)*Math.min(1,dt*.7);if(nebI<.001)nebI=0;B.nebI=nebI;
  if(isIsle()&&scene.fog&&!(typeof LODGE!=='undefined'&&LODGE.in)){const f=MAPS.insel.fog,k=Math.pow(nebI,.8);scene.fog.near=f[0]+(NEBEL[0]-f[0])*k;scene.fog.far=f[1]+(NEBEL[1]-f[1])*k}}
// Farbe des Dunstes: das Himmelslicht am Horizont, entfärbt und immer etwas dunkler, bei wenig Tageslicht noch dunkler. Der Horizont selbst wird mit grau, darum leuchtet nichts.
{const _a=applyDay;applyDay=function(){const r=_a.apply(this,arguments);if(nebI>0&&isIsle()&&!(typeof LODGE!=='undefined'&&LODGE.in)){const h=skyU.bot.value,L=h.r*.3+h.g*.59+h.b*.11,g=L*(.7+.24*Math.min(1,hemi.intensity/.95)),m=Math.max(h.r,h.g,h.b),k=Math.min(1,nebI*1.35)*.95;
    h.lerp(TMPC.setRGB(Math.min(m,g*.975),Math.min(m,g*1.005),Math.min(m,g*1.03)),k);scene.fog.color.copy(h);skyU.top.value.lerp(TMPC,k*.35)}return r}}
// ---------- Freigehaltene Plätze: Pflöcke mit Band · Kartenrand an der Landstraße: Sperre ----------
function plaetzeBauen(){const G=B.platzG=new THREE.Group(),L=[],b=M.kasten();for(const p of R0.PLAETZE){if(p.eben)continue;const c=Math.cos(p.dreh),s=Math.sin(p.dreh),r=R0.zufall(p.w),e=[];for(const [a,d] of [[-1,-1],[1,-1],[1,1],[-1,1]])e.push([a*p.w/2,d*p.d/2]);for(let i=0;i<4;i++){const A=e[i],E=e[(i+1)%4],D=Math.hypot(E[0]-A[0],E[1]-A[1]),n=Math.max(1,Math.round(D/9));for(let k=0;k<n;k++){const u=A[0]+(E[0]-A[0])*k/n+(k?(r()-.5)*.8:0),v=A[1]+(E[1]-A[1])*k/n+(k?(r()-.5)*.8:0),x=p.x+u*c-v*s,z=p.z+u*s+v*c;if(R0.wegAbst(x,z)<2.2)continue;L.push([x,heightAt(x,z)-r()*.1,z,r()*3,(r()-.5)*.12,(r()-.5)*.12])}}}
  b.roll('holz',.028,.034,.85,0,.42,0,0xa88a5c,6);b.roll('matt',.034,.034,.13,0,.78,0,0xd8452a,6);for(const m of instanzen(b.geos(),L))G.add(m);
  const w=M.kasten(),V=M.V;for(const s of [-1,1]){let x=s*700;while(R0.drin(x,R0.strZ(x)))x+=s;x-=s*3;const z=R0.strZ(x),y=heightAt(x,z),a=Math.atan2(R0.strZ(x+2)-R0.strZ(x-2),4);B.sperre=(B.sperre||[]).concat([[x,z]]);w.in(M.lage(x,y,z,-a+Math.PI/2),()=>{for(const u of [-2.9,2.9]){w.box('matt',.1,1.15,.1,u,.55,0,0xe8e6de);w.box('matt',.9,.08,.5,u,.05,0,0x4a4a4a)}for(let i=0;i<10;i++)w.box('matt',.6,.2,.04,-2.7+i*.6,.95,0,i%2?0xf1efe8:0xc62a20);w.box('matt',1.5,.6,.04,0,1.5,0,0xf1efe8)})}
  G.add(w.gruppe(true));grp.add(G)}
// ---------- Kacheln verwalten ----------
let ktX=1e9,ktZ=1e9;
function kacheln(x,z){ktX=x;ktZ=z;const ci=Math.floor((x-WE.x0)/K),cj=Math.floor((z-WE.z0)/K),dd=T=>Math.hypot(Math.max(Math.abs(T.x-B.px)-50,0),Math.max(Math.abs(T.z-B.pz)-50,0));B.px=x;B.pz=z;const r=9;
  for(let i=ci-r;i<=ci+r;i++)for(let j=cj-r;j<=cj+r;j++){const T=TK(i,j),d=dd(T),inn=i>=0&&j>=0&&i<WE.n&&j<WE.n;
    if(inn&&d<RW.fein[0]&&!T.fein&&!T.qf){T.qf=1;auftrag('f'+T.k,()=>dd(T),function*(){if(dd(T)<RW.fein[1])yield* feinGen(i,j,T);T.qf=0})}
    if(d<RW.baum[0]&&!T.baum&&!T.qb){T.qb=1;auftrag('b'+T.k,()=>dd(T)+(d>200?120:20),function*(){if(dd(T)<RW.baum[1])yield* baumGen(T);T.qb=0})}
    if(inn&&d<RW.boden[0]&&!T.boden&&!T.qg){T.qg=1;auftrag('g'+T.k,()=>dd(T)*1.2+5,function*(){if(dd(T)<RW.boden[1])yield* bodenGen(T);T.qg=0})}}
  let idx=false;for(const [k,T] of kach){const d=dd(T);if(T.fein&&d>RW.fein[1]){grp.remove(T.fein);T.fein.geometry.index=null;T.fein.geometry.dispose();T.fein=null;T.feinG=null;idx=true}if(T.baum&&d>RW.baum[1])baumWeg(T);if(T.boden&&d>RW.boden[1])T.boden=null;if(!T.fein&&!T.baum&&!T.boden&&!T.qf&&!T.qb&&!T.qg&&d>RW.baum[1])kach.delete(k)}if(idx)grobIndex()}
B.bodenNeu=(x,z,r)=>{R0.FERNE.leeren(x,z,r||10);for(const T of kach.values())if(Math.hypot(T.x-x,T.z-z)<(r||10)+75)T.boden=null;ktX=1e9};   // Bodenpflanzen neu setzen (nach dem Bau oder Abriss eines Gebäudes)
// ---------- Aufbau ----------
// Stämme und Büsche des Reviers merken: der Schießstand ersetzt treeGrid durch seine eigenen Bäume
function aufbau(){if(B.fertig){treeGrid=B.tg;bushGrid=B.bg;return}const t0=now();treeGrid=B.tg=new Map();bushGrid=B.bg=new Map();
  hausMasse();bodenMat=bodenMaterial();if(typeof JL!=='undefined')JL.patch(bodenMat,'g',{dirt:true});grobBauen();ringBauen();typenAnlegen();festBauen();atlasBauen();AT.namen.forEach((n,i)=>baumBacken(i));
  moorBauen();FRU.kf={value:new THREE.Vector4(24,30,82,96)};FRU.de={value:new THREE.Vector4(.8,56,92,10)};FRU.dh={value:.93};FRU.k0=25;
  {const g=new THREE.PlaneGeometry(1,1);g.translate(0,.5,0);const no=g.attributes.normal;for(let i=0;i<4;i++)no.setXYZ(i,0,1,0);const uv=new THREE.InstancedBufferAttribute(new Float32Array(6000*2),2);uv.setUsage(THREE.DynamicDrawUsage);g.setAttribute('zelle',uv);FRU.uv=uv;FRU.cap=6000;FRU.karte=new THREE.InstancedMesh(g,kartenMat(),FRU.cap);FRU.karte.instanceMatrix.setUsage(THREE.DynamicDrawUsage);FRU.karte.count=0;FRU.karte.frustumCulled=false;grp.add(FRU.karte)}
  for(const _ of feldGen(typeof JL!=='undefined'?JL.monat:9));deckeBauen();R0.SCHILF.bauen(grp);R0.FERNE.bauen(grp,{TYP,MASKE,auftrag,bodenFarbe:B.bodenFarbe,lampe:lampenLicht,neu:()=>{B.neu=true},stand:f=>FRU.nah[f.nr-1],licht:(x,z)=>ISLE.kanz.some(k=>isleClEll(k.cl,x,z)<1.02),imHaus:(x,z)=>lodgeFootW(x,z,1)||B.stellAn(x,z)||ISLE.kanz.some(k=>Math.hypot(x-k.x,z-k.z)<3)||!!B.hausAn(x,z,.7)});ortBauen();plaetzeBauen();wechselBauen();tafelBauen();grenzen();FRU.soll=FRU.mo;B.fertig=true;B.stat.aufbauMs=Math.round(now()-t0);
  if(typeof JL!=='undefined')JL.onMonat(()=>{// je Auftrag nur einer in der Schlange, der Monat wird erst beim Ausführen gelesen (ein Jahr schlafen = 12 Wechsel auf einmal)
    if(JL.monat===FRU.soll)return;FRU.soll=JL.monat;const da=k=>Q.some(q=>q.key===k);if(!da('feld'))auftrag('feld',()=>-1,()=>feldGen(JL.monat));if(!da('ferne'))auftrag('ferne',()=>0,()=>R0.FERNE.monat(JL.monat));if(!da('schilf'))auftrag('schilf',()=>0,()=>R0.SCHILF.monat(JL.monat));for(let i=0;i<AT.namen.length;i++)if(!da('bild'+i))auftrag('bild'+i,()=>1,function*(){baumBacken(i);yield})})}
// Einmal alles Nötige zur Grafikkarte schicken, solange das Ladebild steht (sonst ruckelt der erste Blick auf den Ort)
function aufwaermen(){try{const v=[];grp.traverse(o=>{if(o.isMesh||o.isPoints){v.push([o,o.visible,o.frustumCulled,o.isInstancedMesh?o.count:null]);o.visible=true;o.frustumCulled=false;if(o.isInstancedMesh&&!o.count)o.count=1}});const g=[B.ortG,B.ortF,B.pfostenG].map(q=>[q,q.visible]);for(const [q] of g)q.visible=true;
    const rt=new THREE.WebGLRenderTarget(16,16),old=renderer.getRenderTarget();try{renderer.setRenderTarget(rt);_thRender(scene,cam)}finally{renderer.setRenderTarget(old);rt.dispose();for(const [o,s,f,c] of v){o.visible=s;o.frustumCulled=f;if(c!=null)o.count=c}for(const [q,s] of g)q.visible=s}}catch(e){console.warn('Revier aufwärmen',e&&e.message)}}
// Nach verlorener Grafik: Baumbilder, Gras, Schilf und Bodenbild neu (js/bildschutz.js)
B.neuBacken=()=>{if(!B.fertig)return;if(MASKE.t){MASKE.t.generateMipmaps=true;MASKE.t.needsUpdate=true}AT.namen.forEach((n,i)=>baumBacken(i));R0.FERNE.neuBacken();R0.SCHILF.neuBacken();B.neu=true};
{const _d=disposeWorld;disposeWorld=function(){if(grp.parent)grp.parent.remove(grp);return _d.apply(this,arguments)}}
buildIsland=function(){R0.raster();heightAt=R0.hoeheAn;TG=null;const echt=typeof isfKitReady==='function'&&isfKitReady()&&FOREST.ready;
  if(typeof ISF!=='undefined'){ISF.on=false;ISF.types.length=0}grassMesh=null;water=null;mapImg=null;
  if(!echt){// Modelle noch nicht geladen: schlichter Boden, das Ladebild steht noch davor
    treeGrid=new Map();bushGrid=new Map();ground=new THREE.Mesh(new THREE.PlaneGeometry(2400,2400),new THREE.MeshLambertMaterial({color:0x667f34}));ground.rotation.x=-Math.PI/2;world.add(ground);isleAfterBuild();return}
  aufbau();world.add(grp);ground=grob.mesh;isleAfterBuild();B.sofort=true;L0.x=1e9};
// ---------- Takt ----------
const steht=()=>PL.onFoot===false&&PL.x!=null&&cam.position.z<4000?cam.position:cam.position;
function takt(){const an=B.fertig&&grp.parent&&isIsle();if(!an)return;const drin=typeof LODGE!=='undefined'&&LODGE.in;grp.visible=!drin;const p=drin?{x:lodgeDoorWorld().x,z:lodgeDoorWorld().z}:cam.position,t0=now();
  if(!B.warm&&started){B.warm=true}
  if(Math.abs(p.x)>3000||Math.abs(p.z)>3000)return;
  const sprung=Math.hypot(p.x-(B.lx==null?1e9:B.lx),p.z-(B.lz==null?1e9:B.lz))>70;B.lx=p.x;B.lz=p.z;
  if(sprung||B.sofort){// Ankunft (Start, Reisen, Aufwachen): Nähe sofort fertig bauen, dahinter läuft es verteilt
    B.sofort=false;WX=1e9;for(const e of FRU.nah){const f=e.f,d=Math.hypot(Math.max(f.b.x0-p.x,0,p.x-f.b.x1),Math.max(f.b.z0-p.z,0,p.z-f.b.z1));if(d<140&&!f.karten&&FRU.zelle[f.art])for(const _ of kartenListe(f));}kacheln(p.x,p.z);R0.FERNE.jetzt(p.x,p.z);const dd=q=>q.prio(),halt=now()+6000;while((lauf||Q.some(q=>dd(q)<(B.erst?170:900)))&&now()<halt)arbeiten(50);if(!B.erst){B.erst=true;sortieren();aufwaermen()}sortieren();B.stat.ankunftMs=Math.round(now()-t0);return}
  if(Math.hypot(p.x-ktX,p.z-ktZ)>12)kacheln(p.x,p.z);
  R0.FERNE.takt(p.x,p.z);
  if(Q.length||lauf)arbeiten(R0.FERNE.alt?B.BUDGET:B.BUDGET*.8);
  {const c=drin?p:cam.position;FR.U.uSp.value.set(c.x,c.z);{const o=R0.oBE(c.x,c.z),w=R0.BE.w;B.imFeld=o>w*12&&o<w*(w-12)&&!!(MASKE.id[o]||MASKE.id[o+10]||MASKE.id[o-10]||MASKE.id[o+10*w]||MASKE.id[o-10*w])}fenster(c.x,c.z);if((B.fernN=(B.fernN||0)+1)%20===0)fernBauten(c);if(!drin)nebel(Math.min(.1,(t0-(B.tN||t0))/1000));B.tN=t0;const f=typeof FZ!=='undefined'&&FZ.driving,A=FR.U.uAuto.value,m=FR.U.uAutoM.value;if(f){A.set(f.x,f.z,-Math.sin(f.h),-Math.cos(f.h));m.set(f.t.hw+.12,f.t.hl,0,1)}else m.w=0}
  if(!drin){const mv=Math.hypot(p.x-L0.x,p.z-L0.z),dy=Math.abs(Math.atan2(Math.sin(yaw-L0.yaw),Math.cos(yaw-L0.yaw))),fahr=typeof FZ!=='undefined'&&!!FZ.driving,jetzt=now();
    if(mv>(fahr?4:B.imFeld?1.4:3.5)||dy>.1||Math.abs(cam.fov-L0.fov)>.5||(B.neu&&jetzt-L0.t>450)||jetzt-L0.t>2500)sortieren()}
  if((lichtT-=1)<0){lichtT=12;licht();const d=Math.hypot(Math.max(R0.ORT.x0-p.x,0,p.x-R0.ORT.x1),Math.abs(p.z-R0.strZ(p.x))),zoom=cam.fov<35,nah=d<(zoom?520:230);B.ortG.visible=nah;B.ortF.visible=!nah;B.pfostenG.visible=Math.abs(p.z-R0.strZ(p.x))<420}
  const dt=now()-t0;if(B.MESS)B.MESS.push(dt);B.stat.max=Math.max(B.stat.max||0,dt)}
(function schleife(){try{takt()}catch(e){if(!B.fehler){B.fehler=e;console.error('Revier-Welt',e)}}requestAnimationFrame(schleife)})();
// Mais gibt Deckung: für Wild und Sicht zählt hoher Mais wie lichter Wald
{const _f=forestD;forestD=function(x,z){return B.maisHoch()&&(q=>q&&q.art==='mais'&&!(R0.FLUR&&R0.FLUR.platt(x,z)))(R0.ackerAn(x,z))||R0.SCHILF.an(x,z)&&!R0.SCHILF.platt(x,z)?.62:_f(x,z)}}
Object.assign(B,{grp,kach,Q,TYP,TL,AT,FRU,RW,MASKE,fenster,sortieren,arbeiten,kacheln,aufwaermen,feldGen,licht});return B;
})();
