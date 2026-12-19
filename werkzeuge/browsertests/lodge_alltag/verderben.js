// Lodge-Alltag: Schlafen und Wildbret. Verdirbt: getragen, auf dem Fahrzeug, im Revier abgelegt, nicht aufgenommen. Bleibt: Haken (gekühlt), Kühlhaus (Lager), Trophäen.
// Aufruf: BILDER=berichte/bilder_lodge_alltag/ VP='{"w":844,"h":390}' TAG=_844 node werkzeuge/browsertests/lodge_alltag/verderben.js
const {W,spiel,draussen}=require('../update/u.js');
const fs=require('fs');process.env.BILDER=process.env.BILDER||'berichte/bilder_lodge_alltag/';fs.mkdirSync(process.env.BILDER,{recursive:true});
let bad=0;const c=(n,f)=>{if(!f)bad++;console.log((f?'OK    ':'FEHLER ')+n)};
(async()=>{const {b,pg}=await spiel(JSON.parse(process.env.VP||'{}'));const T=process.env.TAG||'';
 try{await draussen(pg);
 await pg.until('typeof WK!=="undefined"&&!!WK.ext&&GLBA.ready',200);
 await pg.q('shopLoad();SH.money=5000;SH.trophaeen=[{id:"t1",kk:"rehbock",n:"Rehbock Test",p:120,t:1}];shopSave();renderHud()');
 const neuTier=(kk,dx)=>`(()=>{let a=makeAnimal('${kk}');a.g.userData.animal=a;scene.add(a.g);animals.push(a);a.g.position.set(PL.x+${dx},heightAt(PL.x+${dx},PL.z+3),PL.z+3);return a})()`;
 await pg.q(`(()=>{for(const x of animals){scene.remove(x.g)}animals.length=0;WK.hooks=[null,null,null,null];WK.items=[];WK.ql=[];WK.carry=null;WK.lager=[];
   // 1) getragen
   const a1=${neuTier('rehbock',3)};const i1=wkMakeItem(a1);scene.remove(a1.g);animals.pop();i1.ort='trag';WK.carry=i1;WK.items.push(i1);
   // 2) auf dem Fahrzeug
   const a2=${neuTier('ricke',4)};const i2=wkMakeItem(a2);scene.remove(a2.g);animals.pop();WK.items.push(i2);wkToQuad(i2);
   // 3) im Revier abgelegt
   const a3=${neuTier('rehbock',5)};const i3=wkMakeItem(a3);scene.remove(a3.g);animals.pop();i3.ort='feld';i3.x=PL.x+5;i3.z=PL.z+4;WK.items.push(i3);wkSpawnField(i3);
   // 4) erlegt, nicht aufgenommen
   const a4=${neuTier('hirsch',7)};knockDown(a4,'fold');a4.fall=1;a4.state='down';a4.rep={p:5,usd:100,pend:true,how:'Test'};window._t4=a4;
   // 5) gekühlt am Haken (bleibt) 6) Teilstück im Kühlhaus (bleibt)
   const a5=${neuTier('keiler',9)};const i5=wkMakeItem(a5);scene.remove(a5.g);animals.pop();WK.items.push(i5);wkToHook(i5,0,true);window._i5=i5;
   WK.lager.push({id:'l1',k:'keule',n:'Keule',von:'Rehbock',kg:3,wert:50});
   // ein lebendes Stück (verschwindet beim Aufwachen, neue Gruppen kommen)
   const a6=${neuTier('ricke',12)};a6.state='graze';
   wkHud();return 1})()`);
 const v=await pg.q(`JSON.stringify({liste:WK.verdirbt(false).map(x=>x.name+'/'+x.wo),items:WK.items.length,haken:WK.hooks.filter(Boolean).length,lager:WK.lager.length,troph:SH.trophaeen.length,tot:animals.filter(a=>a.state==='down').length})`);console.log('Vorher',v);
 const V=JSON.parse(v);
 c('Warnliste: 4 Stücke (getragen, Fahrzeug, abgelegt, nicht aufgenommen) – Haken und Lager nicht dabei',V.liste.length===4&&!V.liste.some(x=>/Keiler/.test(x)));
 await pg.q('paused=false;openSleep()');await W(900);
 const w=await pg.q(`({vis:getComputedStyle(document.getElementById('slWarn')).display,txt:document.getElementById('slWarn').textContent})`);console.log(JSON.stringify(w));
 c('Warnung im Schlaf-Fenster sichtbar (4 Stücke verderben)',w.vis==='block'&&/4 Stücke verderben/.test(w.txt));
 await pg.shot('7_warnung'+T);
 const m0=await pg.q('JL.monat');
 // erster Druck: nur nachfragen
 await pg.q("document.querySelector('#slQuick button[data-p=tag]').click()");await W(700);
 const a1=await pg.q(`({mon:JL.monat,ask:document.getElementById('slWarn').classList.contains('ask'),txt:document.getElementById('slWarn').textContent,fenster:getComputedStyle(document.getElementById('sleepOv')).display})`);
 c('Erster Druck schläft noch nicht, fragt nach (rote Warnung)',a1.mon===m0&&a1.ask&&/Wirklich schlafen/.test(a1.txt)&&a1.fenster==='flex');
 await pg.shot('8_nachfrage'+T);
 await pg.q("document.querySelector('#slQuick button[data-p=tag]').click()");await W(4500);
 const n=await pg.q(`JSON.stringify({mon:JL.monat,carry:!!WK.carry,ql:WK.ql.length,items:WK.items.map(i=>i.name+'/'+i.ort),haken:WK.hooks.filter(Boolean).length,lager:WK.lager.length,troph:SH.trophaeen.length,tot:animals.filter(a=>a.state==='down').length,
   feld:animals.filter(a=>a.wkDropped).length,lebend:animals.filter(a=>a.state!=='down').length,a4:window._t4.removed,fresh5:Math.round(wkFresh(window._i5)*100),msg:document.getElementById('msg').textContent,money:SH.money,hb:getComputedStyle(document.getElementById('harvest')).display})`);
 console.log('Nachher',n);const N=JSON.parse(n);
 c('Monat +1 nach dem zweiten Druck',N.mon===(m0%12)+1);
 c('Verdorben: Tragen, Fahrzeug, Revier-Ablage und nicht aufgenommenes Stück sind weg',!N.carry&&N.ql===0&&N.feld===0&&N.a4&&N.tot===0);
 c('Geblieben: Haken-Stück, Lager-Teilstück, Trophäe',N.haken===1&&N.lager===1&&N.troph===1&&N.items.length===1&&/Keiler\/haken/.test(N.items[0]));
 c('Haken-Stück ist nicht gealtert (gekühlt: Frische gleich wie vorher)',N.fresh5>=95);
 c('Meldung nennt das Verdorbene',/verdorben/.test(N.msg)&&/4 Stücke/.test(N.msg));
 c('Bergen-Knopf weg',N.hb==='none');
 await pg.shot('9_aufgewacht'+T);
 // ohne Verderbliches: sofort schlafen, keine Nachfrage
 await pg.q('paused=false;openSleep()');await W(600);const w2=await pg.q("getComputedStyle(document.getElementById('slWarn')).display");c('Nichts verdirbt → keine Warnung',w2==='none');
 await pg.q("document.getElementById('sleepNo').click()");await W(300);c('„Doch nicht“ schließt das Fenster, Spiel läuft',await pg.q("getComputedStyle(document.getElementById('sleepOv')).display==='none'&&!paused"));
 }catch(e){console.log('FEHLER',e.stack||e.message);bad++;await pg.shot('verderben_fehler'+T)}
 console.log('Konsole:',pg.fehler().slice(0,8).join(' | ')||'keine Fehler');if(pg.fehler().length)bad++;
 console.log(bad?bad+' FEHLER':'alle OK');await b.close();process.exit(bad?1:0)})();
