'use strict';
// ===================== Schussanalyse: Muskeln bleiben im Körper =====================
// Die Muskel-Teilstücke (anatomie.js) sind einmal je Wildart in einer Mess-Haltung gebaut und hängen an den Knochen des Stücks. Bei anderer Haltung, Größe oder Kopf/Hals-Form
// des einzelnen Tieres standen Kanten über die Haut hinaus (z. B. breite Hals-Scheiben, Blatt und Keule). Hier wird beim Öffnen der Ansicht „Muskeln“ je Teilstück
// jeder Eckpunkt, der außerhalb aller Trefferkörper (Ellipsoide der Zonen Körper, Hals, Kopf, Läufe, etwas aufgeblasen) liegt, auf die Oberfläche des nächsten Trefferkörpers gesetzt (einmal je Auswertung).
// Dasselbe gilt für Knochen und Organe in der Ansicht „Knochen“ / „Organe“ (Schädel vor dem Kopf, Keulenknochen hinter dem Hinterteil, Läufe aus der Haut): sie werden einmal je Auswertung
// hinter die Haut gesetzt (Haut-Eckpunkte mit Normale, Funktion haut/innenHaut; die Ellipsoide passen beim Fuchs nicht zu den Rippen). Es ändert nur die Anzeige (Kopie der Geometrie am Stück), keine Werte (Wildbret, Zonen). Einziger neuer globaler Name: MUSI.
const MUSI=(()=>{
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
// Trefferkörper des Stücks (Zonen Körper, Hals, Kopf, Läufe): einfache Ellipsoide, die der Körperform des Tieres in seiner Haltung folgen
// (dieselben, an denen die Organe in der Auswertung festgemacht werden). Ein Eckpunkt außerhalb aller Ellipsoide wird auf die Oberfläche des nächsten gezogen.
const ZONEN={body:1,vital:1,neck:1,head:1,leg:1},GRENZE=1.18;   // 1,18 = Ellipsoid etwas aufgeblasen (Haut + Fell)
function hullen(g){g.updateMatrixWorld(true);const H=[];
  g.traverse(o=>{if(!o.isMesh||!o.userData||!ZONEN[o.userData.zone]||!o.geometry||o.userData.ana)return;const gb=o.geometry;if(!gb.boundingBox)gb.computeBoundingBox();const bb=gb.boundingBox;if(!bb)return;
    const h=bb.max.clone().sub(bb.min).multiplyScalar(.5);if(h.x<1e-4||h.y<1e-4||h.z<1e-4)return;H.push({inv:new THREE.Matrix4().copy(o.matrixWorld).invert(),m:o.matrixWorld.clone(),c:bb.min.clone().add(bb.max).multiplyScalar(.5),h})});
  return H}
// Haut des Stücks (Körper-Netz mit Skelett): Welt-Lage und Welt-Normale jedes Eckpunkts in der Haltung des Stücks, in ein grobes Raster einsortiert.
// Ein Punkt liegt „innen“, wenn er hinter der Normale des nächsten Hautpunkts liegt. Für Knochen und Organe genauer als die Ellipsoide (Fuchs-Rippen, Läufe).
function haut(g){const pts=[];const P=new THREE.Vector3(),N=new THREE.Vector3(),T=new THREE.Vector3(),T2=new THREE.Vector3(),m4=new THREE.Matrix4();
  let gross=0;g.traverse(o=>{if(o.isSkinnedMesh&&o.geometry&&o.geometry.attributes.position&&!(o.userData&&(o.userData.ana||o.userData.zone)))gross=Math.max(gross,o.geometry.attributes.position.count)});   // nur die Haut des Körpers (größtes Netz), keine Augen, Zähne, Geweih
  g.traverse(o=>{if(!o.isSkinnedMesh||!o.skeleton||!o.geometry||(o.userData&&(o.userData.ana||o.userData.zone)))return;
    const ga=o.geometry,pa=ga.attributes.position,na=ga.attributes.normal,si=ga.attributes.skinIndex,sw=ga.attributes.skinWeight;if(!pa||!na||!si||!sw||pa.count<500||pa.count<gross*.5)return;
    o.skeleton.update();const bm=o.skeleton.boneMatrices,B=o.bindMatrix,BI=o.bindMatrixInverse,W=o.matrixWorld,e=new Array(16);
    for(let i=0;i<pa.count;i++){e.fill(0);
      for(let k=0;k<4;k++){const f='get'+'XYZW'[k],w=sw[f](i);if(!w)continue;const b=si[f](i)*16;for(let j=0;j<16;j++)e[j]+=w*bm[b+j]}
      m4.fromArray(e);P.fromBufferAttribute(pa,i).applyMatrix4(B).applyMatrix4(m4).applyMatrix4(BI).applyMatrix4(W);
      N.fromBufferAttribute(na,i).transformDirection(B).transformDirection(m4).transformDirection(BI).transformDirection(W);
      pts.push(P.x,P.y,P.z,N.x,N.y,N.z)}});
  const n=pts.length/6;if(n<500)return null;
  let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<n;i++)for(let a=0;a<3;a++){const x=pts[i*6+a];if(x<mn[a])mn[a]=x;if(x>mx[a])mx[a]=x}
  const diag=Math.hypot(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]),cell=diag/28,grid=new Map(),key=(x,y,z)=>x+','+y+','+z;
  for(let i=0;i<n;i++){const k=key(Math.floor((pts[i*6]-mn[0])/cell),Math.floor((pts[i*6+1]-mn[1])/cell),Math.floor((pts[i*6+2]-mn[2])/cell));let l=grid.get(k);if(!l)grid.set(k,l=[]);l.push(i)}
  // nächster Hautpunkt: Zellen im Umkreis von 1, dann 2 absuchen
  const nah=(x,y,z)=>{const cx=Math.floor((x-mn[0])/cell),cy=Math.floor((y-mn[1])/cell),cz=Math.floor((z-mn[2])/cell);let best=-1,bd=1e18,r0=0;
    for(let r=1;r<=4;r++){if(best>=0&&r>r0+1)break;   // nach dem ersten Treffer noch einen Ring weiter (der nächste Punkt kann in der Nachbarzelle liegen)
      for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)for(let c=-r;c<=r;c++){if(Math.max(Math.abs(a),Math.abs(b),Math.abs(c))!==r)continue;const l=grid.get(key(cx+a,cy+b,cz+c));if(!l)continue;
        for(const i of l){const dx=pts[i*6]-x,dy=pts[i*6+1]-y,dz=pts[i*6+2]-z,d=dx*dx+dy*dy+dz*dz;if(d<bd){bd=d;best=i;if(!r0)r0=r}}}}
    return best};
  return {pts,diag,nah,n}}
