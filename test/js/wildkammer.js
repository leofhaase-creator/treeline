'use strict';
// ===================== Treeline: Bergen wie in echt, Quad-Ladung, Wildkammer, Zerwirken =====================
// Ein erlegtes Stück wird beim Bergen nicht mehr verkauft. Kleine Stücke (Reh, Fuchs, Frischling) trägst oder ziehst du,
// große (Rotwild, Sauen ab Überläufer) gehen nur aufs Quad (ohne Quad: Wildhändler holt ab, −25 %).
// Wildkammer = Anbau östlich der Lodge mit 4 Haken und Kühlung. Ungekühlt verliert das Wildbret je nach Uhrzeit (Wärme) an Wert.
// Zerwirken am Haken: aus der Decke schlagen, Teilstücke abnehmen (zerschossene → Abfall), im Kühlhaus lagern, verkaufen.
const WK={X:0,Z:0,in:false,ext:null,int:null,built:false,hooks:[null,null,null,null],items:[],lager:[],abfallKg:0,carry:null,ql:[],
  ov:false,sel:-1,save:null,restored:false,qlG:null,next:1};
const WK_SMALL={rehbock:1,ricke:1,kitz:1,fuchs:1,frischling:1};
const WK_HOOK_X=[-2.4,-.8,.8,2.4],WK_HOOK_Y=2.62,WK_HOOK_Z=-1.6;
const WK_FOOT={x0:5.6,x1:9.6,z0:-1.8,z1:2.2,doorX:7.6};      // Anbau, Lodge-Koordinaten (lx, lz)
const WK_ABHOL=.25;                                           // Wildhändler ohne Quad: Abzug
const wkSmall=kk=>!!WK_SMALL[kk];
const wkSlots=it=>wkSmall(it.kk)?1:2;
// ---------- Zeit, Temperatur, Frische ----------
function wkNow(){const tag=typeof tdTag==='function'?tdTag():1,m=typeof TD!=='undefined'&&TD?TD.min:1170;return (tag-1)*1440+m}
function wkTemp(m){return 9+8*Math.sin(2*Math.PI*(((m%1440)+1440)%1440/1440-.375))} // 03:00 ≈ 1 °C, 15:00 ≈ 17 °C
// Verlust je Stunde ungekühlt: 0,5 % je Grad über 4 °C
function wkLoss(t0,t1){if(!(t1>t0))return 0;if(t1-t0>4320)return 1;let L=0;for(let m=t0;m<t1;m+=10){const d=Math.min(10,t1-m);L+=Math.max(0,wkTemp(m+d/2)-4)*.005*d/60}return Math.min(1,L)}
function wkFresh(it){const end=it.kuehl!=null?it.kuehl:wkNow();return clamp(1-wkLoss(it.erlegt,end),0,1)}
const WK_VERDORBEN=.35;
function wkClock(m){m=((Math.round(m)%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function wkDur(min){min=Math.max(0,Math.round(min));const h=Math.floor(min/60),mm=min%60;return h?h+' h '+String(mm).padStart(2,'0')+' min':mm+' min'}
// ---------- Wert ----------
function wkRows(it){return ANA.musValue(it.kk,it.kg,it.musLoss,it.balgLoss).rows}
function wkCutVal(it,r){const q=wkFresh(it);if(r.nv||q<WK_VERDORBEN)return 0;return r.val*r.usable*q*(1-(it.abzug||0))}
function wkItemVal(it){let s=0;for(const r of wkRows(it))if((it.cuts[r.k]||'dran')==='dran')s+=wkCutVal(it,r);return s}
// ---------- Stück anlegen (beim Bergen) ----------
function wkMakeItem(a){
  return {id:'s'+Date.now().toString(36)+(WK.next++),kk:a.kk,name:a.k.name,age:a.ageLabel,kg:a.kg,s:+a.s.toFixed(3),musLoss:a.musLoss?JSON.parse(JSON.stringify(a.musLoss)):{},balgLoss:a.balgLoss||0,
    erlegt:a.wkErlegt!=null?a.wkErlegt:wkNow(),kuehl:null,abzug:0,skinned:false,cuts:{},ort:'feld',haken:-1,x:a.g.position.x,z:a.g.position.z,ry:a.g.rotation.y}}
// Erlegt-Zeit merken
{const _b=bagIt;bagIt=function(a){if(a&&a.wkErlegt==null)a.wkErlegt=wkNow();let r=_b.apply(this,arguments);
  if(typeof r==='string'&&isIsle()&&a&&a.musVal&&/beim Bergen/.test(r))r=r.replace(/ und [^·]*? beim Bergen/,' beim Bergen · Wildbret-Wert ca. '+fmtD(Math.round(a.musVal.got/10)*10)+' (Erlös in der Wildkammer)');return r}}
// Bergen auf der Insel: Punkte, Strecke, Trophäe, Röntgen wie bisher – Geld erst beim Verkauf (Strafen sofort)
{const _c=collectAnimal;collectAnimal=function(a){
  if(typeof isIsle!=='function'||!isIsle()||!a||a.harvested||typeof ANA==='undefined')return _c.apply(this,arguments);
  const r=a.rep;let fine=0;if(r&&r.pend){const val=a.musVal?Math.round(a.musVal.got/10)*10:0;fine=Math.min(0,r.usd-val);r.usdWert=r.usd-fine;r.usd=fine}
  const res=_c.apply(this,arguments);
  if(r){r.wk=1;const t='Wildbret-Erlös erst in der Wildkammer (zerwirken und verkaufen)';if(a.rec)a.rec.result=(a.rec.result||'').replace(/ · \+0[\s\u00a0]*\$/,'')+'\n'+t}
  return res}}
// ---------- Bergen-Knopf ----------
function wkQuadNear(x,z,d){return typeof VEHG!=='undefined'&&VEHG.ready&&VEHG.owned&&!VEHG.driving&&Math.hypot(VEHG.x-x,VEHG.z-z)<=d}
function wkQuadFree(){let n=0;for(const it of WK.ql)n+=wkSlots(it);return 2-n}
function wkHookFree(){return WK.hooks.findIndex(h=>!h)}
function wkHarvestLabel(a){
  if(WK.carry)return null;
  const it=a.wkItem,kk=it?it.kk:a.kk;
  if(wkSmall(kk)){if(wkQuadNear(a.g.position.x,a.g.position.z,6)&&wkQuadFree()>=1)return 'Aufs Quad laden';return (it?it.kg:a.kg)<=13?'Aufnehmen (tragen)':'Aufnehmen (ziehen)'}
  if(wkQuadNear(a.g.position.x,a.g.position.z,8))return wkQuadFree()>=2?'Aufs Quad laden':'Quad ist voll';
  if(typeof VEHG!=='undefined'&&VEHG.owned)return 'Zu schwer – Quad holen';
  return 'Wildhändler rufen (−25 %)'}
{const _u=updatePirsch;updatePirsch=function(dt){
  const px=PL.x,pz=PL.z;const r=_u.apply(this,arguments);
  if(!isIsle()||typeof ANA==='undefined')return r;
  // Tragen/Ziehen: langsamer, Puls steigt
  if(WK.carry&&PL.onFoot&&!(typeof VEHG!=='undefined'&&VEHG.driving)&&!LODGE.in){const f=WK.carry.kg<=13?.72:.55;
    PL.x=px+(PL.x-px)*f;PL.z=pz+(PL.z-pz)*f;cam.position.x=PL.x;cam.position.z=PL.z;if(PL.moving)PL.hr=Math.min(1,PL.hr+dt*(WK.carry.kg<=13?.035:.06))}
  // Anbau: nicht hineinlaufen
  if(!LODGE.in&&wkFootW(PL.x,PL.z,.35)){if(!wkFootW(PL.x,pz,.35))PL.z=pz;else if(!wkFootW(px,PL.z,.35))PL.x=px;else{PL.x=px;PL.z=pz}cam.position.x=PL.x;cam.position.z=PL.z}
  // Overlay offen: Spieler bleibt vor dem Haken stehen
  if(WK.ov&&WK.in&&WK.view){PL.x=WK.view.x;PL.z=WK.view.z;cam.position.x=PL.x;cam.position.z=PL.z}
  // Bergen-Knopf: auch abgelegte Stücke wieder aufnehmen, Beschriftung je nach Lage
  if(!harvestA&&PL.onFoot&&!LODGE.in&&!WK.carry){for(const a of animals)if(a.wkDropped&&a.g.visible&&Math.hypot(a.g.position.x-PL.x,a.g.position.z-PL.z)<4.5){harvestA=a;break}}
  const b=$('harvest');
  if(WK.carry&&PL.onFoot&&!LODGE.in&&!(typeof VEHG!=='undefined'&&VEHG.driving)){harvestA=null;
    if(wkQuadNear(PL.x,PL.z,3.6)&&wkQuadFree()>=wkSlots(WK.carry)){if(b.textContent!=='Aufs Quad legen')b.textContent='Aufs Quad legen';b.style.display='grid';WK.hb='quad'}
    else{b.style.display='none';WK.hb=null}}
  else if(harvestA){const l=wkHarvestLabel(harvestA);if(l){if(b.textContent!==l)b.textContent=l;b.style.display='grid'}else b.style.display='none';WK.hb=null}
  else WK.hb=null;
  return r}}
function wkPickup(a){
  const it0=a.wkItem,kk=it0?it0.kk:a.kk;
  if(wkSmall(kk)){
    if(wkQuadNear(a.g.position.x,a.g.position.z,6)&&wkQuadFree()>=1){const it=wkTake(a);wkToQuad(it);msg(it.name+' aufs Quad geladen',2.4);return}
    const it=wkTake(a);it.ort='trag';WK.carry=it;wkHud();msg(it.name+(it.kg<=13?' aufgenommen – du trägst ':' am Haken – du ziehst ')+it.kg+' kg. Bring es zur Wildkammer an der Lodge.',3.6);saveSoon('bergen');return}
  if(wkQuadNear(a.g.position.x,a.g.position.z,8)){if(wkQuadFree()<2){msg('Das Quad ist voll – erst an der Wildkammer abladen',2.6);return}const it=wkTake(a);wkToQuad(it);msg(it.name+' aufs Quad geladen ('+it.kg+' kg) – das Quad fährt jetzt schwerer',3);return}
  if(typeof VEHG!=='undefined'&&VEHG.owned){msg('Zu schwer zum Tragen – fahr mit dem Quad bis an das Stück heran (unter 8 m)',3.2);return}
  const h=wkHookFree();if(h<0){msg('Alle Haken in der Wildkammer sind belegt – erst zerwirken',3);return}
  const it=wkTake(a);it.abzug=WK_ABHOL;wkToHook(it,h,true);msg('Der Wildhändler bringt '+it.name+' in deine Wildkammer (−25 % für die Abholung)',3.6)}
// Stück aus dem Revier nehmen: beim ersten Mal bergen (Punkte, Röntgen), danach nur wieder aufnehmen
function wkTake(a){let it=a.wkItem;
  if(!it){collectAnimal(a);it=wkMakeItem(a);WK.items.push(it)}
  a.wkItem=null;a.wkDropped=false;a.g.visible=false;a.harvested=true;if(!a.removed){scene.remove(a.g);a.removed=true}
  const i=animals.indexOf(a);if(i>=0)animals.splice(i,1);
  harvestA=null;$('harvest').style.display='none';return it}
{const _h=harvest;harvest=function(){
  if(typeof isIsle!=='function'||!isIsle()||typeof ANA==='undefined')return _h.apply(this,arguments);
  if(WK.carry&&WK.hb==='quad'){const it=WK.carry;WK.carry=null;wkToQuad(it);wkHud();msg(it.name+' aufs Quad gelegt',2);return}
  const a=harvestA;if(!a)return;wkPickup(a)}}
// Ablegen (getragenes Stück): liegt dann im Revier, kann wieder aufgenommen werden
function wkDrop(){const it=WK.carry;if(!it)return;WK.carry=null;
  const x=PL.x-Math.sin(yaw)*1.3,z=PL.z-Math.cos(yaw)*1.3;it.ort='feld';it.x=x;it.z=z;it.ry=yaw;wkSpawnField(it);wkHud();msg(it.name+' abgelegt',1.6);saveSoon('ablegen')}
function wkSpawnField(it){if(typeof makeAnimal!=='function')return null;let a=null;try{a=makeAnimal(it.kk)}catch(e){return null}
  a.g.scale.setScalar(it.s||a.s);a.s=it.s||a.s;a.kg=it.kg;a.g.position.set(it.x,heightAt(it.x,it.z),it.z);a.g.rotation.y=it.ry||0;a.g.userData.animal=a;
  scene.add(a.g);animals.push(a);knockDown(a,'fold');a.fall=1;a.harvested=true;a.wkItem=it;a.wkDropped=true;a.v=0;return a}
// ---------- Quad-Ladung ----------
function wkToQuad(it){it.ort='quad';WK.ql.push(it);wkQuadLook();saveSoon('quad laden')}
function wkQuadLook(){
  if(typeof VEHG==='undefined')return;VEHG.load=WK.ql.reduce((s,it)=>s+it.kg,0);
  if(!VEHG.g)return;
  if(!WK.qlG){WK.qlG=new THREE.Group();VEHG.g.add(WK.qlG);
    // Gepäckträger hinten: Gitter aus Rohren
    const m=new THREE.MeshStandardMaterial({color:0x22262a,roughness:.6,metalness:.4}),bx=(w,h,d,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);WK.qlG.add(b)};
    bx(.96,.03,.03,0,.93,.42);bx(.96,.03,.03,0,.93,1.0);bx(.03,.03,.6,-.47,.93,.71);bx(.03,.03,.6,.47,.93,.71);for(const x of [-.24,0,.24])bx(.02,.02,.58,x,.925,.71);
    bx(.03,.12,.03,-.47,.98,1.0);bx(.03,.12,.03,.47,.98,1.0);bx(.96,.03,.03,0,1.04,1.0);WK.cargo=new THREE.Group();WK.qlG.add(WK.cargo)}
  if(WK.qlG.parent!==VEHG.g)VEHG.g.add(WK.qlG);
  while(WK.cargo.children.length)WK.cargo.remove(WK.cargo.children[0]);
  let zc=WK.ql.length>1?.5:.71;
  for(const it of WK.ql){const m=wkModel(it,'quer');if(!m)continue;WK.cargo.add(m.g);
    const bb=wkBox(m.g);m.g.position.set(-(bb.min.x+bb.max.x)/2,.95-bb.min.y,zc-(bb.min.z+bb.max.z)/2);zc+=.42}
  VEHG.g.updateMatrixWorld(true)}
// Fahren: Ladung fährt mit; getragenes Stück beim Aufsitzen aufs Quad
{const _m=vehMount;vehMount=function(){if(WK.carry){if(wkQuadFree()>=wkSlots(WK.carry)){const it=WK.carry;WK.carry=null;wkToQuad(it);wkHud();msg(it.name+' aufs Quad gelegt',1.8)}else{msg('Erst das Stück ablegen – auf dem Quad ist kein Platz mehr',2.6);return}}
  return _m.apply(this,arguments)}}
// ---------- Statisches Modell (Haken, Quad) ----------
function wkModel(it,how){if(typeof GLBA==='undefined'||!GLBA.ready||typeof makeGLBAnimal!=='function'||!GLB_VAR[it.kk]||!GLBA[GLB_VAR[it.kk].src])return null;let a;
  const keep=GLBA.useIn;GLBA.useIn=()=>true;try{a=makeGLBAnimal(it.kk)}catch(e){console.warn('Wildkammer-Modell',e);return null}finally{GLBA.useIn=keep}
  a.s=it.s||a.s;a.g.scale.setScalar(a.s);const G=a.glb;
  // Haltung wie bei der Vermessung: Reh-/Rotwild erstes Bild der Steh-Animation, Sauen und Fuchs Grundhaltung
  if(G.mixer){G.mixer.stopAllAction();if(G.src==='deer'){const c=G.acts.Deer_Idle||Object.values(G.acts)[0];if(c){c.reset();c.play();c.time=0;G.mixer.update(0)}}}
  const n1=G.neck[0],V=G.V;if(n1)n1.scale.set(V.neck,1,V.neck);if(G.head)G.head.scale.set(V.head/V.neck,V.head,V.head/V.neck);
  a.g.rotation.order='YXZ';if(how==='haken')a.g.rotation.set(Math.PI/2,-Math.PI/2,0);else a.g.rotation.set(0,Math.PI/2,Math.PI/2);
  a.g.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.userData.wkVis=o.visible&&!(o.material&&o.material.visible===false)}});a.g.updateMatrixWorld(true);return a}
