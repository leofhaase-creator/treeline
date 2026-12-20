// Prüfseite test/fell-bast-1215.html – Rehbock-Stufen. Bilder (1180×820 und 844×390, Touch) + Konsolenfehler.
// Aufruf: node werkzeuge/browsertests/rehbock_stufen/pruefen.js [http://localhost:8765] [Ausgabeordner] [nur=reihe,achter,rose,...]
const {chromium}=require('playwright');
const BASE=process.argv[2]||'http://localhost:8765',OUT=process.argv[3]||'/tmp/rehbock_stufen',NUR=process.argv[4]||'';
require('fs').mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const fehler=[];
  for(const [gr,w,h] of [['1180x820',1180,820],['844x390',844,390]]){
    const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:false,deviceScaleFactor:1}),p=await ctx.newPage();
    p.on('console',m=>{const t=m.text();if(m.type()==='error'||m.type()==='warning'&&!/GPU stall|GL Driver/.test(t))fehler.push(gr+' '+m.type()+': '+t.slice(0,300))});p.on('pageerror',e=>fehler.push(gr+' pageerror: '+e.message.slice(0,300)));
    await p.goto(BASE+'/test/fell-bast-1215.html?art=reh-reihe&monat=5');
    await p.waitForFunction(()=>typeof FB!=='undefined'&&FB.bereit,null,{timeout:300000});
    const bild=async n=>{await p.waitForTimeout(500);await p.evaluate(()=>FB.zeichneJetzt());await p.screenshot({path:OUT+'/'+gr+'_'+n+'.png'});console.log('Bild',gr,n)};
    const schritte=[
      ['reihe_gefegt_mai',async()=>{await p.evaluate(()=>{FB.bauen('reh-reihe');FB.monat(5);FB.wert(1)});await bild('reihe_gefegt_mai')}],
      ['reihe_bast_maerz',async()=>{await p.evaluate(()=>{FB.monat(3);FB.wert(.85)});await bild('reihe_bast_maerz')}],
      ['achter_nah',async()=>{await p.evaluate(()=>{FB.bauen('reh-achter');FB.monat(6);FB.nah('gabel',1,.24,.95,.18)});await bild('achter_gabel_nah_gefegt');await p.evaluate(()=>{FB.monat(3);FB.wert(.95);FB.nah('gabel',1,.24,.95,.18)});await bild('achter_gabel_nah_bast')}],
      ['rose_nah',async()=>{await p.evaluate(()=>{FB.bauen('reh-sechser');FB.monat(6);FB.nah('rose',1,.2,.8,.25)});await bild('rose_nah')}],
      ['fegen',async()=>{await p.evaluate(()=>{FB.bauen('reh-sechser');FB.monat(5);FB.wert(.4);FB.kopfNah(true)});await bild('fegen_sechser_40')}],
      ['vorher',async()=>{await p.evaluate(()=>{FB.bauen('reh-reihe');FB.monat(6);FB.vorherNachher(false)});await bild('reihe_vorher');await p.evaluate(()=>FB.vorherNachher(true))}],
    ];
    for(const [n,f] of schritte){if(NUR&&!NUR.split(',').includes(n))continue;const t=Date.now();await f();console.log(gr,n,'fertig',((Date.now()-t)/1000).toFixed(1)+' s')}
    await ctx.close()}
  console.log(fehler.length?'FEHLER:\n'+fehler.join('\n'):'Konsole: keine Fehler');await b.close();process.exit(fehler.length?1:0)})();
