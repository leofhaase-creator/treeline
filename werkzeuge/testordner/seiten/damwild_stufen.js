'use strict';
// Treeline – Damwild-Stufen (test/damwild_stufen.html, Kopie der Ansicht aus test-damwild/, entfernt; Stand im Branch archiv/2026-12-15-main). ?alt=1 = alte Schaufeln (Rotwild-Scan-Stangen). Alle Stücke nebeneinander, antippen = groß, drehbar, zoombar.
(()=>{
const $=id=>document.getElementById(id),V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(renderer.domElement);
const scene=new THREE.Scene();const SKY=new THREE.Color(0x9fb3bf);scene.background=SKY.clone();const FOG=new THREE.Fog(0x9fb3bf,60,260);scene.fog=FOG;
const cam=new THREE.PerspectiveCamera(32,innerWidth/innerHeight,.05,600);
scene.add(new THREE.HemisphereLight(0xfff1dc,0x3a3020,.8));
const sun=new THREE.DirectionalLight(0xfff0d8,1.05);sun.position.set(6,10,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:40});scene.add(sun);scene.add(sun.target);
const fill=new THREE.DirectionalLight(0xc8d8ff,.3);fill.position.set(-8,4,-6);scene.add(fill);
const ground=new THREE.Mesh(new THREE.CircleGeometry(300,64),new THREE.MeshStandardMaterial({color:0x56653a,roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
// ein paar Büsche am Horizont fürs Fernglas
const bushM=new THREE.MeshStandardMaterial({color:0x34431f,roughness:1});const bushes=new THREE.Group();
for(let i=0;i<70;i++){const a=i*2.399,r=95+((i*37)%40);const b=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),bushM);b.scale.set(2+(i%4),1.2+(i%3)*.8,2+(i%5)*.5);b.position.set(Math.cos(a)*r,.4,Math.sin(a)*r-20);bushes.add(b)}scene.add(bushes);

// ---------- Zustand ----------
const ST={fell:'normal',mode:'alle',view:'stueck',sel:null,rh:true,spin:false};
const ITEMS=[];// {kk,A,T,seed,proxy,label,slot}
let GLTF=null,HIRSCH=null,GEW=null,busy=0;
const orb={yaw:0,pitch:.26,dist:14.5,c:V3(.1,.55,-1.1),tyaw:null};
let dirty=true;const need=()=>{dirty=true};

function b64buf(t){const b=atob(t.trim()),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
async function loadDeer(){const t=await fetch('models/deer.glb.b64.txt').then(r=>{if(!r.ok)throw new Error('deer.glb');return r.text()});
  const G=await new Promise((res,rej)=>new THREE.GLTFLoader().parse(b64buf(t),'',res,rej));
  G.scene.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))if(m.map){m.map.encoding=THREE.LinearEncoding;m.needsUpdate=true}});return G}

