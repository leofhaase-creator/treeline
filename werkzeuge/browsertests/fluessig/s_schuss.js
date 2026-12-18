// Aufgabe 1: Rund um den Schuss messen – Rechenzeit der Schleife je Bild, Aufrufzeiten, neu gebaute Shader.
// Zwei Schüsse hintereinander (1. = kalt, 2. = warm). ZIEL=hirsch|fuchs|rehbock (Standard hirsch), WARTEN=ms
const {W,spiel,draussen}=require('../update/u.js');const mess=require('./mess.js');
(async()=>{const {b,pg}=await spiel(JSON.parse(process.env.VP||'{}'));try{await draussen(pg);
 await pg.q(mess(['fire','resolveShot','hitAnimal','animalHit','worldHit','recordShot','recordMiss','anschuss','startle','saveSoon','bulletPath','renderAmmo','shotMsg','updateBlood','addAnschuss','useRound','isfUpdate']));
 await pg.q(`(()=>{const o=ANA.shot;ANA.shot=function(){const t=performance.now();try{return o.apply(this,arguments)}finally{TM.calls.push(['ANA.shot',+(performance.now()-t).toFixed(2),TM.f.length])}};
   const o2=ANA.attach;ANA.attach=function(){const t=performance.now();try{return o2.apply(this,arguments)}finally{TM.calls.push(['ANA.attach',+(performance.now()-t).toFixed(2),TM.f.length])}}})()`);
 const ziel=process.env.ZIEL||'hirsch';
 console.log(await pg.q(`(()=>{paused=false;initAudio&&initAudio();for(const a of animals)scene.remove(a.g);animals.length=0;const a=makeAnimal('${ziel}');a.g.userData.animal=a;scene.add(a.g);animals.push(a);window.TG=a;
   const d=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));const c=cam.position;a.g.position.set(c.x+d.x*45,0,c.z+d.z*45);a.g.position.y=heightAt(a.g.position.x,a.g.position.z);a.state='stand';a.wait=999;a.aware=0;
   return 'Ziel '+a.k.name+' bei '+a.g.position.x.toFixed(0)+','+a.g.position.z.toFixed(0)+' glb='+!!a.glb+' Ton='+!!ac})()`));
 await W(4000);
 for(const nr of [1,2]){
  await pg.q(`(()=>{const a=TG,p=a.g.position,c=cam.position;a.state='stand';a.wait=999;a.wounded=false;yaw=Math.atan2(-(p.x-c.x),-(p.z-c.z));pitch=Math.atan2(p.y+(${ziel==='fuchs'?.3:1.1})-c.y,Math.hypot(p.x-c.x,p.z-c.z))+.003;mag=5;cool=0;boltT=1;relT=-1;window.__s={}})()`);
  await W(2500);
  await pg.q('TM.calls.length=0;TM.mark=TM.f.length;window.fire()');
  await W(+(process.env.WARTEN||10000));
  const r=JSON.parse(await pg.q(`JSON.stringify({f:TM.f.slice(TM.mark-3,TM.mark+14),calls:TM.calls,mark:TM.mark,state:TG.state,txt:typeof shotText!=='undefined'?shotText:'',rep:report.length,vor:TM.f.slice(TM.mark-30,TM.mark-1).map(x=>x.js)})`));
  console.log('\n=== Schuss '+nr+' ('+(nr===1?'kalt':'warm')+') · Ziel-Zustand '+r.state+' · Text: '+r.txt+' · Abschüsse: '+r.rep);
  console.log('Aufrufe: '+r.calls.filter(c=>c[1]>=.3).map(c=>c[0]+' '+c[1]+'ms@'+(c[2]-r.mark)).join(' | '));
  console.log('Bilder (Nr relativ zum Schuss: js ms, Render ms, neue Shader, Abstand ms):');
  console.log(r.f.map((x,i)=>(i-3)+': '+x.js+' / '+x.render+' / '+x.neueShader+' / '+x.gap).join('\n'));
  const vor=r.vor.sort((a,b)=>a-b);console.log('Bilder vor dem Schuss (js ms): Mittel '+(vor.reduce((a,b)=>a+b,0)/vor.length).toFixed(1)+' · längstes '+vor[vor.length-1]);
 }
 console.log(await pg.q(`'Ton: '+(typeof shotSound==='function')+' · shotSound einzeln: '+(()=>{const t=performance.now();shotSound();return (performance.now()-t).toFixed(2)})()+' ms'`));
}catch(e){console.log('FEHLER',e.message);await pg.shot('schuss_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
