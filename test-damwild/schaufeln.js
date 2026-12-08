'use strict';
// Treeline – Damhirsch-Schaufeln (Runde 2), Prüfseite test-damwild/schaufeln.html. Ein Geweih groß, drehen/zoomen,
// Vergleich mit der Rotwild-Stange (Scan) und der Fassung aus Runde 1.
(()=>{
const $=id=>document.getElementById(id),V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputEncoding=THREE.LinearEncoding;$('view').appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x2b2622);
const cam=new THREE.PerspectiveCamera(30,innerWidth/innerHeight,1,3000);
scene.add(new THREE.HemisphereLight(0xfff1dc,0x3a3020,.75));
const sun=new THREE.DirectionalLight(0xfff0d8,1.0);sun.position.set(60,120,90);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-90,right:90,top:90,bottom:-90,near:10,far:400});sun.shadow.bias=-.0008;scene.add(sun);scene.add(sun.target);
const fill=new THREE.DirectionalLight(0xc8d8ff,.35);fill.position.set(-80,40,-60);scene.add(fill);
const ground=new THREE.Mesh(new THREE.CircleGeometry(400,64),new THREE.MeshStandardMaterial({color:0x3a332c,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-8;ground.receiveShadow=true;scene.add(ground);

const ST={tier:6,seed:0x5eed06,seiten:'beide',ansatz:true,farbe:0,rw:false,r1:false};
const orb={yaw:.55,pitch:.12,dist:180,c:V3(0,35,0)};let dirty=true;const need=()=>{dirty=true};
let CUR=null,T=null,RW=null,R1=null,GEW=null;
const fmt=(x,d=1)=>(Math.round(x*10**d)/10**d).toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});

// ---------- Rotwild-Stange (Scan) ----------
async function loadGew(){if(GEW)return GEW;const [buf,tex]=await Promise.all([fetch('models/trophaeen/hirsch_stufen.bin').then(r=>{if(!r.ok)throw new Error('hirsch_stufen.bin');return r.arrayBuffer()}),
  new Promise((res,rej)=>new THREE.TextureLoader().load('models/trophaeen/hirsch_geweih.jpg',res,undefined,rej))]);
  const dv=new DataView(buf),nV=dv.getUint32(4,true),nT=dv.getUint32(8,true),nS=dv.getUint32(12,true);let o=16;
  const uu=new Uint16Array(buf,o,nV*2);o+=nV*4;const ix=new Uint16Array(buf.slice(o,o+nT*6));o+=nT*6;const side=new Uint8Array(buf.slice(o,o+nV));o+=nV;if(o%2)o++;
  const st=[];for(let k=0;k<nS;k++){const q=new Int16Array(buf.slice(o,o+nV*6));o+=nV*6;const nn=new Int8Array(buf.slice(o,o+nV*3));o+=nV*3;if(o%2)o++;st.push({q,nn})}
  const uv=new Float32Array(nV*2);for(let i=0;i<nV*2;i++)uv[i]=uu[i]/65535;tex.flipY=false;tex.encoding=THREE.LinearEncoding;
  GEW={nV,nT,uv,ix,side,st,mat:new THREE.MeshStandardMaterial({map:tex,roughness:.6,metalness:0})};return GEW}
// gleiche Drehung/Maßstab wie die Damhirsch-Stange (Meta der Variante): p = ((q − o)·Mᵀ − c0)·scale
function rotwildStange(H){const G=GEW,D=G.st[H.src],n=G.nV,pos=new Float32Array(n*3),nor=new Float32Array(n*3);
  const cx=Math.cos(H.rx),sx=Math.sin(H.rx),cz=Math.cos(H.rz),sz=Math.sin(H.rz);
  const rot=(x,y,z)=>{const y1=y*cx+z*sx,z1=-y*sx+z*cx;return [x*cz-y1*sz,x*sz+y1*cz,z1]};
  for(let i=0;i<n;i++){const p=rot(D.q[i*3]/300-H.o[0],D.q[i*3+1]/300-H.o[1],D.q[i*3+2]/300-H.o[2]);pos[i*3]=(p[0]-H.c0[0])*H.scale;pos[i*3+1]=(p[1]-H.c0[1])*H.scale;pos[i*3+2]=(p[2]-H.c0[2])*H.scale;
    const q=rot(D.nn[i*3]/127,D.nn[i*3+1]/127,D.nn[i*3+2]/127);nor[i*3]=q[0];nor[i*3+1]=q[1];nor[i*3+2]=q[2]}
  const tri=[];for(let t=0;t<G.nT;t++){const a=G.ix[t*3],b=G.ix[t*3+1],c=G.ix[t*3+2];if(G.side[a]!==1||G.side[b]!==1||G.side[c]!==1)continue;
    if(pos[a*3+1]<-.5||pos[b*3+1]<-.5||pos[c*3+1]<-.5)continue;if(D.q[a*3]===0&&D.q[a*3+1]===0&&D.q[a*3+2]===0)continue;tri.push(a,b,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('uv',new THREE.BufferAttribute(G.uv,2));g.setIndex(tri);
  const m=new THREE.Mesh(g,G.mat);m.castShadow=true;return m}

// ---------- Anzeige ----------
function clear(o){if(!o)return;scene.remove(o)}
function lab(){const box=$('labels');box.innerHTML='';const L=[];
  if(RW&&RW.visible)L.push([RW,'Rotwild-Stange (Scan, '+['Spieß','Sechser','Sechser','Achter','Zehner','Zehner','Zehner'][T.tier]+')']);
  if(R1&&R1.visible)L.push([R1,'Runde 1']);if(CUR)L.push([CUR,'Runde 2']);
  for(const [o,t] of L){const b=new THREE.Box3().setFromObject(o),p=V3((b.min.x+b.max.x)/2,b.max.y+4,(b.min.z+b.max.z)/2).project(cam);
    if(p.z>1)continue;const d=document.createElement('div');d.className='lab';d.textContent=t;d.style.left=((p.x+1)/2*innerWidth)+'px';d.style.top=((1-p.y)/2*innerHeight)+'px';box.appendChild(d)}}
function frame(){const b=new THREE.Box3();for(const o of [CUR,RW,R1])if(o&&o.visible)b.expandByObject(o);const c=b.getCenter(V3(0,0,0)),s=b.getSize(V3(0,0,0));
  ground.position.y=Math.min(-8,b.min.y-2);orb.c.copy(c);const r=Math.max(s.x*.62,s.y*.75,s.z*.6);orb.dist=r/Math.tan(cam.fov*Math.PI/360)*1.05+20;need()}
async function show(keepCam){
  clear(CUR);clear(RW);clear(R1);RW=null;R1=null;T=DSS.make(ST.tier,ST.seed);CUR=DSS.build(T,{farbe:ST.farbe,seiten:ST.seiten,ansatz:ST.ansatz});scene.add(CUR);
  if(ST.rw){try{await loadGew();const H=DSS.variante(T.tier,T.v[0]);RW=new THREE.Group();const m=rotwildStange(H);RW.add(m);
      // wie die rechte Damhirsch-Stange stellen, nach rechts versetzt
      const w=CUR.userData.stangen[0].g;RW.position.copy(w.position);RW.rotation.copy(w.rotation);RW.position.x+=(T.tier>1?70:40);RW.scale.setScalar(T.k[0]);scene.add(RW)}catch(e){console.warn('Rotwild:',e.message);RW=null}}
  if(ST.r1&&typeof DTRO!=='undefined'){try{const T1=DTRO.make(T.tier,ST.seed);R1=DTRO.build(T1,'kopf');R1.position.x=-(T.tier>1?80:45);
      if(ST.seiten!=='beide'){R1.children[0]&&R1.children[0].children.forEach((c,i)=>{c.visible=ST.seiten==='rechts'?i===0:i===1})}scene.add(R1)}catch(e){console.warn('Runde 1:',e.message);R1=null}}
  info();if(!keepCam)frame();need()}
function info(){const m=T.m,ø=a=>(a[0]+a[1])/2;let h=`<h2>${T.name}</h2><div class="w">Stück ${(T.seed>>>0).toString(16)} · Stangen ${T.v[0]+1}/${T.v[1]+1} aus ${DSS.data.byT[T.tier].length} · Farbe ${ST.farbe+1}: ${DSS.FARBEN[ST.farbe].n}</div>`;
  h+=`<table><tr><td>Enden</td><td><b>${T.ends}</b>${T.endsLR?` (L ${T.endsLR[1]} · R ${T.endsLR[0]})`:''}</td></tr>`;
  h+=`<tr><td>Stangenlänge L / R</td><td>${fmt(m.L[1])} / ${fmt(m.L[0])} cm</td></tr>`;
  if(T.tier>0)h+=`<tr><td>Augspross Ø</td><td>${fmt(ø(m.aug))} cm</td></tr><tr><td>Mittelspross Ø</td><td>${fmt(ø(m.mit))} cm</td></tr><tr><td>Schaufellänge Ø</td><td>${fmt(ø(m.Lp))} cm</td></tr><tr><td>Schaufelbreite Ø</td><td>${fmt(ø(m.Bp))} cm</td></tr>`;
  h+=`<tr><td>Rosenumfang L / R</td><td>${fmt(m.roseC[1])} / ${fmt(m.roseC[0])} cm</td></tr><tr><td>Stangenumfang u / o</td><td>${fmt(m.uU)} / ${fmt(m.oU)} cm</td></tr><tr><td>Gewicht</td><td>${fmt(m.kg,2)} kg</td></tr></table>`;
  h+='<div class="box">';if(T.pts==null)h+=`<div>CIC: –</div><div class="w">${T.keine||'keine Wertung'}</div>`;
  else{const c=T.medalCol;h+=`<div style="display:flex;align-items:center;gap:10px"><div><div class="w" style="margin:0">CIC-Punkte</div><div class="big">${fmt(T.pts,2)}</div></div><span class="medal" style="background:${c}">${T.medalIcon} ${T.medalName}</span></div>`;
    h+=`<button id="rowsB" style="margin-top:6px;min-height:32px;padding:3px 9px;font-size:14px">Wertung im Einzelnen</button><table id="rows">${T.rows.map(r=>`<tr><td>${r[0]}<div class="f" style="opacity:.6">${r[1]}</div></td><td class="f">${r[2]}</td><td>${fmt(r[3],2)}</td></tr>`).join('')}</table>`}
  h+='</div><div class="box"><div class="w" style="margin:0">Ansatz (Rosenboden → Schädel), cm</div><div class="mono">'+T.ansatz.map(a=>`${a.seite}: pos ${a.pos.map(x=>fmt(x,1)).join(' ')}<br>&nbsp;dir ${a.dir.map(x=>fmt(x,2)).join(' ')}`).join('<br>')+'</div></div>';
  $('info').innerHTML=h;const rb=$('rowsB');if(rb)rb.onclick=()=>{const t=$('rows');t.style.display=t.style.display==='table'?'none':'table'}}
function list(){$('list').innerHTML='';DSS.TIERS.forEach((n,i)=>{const b=document.createElement('button');b.className='st'+(i===ST.tier?' on':'');
  b.innerHTML=`<b>${n}</b><i>${i+1}</i>`;b.onclick=()=>{ST.tier=i;ST.seed=(0x5eed00+i*977)>>>0;list();show()};$('list').appendChild(b)})}
function grp(ids,cur){ids.forEach(id=>$(id).classList.toggle('on',id===cur))}
$('sB').onclick=()=>{ST.seiten='beide';grp(['sB','sL','sR'],'sB');DSS.setSeiten(CUR,'beide');show(true)};
$('sL').onclick=()=>{ST.seiten='links';grp(['sB','sL','sR'],'sL');DSS.setSeiten(CUR,'links');show(true)};
$('sR').onclick=()=>{ST.seiten='rechts';grp(['sB','sL','sR'],'sR');DSS.setSeiten(CUR,'rechts');show(true)};
$('ans').onclick=()=>{ST.ansatz=!ST.ansatz;$('ans').classList.toggle('on',ST.ansatz);DSS.setAnsatz(CUR,ST.ansatz);need()};
[0,1,2].forEach(f=>{$('f'+f).textContent='Farbe '+(f+1);$('f'+f).title=DSS.FARBEN[f].n;$('f'+f).onclick=()=>{ST.farbe=f;grp(['f0','f1','f2'],'f'+f);DSS.setFarbe(CUR,f);info();need()}});
$('roll').onclick=()=>{ST.seed=Math.floor(Math.random()*4294967295)>>>0;show(true)};
$('rw').onclick=()=>{ST.rw=!ST.rw;$('rw').classList.toggle('on',ST.rw);show()};
$('r1').onclick=()=>{ST.r1=!ST.r1;$('r1').classList.toggle('on',ST.r1);show()};

// ---------- Bedienung: ein Finger drehen, zwei Finger zoomen ----------
const pts=new Map();let pinch0=0,dist0=0;
const el=renderer.domElement;
el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===2){const [a,b]=[...pts.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y);dist0=orb.dist}});
el.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;
  if(pts.size===1){orb.yaw-=(e.clientX-p.x)*.008;orb.pitch=Math.max(-.6,Math.min(1.35,orb.pitch+(e.clientY-p.y)*.006));need()}
  p.x=e.clientX;p.y=e.clientY;
  if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch0>0){orb.dist=Math.max(20,Math.min(900,dist0*pinch0/d));need()}}});
