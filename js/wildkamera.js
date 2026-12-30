'use strict';
// ===================== Wildkameras: aufhängen, Aufnahmen von echtem Wild, Bilder nur im Gerät =====================
// Ein globaler Name: WKAM. Kaufen im Waffenladen unter Extras (Anzahl in SH.wkam), höchstens 6 aufgehängt.
// Spielstand-Feld wkam: [{id,x,z,r,name}] (x,z = Stamm, r = Blickrichtung). Bilder und Hintergründe: IndexedDB 'treeline-wildkamera'.
// Ruckelfrei: der Blick der Kamera wird einmal als Hintergrund aufgenommen (beim Aufhängen, neu je Monat, wenn man in der Nähe ist);
// eine Aufnahme zeichnet danach nur das eine Stück Wild aus derselben Blickrichtung dazu.
const WKAM=(()=>{
const MAX=6,JE=20,BW=480,BH=360,FOV=52,WEIT=15,WINKEL=.52,HOCH=1.2,LAGE=7;
let L=[],B=[],H={},db=null,besitzer=null,nr=0;
const urls={};
// ---------- Speicher im Gerät ----------
const wer=()=>(window.TL_PRAEFIX||'')+'|'+((typeof SAVE!=='undefined'&&SAVE.code)||'')+'|'+(window.TL_REVIER?'revier':(typeof TLMODUS!=='undefined'&&TLMODUS&&TLMODUS.story?'story':'frei'));
const tx=(s,art,f)=>{if(!db)return;try{const t=db.transaction(s,art);f(t.objectStore(s))}catch(e){console.warn('Wildkamera-Speicher',e)}};
const offen=new Promise(ja=>{try{const q=indexedDB.open('treeline-wildkamera',1);q.onupgradeneeded=()=>{q.result.createObjectStore('b',{keyPath:'id'});q.result.createObjectStore('h',{keyPath:'id'})};q.onsuccess=()=>{db=q.result;ja()};q.onerror=()=>ja()}catch(e){ja()}});
function laden(){const w=wer();if(besitzer===w)return;besitzer=w;B=[];H={};for(const k in urls){URL.revokeObjectURL(urls[k]);delete urls[k]}
  offen.then(()=>{tx('b','readonly',s=>{s.getAll().onsuccess=e=>{if(besitzer!==w)return;B=e.target.result.filter(b=>b.w===w).sort((a,b)=>a.seq-b.seq);nr=B.reduce((m,b)=>Math.max(m,b.seq),0);fertigMeld()}});
    tx('h','readonly',s=>{s.getAll().onsuccess=e=>{if(besitzer!==w)return;for(const h of e.target.result)if(h.w===w)H[h.kam]=h}})})}
const fertigMeld=()=>{if(typeof HANDY!=='undefined'&&HANDY.neu)HANDY.neu()};
function loeschen(b){const i=B.indexOf(b);if(i>=0)B.splice(i,1);if(urls[b.id]){URL.revokeObjectURL(urls[b.id]);delete urls[b.id]}tx('b','readwrite',s=>s.delete(b.id))}
// ---------- Besitz ----------
const gekauft=()=>{try{shopLoad()}catch(e){}return Math.min(MAX,(typeof SH!=='undefined'&&SH&&SH.wkam)|0)};
const frei=()=>gekauft()-L.length;
// ---------- Modell ----------
let MAT=null;
function leinwand(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
function mats(){if(MAT)return MAT;let s=7;const z=()=>(s=(s*16807)%2147483647)/2147483647;
  const tarn=leinwand(256,256,g=>{g.fillStyle='#4a4636';g.fillRect(0,0,256,256);
    for(let i=0;i<90;i++){g.strokeStyle=['#2a2419','#5d5440','#342d20','#6c6450'][i%4];g.lineWidth=2+z()*7;const x=z()*256,y=z()*256;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+z()*14-7,y+20,x+z()*18-9,y+44,x+z()*20-10,y+50+z()*50);g.stroke()}
    for(let i=0;i<70;i++){g.fillStyle=['#4f5b2e','#6a6a34','#7a5a2c','#394224','#8a7a48'][i%5];g.save();g.translate(z()*256,z()*256);g.rotate(z()*6.3);const r=9+z()*14;g.beginPath();g.moveTo(-r,0);g.quadraticCurveTo(0,-r*.55,r,0);g.quadraticCurveTo(0,r*.55,-r,0);g.fill();g.strokeStyle='rgba(20,18,10,.5)';g.lineWidth=1;g.beginPath();g.moveTo(-r,0);g.lineTo(r,0);g.stroke();g.restore()}});
  const M=(o)=>new THREE.MeshLambertMaterial(o);
  return MAT={tarn:M({map:tarn}),schwarz:M({color:0x131414}),dunkel:M({color:0x1c1d1e}),led:M({color:0x3a2426,emissive:0x0d0405}),
    linse:new THREE.MeshPhongMaterial({color:0x0a0d12,specular:0x8899bb,shininess:90}),pir:new THREE.MeshPhongMaterial({color:0x9a9c94,specular:0x444444,shininess:30,transparent:true,opacity:.92})}}
// Gehäuse: 10 cm breit, 14 cm hoch, 6,5 cm tief; Vorderseite zeigt nach -z
function gehaeuse(){const M=mats(),G=new THREE.Group(),dazu=(geo,m,x,y,z,rx,ry)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);if(rx)o.rotation.x=rx;if(ry)o.rotation.y=ry;G.add(o);return o};
  const kontur=(w,h,r)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r*1.6);s.quadraticCurveTo(x+w,y+h,x+w-r*1.6,y+h);s.lineTo(x+r*1.6,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r*1.6);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
  const schale=(w,h,t,r,m,z)=>dazu(new THREE.ExtrudeGeometry(kontur(w,h,r),{depth:t,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:1,curveSegments:3}),m,0,0,z);
  const v=schale(.092,.132,.036,.014,M.tarn,-.03);const uv=v.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*7+.5,uv.getY(i)*7+.5);
  schale(.088,.128,.018,.012,M.schwarz,.012);                                            // Rückseite
  dazu(new THREE.BoxGeometry(.076,.042,.004),M.dunkel,0,.036,-.0355);                     // Infrarot-Feld
  const led=new THREE.CylinderGeometry(.0036,.0036,.003,7);for(let r=0;r<3;r++)for(let i=0;i<8;i++)dazu(led,M.led,-.031+i*.0088+(r%2)*.002,.049-r*.0125,-.0385,Math.PI/2);
  dazu(new THREE.CylinderGeometry(.019,.021,.01,16),M.dunkel,0,-.006,-.038,Math.PI/2);    // Linsenring
  dazu(new THREE.SphereGeometry(.0125,14,8,0,Math.PI*2,0,Math.PI/2),M.linse,0,-.006,-.042,-Math.PI/2);
  dazu(new THREE.SphereGeometry(.017,12,7,0,Math.PI*2,0,Math.PI/2),M.pir,0,-.043,-.033,-Math.PI/2).scale.set(1.25,.6,1);  // Bewegungsmelder
  for(const s of [-1,1])for(const y of [.028,-.032]){dazu(new THREE.BoxGeometry(.008,.026,.022),M.schwarz,s*.051,y,-.008);dazu(new THREE.BoxGeometry(.005,.012,.03),M.dunkel,s*.055,y,-.008)}  // Verschlüsse
  dazu(new THREE.TorusGeometry(.009,.0025,6,12,Math.PI),M.schwarz,0,-.07,.0,0,0).rotation.z=Math.PI;                                            // Öse
  return G}
