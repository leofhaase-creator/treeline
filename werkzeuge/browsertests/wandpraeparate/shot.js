// Prüfbilder: node shot.js <basis-url-pfad> <liste.json> <ausgabe-ordner>   (Server: python3 -m http.server im Hauptordner, Port in PORT)
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const [,, basis,liste,aus]=process.argv;fs.mkdirSync(aus,{recursive:true});
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await b.newPage();pg.on('pageerror',e=>console.log('FEHLER',e.message));pg.on('console',m=>{if(m.type()==='error')console.log('KONSOLE',m.text())});
 await pg.goto('http://localhost:'+(process.env.PORT||8000)+'/werkzeuge/browsertests/wandpraeparate/viewer.html?basis='+basis);
 await pg.evaluate(()=>window.bereit);
 for(const q of JSON.parse(fs.readFileSync(liste))){const d=await pg.evaluate(q=>zeig(q),q);fs.writeFileSync(aus+'/'+q.name+'.jpg',Buffer.from(d.split(',')[1],'base64'))}
 await b.close()})();
