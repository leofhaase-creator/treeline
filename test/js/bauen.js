'use strict';
// ===================== Bauen (Update 12/2026) =====================
// Holz kaufen (Pakete, Lieferung auf die Holz-Palette vor dem Schuppen), Holz NUR mit Fahrzeugen transportieren (Quad/Carry/Truck),
// Baupläne kaufen (je Objekt ein Plan, gilt für beliebig viele Bauten), Knopf „Planen“ (PC: Taste P): Objekt blau/rot vor dem Spieler,
// verschieben (gehen/umsehen, Näher/Weiter) und drehen, „Bauen“ → Baustelle (blaue Umrandung bleibt). Holz an der Baustelle abladen → wird verbaut,
// das Objekt wächst Bauteil für Bauteil von unten nach oben (Dreiecke sind in den Modellen danach sortiert, s. werkzeuge/bau_modelle/bau.mjs).
// Fertige Hochsitze: aufbaumen, Sicht, Schießen wie an den Kanzeln (Wild kommt vor den Hochsitz). Futterschale/Salzlecke: Futterstellen der Kirrung (KIRRUNG.stelleNeu).
// Spielstand: Feld s.bauen (SAVE_V 8); Inhalt gebauter Futterstellen in s.kirrung.stellen. Globaler Name: BAU.
const BAU=(()=>{
// Liste 3: Augenhöhe Ansitzturm 6,95 → 7,15 (saß zu tief), Hoher Ansitzturm 7,2 → 6,7 (saß unter dem Dach)
// eye/ladder: Modell-Koordinaten (Front = −z, Leiter hinten +z); zone: [Abstand vor dem Sitz, Halbachse, –, Mindestabstand Wild]
const TYP={
  salzlecke:{name:'Salzlecke',kurz:'Pfahl für einen Salzleckstein – lockt Reh, Rot- und Damwild',art:'salz',holz:2,plan:150,node:'bau_hs'},
  schale:{name:'Futterschale',kurz:'Kirrung zum Befüllen mit Futter',art:'schale',holz:4,plan:250,node:'bau_hs'},
  hs_wellblech:{name:'Ansitz Wellblech',kurz:'offener Ansitz, Sitz 3,4 m hoch',art:'hochsitz',holz:12,plan:600,node:'bau_hs',eye:[0,4.75,-.45],ladder:[0,0,2.4],zone:[45,30,12],waende:true},
  hs_spitzdach:{name:'Hochsitz Spitzdach',kurz:'mit Dach und Brüstung, Sitz 3,4 m hoch',art:'hochsitz',holz:16,plan:900,node:'bau_hs',eye:[0,4.75,-.45],ladder:[0,0,2.4],zone:[50,33,12],waende:true},
  turm:{name:'Ansitzturm',kurz:'Sitz 5,7 m hoch, weiter Blick',art:'hochsitz',holz:24,plan:1400,node:'bau_turm',eye:[0,7.15,.1],ladder:[0,0,2.0],zone:[70,44,20]},
  turm_hoch:{name:'Hoher Ansitzturm',kurz:'Sitz 6 m hoch, sehr weiter Blick',art:'hochsitz',holz:30,plan:2000,node:'bau_turm',eye:[0,6.7,.1],ladder:[0,0,2.0],zone:[90,54,25]}};
const REIHE=['salzlecke','schale','hs_wellblech','hs_spitzdach','turm','turm_hoch'];
const PAKETE=[[5,120],[10,220],[20,400]];          // [Holz, Preis $]
const PAL_MAX=40;                                    // Holz auf der Palette vor dem Schuppen
const LAD={quad:4,carry:10,truck:16};               // Holz je Fuhre
const KG_HOLZ=20;
const PAL={x:24.2,z:4.6};                            // Lodge-Koordinaten, vor dem Anbau des Schuppens
const B={plaene:[],holz:0,lad:{},stapel:[],obj:[],next:1,sitz:null,prevCur:null,ov:null,ovObj:null,frage:false,plan:null,dirty:true,TYP,LAD,PAL_MAX,PAKETE};
const lw=(lx,lz)=>({x:ISLE.lodge.x+lx,z:ISLE.lodge.z+lz});
const palW=()=>lw(PAL.x,PAL.z);
const insel=()=>typeof isIsle==='function'&&isIsle()&&!!ISLE.lodge;
const fmt=n=>typeof fmtD==='function'?fmtD(n):n+' $';
const save=w=>{try{saveSoon(w)}catch(e){}};
// ---------- Forschung (Story-Modus): Pläne gesperrt bis zum Knoten ----------
try{if(typeof TLPROG!=='undefined'&&TLPROG.knotenNeu){
  TLPROG.knotenNeu({id:'bau_hs',ast:'ausr',col:7,lv:5,fp:2,name:'Hochsitzbau',text:'Baupläne für Salzlecke, Futterschale und Hochsitze kaufen und selbst bauen.',dinge:{bauplan:['salzlecke','schale','hs_wellblech','hs_spitzdach']}});
  TLPROG.knotenNeu({id:'bau_turm',ast:'ausr',col:7,lv:12,fp:3,req:['bau_hs'],name:'Turmbau',text:'Baupläne für Ansitztürme: höher sitzen, weiter sehen.',dinge:{bauplan:['turm','turm_hoch']}})}}catch(e){}
const sperre=t=>{try{return typeof TLPROG!=='undefined'?TLPROG.sperre('bauplan',t):null}catch(e){return null}};
// ---------- Modelle ----------
const M={};const HZ={g2:null,g4:null,mat:null,ok:false};
function cleanM(root){root.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;const m=o.material;if(m){if(m.map&&THREE.sRGBEncoding)m.map.encoding=THREE.sRGBEncoding;m.metalness=0;m.needsUpdate=true}
  if(o.geometry&&!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()})}
function laden(typ){if(M[typ])return M[typ];const e=M[typ]={ready:false,scene:null};
  try{new THREE.GLTFLoader().load(WK_BASIS+'models/bauen/'+typ+'.glb',g=>{cleanM(g.scene);g.scene.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g.scene);
    e.scene=g.scene;e.hx=Math.max(.15,(b.max.x-b.min.x)/2);e.hz=Math.max(.15,(b.max.z-b.min.z)/2);e.h=b.max.y-b.min.y;e.r=Math.hypot(e.hx,e.hz)*.8;e.ready=true;B.dirty=true},undefined,err=>{console.warn('Bau-Modell fehlt',typ,err);e.fail=true})}catch(x){e.fail=true}
  return e}
function holzLaden(){if(HZ.loading)return;HZ.loading=true;
  try{new THREE.GLTFLoader().load(WK_BASIS+'models/bauen/holz.glb',g=>{g.scene.traverse(o=>{if(!o.isMesh)return;if(o.material&&o.material.map&&THREE.sRGBEncoding)o.material.map.encoding=THREE.sRGBEncoding;
      if(o.name.indexOf('plank_02')===0||o.parent&&o.parent.name.indexOf('plank_02')===0){HZ.g2=o.geometry;HZ.mat=o.material}if(o.name.indexOf('plank_04')===0||o.parent&&o.parent.name.indexOf('plank_04')===0)HZ.g4=o.geometry});
    if(HZ.mat){HZ.mat.metalness=0;HZ.ok=true}B.dirty=true;B.holzKey=null},undefined,()=>{})}catch(e){}}
