// Testhelfer: node h.js <name> -- öffnet test-modi, führt Schritte aus Datei <name>.steps.js aus
const {chromium}=require('playwright');
const ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];
module.exports=async function(fn,opt={}){
  const b=await chromium.launch({args:ARGS});
  const ctx=await b.newContext({viewport:{width:opt.w||1180,height:opt.h||820},deviceScaleFactor:opt.dsf||1,hasTouch:!!opt.touch});
  const pg=await ctx.newPage();const errs=[];
  pg.on('pageerror',e=>errs.push('ERR '+e.message));pg.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.type()+' '+m.text())});
  pg.until=async(expr,t=300)=>{const t0=Date.now();while(Date.now()-t0<t*1000){try{if(await pg.evaluate(`(()=>{try{return !!(${expr})}catch(e){return false}})()`))return (Date.now()-t0)/1000}catch(e){}await new Promise(r=>setTimeout(r,500))}throw new Error('timeout '+expr)};
  pg.shot=async n=>pg.screenshot({path:'/tmp/claude-0/s/663907509049/scratchpad/t/'+n+'.png'});
  try{await fn(pg,ctx)}catch(e){console.log('FEHLER',e.message)}
  console.log(errs.filter(e=>!/GPU stall|WebGL|GL_|swiftshader/i.test(e)).slice(0,15).join('\n'));
  await b.close();
};
