'use strict';
// ===================== Revier: große Jagdlodge – nur im Revier =====================
// Fertiges Hausmodell aus lodge/daten/ (haus.json, haus.bin mit vorberechnetem Licht; nicht neu gebaut, nur eingebaut) auf dem Lodge-Grundstück der Gutsfelder.
// Vier Stufen: Sockel 15 Steine, Wände 15 Balken, Dach 15 Ziegel, Innenausbau je 5. Je Stufe ein Bauplan an der Kasse; Material darf ab dem ersten Plan gemischt und im Voraus kommen.
// Betreten, Licht, Bett (Kaminzimmer), Waffenschrank (Kaminzimmer, neben dem Bett; beide stecken im Hausmodell, siehe lodge/bau/), Schnellreise zur Hütte, Einrichten mit eigenen Präparaten (revier_praep.js). Fern: lodge/daten/fern.bin (bau/fern.py). Parkplatz: revier_parkplatz.js.
// Spielstand: revier.lodge = {v:1, p:Pläne, m:[Steine,Balken,Ziegel], f:fertige Stufen, auf:Aufstellung}, darf fehlen. Kein eigener globaler Name: REVIER.LODGE.
REVIER.LODGE=(()=>{
const R0=REVIER,H=R0.HAUS,D=R0.HANDEL,C=R0.KASSE,B=R0.WELTB,PR=REVIER_PREISE,$=id=>document.getElementById(id),fmt=n=>fmtD(Math.round(n)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),BASIS='models/lodge/';
const STUFE=['Sockel','Wände','Dach','Innenausbau'],BRAUCHT=[[15,0,0],[0,15,0],[0,0,15],[5,5,5]],JE=20,F=.7,G=3.1,X={BASIS};
const S=X.S={p:0,m:[0,0,0],f:0,auf:{}};let zeig=0;                              // zeig: sichtbarer Baufortschritt 0…4
const summe=D.summe,rest=()=>S.p&&S.f<4?S.m.map(n=>Math.max(0,JE-n)):[0,0,0],fertig=()=>S.f>=4;
// Kann die nächste Stufe wachsen? Plan gekauft, Stufe davor fertig, Material für alle Stufen bis dahin da
const soll=n=>[0,1,2].map(k=>BRAUCHT.slice(0,n).reduce((s,b)=>s+b[k],0)),kann=n=>n<4&&S.p>n&&soll(n+1).every((q,k)=>S.m[k]>=q);
X.rest=rest;X.kann=kann;X.fertig=fertig;
// ---------- Platz ----------
// Vorderseite (+z im Haus) schaut nach Norden zur Landstraße (−z in der Welt). Alles rechnet mit e.welt/e.lokal, nur die Stellplätze stehen in Weltmaßen: vor dem Zaun, Zufahrt läuft an ihrem Ende entlang.
const PLATZ=R0.PLAETZE.find(p=>p.id==='lodge'),e=H.neu({id:'lodge',typ:'lodge',name:'Jagdlodge',x:PLATZ.x,z:PLATZ.z+11,ry:Math.PI,eigen:true,leer:true,festY:true});X.e=e;
H.FL.lodge=[-15.4,14.9,-6,10.2];const HALT=[{x0:-15.4,x1:14.9,z0:-6,z1:8.6,y0:-.5,y1:3}];
const LAG=[[-19.6,7],[-19.6,9.6],[-19.6,12.2]],LP=e.welt(-19.6,9.6),VH=e.welt(0,12),STELL=R0.PARKPLATZ.STELL;X.STELL=STELL;X.LP=LP;
let SOL=null;const RAMPE=1.55+.262;
const extra=[{x0:-7,x1:-5.76,z0:-2.95,z1:-.55,y0:.7,y1:2.4}];   // unter der Treppe
const BODEN=[{x0:-7.45,x1:7.45,z0:-5.6,z1:8.6,y:F},{x0:-15.1,x1:-7,z0:-4.1,z1:6.75,y:F},{x0:7,x1:14.5,z0:-4.5,z1:4.7,y:F}];
e.A={daten:{boeden:[]},hindernisse:()=>e.leer?[]:fertig()&&SOL?SOL:HALT,licht(){return e.A},schatten(){return e.A},weg(){},fortschritt(){}};e.nah=new THREE.Group();   // nah: nur damit das Laufen das Haus findet
// Böden, Stufen, Treppe und Galerie (aus dem Testmodell); null = Gelände
e.boden=(x,z,y)=>{if(!fertig())return null;let b=null;const t=h=>{if(h<=y+.5&&(b==null||h>b))b=h};if(Math.abs(x)<7.45&&z>-5.6&&z<5.95||x>-15.1&&x<-7&&z>-4.1&&z<3.7||x>7&&x<14.5&&z>-4.5&&z<4.7)t(F);
  if(Math.abs(x)<7.42&&z>5.8&&z<8.6||x>-13.25&&x<-7.3&&z>3.8&&z<6.75)t(F-.03);if(Math.abs(x)<1.86&&z>=8.6&&z<10.15)t(Math.max(.02,(F-.05)*(1-(z-8.6)/1.45)));
  if(x<-5.62&&x>-7.05&&z<RAMPE&&z>-2.95)t(F+G*Math.min(1,(RAMPE-z)/(RAMPE+2.9)));if(z<-2.85&&z>-5.6&&Math.abs(x)<7.1)t(F+G);return b};
e.innen=p=>fertig()&&(Math.abs(p.x)<7.2&&p.z>-5.6&&p.z<5.55||p.x>-15&&p.x<-7&&p.z>-4&&p.z<3.6||p.x>7&&p.x<14.4&&p.z>-4.4&&p.z<4.6);
const drin=()=>H.drin===e;X.drin=drin;
e.fort=()=>[S.f>=1?1:0,S.f>=2?1:0,S.f>=3?1:0];                                 // Dach auf der Karte erst ab Stufe 3
// ===================== Aussehen =====================
// Der Shader des Hauses rechnet in linearem Licht; das Spiel gibt ohne Umrechnung aus. Belichtung, Filmkurve und sRGB stecken deshalb hier im Material (vor dem Nebel).
const U={uTag:{value:new THREE.Color(1,1,1)},uLampe:{value:new THREE.Color()},uZeit:{value:0},uAbend:{value:0},uL:{value:new THREE.Vector3()},uFlack:{value:1},uHI:{value:new THREE.Matrix3()},uBI:{value:2},uBA:{value:.9},uNacht:{value:new THREE.Color(1,1,1)},uRoh:{value:0}};X.U=U;
const TON='vec3 lgTon(vec3 c,float b){c*=b/.6;mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=a*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return pow(clamp(o*c,0.,1.),vec3(1./2.2));}\n';
const INNEN='float lgInnen(vec3 p){float ax=abs(p.x),h=ax<7.2?12.2-ax*.62:6.1-abs(p.z)*.55;bool r=ax<7.02&&abs(p.z)<5.52||p.x<-7.&&p.x>-15.02&&p.z>-4.02&&p.z<3.62||p.x>7.&&p.x<14.42&&p.z>-4.42&&p.z<4.62;return r&&p.y>.66&&p.y<h?1.:0.;}\n';
// innen=true: Präparate (nie Sonne, immer Innen-Belichtung) · false: Hausteile, je Stelle innen oder außen
function ausgabe(s,innen){let f=s.fragmentShader;Object.assign(s.uniforms,{uBI:U.uBI,uBA:U.uBA,uNacht:U.uNacht});
  const teil=THREE.ShaderChunk.lights_fragment_begin.replace('irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometry );','');const i=teil.indexOf('NUM_DIR_LIGHTS > 0'),neu=teil.slice(0,i)+teil.slice(i).replace('RE_Direct(','directLight.color*='+(innen?'0.':'2.8*(1.-lgI)')+';\nRE_Direct(');
  f=f.replace('#include <lights_fragment_begin>',neu);if(innen)f=f.replace(teil,neu);
  f='uniform float uBI,uBA;uniform vec3 uNacht;\n'+(innen?'':'varying vec3 vHP;\n'+INNEN)+TON+f.replace('#include <tonemapping_fragment>','gl_FragColor.rgb=lgTon(gl_FragColor.rgb,'+(innen?'uBI':'mix(uBA,uBI,lgI)')+');').replace('#include <encodings_fragment>','');
  if(!innen){f=f.replace('void main() {','void main() {\nfloat lgI=lgInnen(vHP);');s.vertexShader='varying vec3 vHP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHP=position;').replace('#include <shadowmap_vertex>',THREE.ShaderChunk.shadowmap_vertex.replace(/directionalLightShadows\[ i \]\.shadowNormalBias/g,'.32'))}
  s.fragmentShader=f}
const TL=new THREE.TextureLoader(),TC={},T=(f,srgb,rep=true)=>{if(TC[f])return TC[f];const t=TC[f]=TL.load(BASIS+'daten/'+f);if(srgb)t.encoding=THREE.sRGBEncoding;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
const MA={stamm:['stamm','stamm_n',.8,.9,.35],eiche:['eiche','eiche_n',.5,.6,.8],dielen:['dielen','dielen_n',.42,.8,.9],fels:['fels','fels_n',.9,.9,.2],putz:['putz','putz_n',.95,.7,.05],leder:['leder','leder_n',.38,.55,1],hirn:['hirn',null,.85,0,.2],teppich:['teppich',null,1,0,0],bild0:['bild0',null,.6,0,.4],bild1:['bild1',null,.6,0,.4],eisen:[null,null,.45,0,1.4],messing:[null,null,.3,0,2.4],stoff:[null,null,.95,0,.05],laub:[null,null,.7,0,.35],erde:['erde','erde_n',1,1,0],glut:[null,null,1,0,0],schirm:[null,null,1,0,0]};
const FARBE={eisen:0x25252a,messing:0xc79a48,stoff:0xd2c3a0,laub:0x41602a,glut:0x2a1208,schirm:0xf2dcae};
function mat(k){const [c,n,r,ns,gl]=MA[k],m=new THREE.MeshStandardMaterial({color:FARBE[k]||0xffffff,roughness:r,metalness:0});if(c)m.map=T(c+'.jpg',true,!/bild|teppich/.test(k));if(n){m.normalMap=T(n+'.jpg');m.normalScale.set(ns,ns)}if(k==='laub'||k==='schirm'||k==='stoff')m.side=THREE.DoubleSide;
  const u={uTs:{value:1}};m.userData.u=u;m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uTag:U.uTag,uLampe:U.uLampe,uL:U.uL,uZeit:U.uZeit,uFlack:U.uFlack,uRoh:U.uRoh},u);
    s.vertexShader='attribute vec3 aT;attribute vec4 aB;varying vec3 vT;varying vec4 vB;varying vec3 vGN;uniform float uTs;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvT=aT*uTs;vB=aB;vGN=normalMatrix*normal;');
    s.fragmentShader='varying vec3 vT;varying vec4 vB;varying vec3 vGN;uniform vec3 uTag,uLampe,uL;uniform float uZeit,uFlack,uRoh;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vT;')
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   {vec3 gn=normalize(vGN)*(gl_FrontFacing?1.:-1.);float re=clamp(1.+1.15*dot(normal-gn,uL),.25,1.9);
   vec3 tg=uTag*mix(uNacht,vec3(1.),lgI),irr=vB.rgb*vB.rgb*2.2*tg+vB.a*vB.a*5.*uLampe;irr+=.026*tg+lgI*uRoh*uTag*uNacht;irr=pow(irr,vec3(.72))*.74*re;
   reflectedLight.indirectDiffuse+=irr*material.diffuseColor;
   vec3 V=normalize(vViewPosition);float fr=pow(1.-clamp(dot(normal,V),0.,1.),4.);vec3 rv=reflect(-V,normal);float hot=pow(clamp(dot(rv,normalize(vec3(uL.xy*1.1,.55))),0.,1.),${(2+18*(1-r)).toFixed(1)});
   reflectedLight.indirectSpecular+=irr*(fr*.32+hot*.30)*${gl.toFixed(2)}*${k==='messing'?'vec3(1.,.74,.36)':'vec3(1.)'};}`)
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+(k==='schirm'?'totalEmissiveRadiance+=uLampe*vec3(1.,.86,.62)*(.8+.5*pow(abs(dot(normalize(vGN),normalize(vViewPosition))),1.5));':k==='glut'?'totalEmissiveRadiance+=vec3(2.6,.55,.08)*vT*uFlack*(.7+.3*sin(uZeit*3.+vViewPosition.x*30.));':''));ausgabe(s,false)};
  m.customProgramCacheKey=()=>'lg_'+k;return m}
const glasMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:U,vertexShader:'varying vec3 vP,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`varying vec3 vP,vN;uniform float uAbend;void main(){vec3 V=normalize(vP-cameraPosition),N=normalize(vN);bool inn=dot(V,N)>0.;if(inn)N=-N;float c=clamp(-dot(V,N),0.,1.);vec3 R=reflect(V,N);float f=.03+.97*pow(1.-c,5.);float wo=smoothstep(.0,.5,R.y+.12*sin(R.x*9.+sin(R.z*7.)));
 vec3 day=mix(vec3(.10,.15,.09),vec3(.62,.74,.86),wo),eve=mix(vec3(.012,.018,.026),vec3(.10,.12,.2),wo);vec3 col=mix(day,eve,uAbend);if(inn)f*=.35;float streak=.012*smoothstep(.4,1.,sin(vP.x*1.3+vP.y*2.1+vP.z*1.3));gl_FragColor=vec4(pow(col,vec3(1./2.2)),clamp(f+.022+streak,0.,.85));}`});
function flamme(x,y,z,s,ry){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:2,uniforms:{uZeit:U.uZeit,o:{value:x*3.1+ry}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform float uZeit,o;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec2 p=u;float t=uZeit*1.7+o;p.x+=(n(vec2(u.x*3.+o,u.y*3.-t*1.6))-.5)*.34*u.y;float a=abs(p.x-.5)*2.;float z=n(vec2(p.x*6.+o,p.y*2.6-t*2.2))*.62+n(vec2(p.x*13.,p.y*5.-t*3.6))*.38;float hh=(1.-a*a)*(.45+.55*n(vec2(p.x*5.+o*3.,t*.5)));float f=smoothstep(0.,.42,hh*(1.05-.1*a)-p.y+(z-.5)*.62*(.3+p.y));f*=smoothstep(0.,.10,u.y+.04)*smoothstep(0.,.12,u.x)*smoothstep(0.,.12,1.-u.x);
 vec3 c=mix(vec3(.9,.16,.02),vec3(1.,.62,.16),smoothstep(.2,.8,f));c=mix(c,vec3(1.,.92,.6),smoothstep(.75,1.,f)*(1.-p.y));gl_FragColor=vec4(c*f,1.);}`});
  const o=new THREE.Mesh(new THREE.PlaneGeometry(s,s*.86),m);o.position.set(x,y+s*.40,z);o.rotation.y=ry;o.renderOrder=6;o.updateMatrix();o.matrixAutoUpdate=false;return o}
