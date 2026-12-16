// Orthogonale Bilder mit Gitter. Aufruf: node ortho.js Datei.glb Ausgabe.png achse[x|y|z][-] cx,cy,cz halb schritt [Breite Höhe]
const {chromium}=require('playwright');const [f,out,ach,ziel,halb,schritt,w,h]=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:+w||900,height:+h||700}});p.on('pageerror',e=>console.log('pageerror',e.message));
await p.goto('http://localhost:8800/werkzeuge/rehbock_scan/sicht.html');await p.waitForFunction(()=>window.bereit);
await p.evaluate(u=>lade(u,{unlit:true}),'http://localhost:8800/werkzeuge/rehbock_scan/quelle/'+f);
const r=await p.evaluate(a=>ortho(a[0][0],a[1],a[2],a[3],a[0].endsWith('-')),[ach,ziel.split(',').map(Number),+halb,+schritt]);console.log(JSON.stringify(r));
await p.screenshot({path:out});await b.close()})();
