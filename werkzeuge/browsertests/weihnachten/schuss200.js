// 200 Zufallsschüsse alt (8001) gegen neu (8000), wie ../final/schuss200.js, wartet aber auch auf das Fuchs-Modell (sonst schwankt der Fuchs, auch alt gegen alt)
const {W,neu,start}=require('../release/h.js');
const lauf=async(b,url,rev)=>{const {pg}=await neu(b,{w:600,h:400});await pg.goto(url);await pg.until("SAVE.gateDone||document.querySelector('#tlmFrei')",60);await pg.q("document.querySelector('#tlmFrei')&&document.querySelector('#tlmFrei').click()");await pg.until("started&&SAVE.gateDone&&GLBA.ready&&GLBA.fox&&HS.ready",90);
 const r=await pg.q(`(()=>{renderer.render=()=>{};let s=12345;Math.random=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff};const out=[];let getroffen=0;
 const arten=['rehbock','rehbock','ricke','kitz','hirsch','alttier','keiler','bache','frischling','damhirsch','fuchs'];
 for(const k of arten){if(!GLB_VAR[k]){out.push(k+' fehlt');continue}s=777;const a=makeAnimal(k);if(!a.g.parent)scene.add(a.g);a.g.position.set(PL.x+4,heightAt(PL.x+4,PL.z-8),PL.z-8);a.g.rotation.y=1;a.state='stand';a.g.updateMatrixWorld(true);
  const bx=new THREE.Box3().setFromObject(a.g),c=bx.getCenter(new THREE.Vector3()),sz=bx.getSize(new THREE.Vector3());s=999;let rev=0;
  for(let i=0,n=0;n<19&&i<400;i++){const w=Math.random()*6.283,z=new THREE.Vector3(c.x+(Math.random()-.5)*sz.x*.7,c.y+(Math.random()-.4)*sz.y*.6,c.z+(Math.random()-.5)*sz.z*.7),o=z.clone().add(new THREE.Vector3(Math.sin(w)*60,Math.random()*12,Math.cos(w)*60)),d=z.clone().sub(o).normalize();const rs=s;
   ray.set(o,d);const h=ray.intersectObject(a.g,true).find(x=>x.object.userData&&x.object.userData.zone);if(!h)continue;n++;getroffen++;s=rs;a.musLoss={};a.balgLoss=0;const q=ANA.shot(a,h,d,W());
   out.push(k+' '+JSON.stringify(q&&[q.zone,q.onPath,q.rec.weg,q.rec.cm,q.rec.wb,q.wbLoss,a.musLoss,a.balgLoss,q.steck]));
   if(${rev}&&q&&n%5===0){const st=s,F=bodyFrame(a),r=recordShot(a,h,d,q.zone,{f:F,inL:q.rec.inL,outL:q.rec.outL},[q.zone]);r.ana=q.rec;r.kg=a.kg;openReview(r,[r]);closeReview();s=st}}
  scene.remove(a.g)}return JSON.stringify([getroffen,out])})()`);console.log(url,pg.fehler());return JSON.parse(r)};
(async()=>{const b=await start();const A=await lauf(b,'http://localhost:8001/test/index.html',false),B=await lauf(b,'http://localhost:8000/test/index.html',true);let d=0;const Z={};A[1].forEach((x,i)=>{if(x!==B[1][i]){if(d++<4)console.log('ANDERS',x.slice(0,300),'\n',B[1][i].slice(0,300))}const z=(x.match(/"(\w+)"/)||[])[1];Z[z]=(Z[z]||0)+1});console.log('Schüsse',A[0],B[0],'Unterschiede',d,JSON.stringify(Z));await b.close()})();