function wkBox(g){const b=new THREE.Box3(),v=new THREE.Vector3(),par=g.parent;const inv=par?new THREE.Matrix4().copy(par.matrixWorld).invert():new THREE.Matrix4();
  g.updateMatrixWorld(true);g.traverse(o=>{if(!o.isSkinnedMesh||!o.userData||!o.userData.wkVis||!o.geometry)return;/* nur der Körper, Geweih/Waffen zählen nicht */const p=o.geometry.attributes.position;if(!p)return;const st=Math.max(1,Math.floor(p.count/400));
    for(let i=0;i<p.count;i+=st){v.fromBufferAttribute(p,i);if(o.isSkinnedMesh)o.boneTransform(i,v);v.applyMatrix4(o.matrixWorld).applyMatrix4(inv);b.expandByPoint(v)}});return b}
// Aussehen am Haken: Decke an / aus der Decke geschlagen (Muskeln je Teilstück, Knochen), zerschossene Teile dunkelrot
function wkLook(m,it){if(typeof ANA==='undefined')return;try{ANA.attach(m)}catch(e){}
  const rows={};for(const r of wkRows(it))rows[r.k]=r;const dark=new THREE.Color(0x3b0608),bad=wkFresh(it)<WK_VERDORBEN;
  m.g.traverse(o=>{if(!o.isMesh)return;const u=o.userData||{};
    if(u.mus){o.layers.enable(0);const st=it.cuts[u.cut]||'dran';o.visible=it.skinned&&st==='dran'&&it.kk!=='fuchs';if(!o.visible)return;
      const r=rows[u.cut],mt=new THREE.MeshStandardMaterial({color:ANA.cutColor(u.cut),roughness:.6,metalness:0,side:THREE.DoubleSide});
      if(bad)mt.color.lerp(new THREE.Color(0x5a5040),.6);else if(r&&(r.nv||r.usable<.999))mt.color.lerp(dark,r.nv?.85:(1-r.usable)*.85);o.material=mt;o.renderOrder=0}
    else if(u.ana){o.layers.enable(0);o.visible=it.skinned&&ANA.PART[u.part]&&ANA.PART[u.part].g==='bone'&&u.part!=='schaedel'}
    else if(u.zone){}
    else o.visible=!!u.wkVis&&!it.skinned});
}
// ---------- Anbau außen ----------
function wkFootW(x,z,m){if(typeof ISLE==='undefined'||!ISLE.lodge)return false;const lx=x-ISLE.lodge.x,lz=z-ISLE.lodge.z;m=m||0;return lx>WK_FOOT.x0-m&&lx<WK_FOOT.x1+m&&lz>WK_FOOT.z0-m&&lz<WK_FOOT.z1+m}
const wkDoorW=()=>({x:ISLE.lodge.x+WK_FOOT.doorX,z:ISLE.lodge.z+WK_FOOT.z1+.9});
{const _vb=vehBlocked;vehBlocked=function(x,z){return wkFootW(x,z,.6)?'Wildkammer':_vb.apply(this,arguments)}}
function wkBuildExt(){if(WK.ext||typeof isleG==='undefined'||!ISLE.lodge)return;const L=ISLE.lodge,F=WK_FOOT;
  const cx=(F.x0+F.x1)/2,cz=(F.z0+F.z1)/2,w=F.x1-F.x0,d=F.z1-F.z0;let y0=1e9;for(const [x,z] of [[F.x0,F.z0],[F.x1,F.z0],[F.x0,F.z1],[F.x1,F.z1],[cx,cz]])y0=Math.min(y0,heightAt(L.x+x,L.z+z));
  const G=new THREE.Group();G.position.set(L.x+cx,y0,L.z+cz);isleG.add(G);WK.ext=G;
  const wood=new THREE.MeshStandardMaterial({map:plankTex([120,86,56],17,2,1.2),roughness:.9}),dark=new THREE.MeshStandardMaterial({color:0x3a2a1c,roughness:.85}),stone=new THREE.MeshStandardMaterial({color:0x6e6a62,roughness:1});
  const bx=(W,H,D,x,y,z,m)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(W,H,D),m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;G.add(b);return b};
  bx(w+.2,1.6,d+.2,0,-.7,0,stone);bx(w,2.9,d,0,1.45,0,wood);
  const roof=bx(w+.6,.14,d+.8,0,3.02,0,dark);roof.rotation.x=.1;
  bx(1.05,2.1,.08,F.doorX-cx,1.05,d/2+.04,dark);bx(1.25,.1,.12,F.doorX-cx,2.15,d/2+.06,dark);
  {const s=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.42),new THREE.MeshBasicMaterial({map:signTex(['WILDKAMMER','Haken · Kühlung'],512,136,'#2a1d12','#e8c98a')}));s.position.set(F.doorX-cx,2.55,d/2+.07);G.add(s)}
  // Kühlaggregat an der Seite
  bx(.5,.7,.9,w/2+.27,1.7,-.3,new THREE.MeshStandardMaterial({color:0xb8bcc0,roughness:.5,metalness:.3}));
  {const f=new THREE.Mesh(new THREE.CircleGeometry(.28,20),new THREE.MeshStandardMaterial({color:0x30343a,roughness:.7}));f.position.set(w/2+.53,1.7,-.3);f.rotation.y=Math.PI/2;G.add(f)}
}
// ---------- Raum innen ----------
function wkTileTex(base,line,n){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext&&c.getContext('2d');if(x){x.fillStyle=base;x.fillRect(0,0,256,256);x.strokeStyle=line;x.lineWidth=3;const s=256/n;for(let i=0;i<=n;i++){x.beginPath();x.moveTo(i*s,0);x.lineTo(i*s,256);x.stroke();x.beginPath();x.moveTo(0,i*s);x.lineTo(256,i*s);x.stroke()}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
function wkBuildInt(){if(WK.int)return;WK.X=LODGE.IX+40;WK.Z=LODGE.IZ;
  const G=new THREE.Group();G.position.set(WK.X,LODGE.FY,WK.Z);G.visible=false;isleG.add(G);WK.int=G;
  const H=3.0,T=.15,W=7.2,D=5.2;
  const wallT=wkTileTex('#cfd3d0','#a7aca9',8);wallT.repeat.set(3,1.5);const floorT=wkTileTex('#8c8f8c','#6d706d',6);floorT.repeat.set(3,2);
  const wallM=new THREE.MeshStandardMaterial({map:wallT,roughness:.45}),floorM=new THREE.MeshStandardMaterial({map:floorT,roughness:.7}),ceilM=new THREE.MeshStandardMaterial({color:0xd9dcda,roughness:.8});
  const steel=new THREE.MeshStandardMaterial({color:0xb9bec2,roughness:.3,metalness:.75}),dark=new THREE.MeshStandardMaterial({color:0x2f3236,roughness:.6,metalness:.3});
  const bx=(w,h,d,x,y,z,m)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.receiveShadow=true;G.add(b);return b};
  bx(W,H,T,0,H/2,-D/2,wallM);bx(T,H,D,-W/2,H/2,0,wallM);bx(T,H,D,W/2,H/2,0,wallM);
  bx(W/2-.6,H,T,-W/4-.3,H/2,D/2,wallM);bx(W/2-.6,H,T,W/4+.3,H/2,D/2,wallM);bx(1.2,H-2.2,T,0,2.2+(H-2.2)/2,D/2,wallM);
  {const f=new THREE.Mesh(new THREE.PlaneGeometry(W,D),floorM);f.rotation.x=-Math.PI/2;G.add(f);const c=new THREE.Mesh(new THREE.PlaneGeometry(W,D),ceilM);c.rotation.x=Math.PI/2;c.position.y=H;G.add(c)}
  // Tür
  bx(1.1,2.18,.08,0,1.09,D/2-.02,new THREE.MeshStandardMaterial({color:0x6c7378,roughness:.4,metalness:.5}));
  {const s=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.3),new THREE.MeshBasicMaterial({map:signTex(['AUSGANG','Tür antippen'],384,120,'#2a1d12','#e8c98a')}));s.position.set(0,2.5,D/2-.09);s.rotation.y=Math.PI;G.add(s)}
  // Hakenbahn mit 4 Haken
  bx(6.4,.08,.08,0,WK_HOOK_Y+.12,WK_HOOK_Z,steel);for(const x of [-3.1,3.1])bx(.06,H-WK_HOOK_Y-.12,.06,x,(H+WK_HOOK_Y+.12)/2,WK_HOOK_Z,steel);
  WK_HOOK_X.forEach((x,i)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(.07,.012,6,14,Math.PI*1.4),steel);t.position.set(x,WK_HOOK_Y,WK_HOOK_Z);t.rotation.z=Math.PI*.8;G.add(t);bx(.02,.1,.02,x,WK_HOOK_Y+.07,WK_HOOK_Z,steel);
    const s=new THREE.Mesh(new THREE.PlaneGeometry(.42,.22),new THREE.MeshBasicMaterial({map:signTex(['HAKEN '+(i+1)],256,128,'#1f2326','#e8c98a')}));s.position.set(x,WK_HOOK_Y+.26,-D/2+.09);G.add(s)});
  // Wanne unter den Haken
  bx(6.2,.12,.9,0,.06,WK_HOOK_Z,steel);
  // Kühlung rechts (Verdampfer mit Lüftern, Anzeige 2 °C)
  bx(.35,.6,1.9,W/2-.25,H-.5,.4,new THREE.MeshStandardMaterial({color:0xe2e5e8,roughness:.4,metalness:.2}));
  for(const z of [-.2,.4,1.0]){const f=new THREE.Mesh(new THREE.CircleGeometry(.2,18),dark);f.position.set(W/2-.43,H-.5,z);f.rotation.y=-Math.PI/2;G.add(f)}
  {const s=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.5),new THREE.MeshBasicMaterial({map:signTex(['KÜHLHAUS  2 °C','Lager & Verkauf'],512,190,'#13212a','#8fe0ff')}));s.position.set(W/2-.09,1.75,.4);s.rotation.y=-Math.PI/2;G.add(s)}
  // Kühlregal (Lager) und Zerwirktisch
  bx(.6,1.6,1.6,W/2-.4,.8,.4,steel);for(const y of [.4,.8,1.2])bx(.62,.03,1.62,W/2-.4,y,.4,dark);
  bx(.9,.06,1.8,-W/2+.55,.9,.6,steel);for(const [dx,dz] of [[-.38,-.82],[.38,-.82],[-.38,.82],[.38,.82]])bx(.05,.9,.05,-W/2+.55+dx,.45,.6+dz,steel);
  {const s=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.3),new THREE.MeshBasicMaterial({map:signTex(['ZERWIRKEN'],384,96,'#1f2326','#e8c98a')}));s.position.set(-W/2+.09,1.8,.6);s.rotation.y=Math.PI/2;G.add(s)}
  // Licht: kalt-weiß
  for(const x of [-2,2]){const l=new THREE.PointLight(0xeaf4ff,.55,9,1.4);if(l.position)l.position.set(x,H-.3,0);G.add(l);const b=bx(1.0,.05,.18,x,H-.05,0,new THREE.MeshBasicMaterial({color:0xf2f8ff}))}
  G.add(new THREE.AmbientLight(0xe8f0ff,.16));
  WK.hookG=new THREE.Group();G.add(WK.hookG);
  WK.rects=[[-3.3,3.3,-.95,2.3]];WK.obst=[[-3.6,-2.95,-.4,1.6],[3.0,3.6,-.5,1.3]];
  WK.spots=[{k:'wkout',x:0,z:2.2,r:1.6,label:'Wildkammer verlassen'},...WK_HOOK_X.map((x,i)=>({k:'wkh'+i,x,z:-.85,r:1.6,label:'Haken '+(i+1)})),
    {k:'wkkuehl',x:2.6,z:.4,r:1.7,label:'Kühlhaus: Lager und Verkauf'},{k:'wktisch',x:-2.6,z:.6,r:1.6,label:'Zerwirktisch'}];
}
function wkSpotLabels(){if(!WK.spots)return;for(const s of WK.spots){const m=/^wkh(\d)$/.exec(s.k);if(!m)continue;const i=+m[1],it=WK.hooks[i];s.label=it?'Haken '+(i+1)+': '+it.name+' zerwirken':'Haken '+(i+1)+' (frei)'}}
// Stücke an den Haken (Modelle)
function wkHooksBuild(){if(!WK.int)return;const G=WK.hookG;while(G.children.length)G.remove(G.children[0]);WK.models=[];
  WK.hooks.forEach((it,i)=>{if(!it)return;const m=wkModel(it,'haken');if(!m)return;G.add(m.g);wkLook(m,it);m.g.updateMatrixWorld(true);const bb=wkBox(m.g);
    m.g.position.set(WK_HOOK_X[i]-(bb.min.x+bb.max.x)/2,WK_HOOK_Y-.06-bb.max.y,WK_HOOK_Z-(bb.min.z+bb.max.z)/2);m.g.updateMatrixWorld(true);WK.models[i]={m,it,bb:wkBox(m.g)}});
  wkSpotLabels()}
