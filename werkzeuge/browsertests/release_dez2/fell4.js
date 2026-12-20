// Nur Knochen, Fell halb: Seite und Oben je Wildart, Ausschnitt um den Körper (zum Zusammenkleben mit montage.py)
const {W,start,neuesSpiel,stueck,schuss}=require('./basis.js');
(async()=>{const b=await start();const {pg}=await neuesSpiel(b,{w:1180,h:820});
  for(const kk of (process.argv[2]||'rehbock').split(',')){
    await pg.q("optWant='scope'");await stueck(pg,kk,60);await W(2500);await schuss(pg);await W(7000);
    const st=await pg.q('window._ta.state');if(st!=='down'){await pg.q('window._ta.wait=999');await schuss(pg);await W(7000)}
    await pg.q("optWant=null");await W(500);
    await pg.q(`(()=>{revMus=false;revFur='halb';revOrg=false;revBone=true;openReview(reviews[reviews.length-1],[reviews[reviews.length-1]])})()`);await W(2500);
    for(const [n,p] of [['seite',.12],['oben',1.35]]){await pg.q(`orb.pitch=${p};orb.dist*=${n==='oben'?1:.8}`);await W(1200);
      await pg.screenshot({path:`/var/tmp/tlpg/bilder/kn_${kk}_${n}${process.env.SUF||''}.png`,clip:{x:290,y:120,width:600,height:500}})}
    await pg.q(`revFur='an';revMus=true;revOrg=true;orb.pitch=.12;buildReview()`);await W(1500);
    await pg.screenshot({path:`/var/tmp/tlpg/bilder/kn_${kk}_fellan${process.env.SUF||''}.png`,clip:{x:290,y:120,width:600,height:500}});
    await pg.q('closeReview()');await W(500)}
  console.log('Fehler:',JSON.stringify(pg.fehler()));await b.close()})().catch(e=>{console.log('FEHLER',e.message);process.exit(1)});
