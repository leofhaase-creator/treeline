// d) Messstrecke: Rechenzeit je Bild (alle requestAnimationFrame-Aufrufe zusammen), Zeichnen im Grafiktreiber abgeschaltet,
// damit nur die Rechenzeit des Prozessors zählt (der Testbrowser hat keine Grafikkarte). node perf.js <URL-Wurzel> <revier|insel> <drossel> [jahr5] [prof]
const {chromium}=require('playwright');
const [,, root,welt,drossel,...rest]=process.argv,jahr5=rest.includes('jahr5'),fest=rest.includes('fest'),prof=rest.includes('prof');
const INIT=()=>{const S=window.__P={rec:false,F:[],I:[],t:-1,s:0,g:0,nr:-1};const r=window.requestAnimationFrame.bind(window);let last=0;
 window.requestAnimationFrame=cb=>r(t=>{if(t!==S.t){let nr=null;try{nr=GAUTO.nr}catch(e){}
  // gezählt wird je wirklich gelaufenem Spielbild (bei 30er-Begrenzung zwei Bildschirm-Bilder zusammen)
  if(nr===null||nr!==S.nr){if(S.rec&&S.g>0){S.F.push(S.s);S.I.push(t-S.g)}S.g=t;S.s=0;S.nr=nr}S.t=t}const a=performance.now();try{cb(t)}finally{S.s+=performance.now()-a}});
 for(const P of[window.WebGL2RenderingContext,window.WebGLRenderingContext])if(P)for(const k of['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','drawRangeElements'])if(P.prototype[k])P.prototype[k]=function(){}};
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const ctx=await b.newContext({viewport:{width:1180,height:820},hasTouch:true}),pg=await ctx.newPage(),errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/WebGL|GL_|swiftshader|Failed to load|ERR_/i.test(m.text()))errs.push(m.text())});
 await pg.addInitScript(INIT);
 const q=e=>pg.evaluate(e),until=async(e,t=240)=>{const t0=Date.now();while(Date.now()-t0<t*1000){try{if(await q(`(()=>{try{return !!(${e})}catch(x){return false}})()`))return}catch(x){}await W(400)}console.log('Zeit abgelaufen',e)};
 await pg.goto(root+'/test/index.html'+(welt==='revier'?'?revier=1':''));
 await until("document.querySelector('#tlmFrei')||started",90);const kn=welt==='revier'?'#tlmRevier':'#tlmFrei';await q(`document.querySelector('${kn}')&&document.querySelector('${kn}').click()`);await W(3000);
 await until("started&&SAVE.gateDone&&HS.ready&&GLBA.ready"+(welt==='revier'?'&&REVIER.WELTB.erst':''),180);
 await q("if(typeof STUT!=='undefined')STUT.on=false;if(typeof TUT!=='undefined')TUT.on=false;paused=false;document.body.classList.remove('stOn')");await W(1500);
 if((await q('!!window.TL_REVIER'))!==(welt==='revier'))throw Error('falsche Welt geladen');
 if(fest)await q("cfg.gfx2='normal';GAUTO.anwenden()");   // fest wie der bisherige Standard
 if(jahr5){await q("tSpringen(48)");await until("!(window.REVIER&&REVIER.WELTB.Q.length)",90);await W(4000)}
 const cdp=await ctx.newCDPSession(pg);
 // 24 Stück Wild rund um den Spieler (im Jahr 5), sonst was das Spiel selbst bringt
 const wild=`(()=>{const L=['ricke','rehbock','kitz','bache','frischling','damtier','damhirsch','hirsch','keiler','alttier','fuchs','kalb'];for(let i=animals.length;i<24;i++){const a=makeAnimal(L[i%L.length]),an=i*.77,d=35+(i%6)*30,x=cam.position.x+Math.cos(an)*d,z=cam.position.z+Math.sin(an)*d;a.g.position.set(x,heightAt(x,z),z);a.home=a.g.position.clone();a.target=a.home.clone();a.g.userData.animal=a;a.state='graze';a.wait=8;scene.add(a.g);animals.push(a)}return animals.length})()`;
 const geh=(x,z,y)=>`PL.onFoot=true;PL.x=${x};PL.z=${z};yaw=${y};pitch=0;document.body.classList.add('walk')`;
 const orte=welt==='revier'?JSON.parse(await q("JSON.stringify(REVIER.GRAFIK.STRECKE)")):JSON.parse(await q("JSON.stringify([['Hof',ISLE.lodge.x-8,ISLE.lodge.z+12,0],...ISLE.kanz.slice(0,4).map((k,i)=>['Kanzel'+(i+1),k.x+4,k.z,i*1.5])])"));
 const faelle=[];
 for(const [n,x,z,y] of orte)faelle.push([n,async()=>{await q(geh(x,z,y));await W(2500);if(jahr5)await q(wild)},`(k)=>{yaw=${y}+Math.sin(k/30)*.6}`,4]);
 const [x0,z0]=[orte[0][1],orte[0][2]];
 faelle.push(['Fahren (Kacheln)',async()=>{await q(geh(x0,z0,1.2));await W(2000)},`(k)=>{PL.x-=Math.sin(1.2)*1.4;PL.z-=Math.cos(1.2)*1.4;yaw=1.2}`,8]);
 faelle.push(['Erstes Wild',async()=>{await q(geh(x0,z0,0));await q("for(const a of animals)scene.remove(a.g);animals.length=0");await W(1000)},`(k)=>{if(k===3)eval(${JSON.stringify(wild.replace('i<24','i<8'))})}`,3]);
 faelle.push(['Fernglas',async()=>{await q(geh(x0,z0,0));await W(800)},`(k)=>{if(k===2)optWant='glass';yaw=Math.sin(k/40)*.4}`,4]);
 faelle.push(['Zielfernrohr, erster Schuss',async()=>{await q("optWant=null");await W(800)},`(k)=>{if(k===2)optWant='scope';if(k===40)fire()}`,5]);
 faelle.push(['Speichern',async()=>{await q("optWant=null");await W(800)},`(k)=>{if(k%20===5){saveSoon('messen');saveNow('messen')}}`,3]);
 faelle.push(['Karte',async()=>{await W(300)},`(k)=>{if(k===3)toggleMap(true);if(k===60)toggleMap(false)}`,4]);
 if(welt==='revier')faelle.push(['Lodge betreten',async()=>{await q("for(const f of REVIER.FL)REVIER.besitz.add(f.id);REVIER.LODGE.takt(.3);REVIER.LODGE.laden({v:1,p:4,m:REVIER.LODGE.soll(4),f:4,auf:{}})");await W(500)},`(k)=>{if(k===3)REVIER.LODGE.zurLodge(true);if(k>20)yaw+=.02}`,8]);
 if(prof){await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:500});await cdp.send('Profiler.start')}
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:+drossel});
 const alle=[],abst=[],zeilen=[];
 for(const [n,vor,je,sek] of faelle){if(process.env.FALL&&!n.includes(process.env.FALL))continue;process.stderr.write(n+' … ');await vor();await q(`(()=>{const f=${je};let k=0;window.__an=true;__P.F.length=0;__P.I.length=0;__P.g=0;__P.rec=true;(function s(){if(!__an)return;try{f(k++)}catch(e){console.error('Fall',e.message)}requestAnimationFrame(s)})()})()`);
  await W(sek*1000);const F=await q("(__an=false,__P.rec=false,__P.F.slice(1))");alle.push(...F);abst.push(...await q('__P.I.slice(1)'));const s=[...F].sort((a,b)=>a-b),p=v=>s[Math.min(s.length-1,Math.floor(v*s.length))]||0;zeilen.push([n,F.length,p(.5),p(.95),s[s.length-1]||0,F.filter(v=>v>50).length]);await q("paused=false;if($('mapOv'))$('mapOv').style.display='none'")}
 if(prof){const {profile:P}=await cdp.send('Profiler.stop');const self={},dt=P.timeDeltas;const by=new Map(P.nodes.map(n=>[n.id,n]));P.samples.forEach((id,i)=>{const c=by.get(id).callFrame,k=c.functionName+' '+c.url.split('/').pop()+':'+c.lineNumber;self[k]=(self[k]||0)+dt[i]});console.log(Object.entries(self).sort((a,b)=>b[1]-a[1]).slice(0,35).map(([k,v])=>(v/1000).toFixed(0)+' ms  '+k).join('\n'))}
 const s=[...alle].sort((a,b)=>a-b),p=v=>s[Math.floor(v*s.length)];
 console.log(JSON.stringify({welt,drossel:+drossel,jahr5,bilder:s.length,median:+p(.5).toFixed(1),p95:+p(.95).toFixed(1),max:+s[s.length-1].toFixed(1),ueber50:s.filter(v=>v>50).length,fest,abstand50:abst.filter(v=>v>50).length,abstandMax:+Math.max(0,...abst).toFixed(0),stufe:await q("(()=>{try{return GAUTO.stufe+(GAUTO.kappe?' (30)':'')}catch(e){return null}})()"),wild:await q("animals.length"),zeilen:zeilen.map(z=>[z[0],z[1],+z[2].toFixed(1),+z[3].toFixed(1),+z[4].toFixed(1),z[5]]),fehler:errs.slice(0,5)}));
 await b.close()})();
