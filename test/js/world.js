'use strict';
// ===================== Grundlagen =====================
const $=id=>document.getElementById(id);
const R=(a,b)=>a+Math.random()*(b-a);
const RI=(a,b)=>Math.floor(R(a,b+1));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const UP=new THREE.Vector3(0,1,0);
const G=9.81;
const tmpC=new THREE.Color(),tmpV=new THREE.Vector3(),dummy=new THREE.Object3D();
function hsh(a,b,c){const s=Math.sin(a*127.1+b*311.7+(c||0)*74.7)*43758.5453;return s-Math.floor(s)}
function vnoise(x,z){const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi,u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf);
  const a=hsh(xi,zi),b=hsh(xi+1,zi),c=hsh(xi,zi+1),d=hsh(xi+1,zi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,z,o){o=o||5;let s=0,a=1,f=1,n=0;for(let i=0;i<o;i++){s+=a*vnoise(x*f+i*17.3,z*f-i*9.1);n+=a;a*=.5;f*=2.03}return s/n}

// ===================== Ausrüstung & Reviere =====================
// kal: Kaliber-Wirkung 1–10 (Geschossdurchmesser, Geschossgewicht und Energie zusammen); hoch: für Hochwild zulässig (≥ 6,5 mm und E100 ≥ 2000 J)
const WEAPONS={
 r222:{name:'Remington 700 · .222 Rem',cal:'5,7 mm · 3,6 g · E100 1350 J',sub:'4 Schuss · Fleck 100 m · ZF 3–12× · nur Reh und Fuchs',E:1.6,e100:1350,v0:960,k:.0011,mag:4,zero:100,zf:[4,12],recoil:.35,cool:1,reload:3,type:'bolt',kal:2,hoch:false},
 w65:{name:'Tikka T3 · 6,5 Creedmoor',cal:'6,7 mm · 9,1 g · E100 2500 J',sub:'5 Schuss · Fleck 200 m · ZF 4–20× · sehr flach',E:2.9,e100:2500,v0:850,k:.0005,mag:5,zero:200,zf:[6,18],recoil:.7,cool:1.15,reload:3.4,type:'bolt',kal:4,hoch:true},
 r308:{name:'Matchbüchse · .308 Win',cal:'7,8 mm · 11,7 g · E100 3100 J',sub:'5 Schuss · Fleck 100 m · ZF 2,5–10× · Allrounder',E:3.6,e100:3100,v0:820,k:.0007,mag:5,zero:100,zf:[4,10],recoil:1,cool:1.15,reload:3.2,type:'bolt',kal:6,hoch:true},
 kipp:{name:'Kipplaufbüchse 7×65 R',cal:'7,2 mm · 11,2 g · E100 3300 J',sub:'1 Schuss · Fleck 100 m · ZF 2–8×',E:3.9,e100:3300,v0:800,k:.0008,mag:1,zero:100,zf:[3,8],recoil:.9,cool:.4,reload:2.2,type:'break',kal:6,hoch:true},
 r93:{name:'Rigby · 9,3×62',cal:'9,3 mm · 18,5 g · E100 3900 J',sub:'4 Schuss · Fleck 100 m · ZF 2–8× · schweres Geschoss, Sauen',E:4.6,e100:3900,v0:740,k:.0011,mag:4,zero:100,zf:[3,8],recoil:1.45,cool:1.25,reload:3.3,type:'bolt',kal:8,hoch:true},
 r3006:{name:'TC Compass · .30-06',cal:'7,8 mm · 11,7 g · E100 3500 J',sub:'4 Schuss · Fleck 100 m · Leupold FX-II · Allrounder',E:4.0,e100:3500,v0:870,k:.0007,mag:4,zero:100,zf:[4,10],recoil:1.15,cool:1.15,reload:3.2,type:'bolt',kal:7,hoch:true},
 m300:{name:'Jagdbüchse · .300 Win Mag',cal:'7,8 mm · 11,7 g · E100 4700 J',sub:'3 Schuss · Fleck 200 m · ZF 5–25× · starker Rückstoß',E:5.3,e100:4700,v0:900,k:.0006,mag:3,zero:200,zf:[6,22],recoil:1.6,cool:1.4,reload:3,type:'bolt',kal:9,hoch:true}
};
for(const w of Object.values(WEAPONS))w.sub='Kaliber '+w.kal+'/10 · '+w.cal+' · '+w.sub;
const RETS={
 a4:{name:'Absehen 4',sub:'Klassisch: drei Balken, feines Kreuz, Leuchtpunkt'},
 duplex:{name:'Duplex',sub:'Vier dicke Balken außen, feines Kreuz innen'},
 punkt:{name:'Leuchtpunkt',sub:'Großer roter Punkt, kaum Linien – gut bei Dämmerung'},
 bdc:{name:'Ballistik (BDC)',sub:'Haltepunkte für weite Schüsse, passend zur Waffe'}
};
const STOCKS={holz:{name:'Holzschaft',sub:'Nussbaum, geölt – klassisch, warm im Licht'},kunst:{name:'Kunststoffschaft',sub:'Schwarz, genarbt – wetterfest und griffig'}};
const GLASSES={g8:{name:'Fernglas 8×42',sub:'8-fach, hell, weites Sehfeld – für Dickung und Waldwiese bis ca. 150 m. Entfernungsmesser und Wegpunkte.',mag:8},g12:{name:'Fernglas 12×50',sub:'12-fach – für weite Felder (120–350 m) und genaues Ansprechen. Kleineres Sehfeld. Entfernungsmesser und Wegpunkte.',mag:12},
 th:{name:'Nachtauge TB-50 Wärmebild',sub:'Wärmebild 5-fach – Wild leuchtet hell, auch nachts. Kein Farbbild. Entfernungsmesser und Wegpunkte.',mag:5,thermal:true}};
