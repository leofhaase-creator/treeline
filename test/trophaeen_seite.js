'use strict';
// Prüfseite Trophäen: alle Stufen von Rehbock, Rothirsch und Keiler ansehen – präpariert, am Stück (wie im Spiel) und alle 10 nebeneinander.
const $=id=>document.getElementById(id),V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.setSize(innerWidth,innerHeight);$('view').appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x1a1714);
const cam=new THREE.PerspectiveCamera(35,innerWidth/innerHeight,.5,20000);
scene.add(new THREE.HemisphereLight(0xfff1dc,0x3a2c20,.55));
const key=new THREE.DirectionalLight(0xfff0d8,.8);key.position.set(120,220,260);scene.add(key);
const fill=new THREE.DirectionalLight(0xc8d8ff,.35);fill.position.set(-200,80,-120);scene.add(fill);
const ground=new THREE.Mesh(new THREE.CircleGeometry(4000,48),new THREE.MeshStandardMaterial({color:0x4b5a33,roughness:1}));ground.rotation.x=-Math.PI/2;ground.visible=false;scene.add(ground);
const root=new THREE.Group();scene.add(root);
const orb={yaw:0,pitch:.12,dist:100,c:V3(0,0,0),auto:false};
let kk='rehbock',tier=0,seed=1+Math.floor(Math.random()*1e6),mode='brett',glas=false,T=null,labs=[];
const AGE_N={jung:'jung',mittel:'mittel',alt:'alt'};

// ---------- Modelle für „Am Stück“ (wie glbassets.js) ----------
const GV={rehbock:{src:'deer',roe:1,s:.62,tint:[1,1,1]},hirsch:{src:'deer',s:1.1,tint:[1.22,.86,.66]},keiler:{src:'boar',s:.85,tint:[1,1,1]}};
function b64buf(t){const b=atob(t.trim()),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
function b64arr(t,Ty){const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Ty(u.buffer)}
function parseGLB(f){return fetch('models/'+f).then(r=>{if(!r.ok)throw new Error(f);return r.text()}).then(t=>new Promise((res,rej)=>new THREE.GLTFLoader().parse(b64buf(t),'',res,rej)))}
const SRC={},RG={};
async function loadSrc(src){if(SRC[src])return SRC[src];
  const G=await parseGLB({deer:'deer.glb.b64.txt',boar:'boar.glb.b64.txt'}[src]);
  G.scene.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))if(m.map){m.map.encoding=THREE.LinearEncoding;m.needsUpdate=true}});
  if(src==='deer'){try{RG.reh=await fetch('models/reh.json').then(r=>r.json());prepareRoe(G)}catch(e){}}
  return SRC[src]=G}
function prepareRoe(G){const rd=RG.reh,at=b64arr(rd.attr,Uint8Array);
  G.scene.traverse(o=>{if(o.isSkinnedMesh&&o.geometry.attributes.position.count===rd.n){const S=new Uint8Array(rd.n*4);for(let i=0;i<rd.n;i++)for(let k=0;k<4;k++)S[i*4+k]=at[i*8+k];o.geometry.setAttribute('rcS',new THREE.BufferAttribute(S,4,true));RG.roeOK=true}})}
function roeShader(m){m.onBeforeCompile=sh=>{
  sh.vertexShader='attribute vec4 rcS;varying vec4 vS;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvS=rcS;');
  sh.fragmentShader='varying vec4 vS;\n'+sh.fragmentShader.replace('#include <map_fragment>',['vec4 tx=texture2D(map,vUv);vec3 tl=pow(tx.rgb,vec3(2.2));',
   'float L=dot(tl,vec3(.3,.59,.11));float r=pow(clamp(L/max(vS.a*.5,.02),.55,1.5),.8);diffuseColor.rgb*=pow(vS.rgb*r,vec3(1./2.2));'].join('\n'))};m.customProgramCacheKey=()=>'roeTro'}
