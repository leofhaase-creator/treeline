
// ===================== Spielzustand =====================
let yaw=0,pitch=-.1,fov=60,zl=1,started=false,ended=false,paused=false,kick=0,score=0,mag=W().mag,cool=0,spawnT=3,msgT=0;
let dayT=0,time=0,windDir=R(-.4,.4),windTarget=windDir,windSpd=R(1,2.5),windT=40,scentT=0,birdT=2,owlT=20,senseT=0,warnLvl=0;
let bState='ready',bT=0,swayMul=1,swayBoost=0,callCD=0,lookA=null,look=0,cardT=0,hintShown=false;
const report=[],shots=[],puffs=[];
const PL={onFoot:false,x:0,z:0,crouch:false,moving:false,noise:0,speed:0,stick:false,stepD:0,bob:0,hr:0,jx:0,jy:0};

// ===================== Ton =====================
let ac=null,master=null,echo=null,windGain=null;
function initAudio(){if(ac)return;try{
  ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume();
  master=ac.createGain();master.gain.value=.9;master.connect(ac.destination);
  const dl=ac.createDelay(1);dl.delayTime.value=.42;const fb=ac.createGain();fb.gain.value=.32;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;
  echo=ac.createGain();echo.gain.value=.5;echo.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(master);
  const n=ac.sampleRate*3,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let last=0;
  for(let i=0;i<n;i++){last=(last+.02*(Math.random()*2-1))/1.02;d[i]=last*3.5}
  const src=ac.createBufferSource();src.buffer=b;src.loop=true;windGain=ac.createGain();windGain.gain.value=.04;src.connect(windGain);windGain.connect(master);src.start();
}catch(e){ac=null}}
const noiseBuf={};   // „Flüssig“ (12/2026): Rauschpuffer je (Dauer, Kurve) einmal bauen statt bei jedem Schuss 60 000 Werte mit Math.pow zu füllen
function noise(dur,o){o=o||{};if(!ac)return;try{const n=Math.max(1,ac.sampleRate*dur|0),pw=o.pow||6,key=n+'|'+pw+'|'+ac.sampleRate;let b=noiseBuf[key];
  if(!b){b=noiseBuf[key]=ac.createBuffer(1,n,ac.sampleRate);const d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,pw)}
  const s=ac.createBufferSource();s.buffer=b;const fl=ac.createBiquadFilter();fl.type=o.type||'lowpass';fl.frequency.value=o.f||1500;fl.Q.value=o.q||1;
  const gn=ac.createGain();gn.gain.value=o.g||1;s.connect(fl);fl.connect(gn);gn.connect(master);if(o.fx)gn.connect(echo);s.start(ac.currentTime+(o.at||0))}catch(e){}}
function tone(f0,f1,dur,o){o=o||{};if(!ac)return;try{const os=ac.createOscillator(),gn=ac.createGain();os.type=o.type||'sine';const t0=ac.currentTime+(o.at||0);
  os.frequency.setValueAtTime(f0,t0);os.frequency.exponentialRampToValueAtTime(f1,t0+dur);gn.gain.setValueAtTime(0,t0);gn.gain.linearRampToValueAtTime(o.g||.2,t0+.008);gn.gain.exponentialRampToValueAtTime(.001,t0+dur);
  os.connect(gn);gn.connect(master);os.start(t0);os.stop(t0+dur+.05)}catch(e){}}
const vol=p=>p?clamp(1-cam.position.distanceTo(p)/320,.08,1):1;
const shotSound=()=>{const w=W(),sp=typeof curSupp==='function'?curSupp():null,q=sp?Math.pow(10,-sp.db/40):1;noise(sp?.7:1.3,{f:(sp?900:1500)+300*w.recoil,g:(.8+.3*w.recoil)*q,pow:7,fx:!sp});if(sp){noise(.05,{f:2600,type:'highpass',g:.25,pow:3});return}noise(.12,{f:3500,type:'highpass',g:.35,pow:3})};
const kugelschlag=at=>tone(120,45,.2,{g:.55,at});
const click=(f,g,at)=>{noise(.035,{f:f||3800,type:'bandpass',q:3,g:g||.5,pow:2,at});tone((f||3800)*.6,(f||3800)*.5,.03,{g:(g||.5)*.25,type:'square',at})};
function schreck(p){const v=vol(p);for(let i=0;i<RI(2,3);i++)noise(.22,{f:850,type:'bandpass',q:5,g:1.4*v,pow:2,at:i*.9})}
function bird(){const n=RI(2,5),b=R(2800,4200);for(let i=0;i<n;i++)tone(b,b*R(1.1,1.4),.08,{g:.035,at:i*.12})}
function owl(){tone(430,390,.35,{g:.07});tone(410,360,.6,{g:.07,at:.55})}
function fiep(){for(let i=0;i<3;i++)tone(1450,1250,.35,{g:.14,type:'triangle',at:i*.6})}
function stepSound(v,forest){noise(.09,{f:forest?2200:900,type:forest?'bandpass':'lowpass',q:1.5,g:.12+.4*v,pow:3});if(forest&&Math.random()<.25)click(2600,.1+.2*v,.03)}
function clothSound(){noise(.18,{f:700,type:'bandpass',q:.8,g:.15,pow:2})}

// ===================== Waffe in der Hand (Viewmodel) =====================
const vmLights=[new THREE.HemisphereLight(0xffe7cc,0x3a3226,1),new THREE.DirectionalLight(0xffc28a,.9)];
vmLights[1].position.set(-1,1.2,.6);vmLights.forEach(l=>vmScene.add(l));
window.ZF_LINEAR=true;   // Spiel rechnet ohne sRGB-Ausgabe: Zielfernrohr-Texturen linear lesen (wie die Waffen)
const VM_ADS=new THREE.Vector3(0,-.075,-.215);  // Anschlag: Lage der Waffe vor dem Auge (wird beim echten Glas nach Achshöhe und Augenabstand gesetzt)
const rifle=new THREE.Group(),rifleBody=new THREE.Group(),bolt=new THREE.Group();rifle.add(rifleBody);vmScene.add(rifle);
const woodM=new THREE.MeshStandardMaterial({color:0x6b3a1e,roughness:.45,metalness:0,map:groundTex}),steelM=new THREE.MeshStandardMaterial({color:0x26282b,roughness:.32,metalness:.75}),blackM=new THREE.MeshStandardMaterial({color:0x121314,roughness:.5,metalness:.4}),glassM=new THREE.MeshStandardMaterial({color:0x1d3346,roughness:.05,metalness:.9});
function vbox(m,w,h,d,x,y,z,par,rx){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);if(rx)b.rotation.x=rx;(par||rifleBody).add(b);return b}
function vcyl(m,r1,r2,l,x,y,z,par,seg){const c=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,l,seg||18),m);c.rotation.x=Math.PI/2;c.position.set(x,y,z);(par||rifleBody).add(c);return c}
// Schaftmaterialien: Holz (Maserung im Shader) und Kunststoff (Narbung)
const NOISE_GLSL='float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\nfloat vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n';
function stockShader(m,kind){
  m.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec3 vSP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSP=position;');
    const wood=['float w=vn3(vSP*vec3(60.,60.,5.))*5.+vSP.y*95.+vSP.x*35.;',
      'float ring=smoothstep(.15,.95,abs(fract(w)-.5)*2.);',
      'float fine=vn3(vSP*vec3(900.,900.,40.));',
      'vec3 c1=vec3(.16,.065,.025),c2=vec3(.33,.15,.06);',
      'diffuseColor.rgb=mix(c1,c2,ring*.75+fine*.25)*(.85+.3*vn3(vSP*vec3(14.,14.,3.)));'].join('\n');
    const poly=['float st=vn3(vSP*700.)*.6+vn3(vSP*1900.)*.4;',
      'diffuseColor.rgb=vec3(.030,.031,.030)*(.8+.45*st);'].join('\n');
    sh.fragmentShader='varying vec3 vSP;\n'+NOISE_GLSL+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(kind==='holz'?wood:poly));
    if(kind!=='holz')sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(.62+.3*(vn3(vSP*1100.)-.5),0.,1.);');
  };
  m.customProgramCacheKey=()=>'stock-'+kind;return m;
}
const stockMats={holz:stockShader(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.42,metalness:0,side:THREE.DoubleSide}),'holz'),
  kunst:stockShader(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.65,metalness:0,side:THREE.DoubleSide}),'kunst')};
