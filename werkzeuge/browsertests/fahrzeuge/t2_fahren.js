// Aufgabe 2: Höchsttempo, Beschleunigung (träger als das Quad), Lenkung, Fahrt durch Wald und Wiese
const {W,spiel,lodge,aussen}=require('./f.js');
(async()=>{const {b,pg}=await spiel(JSON.parse(process.env.VP||'{}'));try{
 await lodge(pg);
 console.log(await pg.q(`(()=>{const o=[];paused=true;
  for(const id of ['quad','carry','truck']){const f=FZ.by[id];
   // ebene Strecke: vom Parkplatz geradeaus (Hang wird ignoriert: Neigung 0)
   vehMount(f);let t20=null,t30=null,vmax=0;QIN.gas=1;QIN.wheel=0;const keep=vehPose;
   for(let i=0;i<600;i++){f.pitch=0;const p0=f.x,q0=f.z;vehStep(.05);vmax=Math.max(vmax,f.v*3.6);if(t20==null&&f.v*3.6>=20)t20=i*.05;if(t30==null&&f.v*3.6>=30)t30=i*.05;f.x=p0;f.z=q0}
   QIN.gas=0;QIN.wheelTouch=1;QIN.wheel=1.6;f.v=5;for(let i=0;i<10;i++){f.pitch=0;vehStep(.05)}const st=[f.wheels.length?f.wheels[0].steer.rotation.y.toFixed(2):f.uni.uSteer.value.toFixed(2),f.lenk?(f.lenk.g.quaternion.angleTo(f.lenk.q0)).toFixed(2):'-'];
   QIN.wheelTouch=null;QIN.wheel=0;f.v=0;vehDismount();
   o.push(id+': höchstens '+vmax.toFixed(1)+' km/h, 0→20 in '+(t20==null?'-':t20.toFixed(1))+' s, 0→30 in '+(t30==null?'-':t30.toFixed(1))+' s · Lenkeinschlag vorne '+st[0]+' rad, Lenkrad gedreht '+st[1]+' rad')}
  return o.join('\\n')})()`));
 // Wald/Wiese: 60 s Fahrt mit Zick-Zack von der Lodge weg Richtung Kanzeln; gefahrene Strecke, steckengeblieben?
 console.log(await pg.q(`(()=>{const o=[];paused=true;
  for(const id of ['quad','carry','truck']){const f=FZ.by[id];const p=fzParkSpot(id);f.x=p.x;f.z=p.z;f.h=p.h;vehPose(1,f);vehMount(f);
   let weg=0,still=0,baum=0,maxStill=0;const k=ISLE.kanz[1];
   for(let i=0;i<1600;i++){const want=Math.atan2(-(k.x-f.x),-(k.z-f.z));let d=want-f.h;d=Math.atan2(Math.sin(d),Math.cos(d));QIN.wheelTouch=1;QIN.wheel=clamp(-d*3+Math.sin(i*.05)*.8,-2.4,2.4);
     QIN.gas=1;QIN.brake=0;if(still>25){QIN.gas=0;QIN.brake=1;QIN.wheel=-QIN.wheel}const x0=f.x,z0=f.z;vehStep(.05);const dd=Math.hypot(f.x-x0,f.z-z0);weg+=dd;if(dd<.01)still++;else{maxStill=Math.max(maxStill,still);if(still>25)still=0;still=dd<.01?still+1:0}
     if(Math.hypot(f.x-k.x,f.z-k.z)<8)break}
   const rest=Math.hypot(f.x-k.x,f.z-k.z);QIN.wheelTouch=null;QIN.gas=QIN.brake=0;f.v=0;vehDismount();
   o.push(id+': '+weg.toFixed(0)+' m gefahren, Rest bis Kanzel '+rest.toFixed(0)+' m, längstes Stehen '+(maxStill*.05).toFixed(1)+' s');const pp=fzParkSpot(id);f.x=pp.x;f.z=pp.z;f.h=pp.h;vehPose(1,f)}
  return o.join('\\n')})()`).catch(e=>'Waldfahrt: '+e.message));
}catch(e){console.log('FEHLER',e.message);await pg.shot('t2_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
