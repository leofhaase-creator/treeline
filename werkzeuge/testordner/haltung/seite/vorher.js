'use strict';
// Nur für den Knopf „Vorher“: Haltung, wie sie heute im Spiel ist (Abschrift aus js/wildkammer.js wkModel und js/animals.js/glbassets.js, Stand 22.12.2026).
const VORHER={};
VORHER.haken=a=>{const G=a.glb;if(G.mixer){G.mixer.stopAllAction();if(G.src==='deer'){const c=G.acts.Deer_Idle||Object.values(G.acts)[0];if(c){c.reset();c.play();c.time=0;G.mixer.update(0)}}}
  const n1=G.neck[0],V=G.V;if(n1)n1.scale.set(V.neck,1,V.neck);if(G.head)G.head.scale.set(V.head/V.neck,V.head,V.head/V.neck);
  a.g.rotation.order='YXZ';a.g.rotation.set(Math.PI/2,-Math.PI/2,0);a.g.updateMatrixWorld(true)};
VORHER.box=g=>{const b=new THREE.Box3(),v=new THREE.Vector3();g.updateMatrixWorld(true);g.traverse(o=>{if(!o.isSkinnedMesh||!o.visible||o.userData.ana)return;const p=o.geometry.attributes.position,st=Math.max(1,Math.floor(p.count/400));for(let i=0;i<p.count;i+=st){v.fromBufferAttribute(p,i);o.boneTransform(i,v);b.expandByPoint(v.applyMatrix4(o.matrixWorld))}});return b};
VORHER.liegen=(a,h,ry)=>{const t=a.t,s=a.g.scale.x;a.state='down';a.fall=1;a.side=1;a.v=0;a.g.rotation.order='YXZ';a.g.rotation.set(0,ry,Math.PI/2);a.g.position.y=h(a.g.position.x,a.g.position.z)+t.w*.48*s;
  a.legs.forEach(L=>{L.hip.rotation.x=L.hb+(L.front?-.35:.4);L.knee.rotation.x=L.kb+.25});a.hp.rotation.x=t.tilt+.7;a.hp.rotation.y=0;a.hd.rotation.x=t.headTilt;glbPose(a,0)};
