// node foto.js name ausgabe [w h] ; Bilder aus /tmp/sicht_<name>.json : [[datei,p,z,fov,abend,{tore},{bau}]]
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const [,,name,nur,w=900,h=600]=process.argv;const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:+w,height:+h}});p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,600))});p.on('pageerror',e=>{console.log('FEHLER',e.message);process.exit(1)});
await p.goto('http://localhost:8123/werkzeuge/testordner/revier/gebaeude/seite/?foto=1&g='+name);await p.waitForFunction(()=>document.getElementById('lade').style.display==='none',null,{timeout:40000,polling:300});
await p.addStyleTag({content:'body>*:not(canvas){display:none!important}'});await p.evaluate(()=>{ANSICHT.halt=true});
let L=JSON.parse(fs.readFileSync(__dirname+'/sicht_'+name+'.json'));if(nur&&nur!=='-')L=L.filter(x=>nur.split(',').includes(x[0]));
for(const [f,pos,z,fov,ab,tore,bau] of L){await p.evaluate(([pos,z,fov,ab,tore,bau])=>{for(const n of ANSICHT.A.tore)ANSICHT.A.tor(n,(tore||{})[n]??(n==='haustuer'?1:0));if(bau)ANSICHT.A.fortschritt(...bau);else if(ANSICHT.name==='eigenes')ANSICHT.A.fortschritt(1,1,1);ANSICHT.abend=ab||0;ANSICHT.foto(pos,z,fov)},[pos,z,fov,ab,tore,bau]);await p.screenshot({path:'/tmp/b_'+name+'_'+f+'.jpg',type:'jpeg',quality:88})}
await b.close()})()
