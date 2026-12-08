// Nachbesserung 9: etwa halb so viel Schweiß am Anschuss und auf der Fährte bis zum Wundbett, Schweiß leuchtet (Dämmerung)
const {W,spiel,draussen}=require('../update/u.js');
(async()=>{const {b,pg}=await spiel();try{await draussen(pg);
  await pg.q('tdSet(20*60+50,true)');await W(1500);
  console.log(await pg.q(`(()=>{for(const a of animals)scene.remove(a.g);animals.length=0;const d0=decals.length;
    const a=makeAnimal('rehbock');a.g.userData.animal=a;scene.add(a.g);animals.push(a);
    const f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();const p=cam.position.clone().addScaledVector(f,45);p.y=heightAt(p.x,p.z);
    a.g.position.copy(p);a.g.rotation.y=Math.atan2(f.x,f.z)+Math.PI/2;a.state='stand';a.wait=999;a.v=0;a.g.updateMatrixWorld(true);
    const hp=p.clone();hp.y+=.8;anschuss(a,hp,f.clone(),'body');addAnschuss(a,a.anschuss.x,a.anschuss.z,'body');
    hpHit(a,'body',0);a.wounded=true;a.leader=null;a.hitWhat='Test';a.shotDist='45 m';a.state='flee';a.target=exitFor(a,true);a.v=a.t.run*.5;
    window._a=a;window._p0=p.clone();window._d0=d0;return 'Anschuss-Tropfen: '+(decals.length-d0)})()`));
  console.log(await pg.q(`(()=>{paused=true;const a=window._a;let bett=null;for(let i=0;i<60*20;i++){time+=.05;updateAnimals(.05);glbUpdateAll(.05);updateHealth(.05);updateBlood(.05);if(a.nsLiegt&&!bett)bett=a.g.position.clone()}
    const weg=a.g.position.distanceTo(window._p0);return 'Fährte+Wundbett: '+(decals.length-window._d0)+' Schweiß-Flecken auf '+Math.round(weg)+' m · Wundbett '+(bett?'ja':'nein')+' · Leuchten '+LAMPU.uBlutGlow.value.toFixed(2)+' (Dunkelheit '+tdDark(TD.min).toFixed(2)+')'})()`));
  // Bild: zu Fuß am Anschuss, Blick die Fährte entlang
  await pg.q(`(()=>{const a=window._a,p0=window._p0,q=a.g.position;const d=new THREE.Vector3(q.x-p0.x,0,q.z-p0.z).normalize();PL.onFoot=true;PL.x=p0.x-d.x*3;PL.z=p0.z-d.z*3;document.body.classList.add('walk');updatePirsch(.016);
    yaw=Math.atan2(-d.x,-d.z);pitch=-.32;paused=false;return 1})()`);await W(4000);
  await pg.shot('n9_schweiss');
}catch(e){console.log('FEHLER',e.message);await pg.shot('n9_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
