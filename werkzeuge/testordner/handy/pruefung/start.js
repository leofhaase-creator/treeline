// gemeinsamer Start für die Prüfungen: node <datei>  (Server: python3 -m http.server 8765 im Hauptordner)
const {chromium}=require('playwright');
module.exports=async(breite=844,hoch=390,opt={})=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const c=await b.newContext({viewport:{width:breite,height:hoch},deviceScaleFactor:1,hasTouch:!!opt.touch});const p=await c.newPage(),fehler=[];
  p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')fehler.push(m.type()+': '+m.text())});p.on('pageerror',e=>fehler.push('pageerror: '+e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));
  p.on('response',r=>{if(r.status()>=400)fehler.push(r.status()+' '+r.url())});
  await p.goto((opt.basis||'http://localhost:8765/')+'test/handy/');await p.waitForFunction(()=>typeof SEITE!=='undefined'&&SEITE.bereit,null,{timeout:120000}).catch(()=>fehler.push('nicht bereit'));
  return {b,p,fehler}};
