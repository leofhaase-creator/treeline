'use strict';
// ===================== Testseite: kleine Lichtung mit Wald, Hochsitz und Wild =====================
const WELT=(()=>{
const V=(x,y,z)=>new THREE.Vector3(x,y,z),Q=HANDY.quellen,kl=(v,a,b)=>Math.max(a,Math.min(b,v));
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(innerWidth,innerHeight);renderer.autoClear=false;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.08,900);camera.rotation.order='YXZ';scene.add(camera);
scene.background=new THREE.Color();scene.fog=new THREE.Fog(0xffffff,50,170);
const himmel=new THREE.HemisphereLight(0xffffff,0x4d5236,.8),sonne=new THREE.DirectionalLight(0xfff0d8,.8);sonne.position.set(30,50,25);scene.add(himmel,sonne);
const PL={x:0,z:30,yaw:0,pitch:-.03,sitz:false},SITZ={x:6,z:33};
// ---------- Wald ----------
const z=Q.zufall('lichtung'),staemme=[],kronen=[],kisten=[];   // verdecken die Sicht auf Wild
const frei=(x,zz)=>(x/27)**2+((zz+14)/58)**2<1;
function boden(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#5d6b37';x.fillRect(0,0,256,256);
  for(let i=0;i<5000;i++){x.fillStyle=`hsla(${60+z()*40},${22+z()*25}%,${18+z()*24}%,.5)`;x.fillRect(z()*256,z()*256,1+z()*2,2+z()*4)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(90,90);t.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(500,500),new THREE.MeshLambertMaterial({map:t}));m.rotation.x=-Math.PI/2;scene.add(m);return m}
const bodenM=boden();
function wald(){const P=[];for(let gx=-84;gx<=84;gx+=4.6)for(let gz=-108;gz<=84;gz+=4.6){const x=gx+(z()-.5)*3.6,zz=gz+(z()-.5)*3.6;if(!frei(x,zz)&&Math.hypot(x-SITZ.x,zz-SITZ.z)>5)P.push([x,zz,.75+z()*.6])}
  const stamm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.14,.24,5,6),new THREE.MeshLambertMaterial({color:0x584132}),P.length);
  const k1=new THREE.ConeGeometry(2.1,4.2,7),k2=new THREE.ConeGeometry(1.5,3.6,7),nm=new THREE.MeshLambertMaterial({color:0xffffff});
  const a=new THREE.InstancedMesh(k1,nm,P.length),b=new THREE.InstancedMesh(k2,nm,P.length),o=new THREE.Object3D(),f=new THREE.Color();
  P.forEach(([x,zz,s],i)=>{const set=(m,y)=>{o.position.set(x,y*s,zz);o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix)};set(stamm,2.5);set(a,5);set(b,7.2);
    f.setHSL(.24+z()*.07,.32,.17+z()*.08);a.setColorAt(i,f);b.setColorAt(i,f);
    staemme.push({x,z:zz,r:.2*s,h:5*s});kronen.push({c:V(x,4.3*s,zz),r:1.5*s},{c:V(x,6.4*s,zz),r:1.1*s},{c:V(x,8*s,zz),r:.6*s})});
  scene.add(stamm,a,b)}
function buesche(){const L=[[-9,-6,1.0],[-10.2,-6.8,.8],[11,-22,1.2],[-18,-30,1.3],[17,3,1.0],[3,-48,1.1],[-6,-58,1.3],[20,-40,1.1],[-21,-4,1.0]];
  const g=new THREE.IcosahedronGeometry(1,1),m=new THREE.MeshPhongMaterial({color:0x47612c,flatShading:true,shininess:2});
  for(const [x,zz,s] of L){const b=new THREE.Mesh(g,m);b.scale.set(s,s*.8,s);b.position.set(x,s*.55,zz);b.rotation.y=z()*6;scene.add(b);kronen.push({c:V(x,s*.55,zz),r:s*.85})}}
function gras(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.025,0,0,.025,0,0,.02,.26,.03, -.01,0,-.02,.01,0,.02,-.07,.2,0],3));g.computeVertexNormals();
  const N=5000,m=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide}),N),o=new THREE.Object3D(),f=new THREE.Color();
  for(let i=0;i<N;i++){o.position.set((z()-.5)*60,0,30-z()*95);o.rotation.y=z()*6.3;o.scale.setScalar(.5+z()*.9);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,f.setHSL(.16+z()*.1,.34,.26+z()*.14))}scene.add(m)}
