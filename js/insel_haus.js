'use strict';
// ===================== Insel (Test): neue Jagdhütte und neues Schlachthaus – NUR im Testordner, nicht im Revier =====================
// Die begehbare Jagdhütte (haus_basis.js) ersetzt die alte Lodge samt Innenraum. Das Schlachthaus (Modell „eigenes“) ersetzt das alte Haus und seinen Innenraum;
// Haken, Kühlhaus, Zerwirken und Verkauf kommen unverändert aus js/wildkammer.js (WK.hooks, WK.lager – der Spielstand ändert sich nicht).
// Futter-Bestellung, Futter- und Holz-Palette bleiben an ihrem Platz: Schuppen und ein Schleppdach ersetzen den alten Anbau.
const INSELHAUS=(()=>{
const L=ISLE.lodge,H=HAUSBASIS({bereit:()=>true}),{neu,FL,KLEIN,frei}=H,K=KIRRUNG;
// ---------- Schlachthaus ----------
const HK=[-2.3,-1.35,-.4,.55],HKY=2.2,HKZ=-.55;                              // Haken im Modell
const e=neu({id:'schlachthaus',typ:'eigenes',name:'Schlachthaus',x:L.x+14,z:L.z-.4,festY:true,tore:{tor_links:1,tor_rechts:1},innen:[-3.3,3.3,-2.4,2.3]});H.schlachthaus=e;
e.fort=()=>[1,1,1];
WK_FOOT.rects=[];const TUER=e.x-.9-L.x,FERN=1e6;WK_FOOT.z1=3.2;WK_FOOT.doorX=FERN;                           // keine alte Tür zum Hineinspringen; für „Ladung ablegen?“ gilt kurz die neue
{const _d=vehDismount;vehDismount=function(){WK_FOOT.doorX=TUER;try{return _d.apply(this,arguments)}finally{WK_FOOT.doorX=FERN}}}
WK.ext=new THREE.Group();WK.ext.name='ins_ohneSchlachthaus';WK.int=new THREE.Group();WK.hookG=new THREE.Group();WK.int.add(WK.hookG);isleG.add(WK.ext);isleG.add(WK.int);WK.int.visible=false;
const hg=new THREE.Group();hg.name='ins_haken';e.G.add(hg);
// Höhe nach dem höchsten Punkt des Bodens, darunter ein Sockel und vorn eine Rampe
function sockel(){let hi=-1e9,lo=1e9;for(let a=-3.7;a<=3.7;a+=1.85)for(let b=-2.8;b<=3.4;b+=1.55){const p=e.welt(a,b),y=heightAt(p.x,p.z);hi=Math.max(hi,y);lo=Math.min(lo,y)}e.y=hi-.02;H.stellen(e);
  const mat=new THREE.MeshStandardMaterial({color:0x8d8a84,roughness:.95,metalness:0});if(hi-lo>.08){const t=hi-lo+.25,m=new THREE.Mesh(new THREE.BoxGeometry(7.3,t,5.3),mat);m.position.y=-t/2+.03;m.receiveShadow=true;e.G.add(m)}
  const v=e.welt(-.9,4.6),ab=heightAt(v.x,v.z)-e.y;if(ab<-.1){const l=Math.min(4,Math.max(1.2,-ab*3.2)),w=e.welt(-.9,3.38+l),yb=heightAt(w.x,w.z)-e.y,x0=-2,x1=.2,z0=2.9,z1=3.38+l,u=Math.min(yb,0)-.3;e.rampe={x0,x1,z0:3.3,z1,y0:.02,y1:yb+.02};
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([x0,.03,z0,x1,.03,z0,x1,yb+.02,z1,x0,yb+.02,z1,x0,u,z0,x1,u,z0,x1,u,z1,x0,u,z1],3));q.setIndex([0,3,2,0,2,1,0,4,7,0,7,3,1,2,6,1,6,5]);const n=q.toNonIndexed();n.computeVertexNormals();const m=new THREE.Mesh(n,mat);m.receiveShadow=true;e.G.add(m)}}
e.beiNah=()=>hakenBauen();
function hakenBauen(){if(!e.A)return;while(hg.children.length)hg.remove(hg.children[0]);WK.models=[];
  WK.hooks.forEach((it,i)=>{if(!it)return;const m=wkModel(it,'haken');if(!m)return;hg.add(m.g);e.G.updateMatrixWorld(true);
    if(typeof HALTUNG!=='undefined'&&HALTUNG.anHaken)try{if(HALTUNG.anHaken(m,it,{x:HK[i],y:HKY,z:HKZ,ry:0},.02,.95)){m.g.updateMatrixWorld(true);WK.models[i]={m,it,bb:wkBox(m.g)};return}}catch(x){console.warn('Haltung Haken',x)}
    wkLook(m,it);e.G.updateMatrixWorld(true);let bb=wkBox(m.g);const h=bb.max.y-bb.min.y;if(h>1.72){m.g.scale.multiplyScalar(1.72/h);m.g.updateMatrixWorld(true);bb=wkBox(m.g)}
    const w=new THREE.Vector3((bb.min.x+bb.max.x)/2,bb.max.y,(bb.min.z+bb.max.z)/2);hg.worldToLocal(w);m.g.position.x+=HK[i]-w.x;m.g.position.y+=HKY-.05-w.y;m.g.position.z+=HKZ-w.z;m.g.updateMatrixWorld(true);WK.models[i]={m,it,bb:wkBox(m.g)}});hg.traverse(o=>{o.castShadow=false})}
wkHooksBuild=function(){hakenBauen()};
// Das Fenster öffnet dort, wo man steht: zum Haken drehen, das Stück links im Bild
{const _o=wkOvOpen;wkOvOpen=function(i){if(!isIsle())return _o.apply(this,arguments);WK.ov=true;WK.sel=i;document.body.classList.add('wkov');document.getElementById('wkOv').style.display='block';try{if(typeof pcUnlock==='function')pcUnlock(true)}catch(x){}WK.view={x:PL.x,z:PL.z};
  if(i>=0&&H.drin===e){const w=e.welt(Math.min(2.4,HK[i]+.75),1.75),k=e.welt(HK[i],HKZ);PL.x=w.x;PL.z=w.z;cam.position.x=w.x;cam.position.z=w.z;yaw=Math.atan2(-(k.x-w.x),-(k.z-w.z))-.32;pitch=-.16;WK.view=w}wkOvRender()}}
const fz=()=>FZ.list.filter(f=>f.ready&&f.owned&&!f.driving&&wkAufQ(f.id).length&&fzDist(f,e.x,e.z)<14);
function aufhaengen(){let n=0,voll=false;const an=it=>{const i=wkHookFree();if(i<0){voll=true;return false}wkToHook(it,i);n++;return true};
  if(WK.carry){const it=WK.carry;if(an(it)){WK.carry=null;wkHud()}}for(const f of fz())for(const it of wkAufQ(f.id)){if(!an(it))break;WK.ql.splice(WK.ql.indexOf(it),1)}
  wkQuadLook();if(n){msg(n+(n>1?' Stücke hängen':' Stück hängt')+' am Haken – ab jetzt gekühlt'+(voll?'. Alle Haken sind belegt, der Rest bleibt.':''),3.2);saveSoon('abladen')}else msg('Alle Haken belegt – erst zerwirken oder verkaufen',2.6)}
H.ziele.push(()=>{if(K.carry||Math.hypot(PL.x-e.x,PL.z-e.z)>9)return [];const A=[],F=fz(),n=(WK.carry?1:0)+F.reduce((s,f)=>s+wkAufQ(f.id).length,0);
  if(n)A.push({label:n>1?'Wild aufhängen ('+n+')':(WK.carry||wkAufQ(F[0].id)[0]).name+' aufhängen',tun:aufhaengen});
  if(H.drin===e&&!WK.carry){const s=H.stelle(e,HK.map((x,i)=>({x,z:HKZ,r:2.6,i})).filter(q=>WK.hooks[q.i]).concat([{x:-2.75,z:-1.8,r:2.2,lager:1},{x:2.35,z:-.2,r:1.9,tisch:1}]));
    if(s&&s.i!=null)A.push({label:'Haken '+(s.i+1)+': '+WK.hooks[s.i].name+' zerwirken',tun:()=>wkOvOpen(s.i)});else if(s&&s.tisch&&WK.hooks.some(Boolean))A.push({label:'Zerwirken',tun:()=>wkOvOpen(WK.hooks.findIndex(Boolean))});else if(s)A.push({label:'Kühlhaus: Lager und Verkauf',tun:()=>wkOvOpen(-1)})}
  return A});
// ---------- Futter-Schuppen und Dach über der Futter-Palette (statt des alten Anbaus) ----------
const S=K.palette,G=K.lager;neu({id:'schuppen',typ:'schuppen',name:'Schuppen',x:L.x+S[0],z:L.z+S[1]-2.6});
KLEIN.push([L.x+G.x,L.z+G.z,G.w/2+.35,G.d/2+.3]);
function dach(){const g=new THREE.Group(),y0=heightAt(L.x+G.x,L.z+G.z),w=G.w/2+.3,d=G.d/2+.3,h=2.55,n=2.15,P=[],N=[],C=[],HOLZ=new THREE.Color(0x7a5a3c),DACH=new THREE.Color(0x6a5a4a);
  const bx=(c,a,b,t,x,y,z,rx)=>{const q=new THREE.BoxGeometry(a,b,t).toNonIndexed();if(rx)q.rotateX(rx);q.translate(x,y,z);P.push(...q.attributes.position.array);N.push(...q.attributes.normal.array);for(let i=0;i<q.attributes.position.count;i++)C.push(c.r,c.g,c.b)};   // alles in einem Netz = ein Zeichenaufruf
  for(const [x,z,q] of [[-w,-d,n],[w,-d,n],[-w,d,h],[w,d,h]])bx(HOLZ,.12,q+.4,.12,x,q/2-.2,z);bx(HOLZ,2*w+.3,.12,.12,0,h,d);bx(HOLZ,2*w+.3,.12,.12,0,n,-d);bx(DACH,2*w+.7,.06,2*d+.9,0,(h+n)/2+.12,0,-Math.atan2(h-n,2*d));
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));const netz=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92}));netz.castShadow=netz.receiveShadow=true;g.add(netz);
  g.position.set(L.x+G.x,y0,L.z+G.z);g.name='ins_futterdach';
  const s=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.42),new THREE.MeshBasicMaterial({map:signTex(['FUTTER','Bestellung · Palette'],512,160,'#2a1d12','#e8c98a')}));s.position.set(0,h-.05,d+.08);g.add(s);isleG.add(g);
  SCHNEEFREI.quellen.push(()=>[{key:'ins_futterdach',G:g,modell:g}]);return g}
