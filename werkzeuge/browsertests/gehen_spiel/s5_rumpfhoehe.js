// Rumpfhöhe im Spiel (test/gangarten.html): 3 s Stehen → 4 s Gehen → 4 s Stehen, je Bild (Mitte Hüft-/Schultergelenk, cm über dem Boden). Aufruf: node s5_rumpfhoehe.js [http://localhost:8000] [hirsch]
const {chromium}=require('playwright');
const base=process.argv[2]||'http://localhost:8000',art=process.argv[3]||'hirsch',port=base.replace(/\D/g,'');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p=await b.newPage({viewport:{width:900,height:520}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto(`${base}/test/gangarten.html?art=${art}`);
  await p.waitForFunction(()=>window.GANGTEST&&GANGTEST.a&&GANGTEST.a.gang,null,{timeout:240000});
  const r=await p.evaluate(()=>{const T=GANGTEST;T.zeit=0;GANG.far=110;T.stufe=0;const a=T.a,dt=1/60,v=new THREE.Vector3();
    const B=n=>{let f=null;a.glb.root.traverse(o=>{if(!f&&o.isBone&&o.name.startsWith(n))f=o});return f};
    const bs=['Spine1','Hips','Pelvis','Spine','Root'].map(B).filter(Boolean),hip=B('LegBL1'),sh=B('LegFLCollarbone');
    const hy=o=>{o.getWorldPosition(v);return v.y-heightAt(v.x,v.z)};
    const rows=[];let t=0;
    for(let i=0;i<180;i++){T.schritt(dt);t+=dt}
    const plan=[[1,4],[0,4]];
    for(const [st,dauer] of plan){T.stufe=st;for(let i=0;i<dauer/dt;i++){T.schritt(dt);t+=dt;const N=a.gang;
      rows.push([+(t-3).toFixed(3),st,+(hy(bs[0])*100).toFixed(2),+(hy(hip)*100).toFixed(2),+(hy(sh)*100).toFixed(2),+N.w.toFixed(3),+N.vw.toFixed(2),+a.v.toFixed(3),+(N.amp||0).toFixed(2)])}}
    return {bone:bs[0]&&bs[0].name,rows,PR:GEHV.PR}});
  console.log(JSON.stringify({bone:r.bone,PR:{bilder:r.PR.bilder,verstoss:r.PR.verstoss,letzter:r.PR.letzter,miss:r.PR.miss,hub:r.PR.hub,vWo:r.PR.vWo},errs}));
  require('fs').writeFileSync(`spiel_${port}_${art}.json`,JSON.stringify(r.rows));
  // Kurzausgabe
  for(const row of r.rows.filter((x,i)=>i%15===0))console.log(row.join('\t'));
  await b.close()})();