// Kamera ohne Gurt: die Rückseite (bei z = +RUECK) liegt genau an der Rinde. s = Abstand der Rinde von der Stammmitte,
// neig = Neigung wie die Rinde. Ursprung in der Stammmitte, Blick nach -z.
const RUECK=.034;
function modell(sa,neig,dreh){const M=mats(),lod=new THREE.LOD(),nah=new THREE.Group(),fern=new THREE.Group();
  const z=-(sa+RUECK*Math.cos(neig)),setz=o=>{o.position.set(0,0,z);o.rotation.set(neig,dreh,0,'YXZ');return o};
  nah.add(setz(gehaeuse()));
  const f=new THREE.Group();const q=new THREE.Mesh(new THREE.BoxGeometry(.1,.14,.064),M.tarn);q.position.z=.002;f.add(q);fern.add(setz(f));
  lod.addLevel(nah,0);lod.addLevel(fern,14);lod.name='wildkamera';return lod}
// Wo die Kamera wirklich hängt. Auf der Insel wird der Wald bei jedem Laden neu gewürfelt: Steht am gespeicherten Ort
// kein Baum mehr, hängt sie am nächsten Stamm (nur in dieser Sitzung, der gespeicherte Ort bleibt – so wandert nichts weiter).
const AX=k=>k.ax!==undefined?k.ax:k.x,AZ=k=>k.az!==undefined?k.az:k.z;
function anker(k){if(k.pf||window.TL_REVIER||typeof treeGrid==='undefined'||!treeGrid||!treeGrid.size||k.ag===treeGrid)return k;
  let b=null,bd=12;const cx=Math.floor(k.x/8),cz=Math.floor(k.z/8);
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(const t of treeGrid.get((cx+i)+','+(cz+j))||[]){const d=Math.hypot(t[0]-k.x,t[1]-k.z);if(d<bd){bd=d;b=t}}
  k.ag=treeGrid;delete k.mr;k.ax=b&&bd>.15?b[0]:k.x;k.az=b&&bd>.15?b[1]:k.z;weg(k.id);return k}
