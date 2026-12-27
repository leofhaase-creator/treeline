'use strict';
// Ansichtsseite für die Gebäude-Modelle (test/gebaeude/)
const ANSICHT=(()=>{const $=i=>document.getElementById(i),Q=new URLSearchParams(location.search),kl=(x,a,b)=>Math.max(a,Math.min(b,x));
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:Q.has('foto')});R.setPixelRatio(Math.min(devicePixelRatio||1,Q.has('foto')?1:2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;document.body.prepend(R.domElement);
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.06,400),hemi=new THREE.HemisphereLight(0xdfe6ee,0x6a6248,.92),sonne=new THREE.DirectionalLight(0xffe2b8,1.05);sc.add(hemi,sonne,sonne.target);sc.fog=new THREE.Fog(0xb9c6cc,45,190);
sonne.castShadow=true;sonne.shadow.mapSize.set(2048,2048);sonne.shadow.bias=-.0006;sonne.shadow.normalBias=.025;
// Wiese, Himmel, ein paar Fichten am Rand (nur Kulisse)
const zuf=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(77);
const wt=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#6d7848';x.fillRect(0,0,256,256);for(let i=0;i<9000;i++){const g=zuf();x.fillStyle=`rgba(${55+g*85|0},${70+g*70|0},${32+g*40|0},.35)`;x.fillRect(zuf()*256,zuf()*256,1+zuf()*2,2+zuf()*4)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(90,90);t.anisotropy=8;return t})();
const wiese=new THREE.Mesh(new THREE.PlaneGeometry(420,420),new THREE.MeshLambertMaterial({map:wt}));wiese.rotation.x=-Math.PI/2;wiese.position.y=-.015;wiese.receiveShadow=true;sc.add(wiese);
const himmel=new THREE.Mesh(new THREE.SphereGeometry(300,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()}},vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,pow(clamp(h*1.6,0.,1.),.6)),1.);}'}));sc.add(himmel);
{const g=[];for(let k=0;k<4;k++){const c=new THREE.ConeGeometry(1.75-k*.38,3-k*.2,9);c.translate(0,2.4+k*1.75,0);g.push(c)}for(const c of g){const m=new THREE.InstancedMesh(c,new THREE.MeshLambertMaterial({color:0x45583a}),110),z2=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(5),M=new THREE.Matrix4();for(let i=0;i<110;i++){const a=z2()*6.283,r=30+z2()*42,s=.8+z2()*.9;M.makeScale(s,s*1.15,s);M.setPosition(Math.cos(a)*r,0,Math.sin(a)*r);m.setMatrixAt(i,M)}m.frustumCulled=false;sc.add(m)}}
let G=null,A=null,name='',abend=0,rein=false,ferne=false,dreh={a:.6,h:.28,d:16,z:new THREE.Vector3(0,1.8,0)},geh={x:0,y:0,z:0,a:0,n:0},neu=true,lauf=0;
const SONNE=new THREE.Vector3(.42,.55,.72);
function licht(){const f=abend;hemi.intensity=.92*(1-f)+.30*f;hemi.color.set(f?0x9fb2dd:0xdfe6ee);hemi.groundColor.set(f?0x2a2c34:0x6a6248);sonne.intensity=1.05*(1-f)+.10*f;sonne.color.set(f?0x9db4ff:0xffe2b8);himmel.material.uniforms.a.value.set(f?0x10182c:0x7fa6cb);himmel.material.uniforms.b.value.set(f?0x39405a:0xd9dfdd);sc.fog.color.set(f?0x232a3c:0xc3cdce);
  R.toneMapping=THREE.NoToneMapping;for(const k of gruppen)k.userData.gebaeude.licht(f?1:0);$('kTag').textContent=f?'Tag':'Abend';R.shadowMap.needsUpdate=true;neu=true}