const SENS={s07:{name:'Ruhig',sub:'Langsames Umschauen, sehr genaues Zielen',v:.7},s10:{name:'Normal',sub:'Ausgewogen',v:1},s14:{name:'Schnell',sub:'Schnelles Umschauen',v:1.4}};
const MAPS={
 nah:{name:'Kirrung im Altholz',sub:'Ansitz · nah · 15–50 m',desc:'Dichter Wald, kleine Lichtung mit Kirrung. Kurze, schnelle Schüsse – hier kommen oft Sauen.',mode:'ansitz',
   cz:-28,rx:24,rz:30,trees:520,treeR:1.7,ground:0x5f6f35,fog:[30,190],shadow:50,wpX:15,wpZ:[-12,-50],lureZ:-24,scent:70,hillR:300,grass:[0,-28,34,4500],kirr:[0,-27],dur:600,
   weights:{rehbock:2,ricke:2,hirsch:.5,alttier:.5,bache:3.5,ueberl:2.5,keiler:1.6,fuchs:1.6},rec:{weapon:'kipp',glass:'g8'}},
 mittel:{name:'Waldlichtung',sub:'Ansitz · mittel · 30–100 m',desc:'Große Lichtung am Waldrand. Der Klassiker für den Abendansitz.',mode:'ansitz',
   cz:-50,rx:75,rz:55,trees:520,treeR:1.6,ground:0x748a3e,fog:[90,320],shadow:85,wpX:45,wpZ:[-20,-88],lureZ:-40,scent:140,hillR:320,grass:[0,-45,80,6500],dur:600,
   weights:{},rec:{weapon:'r308',glass:'g8'}},
 weit:{name:'Feldflur am Waldrand',sub:'Ansitz · weit · 150–380 m',desc:'Offenes Feld mit Maisschlag und Feldgehölzen. Weite Schüsse – du musst hochhalten. Weitschusswaffe und starkes Glas empfohlen.',mode:'ansitz',
   cz:-250,rx:210,rz:262,trees:760,treeR:.45,ground:0x968f4e,fog:[300,1100],shadow:0,wpX:150,wpZ:[-150,-390],lureZ:-175,scent:450,hillR:850,grass:[0,-60,110,6500],field:1,dur:600,
   corn:[-40,110,-345,-395],groves:[[-70,-235,15,34],[95,-305,19,44],[-125,-350,16,36],[35,-170,7,10],[140,-200,9,14]],
   weights:{rehbock:3,ricke:3,hirsch:1.5,alttier:1.2,bache:1.4,ueberl:1.4,keiler:.8,fuchs:1.6},rec:{weapon:'w65',glass:'g15'}},
 insel:{name:'Treeline-Insel',sub:'Lodge · drei Kanzeln · Pirsch',desc:'Eine große Insel mit Lodge in der Mitte, drei Kanzeln (nah, mittel, weit), offenem und dichtem Wald, Wiesen und Strand.',mode:'pirsch',
   fog:[120,660],shadow:60,scent:200,dur:900,weights:{rehbock:3,ricke:3,hirsch:1.6,alttier:1.2,bache:2,ueberl:1.6,keiler:1,fuchs:1.4},rec:{weapon:'r308',glass:'g8'}}
};
let cfg={map:'insel',weapon:'r308',ret:'a4',glass:'g8',sens:'s10',stock:'holz'};
try{const s=JSON.parse(localStorage.getItem('ansitz-cfg5')||'null');if(s&&WEAPONS[s.weapon]&&RETS[s.ret]&&SENS[s.sens]){if(!MAPS[s.map]||s.map!=='stand')s.map='insel';if(!GLASSES[s.glass])s.glass='g8';if(!STOCKS[s.stock])s.stock='holz';cfg=s}}catch(e){}
const W=()=>WEAPONS[cfg.weapon];
function tof(d,w){const x=Math.min(.95,w.k*d);return -Math.log(1-x)/(w.v0*w.k)}
function dropAt(d,w){const t=tof(d,w),tz=tof(w.zero,w);return .5*G*t*t-.5*G*tz*tz*(d/w.zero)}

