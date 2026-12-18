// Fuchs: lange Simulation mit echter Spiel-KI und echten Aufträgen (Spawn, Kirrung-Nähe, Flucht): wann bewegt sich der Körper, aber die Beine nicht?
const {W,spiel,draussen}=require('../update/u.js');
(async()=>{const {b,pg}=await spiel(JSON.parse(process.env.VP||'{}'));try{await draussen(pg);
 console.log(await pg.q(`(()=>{paused=true;for(const a of animals)scene.remove(a.g);animals.length=0;
   const c=cam.position;const foxes=[];
   for(let i=0;i<6;i++){const L=spawnGroup(['fuchs']);}
   const stat={};const last=new Map();let frames=0;
   for(let i=0;i<${process.env.N||4000};i++){const dt=.05;time+=dt;
     if(i%400===0){for(const a of animals.filter(a=>a.kk==='fuchs'&&a.state!=='down'))if(Math.random()<.5)startle(a,.1)}
     if(i%100===0&&animals.filter(a=>a.kk==='fuchs').length<5)spawnGroup(['fuchs']);
     if(cool>0)cool-=dt;
     updateAnimals(dt);glbUpdateAll(dt);
     for(const a of animals){if(a.kk!=='fuchs'||!a.glb)continue;const p=a.g.position,l=last.get(a);last.set(a,{x:p.x,z:p.z});if(!l)continue;
       const sp=Math.hypot(p.x-l.x,p.z-l.z)/dt,N=a.gang;frames++;if(sp<.015||!N)continue;
       const d=Math.hypot(p.x-c.x,p.z-c.z),db=d<30?'<30':d<110?'30-110':'>110';
       const bad=N.f<.05||N.w<.3||N.amp<.1;const sb=sp<.1?'langsam':'normal';const k=a.state+'|'+sb+'|'+(bad?'OHNE BEINE':'ok');stat[k]=(stat[k]||0)+1}}
   return 'Bilder '+frames+'\\n'+Object.entries(stat).sort().map(([k,v])=>k+': '+v).join('\\n')})()`));
}catch(e){console.log('FEHLER',e.message)}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