// Rinde genau an der Hängestelle messen: Mitte des Stamms (rundum), dann Strahlen in Blickrichtung auf die Fläche der Rückseite.
// Gibt null, wenn das Baum- oder Pfosten-Modell dort (noch) nicht geladen ist – dann wird später neu gemessen.
function messen(k){const X=AX(k),Z=AZ(k),y=heightAt(X,Z)+HOCH,mx=new THREE.Matrix4(),probe=new THREE.Mesh(),ray=new THREE.Raycaster(),O=[],A=[];probe.matrixAutoUpdate=false;
  const dazu=(o,m)=>{const mm=[].concat(o.material)[0];(mm.alphaTest>0||mm.transparent?A:O).push({g:o.geometry,m:o.material,w:new THREE.Matrix4().multiplyMatrices(o.matrixWorld,m)})};
  if(!k.pf&&typeof ISF!=='undefined'&&ISF.on){   // Insel: gezeichnet wird nur das Blickfeld, die Standorte stehen aber alle in der Liste
    for(const t of ISF.types){if(!/^(Tree-|Teebaum)/.test(t.name))continue;for(let i=0;i<t.n;i++){if(Math.abs(t.X[i]-X)>.12||Math.abs(t.Z[i]-Z)>.12)continue;mx.fromArray(t.M,i*16);for(const im of t.ims)dazu(im,mx)}}}
  else scene.traverse(o=>{if(!o.isInstancedMesh||!o.geometry.attributes.position)return;
    const a=o.instanceMatrix.array,ox=o.matrixWorld.elements[12],oz=o.matrixWorld.elements[14];
    for(let i=0;i<o.count;i++){if(Math.abs(a[i*16+12]+ox-X)>.12||Math.abs(a[i*16+14]+oz-Z)>.12)continue;o.getMatrixAt(i,mx);dazu(o,mx)}});
  const T=O.length?O:A;   // Laub und Zweige zählen nur, wenn es sonst nichts gibt
  const strahl=(x,yy,z,dx,dz)=>{const h=[];ray.set(new THREE.Vector3(x,yy,z),new THREE.Vector3(dx,0,dz));for(const t of T){probe.geometry=t.g;probe.material=t.m;probe.matrixWorld.copy(t.w);probe.raycast(ray,h)}return h.sort((p,q)=>p.distance-q.distance)};
  // Nur in Blickrichtung der Kamera abtasten (auch dünne, schiefe oder mehrere Stämmchen): n aus dem Stamm heraus, q quer
  const nx=-Math.sin(k.r),nz=-Math.cos(k.r),qx=-nz,qz=nx,vor=(o,v)=>{const h=strahl(X+qx*o+nx*1.5,y+v,Z+qz*o+nz*1.5,-nx,-nz);return h.length&&h[0].distance<2.4?1.5-h[0].distance:null};
  const G=[];let g=null;for(let o=-.6;o<=.601;o+=.02){if(vor(o,0)==null){g=null;continue}if(!g)G.push(g=[o,o]);else g[1]=o}
  if(!G.length)return null;const nah=a=>a[0]<=0&&a[1]>=0?0:Math.min(Math.abs(a[0]),Math.abs(a[1])),st=G.sort((a,b)=>nah(a)-nah(b))[0];   // der Stamm an der Hängestelle
  const rs=clamp((st[1]-st[0])/2+.01,.03,.7),m=clamp(nah(st)===0&&rs>.08?0:(st[0]+st[1])/2,-.4,.4),ox=qx*m,oz=qz*m;
  let H=[];for(const u of [-.035,-.018,0,.018,.035])for(const v of [-.062,-.04,-.015,.015,.04,.062]){const d=vor(m+u,v);if(d!=null)H.push({u,v,d})}
  if(H.length<6)return null;const med=H.map(p=>p.d).sort((a,b)=>a-b)[H.length>>1];H=H.filter(p=>p.d<med+.09&&p.d>med-.12);   // Aststummel davor und Lücken zählen nicht
  // Neigung und seitliche Anlage wie die Rinde; die Rückseite berührt den höchsten Punkt
  const hoch=f=>{const L=H.filter(f);return L.length?Math.max(...L.map(p=>p.d)):null},o=hoch(p=>p.v>.03),un=hoch(p=>p.v<-.03),li=hoch(p=>p.u<-.01),re=hoch(p=>p.u>.01);
  const steig=o!=null&&un!=null?clamp((o-un)/.1,-.25,.25):0,quer=li!=null&&re!=null?clamp((re-li)/.053,-.6,.6):0;
  return {ox,oz,rs,s0:Math.max(...H.map(p=>p.d-steig*p.v-quer*p.u)),th:-Math.atan(steig),dr:Math.atan(quer),mr:k.r}}
