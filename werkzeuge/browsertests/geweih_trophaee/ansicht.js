// Im Browser (nach wild_trophaeen/hilfe.js und trophaeen_schild/ansicht.js): Bilder der neuen Trophäe (TBR) ohne Wand-Box.
//   ZB.gruppe(art, o) → Gruppe (cm, Wand z = 0) ·  ZB.bild(g, ansicht, o) → JPG-Data-URL ·  Ansichten: front, seite, schraeg, oben, rose
window.ZB=window.ZB||{};
ZB.sc=(()=>{const s=new THREE.Scene();s.background=new THREE.Color(0x4a4036);s.add(new THREE.HemisphereLight(0xfff1dc,0x3a2a1c,.9));const l=new THREE.DirectionalLight(0xffe6c4,1.1);l.position.set(1.5,2,3);s.add(l);
  const w=new THREE.Mesh(new THREE.BoxGeometry(6,6,.3),new THREE.MeshStandardMaterial({color:0x6a5a4a,roughness:1}));w.position.set(0,0,-.15-.001);s.add(w);return s})();
ZB.gruppe=(art,o)=>{o=o||{};const E=Z.eintraege([Object.assign({},Z2.STUECK[art],o.stueck||{})])[0],F=HT.full(E);if(!F)throw new Error('Stück nicht fertig: '+art);const g=TBR.bau(F,o);g.userData.F=F;return g};
// Gruppe in Meter setzen: Maßstab k, Mitte der Schild-Rückseite bei (x, y)
ZB.setze=(g,k,x,y)=>{g.scale.setScalar(k);g.position.set(x||0,y||0,0);g.updateMatrixWorld(true);return g};
ZB.ANS={front:{p:[0,.25,3.2],t:[0,.25,0],fov:34},seite:{p:[3.2,.3,.2],t:[0,.3,.2],fov:34},schraeg:{p:[2,.7,2.6],t:[0,.3,.2],fov:34},oben:{p:[0,3.6,.8],t:[0,0,.3],fov:34},
  rose:{p:[0,.5,1.4],t:[0,.35,.1],fov:30},kopf:{p:[1.2,.35,1.3],t:[0,.15,.15],fov:30}};
ZB.bild=(g,ans,o)=>{o=o||{};const A=Object.assign({},typeof ans==='string'?ZB.ANS[ans]:ans,o.ans||{});ZB.sc.add(g);const W=o.w||innerWidth,H=o.h||innerHeight,c=new THREE.PerspectiveCamera(A.fov||34,W/H,.02,60);c.position.set(...A.p);c.lookAt(new THREE.Vector3(...A.t));
  renderer.clear();renderer.render(ZB.sc,c);const u=renderer.domElement.toDataURL('image/jpeg',o.q||.85);ZB.sc.remove(g);return u};
// Genaue Ausdehnung (alle Eckpunkte, cm im Raum der Gruppe) – wie HT.masse
ZB.masse=g=>{g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),M=new THREE.Matrix4(),v=new THREE.Vector3(),mn=new THREE.Vector3(1e9,1e9,1e9),mx=new THREE.Vector3(-1e9,-1e9,-1e9);
  g.traverse(m=>{if(!m.isMesh||!m.geometry||!m.geometry.attributes.position||!m.visible)return;M.multiplyMatrices(inv,m.matrixWorld);const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);mn.min(v);mx.max(v)}});return {min:mn,max:mx}};
// Weltpunkt (Meter) eines Punkts im Kopf-Raum (cm): ZB.kopfPunkt(g, [x,y,z])
ZB.kopfPunkt=(g,p)=>{g.updateMatrixWorld(true);return new THREE.Vector3(...p).applyMatrix4(g.userData.kopf.matrixWorld)};
// Ansicht auf eine Stange: ZB.roseAns(g, seite 0|1, richtung [x,y,z] (Welt), abstand m)
ZB.roseAns=(g,k,dir,abst,fov)=>{const c=ZB.kopfPunkt(g,g.userData.sitz[k].c.toArray()),d=new THREE.Vector3(...dir).normalize();return {p:c.clone().addScaledVector(d,abst).toArray(),t:c.toArray(),fov:fov||30}};
