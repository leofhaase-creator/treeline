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
