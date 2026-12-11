// Bild im Spiel: Rotte und Rehe an der Kirrung, durch das Fernglas (Tageslicht)
const {W,spiel,draussen}=require('../update/u.js');
(async()=>{const {b,pg}=await spiel();try{await draussen(pg);await pg.q('tdSet(13*60,true)');await W(1500);
  await pg.q(`(()=>{KIRRUNG.apply(Object.assign(KIRRUNG.collect(),{trog:[{art:'mais',menge:2.5,bis:wkNow()+5000}]}));for(const a of animals)scene.remove(a.g);animals.length=0;const st=KIRRUNG.stelle();
    for(const [k,dx,dz] of [['bache',-5,4],['frischling',-4,5],['frischling',-6,3],['ricke',5,-2],['kitz',6,-1]]){const a=makeAnimal(k);a.g.userData.animal=a;scene.add(a.g);animals.push(a);a.g.position.set(st.x+dx,heightAt(st.x+dx,st.z+dz),st.z+dz);a.state='graze';a.wait=999;a.v=0}
    for(let i=0;i<12/.05;i++){time+=.05;updateAnimals(.05);glbUpdateAll(.05)}paused=false;optWant='glass';return 1})()`);await W(2500);
  // eigene Kamera neben der Kirrung, ein Bild direkt aus dem Spiel-Renderer
  const url=await pg.q(`(()=>{const st=KIRRUNG.stelle(),c=new THREE.PerspectiveCamera(45,innerWidth/innerHeight,.1,500);
    for(let i=0;i<40;i++){time+=.05;updateAnimals(.05);glbUpdateAll(.05)}const y=heightAt(st.x,st.z);c.position.set(st.x+9,y+2.2,st.z+9);c.lookAt(st.x,y+.4,st.z);
    renderer.render(scene,c);return renderer.domElement.toDataURL('image/jpeg',.85)})()`);
  require('fs').writeFileSync((process.env.BILDER||'/var/tmp/tlpg/bilder/')+'g2_kirrung.jpg',Buffer.from(url.split(',')[1],'base64'));
  console.log(await pg.q(`animals.map(a=>a.kk+(a.krgFrisst?' frisst':'')+' '+a.state).join(', ')`));
}catch(e){console.log('FEHLER',e.message)}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