// Holzstapel: n Lagen Bretter (lang = Palette/Boden 1,9 m, sonst 1,2 m für Fahrzeuge), Bretter längs z
const HFALL=new THREE.MeshStandardMaterial({color:0xa98a5e,roughness:.95});
function holzStapel(n,kurz,proLage,breite){const G=new THREE.Group();if(n<=0)return G;
  const geo=(kurz?HZ.g4:HZ.g2)||new THREE.BoxGeometry(kurz?.18:.26,.04,kurz?1.2:1.9),mat=HZ.mat||HFALL;
  if(!geo.boundingBox)geo.computeBoundingBox();const bb=geo.boundingBox,d=Math.max(.02,bb.max.y-bb.min.y)*.92,y0=-bb.min.y;
  const im=new THREE.InstancedMesh(geo,mat,n*proLage),m=new THREE.Object3D();let i=0,sd=n*7+proLage;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  for(let l=0;l<n;l++)for(let k=0;k<proLage;k++){m.position.set(-breite/2+(k+.5)*breite/proLage+(rnd()-.5)*.03,y0+l*d,(rnd()-.5)*.08);m.rotation.set(0,(rnd()-.5)*.05+(rnd()<.5?Math.PI:0),0);m.updateMatrix();im.setMatrixAt(i++,m.matrix)}
  im.castShadow=im.receiveShadow=true;G.add(im);G.userData.h=n*d;return G}
// ---------- Materialien für Umrandung ----------
const GM={ok:new THREE.MeshBasicMaterial({color:0x4aa8ff,transparent:true,opacity:.2,depthWrite:false,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:2}),
  bad:new THREE.MeshBasicMaterial({color:0xff4a3a,transparent:true,opacity:.24,depthWrite:false,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:2}),
  lok:new THREE.LineBasicMaterial({color:0x8fd0ff,transparent:true,opacity:.85}),lbad:new THREE.LineBasicMaterial({color:0xff7a6a,transparent:true,opacity:.9})};
function kanten(typ){const e=M[typ];if(e.kanten)return e.kanten;e.kanten=[];e.scene.traverse(o=>{if(o.isMesh)e.kanten.push({geo:new THREE.EdgesGeometry(o.geometry,32),m:o.matrixWorld.clone()})});return e.kanten}
function geist(typ,bad){const e=M[typ],G=new THREE.Group();
  e.scene.traverse(o=>{if(!o.isMesh)return;const m=new THREE.Mesh(o.geometry,bad?GM.bad:GM.ok);o.matrixWorld.decompose(m.position,m.quaternion,m.scale);m.renderOrder=2;G.add(m)});
  for(const k of kanten(typ)){const l=new THREE.LineSegments(k.geo,bad?GM.lbad:GM.lok);k.m.decompose(l.position,l.quaternion,l.scale);l.renderOrder=3;G.add(l)}
  G.userData.bad=!!bad;return G}
function geistFarbe(G,bad){if(G.userData.bad===bad)return;G.userData.bad=bad;G.traverse(o=>{if(o.isLineSegments)o.material=bad?GM.lbad:GM.lok;else if(o.isMesh)o.material=bad?GM.bad:GM.ok})}
// echtes Modell, Baufortschritt über drawRange (eigene Geometrie-Hülle je Baustelle, Puffer geteilt)
function geoHuelle(g){const n=new THREE.BufferGeometry();for(const k in g.attributes)n.setAttribute(k,g.attributes[k]);n.setIndex(g.index);n.userData=g.userData;n.boundingSphere=g.boundingSphere;n.boundingBox=g.boundingBox;return n}
function echt(typ,fertig){const e=M[typ],G=e.scene.clone(true);G.userData.teile=[];
  G.traverse(o=>{if(!o.isMesh)return;if(!fertig){o.geometry=geoHuelle(o.geometry);G.userData.teile.push(o)}});return G}
function fortschritt(G,p){for(const o of G.userData.teile){const K=o.geometry.userData&&o.geometry.userData.bau,n=o.geometry.index?o.geometry.index.count:0;let c=0;
  if(K&&K.length){for(const [k,e] of K){if(k<=p+1e-6)c=e*3;else break}}else c=Math.floor(n*p/3)*3;o.geometry.setDrawRange(0,p>=1?Infinity:c);o.visible=c>0||p>=1}}
// ---------- Lage / Prüfung ----------
const fwd=y=>({x:-Math.sin(y),z:-Math.cos(y)});
function proben(typ,x,z,yaw){const e=M[typ],c=Math.cos(yaw),s=Math.sin(yaw),L=[];
  for(const [a,b] of [[0,0],[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1],[-1,0],[1,0]]){const lx=a*e.hx,lz=b*e.hz;L.push({x:x+lx*c+lz*s,z:z-lx*s+lz*c})}return L}
function boden(typ,x,z,yaw){let h=1e9;for(const p of proben(typ,x,z,yaw))h=Math.min(h,heightAt(p.x,p.z));return h}
function inWK(x,z,m){if(typeof WK_FOOT==='undefined'||!ISLE.lodge)return false;const lx=x-ISLE.lodge.x-0,lz=z-ISLE.lodge.z;
  for(const r of WK_FOOT.rects)if(lx>r[0]-m&&lx<r[1]+m&&lz>r[2]-m&&lz<r[3]+m)return true;return false}
function gueltig(typ,x,z,yaw,ohne){const e=M[typ],T=TYP[typ];if(!e||!e.ready)return 'lädt …';const P=proben(typ,x,z,yaw);let hmin=1e9,hmax=-1e9;
  for(const p of P){const h=heightAt(p.x,p.z);hmin=Math.min(hmin,h);hmax=Math.max(hmax,h);if(h<1.0)return 'Wasser'}
  const L=ISLE.lodge;if(Math.hypot(x-L.x,z-L.z)<26)return 'Hof und Wege an der Lodge';
  for(const p of P){if(typeof lodgeFootW==='function'&&lodgeFootW(p.x,p.z,1.2))return 'Lodge';if(inWK(p.x,p.z,1))return 'Schlachthaus'}
  for(const k of ISLE.kanz)if(Math.hypot(k.x-x,k.z-z)<e.r+5)return 'Kanzel im Weg';
  try{const st=KIRRUNG.stelle();if(Math.hypot(st.x-x,st.z-z)<e.r+3.5)return 'Kirrung im Weg'}catch(x){}
  {const p=palW();if(Math.hypot(p.x-x,p.z-z)<e.r+2.2)return 'Holz-Palette im Weg'}
  for(const o of B.obj){if(o===ohne)continue;const f=M[o.typ];if(Math.hypot(o.x-x,o.z-z)<e.r+(f&&f.ready?f.r:1.5)+.4)return 'Überlappt '+TYP[o.typ].name}
  for(const s of B.stapel)if(Math.hypot(s.x-x,s.z-z)<e.r+1.2)return 'Holzstapel im Weg';
  if(hmax-hmin>(T.art==='hochsitz'?1.3:.6))return 'Zu steil';
  if(typeof vehTree==='function')for(const p of P.slice(0,5))if(vehTree(p.x,p.z,.25))return 'Bäume im Weg';
  if(typeof vehTree==='function'&&vehTree(x,z,Math.min(e.hx,e.hz)*.9))return 'Bäume im Weg';
  return ''}
// ---------- Anzeige ----------
const S={pal:null,palStapel:null,stapel:new Map(),obj:new Map(),fz:{}};
function schild(lines){return new THREE.Mesh(new THREE.PlaneGeometry(.5,.3),new THREE.MeshBasicMaterial({map:signTex(lines,384,230,'#f3ead6','#2a1d12')}))}
function etikett(o){const T=TYP[o.typ],c=document.createElement('canvas');c.width=320;c.height=110;const x=c.getContext&&c.getContext('2d');
  if(x){x.fillStyle='rgba(16,22,30,.72)';x.strokeStyle='rgba(140,200,255,.8)';x.lineWidth=3;x.beginPath();if(x.roundRect)x.roundRect(4,4,312,102,18);else x.rect(4,4,312,102);x.fill();x.stroke();
    x.fillStyle='#d8efff';x.font='600 30px "Barlow Condensed",sans-serif';x.textAlign='center';x.fillText(T.name,160,44);x.font='700 38px "Barlow Condensed",sans-serif';x.fillStyle='#ffd77a';x.fillText('Holz '+o.holz+'/'+T.holz,160,90)}
  const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(3.2,1.1,1);s.renderOrder=5;return s}