function wkRefreshHook(i){const x=WK.models&&WK.models[i];if(!x){wkHooksBuild();return}wkLook(x.m,x.it)}
function wkToHook(it,i,keepOut){it.ort='haken';it.haken=i;WK.hooks[i]=it;if(it.kuehl==null)it.kuehl=wkNow();if(WK.int)wkHooksBuild();if(!keepOut)saveSoon('wildkammer');else saveSoon('wildhaendler')}
// ---------- Betreten / Verlassen ----------
function wkEnter(){if(!WK.int)wkBuildInt();
  fadeDo(()=>{WK.keep={IX:LODGE.IX,IZ:LODGE.IZ,rects:LODGE.rects,obst:LODGE.obst,spots:LODGE.spots};
    LODGE.IX=WK.X;LODGE.IZ=WK.Z;LODGE.rects=WK.rects;LODGE.obst=WK.obst;LODGE.spots=WK.spots;LODGE.in=true;WK.in=true;WK.int.visible=true;if(LODGE.int)LODGE.int.visible=false;
    optWant=null;if(typeof setProne==='function'&&PL.prone)setProne(false);PL.crouch=false;PL.onFoot=true;PL.x=WK.X;PL.z=WK.Z+1.7;yaw=0;pitch=-.02;
    cam.position.set(PL.x,LODGE.FY+1.68,PL.z);document.body.classList.add('inLodge','walk','inWK');scene.fog.near=200;scene.fog.far=1200;
    for(const a of animals)if(a.state!=='down'&&!a.wounded){scene.remove(a.g);a.removed=true}for(let i=animals.length-1;i>=0;i--)if(animals[i].removed)animals.splice(i,1);
    // getragenes Stück an den nächsten freien Haken
    if(WK.carry){const h=wkHookFree();if(h>=0){const it=WK.carry;WK.carry=null;wkToHook(it,h);wkHud();msg(it.name+' hängt an Haken '+(h+1)+' – ab jetzt gekühlt',3)}else msg('Alle Haken belegt – erst zerwirken',2.6)}
    wkHooksBuild();try{lodgeLight()}catch(e){}if(!WK.carry)msg('Wildkammer · 2 °C',1.8)})}
