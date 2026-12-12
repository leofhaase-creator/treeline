// Gang-Evolution: Stehenbleiben aus dem Ziehen Bild für Bild (Seitenansicht), dazu Verlauf von Tempo, Takt, w und Ruck
// Aufruf: node e7_stopp_bilder.js <variante 1-5> <ausgabe.jpg> [runde] ['<JSON-Änderung>']
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
const v=+(process.argv[2]||1),out=process.argv[3]||'stopp.jpg',runde=process.argv[4]||1,aend=JSON.parse(process.argv[5]||'{}');
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p=await b.newPage({viewport:{width:640,height:400}});
  await p.goto('http://localhost:8765/test/gang-evolution.html?runde='+runde);
  await p.waitForFunction(()=>window.GEVO&&GEVO.bereit,null,{timeout:300000});
  await p.evaluate(([v,A])=>{const G=GEVO;G.manuell=true;const D=G.H[v-1];D.e=GANG_GEN.mische(D.e,A);G.einrichten(D);G.waehle(v-1);
    document.querySelectorAll('#top,#bottom,#info').forEach(e=>e.style.display='none');G.cv.dist=3.2;G.stufe=1;for(let i=0;i<5*60;i++)G.tick(1/60);G.stufe=0},[v,aend]);
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'stopp'));const files=[],log=[];
  for(let i=0;i<24;i++){
    const r=await p.evaluate(v=>{const G=GEVO,D=G.H[v-1],N=D.a.gang;let m=0;for(let k=0;k<8;k++){G.tick(1/60);m=Math.max(m,D.ruckL[D.ruckL.length-1][1])}G.zeichne();
      return `${(i=>i)(0)}v=${N.vr.toFixed(2)} f=${N.f.toFixed(2)} w=${N.w.toFixed(2)} ph=${N.phase.toFixed(2)} settle=${(N.settle||0).toFixed(2)} ruck=${m.toFixed(0)}`},v);
    log.push((i*8/60).toFixed(2)+'s '+r);
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const f=path.join(tmp,'s'+String(i).padStart(2,'0')+'.png');await p.screenshot({path:f});files.push(f)}
  await b.close();console.log(log.join('\n'));
  execFileSync('python3',['-c',`
import sys
from PIL import Image,ImageDraw
fs=sys.argv[2:];n=6;W,H=320,200
im=Image.new('RGB',(W*n,H*((len(fs)+n-1)//n)),'black');d=ImageDraw.Draw(im)
for k,f in enumerate(fs):
  t=Image.open(f).resize((W,H));im.paste(t,((k%n)*W,(k//n)*H));d.text(((k%n)*W+4,(k//n)*H+4),'%.2f s'%(k*8/60),fill='white')
im.save(sys.argv[1],quality=85)`,out,...files])})();
