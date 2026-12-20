// JSON-Netz ansehen: node zeige.js datei.json ausgabe.png az el [radfaktor] [lit]
const {chromium}=require('playwright');const [f,out,az,el,rf]=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:700,height:700}});p.on('pageerror',e=>console.log('pageerror',e.message));
await p.goto('http://localhost:8800/werkzeuge/rehbock_scan/sicht.html');await p.waitForFunction(()=>window.bereit);
const bb=await p.evaluate(u=>ladeJSON(u),'http://localhost:8800/werkzeuge/rehbock_scan/'+f);
const azs=az.split(',');const els=el.split(',');let i=0;
for(let k=0;k<azs.length;k++){const r=await p.evaluate(([a,e,rf])=>{const B=BB;const s=B.getSize(new THREE.Vector3()).length();bild(a,e,s*(rf||1.7));},[+azs[k],+els[k],+(rf||1.7)]);await p.screenshot({path:out.replace('.png','_'+k+'.png')})}
await b.close()})();