// ---------- Rothirsch zum Vergleich (Scan-Geweih Zwölfer wie im Spiel, sonst Modell-Geweih) ----------
async function loadGeweih(){try{const [buf,tex]=await Promise.all([fetch('models/trophaeen/hirsch_stufen.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}),new Promise((res,rej)=>new THREE.TextureLoader().load('models/trophaeen/hirsch_geweih.jpg',res,undefined,rej))]);
  const dv=new DataView(buf),nV=dv.getUint32(4,true),nT=dv.getUint32(8,true),nS=dv.getUint32(12,true);let o=16;
  const uu=new Uint16Array(buf,o,nV*2);o+=nV*4;const ix=new Uint16Array(buf,o,nT*3);o+=nT*6;const side=new Uint8Array(buf,o,nV);o+=nV;if(o%2)o++;
  const st=[];for(let k=0;k<nS;k++){const q=new Int16Array(buf,o,nV*3);o+=nV*6;const nn=new Int8Array(buf,o,nV*3);o+=nV*3;if(o%2)o++;st.push({q,nn})}
  const uv=new Float32Array(nV*2);for(let i=0;i<nV*2;i++)uv[i]=uu[i]/65535;tex.flipY=false;tex.encoding=THREE.LinearEncoding;
  GEW={nV,uv,ix:new Uint16Array(ix),side:new Uint8Array(side),st,mat:new THREE.MeshStandardMaterial({map:tex,roughness:.6,metalness:0,side:THREE.DoubleSide})}}catch(e){GEW=null}}
function hirschGeweih(head,s,root){// wie test/hirsch_scan.js: Rosenböden auf die Rosenstöcke
  root.updateMatrixWorld(true);let sk=null;root.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o});const inv=new THREE.Matrix4().copy(head.matrixWorld).invert(),p=V3(0,0,0),pa=sk.geometry.attributes.position,top=[1e9,1e9];
  for(let i=0;i<pa.count;i++){p.fromBufferAttribute(pa,i);sk.boneTransform(i,p);p.applyMatrix4(sk.matrixWorld).applyMatrix4(inv);for(let k=0;k<2;k++){const sx=k?1:-1;if(Math.abs(p.x-sx*4.2)<1.6&&p.y>5&&p.y<13&&p.z<top[k])top[k]=p.z}}
  let ped=[0,1].map(k=>V3((k?1:-1)*4.2*s,(-top[k]+.8)*s,9*s));if(ped[0].x>0)ped.reverse();
  const tilt=.35,off=ped.map(q=>q.clone().applyAxisAngle(V3(1,0,0),Math.PI/2-tilt)),S=GEW.st[4],n=GEW.nV,pos=new Float32Array(n*3),nor=new Float32Array(n*3);
  for(let i=0;i<n;i++){const O=off[GEW.side[i]];pos[i*3]=S.q[i*3]/300+O.x;pos[i*3+1]=S.q[i*3+1]/300+O.y;pos[i*3+2]=S.q[i*3+2]/300+O.z;nor[i*3]=S.nn[i*3]/127;nor[i*3+1]=S.nn[i*3+1]/127;nor[i*3+2]=S.nn[i*3+2]/127}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('uv',new THREE.BufferAttribute(GEW.uv,2));g.setIndex(new THREE.BufferAttribute(GEW.ix,1));
  const m=new THREE.Mesh(g,GEW.mat);m.castShadow=true;m.frustumCulled=false;m.rotation.x=-Math.PI/2+tilt;
  const w=new THREE.Group();w.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(1,0,0),V3(0,0,-1),V3(0,1,0)));w.scale.setScalar(1/s);w.add(m);head.add(w)}
function buildHirsch(){const g=new THREE.Group(),s=1.1;g.scale.setScalar(s);const root=THREE.SkeletonUtils.clone(GLTF.scene);root.scale.setScalar(.01);root.rotation.y=-Math.PI/2;g.add(root);let head=null;
  root.traverse(o=>{if(o.isBone&&/^Head/.test(o.name))head=o;if(o.isMesh){o.frustumCulled=false;o.castShadow=true;if(o.isSkinnedMesh){o.material=o.material.clone();o.material.color.setRGB(1.22,.86,.66)}else o.visible=!GEW}});
  if(GLTF.animations.length){const mx=new THREE.AnimationMixer(root);mx.clipAction(GLTF.animations[0]).play();mx.update(0)}
  if(GEW&&head)hirschGeweih(head,s,root);g.updateMatrixWorld(true);
  return {g,root,head,s,kk:'rothirsch',kg:185,S:{n:'Rothirsch (Vergleich)',w:'Zwölfer, wie im Spiel',sex:'m'}}}

// Echte Ausmaße eines Stücks (Haut in der Knochen-Haltung), als Kasten relativ zur Position der Gruppe
function bodyBox(A){A.g.updateMatrixWorld(true);let sk=null;A.g.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o});const bb=new THREE.Box3(),p=V3(0,0,0),pa=sk.geometry.attributes.position;
  for(let i=0;i<pa.count;i+=3){p.fromBufferAttribute(pa,i);sk.boneTransform(i,p);p.applyMatrix4(sk.matrixWorld);bb.expandByPoint(p)}
  bb.translate(A.g.position.clone().negate());return bb}