const rubberM=new THREE.MeshStandardMaterial({color:0x0d0d0d,roughness:.92,metalness:0,side:THREE.DoubleSide});
const steelD=new THREE.MeshStandardMaterial({color:0x26282b,roughness:.32,metalness:.75,side:THREE.DoubleSide}),blackD=new THREE.MeshStandardMaterial({color:0x121314,roughness:.5,metalness:.4,side:THREE.DoubleSide});
// Echtes Waffenmodell (SPR 208, aus der Datei des Spielers), je Kaliber etwas verändert
let RIFLEM=null,boltLift=-1.25,boltZ0=.06;
const RVAR={r222:{bl:.92,br:.78,brake:0,sc:.95,mag:.8},r93:{bl:.94,br:1.22,brake:0,sc:.92,mag:.9},r308:{bl:1,br:1,brake:0,sc:1,mag:1},w65:{bl:1.1,br:.9,brake:0,sc:1.12,mag:1},r3006:{bl:1,br:1.05,brake:0,sc:1.05,mag:.9},m300:{bl:1.05,br:1.2,brake:1,sc:1.15,mag:.72}};
function loadRifleModel(){
  if(typeof fetch!=='function')return Promise.resolve(false);
  return fetch('models/rifle.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{
    const dec=(t,T)=>{const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
    const parts={};
    for(const k in j.parts){const q=j.parts[k],g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.BufferAttribute(dec(q.pos,Float32Array),3));
      g.setAttribute('normal',new THREE.BufferAttribute(dec(q.nrm,Int8Array),3,true));
      g.setIndex(new THREE.BufferAttribute(dec(q.idx,q.i32?Uint32Array:Uint16Array),1));parts[k]=g}
    RIFLEM={parts,pivot:j.pivot,zr:j.zr,bore:j.bore};buildRifle();return true}).catch(()=>false);
}
// ---------- Eigene Waffen-Modelle (Tikka T3 = 6,5 Creedmoor, Matchbüchse = .308) ----------
// Teile: body, stock (Holz/Kunststoff), scope (nur mit Glas), supp (eigener Schalldämpfer), bolt (Kammer)
const GUNM={},GUN_IDS=['w65','r308','r93','m300','r222','r3006'];
function loadGunModels(){
  if(typeof fetch!=='function')return;
  const dec=(t,T)=>{const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
  const TL=new THREE.TextureLoader(),tx=f=>{const t=TL.load('models/'+f);if(THREE.LinearEncoding)t.encoding=THREE.LinearEncoding;t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
  for(const id of GUN_IDS)fetch('models/gun_'+id+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{
    const mats={};for(const k in j.mats){const e=j.mats[k],m=new THREE.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:1,side:THREE.DoubleSide});
      if(e.map)m.map=tx(e.map);if(e.mr){m.metalnessMap=m.roughnessMap=tx(e.mr)}if(e.nrm)m.normalMap=tx(e.nrm);
      m.metalness=Math.min(.85,e.metal==null?1:e.metal);mats[k]=m}
    const parts=j.parts.map(q=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(dec(q.pos,Float32Array),3));
      g.setAttribute('uv',new THREE.BufferAttribute(dec(q.uv,Float32Array),2));g.setIndex(new THREE.BufferAttribute(dec(q.idx,Uint32Array),1));
      if(q.nrm)g.setAttribute('normal',new THREE.BufferAttribute(dec(q.nrm,Int8Array),3,true));else g.computeVertexNormals();
      return {role:q.role,g,mat:mats[String(q.mat)]}});
    GUNM[id]={parts,meta:j};if(cfg.weapon===id)buildRifle()}).catch(()=>{});
}
const plasticM=new THREE.MeshStandardMaterial({color:0x1b1c1e,roughness:.72,metalness:.05,side:THREE.DoubleSide});
let gunHandle=null;
function gunFromModel(w,id){
  const G=GUNM[id],M=G.meta,gl=curGlass(),sp=curSupp();
  // echtes Zielfernrohr (models/shop, zielfernrohr.js) statt des Glases im Waffenmodell
  const gid=gl&&typeof shopFit==='function'&&shopFit()?shopFit().glass:null,zfOk=!!gid&&typeof ZF!=='undefined'&&ZF.has(gid);
  if(zfOk&&!ZF.ready(gid))ZF.load(gid).then(()=>{try{if(shopFit().glass===gid&&cfg.weapon===id)buildRifle()}catch(e){}});
  const zfOn=zfOk&&ZF.ready(gid),scopeOn=gl&&gl.ret!=='rp'&&!gl.thermal&&!zfOn;
  const add=(g,m,par)=>{const o=new THREE.Mesh(g,m);(par||rifleBody).add(o);return o};
  bolt.rotation.set(0,0,0);while(bolt.children.length)bolt.remove(bolt.children[0]);
  gunHandle=new THREE.Group();gunHandle.position.set(0,M.bore,0);rifleBody.add(gunHandle);
  for(const p of G.parts){
    if(p.role==='handle'){const o=new THREE.Mesh(p.g,p.mat);o.position.set(0,-M.bore,0);gunHandle.add(o);continue}
    if(p.role==='scope'&&!scopeOn)continue;
    if(p.role==='supp'&&!sp)continue;
    if(p.role==='stock'){const m=cfg.stock==='kunst'?plasticM.clone():p.mat;if(cfg.stock==='kunst'&&p.mat.normalMap)m.normalMap=p.mat.normalMap;add(p.g,m);continue}
    if(p.role==='bolt'&&M.boltPivot){rifleBody.add(bolt);bolt.position.set(...M.boltPivot);const o=add(p.g,p.mat,bolt);o.position.set(-M.boltPivot[0],-M.boltPivot[1],-M.boltPivot[2]);continue}
    add(p.g,p.mat)}
  if(M.boltPivot&&G.parts.some(p=>p.role==='bolt')){boltLift=M.boltLift;boltZ0=M.boltPivot[2]}else{rifleBody.add(bolt);bolt.position.set(0,0,0);boltLift=0;boltZ0=0}
  // fremder Schalldämpfer an der Mündung (Waffe ohne eigenen)
  if(sp&&!M.ownSupp){const sg=new THREE.Group();sg.position.set(0,M.bore,M.muzzle+sp.over);rifleBody.add(sg);const r=sp.dia/2;
    vcyl(blackD,r,r,sp.len,0,0,-sp.len/2,sg,20);vcyl(steelD,r*1.01,r*1.01,.006,0,0,-sp.len+.004,sg,20);for(let i=1;i<5;i++)vcyl(steelD,r*1.02,r*1.02,.003,0,0,-sp.len*i/5,sg,20)}
  // Wärmebild-Zielfernrohr (eigenes Modell, auf der Zielachse)
  if(gl&&gl.thermal&&typeof THERM!=='undefined'&&THERM.model)for(const p of THERM.model)add(p.g,p.mat);
  // Glas auf die Waffe: Ringe bis aufs System, Okular über dem Kolbenhals; im Anschlag steht das Auge auf der Achse im Augenabstand ZF.ER dahinter
  if(zfOn){if(!G.prof)G.prof=ZF.profile(G.parts.filter(p=>p.role!=='scope'&&p.role!=='supp'));const m=ZF.mount(gid,{zOc:.045,axis0:.0775,surf:G.prof});
    if(m){rifleBody.add(m.g);m.g.traverse(o=>{if(o.isMesh)o.frustumCulled=false});VM_ADS.set(0,-(m.axis-.0025),-(m.zOc+ZF.ER))}}
  // Rotpunkt: kleines Visier auf der Zielachse
  else if(gl&&gl.ret==='rp'){const rg=new THREE.Group();rg.position.set(0,.0775,-.03);rifleBody.add(rg);
    vcyl(blackD,.017,.017,.065,0,0,0,rg,20);vbox(blackD,.022,.03,.05,0,-.024,0,rg);vcyl(glassM,.014,.014,.003,0,0,-.031,rg,20)}
}
function rifleFromModel(w,key){
  const v=RVAR[key]||RVAR.r308,P=RIFLEM.parts,add=(g,m)=>{const o=new THREE.Mesh(g,m);rifleBody.add(o);return o};
  add(P.stock,stockMats[cfg.stock]||stockMats.holz);add(P.pad,rubberM);add(P.small,steelD);add(P.lens,glassM);
  // Lauf: vor dem System verlängern und dicker/dünner machen
  const bg=P.barrel.clone(),pa=bg.attributes.position,zr=RIFLEM.zr,by=RIFLEM.bore;let zMin=0;
  for(let i=0;i<pa.count;i++){const z=pa.getZ(i);if(z<zr){const t=Math.min(1,(zr-z)/.03),k=1+(v.br-1)*t;pa.setXYZ(i,pa.getX(i)*k,by+(pa.getY(i)-by)*k,zr+(z-zr)*v.bl)}zMin=Math.min(zMin,pa.getZ(i))}
  bg.computeVertexNormals();add(bg,steelD);
  const sp=curSupp();
  if(sp){const sg=new THREE.Group();sg.position.set(0,by,zMin+sp.over);rifleBody.add(sg);const r=sp.dia/2;
    vcyl(blackD,r,r,sp.len,0,0,-sp.len/2,sg,20);vcyl(steelD,r*1.01,r*1.01,.006,0,0,-sp.len+.004,sg,20);
    for(let i=1;i<5;i++)vcyl(steelD,r*1.02,r*1.02,.003,0,0,-sp.len*i/5,sg,20)}
  else if(v.brake){const br=new THREE.Group();br.position.set(0,by,zMin);rifleBody.add(br);
    vcyl(steelD,.0125,.0125,.055,0,0,-.0275,br,16);
    for(let i=0;i<3;i++)vbox(blackD,.027,.005,.007,0,0,-.012-i*.013,br);
    vcyl(steelD,.0128,.0128,.004,0,0,-.056,br,16)}
  // Zielfernrohr: größeres Objektiv bei den Weitschusswaffen
  const sg=P.scope.clone(),sa=sg.attributes.position,ay=.0775;
  for(let i=0;i<sa.count;i++){const z=sa.getZ(i),t=Math.min(1,Math.max(0,(-.18-z)/.12)),k=1+(v.sc-1)*t;sa.setXYZ(i,sa.getX(i)*k,ay+(sa.getY(i)-ay)*k,z)}
  sg.computeVertexNormals();add(sg,blackD);
  // Magazin: kürzer bei 3 Schuss
  const mg=P.mag.clone(),ma=mg.attributes.position;for(let i=0;i<ma.count;i++)ma.setY(i,-.04+(ma.getY(i)+.04)*v.mag);add(mg,blackD);
  // Kammerstengel dreht um die Laufachse
  rifleBody.add(bolt);bolt.rotation.set(0,0,0);bolt.position.set(...RIFLEM.pivot);while(bolt.children.length)bolt.remove(bolt.children[0]);
  bolt.add(new THREE.Mesh(P.bolt,steelD));boltLift=1.2;boltZ0=RIFLEM.pivot[2];
}
function buildRifle(){
  while(rifleBody.children.length)rifleBody.remove(rifleBody.children[0]);gunHandle=null;VM_ADS.set(0,-.075,-.215);
  const w=W(),big=w.zf[1]>12;
  if(GUNM[cfg.weapon]){gunFromModel(w,cfg.weapon);return}
  if(RIFLEM&&w.type==='bolt'){rifleFromModel(w,cfg.weapon);return}
  boltLift=-1.25;boltZ0=.06;const woodX=stockMats[cfg.stock]||woodM;
  // Schaft mit Pistolengriff, Backe und Vorderschaft
  vbox(woodX,.042,.11,.24,0,-.05,.27,null,.12);vbox(woodX,.044,.035,.13,0,.0,.25);vbox(woodX,.036,.07,.06,0,-.055,.12,null,-.35);
  vbox(woodX,.04,.045,.36,0,-.022,-.12);vbox(blackM,.044,.115,.018,0,-.055,.395,null,.12);
  // System, Lauf, Abzugsbügel
  vcyl(steelM,.016,.016,.19,0,.012,.03);vcyl(steelM,.0095,.012,.62,0,.012,-.43);vcyl(steelM,.0115,.0115,.02,0,.012,-.735,null,12);
  vbox(blackM,.008,.03,.05,0,-.03,.07);
  // Zielfernrohr mit Montage, Okular, Objektiv, Türmen
  const so=.075;
  vbox(blackM,.012,.03,.016,0,.04,.06);vbox(blackM,.012,.03,.016,0,.04,-.06);
  vcyl(blackM,.0155,.0155,.2,0,so,0);vcyl(blackM,.02,.0155,.05,0,so,.115);vcyl(blackM,.021,.021,.05,0,so,.16);
  const ob=big?.031:.026;vcyl(blackM,ob,.0155,.08,0,so,-.135);vcyl(blackM,ob,ob,.05,0,so,-.2);
  const l1=vcyl(glassM,ob*.9,ob*.9,.003,0,so,-.226);l1.material=glassM;vcyl(glassM,.018,.018,.003,0,so,.186);
  const tt=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.022,14),blackM);tt.position.set(0,so+.024,0);rifleBody.add(tt);
  const ts=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.022,14),blackM);ts.rotation.z=Math.PI/2;ts.position.set(.024,so,0);rifleBody.add(ts);
  // Kammerstengel (Repetierer) bzw. Verschlusshebel (Kipplauf)
  rifleBody.add(bolt);bolt.position.set(.012,.018,.06);while(bolt.children.length)bolt.remove(bolt.children[0]);
  if(w.type==='bolt'){const h=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.055,8),steelM);h.rotation.z=-1.2;h.position.set(.026,-.008,0);bolt.add(h);
    const kn=new THREE.Mesh(new THREE.SphereGeometry(.009,12,10),steelM);kn.position.set(.05,-.018,0);bolt.add(kn)}
  else{const h=new THREE.Mesh(new THREE.BoxGeometry(.006,.012,.03),steelM);h.position.set(0,.03,.02);bolt.add(h)}
}
buildRifle();loadRifleModel();loadGunModels();
const VM_HOLD=new THREE.Vector3(.15,-.17,-.4);
let vmKick=0,boltT=1,relT=-1,relCount=0;

