'use strict';
// ===================== Wärmebild, Nachtjagd, Uhrzeit, Einstellungen =====================
// Fernglas „Nachtauge TB-50“ und Zielfernrohr „Nachtauge TH-15“ zeigen ein Wärmebild:
// Graustufen, nur Wild erscheint warm (Rumpf gleichmäßig, Haupt/Lauscher/Läufe heller, Geweih kühl), Rauschen, Anzeige mit Symbolen, Uhrzeit, Akku, Vergrößerung und Profil.
const THERM={model:null,rt:null,qScene:null,qCam:null,mat:null,bg:null,active:false};

// ---------- Modell des Wärmebild-Zielfernrohrs ----------
(function(){
  if(typeof fetch!=='function')return;
  const dec=(t,T)=>{const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
  const TL=new THREE.TextureLoader(),tx=f=>{const t=TL.load('models/'+f);if(THREE.LinearEncoding)t.encoding=THREE.LinearEncoding;t.flipY=false;return t};
  fetch('models/scope_th15.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{
    const mats={};for(const k in j.mats){const e=j.mats[k],m=new THREE.MeshStandardMaterial({color:0xffffff,metalness:.85,roughness:1});if(e.map)m.map=tx(e.map);if(e.mr){m.metalnessMap=m.roughnessMap=tx(e.mr)}mats[k]=m}
    THERM.model=j.parts.map(q=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(dec(q.pos,Float32Array),3));
      g.setAttribute('uv',new THREE.BufferAttribute(dec(q.uv,Float32Array),2));g.setIndex(new THREE.BufferAttribute(dec(q.idx,Uint32Array),1));
      g.setAttribute('normal',new THREE.BufferAttribute(dec(q.nrm,Int8Array),3,true));return {g,mat:mats[String(q.mat)]}});
    const gl=curGlass();if(gl&&gl.thermal)buildRifle();
  }).catch(()=>{});
})();

// ---------- Wann ist Wärmebild an? ----------
function thermalGlass(){const g=GLASSES[cfg.glass];return !!(g&&g.thermal)}
function thermalScope(){const g=curGlass();return !!(g&&g.thermal)}
function thermalNow(){return optP>.55&&((optKind==='glass'&&thermalGlass())||(optKind==='scope'&&thermalScope()))}

