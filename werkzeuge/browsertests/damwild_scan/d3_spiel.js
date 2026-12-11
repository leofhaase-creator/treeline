// Im Spiel (Testordner): Damhirsche Stufe 0–6 nebeneinander mit den neuen Schaufeln (TDS2), Bild aus dem Spiel-Renderer
// Vorher: werkzeuge/testordner.sh, im Hauptordner python3 -m http.server 8000
const {W,spiel,draussen}=require('../update/u.js');
(async()=>{const {b,pg}=await spiel();try{await draussen(pg);await pg.q('tdSet(13*60,true)');await W(1500);
  await pg.until('typeof DSS!=="undefined"&&DSS.ready',300);
  console.log('Format',await pg.q('DSS.data.fmt'),'Stangen',await pg.q('DSS.data.heads.length'));
  console.log('Danke-Zeile nennt den Scan:',await pg.q('(document.getElementById("credits")||{}).textContent.includes("Kent MORI")'));
  const url=await pg.q(`(()=>{for(const a of animals)scene.remove(a.g);animals.length=0;const c=new THREE.PerspectiveCamera(35,innerWidth/innerHeight,.1,500);
    const p=cam.position.clone(),f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();const s=new THREE.Vector3(-f.z,0,f.x);
    const c0=p.clone().addScaledVector(f,14);const out=[];
    for(let t=0;t<7;t++){const a=makeAnimal('damhirsch');a.dam.tier=t;if(a.damAnt&&a.damAnt.parent)a.damAnt.parent.remove(a.damAnt);
      // Stufe festlegen, Schaufeln neu aufsetzen (wie schaufelnAuf in damwild_spiel.js)
      a.damT=DAMSPIEL.trophae(t,a.dam.seed);const A={root:a.glb.root,head:a.glb.head};a.damT.bh=DAM.pedicles(A).bh;const g=DSS.build(a.damT,{farbe:0,ansatz:false});a.damAnt=DAM.mountAntler(A,g,.18);a.damName=DSS.TIERS[t];
      scene.add(a.g);animals.push(a);const x=c0.clone().addScaledVector(s,(t-3)*2.2);a.g.position.set(x.x,heightAt(x.x,x.z),x.z);a.g.rotation.y=Math.atan2(s.x,s.z);a.state='graze';a.wait=999;a.v=0;out.push(a)}
    return 1})()`);
  await pg.q(`(()=>{for(let i=0;i<20;i++){time+=.05;updateAnimals(.05);glbUpdateAll(.05)}return 1})()`);
  console.log(await pg.q('animals.map(a=>a.kk+" Stufe "+a.dam.tier+(a.damAnt?" mit Schaufeln":" OHNE")+" "+(a.damT?a.damT.name:"")).join(" | ")'));
  const img=await pg.q(`(()=>{const p=cam.position.clone(),f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();const c0=p.clone().addScaledVector(f,14);
    const c=new THREE.PerspectiveCamera(32,innerWidth/innerHeight,.1,500);const y=heightAt(c0.x,c0.z);c.position.set(p.x,y+1.6,p.z);c.lookAt(c0.x,y+1.1,c0.z);renderer.render(scene,c);return renderer.domElement.toDataURL('image/jpeg',.88)})()`);
  require('fs').writeFileSync((process.env.BILDER||'/tmp/bilder/')+'g_spiel_stufen.jpg',Buffer.from(img.split(',')[1],'base64'));
}catch(e){console.log('FEHLER',e.message)}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