function zeigeObj(o){const e=laden(o.typ);if(!e.ready)return;let v=S.obj.get(o.id);const T=TYP[o.typ];
  const key=(o.fertig?'f':'b')+'|'+o.x.toFixed(2)+'|'+o.z.toFixed(2)+'|'+o.yaw.toFixed(3);
  if(v&&v.key!==key){isleG.remove(v.G);S.obj.delete(o.id);v=null}
  if(!v){const G=new THREE.Group();G.position.set(o.x,boden(o.typ,o.x,o.z,o.yaw),o.z);G.rotation.y=o.yaw;isleG.add(G);G.updateMatrixWorld(true);
    v={key,G,real:echt(o.typ,o.fertig),geist:null,lab:null,labKey:''};G.add(v.real);
    if(!o.fertig){v.geist=geist(o.typ,false);G.add(v.geist);v.lab=etikett(o);v.lab.position.set(0,e.h+1,0);G.add(v.lab);v.labKey=o.holz;o.pv=o.pv==null?o.holz/T.holz:o.pv;fortschritt(v.real,o.pv)}
    S.obj.set(o.id,v);G.updateMatrixWorld(true);
    if(o.fertig&&T.art!=='hochsitz'&&typeof KIRRUNG!=='undefined'&&KIRRUNG.stelleNeu){const st=KIRRUNG.stelleNeu({id:o.id,typ:T.art,name:T.name,x:o.x,z:o.z,yaw:o.yaw,g:G,
      trogM:T.art==='schale'?{hl:e.hx,hw:e.hz,top:e.h}:null},!!o.neu);if(st&&T.art==='schale'&&!st.trogM)st.trogM={hl:e.hx,hw:e.hz,top:e.h};delete o.neu}}
  if(!o.fertig&&v.lab&&v.labKey!==o.holz){v.G.remove(v.lab);v.lab=etikett(o);v.lab.position.set(0,e.h+1,0);v.G.add(v.lab);v.labKey=o.holz}}
function sync(){if(!insel()||typeof isleG==='undefined')return;
  // Holz-Palette vor dem Schuppen
  if(!S.pal&&typeof WK!=='undefined'&&WK.ext&&typeof KIRRUNG!=='undefined'&&KIRRUNG.paletteMesh){const p=palW(),G=new THREE.Group();G.position.set(p.x,heightAt(p.x,p.z),p.z);isleG.add(G);S.pal=G;
    G.add(KIRRUNG.paletteMesh(2.4,1.2));const z=schild(['HOLZ','Nur mit Fahrzeug']);z.position.set(1.36,.95,0);z.rotation.y=Math.PI/2;G.add(z);
    const st=new THREE.Mesh(new THREE.BoxGeometry(.04,.95,.04),HFALL);st.position.set(1.36,.47,-.2);G.add(st)}
  if(S.pal){const key=B.holz+'|'+HZ.ok;if(S.pal.userData.k!==key){S.pal.userData.k=key;if(S.palStapel)S.pal.remove(S.palStapel);S.palStapel=holzStapel(B.holz,false,4,1.04);S.palStapel.rotation.y=Math.PI/2;S.palStapel.position.y=.105;S.pal.add(S.palStapel)}}
  // Holzstapel am Boden
  const ids=new Set(B.stapel.map(s=>s.id));for(const [id,g] of S.stapel)if(!ids.has(id)){isleG.remove(g);S.stapel.delete(id)}
  for(const s of B.stapel){let g=S.stapel.get(s.id);const key=s.n+'|'+HZ.ok;if(g&&g.userData.k!==key){isleG.remove(g);g=null}
    if(!g){g=holzStapel(s.n,false,4,1.04);g.userData.k=key;g.position.set(s.x,heightAt(s.x,s.z)+.02,s.z);g.rotation.y=s.ry||0;isleG.add(g);S.stapel.set(s.id,g)}}
  // Objekte und Baustellen
  const oid=new Set(B.obj.map(o=>o.id));for(const [id,v] of S.obj)if(!oid.has(id)){isleG.remove(v.G);S.obj.delete(id)}
  for(const o of B.obj)zeigeObj(o);
  fzSync()}
// Holz auf den Fahrzeugen
function fzSync(){if(typeof FZ==='undefined')return;for(const f of FZ.list){if(!f.g)continue;const n=B.lad[f.id]||0,key=n+'|'+HZ.ok;const g=fzLadeGruppe(f,'holz');if(g.userData.key===key)continue;g.userData.key=key;
  while(g.children.length)g.remove(g.children[0]);if(!n)continue;
  if(f.id==='quad'){const s=holzStapel(n,true,4,.72);s.position.set(0,.95,.71);g.add(s)}
  else{const b=f.t.bed,zs=b.z,zc=(zs[0]+zs[zs.length-1])/2,s=holzStapel(n,true,f.id==='truck'?6:5,f.id==='truck'?1.08:.9);s.position.set(b.x,b.y+.02,zc);g.add(s)}}}