// ===================== Renderer & Kameras =====================
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.debug.checkShaderErrors=false;   // Shader-Fehler nicht bei jedem neuen Material abfragen (hält das Bild an)
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.autoClear=false;
$('game').appendChild(renderer.domElement);
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xf2a66c,80,260);
const cam=new THREE.PerspectiveCamera(60,1,.1,2200);
cam.rotation.order='YXZ';cam.position.set(0,5.2,0);
const vmScene=new THREE.Scene();
const vmCam=new THREE.PerspectiveCamera(52,1,.01,10);
function resize(){renderer.setSize(innerWidth,innerHeight);cam.aspect=vmCam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();vmCam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();

// ===================== Licht & Himmel =====================
const hemi=new THREE.HemisphereLight(0xffe0b5,0x3f5428,1.05);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffb070,1.1);sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0006;scene.add(sun);scene.add(sun.target);
const skyU={top:{value:new THREE.Color()},bot:{value:new THREE.Color()},sunDir:{value:new THREE.Vector3(0,.2,-1)},sunCol:{value:new THREE.Color(1,.8,.5)},time:{value:0},cloudy:{value:.5}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(2000,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU,
 vertexShader:'varying vec3 vp;void main(){vp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:[
 'uniform vec3 top;uniform vec3 bot;uniform vec3 sunDir;uniform vec3 sunCol;uniform float time;uniform float cloudy;varying vec3 vp;',
 'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
 'float n2(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),u.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),u.x),u.y);}',
 'float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}',
 'void main(){vec3 d=normalize(vp);float h=d.y;',
 ' vec3 col=mix(bot,top,smoothstep(-.03,.5,h));',
 ' float sd=max(dot(d,normalize(sunDir)),0.);',
 ' col+=sunCol*(pow(sd,900.)*3.+pow(sd,14.)*.32+pow(sd,3.)*.1)*smoothstep(-.12,.02,h);',
 ' if(h>0.){vec2 uv=d.xz/(h+.14)*1.2+vec2(time*.004,time*.0016);float c=fb(uv*1.3);',
 '  c=smoothstep(.52-cloudy*.12,.86,c)*smoothstep(0.,.22,h);',
 '  vec3 cc=mix(bot*1.08,vec3(1.,.94,.9),.3)+sunCol*pow(sd,5.)*.5;cc*=.85+.3*fb(uv*3.1);',
 '  col=mix(col,cc,c*.8);}',
 ' gl_FragColor=vec4(col,1.);}'].join('\n')}));
sky.renderOrder=-1;scene.add(sky);
const starPos=[];for(let i=0;i<700;i++){const a=R(0,6.28),e=R(.1,1.45);starPos.push(Math.cos(e)*Math.sin(a)*1800,Math.sin(e)*1800,Math.cos(e)*Math.cos(a)*1800)}
const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPos,3));
const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,transparent:true,opacity:0,fog:false}));scene.add(stars);
// t, Horizont, Zenit, Sonne, Himmelslicht, Sonnenfarbe
const DAY=[[0,[.95,.66,.44],[.32,.42,.64],1.15,1.05,[1,.78,.5]],[.45,[.94,.52,.36],[.24,.27,.47],.6,.82,[1,.6,.35]],[.68,[.44,.31,.37],[.1,.12,.25],0,.42,[.8,.35,.25]],[1,[.1,.1,.16],[.03,.04,.1],0,.22,[.2,.1,.1]]];
let sunEl=.2;
function applyDay(t){
  let i=0;while(i<DAY.length-2&&t>DAY[i+1][0])i++;
  const A=DAY[i],B=DAY[i+1],k=clamp((t-A[0])/(B[0]-A[0]),0,1),m=(x,y)=>x+(y-x)*k;
  skyU.bot.value.setRGB(m(A[1][0],B[1][0]),m(A[1][1],B[1][1]),m(A[1][2],B[1][2]));
  skyU.top.value.setRGB(m(A[2][0],B[2][0]),m(A[2][1],B[2][1]),m(A[2][2],B[2][2]));
  skyU.sunCol.value.setRGB(m(A[5][0],B[5][0]),m(A[5][1],B[5][1]),m(A[5][2],B[5][2]));
  scene.fog.color.copy(skyU.bot.value);sun.intensity=m(A[3],B[3]);hemi.intensity=m(A[4],B[4]);
  sunEl=.21-t*.36;
  skyU.sunDir.value.set(-.55*Math.cos(sunEl),Math.sin(sunEl),-.83*Math.cos(sunEl)).normalize();
  sun.color.copy(skyU.sunCol.value);
  stars.material.opacity=Math.max(0,(t-.62)/.38)*.9;
  vmLights.forEach((l,j)=>l.intensity=j?sun.intensity*.8:hemi.intensity);
}
function placeSun(cx,cz){const d=skyU.sunDir.value,el=Math.max(.06,d.y);sun.target.position.set(cx,0,cz);sun.position.set(cx+d.x*160,el*160,cz+d.z*160)}

// ===================== Texturen =====================
function canvasTex(size,draw,rep){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(rep,rep);return t}
// Weiche Leinwand-Bilder (Rand läuft durchsichtig aus): Safari liefert bei fast durchsichtigen Bildpunkten falsche, oft pinke Farben.
// Darum zwei Bilder ohne jede Durchsichtigkeit: map = Farbe, alphaMap = Deckkraft als Grauwert. Durchsichtige Stellen bekommen die Durchschnittsfarbe.
function deckTex(c,wrap){const w=c.width,h=c.height,x=c.getContext('2d'),A=x.getImageData(0,0,w,h),D=x.createImageData(w,h),a=A.data,d=D.data;let r=0,g=0,b=0,s=0;
  for(let i=0;i<a.length;i+=4){const k=a[i+3];r+=a[i]*k;g+=a[i+1]*k;b+=a[i+2]*k;s+=k}s=s||1;r/=s;g/=s;b/=s;
  for(let i=0;i<a.length;i+=4){const k=a[i+3],m=Math.min(1,k/40);d[i]=d[i+1]=d[i+2]=k;d[i+3]=255;a[i]=r+(a[i]-r)*m;a[i+1]=g+(a[i+1]-g)*m;a[i+2]=b+(a[i+2]-b)*m;a[i+3]=255}
  const c2=document.createElement('canvas');c2.width=w;c2.height=h;c2.getContext('2d').putImageData(D,0,0);x.putImageData(A,0,0);
  const o={map:new THREE.CanvasTexture(c),alphaMap:new THREE.CanvasTexture(c2)};if(wrap)for(const k in o){o[k].wrapS=o[k].wrapT=THREE.RepeatWrapping;o[k].anisotropy=4}return o}
