// Im Browser (nach wild_trophaeen/hilfe.js): feste Kamera-Ansichten einer Trophäe an einer Wand (z = 0), damit „Vorher“ und „Nachher“ vergleichbar sind.
//   await Z2.bild('rot','seite') → Data-URL.   Arten: rot, dam, reh.   Ansichten: front, seite, schraeg, seitevoll (Seite, näher), rose (Nahaufnahme Rosen von vorn), roseseite
window.Z2=window.Z2||{};
Z2.STUECK={rot:{kk:'hirsch',st:4,seed:777,kg:.6,aw:.5},rot2:{kk:'hirsch',st:5,seed:4242,kg:.7,aw:.9},dam:{kk:'damhirsch',tier:5,seed:20261219},reh:{kk:'rehbock',seed:3240188032,jahre:5,staerke:.6}};
Z2.sc=(()=>{const s=new THREE.Scene();s.background=new THREE.Color(0x3a2e24);s.add(new THREE.HemisphereLight(0xfff1dc,0x3a2a1c,.9));const l=new THREE.DirectionalLight(0xffe6c4,1.1);l.position.set(1.5,2,3);s.add(l);
  const w=new THREE.Mesh(new THREE.BoxGeometry(3.4,3.4,.3),new THREE.MeshStandardMaterial({color:0x6a5a4a,roughness:1}));w.position.set(0,0,-.15-.001);s.add(w);return s})();
Z2.gruppe=(art)=>{const E=Z.eintraege([Z2.STUECK[art]])[0],F=HT.full(E);if(!F)throw new Error('Stück nicht fertig: '+art);const g=HT.trophyGroup(F);const r=HT.haengen(g,0,0,1.06,1.4,0,.012);g.userData.tief=r.tief;return g};
Z2.ANS={front:{p:[0,0,2.7],t:[0,0,0],fov:34},seite:{p:[2.7,.02,.45],t:[0,.02,.45],fov:34},schraeg:{p:[1.7,.5,2.2],t:[0,.05,.2],fov:34},
  rose:{p:[0,.16,1.1],t:[0,.14,0],fov:30},roseseite:{p:[1.1,.14,.2],t:[0,.14,.1],fov:30},rosesch:{p:[.7,.5,.9],t:[0,.14,.05],fov:30},oben:{p:[0,3.6,.6],t:[0,0,.5],fov:34}};
Z2.bild=async(art,ansicht,o)=>{o=o||{};const g=o.g||Z2.gruppe(art),A=Object.assign({},Z2.ANS[ansicht],o.ans||{});Z2.sc.add(g);const W=o.w||innerWidth,H=o.h||innerHeight,c=new THREE.PerspectiveCamera(A.fov,W/H,.02,50);c.position.set(...A.p);c.lookAt(new THREE.Vector3(...A.t));
  renderer.clear();renderer.render(Z2.sc,c);const u=renderer.domElement.toDataURL('image/jpeg',.9);Z2.sc.remove(g);return u};

// Abstandsprüfung zur Wand: je 8 feste Stücke Rothirsch, Damhirsch, Rehbock an die Wand (z = 0) hängen wie htWall (Platz 1,06 × 1,4 m, kmax 0,012).
// Liefert je Stück: kleinster z aller Eckpunkte (ohne Abstandsklotz) in cm (muss > 0 sein), Klotztiefe in cm, größte Ausladung nach vorn (z, cm).
Z2.LISTE=(()=>{const L=[];const R=n=>{let s=n*2654435761>>>0;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}};
  for(let i=0;i<8;i++){const r=R(11+i);L.push({kk:'hirsch',st:[1,2,3,3,4,4,5,6][i],seed:Math.floor(r()*4e9),kg:r(),aw:r()})}
  for(let i=0;i<8;i++){const r=R(31+i);L.push({kk:'damhirsch',tier:[1,2,3,4,5,6,5,3][i],seed:Math.floor(r()*4e9)})}
  for(let i=0;i<8;i++){const r=R(51+i);L.push({kk:'rehbock',seed:Math.floor(r()*4e9),jahre:2+Math.floor(r()*7),staerke:r()})}return L})();
