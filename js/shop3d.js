'use strict';
// ===================== Waffen im Shop als echtes 3D-Modell =====================
// Gleiche Modelle wie im Spiel (models/gun_<id>.json). Zielfernrohr, Schalldämpfer und Schaft wechseln je nach Ausrüstung.
const SHOP3D=(()=>{
  const IDS=['w65','r308','r93','m300','r222','r3006'],ok=typeof THREE!=='undefined',models={},loading={};
  let R=null,scene,cam,root=null,stageEl=null,yaw=0,yawT=0,drag=null,raf=0,cfgKey='',onChange=null;
  const ANCH={w65:{ammo:[0,.005,-.09],stock:[0,-.035,.22]},r308:{ammo:[0,-.04,-.11],stock:[0,-.03,.2]},r93:{ammo:[0,-.025,-.06],stock:[0,-.04,.25]},m300:{ammo:[0,-.03,-.07],stock:[0,-.05,.25]},r222:{ammo:[0,-.02,-.08],stock:[0,-.04,.2]},r3006:{ammo:[0,-.02,-.07],stock:[0,-.04,.22]}};
  function init(){
    if(!ok)return;
    const G=SHOPOBJ.gl();R=G;R.setPixelRatio(Math.min(2,devicePixelRatio||1));
    const el=R.domElement;el.className='stage3d';el.style.touchAction='none';
    if(!el.stageHorcht){el.stageHorcht=1;
      el.addEventListener('pointerdown',e=>{if(el.parentNode!==stageEl)return;drag={x:e.clientX,y0:yaw};try{el.setPointerCapture(e.pointerId)}catch(_){}});
      el.addEventListener('pointermove',e=>{if(!drag)return;yawT=yaw=drag.y0+(e.clientX-drag.x)*.012;if(onChange)onChange(Math.abs(yaw)<.12)});
      const up=()=>{if(!drag)return;drag=null;yawT=0};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
    if(scene)return;
    scene=new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xfff4e6,0x2a2622,.9));
    const key=new THREE.DirectionalLight(0xffffff,1.25);key.position.set(1.2,1.6,.4);scene.add(key);
    const rim=new THREE.DirectionalLight(0xbfd6ff,.7);rim.position.set(-1,.6,-1.2);scene.add(rim);
    const fill=new THREE.DirectionalLight(0xffe2c0,.45);fill.position.set(1,-.4,1.2);scene.add(fill);
    cam=new THREE.OrthographicCamera(-.75,.75,.27,-.27,.01,10);cam.position.set(3,0,-.22);cam.lookAt(0,0,-.22);
  }
  function load(id){
    if(!ok||!(IDS.includes(id)||id==='__th'))return Promise.resolve(null);
    if(models[id])return Promise.resolve(models[id]);if(loading[id])return loading[id];
    const dec=(t,T)=>{const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
    const TL=new THREE.TextureLoader(),tx=(f,srgb)=>new Promise(res=>{const t=TL.load('models/'+f,()=>res(t),undefined,()=>res(null));t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb&&THREE.sRGBEncoding)t.encoding=THREE.sRGBEncoding});
    return loading[id]=fetch(id==='__th'?'models/scope_th15.json':'models/gun_'+id+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(async j=>{
      const mats={};
      for(const k in j.mats){const e=j.mats[k],m=new THREE.MeshStandardMaterial({color:0xffffff,metalness:Math.min(.7,e.metal==null?1:e.metal),roughness:1,side:THREE.DoubleSide});
        if(e.map)m.map=await tx(e.map,true);if(e.mr){m.metalnessMap=m.roughnessMap=await tx(e.mr)}if(e.nrm)m.normalMap=await tx(e.nrm);m.needsUpdate=true;mats[k]=m}
      const parts=j.parts.map(q=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(dec(q.pos,Float32Array),3));
        g.setAttribute('uv',new THREE.BufferAttribute(dec(q.uv,Float32Array),2));g.setIndex(new THREE.BufferAttribute(dec(q.idx,Uint32Array),1));
        if(q.nrm)g.setAttribute('normal',new THREE.BufferAttribute(dec(q.nrm,Int8Array),3,true));else g.computeVertexNormals();return {role:q.role,g,mat:mats[String(q.mat)]}});
      return models[id]={parts,meta:j}}).catch(()=>null);
  }
  const plastic=new (ok?THREE.MeshStandardMaterial:Object)(ok?{color:0x1c1d1f,roughness:.7,metalness:.05,side:THREE.DoubleSide}:{});
  const black=ok?new THREE.MeshStandardMaterial({color:0x151516,roughness:.45,metalness:.5}):null,steel=ok?new THREE.MeshStandardMaterial({color:0x3a3c40,roughness:.3,metalness:.8}):null;
  const cyl=(m,r,l,z,par)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,24),m);c.rotation.x=Math.PI/2;c.position.z=z;par.add(c);return c};
  // Waffe nach Ausrüstung zusammensetzen: f = {glass, supp, stock}, glass/supp als Objekte aus dem Laden
  function build(id,gl,sp,stock){
    const G=models[id];if(!G)return null;const M=G.meta,g=new THREE.Group();
    // echtes Glas (Zielfernrohr-Modell) statt des Glases aus dem Waffenmodell
    const zfOk=gl&&typeof ZF!=='undefined'&&ZF.has(gl.id);if(zfOk&&!ZF.ready(gl.id))ZF.load(gl.id);const zf=zfOk&&ZF.ready(gl.id);
    const scopeOn=gl&&gl.ret!=='rp'&&!gl.thermal&&!zfOk;g.userData.axis=.0775;
    for(const p of G.parts){
      if(p.role==='scope'&&!scopeOn)continue;if(p.role==='supp'&&!sp)continue;
      let m=p.mat;if(p.role==='stock'&&stock==='kunst'){m=plastic.clone();if(p.mat.normalMap)m.normalMap=p.mat.normalMap}
      g.add(new THREE.Mesh(p.g,m))}
    const real=sp&&!M.ownSupp&&typeof SHOPOBJ!=='undefined'&&SHOPOBJ.suppBuild(sp.id,(sp.len||150)/1000,(sp.dia||46)/1000);
    if(real){real.position.set(0,M.bore,M.muzzle+(sp.over||0)/1000);g.add(real)}
    else if(sp&&!M.ownSupp){const s=new THREE.Group();s.position.set(0,M.bore,M.muzzle+(sp.over||0)/1000);g.add(s);const r=(sp.dia||46)/2000,L=(sp.len||150)/1000;
      cyl(black,r,L,-L/2,s);cyl(steel,r*1.02,.006,-L+.004,s);for(let i=1;i<5;i++)cyl(steel,r*1.03,.003,-L*i/5,s)}
    if(gl&&gl.thermal){const T=models.__th;if(T)for(const p of T.parts)g.add(new THREE.Mesh(p.g,p.mat));else load('__th')}
    if(zf){if(!G.prof)G.prof=ZF.profile(G.parts.filter(p=>p.role!=='scope'&&p.role!=='supp'));const m=ZF.mount(gl.id,{zOc:.045,axis0:.0775,surf:G.prof});if(m){g.add(m.g);g.userData.axis=m.axis}}
    else if(gl&&gl.ret==='rp'&&!zfOk){const s=new THREE.Group();s.position.set(0,.0775,-.03);g.add(s);cyl(black,.017,.065,0,s);const b=new THREE.Mesh(new THREE.BoxGeometry(.022,.03,.05),black);b.position.y=-.024;s.add(b)}
    return g;
  }
  function muzzleZ(id,sp){const M=models[id].meta;return M.muzzle-(sp?(M.ownSupp?.165:(sp.len||150)/1000-(sp.over||0)/1000):0)}
  function setModel(g){if(root)scene.remove(root);root=g;if(g)scene.add(g)}
  function project(p,W,H){const v=new THREE.Vector3(...p);if(root)v.applyMatrix4(root.matrixWorld);v.project(cam);return [(v.x+1)/2*W,(1-v.y)/2*H]}
  // Bild für die Karten im Laden
  const snaps={};
  function snapshot(id,gl,stock){
    const k=id+'|'+(gl?gl.id+(typeof ZF!=='undefined'&&ZF.ready(gl.id)?'Z':''):'-')+'|'+stock;if(snaps[k])return snaps[k];if(!models[id]||!ok)return null;init();
    setModel(build(id,gl,null,stock));root.rotation.y=0;root.updateMatrixWorld(true);
    const keep=[cam.left,cam.right,cam.top,cam.bottom];cam.left=-.62;cam.right=.62;cam.top=.215;cam.bottom=-.215;cam.position.z=cam.position.z;cam.updateProjectionMatrix();
    R.setSize(640,222,false);R.render(scene,cam);snaps[k]=R.domElement.toDataURL('image/png');
    [cam.left,cam.right,cam.top,cam.bottom]=keep;cam.updateProjectionMatrix();return snaps[k];
  }
  // Bühne in „Ausrüsten“: Canvas wird wiederverwendet (nur ein WebGL-Kontext)
  function stage(container,id,gl,sp,stock,changed){
    init();const key=id+'|'+(gl?gl.id+(typeof ZF!=='undefined'&&ZF.ready(gl.id)?'Z':''):'-')+'|'+(sp?sp.id+(typeof SHOPOBJ!=='undefined'&&SHOPOBJ.suppGet(sp.id)?'R':''):'-')+'|'+stock;
    if(key!==cfgKey){setModel(build(id,gl,sp,stock));cfgKey=key}
    stageEl=container;container.appendChild(R.domElement);onChange=changed;
    const resize=()=>{const w=container.clientWidth||900,h=w*430/1200;R.setSize(w,h,false);R.domElement.style.width='100%';R.domElement.style.height='auto'};resize();
    if(!raf){const loop=()=>{raf=requestAnimationFrame(loop);if(!stageEl||!stageEl.isConnected){cancelAnimationFrame(raf);raf=0;return}
      if(!drag){yaw+=(yawT-yaw)*.12;if(onChange&&Math.abs(yaw)<.12&&Math.abs(yaw-yawT)<.05)onChange(true)}
      const el=R.domElement;if(el.isConnected&&el.parentNode!==stageEl)return;   // die Optik hat die Leinwand gerade
      if(el.parentNode!==stageEl){el.removeAttribute('style');el.className='stage3d';el.style.touchAction='none';R.setPixelRatio(Math.min(2,devicePixelRatio||1));stageEl.appendChild(el);resize()}
      if(root){root.rotation.y=yaw;root.updateMatrixWorld(true)}const w=stageEl.clientWidth,pr=Math.min(2,devicePixelRatio||1);if(R.getPixelRatio()!==pr){R.setPixelRatio(pr);resize()}else if(w&&Math.abs(w-el.width/pr)>2)resize();R.render(scene,cam)};loop()}
    root.rotation.y=yaw;root.updateMatrixWorld(true);
    const A=ANCH[id]||ANCH.r308,M=models[id].meta,W=1200,H=430;
    const ax=root.userData.axis||.0775;
    return {glass:project([0,ax,-.12],W,H),glassTop:project([0,ax+.045,-.12],W,H),supp:project([0,M.bore,muzzleZ(id,sp)+.02],W,H),muzzle:project([0,M.bore,muzzleZ(id,sp)],W,H),
      stock:project(A.stock,W,H),ammo:project(A.ammo,W,H),rail:project([0,.06,-.03],W,H)};
  }
  // Wärmebild-Glas TH-15 allein (Bild im Laden), Mitte im Ursprung
  function thGroup(){const T=models.__th;if(!T)return null;const g=new THREE.Group();for(const p of T.parts)g.add(new THREE.Mesh(p.g,p.mat));const bb=new THREE.Box3().setFromObject(g),c=bb.getCenter(new THREE.Vector3());const o=new THREE.Group();g.position.sub(c);o.add(g);return o}
  return {ok,has:id=>ok&&IDS.includes(id),load,loaded:id=>!!models[id],snapshot,stage,build,thGroup};
})();
