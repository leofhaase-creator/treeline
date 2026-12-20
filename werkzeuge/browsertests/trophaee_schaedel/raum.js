// Trophäenraum (nur Testordner) und große Ansicht: Bilder in zwei Größen. Aufruf: node raum.js <vorsilbe> [breite] [höhe] [touch|pc]
// Vorher: bash ../wild_trophaeen/prep.sh && (cd /tmp/play && python3 -m http.server 8000 &)
const {W,start,spiel,speichern}=require('../wild_trophaeen/basis.js');
const name=process.argv[2]||'raum',w=+process.argv[3]||1180,h=+process.argv[4]||820,art=process.argv[5]||'touch';
const ok=(c,t)=>{console.log((c?'OK   ':'FEHLT ')+t);if(!c)process.exitCode=1};
(async()=>{const b=await start();const {ctx,pg}=await spiel(b,{w,h,touch:art==='touch'});
 await pg.until('HT.ready&&typeof RWS!=="undefined"&&RWS.ready&&RSC.ready&&DSS.ready&&typeof TRR!=="undefined"',300);
 await pg.q('TRR.beispiele()');await W(1500);await pg.q('TRR.open()');await pg.until('TRR.state.open',60);await W(6000);
 const n=await pg.q('(()=>{let n=0;TRR.state.root.traverse(o=>{if(o.isMesh&&o.userData.tbr==="schaedel")n++});return n})()');ok(n>=6,'Trophäenraum: '+n+' Schädel hängen flach auf ihren Schildern');
 await pg.shot(name+'_trophaeenraum');
 await pg.q('TRR.state.yaw=Math.PI*.12');await W(1500);await pg.shot(name+'_trophaeenraum2');
 await pg.q('TRR.close()');await W(800);
 const f=pg.fehler();console.log('Fehler:',f.slice(0,5).join(' | ')||'keine');if(f.length)process.exitCode=1;await b.close()})().catch(e=>{console.error('FEHLER',e.message);process.exit(1)});
