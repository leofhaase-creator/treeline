'use strict';
// ===================== Testseite: Wild aus den Modellen des Spiels (js/glbassets.js, models/) =====================
const TIERE=(()=>{
let bereit=null;
const lade=()=>bereit||(bereit=loadGLBAssets(null,{noPlants:1}).then(ok=>{if(!ok)throw new Error('Wildmodelle: '+GLBA.status);return true}));
const NAMEN={hirsch:'Der Rothirsch',alttier:'Das Alttier',kalb:'Das Kalb',rehbock:'Der Rehbock',ricke:'Die Ricke',kitz:'Das Kitz',keiler:'Der Keiler',bache:'Die Bache',ueberl:'Der Überläufer',frischling:'Der Frischling',fuchs:'Der Fuchs'};
function mach(art,seed){const V=GLB_VAR[art],src=V.src,G=GLBA[src],z=HANDY.quellen.zufall('tier'+seed);
  const g=new THREE.Group(),root=THREE.SkeletonUtils.clone(G.scene);g.scale.setScalar(V.s);if(src==='deer'){root.scale.setScalar(.01);root.rotation.y=-Math.PI/2}g.add(root);
  const bones={};root.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isMesh){o.frustumCulled=false;
    if(o.isSkinnedMesh){o.material=o.material.clone();if(V.roe&&GLBA.roeOK)roeShaderG(o.material,V);else o.material.color.setRGB(...V.tint);if(V.stripes)stripeShaderG(o.material);if(src==='fox')foxShaderG(o.material);eyeGloss(o.material,src)}
    else if(src==='deer')o.visible=V.antler===1;else if(src!=='fox'){o.visible=V.tusk>0;if(V.tusk>0&&V.tusk!==1){o.geometry=o.geometry.clone();scaleInPlace(o,V.tusk)}}}});
  const B=p=>{const n=Object.keys(bones).find(b=>b.startsWith(p));return n?bones[n]:null};
  if(V.antler==='reh'&&GLBA.roeAnt){const hb=B('Head');if(hb)hb.add(new THREE.Mesh(GLBA.roeAnt,GLBA.roeAntM))}
  let mixer=null,dauer=1;if(G.animations.length){mixer=new THREE.AnimationMixer(root);const C={};for(const c of G.animations)C[c.name.split('|').pop()]=c;
    const c=C.Deer_Idle||C.Boar_Idle||G.animations[0],a=mixer.clipAction(c);a.play();dauer=c.duration;mixer.update(z()*dauer)}
  const kn=(src==='fox'?['head','Spine_05','thigh_bR','leg_fR','leg_fL','leg_bR','leg_bL','neck']:['Head','Chest','LegBR1','LegFR3','LegFL3','LegBR3','LegBL3','Neck2']).map(B).filter(Boolean);
  const punkte=kn.map(()=>new THREE.Vector3());punkte.push(new THREE.Vector3());
  const t={art,name:NAMEN[art].replace(/^(Der|Die|Das) /,''),satz:NAMEN[art],g,mixer,bones,punkte,kopf:punkte[0],kern:punkte[1],r:.34*V.s/.95,
    messen(){g.updateMatrixWorld(true);kn.forEach((b,i)=>b.getWorldPosition(punkte[i]));punkte[punkte.length-1].copy(punkte[0]).y+=(src==='deer'&&V.antler===1?.32:.12)*V.s;return t}};
  return t}
return {lade,mach,NAMEN};
})();
