// Gehen aus Video im Spiel: Prüfseite test/gangarten.html (Spiel-Code aus test/js), alle Stücke aus dem Hirsch-Modell
// Gerade, Kreis, Hang, Übergänge: Anatomie-Regeln (GEHV.PR), Rutschen der Standläufe, Takt/Tempo. Vorher: werkzeuge/testordner.sh, Server im Hauptordner.
// Aufruf: node s1_pruefung.js [http://localhost:8000] [ausgabeordner]
const {chromium}=require('playwright');
const base=process.argv[2]||'http://localhost:8000',out=process.argv[3]||'.';
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p=await b.newPage({viewport:{width:1180,height:664}});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto(base+'/test/gangarten.html?art=hirsch');
  await p.waitForFunction(()=>window.GANGTEST&&GANGTEST.a&&GANGTEST.a.gang,null,{timeout:240000});
  await p.evaluate(()=>{GANGTEST.zeit=0});
  const lauf=(kk,opt)=>p.evaluate(([kk,o])=>{const T=GANGTEST;GANG.far=o.fern?-1:110;T.hang=!!o.hang;T.kreis=!!o.kreis;T.waehle(kk);T.stufe=o.stufe==null?1:o.stufe;
    const a=T.a;window.GEHV=window.GEHV||{PR:{bilder:0,verstoss:0,letzter:'',miss:0}};GEHV.PR.bilder=0;GEHV.PR.verstoss=0;GEHV.PR.letzter='';GEHV.PR.miss=0;GEHV.PR.vWo=null;const dt=1/60,v=new THREE.Vector3();let rut=0,rutG=0,rutGWo=null,rutWo=null,nan=0,fmax=0,vw=0,n=0;
    for(let i=0;i<o.sek/dt;i++){if(o.ueb&&i===0){document.getElementById('ueb').click()}T.schritt(dt);const N=a.gang;if(!N)continue;
      if(!isFinite(a.g.position.x+a.g.position.y))nan++;
      if(Math.abs(i*dt-3)<dt/2){GEHV.PR.miss=0;GEHV.PR.missWo=null}
      if(i*dt>3&&N.w>.95)N.legs.forEach((l,j)=>{if(l.plant&&l.st){l.ft.getWorldPosition(v);const d=Math.max(Math.hypot(v.x-l.plant.x,v.z-l.plant.z),Math.abs(v.y-l.plant.y));if(d>rut){rut=d;rutWo=[j,+l.sp.toFixed(2)]}if(N.vw>.5&&d>rutG){rutG=d;rutGWo=[j,+l.sp.toFixed(2),+N.vw.toFixed(2),+N.w.toFixed(3),+N.vr.toFixed(2),N.gA,N.gB,+(l.short*a.s*100).toFixed(1),+N.f.toFixed(2)]}}})
      if(i*dt>3){vw+=N.vw;n++}}
    if(o.ueb)document.getElementById('ueb').click();
    const N=a.gang;return {kk,weg:o.fern?'weit weg':o.kreis?'Kreis':o.hang?'Hang':o.ueb?'Übergänge':'gerade',v:+N.vr.toFixed(2),takt:+N.f.toFixed(2),zyklus:+(1/N.f).toFixed(2),schritt:+(N.S*N.amp).toFixed(2),
      video:+(vw/Math.max(1,n)).toFixed(2),rutschen_mm:+(rut*1000).toFixed(1),rutWo,rutschen_gehend_mm:+(rutG*1000).toFixed(1),rutGWo,miss:+GEHV.PR.miss.toFixed(1),wo:GEHV.PR.missWo,pruef:GEHV.PR.bilder,verstoss:GEHV.PR.verstoss,letzter:GEHV.PR.letzter,vWo:GEHV.PR.vWo,nan}},[kk,opt]);
  if(process.env.NUR_UEB){for(const kk of ['hirsch','kitz','alttier'])console.log(JSON.stringify(await lauf(kk,{sek:24,ueb:1})));for(const kk of ['alttier','damhirsch'])console.log(JSON.stringify(await lauf(kk,{sek:12,hang:1})));await b.close();return}
  const arten=['hirsch','alttier','schmaltier','kalb','rehbock','ricke','schmalreh','kitz','damhirsch','damtier','damschmaltier','damkalb'];
  for(const kk of arten)console.log(JSON.stringify(await lauf(kk,{sek:12})));
  for(const kk of ['hirsch','rehbock','damtier'])console.log(JSON.stringify(await lauf(kk,{sek:12,kreis:1})));
  for(const kk of ['hirsch','kitz','damhirsch'])console.log(JSON.stringify(await lauf(kk,{sek:12,fern:1})));
  console.log(JSON.stringify(await lauf('alttier',{sek:24,ueb:1,fern:1})));
  for(const kk of ['alttier','ricke','damhirsch'])console.log(JSON.stringify(await lauf(kk,{sek:12,hang:1})));
  for(const kk of ['hirsch','kitz'])console.log(JSON.stringify(await lauf(kk,{sek:24,ueb:1})));
  console.log('Fehler:',errs.length?errs.slice(0,5):'keine');
  await b.close();
})();