// ===================== Optik (mit Anschlag-Animation) =====================
let optKind=null,optWant=null,optP=0;
const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
function wantOptic(k){if(relT>=0&&k==='scope'){msg('Erst fertig nachladen');return}optWant=k;if(k)clothSound()}
function scoped(){return optKind==='scope'&&optP>.92}
function glassOn(){return optKind==='glass'&&optP>.9}
function updateOptic(dt){
  const sp=optWant==='glass'||optKind==='glass'?3.6:2.8;
  if(optWant!==optKind){optP=Math.max(0,optP-dt*sp*1.4);if(optP<=0)optKind=optWant}
  else if(optKind)optP=Math.min(1,optP+dt*sp);
  const e=ease(optP),sc=optKind==='scope',gl=optKind==='glass';
  const so=$('scope'),go=$('glassOv');
  const so_o=sc?smooth(.62,.95,optP):0,go_o=gl?smooth(.45,.9,optP):0;
  so.style.opacity=so_o.toFixed(3);const sct='scale('+(1+(1-smooth(.5,1,sc?optP:0))*1.6).toFixed(2)+')';if(so.style.transform!==sct)so.style.transform=sct;
  go.style.opacity=go_o.toFixed(3);const gct='scale('+(1+(1-smooth(.4,1,gl?optP:0))*.8).toFixed(2)+')';if(go.style.transform!==gct)go.style.transform=gct;
  $('dot').style.opacity=(1-Math.max(so_o,go_o)).toFixed(2);
  $('range').style.display=(sc&&optP>.9)||(gl&&optP>.85)?'block':'none';
  {const rfOn=gl&&optP>.6;document.body.classList.toggle('glassRF',gl&&optP>.3);$('rf').style.opacity=rfOn?go_o.toFixed(3):'0'}
  $('breath').classList.toggle('vis',sc&&optP>.9);
  $('zoom').classList.toggle('on',optWant==='scope');$('zoom').textContent=optWant==='scope'?W().zf[zl-1]+'×':'ZF';
  $('glass').classList.toggle('on',optWant==='glass');
  const target=sc?60/W().zf[zl-1]*.94:gl?60/GLASSES[cfg.glass].mag:60;
  return 60+(target-60)*(sc||gl?e:0);
}
function updateViewmodel(dt,sm){
  const w=W(),sc=optKind==='scope',e=sc?ease(optP):0,gl=optKind==='glass'?ease(optP):0;
  const glAuf=optKind==='glass'&&optP>.45&&!ended&&started;
  rifle.visible=!(sc&&optP>.9)&&!glAuf&&!ended&&started; // Fernglas offen: Waffe + Arme (hängen an rifle) ausblenden
  if(document.body.classList.contains('glasAuf')!==glAuf)document.body.classList.toggle('glasAuf',glAuf); // … und die Waffen-Anzeige (Name, Patronen) unten
  const p=VM_HOLD.clone().lerp(VM_ADS,e);
  p.y-=gl*.32;
  // Gehen, Atmen, Wackeln
  const walk=MP.mode==='pirsch'?PL.bob:0;
  p.x+=Math.sin(walk)*.006*(1-e);p.y+=Math.abs(Math.cos(walk))*.007*(1-e)+Math.sin(time*1.4)*.0015;
  vmKick*=Math.pow(.002,dt);
  p.z+=vmKick*.07;p.y+=vmKick*.012;
  let rx=vmKick*.28+(1-e)*.04,rz=(1-e)*.06,ry=(1-e)*.05;
  // Repetieren
  if(boltT<1){boltT=Math.min(1,boltT+dt/Math.max(.3,w.cool));const q=boltT;
    if(w.type==='bolt'){bolt.rotation.z=boltLift*smooth(0,.22,q)*(1-smooth(.78,1,q));bolt.position.z=boltZ0+.08*smooth(.25,.48,q)*(1-smooth(.52,.75,q))}
    else{bolt.rotation.z=0;bolt.position.z=boltZ0}
    rz+=(1-e)*.18*Math.sin(Math.PI*q)}
  // Nachladen
  if(relT>=0){relT+=dt/w.reload;const q=relT;const tilt=smooth(0,.18,q)*(1-smooth(.85,1,q));
    rz+=.65*tilt;rx+=.25*tilt;p.y-=.07*tilt;p.x-=.04*tilt;
    if(w.type==='bolt'){bolt.rotation.z=boltLift*smooth(.1,.2,q)*(1-smooth(.82,.9,q));bolt.position.z=boltZ0+.08*smooth(.2,.28,q)*(1-smooth(.76,.82,q))}
    else{rx+=.5*smooth(.15,.3,q)*(1-smooth(.7,.85,q))}
    const ins=w.type==='bolt'?w.mag:1,slot=Math.floor(clamp((q-.32)/.42,0,.999)*ins);
    if(q>.32&&slot+1>relCount&&relCount<ins){relCount++;mag=Math.min(w.mag,mag+1);renderAmmo();click(3200,.45)}
    if(q>=1){relT=-1;mag=Math.min(w.mag,shopRounds());renderAmmo();click(2600,.5);if(w.type==='bolt')click(1900,.5,.12)}}
  rifle.position.copy(p);rifle.rotation.set(rx+sm.y*1.5,ry+sm.x*1.5,rz);
}
function reload(){const w=W();if(relT>=0||mag===w.mag||ended)return;if(shopRounds()<=mag){msg(shopRounds()?'Keine weiteren Patronen':'Keine Munition – im Laden kaufen');return}relT=0;relCount=0;if(w.type==='bolt'){mag=mag}else mag=0;optWant=null;click(2400,.4);renderAmmo()}