// ---------- Darstellung ----------
// Zwei Schritte: 1) die Szene in ein Zwischenbild, das Wild dabei als Marke (Deckkraft 0, Farbe Wärme/0/Wärme), 2) Umrechnung in Graustufen.
// Nur Stellen mit Marke werden als warm gezeigt. Schnee, Lampen oder helle Wände bleiben kühl, egal wie hell sie sind.
function thermSetup(){
  const sz=renderer.getDrawingBufferSize(new THREE.Vector2());
  if(!THERM.rt||THERM.rt.width!==sz.x||THERM.rt.height!==sz.y){if(THERM.rt)THERM.rt.dispose();
    // mit Kantenglättung (WebGL2), damit die Umrisse sauber und nicht treppig sind
    const ms=renderer.capabilities&&renderer.capabilities.isWebGL2&&THREE.WebGLMultisampleRenderTarget;
    THERM.rt=ms?new THREE.WebGLMultisampleRenderTarget(sz.x,sz.y,{depthBuffer:true}):new THREE.WebGLRenderTarget(sz.x,sz.y,{depthBuffer:true});if(ms)THERM.rt.samples=4}
  if(!THERM.qScene){
    THERM.qScene=new THREE.Scene();THERM.qCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);THERM.bg=new THREE.Color(.1,.1,.1);
    THERM.mat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:null},px:{value:new THREE.Vector2()},time:{value:0}},
      vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`uniform sampler2D t;uniform vec2 px;uniform float time;varying vec2 vUv;
        // Anteil Wild an dieser Stelle (0…1): wenig Deckkraft UND die Farbe der Marke (halb durchsichtige Blätter haben nur das erste)
        float M(vec4 q){return clamp(1.-q.a,0.,1.)*smoothstep(.02,.1,min(q.r,q.b)-q.g);}
        float L(vec4 q){return dot(q.rgb,vec3(.299,.587,.114));}
        vec4 T(vec2 o){return texture2D(t,vUv+o*px);}
        // Umgebung ohne die Marke, damit am Wild kein Rand entsteht
        float N(vec2 o,float c){vec4 q=T(o);return mix(L(q),c,step(.02,M(q)));}
        float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
        void main(){
          vec4 q=T(vec2(0.));float hot=M(q),c=L(q);
          float n=(N(vec2(1.,0.),c)+N(vec2(-1.,0.),c)+N(vec2(0.,1.),c)+N(vec2(0.,-1.),c))*.25;
          float l=clamp(c+(c-n)*.9,0.,1.);
          float cool=.05+pow(l,1.15)*.42;
          float v=mix(cool,mix(.7,q.r,hot),hot);
          v+=(h(floor(vUv/px)+fract(time*7.13))-.5)*mix(.045,.02,hot);
          gl_FragColor=vec4(vec3(clamp(v,0.,1.)),1.);
        }`});
    const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),THERM.mat);q.frustumCulled=false;THERM.qScene.add(q);
  }
}
// Wärme je Körperteil (0…1): Rumpf gleichmäßig warm, Träger etwas, Haupt, Lauscher und Läufe heller, Geweih/Gehörn/Waffen kühl
const TH_W={rumpf:.72,hals:.77,kopf:.86,ohr:.93,lauf:.85,wedel:.68,kuehl:.33};
const thTeil=n=>/^ear/i.test(n)?'ohr':/^(head|nose|jaw|eye|tongue|mouth)/i.test(n)?'kopf':/^neck\d?(_|$)/i.test(n)?'hals':/^(leg|thigh|shin|foot|claws|helper_(foot|shin))/i.test(n)?'lauf':/^tail/i.test(n)?'wedel':'rumpf';
// einmal je Körperform: Wärme je Eckpunkt aus den Knochen (weiche Übergänge an Hals und Schultern)
function thWaerme(o){const G=o.geometry;if(G.attributes.thW)return;const I=G.attributes.skinIndex,S=G.attributes.skinWeight,n=G.attributes.position.count,W=new Float32Array(n),B=o.skeleton.bones.map(b=>TH_W[thTeil(b.name||'')]);
  for(let i=0;i<n;i++){let w=0,s=0;for(const k of ['X','Y','Z','W']){const g=S['get'+k](i),j=I['get'+k](i);if(g>0){w+=g*(B[j]||TH_W.rumpf);s+=g}}W[i]=s>0?w/s:TH_W.rumpf}
  G.setAttribute('thW',new THREE.BufferAttribute(W,1))}