const groundTex=canvasTex(256,(x,s)=>{x.fillStyle='#e8e8e8';x.fillRect(0,0,s,s);
  for(let i=0;i<9000;i++){const v=(170+Math.random()*85)|0;x.fillStyle='rgb('+v+','+v+','+v+')';const r=Math.random()*2.2+.4;x.fillRect(Math.random()*s,Math.random()*s,r,r)}
  for(let i=0;i<1400;i++){const v=(150+Math.random()*90)|0;x.strokeStyle='rgb('+v+','+v+','+v+')';const px=Math.random()*s,py=Math.random()*s;x.beginPath();x.moveTo(px,py);x.lineTo(px+R(-3,3),py+R(-5,5));x.stroke()}});

// ===================== Wind-Shader (Gras, Bäume) =====================
const windU={value:0};
function addWind(m,amp,freq){m.onBeforeCompile=sh=>{sh.uniforms.uTime=windU;sh.vertexShader='uniform float uTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',
 '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec2 ip=vec2(instanceMatrix[3].x,instanceMatrix[3].z);\n#else\nvec2 ip=vec2(0.);\n#endif\n'+
 'float wh=max(position.y,0.);float wk=wh*wh*'+amp.toFixed(5)+';\n'+
 'transformed.x+=(sin(uTime*'+freq.toFixed(2)+'+ip.x*.35+ip.y*.21)+.5*sin(uTime*3.1+ip.x))*wk;transformed.z+=cos(uTime*'+(freq*.8).toFixed(2)+'+ip.x*.17-ip.y*.3)*wk*.7;')};m.customProgramCacheKey=()=>'wind'+amp+freq}

// ===================== Geometrie-Bausteine =====================
function mergeGeos(list){ // [geo, farbe, helligkeitsrauschen]
  const pos=[],nor=[],col=[];
  for(const [g0,c,nz] of list){const g=g0.index?g0.toNonIndexed():g0;if(!g.attributes.normal)g.computeVertexNormals();
    const p=g.attributes.position,n=g.attributes.normal;const base=new THREE.Color(c);
    for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i));
      const k=nz?(1-nz/2+nz*hsh(Math.round(p.getX(i)*9),Math.round(p.getY(i)*9),Math.round(p.getZ(i)*9))):1;col.push(base.r*k,base.g*k,base.b*k)}}
  const m=new THREE.BufferGeometry();m.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));m.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));m.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return m}
function tr(g,x,y,z,sx,sy,sz,ry){g.scale(sx||1,sy||sx||1,sz||sx||1);if(ry)g.rotateY(ry);g.translate(x,y,z);return g}
// Nadelbaum: Stamm + 5 Kegelschichten
const coniferGeo=(()=>{const L=[[0x22361f,2.6,3.4,3.6],[0x284026,2.2,3,5.3],[0x2d4729,1.8,2.6,7],[0x31502d,1.35,2.2,8.5],[0x36572f,.85,1.8,9.9]];
  const list=[[tr(new THREE.CylinderGeometry(.18,.32,5,6),0,2.5,0),0x4a3424,.3]];
  L.forEach(([c,r,h,y],i)=>list.push([tr(new THREE.ConeGeometry(r,h,8,1),R(-.1,.1),y,R(-.1,.1),1,1,1,i),c,.35]));
  return mergeGeos(list)})();
// Laubbaum: Stamm, Äste, mehrere Kronenballen
const decidGeo=(()=>{const list=[[tr(new THREE.CylinderGeometry(.2,.38,4.4,7),0,2.2,0),0x56402d,.3],[tr(new THREE.CylinderGeometry(.08,.14,2.2,5).rotateZ(-.7),.7,4.5,0),0x56402d,.2],[tr(new THREE.CylinderGeometry(.07,.12,1.8,5).rotateZ(.8),-.6,4.6,.2),0x56402d,.2]];
  const blobs=[[0,6.2,0,2.6],[1.5,5.4,.6,1.9],[-1.4,5.6,-.4,2],[.3,7.3,-.6,1.8],[-.6,5.1,1.3,1.7],[.9,6.4,-1.3,1.6]];
  for(const [x,y,z,r] of blobs)list.push([tr(new THREE.IcosahedronGeometry(r,1),x,y,z,1,.85,1),0x5a7a34,.45]);
  return mergeGeos(list)})();