// ---------- In der Welt ----------
const G={};                                  // id → LOD
function weg(id){const o=G[id];if(!o)return;o.parent&&o.parent.remove(o);delete G[id]}
// Gemessen wird nur aus der Nähe (dort steht das feine Modell); bis dahin gilt ein Schätzwert, der nicht gespeichert wird
const gemessen=k=>k.mr===k.r;
function stellen(k){anker(k);weg(k.id);if(!gemessen(k)&&Math.hypot(AX(k)-PL.x,AZ(k)-PL.z)<30){const q=messen(k);if(q)Object.assign(k,q)}
  const g=gemessen(k),o=modell(g?k.s0:k.pf?.11:clamp((k.tr||.3)*.55,.07,.5),g?k.th:0,g?k.dr:0);o.position.set(AX(k)+(k.ox||0),heightAt(AX(k),AZ(k))+HOCH,AZ(k)+(k.oz||0));o.rotation.y=k.r;scene.add(o);G[k.id]=o;return o}
const auge=k=>{const a=(gemessen(k)?k.s0:k.pf?.11:k.rs||.2)+2*RUECK+.03;return new THREE.Vector3(AX(k)+(k.ox||0)-Math.sin(k.r)*a,heightAt(AX(k),AZ(k))+HOCH,AZ(k)+(k.oz||0)-Math.cos(k.r)*a)};
// ---------- Aufnehmen ----------
let kam=null,rt=null,puf=null,lw=null;
function geraet(k){if(!kam){kam=new THREE.PerspectiveCamera(FOV,BW/BH,.12,500);rt=new THREE.WebGLRenderTarget(BW,BH);puf=new Uint8Array(BW*BH*4);lw=document.createElement('canvas');lw.width=BW;lw.height=BH}
  const e=auge(k);kam.position.copy(e);kam.far=cam.far;kam.updateProjectionMatrix();kam.rotation.set(-.07,k.r,0,'YXZ');kam.updateMatrixWorld(true);return kam}
function lesen(){renderer.readRenderTargetPixels(rt,0,0,BW,BH,puf);const g=lw.getContext('2d'),d=g.createImageData(BW,BH);for(let y=0;y<BH;y++)d.data.set(puf.subarray((BH-1-y)*BW*4,(BH-y)*BW*4),y*BW*4);g.putImageData(d,0,0);return d}
// Renderziel und Schatten immer zurückstellen, auch bei einem Fehler – sonst bleibt die 3D-Welt schwarz bzw. stehen
function zeichne(szene,k){const alt=renderer.getRenderTarget(),sa=renderer.shadowMap.autoUpdate,c=geraet(k);
  try{renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(rt);renderer.clear();renderer.render(szene,c)}finally{renderer.setRenderTarget(alt);renderer.shadowMap.autoUpdate=sa}}
const blind=()=>renderer.getContext().isContextLost();   // ohne Grafik nichts aufnehmen (sonst schwarze Bilder)
// Der Blick ohne Wild, ohne eigene Waffe und ohne die Kamera selbst
function hintergrundBild(k){const weg=[],aus=o=>{if(o&&o.visible){o.visible=false;weg.push(o)}};
  for(const a of animals)aus(a.g);aus(cam);aus(G[k.id]);if(typeof rifle!=='undefined')aus(rifle);
  // Bäume und Gras werden nur im Blickfeld des Spielers gezeichnet – kurz auf den Blick der Kamera umstellen
  const p=cam.position.clone(),y0=yaw,f0=cam.fov,a0=cam.aspect,isf=typeof isfUpdate==='function';
  try{if(isf){cam.position.copy(auge(k));yaw=k.r;cam.fov=FOV;cam.aspect=BW/BH;isfUpdate(true)}zeichne(scene,k)}
  finally{if(isf){cam.position.copy(p);yaw=y0;cam.fov=f0;cam.aspect=a0;isfUpdate(true)}for(const o of weg)o.visible=true}
  const d=lesen();for(let i=3;i<d.data.length;i+=4)d.data[i]=255;const c=document.createElement('canvas');c.width=BW;c.height=BH;c.getContext('2d').putImageData(d,0,0);return c}
const blobVon=c=>new Promise(ja=>c.toBlob(ja,'image/jpeg',.82));
async function hintergrund(k){if(blind())return;const w=besitzer,gem=gemessen(k),c=hintergrundBild(k),mon=JL.abs();return blobVon(c).then(bl=>{if(!bl||besitzer!==w)return;const h={id:w+'|'+k.id,w,kam:k.id,mon,x:k.x,z:k.z,r:k.r,ax:AX(k),az:AZ(k),blob:bl,v:gem?2:0};H[k.id]=h;tx('h','readwrite',s=>s.put(h))})}
const passt=(h,k)=>h&&Math.abs(h.x-k.x)<.1&&Math.abs(h.z-k.z)<.1&&Math.abs(h.r-k.r)<.01;
const bild=bl=>new Promise((ja,nein)=>{const u=URL.createObjectURL(bl),i=new Image();i.onload=()=>{URL.revokeObjectURL(u);ja(i)};i.onerror=()=>{URL.revokeObjectURL(u);nein(new Error('Bild'))};i.src=u});
// Nur das eine Stück, aus demselben Blick, mit durchsichtigem Rest
function wildBild(a,k){const EB=7,alt=[];
  const merk=o=>{alt.push([o,o.layers.mask]);o.layers.enable(EB)};
  a.g.updateMatrixWorld(true);a.g.traverse(merk);scene.traverse(o=>{if(o.isLight)merk(o)});geraet(k);kam.layers.set(EB);
  const bg=scene.background,farbe=renderer.getClearColor(new THREE.Color()),al=renderer.getClearAlpha();scene.background=null;renderer.setClearColor(0x000000,0);
  try{zeichne(scene,k)}finally{kam.layers.set(0);scene.background=bg;renderer.setClearColor(farbe,al);for(const [o,m] of alt)o.layers.mask=m}
  lesen();return lw}