// ---------- Schaufeln: Runde 2 (DSS, aus den Scan-Stangen) – mit ?runde=1 die alte Fassung ----------
const R2=typeof DSS!=='undefined'&&!/runde=1/.test(location.search);
const ALT=/alt=1/.test(location.search);
// ---------- Stücke anlegen ----------
const ROW=[['kalb',0],['schmaltier',0],['alttier',0],['spiesser',0],['knieper',0],['schaufler1',1],['schaufler2',1],['schaufler3',1],['schaufler4',1],['rothirsch',1]];
const proxyM=new THREE.MeshBasicMaterial({visible:false});
let seedBase=1+Math.floor(Math.random()*1e6);
function slotPos(i){const [kk,row]=ROW[i];const idx=ROW.filter((r,j)=>j<i&&r[1]===row).length;return V3((idx-2)*2.05+(row?1.0:0),0,row?-2.4:0)}
function makeItem(i){const [kk]=ROW[i];let it=ITEMS[i]||{kk,slot:i};ITEMS[i]=it;it.seed=(seedBase+i*7919)>>>0;
  if(it.A)scene.remove(it.A.g);
  if(kk==='rothirsch'){it.A=buildHirsch();it.T=null}
  else{it.A=DAM.build(GLTF,kk,{fell:ST.fell,seed:it.seed});const S=DAM.STUECKE[kk];it.T=S.geweih?(R2?DSS.make(S.tier,it.seed^0x9e37):TRO.make('damhirsch',S.tier,it.seed^0x9e37)):null;
    if(it.T){it.antQ='grob';it.antDone=false}}
  const A=it.A;A.g.rotation.y=Math.PI/2;// Kopf nach rechts (Breitseite zur Kamera)
  A.g.position.copy(slotPos(i));A.g.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(A.g);
  // Antipp-Körper
  A.box=bodyBox(A);const bb=A.box.clone().translate(A.g.position);
  if(!it.proxy){it.proxy=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),proxyM);scene.add(it.proxy)}
  const sz=bb.getSize(V3(0,0,0)),c=bb.getCenter(V3(0,0,0));it.proxy.scale.set(sz.x,sz.y*1.25,sz.z+.3);it.proxy.position.copy(c);it.proxy.userData.i=i;it.top=bb.max.y;
  if(!it.lab){it.lab=document.createElement('div');it.lab.className='lab';$('labels').appendChild(it.lab)}
  it.lab.innerHTML=labText(it);need()}
function labText(it){const n=it.kk==='rothirsch'?'Rothirsch':DAM.STUECKE[it.kk].n.replace('Schaufler · ','Schaufler ');return n+(it.T&&it.T.pts!=null&&it.T.medalIcon?' '+it.T.medalIcon:'')}
// Geweihe nacheinander bauen (grob für die Übersicht, fein für die Großansicht)
const antCache=new Map(),KOPF_NEIGUNG=.18;
function antKey(it,q){return it.T.seed+':'+q+':'+it.T.tier}
function antlerFor(it,q){const k=antKey(it,q);if(antCache.has(k))return antCache.get(k);const P=DAM.pedicles(it.A);
  let g;if(R2){it.T.bh=P.bh;g=DSS.build(it.T,{farbe:0,ansatz:false})}else g=DTRO.build(it.T,'kopf',{bh:P.bh,voxel:q==='grob'?.5:undefined});antCache.set(k,g);if(antCache.size>40)antCache.delete(antCache.keys().next().value);return g}
function putAntler(it,q){if(it.A.ant){it.A.ant.parent.remove(it.A.ant);it.A.ant=null}const g=antlerFor(it,q);DAM.mountAntler(it.A,g,R2?KOPF_NEIGUNG:it.T.m.tilt*1.6+.12);it.antQ=q;it.antDone=true;need()}
let queue=[];
function pump(){if(!queue.length){$('build').style.display='none';return}const [i,q]=queue.shift();const it=ITEMS[i];
  if(it&&it.T){$('build').style.display='block';$('build').textContent='Schaufeln werden gebaut … noch '+(queue.length+1);setTimeout(()=>{try{putAntler(it,q)}catch(e){console.error(e)}setTimeout(pump,30)},30)}else pump()}
