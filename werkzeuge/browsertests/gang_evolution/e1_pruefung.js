// Gang-Evolution: Seite laden, alle 5 Varianten in Ziehen/Trab/Flucht rechnen, Rutschen/Übertritt/Takt messen, Fehler sammeln
// Aufruf: node e1_pruefung.js [http://localhost:8765] [bildordner] [runde]
const {chromium}=require('playwright');
const base=process.argv[2]||'http://localhost:8765',out=process.argv[3]||'.',runde=process.argv[4]||1;
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p=await b.newPage({viewport:{width:1180,height:664}});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto(base+'/test/gang-evolution.html?runde='+runde);
  await p.waitForFunction(()=>window.GEVO&&GEVO.bereit,null,{timeout:300000});
  const r=await p.evaluate(()=>{const G=GEVO;G.manuell=true;const res={};
    for(const st of [1,2,3]){G.stufe=st;for(let i=0;i<5*60;i++)G.tick(1/60);G.H.forEach(D=>D.ueb.length=0);
      // Messen über 2 s
      const m=G.H.map(()=>({rut:0,v:0,f:0,n:0}));
      for(let i=0;i<120;i++){G.tick(1/60);G.H.forEach((D,k)=>{const N=D.a.gang;m[k].rut=Math.max(m[k].rut,D.rutMax);m[k].v+=N.vr;m[k].f+=N.f;m[k].n++})}
      res[st]=G.H.map((D,k)=>({id:D.v.id,gang:D.a.gang.gA+'/'+D.a.gang.gB,v:+(m[k].v/m[k].n).toFixed(2),f:+(m[k].f/m[k].n).toFixed(2),rutCm:+(m[k].rut*100).toFixed(1),
        ueb:D.ueb.length?+(D.ueb.reduce((x,y)=>x+y,0)/D.ueb.length*100).toFixed(1):null,...(f=>f?{folge:f.folge,streu:+f.streu.toFixed(1),je:+f.je.toFixed(2)}:{})(G.fussfolge(D))}))}
    return res});
  for(const st in r){console.log('Stufe',st);for(const x of r[st])console.log(' ',JSON.stringify(x))}
  await p.evaluate(()=>{GEVO.manuell=false;GEVO.zeit=0;GEVO.stufe=1});
  await p.evaluate(()=>{for(let i=0;i<180;i++)GEVO.tick(1/60)});
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  await p.screenshot({path:out+'/e1_einzeln.png'});
  await p.evaluate(()=>{GEVO.alle=true;GEVO.zeige()});
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  await p.screenshot({path:out+'/e1_alle.png'});
  console.log('Fehler:',errs.length?errs:'keine');await b.close();
})();
