'use strict';
// ===================== Prüfseite Wild-Haltung (test/haltung/) – nicht Teil des Spiels =====================
const SEITE=(()=>{
const V=(x,y,z)=>new THREE.Vector3(x,y,z),GR=Math.PI/180,$q=s=>document.querySelector(s),kl=(x,a,b)=>Math.max(a,Math.min(b,x));
const ARTEN=[['rehbock','Rehbock'],['ricke','Ricke'],['kitz','Kitz'],['hirsch','Rothirsch'],['alttier','Alttier'],['kalb','Kalb'],['damhirsch','Damhirsch'],['damtier','Damtier'],['keiler','Keiler'],['bache','Bache'],['frischling','Frischling'],['fuchs','Fuchs']];
const S=new THREE.Scene(),K=new THREE.PerspectiveCamera(38,1,.05,120),Z={teil:'liegen',art:'hirsch',i:0,vorher:false,vier:false,zustand:'decke',grad:0,regler:Object.assign({},HALTUNG.REGLER0),reglerAn:false};
let tiere=[],haken=[],bauDa=null,neu=true,fertig=false;
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.autoClear=true;renderer.outputEncoding=THREE.LinearEncoding;
// ---------- Licht, Wiese ----------
const him=new THREE.HemisphereLight(0xffffff,0x6d6a55,.72),so=new THREE.DirectionalLight(0xfff1dc,.72);so.castShadow=true;so.shadow.mapSize.set(2048,2048);so.shadow.bias=-.0004;so.shadow.normalBias=.012;Object.assign(so.shadow.camera,{left:-3.4,right:3.4,top:3.4,bottom:-3.4,near:1,far:24});S.add(him,so,so.target);
const wiese=new THREE.Group();S.add(wiese);
function wieseBauen(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),r=HALTUNG.zufall('wiese');x.fillStyle='#66703a';x.fillRect(0,0,512,512);
  for(let i=0;i<30000;i++){const h=62+r()*34,l=17+r()*25,s=22+r()*24;x.strokeStyle=`hsla(${h},${s}%,${l}%,.34)`;x.lineWidth=.7+r()*1.3;const a=r()*512,b=r()*512,w=r()*6.3,n=5+r()*15;for(const [dx,dy] of [[0,0],[512,0],[0,512],[-512,0],[0,-512]]){x.beginPath();x.moveTo(a+dx,b+dy);x.lineTo(a+dx+Math.cos(w)*n,b+dy+Math.sin(w)*n);x.stroke()}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(16,16);t.anisotropy=8;const b=new THREE.Mesh(new THREE.PlaneGeometry(26,26),new THREE.MeshStandardMaterial({map:t,color:0xe2dcc6,roughness:1}));b.rotation.x=-Math.PI/2;b.receiveShadow=true;wiese.add(b);
  // kurze Halme, am Wild niedrig, damit man die Auflage sieht
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.004,0,0,.004,0,0,.006,1,.25],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3));
  const N=9000,m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}),N),o=new THREE.Object3D(),f=new THREE.Color();
  for(let i=0;i<N;i++){const d=Math.sqrt(r())*8,w=r()*6.283;o.position.set(Math.cos(w)*d,0,Math.sin(w)*d);o.rotation.set((r()-.5)*.8,r()*6.283,0);o.scale.set(1+r(),(.02+r()*.03)*(d>2.2?1.7:1),.05);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,f.setHSL(.19+r()*.06,.24+r()*.16,.24+r()*.17))}wiese.add(m)}
