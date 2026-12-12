// Gang je Stück: jede Wildart laden, alle Stücke in Ziehen/Trab/Flucht rechnen, Tempo/Takt/timeScale/Rutschen/Fußfolge messen, Fehler sammeln
// Aufruf: node e8_stuecke.js [bildordner] [arten z. B. rot,reh,dam,sau] [http://localhost:8765] [JS-Änderung zum Ausprobieren, z. B. "GANG.takt0=.8"]
const {chromium}=require('playwright');
const out=process.argv[2]||'.',arten=(process.argv[3]||'rot,reh,dam,sau').split(','),base=process.argv[4]||'http://localhost:8765',probe=process.argv[5]||'';
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  for(const art of arten){
    const p=await b.newPage({viewport:{width:1180,height:664}});
    const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
    await p.goto(`${base}/test/gang-stuecke.html?art=${art}&alle=1`);
    await p.waitForFunction(()=>window.GSTK&&GSTK.bereit,null,{timeout:300000});
    await p.evaluate(pr=>{GSTK.manuell=true;if(pr)(0,eval)(pr)},probe);
    for(const st of [1,2,3]){
      const r=await p.evaluate(st=>{const G=GSTK;G.stufe=st;for(let i=0;i<300;i++)G.tick(1/60);let res=G.S.map(D=>({mx:0}));
        for(let i=0;i<120;i++){G.tick(1/60);G.S.forEach((D,k)=>{res[k].mx=Math.max(res[k].mx,D.rutMax)})}
        return G.S.map((D,k)=>{const N=D.a.gang,ff=G.fussfolge(D),set=D.a.glb.src==='boar'?'boar':'deer',T=gangTempo(D.a);
          const sl=x=>(GANG.schritt[set][x]||0)*D.a.s*(/galopp|sprung/.test(x)?T.A.weit:1),Sn=sl(N.gA);
          return {s:D.name,gang:N.gA+(N.mixW>.05?'/'+N.gB:''),v:+N.vr.toFixed(2),f:+N.f.toFixed(2),ts:+(N.f/(N.vr/Sn)).toFixed(2),rutCm:+(res[k].mx*100).toFixed(1),
            ruck:Math.round(D.ruckMax),folge:ff&&ff.folge,streu:ff&&+ff.streu.toFixed(1),je:ff&&+ff.je.toFixed(2),ik:N.legs.some(l=>l.plant)}})},st);
      console.log(art,'Stufe',st);r.forEach(x=>console.log('  '+JSON.stringify(x)));
      if(st===2){await p.evaluate(()=>{GSTK.zeichne();GSTK.zeige()});await p.screenshot({path:`${out}/e8_${art}_trab.png`})}}
    console.log(art,'Fehler:',errs.length?errs.slice(0,5):'keine');await p.close()}
  await b.close()})();