// Liste 3: Ladeplatz für Holz auf den Fahrzeugen zeigen – Schild „Holz 8/16“ über der Ladung; liegt Holz in der Nähe, zeigt ein blauer Rahmen die leere Ladefläche
function ladeOrt(f){if(f.id==='quad')return {x:0,y:.95,z:.71,w:.82,l:.66};const b=f.t.bed,zs=b.z;return {x:b.x,y:b.y,z:(zs[0]+zs[zs.length-1])/2,w:f.id==='truck'?1.3:1.1,l:Math.abs(zs[zs.length-1]-zs[0])+(f.id==='truck'?1.1:.9)}}
function fzSchild(n,cap){const c=document.createElement('canvas');c.width=256;c.height=84;const x=c.getContext&&c.getContext('2d');
  if(x){x.fillStyle='rgba(16,22,30,.72)';x.strokeStyle=n?'rgba(255,215,122,.85)':'rgba(140,200,255,.85)';x.lineWidth=3;x.beginPath();if(x.roundRect)x.roundRect(4,4,248,76,16);else x.rect(4,4,248,76);x.fill();x.stroke();
    x.fillStyle=n?'#ffd77a':'#d8efff';x.font='700 40px "Barlow Condensed",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('Holz '+n+'/'+cap,128,44)}
  const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(1.5,.5,1);s.renderOrder=5;return s}
const RAHMEN_M=new THREE.LineBasicMaterial({color:0x8cc8ff,transparent:true,opacity:.95,depthTest:false}),RAHMEN_F=new THREE.MeshBasicMaterial({color:0x5aa8ff,transparent:true,opacity:.16,depthWrite:false});
function holzNahFz(f){if(holzAuf(f.id)||fremdLadung(f))return false;const p=palW();if(B.holz>0&&fzDist(f,p.x,p.z)<12)return true;return B.stapel.some(st=>st.n>0&&fzDist(f,st.x,st.z)<12)}
function fzInfo(){if(typeof FZ==='undefined')return;for(const f of FZ.list){if(!f.g||!f.owned)continue;const n=B.lad[f.id]||0,nah=!n&&holzNahFz(f),g=fzLadeGruppe(f,'holzInfo'),key=n+'|'+(nah?1:0);
  if(g.userData.key!==key){g.userData.key=key;while(g.children.length)g.remove(g.children[0]);const o=ladeOrt(f);
    if(n||nah){const s=fzSchild(n,LAD[f.id]||0);s.position.set(o.x,o.y+(n?(f.id==='quad'?1.0:1.15):.85),o.z);g.add(s)}
    if(nah){const bg=new THREE.BoxGeometry(o.w,.42,o.l),r=new THREE.LineSegments(new THREE.EdgesGeometry(bg),RAHMEN_M);r.position.set(o.x,o.y+.22,o.z);r.renderOrder=4;g.add(r);
      const m=new THREE.Mesh(bg,RAHMEN_F);m.position.copy(r.position);g.add(m)}}
  // nicht vor der Fahrersicht, nur in der Nähe
  g.visible=(n>0||nah)&&!(FZ.driving===f&&FZ.kamera!=='aussen')&&Math.hypot(f.x-cam.position.x,f.z-cam.position.z)<35}}
// ---------- Fahrzeuge: Holz nur auf leerer Ladefläche ----------
const holzAuf=id=>(B.lad[id]||0)>0;
function fremdLadung(f){try{const L=fzLadung(f);return L.w.length+L.k.length}catch(e){return 0}}
function fzNah(x,z,d){if(typeof FZ==='undefined'||FZ.driving)return null;let b=null,bd=d;for(const f of FZ.list){if(!f.ready||!f.owned)continue;const e=fzDist(f,x,z);if(e<=bd){bd=e;b=f}}return b}
if(typeof fzPlatz==='function'){const _p=fzPlatz;fzPlatz=function(f){if(f&&holzAuf(f.id))return false;return _p.apply(this,arguments)}}
if(typeof wkQuadFit==='function'){const _q=wkQuadFit;wkQuadFit=function(){try{if(holzAuf(wkFz().id))return null}catch(e){}return _q.apply(this,arguments)}}
if(typeof fzLoadKg==='function'){const _k=fzLoadKg;fzLoadKg=function(f){return _k.apply(this,arguments)+(f?(B.lad[f.id]||0)*KG_HOLZ:0)}}
if(typeof vehBlocked==='function'){const _b=vehBlocked;vehBlocked=function(x,z){const r=_b.apply(this,arguments);if(r||!insel())return r;
  for(const o of B.obj){const e=M[o.typ];if(e&&e.ready&&Math.hypot(o.x-x,o.z-z)<Math.min(e.hx,e.hz)+.6)return TYP[o.typ].art==='hochsitz'?'Hochsitz':TYP[o.typ].name}
  const p=palW();if(Math.abs(x-p.x)<1.6&&Math.abs(z-p.z)<1)return 'Palette';return null}}
function aufladen(quelle,f){const cap=LAD[f.id]||0,frei=cap-(B.lad[f.id]||0);
  if(fremdLadung(f)){const L=fzLadung(f);
    // Liste 3: nur Futter drauf → fragen, ob es neben das Fahrzeug gelegt werden soll; Wild gehört in die Wildkammer
    if(!L.w.length&&L.k.length&&typeof STEU!=='undefined'&&STEU.frage&&typeof KIRRUNG!=='undefined'&&KIRRUNG.fzAblegen){
      STEU.frage('Ladung ablegen?',f.t.der+' hat Futter geladen ('+L.k.length+'). Holz geht nur auf eine leere Ladefläche.',[['Nein',null],['Futter ablegen, Holz laden',()=>{const n=KIRRUNG.fzAblegen(f);msg(n+' × Futter neben '+f.t.der.replace(/^D(as|er)/,m=>m==='Das'?'das':'den')+' gelegt',2);aufladen(quelle,f)}]]);return}
    msg(f.t.der+(L.w.length?' hat Wild geladen – erst an der Wildkammer abladen. Holz nur auf leerer Ladefläche':' hat schon andere Ladung – Holz nur auf leerer Ladefläche'),3);return}
  if(frei<=0){msg(f.t.der+' ist voll ('+cap+' Holz)',2.4);return}
  const have=quelle==='pal'?B.holz:quelle.n,n=Math.min(frei,have);if(n<=0)return;
  if(quelle==='pal')B.holz-=n;else{quelle.n-=n;if(quelle.n<=0)B.stapel.splice(B.stapel.indexOf(quelle),1)}
  B.lad[f.id]=(B.lad[f.id]||0)+n;B.dirty=true;msg(n+' Holz '+f.t.auf+' geladen ('+B.lad[f.id]+'/'+cap+') – fahr zur Baustelle',2.8);save('holz laden')}
function verbauen(o,f){const T=TYP[o.typ],need=T.holz-o.holz,n=Math.min(need,B.lad[f.id]||0);if(n<=0)return;
  o.holz+=n;B.lad[f.id]-=n;if(!B.lad[f.id])delete B.lad[f.id];B.dirty=true;
  if(o.holz>=T.holz){o.holz=T.holz;msg(n+' Holz verbaut – '+T.name+' ist fertig!'+(T.art==='hochsitz'?' An der Leiter kannst du aufbaumen.':T.art==='salz'?' Jetzt einen Salzleckstein aufsetzen (Futter-Bestellung am Schuppen).':' Jetzt befüllen wie die Kirrung.'),4)}
  else msg(n+' Holz verbaut – '+T.name+': Holz '+o.holz+'/'+T.holz+(B.lad[f.id]?'':' · nächste Fuhre holen'),3);save('verbauen')}
// Liste 3: „Holz verbauen“ auch im Fenster „Baustelle ansehen“ – aus einem Fahrzeug mit Holz in der Nähe oder einem Holzstapel an der Baustelle
function verbauQuellen(o){const e=M[o.typ],r=(e&&e.ready?e.r:2),q=[];
  if(typeof FZ!=='undefined'&&!FZ.driving)for(const f of FZ.list){if(f.ready&&f.owned&&holzAuf(f.id)&&fzDist(f,o.x,o.z)<=r+9)q.push({f,n:B.lad[f.id]})}
  for(const st of B.stapel)if(st.n>0&&Math.hypot(st.x-o.x,st.z-o.z)<=r+8)q.push({st,n:st.n});return q}
function verbauenAlles(o){const T=TYP[o.typ];let n=0;
  for(const q of verbauQuellen(o)){const need=T.holz-o.holz;if(need<=0)break;
    if(q.f){const a=o.holz;verbauen(o,q.f);n+=o.holz-a}
    else{const m=Math.min(need,q.st.n);q.st.n-=m;o.holz+=m;n+=m;if(q.st.n<=0)B.stapel.splice(B.stapel.indexOf(q.st),1);B.dirty=true;
      if(o.holz>=T.holz){o.holz=T.holz;msg(m+' Holz vom Stapel verbaut – '+T.name+' ist fertig!',4)}else msg(m+' Holz vom Stapel verbaut – Holz '+o.holz+'/'+T.holz,3);save('verbauen')}}
  if(!n)msg('Kein Holz hier – fahr Holz mit Quad, Carry oder Truck an die Baustelle',3);return n}
function abladen(f){const n=B.lad[f.id]||0;if(!n)return;const p=palW();
  if(Math.hypot(PL.x-p.x,PL.z-p.z)<6){const m=Math.min(n,PAL_MAX-B.holz);if(m<=0){msg('Die Holz-Palette ist voll ('+PAL_MAX+')',2.4);return}B.holz+=m;B.lad[f.id]=n-m;if(!B.lad[f.id])delete B.lad[f.id];B.dirty=true;msg(m+' Holz zurück auf die Palette',2.2);save('holz abladen');return}
  // hinter dem Fahrzeug auf den Boden
  const s=Math.sin(f.h),c=Math.cos(f.h),off=(f.id==='quad'?1.1:f.t.hl)+1.4,x=f.x+s*off,z=f.z+c*off;
  let st=B.stapel.find(q=>Math.hypot(q.x-x,q.z-z)<1.5);if(!st){st={id:'h'+(B.next++),x,z,n:0,ry:f.h};B.stapel.push(st)}st.n+=n;delete B.lad[f.id];B.dirty=true;msg(n+' Holz abgeladen – liegt hier als Stapel',2.4);save('holz abladen')}
// ---------- Kaufen (Reiter im Bestellfenster am Schuppen) ----------
function kaufHolz(i){const [n,preis]=PAKETE[i]||[];if(!n)return;if(B.holz+n>PAL_MAX){msg('Auf der Palette ist nur noch Platz für '+(PAL_MAX-B.holz)+' Holz – erst abholen',3);return}
  shopLoad();if(SH.money<preis){msg('Nicht genug Geld ('+fmt(preis)+')',2.4);return}earn(-preis);B.holz+=n;B.dirty=true;msg(n+' Holz geliefert · −'+fmt(preis)+' – liegt auf der Palette vor dem Schuppen',3);save('holz kaufen')}
function kaufPlan(t){const T=TYP[t];if(!T||B.plaene.includes(t))return;if(sperre(t)){msg('Erst im Forschungsbaum freischalten',2.4);return}
  shopLoad();if(SH.money<T.plan){msg('Nicht genug Geld ('+fmt(T.plan)+')',2.4);return}earn(-T.plan);B.plaene.push(t);B.dirty=true;hudKnopf();
  msg('Bauplan „'+T.name+'“ gekauft – jetzt mit „Planen“'+(typeof PC!=='undefined'&&PC.on?' (Taste P)':'')+' einen Platz wählen',3.2);save('bauplan')}
function orderExtra(tab){shopLoad();let h='<div class="sub">Kontostand '+fmt(Math.round(SH.money))+'</div>';
  if(tab==='holz'){h+='<div class="sub">Holz auf der Palette vor dem Schuppen: <b>'+B.holz+'/'+PAL_MAX+'</b></div>';
    PAKETE.forEach(([n,p],i)=>{h+='<div class="it"><div class="t"><b>Holzpaket '+n+' Holz</b><div class="sub">'+fmt(Math.round(p/n))+' je Holz · Lieferung auf die Palette</div></div><button class="buy" data-a="bauHolz" data-k="'+i+'"'+(p>SH.money||B.holz+n>PAL_MAX?' disabled':'')+'>'+fmt(p)+'</button></div>'});
    h+='<div class="sub" style="margin-top:6px">Holz kannst du nicht tragen – nur mit Fahrzeug: Quad '+LAD.quad+', Carry '+LAD.carry+', Truck '+LAD.truck+' Holz je Fuhre (nur auf leerer Ladefläche).</div>'}
  else{h+='<div class="sub">Ein Plan gilt für beliebig viele Bauten. Gekaufte Pläne findest du im Spiel unter „Planen“.</div>';
    for(const t of REIHE){const T=TYP[t],hat=B.plaene.includes(t),sp=!hat&&sperre(t);
      h+='<div class="it"><div class="t"><b>'+T.name+'</b><div class="sub">'+T.kurz+' · braucht '+T.holz+' Holz</div></div>'+
        (hat?'<button disabled>gekauft ✓</button>':sp?'<button disabled>🔒 '+(sp.name||'Forschung')+(sp.lv?' · ab Level '+sp.lv:'')+'</button>':'<button class="buy" data-a="bauPlan" data-k="'+t+'"'+(T.plan>SH.money?' disabled':'')+'>'+fmt(T.plan)+'</button>')+'</div>'}}
  return h}
function orderKlick(b){const a=b.dataset.a;if(a==='bauHolz'){kaufHolz(+b.dataset.k);return true}if(a==='bauPlan'){kaufPlan(b.dataset.k);return true}return false}
if(typeof KIRRUNG!=='undefined'){KIRRUNG.orderTabs=()=>[['holz','Holz'],['plaene','Baupläne']];KIRRUNG.orderExtra=orderExtra;KIRRUNG.orderKlick=orderKlick}
// ---------- Planen ----------
function planStart(typ){if(!B.plaene.includes(typ))return;zu();laden(typ);B.plan={typ,rot:0,dist:TYP[typ].art==='hochsitz'?9:4.5,G:null,why:'lädt …',t:0};document.body.classList.add('bauPlan');bar();
  try{if(typeof PC!=='undefined'&&PC.on&&typeof pcLock==='function')pcLock()}catch(e){}}
function planEnde(){const P=B.plan;if(!P)return;if(P.G&&P.G.parent)P.G.parent.remove(P.G);B.plan=null;document.body.classList.remove('bauPlan');const b=$('bauBar');if(b)b.style.display='none'}
function planLage(){const P=B.plan,f=fwd(yaw);return {x:PL.x+f.x*P.dist,z:PL.z+f.z*P.dist,yaw:yaw+P.rot}}
function planTick(dt){const P=B.plan;if(!P)return;if(!insel()||!PL.onFoot||LODGE.in||(typeof VEHG!=='undefined'&&VEHG.driving)){planEnde();return}
  const e=M[P.typ];if(!e||!e.ready)return;if(!P.G){P.G=geist(P.typ,true);scene.add(P.G)}
  const L=planLage();P.G.position.set(L.x,boden(P.typ,L.x,L.z,L.yaw),L.z);P.G.rotation.y=L.yaw;
  if((P.t-=dt)<=0){P.t=.15;P.why=gueltig(P.typ,L.x,L.z,L.yaw);geistFarbe(P.G,!!P.why);bar()}}
function planBauen(){const P=B.plan;if(!P)return;const L=planLage();const w=gueltig(P.typ,L.x,L.z,L.yaw);if(w){msg('Hier geht es nicht: '+w,2.4);return}
  const T=TYP[P.typ],o={id:'b'+Date.now().toString(36)+(B.next++),typ:P.typ,x:+L.x.toFixed(2),z:+L.z.toFixed(2),yaw:+(((L.yaw%(2*Math.PI))+2*Math.PI)%(2*Math.PI)).toFixed(3),holz:0,fertig:false};
  B.obj.push(o);B.dirty=true;planEnde();msg('Baustelle „'+T.name+'“ angelegt – bring '+T.holz+' Holz mit Quad, Carry oder Truck und lade es hier ab',4);save('baustelle')}
function bar(){let b=$('bauBar');if(!b)return;const P=B.plan;if(!P){b.style.display='none';return}const T=TYP[P.typ],pc=typeof PC!=='undefined'&&PC.on;
  const st=P.why?'<span class="bad">Ungültig: '+P.why+'</span>':'<span class="ok">Platz frei</span>';
  const key=P.typ+'|'+P.why+'|'+pc;if(b.dataset.k!==key){b.dataset.k=key;
    b.innerHTML='<div class="t"><b>'+T.name+'</b> · '+T.holz+' Holz · '+st+'</div>'+(pc?'<div class="sub">Gehen/umsehen verschiebt · Q/E drehen · Mausrad näher/weiter · Enter bauen · Esc abbrechen</div>':'')+
      '<div class="r"><button data-a="l">⟲ Drehen</button><button data-a="r">Drehen ⟳</button><button data-a="n">Näher</button><button data-a="w">Weiter</button><button data-a="x">Abbrechen</button><button data-a="ok" class="ok"'+(P.why?' disabled':'')+'>Bauen</button></div>'}
  b.style.display='block'}
function planDreh(d){if(B.plan)B.plan.rot+=d*Math.PI/12}
function planDist(d){const P=B.plan;if(!P)return;const T=TYP[P.typ],mn=T.art==='hochsitz'?4:2.5;P.dist=Math.max(mn,Math.min(16,P.dist+d))}
// ---------- Sitzen auf einem gebauten Hochsitz ----------
const objW=(o,v)=>{const S2=S.obj.get(o.id);return S2?S2.G.localToWorld(new THREE.Vector3(v[0],v[1],v[2])):new THREE.Vector3(o.x,heightAt(o.x,o.z)+v[1],o.z)};
const sitzObj=()=>B.sitz?B.obj.find(o=>o.id===B.sitz):null;
function aufbaumen(o){fadeDo(()=>{const T=TYP[o.typ];B.prevCur=ISLE.cur;ISLE.cur=null;B.sitz=o.id;PL.onFoot=false;PL.moving=false;PL.noise=0;PL.crouch=false;
  if(typeof setProne==='function'&&PL.prone)setProne(false);document.body.classList.remove('walk');
  cam.position.copy(objW(o,T.eye));yaw=o.yaw;pitch=-.08;PL.x=o.x;PL.z=o.z;placeSun(o.x,o.z);scatterGrass(o.x,o.z,52,grassFilter);msg(T.name+' – Waidmannsheil! Zum Abbaumen nach unten schauen.',3.4)})}
function abbaumen(o){fadeDo(()=>{const T=TYP[o.typ],L=objW(o,[T.ladder[0],0,T.ladder[2]+.6]);B.sitz=null;PL.onFoot=true;PL.x=L.x;PL.z=L.z;yaw=o.yaw+Math.PI;pitch=-.1;optWant=null;document.body.classList.add('walk');
  ISLE.cur=B.prevCur!=null?B.prevCur:ISLE.cur;
  for(const a of animals)if(a.state!=='down'&&a.g.position.distanceTo(cam.position)<90)startle(a,R(.2,1));
  msg('Abgebaumt',1.8)})}
{const _z=isleSeatZone;isleSeatZone=function(){const o=sitzObj();if(o&&isIsle()&&!PL.onFoot&&!LODGE.in){const T=TYP[o.typ],f=fwd(o.yaw),z=T.zone;
  return {x:o.x+f.x*z[0],z:o.z+f.z*z[0],rx:z[1],rz:z[1],kx:o.x,kz:o.z,cl:null,min:z[2]}}return _z.apply(this,arguments)}}
// Wild sieht dich auf dem offenen Hochsitz von allen Seiten, bei Hochsitzen mit Wänden nicht von hinten
if(typeof wildLOS==='function'){const _l=wildLOS;wildLOS=function(a,e){const o=e&&e.seat?sitzObj():null;if(!o)return _l.apply(this,arguments);
  if(TYP[o.typ].waende){const dx=a.g.position.x-e.x,dz=a.g.position.z-e.z,rel=Math.atan2(-dx,-dz)-o.yaw;if(Math.cos(rel)<-.3)return false}
  return _l.call(this,a,Object.assign({},e,{seat:false}))}}
// ---------- Antippen (E / Knopf) ----------
function setA(t){actTarget=t;const b=$('act');if(b.textContent!==t.label)b.textContent=t.label;if(b.style.display!=='grid')b.style.display='grid'}
{const _ui=updateInteract;updateInteract=function(){_ui.apply(this,arguments);try{interact()}catch(e){}}}
function interact(){if(!started||ended||paused||!insel()||LODGE.in||B.plan||B.ov||optKind==='scope'||optKind==='glass'||(typeof VEHG!=='undefined'&&VEHG.driving))return;
  const so=sitzObj();
  if(so&&!PL.onFoot){if(!actTarget){let df=yaw-so.yaw;df=Math.atan2(Math.sin(df),Math.cos(df));if(pitch<-.42||Math.abs(df)>2.2)setA({k:'bau_ab',o:so,label:'Abbaumen'})}return}
  if(!PL.onFoot)return;
  if(actTarget&&!/^veh_/.test(actTarget.k))return;
  if((typeof KIRRUNG!=='undefined'&&KIRRUNG.carry)||(typeof WK!=='undefined'&&WK.carry))return;
  // Holz-Palette und Stapel
  const p=palW();let q=null,qd=1e9;if(B.holz>0||Math.hypot(PL.x-p.x,PL.z-p.z)<3)if(Math.hypot(PL.x-p.x,PL.z-p.z)<3.2){q='pal';qd=Math.hypot(PL.x-p.x,PL.z-p.z)}
  for(const s of B.stapel){const d=Math.hypot(PL.x-s.x,PL.z-s.z);if(d<2.6&&d<qd){q=s;qd=d}}
  if(q){const qx=q==='pal'?p.x:q.x,qz=q==='pal'?p.z:q.z,n=q==='pal'?B.holz:q.n,f=fzNah(qx,qz,9);
    if(f&&holzAuf(f.id)&&(B.lad[f.id]||0)>=(LAD[f.id]||0)&&q==='pal')return setA({k:'bau_abl',f,label:'Holz zurück auf die Palette ('+B.lad[f.id]+')'});
    if(n>0){if(f)return setA({k:'bau_auf',q,f,label:'Holz aufladen → '+f.t.name+' ('+(B.lad[f.id]||0)+'/'+LAD[f.id]+')'});return setA({k:'bau_info',label:'Holz ('+n+') – nur mit Fahrzeug'})}
    if(f&&holzAuf(f.id))return setA({k:'bau_abl',f,label:'Holz auf die Palette ('+B.lad[f.id]+')'})}
  // Baustellen und fertige Hochsitze
  let o=null,od=1e9;for(const b of B.obj){const e=M[b.typ];if(!e||!e.ready)continue;const d=Math.hypot(PL.x-b.x,PL.z-b.z);if(d<e.r+3.2&&d<od){o=b;od=d}}
  if(o&&!o.fertig){const f=fzNah(o.x,o.z,(M[o.typ].r||2)+9);if(f&&holzAuf(f.id))return setA({k:'bau_verb',o,f,label:'Holz abladen: verbauen ('+Math.min(B.lad[f.id],TYP[o.typ].holz-o.holz)+')'});
    return setA({k:'bau_site',o,label:'Baustelle ansehen ('+o.holz+'/'+TYP[o.typ].holz+')'})}
  if(o&&o.fertig&&TYP[o.typ].art==='hochsitz'){const T=TYP[o.typ],L=objW(o,T.ladder);if(Math.hypot(PL.x-L.x,PL.z-L.z)<2.6)return setA({k:'bau_hoch',o,label:'Aufbaumen ('+T.name+')'})}
  // Holz vom Fahrzeug irgendwo abladen
  const f=fzNah(PL.x,PL.z,4.2);if(f&&holzAuf(f.id)&&!actTarget)return setA({k:'bau_abl',f,label:'Holz hier abladen ('+B.lad[f.id]+')'})}
{const _da=doAct;doAct=function(){const t=actTarget;if(!t||!/^bau_/.test(t.k))return _da.apply(this,arguments);
  if(t.k==='bau_auf')return aufladen(t.q,t.f);if(t.k==='bau_abl')return abladen(t.f);if(t.k==='bau_verb')return verbauen(t.o,t.f);
  if(t.k==='bau_info')return msg('Holz kannst du nicht tragen – fahr mit Quad, Carry oder Truck heran (unter 8 m) und lade es auf',3.4);
  if(t.k==='bau_site'){B.ovObj=t.o;B.frage=false;return panel('site')}if(t.k==='bau_hoch')return aufbaumen(t.o);if(t.k==='bau_ab')return abbaumen(t.o)}}
// ---------- Fenster ----------
function panel(w){B.ov=w;document.body.classList.add('wkov');try{if(typeof pcUnlock==='function')pcUnlock(true)}catch(e){}render();$('bauOv').style.display='block'}
function zu(){B.ov=null;const o=$('bauOv');if(o)o.style.display='none';if(!(typeof WK!=='undefined'&&WK.ov)&&!(typeof KIRRUNG!=='undefined'&&KIRRUNG.ov))document.body.classList.remove('wkov')}
function render(){const o=$('bauOv');if(!o||!B.ov)return;let h='';
  if(B.ov==='wahl'){h+='<div class="row"><h2>Planen</h2><button class="x" data-a="zu">✕ Schließen</button></div><div class="sub">Bauplan wählen – das Objekt erscheint blau vor dir. Verschieben, drehen, dann „Bauen“.</div>';
    for(const t of REIHE){if(!B.plaene.includes(t))continue;const T=TYP[t];h+='<div class="it"><div class="t"><b>'+T.name+'</b><div class="sub">'+T.kurz+' · '+T.holz+' Holz</div></div><button class="buy" data-a="plan" data-k="'+t+'">Planen</button></div>'}
    const bs=B.obj.filter(x=>!x.fertig);if(bs.length){h+='<div class="sub" style="margin-top:8px"><b>Baustellen</b></div>';for(const x of bs){const T=TYP[x.typ],pl=Math.round(Math.hypot(x.x-PL.x,x.z-PL.z));h+='<div class="it"><div class="t">'+T.name+' · Holz '+x.holz+'/'+T.holz+'</div><span class="sub">'+pl+' m</span></div>'}}
    h+='<div class="sub" style="margin-top:6px">Holz und weitere Pläne gibt es am Schuppen („Bestellen“). Holz auf der Palette: '+B.holz+'.</div>'}
  else if(B.ov==='site'){const x=B.ovObj;if(!x||!B.obj.includes(x)){zu();return}const T=TYP[x.typ],pr=Math.round(x.holz/T.holz*100);
    h+='<div class="row"><h2>Baustelle · '+T.name+'</h2><button class="x" data-a="zu">✕ Schließen</button></div>';
    h+='<div class="row"><span>Holz '+x.holz+'/'+T.holz+'</span><div class="bar" style="flex:1"><b style="width:'+pr+'%"></b></div><span>'+pr+' %</span></div>';
    h+='<div class="sub">Holz holst du mit Quad ('+LAD.quad+'), Carry ('+LAD.carry+') oder Truck ('+LAD.truck+') von der Palette vor dem Schuppen. Hier abladen = verbauen.</div>';
    {const q=verbauQuellen(x),n=Math.min(T.holz-x.holz,q.reduce((a,b)=>a+b.n,0));
      h+='<div class="row" style="margin-top:8px"><button class="buy" data-a="verb"'+(n?'':' disabled')+'>Holz verbauen'+(n?' ('+n+')':'')+'</button>'+(n?'':'<span class="sub">Kein Holz hier – Fahrzeug mit Holz heranfahren</span>')+'</div>'}
    if(!B.frage)h+='<div class="row" style="margin-top:8px"><button data-a="frage">Baustelle abbrechen</button></div>';
    else h+='<div class="frage"><b>Baustelle wirklich abbrechen?</b><div class="sub">'+(x.holz?'Das verbaute Holz ('+x.holz+') bleibt hier als Holzstapel liegen.':'Es ist noch kein Holz verbaut.')+' Der Bauplan bleibt dir.</div><div class="row"><button data-a="weg" class="rot">Ja, abbrechen</button><button data-a="nein">Nein</button></div></div>'}
  o.innerHTML=h}
function klick(e){const b=e.target.closest('button');if(!b||b.disabled)return;e.stopPropagation();const a=b.dataset.a;
  if(a==='zu')return zu();if(a==='plan')return planStart(b.dataset.k);if(a==='frage'){B.frage=true;return render()}if(a==='verb'){const x=B.ovObj;if(x){verbauenAlles(x);if(B.dirty){B.dirty=false;sync()}if(x.holz>=TYP[x.typ].holz)return zu()}return render()}if(a==='nein'){B.frage=false;return render()}
  if(a==='weg'){const x=B.ovObj;if(x){B.obj.splice(B.obj.indexOf(x),1);if(x.holz>0){const f=fwd(x.yaw),T=TYP[x.typ],e=M[x.typ],d=(e?e.hz:1.5)+1.5;
      B.stapel.push({id:'h'+(B.next++),x:+(x.x-f.x*d).toFixed(2),z:+(x.z-f.z*d).toFixed(2),n:x.holz,ry:x.yaw})}B.dirty=true;msg('Baustelle abgebrochen'+(x.holz?' – '+x.holz+' Holz liegt als Stapel daneben':''),3);save('baustelle weg')}return zu()}}
// ---------- Knopf „Planen“, Leiste, Tasten ----------
function hudKnopf(){document.body.classList.toggle('bauHat',B.plaene.length>0&&insel())}
(function css(){const c=document.createElement('style');c.textContent=`
#bauBtn{right:max(300px,calc(env(safe-area-inset-right) + 280px));bottom:262px;width:68px;height:68px;font-size:15px;display:none}
body.walk.bauHat #bauBtn{display:grid}body.pc #bauBtn,body.drive #bauBtn,body.inLodge #bauBtn,body.wkov #bauBtn,body.stand #bauBtn,body.bauPlan #bauBtn{display:none!important}
@media (max-height:520px){#bauBtn{bottom:252px;right:max(143px,calc(env(safe-area-inset-right) + 123px));width:58px;height:58px;font-size:13px}}
body.bauPlan #act,body.bauPlan #harvest,body.bauPlan #krgCarry{display:none!important}
#bauOv{display:none;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;width:min(540px,94vw);max-height:calc(100vh - 24px);overflow-y:auto;-webkit-overflow-scrolling:touch;
  padding:12px 14px;border-radius:16px;background:rgba(16,20,18,.74);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#fff6ea;font:16px/1.25 'Barlow Condensed',sans-serif;box-sizing:border-box}
#bauOv h2{margin:0;font-size:22px}#bauOv .sub{opacity:.75;font-size:14px}#bauOv .row{display:flex;gap:8px;align-items:center}#bauOv .x{margin-left:auto}
#bauOv button,#bauBar button{font:600 16px 'Barlow Condensed',sans-serif;color:#fff6ea;background:rgba(255,246,234,.1);border:1px solid rgba(255,236,210,.25);border-radius:10px;padding:6px 12px;min-height:40px}
#bauOv button.buy,#bauBar button.ok{background:rgba(70,110,40,.6);border-color:#a8d070;min-width:96px}#bauOv button:disabled,#bauBar button:disabled{opacity:.35}#bauOv button.rot{background:rgba(150,50,30,.6);border-color:#e09070}
#bauOv .it{display:flex;align-items:center;gap:10px;padding:7px 0;border-top:1px solid rgba(255,255,255,.1)}#bauOv .it .t{flex:1;min-width:0}
#bauOv .bar{height:10px;border-radius:5px;background:rgba(255,255,255,.15);overflow:hidden;margin:6px 0}#bauOv .bar b{display:block;height:100%;background:#d8a640}
#bauOv .frage{margin-top:8px;padding:8px;border-radius:10px;border:1px solid rgba(255,160,120,.4);background:rgba(120,40,20,.25)}#bauOv .frage .row{margin-top:6px}
#bauBar{display:none;position:fixed;left:50%;bottom:calc(10px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:58;padding:8px 10px;border-radius:14px;max-width:96vw;box-sizing:border-box;
  background:rgba(16,20,24,.7);border:1px solid rgba(140,200,255,.35);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#eef6ff;font:16px/1.25 'Barlow Condensed',sans-serif;text-align:center}
#bauBar .r{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:6px}#bauBar .ok{color:#a8e070}#bauBar .bad{color:#ff8a70}#bauBar .sub{opacity:.75;font-size:13px}#bauBar button.ok{color:#fff6ea}
@media (max-height:520px){#bauOv{font-size:15px;padding:8px 12px}#bauOv h2{font-size:19px}#bauOv .it{padding:4px 0}#bauOv button{min-height:36px;padding:4px 10px}
  #bauBar{padding:5px 8px;font-size:15px}#bauBar .r{margin-top:4px;gap:5px}#bauBar button{min-height:36px;padding:3px 9px;font-size:15px}}`;document.head.appendChild(c);
  const k=document.createElement('button');k.className='btn pb2';k.id='bauBtn';k.textContent='Planen';k.setAttribute('aria-label','Bauen planen');document.body.appendChild(k);
  k.addEventListener('click',e=>{e.stopPropagation();oeffnen()});for(const ev of ['pointerdown','touchstart'])k.addEventListener(ev,e=>e.stopPropagation(),{passive:true});
  const o=document.createElement('div');o.id='bauOv';document.body.appendChild(o);for(const ev of ['pointerdown','touchstart','mousedown'])o.addEventListener(ev,e=>e.stopPropagation(),{passive:true});o.addEventListener('click',klick);
  const b=document.createElement('div');b.id='bauBar';document.body.appendChild(b);for(const ev of ['pointerdown','touchstart','mousedown'])b.addEventListener(ev,e=>e.stopPropagation(),{passive:true});
  b.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||t.disabled)return;e.stopPropagation();const a=t.dataset.a;
    if(a==='l')planDreh(1);else if(a==='r')planDreh(-1);else if(a==='n')planDist(-1.5);else if(a==='w')planDist(1.5);else if(a==='x'){planEnde();msg('Planen abgebrochen',1.6)}else if(a==='ok')planBauen()});
  // PC: Taste P öffnet „Planen“; beim Planen Q/E drehen, Mausrad Abstand, Enter bauen, Esc abbrechen (vor den anderen Tasten)
  addEventListener('keydown',e=>{if(/input|textarea/i.test((e.target&&e.target.tagName)||''))return;const k=e.key.toLowerCase();
    if(B.plan){if(k==='q'||k==='e'){planDreh(k==='q'?1:-1);e.preventDefault();e.stopImmediatePropagation()}else if(e.key==='Enter'){planBauen();e.preventDefault();e.stopImmediatePropagation()}
      else if(e.key==='Escape'){planEnde();msg('Planen abgebrochen',1.6);e.preventDefault();e.stopImmediatePropagation()}return}
    if(e.key==='Escape'&&B.ov){zu();e.preventDefault();e.stopImmediatePropagation();return}
    if(k==='p'&&!e.repeat&&started&&!ended&&!(typeof PC!=='undefined'&&PC.menu)){if(B.ov)zu();else oeffnen()}},true);
  addEventListener('wheel',e=>{if(B.plan){planDist(e.deltaY>0?1:-1)}},{passive:true});
  try{if(typeof STEU!=='undefined'&&Array.isArray(STEU.KN)&&!STEU.KN.some(x=>x[0]==='bauBtn'))STEU.KN.splice(STEU.KN.findIndex(x=>x[0]==='lampBtn')+1||STEU.KN.length,0,['bauBtn','Planen'])}catch(e){}})();