// ---------- Einmal aufstellen, sobald die Insel steht; dann langsam nachsehen ----------
let da=false,t=0;
function platz(){const im=o=>H.grund(e,o.x,o.z,1.5);for(const z of [-.4,-9.5,9.5]){e.z=L.z+z;if(!BAU.obj.some(im))break}WK_FOOT.z1=e.z-L.z+3.6;   // steht dort ein alter Hochsitz: ausweichen
  sockel();for(const w of K.ware)if(H.grundAn(w.x,w.z,.1)&&Math.hypot(w.x-L.x-G.x,w.z-L.z-G.z)>2){w.x=L.x+3;w.z=L.z+3+Math.random()*2;w.h=0;K.dirty=true}}
// Die vielen Bretter der beiden Futter-Paletten werfen keinen eigenen Schatten (sie liegen unter dem Dach) – spart rund 30 Zeichenaufrufe
let still=0;function ruhig(){for(const [x,z] of [S,[G.x,G.z]])for(const g of isleG.children)if(!g.userData.insStill&&Math.abs(g.position.x-L.x-x)<.05&&Math.abs(g.position.z-L.z-z)<.05&&g.name!=='ins_futterdach'){g.userData.insStill=true;still++;g.traverse(o=>{if(o.isMesh)o.castShadow=false})}}
function langsam(){if(!da){da=true;platz();dach();try{H.fahrzeugeFrei()}catch(x){}}if(still<2)ruhig();H.trophaeenTakt();hg.visible=!!(e.nah&&e.nah.visible)&&Math.hypot(cam.position.x-e.x,cam.position.z-e.z)<(H.drin===e?99:20)}
{const _u=updateAnimals;updateAnimals=function(dt){const r=_u.apply(this,arguments);if((t-=dt)<0&&started&&isIsle()){t=.5;langsam()}return r}}
{const _r=renderer.render;renderer.render=function(s,c){if(s!==scene||c!==cam||!started||!isIsle())return _r.apply(this,arguments);H.wildSicht();try{return _r.apply(this,arguments)}finally{H.wildZurueck()}}}
{const _g=grassFilter;grassFilter=function(x,z){if(isIsle()&&H.grundAn(x,z,.35))return 0;return _g.apply(this,arguments)}}
// ---------- Texte: aus der Lodge ist die Jagdhütte geworden ----------
const text=s=>s.replace(/Lodge/g,'Jagdhütte').replace(/ins Schlachthaus bringen/g,'zum Schlachthaus bringen');
for(const q of STUT_STEPS)for(const k of ['t','d','pc'])if(typeof q[k]==='string')q[k]=text(q[k]);
{const _m=msg;msg=function(s,d){return _m(typeof s==='string'?text(s):s,d)}}
const nur=n=>{if(n.nodeType===3){if(n.data.includes('Lodge'))n.data=text(n.data)}else if(n.nodeType===1&&!/^(SCRIPT|STYLE)$/.test(n.tagName)&&!n.closest('#tl,#tlNews,#tlOv')&&n.textContent.includes('Lodge'))for(const k of n.childNodes)nur(k)};
nur(document.body);new MutationObserver(A=>{for(const m of A){for(const n of m.addedNodes)nur(n);if(m.type==='characterData')nur(m.target)}}).observe(document.body,{childList:true,characterData:true,subtree:true});
return Object.assign(H,{text,e,HK})})();
