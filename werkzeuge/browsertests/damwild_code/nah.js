// Nahbilder: Übergang Stange → Schaufel, Zacken, Rose/Ansatz. Aufruf: node nah.js <url> <ordner> [stufen] [farbe]
const {chromium}=require('playwright');
(async()=>{
  const url=process.argv[2],out=process.argv[3],stufen=(process.argv[4]||'3').split(',').map(Number),farbe=+(process.argv[5]||0);
  const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const pg=await br.newPage({viewport:{width:1180,height:664},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  const fehler=[];pg.on('console',m=>{if((m.type()==='error'||m.type()==='warning')&&!/GL Driver|GPU stall/.test(m.text()))fehler.push(m.text())});pg.on('pageerror',e=>fehler.push('pageerror: '+e.message));
  await pg.goto(url);await pg.waitForFunction(()=>window.__dsk&&window.__dsk.cur,null,{timeout:120000});
  const warte=async()=>{await pg.waitForFunction(()=>document.getElementById('hint').style.display==='none',null,{timeout:120000});await pg.waitForTimeout(400)};
  if(farbe)await pg.evaluate(f=>document.getElementById('f'+f).click(),farbe);
  await pg.evaluate(()=>document.getElementById('sR').click());await warte();
  for(const i of stufen){
    await pg.evaluate(i=>{document.querySelectorAll("#list button")[i].click()},i);await warte();
    const blick=async(name,lokal,dist,yaw,pitch)=>{await pg.evaluate(([l,d_,y,p])=>{const d=window.__dsk;const w=d.punkt(0,l);d.orb.c.set(...w);d.orb.dist=d_;d.orb.yaw=y;d.orb.pitch=p;d.need()},[lokal,dist,yaw,pitch]);await pg.waitForTimeout(500);await pg.screenshot({path:`${out}/n${i}_${name}.png`})};
    const V=await pg.evaluate(()=>{const c=window.__dsk.cur;return DSK.meta.stufen[c.tier].var[c.j[0]]});
    const F=V.frame,at=(u,v)=>[0,1,2].map(k=>F.Pp[k]+F.e1[k]*u+F.e2[k]*v);
    await blick('ganz_aussen',at((V.plan.Lp||10)*.3,0),130,-Math.PI/2-.2,.1);
    await blick('uebergang',at(0,0),40,-Math.PI/2-.3,.15);
    await blick('uebergang_vorn',at(0,0),40,-.3,.15);
    if(V.plan.Lp){await blick('zacken',at(V.plan.Lp*.72,V.plan.Bp*.8),45,-Math.PI/2-.2,.15);await blick('zacken_innen',at(V.plan.Lp*.72,V.plan.Bp*.8),45,Math.PI/2-.4,.15)}
    await blick('rose',[0,2,0],28,-.9,-.05);
  }
  console.log('Konsole:',fehler.length?fehler.join('\n'):'keine Fehler');await br.close();
})();