const bushGeo=(()=>{const list=[];for(let i=0;i<4;i++)list.push([tr(new THREE.IcosahedronGeometry(R(.7,1.1),1),R(-.7,.7),R(.5,.9),R(-.7,.7),1,.8,1),0x4c6a2c,.5]);return mergeGeos(list)})();
// Grasbüschel: 7 gebogene Halme mit Farbverlauf
const grassGeo=(()=>{const pos=[],col=[],base=new THREE.Color(0x3f5a22),tip=new THREE.Color(0xa9b964),c=new THREE.Color();
  for(let b=0;b<7;b++){const a=b/7*Math.PI*2+R(-.3,.3),r=R(.02,.12),h=R(.35,.75),w=R(.025,.04),lean=R(.1,.3);
    const bx=Math.cos(a)*r,bz=Math.sin(a)*r,dx=Math.cos(a+1.57)*w,dz=Math.sin(a+1.57)*w,tx=bx+Math.cos(a)*lean*h,tz=bz+Math.sin(a)*lean*h;
    const mx=bx+Math.cos(a)*lean*h*.35,mz=bz+Math.sin(a)*lean*h*.35;
    const P=[[bx-dx,0,bz-dz],[bx+dx,0,bz+dz],[mx+dx*.7,h*.55,mz+dz*.7],[mx-dx*.7,h*.55,mz-dz*.7],[tx,h,tz]];
    const T=[[0,1,2],[0,2,3],[3,2,4]];
    for(const tri of T)for(const vi of tri){pos.push(...P[vi]);c.copy(base).lerp(tip,P[vi][1]/h);col.push(c.r,c.g,c.b)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
  const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);return g})();
const treeMat=new THREE.MeshLambertMaterial({vertexColors:true});addWind(treeMat,.0016,.9);
const grassMat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});addWind(grassMat,.22,1.7);
const bushMat=new THREE.MeshLambertMaterial({vertexColors:true});addWind(bushMat,.02,1.2);

// ===================== Welt =====================
const world=new THREE.Group();scene.add(world);
let MP=MAPS[cfg.map],ground=null,treeMeshes=[],heightAt=()=>0,treeGrid=null,grassMesh=null,grassCenter=null,water=null;
let ISL=520,TG=null,mapImg=null; // Insel ca. 1 × 1 km
// ---- Treeline-Insel: Lodge in der Mitte, drei Kanzeln mit eigener Lichtung ----
// Kanzel: x,z = Standort, yaw = Blickrichtung, cl = Lichtung (Mitte, Halbachsen), ring = dichter Wald rundherum
const ISLE={lodge:{x:0,z:0,r:40},cur:1,arrive:null,
  // Plätze per Flachheits-Suche bestimmt (Kanzeln 250–400 m von der Lodge)
  // Liste 3 (12.12.2026): typ = Hochsitz-Modell aus dem Bauen-Update (models/bauen/), die alte Scan-Kanzel ist raus
  kanz:[{id:'k1',typ:'hs_spitzdach',name:'Kanzel Dickung',kurz:'nah · 10–50 m',x:-2,z:320,yaw:Math.PI/2,cl:{x:-30,z:320,rx:27,rz:22},ring:4.4,dense:.86},
        {id:'k2',typ:'hs_spitzdach',name:'Kanzel Waldwiese',kurz:'mittel · 30–110 m',x:-256,z:91,yaw:-.936,cl:{x:-200,z:50,rx:76,rz:56},ring:1.45,dense:.64},
        {id:'k3',typ:'hs_wellblech',name:'Kanzel Feldwiese',kurz:'weit · 120–300 m',x:106,z:-230,yaw:Math.PI/2,cl:{x:-50,z:-230,rx:150,rz:100},ring:0,dense:0}]};
function isleEll(c,x,z){return Math.hypot((x-c.x)/c.rx,(z-c.z)/c.rz)}
// Lichtung mit unregelmäßiger Waldkante: Ellipse, deren Rand durch Rauschen Buchten und Zungen bekommt
function isleClEll(c,x,z){const e=isleEll(c,x,z);if(e>2.6)return e;
  const n=(fbm(x/46+c.x*.013+3,z/46+c.z*.017-7,3)-.5)*2+(fbm(x/17-c.z*.01,z/17+c.x*.01,2)-.5)*.6;
  return e*(1+.42*n)}
function islandH0(x,z){const r=Math.hypot(x,z)/ISL;const coast=1-smooth(.72,1.0,r+(fbm(x/90+5,z/90-3,3)-.5)*.2);
  const hills=Math.pow(fbm(x/170+11,z/170+5,5),1.7)*72;const ridge=(1-Math.abs(fbm(x/250-3,z/250+2,4)*2-1))*16;
  return -7+coast*(8.2+hills*coast+ridge*coast*coast)}
const ISLE_FLAT=[];
function isleFlatInit(){ISLE_FLAT.length=0;const L=ISLE.lodge;ISLE_FLAT.push({x:L.x,z:L.z,rx:L.r,rz:L.r,h:islandH0(L.x,L.z),w:1});
  for(const k of ISLE.kanz){const c=k.cl;let h=0,n=0;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){h+=islandH0(c.x+i*c.rx*.4,c.z+j*c.rz*.4);n++}
    const hc=Math.max(3,h/n);ISLE_FLAT.push({x:c.x,z:c.z,rx:c.rx*1.3,rz:c.rz*1.3,h:hc,w:.92});ISLE_FLAT.push({x:k.x,z:k.z,rx:12,rz:12,h:hc,w:.95})}}
function islandH(x,z){let h=islandH0(x,z);if(MP&&MP.mode==='pirsch'&&ISLE_FLAT.length)for(const f of ISLE_FLAT){const e=isleEll(f,x,z);if(e<1.6){const w=f.w*(1-smooth(.75,1.6,e));const t=f.h==null?islandH0(f.x,f.z):f.h;h+=(t-h)*w}}return h}
function forestD0(x,z){return fbm(x/120+40,z/120-20,4)+.075}
function forestD(x,z){let f=forestD0(x,z);
  {const L=ISLE.lodge,d=Math.hypot(x-L.x,z-L.z)/L.r;if(d<1.6)f*=smooth(1,1.6,d)}
  for(const k of ISLE.kanz){const e=isleClEll(k.cl,x,z);if(e<1)f*=smooth(.8,1,e)*.5;else if(k.ring&&e<k.ring)f=Math.max(f,k.dense*(1-smooth(k.ring*.55,k.ring,e))*(.7+.6*fbm(x/22+9,z/22-4,2)));
    const dk=Math.hypot(x-k.x,z-k.z);if(dk<7)f*=dk/7}
  return f}
