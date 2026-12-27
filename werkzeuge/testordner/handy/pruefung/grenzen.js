// Harte Grenzen: Knopfgrößen, Überlappung, Schriftgröße, Rückweg, Dreiecke/Zeichenaufrufe, Rechenzeit geschlossen/offen (4-fach gebremst), Jagdzeiten, Konsolenfehler.
// Aufruf: node werkzeuge/testordner/handy/pruefung/grenzen.js   (Server: python3 -m http.server 8765 im Hauptordner)
const start=require('./start.js');const fs=require('fs'),path=require('path');
const messen=()=>{const wurzel=document.getElementById('handyUi'),out={klein:[],ueber:[],schrift:[],minK:999,minS:99},s=HANDY.lage().s;
  // sichtbarer Teil eines Elements (abgeschnitten durch Scroll-Bereiche und den Bildschirm)
  const sicht=e=>{let r=e.getBoundingClientRect(),a={l:r.left,t:r.top,r:r.right,b:r.bottom};for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){if(getComputedStyle(p).overflow!=='visible'){const q=p.getBoundingClientRect();a={l:Math.max(a.l,q.left),t:Math.max(a.t,q.top),r:Math.min(a.r,q.right),b:Math.min(a.b,q.bottom)}}}return a};
  const alle=[...document.querySelectorAll('button')].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed').filter(e=>{const c=getComputedStyle(e);return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0&&e.getBoundingClientRect().width>0});
  const K=alle.map(e=>({e,n:(e.textContent.trim()||e.getAttribute('aria-label')||e.className).slice(0,24),v:sicht(e),g:e.getBoundingClientRect()})).filter(k=>k.v.r-k.v.l>2&&k.v.b-k.v.t>2);
  for(const k of K){const m=Math.min(k.g.width,k.g.height);out.minK=Math.min(out.minK,m);if(m<43.9)out.klein.push(k.n+' '+Math.round(k.g.width)+'×'+Math.round(k.g.height))}
  for(let i=0;i<K.length;i++)for(let j=i+1;j<K.length;j++){const a=K[i].v,b=K[j].v,x=Math.min(a.r,b.r)-Math.max(a.l,b.l),y=Math.min(a.b,b.b)-Math.max(a.t,b.t);if(x>1&&y>1&&!K[i].e.contains(K[j].e)&&!K[j].e.contains(K[i].e))out.ueber.push(K[i].n+' / '+K[j].n)}
  if(wurzel)for(const e of wurzel.querySelectorAll('*')){if(e.closest('svg')&&e.tagName!=='text')continue;if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;if(!e.getClientRects().length)continue;
    let f=parseFloat(getComputedStyle(e).fontSize)*(e.closest('.hSchirm')?s:1);if(e.tagName==='text')continue;out.minS=Math.min(out.minS,f);if(f<13.9)out.schrift.push(e.textContent.trim().slice(0,20)+' '+f.toFixed(1))}
  return out};
