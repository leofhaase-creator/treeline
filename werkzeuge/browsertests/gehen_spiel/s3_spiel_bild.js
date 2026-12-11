// Gehen aus Video im echten Spielablauf (Testordner): Rotwild, Damwild, Rehwild ziehen über die Fläche, Bilder aus dem Spiel-Renderer
// Vorher: werkzeuge/testordner.sh, python3 -m http.server 8000 im Hauptordner. Aufruf: BILDER=ordner/ node s3_spiel_bild.js
const {W,spiel,draussen}=require('../update/u.js');
const out=process.env.BILDER||'./';
(async()=>{const {b,pg}=await spiel();try{await draussen(pg);await pg.q('tdSet(13*60,true)');await W(1500);
  const r=await pg.q(`(()=>{paused=true;for(const a of animals)scene.remove(a.g);animals.length=0;GEHV.PR.verstoss=0;GEHV.PR.bilder=0;
    const c=cam.position,L=[];let i=0;
    for(const k of ['hirsch','alttier','damhirsch','damtier','rehbock','ricke']){const a=makeAnimal(k);a.g.userData.animal=a;scene.add(a.g);animals.push(a);
      const x=c.x-12+i*5,z=c.z-35-(i%2)*6;a.g.position.set(x,heightAt(x,z),z);a.home=a.g.position.clone();a.wpLeft=6;a.target=wpFor(a);a.g.rotation.y=Math.atan2(a.target.x-x,a.target.z-z);a.state='walk';a.v=0;a.wait=0;L.push(a);i++}
    for(let n=0;n<20/.05;n++){time+=.05;updateAnimals(.05);glbUpdateAll(.05)}
    return animals.map(a=>a.kk+':'+a.state+' v='+(a.gang?a.gang.vr.toFixed(2):'?')+' geh='+(a.gang?a.gang.vw.toFixed(2):'?')).join(', ')+' | Prüfungen '+GEHV.PR.bilder+', Verstöße '+GEHV.PR.verstoss})()`);
  console.log(r);
  for(const kk of ['hirsch','damhirsch','rehbock']){
    const url=await pg.q(`(()=>{const a=animals.find(x=>x.kk==='${kk}');if(!a)return '';
      // laufen lassen, bis das Stück geht (vw > 0,9)
      for(let n=0;n<400&&!(a.gang&&a.gang.vw*a.gang.w>.9&&a.state==='walk');n++){time+=.05;updateAnimals(.05);glbUpdateAll(.05)}
      for(let n=0;n<6;n++){time+=1/60;updateAnimals(1/60);glbUpdateAll(1/60)}
      const p=a.g.position,y=a.g.rotation.y,cc=new THREE.PerspectiveCamera(35,innerWidth/innerHeight,.1,500),d=2.2+a.s*3.2;
      cc.position.set(p.x+Math.cos(y)*d,p.y+.55*a.s+.4,p.z-Math.sin(y)*d);cc.lookAt(p.x,p.y+.55*a.s,p.z);
      renderer.render(scene,cc);return renderer.domElement.toDataURL('image/jpeg',.88)})()`);
    if(url)require('fs').writeFileSync(out+'s3_'+kk+'.jpg',Buffer.from(url.split(',')[1],'base64'));
  }
  console.log(await pg.q(`'Verstöße '+GEHV.PR.verstoss+' bei '+GEHV.PR.bilder+' Prüfungen'+(GEHV.PR.letzter?' ('+GEHV.PR.letzter+')':'')`));
}catch(e){console.log('FEHLER',e.message)}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
