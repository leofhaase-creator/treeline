// Läuft in der Seite: rendert 3D-Objekte als Standbild und Drehfolge (WebP)
(()=>{const R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.outputEncoding=THREE.sRGBEncoding;
const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xfff4e6,0x3a342e,1.0));
[[0xffffff,1.25,1.5,2,2.2],[0xbfd6ff,.7,-2,1,-1.5],[0xffe2c0,.45,1,-.4,1.2]].forEach(([c,i,x,y,z])=>{const l=new THREE.DirectionalLight(c,i);l.position.set(x,y,z);sc.add(l)});
const cam=new THREE.PerspectiveCamera(24,1,.01,500);
window.__snap=(obj,w,h,o)=>{o=o||{};const piv=new THREE.Group(),inner=new THREE.Group();inner.add(obj);piv.add(inner);sc.add(piv);piv.updateMatrixWorld(true);
  let bb=new THREE.Box3().setFromObject(inner);const c=bb.getCenter(new THREE.Vector3()),s=bb.getSize(new THREE.Vector3());inner.position.sub(c);
  const el=(o.el==null?10:o.el)*Math.PI/180,rh=Math.hypot(s.x,s.z)/2,t=Math.tan(cam.fov*Math.PI/360),asp=w/h,hh=s.y/2*Math.cos(el)+rh*Math.sin(el);
  const d=Math.max(rh/(t*asp),hh/t)*(o.pad||1.06)+rh*.6;cam.aspect=asp;cam.near=d/50;cam.far=d*5;cam.position.set(0,Math.sin(el)*d,Math.cos(el)*d);cam.lookAt(0,0,0);cam.updateProjectionMatrix();R.setSize(w,h,false);
  const N=o.n||20,y0=(o.ry||0)*Math.PI/180;const one=a=>{piv.rotation.y=a;piv.updateMatrixWorld(true);R.render(sc,cam)};
  one(y0);const still=R.domElement.toDataURL('image/webp',.86);let sprite=null;
  if(N>1){const cv=document.createElement('canvas');cv.width=w*4;cv.height=h*Math.ceil(N/4);const x=cv.getContext('2d');for(let i=0;i<N;i++){one(y0+i*Math.PI*2/N);x.drawImage(R.domElement,(i%4)*w,Math.floor(i/4)*h)}sprite=cv.toDataURL('image/webp',.8)}
  sc.remove(piv);inner.remove(obj);return {still,sprite}};
// Hilfsformen
const M=(c,r,m)=>new THREE.MeshStandardMaterial({color:c,roughness:r==null?.6:r,metalness:m||0});
window.__M=(c,r,m)=>{const x=M(c,r,m);x.color.convertSRGBToLinear();return x};
window.__box=(g,w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o};
window.__cyl=(g,r1,r2,l,x,y,z,m,axis)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,l,28),m);if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;o.position.set(x,y,z);g.add(o);return o};
window.__text=(lines,w,h,bg,fg)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,w,h);x.strokeStyle=fg;x.lineWidth=6;x.strokeRect(12,12,w-24,h-24);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';lines.forEach((t,i)=>{x.font='700 '+(i?h*.14:h*.26)+'px sans-serif';x.fillText(t,w/2,h*(i?.66+(i-1)*.18:.36),w-40)});const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return new THREE.MeshStandardMaterial({map:t,roughness:.75})};
})();