function oeffnen(){if(!B.plaene.length){msg('Erst einen Bauplan am Schuppen kaufen',2.4);return}if(!insel()||!PL.onFoot||LODGE.in){msg('Planen geht nur zu Fuß draußen',2);return}if(B.plan)planEnde();panel('wahl')}
// ---------- laufend ----------
function tick(dt){if(!started||!insel())return;
  if(!HZ.loading)holzLaden();for(const o of B.obj)laden(o.typ);
  // gebaute Hochsitze: Sitz verlassen, wenn das Spiel woanders hingesetzt hat (Reisen, Lodge …)
  const so=sitzObj();if(B.sitz&&(!so||PL.onFoot||LODGE.in||ISLE.cur!=null)){B.sitz=null}else if(so&&cam.position.distanceTo(objW(so,TYP[so.typ].eye))>2.5){B.sitz=null}
  // Baufortschritt sichtbar wachsen lassen, fertig melden
  for(const o of B.obj){if(o.fertig)continue;const T=TYP[o.typ],v=S.obj.get(o.id),z=o.holz/T.holz;if(o.pv==null)o.pv=z;
    if(o.pv<z){o.pv=Math.min(z,o.pv+dt*.45);if(v)fortschritt(v.real,o.pv)}else if(o.pv>z){o.pv=z;if(v)fortschritt(v.real,o.pv)}
    if(o.holz>=T.holz&&o.pv>=1){o.fertig=true;o.neu=true;B.dirty=true;save('fertig')}
    if(v&&v.lab)v.lab.visible=Math.hypot(o.x-cam.position.x,o.z-cam.position.z)<160}
  planTick(dt);hudKnopf();
  if(B.dirty){B.dirty=false;sync()}else fzSync();fzInfo()}