// ===================== Atem =====================
function breathe(){if(bState!=='ready'||!scoped())return;bState='hold';bT=5}
function updateBreath(dt){
  let st=1,ring=1,lbl='Atem',col='#ffd9a8';
  if(bState==='hold'){bT-=dt;st=.1;ring=bT/5;lbl='ruhig '+Math.ceil(bT);if(bT<=0){bState='shake';bT=1.6}}
  else if(bState==='shake'){bT-=dt;st=2.3;ring=0;lbl='Luft!';col='#e2553a';if(bT<=0){bState='recover';bT=6}}
  else if(bState==='recover'){bT-=dt;ring=1-bT/6;lbl='…';col='#8a7a66';if(bT<=0)bState='ready'}
  swayMul+=(st-swayMul)*Math.min(1,dt*5);
  const b=$('breath');b.style.setProperty('--b',Math.max(0,ring).toFixed(3));b.style.setProperty('--ring',col);
  if($('bLbl').textContent!==lbl)$('bLbl').textContent=lbl;
}
function stanceSway(){
  if(MP.mode!=='pirsch'||!PL.onFoot)return 1;
  if(PL.moving)return 3.2;
  return (PL.stick?.55:PL.crouch?1.15:1.8)*(1+PL.hr*1.5);
}

// ===================== Zielen, Ballistik, Treffer =====================
const ray=new THREE.Raycaster();ray.far=2000;
const center=new THREE.Vector2(0,0);
function rootAnimal(o){while(o&&!(o.userData&&o.userData.animal))o=o.parent;return o?o.userData.animal:null}
// Gelände und Bäume entlang eines Strahls abtasten (schnell, ohne Dreiecke)
function worldHit(o,d,max,trees){
  let prev=0;
  for(let t=.5;t<max;t+=t<60?.5:t<250?1.5:3){
    const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t,h=heightAt(x,z);
    if(MP.mode==='pirsch'&&y<0&&h<0)return {dist:t,kind:'water',point:new THREE.Vector3(x,0,z)};
    if(y<h){let a=prev,b=t;for(let k=0;k<8;k++){const m=(a+b)/2;(o.y+d.y*m<heightAt(o.x+d.x*m,o.z+d.z*m))?b=m:a=m}
      return {dist:b,kind:'ground',point:new THREE.Vector3(o.x+d.x*b,o.y+d.y*b,o.z+d.z*b)}}
    if(trees&&treeGrid){const cell=treeGrid.get(Math.floor(x/8)+','+Math.floor(z/8));
      if(cell)for(const tr of cell){const dd=Math.hypot(x-tr[0],z-tr[1]),gy=y-h;
        if(gy<3.2&&dd<tr[2]*.55)return {dist:t,kind:'trunk',point:new THREE.Vector3(x,y,z)};
        if(tr[3]>=1&&gy>=3&&gy<9*tr[3]&&dd<tr[2]*2.2*(1-(gy-3)/(9*tr[3])))return {dist:t,kind:'crown',point:new THREE.Vector3(x,y,z)}}}
    prev=t}
  return null;
}
function animalHit(o,d){ray.set(o,d);const l=animals.map(a=>a.g);const h=ray.intersectObjects(l,true)[0];return h||null}
function updateLook(dt){
  const on=(optKind==='scope'&&optP>.9)||(optKind==='glass'&&optP>.85);
  if(!on){$('card').classList.remove('show');lookA=null;return}
  cam.updateMatrixWorld();const o=cam.position,d=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);
  const h=animalHit(o,d),wh=worldHit(o,d,1200,false);
  const dist=h?h.distance:wh?wh.dist:null;
  $('range').textContent=dist?Math.round(dist)+' m':'– m';
  $('rfD').textContent=dist?dist.toFixed(2)+' m':'– – – m';
  const a=h&&(!wh||h.distance<wh.dist+1)?rootAnimal(h.object):null;
  const optic=optKind==='glass'?GLASSES[cfg.glass].mag:W().zf[zl-1];
  if(a){if(a!==lookA){lookA=a;look=0}look+=dt*optic/8*Math.min(1.6,120/Math.max(30,h.distance))*(optKind==='glass'?1.5:1);if(look>.8&&!a.known)a.known=true;showCard(a,Math.round(h.distance));cardT=1.2}
  else if((cardT-=dt)<=0)$('card').classList.remove('show');
}
function showCard(a,d){
  $('card').classList.add('show');
  $('cBar').firstChild.style.width=(a.known?100:Math.min(1,look/.8)*100)+'%';
  if(!a.known){$('cName').textContent='Stück wird angesprochen…';$('cInfo').textContent=d+' m';$('cFree').textContent='';if($('cKal'))$('cKal').textContent='';return}
  $('cName').textContent=a.k.name;
  $('cInfo').textContent=a.ageLabel+' · ca. '+a.kg+' kg · '+d+' m';
  const fr=a.k.free(a),c=$('cFree');
  {const hp=a.state==='down'?0:Math.round(hpOf(a)),e=$('cHp');e.textContent='Gesundheit '+hp+' %';e.style.color=hp<HP_DEATH?'var(--bad)':hp<100?'#e2a43a':'var(--ok)'}
  if(a.state==='down'){c.textContent='liegt';c.style.color='var(--sand)'}
  else{c.textContent=fr?'FREI':'NICHT FREI – '+a.k.why;c.style.color=fr?'var(--ok)':'var(--bad)'}
  const kv=kammerVerdict(W(),a,d),ck=$('cKal');if(ck){ck.textContent=a.state==='down'?'':W().name+' ('+W().kal+'/10): '+kv.t;ck.style.color=kv.c}
}
function fire(){
  if(!started||ended||paused)return;
  if(optKind==='glass'&&optP>.3){msg('Erst das Glas weglegen');return}
  if(relT>=0)return;
  if(cool>0||boltT<1)return;
  const w=W();
  if(mag<=0){if(shopRounds()<=0){msg('Keine '+w.name+'-Munition mehr – im Laden kaufen',3);return}msg('Leer – nachladen');reload();return}
  const rf=w.recoilF||1;mag--;useRound();cool=w.cool;kick=(scoped()?.05:.03)*w.recoil*rf;swayBoost=w.recoil*rf;vmKick=1;renderAmmo();shotSound();
  const fl=$('flash');fl.style.transition='none';fl.style.opacity=scoped()?.35:.55;requestAnimationFrame(()=>{fl.style.transition='opacity .35s';fl.style.opacity=0});
  cam.updateMatrixWorld();
  const o=cam.position.clone(),d=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);
  const h0=animalHit(o,d),wh=worldHit(o,d,1500,false);
  const dist=Math.min(h0?h0.distance:1500,wh?wh.dist:1500);
  shots.push({o,d,dist,w,t:tof(dist,w)});
  if(bState==='hold'){bState='recover';bT=6}
  if(w.type==='bolt'&&mag>0){boltT=0;setTimeout(()=>click(3000,.45),w.cool*220);setTimeout(()=>click(2200,.5),w.cool*450);setTimeout(()=>click(2600,.45),w.cool*700)}
  // Mit Schalldämpfer hört weiter entferntes Wild den Schuss nicht als Gefahr
  const sp=curSupp(),hearR=sp?150-sp.db*2.8:1e9;
  for(const a of animals){const dd=a.g.position.distanceTo(o);if(dd<hearR)startle(a,dd/343+R(.05,.45))}
  if(MP.mode==='pirsch')for(const a of animals)if(a.g.position.distanceTo(o)<hearR)a.aware=1;
  if(mag===0)setTimeout(reload,450);
}
function resolveShot(s){
  const aim=s.o.clone().addScaledVector(s.d,s.dist);aim.y-=dropAt(s.dist,s.w);
  const dir=aim.sub(s.o).normalize();
  const hb=typeof hsShotBlocked==='function'?hsShotBlocked(s.o,dir):null;
  if(hb){msg(hb.closed?'Klappe ist zu – Kugel steckt im Brett':'Kugel ging in die Kanzelwand',2.4);return}
  const h=animalHit(s.o,dir),wh=worldHit(s.o,dir,1500,true);
  const a=h&&(!wh||h.distance<wh.dist)?rootAnimal(h.object):null;
  if(a&&!(wh&&wh.kind==='crown'&&Math.random()<.35&&wh.dist<h.distance-2)){kugelschlag(h.distance/343);shotText='';hitAnimal(a,h,s.w,dir);if(lastRec){lastRec.result=shotText;lastRec=null}}
  else{
    const k=wh?wh.kind:null;
    const blocked=a&&wh&&wh.dist<h.distance;
    try{const rec=recordMiss(s.o,dir,s.dist);if(rec)rec.pend=1}catch(e){}
    shotMsg(k==='trunk'&&(blocked||!h)&&wh.dist<s.dist+3?'Baumstamm getroffen':blocked&&k==='crown'?'Ast getroffen – Schuss abgelenkt':'Vorbei!'+(s.dist>180?' – auf die Entfernung hochhalten':''));
    {const r=reviews[reviews.length-1];if(r&&r.pend){r.result=shotText;delete r.pend}}
    if(wh){const pf=new THREE.Mesh(new THREE.SphereGeometry(.3+wh.dist/400,8,6),new THREE.MeshBasicMaterial({color:k==='water'?0xdde8ee:0x8a6a45,transparent:true,opacity:.8}));pf.position.copy(wh.point);scene.add(pf);puffs.push({m:pf,t:0})}
  }
}
// ===================== Kaliber und Trefferwirkung =====================
// Wirkung am Stück = Kaliber (1–10) × Restenergie auf die Entfernung. Jedes Stück braucht eine Mindestwirkung (Fuchs 1 … Keiler/Hirsch 6).
// Spielraum = Wirkung − Bedarf. Je größer der Spielraum, desto schneller liegt das Stück – aber nur bei einem guten Treffer.
const ZONE_NAME={head:'Haupt (Kopf)',neck:'Träger (Hals)',vital:'Kammer (Herz/Lunge)',body:'Weidwund (Bauch/Keule)',leg:'Lauf',
  herz:'Herz',lunge:'Lunge',leber:'Leber',niere:'Niere',wirbel:'Wirbelsäule',pansen:'Pansen/Gescheide',keule:'Keule',krell:'über der Wirbelsäule (Krellschuss)',muskel:'Brustwand (Streifschuss)'};