const boden=(x,z)=>x*Math.tan(Z.grad*GR);
// ---------- Schlachthaus: Gebäude-Modell nur laden; fehlt es, einfache Rohrbahn ----------
const BAHN={y:2.92,z:1.6,boden:.12},eisen=new THREE.MeshStandardMaterial({color:0x9aa0a2,roughness:.35,metalness:.55}),zusatz=new THREE.Group();S.add(zusatz);
const stange=(a,b,r)=>{const d=b.clone().sub(a),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),10),eisen);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());m.castShadow=true;return m};
let baut=null;const bauLaden=()=>baut||(baut=bauLaden1());
async function bauLaden1(){try{await GEBAEUDE.laden('schlachthaus');bauDa=GEBAEUDE.schlachthaus.bauen({schatten:false,licht:.55});S.add(bauDa)}catch(e){console.warn('Gebäude fehlt, einfache Rohrbahn',e.message);bauDa=new THREE.Group();const f=new THREE.Mesh(new THREE.PlaneGeometry(12,8),new THREE.MeshStandardMaterial({color:0xa89184,roughness:.6}));f.rotation.x=-Math.PI/2;f.position.set(4,.12,0);f.receiveShadow=true;bauDa.add(f,stange(V(1.6,2.92,1.6),V(7.6,2.92,1.6),.022));S.add(bauDa)}}
// Haken: normal die 4 Haken des Gebäudes (1,1 m Abstand, 2,45 m über dem Boden). Reicht das nicht (Rothirsch), direkt unter der Rohrbahn mit mehr Abstand.
function hakenPlan(art,vier){const m=HALTUNG.masse(art).haken,st=(GEBAEUDE.schlachthaus.stellen)||{},h0=st.haken1?[1,2,3,4].map(i=>{const p=st['haken'+i];return Array.isArray(p)?V(p[0],p[1],p[2]):V(p.x,p.y,p.z)}):[4.2,5.3,6.4,7.4].map(x=>V(x,2.57,1.6));
  const passt=h0[0].y-BAHN.boden>=m.hoehe&&m.abstand<=1.0;
  if(passt)return (vier?h0:[h0[3]]).map(p=>({x:p.x,y:p.y,z:p.z,ry:Math.PI}));
  const y=BAHN.y-.045,ry=Math.PI+35*GR;return (vier?[1.75,3.5,5.25,7.0]:[7.0]).map(x=>({x,y,z:BAHN.z,ry,eigen:1}))}   // 35° gedreht: Hinterläufe links und rechts an der Bahn vorbei
// ---------- Stücke ----------
const name=i=>Z.art+'-'+i;
function mach(art,nr){const z=HALTUNG.zufall('t'+nr),mr=Math.random;HT.sofort=true;if(art==='hirsch'||art==='damhirsch')HT.next={st:3+Math.floor(z()*3),seed:1+Math.floor(z()*9999),kg:.3+z()*.6,alt:0,aw:1};if(art==='rehbock')RSC.next={seed:1+Math.floor(z()*9999),jahre:4+Math.floor(z()*3),staerke:.5+z()*.4};
  let a;Math.random=z;try{a=makeGLBAnimal(art)}finally{Math.random=mr;HT.next=RSC.next=null;HT.sofort=false}   // gleiche Nummer = gleiches Stück
  a.g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false}});return a}
function weg(){for(const a of tiere){HALTUNG.aktiv.delete(a);if(a.haltung&&a.haltung.geraet)S.remove(a.haltung.geraet);S.remove(a.g)}tiere=[];while(zusatz.children.length)zusatz.remove(zusatz.children[0])}
function zeigen(){if(!fertig)return;weg();const lie=Z.teil==='liegen';wiese.visible=lie;if(bauDa)bauDa.visible=!lie;wiese.rotation.z=Z.grad*GR;S.background=new THREE.Color(lie?0xaebbc0:0x2a2b2a);licht();
  if(lie){const a=mach(Z.art,name(Z.i));S.add(a.g);tiere=[a];if(Z.vorher)VORHER.liegen(a,boden,.35);else HALTUNG.liegen(a,name(Z.i),boden,{lage:lageNr(),ry:.35,regler:Z.regler})}
  else{const P=hakenPlan(Z.art,Z.vier);haken=P;P.forEach((h,k)=>{const n=name(Z.i+k),a=mach(Z.art,n);S.add(a.g);tiere.push(a);
      if(Z.vorher){VORHER.haken(a);const b=VORHER.box(a.g),p=a.g.position;p.x+=h.x-(b.min.x+b.max.x)/2;p.z+=h.z-(b.min.z+b.max.z)/2;p.y+=h.y-.06-b.max.y}
      else{HALTUNG.haengen(a,n,h,{regler:Z.regler});HALTUNG.zustand(a,Z.zustand);if(h.eigen)zusatz.add(stange(V(h.x,h.y-.012,h.z),V(h.x,h.y+.05,h.z),.007))}})}
  text();neu=true}