let gruppen=[];
const knopf=(t,f,id)=>{const b=document.createElement('button');b.className='g';b.textContent=t;b.dataset.n=id;b.onclick=f;$('oben').append(b);return b};
const PAL=GEBAEUDE.materialListe;
async function zeige(n){name=n;$('lade').style.display='block';$('lade').textContent='Lädt …';document.querySelectorAll('#oben button').forEach(b=>b.classList.toggle('an',b.dataset.n===n));
  try{const L=n==='material'?PAL:[n];await GEBAEUDE.laden(L);if(name!==n)return;for(const g of gruppen)g.userData.gebaeude.weg();gruppen=[];
    L.forEach((k,i)=>{const g=ferne&&n!=='material'?GEBAEUDE[k].fern({schatten:true}):GEBAEUDE[k].bauen({schatten:true,tore:n==='huette'?{haustuer:1}:{}});if(n==='material')g.position.set((i%4-1.5)*2.1,0,i<4?-1.1:1.3);sc.add(g);gruppen.push(g)});
    G=gruppen[0];A=G.userData.gebaeude;const E=GEBAEUDE[L[0]],bx=E.daten.box,m=n==='material'?{breite:9,tiefe:5,hoehe:1.5}:E.masse;dreh.z.set(n==='material'?0:(bx[0][0]+bx[1][0])/2,m.hoehe*.38,n==='material'?0:(bx[0][2]+bx[1][2])/2);dreh.d=Math.max(m.breite,m.tiefe,4)*1.15;
    const r=Math.hypot(m.breite,m.tiefe)/2+2.5;Object.assign(sonne.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:1,far:90});sonne.shadow.camera.updateProjectionMatrix();sonne.target.position.copy(dreh.z);sonne.position.copy(dreh.z).addScaledVector(SONNE,40);
    let t=0,c=0,v=0;for(const g of gruppen)g.traverse(o=>{if(o.isMesh&&o.visible){c++;t+=o.geometry.index.count/3}});$('info').innerHTML=n==='material'?'Paletten voll und teilweise leer, einzelne Pakete':`${E.titel} · ${m.breite.toFixed(1)} × ${m.tiefe.toFixed(1)} m, ${m.hoehe.toFixed(1)} m hoch<br>${Math.round(t).toLocaleString('de')} Dreiecke · ${c} Zeichenaufrufe`;
    $('bau').style.display=n==='eigenes'&&!ferne?'block':'none';$('kTor').style.display=A.tore.length?'block':'none';$('kFern').style.display=n==='material'?'none':'block';$('kRein').style.display=n==='material'||ferne?'none':'block';if(n==='eigenes'&&!ferne)fort();if(rein)gehen(false);licht();$('lade').style.display='none'}
  catch(e){$('lade').textContent='Fehler beim Laden: '+e.message;console.error(e)}}
