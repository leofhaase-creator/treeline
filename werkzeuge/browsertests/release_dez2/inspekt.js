// Welche Netze hat die Auswertung (Haut = SkinnedMesh)? Aufruf: node inspekt.js rehbock
const {W,start,neuesSpiel,stueck,schuss}=require('./basis.js');
(async()=>{const b=await start();const {pg}=await neuesSpiel(b,{w:1180,h:820});
  for(const kk of (process.argv[2]||'rehbock').split(',')){
    await pg.q("optWant='scope'");await stueck(pg,kk,60);await W(2500);await schuss(pg);await W(7000);
    await pg.q("optWant=null");await W(500);
    await pg.q(`(()=>{revMus=false;revFur='halb';openReview(reviews[reviews.length-1],[reviews[reviews.length-1]])})()`);await W(2000);
    console.log(kk,await pg.q(`JSON.stringify((()=>{const o=[];RL()[revI].g.traverse(m=>{if(m.isMesh&&!(m.userData&&m.userData.ana))o.push([m.name,m.isSkinnedMesh?'S':'M',m.geometry.attributes.position.count,m.visible?1:0,m.userData&&m.userData.zone||'',Array.isArray(m.material)?m.material.length:1])});return o})())`));
    await pg.q('closeReview()');await W(500)}
  await b.close()})().catch(e=>{console.log('FEHLER',e.message);process.exit(1)});
