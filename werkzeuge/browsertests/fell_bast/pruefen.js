// Prüfseite test/fell-bast-1215.html: Bilder (1180×664, Touch) und Konsolenfehler.
// Aufruf: node werkzeuge/browsertests/fell_bast/pruefen.js [http://localhost:8765] [Ausgabeordner] [nur=...]
const {chromium}=require('playwright');
const BASE=process.argv[2]||'http://localhost:8765',OUT=process.argv[3]||'/tmp/fellbast',NUR=process.argv[4]||'';
require('fs').mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const ctx=await b.newContext({viewport:{width:1180,height:664},hasTouch:true,isMobile:false,deviceScaleFactor:1});const p=await ctx.newPage();
  const fehler=[];p.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&!/GPU stall|GL Driver/.test(m.text()))fehler.push(m.type()+': '+m.text().slice(0,300))});p.on('pageerror',e=>fehler.push('pageerror: '+e.message));
  await p.goto(BASE+'/test/fell-bast-1215.html?art=hirsch-4&monat=6');
  await p.waitForFunction(()=>typeof FB!=='undefined'&&FB.bereit,null,{timeout:240000});
  const bild=async(n)=>{await p.evaluate(()=>FB.zeichneJetzt());await p.screenshot({path:OUT+'/'+n+'.png'});console.log('Bild',n)};
  const schritte=[
    ['zwoelfer',async()=>{await p.evaluate(()=>{FB.bauen('hirsch-4');FB.monat(6);FB.kopfNah(true)});
      for(const w of [10,30,50,75,100]){await p.evaluate(w=>FB.wert(w/100),w);await bild('hirsch12_'+String(w).padStart(3,'0'))}
      await p.evaluate(()=>{FB.vorherNachher(false);FB.wert(.5)});await bild('hirsch12_vorher_050');await p.evaluate(()=>FB.vorherNachher(true))}],
    ['dam',async()=>{await p.evaluate(()=>{FB.bauen('damhirsch-6');FB.monat(7);FB.kopfNah(true)});for(const w of [30,100]){await p.evaluate(w=>FB.wert(w/100),w);await bild('dam_'+String(w).padStart(3,'0'))}}],
    ['reh',async()=>{await p.evaluate(()=>{FB.bauen('rehbock-6');FB.monat(3);FB.kopfNah(true)});for(const w of [30,100]){await p.evaluate(w=>FB.wert(w/100),w);await bild('reh_'+String(w).padStart(3,'0'))}}],
    ['fegen',async()=>{await p.evaluate(()=>{FB.bauen('hirsch-4');FB.monat(8);FB.kopfNah(true);FB.wert(.3)});await bild('fegen_hirsch');
      await p.evaluate(()=>{FB.bauen('damhirsch-6');FB.monat(9);FB.kopfNah(true);FB.wert(.3)});await bild('fegen_dam')}],
    ['fell',async()=>{for(const [id,m,nah] of [['hirsch-4',6,0],['alttier',6,0],['kalb',7,0],['hirsch-4',1,0],['hirsch-4',6,1],['alttier',6,1]]){await p.evaluate(([id,m,nah])=>{FB.kopfNah(false);FB.bauen(id);FB.monat(m);if(nah)FB.kopfNah(true);FB.ansicht(nah?1.35:1.5,.08)},[id,m,nah]);await bild('fell_'+id+'_'+m+(nah?'_nah':''))}
      await p.evaluate(()=>{FB.vorherNachher(false)});await bild('fell_hirsch-4_1_vorher');await p.evaluate(()=>FB.vorherNachher(true))}],
  ];
  for(const [n,f] of schritte){if(NUR&&!NUR.split(',').includes(n))continue;const t=Date.now();await f();console.log(n,'fertig',((Date.now()-t)/1000).toFixed(1)+' s')}
  console.log(fehler.length?'FEHLER:\n'+fehler.join('\n'):'Konsole: keine Fehler');await b.close();process.exit(fehler.length?1:0)})();