function wkRestoreLodge(){if(!WK.in)return;const k=WK.keep;if(k){LODGE.IX=k.IX;LODGE.IZ=k.IZ;LODGE.rects=k.rects;LODGE.obst=k.obst;LODGE.spots=k.spots}WK.in=false;if(WK.int)WK.int.visible=false;document.body.classList.remove('inWK');wkOvClose(true)}
function wkLeave(){fadeDo(()=>{wkRestoreLodge();LODGE.in=false;document.body.classList.remove('inLodge');scene.fog.near=MP.fog[0];scene.fog.far=MP.fog[1];
  const d=wkDoorW();PL.x=d.x;PL.z=d.z+.4;yaw=Math.PI;pitch=-.05;cam.position.set(PL.x,heightAt(PL.x,PL.z)+1.68,PL.z);scatterGrass(PL.x,PL.z,52,grassFilter);placeSun(PL.x,PL.z);try{lodgeLight()}catch(e){}})}
{const _l=lodgeLeave;lodgeLeave=function(quick){if(WK.in){wkRestoreLodge();LODGE.in=false;document.body.classList.remove('inLodge');return}return _l.apply(this,arguments)}}
// Quad an der Wildkammer abladen
function wkUnloadQuad(){let n=0;for(const it of WK.ql.slice()){const h=wkHookFree();if(h<0)break;WK.ql.splice(WK.ql.indexOf(it),1);wkToHook(it,h);n++}
  wkQuadLook();if(n)msg(n+(n>1?' Stücke':' Stück')+' in die Wildkammer gehängt – ab jetzt gekühlt',3);if(WK.ql.length)msg('Alle Haken belegt – Rest bleibt auf dem Quad',3);saveSoon('abladen')}
