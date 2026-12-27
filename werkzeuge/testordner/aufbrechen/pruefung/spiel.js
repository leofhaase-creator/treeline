// Aufbrechen im Spiel prüfen: node spiel.js <…/test/index.html[?revier=1]> <bilder-ordner> [breite höhe] [arten] [uhr in minuten] [bilder: 1 / 0 = nur Rechenzeit]
// Je Wildart: Stück liegt, Hinweis „Erst aufbrechen“, Ablauf mit Tippen auf „Schnell“, Abbrechen, Weiter in die Auswahl, Aufnehmen.
const path=require('path'),{W,neu,start}=require(path.resolve(__dirname,'../../../browsertests/release/h.js'));
(async()=>{const [,,url,ord,w='1180',h='820',arten='rehbock',uhr='660',mit='1']=process.argv,b=await start(),{pg}=await neu(b,{w:+w,h:+h,touch:true}),t0=Date.now(),log=(...x)=>console.log(((Date.now()-t0)/1000).toFixed(0)+'s',...x);let f=0;const soll=(ok,t)=>{if(!ok){f++;console.log('FEHLER',t)}};
const bild=async n=>{if(mit!=='1')return;await pg.q('__an();1');await W(1500);await pg.screenshot({path:ord+'/'+n+'.jpg',type:'jpeg',quality:85});await pg.q('__aus();1')};
await pg.goto(url);await pg.until("SAVE.gateDone||document.querySelector('#tlmFrei')",60);await pg.q("document.querySelector('#tlmFrei')&&document.querySelector('#tlmFrei').click()");
await pg.until("started&&SAVE.gateDone&&HS.ready&&GLBA.ready&&(typeof REVIER==='undefined'||REVIER.WELTB.erst)",150);log('gestartet');
await pg.q('window.__rr=renderer.render;window.__aus=()=>{renderer.render=()=>{}};window.__an=()=>{renderer.render=__rr};__aus();1');
await pg.q(`window.__setz=(x,z,y)=>{PL.onFoot=true;PL.crouch=false;PL.x=x;PL.z=z;yaw=y;cam.position.set(x,heightAt(x,z)+1.68,z);document.body.classList.add('walk');for(let k=0;k<4;k++)updatePirsch(.033);updateInteract()};setProne(false);if(!PL.onFoot){ISLE.cur=null;isleSetup()};if(typeof REVIER!=='undefined')REVIER.besitz.add('feld');TD.min=${uhr};1`);
for(const art of arten.split(',')){
  const da=await pg.q(`(()=>{let b=null;for(let i=0;i<900&&!b;i++){const w=i*2.4,r=(${art.length}%4)*9+12+i*.2,x=ISLE.lodge.x+Math.sin(w)*r,z=ISLE.lodge.z+Math.cos(w)*r;if(typeof REVIER!=='undefined'&&!REVIER.eigen(x,z))continue;let ok=1;for(let k=-3;k<=3;k++)for(let j=-3;j<=3;j++)if(vehTree(x+j,z+k,.5)||vehBlocked(x+j,z+k)||heightAt(x+j,z+k)<1.5)ok=0;if(ok)b=[x,z]}if(!b)return 'kein Platz';
   const a=makeAnimal('${art}');if(!a.g.parent)scene.add(a.g);if(!animals.includes(a))animals.push(a);a.g.position.set(b[0],heightAt(b[0],b[1]),b[1]);a.g.rotation.y=1.2;a.g.userData.animal=a;window.__a=a;window.__v=[];__setz(b[0]+.3,b[1]+2.4,0);pitch=-.6;knockDown(a);return 'ok'})()`);if(da!=='ok'){soll(0,art+' '+da);continue}
  await pg.until("__a.fall>=1&&__a.haltung.art==='liegen'&&AUFBRUCH._.FERTIG.has(__a.kk)&&AUFBRUCH._.HAND.da",40).catch(()=>soll(0,art+' liegt nicht / nicht vorgebaut'));await W(1500);
  // Abbrechen über den echten Knopf
  await pg.q("harvestA=__a;harvest()");soll(await pg.q("$('wkHinw').style.display==='flex'"),'Hinweis fehlt');await bild(art+'_0');
  await pg.q("window.__vor=[yaw,pitch,cam.position.toArray(),PL.x,PL.z];$('wkAufB').click()");soll(await pg.q("AUFBRUCH.laeuft&&!__a.aufgebrochen"),'startet nicht');
  await pg.until("!AUFBRUCH.laeuft||AUFBRUCH._.lauf().R&&AUFBRUCH._.lauf().i>=1",30).catch(()=>soll(0,'kommt nicht voran'));
  await pg.mouse.move(300,300);await pg.touchscreen.tap(+w*.7,+h*.4);const k=await pg.q("(()=>{const r=document.querySelector('#aufbruchUi [data-k=ab]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.height]})()");soll(k[2]>=44,'Knopf zu klein');await pg.touchscreen.tap(k[0],k[1]);await W(700);
  soll(await pg.q("!AUFBRUCH.laeuft&&!__a.aufgebrochen&&!WK.aufbrLauf&&!document.body.classList.contains('aufbruchAn')&&Math.abs(yaw-__vor[0])+Math.abs(pitch-__vor[1])+Math.abs(PL.x-__vor[3])+Math.abs(PL.z-__vor[4])<1e-6"),art+' Abbrechen');
  // ganzer Ablauf: Bild für Bild an festen Stellen anhalten
  await pg.q("harvest();$('wkAufB').click()");await pg.until("AUFBRUCH._.lauf()&&AUFBRUCH._.lauf().R",30);
  if(mit==='1')for(const [i,u] of [[0,.12],[0,.25],[1,.55],[2,.5],[2,.95],[5,.6],[6,.62],[6,.8],[6,.9]]){await pg.q(`(()=>{const L=AUFBRUCH._.lauf();L.i=${i};L.u=${u};L.tempo=0})()`);await W(300);await bild(art+'_'+i+'_'+Math.round(u*100))}
  if(mit==='1')await pg.q("AUFBRUCH._.lauf().tempo=2;AUFBRUCH.schnell()");
  else await pg.q("window.__ms=[];window.__sp=0;{const o=updateBdc;updateBdc=function(){const t=performance.now(),r=o.apply(this,arguments);if(AUFBRUCH.laeuft){__ms.push(performance.now()-t);__sp+=1}return r}}");   // läuft von allein durch
  await pg.until("!AUFBRUCH.laeuft",60).catch(()=>soll(0,'wird nicht fertig'));await W(700);
  if(mit!=='1'){const m=await pg.q("(()=>{const m=__ms.sort((a,b)=>a-b);return [m.length,m[Math.floor(m.length*.5)],m[Math.floor(m.length*.99)],m[m.length-1]].map(x=>+x.toFixed(1))})()");log(art,'Rechenzeit Bilder/Mitte/p99/max ms',JSON.stringify(m));soll(m[3]<16,'über 16 ms')}
  const e=await pg.q("JSON.stringify([__a.aufgebrochen,WK.aufbrLauf,WK.aufbr.length,WK.aufbr.every(G=>G.parent===isleG),$('wkWahl')&&$('wkWahl').style.display,!!__a.aufbruchHaufen])");log(art,e);soll(e.startsWith('[true,false,')&&e.endsWith('true,"flex",true]'),art+' Ende');await bild(art+'_7');
  const t=await pg.q("(()=>{const G=__a.aufbruchHaufen,g=G.userData.grund.visible;$('wkWahl').style.display='none';const it=wkTake(__a);window.__G=G;return [it.aufg,g]})()");soll(t[0]===true&&t[1]===true,'aufg fehlt');await W(900);soll(await pg.q("__G.visible&&!__G.userData.grund.visible"),'Haufen/Grund nach dem Aufnehmen');await bild(art+'_8');}
soll(await pg.q("WK.aufbr.length<=4"),'zu viele Haufen');
const z=pg.fehler();if(z.length){f++;console.log(z.join('\n').slice(0,1500))}log(f?f+' Fehler':'alles in Ordnung');await b.close();process.exit(f?1:0)})().catch(e=>{console.log('ABBRUCH',e.message);process.exit(2)});
