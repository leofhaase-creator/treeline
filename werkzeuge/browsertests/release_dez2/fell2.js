// Auswertung je Wildart: Knochen/Muskeln über den Körper hinaus messen (Fell an/halb/aus) und Bilder.
// Aufruf: node fell2.js <arten komma> [bilder 0/1] [mail]
const fs=require('fs');const {W,start,neuesSpiel,stueck,schuss}=require('./basis.js');
(async()=>{const b=await start();const {pg}=await neuesSpiel(b,{w:+process.env.W||1180,h:+process.env.H||820});
  if(process.env.TEIL)await pg.q('window.TEIL=1');await pg.evaluate(fs.readFileSync(__dirname+'/messen.js','utf8'));
  const bilder=process.argv[3]==='1';
  for(const kk of (process.argv[2]||'rehbock').split(',')){
    await pg.q("optWant='scope'");
    await stueck(pg,kk,60);await W(2500);await schuss(pg);await W(7000);
    const st=await pg.q('window._ta.state');if(st!=='down'){await pg.q('window._ta.wait=999');await schuss(pg);await W(7000)}
    await pg.q("optWant=null");await W(500);
    for(const mus of (process.env.NURKN?[false]:[false,true])){
      await pg.q(`(()=>{revMus=${mus};revFur='an';revOrg=true;revBone=true;openReview(reviews[reviews.length-1],[reviews[reviews.length-1]])})()`);await W(2500);
      console.log(kk,'musInInfo',await pg.q('JSON.stringify(RL()[revI].ana.musInInfo)'));console.log(kk,mus?'mit Muskeln':'Knochen/Organe',await pg.q('messeAuswertung('+(process.env.GR||'1.0')+')'));
      if(bilder){for(const f of ['an','halb']){await pg.q(`revFur='${f}';buildReview()`);await W(1500);await pg.shot(`fell_${kk}_${mus?'mus':'kn'}_${f}`)}}
      await pg.q('closeReview()');await W(500)}
  }
  console.log('Fehler:',JSON.stringify(pg.fehler()));await b.close()})().catch(e=>{console.log('FEHLER',e.message);process.exit(1)});
