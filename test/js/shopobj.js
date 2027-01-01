'use strict';
// ===================== Ausrüstung als 3D-Modell (Shop-Karten, Ausrüsten, Fernglas-Auswahl im Spiel) =====================
// Modelle in models/shop/*.glb (verkleinert mit werkzeuge/repack.py). Ein kleiner Renderer macht daraus Bilder (einmal je Teil).
const SHOPOBJ=(()=>{
  const ok=typeof THREE!=='undefined'&&!!THREE.GLTFLoader;
  // Datei, Blickwinkel (Grad: um y, um x), Farbe/Größe je Teil
  const DEF={
    lampe:{f:'taschenlampe',ry:-35,rx:12},
    g8:{f:'fernglas',ry:-28,rx:16},
    g12:{f:'fernglas',ry:-28,rx:16,tint:0x6e8a5e,sc:1.12},
    th:{f:'fernglas_waerme',ry:-30,rx:14},
    k45:{f:'daempfer_k45',ry:-90,rx:8,sup:1},ob60:{f:'daempfer_ob60',ry:-90,rx:8,sup:1},hl200:{f:'daempfer_hl200',ry:-90,rx:8,sup:1},hl93:{f:'daempfer_hl93',ry:-90,rx:8,sup:1}};
  const files={},snaps={};let R=null,scene=null,cam=null;
  function load(id){const d=DEF[id];if(!ok||!d)return Promise.resolve(null);
    if(!files[d.f])files[d.f]=new Promise(res=>{try{new THREE.GLTFLoader().load('models/shop/'+d.f+'.glb',g=>{g.scene.traverse(o=>{if(o.isMesh){o.frustumCulled=false;const m=o.material;if(m&&m.map&&THREE.sRGBEncoding)m.map.encoding=THREE.sRGBEncoding}});res(g.scene)},undefined,()=>res(null))}catch(e){res(null)}});
    return files[d.f]}
  // Kopie mit eigener Farbe (z. B. 12×50 grünlich)
  function model(id){const d=DEF[id],src=d&&files[d.f];return src&&src.then?src.then(s=>{if(!s)return null;const g=s.clone(true);
    if(d.tint)g.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color=new THREE.Color(d.tint)}});return g}):Promise.resolve(null)}
  // Ein einziger Grafik-Kontext für den ganzen Laden (Vorschaubilder, Bühne, Optik) – beim Schließen ganz freigeben
  let G1=null;
  function gl(){if(!G1){G1=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});if(THREE.sRGBEncoding)G1.outputEncoding=THREE.sRGBEncoding}return G1}
  function frei(){if(!G1)return;G1.dispose();G1.forceContextLoss&&G1.forceContextLoss();G1.domElement.remove();G1=null;R=null}
  function init(){R=gl();R.setPixelRatio(1);R.domElement.removeAttribute('style');if(scene)return;
    scene=new THREE.Scene();scene.add(new THREE.HemisphereLight(0xfff4e6,0x3a342e,1.0));const k=new THREE.DirectionalLight(0xffffff,1.3);k.position.set(1.5,2,2.2);scene.add(k);
    const r=new THREE.DirectionalLight(0xbfd6ff,.6);r.position.set(-2,1,-1.5);scene.add(r);cam=new THREE.PerspectiveCamera(28,1,.001,100)}
  // Kamera so weit zurück, dass alle 8 Ecken der Box sicher im Bild liegen (pad = genutzter Anteil der Bildbreite/-höhe)
  function fitCam(c,obj,aspect,pad){pad=pad||.88;obj.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(obj),P=[],v=new THREE.Vector3();
    for(const x of [bb.min.x,bb.max.x])for(const y of [bb.min.y,bb.max.y])for(const z of [bb.min.z,bb.max.z])P.push(new THREE.Vector3(x,y,z));
    const s=bb.getSize(new THREE.Vector3()),ctr=bb.getCenter(new THREE.Vector3());c.aspect=aspect;c.up.set(0,1,0);
    const okAt=d=>{c.position.set(ctr.x,ctr.y,ctr.z+d);c.near=Math.max(1e-4,d/80);c.far=d*6+s.length();c.lookAt(ctr);c.updateProjectionMatrix();c.updateMatrixWorld(true);
      for(const p of P){v.copy(p).project(c);if(Math.abs(v.x)>pad||Math.abs(v.y)>pad||v.z>1||v.z<-1)return false}return true};
    let lo=s.z/2+1e-3,hi=Math.max(s.x,s.y,s.z)*40+.1;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(okAt(m))hi=m;else lo=m}okAt(hi);return hi}
  // Bild (Data-URL) eines Teils: auf die Bildgröße eingepasst
  function snapshot(id,W,H){W=W||480;H=H||300;const key=id+'|'+W+'x'+H;if(snaps[key])return Promise.resolve(snaps[key]);
    return load(id).then(()=>model(id)).then(g=>{if(!g)return null;init();const d=DEF[id];
      const piv=new THREE.Group();piv.add(g);g.rotation.set(THREE.MathUtils.degToRad(d.rx||0),THREE.MathUtils.degToRad(d.ry||0),0);if(d.sup)g.rotation.order='YXZ';
      scene.add(piv);piv.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(piv),c=bb.getCenter(new THREE.Vector3()),s=bb.getSize(new THREE.Vector3());g.position.sub(c);
      fitCam(cam,piv,W/H,.86*(d.sc||1)>.92?.92:.86*(d.sc||1));
      R.setSize(W,H,false);R.render(scene,cam);const u=R.domElement.toDataURL('image/png');scene.remove(piv);snaps[key]=u;return u})}
  // Bild eines beliebigen 3D-Objekts (z. B. Zielfernrohr aus zielfernrohr.js), gleiche Bühne wie oben
  function snapObj(key,g,W,H,ry,rx){W=W||480;H=H||300;const k2='o|'+key+'|'+W+'x'+H;if(snaps[k2])return snaps[k2];if(!ok||!g)return null;init();
    const piv=new THREE.Group(),inner=new THREE.Group();inner.add(g);inner.rotation.order='YXZ';inner.rotation.set(THREE.MathUtils.degToRad(rx||0),THREE.MathUtils.degToRad(ry||0),0);piv.add(inner);
    scene.add(piv);piv.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(piv),c=bb.getCenter(new THREE.Vector3()),s=bb.getSize(new THREE.Vector3());piv.position.sub(c);
    fitCam(cam,piv,W/H,.9);
    R.setSize(W,H,false);R.render(scene,cam);const u=R.domElement.toDataURL('image/png');scene.remove(piv);snaps[k2]=u;return u}
  function imgInto(el,u,alt){if(!u||!el.isConnected)return;el.textContent='';const im=document.createElement('img');im.src=u;im.alt=alt||'';im.className='objimg';el.appendChild(im);el.classList.add('real')}
  // Bild in ein Element setzen (erst Zeichnung, dann Modell)
  function picInto(el,id,W,H,alt){if(!ok||!DEF[id])return false;snapshot(id,W,H).then(u=>{if(!u||!el.isConnected)return;el.textContent='';const im=document.createElement('img');im.src=u;im.alt=alt||'';im.className='objimg';el.appendChild(im);el.classList.add('real')});return true}
  // Echter Schalldämpfer an der Waffe (Ausrüsten): Länge L und Durchmesser dia in m, Mündung bei z=0, nach −z
  const ready={};function suppGet(id){const d=DEF[id];if(!ok||!d||!d.sup)return null;if(!ready[d.f]){load(id).then(sc=>{ready[d.f]=sc||0});return null}return ready[d.f]||null}
  function suppBuild(id,L,dia){const src=suppGet(id);if(!src)return null;const g=src.clone(true),bb=new THREE.Box3().setFromObject(g),s=bb.getSize(new THREE.Vector3()),c=bb.getCenter(new THREE.Vector3());
    const p=new THREE.Group();g.position.sub(c);const k=new THREE.Group();k.add(g);k.scale.set(dia/s.x,dia/s.y,L/s.z);k.position.z=-L/2;p.add(k);return p}
  return {ok,gl,frei,DEF,load,model,fitCam,snapshot,snapObj,imgInto,picInto,suppGet,suppBuild,has:id=>ok&&!!DEF[id]};
})();