async function animal(kk){
  const V=GV[kk],G=await loadSrc(V.src),g=new THREE.Group();g.scale.setScalar(V.s);
  const r=THREE.SkeletonUtils.clone(G.scene);if(V.src==='deer'){r.scale.setScalar(.01);r.rotation.y=-Math.PI/2}g.add(r);
  let head=null;r.traverse(o=>{if(o.isBone&&/^Head/.test(o.name))head=o;if(o.isMesh){o.frustumCulled=false;
    if(o.isSkinnedMesh){o.material=o.material.clone();if(V.roe&&RG.roeOK)roeShader(o.material);else o.material.color.setRGB(...V.tint)}else o.visible=false}});
  if(V.src==='deer'&&G.animations.length){const mx=new THREE.AnimationMixer(r);const a=mx.clipAction(G.animations[0]);a.play();mx.update(0)}
  g.updateMatrixWorld(true);return {g,head,s:V.s};
}

// ---------- Oberfläche ----------
function ageTag(t){if(t.sp)return t.ages.map(a=>AGE_N[a][0]).join('·')+' · 1/'+(t.sp===1?60:150);return ['jung','mittel','alt'].filter((a,i)=>t.a[i]>0).map(a=>a).join(' · ')}
function buildUI(){
  const ks=$('kinds');ks.innerHTML='';for(const k of ['rehbock','hirsch','keiler']){const b=document.createElement('button');b.textContent=TRO.KINDS[k].name;b.className=k===kk?'on':'';b.onclick=()=>{kk=k;tier=0;seed=1+Math.floor(Math.random()*1e6);buildUI();show()};ks.appendChild(b)}
  const tl=$('tiers');tl.innerHTML='';TRO.KINDS[kk].tiers.forEach((t,i)=>{const b=document.createElement('button');b.className='tier'+(t.sp?' sp':'')+(i===tier&&mode!=='alle'?' on':'');
    b.innerHTML='<span class="n">'+(i+1)+'. '+t.n+(t.sp?' 💎':'')+'</span><span class="a">'+ageTag(t)+'</span>';b.onclick=()=>{tier=i;if(mode==='alle')mode='brett';buildUI();show()};tl.appendChild(b)});
  for(const [id,m] of [['vBrett','brett'],['vStueck','stueck'],['vAlle','alle']])$(id).className=mode===m?'on':'';
  $('cGlas').className=glas?'on':'';$('cDreh').className=orb.auto?'on':'';$('cGlas').style.display=mode==='stueck'?'':'none';
}
function fmt(x){return (Math.round(x*100)/100).toLocaleString('de-DE',{minimumFractionDigits:x%1?1:0,maximumFractionDigits:2})}
function panel(T){
  const K=TRO.KINDS[T.kk];$('tName').textContent=T.name;$('tTyp').textContent=K.name+' · '+K.what+(T.typName?' · '+T.typName:'')+' · Stück #'+T.seed;
  $('mI').textContent=T.medalIcon||'–';$('mP').textContent=fmt(T.pts)+' CIC';$('mN').textContent=T.medalName;$('medal').style.borderColor=T.medalCol;
  let h='';for(const r of T.rows)h+='<tr><td>'+r[0]+(r[2]?' <span class="f">'+r[2]+'</span>':'')+'</td><td class="v">'+r[1]+'</td><td class="pt">'+fmt(r[3])+'</td></tr>';$('rows').innerHTML=h;
  const t=K.tiers[T.tier],md=K.med;
  $('info').innerHTML='<b>Alter:</b> '+(t.sp?t.ages.join(', ')+' – sehr selten (1 von '+(t.sp===1?60:150)+')':ageTag(t))+
   '<br><b>Medaillen:</b> 🥉 '+md.b+' · 🥈 '+md.s+' · 🥇 '+md.g+' · 💎 '+md.d+(t.sp?' (besondere Stufe: immer 💎)':'')+
   '<br><b>Präparieren:</b> '+K.price+' $ (Geld gibt es weiter nur fürs Wildbret)'+
   (T.ends?'<br><b>Enden:</b> '+T.ends:'')+'<br><span style="opacity:.6">Formel an CIC angelehnt, fürs Spiel vereinfacht · '+(T._tris?Math.round(T._tris).toLocaleString('de-DE')+' Dreiecke':'')+'</span>';
}
function clearRoot(){for(const l of labs)l.el.remove();labs=[];while(root.children.length){const o=root.children.pop();o.traverse(x=>{if(x.geometry&&x.geometry.dispose&&x.name==='trophaee')x.geometry.dispose()})}}
function frame(obj,yaw,pitch,pad){const bb=new THREE.Box3().setFromObject(obj),c=bb.getCenter(V3(0,0,0)),sz=bb.getSize(V3(0,0,0));orb.c.copy(c);
  const r=Math.max(sz.x,sz.y*1.1,sz.z)*.5;orb.dist=r/Math.tan(cam.fov*Math.PI/360)*(pad||1.25)+sz.z*.3;if(yaw!=null)orb.yaw=yaw;if(pitch!=null)orb.pitch=pitch}