// Organe in der Seitenansicht (wie auf den Schusszeichen-Tafeln): u = 0 vorn hinter dem Ellenbogen … 1 am Hüftgelenk, v = 0 Bauchlinie … 1 Wirbelsäule
function bodyFrame(a){if(a.org)return a.org;const t=a.t;return {zf:t.len*.36,zr:-t.len*.38,yB:t.leg+t.h*.04,yT:t.leg+t.h*.85}}
function organAt(a,lp){
  const f=bodyFrame(a),u=(f.zf-lp.z)/(f.zf-f.zr),v=(lp.y-f.yB)/(f.yT-f.yB),E=(cu,cv,ru,rv)=>((u-cu)/ru)**2+((v-cv)/rv)**2<1;
  if(v>1.12)return 'krell';
  if(v>.93&&u>-.1&&u<1.05)return 'wirbel';
  if(u>1.02)return 'keule';
  if(E(.17,.3,.13,.24))return 'herz';
  if(E(.62,.88,.075,.09))return 'niere';
  if(E(.5,.55,.11,.3))return 'leber';
  if(u<.46)return 'lunge';
  return 'pansen';
}
const ORGAN_BLOOD={muskel:'leg',herz:'vital',lunge:'vital',leber:'liver',niere:'liver',wirbel:'neck',pansen:'body',keule:'neck',krell:'leg'};
function shotEff(w,d){return w.kal*Math.max(.6,1-d/1000)*(typeof ammoEff==='function'?ammoEff():1)}
function legalOn(w,a){return w.hoch||a.k.body==='reh'||a.k.body==='fuchs'}
function kammerVerdict(w,a,d){
  const m=shotEff(w,d)-a.k.need;
  if(!legalOn(w,a))return {t:'Kaliber für Hochwild nicht zulässig',c:'var(--bad)',m};
  if(m>=3)return {t:'Kammerschuss: liegt im Knall',c:'var(--ok)',m};
  if(m>=-2)return {t:'Kammerschuss: kurze Todesflucht (ca. '+Math.round(deathRunSec(m))+' s)',c:'#e2c13a',m};
  return {t:'Kaliber zu schwach: lange Todesflucht',c:'var(--bad)',m};
}
function deathRunSec(m){return clamp(.6+(3-m)*1.05,.6,6)}
function bagIt(a,how,base){
  const fr=a.k.free(a),w=W(),lg=legalOn(w,a);let p=fr?Math.round(base+(a.known?5:0)):-40;if(!lg)p-=30;
  const kind=Object.keys(KINDS).find(k=>KINDS[k]===a.k);
  // Wert nach Teilstücken (anatomie.js): Gewicht × Preis je kg × verwertbarer Anteil, beim Fuchs der Balg
  let usdW=null;if(fr&&typeof ANA!=='undefined'&&a.glb&&ANA.GROUP_OF[kind]){try{const V=ANA.musValue(kind,a.kg,a.musLoss,a.balgLoss);a.musVal=V;usdW=Math.round(V.got*(V.grp==='fuchs'?1:ANA.WHOLE)/10)*10}catch(e){usdW=null}}
  if(fr&&kind==='fuchs')usdW=0;   // Fuchs: 0 $ beim Auswerten – Geld nur beim Abziehen im Schlachthaus
  const usd=(fr?(usdW!=null?usdW:Math.round((BOUNTY[kind]||150)*(.85+.3*clamp((a.kg-a.k.kg[0])/(a.k.kg[1]-a.k.kg[0]),0,1))*(1-(a.wbLoss||0))/10)*10):-FINE_NOT_FREE)-(lg?0:FINE_CALIBER);
  const defer=(typeof isIsle==='function'&&isIsle())||(typeof hsActive==='function'&&hsActive()&&fr&&lg);
  if(!defer){earn(usd);score+=p}
  const r={name:a.k.name,age:a.ageLabel,kg:a.kg+' kg',how:how+(lg?'':' · unzulässiges Kaliber'),dist:a.shotDist,p,usd,bad:!fr||!lg,a,pend:defer};report.push(r);a.rep=r;renderHud();
  if(defer)return '· +'+p+' Punkte und '+fmtD(usd)+' beim Bergen';
  if(MP.mode==='pirsch')markers.push({x:a.g.position.x,z:a.g.position.z,c:'#e2553a'});
  return (fr?'· +'+p+(a.known?' (angesprochen +5)':'')+' · '+(usd>=0?'+':'')+fmtD(usd):'– FEHLABSCHUSS: '+a.k.why+' · −40 · '+fmtD(usd))+(lg?'':' – '+w.name+' ist auf Hochwild nicht zulässig (mind. 6,5 mm, E100 2000 J) · −30');
}
const markers=[];let lastRec=null;
// Auf der Insel wie in echt: keine Meldung, wie getroffen wurde oder ob das Stück liegt (Text bleibt für die Röntgen-Auswertung)
let shotText='';
function shotQuiet(){return typeof isIsle==='function'&&isIsle()}
function shotMsg(t,d){shotText=t;if(!shotQuiet())msg(t,d)}
function hitAnimal(a,h,w,dir){
  const t=a.t;let zone=h.object.userData.zone||'body';
  if(a.state==='down'){shotMsg('Stück liegt bereits');return}
  a.shotDist=Math.round(h.distance)+' m';
  const lp=a.g.worldToLocal(h.point.clone());
  // Schusskanal durch das Stück: das wichtigste Organ auf dem Weg entscheidet
  const D=(dir||h.point.clone().sub(cam.position)).clone().normalize(),path=bulletPath(a,h,D);let onPath=[zone];
  // Organe und Knochen (anatomie.js): Geschoss-Weg durch das Stück entscheidet die Trefferzone
  let ana=null;if(typeof ANA!=='undefined'&&a.glb){try{ana=ANA.shot(a,h,D,w)}catch(e){console.warn('Geschoss-Weg',e);ana=null}}
  if(ana){zone=ana.zone;onPath=ana.onPath.length?ana.onPath:[zone];if(ana.rec.inL)path.inL=ana.rec.inL;if(ana.rec.outL)path.outL=ana.rec.outL;a.wbLoss=Math.max(a.wbLoss||0,ana.wbLoss)}
  else if(zone==='body'||zone==='vital'){onPath=organsOnPath(a,path);zone=bestOrgan(onPath)}
  lastRec=recordShot(a,h,D,zone,path,onPath);if(lastRec){a.rec=lastRec;if(ana)lastRec.ana=ana.rec}
  // Nicht aufgepilztes Geschoss wirkt schwächer, Steckschuss blutet weniger nach außen
  const eff=shotEff(w,h.distance)-(ana&&ana.e<.15?1.5:0),m=eff-a.k.need,info=' ['+ZONE_NAME[zone]+' · Kaliber '+eff.toFixed(1)+' gegen Stück '+a.k.need+']';
  {const d0=dir||h.point.clone().sub(cam.position);anschuss(a,h.point,new THREE.Vector3(d0.x,0,d0.z).normalize(),ORGAN_BLOOD[zone]||zone);if(ana&&ana.steck&&a.bleed)a.bleed.left*=.6;if(a.anschuss)addAnschuss(a,a.anschuss.x,a.anschuss.z,zone)}
  const down=(how,pts,txt)=>{hpDown(a);knockDown(a,'fold');a.v*=.3;shotMsg(txt+' – '+a.k.name+' liegt '+bagIt(a,how,pts)+info,3.6)};
  const wound=what=>{hpHit(a,zone,m);a.wounded=true;a.leader=null;a.startleIn=0;a.hitWhat=what;if(zone==='leg')a.limp=RI(0,3);
    a.state='flee';a.target=exitFor(a,true);a.v=Math.max(a.v,t.run*.5);a.react={type:'hunch',t:0,d:.8};
    if(MP.mode==='pirsch')markers.push({x:a.g.position.x,z:a.g.position.z,c:'#e2a43a'});
    shotMsg(what+' – Stück flüchtet krank! Schnell nachschießen'+info,3.4)};
  // Nachschuss auf ein krankes Stück
  if(a.wounded){
    if(['head','neck','herz','lunge','leber','niere','wirbel'].includes(zone)||(zone==='pansen'&&m>=1))return down(a.hitWhat+' + Fangschuss ('+ZONE_NAME[zone]+')',a.k.pts*.6,'Fangschuss sitzt');
    return wound(a.hitWhat+' + '+ZONE_NAME[zone]);
  }
  if(zone==='head')return down('Haupt',a.k.pts,'Kopfschuss – liegt im Feuer');
  if(zone==='neck'){if(m>=-3)return down('Träger',a.k.pts,'Trägerschuss – liegt im Feuer');return wound('Trägerschuss, Kaliber zu schwach')}
  // Lebenswichtige Organe: das Stück liegt immer – sofort oder nach kurzer Flucht
  const run=(sec,how,pts,txt)=>{hpHit(a,zone,m,sec);a.state='deathrun';a.leader=null;a.startleIn=0;a.wait=sec*R(.85,1.15);a.target=exitFor(a,true);a.v=Math.max(a.v,t.run*.5);a.react={type:'jump',t:0,d:.5};
    shotMsg(txt+' – Todesflucht ca. '+Math.round(sec)+' s '+bagIt(a,how,pts)+info,3.8)};
  if(zone==='wirbel')return down('Wirbelsäule',a.k.pts*1.1,'Wirbelsäule getroffen – liegt im Knall');
  if(zone==='herz'){if(m>=0)return down('Herz (im Knall)',a.k.pts*1.5,'Herzschuss! Liegt im Knall');return run(R(2,4),'Herz (kurze Flucht)',a.k.pts*1.4,'Herzschuss! '+a.k.name+' zeichnet')}
  if(zone==='lunge'){if(m>=3)return down('Lunge (im Knall)',a.k.pts*1.5,'Lungenschuss! Liegt im Knall');return run(clamp(deathRunSec(m),2,6),'Lunge (kurze Flucht)',a.k.pts*1.4,'Lungenschuss! '+a.k.name+' zeichnet')}
  if(zone==='niere')return run(R(1,2.5),'Niere',a.k.pts*1.2,'Nierenschuss – bricht schnell zusammen');
  if(zone==='leber')return run(R(4,7),'Leber',a.k.pts*1.2,'Leberschuss');
  if(zone==='vital'){
    if(m>=3)return down('Blatt (im Knall)',a.k.pts*1.5,'Blattschuss! Liegt im Knall');
    const sec=m>=-2?deathRunSec(m):R(5,6);
    hpHit(a,'lunge',m,sec);a.state='deathrun';a.leader=null;a.startleIn=0;a.wait=sec*R(.85,1.15);a.target=exitFor(a,true);a.v=Math.max(a.v,t.run*.5);a.react={type:'jump',t:0,d:.5};
    shotMsg((m>=-2?'Blattschuss! '+a.k.name+' zeichnet, Todesflucht ca. '+Math.round(sec)+' s':'Kammer getroffen, aber Kaliber zu schwach – lange Todesflucht')+' '+bagIt(a,m>=-2?'Blatt (Todesflucht)':'Blatt (Kaliber zu schwach)',a.k.pts*(m>=-2?1.4:.9))+info,3.8);return;
  }
  if((zone==='pansen'||zone==='body')&&m>=6)return down('Weidwund (Kaliberwirkung)',a.k.pts*.8,'Weidwund, aber das starke Kaliber wirft das Stück um');
  if(zone==='keule'&&m>=7)return down('Keule (Kaliberwirkung)',a.k.pts*.7,'Keulenschuss, aber das starke Kaliber wirft das Stück um');
  if(zone==='leg'&&m>=7)return down('Lauf (Kaliberwirkung)',a.k.pts*.7,'Laufschuss, aber das starke Kaliber wirft das kleine Stück um');
  wound(zone==='kiefer'?'Kieferschuss':zone==='leg'?'Laufschuss':zone==='keule'?'Keulenschuss':zone==='muskel'?'Streifschuss an der Brustwand – Kammer verfehlt':zone==='krell'?'Krellschuss (über der Wirbelsäule)':'Weidwund (Pansen/Gescheide)');
}