const hochsitz=new THREE.Group();
function sitzBauen(){const m=new THREE.MeshLambertMaterial({color:0x7a5c3c}),d=new THREE.MeshLambertMaterial({color:0x4a3826});
  const k=(w,h,t,x,y,zz,mt)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,t),mt||m);q.position.set(x,y,zz);hochsitz.add(q)};
  for(const x of [-.7,.7])for(const zz of [-.7,.7])k(.13,3.1,.13,x,1.55,zz,d);
  k(1.7,.1,1.7,0,3.1,0);k(1.7,.8,.07,0,3.55,.82);for(const x of [-.82,.82])k(.07,.8,1.7,x,3.55,0);k(1.7,.45,.07,0,3.38,-.82);k(2,.1,2,0,5.3,0,d);
  for(const x of [-.8,.8])for(const zz of [-.8,.8])k(.09,1.4,.09,x,4.6,zz,d);for(let i=0;i<9;i++)k(.6,.05,.08,0,.35+i*.32,1.05+(8-i)*.04);
  hochsitz.position.set(SITZ.x,0,SITZ.z);scene.add(hochsitz);hochsitz.updateMatrixWorld(true);hochsitz.children.forEach(q=>kisten.push(new THREE.Box3().setFromObject(q)))}
wald();buesche();gras();sitzBauen();
// Erkennungszeichen an den vier Kamera-Standorten: Eiche, Suhle, Salzlecke, Feldzaun mit Korn
function orte(){const m=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
  const t=(g,mt,x,y,zz,ry)=>{const q=new THREE.Mesh(g,mt);q.position.set(x,y,zz);if(ry)q.rotation.y=ry;scene.add(q);if(y>.05)kisten.push(new THREE.Box3().setFromObject(q));return q};
  staemme.push({x:-25.5,z:-23.5,r:.5,h:4});
  const eiche=m(0x6a5038);
  for(const [x,y,zz,r] of [[-25.5,4.8,-23.5,1.9],[-24.4,4.2,-22.4,1.2],[-26.6,4.4,-24.8,1.3]])kronen.push({c:V(x,y,zz),r});t(new THREE.CylinderGeometry(.42,.6,4,10),eiche,-25.5,2,-23.5);for(const [x,y,zz,r] of [[-25.5,4.8,-23.5,2],[-24.4,4.2,-22.4,1.3],[-26.6,4.4,-24.8,1.4]])t(new THREE.IcosahedronGeometry(r,1),m(0x5a6a24),x,y,zz);
  t(new THREE.CircleGeometry(2.6,22),m(0x3a2b1c,{polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),23.4,.03,-38.4).rotation.x=-Math.PI/2;t(new THREE.CircleGeometry(1.4,18),m(0x55606a,{polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8}),23.8,.045,-38.6).rotation.x=-Math.PI/2;
  t(new THREE.CylinderGeometry(.09,.11,1.1,8),m(0x8a6a48),-23.7,.55,13.8);t(new THREE.BoxGeometry(.22,.2,.22),m(0x9a8578),-23.7,1.2,13.8,.4);
  for(let i=0;i<9;i++){const x=25.5+i*.05,zz=15+i*1.3;t(new THREE.CylinderGeometry(.06,.07,1.1,6),eiche,x,.55,zz);if(i<8){t(new THREE.BoxGeometry(.05,.07,1.3),eiche,x,.9,zz+.65);t(new THREE.BoxGeometry(.05,.07,1.3),eiche,x,.55,zz+.65)}}
  const halm=new THREE.ConeGeometry(.05,.75,4),korn=new THREE.InstancedMesh(halm,m(0xc9a94e),600),o=new THREE.Object3D();for(let i=0;i<600;i++){o.position.set(26.2+z()*4,.35,14+z()*12);o.updateMatrix();korn.setMatrixAt(i,o.matrix)}scene.add(korn);kisten.push(new THREE.Box3(V(26.2,0,14),V(30.2,.66,26)))}
orte();
// ---------- Wild ----------
const wild=[];
const PLAETZE=[['hirsch',-5,-16,1.9],['rehbock',5,12,-1.3],['ricke',-7,1,.9],['kitz',-5.6,.2,1.4],['alttier',9,-34,-1.9],['fuchs',9,-3,2.6],['bache',-17,-18,1.2],['frischling',-15.4,-16.6,2.2],['frischling',-16,-20,.6]];
async function wildHolen(){await TIERE.lade();PLAETZE.forEach(([art,x,zz,ry],i)=>{const t=TIERE.mach(art,i+1);t.g.position.set(x,0,zz);t.g.rotation.y=ry;scene.add(t.g);t.messen();t.dreh=ry;wild.push(t)});
  HANDY.neu&&HANDY.ui.offen&&HANDY.neu();HANDY.geraet.schirmNeu()}
// ---------- Sicht: Stämme (Zylinder), Kronen und Büsche (Kugeln), Hochsitz, andere Stücke ----------
function kugel(a,d,len,c,r){const ox=c.x-a.x,oy=c.y-a.y,oz=c.z-a.z,t=ox*d.x+oy*d.y+oz*d.z;if(t<0||t>len)return false;return ox*ox+oy*oy+oz*oz-t*t<r*r}
function sicht(von,nach,ziel){const d=nach.clone().sub(von),len=d.length();d.multiplyScalar(1/len);const hx=d.x,hz=d.z,q=hx*hx+hz*hz;
  for(const s of staemme){const t=kl(((s.x-von.x)*hx+(s.z-von.z)*hz)/(q||1),0,len-.3),x=von.x+hx*t-s.x,zz=von.z+hz*t-s.z,y=von.y+d.y*t;if(x*x+zz*zz<s.r*s.r&&y<s.h&&y>0)return false}
  for(const k of kronen)if(kugel(von,d,len-.25,k.c,k.r))return false;
  const strahl=new THREE.Ray(von,d),treff=V(0,0,0);for(const k of kisten)if(strahl.intersectBox(k,treff)&&treff.distanceTo(von)<len-.25)return false;
  for(const w of wild)if(w!==ziel){if(kugel(von,d,len-.3,w.kern,w.r))return false}
  // eigener Körper verdeckt das eigene Stück nicht; Boden
  return nach.y>-.05}
// ---------- Licht nach Tageszeit ----------
const L={hell:1,farbe:0xffffff};let lichtKey='';
function licht(){const t=Q.zeit,s=Q.sonne(t.monat),m=t.min,key=t.monat+'|'+Math.floor(m/5);if(key===lichtKey)return;lichtKey=key;
  const rein=kl((m-(s.auf-50))/90,0,1),raus=kl(((s.unter+50)-m)/90,0,1),h=Math.min(rein,raus);       // 0 Nacht … 1 Tag
  const daemmer=h>.02&&h<.98,winter=[12,1,2].includes(t.monat);
  L.hell=.1+.9*h;L.farbe=h<.15?0x8ea6d8:daemmer?0xffc08a:0xfff2de;
  himmel.color.set(h<.15?0x6a80b8:daemmer?0xd8b8b8:0xffffff);himmel.intensity=.3+.52*h;sonne.color.set(L.farbe);sonne.intensity=.07+.75*h;
  const c=scene.background;c.set(0x070b16).lerp(new THREE.Color(daemmer?0x9a7a86:0xa9c2d2),h<.5?h*2:1);if(daemmer)c.lerp(new THREE.Color(0xd09a78),.3);scene.fog.color.copy(c);
  bodenM.material.color.set(winter?0xc9d0d4:[10,11].includes(t.monat)?0xd8c496:[3].includes(t.monat)?0xd0c8a0:0xffffff)}
// ---------- Gehen und Umsehen ----------
const G={x:0,y:0},taste={};
function umsehen(dx,dy){PL.yaw+=dx*.0042;PL.pitch=kl(PL.pitch+dy*.0042,-1.2,1.0)}
function aufbaumen(){PL.sitz=!PL.sitz;if(PL.sitz){PL.x=SITZ.x;PL.z=SITZ.z;PL.yaw=.15;PL.pitch=-.12}else{PL.x=SITZ.x;PL.z=SITZ.z+2.4}}
const nahSitz=()=>Math.hypot(PL.x-SITZ.x,PL.z-SITZ.z)<4;
let schritt=0;
function takt(dt,gehtEs){licht();
  let fx=G.x+((taste.KeyD||taste.ArrowRight)?1:0)-((taste.KeyA||taste.ArrowLeft)?1:0),fz=G.y+((taste.KeyS||taste.ArrowDown)?1:0)-((taste.KeyW||taste.ArrowUp)?1:0);
  if(gehtEs&&!PL.sitz&&(fx||fz)){const l=Math.max(1,Math.hypot(fx,fz)),v=4*dt/l,c=Math.cos(PL.yaw),s=Math.sin(PL.yaw);PL.x=kl(PL.x+(fx*c+fz*s)*v,-70,70);PL.z=kl(PL.z+(fz*c-fx*s)*v,-95,70);schritt+=dt*7;
    for(const t of staemme){const dx=PL.x-t.x,dz=PL.z-t.z,d=Math.hypot(dx,dz),r=t.r+.35;if(d<r&&d>1e-4){PL.x=t.x+dx/d*r;PL.z=t.z+dz/d*r}}}
  camera.position.set(PL.x,PL.sitz?4.35:1.62+Math.sin(schritt)*.025,PL.z);camera.rotation.set(PL.pitch,PL.yaw,0);camera.updateMatrixWorld();
  for(const w of wild){w.mixer&&w.mixer.update(dt*.8);w.messen()}}
function empfang(){const tief=frei(PL.x,PL.z)?0:Math.sqrt((PL.x/27)**2+((PL.z+14)/58)**2)-1;return frei(PL.x,PL.z)?((PL.x/27)**2+((PL.z+14)/58)**2<.55?4:3):tief<.25?2:tief<.9?1:0}
// Platzhalter fürs Selbstbild (die echte Figur kommt beim Zusammenführen)
let fig=null;
function ich(){if(fig)return fig;fig=new THREE.Group();const m=c=>new THREE.MeshLambertMaterial({color:c}),t=(geo,mt,y)=>{const q=new THREE.Mesh(geo,mt);q.position.y=y;fig.add(q)};
  t(new THREE.SphereGeometry(.135,20,16),m(0xc9a486),-.03);t(new THREE.ConeGeometry(.19,.14,20),m(0x3f4a2a),.13);t(new THREE.CylinderGeometry(.19,.26,.62,18),m(0x55602f),-.50);t(new THREE.CylinderGeometry(.07,.08,.12,12),m(0xc9a486),-.17);
  fig.visible=false;scene.add(fig);return fig}
// ---------- Bild einer Wildkamera: Szene mit den Wildmodellen, nachts wie Infrarot ----------
const KW=480,KH=300,rt=new THREE.WebGLRenderTarget(KW,KH),kcam=new THREE.PerspectiveCamera(48,KW/KH,.1,200),ir=new THREE.PointLight(0xffffff,0,26,1.4),pool={};scene.add(ir);ir.visible=false;
// Kameras am Lichtungsrand, Blick zum Waldrand
const STAND={k1:[-19,-20,-31,-23],k2:[18,-36,30,-41],k3:[-17,14,-29,17],k4:[18,18,29,21]};
function kamerabild(b,nacht){if(!wild.length)return null;const r=Q.zufall('kb'+b.seed),[px,pz,zx,zz]=STAND[b.kam],ri=V(zx-px,0,zz-pz).normalize(),quer=V(-ri.z,0,ri.x);
  kcam.position.set(px,1.35+r()*.25,pz);const d=3.2+r()*1.6,mitte=kcam.position.clone().addScaledVector(ri,d);kcam.lookAt(mitte.x,.55,mitte.z);
  const benutzt={},L2=[];b.arten.forEach((a,i)=>{const n=benutzt[a]=(benutzt[a]||0)+1,k=a+n;const t=pool[k]||(pool[k]=TIERE.mach(a,77+n));
    const q=(i-(b.arten.length-1)/2)*1.7+(r()-.5)*1.3;t.g.position.set(mitte.x+quer.x*q+ri.x*(r()-.3)*1.6,0,mitte.z+quer.z*q+ri.z*(r()-.3)*1.6);
    const verdeckt=()=>staemme.some(s=>{const dx=t.g.position.x-kcam.position.x,dz=t.g.position.z-kcam.position.z,u=((s.x-kcam.position.x)*dx+(s.z-kcam.position.z)*dz)/(dx*dx+dz*dz);return u>0&&u<1&&Math.hypot(kcam.position.x+dx*u-s.x,kcam.position.z+dz*u-s.z)<s.r+.45});
    for(let v=1;v<9&&verdeckt();v++){const w=(v%2?1:-1)*Math.ceil(v/2)*.35;t.g.position.x+=quer.x*w*v;t.g.position.z+=quer.z*w*v}
    t.g.rotation.y=Math.atan2(quer.x,quer.z)+(r()<.5?0:Math.PI)+(r()-.5)*1.3;t.mixer&&t.mixer.update(r()*4);scene.add(t.g);L2.push(t)});
  const alt={h:himmel.intensity,hc:himmel.color.getHex(),s:sonne.intensity,bg:scene.background.getHex(),fc:scene.fog.color.getHex(),n:scene.fog.near,f:scene.fog.far};
  const zeigen=wild.map(w=>w.g.visible);wild.forEach(w=>w.g.visible=false);const figV=fig&&fig.visible;if(fig)fig.visible=false;
  if(nacht){himmel.intensity=.10;sonne.intensity=0;scene.background.set(0x030303);scene.fog.color.set(0x030303);scene.fog.near=5;scene.fog.far=22;ir.visible=true;ir.intensity=2.0;ir.position.copy(kcam.position)}
  else{himmel.color.set(0xffffff);himmel.intensity=.85;sonne.intensity=.75;scene.background.set(0xa9c2d2);scene.fog.color.set(0xa9c2d2);scene.fog.near=50;scene.fog.far=170}
  const px4=new Uint8Array(KW*KH*4);renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,kcam);renderer.readRenderTargetPixels(rt,0,0,KW,KH,px4);renderer.setRenderTarget(null);
  L2.forEach(t=>scene.remove(t.g));wild.forEach((w,i)=>w.g.visible=zeigen[i]);if(fig)fig.visible=figV;ir.visible=false;
  himmel.intensity=alt.h;himmel.color.setHex(alt.hc);sonne.intensity=alt.s;scene.background.setHex(alt.bg);scene.fog.color.setHex(alt.fc);scene.fog.near=alt.n;scene.fog.far=alt.f;
  const c=document.createElement('canvas');c.width=KW;c.height=KH;const x=c.getContext('2d'),img=x.createImageData(KW,KH),o=img.data;
  for(let y=0;y<KH;y++)for(let xx=0;xx<KW;xx++){const i=((KH-1-y)*KW+xx)*4,j=(y*KW+xx)*4;let R=px4[i],Gr=px4[i+1],B=px4[i+2];
    if(nacht){const v=(xx/KW-.5)**2+(y/KH-.5)**2,g=kl((R*.35+Gr*.5+B*.15)*1.35*(1.1-v*1.7)+(r()-.5)*22+8,0,255);R=Gr=B=g}
    o[j]=R;o[j+1]=Gr;o[j+2]=B;o[j+3]=255}
  x.putImageData(img,0,0);return c.toDataURL('image/jpeg',.82)}
// Die Handykamera hellt dunkle Szenen auf (Sucher und Foto gleich)
function belichten(){if(L.hell>.6)return ()=>{};const h=himmel.intensity,s=sonne.intensity,f=scene.fog.far;himmel.intensity=h+(1-L.hell)*.75;sonne.intensity=s+(1-L.hell)*.25;return ()=>{himmel.intensity=h;sonne.intensity=s;scene.fog.far=f}}
Object.assign(Q.welt,{belichten,wild:()=>wild,sicht,empfang,ort:()=>({x:PL.x,z:PL.z,aufSitz:PL.sitz}),umsehen,licht:()=>(licht(),L),ich,kamerabild});
return {renderer,scene,camera,PL,SITZ,G,taste,takt,umsehen,aufbaumen,nahSitz,wildHolen,wild,licht};
})();
