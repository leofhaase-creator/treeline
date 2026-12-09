// Aufgabe 2b: Quad, Carry, Truck mit demselben „Fahrer“ von der Lodge zu jeder Kanzel – durch Wald, Wiese, Wege. Vergleich: kommen alle gleich gut durch?
const {W,spiel,lodge}=require('./f.js');
(async()=>{const {b,pg}=await spiel();try{
 await lodge(pg);
 console.log(await pg.q(`(()=>{const o=[];paused=true;
  for(const id of ['quad','carry','truck'])for(let ki=0;ki<ISLE.kanz.length;ki++){const f=FZ.by[id];const p=fzParkSpot(id);f.x=p.x;f.z=p.z;f.h=p.h;vehPose(1,f);vehMount(f);const k=ISLE.kanz[ki];
   let weg=0,still=0,mode=0,mt=0,off=0,t=0,stuck=0,ok=false;
   for(let i=0;i<5000;i++){const want=Math.atan2(-(k.x-f.x),-(k.z-f.z))+off;let d=want-f.h;d=Math.atan2(Math.sin(d),Math.cos(d));QIN.wheelTouch=1;
     if(mode===0){QIN.wheel=clamp(-3*d,-2.4,2.4);QIN.gas=1;QIN.brake=0}else if(mode===1){QIN.wheel=clamp(3*d,-2.4,2.4);QIN.gas=0;QIN.brake=1}else{QIN.wheel=clamp(-3*d,-2.4,2.4);QIN.gas=1;QIN.brake=0}
     const x0=f.x,z0=f.z;vehStep(.05);t+=.05;mt+=.05;const dd=Math.hypot(f.x-x0,f.z-z0);weg+=dd;
     if(mode===0){still=dd<.02?still+1:0;if(still>20){mode=1;mt=0;stuck++;off=(Math.random()<.5?-1:1)*(.8+Math.random()*.8)}}
     else if(mode===1&&mt>1.6){mode=2;mt=0}else if(mode===2&&mt>4){mode=0;off=0;still=0}
     if(Math.hypot(f.x-k.x,f.z-k.z)<9){ok=true;break}}
   o.push(id+' → Kanzel '+(ki+1)+': '+(ok?'erreicht':'NICHT erreicht')+' nach '+t.toFixed(0)+' s, '+weg.toFixed(0)+' m, '+stuck+'× festgefahren');QIN.wheelTouch=null;QIN.gas=QIN.brake=0;f.v=0;vehDismount();f.x=p.x;f.z=p.z;f.h=p.h;vehPose(1,f)}
  return o.join('\\n')})()`));
}catch(e){console.log('FEHLER',e.message)}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