function nachtBei(min,m){const s=JL.SONNE[m];return min<s[0]-15||min>s[1]+15}
function aufhellen(c){const g=c.getContext('2d'),d=g.getImageData(0,0,BW,BH),p=d.data;let sum=0,n=0;for(let i=0;i<p.length;i+=4)if(p[i+3]>200){sum+=p[i]*.3+p[i+1]*.6+p[i+2]*.1;n++}
  if(!n||sum/n>=70)return;const f=1-clamp((sum/n)/110,.38,.75);for(let i=0;i<p.length;i+=4)if(p[i+3])for(let j=0;j<3;j++)p[i+j]=255*Math.pow(p[i+j]/255,f+.0)*.82;g.putImageData(d,0,0)}
function entwickeln(g,nacht){const d=g.getImageData(0,0,BW,BH),p=d.data;let sum=0;for(let i=0;i<p.length;i+=16)sum+=p[i]*.3+p[i+1]*.6+p[i+2]*.1;const mittel=sum/(p.length/16)||1;
  if(nacht){const f=clamp(105/mittel,.6,5);for(let i=0;i<p.length;i+=4){let v=(p[i]*.3+p[i+1]*.6+p[i+2]*.1)*f;const x=(i/4)%BW-BW/2,y=Math.floor(i/4/BW)-BH*.55,r=(x*x+y*y)/(BW*BW*.36);v=v*clamp(1.18-r*.75,.35,1.18)+(Math.random()-.5)*14;p[i]=p[i+1]=p[i+2]=v<0?0:v>255?255:v}}
  else if(mittel<80){const f=clamp(92/mittel,1,3.2);for(let i=0;i<p.length;i+=4){p[i]=Math.min(255,p[i]*f);p[i+1]=Math.min(255,p[i+1]*f);p[i+2]=Math.min(255,p[i+2]*f)}}
  g.putImageData(d,0,0)}
const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const uhr=min=>String(Math.floor(min/60)%24).padStart(2,'0')+':'+String(Math.floor(min%60)).padStart(2,'0');
const artName=a=>{const n=a.name||a.mk;const t=typeof KINDS!=='undefined'&&KINDS[a.kk]?KINDS[a.kk].name:a.k&&a.k.name||'Wild';return n?n+' ('+t+')':t};
async function aufnahme(k,a,zeit){const h=H[k.id],w=besitzer;if(blind()||!passt(h,k))return false;const tier=wildBild(a,k);        // Wild sofort zeichnen, solange es dort steht
  const lage=document.createElement('canvas');lage.width=BW;lage.height=BH;lage.getContext('2d').drawImage(tier,0,0);aufhellen(lage);
  const titel=artName(a),abs=JL.abs(),mon=zeit!=null?zeit.mon:abs,min=zeit!=null?zeit.min:TD.min,m=(mon%12)+1,nacht=nachtBei(min,m),temp=WETTER.temp(min);
  const hg=await bild(h.blob);if(besitzer!==w||!L.includes(k))return false;
  const c=document.createElement('canvas');c.width=BW;c.height=BH;const g=c.getContext('2d');g.drawImage(hg,0,0);g.drawImage(lage,0,0);entwickeln(g,nacht);
  g.fillStyle='rgba(0,0,0,.72)';g.fillRect(0,BH-22,BW,22);g.fillStyle='#eee';g.font='13px monospace';g.textBaseline='middle';g.fillText(k.name,8,BH-11);g.textAlign='right';g.fillText(MON[m-1]+'  '+uhr(min)+'  '+temp+' °C',BW-8,BH-11);
  const bl=await blobVon(c);if(!bl||besitzer!==w||!L.includes(k))return false;
  const seq=++nr,b={id:w+'|'+seq,w,seq,kam:k.id,zeit:{mon,min},temp,titel,nacht,neu:true,inGalerie:false,blob:bl};B.push(b);tx('b','readwrite',s=>s.put(b));
  const alle=B.filter(x=>x.kam===k.id);while(alle.length>JE)loeschen(alle.shift());
  melden(k);return true}
