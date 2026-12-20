// Übersichtsbilder der Quell-Modelle (jeweils 6 Ansichten). Aufruf: node uebersicht.js <Datei.glb> [Ausgabe-Präfix]
const {chromium}=require('playwright');const f=process.argv[2],P=process.argv[3]||f.replace(/.*\//,'').replace('.glb','');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:640,height:520}});p.on('pageerror',e=>console.log('pageerror',e.message));
await p.goto('http://localhost:8800/werkzeuge/rehbock_scan/sicht.html');await p.waitForFunction(()=>window.bereit);
const bb=await p.evaluate(u=>lade(u,{unlit:true}),'http://localhost:8800/werkzeuge/rehbock_scan/quelle/'+f);console.log(f,JSON.stringify(bb));
for(const [n,az,el] of [['z+',0,0],['z-',180,0],['x+',90,0],['x-',270,0],['y+',0,89],['y-',0,-89]]){await p.evaluate(([a,e])=>bild(a,e),[az,el]);await p.screenshot({path:'/home/user/treeline/werkzeuge/rehbock_scan/bilder/'+P+'_'+n+'.png'})}
await b.close()})();