function queueAll(){queue=ITEMS.map((it,i)=>[i,'grob']).filter(([i])=>ITEMS[i].T);if(ST.sel!=null&&ITEMS[ST.sel].T)queue.unshift([ST.sel,'fein']);pump()}

// ---------- Liste links ----------
function listUI(){const el=$('list');el.innerHTML='';ROW.forEach(([kk],i)=>{const it=ITEMS[i];const b=document.createElement('button');
  b.className='st'+(ST.sel===i?' on':'')+(i===5||i===9?' sep':'');const T=it&&it.T;
  b.innerHTML='<b>'+(kk==='rothirsch'?'Rothirsch (Vergleich)':DAM.STUECKE[kk].n)+'</b><i>'+(T&&T.pts!=null?T.pts.toFixed(0)+' '+(T.medalIcon||''):'')+'</i>';
  b.onclick=()=>select(i);el.appendChild(b)})}
// ---------- Info rechts ----------
const fmt=(x,d)=>x.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});
function infoUI(){const el=$('info');if(ST.sel==null){el.style.display='none';return}el.style.display='block';const it=ITEMS[ST.sel],A=it.A,S=A.S;
  const sh=(1.08*A.s);let h='<h2>'+S.n+'</h2><div class="w">'+S.w+'</div><table>';
  h+='<tr><td>Gewicht (lebend)</td><td>'+fmt(A.kg,0)+' kg</td></tr><tr><td>Schulterhöhe ca.</td><td>'+fmt(sh,2)+' m</td></tr>';
  if(it.kk!=='rothirsch')h+='<tr><td>Fell</td><td>'+DAM.FELL[ST.fell].n+'</td></tr>';h+='</table>';
  const T=it.T;
  if(it.kk==='rothirsch')h+='<div class="box w">Zum Größenvergleich: Rothirsch wie im Spiel (Maßstab 1,1). Damhirsche sind deutlich kleiner und leichter.</div>';
  else if(!T)h+='<div class="box"><b>Keine Wertung</b><div class="w">'+(S.sex==='w'?'weibliches Stück – ohne Geweih':'Kalb – ohne Geweih')+'</div></div>';
  else if(T.pts==null)h+='<div class="box"><b>'+T.name+'</b> · Enden '+T.endsLR[1]+' + '+T.endsLR[0]+'<div class="w">Keine Wertung: '+T.keine+'</div></div>';
  else{h+='<div class="box"><b>'+T.name+'</b><div class="w">Enden links '+T.endsLR[1]+' · rechts '+T.endsLR[0]+'</div>';
    h+='<div style="display:flex;align-items:center;gap:10px;margin:4px 0"><div><div class="w" style="margin:0">CIC-Punkte</div><div class="big">'+fmt(T.pts,2)+'</div></div><span class="medal" style="background:'+T.medalCol+'">'+(T.medalIcon||'')+' '+T.medalName+'</span></div>';
    const m=T.m;h+='<table><tr><td>Stangenlänge L / R</td><td>'+fmt(m.L[1],1)+' / '+fmt(m.L[0],1)+' cm</td></tr><tr><td>Schaufellänge L / R</td><td>'+fmt(m.Lp[1],1)+' / '+fmt(m.Lp[0],1)+' cm</td></tr>'+
      '<tr><td>Schaufelbreite L / R</td><td>'+fmt(m.Bp[1],1)+' / '+fmt(m.Bp[0],1)+' cm</td></tr><tr><td>Geweihgewicht</td><td>'+fmt(m.kg,2)+' kg</td></tr></table>';
    h+='<button id="messB" style="margin-top:6px;width:100%">Messwerte (CIC) ▾</button><table id="mess">'+T.rows.map(r=>'<tr><td>'+r[0]+'<br><span style="opacity:.75">'+r[1]+'</span></td><td class="f">'+r[2]+'</td><td>'+fmt(r[3],2)+'</td></tr>').join('')+
      '<tr><td><b>Summe</b></td><td></td><td><b>'+fmt(T.pts,2)+'</b></td></tr></table><div class="w" style="margin-top:6px">Medaillen: Bronze ab 160 · Silber ab 170 · Gold ab 180 · Diamant ab 204. Präparieren (später im Spiel): '+T.price+' $</div></div>'}
  el.innerHTML=h;const mb=$('messB');if(mb)mb.onclick=()=>{const t=$('mess'),on=t.style.display!=='table';t.style.display=on?'table':'none';mb.textContent='Messwerte (CIC) '+(on?'▴':'▾')}}