const gemeldet={};
function melden(k){const t=performance.now();if(gemeldet[k.id]&&t-gemeldet[k.id]<180000)return;gemeldet[k.id]=t;if(typeof HANDY!=='undefined')HANDY.meldung('Neues Bild von „'+k.name+'“','kameras');else msg('Wildkamera „'+k.name+'“: neues Bild',2.5);fertigMeld()}
// ---------- Wann kommt ein Stück vorbei? ----------
function davor(a,k){if(!a.g||a.removed||a.state==='down'||a.state==='deathrun')return false;const e=auge(k),dx=a.g.position.x-e.x,dz=a.g.position.z-e.z,d=Math.hypot(dx,dz);if(d<1.5||d>WEIT)return false;
  if((-Math.sin(k.r)*dx-Math.cos(k.r)*dz)/d<Math.cos(WINKEL))return false;if(Math.abs(a.g.position.y-e.y+HOCH)>4)return false;
  if(typeof treeGrid!=='undefined'&&treeGrid)for(let s=.15;s<.85;s+=.12){const x=e.x+dx*s,z=e.z+dz*s,c=treeGrid.get(Math.floor(x/8)+','+Math.floor(z/8));if(c)for(const t of c)if(Math.hypot(x-t[0],z-t[1])<t[2]*.45&&Math.hypot(t[0]-AX(k),t[1]-AZ(k))>.2)return false}
  return true}
const zuletzt=new WeakMap();let arbeitet=false,pause=0,pruefT=0;
function takt(dt){laden();if((pause-=dt)>0||arbeitet||(pruefT-=dt)>0)return;pruefT=.6;const t=performance.now(),mon=JL.abs();
  for(const k of L){anker(k);if(!G[k.id]){if(Math.hypot(AX(k)-PL.x,AZ(k)-PL.z)<60)stellen(k);continue}
    const d=Math.hypot(AX(k)-PL.x,AZ(k)-PL.z),h=H[k.id];
    if(d<25&&!gemessen(k)&&t-(k.versuch||0)>4000){k.versuch=t;stellen(k)}   // noch nicht an der Rinde gemessen: ab und zu nachholen
    if(d<40&&(!passt(h,k)||h.mon!==mon||h.v!==2&&gemessen(k)||passt(h,k)&&Math.hypot((h.ax!==undefined?h.ax:h.x)-AX(k),(h.az!==undefined?h.az:h.z)-AZ(k))>.1)&&db){arbeitet=true;pause=1.5;hintergrund(k).catch(e=>console.warn('Wildkamera',e)).then(()=>arbeitet=false);return}
    if(!passt(h,k))continue;
    for(const a of animals){if(!davor(a,k))continue;const z=zuletzt.get(a)||{};if(z[k.id]&&t-z[k.id]<60000)continue;if(k.zuletzt&&t-k.zuletzt<9000)continue;
      z[k.id]=t;zuletzt.set(a,z);k.zuletzt=t;arbeitet=true;pause=1.5;aufnahme(k,a).catch(e=>console.warn('Wildkamera',e)).then(()=>arbeitet=false);return}}}
// ---------- Über den Monat (Schlafen): Bilder von Stücken, die dort in der Gegend leben ----------
let monat=null,nachholen=[],nachT=0;
function monatsWechsel(dt){const m=JL.abs();if(monat===null){monat=m;return}if(m!==monat){const alt=m-1;monat=m;nachT=4;nachholen=[];
    for(const k of L){const n=1+Math.floor(Math.random()*4);for(let i=0;i<n;i++)nachholen.push({k,mon:alt})}}
  if(!nachholen.length||(nachT-=dt)>0||arbeitet)return;nachT=1.6;const j=nachholen.shift(),k=j.k;if(!L.includes(k)||!passt(H[k.id],k))return;
  const nah=animals.filter(a=>a.g&&!a.removed&&a.state!=='down'&&a.state!=='deathrun'&&Math.hypot(a.g.position.x-k.x,a.g.position.z-k.z)<600);if(!nah.length)return;
  const a=nah[Math.floor(Math.random()*nah.length)],g=a.g,p=g.position.clone(),ry=g.rotation.y,vis=g.visible,d=4+Math.random()*7,w=k.r+(Math.random()-.5)*.6,e=auge(k),x=e.x-Math.sin(w)*d,z=e.z-Math.cos(w)*d;
  g.position.set(x,heightAt(x,z),z);g.rotation.y=Math.random()*6.283;g.visible=true;const s=JL.SONNE[(j.mon%12)+1],min=Math.round([Math.random()*s[0],s[0]+Math.random()*90,s[1]-60+Math.random()*120,s[1]+60+Math.random()*(1380-s[1])][Math.floor(Math.random()*4)])%1440;
  arbeitet=true;const fertig=()=>{arbeitet=false};
  const zurueck=()=>{g.position.copy(p);g.rotation.y=ry;g.visible=vis;g.updateMatrixWorld(true)};
  const q=aufnahme(k,a,{mon:j.mon,min});zurueck();q.catch(e=>console.warn('Wildkamera',e)).then(fertig)}
