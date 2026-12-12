// Gang-Evolution: Übergänge und Rutschen messen. Alle 5 Hirsche bekommen je eine Einstellung (auf Basis einer Variante).
// Ablauf: Ziehen 5 s → Stehen 3 s → Ziehen 4 s → Trab 4 s → Flucht 4 s. Gemessen: Ruck (schnellste Laufknochen-Drehung, °/s)
// im gleichmäßigen Ziehen, beim Stehenbleiben, beim Wechsel Ziehen→Trab; Rutschen und Takt in Trab und Flucht.
// Aufruf: node e6_uebergang.js '<JSON-Liste von Änderungen>' [basis-Variante 1-5] [runde]
const {chromium}=require('playwright');
const L=JSON.parse(process.argv[2]),basis=+(process.argv[3]||1)-1,runde=process.argv[4]||1;
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p=await b.newPage({viewport:{width:640,height:360}});
  p.on('pageerror',e=>console.log('ERR',e.message));
  for(let k=0;k<L.length;k+=5){
    await p.goto('http://localhost:8765/test/gang-evolution.html?runde='+runde);
    await p.waitForFunction(()=>window.GEVO&&GEVO.bereit,null,{timeout:300000});
    const r=await p.evaluate(([L,bs])=>{const G=GEVO;G.manuell=true;const E=G.H[bs].e;
      G.H.forEach((D,i)=>{D.e=GANG_GEN.mische(E,L[i]||{});G.einrichten(D)});
      const run=(st,s,f)=>{G.stufe=st;for(let i=0;i<s*60;i++){G.tick(1/60);if(f)f(i)}};
      const M=G.H.map(()=>({}));const mx=(key,fn)=>G.H.forEach((D,i)=>{M[i][key]=Math.max(M[i][key]||0,fn(D))});
      run(1,5,i=>{if(i>3*60)mx('ruckZiehen',D=>D.ruckL.length?D.ruckL[D.ruckL.length-1][1]:0)});
      run(0,3,()=>mx('ruckStehen',D=>D.ruckL[D.ruckL.length-1][1]));
      run(1,4);run(2,4,i=>{if(i<2*60)mx('ruckZT',D=>D.ruckL[D.ruckL.length-1][1]);if(i>2.5*60)mx('rutTrab',D=>D.rutMax*100)});
      G.H.forEach((D,i)=>{const f=G.fussfolge(D);M[i].streuTrab=f&&+f.streu.toFixed(1)});
      run(3,4,i=>{if(i>2.5*60)mx('rutFlucht',D=>D.rutMax*100);if(i<2*60)mx('ruckTF',D=>D.ruckL[D.ruckL.length-1][1])});
      G.H.forEach((D,i)=>{const f=G.fussfolge(D);M[i].streuFlucht=f&&+f.streu.toFixed(1)});
      return M.map(m=>{for(const x in m)if(typeof m[x]==='number')m[x]=Math.round(m[x]*10)/10;return m})},[L.slice(k,k+5),basis]);
    r.forEach((x,i)=>{if(L[k+i])console.log(JSON.stringify(L[k+i]),'→',JSON.stringify(x))});
  }
  await b.close()})();
