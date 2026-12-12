// Nahansicht: gebaute Futterschale + Salzlecke neben der Kirrung an Kanzel 1 (Vergleich)
const {W,spiel,lodge}=require('./b.js');
const VP=JSON.parse(process.env.VP||'{"touch":true}'),TAG=process.env.TAG||'';
(async()=>{const {b,pg}=await spiel(VP);try{
 await lodge(pg,[]);
 const st=await pg.q('KIRRUNG.stelle()');
 await pg.q(`(()=>{BAU.apply({plaene:['schale'],obj:[{id:'s1',typ:'schale',x:${st.x}+5,z:${st.z}+1,yaw:${st.yaw},holz:4},{id:'s2',typ:'salzlecke',x:${st.x}+7.5,z:${st.z}+1,yaw:0,holz:2}]});document.body.classList.remove('pc');
   PL.onFoot=true;document.body.classList.add('walk');PL.x=${st.x}+3;PL.z=${st.z}+6;yaw=Math.atan2(-1,-5)*0;pitch=-.35;scatterGrass(PL.x,PL.z,52,grassFilter)})()`);
 await pg.until('KIRRUNG.stellen.length===2&&KIRRUNG.stellen.every(s=>s.S.kir)',120);
 await pg.q(`KIRRUNG.mit(KIRRUNG.stellen[0],()=>{KIRRUNG.trog.push({art:'mais',menge:2,bis:wkNow()+9999,ein:null})});KIRRUNG.dirty=true`);
 await W(3000);await pg.shot('b5_nah'+TAG);
 console.log(await pg.q(`(()=>{const G=KIRRUNG.stellen[0].S.kir;const L=[];G.traverse(o=>{if(o.isMesh)L.push(o.name+' map:'+!!(o.material&&o.material.map)+' col:'+(o.material&&o.material.color?o.material.color.getHexString():'')+' vis:'+o.visible)});return L.join(' | ')})()`));
}catch(e){console.log('FEHLER',e.message);await pg.shot('b5_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