const up=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch0=0};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
el.addEventListener('wheel',e=>{e.preventDefault();orb.dist=Math.max(20,Math.min(900,orb.dist*Math.exp(e.deltaY*.0012)));need()},{passive:false});
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();need()});
function updCam(){const cp=Math.cos(orb.pitch);cam.position.set(orb.c.x+Math.sin(orb.yaw)*cp*orb.dist,orb.c.y+Math.sin(orb.pitch)*orb.dist,orb.c.z+Math.cos(orb.yaw)*cp*orb.dist);cam.lookAt(orb.c);
  // Bildmitte zwischen den Feldern: Ziel etwas nach links schieben (rechts ist das Info-Feld breiter)
  cam.setViewOffset(innerWidth,innerHeight,(262-200)/2*.9,0,innerWidth,innerHeight)}
function loop(){requestAnimationFrame(loop);if(!dirty)return;dirty=false;updCam();renderer.render(scene,cam);lab()}

window.SF={get T(){return T},orb,need,show,frame,sel:i=>{ST.tier=i;ST.seed=(0x5eed00+i*977)>>>0;list();return show()},
  view:(yaw,pitch,dist,cy)=>{orb.yaw=yaw;orb.pitch=pitch;if(dist)orb.dist=dist;if(cy!=null)orb.c.y=cy;need()},
  look:(x,y,z,d)=>{orb.c.set(x,y,z);orb.dist=d;need()},ST,get CUR(){return CUR},rendered:()=>!dirty};
DSS.load('test-damwild/daten/damhirsch_schaufeln.bin').then(()=>{$('load').style.display='none';if(!DSS.data.byT[ST.tier].length)ST.tier=DSS.data.byT.findIndex(l=>l.length);list();return show()}).then(()=>{window.READY=true;loop()})
 .catch(e=>{$('load').textContent='Fehler beim Laden: '+e.message;console.error(e)});
})();
