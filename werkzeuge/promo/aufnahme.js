// Werbefilm aufnehmen: Bild für Bild mit fester Zeit, dann Text (DE/EN), Ton und MP4.
//
//   1) sh werkzeuge/prep_play.sh && (cd /tmp/play && python3 -m http.server 8000) &
//      (promo/ muss in /tmp/play liegen: cp -r promo /tmp/play/)
//   2) node werkzeuge/promo/aufnahme.js [Arbeitsordner]          → alle Stufen
//      STUFEN=bild,text,ton,film node werkzeuge/promo/aufnahme.js   → nur bestimmte Stufen
//
// Ergebnis: promo/videos/treeline-de.mp4 und treeline-en.mp4 (1080×1920, 30 Bilder/s, H.264 + AAC)
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),cp=require('child_process');
const BASE=process.env.PROMO_URL||'http://localhost:8000/';
const WORK=process.argv[2]||'/tmp/promo_aufnahme';
const ZIEL=path.join(__dirname,'..','..','promo','videos');
const STUFEN=(process.env.STUFEN||'bild,text,ton,film').split(',');
const W=1080,H=1920,FPS=30,DUR=20,N=DUR*FPS;
const ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];
const ZEIT=path.join(__dirname,'zeit.js');
const pad=i=>String(i).padStart(4,'0');
const log=(...a)=>console.log(new Date().toISOString().slice(11,19),...a);
fs.mkdirSync(WORK,{recursive:true});
const META=path.join(WORK,'meta.json');
const meta=fs.existsSync(META)?JSON.parse(fs.readFileSync(META,'utf8')):{};
const saveMeta=()=>fs.writeFileSync(META,JSON.stringify(meta,null,1));

async function spielSeite(b){
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1});
  const pg=await ctx.newPage();await pg.addInitScript({path:ZEIT});
  pg.on('pageerror',e=>log('Seitenfehler:',e.message));
  await pg.goto(BASE+'promo/index.html?lang=de');
  // warten, bis alles geladen ist (Quad notfalls nachladen)
  for(let i=0;i<300;i++){
    const ok=await pg.evaluate(()=>{try{if(typeof SH!=='undefined'&&SH&&!(SH.vehicles||[]).includes('quad')){SH.vehicles=['quad'];shopSave();vehSync()}}catch(e){}return (typeof PROMO!=='undefined'&&!!PROMO.ready)});
    if(ok)break;if(i===299)throw new Error('Promo-Seite wurde nicht fertig');await new Promise(r=>setTimeout(r,2000))}
  return pg}

async function bild(b){
  const dir=path.join(WORK,'bild');fs.mkdirSync(dir,{recursive:true});
  const pg=await spielSeite(b);log('Seite bereit');
  await pg.evaluate(()=>{__promoFree=false;const t=document.getElementById('prTxt');if(t)t.style.setProperty('display','none','important');
    PROMO.recStart();PROMO.t0=performance.now()/1000+1/30});
  const t0=Date.now();
  for(let i=0;i<N;i++){
    const T=await pg.evaluate(()=>{__promoStep(1000/30);return PROMO.T});
    if(Math.abs(T-i/FPS)>.002&&i<N-1)log('Achtung: Bild',i,'T=',T);
    await pg.screenshot({path:path.join(dir,pad(i)+'.jpg'),type:'jpeg',quality:94});
    if(i%30===0)log('Bild',i,'/',N,'T',T.toFixed(2),((Date.now()-t0)/1000/(i+1)).toFixed(2)+' s/Bild')}
  const tro=await pg.evaluate(()=>{const F=PROMO.R.tro&&PROMO.R.tro.F;return F?{pts:F.pts,medal:F.medal}:null});
  if(tro){meta.pts=tro.pts;meta.medal=tro.medal;saveMeta()}
  log('Bilder fertig',tro);await pg.context().close()}

async function text(b){
  for(const lang of ['de','en']){
    const dir=path.join(WORK,'text_'+lang);fs.mkdirSync(dir,{recursive:true});
    const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1});const pg=await ctx.newPage();
    const q='?lang='+lang+'&pts='+(meta.pts||0)+'&medal='+(meta.medal&&meta.medal!=='none'?meta.medal:'');
    await pg.goto(BASE+'promo/textlage.html'+q);
    await pg.evaluate(async()=>{await Promise.all(['500','700','800','900'].map(w=>document.fonts.load(w+' 40px "Barlow Condensed"')));await document.fonts.ready});
    for(let i=0;i<N;i++){await pg.evaluate(T=>PROMO_TEXT.at(T),i/FPS);
      await pg.screenshot({path:path.join(dir,pad(i)+'.png'),omitBackground:true})}
    log('Text',lang,'fertig');await ctx.close()}}

async function ton(b){
  const pg=await spielSeite(b);
  const r=await pg.evaluate(async()=>{const w=await PROMO_TON.wav();return w});
  fs.writeFileSync(path.join(WORK,'ton.wav'),Buffer.from(r.b64,'base64'));log('Ton fertig, Spitze',r.peak);await pg.context().close()}

function film(){
  fs.mkdirSync(ZIEL,{recursive:true});
  for(const lang of ['de','en']){
    const out=path.join(ZIEL,'treeline-'+lang+'.mp4');
    const a=['-y','-hide_banner','-loglevel','error',
      '-framerate',String(FPS),'-i',path.join(WORK,'bild','%04d.jpg'),
      '-framerate',String(FPS),'-i',path.join(WORK,'text_'+lang,'%04d.png'),
      '-i',path.join(WORK,'ton.wav'),
      '-filter_complex','[0:v][1:v]overlay=0:0:format=auto,format=yuv420p[v]','-map','[v]','-map','2:a',
      '-c:v','libx264','-preset','slow','-crf','19','-maxrate','12M','-bufsize','24M','-profile:v','high','-level','4.2','-pix_fmt','yuv420p','-r',String(FPS),
      '-af','volume=14dB,alimiter=limit=0.84:attack=2:release=120:level=disabled','-c:a','aac','-b:a','192k','-ar','48000','-t',String(DUR),'-movflags','+faststart',
      '-metadata','title=Treeline','-metadata:s:a:0','language='+(lang==='de'?'deu':'eng'),out];
    cp.execFileSync('ffmpeg',a,{stdio:'inherit'});log('Film',out,(fs.statSync(out).size/1e6).toFixed(1)+' MB')}}

(async()=>{
  const b=await chromium.launch({args:ARGS});
  try{
    if(STUFEN.includes('bild'))await bild(b);
    if(STUFEN.includes('text'))await text(b);
    if(STUFEN.includes('ton'))await ton(b);
  }finally{await b.close()}
  if(STUFEN.includes('film'))film();
  log('fertig')})().catch(e=>{console.error(e);process.exit(1)});