// ---------- Aufhängen: Stamm vor einem, Richtung einstellen, bestätigen ----------
let plan=null;
function baum(){const v=lookDir(),hl=Math.hypot(v.x,v.z)||1;let best=null,bd=1e9;
  const nimm=(x,z,r,pf)=>{const dx=x-PL.x,dz=z-PL.z,d=Math.hypot(dx,dz);if(d>2.8+r||(dx*v.x+dz*v.z)/(hl*(d||1))<.45)return;if(d<bd){bd=d;best={x,z,r,pf}}};
  if(treeGrid){const cx=Math.floor(PL.x/8),cz=Math.floor(PL.z/8);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const t of treeGrid.get((cx+i)+','+(cz+j))||[])nimm(t[0],t[1],t[2])}
  if(typeof REVIER!=='undefined'&&REVIER.MOOR&&REVIER.MOOR.pfosten)for(const p of REVIER.MOOR.pfosten)nimm(p[0],p[1],.16,true);
  return best}
function darf(t){if(typeof REVIER!=='undefined'&&window.TL_REVIER&&!REVIER.eigen(t.x,t.z))return 'Nur auf deiner eigenen Fläche';if(L.some(k=>Math.hypot(k.x-t.x,k.z-t.z)<.5))return 'Hier hängt schon eine Kamera';return null}
function planEnde(){if(!plan)return;if(typeof pcZurueck==='function')pcZurueck();const id=plan.k.id;if(!L.includes(plan.k))weg(id);plan.keil.parent&&plan.keil.parent.remove(plan.keil);plan.el.remove();plan=null;document.body.classList.remove('wkPlanen')}
addEventListener('keydown',e=>{if(plan&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();planEnde()}},true);
function keil(k){const n=14,v=[0,0,0],idx=[];for(let i=0;i<=n;i++){const w=-WINKEL+2*WINKEL*i/n;v.push(-Math.sin(w)*9,0,-Math.cos(w)*9)}for(let i=0;i<n;i++)idx.push(0,i+1,i+2);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(idx);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffc760,transparent:true,opacity:.22,depthTest:false,side:THREE.DoubleSide,fog:false}));m.renderOrder=20;return m}
function planZeigen(){const p=plan,k=p.k,o=stellen(k);p.keil.position.set(k.x,heightAt(k.x,k.z)+.35,k.z);p.keil.rotation.y=k.r;
  p.keil.visible=false;const c=hintergrundBild(k);p.keil.visible=true;const v=p.el.querySelector('canvas').getContext('2d');v.drawImage(c,0,0,240,180);return o}
function aufhaengen(){if(plan)return;laden();if(frei()<1){msg(gekauft()?'Alle deine Kameras hängen schon':'Du hast noch keine Wildkamera – im Waffenladen unter Extras',2.8);return}
  if(!PL.onFoot||(typeof LODGE!=='undefined'&&LODGE.in)){msg('Nur draußen zu Fuß',2);return}
  const t=baum();if(!t){msg('Stell dich direkt vor einen Baum oder Pfosten',2.8);return}const nein=darf(t);if(nein){msg(nein,2.5);return}
  const id=L.reduce((m,k)=>Math.max(m,k.id),0)+1,k={id,x:+t.x.toFixed(2),z:+t.z.toFixed(2),r:+(Math.atan2(t.x-PL.x,t.z-PL.z)).toFixed(3),name:'Kamera '+id,tr:t.pf?.14:t.r};if(t.pf)k.pf=1;
  const el=document.createElement('div');el.id='wkPlan';el.innerHTML='<canvas width="240" height="180"></canvas><div><b>So weit sieht die Kamera</b><div class="wkR"><button data-a="l">◀ Blick</button><button data-a="r">Blick ▶</button></div><div class="wkR"><button data-a="nein">Abbrechen</button><button class="an" data-a="ja">Aufhängen</button></div></div>';document.body.appendChild(el);document.body.classList.add('wkPlanen');
  plan={k,el,keil:keil(k)};scene.add(plan.keil);planZeigen();setTimeout(()=>{if(plan&&plan.k===k)planZeigen()},450);
  for(const e of ['pointerdown','touchstart'])el.addEventListener(e,x=>x.stopPropagation(),{passive:true});
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const a=b.dataset.a;
    if(a==='l'||a==='r'){k.r=+(k.r+(a==='l'?.3:-.3)).toFixed(3);planZeigen()}else if(a==='nein')planEnde();else{L.push(k);planEnde();stellen(k);saveSoon('wildkamera');hintergrund(k).catch(x=>console.warn('Wildkamera',x));msg('„'+k.name+'“ hängt',2);fertigMeld()}})}