// Knochen/Organe: Punkte, die nicht mindestens „rand“ hinter der Haut liegen, auf diese Fläche setzen
function innenHaut(g,H,was){const hh=haut(g);if(!hh)return null;const {pts,diag,nah}=hh,rand=diag*.004;let n=0,tot=0,mw=0;const v=V3(0,0,0),inv=new THREE.Matrix4();
  g.traverse(o=>{if(!(o.isMesh&&o.userData&&o.userData.ana&&!o.userData.mus)||o.userData.musIn||!o.geometry||!was.kn)return;o.userData.musIn=1;
    const ga=o.geometry,pa=ga.attributes.position,M=o.matrixWorld;inv.copy(M).invert();let pos=null,cnt=0;tot+=pa.count;
    for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(M);const j=nah(v.x,v.y,v.z);if(j<0)continue;
      const nx=pts[j*6+3],ny=pts[j*6+4],nz=pts[j*6+5],d=(v.x-pts[j*6])*nx+(v.y-pts[j*6+1])*ny+(v.z-pts[j*6+2])*nz;   // >0: vor der Haut (außen)
      if(d<=-rand)continue;const mv=d+rand;if(mv>diag*.6)continue;   // sehr weit weg: Treffer an einer fremden Stelle, nicht anfassen
      v.x-=nx*mv;v.y-=ny*mv;v.z-=nz*mv;if(mv>mw)mw=mv;
      if(!pos){o.geometry=ga.clone();pos=o.geometry.attributes.position}
      const q=V3(v.x,v.y,v.z).applyMatrix4(inv);pos.setXYZ(i,q.x,q.y,q.z);cnt++}
    if(pos){pos.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere();n+=cnt}});
  return {n,tot,maxVersatz:mw,haut:hh.n}}