const fort=()=>{A.fortschritt(+$('b0').value/100,+$('b1').value/100,+$('b2').value/100);R.shadowMap.needsUpdate=true;neu=true};for(const i of ['b0','b1','b2'])$(i).oninput=()=>name==='eigenes'&&A&&fort();
const START={huette:[-3.5,8.6,2.7],schuppen:[0,3.6,Math.PI],schlachthaus:[2.6,9,Math.PI],eigenes:[-.6,6.5,Math.PI],handel:[0,12.5,Math.PI]};
function gehen(an){rein=an;$('kRein').textContent=an?'Von außen':'Hineingehen';$('info').style.display=an?'none':'block';$('bau').style.display=name==='eigenes'&&!ferne&&!an?'block':'none';if(an){const s=A.daten.start||START[name]||[0,8,Math.PI];Object.assign(geh,{x:s[0],z:s[1],y:0,a:s[2],n:0})}cam.fov=an?66:50;cam.updateProjectionMatrix();neu=true}
$('kRein').onclick=()=>gehen(!rein);$('kTag').onclick=()=>{abend=abend?0:1;licht()};$('kFern').onclick=()=>{ferne=!ferne;$('kFern').classList.toggle('an',ferne);zeige(name)};
const ziel={};function tor(n,f){ziel[n]=f}$('kTor').onclick=()=>{const f=A.tore.some(n=>(n in ziel?ziel[n]:A.torStand(n))<.5)?1:0;for(const n of A.tore)tor(n,f)};
for(const n of GEBAEUDE.liste)knopf(GEBAEUDE[n].titel,()=>{for(const k in ziel)delete ziel[k];zeige(n)},n);knopf('Material',()=>zeige('material'),'material');
// ---- Bedienung
const F=new Map();let zwei=0,stock=null;const cv=R.domElement;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);const p={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),lauf:rein&&e.pointerType!=='mouse'&&e.clientX<innerWidth*.45};F.set(e.pointerId,p);if(p.lauf){stock=p;const k=$('knauf');k.style.display='block';k.style.left=p.x0+'px';k.style.top=p.y0+'px';k.firstChild.style.transform=''}zwei=0});
cv.addEventListener('pointermove',e=>{const p=F.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;neu=true;
  if(rein){if(p.lauf){const x=kl(p.x-p.x0,-50,50),y=kl(p.y-p.y0,-50,50);$('knauf').firstChild.style.transform=`translate(${x}px,${y}px)`}else{geh.a-=dx*.0052;geh.n=kl(geh.n-dy*.0045,-1.35,1.35)}return}
  if(F.size===2){const [a,b]=[...F.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(zwei)dreh.d=kl(dreh.d*zwei/d,2,60);zwei=d;return}
  dreh.a-=dx*.006;dreh.h=kl(dreh.h+dy*.005,.03,1.5)});
const los=e=>{const p=F.get(e.pointerId);F.delete(e.pointerId);zwei=0;if(p&&p===stock){stock=null;$('knauf').style.display='none'}
  if(p&&rein&&Math.hypot(p.x-p.x0,p.y-p.y0)<8&&performance.now()-p.t<350)antippen()};
cv.addEventListener('pointerup',los);cv.addEventListener('pointercancel',los);cv.addEventListener('wheel',e=>{e.preventDefault();dreh.d=kl(dreh.d*Math.exp(e.deltaY*.001),2,60);neu=true},{passive:false});
function antippen(){let b=null,bd=2.6;for(const n of A.tore){const h=A.daten.hindernisse.find(q=>q.tuer&&q.tuer.split(',').includes(n));if(!h)continue;const d=Math.hypot((h.x0+h.x1)/2-geh.x,(h.z0+h.z1)/2-geh.z);if(d<bd){bd=d;b=h}}if(b)for(const n of b.tuer.split(','))tor(n,(n in ziel?ziel[n]:A.torStand(n))<.5?1:0)}
const T={};addEventListener('keydown',e=>{T[e.code]=1;if(e.code==='KeyE'&&rein)antippen()});addEventListener('keyup',e=>{T[e.code]=0});addEventListener('blur',()=>{for(const k in T)T[k]=0});addEventListener('contextmenu',e=>e.preventDefault());
// Schritt im Gebäude: Hindernisse, Boden, Türen gehen von selbst auf
function schritt(vx,vz,dt){const p={x:geh.x+vx*dt,z:geh.z+vz*dt};GEBAEUDE.schieben(A,p,.24,geh.y);geh.x=kl(p.x,-34,34);geh.z=kl(p.z,-34,34);const b=GEBAEUDE.bodenHoehe(A,geh.x,geh.z,geh.y),y=b===null?0:b;geh.y+=(y-geh.y)*Math.min(1,dt*12);
  for(const h of A.daten.hindernisse)if(h.tuer&&!h.offen&&Math.hypot(kl(geh.x,h.x0,h.x1)-geh.x,kl(geh.z,h.z0,h.z1)-geh.z)<.9)for(const n of h.tuer.split(','))if(!(n in ziel)&&A.torStand(n)<.5)tor(n,1)}
let alt=performance.now();
function bild(){const w=innerWidth,h=innerHeight,s=R.getSize(new THREE.Vector2());if(s.x!==w||s.y!==h){R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();neu=true}
  if(rein){cam.position.set(geh.x,geh.y+1.65,geh.z);cam.rotation.set(geh.n,geh.a,0,'YXZ')}else if(!ANSICHT.frei){cam.position.set(dreh.z.x+Math.sin(dreh.a)*Math.cos(dreh.h)*dreh.d,Math.max(.4,dreh.z.y+Math.sin(dreh.h)*dreh.d),dreh.z.z+Math.cos(dreh.a)*Math.cos(dreh.h)*dreh.d);cam.lookAt(dreh.z)}
  himmel.position.copy(cam.position);R.render(sc,cam);neu=false}
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-alt)/1000);alt=t;if(!A||ANSICHT.halt)return;
  for(const n in ziel){const a=A.torStand(n),d=ziel[n]-a;if(Math.abs(d)<.002){A.tor(n,ziel[n]);continue}A.tor(n,a+Math.sign(d)*Math.min(Math.abs(d),dt*.9));neu=true;R.shadowMap.needsUpdate=true}
  if(rein){let x=(T.KeyD||T.ArrowRight?1:0)-(T.KeyA||T.ArrowLeft?1:0),z=(T.KeyS||T.ArrowDown?1:0)-(T.KeyW||T.ArrowUp?1:0);if(stock){x=kl((stock.x-stock.x0)/50,-1,1);z=kl((stock.y-stock.y0)/50,-1,1)}const l=Math.hypot(x,z);if(l>.08){const v=2.3/Math.max(1,l),c=Math.cos(geh.a),s=Math.sin(geh.a);schritt((x*c+z*s)*v,(z*c-x*s)*v,dt);neu=true}else schritt(0,0,dt),neu=neu||Math.abs(geh.y-(GEBAEUDE.bodenHoehe(A,geh.x,geh.z,geh.y)||0))>.003}
  if(neu)bild()}
addEventListener('resize',()=>{neu=true});requestAnimationFrame(loop);
const n0=Q.get('g');setTimeout(()=>zeige(n0&&(GEBAEUDE[n0]||n0==='material')?n0:'huette'));
return {zeige,gehen,geh,dreh,cam,bild,schritt,tor,ziel,licht,R,sc,sonne,get A(){return A},get name(){return name},set abend(v){abend=v;licht()},set ferne(v){ferne=v},frei:false,halt:false,
  foto(p,z,fov){this.frei=true;cam.fov=fov||50;cam.updateProjectionMatrix();rein=false;cam.rotation.order='XYZ';cam.position.set(...p);cam.lookAt(...z);bild()}}})();
