// Gemeinsamer Start für die Prüfungen: Testseite öffnen, Schleife anhalten, Fehler sammeln.
// Aufruf der Skripte: node <skript>.js   (URL über LASTER_URL, Bilder nach LASTER_BILD)
const {chromium}=require('playwright');
module.exports=async(breite=1180,hoehe=820,opt={})=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const c=await b.newContext(Object.assign({viewport:{width:breite,height:hoehe}},opt)),p=await c.newPage(),fehler=[];p.on('console',m=>{if(m.type()==='error')fehler.push(m.text().slice(0,400))});p.on('pageerror',e=>fehler.push('Seite: '+e.message+' '+(e.stack||'').split('\n')[1]));p.on('response',r=>{if(r.status()>=400)fehler.push(r.status()+' '+r.url())});
  await p.goto(process.env.LASTER_URL||'http://localhost:8123/test/laster/');await p.waitForFunction(()=>window.LASTER_FERTIG||(typeof LASTER!=='undefined'&&LASTER.SEITE&&LASTER.SEITE.fertig&&FZ.by.truck.ready&&LASTER.SEITE.bilder>2),null,{timeout:40000}).catch(e=>{console.log('Start fehlgeschlagen',fehler);throw e});
  await p.evaluate(()=>{LASTER.SEITE.halt=true});const bild=n=>p.evaluate(()=>LASTER.SEITE.bild(.02)).then(()=>p.screenshot({path:(process.env.LASTER_BILD||'/tmp')+'/'+n+'.png'}));return {b,p,c,fehler,bild}};