(async()=>{const bericht={};let gut=true;
for(const [w,h] of [[844,390],[1180,820],[1440,900]]){const {b,p,fehler}=await start(w,h,{touch:w<1400});const W=ms=>p.waitForTimeout(ms),E=(f,a)=>p.evaluate(f,a);
  const R={klein:new Set(),ueber:new Set(),schrift:new Set(),ohneStart:[],minK:999,minS:99,ansichten:0};
  const pruef=async name=>{await W(350);const m=await E(messen);R.ansichten++;m.klein.forEach(x=>R.klein.add(name+': '+x));m.ueber.forEach(x=>R.ueber.add(name+': '+x));m.schrift.forEach(x=>R.schrift.add(name+': '+x));R.minK=Math.min(R.minK,m.minK);R.minS=Math.min(R.minS,m.minS)};
  const k=async s=>{await E(s=>{const e=document.querySelector(s);if(e)e.click()},s);await W(150)};
  await pruef('zu');
  await E(()=>HANDY.meldung('Deine Lieferung ist da: 2× Mais, 5× Bauholz','bestellen'));await pruef('zu mit Meldung');await W(4600);
  await E(()=>HANDY.auf());await p.waitForFunction(()=>HANDY.geraet.lage==='nah',null,{timeout:90000});await pruef('sperre');await k('[data-h=entsperren]');await pruef('start');
  await E(()=>{HANDY.stand.korb={f_mais:2,holz:5};HANDY.apps.telefon.testNachricht();HANDY.apps.kameras.neuesBild()});
  const WEGE=[['wind',['[data-a=sitze]','[data-a=monat][data-n="1"]']],['wetter',['.hWTag[data-n="3"]']],['jagd',['[data-a=jahr]']],['kameras',['.hKam','.hFotoK']],['telefon',['[data-k=sms]','.hEintrag','[data-h=zurueck]','[data-k=verlauf]','[data-k=kontakte]','.hKontakt']],
    ['bestellen',['[data-a=kat][data-k=Holz]','[data-a=kaufen]']],['kamera',['[data-a=foto]','[data-a=format]']],['galerie',['.hFotoK','[data-a=loesch]','[data-a=nein]','[data-a=wand]']],['aufgaben',[]]];
  for(const [app,schritte] of WEGE){await E(a=>HANDY.zeigeApp(a),app);await W(app==='bestellen'||app==='kameras'?1500:200);await pruef(app);
    for(const s of schritte){await k(s);await W(s.includes('foto')?900:s==='.hKontakt'?1300:200);await pruef(app+' '+s)}
    // zurück zur Startseite über den Knopf der App
    for(let i=0;i<4&&await E(()=>HANDY.ui.ansicht!=='start');i++){if(await E(()=>!!document.querySelector('#handyUi [data-h=start]')))await k('#handyUi [data-h=start]');else await k('#handyUi [data-h=zurueck]')}
    if(await E(()=>HANDY.ui.ansicht!=='start'))R.ohneStart.push(app)}
  await E(()=>HANDY.apps.telefon.eingehend());await pruef('anruf');await k('[data-h=ablehnen]');
  await E(()=>HANDY.senken());await W(1500);await E(()=>HANDY.meldung('Deine Lieferung ist da: 2× Mais, 5× Bauholz','bestellen'));await pruef('gesenkt mit Meldung');await E(()=>HANDY.gross());await p.waitForFunction(()=>HANDY.geraet.lage==='nah',null,{timeout:90000});await E(()=>HANDY.zeigeApp('wind'));await W(300);await pruef('groß');
  // Zeichenaufrufe und Dreiecke des Geräts (eigene Szene), Gerät ohne und mit Armen
  const info=await E(()=>{const d=HANDY.geraet.dbg(),R=WELT.renderer;R.info.autoReset=false;R.info.reset();HANDY.geraet.zeichnen();const a={aufrufe:R.info.render.calls,dreiecke:R.info.render.triangles};R.info.autoReset=true;return Object.assign(a,HANDY.geraet.dreiecke())});
  // Rechenzeit des Handys bei 4-fach gebremstem Prozessor (nur Skript: takt + zeichnen)
  const cdp=await p.context().newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  const zeit=()=>E(async()=>{const t0=HANDY.takt,z0=HANDY.zeichnen;let ms=0,n=0,tex=0;HANDY.takt=d=>{const t=performance.now();t0(d);ms+=performance.now()-t};HANDY.zeichnen=()=>{const t=performance.now();z0();ms+=performance.now()-t;n++};
    const T=HANDY.geraet.dbg().dev.children.find(c=>c.name==='schirm').material.map,v=T.version;for(let i=0;i<20;i++)SEITE.bild();tex=T.version-v;HANDY.takt=t0;HANDY.zeichnen=z0;return {msJeBild:+(ms/20).toFixed(3),bildschirmNeu:tex}});
  await E(()=>{SEITE.halt=true});const offen=await zeit();await E(()=>HANDY.senken());for(let i=0;i<40;i++)await E(()=>HANDY.takt(.05));const haelt=await zeit();await E(()=>HANDY.zu());for(let i=0;i<40;i++)await E(()=>HANDY.takt(.05));const zu=await E(()=>{let takt=0,aufrufe=0;const G=HANDY.geraet,t0=G.takt,z0=G.zeichnen,R=WELT.renderer;G.takt=d=>{takt++;t0(d)};G.zeichnen=()=>{takt++;z0()};
    const T=G.dbg().dev.children.find(c=>c.name==='schirm').material.map,v=T.version;R.info.autoReset=false;R.info.reset();R.render(WELT.scene,WELT.camera);const nurWelt=R.info.render.calls;R.info.reset();for(let i=0;i<20;i++)SEITE.bild();aufrufe=R.info.render.calls/20;R.info.autoReset=true;G.takt=t0;G.zeichnen=z0;
    return {geraeteAufrufeJs:takt,zeichenaufrufeJeBild:aufrufe,davonWelt:nurWelt,bildschirmNeu:T.version-v}});
  const jz=await E(()=>{const out=[];for(let mo=1;mo<=12;mo++){HANDY.auf();HANDY.ui.ansicht='app';HANDY.ui.app='jagd';const J=HANDY.apps.jagd;J.weg();const d=((mo-HANDY.quellen.zeit.monat+18)%12)-6;J.aktion('m',{n:d});
      const t=document.createElement('div');t.innerHTML=J.zeige(null).html;out.push([...t.querySelectorAll('.hZeile')].map(z=>z.querySelector('b').textContent==='frei'?1:0).join(''));J.weg()}HANDY.zu();return out});
  // unabhängig: Tabelle direkt aus js/jagdzeiten.js
  const src=fs.readFileSync(path.join(__dirname,'../../../../js/jagdzeiten.js'),'utf8');const JZ=new Function(src.split('// ===================== Einbau')[0]+';return JZ')();
  const soll=Array.from({length:12},(_,i)=>JZ.TAB.flatMap(T=>T.rows.map(r=>r[2].includes(i+1)?1:0)).join(''));
  const jzGut=jz.join()===soll.join(),f=fehler.filter(x=>!/GPU stall/.test(x));
  const r={ansichten:R.ansichten,kleinsterKnopf:+R.minK.toFixed(1),zuKlein:[...R.klein],ueberlappt:[...R.ueber],kleinsteSchrift:+R.minS.toFixed(1),zuKleineSchrift:[...R.schrift],ohneStartseite:R.ohneStart,geraet:info,handyRechenzeit:{offen,haelt,zu},jagdzeitenWieSpiel:jzGut,konsole:f};
  bericht[w+'x'+h]=r;if(R.klein.size||R.ueber.size||R.schrift.size||R.ohneStart.length||!jzGut||f.length||info.geraet>12000)gut=false;await b.close()}
const dir=path.join(__dirname,'..'),groesse=fs.readdirSync(dir).filter(n=>/\.(js|html|css)$/.test(n)).reduce((s,n)=>s+fs.statSync(path.join(dir,n)).size,0);
console.log(JSON.stringify(bericht,null,1));console.log('eigene Dateien:',(groesse/1024).toFixed(0),'KB · bestanden:',gut)})();
