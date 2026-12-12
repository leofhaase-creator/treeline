// Seitenansicht Hirsch im Spiel (test/gangarten.html): Stehen → Losgehen bei 0 / 0,3 / 0,6 / 1,0 s, feste Kamerahöhe. Aufruf: node s6_losgehen_bilder.js [http://localhost:8000] [name] (alter Stand: zweiter Server mit altem Commit)
const {chromium}=require('playwright');const base=process.argv[2]||'http://localhost:8000',tag=process.argv[3]||'nachher';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p=await b.newPage({viewport:{width:760,height:560}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.addInitScript(()=>{let s=12345;Math.random=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}});
  await p.goto(`${base}/test/gangarten.html?art=hirsch&tempo=0`);
  await p.waitForFunction(()=>window.GANGTEST&&GANGTEST.a&&GANGTEST.a.gang,null,{timeout:240000});
  await p.evaluate(()=>{for(const e of document.body.children)if(!e.contains(renderer.domElement)&&e.tagName!=='SCRIPT')e.style.setProperty('display','none','important')});
  await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const T=GANGTEST;T.zeit=0;GANG.far=110;T.stufe=0;for(let i=0;i<180;i++)T.schritt(1/60);
    const a=T.a,v=new THREE.Vector3();const B=n=>{let f=null;a.glb.root.traverse(o=>{if(!f&&o.isBone&&o.name.startsWith(n))f=o});return f};
    window.__hip=B('LegBL1');window.__sh=B('LegFLCollarbone');window.__ry=()=>{a.g.updateMatrixWorld(true);__hip.getWorldPosition(v);const y1=v.y;__sh.getWorldPosition(v);return (y1+v.y)/2};
    window.__y0=__ry();window.__t=0;T.stufe=1});
  const fs=require('fs');
  for(const tt of [0,.3,.6,1.0]){
    const r=await p.evaluate(tt=>{const T=GANGTEST,a=T.a;while(__t<tt-1e-6){T.schritt(1/60);__t+=1/60}
      const g=a.g;cam.position.set(g.position.x+3.6,__y0*.75,g.position.z+.35);cam.lookAt(g.position.x,__y0*.72,g.position.z+.35);cam.updateProjectionMatrix();
      sun.position.set(g.position.x+20,g.position.y+40,g.position.z+12);sun.target.position.copy(g.position);
      renderer.render(scene,cam);
      // Linie Rumpfhöhe im Stand (Mitte Hüft-/Schultergelenk) und jetzt: Bildschirmhöhe
      const v=new THREE.Vector3(g.position.x,__y0,g.position.z+.35).project(cam),v2=new THREE.Vector3(g.position.x,__ry(),g.position.z+.35).project(cam);
      return {y0:(1-v.y)/2,y:(1-v2.y)/2,dcm:+((__ry()-__y0)*100).toFixed(1)}},tt);
    await p.screenshot({path:`bild_${tag}_${tt.toFixed(1)}.png`});fs.writeFileSync(`bild_${tag}_${tt.toFixed(1)}.json`,JSON.stringify(r));console.log(tag,tt,JSON.stringify(r))}
  console.log('Fehler',JSON.stringify(errs));await b.close()})();