// ---------- Antippen ----------
{const _ui=updateInteract;updateInteract=function(){
  _ui.apply(this,arguments);
  if(WK.in){wkSpotLabels();return}
  if(actTarget||!isIsle()||!started||ended||paused||!PL.onFoot||LODGE.in||optKind==='scope'||optKind==='glass'||(typeof VEHG!=='undefined'&&VEHG.driving)||!ISLE.lodge)return;
  const d=wkDoorW();if(Math.hypot(d.x-PL.x,d.z-PL.z)>3.4)return;
  let t;if(WK.ql.length&&wkQuadNear(d.x,d.z,14))t={k:'wk_unload',label:'Quad abladen ('+WK.ql.length+(WK.ql.length>1?' Stücke)':' Stück)')};
  else t={k:'wk_in',label:WK.carry?WK.carry.name+' in die Wildkammer bringen':'Wildkammer betreten'};
  actTarget=t;const b=$('act');if(b.textContent!==t.label)b.textContent=t.label;if(b.style.display!=='grid')b.style.display='grid'}}
{const _da=doAct;doAct=function(){const t=actTarget;if(!t)return _da.apply(this,arguments);
  if(t.k==='wk_in')return wkEnter();if(t.k==='wk_unload')return wkUnloadQuad();
  if(t.k==='isle_wkout')return wkLeave();
  const m=/^isle_wkh(\d)$/.exec(t.k);if(m){const i=+m[1];if(!WK.hooks[i]){msg('Haken '+(i+1)+' ist frei – Stücke bringst du durch die Tür herein oder lädst sie vom Quad ab',3);return}return wkOvOpen(i)}
  if(t.k==='isle_wkkuehl'||t.k==='isle_wktisch'){const i=WK.hooks.findIndex(Boolean);return wkOvOpen(t.k==='isle_wktisch'&&i>=0?i:-1)}
  return _da.apply(this,arguments)}}
