// Gang-Evolution: Seitenansicht in 8 Bildern über eine Schrittfolge je Variante → ein Gitterbild je Gangart (PIL)
// Aufruf: node e3_bilder.js [runde] [gang 1-3] [ausgabe.jpg] [varianten z. B. 1,2,3,4,5]
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
const runde=process.argv[2]||1,gang=+(process.argv[3]||1),out=process.argv[4]||'gitter.jpg',vs=(process.argv[5]||'1,2,3,4,5').split(',').map(Number);
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p=await b.newPage({viewport:{width:640,height:400}});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8765/test/gang-evolution.html?runde='+runde);
  await p.waitForFunction(()=>window.GEVO&&GEVO.bereit,null,{timeout:300000});
  await p.evaluate(g=>{const G=GEVO;G.manuell=true;G.stufe=g;for(let i=0;i<5*60;i++)G.tick(1/60);
    document.querySelectorAll('#top,#bottom,#info').forEach(e=>e.style.display='none');G.cv.dist=g===3?4.6:3.4},gang);
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'gevo'));const files=[];
  for(const v of vs){
    await p.evaluate(v=>{const G=GEVO;G.waehle(v-1);document.querySelectorAll('#top,#bottom,#info').forEach(e=>e.style.display='none');const D=G.H[v-1],N=D.a.gang;let k=0;while(((N.phase%1)+1)%1>.03&&k++<400)G.tick(1/240)},v);
    for(let i=0;i<8;i++){
      await p.evaluate(v=>{const G=GEVO,N=G.H[v-1].a.gang,f=Math.max(.3,N.f);for(let k=0;k<10;k++)G.tick(1/f/8/10);G.zeichne()},v);
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      const f=path.join(tmp,`v${v}_${i}.png`);await p.screenshot({path:f});files.push(f)}}
  await b.close();
  execFileSync('python3',['-c',`
import sys
from PIL import Image,ImageDraw
fs=sys.argv[3:];n=8;rows=len(fs)//n;W,H=320,200
im=Image.new('RGB',(W*n,H*rows),'black');d=ImageDraw.Draw(im)
for k,f in enumerate(fs):
  t=Image.open(f).resize((W,H));im.paste(t,((k%n)*W,(k//n)*H))
for r,v in enumerate(sys.argv[2].split(',')):d.text((6,r*H+4),'V'+v,fill='white')
im.save(sys.argv[1],quality=85)`,out,vs.join(','),...files]);
  console.log('Bild:',out,'Fehler:',errs.length?errs:'keine')})();
