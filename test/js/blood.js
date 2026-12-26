'use strict';
// ===================== Schweiß: Anschuss, Spritzer, Fährte =====================
// Texturen aus dem Blutfleck-Modell des Spielers (blood_stain.abc), von oben gerendert:
// blood_splat = große Lache am Anschuss, blood_drops = Atlas mit 16 Tropfenbildern für die Fährte.
let BLOOD_TEX=null;
function bloodTex(){
  if(BLOOD_TEX)return BLOOD_TEX;
  const L=new THREE.TextureLoader(),f=n=>{const t=L.load('models/'+n);if(THREE.LinearEncoding)t.encoding=THREE.LinearEncoding;return t};
  BLOOD_TEX={splat:f('blood_splat.png'),splatN:f('blood_splat_nrm.jpg'),drops:f('blood_drops.png'),dropsN:f('blood_drops_nrm.jpg')};
  return BLOOD_TEX;
}
// Farbe je Trefferlage: Lunge hellrot (Lungenschweiß), Weidwund dunkel und bräunlich, sonst kräftig rot
const BLOOD_TINT={liver:[.5,.22,.2],vital:[1.45,1.05,1.05],body:[.62,.6,.42],leg:[1,1,1],neck:[1.15,1,1],head:[1.1,1,1]};
// Abstand der Tropfen auf der Fährte (m) und Menge am Anschuss
// Kirrung-Update: deutlich mehr Schweiß (kürzere Abstände, mehr Spritzer, Fährte bis zum Stück bzw. Wundbett)
// Nachbesserung 08.12. abends: etwa die Hälfte davon (doppelte Abstände, halb so viele Spritzer/Tropfen), Leuchten bleibt, Fährte läuft weiter bis zum Stück
const BLOOD_FX={liver:{gap:1.5,spray:20,size:1},vital:{gap:1.15,spray:28,size:1.2},neck:{gap:1.35,spray:20,size:1},head:{gap:1.9,spray:15,size:.8},body:{gap:2.4,spray:14,size:.8},leg:{gap:3,spray:10,size:.6}};
// Taschenlampe (Teil 3): Schweiß leuchtet im Lichtkegel auf. Werte setzt lampe.js jedes Bild.
const LAMPU={uLampPos:{value:new THREE.Vector3()},uLampDir:{value:new THREE.Vector3(0,0,-1)},uLampOn:{value:0},uBlutGlow:{value:.3},uSpurW:{value:0}};
function lampGlowShader(s){
  Object.assign(s.uniforms,LAMPU);
  s.vertexShader='uniform float uSpurW;varying vec3 vLampW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n if(uSpurW>0.0){float sd=distance((modelMatrix*vec4(0.0,0.0,0.0,1.0)).xyz,cameraPosition);transformed.xz*=1.0+uSpurW*smoothstep(8.0,55.0,sd);}').replace('#include <project_vertex>','#include <project_vertex>\n vLampW=(modelMatrix*vec4(transformed,1.0)).xyz;');
  s.fragmentShader='uniform vec3 uLampPos;uniform vec3 uLampDir;uniform float uLampOn;uniform float uBlutGlow;varying vec3 vLampW;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',
    '#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(0.85,0.04,0.03)*uBlutGlow*diffuseColor.a;\n if(uLampOn>0.0){vec3 lv=vLampW-uLampPos;float ld=length(lv);float lc=dot(lv/ld,uLampDir);'+
    'float lg=uLampOn*smoothstep(0.90,0.965,lc)*(1.0-smoothstep(12.0,34.0,ld));totalEmissiveRadiance+=vec3(1.0,0.1,0.06)*lg*4.0;diffuseColor.a=max(diffuseColor.a,diffuseColor.a*(1.0+lg));}');
}
function mkBloodMat(atlas,tint,spread){
  const T=bloodTex();
  const m=new THREE.MeshStandardMaterial({map:atlas?T.drops:T.splat,normalMap:atlas?T.dropsN:T.splatN,transparent:true,depthWrite:false,
    roughness:.22,metalness:0,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  m.color.setRGB(...tint);if(m.normalScale)m.normalScale.set(1.2,1.2);
  if(spread){
    // Ausbreiten: die Lache wächst von der Mitte nach außen, dicke Stellen zuerst
    m.userData.u={value:0};
    m.onBeforeCompile=s=>{s.uniforms.uSpread=m.userData.u;
      s.fragmentShader='uniform float uSpread;\n'+s.fragmentShader.replace('#include <map_fragment>',
        '#include <map_fragment>\n float rr=length(vUv-0.5)*2.0+texelColor.r*0.9;\n if(rr>uSpread*2.0)discard;\n diffuseColor.a*=1.0-smoothstep(uSpread*2.0-0.12,uSpread*2.0,rr);');lampGlowShader(s)};
    m.customProgramCacheKey=()=>'bloodspread_l';
  }else{m.alphaTest=.4;m.onBeforeCompile=lampGlowShader;m.customProgramCacheKey=()=>'blooddrop_l'}
  return m;
}
const bloodMats={};
function dropMat(zone){const k=zone in BLOOD_TINT?zone:'leg';return bloodMats[k]||(bloodMats[k]=mkBloodMat(true,BLOOD_TINT[k],false))}
// Fläche, die dem Boden folgt (kleines Gitter, jede Ecke auf Geländehöhe)
function groundQuad(x,z,size,rot,seg,cell){
  const g=new THREE.PlaneGeometry(size,size,seg,seg);g.rotateX(-Math.PI/2);g.rotateY(rot);
  const p=g.attributes.position,y0=heightAt(x,z);
  for(let i=0;i<p.count;i++)p.setY(i,heightAt(x+p.getX(i),z+p.getZ(i))-y0+.025);
  if(cell!=null&&g.attributes.uv){const uv=g.attributes.uv,cx=cell%4,cy=3-Math.floor(cell/4);for(let i=0;i<uv.count;i++)uv.setXY(i,(cx+uv.getX(i))/4,(cy+uv.getY(i))/4)}
  g.computeVertexNormals();
  return {g,y0};
}
function addDecal(mesh){mesh.userData.gm=spurMin();scene.add(mesh);decals.push(mesh);while(decals.length>800){const d=decals.shift();scene.remove(d);d.geometry.dispose();if(d.userData.own)d.material.dispose()}}
function bloodDrop(x,z,size,zone,cell){
  const {g,y0}=groundQuad(x,z,size,R(0,6.28),size>.4?3:1,cell==null?RI(0,13):cell);
  const m=new THREE.Mesh(g,dropMat(zone));m.position.set(x,y0,z);m.renderOrder=2;addDecal(m);return m;
}
// Spritzer (fliegende Tropfen) und Schweißwolke
const sprayGeo=new THREE.SphereGeometry(1,6,4);
const sprayMat=new THREE.MeshStandardMaterial({color:0x7a0808,emissive:0x2a0202,roughness:.25,metalness:0});
const MAXSP=220,sprayMesh=new THREE.InstancedMesh(sprayGeo,sprayMat,MAXSP);sprayMesh.count=0;sprayMesh.frustumCulled=false;scene.add(sprayMesh);
const sprays=[],splats=[],mists=[];
let mistTex=null;
function mistTexture(){
  if(mistTex)return mistTex;
  const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext&&c.getContext('2d');
  if(x){const gr=x.createRadialGradient(32,32,2,32,32,31);gr.addColorStop(0,'#e6e6e6');gr.addColorStop(.5,'#737373');gr.addColorStop(1,'#000');x.fillStyle=gr;x.fillRect(0,0,64,64)}   // nur die Deckkraft (Grauwert), die Farbe kommt aus dem Material
  mistTex=new THREE.CanvasTexture(c);return mistTex;
}
// Anschuss: Schweißwolke am Einschuss, Spritzer fliegen in Schussrichtung weiter und fallen zu Boden, dort breitet sich die Lache aus
function anschuss(a,hp,dir,zone){
  const fx=BLOOD_FX[zone]||BLOOD_FX.body,tint=BLOOD_TINT[zone]||BLOOD_TINT.leg;
  // Wolke
  const sm=new THREE.SpriteMaterial({color:0x7c0a0a,alphaMap:mistTexture(),transparent:true,depthWrite:false,opacity:.85});
  const s=new THREE.Sprite(sm);s.position.copy(hp).addScaledVector(dir,.25);s.scale.setScalar(.25);scene.add(s);mists.push({s,t:0,big:.6+fx.size*.8});
  // Spritzer: Kegel in Schussrichtung
  for(let i=0;i<fx.spray;i++){
    const v=dir.clone().multiplyScalar(R(2.5,7)).add(new THREE.Vector3(R(-1.6,1.6),R(-.6,2.2),R(-1.6,1.6)));
    sprays.push({p:hp.clone(),v,r:R(.008,.022)*(zone==='vital'?1.2:1),zone,life:0})}
  if(sprays.length>MAXSP)sprays.splice(0,sprays.length-MAXSP);
  // Lache am Anschuss: etwas hinter dem Stück auf dem Boden, wächst in ~0,6 s
  const gx=hp.x+dir.x*R(.4,1.1),gz=hp.z+dir.z*R(.4,1.1),size=(.55+.5*fx.size)*R(.85,1.15);
  const {g,y0}=groundQuad(gx,gz,size,R(0,6.28),6,null),mat=mkBloodMat(false,tint,true);
  const m=new THREE.Mesh(g,mat);m.position.set(gx,y0,gz);m.renderOrder=2;m.userData.own=1;addDecal(m);splats.push({m,t:0,d:R(.45,.7),delay:.12});
  // Kranz aus Tropfen und Schnitthaar-Schweiß rund um den Anschuss
  for(let i=0;i<Math.round(5+5*fx.size);i++){const r=R(.3,1.6+fx.size),an=R(0,6.28);bloodDrop(gx+Math.sin(an)*r,gz+Math.cos(an)*r,R(.14,.34)*(.7+.4*fx.size),zone)}
  // Fährte läuft bis zum Stück bzw. Wundbett (nicht nach wenigen Metern aus)
  a.bleed={zone,gap:fx.gap,acc:0,left:zone==='vital'||zone==='liver'?900:zone==='leg'?400:600};
  a.anschuss={x:gx,z:gz,zone};
}
// Fährte: solange das kranke Stück zieht, Tropfen in Abständen je nach Trefferlage
function bloodTrail(a,step){
  const b=a.bleed;if(!b||b.left<=0)return;
  b.acc+=step;b.left-=step;
  if(b.acc<b.gap*R(.7,1.3))return;b.acc=0;
  const p=a.g.position,side=R(-.35,.35),yaw=a.g.rotation.y,x=p.x+Math.cos(yaw)*side,z=p.z-Math.sin(yaw)*side;
  const n=b.zone==='vital'?RI(1,2):1;
  for(let i=0;i<n;i++)bloodDrop(x+R(-.3,.3),z+R(-.3,.3),R(.26,.5)*(b.zone==='leg'?.8:1),b.zone,(b.zone==='vital'||b.zone==='liver')&&Math.random()<.15?RI(14,15):null);
}
// Wo das Stück verendet: kleine Lache
function bloodPool(a){if(!a.bleed)return;const p=a.haltung&&a.haltung.ort||a.g.position;bloodDrop(p.x+R(-.3,.3),p.z+R(-.3,.3),R(1,1.5),a.bleed.zone,RI(14,15));for(let i=0;i<RI(2,4);i++)bloodDrop(p.x+R(-1,1),p.z+R(-1,1),R(.2,.45),a.bleed.zone)}
const _sp=new THREE.Object3D();
// Leuchten je nach Licht: am Tag schwach, in Dämmerung und Nacht stärker (damit man nachsuchen kann)
// Skill „Spuren lesen“ (Forschungsbaum → Können, nur Story-Modus): Stufe 0–3. Je Stufe stärkeres Leuchten, Tropfen werden mit der Entfernung größer
// (von weiter weg zu sehen), die Fährte bleibt länger. Ohne Skill: Fährte hält 3 Spielstunden, dann versickert sie (schrumpft) und ist weg.
const SPUR={glow:[1,1.35,1.7,2.1],weit:[0,.5,1,1.6],std:[3,4.5,6,8],t:0};
function spurStufe(){try{return typeof TLPROG!=='undefined'?clamp(Math.round(TLPROG.vorteil('spuren')||0),0,3):0}catch(e){return 0}}
function spurMin(){try{return (typeof tdTag==='function'?tdTag():TD.tag)*1440+TD.min}catch(e){return 0}}
function spurAltern(){const st=spurStufe(),T=SPUR.std[st]*60,now=spurMin();
  for(let i=decals.length-1;i>=0;i--){const d=decals[i],g=d.userData.gm;if(g==null)continue;const age=now-g;if(age<.6*T)continue;
    if(age>=T){scene.remove(d);d.geometry.dispose();if(d.userData.own)d.material.dispose();decals.splice(i,1);continue}
    const k=1-.65*(age-.6*T)/(.4*T);d.scale.set(k,1,k)}}
function blutGlowSet(){let d=.3;try{d=typeof tdDark==='function'&&typeof TD!=='undefined'?tdDark(TD.min):.3}catch(e){}const st=spurStufe();LAMPU.uBlutGlow.value=(.22+.5*clamp(d,0,1))*SPUR.glow[st];LAMPU.uSpurW.value=SPUR.weit[st]}
function updateBlood(dt){
  blutGlowSet();if((SPUR.t-=dt)<=0){SPUR.t=1;spurAltern()}let n=0;
  for(let i=sprays.length-1;i>=0;i--){const s=sprays[i];s.life+=dt;s.v.y-=9.81*dt;s.v.multiplyScalar(1-dt*.6);s.p.addScaledVector(s.v,dt);
    const h=heightAt(s.p.x,s.p.z);
    if(s.p.y<=h||s.life>3){if(s.p.y<=h+.05&&Math.random()<.7)bloodDrop(s.p.x,s.p.z,R(.06,.16),s.zone);sprays.splice(i,1);continue}
    if(n<MAXSP){_sp.position.copy(s.p);_sp.scale.setScalar(s.r);_sp.updateMatrix();sprayMesh.setMatrixAt(n++,_sp.matrix)}}
  sprayMesh.count=n;sprayMesh.instanceMatrix.needsUpdate=true;
  for(let i=splats.length-1;i>=0;i--){const s=splats[i];s.t+=dt;const q=clamp((s.t-s.delay)/s.d,0,1);s.m.material.userData.u.value=1-Math.pow(1-q,3);if(q>=1)splats.splice(i,1)}
  for(let i=mists.length-1;i>=0;i--){const m=mists[i];m.t+=dt;const q=m.t/.7;m.s.scale.setScalar(.25+m.big*Math.sqrt(q));m.s.material.opacity=.85*(1-q);m.s.position.y-=dt*.25;
    if(q>=1){scene.remove(m.s);if(m.s.material.dispose)m.s.material.dispose();mists.splice(i,1)}}
}
function clearBlood(){sprays.length=0;splats.length=0;for(const m of mists){scene.remove(m.s)}mists.length=0;sprayMesh.count=0}
