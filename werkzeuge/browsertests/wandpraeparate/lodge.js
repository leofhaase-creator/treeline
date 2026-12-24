// c) Alter Stand mit eingerichteter Lodge und a) Bilder in der echten Lodge. node lodge.js <Wurzel alt> <Wurzel neu> <Bildordner> [breite hoehe]
const {chromium}=require('playwright'),fs=require('fs');
const [,, ALT,NEU,AUS,B='1180',H='820']=process.argv;fs.mkdirSync(AUS,{recursive:true});
const START=`(()=>{for(const f of REVIER.FL)REVIER.besitz.add(f.id);REVIER.LODGE.takt(.3);REVIER.LODGE.laden({v:1,p:4,m:REVIER.LODGE.soll(4),f:4,auf:{}})})()`;
const TRO=`(()=>{const mk=(id,st,seed)=>{const T=HT.make(st,seed,.95,false,HT.auslage(seed));return {id,kk:'hirsch',st,seed,kg:.95,alt:0,aw:T.aw,n:T.name,e:T.e,p:T.pts,m:T.medal,alter:'alt',gew:165,tag:3,t:1}},
 dam=(id,tier,seed)=>{const T=DAMSPIEL.trophae(tier,seed);return {id,kk:'damhirsch',tier,seed,n:T.name,e:T.endsLR,p:T.pts,m:T.medal,alter:'alt',gew:80,tag:3,t:2}},reh=(id,j,seed)=>{const T=RBS.stufe(seed,j,.8);return {id,kk:'rehbock',st:T.stufe,seed,jahre:T.jahre,staerke:T.staerke,n:T.name,e:[6,0],en:6,p:90+j,m:'bronze',alter:'mittelalt',gew:19,tag:3,t:3}};
 SH.trophaeen=[mk('c1',5,31),mk('c2',3,12),dam('c3',3,32),reh('c4',3,33),reh('c5',7,34)];shopSave();
 const L=['bache','keiler','fuchs','frischling'].map((k,i)=>({id:'r'+i,kk:k,n:KINDS[k].name,alter:'mittelalt',gew:KINDS[k].kg[1],modus:'revier'}));PRAEPARATE.meine().length=0;PRAEPARATE.meine().push(...L);localStorage.setItem(PRAEPARATE.KEY,JSON.stringify(L))})()`;
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 let lager=null,auf0=null;const erg=[];
 for(const [art,root] of [['vor',ALT],['nach',NEU]]){const ctx=await br.newContext({viewport:{width:+B,height:+H},hasTouch:true}),pg=await ctx.newPage(),errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/Failed to load|ERR_|GL_/.test(m.text()))errs.push(m.text().slice(0,200))});
  if(lager)await pg.addInitScript(d=>{if(!sessionStorage.getItem('da')){localStorage.clear();for(const k in d)localStorage.setItem(k,d[k]);sessionStorage.setItem('da','1')}},lager);
  const q=e=>pg.evaluate(e),W=ms=>pg.waitForTimeout(ms),until=async(e,t=240)=>{const t0=Date.now();while(Date.now()-t0<t*1000){try{if(await q(`(()=>{try{return !!(${e})}catch(x){return false}})()`))return}catch(x){}await W(600)}console.log('Zeit abgelaufen',e)};
  const bereit=async()=>{await until("document.querySelector('#tlmRevier')||started",90);await q("document.querySelector('#tlmRevier')&&document.querySelector('#tlmRevier').click()");await until("started&&SAVE.gateDone&&GLBA.ready&&HT.ready&&DSS.ready&&REVIER.WELTB.erst",220);await q("if(typeof STUT!=='undefined')STUT.on=false;if(typeof TUT!=='undefined')TUT.on=false;paused=false;document.body.classList.remove('stOn');cfg.gfx=cfg.gfx2='schonend';const c=document.createElement('style');c.textContent='#stBub,#stRing,#stZiel,#stAns,#mpWp{display:none!important}';document.head.appendChild(c);if(typeof GAUTO!=='undefined')GAUTO.anwenden();1")};
  await pg.goto(root+'/test/index.html?revier=1');await bereit();
  if(!lager){await q(TRO);await q(START)}
  await q("REVIER.LODGE.zurLodge(true);1");await until("REVIER.LODGE.PR",150);await W(2000);await q("REVIER.LODGE.zurLodge(true);renderer.setPixelRatio(.6);1");
  const ruhig=async()=>{let a='';for(let k=0;k<60;k++){await W(1500);const b=await q("[cam.position.x,cam.position.y,cam.position.z].map(v=>v.toFixed(2)).join()");if(b===a)return;a=b}console.log('Kamera kommt nicht zur Ruhe')};
  if(!lager){await until("REVIER.LODGE.PR.ruhe()",150);
    // sechs Kopf-Schulter-Stücke einzeln an Wandplätze, zwei im Rack
    await q(`(()=>{const S=REVIER.LODGE.stuecke().filter(x=>!/fuchs/.test(x.m)),wand=REVIER.LODGE.PR.PL.filter(o=>o.wand),A={},it=(x,pose)=>({id:x.id,art:'haupt',pose,mir:0,x:0,z:0,r:0});
      S.slice(0,6).forEach((x,k)=>{const o=wand[(k*5+1)%wand.length];A[o.id]={form:'einzel',items:[it(x,['h_gerade','h_seite','h_roehrend'][k%3])]}});
      if(S.length>7)A.p37={form:'rack',reihen:1,items:[it(S[6],'h_gerade'),it(S[7],'h_seite')]};
      REVIER.LODGE.laden({v:1,p:4,m:REVIER.LODGE.soll(4),f:4,auf:A});REVIER.LODGE.PR.neuLesen();REVIER.LODGE.zurLodge(true)})()`);await W(3000)}
  await until("REVIER.LODGE.PR.ruhe()",150);await W(3000);
  const auf=await q("JSON.stringify(REVIER.LODGE.PR.AUF)");
  if(!lager){auf0=auf;await q("saveNow('test');1");await W(3000);lager=await q("Object.assign({},localStorage)")}
  else erg.push('alter Stand: Plätze und Stücke gleich = '+(auf===auf0)+' ('+Object.keys(JSON.parse(auf)).length+' Plätze)');
  // Plätze mit Kopf-Schulter-Präparaten ansehen: ausgewählt (Markierung) und nach dem Schließen
  const plaetze=await q("Object.entries(REVIER.LODGE.PR.AUF).filter(([k,a])=>a.items.some(i=>i.art==='haupt')).map(([k])=>k)");erg.push(art+': Plätze mit Kopf-Schulter '+plaetze.join(' '));
  for(const id of plaetze.sort((a,b)=>(a==='p37')-(b==='p37')).slice(0,6)){await q(`REVIER.LODGE.ein=true;REVIER.LODGE.PR.oeffne('${id}');1`);await W(2500);await until("REVIER.LODGE.PR.ruhe()",60);await ruhig();await pg.screenshot({path:`${AUS}/${art}_${id}_wahl.png`});
    await q("REVIER.LODGE.PR.schliesse();1");await W(1200)}
  if(plaetze[0]){await q(`REVIER.LODGE.ein=true;REVIER.LODGE.PR.oeffne('${plaetze[0]}');1`);await W(2000);await q("REVIER.LODGE.PR.schliesse();1");await W(2500);await pg.screenshot({path:`${AUS}/${art}_zu.png`})}
  erg.push(art+' Fehler: '+JSON.stringify([...errs.slice(0,4),await q("String(REVIER.LODGE.fehler||'')+String(REVIER.LODGE.PR.fehler||'')")]));await ctx.close()}
 console.log(erg.join('\n'));await br.close()})();
