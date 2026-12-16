// Nahbilder: node nahbild.js Datei.glb Ausgabe-Präfix "cx,cy,cz" radius [lit]  → 4 Ansichten (vorn, seitlich, schräg, oben) als ein Blatt
const {chromium}=require('playwright');const [f,out,ziel,rad,lit]=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:520,height:520}});p.on('pageerror',e=>console.log('pageerror',e.message));
await p.goto('http://localhost:8800/werkzeuge/rehbock_scan/sicht.html');await p.waitForFunction(()=>window.bereit);
await p.evaluate(([u,l])=>lade(u,{unlit:!l}),['http://localhost:8800/werkzeuge/rehbock_scan/quelle/'+f,!!lit]);
const z=ziel.split(',').map(Number);let i=0;
for(const [az,el] of [[0,10],[90,10],[45,35],[0,80]]){await p.evaluate(([a,e,r,z])=>bild(a,e,r,z),[az,el,+rad,z]);await p.screenshot({path:out+'_'+(i++)+'.png'})}
await b.close()})();
