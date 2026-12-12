// Gang-Evolution: Werte ausprobieren (alle 5 Hirsche bekommen je eine Einstellung), Fußfolge/Rutschen messen
// Aufruf: node e2_suche.js '<JSON-Liste von Änderungen, je ein Erbgut-Teil>' [stufe 1-3] [basis-Variante 1-5]
const {chromium}=require('playwright');
const L=JSON.parse(process.argv[2]),stufe=+(process.argv[3]||1),basis=+(process.argv[4]||2)-1;   // basis: Variante, auf der alle Versuche aufbauen (Standard V2)
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p=await b.newPage({viewport:{width:640,height:360}});
  p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('http://localhost:8765/test/gang-evolution.html?runde=1');
  await p.waitForFunction(()=>window.GEVO&&GEVO.bereit,null,{timeout:300000});
  for(let k=0;k<L.length;k+=5){
    const r=await p.evaluate(([L,st,bs])=>{const G=GEVO;G.manuell=true;G.stufe=0;for(let i=0;i<120;i++)G.tick(1/60);
      const E=G.H[bs].e;G.H.forEach((D,i)=>{if(L[i]){D.e=GANG_GEN.mische(E,L[i]);G.einrichten(D)}});G.stufe=st;
      for(let i=0;i<6*60;i++)G.tick(1/60);let rut=0;for(let i=0;i<180;i++){G.tick(1/60);G.H.forEach(D=>{D._r=Math.max(D._r||0,D.rutMax)})}
      return G.H.map((D,i)=>{const f=G.fussfolge(D),r={i,rut:+(D._r*100).toFixed(1),streu:f&&+f.streu.toFixed(1),je:f&&+f.je.toFixed(2),folge:f&&f.folge,f:+D.a.gang.f.toFixed(2),ueb:D.ueb.length?+(D.ueb.reduce((x,y)=>x+y,0)/D.ueb.length*100).toFixed(1):null};D._r=0;return r})},[L.slice(k,k+5),stufe,basis]);
    r.forEach((x,i)=>{if(L[k+i])console.log(JSON.stringify(L[k+i]),'→',JSON.stringify(x))});
    await p.reload();await p.waitForFunction(()=>window.GEVO&&GEVO.bereit,null,{timeout:300000});
  }
  await b.close()})();