function inEll(x,z,f){return (x/(MP.rx*f))**2+((z-MP.cz)/(MP.rz*f))**2<1}
function disposeWorld(){while(world.children.length){const o=world.children.pop();o.traverse(m=>{if(m.geometry&&m.geometry!==coniferGeo&&m.geometry!==decidGeo&&m.geometry!==grassGeo&&m.geometry!==bushGeo)m.geometry.dispose()})}}
function addTrees(list){ // list: [x,z,typ,scale]
  const byT={c:[],d:[],b:[]};for(const t of list)byT[t[2]].push(t);
  const out=[];
  for(const [k,geo,mat] of [['c',coniferGeo,treeMat],['d',decidGeo,treeMat],['b',bushGeo,bushMat]]){
    const L=byT[k];if(!L.length)continue;const im=new THREE.InstancedMesh(geo,mat,L.length);
    L.forEach(([x,z,,s],i)=>{dummy.position.set(x,heightAt(x,z)-.2,z);dummy.rotation.set(R(-.03,.03),R(0,6.28),R(-.03,.03));dummy.scale.set(s,s*R(.9,1.25),s);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);
      if(k==='d')tmpC.setHSL(R(.08,.26),R(.35,.6),R(.42,.62));else if(k==='c')tmpC.setHSL(R(.25,.35),R(.1,.35),R(.75,1));else tmpC.setHSL(R(.2,.3),R(.3,.5),R(.6,.85));im.setColorAt(i,tmpC)});
    im.castShadow=!!MP.shadow&&MP.mode!=='pirsch';im.receiveShadow=false;world.add(im);if(k!=='b')out.push(im)}
  treeMeshes=out;
  treeGrid=new Map();for(const [x,z,k,s] of list){if(k==='b')continue;const key=Math.floor(x/8)+','+Math.floor(z/8);if(!treeGrid.has(key))treeGrid.set(key,[]);treeGrid.get(key).push([x,z,(k==='c'?.35:.42)*s+.25,s])}
}
function buildGrass(count){
  grassMesh=new THREE.InstancedMesh(grassGeo,grassMat,count);grassMesh.frustumCulled=false;world.add(grassMesh);
}
function scatterGrass(cx,cz,rad,filter){
  if(!grassMesh)return;grassCenter={x:cx,z:cz,r:rad};
  for(let i=0;i<grassMesh.count;i++){
    const a=R(0,6.28),r=Math.sqrt(Math.random())*rad,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;let s=R(.7,1.5);
    if(filter)s*=filter(x,z);
    dummy.position.set(x,heightAt(x,z),z);dummy.rotation.set(0,R(0,6.28),0);dummy.scale.set(s,s*R(.8,1.3),s);dummy.updateMatrix();grassMesh.setMatrixAt(i,dummy.matrix);
    tmpC.setHSL(R(.17,.24),R(.25,.45),R(.75,1.05));grassMesh.setColorAt(i,tmpC)}
  grassMesh.instanceMatrix.needsUpdate=true;if(grassMesh.instanceColor)grassMesh.instanceColor.needsUpdate=true;
}
function grassFilter(x,z){if(MP.mode!=='pirsch')return 1;const h=heightAt(x,z);if(h<1.3)return 0;return forestD(x,z)>.56?.45:1}

