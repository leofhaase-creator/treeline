'use strict';
// ===================== Wärmebild, Nachtjagd, Uhrzeit, Einstellungen =====================
// Fernglas „Nachtauge TB-50“ und Zielfernrohr „Nachtauge TH-15“ zeigen ein Wärmebild:
// Graustufen, warmes Wild leuchtet weiß, Rauschen, Anzeige mit Symbolen, Uhrzeit, Akku, Vergrößerung und Profil.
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
        float L(vec2 o){return dot(texture2D(t,vUv+o*px).rgb,vec3(.299,.587,.114));}
        float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
        void main(){
          // Schärfen statt Weichzeichnen: Mitte stärker, Nachbarn abziehen
          float c=L(vec2(0.)),n=(L(vec2(1.,0.))+L(vec2(-1.,0.))+L(vec2(0.,1.))+L(vec2(0.,-1.)))*.25;
          float l=clamp(c+(c-n)*.9,0.,1.);
          // warmes Wild (Alpha-Markierung) klar vom kühlen Hintergrund trennen
          float hot=smoothstep(.6,.63,c);
          float cool=.05+pow(clamp(l,0.,1.),1.15)*.5;
          float warm=.62+clamp((l-.63)*1.15,0.,.38);
          float v=mix(cool,warm,hot);
          v+=(h(floor(vUv/px)+fract(time*7.13))-.5)*.045;
          gl_FragColor=vec4(vec3(clamp(v,0.,1.)),1.);
        }`});
    const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),THERM.mat);q.frustumCulled=false;THERM.qScene.add(q);
  }
}
// Wärmesignatur des Wildes: Körper warm, Kontur (Fell am Rand, Läufe, Haupt) heller – wie auf echten Wärmebildern
function hotMaterial(o){
  const src=o.material,m=new THREE.MeshPhongMaterial({color:0x8a8a8a,emissive:0xb4b4b4,shininess:0,specular:0,fog:false,map:src.map||null,
    skinning:!!o.isSkinnedMesh,side:src.side,transparent:!!src.transparent,alphaTest:src.alphaTest||0});
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>',
    `#include <emissivemap_fragment>
     float rimD=abs(dot(normalize(normal),normalize(vViewPosition)));
     float rim=pow(1.-rimD,2.2);
     float fur=dot(diffuseColor.rgb,vec3(.333));
     totalEmissiveRadiance=totalEmissiveRadiance*(.92+fur*.18)+vec3(rim*.55);`)};
  return m;
}
const _thRender=renderer.render.bind(renderer);
function thermRender(c){
  thermSetup();
  const sv={bg:scene.background,fc:scene.fog.color.clone(),sun:sun.intensity,hemi:hemi.intensity,sky:sky.visible,stars:stars.visible};
  scene.background=THERM.bg;scene.fog.color.setRGB(.12,.12,.12);sun.intensity=.35;hemi.intensity=.75;sky.visible=false;stars.visible=false;
  const swapped=[];
  for(const a of animals){if(!a.g)continue;a.g.traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material))return;
    let hm=o.userData.hotM;if(!hm){hm=hotMaterial(o);o.userData.hotM=hm}
    swapped.push([o,o.material]);o.material=hm})}
  renderer.setRenderTarget(THERM.rt);renderer.clear();_thRender(scene,c);renderer.setRenderTarget(null);
  for(const [o,m] of swapped)o.material=m;
  scene.background=sv.bg;scene.fog.color.copy(sv.fc);sun.intensity=sv.sun;hemi.intensity=sv.hemi;sky.visible=sv.sky;stars.visible=sv.stars;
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