// ---------- Laden ----------
const NA=new THREE.Group(),FE=new THREE.Group(),PA=new THREE.Group();NA.name='rv_lodge';FE.name='rv_lodge_fern';PA.name='rv_lodge_paletten';const meta={},netze=[];let feuer=null,fern=0,haus=0,hausT=0,fernT=0;X.netze=netze;X.meta=meta;
const warte=()=>new Promise(r=>requestAnimationFrame(()=>r()));
const NURSCH=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:THREE.DoubleSide}),FARBM=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),FGLAS=new THREE.MeshLambertMaterial({polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2,color:0x2c3840,emissive:0xffa850,emissiveIntensity:0,side:THREE.DoubleSide});
async function fernLaden(){fern=1;const b=await (await fetch(BASIS+'daten/fern.bin')).arrayBuffer(),n=new DataView(b).getUint32(0,true),K=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n;
  for(const p of K){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(b,o+p.p,p.nv*3),3));g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(b,o+p.c,p.nv*4),4,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(b.slice(o+p.i,o+p.i+p.ni*2)),1));g.computeVertexNormals();
    const TEIL=p.k==='glas'?[1,2]:[0],I=g.index.array,O=g.attributes.position;for(const fl of TEIL){let q=g;if(fl){const a=[];for(let i=0;i<I.length;i+=3)if((Math.abs(O.getX(I[i]))>7.2)===(fl===2))a.push(I[i],I[i+1],I[i+2]);q=g.clone();q.setIndex(a)}
    const m=new THREE.Mesh(q,fl?FGLAS:FARBM);m.userData.stufe=p.stufe;m.userData.fluegel=fl;m.userData.eigenM=m.material;m.castShadow=p.k!=='glas';m.receiveShadow=false;m.matrixAutoUpdate=false;FE.add(m)}}
  fern=2;FE.updateMatrixWorld(true)}