const lageNr=()=>((Z.i%5)+5)%5;
function text(){const L=HALTUNG.LAGEN[lageNr()],lie=Z.teil==='liegen',m=HALTUNG.masse(Z.art);$q('#name b').textContent=Z.vorher?'Vorher (jetzt im Spiel)':lie?L.name:{decke:'Mit Decke',auf:'Aufgebrochen',ohne:'Aus der Decke geschlagen'}[Z.zustand];
  $q('#name span').textContent='Stück '+(Z.i+1)+(lie?' · Haltung '+(lageNr()+1)+' von 5':' · Haken ab '+m.haken.hoehe.toFixed(2).replace('.',',')+' m, Abstand '+m.haken.abstand.toFixed(2).replace('.',',')+' m')}
function licht(){const h=Z.teil==='haengen';him.intensity=h?.62:.72;so.intensity=h?.5:.72;const t=h?V(Z.vier?5.2:7.4,1.3,1.6):V(0,0,0);so.position.copy(t).add(h?V(-1.6,6,-4.5):V(3.5,7,4.5));so.target.position.copy(t);so.target.updateMatrixWorld()}
// ---------- Kamera: ein Finger/Maus dreht, zwei Finger/Rad zoomen und schieben ----------
const O={w:.5,h:.42,d:4,z:V(0,.2,0)};
function kamera(){const lie=Z.teil==='liegen',m=HALTUNG.masse(Z.art);if(lie){O.w=.35+Math.PI*.12;O.h=.44;O.z.set(0,m.liegen.hoch*.35,0);O.d=Math.max(m.liegen.lang,m.liegen.breit)*1.5+.3}
  else{const P=hakenPlan(Z.art,Z.vier),x=P.reduce((s,p)=>s+p.x,0)/P.length,y=P[0].y;O.z.set(x,y-(m.haken.unten-m.haken.oben)/2,1.6);O.w=Z.vier?Math.PI:Math.PI*1.17;O.h=.06;O.d=Z.vier?Math.max(5.6,2.2+(P[3].x-P[0].x)*.95):(m.haken.unten+m.haken.oben)*1.65+.35}neu=true}
function blick(){const c=Math.cos(O.h);K.position.set(O.z.x+Math.sin(O.w)*c*O.d,O.z.y+Math.sin(O.h)*O.d,O.z.z+Math.cos(O.w)*c*O.d);K.near=.05;
  if(Z.teil==='haengen'){// steht die Kamera außerhalb der Halle, wird die Wand davor weggeschnitten
    const p=K.position,r=O.z.clone().sub(p);let t0=0;for(const [a,lo,hi] of [['x',-1.65,9.65],['y',.2,4.4],['z',-3.65,3.65]])if(r[a]){const u=(p[a]<lo?lo-p[a]:p[a]>hi?hi-p[a]:0)/r[a];if(u>t0)t0=u}K.near=Math.max(.05,Math.min(t0+.02,.9)*O.d)}
  else if(K.position.y<boden(K.position.x)+.06)K.position.y=boden(K.position.x)+.06;
  K.aspect=innerWidth/innerHeight;const pl=Z.reglerAn?$q('#regler').offsetWidth+10:0;if(pl)K.setViewOffset(innerWidth,innerHeight,-pl/2,0,innerWidth,innerHeight);else K.clearViewOffset();K.updateProjectionMatrix();K.lookAt(O.z)}