// ---------- Ansichten ----------
let trophy=null;const trophyG=new THREE.Group();scene.add(trophyG);
function setVis(){const foc=ST.mode==='einzeln';const i0=ST.sel;
  ITEMS.forEach((it,i)=>{const show=!foc||(ST.view!=='schaufel'&&(i===i0||(ST.rh&&ST.view==='stueck'&&it.kk==='rothirsch'&&ITEMS[i0].kk!=='rothirsch')));it.A.g.visible=show;it.lab.style.display=foc?'none':'block'});
  trophyG.visible=foc&&ST.view==='schaufel';ground.visible=!(foc&&ST.view==='schaufel');bushes.visible=ground.visible;
  scene.background.copy(foc&&ST.view==='schaufel'?new THREE.Color(0x221d19):SKY);scene.fog=foc&&ST.view==='schaufel'?null:FOG;FOG.far=foc&&ST.view==='glas'?900:260;
  document.body.classList.toggle('glas',foc&&ST.view==='glas');$('glas').style.display=$('glasT').style.display=foc&&ST.view==='glas'?'block':'none';
  const isM=foc&&ITEMS[i0]&&ITEMS[i0].T;$('mS').disabled=!isM;$('mA').disabled=$('mG').disabled=!foc;$('rh').disabled=!foc||ST.view!=='stueck'||ITEMS[i0].kk==='rothirsch';$('all').disabled=!foc;
  for(const [id,v] of [['mA','stueck'],['mS','schaufel'],['mG','glas']])$(id).className=foc&&ST.view===v?'on':'';$('rh').className=ST.rh?'on':'';$('spin').className=ST.spin?'on':'';
  $('hint').style.display=foc?'none':'block';need()}
function layoutFocus(){const it=ITEMS[ST.sel];
  // gewähltes Stück in die Mitte, Rothirsch daneben (dahinter versetzt)
  ITEMS.forEach((q,i)=>q.A.g.position.copy(slotPos(i)));
  if(ST.mode==='einzeln'){it.A.g.position.set(0,0,0);const rh=ITEMS.find(q=>q.kk==='rothirsch');if(rh!==it)rh.A.g.position.set(-.5,0,-2.3)}
  ITEMS.forEach(q=>{q.A.g.updateMatrixWorld(true)})}
function camTarget(){const it=ITEMS[ST.sel];
  if(ST.mode!=='einzeln'){orb.c.set(.1,.55,-1.1);return}
  if(ST.view==='schaufel'){orb.c.set(0,it.T.m.L[0]*.42,0);orb.dist=Math.max(70,it.T.m.L[0]*3.2);orb.pitch=.12;orb.yaw=.0;return}
  const bb=it.A.box.clone().translate(it.A.g.position);const c=bb.getCenter(V3(0,0,0));
  if(ST.view==='glas'){orb.c.set(c.x,c.y*.9,c.z);orb.dist=80;orb.pitch=.015;orb.yaw=0;return}
  // ganzes Stück samt Geweih ins Bild (Geweih ragt bis ca. 0,6 m über den Kopf)
  const top=bb.max.y+(it.T?Math.max(.15,it.T.m.L[0]*.0085):it.kk==='rothirsch'?.8:0),h=top,len=bb.max.x-bb.min.x;
  orb.c.set(c.x,h*.5,c.z);orb.dist=Math.max(h/(2*Math.tan(16*Math.PI/180))*1.5,len*2.5);orb.pitch=.08;orb.yaw=.42}