// ?v= hochzählen, wenn haus.json/haus.bin neu erzeugt sind (sonst mischt der Zwischenspeicher alt und neu)
async function hausLaden(){haus=1;const [m,b]=await Promise.all([fetch(BASIS+'daten/haus.json?v=3').then(r=>{if(!r.ok)throw Error('haus.json '+r.status);return r.json()}),fetch(BASIS+'daten/haus.bin?v=3').then(r=>{if(!r.ok)throw Error('haus.bin '+r.status);return r.arrayBuffer()})]);
  if(b.byteLength<m.size*.98)throw Error('haus.bin unvollständig');const MC={},L=[];
  for(const p of m.parts){if(p.k==='gras')continue;const g=new THREE.BufferGeometry(),n=p.nv,q=new Uint16Array(b,p.p,n*3),P=new Float32Array(n*3);for(let i=0;i<n*3;i++){const d=i%3;P[i]=q[i]/65535*p.ex[d]+p.lo[d]}g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(b,p.n,n*3),3,true));
    const uv=new Uint16Array(b,p.u,n*2),f=new Float32Array(n*2);for(let i=0;i<n*2;i++)f[i]=uv[i]/65535*p.us;g.setAttribute('uv',new THREE.BufferAttribute(f,2));g.setAttribute('aT',new THREE.BufferAttribute(new Uint8Array(b,p.t,n*3),3,true));g.setAttribute('aB',new THREE.BufferAttribute(new Uint8Array(b,p.b,n*4),4,true));
    g.setIndex(new THREE.BufferAttribute(p.w===4?new Uint32Array(b,p.i,p.ni):new Uint16Array(b,p.i,p.ni),1));
    const glas=p.k==='glas',M=glas?glasMat:(MC[p.k]&&MC[p.k].userData.u.uTs.value===p.ts?MC[p.k]:(MC[p.k]=mat(p.k)));if(!glas)M.userData.u.uTs.value=p.ts;const o=new THREE.Mesh(g,M);o.name=p.k;o.userData.st=p.st;o.userData.raum=p.r||0;if(glas)o.renderOrder=5;else o.receiveShadow=true;o.matrixAutoUpdate=false;L.push(o);await warte()}
  SOL=m.SOL.map(s=>({x0:s[0],x1:s[1],z0:s[2],z1:s[3],y0:s[4],y1:s[5]===.25?.66:s[5]})).concat(extra);
  feuer=new THREE.Group();for(const d of [-.12,0,.12])feuer.add(flamme(d*.6,F+.14,-4.86+d,1.02,d*2));for(const d of [-.1,0,.1])feuer.add(flamme(-14.56+d,F+.12,-.2+d*.6,.84,Math.PI/2+d*2));
  Object.assign(meta,m);for(const o of L){NA.add(o);netze.push(o)}NA.add(feuer);NA.updateMatrixWorld(true);haus=2;stand()}
// Dreiecke je Stufe zeigen; innen: Innenausbau (Stufe 4) nur in der Nähe
// raum: 2 = alles, 1 = Außenseite und Halle, 0 = nur die Außenseite. Fehlt ein Raum, schließen dunkle Scheiben (abends leuchtend) und ein dunkler Eingang das Haus
let innen=true,raum=2,standK='';function stand(){const n=Math.floor(zeig+1e-6),t=zeig-n,k=zeig.toFixed(3)+innen+raum+haus;if(k===standK)return;standK=k;for(const o of netze){const s=o.userData.st,bis=i=>i<=0?0:s[i-1];let q;if(n>=4)q=innen?s[3]:s[2];else{q=bis(n);q+=Math.floor((bis(n+1)-q)*t/3)*3}o.geometry.setDrawRange(0,q);o.visible=q>0&&(o.userData.raum<=raum||n<4)}if(feuer)feuer.visible=n>=4&&innen&&raum>0}
// ---------- Licht, Zeit, Nah/Fern ----------
let bel=0,letzt=0;const vL=new THREE.Vector3();
function licht(dt){const a=H.abendlicht(),k=1-a;U.uZeit.value=(U.uZeit.value+dt)%1000;U.uAbend.value=a;U.uTag.value.setRGB(1+(.11-1)*a,1+(.125-1)*a,1+(.20-1)*a);
  const fl=.92+.1*Math.sin(U.uZeit.value*7.3)*Math.sin(U.uZeit.value*4.1)+.04*Math.sin(U.uZeit.value*17);U.uFlack.value=fl;const lk=fertig()?(.60+.62*a)*(1+.045*(fl-.92)*5*a):0;U.uLampe.value.setRGB(lk,.70*lk,.42*lk);
  // draußen folgt das Haus der Helligkeit des Spiels (Himmelslicht), drinnen der eigenen Belichtung
  const hl=typeof hemi!=='undefined'?hemi:X.himmel||(X.himmel=scene.children.find(o=>o.isHemisphereLight)),q=hl?clamp(hl.intensity/.9,.02,1.2):1;U.uNacht.value.setScalar(clamp(q/(.35+.65*k),.05,1.2));
  const iz=drin()||X.ein?2.2-.75*a:1.35-.1*a;bel=bel?bel+(iz-bel)*Math.min(1,dt*2.2):iz;U.uBI.value=bel;U.uBA.value=.9+.45*a;
  FGLAS.emissiveIntensity=fertig()?a*.75:0;U.uRoh.value=zeig<3?.55*(3-Math.max(2,zeig))+.12:zeig<4?.12*(4-zeig):0;}   // Rohbau ohne Dach: Tageslicht fällt bis auf den Boden