const TH_MAT=new Map(),TH_NIX=new THREE.MeshBasicMaterial({visible:false});
// skelett: Hat das Stück einen Körper mit Skelett? Dann sind alle losen Teile daran Geweih, Zähne oder Augen (kühl)
function hotMaterial(o,skelett){
  const src=o.material;if(src.alphaMap&&o.isSkinnedMesh)return TH_NIX;                    // Fell-Schichten: der Körper darunter genügt
  const wert=o.isSkinnedMesh?0:skelett?TH_W.kuehl:TH_W.rumpf,at=src.alphaTest||0,key=[!!o.isSkinnedMesh,src.side,at,at&&src.map?src.map.uuid:'',!!src.morphTargets,wert].join('|');
  if(o.isSkinnedMesh)thWaerme(o);let m=TH_MAT.get(key);if(m)return m;
  m=new THREE.MeshPhongMaterial({shininess:0,specular:0,fog:false,map:at?src.map:null,skinning:!!o.isSkinnedMesh,morphTargets:!!src.morphTargets,side:src.side,alphaTest:at});
  m.onBeforeCompile=sh=>{sh.uniforms.thK={value:wert};
    sh.vertexShader='attribute float thW;varying float vTh;varying float vOben;\n'+sh.vertexShader.replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\nvTh=thW;vOben=normalize((vec4(transformedNormal,0.)*viewMatrix).xyz).y;');
    // weiche Abstufung: unten (Bauch, wenig Haar) etwas wärmer, zum Rand hin etwas kühler
    sh.fragmentShader='uniform float thK;varying float vTh;varying float vOben;\n'+sh.fragmentShader.replace('#include <dithering_fragment>',`
     float thR=1.-abs(dot(normalize(normal),normalize(vViewPosition)));
     float thV=clamp((vTh+thK)*(1.-.16*thR*thR)-.05*vOben,.2,1.);gl_FragColor=vec4(thV,0.,thV,0.);`)};
  m.customProgramCacheKey=()=>'waerme';TH_MAT.set(key,m);return m;
}
const _thRender=renderer.render.bind(renderer);
const TH_NEBEL=.35;                                                                       // so weit rückt der Dunst heran (entspricht etwa einem Fünftel der Trübung auf 200 m)
function thermRender(c){
  thermSetup();
  const F=scene.fog,sv={bg:scene.background,fc:F.color.clone(),fn:F.near,ff:F.far,sun:sun.intensity,hemi:hemi.intensity,sky:sky.visible,stars:stars.visible};
  scene.background=THERM.bg;F.color.setRGB(.12,.12,.12);sun.intensity=.35;hemi.intensity=.75;sky.visible=false;stars.visible=false;
  const K=typeof MP!=='undefined'&&MP&&MP.fog;if(K&&F.far<K[1]){F.near=K[0]+(F.near-K[0])*TH_NEBEL;F.far=K[1]+(F.far-K[1])*TH_NEBEL}
  const swapped=[];
  for(const a of animals){if(!a.g)continue;const L=[];let sk=false;
    // Was im normalen Bild unsichtbar ist (Trefferzonen, abgeworfenes Geweih …), bleibt es auch hier
    a.g.traverseVisible(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material)||!o.material.visible)return;if(o.isSkinnedMesh)sk=true;L.push(o)});
    for(const o of L){swapped.push([o,o.material]);o.material=hotMaterial(o,sk)}}
  try{renderer.setRenderTarget(THERM.rt);renderer.clear();_thRender(scene,c)}
  finally{renderer.setRenderTarget(null);for(const [o,m] of swapped)o.material=m;
    scene.background=sv.bg;F.color.copy(sv.fc);F.near=sv.fn;F.far=sv.ff;sun.intensity=sv.sun;hemi.intensity=sv.hemi;sky.visible=sv.sky;stars.visible=sv.stars}
  THERM.mat.uniforms.t.value=THERM.rt.texture;THERM.mat.uniforms.px.value.set(1/THERM.rt.width,1/THERM.rt.height);THERM.mat.uniforms.time.value=performance.now()/1000;
  _thRender(THERM.qScene,THERM.qCam);
}
renderer.render=function(s,c){if(s===scene&&thermalNow())return thermRender(c);return _thRender(s,c)};

// ---------- Anzeige im Wärmebild (wie im Foto: Symbole, Uhrzeit, Akku, Entfernung, Profil) ----------
(()=>{const o=document.createElement('div');o.id='thermOv';
  const svg=(p,vb)=>'<svg viewBox="'+(vb||'0 0 24 24')+'">'+p+'</svg>';
  o.innerHTML='<div class="tbar">'+
    svg('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/>')+
    svg('<path d="M2 9c5.5-5 14.5-5 20 0M5.5 12.5c3.6-3.2 9.4-3.2 13 0M9 16c1.7-1.4 4.3-1.4 6 0" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="19" r="1.4" fill="currentColor"/><path d="M3 3l18 18" stroke="currentColor" stroke-width="2"/>')+
    svg('<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 17l4-10 4 10M9.6 13.4h4.8" fill="none" stroke="currentColor" stroke-width="2"/>')+
    svg('<rect x="3" y="4" width="14" height="16" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 8h2M6 12h2M6 16h2M12 8h2M12 12h2" stroke="currentColor" stroke-width="2"/><circle cx="19" cy="18" r="3" fill="currentColor"/>')+
    '<span id="thClock">22:30</span>'+svg('<rect x="1" y="6" width="26" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="4" y="9" width="19" height="6" fill="currentColor"/><rect x="28" y="9.5" width="2" height="5" fill="currentColor"/>','0 0 32 24')+
    '</div><div class="tcross"><i class="h l"></i><i class="h r"></i><i class="v t"></i><i class="v b"></i><b></b></div>'+
    '<div class="tfoot"><span id="thProf">100m  Profil1</span></div><div class="tzoom" id="thZoom">5.0×</div><div class="tbrand"><span>▚</span>Nachtauge</div>';
  document.body.appendChild(o)})();
