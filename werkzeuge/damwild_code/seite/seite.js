'use strict';
// Treeline – Prüfseite Damhirsch-Schaufeln (Claude-Code-Fassung, Test-Kanal test-damwild-code/).
// Jede Stufe einzeln: drehen (ein Finger), zoomen (zwei Finger), Seiten, Ansatz, Farbe, Würfeln, Vergleich Rotwild / Runde 1.
(()=>{
const $=id=>document.getElementById(id),V3=(x,y,z)=>new THREE.Vector3(x,y,z),BASIS='test-damwild-code/daten/';
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x8fa2ad);
const cam=new THREE.PerspectiveCamera(30,innerWidth/innerHeight,.5,2000);
scene.add(new THREE.HemisphereLight(0xfff1dc,0x3a3020,.75));
const sun=new THREE.DirectionalLight(0xfff0d8,1.1);sun.position.set(60,110,80);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-90,right:90,top:90,bottom:-90,near:10,far:400});scene.add(sun);
const fill=new THREE.DirectionalLight(0xc8d8ff,.35);fill.position.set(-80,40,-60);scene.add(fill);
const ground=new THREE.Mesh(new THREE.CircleGeometry(400,64),new THREE.MeshStandardMaterial({color:0x5b5546,roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const ANZ=-30*Math.PI/180;   // Scan-Raum → aufrecht (Stange nach oben, Sprossen nach vorn)

// ---------- Zustand ----------
const ST={tier:3,seite:'beide',ans:true,farbe:0,rot:false,alt:false,seed:12345};
const orb={yaw:-.55,pitch:.12,dist:170,c:V3(0,35,0)};let dirty=true;const need=()=>{dirty=true};
const root=new THREE.Group();scene.add(root);let CUR=null,busy=0;

// ---------- Stück würfeln: Fassung je Seite, Größe, Maße → DTRO (CIC, Medaille) ----------
function wuerfeln(tier,seed){const R=TRO.rng(seed),S=DSK.meta.stufen[tier],nv=S.var.length;
  const j=[Math.floor(R()*nv),Math.floor(R()*nv)],q=[1+(R()-.5)*.07,1+(R()-.5)*.07];
  const T=DTRO.make(tier,seed);const m=T.m;   // DTRO würfelt Gewicht, Farbe usw.; Maße aus dem Modell
  const M=[0,1].map(s=>S.var[j[s]].mess),sc=(a,s)=>a*q[s];
  // Index 0 = rechte Stange (wie DTRO)
  m.L=[0,1].map(s=>sc(M[s].L,s));m.aug=[0,1].map(s=>sc(M[s].aug,s));m.mit=[0,1].map(s=>sc(M[s].mit,s));m.Lp=[0,1].map(s=>sc(M[s].Lp,s));m.Bp=[0,1].map(s=>sc(M[s].Bp,s));
  m.roseC=[0,1].map(s=>sc(M[s].rose,s));m.thumb=[0,1].map(s=>sc(M[s].thumb,s));m.E=[M[0].E,M[1].E];m.noMit=[false,false];
  m.uU=(M[0].uU*q[0]+M[1].uU*q[1])/2;m.oU=(M[0].oU*q[0]+M[1].oU*q[1])/2;
  const kg=DTRO.RANGE[tier].kg;m.kg=Math.max(kg[0]*.9,Math.min(kg[1]*1.1,m.kg*Math.pow((q[0]+q[1])/2,3)));
  const c=DTRO.cic(m),pts=c.pts==null?null:Math.round(c.pts*100)/100,medal=DTRO.medalOf(pts),MD=TRO.MEDAL[medal];
  return {tier,seed,j,q,m,T,c,pts,medal,MD,name:S.n,ends:c.ends,endsLR:[DTRO.endsOf(m,0),DTRO.endsOf(m,1)],
    bh:[4.2,4.6,5.0,5.2,5.4,5.6,5.8][tier],sp:(R()-.5)*.08}}

// ---------- Aufbau der Szene ----------
const labels=[];
function leeren(){while(root.children.length)root.remove(root.children[0]);labels.length=0;$('labels').innerHTML=''}
function label(txt,pos){const d=document.createElement('div');d.className='lab';d.textContent=txt;$('labels').appendChild(d);labels.push({d,pos})}
async function zeigen(){const my=++busy;$('hint').textContent='wird geladen…';$('hint').style.display='block';
  let F;try{F=await DSK.stufe(ST.tier)}catch(e){$('hint').textContent='Laden fehlgeschlagen: '+e.message;return}
  if(my!==busy)return;const P=wuerfeln(ST.tier,ST.seed);CUR=P;leeren();
  const paar=new THREE.Group();paar.rotation.x=ANZ;root.add(paar);
  const seiten=ST.seite==='beide'?[0,1]:ST.seite==='rechts'?[0]:[1];
  for(const s of seiten){const st=DSK.stange(F[P.j[s]],s===1,P.q[s],ST.farbe);const x=ST.seite==='beide'?(s?1:-1)*P.bh:0;st.position.set(x,0,0);
    st.rotation.y=(s?-1:1)*P.sp;st.userData.ans.visible=ST.ans;paar.add(st);P.st=P.st||[];P.st[s]=st}
  // Vergleich: Rotwild-Quellstange (gleiche Größe) bzw. Runde 1 daneben
  const bb=new THREE.Box3().setFromObject(paar),w=bb.max.x-bb.min.x;let x0=bb.max.x+8;
  if(ST.rot){const r=await rotwild(P);if(my!==busy)return;if(r){const g=new THREE.Group();g.rotation.x=ANZ;g.add(r);root.add(g);const b2=new THREE.Box3().setFromObject(g);g.position.x=x0-b2.min.x;x0=g.position.x+b2.max.x+8;
    label('Rotwild-Stange (Quelle)',()=>V3(g.position.x+(b2.min.x+b2.max.x)/2,b2.max.y+4,0))}}
  if(ST.alt){const a=DTRO.build(P.T,'kopf');a.traverse(o=>{if(o.isMesh)o.castShadow=true});const g=new THREE.Group();g.add(a);root.add(g);const b3=new THREE.Box3().setFromObject(g);
    g.position.x=x0-b3.min.x;g.position.y=-b3.min.y;label('Runde 1 (Code-Schaufel)',()=>V3(g.position.x+(b3.min.x+b3.max.x)/2,b3.max.y-b3.min.y+4,0))}
  // auf den Boden stellen und Ansicht einpassen
  root.position.y=0;const all=new THREE.Box3().setFromObject(root);root.position.y=-all.min.y+1;const B=new THREE.Box3().setFromObject(root);
  const c=B.getCenter(V3(0,0,0)),sz=B.getSize(V3(0,0,0));orb.c.copy(c);orb.dist=Math.max(sz.x*1.15,sz.y*1.6,40)/Math.tan(cam.fov*Math.PI/360)/1.7;
  if(ST.rot||ST.alt)label('Damhirsch (neu)',()=>V3((bb.min.x+bb.max.x)/2,bb.max.y+root.position.y+4,0));
  info(P);$('hint').style.display='none';$('load').style.display='none';need()}
// Rotwild-Stange aus hirsch_stufen.bin (Sechser bzw. Spießer, rechte Seite), auf den Ansatzpunkt gesetzt
let ROT=null;
async function rotwild(P){if(!ROT)ROT=fetch('models/trophaeen/hirsch_stufen.bin').then(r=>r.arrayBuffer()).then(buf=>{const dv=new DataView(buf),nV=dv.getUint32(4,true),nT=dv.getUint32(8,true),nS=dv.getUint32(12,true);let o=16;
    const uu=new Uint16Array(buf,o,nV*2);o+=nV*4;const ix=new Uint16Array(buf.slice(o,o+nT*6));o+=nT*6;const side=new Uint8Array(buf.slice(o,o+nV));o+=nV;if(o%2)o++;
    const st=[];for(let k=0;k<nS;k++){st.push(new Int16Array(buf,o,nV*3));o+=nV*6;o+=nV*3;if(o%2)o++}
    const uv=new Float32Array(nV*2);for(let i=0;i<nV*2;i++)uv[i]=uu[i]/65535;return {nV,nT,ix,side,st,uv}}).catch(()=>null);
  const D=await ROT;if(!D)return null;const V=DSK.meta.stufen[P.tier].var[P.j[0]],k=V.plan.k*P.q[0],src=V.plan.quelle;
  const q=D.st[src],pos=new Float32Array(D.nV*3);const c0=V.plan_c0||null;
  // Ansatz der Quelle = Schnittpunkt der Rose (aus dem Bauplan gespeichert); sonst Rosenboden
  const o=V.quelle_c0||[0,0,0];
  for(let i=0;i<D.nV;i++)for(let a=0;a<3;a++)pos[i*3+a]=(q[i*3+a]/300-o[a])*k;
  const tri=[];for(let t=0;t<D.nT;t++){const a=D.ix[t*3],b=D.ix[t*3+1],c=D.ix[t*3+2];if(D.side[a]!==0)continue;if(!(q[a*3]||q[a*3+1]||q[a*3+2]))continue;
    if(V.quelle_cut){const n=V.quelle_cut.n,p=V.quelle_cut.p;let lo=0;for(const v of [a,b,c]){const h=(q[v*3]/300-p[0])*n[0]+(q[v*3+1]/300-p[1])*n[1]+(q[v*3+2]/300-p[2])*n[2];if(h>0.3)lo++}if(lo===3)continue}
    tri.push(a,b,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(D.uv,2));g.setIndex(tri);g.computeVertexNormals();
  // gleiches Material wie die Schaufeln (nur Scan-Textur): Gewicht 0, Schaufel-Raum leer
  const pn=new Float32Array(D.nV*3);for(let i=0;i<D.nV;i++)pn[i*3+2]=1;g.setAttribute('pn',new THREE.BufferAttribute(pn,3));g.setAttribute('pp',new THREE.BufferAttribute(new Float32Array(D.nV*3),3));g.setAttribute('we',new THREE.BufferAttribute(new Float32Array(D.nV*2),2));
  const m=new THREE.Mesh(g,DSK.mat(ST.farbe));m.castShadow=true;return m}

// ---------- Info rechts ----------
const r1=x=>(Math.round(x*10)/10).toLocaleString('de-DE');
function info(P){const m=P.m,ø=a=>(a[0]+a[1])/2;let h=`<h2>${P.name}</h2><div class="w">${P.tier===0?'Spieße':'Enden je Stange: links '+P.endsLR[1]+' · rechts '+P.endsLR[0]}</div>`;
  h+=`<table><tr><td>Enden gesamt</td><td><b>${P.tier===0?2:P.ends}</b></td></tr><tr><td>Stangenlänge</td><td>${r1(m.L[1])} / ${r1(m.L[0])} cm</td></tr>`;
  if(P.tier>0)h+=`<tr><td>Augspross</td><td>${r1(m.aug[1])} / ${r1(m.aug[0])} cm</td></tr><tr><td>Mittelspross</td><td>${r1(m.mit[1])} / ${r1(m.mit[0])} cm</td></tr>
    <tr><td>Schaufellänge</td><td>${r1(m.Lp[1])} / ${r1(m.Lp[0])} cm</td></tr><tr><td>Schaufelbreite</td><td>${r1(m.Bp[1])} / ${r1(m.Bp[0])} cm</td></tr>
    <tr><td>Schaufelenden</td><td>${m.E[1]} / ${m.E[0]}</td></tr>`;
  h+=`<tr><td>Rosenumfang</td><td>${r1(m.roseC[1])} / ${r1(m.roseC[0])} cm</td></tr><tr><td>Geweihgewicht</td><td>${r1(m.kg)} kg</td></tr></table><div class="k">Werte links / rechts</div>`;
  h+='<div class="box">';
  if(P.pts==null)h+=`<div>CIC: <b>keine Wertung</b></div><div class="k">${DTRO.KIND.tiers[P.tier].keine||'zu schwach für eine Wertung'}</div>`;
  else{h+=`<div style="display:flex;align-items:center;justify-content:space-between"><div><div class="k" style="margin:0">CIC-Punkte</div><div class="big">${r1(P.pts)}</div></div><span class="medal" style="background:${P.MD.c}">${P.MD.i} ${P.MD.n}</span></div>`;
    h+='<table style="margin-top:6px">'+P.c.rows.map(r=>`<tr><td>${r[0]}</td><td>${r1(r[3])}</td></tr>`).join('')+'</table>'}
  h+='</div><div class="k">Fassung '+(P.j[1]+1)+' / '+(P.j[0]+1)+' · Stück '+P.seed+'</div>';$('info').innerHTML=h}

// ---------- Liste links ----------
function liste(){const L=$('list');L.innerHTML='';DSK.meta.stufen.forEach((S,i)=>{const b=document.createElement('button');b.className='st'+(i===ST.tier?' on':'');
  const e=S.var.map(v=>v.mess.E);b.innerHTML=`<b>${S.n}</b><i>${i===0?'Spieß':i===1?'klein':(Math.min(...e)+'–'+Math.max(...e)+' E.')}</i>`;b.onclick=()=>{ST.tier=i;liste();zeigen()};L.appendChild(b)})}

// ---------- Knöpfe ----------
const grp=(ids,on)=>ids.forEach(id=>$(id).classList.toggle('on',id===on));
$('sB').onclick=()=>{ST.seite='beide';grp(['sB','sL','sR'],'sB');zeigen()};
$('sL').onclick=()=>{ST.seite='links';grp(['sB','sL','sR'],'sL');zeigen()};
$('sR').onclick=()=>{ST.seite='rechts';grp(['sB','sL','sR'],'sR');zeigen()};
$('ans').onclick=()=>{ST.ans=!ST.ans;$('ans').classList.toggle('on',ST.ans);root.traverse(o=>{if(o.name==='ansatz')o.visible=ST.ans});need()};
['f0','f1','f2'].forEach((id,i)=>$(id).onclick=()=>{ST.farbe=i;grp(['f0','f1','f2'],id);root.traverse(o=>{if(o.isMesh&&o.material&&o.material.customProgramCacheKey)o.material=DSK.mat(i)});need()});
$('roll').onclick=()=>{ST.seed=Math.floor(Math.random()*1e9);zeigen()};
$('rot').onclick=()=>{ST.rot=!ST.rot;$('rot').classList.toggle('on',ST.rot);if(ST.rot){orb.yaw=-.3;orb.pitch=.1}zeigen()};
$('alt').onclick=()=>{ST.alt=!ST.alt;$('alt').classList.toggle('on',ST.alt);if(ST.alt){orb.yaw=-.3;orb.pitch=.1}zeigen()};
$('vV').onclick=()=>{orb.yaw=0;orb.pitch=.08;need()};
$('vS').onclick=()=>{orb.yaw=-Math.PI/2;orb.pitch=.08;need()};

// ---------- Drehen / Zoomen (Touch + Maus) ----------
const ptr=new Map();let pinch0=0,dist0=0;const el=renderer.domElement;
el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});if(ptr.size===2){const [a,b]=[...ptr.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y);dist0=orb.dist}});
el.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;
  if(ptr.size===1){orb.yaw-=(e.clientX-p.x)*.008;orb.pitch=Math.max(-.35,Math.min(1.35,orb.pitch+(e.clientY-p.y)*.006));need()}
  p.x=e.clientX;p.y=e.clientY;if(ptr.size===2){const [a,b]=[...ptr.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch0>0){orb.dist=Math.max(12,Math.min(900,dist0*pinch0/d));need()}}});