function vorBild(){if(!NA.visible||!NA.parent)return;cam.updateMatrixWorld();vL.set(.45,.75,.55).transformDirection(e.G.matrixWorld).transformDirection(cam.matrixWorldInverse);U.uL.value.copy(vL)}
let schildG=null,schildK='';
function schilder(){const da=R0.besitz.has('guts');if(B.lodgeS)B.lodgeS.visible=da&&!S.p;const k=S.p&&da?(fertig()?'f':'b'):'';if(k===schildK)return;schildK=k;if(schildG){schildG.parent.remove(schildG);schildG=null}if(!k)return;const p=PLATZ,x=p.x+9.5,z=p.z-p.d/2-1.6;schildG=k==='f'?R0.M.holzschild('Deine Jagdlodge','Willkommen'):R0.M.holzschild('Baustelle','Jagdlodge');schildG.position.set(x,heightAt(x,z)-.06,z);schildG.rotation.y=Math.PI-.12;schildG.traverse(o=>{o.castShadow=o.isMesh});isleG.add(schildG);schildG.updateMatrixWorld(true)}
// Pflöcke mit Band, solange noch nichts steht
let band=null;function bandZeigen(){const an=S.p>0&&!S.f&&zeig<=0;if(an&&!band){const b=R0.M.kasten(),X0=-15.6,X1=15.1,Z0=-6.3,Z1=10.4;for(const x of [X0,X1])for(const z of [Z0,Z1])b.box('holz',.08,1.2,.08,x,.45,z,0xb48a58);
    for(let i=0;i<31;i++)for(const z of [Z0,Z1])b.box('matt',(X1-X0)/31,.07,.012,X0+(i+.5)*(X1-X0)/31,.85,z,i%2?0xf1efe8:0xc62a20);for(let i=0;i<17;i++)for(const x of [X0,X1])b.box('matt',.012,.07,(Z1-Z0)/17,x,.85,Z0+(i+.5)*(Z1-Z0)/17,i%2?0xf1efe8:0xc62a20);band=b.gruppe(true);e.G.add(band);band.updateMatrixWorld(true)}if(band)band.visible=an}
// Material neben der Baustelle: alles, was noch nicht verbaut ist
let palK='';function paletten(){const u=soll(S.f),m=S.m.map((n,k)=>Math.max(0,n-u[k])),k=m.join();if(k===palK)return;const N=['palette_steine','palette_holz','palette_ziegel'];if(summe(m)&&!X.palDa){if(!X.palL){X.palL=1;Promise.all(N.concat(N.map(n=>n+'_teil')).map(n=>GEBAEUDE[n].laden())).then(()=>{X.palDa=true},()=>{X.palL=0})}return}
  palK=k;for(const c of PA.children.slice()){if(c.userData.gebaeude)c.userData.gebaeude.weg();PA.remove(c)}e.palX=[];m.forEach((n,k)=>{if(!n)return;const G=GEBAEUDE[N[k]+(n<=10?'_teil':'')].bauen({schatten:!!sun.castShadow});G.position.set(LAG[k][0],.01,LAG[k][1]);G.rotation.y=Math.PI/2;PA.add(G);e.palX.push({x0:LAG[k][0]-.6,x1:LAG[k][0]+.6,z0:LAG[k][1]-1.1,z1:LAG[k][1]+1.1,y0:0,y1:1})});PA.updateMatrixWorld(true);e.extra=e.palX}
// Kiesplatz (revier_parkplatz.js) mit Zaun, Holzstapel und Laterne, sobald die Lodge fertig ist
let stellG=null;function stellen(){if(!fertig()){if(stellG)stellG.visible=false;e.extra=e.palX||[];return}if(!stellG){stellG=R0.PARKPLATZ.bauen(f=>TL.load(BASIS+'daten/'+f,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true}));isleG.add(stellG);X.platzH=R0.PARKPLATZ.hindernisse(e)}stellG.visible=Math.hypot(cam.position.x+24,cam.position.z+446)<(cam.fov<35?520:260);e.extra=X.platzH;R0.PARKPLATZ.takt(H.abendlicht())}
// dunkler Eingang, solange die Halle nicht gezeichnet wird
let tuerM=null;function tuer(an){if(!an&&!tuerM)return;if(!tuerM){tuerM=new THREE.Mesh(new THREE.PlaneGeometry(2.1,2.45),new THREE.MeshLambertMaterial({color:0x17120d,emissive:0xffa850,emissiveIntensity:0}));tuerM.position.set(0,F+1.22,5.72);NA.add(tuerM);tuerM.updateMatrixWorld(true)}tuerM.visible=an;tuerM.material.emissiveIntensity=FGLAS.emissiveIntensity*.28}
let langT=0;function takt(dt){if(!B.fertig||typeof isleG==='undefined')return;const G0=e.G;if(!e.y0){e.y0=1;e.y=heightAt(e.x,e.z);H.stellen(e);G0.add(NA);G0.add(FE);G0.add(PA);NA.visible=FE.visible=false;G0.updateMatrixWorld(true);U.uHI.value.setFromMatrix4(new THREE.Matrix4().copy(G0.matrixWorld).invert())}
  const c=cam.position,z=cam.fov<35?2.2:1,d=Math.hypot(c.x-e.x,c.z-e.z);if(G0.parent!==isleG)isleG.add(G0);
  if((langT-=dt)<0){langT=.3;schilder();bandZeigen();paletten();stellen();PA.visible=d<260}
  if(zeig<S.f)zeig=S.f;if(kann(S.f)){if(zeig===S.f)freiRaeumen();zeig=Math.min(S.f+1,zeig+dt/(S.f===3?7:5));if(zeig>=S.f+1-1e-6)stufeFertig()}
  e.leer=!(S.f||zeig>0);
  if(!S.f&&zeig<=0){NA.visible=FE.visible=false;return}
  if(!fern&&d<900&&performance.now()>fernT)fernLaden().catch(x=>{fern=0;fernT=performance.now()+5000;console.warn('Lodge fern',x)});if(!haus&&d<250&&performance.now()>hausT)hausLaden().catch(x=>{haus=0;hausT=performance.now()+5000;console.warn('Lodge nicht geladen, neuer Versuch',x)});
  const nah=haus===2&&!X.nurFern&&(d<(NA.visible?135:115)*z);if(nah){innen=d<(innen?72:62)*z;const h=raum>0?1.12:1,f=raum>1?1.12:1;raum=!fertig()||drin()||X.ein||d<21*z*f?2:d<33*z*h?1:0}NA.visible=nah;stand();tuer(nah&&fertig()&&raum===0);
  if(fern===2){FE.visible=d<1400;for(const m of FE.children){const g=m.userData.eigenM===FGLAS;m.visible=m.userData.stufe<=zeig+.001&&!(nah&&g&&(!fertig()||raum>=m.userData.fluegel));m.material=nah&&!g?NURSCH:m.userData.eigenM;m.castShadow=!g&&d<150&&!!sun.castShadow}}
  if(nah)licht(dt);if(fertig())FGLAS.emissiveIntensity=H.abendlicht()*.75;
  if(fertig()&&nah&&d<62&&!X.pLaeuft)praepStart();if(X.PR)sichtbar(nah?d:1e9)}
