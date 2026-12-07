// Testhelfer (Release): Chrome mit SwiftShader, Fehler sammeln, warten bis Bedingung, Bilder
const {chromium}=require('playwright');
const ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];
const W=ms=>new Promise(r=>setTimeout(r,ms));
async function neu(b,opt={}){
  const ctx=await b.newContext({viewport:{width:opt.w||1180,height:opt.h||820},deviceScaleFactor:opt.dsf||1,hasTouch:!!opt.touch});
  const pg=await ctx.newPage();pg.errs=[];
  pg.on('pageerror',e=>pg.errs.push('ERR '+e.message));pg.on('console',m=>{if(m.type()==='error')pg.errs.push('console '+m.text())});
  pg.until=async(expr,t=300)=>{const t0=Date.now();while(Date.now()-t0<t*1000){try{if(await pg.evaluate(`(()=>{try{return !!(${expr})}catch(e){return false}})()`))return (Date.now()-t0)/1000}catch(e){}await W(500)}throw new Error('Zeit abgelaufen: '+expr)};
  pg.q=e=>pg.evaluate(e);
  pg.shot=async n=>{await W(300);await pg.screenshot({path:(process.env.BILDER||'/var/tmp/tlpg/bilder/')+n+'.png'})};
  pg.fehler=()=>pg.errs.filter(e=>!/GPU stall|WebGL|GL_|swiftshader|Failed to load resource|ERR_CONNECTION_REFUSED/i.test(e));
  return {ctx,pg};
}
async function start(){return chromium.launch({args:ARGS})}
// Anmelden mit Mail im Ersatz-Server
async function anmelden(pg,mail,pw='geheim123'){
  await pg.until('document.getElementById("kM")&&document.getElementById("tlGate").classList.contains("on")',240);
  await pg.q(`(()=>{const m=document.getElementById('kM'),p=document.getElementById('kP');m.value=${JSON.stringify(mail)};p.value=${JSON.stringify(pw)};m.dispatchEvent(new Event('input',{bubbles:true}));p.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('tlGo').click()})()`);
}
module.exports={W,neu,start,anmelden};