function thermTick(){
  const on=thermalNow(),sc=on&&optKind==='scope';
  document.body.classList.toggle('therm',on);document.body.classList.toggle('thscope',sc);
  if(on){const c=document.getElementById('thClock');if(c&&typeof clockText==='function')c.textContent=clockText();
    const z=optKind==='glass'?GLASSES[cfg.glass].mag:W().zf[zl-1];document.getElementById('thZoom').textContent=(+z).toFixed(1)+'×';
    document.getElementById('thProf').textContent=(W().zero||100)+'m  Profil1'}
  if(typeof requestAnimationFrame==='function')requestAnimationFrame(thermTick);
}
thermTick();

// ---------- Strafe: Wärmebild-Zielfernrohr nur auf Schwarzwild ----------
{const _h=hitAnimal;hitAnimal=function(a){
  const sau=a&&((a.k&&a.k.body==='sau')||['bache','keiler','ueberl','frischling'].includes(a.kk));
  if(thermalScope()&&a&&!sau){SH.money=Math.max(0,SH.money-300);shopSave();renderHud();
    setTimeout(()=>msg('Wärmebild-Zielfernrohr nur auf Schwarzwild erlaubt – Strafe 300 $',4.5),900)}
  return _h.apply(this,arguments)}}

// ---------- Uhrzeit für 100 $ und Einstellungen-Knopf ----------
const TIME_OPTS=[['19:30',0],['20:30',60],['21:30',120],['23:00',210],['01:00',330],['03:00',450]];
function setClock(min){
  if(!started||ended){msg('Erst eine Jagd beginnen, dann die Uhrzeit wählen',3);return}
  if(MP.mode==='stand'){msg('Am Schießstand gibt es keine Uhrzeit',2.5);return}
  const t=min/clockRate();
  if(t>=1&&!hasThermal()){msg('Nach Büchsenlicht jagst du nur mit Wärmebild – im Shop unter Ferngläser oder Zielfernrohre',4.5);return}
  if(SH.money<100){msg('Nicht genug Geld (100 $)',2.5);return}
  SH.money-=100;shopSave();renderHud();dayT=Math.min(t,dayMax()-.01);applyDay(Math.min(1,dayT));document.getElementById('clock').textContent=clockText();
  msg('Uhrzeit auf '+clockText()+' gestellt · −100 $',3);renderTime();
}
function renderTime(){
  const box=document.getElementById('oTime');if(!box)return;box.textContent='';
  for(const [lab,min] of TIME_OPTS){const b=document.createElement('button');b.className='opt';const night=min>=clockRate();
    const tt=document.createElement('b');tt.textContent=lab;b.appendChild(tt);b.appendChild(document.createTextNode(night?(hasThermal()?'Nacht · mit Wärmebild':'Nacht · nur mit Wärmebild'):'Büchsenlicht'));
    if(night&&!hasThermal())b.classList.add('off');
    b.addEventListener('click',()=>setClock(min));box.appendChild(b)}
}
(()=>{
  // Shot Review und Uhrzeit in die Einstellungen
  const sp=document.querySelector?document.querySelector('#settings .sp'):null;if(!sp)return;
  const h2=sp.querySelector('h2');if(h2)h2.textContent='Einstellungen';
  const rb=document.createElement('button');rb.className='sec';rb.id='sRev';rb.textContent='Shot Review ansehen';
  rb.addEventListener('click',()=>{document.getElementById('settings').style.display='none';paused=false;openReview()});
  if(h2&&h2.nextSibling)sp.insertBefore(rb,h2.nextSibling);
  const h3=document.createElement('h3');h3.textContent='Uhrzeit (100 $)';const box=document.createElement('div');box.className='opts';box.id='oTime';
  const foot=document.getElementById('sFoot');sp.insertBefore(h3,foot);sp.insertBefore(box,foot);
})();
{const _rs=renderSettings;renderSettings=function(){const r=_rs.apply(this,arguments);renderTime();return r}}
