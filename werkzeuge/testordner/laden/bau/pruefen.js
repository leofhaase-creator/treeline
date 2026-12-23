// Prüfung aller Ansichten. Aufruf: node bau/pruefen.js <URL von laden/index.html> <Bildordner>
const {chromium}=require('playwright');const URL_=process.argv[2],O=process.argv[3],ALLE=process.argv[4]==='alle';   // „alle“: jede einzelne Ware auf 844×390, auch gekürzten Text melden
(async()=>{const b=await chromium.launch();const alle=[];let zeit=0,n=0;
for(const [w,h] of ALLE?[[844,390]]:[[1180,820],[844,390]]){const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,deviceScaleFactor:1});const p=await ctx.newPage();const F=[];
 p.on('pageerror',e=>F.push('ERR '+e.message));p.on('console',m=>{if(m.type()==='error')F.push('console '+m.text())});p.on('response',r=>{if(r.status()>=400)F.push(r.status()+' '+r.url())});
 await p.goto(URL_);await p.evaluate(()=>localStorage.setItem('ansitz-shop1','ECHT'));
 for(const d of ['theke','katalog','kacheln','werkbank'])for(const l of ['waffen','hof','metzger','land'])for(const [geld,sp] of [['viel',0],['wenig',0],['kein',0],['viel',1]]){
  const t=await p.evaluate(([d,l,g,sp])=>{const t=performance.now();TESTSEITE.zeig(d,l,g,sp);document.body.offsetHeight;return performance.now()-t},[d,l,geld,sp]);zeit=Math.max(zeit,t);
  const kats=await p.evaluate(()=>LADEN.ctx().kats().map(k=>k.id));
  for(const k of kats){await p.evaluate(k=>{const c=LADEN.ctx();c.ui.kat=k;c.ui.wahl=null;c.neu()},k);
   const ansichten=['liste'];if(k!=='ruesten'&&(ALLE||d!=='werkbank'))ansichten.push(...(ALLE?await p.evaluate(()=>{const c=LADEN.ctx();return c.waren(c.ui.kat).map(w=>w.id)}):['detail']));
   for(const a of ansichten){if(a!=='liste')await p.evaluate(a=>{const c=LADEN.ctx(),L=c.waren(c.ui.kat);c.ui.wahl=a==='detail'?(L.find(x=>!x.paket)||L[0]).id:a;c.neu()},a);
    await p.waitForFunction(()=>[...document.querySelectorAll('#buehne img')].every(i=>i.complete),null,{timeout:8000}).catch(()=>F.push('Bild lädt nicht'));
    await p.waitForTimeout(a==='liste'?30:d==='kacheln'||d==='theke'?320:30);
    const name=[w,d,l,k,a,geld+(sp?'-gesperrt':'')].join('_');n++;
    const fund=await p.evaluate(ALL=>{const R=[],root=document.querySelector('.ld'),W=innerWidth,H=innerHeight;
     const sicht=e=>{let r=e.getBoundingClientRect(),x0=r.left,x1=r.right,y0=r.top,y1=r.bottom;for(let q=e.parentElement;q&&q!==document.body;q=q.parentElement){const s=getComputedStyle(q);if(s.overflow!=='visible'){const c=q.getBoundingClientRect();x0=Math.max(x0,c.left);x1=Math.min(x1,c.right);y0=Math.max(y0,c.top);y1=Math.min(y1,c.bottom)}}return {x0,x1,y0,y1,r}};
     const oben=root.querySelector('.schirm,.blende')||root;
     for(const e of oben.querySelectorAll('button')){const r=e.getBoundingClientRect();if(!r.width)continue;if(r.height<43.5||r.width<43.5)R.push('Knopf klein '+Math.round(r.width)+'x'+Math.round(r.height)+' '+(e.textContent||e.ariaLabel).slice(0,25))}
     const scroller=[...oben.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e);return /auto|scroll/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+2&&e.clientHeight>0});
     if(scroller.length>1)R.push('mehrere Scrollbereiche '+scroller.map(e=>e.className).join('|'));
     // abgeschnitten: Text/Knopf außerhalb eines nicht scrollbaren Rahmens
     const walker=document.createTreeWalker(oben,NodeFilter.SHOW_TEXT);let t;while(t=walker.nextNode()){if(!t.textContent.trim())continue;const e=t.parentElement;const fs=parseFloat(getComputedStyle(e).fontSize);if(fs<13.9)R.push('Schrift '+fs+' '+t.textContent.slice(0,20));
      if(e.closest('[data-scroll],nav'))continue;const g=document.createRange();g.selectNodeContents(t);const r=g.getBoundingClientRect();if(!r.width)continue;const s=sicht(e);if(r.bottom>s.y1+6||r.right>s.x1+3||r.top<s.y0-6||r.bottom>H+1||r.right>W+1){if(!getComputedStyle(e).webkitLineClamp||getComputedStyle(e).webkitLineClamp==='none')R.push('abgeschnitten: '+t.textContent.slice(0,30))}}
     for(const e of oben.querySelectorAll('.werteS,.rechts,.seite,.fenster,aside,.platte,.kachel,.platz,.z,.eintrag,.rslot,.ruest .ropt'))if(e.scrollHeight>e.clientHeight+3&&!/auto|scroll/.test(getComputedStyle(e).overflowY))R.push('Überlauf '+e.className+' '+e.scrollHeight+'>'+e.clientHeight);
     if(ALL)for(const e of oben.querySelectorAll('*')){const s=getComputedStyle(e);if(!e.clientWidth||!e.textContent.trim())continue;if(s.webkitLineClamp!=='none'&&s.webkitLineClamp&&e.scrollHeight>e.clientHeight+3||s.textOverflow==='ellipsis'&&e.scrollWidth>e.clientWidth+1)R.push('gekürzt '+e.className+': '+e.textContent.slice(0,40))}
     if(document.documentElement.scrollWidth>W||document.documentElement.scrollHeight>H)R.push('Seite scrollt');
     return [...new Set(R)].slice(0,8)},ALLE);
    for(const f of fund)alle.push(name+': '+f);
    if(O&&!ALLE&&geld+sp==='viel0'||O&&geld==='wenig'&&a==='liste')await p.screenshot({path:O+'/'+name+'.jpg',type:'jpeg',quality:70});}}}
 const echt=await p.evaluate(()=>localStorage.getItem('ansitz-shop1')+'|'+localStorage.length);if(echt!=='ECHT|1')alle.push('localStorage verändert: '+echt);
 alle.push(...F.slice(0,20));await ctx.close()}
await b.close();console.log(n,'Ansichten · längstes Öffnen',Math.round(zeit),'ms ·',alle.length,'Funde');const kurz={};for(const f of alle){const k=f.replace(/^.*?: /,'');(kurz[k]=kurz[k]||[]).push(f.split(': ')[0])}for(const k of Object.keys(kurz).slice(0,ALLE?80:60))console.log(kurz[k].length+'×',k,'  z.B.',kurz[k][0])})();
