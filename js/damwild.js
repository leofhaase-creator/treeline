'use strict';
// ===================== Damwild aus dem Rotwild-Modell =====================
// Gleiches GLB wie Rotwild („Realistic Deer 3D Model 2.0“, WildMesh 3D), aber:
// kleiner und zierlicher (Maßstab, schlankere Läufe), längerer Wedel (oben schwarz), weißer Spiegel mit schwarzer
// Umrandung, dunkler Aalstrich, weiße Flecken (Fellarten normal / dunkler / sehr dunkel, jedes Stück etwas anders).
// Fell komplett im Shader aus der Lage auf dem Modell (Modell-Zentimeter, x = vorne, y = oben, z = quer).
// Einziger globaler Name: DAM.
const DAM=(()=>{
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
function rng(seed){let s=(seed>>>0)||0x9e3779b9;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}

// ---------- Stücke ----------
// s = Maßstab gegenüber dem Modell (Rothirsch im Spiel 1,1), kg = Lebendgewicht, sh = Schulterhöhe (m, nur Anzeige),
// leg = Läufe schlanker (Querschnitt), neck/head wie GLB_VAR, geweih = Art des Geweihs, tier = Stufe in TRO (damhirsch)
const STUECKE={
  kalb:      {n:'Kalb',       w:'Jungtier (ein halbes Jahr)',sex:'jung',s:.50,kg:[15,28],neck:.86,head:1.2, leg:.84,tail:1.25,geweih:null},
  schmaltier:{n:'Schmaltier', w:'weiblich, einjährig',       sex:'w',   s:.63,kg:[26,36],neck:.84,head:.97,leg:.82,tail:1.35,geweih:null},
  alttier:   {n:'Alttier',    w:'weiblich, ab zwei Jahren',  sex:'w',   s:.69,kg:[35,48],neck:.84,head:.94, leg:.82,tail:1.4, geweih:null},
  spiesser:  {n:'Spießer',    w:'männlich, einjährig',       sex:'m',   s:.70,kg:[36,48],neck:.9, head:.96, leg:.83,tail:1.4, geweih:'spiess',tier:0},
  knieper:   {n:'Knieper',    w:'männlich, zweijährig',      sex:'m',   s:.75,kg:[46,62],neck:.95,head:.95, leg:.84,tail:1.45,geweih:'knieper',tier:1},
  schaufler1:{n:'Schaufler · gering', w:'männlich, drei bis vier Jahre',sex:'m',s:.78,kg:[58,72],neck:1.0,head:.95,leg:.85,tail:1.45,geweih:'schaufel',tier:2},
  schaufler2:{n:'Schaufler · mittel', w:'männlich, fünf bis sechs Jahre',sex:'m',s:.81,kg:[68,82],neck:1.03,head:.94,leg:.86,tail:1.5,geweih:'schaufel',tier:3},
  schaufler3:{n:'Schaufler · stark',  w:'männlich, sieben bis neun Jahre',sex:'m',s:.84,kg:[78,95],neck:1.06,head:.93,leg:.87,tail:1.5,geweih:'schaufel',tier:5},
  schaufler4:{n:'Schaufler · kapital',w:'männlich, reif (ab zehn Jahren)',sex:'m',s:.86,kg:[90,112],neck:1.08,head:.93,leg:.88,tail:1.5,geweih:'schaufel',tier:6}};
const REIHE=['kalb','schmaltier','alttier','spiesser','knieper','schaufler1','schaufler2','schaufler3','schaufler4'];

// ---------- Fellarten (Farben als Bildschirm-Werte wie im Spiel) ----------
const FELL={
  normal:{n:'normal braun',base:[.56,.36,.20],back:[.40,.25,.14],belly:[.93,.89,.80],leg:[.56,.40,.27],spot:[.97,.94,.86],spotAmt:1,eel:[.16,.10,.06],mirror:[.97,.96,.93],frame:[.05,.04,.035],tail:[.05,.04,.035],head:[.52,.38,.25]},
  dunkler:{n:'dunkler',base:[.40,.27,.17],back:[.27,.18,.12],belly:[.64,.57,.47],leg:[.42,.32,.23],spot:[.70,.62,.50],spotAmt:.55,eel:[.10,.07,.05],mirror:[.88,.85,.78],frame:[.05,.04,.035],tail:[.05,.04,.035],head:[.40,.30,.21]},
  schwarz:{n:'sehr dunkel',base:[.13,.11,.095],back:[.09,.075,.065],belly:[.22,.19,.16],leg:[.15,.13,.11],spot:[.30,.27,.23],spotAmt:.12,eel:[.05,.045,.04],mirror:[.45,.42,.38],frame:[.04,.035,.03],tail:[.04,.035,.03],head:[.15,.13,.11]}};

// Abweichung je Stück (Farbton, Helligkeit, Fleckenmenge und -größe)
function variation(fell,seed){const R=rng(seed^0x2c1b3c6d),F=FELL[fell]||FELL.normal;
  const hue=(R()-.5)*.10,lum=1+(R()-.5)*.16,sat=1+(R()-.5)*.2;
  const tint=c=>{const m=(c[0]+c[1]+c[2])/3;return [clamp((m+(c[0]-m)*sat)*lum*(1+hue),0,1),clamp((m+(c[1]-m)*sat)*lum,0,1),clamp((m+(c[2]-m)*sat)*lum*(1-hue),0,1)]};
  return {F,base:tint(F.base),back:tint(F.back),leg:tint(F.leg),head:tint(F.head),belly:F.belly,spot:F.spot,eel:F.eel,mirror:F.mirror,frame:F.frame,tail:F.tail,
    spotAmt:clamp(F.spotAmt*lerp(.65,1.2,R()),0,1),spotSize:lerp(.75,1.25,R()),spotOff:[R()*50,R()*50],line:lerp(.6,1,R()),eelW:lerp(.8,1.3,R())}}

// ---------- Fell-Shader ----------
function furShader(mat,V,tailIdx){
  const U={dBase:{value:new THREE.Vector3(...V.base)},dBack:{value:new THREE.Vector3(...V.back)},dBelly:{value:new THREE.Vector3(...V.belly)},dLeg:{value:new THREE.Vector3(...V.leg)},
    dHead:{value:new THREE.Vector3(...V.head)},dSpot:{value:new THREE.Vector3(...V.spot)},dEel:{value:new THREE.Vector3(...V.eel)},dMirror:{value:new THREE.Vector3(...V.mirror)},
    dFrame:{value:new THREE.Vector3(...V.frame)},dTail:{value:new THREE.Vector3(...V.tail)},dSpotAmt:{value:V.spotAmt},dSpotSize:{value:V.spotSize},dSpotOff:{value:new THREE.Vector2(...V.spotOff)},
    dLine:{value:V.line},dEelW:{value:V.eelW}};
  mat.userData.damU=U;
  mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
    sh.vertexShader='varying vec3 vRaw;varying vec3 vRawN;varying float vTail;\n'+sh.vertexShader.replace('#include <begin_vertex>',[
      '#include <begin_vertex>','vRaw=position;vRawN=normal;',
      // Wedel: Gewicht der Schwanzknochen ('+tailIdx[0]+'…'+tailIdx[1]+')
      'vTail=0.;for(int i=0;i<4;i++){float bi=skinIndex[i];if(bi>='+tailIdx[0]+'.5-1.&&bi<='+tailIdx[1]+'.5)vTail+=skinWeight[i];}'].join('\n'));
    sh.fragmentShader=['varying vec3 vRaw;varying vec3 vRawN;varying float vTail;',
      'uniform vec3 dBase,dBack,dBelly,dLeg,dHead,dSpot,dEel,dMirror,dFrame,dTail;uniform float dSpotAmt,dSpotSize,dLine,dEelW;uniform vec2 dSpotOff;',
      'float dh2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
      'vec2 dh22(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}',
      // Flecken: Zellen-Rauschen, Mittelpunkt je Zelle, nur jede n-te Zelle sichtbar
      'float dSpots(vec2 q,float side){vec2 c=floor(q),f=fract(q);float best=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j));vec2 id=c+o+side*17.;vec2 r=dh22(id);',
      ' float keep=step(dh2(id+3.1),dSpotAmt);float rad=(.16+.11*dh2(id+7.7))*dSpotSize;float d=length(o+r*.7+.15-f);best=max(best,keep*smoothstep(rad,rad*.55,d));}return best;}',
      sh.fragmentShader].join('\n').replace('#include <map_fragment>',[
      'vec4 tx=texture2D(map,vUv);float L=dot(tx.rgb,vec3(.3,.59,.11));float det=pow(clamp(L/.58,.55,1.45),.75);',
      'vec3 p=vRaw;vec3 n=normalize(vRawN);',
      // Grundfarbe: Rücken dunkler, Bauch hell, Läufe, Kopf
      'float th=atan(abs(p.z),p.y-80.);', // 0 = Rücken oben, 1,57 = Seite, 3,14 = Bauch
      'vec3 col=mix(dBack,dBase,smoothstep(.25,1.,th));',
      'float belly=smoothstep(1.95,2.3,th)*smoothstep(-44.,-30.,p.x)*(1.-smoothstep(46.,58.,p.x))*smoothstep(46.,58.,p.y);',
      'col=mix(col,dBelly,belly);',
      'float leg=1.-smoothstep(34.,52.,p.y);col=mix(col,dLeg,leg*.8);',
      // Innenseite der Keulen und Läufe heller
      'col=mix(col,dBelly,leg*smoothstep(.2,.8,-sign(p.z)*n.z)*.45);',
      'float head=smoothstep(86.,96.,p.x);col=mix(col,dHead,head);',
      // Hals unten heller (Drossel)
      'col=mix(col,mix(dHead,dBelly,.35),smoothstep(56.,66.,p.x)*(1.-head)*smoothstep(-.1,-.7,n.y)*.6);',
      // Augen und Windfang dunkel
      'float de=min(distance(p,vec3(106.9,94.98,7.47)),distance(p,vec3(106.9,94.98,-7.47)));col=mix(col,vec3(.02),smoothstep(2.6,1.6,de));',
      'col=mix(col,dFrame*1.4,smoothstep(116.5,119.5,p.x)*smoothstep(88.,80.,p.y));',
      // Flecken auf Rumpf und Keulen (abgewickelt: x entlang, Bogen um die Körperachse)
      'vec2 q=vec2(p.x/4.6,th*20./4.2)/dSpotSize+dSpotOff;float sp=dSpots(q,sign(p.z));',
      'float zone=smoothstep(-46.,-38.,p.x)*(1.-smoothstep(40.,56.,p.x+(p.y-85.)*.5))*smoothstep(.28,.5,th)*(1.-smoothstep(1.55,1.8,th))*smoothstep(58.,70.,p.y);',
      // Fleckenlinie unten an der Flanke
      'float lineB=smoothstep(.09,.0,abs(th-1.62))*smoothstep(-34.,-26.,p.x)*(1.-smoothstep(30.,40.,p.x))*(.55+.45*sin(p.x*.9+dSpotOff.x));',
      'col=mix(col,dSpot,clamp(sp*zone+lineB*dLine*dSpotAmt*.9,0.,1.)*.92);',
      // Aalstrich auf dem Rücken bis zum Wedel
      'float eel=smoothstep(1.9*dEelW,.9*dEelW,abs(p.z))*smoothstep(.2,.6,n.y)*smoothstep(-50.,-40.,p.x)*(1.-smoothstep(52.,62.,p.x));col=mix(col,dEel,eel*.85);',
      // Spiegel (weiß) mit schwarzer Umrandung (Hufeisen, unten offen)
      'float rear=smoothstep(-36.,-44.,p.x)*smoothstep(.15,-.35,n.x);',
      'float e=length(vec2(p.z/11.5,(p.y-83.)/15.));',
      'float mir=rear*smoothstep(1.,.9,e);col=mix(col,dMirror,mir);',
      'float frame=rear*smoothstep(.93,1.,e)*smoothstep(1.24,1.14,e)*smoothstep(74.,82.,p.y);col=mix(col,dFrame,frame);',
      // Wedel: Rückseite schwarz, Unterseite (zum Spiegel) weiß
      'float tailBack=smoothstep(-.1,-.5,n.x);col=mix(col,mix(dMirror,dTail,tailBack),smoothstep(.3,.7,vTail));',
      'diffuseColor.rgb*=col*det;'].join('\n'));
  };
  mat.customProgramCacheKey=()=>'damG';
  if(typeof eyeGloss==='function'){mat.userData.eyeG=0;eyeGloss(mat,'deer')}   // Augen feucht und glänzend (glbassets.js)
}

// ---------- Bau eines Stücks ----------
// gltf: geladenes Rotwild-Modell; kk: Schlüssel aus STUECKE; o: {fell, seed}
function build(gltf,kk,o){o=o||{};const S=STUECKE[kk],seed=(o.seed>>>0)||1,R=rng(seed);
  const g=new THREE.Group();const s=S.s*(1+(R()-.5)*.05);g.scale.setScalar(s);
  const root=THREE.SkeletonUtils.clone(gltf.scene);root.scale.setScalar(.01);root.rotation.y=-Math.PI/2;g.add(root);
  const bones={},V=variation(o.fell||'normal',seed);let mat=null;
  root.traverse(q=>{if(q.isBone)bones[q.name.replace(/_\d+$/,'')]=q;
    if(q.isMesh){q.frustumCulled=false;q.castShadow=true;
      if(q.isSkinnedMesh){const bs=q.skeleton.bones,ti=bs.findIndex(b=>/^Tail1/.test(b.name)),te=bs.findIndex(b=>/^Tail4/.test(b.name));
        q.material=q.material.clone();q.material.color.setRGB(1,1,1);furShader(q.material,V,[ti,te]);mat=q.material}
      else q.visible=false}});// Rotwild-Geweih aus
  // Haltung: erstes Bild der Steh-Animation (wie Prüfseiten)
  if(gltf.animations.length){const mx=new THREE.AnimationMixer(root);mx.clipAction(gltf.animations[0]).play();mx.update(0)}
  // Proportionen: Hals/Kopf, schlanke Läufe, längerer Wedel
  const B=n=>bones[n];
  if(B('Neck1')){B('Neck1').scale.set(S.neck,1,S.neck);if(B('Head'))B('Head').scale.set(S.head/S.neck,S.head,S.head/S.neck)}
  for(const sd of ['FR','FL','BR','BL']){const b=B('Leg'+sd+'2');if(b)b.scale.set(S.leg,1,S.leg)}
  const tl=B('Tail1');if(tl)tl.scale.set(1,S.tail,1);
  g.updateMatrixWorld(true);
  const kg=Math.round(lerp(S.kg[0],S.kg[1],clamp(o.kgFrac==null?R():o.kgFrac,0,1)));
  return {g,root,head:B('Head'),bones,mat,V,kk,S,s,kg,seed}}

// Farbe/Variation eines fertigen Stücks ändern (ohne Neubau)
function setFell(A,fell,seed){const V=variation(fell,seed),U=A.mat&&A.mat.userData.damU;if(!U)return;
  for(const k of ['base','back','belly','leg','head','spot','eel','mirror','frame','tail'])U['d'+k[0].toUpperCase()+k.slice(1)].value.set(...V[k]);
  U.dSpotAmt.value=V.spotAmt;U.dSpotSize.value=V.spotSize;U.dSpotOff.value.set(...V.spotOff);U.dLine.value=V.line;U.dEelW.value=V.eelW;A.V=V}

// Rosenstöcke: Oberseite des Schädels im Kopf-Raum (Modell-Einheiten; x quer, −z oben, y vorne)
// → {bh: halber Abstand der Rosenböden in echten cm, at: Mitte zwischen den Rosenböden im Kopf-Raum, k: Kopf-Einheiten je cm}
// Rosenboden liegt ROSE_EIN Kopf-Einheiten unter der höchsten Hautstelle (Haut fällt nach außen ab → kein Luftspalt unter der Rose)
const ROSE_EIN=1.9;
function pedicles(A){if(A.ped)return A.ped;const root=A.root,head=A.head;root.updateMatrixWorld(true);let sk=null;root.traverse(q=>{if(q.isSkinnedMesh&&!sk)sk=q});
  const inv=new THREE.Matrix4().copy(head.matrixWorld).invert(),p=new THREE.Vector3(),pa=sk.geometry.attributes.position,top=[1e9,1e9];
  for(let i=0;i<pa.count;i++){p.fromBufferAttribute(pa,i);sk.boneTransform(i,p);p.applyMatrix4(sk.matrixWorld).applyMatrix4(inv);
    for(let k=0;k<2;k++){const sx=k?1:-1;if(Math.abs(p.x-sx*4.2)<1.6&&p.y>5&&p.y<13&&p.z<top[k])top[k]=p.z}}
  const hs=new THREE.Vector3();head.getWorldScale(hs);const unitM=(hs.x+hs.y+hs.z)/3;// Meter je Kopf-Einheit
  A.ped={bh:4.2*unitM*100,at:new THREE.Vector3(0,9,Math.min(top[0],top[1])+ROSE_EIN),k:.01/unitM};return A.ped}
// Geweih (Gruppe im Trophäen-Raum in cm, Rosenböden bei (±bh,0,0)) an den Kopf setzen; tilt = Neigung nach hinten
function mountAntler(A,ant,tilt){const P=pedicles(A),w=new THREE.Group();
  w.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(1,0,0),new THREE.Vector3(0,0,-1),new THREE.Vector3(0,1,0)));
  w.position.copy(P.at);w.scale.setScalar(P.k);
  const inner=new THREE.Group();inner.rotation.x=-(tilt==null?.3:tilt);inner.add(ant);w.add(inner);A.head.add(w);A.ant=w;
  ant.traverse(q=>{if(q.isMesh){q.frustumCulled=false;q.raycast=()=>{}}});return w}

return {STUECKE,REIHE,FELL,build,setFell,variation,pedicles,mountAntler,furShader,rng};
})();
