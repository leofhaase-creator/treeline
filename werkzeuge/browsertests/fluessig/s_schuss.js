// Aufgabe 1: Rund um den Schuss messen – Rechenzeit der Schleife je Bild, Aufrufzeiten, neu gebaute Shader.
// Zwei Schüsse hintereinander (1. = kalt, 2. = warm). ZIEL=hirsch|fuchs|rehbock (Standard hirsch), WARTEN=ms
const {W,spiel,draussen}=require('../update/u.js');const mess=require('./mess.js');
(async()=>{const {b,pg}=await spiel(JSON.parse(process.env.VP||'{}'));try{await draussen(pg);
 await pg.q(mess(['fire','resolveShot','hitAnimal','animalHit','worldHit','recordShot','recordMiss','anschuss','startle','saveSoon','bulletPath','renderAmmo','shotMsg','updateBlood','addAnschuss','useRound','isfUpdate']));
 await pg.q(`(()=>{const o=ANA.shot;ANA.shot=function(){const t=performance.now();try{return o.apply(this,arguments)}finally{TM.calls.push(['ANA.shot',+(performance.now()-t).toFixed(2),TM.f.length])}};
   const o2=ANA.attach;ANA.attach=function(){const t=performance.now();try{return o2.apply(this,arguments)}finally{TM.calls.push(['ANA.attach',+(performance.now()-t).toFixed(2),TM.f.length])}}})()`);
await pg.q(`(()=>{TM.added=[];const o=THREE.Object3D.prototype.add;THREE.Object3D.prototype.add=function(){if(TM.rec)for(const c of arguments){const m=c.material;TM.added.push(c.type+' '+(c.name||'')+' '+(m?(m.type+(m.map?' map':'')+(m.transparent?' transp':'')):'')+' <- '+(this.name||this.type)+' f'+TM.f.length)}return o.apply(this,arguments)}})()`);
 const ziel=process.env.ZIEL||'hirsch';
const setze=`(()=>{for(const a of animals)scene.remove(a.g);animals.length=0;const a=makeAnimal('${ziel}');a.g.userData.animal=a;scene.add(a.g);animals.push(a);window.ZT=a;
   const d=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));const c=cam.position;a.g.position.set(c.x+d.x*45,0,c.z+d.z*45);a.g.position.y=heightAt(a.g.position.x,a.g.position.z);a.state='stand';a.wait=999;a.aware=0;
   return 'Ziel '+a.k.name+' bei '+a.g.position.x.toFixed(0)+','+a.g.position.z.toFixed(0)+' glb='+!!a.glb+' Ton='+!!ac})()`;
 await pg.q('paused=false;initAudio&&initAudio();window.updateAnimals=function(){}');
 for(const nr of [1,2]){
  console.log(await pg.q(setze));await W(2500);
  await pg.q(`(()=>{const a=ZT,p=a.g.position,c=cam.position;a.state='stand';a.wait=999;a.wounded=false;yaw=Math.atan2(-(p.x-c.x),-(p.z-c.z));pitch=Math.atan2(p.y+(${ziel==='fuchs'?.3:1.1})-c.y,Math.hypot(p.x-c.x,p.z-c.z))+.003;mag=5;cool=0;boltT=1;relT=-1;window.__s={}})()`);
  await W(2500);
  await pg.q('TM.calls.length=0;TM.mark=TM.f.length;TM.rec=1;TM.added.length=0;window.fire()');
  await W(+(process.env.WARTEN||10000));
  const r=JSON.parse(await pg.q(`JSON.stringify({warm:(window.SCHWARM?SCHWARM.log:[]),fertig:(window.SCHWARM?SCHWARM.fertig:0),f:TM.f.slice(TM.mark-3,TM.mark+14),calls:TM.calls,mark:TM.mark,state:ZT.state,txt:typeof shotText!=='undefined'?shotText:'',rep:report.length,np:TM.np||[],added:TM.added.slice(0,40),vor:TM.f.slice(TM.mark-30,TM.mark-1).map(x=>x.js)})`));
  console.log('\n=== Schuss '+nr+' ('+(nr===1?'kalt':'warm')+') · Ziel-Zustand '+r.state+' · Text: '+r.txt+' · Abschüsse: '+r.rep);
  if(nr===1)console.log('Aufwärmen: Schritte (ms) '+r.warm+' fertig '+r.fertig);
  console.log('Aufrufe: '+r.calls.filter(c=>c[1]>=.3).map(c=>c[0]+' '+c[1]+'ms@'+(c[2]-r.mark)).join(' | '));
  console.log('Bilder (Nr relativ zum Schuss: js ms, Render ms, neue Shader, Abstand ms):');
  console.log(r.f.map((x,i)=>(i-3)+': '+x.js+' / '+x.render+' / '+x.neueShader+' / '+x.gap).join('\n'));
  if(r.np.length)console.log('NEUE SHADER: '+r.np.map(x=>'Bild '+(x.f-r.mark)+': '+x.progs.map(x=>x.slice(0,60)).join(' ; ')).join('\n  '));
  console.log('Neu in die Szene: '+r.added.join(' | '));
  const vor=r.vor.sort((a,b)=>a-b);console.log('Bilder vor dem Schuss (js ms): Mittel '+(vor.reduce((a,b)=>a+b,0)/vor.length).toFixed(1)+' · längstes '+vor[vor.length-1]);
 }
 console.log(await pg.q(`'Ton: '+(typeof shotSound==='function')+' · shotSound einzeln: '+(()=>{const t=performance.now();shotSound();return (performance.now()-t).toFixed(2)})()+' ms'`));
console.log('VOLL:'+JSON.stringify(await pg.q('TM.np.map(x=>({f:x.f,p:x.progs}))')));
console.log('Sprite-Programme:\n'+await pg.q("renderer.info.programs.filter(p=>/sprite/i.test(p.name)).map(p=>p.cacheKey).join('\\n')"));
}catch(e){console.log('FEHLER',e.message);await pg.shot('schuss_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