function select(i){if(i==null){ST.mode='alle';ST.sel=null;orb.yaw=0;orb.pitch=.26;orb.dist=14.5}else{ST.mode='einzeln';ST.sel=i;if(ST.view==='schaufel'&&!ITEMS[i].T)ST.view='stueck'}
  layoutFocus();if(ST.mode==='einzeln'&&ST.view==='schaufel')showTrophy();if(ST.mode==='einzeln'&&ITEMS[i].T&&ITEMS[i].antQ!=='fein'){queue=queue.filter(q=>q[0]!==i);queue.unshift([i,'fein']);pump()}
  camTarget();setVis();listUI();infoUI();updCam()}
function showTrophy(){while(trophyG.children.length)trophyG.remove(trophyG.children[0]);const it=ITEMS[ST.sel];if(!it.T)return;
  const k='T'+it.T.seed+':'+it.T.tier;let g=antCache.get(k);if(!g){if(R2){g=new THREE.Group();g.add(DSS.build(it.T,{farbe:0,ansatz:false}));const sk=new THREE.Mesh(TRO.skullLoft(it.T.bh,.86,TRO.rng(it.T.seed^0x51ed)),TRO.mats().bone);sk.castShadow=true;g.add(sk)}else g=DTRO.build(it.T,'schaedel',{bh:it.T.m.bh});g.rotation.x=-.25;antCache.set(k,g)}trophyG.add(g);trophyG.position.set(0,0,0);trophyG.scale.setScalar(1)}
function setView(v){if(ST.mode!=='einzeln')return;ST.view=v;if(v==='schaufel')showTrophy();camTarget();setVis();updCam()}

// ---------- Kamera und Bedienung ----------
function updCam(){const cp=Math.cos(orb.pitch);cam.position.set(orb.c.x+Math.sin(orb.yaw)*cp*orb.dist,orb.c.y+Math.sin(orb.pitch)*orb.dist,orb.c.z+Math.cos(orb.yaw)*cp*orb.dist);
  const glas=ST.mode==='einzeln'&&ST.view==='glas',tro=ST.mode==='einzeln'&&ST.view==='schaufel';
  cam.fov=glas?32/8:32;cam.near=tro?1:Math.max(.03,orb.dist/400);cam.far=tro?4000:Math.max(400,orb.dist*8);cam.lookAt(orb.c);
  // Platz für die Fenster links/rechts lassen
  const L=$('side').offsetWidth+8,Rw=$('info').style.display==='block'?$('info').offsetWidth+8:0,W=innerWidth,H=innerHeight;
  if(!glas&&W>700){cam.setViewOffset(W,H,(Rw-L)/2*.8,-H*.03,W,H)}else cam.clearViewOffset();cam.updateProjectionMatrix();need()}
const P=new Map();let pinch=0,tap=null;const el=renderer.domElement;
el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});tap=P.size===1?{x:e.clientX,y:e.clientY,t:performance.now()}:null});
el.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>8)tap=null;
  if(P.size===1&&!tap){const glas=ST.mode==='einzeln'&&ST.view==='glas';orb.yaw-=dx*(glas?.0012:.008);orb.pitch=Math.max(glas?-.02:-.15,Math.min(glas?.05:1.35,orb.pitch+dy*(glas?.0005:.005)));ST.spin=false}
  p.x=e.clientX;p.y=e.clientY;
  if(P.size===2){const [a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)zoom(pinch/d);pinch=d}updCam()});
const up=e=>{P.delete(e.pointerId);if(P.size<2)pinch=0;if(tap&&e.type==='pointerup'&&performance.now()-tap.t<500)doTap(e.clientX,e.clientY);tap=null};
el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
el.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001));updCam()},{passive:false});
function zoom(k){const glas=ST.mode==='einzeln'&&ST.view==='glas';if(glas){cam.zoomK=(cam.zoomK||1);return}const tro=ST.mode==='einzeln'&&ST.view==='schaufel';orb.dist=Math.max(tro?25:1.2,Math.min(tro?400:40,orb.dist*k))}
const ray=new THREE.Raycaster();
function doTap(x,y){if(ST.mode==='einzeln')return;ray.setFromCamera({x:x/innerWidth*2-1,y:-(y/innerHeight)*2+1},cam);const hits=ray.intersectObjects(ITEMS.map(it=>it.proxy));if(hits.length)select(hits[0].object.userData.i)}
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;updCam();drawGlas()});