function buildWorld(key){
  disposeWorld();MP=MAPS[key];grassMesh=null;water=null;
  scene.fog.near=MP.fog[0];scene.fog.far=MP.fog[1];
  sun.castShadow=!!MP.shadow;
  if(MP.shadow){Object.assign(sun.shadow.camera,{left:-MP.shadow,right:MP.shadow,top:MP.shadow,bottom:-MP.shadow,near:1,far:400});sun.shadow.camera.updateProjectionMatrix()}
  hochsitz.visible=MP.mode==='ansitz';
  if(MP.mode==='pirsch')buildIsland();else buildAnsitzWorld();
  if(typeof hsPlace==='function')hsPlace();
}
function buildAnsitzWorld(){
  heightAt=()=>0;TG=null;
  const ff=typeof FOREST!=='undefined'&&FOREST.ready&&typeof GLBA!=='undefined'&&GLBA.ready&&GLBA.useIn();if(ff)setupForestRelief();
  ground=new THREE.Mesh(new THREE.PlaneGeometry(3000,3000),new THREE.MeshLambertMaterial({color:MP.ground,map:groundTex}));
  groundTex.repeat.set(700,700);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;world.add(ground);
  if(MP.field){
    for(let i=0;i<16;i++){const st=new THREE.Mesh(new THREE.PlaneGeometry(MP.rx*2.2,16),new THREE.MeshLambertMaterial({color:i%2?0x8c9548:0xa4985a,transparent:true,opacity:.75}));
      st.rotation.x=-Math.PI/2;st.position.set(0,.02+i*.001,-20-i*30);st.receiveShadow=true;world.add(st)}
  }
  if(MP.kirr&&!ff){
    const k=new THREE.Mesh(new THREE.CircleGeometry(3,24),new THREE.MeshLambertMaterial({color:0x4a3a28,map:groundTex}));k.rotation.x=-Math.PI/2;k.position.set(MP.kirr[0],.03,MP.kirr[1]);world.add(k);
    const st=new THREE.Mesh(new THREE.CylinderGeometry(.5,.6,.8,12),new THREE.MeshLambertMaterial({color:0x553a24}));st.position.set(MP.kirr[0]+1.5,.4,MP.kirr[1]-1);world.add(st);
    const lg=new THREE.Mesh(new THREE.CylinderGeometry(.28,.3,4,10),new THREE.MeshLambertMaterial({color:0x6b4a2e}));lg.rotation.z=Math.PI/2;lg.position.set(MP.kirr[0]-1,.28,MP.kirr[1]+1.6);world.add(lg);
  }
  const hillMat=new THREE.MeshLambertMaterial({color:0x4b5d48}),hk=MP.hillR/320;
  for(let i=0;i<9;i++){const h=new THREE.Mesh(new THREE.SphereGeometry(1,20,12),hillMat);const a=-Math.PI/2+R(-1.2,1.2);h.position.set(Math.sin(a)*MP.hillR,0,-Math.abs(Math.cos(a))*MP.hillR-60*hk);h.scale.set(R(60,110)*hk,R(18,34)*hk,40*hk);world.add(h)}
  const kit=typeof GLBA!=='undefined'&&GLBA.ready&&GLBA.useIn();
  if(kit)buildPlantForest();
  if(ff){buildForestGround();buildForestProps();buildRealGrass()}
  const list=[];
  if(!kit)for(let i=0;i<MP.trees;i++){let x,z;do{const a=R(0,Math.PI*2),r=1.02+Math.pow(Math.random(),1.6)*MP.treeR;x=Math.sin(a)*MP.rx*r;z=MP.cz+Math.cos(a)*MP.rz*r}while(Math.hypot(x,z)<7);
    const rr=Math.hypot(x/MP.rx,(z-MP.cz)/MP.rz);list.push([x,z,Math.random()<.32?'d':'c',R(.8,1.5)]);if(rr<1.15&&Math.random()<.35)list.push([x+R(-3,3),z+R(-3,3),'b',R(.7,1.3)])}
  for(const [gx,gz,gr,n] of MP.groves||[])for(let i=0;i<n;i++){const a=R(0,6.28),r=Math.sqrt(Math.random())*gr;list.push([gx+Math.sin(a)*r,gz+Math.cos(a)*r,Math.random()<.5?'d':'c',R(.8,1.4)])}
  if(!kit)addTrees(list);
  if(MP.corn){
    const [x1,x2,z1,z2]=MP.corn,pts=[];for(let x=x1;x<=x2;x+=1.4)for(let z=z1;z>=z2;z-=1)pts.push([x+R(-.25,.25),z+R(-.2,.2)]);
    const sg=new THREE.CylinderGeometry(.025,.035,2.6,5);sg.translate(0,1.3,0);
    const lg=new THREE.ConeGeometry(.45,1.9,6,1,true);lg.translate(0,1.35,0);
    const stalks=new THREE.InstancedMesh(sg,new THREE.MeshLambertMaterial({color:0x7d8f3a}),pts.length);
    const lm=new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide});addWind(lm,.03,1.3);
    const leaves=new THREE.InstancedMesh(lg,lm,pts.length);
    pts.forEach(([x,z],i)=>{dummy.position.set(x,0,z);dummy.rotation.set(R(-.05,.05),R(0,6),R(-.05,.05));const s=R(.85,1.15);dummy.scale.set(s,s,s);dummy.updateMatrix();
      stalks.setMatrixAt(i,dummy.matrix);leaves.setMatrixAt(i,dummy.matrix);tmpC.setHSL(R(.2,.27),R(.4,.55),R(.25,.38));leaves.setColorAt(i,tmpC)});
    world.add(stalks,leaves);
  }
  if(!kit)buildGrass(MP.grass[3]);   // im echten Wald ersetzen die Gras- und Blumenmodelle die feinen Halme
  scatterGrass(MP.grass[0],MP.grass[1],MP.grass[2],(x,z)=>Math.hypot(x,z)<6?0:(MP.corn&&x>MP.corn[0]&&x<MP.corn[1]&&z<MP.corn[2]&&z>MP.corn[3]?0:1));
  placeSun(0,MP.cz||-50);
}
function buildIsland(){
  isleFlatInit();
  const size=ISL*2+240,n=260,seg=size/n;
  const geo=new THREE.PlaneGeometry(size,size,n,n);geo.rotateX(-Math.PI/2);
  const p=geo.attributes.position,H=new Float32Array(p.count);
  for(let i=0;i<p.count;i++){const y=islandH(p.getX(i),p.getZ(i));p.setY(i,y);H[i]=y}
  geo.computeVertexNormals();
  TG={n,size,seg,H};
  heightAt=(x,z)=>{const fx=clamp((x+size/2)/seg,0,n-.001),fz=clamp((z+size/2)/seg,0,n-.001),ix=Math.floor(fx),iz=Math.floor(fz),u=fx-ix,v=fz-iz,w=n+1;
    const a=H[iz*w+ix],b=H[iz*w+ix+1],c=H[(iz+1)*w+ix],d=H[(iz+1)*w+ix+1];return u+v<1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)};
  const nm=geo.attributes.normal,cols=[],c=new THREE.Color(),sand=new THREE.Color(0xcdb98a),wet=new THREE.Color(0x8c8064),g1=new THREE.Color(0x667f34),g2=new THREE.Color(0x8b9a4a),fo=new THREE.Color(0x4a5427),rock=new THREE.Color(0x77736a);
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),sl=1-nm.getY(i);
    if(y<.4)c.copy(wet);else if(y<1.6)c.copy(sand).lerp(g1,smooth(1,1.6,y));
    else{c.copy(g1).lerp(g2,fbm(x/45,z/45,3));c.lerp(fo,smooth(.5,.62,forestD(x,z))*.8)}
    c.lerp(rock,smooth(.28,.45,sl)*(y>1?1:0));c.lerp(rock,smooth(48,62,y)*.7);
    c.multiplyScalar(.92+.16*hsh(Math.round(x/3),Math.round(z/3),2));cols.push(c.r,c.g,c.b)}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
  groundTex.repeat.set(size/5,size/5);
  const gm=typeof isleGroundMaterial==='function'&&typeof GLBA!=='undefined'&&GLBA.ready?isleGroundMaterial(geo):null; // echter Waldboden, sobald geladen
  ground=new THREE.Mesh(geo,gm||new THREE.MeshLambertMaterial({vertexColors:true,map:groundTex}));ground.receiveShadow=true;world.add(ground);
  water=new THREE.Mesh(new THREE.PlaneGeometry(5000,5000),new THREE.MeshStandardMaterial({color:0x2c5a68,roughness:.12,metalness:.35,transparent:true,opacity:.9}));
  water.rotation.x=-Math.PI/2;water.position.y=0;world.add(water);
  // Bäume nach Walddichte, Einzelbäume auf Wiesen, Büsche an Waldrändern
  const list=[];
  // offener Wald (lichte Altbestände) und dichter, verwuschelter Wald mit Unterholz wechseln sich ab
  const near=(x,z)=>{if(Math.hypot(x-ISLE.lodge.x,z-ISLE.lodge.z)<ISLE.lodge.r*.9)return true;for(const k of ISLE.kanz)if(Math.hypot(x-k.x,z-k.z)<6)return true;return false};
  for(let i=0;i<220000&&list.length<14000;i++){const a=R(0,6.28),r=Math.sqrt(Math.random())*ISL*.98,x=Math.cos(a)*r,z=Math.sin(a)*r,h=heightAt(x,z);
    if(h<1.8||h>75||near(x,z))continue;const fd=forestD(x,z),sl=Math.abs(heightAt(x+2,z)-h)+Math.abs(heightAt(x,z+2)-h);if(sl>2.4)continue;
    const dense=fd>.64,dk=dense?.8:.36;
    if(fd>.55&&Math.random()<dk){list.push([x,z,fd>.62&&Math.random()<.75?'c':'d',R(.8,1.6)]);if(dense&&Math.random()<.45)list.push([x+R(-2.5,2.5),z+R(-2.5,2.5),'b',R(.8,1.4)])}
    else if(fd>.5&&Math.random()<.35)list.push([x,z,'b',R(.7,1.3)]);
    else if(Math.random()<.006)list.push([x,z,Math.random()<.6?'d':'c',R(.9,1.6)])}
  // Feldwiese: nur ein paar Büsche und zwei kleine Gehölze
  {const c=ISLE.kanz[2].cl;for(let i=0;i<34;i++){const a=R(0,6.28),r=Math.sqrt(Math.random())*.85,x=c.x+Math.cos(a)*c.rx*r,z=c.z+Math.sin(a)*c.rz*r;if(Math.hypot(x-ISLE.kanz[2].x,z-ISLE.kanz[2].z)<40)continue;list.push([x,z,'b',R(.8,1.6)])}
   for(const [gx,gz,n] of [[c.x+60,c.z-40,6],[c.x-30,c.z+55,4]])for(let i=0;i<n;i++)list.push([gx+R(-9,9),gz+R(-9,9),i%2?'d':'b',R(.9,1.4)])}
  if(!(typeof isleForestBuild==='function'&&isleForestBuild(list)))addTrees(list); // echte Bäume, Büsche, Gras, Steine – sonst einfache Ersatzbäume
  if(typeof ISF!=='undefined'&&ISF.on)grassMesh=null;else buildGrass(7000); // mit echtem Wald keine alten Halme mehr
  mapImg=null;
  if(typeof isleAfterBuild==='function')isleAfterBuild();
}
// Hochsitz (nur im Ansitz)
const hochsitz=new THREE.Group();scene.add(hochsitz);
(()=>{const wood=new THREE.MeshLambertMaterial({color:0x6b4a2e,map:groundTex}),wood2=new THREE.MeshLambertMaterial({color:0x553a24,map:groundTex});
  const hs=(w,h,d,x,y,z,m)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m||wood);b.position.set(x,y,z);b.castShadow=true;hochsitz.add(b);return b};
  hs(3.3,.14,.16,0,4.38,-1.1);hs(3.3,.07,.4,0,4.47,-1.05,wood2);hs(3.2,.85,.06,0,3.9,-1.16,wood2);
  for(const sx of [-1,1]){hs(.15,2.7,.15,sx*1.6,5,-1.1);hs(.14,.14,2.3,sx*1.6,4.38,0);hs(.2,3.6,.2,sx*1.5,1.8,-1.1);hs(.2,3.6,.2,sx*1.5,1.8,1.1)}
  hs(3.5,.16,.18,0,6.45,-1.1);hs(3.2,.08,2.4,0,3.45,0,wood2);hs(3.6,.06,2.6,0,6.6,0,wood2)})();