// Eckpunkte außerhalb nach innen holen. Rückgabe: Zahl der versetzten Punkte
function innen(g,was){was=was||{mus:true};
  let hr=null;if(was.kn){try{hr=innenHaut(g,null,was)}catch(e){console.warn('Haut innen',e)}}
  const H=hullen(g);if(!H.length)return {n:0,fehl:'keine Trefferkörper',haut:hr};
  let n=0,tot=0,mw=0;const v=V3(0,0,0),l=V3(0,0,0),inv=new THREE.Matrix4();
  g.traverse(o=>{if(!(o.isMesh&&o.userData&&o.userData.ana)||o.userData.musIn||!o.geometry)return;
    const mus=!!o.userData.mus;if(!mus||!was.mus)return;const gr=GRENZE;o.userData.musIn=1;
    const ga=o.geometry,pa=ga.attributes.position,M=o.matrixWorld;inv.copy(M).invert();let pos=null,cnt=0;tot+=pa.count;
    for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(M);
      let best=1e9,bh=null;
      for(const q of H){l.copy(v).applyMatrix4(q.inv).sub(q.c);const r=(l.x/q.h.x)**2+(l.y/q.h.y)**2+(l.z/q.h.z)**2;if(r<best){best=r;bh=q}}
      if(best<=gr*gr)continue;
      l.copy(v).applyMatrix4(bh.inv).sub(bh.c).multiplyScalar(gr/Math.sqrt(best)).add(bh.c).applyMatrix4(bh.m);   // auf die Oberfläche des (aufgeblasenen) Ellipsoids
      if(!pos){o.geometry=ga.clone();pos=o.geometry.attributes.position}
      const d=v.distanceTo(l);if(d>mw)mw=d;v.copy(l).applyMatrix4(inv);pos.setXYZ(i,v.x,v.y,v.z);cnt++}
    if(pos){pos.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere();n+=cnt}});
  return {n,tot,maxVersatz:mw,hullen:H.length,haut:hr}}
// Einhängen: ANA.review ruft zuerst innen(g) auf – Knochen/Organe immer, Muskeln nur mit Schicht „Muskeln“ (und nur einmal je Auswertung)
if(typeof ANA!=='undefined'&&ANA.review){const _r=ANA.review;ANA.review=function(g,rec,H,opt){
  try{const O=typeof opt==='object'&&opt?opt:{mus:!!opt};
    if(g&&!MUSI.aus){const was={kn:!(rec&&rec.knIn)&&O.fur!=='an',mus:!!O.mus&&!(rec&&rec.musIn)&&O.fur!=='an'};   // bei „Fell: an“ ist nichts zu sehen: erst rechnen, wenn das Fell umgestellt wird
      if(was.kn||was.mus){const t0=performance.now(),res=innen(g,was);if(rec){if(was.kn)rec.knIn=1;if(was.mus)rec.musIn=1;rec.musInInfo=Object.assign(res,{ms:Math.round(performance.now()-t0)})}}}}catch(e){console.warn('Muskeln innen',e)}
  return _r.apply(this,arguments)}}
return {hullen,innen,haut,innenHaut,aus:false};   // aus = true: Prüfhilfe, schaltet das Zurechtrücken ab (Vorher-Bilder)
})();