if(typeof updateAnimals==='function'){const _ua=updateAnimals;updateAnimals=function(dt){const r=_ua.apply(this,arguments);try{tick(dt)}catch(e){console.warn('Bauen',e)}return r}}
if(typeof grassFilter==='function'){const _gf=grassFilter;grassFilter=function(x,z){try{if(insel()){const p=palW();if(Math.abs(x-p.x)<2.4&&Math.abs(z-p.z)<1.8)return 0;
  for(const o of B.obj){const e=M[o.typ];if(Math.hypot(x-o.x,z-o.z)<(e&&e.ready?e.r:2)+1)return 0}for(const s of B.stapel)if(Math.hypot(x-s.x,z-s.z)<1.6)return 0}}catch(e){}return _gf.apply(this,arguments)}}
// ---------- Spielstand ----------
function collect(){return {v:1,plaene:B.plaene.slice(),holz:B.holz,lad:Object.assign({},B.lad),stapel:B.stapel.map(s=>({id:s.id,x:s.x,z:s.z,n:s.n,ry:+(+s.ry||0).toFixed(3)})),
  obj:B.obj.map(o=>({id:o.id,typ:o.typ,x:o.x,z:o.z,yaw:o.yaw,holz:o.holz,fertig:!!o.fertig})),next:B.next}}
