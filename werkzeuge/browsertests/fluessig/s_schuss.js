// Aufgabe 1: Frame-Zeiten rund um den Schuss messen (JS-Zeit je Funktion, Render-Zeit je Bild, neu gebaute Shader)
// Aufruf: MODE=treffer|vorbei node s_schuss.js   (Ausgabe: Tabelle der längsten Bilder)
const {W,spiel,draussen}=require('../update/u.js');
(async()=>{const {b,pg}=await spiel(JSON.parse(process.env.VP||'{}'));try{await draussen(pg);
 await pg.q(`(()=>{
   // Messung einbauen
   window.TM={f:[],calls:[],last:performance.now()};
   const wrap=(n)=>{const o=window[n];if(typeof o!=='function')return;window[n]=function(){const t=performance.now();try{return o.apply(this,arguments)}finally{TM.calls.push([n,+(performance.now()-t).toFixed(1),TM.f.length])}}};
   ['fire','resolveShot','hitAnimal','animalHit','worldHit','shotSound','kugelschlag','recordShot','recordMiss','anschuss','startle','saveSoon','bulletPath','renderAmmo','shotMsg'].forEach(wrap);
   const r=renderer.render.bind(renderer);renderer.render=function(s,c){const t=performance.now(),p=renderer.info.programs.length;r(s,c);TM.rt=(TM.rt||0)+performance.now()-t;TM.pn=Math.max(TM.pn||0,renderer.info.programs.length-p)};
   const raf=window.requestAnimationFrame;window.requestAnimationFrame=function(f){return raf.call(window,function(ts){const t0=performance.now();TM.rt=0;TM.pn=0;f(ts);const t1=performance.now();TM.f.push({gap:+(t0-TM.last).toFixed(1),js:+(t1-t0).toFixed(1),render:+TM.rt.toFixed(1),neueShader:TM.pn});TM.last=t1})};
 })()`);
 // Ziel: Hirsch 60 m voraus, stehend
 console.log(await pg.q(`(()=>{paused=false;for(const a of animals)scene.remove(a.g);animals.length=0;const a=makeAnimal('hirsch');a.g.userData.animal=a;scene.add(a.g);animals.push(a);window.TG=a;
   const d=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));const c=cam.position;a.g.position.set(c.x+d.x*60,0,c.z+d.z*60);a.g.position.y=heightAt(a.g.position.x,a.g.position.z);a.state='stand';a.wait=999;
   mag=5;cool=0;boltT=1;return 'Ziel bei '+a.g.position.x.toFixed(0)+','+a.g.position.z.toFixed(0)+' glb='+!!a.glb})()`));
 await W(4000);
 const mode=process.env.MODE||'treffer';
 // Zielen: Kamera auf Brust des Hirsches
 await pg.q(`(()=>{const a=TG,p=a.g.position,c=cam.position,y=p.y+1.2;yaw=Math.atan2(-(p.x-c.x),-(p.z-c.z))+(${mode==='vorbei'?.15:0});pitch=Math.atan2(y-c.y,Math.hypot(p.x-c.x,p.z-c.z))+.004})()`);
 await W(3000);
 const n0=await pg.q('TM.f.length');
 await pg.q('TM.calls.length=0;TM.mark=TM.f.length;window.fire()');
 await W(Math.max(6000,+(process.env.WARTEN||12000)));
 const res=await pg.q(`JSON.stringify({f:TM.f.slice(TM.mark-4,TM.mark+40),calls:TM.calls,mark:TM.mark,vor:TM.f.slice(TM.mark-30,TM.mark-1).map(x=>x.js+x.render).sort((a,b)=>a-b).slice(-3)})`);
 const r=JSON.parse(res);
 console.log('Aufrufe (ms, Bildnummer):\n'+r.calls.map(c=>c.join(' ')).join('\n'));
 console.log('Bilder um den Schuss (gap=Abstand zum vorigen Bild, js=Schleife ohne Render, render=Render, neueShader):');
 r.f.forEach((x,i)=>console.log((i-4)+': '+JSON.stringify(x)));
 console.log('längste Bilder vorher (js+render): '+r.vor.join(', '));
}catch(e){console.log('FEHLER',e.message)}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
