const {chromium}=require('playwright');const fs=require('fs');(async()=>{
const [file,cfgSrc,out,views]=[process.argv[2],fs.readFileSync(process.argv[3],'utf8'),process.argv[4],JSON.parse(process.argv[5]||'[]')];
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:900,height:600}});
p.on('console',m=>{if(!/GPU stall/.test(m.text()))console.log('C:',m.text())});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/v.html');await p.evaluate(f=>load(f),file);
console.log(JSON.stringify(await p.evaluate('conv('+cfgSrc+')'),null,0));
for(let i=0;i<views.length;i++){await p.evaluate(v=>shot(...v),views[i]);await p.screenshot({path:out+'_v'+i+'.png'})}
const s=await p.evaluate(()=>exportGLB());fs.writeFileSync(out+'.glb',Buffer.from(s,'base64'));console.log('glb',fs.statSync(out+'.glb').size);
await b.close()})()