let busy=0;
async function show(){
  const my=++busy;clearRoot();ground.visible=false;scene.background.set(0x1a1714);cam.fov=35;
  if(mode==='alle'){const K=TRO.KINDS[kk],dx={rehbock:36,hirsch:150,keiler:44}[kk],dy={rehbock:56,hirsch:190,keiler:60}[kk];
    K.tiers.forEach((t,i)=>{const Ti=TRO.make(kk,i,seed+i*101);const g=TRO.build(Ti,'brett');const col=i%5,row=Math.floor(i/5);g.position.set((col-2)*dx,(.5-row)*dy,0);root.add(g);
      const el=document.createElement('div');el.className='lab';el.innerHTML=(i+1)+'. '+t.n.replace(/ \(.*\)/,'').replace('kapitaler ','kap. ').replace('Sechzehnender+','16-Ender+').replace('mittelalter','mittelalt.').replace('angehender','angeh.')+'<br>'+(Ti.medalIcon||'')+' '+fmt(Ti.pts)+' CIC';el.onclick=()=>{tier=i;mode='brett';buildUI();show()};$('labs').appendChild(el);
      labs.push({el,p:V3((col-2)*dx,(.5-row)*dy-dy*.36,0)})});
    T=TRO.make(kk,tier,seed+tier*101);panel(T);frame(root,0,.05,1.0);{const lw=$('left').getBoundingClientRect().right,rw=innerWidth-$('right').getBoundingClientRect().left,free=Math.max(200,innerWidth-lw-rw-20);orb.dist*=Math.max(1,innerWidth/innerHeight*innerHeight/free*.62)}cam.updateProjectionMatrix();updCam();return}
  T=TRO.make(kk,tier,seed+tier*101);
  if(mode==='brett'){const g=TRO.build(T,'brett');T._tris=g.userData.tris;root.add(g);panel(T);const F={rehbock:[10,100],hirsch:[25,360],keiler:[0,80]}[kk];orb.c.set(0,F[0],0);orb.dist=F[1];if(Math.abs(orb.yaw)>1.7)orb.yaw=.3;orb.pitch=.1}
  else{$('load').style.display='block';const A=await animal(kk);$('load').style.display='none';if(my!==busy)return;
    root.add(A.g);ground.visible=true;scene.background.set(0x8fa3b0);ground.position.y=0;
    const w=TRO.mountOnHead(T,A.head,A.s);T._tris=w.children[0].userData.tris;A.g.updateMatrixWorld(true);panel(T);
    const hp=A.head.getWorldPosition(V3(0,0,0));
    if(glas){cam.fov=35/8;orb.c.set(0,hp.y*.72,0);orb.dist=80;orb.pitch=.02;orb.yaw=Math.PI/2}
    else{orb.c.copy(hp).add(V3(0,kk==='hirsch'?.45:kk==='rehbock'?.08:-.05,kk==='keiler'?.1:0));orb.dist=kk==='hirsch'?4.4:kk==='keiler'?1.45:1.7;orb.pitch=.12;orb.yaw=Math.PI*.36}}
  cam.updateProjectionMatrix();updCam();
}
function updCam(){const cp=Math.cos(orb.pitch);cam.position.set(orb.c.x+Math.sin(orb.yaw)*cp*orb.dist,orb.c.y+Math.sin(orb.pitch)*orb.dist,orb.c.z+Math.cos(orb.yaw)*cp*orb.dist);cam.lookAt(orb.c);
  cam.near=Math.max(.01,orb.dist/200);cam.far=orb.dist*60+100;
  // Bild zwischen die Fenster schieben
  const lw=$('left').getBoundingClientRect().right,rw=innerWidth-$('right').getBoundingClientRect().left,off=(rw-lw)/2;
  cam.setViewOffset(innerWidth,innerHeight,off,0,innerWidth,innerHeight);cam.updateProjectionMatrix()}