// ---------- Zerwirken & Verkauf (Fenster rechts) ----------
(function wkCss(){const c=document.createElement('style');c.textContent=`
#wkOv{display:none;position:fixed;right:max(12px,env(safe-area-inset-right));top:12px;bottom:12px;width:min(440px,44vw);z-index:6;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 14px;font-family:'Barlow Condensed',sans-serif;color:var(--ink,#fff6ea);font-size:16px;line-height:1.25}
#wkOv h2{margin:0;font-size:22px}#wkOv .sub{opacity:.75;font-size:15px}#wkOv .row{display:flex;gap:6px;align-items:center}
#wkOv button{font:500 16px 'Barlow Condensed',sans-serif;color:inherit;background:rgba(255,246,234,.1);border:1px solid rgba(255,236,210,.25);border-radius:10px;padding:6px 10px;min-height:36px}
#wkOv button.big{width:100%;font-size:19px;font-weight:700;background:rgba(200,70,31,.45);border-color:#ff9a6a;margin:6px 0}
#wkOv button:disabled{opacity:.35}#wkOv .x{margin-left:auto}
#wkOv table{width:100%;border-collapse:collapse;margin-top:4px}#wkOv td,#wkOv th{padding:2px 4px;text-align:right;white-space:nowrap}#wkOv td:first-child,#wkOv th:first-child{text-align:left;white-space:normal}
#wkOv th{font-weight:500;opacity:.65;font-size:14px}#wkOv tr.nv td{color:#ff8a6a}#wkOv tr.off td{opacity:.45}#wkOv td button{min-height:30px;padding:3px 8px;font-size:15px}
#wkOv i.c{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:5px;vertical-align:-1px}
#wkOv .bar{height:8px;border-radius:4px;background:rgba(255,255,255,.15);overflow:hidden;margin:4px 0}#wkOv .bar b{display:block;height:100%}
#wkOv h3{margin:12px 0 2px;font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:#ffd9a8;opacity:.85}
body.wkov #act,body.wkov #harvest,body.wkov #fire,body.wkov #joy,body.wkov #joyHint,body.wkov #stance,body.wkov #glass,body.wkov #zoom,body.wkov #wpn,body.wkov #ammo,body.wkov #prone,body.wkov #lampBtn,body.wkov #swBtn{display:none!important}
#wkCarry{display:none;position:fixed;left:50%;top:calc(46px + env(safe-area-inset-top));transform:translateX(-50%);z-index:4;padding:6px 8px 6px 14px;font:500 16px 'Barlow Condensed',sans-serif;color:#fff6ea;align-items:center;gap:10px;border-radius:14px}
#wkCarry button{font:600 15px 'Barlow Condensed',sans-serif;color:#fff6ea;background:rgba(255,246,234,.12);border:1px solid rgba(255,236,210,.3);border-radius:10px;padding:5px 10px}
body.drive #wkCarry,body.rev #wkCarry,body.inLodge #wkCarry{display:none!important}`;document.head.appendChild(c);
  const o=document.createElement('div');o.id='wkOv';o.className='panel';document.body.appendChild(o);
  const k=document.createElement('div');k.id='wkCarry';k.className='panel';k.innerHTML='<span id="wkCarryT"></span><button id="wkDropB">Ablegen</button>';document.body.appendChild(k);
  k.querySelector('button').addEventListener('click',e=>{e.stopPropagation();wkDrop()});
  o.addEventListener('pointerdown',e=>e.stopPropagation());o.addEventListener('click',wkOvClick)})();
function wkHud(){const k=$('wkCarry');if(!k)return;const it=WK.carry;if(!it){k.style.display='none';return}
  $('wkCarryT').textContent=(it.kg<=13?'Du trägst: ':'Du ziehst: ')+it.name+' · '+it.kg+' kg · ungekühlt '+wkDur(wkNow()-it.erlegt);k.style.display='flex'}
