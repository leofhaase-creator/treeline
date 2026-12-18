// Mikro-Messung: Render-Zeit eines Bildes, wenn alle Instanz-Puffer neu hochgeladen werden (alt: ganzer Puffer) gegen nur den benutzten Teil (neu)
const {W,spiel,lodge}=require('../fahrzeuge/f.js');
(async()=>{const {b,pg}=await spiel(JSON.parse(process.env.VP||'{}'));try{await lodge(pg,[]);
 await pg.q('paused=true');await W(1500);
 console.log(await pg.q(`(()=>{isfUpdate(true);const run=(modus)=>{const out=[];for(let r=0;r<13;r++){
     for(const t of ISF.types)for(const im of t.ims){const at=im.instanceMatrix;at.needsUpdate=true;if(modus==='alt'){at.updateRange.offset=0;at.updateRange.count=-1}else{at.updateRange.offset=0;at.updateRange.count=Math.max(16,im.count*16)}}
     const gl=renderer.getContext();const t0=performance.now();renderer.render(scene,cam);gl.finish();out.push(performance.now()-t0)}
     out.shift();out.sort((x,y)=>x-y);return out};
   const a=run('alt'),n=run('neu'),m=x=>(x.reduce((s,v)=>s+v,0)/x.length).toFixed(0);
   return 'Render + Hochladen, Median (SwiftShader, ms): alt '+m(a)+' ['+a.map(v=>v.toFixed(0))+'] · neu '+m(n)+' ['+n.map(v=>v.toFixed(0))+']'})()`));
}catch(e){console.log('FEHLER',e.message)}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
