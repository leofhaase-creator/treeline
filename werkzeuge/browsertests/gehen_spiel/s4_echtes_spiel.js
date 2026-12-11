// Echtes Spiel (Hauptordner, mit Anmeldung über den Ersatz-Server): neues Konto, Freie Jagd, Rot-/Dam-/Rehwild ziehen mit dem Video-Schritt.
// Vorher: PostgreSQL :5433 mit supabase/*.sql, python3 werkzeuge/ersatz_server.py --port 8787, python3 -m http.server 8000 im Hauptordner.
const {W,neu,start,anmelden}=require('../release/h.js');
const KEY='sb_publishable_KDwdheN19oVQJZgmi7DruA_5FZvm8uE',out=process.env.BILDER||'./';
(async()=>{const b=await start();const mail='gehen'+(Date.now()%100000)+'@test.de';
  await fetch('http://localhost:8787/auth/v1/signup',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({email:mail,password:'geheim123'})});
  const {ctx,pg}=await neu(b);try{
  await pg.goto('http://localhost:8000/index.html?server=http://localhost:8787');await anmelden(pg,mail);
  await pg.until('document.getElementById("kNeu")&&/leer|erstellt/.test(document.getElementById("tlBox").innerText)',120);await pg.q('document.getElementById("kNeu").click()');
  await pg.until('document.getElementById("tlmFrei")',120);await pg.q('document.getElementById("tlmFrei").click()');
  await pg.until('started&&SAVE.gateDone&&GLBA.ready',400);await W(4000);
  await pg.q('(()=>{const n=document.getElementById("tlNewsOk");if(n&&document.getElementById("tlNews").classList.contains("on"))n.click()})()');
  console.log('Echtes Spiel:',await pg.q('JSON.stringify({testordner:!!window.TL_TESTORDNER,testKnopf:!!document.getElementById("tlmTestBtn"),GEHV:typeof GEHV,gangarten:typeof GANG,dss:typeof DSS!=="undefined"&&DSS.ready,credits:/Kent MORI/.test(document.getElementById("credits").textContent),geh:[GANG.art.rot.geh,GANG.art.reh.geh,GANG.art.dam.geh]})'));
  await pg.q('paused=false;if(LODGE.in&&typeof lodgeLeave==="function")lodgeLeave();ISLE.cur=1;ISLE.arrive=null;isleSetup();hsSeat&&hsSeat()');await W(4000);
  console.log(await pg.q(`(()=>{paused=true;for(const a of animals)scene.remove(a.g);animals.length=0;GEHV.PR.verstoss=0;GEHV.PR.bilder=0;const c=cam.position;let i=0;
    for(const k of ['hirsch','damhirsch','rehbock']){const a=makeAnimal(k);a.g.userData.animal=a;scene.add(a.g);animals.push(a);const x=c.x-8+i*8,z=c.z-30;
      a.g.position.set(x,heightAt(x,z),z);a.home=a.g.position.clone();a.wpLeft=6;a.target=wpFor(a);a.g.rotation.y=Math.atan2(a.target.x-x,a.target.z-z);a.state='walk';i++}
    for(let n=0;n<15/.05;n++){time+=.05;updateAnimals(.05);glbUpdateAll(.05)}paused=false;
    return animals.map(a=>a.kk+':'+a.state+' geh='+(a.gang?(a.gang.vw*a.gang.w).toFixed(2):'?')).join(', ')+' | Prüfungen '+GEHV.PR.bilder+', Verstöße '+GEHV.PR.verstoss})()`));
  const url=await pg.q(`(()=>{const a=animals.find(x=>x.kk==='damhirsch');for(let n=0;n<400&&!(a.gang&&a.gang.vw*a.gang.w>.9&&a.state==='walk');n++){time+=.05;updateAnimals(.05);glbUpdateAll(.05)}
    const p=a.g.position,y=a.g.rotation.y,cc=new THREE.PerspectiveCamera(35,innerWidth/innerHeight,.1,500),d=2.2+a.s*3.2;
    cc.position.set(p.x+Math.cos(y)*d,p.y+.55*a.s+.4,p.z-Math.sin(y)*d);cc.lookAt(p.x,p.y+.55*a.s,p.z);renderer.render(scene,cc);return renderer.domElement.toDataURL('image/jpeg',.88)})()`);
  require('fs').writeFileSync(out+'s4_echt_damhirsch.jpg',Buffer.from(url.split(',')[1],'base64'));
  await W(3000);await pg.shot('s4_echt_kanzel');
}catch(e){console.log('FEHLER',e.message);await pg.shot('s4_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
