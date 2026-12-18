'use strict';
// ===================== Schussanalyse: Muskeln bleiben im Körper =====================
// Die Muskel-Teilstücke (anatomie.js) sind einmal je Wildart in einer Mess-Haltung gebaut und hängen an den Knochen des Stücks. Bei anderer Haltung, Größe oder Kopf/Hals-Form
// des einzelnen Tieres standen Kanten über die Haut hinaus (z. B. breite Hals-Scheiben, Blatt und Keule). Hier wird beim Öffnen der Ansicht „Muskeln“ je Teilstück
// jeder Eckpunkt, der außerhalb aller Trefferkörper (Ellipsoide der Zonen Körper, Hals, Kopf, Läufe, etwas aufgeblasen) liegt, auf die Oberfläche des nächsten Trefferkörpers gesetzt (einmal je Auswertung).
// Es ändert nur die Anzeige (Kopie der Geometrie am Stück), keine Werte (Wildbret, Zonen). Einziger neuer globaler Name: MUSI.
const MUSI=(()=>{
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
// Trefferkörper des Stücks (Zonen Körper, Hals, Kopf, Läufe): einfache Ellipsoide, die der Körperform des Tieres in seiner Haltung folgen
// (dieselben, an denen die Organe in der Auswertung festgemacht werden). Ein Eckpunkt außerhalb aller Ellipsoide wird auf die Oberfläche des nächsten gezogen.
const ZONEN={body:1,vital:1,neck:1,head:1,leg:1},GRENZE=1.18;   // 1,18 = Ellipsoid etwas aufgeblasen (Haut + Fell)
function hullen(g){g.updateMatrixWorld(true);const H=[];
  g.traverse(o=>{if(!o.isMesh||!o.userData||!ZONEN[o.userData.zone]||!o.geometry||o.userData.ana)return;const gb=o.geometry;if(!gb.boundingBox)gb.computeBoundingBox();const bb=gb.boundingBox;if(!bb)return;
    const h=bb.max.clone().sub(bb.min).multiplyScalar(.5);if(h.x<1e-4||h.y<1e-4||h.z<1e-4)return;H.push({inv:new THREE.Matrix4().copy(o.matrixWorld).invert(),m:o.matrixWorld.clone(),c:bb.min.clone().add(bb.max).multiplyScalar(.5),h})});
  return H}
// Eckpunkte außerhalb nach innen holen. Rückgabe: Zahl der versetzten Punkte
function innen(g){const H=hullen(g);if(!H.length)return {n:0,fehl:'keine Trefferkörper'};
  let n=0,tot=0,mw=0;const v=V3(0,0,0),l=V3(0,0,0),inv=new THREE.Matrix4();
  g.traverse(o=>{if(!(o.isMesh&&o.userData&&o.userData.mus)||o.userData.musIn||!o.geometry)return;o.userData.musIn=1;
    const ga=o.geometry,pa=ga.attributes.position,M=o.matrixWorld;inv.copy(M).invert();let pos=null,cnt=0;tot+=pa.count;
    for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(M);
      let best=1e9,bh=null;
      for(const q of H){l.copy(v).applyMatrix4(q.inv).sub(q.c);const r=(l.x/q.h.x)**2+(l.y/q.h.y)**2+(l.z/q.h.z)**2;if(r<best){best=r;bh=q}}
      if(best<=GRENZE*GRENZE)continue;
      l.copy(v).applyMatrix4(bh.inv).sub(bh.c).multiplyScalar(GRENZE/Math.sqrt(best)).add(bh.c).applyMatrix4(bh.m);   // auf die Oberfläche des (aufgeblasenen) Ellipsoids
      if(!pos){o.geometry=ga.clone();pos=o.geometry.attributes.position}
      const d=v.distanceTo(l);if(d>mw)mw=d;v.copy(l).applyMatrix4(inv);pos.setXYZ(i,v.x,v.y,v.z);cnt++}
    if(pos){pos.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere();n+=cnt}});
  return {n,tot,maxVersatz:mw,hullen:H.length}}
// Einhängen: ANA.review mit „Muskeln“ ruft zuerst innen(g) auf
if(typeof ANA!=='undefined'&&ANA.review){const _r=ANA.review;ANA.review=function(g,rec,H,opt){
  try{const O=typeof opt==='object'&&opt?opt:{mus:!!opt};if(O.mus&&g&&!MUSI.aus&&!(rec&&rec.musIn)){const t0=performance.now(),res=innen(g);if(rec){rec.musIn=1;rec.musInInfo=Object.assign(res,{ms:Math.round(performance.now()-t0)})}}}catch(e){console.warn('Muskeln innen',e)}
  return _r.apply(this,arguments)}}
return {hullen,innen,aus:false};   // aus = true: Prüfhilfe, schaltet das Zurechtrücken ab (Vorher-Bilder)
})();