setInterval(()=>{if(WK.carry)wkHud();if(WK.ov)wkOvRender(true)},4000);
function wkOvOpen(i){WK.ov=true;WK.sel=i;document.body.classList.add('wkov');$('wkOv').style.display='block';
  // vor den Haken stellen, Stück links im Bild
  if(i>=0&&WK.models&&WK.models[i]){const bb=WK.models[i].bb,h=bb.max.y-bb.min.y,cy=(bb.max.y+bb.min.y)/2,dist=clamp(h*1.1+.5,2.0,3.9);
    WK.view={x:WK.X+WK_HOOK_X[i]+1.05,z:WK.Z+WK_HOOK_Z+dist};yaw=Math.atan2(1.05,dist)-.06;pitch=Math.atan2(cy-1.68,dist)}else WK.view={x:PL.x,z:PL.z};
  wkOvRender()}
function wkOvClose(quiet){WK.ov=false;WK.view=null;document.body.classList.remove('wkov');const o=$('wkOv');if(o)o.style.display='none'}
function wkOvRender(soft){const o=$('wkOv');if(!o||!WK.ov)return;if(soft&&WK.busy)return;
  const it=WK.sel>=0?WK.hooks[WK.sel]:null,hex=c=>'#'+c.getHexString();let h='';
  const nH=WK.hooks.filter(Boolean).length;
  h+='<div class="row"><button data-a="prev"'+(nH?'':' disabled')+'>◀</button><button data-a="next"'+(nH?'':' disabled')+'>▶</button><b style="font-size:18px">'+(it?'Haken '+(WK.sel+1):'Kühlhaus')+'</b><button class="x" data-a="close">✕ Schließen</button></div>';
  if(it){const q=wkFresh(it),un=(it.kuehl!=null?it.kuehl:wkNow())-it.erlegt,bad=q<WK_VERDORBEN;
    h+='<h2>'+it.name+' <span class="sub">('+it.age+', '+it.kg+' kg)</span></h2>';
    h+='<div class="sub">Erlegt '+wkClock(it.erlegt)+' · ungekühlt '+wkDur(un)+(it.kuehl!=null?' · im Kühlraum seit '+wkClock(it.kuehl):'')+(it.abzug?' · Wildhändler −'+Math.round(it.abzug*100)+' %':'')+'</div>';
    const col=q>.85?'#7fc46a':q>.6?'#e2a43a':'#e2553a';
    h+='<div class="row"><span>Frische '+Math.round(q*100)+' %</span><div class="bar" style="flex:1"><b style="width:'+Math.round(q*100)+'%;background:'+col+'"></b></div></div>';
    if(bad)h+='<div style="color:#ff8a6a">Zu lange ungekühlt – das Wildbret ist verdorben und geht in den Abfall.</div>';
    const rows=wkRows(it);
    if(it.kk==='fuchs'){const r=rows[0],st=it.cuts.balg||'dran';
      h+=st==='dran'?'<button class="big" data-a="cut" data-k="balg">Abbalgen (Balg ins Kühlhaus)</button>':'<div>Balg ist im Kühlhaus.</div>'}
    else if(!it.skinned)h+='<button class="big" data-a="skin">Aus der Decke schlagen</button><div class="sub">Danach siehst du die Teilstücke am Haken – zerschossene dunkelrot.</div>';
    else{h+='<table><tr><th>Teilstück</th><th>kg</th><th>verwertbar</th><th>Wert</th><th></th></tr>';let left=0,leftV=0;
      for(const r of rows){const st=it.cuts[r.k]||'dran',v=wkCutVal(it,r),nv=r.nv||bad;if(st==='dran'){left++;leftV+=v}
        h+='<tr class="'+(nv?'nv ':'')+(st!=='dran'?'off':'')+'"><td><i class="c" style="background:'+hex(ANA.cutColor(r.k))+'"></i>'+r.n+'</td><td>'+(r.kg*(nv?1:r.usable)).toFixed(1)+'</td><td>'+(nv?'nicht verwertbar':Math.round(r.usable*100)+' %')+'</td><td>'+(nv?'–':Math.round(v)+' $')+'</td><td>'+
          (st==='dran'?'<button data-a="cut" data-k="'+r.k+'">'+(nv?'→ Abfall':'Abnehmen')+'</button>':st==='abfall'?'Abfall':'Kühlhaus')+'</td></tr>'}
      h+='</table>';if(left)h+='<button class="big" data-a="all">Alle '+left+' Teilstücke abnehmen ('+Math.round(leftV)+' $)</button>'}}
  else h+='<div class="sub">'+(nH?nH+' Stück'+(nH>1?'e':'')+' am Haken – mit ◀ ▶ wählen':'Keine Stücke am Haken.')+'</div>';
  // Kühlhaus
  const L=WK.lager;let sum=0;for(const x of L)sum+=x.wert;
  h+='<h3>Kühlhaus · '+L.length+' Teile · '+Math.round(sum)+' $</h3>';
  if(L.length){h+='<table><tr><th>Teil</th><th>kg</th><th>Wert</th><th></th></tr>';
    for(const x of L.slice().reverse())h+='<tr><td><i class="c" style="background:'+(x.k==='balg'?'#c9a27a':hex(ANA.cutColor(x.k)))+'"></i>'+x.n+' <span class="sub">· '+x.von+'</span></td><td>'+x.kg.toFixed(1)+'</td><td>'+Math.round(x.wert)+' $</td><td><button data-a="sell" data-id="'+x.id+'">Verkaufen</button></td></tr>';
    h+='</table><button class="big" data-a="sellall">Alles verkaufen ('+Math.round(sum)+' $)</button>'}
  else h+='<div class="sub">Leer. Abgenommene Teilstücke liegen hier gekühlt, bis du sie verkaufst.</div>';
  if(WK.abfallKg>0)h+='<div class="sub" style="margin-top:8px">Abfall bisher: '+WK.abfallKg.toFixed(1)+' kg (wird entsorgt)</div>';
  o.innerHTML=h}