X.takt=takt;
{let l=0;const _r=renderer.render;renderer.render=function(s,c){if(s===scene&&c===cam&&started&&isIsle()){H.wildSicht();try{const t=performance.now(),dt=Math.min(.05,(t-l)/1000||.016);l=t;try{takt(dt);if(X.ein&&X.PR){const v=cam.position.clone();X.PR.kamera(dt)}vorBild()}catch(x){if(!X.fehler){X.fehler=x;console.error('Lodge',x)}}return _r.apply(this,arguments)}finally{H.wildZurueck()}}return _r.apply(this,arguments)}}
function stufeFertig(){S.f++;zeig=S.f;if(S.f===1)allesRaus();standK='';D.dirty();msg(S.f>=4?'Deine Jagdlodge ist fertig! Die Tür steht offen – komm rein.':STUFE[S.f-1]+' fertig! '+(S.p>S.f?restText():'Den nächsten Bauplan („'+STUFE[S.f]+'“) gibt es an der Kasse im Werkstoffhof.'),5);saveSoon('lodge')}
// Bevor der Sockel wächst: Fahrzeuge vom Bauplatz auf die Stellplätze, der Spieler vor das Haus
const imWeg=(x,z)=>{const p=e.lokal(x,z);return p.x>-16.4&&p.x<16&&p.z>-7&&p.z<11.5};
function parken(f){const i=Math.max(0,['quad','carry','truck'].indexOf(f.id)),p=STELL[i];f.x=p[0];f.z=p[1];f.h=Math.PI;f.v=0;vehPose(1,f)}
function freiRaeumen(){if(S.f)return;for(const f of FZ.list)if(f.ready&&imWeg(f.x,f.z))parken(f);if(PL.onFoot&&imWeg(PL.x,PL.z)&&!FZ.driving){const p=e.welt(0,13);PL.x=p.x;PL.z=p.z;H.stand=null}}
// ---------- Schnee, Karte ----------
if(typeof SCHNEEFREI!=='undefined')SCHNEEFREI.quellen.push(()=>S.f>=3&&fern===2?[{key:'haus_lodge',G:e.G,modell:FE}]:[]);
{const _r=mapRender;mapRender=function(){const r=_r.apply(this,arguments);if(isIsle()&&S.p&&R0.besitz.has('guts')){const [px,py]=mapW2S(e.x,e.z),n=fertig()?'Jagdlodge':'Baustelle Jagdlodge',x=$('mapCv').getContext('2d');drawLodgeIcon(x,px,py,clamp(.8+MAPV.z*.5,1,1.6)*1.1);
  if(MAPV.z>.42){x.save();x.font='600 14px "Barlow Condensed",sans-serif';x.textAlign='center';x.lineWidth=3;x.strokeStyle='rgba(0,0,0,.75)';x.strokeText(n,px,py+24);x.fillStyle='#fff6ea';x.fillText(n,px,py+24);x.restore()}
  MAPV.pins.push({t:'rvLodge',px,py,name:n,x:e.x,z:e.z})}return r}}
// ===================== Bauen und Kaufen =====================
const dem=D.dem,nenn=D.nenn;function restText(){const n=summe(rest()),f=D.bestesFz();return n?'Noch '+n+' von '+JE*3+' Paketen'+(f?', etwa '+nenn(Math.ceil(n/D.CAP[f.id]))+' '+dem(f):''):S.f>=4?'Alles ist verbaut':'Alles Material ist da'}
X.restText=restText;D.mehr.push(()=>S.p&&S.f<4?rest():null);
C.baustellen.push(()=>summe(rest())?[{name:'Jagdlodge',m:rest(),von:JE*3}]:[]);
C.extraPlaene.push({zeile(){const guts=R0.besitz.has('guts'),sp=C.sperre('lodge');let h='<h3>Jagdlodge<span class="sub">auf den Gutsfeldern</span></h3>';
    STUFE.forEach((n,i)=>{const b=BRAUCHT[i],t=b.map((q,k)=>q?q+' '+D.ART[k][0]:'').filter(Boolean).join(', ');h+=C.zeile((i+1)+'. '+n,t,S.p>i?'<button disabled>gekauft ✓</button>':sp?'<button disabled>🔒 '+(sp.lv?'ab Level '+sp.lv:sp.name||'Forschung')+'</button>':!guts?'<button disabled>erst Gutsfelder</button>':S.p<i?'<button disabled>der Reihe nach</button>':'<button class="buy" data-a="lodge" data-k="'+i+'"'+(SH.money<PR.lodgePlan?' disabled':'')+'>'+fmt(PR.lodgePlan)+'</button>')});return h},
  klick(a,k){if(a==='lodge'&&+k===S.p&&R0.besitz.has('guts')&&!C.sperre('lodge')&&D.zahlen(PR.lodgePlan)){S.p++;D.dirty();msg(S.p===1?'Bauplan gekauft – das Grundstück liegt auf den Gutsfeldern. Du darfst schon alles Material bringen.':'Bauplan „'+STUFE[S.p-1]+'“ gekauft',4);saveSoon('lodge')}}});
const amBau=()=>S.p>0&&S.f<4&&(Math.hypot(PL.x-LP.x,PL.z-LP.z)<20||Math.hypot(PL.x-VH.x,PL.z-VH.z)<17),bauFz=()=>FZ.list.filter(f=>f.ready&&f.owned&&!f.driving&&D.geladen(f.id)&&(fzDist(f,LP.x,LP.z)<24||fzDist(f,VH.x,VH.z)<20));
function bringen(m){let n=0;for(let k=0;k<3;k++){const q=Math.min(m[k],JE-S.m[k]);S.m[k]+=q;m[k]-=q;n+=q}return n}
X.abladen=function(){let n=0;for(const f of bauFz())n+=bringen(D.S.lad[f.id]);if(!n){msg('Kein passendes Material hier – fahr mit dem beladenen Fahrzeug an die Baustelle',3);return 0}langT=0;D.dirty();const w=!kann(S.f)&&S.f<4&&S.p===S.f?' Für „'+STUFE[S.f]+'“ fehlt noch der Bauplan.':'';msg(n+' Pakete abgeladen – '+restText()+'.'+w,4);saveSoon('lodge');return n};
// Baumaterial von einer gelieferten Palette (bestellung.js): nur wenn sie nah an der Baustelle liegt und man selbst dort steht
X.direktNah=(x,z)=>amBau()&&(Math.hypot(x-LP.x,z-LP.z)<30||Math.hypot(x-VH.x,z-VH.z)<26);
X.direkt=function(m){const n=bringen(m);if(!n)return 0;langT=0;D.dirty();msg(n+' Pakete verbaut – '+restText()+'.',4);return n};
function fenster(){H.auf(()=>{if(!amBau())return null;const fz=bauFz(),n=fz.reduce((s,f)=>s+D.geladen(f.id),0),r=summe(rest());let h='<div class="row"><h2>Baustelle Jagdlodge</h2><button class="x" data-a="zu">✕ Schließen</button></div><div class="row"><div class="bar"><b style="width:'+Math.round((60-r)/60*100)+'%"></b></div><span>'+(60-r)+' / 60</span></div><div class="sub">'+restText()+'</div>'+(r?'<button class="big" data-a="ab"'+(n?'':' disabled')+'>Material abladen'+(n?' ('+n+' Pakete geladen)':'')+'</button>':'');
    D.ART.forEach(([a],k)=>{h+='<div class="it"><div class="t"><b>'+a+'</b></div><div class="geld">'+S.m[k]+' von '+JE+'</div></div>'});
    STUFE.forEach((a,i)=>{const u=soll(i+1),f=u.map((q,k)=>Math.max(0,q-S.m[k])),t=S.f>i?'fertig ✓':zeig>i?'wird gebaut …':[S.p>i?'':'Bauplan fehlt (Kasse, '+fmt(PR.lodgePlan)+')',f.map((q,k)=>q?'noch '+q+' '+D.ART[k][0]:'').filter(Boolean).join(', ')].filter(Boolean).join(' · ')||'wartet auf die Stufe davor';h+='<div class="it"><div class="t"><b>'+(i+1)+'. '+a+'</b><div class="sub">'+t+'</div></div></div>'});
    return h},a=>{if(a==='ab')X.abladen()})}
