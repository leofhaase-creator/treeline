// Im Browser (nach hilfe.js, ts_helfer.js, ansicht.js): Revier gegen Trophäe – gleiche Kamera im Kopf-Raum des Hirschs
// GL.stag(st,seed,kg) stellt ein lebendes Stück · GL.paar(st,seed,kg,ansicht,w,h) → [Revier-Bild, Trophäen-Bild] (Data-URLs)
window.GL=window.GL||{};
GL.stag=(st,seed,kg,aw)=>{if(LODGE.in)lodgeLeave();TS.leeren();const a=TS.stell('hirsch',{st,seed,kg,aw,d:60});a.g.userData.animal=a;TS.takt(10);return a};
GL.ANS={vorn:{p:[0,42,235],t:[0,40,0],up:[0,1,0],fov:30},seite:{p:[235,42,0],t:[0,40,0],up:[0,1,0],fov:30},oben:{p:[0,170,5],t:[0,30,5],up:[0,0,-1],fov:30}};
GL.kamera=(w,A,W,H)=>{w.updateWorldMatrix(true,true);const m=w.matrixWorld,P=new THREE.Vector3(...A.p).applyMatrix4(m),T=new THREE.Vector3(...A.t).applyMatrix4(m),
  up=new THREE.Vector3(...A.up).transformDirection(m),c=new THREE.PerspectiveCamera(A.fov,W/H,.02,80);c.position.copy(P);c.up.copy(up);c.lookAt(T);c.updateMatrixWorld(true);return c};
GL.revier=(a,ans,W,H)=>{const A=GL.ANS[ans],c=GL.kamera(a.rwsR.w,A,W,H);const old=[scene.fog&&scene.fog.density];renderer.setSize&&0;renderer.clear();renderer.render(scene,c);return renderer.domElement.toDataURL('image/jpeg',.82)};
GL.trophae=(T,ans,W,H,neig)=>{if(neig!=null)TBR.neigung=neig;const g=TBR.bau(T);g.scale.setScalar(.01);g.updateMatrixWorld(true);const c=GL.kamera(g.userData.kopf,GL.ANS[ans],W,H);
  ZB.sc.children.forEach(o=>{if(o.geometry&&o.geometry.type==='BoxGeometry')o.visible=false});ZB.sc.add(g);renderer.clear();renderer.render(ZB.sc,c);const u=renderer.domElement.toDataURL('image/jpeg',.82);ZB.sc.remove(g);
  ZB.sc.children.forEach(o=>{if(o.geometry&&o.geometry.type==='BoxGeometry')o.visible=true});return u};
GL.paar=(st,seed,kg,ans,W,H)=>{const a=GL.stag(st,seed,kg);return [GL.revier(a,ans,W,H),GL.trophae(a.ht,ans,W,H)]};
// Blatt je Stück: oben Revier vorn | Trophäe vorn (gleiche Kamera) | Trophäe am Brett schräg; unten dasselbe von der Seite
GL.blatt=async(st,seed,kg,w,h)=>{w=w||400;h=h||280;const a=GL.stag(st,seed,kg),U=[];
  for(const ans of ['vorn','seite']){U.push(GL.revier(a,ans,w,h),GL.trophae(a.ht,ans,w,h));const g=ZB.setze(TBR.bau(a.ht),.01,0,0);U.push(ZB.bild(g,ans==='vorn'?{p:[1.5,.8,2.2],t:[0,.3,.2],fov:34}:{p:[2.6,.45,.15],t:[0,.3,.15],fov:34},{w,h}))}
  return ZB.blatt(U,3,w,h,.8)};