function apply(d){B.plaene=[];B.holz=0;B.lad={};B.stapel=[];B.obj=[];B.sitz=null;
  if(d&&typeof d==='object'){const num=(x,a,b)=>isFinite(x)?Math.max(a,Math.min(b,Math.round(+x))):a;
    if(Array.isArray(d.plaene))B.plaene=d.plaene.filter((t,i,a)=>TYP[t]&&a.indexOf(t)===i);
    B.holz=num(d.holz,0,PAL_MAX);
    if(d.lad&&typeof d.lad==='object')for(const k in LAD){const n=num(d.lad[k],0,LAD[k]);if(n)B.lad[k]=n}
    if(Array.isArray(d.stapel))B.stapel=d.stapel.filter(s=>s&&isFinite(s.x)&&isFinite(s.z)&&s.n>0).map(s=>({id:String(s.id||'h'+(B.next++)),x:+s.x,z:+s.z,n:num(s.n,1,999),ry:+s.ry||0}));
    if(Array.isArray(d.obj))B.obj=d.obj.filter(o=>o&&TYP[o.typ]&&isFinite(o.x)&&isFinite(o.z)).map(o=>{const T=TYP[o.typ],h=num(o.holz,0,T.holz);return {id:String(o.id||'b'+(B.next++)),typ:o.typ,x:+o.x,z:+o.z,yaw:+o.yaw||0,holz:h,fertig:!!o.fertig||h>=T.holz}});
    B.next=Math.max(B.next,num(d.next,1,1e9))}
  for(const o of B.obj)o.pv=o.holz/TYP[o.typ].holz;
  // alte Anzeige weg (neu aufbauen)
  try{for(const [,v] of S.obj)isleG.remove(v.G);S.obj.clear()}catch(e){}
  B.dirty=true;hudKnopf()}
{const _c=saveCollect;saveCollect=function(){const s=_c.apply(this,arguments);try{s.bauen=collect()}catch(e){}return s}}
{const _a=saveApply;saveApply=function(s){const r=_a.apply(this,arguments);try{apply((SAVE.base&&SAVE.base.bauen)||(s&&s.bauen))}catch(e){console.warn('Bauen laden',e)}return r}}
// Liste 3: unfertige Baustelle neben einem Fahrzeug (für „Ladung ablegen?“ beim Aussteigen)
function baustelleBei(f){let best=null,bd=1e9;for(const o of B.obj){if(o.fertig)continue;const e=M[o.typ],d=fzDist(f,o.x,o.z);if(d<=(e&&e.ready?e.r:2)+9&&d<bd){bd=d;best=o}}return best}
const ladung=id=>B.lad[id]||0;
Object.assign(B,{baustelleBei,ladung,verbauenAlles,TYP,LAD,holzAuf,gueltig,planStart,planEnde,planBauen,planDreh,planDist,planLage,kaufHolz,kaufPlan,aufladen,verbauen,abladen,aufbaumen,abbaumen,oeffnen,panel,zu,collect,apply,sync,M,S,laden,palW,sitzObj,objW});
return B;
})();
