// Rose nah je Art (Nahaufnahme beider Rosen von schräg vorn): node rosen_nah.js <vorsilbe> [port=8000] [breite=1180] [höhe=820] [touch]
const {chromium}=require('playwright');
const ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];
const pre=process.argv[2]||'rn',port=process.argv[3]||'8000',w=+process.argv[4]||1180,h=+process.argv[5]||820,touch=process.argv[6]==='touch';
const OUT=process.env.BILDER||'/var/tmp/tlpg/bilder/';require('fs').mkdirSync(OUT,{recursive:true});const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({args:ARGS}),ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch,deviceScaleFactor:1}),pg=await ctx.newPage(),errs=[];
 pg.on('pageerror',e=>errs.push(String(e)));pg.on('console',m=>{if(m.type()==='error'&&!/WebGL|GPU stall|swiftshader/i.test(m.text()))errs.push(m.text())});
 await pg.goto('http://localhost:'+port+'/test/trophaee-1219.html',{waitUntil:'load'});
 await pg.waitForFunction('document.getElementById("load").style.display==="none"',null,{timeout:240000});
 for(const [a,z,sp,nr] of [['rot',4,1,0],['dam',4,1,0],['reh',3,1,0]]){
  await pg.evaluate(a=>document.querySelector('#tabs button[data-art="'+a+'"]').click(),a);await sl(300);
  await pg.evaluate(([a,z,sp,nr])=>TP.einzel(a,z,sp,nr),[a,z,sp,nr]);await sl(1500);
  await pg.evaluate(()=>{for(const id of ['hinweis','lizenz'])document.getElementById(id)&&(document.getElementById(id).style.display='none');document.getElementById('ansichten').style.display='none';document.getElementById('tabs').style.display='none'});
  await pg.evaluate(()=>{const u=TP.G.userData,M=u.kopf.matrixWorld,c=new THREE.Vector3(),rb=u.sitz[0].rb;u.kopf.updateMatrixWorld(true);u.sitz.forEach(s=>c.add(s.c.clone().applyMatrix4(M)));c.multiplyScalar(.5);
   const cv=TP.cv;cv.tgt.copy(c);cv.yaw=.45;cv.pitch=.35;cv.dist=Math.max(26,rb*13)*1.0;window.dispatchEvent(new Event('resize'))});await sl(900);
  await pg.screenshot({path:OUT+pre+'_'+a+'_nah.jpg',type:'jpeg',quality:72})}
 console.log('Fehler:',errs.join(' | ')||'keine');await b.close()})().catch(e=>{console.error('FEHLER',e.message);process.exit(1)});