// ---------- Bedienung: ein Finger drehen, zwei Finger zoomen ----------
const P=new Map();let pinch=0;
renderer.domElement.addEventListener('pointerdown',e=>{renderer.domElement.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});orb.auto=false;$('cDreh').className=''});
renderer.domElement.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;
  if(P.size===1){orb.yaw-=(e.clientX-p.x)*.008;orb.pitch=Math.max(-1.2,Math.min(1.5,orb.pitch+(e.clientY-p.y)*.006))}
  p.x=e.clientX;p.y=e.clientY;
  if(P.size===2){const [a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)orb.dist*=pinch/d;pinch=d}updCam()});
const up=e=>{P.delete(e.pointerId);if(P.size<2)pinch=0};renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',up);
renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();orb.dist*=Math.exp(e.deltaY*.001);updCam()},{passive:false});
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;updCam()});
$('vBrett').onclick=()=>{mode='brett';buildUI();show()};$('vStueck').onclick=()=>{mode='stueck';buildUI();show()};$('vAlle').onclick=()=>{mode='alle';buildUI();show()};
$('cVorn').onclick=()=>{orb.yaw=0;orb.pitch=.1;updCam()};$('cSeite').onclick=()=>{orb.yaw=Math.PI/2;orb.pitch=.08;updCam()};$('cOben').onclick=()=>{orb.pitch=1.45;updCam()};
$('cGlas').onclick=()=>{glas=!glas;buildUI();show()};$('cDreh').onclick=()=>{orb.auto=!orb.auto;buildUI()};
$('bNew').onclick=()=>{seed=1+Math.floor(Math.random()*1e6);show()};
$('bRoll').onclick=()=>{const age=['jung','mittel','alt'][Math.floor(Math.random()*3)],t=TRO.roll(kk,age,Math.random());tier=t.tier;seed=t.seed-tier*101;if(mode==='alle')mode='brett';buildUI();show().then(()=>{$('tTyp').textContent+=' · gewürfelt: '+age})};
$('bStats').onclick=()=>{const K=TRO.KINDS[kk],N=1000,el=$('stats');let h='<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:20px">'+K.name+': 1000 Stück je Alter</b><button id="sClose">Schließen</button></div><table><tr><th>Stufe</th>';
  const res={};for(const age of TRO.AGES){h+='<th>'+age+'</th>';const c={},md={};for(let n=0;n<N;n++){const t=TRO.roll(kk,age,Math.random());c[t.tier]=(c[t.tier]||0)+1;md[t.medal]=(md[t.medal]||0)+1}res[age]={c,md}}
  h+='</tr>';K.tiers.forEach((t,i)=>{h+='<tr><td>'+t.n+(t.sp?' 💎':'')+'</td>';for(const age of TRO.AGES){const v=res[age].c[i]||0;h+='<td>'+(v?(v/10).toFixed(1)+' %':'–')+'</td>'}h+='</tr>'});
  for(const m of ['bronze','silber','gold','diamant']){h+='<tr><td>'+TRO.MEDAL[m].i+' '+TRO.MEDAL[m].n+'</td>';for(const age of TRO.AGES){const v=res[age].md[m]||0;h+='<td>'+(v?(v/10).toFixed(1)+' %':'–')+'</td>'}h+='</tr>'}
  el.innerHTML=h+'</table><div class="info">Schwere Stücke haben eher starke Trophäen. Besondere Stufen: 1 von 60 bzw. 1 von 150 bei passendem Alter.</div>';el.style.display='block';$('sClose').onclick=()=>el.style.display='none'};
function loop(){requestAnimationFrame(loop);if(orb.auto){orb.yaw+=.006;updCam()}
  if(labs.length){const lw=$('left').getBoundingClientRect().right,rl=$('right').getBoundingClientRect().left,bt=$('bot').getBoundingClientRect().top;for(const l of labs){const v=l.p.clone().project(cam),x=(v.x+1)/2*innerWidth,y=(1-v.y)/2*innerHeight;l.el.style.left=x+'px';l.el.style.top=y+'px';l.el.style.display=(x-55<lw||x+55>rl||y+34>bt||v.z>1)?'none':'block'}}
  renderer.render(scene,cam)}
buildUI();show();loop();
window.TROSEITE={set:(k,i,m,s)=>{kk=k;tier=i;mode=m||'brett';if(s)seed=s;buildUI();return show()},get T(){return T},orb,updCam,show};
