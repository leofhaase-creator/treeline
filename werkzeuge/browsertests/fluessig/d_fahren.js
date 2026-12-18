// Aufgabe 2: Autofahrt messen – Rechenzeit je Bild und Nachsortier-Rucke (isfUpdate)
const {W,spiel,lodge}=require('../fahrzeuge/f.js');const mess=require('./mess.js');
(async()=>{const {b,pg}=await spiel(JSON.parse(process.env.VP||'{}'));try{await lodge(pg,['carry']);
 const id=process.env.FZ||'carry',sek=+(process.env.SEK||60);
 await pg.q(mess(['isfUpdate','updateAnimals','glbUpdateAll','vehStep','vehPose','spawnGroup','updateInteract','fzSync','fzInfo','updateBlood','boarLOD','updateViewmodel','updateOptic','tdTick']));
 const ki=+(process.env.KANZEL||0);
 await pg.q(`(()=>{paused=false;const f=FZ.by['${id}'];const k=ISLE.kanz[${ki}];const dx=k.cl.x-k.x,dz=k.cl.z-k.z,L=Math.hypot(dx,dz);
   // Start im Wald vor der Kanzel, Blick zur Lichtung, schon mit 30 km/h unterwegs
   f.x=k.x-dx/L*60;f.z=k.z-dz/L*60;f.h=Math.atan2(-dx,-dz);f.y=heightAt(f.x,f.z);vehPose(1,f);vehMount(f);f.v=8.5;fzKamera('innen');
   window.__auto=setInterval(()=>{const want=Math.atan2(-(k.cl.x-f.x),-(k.cl.z-f.z));let d=want-f.h;d=Math.atan2(Math.sin(d),Math.cos(d));QIN.wheelTouch=1;QIN.wheel=clamp(-d*3,-2.4,2.4);if(${process.env.KEYS?1:0}){keys.w=true;QIN.gas=0}else QIN.gas=1;QIN.brake=0},50)})()`);
 await W(4000);const m0=await pg.q('TM.f.length');await pg.q('TM.calls.length=0;TM.mark=TM.f.length');
 await W(sek*1000);
 const r=JSON.parse(await pg.q(`JSON.stringify({f:TM.f.slice(TM.mark),calls:TM.calls,x:FZ.by['${id}'].x,z:FZ.by['${id}'].z,v:FZ.by['${id}'].v})`));
 await pg.shot('fahren_'+(process.env.TAG||'x'));
 const js=r.f.map(x=>x.js).sort((a,b)=>a-b),q=p=>js[Math.min(js.length-1,Math.floor(js.length*p))];
 console.log('Bilder',r.f.length,'· Fahrzeug bei',r.x.toFixed(0),r.z.toFixed(0),'Tempo',(r.v*3.6).toFixed(0),'km/h');
 console.log('JS je Bild (ms): Mittel',(js.reduce((a,b)=>a+b,0)/js.length).toFixed(1),'· 95 %',q(.95),'· 99 %',q(.99),'· längstes',js[js.length-1]);
 console.log('Abstand der Bilder (ms, SwiftShader – grob GPU+CPU): Mittel',(r.f.reduce((a,b)=>a+b.gap,0)/r.f.length).toFixed(0),'· Bilder im Messfenster',r.f.length);
 console.log('Render je Bild (ms, SwiftShader): Mittel',(r.f.reduce((a,b)=>a+b.render,0)/r.f.length).toFixed(0),'· Dreiecke',r.f[r.f.length-1].tris,'Draw-Calls',r.f[r.f.length-1].calls);
 const per={};for(const [n,ms] of r.calls){const p=per[n]=per[n]||{n:0,sum:0,max:0};p.n++;p.sum+=ms;p.max=Math.max(p.max,ms)}
 console.log('Funktion: Aufrufe, Mittel ms, größte ms');for(const [n,p] of Object.entries(per))console.log(' ',n,p.n,(p.sum/p.n).toFixed(2),p.max.toFixed(1));
 const isf=r.calls.filter(c=>c[0]==='isfUpdate'&&c[1]>1);console.log('isfUpdate mit echter Arbeit (>1 ms):',isf.length,'von',r.calls.filter(c=>c[0]==='isfUpdate').length,'→ alle',(r.f.length/Math.max(1,isf.length)).toFixed(1),'Bilder; ms:',isf.map(c=>c[1]).slice(0,12).join(' '));
 console.log('neue Shader im Messfenster:',r.f.reduce((a,b)=>a+b.neueShader,0));
}catch(e){console.log('FEHLER',e.message);await pg.shot('fahren_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
