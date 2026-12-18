// Im Browser: Z.bild(gruppe,{yaw,pitch,dist,ty,fov,w,h,achsen}) → Data-URL; Gruppe in cm-Raum der Trophäe, wird mit Maßstab sc gezeigt
window.Z=window.Z||{};
Z.sc=Z.sc||(()=>{const s=new THREE.Scene();s.background=new THREE.Color(0x3a2e24);s.add(new THREE.HemisphereLight(0xfff1dc,0x3a2a1c,.9));const l=new THREE.DirectionalLight(0xffe6c4,1.1);l.position.set(1.5,2,3);s.add(l);return s})();
Z.bild=(g,o)=>{o=o||{};const sc=Z.sc;sc.add(g);const bb=new THREE.Box3().setFromObject(g),c=bb.getCenter(new THREE.Vector3()),sz=bb.getSize(new THREE.Vector3()).length();
 const W=o.w||innerWidth,H=o.h||innerHeight,cam=new THREE.PerspectiveCamera(o.fov||30,W/H,1,2000),d=(o.dist||1.5)*sz,yaw=o.yaw||0,pt=o.pitch||0;
 const t=o.t?new THREE.Vector3(...o.t):c;cam.position.set(t.x+Math.sin(yaw)*Math.cos(pt)*d,t.y+Math.sin(pt)*d,t.z+Math.cos(yaw)*Math.cos(pt)*d);cam.lookAt(t);
 let ax=null;if(o.achsen){ax=new THREE.AxesHelper(30);sc.add(ax)}
 renderer.setSize&&0;renderer.clear();renderer.render(sc,cam);const u=renderer.domElement.toDataURL('image/jpeg',.88);sc.remove(g);if(ax)sc.remove(ax);return u};
Z.hirsch=(st,seed,kg,alt)=>HT.trophyGroup(HT.make(st,seed,kg,alt));

// Heißladen: Z.heiss('js/rotwildscan.js','RWS',[Ende-Marker]) lädt die Datei neu, wertet nur den Modul-Teil aus und übernimmt die Funktionen ins vorhandene Objekt
Z.heiss=async(datei,name,ende)=>{let t=await (await fetch(datei+'?'+Date.now())).text();if(ende){const i=t.indexOf(ende);if(i>0)t=t.slice(0,i)}
 t=t.replace('const '+name+'=','window.__neu='+'');(0,eval)(t);const N=window.__neu,O=window[name]||eval(name);
 for(const k of Object.keys(N)){const d=Object.getOwnPropertyDescriptor(N,k);if(d&&typeof d.value==='function')O[k]=d.value}return Object.keys(N).length};
// Trophäen für die Wand/den Raum anlegen: Z.eintraege(n) liefert n gemischte Einträge (Rothirsch, Rehbock, Damhirsch) wie htPrep sie schreibt
Z.eintraege=(liste)=>{let k=0;return liste.map(e=>{k++;const t=1000+k;
  if(e.kk==='hirsch'){const T=HT.make(e.st,e.seed,e.kg==null?.5:e.kg,!!e.alt,e.aw);return {id:'z'+k,kk:'hirsch',st:T.st,seed:e.seed,kg:+T.kgFrac.toFixed(3),alt:e.alt?1:0,aw:e.aw,n:T.name,e:T.e,p:T.pts,m:T.medal,alter:e.alter||'alt',gew:e.gew||150,tag:k,t}}
  if(e.kk==='rehbock'){const T=Object.assign(RBS.bock(e.seed,e.jahre,e.staerke),{kk:'rehbock'});return {id:'z'+k,kk:'rehbock',st:T.stufe,seed:e.seed,jahre:e.jahre,staerke:e.staerke,n:T.name,e:[T.ends,0],en:T.ends,p:T.pts,m:T.medal,alter:'alt',gew:25,tag:k,t}}
  const T=DAMSPIEL.trophae(e.tier,e.seed);return {id:'z'+k,kk:'damhirsch',tier:e.tier,seed:e.seed,n:T.name,e:T.endsLR,p:T.pts,m:T.medal,alter:'mittel',gew:90,tag:k,t}})};