Z2.abstand=()=>{const out=[];const v=new THREE.Vector3();
  for(const e of Z2.LISTE){let g;try{const E=Z.eintraege([e])[0],F=HT.full(E);if(!F){out.push({kk:e.kk,fehler:'kein Stück'});continue}g=HT.trophyGroup(F)}catch(x){out.push({kk:e.kk,fehler:String(x)});continue}
    const r=HT.haengen(g,0,0,1.06,1.4,0,.012);g.updateMatrixWorld(true);let mn=1e9,mx=-1e9,k=0;
    g.traverse(m=>{if(!m.isMesh||!m.geometry||!m.geometry.attributes.position)return;if(m.userData.klotz){k=1;return}const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);if(v.z<mn)mn=v.z;if(v.z>mx)mx=v.z}});
    out.push({kk:e.kk,kleinstz_cm:+(mn*100).toFixed(2),klotz_cm:+(r.tief*100).toFixed(2),ausladung_cm:+(mx*100).toFixed(1),klotz:k})}
  return out};

// Heißtausch ohne Seitenneustart: Modul aus Datei neu laden (nur der Teil bis zur Marke), Daten laden, alle Eigenschaften ins vorhandene Objekt übernehmen.
Z2.tausch=async(datei,name,ende,laden)=>{let t=await (await fetch(datei+'?'+Date.now())).text();const i=ende?t.indexOf(ende):-1;if(i>0)t=t.slice(0,i);t=t.replace(/^'use strict';/,'').replace('const '+name+'=','window.__neu=');(0,eval)(t);const N=window.__neu;
  const O=(0,eval)(name);if(laden){await N[laden]()}
  const DS=Object.getOwnPropertyDescriptors(N);for(const k of Object.keys(DS)){if(k==='onReady'||k==='ready')continue;Object.defineProperty(O,k,Object.assign({},DS[k],{configurable:true}))}
  if(name==='HT')O.ready=true;return Object.keys(DS).length};

// Nahaufnahme einer Rose: Z2.rose(art, seite 0|1 (−x|+x), richtung [x,y,z] von der Rose weg, abstand m, nurEine) – Mitte = Rosenstock-Rand dieser Seite
Z2.rose=async(art,seite,dir,abst,nurEine,o)=>{o=o||{};const g=Z2.gruppe(art);const K=art==='reh'?.72:art==='dam'?.8:1,bm=HT.GEW.bases[0].clone().add(HT.GEW.bases[1]).multiplyScalar(.5);
  const c=new THREE.Vector3(...HT.ROSEN.c[seite]).multiplyScalar(K).addScaledVector(bm,1-K);g.updateMatrixWorld(true);const w=g.localToWorld(c.clone());
  if(nurEine){const weg=[];g.traverse(m=>{if(m.isMesh&&m.userData.seite!=null&&m.userData.seite!==seite)weg.push(m)});weg.forEach(m=>m.visible=false)}
  if(o.clip!=null){renderer.localClippingEnabled=true;const n=new THREE.Vector3(...HT.ROSEN.n[seite]).normalize().transformDirection(g.matrixWorld),pl=new THREE.Plane(n.clone().negate(),0);pl.constant=n.dot(w)+o.clip*g.scale.x*(art==='reh'?1:1);
    g.traverse(m=>{if(m.isMesh&&m.userData.seite!=null){m.material=m.material.clone();m.material.clippingPlanes=[pl]}})}
  const d=new THREE.Vector3(...dir).normalize();Z2.sc.add(g);const W=o.w||innerWidth,H=o.h||innerHeight,cam=new THREE.PerspectiveCamera(o.fov||40,W/H,.01,50);cam.position.copy(w).addScaledVector(d,abst);cam.lookAt(w);
  renderer.clear();renderer.render(Z2.sc,cam);const u=renderer.domElement.toDataURL('image/jpeg',.9);Z2.sc.remove(g);return u};