const up=e=>{ptr.delete(e.pointerId);if(ptr.size<2)pinch0=0};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
el.addEventListener('wheel',e=>{e.preventDefault();orb.dist=Math.max(12,Math.min(900,orb.dist*Math.exp(e.deltaY*.0012)));need()},{passive:false});
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();need()});

function frame(){requestAnimationFrame(frame);if(!dirty)return;dirty=false;
  cam.position.set(orb.c.x+Math.sin(orb.yaw)*Math.cos(orb.pitch)*orb.dist,orb.c.y+Math.sin(orb.pitch)*orb.dist,orb.c.z+Math.cos(orb.yaw)*Math.cos(orb.pitch)*orb.dist);cam.lookAt(orb.c);
  renderer.render(scene,cam);
  for(const L of labels){const p=L.pos().clone();p.y+=0;p.add(V3(0,root.position.y*0,0)).project(cam);L.d.style.left=((p.x+1)/2*innerWidth)+'px';L.d.style.top=((1-p.y)/2*innerHeight)+'px'}}
// Prüfzugang für Tests
window.__dsk={ST,orb,zeigen,need,punkt:(s,p)=>{const st=CUR.st[s];st.updateMatrixWorld(true);const v=V3(p[0]*(s?-1:1),p[1],p[2]);return v.applyMatrix4(st.matrixWorld).toArray()},get cur(){return CUR},root,renderer,cam};
DSK.load(BASIS).then(()=>{liste();return zeigen()}).catch(e=>{$('load').textContent='Fehler: '+e.message;console.error(e)});
frame();
})();