X.fenster=fenster;
H.ziele.push(()=>{if(!amBau()||WK.carry||KIRRUNG.carry)return [];const L=[];if(bauFz().length&&summe(rest()))L.push({label:'Material abladen',tun:()=>X.abladen()});L.push({label:'Baustelle Jagdlodge',tun:fenster});return L});
// ===================== In der Lodge =====================
const drinnen=f=>{LODGE.in=true;try{return f()}finally{LODGE.in=false}};
function reiseFrei(){if(typeof STUT!=='undefined'&&STUT.on){msg('Erst den Jagdschein fertig machen',2.4);return false}if(WK.carry||KIRRUNG.carry){msg('Mit '+(WK.carry?'Wild':'Futter')+' auf der Schulter geht das nicht – erst ablegen',2.8);return false}return !FZ.driving}
X.zurLodge=function(sofort){if(!fertig()||!reiseFrei())return false;const go=()=>{const p=e.welt(0,4.5);PL.onFoot=true;PL.crouch=false;PL.x=p.x;PL.z=p.z;yaw=e.ry;pitch=0;optWant=null;H.ankunft=F;H.stand=null;cam.position.set(p.x,e.y+F+1.68,p.z);document.body.classList.add('walk');scatterGrass(p.x,p.z,52,grassFilter);placeSun(p.x,p.z);H.stand=F};if(sofort||haus===2){if(sofort)go();else fadeDo(go);return true}
  // Haus noch nicht geladen: erst laden, dann losgehen (nach 20 s auf jeden Fall)
  if(!X.unterwegs){X.unterwegs=true;msg('Du machst dich auf den Weg zur Jagdlodge …',6);const t0=performance.now();if(!haus)hausLaden().catch(()=>{haus=0});const w=setInterval(()=>{if(haus===2||performance.now()-t0>20000){clearInterval(w);X.unterwegs=false;if(reiseFrei())fadeDo(go)}},200)}return true};
X.zurHuette=function(sofort){if(!reiseFrei())return false;lodgeEnter(!!sofort);return true};
H.STELLEN.push({x:-1.1,z:3.45,r:1.7,label:'Zur Jagdlodge gehen',tun:()=>X.zurLodge(),wenn:fertig});
const STELLEN=[{x:-9.1,z:-2.7,r:2.2,y:.7,label:'Schlafen',tun:()=>openSleep()},{x:-13.15,z:-2.95,r:1.7,y:.7,label:'Waffenschrank öffnen',tun:()=>drinnen(()=>openShop())},{x:1.5,z:5.3,r:1.7,y:.7,label:'Zur Jagdhütte gehen',tun:()=>X.zurHuette()}];
const va=new THREE.Vector3(),vb=new THREE.Vector3();
function blick(){if(!X.PR||!X.PR.J)return null;const c=e.G.worldToLocal(va.copy(cam.position)),d=cam.getWorldDirection(vb).transformDirection(e.inv||(e.inv=new THREE.Matrix4().copy(e.G.matrixWorld).invert()));let b=null,bd=.86;for(const p of meta.PLAETZE){const x=p.x-c.x,y=p.y-c.y,z=p.z-c.z,l=Math.hypot(x,y,z);if(l>(p.typ==='schild'?4.2:3.4)+(p.w||0)/2)continue;const q=(x*d.x+y*d.y+z*d.z)/l;if(q>bd){bd=q;b=p}}return b}
H.ziele.push(()=>{if(!drin())return [];const y=H.stand||0,L=[],s=H.stelle(e,STELLEN.filter(q=>Math.abs(q.y-y)<.8));if(s)L.push({label:s.label,tun:s.tun});if(X.PR){const p=blick();if(p){const k=X.PR.kurz(p);L.push({label:'Einrichten: '+k.name.split(', ').pop(),tun:()=>{X.ein=true;X.PR.oeffne(k.id)}})}L.push({label:'Jagdlodge einrichten',tun:()=>{X.ein=true;X.PR.uebersicht()}})}return L});
// ---------- Eigene Präparate ----------
const mNamen={frei:'Freie Jagd',story:'Story',revier:'Revier'},GEW={rot:150,dam:85,reh:19,alttier:85,kalb:43,damtier:42,ricke:16,kitz:9,bache:67,ueberl:40,frischling:17,fuchs:6.5,keiler:105};
const REFS={rot:[[6,'rot1'],[8,'rot2'],[10,'rot3'],[12,'rot4'],[14,'rot5'],[99,'rot6']]};
function modell(T){const k=T.kk;if(k==='hirsch'){const n=2*Math.max(...(Array.isArray(T.e)?T.e:[5]));return REFS.rot.find(q=>n<=q[0])[1]}if(k==='damhirsch')return T.tier>=6?'dam6':T.tier>=4?'dam5':'dam3';if(k==='rehbock')return T.st>=2?(T.jahre>=6?'reh6':'reh4'):'reh1';return {damschmaltier:'damtier',damkalb:'kalb'}[k]||k}
const teile={};X.stuecke=()=>PRAEPARATE.alle().map(T=>{const m=modell(T),art=/\d$/.test(m)?m.slice(0,3):m,w=T.gew||T.kg&&T.kg*GEW[art]||GEW[art];let s=clamp(Math.cbrt(w/(GEW[art]||w)),.9,1.08);if(T.kk==='ueberl')s*=.8;if(T.kk==='damschmaltier')s*=.95;if(T.kk==='damkalb')s*=.8;
  return {id:T.lid,m,name:T.mk?T.mk+' ('+(T.n||'')+')':T.n||(typeof KINDS!=='undefined'&&KINDS[T.kk]?KINDS[T.kk].name:T.kk),alter:T.alter||'',kg:Math.round(w),s,p:T.p,med:T.m,wo:mNamen[T.modus]||'',T}}).filter(q=>GEW[/\d$/.test(q.m)?q.m.slice(0,3):q.m]);
// Echte Trophäe aus dem Spiel (Schädel auf Eichenschild): Maße in m; bevor sie einmal gebaut ist, geschätzt aus dem Modell
const EM={},geweih=s=>s.T&&/^(hirsch|damhirsch|rehbock)$/.test(s.T.kk)&&typeof HT!=='undefined';
function echt(s){return geweih(s)?EM[s.id]||null:null}
async function bereit(f){for(let i=0;i<60;i++){const r=f();if(r)return r;await new Promise(q=>setTimeout(q,250))}return null}
async function echtBau(s,brett,W){const g=await bereit(()=>{if(!HT.ready)return null;const T=HT.full(s.T);return T&&HT.trophyGroup(T)});if(!g)return null;const b=HT.masse(g),br=g.userData.brett,k=.01,A=new THREE.Group();let bh=.4,m=0;if(br){const q=new THREE.Box3().setFromObject(br);bh=(q.max.y-q.min.y)*k;m=(q.max.y+q.min.y)/2*k}
  EM[s.id]={l:-b.min.x*k,r:b.max.x*k,u:-b.min.y*k,o:b.max.y*k,t:b.max.z*k,bh,m};const MC=new Map();g.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=false;const a=o.material;if(!MC.has(a))MC.set(a,X.PR.lichtmat(a,W));o.material=MC.get(a);delete o.raycast;o.raycast=THREE.Mesh.prototype.raycast}});if(br&&!brett)br.visible=false;g.scale.setScalar(k);g.matrixAutoUpdate=true;A.add(g);return A}