// ---------- Abnehmen und umbenennen ----------
function abnehmen(k){const i=L.indexOf(k);if(i<0)return;L.splice(i,1);weg(k.id);for(const b of B.filter(x=>x.kam===k.id))loeschen(b);delete H[k.id];tx('h','readwrite',s=>s.delete(besitzer+'|'+k.id));saveSoon('wildkamera');msg('Kamera abgenommen – sie ist wieder im Rucksack',2.5);fertigMeld()}
function umbenennen(k){const el=document.createElement('div');el.id='wkName';el.innerHTML='<form><b>Name der Kamera</b><input maxlength="24"><div class="wkR"><button type="button">Abbrechen</button><button class="an" type="submit">Speichern</button></div></form>';document.body.appendChild(el);
  const i=el.querySelector('input'),p=paused;i.value=k.name;paused=true;if(typeof pcUnlock==='function'&&typeof PC!=='undefined'&&PC.on)pcUnlock(true);const zu=()=>{el.remove();paused=p};
  for(const e of ['keydown','keyup'])el.addEventListener(e,x=>{x.stopPropagation();if(x.key==='Escape')zu()});el.addEventListener('pointerdown',x=>x.stopPropagation());
  el.querySelector('button[type=button]').onclick=zu;el.querySelector('form').onsubmit=e=>{e.preventDefault();const n=i.value.trim();if(n){k.name=n.slice(0,24);saveSoon('wildkamera');fertigMeld()}zu()};i.focus()}
function ziele(){if(!started||ended||plan||!PL.onFoot||(typeof LODGE!=='undefined'&&LODGE.in)||(typeof BAU!=='undefined'&&BAU.plan))return [];const v=lookDir(),hl=Math.hypot(v.x,v.z)||1;
  for(const k of L){const dx=AX(k)-PL.x,dz=AZ(k)-PL.z,d=Math.hypot(dx,dz);if(d>2.2+(k.rs||.2)||(dx*v.x+dz*v.z)/(hl*(d||1))<.6)continue;
    return [{k:'wkAb',label:'Kamera abnehmen',rv:()=>abnehmen(k)},{k:'wkName',label:'„'+k.name+'“ umbenennen',rv:()=>umbenennen(k)}]}return []}
function aktHaken(){const a=window.REVIER_AKT;if(a&&a.wk)return;const f=()=>{const L=a?a():[];try{if(!L.some(z=>z.wk))L.push(...ziele().map(z=>({k:'rv',label:z.label,rv:z.rv,wk:1})))}catch(e){}return L};f.wk=1;f.bst=!!(a&&a.bst);window.REVIER_AKT=f}
// ---------- Für das Handy ----------
const ort=k=>{let best=null,bd=1e9;for(const s of (typeof ISLE!=='undefined'&&ISLE.kanz)||[]){const d=Math.hypot(s.x-k.x,s.z-k.z);if(d<bd){bd=d;best=s}}return best?Math.round(bd/10)*10+' m von '+best.name:''};
// ---------- Ins Spiel eingehängt ----------
if(typeof KREIS!=='undefined')KREIS.rucksack.push(()=>frei()>0?{id:'wkam',t:'Kamera aufhängen',i:'kamera',fn:aufhaengen}:null);
{const _u=updateAnimals;updateAnimals=function(dt){const r=_u.apply(this,arguments);if(started&&!ended&&typeof isIsle==='function'&&isIsle())try{aktHaken();takt(dt);monatsWechsel(dt);if(plan&&(!PL.onFoot||Math.hypot(plan.k.x-PL.x,plan.k.z-PL.z)>6))planEnde()}catch(e){if(!WKAM.fehler)console.error('Wildkamera',WKAM.fehler=e)}return r}}
{const _c=saveCollect;saveCollect=function(){const s=_c.apply(this,arguments);s.wkam=L.map(k=>Object.assign({id:k.id,x:k.x,z:k.z,r:k.r,name:k.name,tr:k.tr},k.pf?{pf:1}:null));return s}}
{const _a=saveApply;saveApply=function(){const r=_a.apply(this,arguments);try{planEnde();for(const id in G)weg(id);L=((SAVE.base&&SAVE.base.wkam)||[]).map(k=>Object.assign({},k));monat=null;nachholen=[]}catch(e){console.warn('Wildkameras laden',e)}return r}}
{const _b=saveBegin;saveBegin=function(save){const r=_b.apply(this,arguments);if(!save){planEnde();for(const id in G)weg(id);L=[];monat=null;nachholen=[]}return r}}
return {aufhaengen,abnehmen,umbenennen,stellen,aufnahme,hintergrund,get kameras(){return L},get bildListe(){return B},gekauft,
  liste:()=>{laden();return L.map(k=>({id:k.id,name:k.name,ort:ort(k)}))},
  bilder:id=>B.filter(b=>b.kam===id),
  url:(id,cb)=>{if(urls[id])return urls[id];const b=B.find(x=>x.id===id);if(!b)return null;urls[id]=URL.createObjectURL(b.blob);return urls[id]},
  gesehen:id=>{const b=B.find(x=>x.id===id);if(b&&b.neu){b.neu=false;tx('b','readwrite',s=>s.put(b))}},
  blob:id=>{const b=B.find(x=>x.id===id);return Promise.resolve(b?b.blob:null)},
  gesichert:id=>{const b=B.find(x=>x.id===id);if(b){b.inGalerie=true;tx('b','readwrite',s=>s.put(b))}}};
})();
