// Dreiecke je Typ (Inselwald) an einer Stelle: zu Fuß an der Lodge
const {W,spiel,lodge}=require('../fahrzeuge/f.js');
(async()=>{const {b,pg}=await spiel(JSON.parse(process.env.VP||'{}'));try{await lodge(pg,[]);
 await W(3000);
 console.log(await pg.q(`(()=>{isfUpdate(true);const rows=ISF.types.map(t=>{const tr=t.ims.reduce((s,im)=>{const g=im.geometry;return s+im.count*((g.index?g.index.count:g.attributes.position.count)/3)},0);return {n:t.name,k:t.ims[0].count,tris:Math.round(tr),maxD:Math.sqrt(t.maxD2)|0}}).sort((a,b)=>b.tris-a.tris);
   const tot=rows.reduce((s,r)=>s+r.tris,0);return 'gesamt '+tot+' Dreiecke · Schatten: '+renderer.shadowMap.enabled+' '+(window.sun&&sun.castShadow)+' pixelRatio '+renderer.getPixelRatio()+'\\n'+rows.slice(0,14).map(r=>JSON.stringify(r)).join('\\n')})()`));
 console.log(await pg.q(`'info '+JSON.stringify(renderer.info.render)+' progs '+renderer.info.programs.length+' sunShadow '+(sun.castShadow)+' map '+(sun.shadow.mapSize.x)`));
}catch(e){console.log('FEHLER',e.message)}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