X.EM=EM;
const LG={sc:NA,cam,ren:renderer,meta,U,basis:BASIS+'daten/',netze:()=>netze,ausgabe,echt,geweih,echtBau,stuecke:()=>X.stuecke(),lesen:()=>S.auf,sichern(a){S.auf=JSON.parse(JSON.stringify(a));saveSoon('lodge')},inv:()=>e.inv||(e.inv=new THREE.Matrix4().copy(e.G.matrixWorld).invert()),lokal:v=>e.G.worldToLocal(v),welt:v=>e.G.localToWorld(v),neu(){},
  hilfe(t){const h=$('lgHilfe');h.textContent=t;h.classList.add('an');clearTimeout(LG.t);LG.t=setTimeout(()=>h.classList.remove('an'),4600)},
  anfang(){if(!LG.an){LG.an=true;LG.k=cam.position.clone();paused=true;optWant=null;document.body.classList.add('wkov');try{if(typeof pcUnlock==='function')pcUnlock(true)}catch(x){}$('lgFl').style.display='block'}},
  zurueck(){if(LG.k)cam.position.copy(LG.k);if(document.body.classList.contains('lgEin'))return;LG.an=false;X.ein=false;paused=false;cam.clearViewOffset();document.body.classList.remove('wkov');$('lgFl').style.display='none';$('lgHilfe').classList.remove('an')}};
{const d=(t,i,c)=>{const o=document.createElement(t);o.id=i;if(c)o.className=c;document.body.appendChild(o);return o};LG.flaeche=d('div','lgFl');d('aside','lgPan','lgGl');d('div','lgLadt','lgGl').textContent='Präparat wird geladen …';d('div','lgHilfe','lgGl');for(const ev of ['pointerdown','touchstart','mousedown','wheel'])for(const i of ['lgFl','lgPan'])$(i).addEventListener(ev,x=>x.stopPropagation(),{passive:true});
 for(const ev of ['pointermove','pointerup'])for(const i of ['lgFl','lgPan'])$(i).addEventListener(ev,x=>x.stopPropagation());
 addEventListener('keydown',x=>{if(X.ein){if(x.key==='Escape')X.PR.schliesse();if(x.target.tagName!=='INPUT')x.preventDefault();x.stopImmediatePropagation()}},true);
 const c=document.createElement('style');c.textContent=`#lgFl{display:none;position:fixed;inset:0;z-index:58;touch-action:none}.lgGl{background:rgba(24,20,14,.62);border:1px solid rgba(255,240,210,.17);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-radius:12px;color:#f6ecdb;font:500 17px/1.25 "Barlow Condensed","Arial Narrow",sans-serif}
#lgLadt{position:fixed;z-index:59;left:14px;bottom:calc(14px + env(safe-area-inset-bottom));padding:9px 14px;opacity:0;transition:opacity .3s;pointer-events:none}body.lgEin #lgLadt.an{opacity:1}#lgHilfe{position:fixed;z-index:61;left:35%;top:22%;transform:translateX(-50%);padding:10px 18px;opacity:0;transition:opacity .4s;pointer-events:none;text-align:center;max-width:60vw}#lgHilfe.an{opacity:1}
body.lgEin #act,body.lgEin #msg,body.lgEin #dot,body.lgEin #aktReihe,body.lgEin #tlmTestBtn,body.lgEin #tlmTest,body.lgEin #hud,body.lgEin #joyHint,body.lgEin #mmBox{display:none!important}
#lgPan{position:fixed;z-index:60;box-sizing:border-box;top:calc(10px + env(safe-area-inset-top));bottom:calc(10px + env(safe-area-inset-bottom));right:calc(10px + env(safe-area-inset-right));width:min(352px,44vw);background:rgba(24,20,14,.84);display:none;flex-direction:column;overflow:hidden}#lgPan.an{display:flex}#lgPan *{box-sizing:border-box}
#lgPan button{font:600 16px/1 "Barlow Condensed","Arial Narrow",sans-serif;color:#f6ecdb;min-height:44px;cursor:pointer;touch-action:manipulation;border:1px solid rgba(255,240,210,.17);background:rgba(255,240,210,.07);border-radius:9px;padding:0 12px}#lgPan button.an{background:#d98a2b;color:#1b1207;border-color:#f0b050}#lgPan button:disabled{opacity:.42;cursor:default}
#lgPan header{display:flex;align-items:center;gap:8px;padding:10px 10px 8px 14px}#lgPan .ti{flex:1;min-width:0}#lgPan .ti b{display:block;font-size:22px;line-height:1.1}#lgPan .ti span{opacity:.72;font-size:15px}#lgPan .ic{width:44px;padding:0;font-size:20px;flex:none}
#lgPan .roll{flex:1;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:4px 14px 12px}#lgPan .roll *{touch-action:pan-y}#lgPan footer{display:flex;gap:7px;flex-wrap:wrap;padding:9px 14px 12px;border-top:1px solid rgba(255,240,210,.12)}#lgPan footer button{flex:1 1 auto}
#lgPan section{margin:0 0 16px}#lgPan h3{font-size:15px;font-weight:600;opacity:.72;margin:12px 0 6px}#lgPan section>h3:first-child{margin-top:0}#lgPan .seg{display:flex;border:1px solid rgba(255,240,210,.17);border-radius:10px;overflow:hidden}#lgPan .seg button{flex:1;border:0;border-radius:0;background:rgba(255,240,210,.05);padding:0 6px}#lgPan .seg button.an{background:#d98a2b}
#lgPan .chips{display:flex;flex-wrap:wrap;gap:7px}#lgPan .chips.fest{margin-bottom:10px}#lgPan .chips+.chips{margin-top:14px}#lgPan .slots{display:flex;flex-wrap:wrap;gap:7px}#lgPan .slot{position:relative;width:74px;height:60px;padding:0;overflow:hidden}#lgPan .slot.an{background:rgba(217,138,43,.3);box-shadow:inset 0 0 0 2px #f0b050}#lgPan .slot span{color:#f6ecdb;position:absolute;left:6px;bottom:4px;font-size:14px}#lgPan .slot.plus{font-size:28px;border-style:dashed}
#lgPan img{width:100%;height:100%;object-fit:contain;display:block;pointer-events:none}#lgPan .breit{width:100%;margin-top:9px}#lgPan .wahl{border-top:1px solid rgba(255,240,210,.12);padding-top:13px}#lgPan .wk b{display:block;font-size:20px}#lgPan .wk span{opacity:.75;font-size:15px}
#lgPan .med{display:inline-block;width:12px;height:12px;border-radius:50%;margin-left:7px;vertical-align:1px}#lgPan .med.gold{background:#e8b83a}#lgPan .med.silber{background:#c9ced4}#lgPan .med.bronze{background:#b8743c}#lgPan .med.diamant{background:#8fd8f0}#lgPan input[type=range]{width:100%;height:44px;margin:0;accent-color:#e0922f;touch-action:none}#lgPan input.rot{accent-color:#c8461f}
#lgPan .klein{font-size:15px;opacity:.72;margin:4px 0 0}#lgPan .klein+.chips,#lgPan .seg+.chips{margin-top:12px}#lgPan .liste{display:flex;flex-direction:column;gap:7px}#lgPan .zl{display:flex;align-items:center;gap:10px;text-align:left;padding:5px 10px 5px 5px;min-height:62px;line-height:1.2}#lgPan .zl img{flex:none;width:72px;height:54px}#lgPan .zl b{display:block;font-size:17px}#lgPan .zl span,#lgPan .kz span{font-size:15px;opacity:.75;font-weight:500}#lgPan .zl em{display:block;font-style:normal;font-size:14px;color:#f0b050;font-weight:500}
#lgPan .kz{text-align:left;padding:10px 12px;line-height:1.2}#lgPan .kz b{display:block;font-size:18px}#lgPan .kb{display:flex;margin-top:6px}#lgPan .kb img{width:52px;height:40px;margin-right:-6px}#lgPan .plg{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}#lgPan .lgPl{padding:6px 6px 8px;line-height:1.15;text-align:left;min-width:0;display:flex;flex-direction:column;justify-content:flex-end}#lgPan .lgPl .kb{height:44px;margin:0 0 4px;justify-content:center;overflow:hidden;border-radius:6px}#lgPan .lgPl .kb img{height:44px;margin:0;width:auto;flex:1 1 0;min-width:0;object-fit:cover}#lgPan .lgPl .kb.leer{font-size:24px;align-items:center;opacity:.45}#lgPan .lgPl b{font-size:15px}#lgPan .lgPl span{font-size:14px;opacity:.72;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media(max-width:700px),(orientation:portrait){#lgPan{top:auto;left:8px;right:8px;width:auto;height:50vh;bottom:calc(8px + env(safe-area-inset-bottom))}}@media(max-height:480px){#lgPan header{padding:5px 8px 3px 12px}#lgPan .ti b{font-size:19px}#lgPan footer{padding:6px 12px 8px}}`;document.head.appendChild(c)}
// Präparate starten: Bestand lesen, dann Platz für Platz aufstellen
async function praepStart(){X.pLaeuft=true;try{const P=REVIER.PRAEP(LG);await P.start();X.PR=P;await aufbauen()}catch(x){console.error('Präparate',x);X.PR=null;setTimeout(()=>X.pLaeuft=false,5000)}}
async function aufbauen(){const P=X.PR,n=X.lauf=(X.lauf||0)+1;for(const k of Object.keys(P.AUF)){if(X.lauf!==n)return;await P.baue(k);await warte()}}
// Nur zeigen, was man sehen kann: Seitenräume nicht vom gegenüberliegenden aus und von draußen nur von ihrer Seite, Wandstücke nie von hinten
function sichtbar(d){const P=X.PR,c=e.G.worldToLocal(va.copy(cam.position)),in0=drin()||X.ein,an=innen&&d<62&&fertig();for(const k in P.SZ){const o=P.P(k),w=o.raum[1]<-7.2?-1:o.raum[1]>7.2?1:0;let v=an&&(in0||d<26);if(in0){const h=c.x<-7.2?-1:c.x>7.2?1:0;if(w&&h&&w!==h)v=false}else if(w&&w*c.x<7.2)v=false;if(v&&o.wand&&(c.x-o.x)*o.n[0]+(c.z-o.z)*o.n[1]<-.2)v=false;P.SZ[k].visible=v}}
// ---------- Fahrzeuge auf dem Hof nie im Haus ----------
{const _p=H.fahrzeugeFrei;H.fahrzeugeFrei=function(){if(S.f)for(const f of FZ.list)if(f.ready&&!f.driving&&imWeg(f.x,f.z))parken(f);return _p.apply(this,arguments)}}
// Abgelegtes Wild nie unter dem Hausboden: auf den Rasen vor dem Haus
function wildRaus(it){const p=e.lokal(it.x,it.z),q=e.welt(clamp(p.x,-12,12),13.2);it.x=q.x;it.z=q.z;return it}
{const _s=wkSpawnField;wkSpawnField=function(it){if(S.f&&it&&imWeg(it.x,it.z))wildRaus(it);return _s.apply(this,arguments)}}
function allesRaus(){if(!S.f||typeof animals==='undefined')return;for(const a of animals.slice())if(a.wkDropped&&a.wkItem&&imWeg(a.wkItem.x,a.wkItem.z)){scene.remove(a.g);animals.splice(animals.indexOf(a),1);wkSpawnField(a.wkItem)}
  if(PL.onFoot&&!FZ.driving&&H.stand==null&&imWeg(PL.x,PL.z)){const p=e.welt(0,13);PL.x=p.x;PL.z=p.z}}