Z.wandSetze=l=>{SH.trophaeen=Z.eintraege(l);HT.wall()};
Z.lodge=async(p,t,fov)=>{const I=LODGE.int,c=new THREE.PerspectiveCamera(fov||50,innerWidth/innerHeight,.05,50),a=new THREE.Vector3(...p),b=new THREE.Vector3(...t);I.updateMatrixWorld(true);I.localToWorld(a);I.localToWorld(b);c.position.copy(a);c.lookAt(b);renderer.render(scene,c);return renderer.domElement.toDataURL('image/jpeg',.88)};
// Schuss + Auswertung: Z.schiessen(kk) stellt ein Stück, schießt es (Zielfernrohr, Blatt) und öffnet die Auswertung
Z.zustand=()=>window._ta&&window._ta.state;
Z.stelle=(kk,o)=>{if(LODGE.in)lodgeLeave();TS.leeren();const a=TS.stell(kk,Object.assign({d:70},o||{}));a.g.userData.animal=a;window._ta=a;TS.takt(10);return a.kk};
Z.schuss=()=>{const a=window._ta,fr=bodyFrame(a);const t=new THREE.Vector3(0,fr.yB+.42*(fr.yT-fr.yB),fr.zf-.22*(fr.zf-fr.zr));a.g.localToWorld(t);
  const dx=t.x-cam.position.x,dz=t.z-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(t.y-cam.position.y,Math.hypot(dx,dz));cam.lookAt(t);cam.updateMatrixWorld();cool=0;boltT=1;relT=-1;fire();return mag};
Z.auswerten=()=>{const a=window._ta;optWant=null;PL.onFoot=true;PL.x=a.g.position.x+1.6;PL.z=a.g.position.z+1.2;document.body.classList.add('walk');updatePirsch(.016);updateInteract();harvestA=harvestA||a;harvest();return 1};

// Treffer ohne Streuung: Strahl von der Kamera auf das Blatt, hitAnimal wie resolveShot
Z.treffer=(hoehe,laenge)=>{const a=window._ta,fr=bodyFrame(a);const t=new THREE.Vector3(0,fr.yB+(hoehe||.42)*(fr.yT-fr.yB),fr.zf-(laenge||.22)*(fr.zf-fr.zr));a.g.localToWorld(t);
  cam.updateMatrixWorld();const o=cam.position.clone(),d=t.clone().sub(o).normalize(),h=animalHit(o,d);if(!h)return 'kein Treffer';const w=W();shotText='';hitAnimal(rootAnimal(h.object),h,w,d);if(lastRec){lastRec.result=shotText;lastRec=null}return a.state};
Z.lade=async(datei)=>{const t=await (await fetch(datei+'?'+Date.now())).text();(0,eval)(t.replace(/^'use strict';/,'').replace(/^const (\w+)=/m,'window.$1=').replace('const MUSI=','window.MUSI='));return 1};
// Ein Stück erlegen (Treffer Blatt) und die Auswertung öffnen: Z.erlegen(kk,opt) → Zustand
Z.erlegen=async(kk,opt)=>{try{closeReview&&closeReview()}catch(e){}optWant=null;yaw=0;pitch=0;await new Promise(r=>setTimeout(r,1500));
  TS.leeren();const a=TS.stell(kk,Object.assign({d:35},opt||{}));a.g.userData.animal=a;window._ta=a;TS.takt(10);a.wait=999;const z=Z.treffer(opt&&opt.hoehe,opt&&opt.laenge);
  for(let i=0;i<60&&a.state!=='down';i++){TS.takt(20);await new Promise(r=>setTimeout(r,100))}
  if(a.state!=='down')a.state='down';return z+' → '+a.state};
Z.musBild=async(kk,name,opt,aus)=>{MUSI.aus=!!aus;const z=await Z.erlegen(kk,opt);Z.auswerten();document.getElementById('trophy').style.display='none';paused=true;await new Promise(r=>setTimeout(r,2500));
  revFur='halb';revOrg=false;revBone=false;revMus=true;buildReview();orb.yaw=.7;orb.pitch=.25;orb.dist*=.78;await new Promise(r=>setTimeout(r,1500));return z+' '+JSON.stringify(RL()[revI].ana.musInInfo||null)};
Z.musNach=async()=>{MUSI.aus=false;const rec=RL()[revI];buildReview();await new Promise(r=>setTimeout(r,1800));return JSON.stringify(rec.ana&&rec.ana.musInInfo||null)};
// Genaue Tiefe: kleinster z-Wert aller Eckpunkte der Gruppe (Wand bei z=0); AABB-Boxen sind bei gedrehten Netzen zu grob
Z.tiefGenau=g=>{g.updateMatrixWorld(true);let mn=1e9;const v=new THREE.Vector3();g.traverse(m=>{if(!m.isMesh||!m.geometry.attributes.position)return;const p=m.geometry.attributes.position;for(let i=0;i<p.count;i+=1){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);if(v.z<mn)mn=v.z}});return mn};
