// Rechenzeit der Gangarten (glbUpdateAll) mit vielen Stücken nah an der Kanzel
const {W,spiel,draussen}=require('../update/u.js');
(async()=>{const {b,pg}=await spiel();try{await draussen(pg);
  console.log(await pg.q(`(()=>{for(const a of animals)scene.remove(a.g);animals.length=0;const c=cam.position;
    for(let i=0;i<20;i++){const k=['hirsch','alttier','kalb','bache','frischling','ricke','kitz','fuchs','damtier','keiler'][i%10],a=makeAnimal(k);a.g.userData.animal=a;scene.add(a.g);animals.push(a);
      const x=c.x+30+(i%5)*6,z=c.z+(i/5|0)*6;a.g.position.set(x,heightAt(x,z),z);a.state='walk';a.target=new THREE.Vector3(x+200,0,z);a.wpLeft=99}
    for(let i=0;i<60;i++){time+=.05;updateAnimals(.05);glbUpdateAll(.05)}
    const t=[0,0];for(const mit of [1,0]){const keep=window.gangKoerper;if(!mit)window.gangKoerper=undefined;const t0=performance.now();for(let i=0;i<60;i++){time+=.05;updateAnimals(.05);glbUpdateAll(.05)}t[mit]=(performance.now()-t0)/60;if(!mit)window.gangKoerper=keep}
    return '20 Stücke: mit Gangarten '+t[1].toFixed(2)+' ms/Bild, ohne '+t[0].toFixed(2)+' ms/Bild (Testbrowser, ohne Grafikkarte)'})()`));
}catch(e){console.log('FEHLER',e.message)}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
