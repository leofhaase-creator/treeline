// Prüfbilder „Alle Stücke“: node stufen_bilder.js <Breite> <Höhe> <Touch 0/1> <Präfix>   (Server :8801, siehe aufbau.sh)
// Ganze Übersicht, je Stufe eine Zeile schwach|mittel|stark, Nahbilder der Verschmelzstellen und der Rose, Einzelansicht. JPG, Konsolenprotokoll.
const {chromium}=require('playwright');const [W,H,T,PRE]=process.argv.slice(2);const fs=require('fs');const OUT=process.env.OUT||'/tmp/rs_bilder';fs.mkdirSync(OUT,{recursive:true});
const NUR=(process.env.NUR||'alle,zeilen,einzel,nah,rose,alt').split(',');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:+W,height:+H},hasTouch:T==='1',isMobile:T==='1',deviceScaleFactor:1});const p=await ctx.newPage();
const fehler=[];p.on('pageerror',e=>fehler.push('pageerror '+e.message));p.on('console',m=>{if((m.type()==='error'||m.type()==='warning')&&!/GPU stall/.test(m.text()))fehler.push(m.type()+' '+m.text())});
await p.goto('http://localhost:8801/test/rehbock-scan-1215.html'+(process.env.Q||''));
await p.waitForFunction(()=>typeof RS!=='undefined'&&(RS.bereit||RS.fehler),null,{timeout:240000});
console.log('bereit',await p.evaluate(()=>[RS.bereit,RS.fehler]));
const jpg=async(n,el)=>{const o={path:OUT+'/'+PRE+'_'+n+'.jpg',type:'jpeg',quality:70};if(el)await el.screenshot(o);else await p.screenshot(o)};
const male=async()=>{await p.evaluate(()=>RS.zeichneJetzt())};
if(NUR.includes('alle')||NUR.includes('zeilen')){
  // Übersicht öffnen (Knopf), warten bis alle Bilder gemalt sind
  await p.evaluate(()=>document.getElementById('bAlle').click());await p.waitForFunction(()=>RS.UE.fertig,null,{timeout:300000});
  await jpg('alle_sicht');
  const info=await p.evaluate(()=>RS.UE.zellen.map(z=>[z.id,z.info.staerke,z.info.quelle,z.info.alter,z.info.hoehe.join('/'),z.info.dreiecke]));console.log('Zellen',info.length,JSON.stringify(info));
  // ganze Übersicht in einem Bild: Fenster so hoch wie die Liste
  const hoch=await p.evaluate(()=>{const a=document.getElementById('alle');return a.scrollHeight+a.getBoundingClientRect().top+100});
  await p.setViewportSize({width:+W,height:Math.ceil(hoch)});await p.evaluate(()=>{RS.alleZeigen(true)});await p.waitForFunction(()=>RS.UE.fertig,null,{timeout:300000});
  await jpg('alle_ganz');
  const zeilen=await p.$$('#gitter .zeile:not(.kopf)');const ids=await p.evaluate(()=>RS.STUECKE.map(s=>s.id));
  if(NUR.includes('zeilen'))for(let i=0;i<zeilen.length;i++)await jpg('zeile_'+ids[i],zeilen[i]);
  await p.setViewportSize({width:+W,height:+H});
  // Antippen einer Zelle → Einzelansicht
  await p.evaluate(()=>RS.UE.zellen.find(z=>z.id==='vg'&&z.st===.5).el.click());await p.waitForTimeout(300);
  console.log('Einzel nach Antippen',JSON.stringify(await p.evaluate(()=>[RS.UE.offen,RS.AKT.info.name,document.getElementById('hinweis').textContent])));
}
if(NUR.includes('einzel')){await p.evaluate(()=>RS.zeige('vg',.5));await male();await jpg('einzel_vg');
  await p.evaluate(()=>RS.kopfNah(true));await male();await jpg('einzel_vg_kopf');
  // Drehen mit dem Finger/der Maus
  const x=+W/2,y=+H*.6;await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+80,y+10,{steps:4});await p.mouse.up();console.log('gedreht yaw',await p.evaluate(()=>RS.cv.yaw.toFixed(2)));
  await p.evaluate(()=>RS.kopfNah(false))}
if(NUR.includes('nah')){
  const nah=[['vg',1,'vorderspross'],['hg',2,'hinterspross'],['achter',3,'achtergabel'],['spiesser','spitze','spiesserkappe']];
  for(const [id,typ,n] of nah)for(const s of [0,1]){const r=await p.evaluate(([id,typ,s])=>{RS.zeige(id,.5);return RS.nahAst(typ,s,id==='spiesser'?.1:.13)},[id,typ,s]);await male();await jpg('nah_'+n+'_'+(s?'L':'R'));if(!r)console.log('kein Ast',id,typ,s)}}
if(NUR.includes('rose'))for(const id of ['spiesser','vg','hg','s_cap','s_men','s_nor','achter']){await p.evaluate(id=>{RS.zeige(id,.5);RS.ansicht('rose')},id);await male();await jpg('rose_'+id)}
if(NUR.includes('alt')){await p.evaluate(()=>{RS.zeige('alt',.5);RS.kopfNah(true)});await male();await jpg('einzel_alt')}
// Neue Varianz: andere Seeds → andere Maße
const v0=await p.evaluate(()=>RS.AKT.info.hoehe.join('/'));await p.evaluate(()=>document.getElementById('bVar').click());const v1=await p.evaluate(()=>RS.AKT.info.hoehe.join('/'));console.log('Neue Varianz',v0,'→',v1);
console.log('Konsole',JSON.stringify(fehler.slice(0,12)));await b.close()})();