const F=new Map();let ab=0,mi=null;const cv=$q('#game');
cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){ }F.set(e.pointerId,[e.clientX,e.clientY]);ab=0});
cv.addEventListener('pointermove',e=>{const f=F.get(e.pointerId);if(!f)return;const dx=e.clientX-f[0],dy=e.clientY-f[1];f[0]=e.clientX;f[1]=e.clientY;
  if(F.size===1&&!(e.buttons&2)){O.w-=dx*.0075;O.h=kl(O.h+dy*.006,Z.teil==='liegen'?-.02:-1.1,1.56)}
  else if(F.size===1)schieb(dx,dy);
  else{const [p,q]=[...F.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]),m=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(ab){O.d=kl(O.d*ab/d,.5,14);schieb(m[0]-mi[0],m[1]-mi[1])}ab=d;mi=m}neu=true});
const schieb=(dx,dy)=>{const s=O.d*.0011,r=V(1,0,0).applyQuaternion(K.quaternion),u=V(0,1,0).applyQuaternion(K.quaternion);O.z.addScaledVector(r,-dx*s).addScaledVector(u,dy*s)};
for(const n of ['pointerup','pointercancel'])cv.addEventListener(n,e=>{F.delete(e.pointerId);ab=0});
cv.addEventListener('wheel',e=>{e.preventDefault();O.d=kl(O.d*Math.exp(e.deltaY*.0012),.5,14);neu=true},{passive:false});cv.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());
// ---------- Knöpfe ----------
const knopf=(t,f,an)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;if(an)b.className='an';return b};
function umfallen(von){if(Z.vorher){Z.vorher=false}zeigen();const a=tiere[0],n=name(Z.i),h=boden;HALTUNG.aktiv.delete(a);HALTUNG.wach(a);S.remove(a.g);tiere=[mach(Z.art,n)];const b=tiere[0];S.add(b.g);
  const v=von==='flucht'?6:0,rw=.35;b.g.rotation.order='YXZ';b.g.rotation.y=rw;b.v=v;const weit=Math.min(2.4,v*.24);b.g.position.set(-Math.sin(rw)*weit*.6,0,-Math.cos(rw)*weit*.6);b.g.position.y=h(b.g.position.x,b.g.position.z);b.state=v?'flee':'walk';
  if(typeof glbPose==='function')try{glbPose(b,.4)}catch(e){}warte={b,n,von,v,t:.35};leiste();neu=true}