// ---------- Test-Knopf: Plan und Material für die nächste Stufe ----------
X.testMaterial=function(){if(!R0.besitz.has('guts'))return 'Erst die Gutsfelder kaufen';if(fertig())return 'Die Jagdlodge ist schon fertig';if(kann(S.f))return 'Es wird gerade gebaut';if(S.p<=S.f)S.p=S.f+1;const u=soll(S.f+1);for(let k=0;k<3;k++)S.m[k]=Math.max(S.m[k],u[k]);langT=0;D.dirty();saveSoon('lodge');return 'Plan und Material für „'+STUFE[S.f]+'“ sind da'};
// ---------- Baupläne gratis (testhilfen.js): alle vier Stufen sind geplant, gespeichert wird nur Gekauftes ----------
{let p=S.p;Object.defineProperty(S,'p',{configurable:true,enumerable:true,get(){return typeof tFreiAn==='function'&&tFreiAn()?4:p},set(v){p=v}});
  // Schon gebaute Stufen brauchen ihren Plan, sonst ginge der Baufortschritt beim Laden verloren
  const packen=X.packen;X.packen=function(){const o=packen.apply(this,arguments);o.p=Math.max(p,S.f);return o}}
// ===================== Spielstand =====================
const ganz=(v,a,b)=>isFinite(v)?clamp(Math.floor(v),a,b):a;X.packen=()=>({v:1,p:S.p,m:S.m.slice(),f:S.f,auf:S.auf});
X.laden=function(o){if(!o||typeof o!=='object'||o.v!==1)o={};S.p=ganz(+o.p||0,0,4);S.m=[0,1,2].map(k=>ganz(+(o.m&&o.m[k])||0,0,JE));S.f=ganz(+o.f||0,0,S.p);const u=soll(S.f);S.m=S.m.map((n,k)=>Math.max(n,u[k]));S.auf=o.auf&&typeof o.auf==='object'?o.auf:{};zeig=S.f;standK=palK='';langT=0;if(X.PR){X.PR.neuLesen();aufbauen()}D.dirty();allesRaus()};
{const _c=saveCollect;saveCollect=function(){const s=_c.apply(this,arguments);if(s.revier&&(S.p||S.f))s.revier.lodge=X.packen();return s}}
{const _a=saveApply;saveApply=function(){const r=_a.apply(this,arguments);try{X.laden(SAVE.base&&SAVE.base.revier&&SAVE.base.revier.lodge)}catch(x){console.error('Lodge laden',x)}return r}}
if(SAVE.gateDone&&SAVE.base)X.laden(SAVE.base.revier&&SAVE.base.revier.lodge);
Object.defineProperty(X,'zeig',{get:()=>zeig,set:v=>{zeig=v}});return Object.assign(X,{STUFE,BRAUCHT,soll,NA,FE,LG,amBau,bauFz})})();
