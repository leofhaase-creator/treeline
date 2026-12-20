// Alte Trophäen-Einträge (ohne alt/kk-Zusatz) + neue gemischt: Wand, Betrachter, Speichern und Neuladen
const {W,start,spiel,draussen,helfer,speichern}=require('./basis2.js');
(async()=>{const b=await start();const {pg}=await spiel(b,{w:1180,h:820});
 await draussen(pg);await pg.until('typeof RWS!=="undefined"&&RWS.ready&&RSC.ready&&HT.ready',300);
 await pg.q(`(()=>{const L=HT.list();L.length=0;const t=Date.now();
  L.push({id:'a1',kk:'hirsch',st:0,seed:11,kg:.3,n:'Spießer',e:[1,1],p:null,m:'none',alter:'jung',gew:80,tag:1,t:t-3});
  L.push({id:'a2',kk:'hirsch',st:6,seed:22,kg:.8,n:'Sechzehnender',e:[8,8],p:230,m:'gold',alter:'alt',gew:180,tag:2,t:t-2});
  L.push({id:'a3',kk:'hirsch',st:3,seed:33,kg:.5,alt:1,n:'Alter Hirsch · Zehner',e:[5,5],p:180,m:'bronze',alter:'alt',gew:150,tag:3,t:t-1});
  L.push({id:'a4',kk:'rehbock',st:3,seed:3240188032,jahre:6,staerke:.8,n:'Achter',e:[8,0],en:8,p:120,m:'silber',alter:'alt',gew:22,tag:4,t});
  shopSave();return 1})()`);
 await pg.until('LODGE.int',300);await pg.q('lodgeEnter(true)');await pg.until('LODGE.in',30);await W(3000);
 const img=await pg.q(`(()=>{const I=LODGE.int,c=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.05,50);const p=new THREE.Vector3(2.3,1.9,-.4),t=new THREE.Vector3(2.3,1.85,-3);I.updateMatrixWorld(true);I.localToWorld(p);I.localToWorld(t);c.position.copy(p);c.lookAt(t);renderer.render(scene,c);return renderer.domElement.toDataURL('image/jpeg',.8)})()`);speichern(img,'t5_wand');
 await pg.q('HT.open()');await W(3000);
 for(let i=0;i<4;i++){await pg.q(`document.querySelectorAll('#htL button.it')[${i}].click()`);await W(800)}
 console.log('Liste:',await pg.q('document.querySelectorAll("#htL button.it").length'),await pg.q('document.getElementById("htR").innerText.slice(0,160)'));
 await pg.q('saveNow("test",true)');try{await pg.until('!SAVE.pending&&SAVE.status==="ok"',60)}catch(e){}
 await pg.reload();await pg.until('started&&SAVE.gateDone&&HT.ready',400);await W(4000);
 console.log('Nach Neuladen:',await pg.q('JSON.stringify(HT.list().map(t=>t.id+":"+t.n))'));
 console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})().catch(e=>{console.error('FEHLER',e.message);process.exit(1)});