let warte=null;
function leiste(){document.querySelectorAll('[data-t]').forEach(b=>b.className=b.dataset.t===Z.teil?'an':'');const u=$q('#unten');u.textContent='';const lie=Z.teil==='liegen',um=f=>()=>{f();leiste();zeigen()};
  if(lie)u.append(knopf('Umfallen',()=>umfallen('stehen')),knopf('Aus der Flucht',()=>umfallen('flucht')));
  else{for(const [k,t] of [['decke','Mit Decke'],['auf','Aufgebrochen'],['ohne','Ohne Decke']])u.append(knopf(t,um(()=>{Z.zustand=k;Z.vorher=false}),Z.zustand===k&&!Z.vorher));
    u.append(knopf('4 Stücke',()=>{Z.vier=!Z.vier;kamera();leiste();zeigen()},Z.vier),knopf('Anstoßen',()=>{if(Z.vorher){Z.vorher=false;leiste();zeigen()}tiere.forEach((a,i)=>setTimeout(()=>tiere[i]===a&&HALTUNG.anstossen(a,1),i*90))}))}
  u.append(knopf('Vorher',um(()=>{Z.vorher=!Z.vorher}),Z.vorher),knopf('Regler',()=>{Z.reglerAn=!Z.reglerAn;leiste();neu=true},Z.reglerAn));
  $q('#regler').style.display=Z.reglerAn?'flex':'none';$q('#hang').style.display=lie?'flex':'none'}
{const r=$q('#regler');for(const [k,t] of [['hals','Hals'],['haupt','Haupt'],['vorn','Vorderläufe'],['hinten','Hinterläufe'],['ruecken','Rücken']]){const l=document.createElement('label');l.innerHTML='<span>'+t+'</span><input type="range" min="-40" max="40" step="1" value="0"><output>0°</output>';const i=l.querySelector('input');i.dataset.k=k;i.oninput=()=>{Z.regler[k]=+i.value;l.querySelector('output').textContent=i.value+'°';Z.vorher=false;planen()};r.append(l)}
  const d=document.createElement('div');const kop=knopf('Werte kopieren',async()=>{const t=JSON.stringify({teil:Z.teil,art:Z.art,haltung:Z.teil==='liegen'?HALTUNG.LAGEN[lageNr()].id:Z.zustand,nummer:name(Z.i),hang:Z.grad,regler:Z.regler});let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){const x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;top:0;opacity:0';document.body.append(x);x.select();try{ok=document.execCommand('copy')}catch(_){ }x.remove()}kop.textContent=ok?'Kopiert':'Ging nicht';SEITE.kopiert=t;setTimeout(()=>kop.textContent='Werte kopieren',1500)});
  d.append(kop,knopf('Auf null',()=>{for(const i of r.querySelectorAll('input')){i.value=0;i.nextSibling.textContent='0°';Z.regler[i.dataset.k]=0}zeigen()}));r.append(d)}
let plan=0;function planen(){if(plan)return;plan=requestAnimationFrame(()=>{plan=0;leiste();zeigen()})}
for(const [k,t] of ARTEN){const o=document.createElement('option');o.value=k;o.textContent=t;$q('#art').append(o)}$q('#art').value=Z.art;
$q('#art').onchange=e=>{Z.art=e.target.value;kamera();zeigen()};$q('#vor').onclick=()=>{Z.i=Math.max(0,Z.i-1);zeigen()};$q('#nach').onclick=()=>{Z.i++;zeigen()};
$q('#grad').oninput=e=>{Z.grad=+e.target.value;$q('#hang output').textContent=Z.grad+'°';planen()};
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=async()=>{Z.teil=b.dataset.t;if(Z.teil==='haengen'&&!bauDa){$q('#lade').style.display='block';$q('#lade').textContent='Schlachthaus wird geladen …';await bauLaden();$q('#lade').style.display='none'}kamera();leiste();zeigen()});
// ---------- Schleife: gezeichnet wird nur, wenn sich etwas ändert ----------
let last=0;function lauf(t){requestAnimationFrame(lauf);const dt=Math.min(.05,(t-last)/1000||0);last=t;if(!fertig)return;
  if(warte&&(warte.t-=dt)<=0){const w=warte;warte=null;if(tiere[0]===w.b)HALTUNG.fallen(w.b,w.n,w.von,{boden,v:w.v,lage:lageNr(),regler:Z.regler})}
  if(HALTUNG.aktiv.size){neu=true;HALTUNG.tick(dt)}if(!neu)return;neu=false;SEITE.bilder++;blick();renderer.setClearColor(0x2a2b2a);renderer.clear();renderer.render(S,K)}
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);neu=true});
(async()=>{try{MP=MAPS.mittel;heightAt=()=>0;GLBA.useIn=()=>true;wieseBauen();await loadGLBAssets(null,{noPlants:1});HT.load();for(let i=0;i<300&&!(HT.ready&&RWS.ready&&RSC.ready&&DSS.ready);i++)await new Promise(r=>setTimeout(r,100));
    renderer.shadowMap.enabled=true;renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);renderer.setSize(innerWidth,innerHeight);fertig=true;$q('#lade').style.display='none';kamera();leiste();zeigen();requestAnimationFrame(lauf);SEITE.bereit=true}
  catch(e){console.error(e);$q('#lade').textContent='Laden hat nicht geklappt. Bitte die Seite neu laden.'}})();
return {Z,S,K,O,mach,zeigen,kamera,leiste,boden,hakenPlan,bauLaden,ARTEN,bilder:0,get tiere(){return tiere},neu(){neu=true}}})();
