// Port über PORT=… wählbar (mehrere Browser nebeneinander)
const {W,neu,start}=require('/home/user/treeline/werkzeuge/browsertests/release/h.js');const http=require('http');
let b,ctx,pg;const AF=Object.getPrototypeOf(async function(){}).constructor;
(async()=>{b=await start();
http.createServer((q,r)=>{let s='';q.on('data',d=>s+=d);q.on('end',async()=>{let out;try{
 const f=new AF('S','W',s);const S={b,neu,get pg(){return pg},set pg(x){pg=x},get ctx(){return ctx},set ctx(x){ctx=x},
  oeffne:async(url,opt)=>{if(ctx)await ctx.close();({ctx,pg}=await neu(b,opt||{}));await pg.goto(url)},
  bild:async n=>pg.screenshot({path:''+(process.env.BILDER||'/tmp/')+''+n+'.jpg',type:'jpeg',quality:80})};
 out=await f(S,W);if(out===undefined)out='ok'}catch(e){out='FEHLER '+(e.stack||e)}
 r.end(typeof out==='string'?out:JSON.stringify(out,null,0))})}).listen(+process.env.PORT||9900)})();