// ===================== Pirsch: Bewegung =====================
const joy={id:null,ox:0,oy:0,x:0,y:0};
function treeCollide(x,z){
  if(!treeGrid)return [x,z];
  for(let ix=-1;ix<=1;ix++)for(let iz=-1;iz<=1;iz++){const cell=treeGrid.get((Math.floor(x/8)+ix)+','+(Math.floor(z/8)+iz));if(!cell)continue;
    for(const t of cell){const r=t[2]*.6+.3,dx=x-t[0],dz=z-t[1],d=Math.hypot(dx,dz);if(d<r&&d>.001){x=t[0]+dx/d*r;z=t[1]+dz/d*r}}}
  return [x,z];
}
function inForest(x,z){return forestD(x,z)>.55}
function updatePirsch(dt){
  const m=Math.min(1,Math.hypot(joy.x,joy.y));let sp=0;
  if(m>.08&&!(optWant==='scope'||optKind==='scope'&&optP>.05)){
    const run=!PL.crouch&&m>.92;sp=PL.crouch?.95*m:run?3.8:1.55*m/.92;if(typeof KLEIDUNG!=='undefined')sp*=KLEIDUNG.tempo();
    const fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
    const mx=(fx*-joy.y+rx*joy.x)/m,mz=(fz*-joy.y+rz*joy.x)/m;
    let nx=PL.x+mx*sp*dt,nz=PL.z+mz*sp*dt;[nx,nz]=treeCollide(nx,nz);
    const nh=heightAt(nx,nz),oh=heightAt(PL.x,PL.z);
    if((MP.mode!=='pirsch'||nh>.45)&&(nh-oh)/(sp*dt+.001)<1.6){PL.x=nx;PL.z=nz}
    PL.stick=false;
    PL.hr=clamp(PL.hr+(run?dt*.12:-dt*.05),0,1);
    PL.stepD+=sp*dt;const stepLen=run?1.4:PL.crouch?.55:.8;if(PL.stepD>stepLen){PL.stepD=0;stepSound(PL.noise,inForest(PL.x,PL.z))}
    PL.bob+=sp*dt*(run?4.2:6);
  }else PL.hr=Math.max(0,PL.hr-dt*.05);
  PL.moving=sp>.05;PL.speed=sp;
  const base=!PL.moving?0:PL.crouch?.1+.1*sp:sp>3?1:.3+.2*sp;
  PL.noise+=(base*(inForest(PL.x,PL.z)?1.35:1)-PL.noise)*Math.min(1,dt*4);
  const eye=PL.crouch?1.05:1.68;
  cam.position.set(PL.x,heightAt(PL.x,PL.z)+eye+(PL.moving?Math.abs(Math.sin(PL.bob))*.035:0),PL.z);
  $('noiseBar').style.width=(clamp(PL.noise,0,1)*100).toFixed(0)+'%';
  $('noiseBar').style.background=PL.noise>.6?'var(--bad)':PL.noise>.3?'#e2a43a':'var(--ok)';
  if(grassCenter&&Math.hypot(PL.x-grassCenter.x,PL.z-grassCenter.z)>14)scatterGrass(PL.x,PL.z,52,grassFilter);
  placeSun(PL.x,PL.z);
  // Bergen
  if(MP.mode!=='pirsch')return;
  let near=null;for(const a of animals)if(a.state==='down'&&!a.harvested&&Math.hypot(a.g.position.x-PL.x,a.g.position.z-PL.z)<4.5)near=a;
  harvestA=near;$('harvest').style.display=near?'grid':'none';
}
let harvestA=null;
function startPos(){
  for(let n=0;n<400;n++){const a=R(0,6.28),r=R(.5,.75)*ISL,x=Math.cos(a)*r,z=Math.sin(a)*r,h=heightAt(x,z);if(h>2.5&&h<16&&landOK(x,z)&&!inForest(x,z)){PL.x=x;PL.z=z;yaw=Math.atan2(x,z);return}}
  PL.x=0;PL.z=0;
}