function wkOvClick(e){const b=e.target.closest('button');if(!b)return;e.stopPropagation();const a=b.dataset.a;
  if(a==='close'){wkOvClose();return}
  if(a==='prev'||a==='next'){const L=WK.hooks.map((x,i)=>x?i:-1).filter(i=>i>=0);if(!L.length)return;let j=L.indexOf(WK.sel);j=j<0?0:(j+(a==='next'?1:-1)+L.length)%L.length;wkOvOpen(L[j]);return}
  const it=WK.hooks[WK.sel];
  if(a==='skin'&&it){it.skinned=true;wkRefreshHook(WK.sel);saveSoon('zerwirken');wkOvRender();return}
  if(a==='cut'&&it){wkCut(it,b.dataset.k);wkAfterCut(it);return}
  if(a==='all'&&it){for(const r of wkRows(it))if((it.cuts[r.k]||'dran')==='dran')wkCut(it,r.k);wkAfterCut(it);return}
  if(a==='sell'){const i=WK.lager.findIndex(x=>x.id===b.dataset.id);if(i<0)return;const x=WK.lager.splice(i,1)[0];wkSell([x]);return}
  if(a==='sellall'){const L=WK.lager.splice(0);wkSell(L);return}}
function wkCut(it,k){const r=wkRows(it).find(x=>x.k===k);if(!r)return;const v=wkCutVal(it,r);
  if(v<=0){it.cuts[k]='abfall';WK.abfallKg+=r.kg}else{it.cuts[k]='ab';WK.lager.push({id:'l'+Date.now().toString(36)+(WK.next++),k,n:r.n,von:it.name,kg:r.kg*r.usable,wert:v});WK.abfallKg+=r.kg*(1-r.usable)}}
function wkAfterCut(it){const rows=wkRows(it),done=rows.every(r=>(it.cuts[r.k]||'dran')!=='dran');
  if(done){const i=WK.hooks.indexOf(it);WK.hooks[i]=null;const j=WK.items.indexOf(it);if(j>=0)WK.items.splice(j,1);wkHooksBuild();msg(it.name+' ist zerwirkt – Haken '+(i+1)+' ist frei',2.6);WK.sel=WK.hooks.findIndex(Boolean);if(WK.sel>=0)wkOvOpen(WK.sel);else{WK.view={x:PL.x,z:PL.z};wkOvRender()}}
  else{wkRefreshHook(it.haken);wkOvRender()}saveSoon('zerwirken')}
function wkSell(L){if(!L.length)return;const s=Math.round(L.reduce((a,x)=>a+x.wert,0));earn(s);msg((L.length>1?L.length+' Teile':L[0].n)+' verkauft · +'+fmtD(s),2.6);wkOvRender();saveSoon('verkauf')}
// ---------- Spielstand ----------
function wkCollect(){const pick=it=>({id:it.id,kk:it.kk,name:it.name,age:it.age,kg:it.kg,s:it.s,musLoss:it.musLoss,balgLoss:it.balgLoss,erlegt:it.erlegt,kuehl:it.kuehl,abzug:it.abzug,skinned:it.skinned,cuts:it.cuts,ort:it.ort,haken:it.haken,x:+(+it.x||0).toFixed(2),z:+(+it.z||0).toFixed(2),ry:+(+it.ry||0).toFixed(3)});
  const items=[];for(const it of WK.hooks)if(it)items.push(pick(it));for(const it of WK.ql)items.push(pick(it));if(WK.carry)items.push(pick(WK.carry));
  for(const a of animals)if(a.wkDropped&&a.wkItem){const it=a.wkItem;it.x=a.g.position.x;it.z=a.g.position.z;items.push(pick(it))}
  return {v:1,items,lager:WK.lager.map(x=>({k:x.k,n:x.n,von:x.von,kg:+x.kg.toFixed(3),wert:+x.wert.toFixed(2)})),abfallKg:+WK.abfallKg.toFixed(2)}}
{const _c=saveCollect;saveCollect=function(){const s=_c.apply(this,arguments);try{s.wildkammer=WK.restored||!WK.save?wkCollect():WK.save}catch(e){}return s}}
{const _a=saveApply;saveApply=function(s){const r=_a.apply(this,arguments);try{WK.save=(SAVE.base&&SAVE.base.wildkammer)||null;WK.restored=false;wkTryRestore()}catch(e){console.warn('Wildkammer laden',e)}return r}}
function wkTryRestore(){if(WK.restored)return;
  if(typeof started==='undefined'||!started||!isIsle()||typeof GLBA==='undefined'||!GLBA.ready||typeof ANA==='undefined'||!ISLE.lodge){setTimeout(wkTryRestore,1500);return}
  const d=WK.save;WK.restored=true;
  for(const a of animals)if(a.wkDropped){scene.remove(a.g);a.removed=true}for(let i=animals.length-1;i>=0;i--)if(animals[i].wkDropped)animals.splice(i,1);
  WK.hooks=[null,null,null,null];WK.items=[];WK.ql=[];WK.carry=null;WK.lager=[];WK.abfallKg=0;
  if(d&&Array.isArray(d.items))for(const x of d.items){if(!x||!GLB_VAR[x.kk]||!ANA.GROUP_OF[x.kk])continue;const it=Object.assign({cuts:{},musLoss:{}},x);WK.items.push(it);
    if(it.ort==='haken'&&it.haken>=0&&it.haken<4&&!WK.hooks[it.haken])WK.hooks[it.haken]=it;
    else if(it.ort==='quad'&&wkQuadFree()>=wkSlots(it))WK.ql.push(it);
    else if(it.ort==='trag'&&!WK.carry)WK.carry=it;
    else{it.ort='feld';wkSpawnField(it)}}
  if(d&&Array.isArray(d.lager))WK.lager=d.lager.map(x=>Object.assign({id:'l'+(WK.next++)},x));WK.abfallKg=d&&+d.abfallKg||0;
  wkQuadLook();wkHud();if(WK.int)wkHooksBuild()}
setTimeout(function wkStart(){if(typeof started!=='undefined'&&started&&typeof isIsle==='function'&&isIsle()&&ISLE.lodge){wkBuildExt();if(!WK.save)WK.restored=true;wkTryRestore();if(typeof VEHG!=='undefined'&&VEHG.ready)wkQuadLook()}else setTimeout(wkStart,1500)},1500);
// Quad wird später geladen → Ladung nachziehen
{const _s=vehSync;vehSync=function(){const r=_s.apply(this,arguments);try{if(VEHG.ready&&WK.ql.length&&(!WK.qlG||WK.qlG.parent!==VEHG.g||WK.cargo.children.length!==WK.ql.length))wkQuadLook()}catch(e){}return r}}
// Neuer Bau der Welt (Reisen): Anbau wieder in die Szene
{const _b=buildWorld;buildWorld=function(){const r=_b.apply(this,arguments);try{if(WK.ext&&WK.ext.parent!==isleG)isleG.add(WK.ext);if(WK.int&&WK.int.parent!==isleG)isleG.add(WK.int)}catch(e){}return r}}