// Fernglas-Maske (zwei Kreise) und gelbes Kreuz
function drawGlas(){const c=$('glasC'),W=innerWidth,H=innerHeight;c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='rgba(0,0,0,.94)';x.fillRect(0,0,W,H);
  const r=H*.47,cx=W/2,d=r*.62;x.globalCompositeOperation='destination-out';for(const s of [-1,1]){const g=x.createRadialGradient(cx+s*d,H/2,r*.86,cx+s*d,H/2,r);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(cx+s*d,H/2,r,0,7);x.fill()}
  x.globalCompositeOperation='source-over';x.strokeStyle='#ffd84a';x.lineWidth=2;x.beginPath();x.moveTo(cx-16,H/2);x.lineTo(cx-5,H/2);x.moveTo(cx+5,H/2);x.lineTo(cx+16,H/2);x.moveTo(cx,H/2-16);x.lineTo(cx,H/2-5);x.moveTo(cx,H/2+5);x.lineTo(cx,H/2+16);x.stroke()}

// ---------- Knöpfe ----------
function setFell(f){ST.fell=f;ITEMS.forEach(it=>{if(it.kk!=='rothirsch')DAM.setFell(it.A,f,it.seed)});for(const [id,v] of [['fN','normal'],['fD','dunkler'],['fS','schwarz']])$(id).className=f===v?'on':'';infoUI();need()}
$('fN').onclick=()=>setFell('normal');$('fD').onclick=()=>setFell('dunkler');$('fS').onclick=()=>setFell('schwarz');
$('roll').onclick=()=>{seedBase=(seedBase*1103515245+12345)>>>0;const sel=ST.sel,view=ST.view;ITEMS.forEach((it,i)=>makeItem(i));layoutFocus();
  if(sel!=null){ST.sel=sel;if(view==='schaufel')showTrophy()}queueAll();camTarget();setVis();listUI();infoUI();updCam()};
$('mA').onclick=()=>setView('stueck');$('mS').onclick=()=>setView('schaufel');$('mG').onclick=()=>setView('glas');
$('rh').onclick=()=>{ST.rh=!ST.rh;setVis()};$('spin').onclick=()=>{ST.spin=!ST.spin;setVis()};$('all').onclick=()=>select(null);

// ---------- Schleife ----------
const tmp=V3(0,0,0);
function labels(){if(ST.mode==='einzeln')return;const W=innerWidth,H=innerHeight;ITEMS.forEach(it=>{tmp.set(it.proxy.position.x,it.top+.12,it.proxy.position.z).project(cam);
  it.lab.style.left=((tmp.x+1)/2*W)+'px';it.lab.style.top=((1-tmp.y)/2*H)+'px';it.lab.style.display=tmp.z<1?'block':'none'})}
function loop(){requestAnimationFrame(loop);if(ST.spin){orb.yaw+=.005;updCam()}if(!dirty)return;dirty=false;labels();renderer.render(scene,cam)}

async function start(){try{if(R2){$('load').textContent='Schaufeln werden geladen…';await DSS.load(ALT?'test/models/damwild_scan/damhirsch_schaufeln_alt.bin':'test/models/trophaeen/damhirsch_schaufeln.bin');const fs=document.getElementById('fassung');if(fs)fs.textContent=ALT?'Gezeigt: alte Fassung.':'Gezeigt: neue Fassung (Scan).'}GLTF=await loadDeer();$('load').textContent='Rothirsch-Geweih wird geladen…';await loadGeweih();
  ROW.forEach((r,i)=>makeItem(i));$('load').style.display='none';listUI();drawGlas();setVis();updCam();queueAll();window.READY=1}
  catch(e){$('load').textContent='Fehler: '+e.message;console.error(e)}}
loop();start();
window.DW={ST,ITEMS,orb,select,setView,setFell,updCam,queue:()=>queue.length,cam,renderer,roll:()=>$('roll').onclick()};
})();
