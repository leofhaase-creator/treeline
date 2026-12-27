// e) Revier im echten Spiel: Präparat in Freier Jagd → Tutorial bis Urkunde → Schuss, Aufbrechen, Präparieren, Verkauf → Fläche kaufen →
// Hochsitz bauen → Lodge, Präparat aus anderem Modus aufhängen → neu laden. Aufruf: node revier_ablauf.js
const H=require('./h.js'),{W}=H;
const ok=(c,t)=>{console.log((c?'OK     ':'FEHLT  ')+t);if(!c)process.exitCode=1};
(async()=>{const b=await H.start();const mail='e_'+Date.now()%1e6+'@test.de';await H.signup(mail);
  const A=await H.neu(b,{w:1180,h:820,touch:true}),pg=A.pg,q=e=>pg.q(e),bis=(e,t)=>pg.until(e,t||120).then(()=>true,()=>false);
  const schritt=async(n,f)=>{try{await f()}catch(e){ok(false,n+': '+e.message.split('\n')[0])}};
  try{
  await H.oeffne(pg);await H.bisWahl(pg,mail);await H.waehle(pg,'frei');
  await schritt('frei',async()=>{await q("(()=>{const a={kk:'keiler',state:'down',k:{name:'Keiler'},ageLabel:'alt',kg:95};SH.money=9000;shopSave();window.__p=PRAEPARATE.machen(a)})()");await H.sichern(pg);ok(await q('__p&&PRAEPARATE.meine().length===1'),'Freie Jagd: Keiler präpariert')});
  await H.wechsle(pg,'revier');
  await schritt('tutorial',async()=>{
    ok(await bis('STUT.on',60)&&await q('SH.money===3000&&!REVIER.besitz.has("feld")&&SH.vehicles.length===0'),'Revier: neu, 3.000 $, Pflicht-Tutorial läuft');
    const n=await q('STUT_STEPS.length');for(let i=0;i<n+5&&await q('STUT_STEPS[STUT.i].id!=="urkunde"');i++){await q('STUT_next()');await W(1200)}
    ok(await q('STUT_STEPS[STUT.i].id==="urkunde"'),'Tutorial: alle Schritte bis zur Urkunde lassen sich anzeigen ('+n+')');await W(1500);await pg.shot('e_urkunde');
    await q('STUT_fertig()');await H.sichern(pg);ok(await q('TLPROG.st().tut.fertig===1&&!STUT.on'),'Urkunde: Jagdschein bestanden')});
  await q(`window.__w=ms=>new Promise(r=>setTimeout(r,ms));window.__setz=(x,z,y)=>{PL.onFoot=true;PL.crouch=false;PL.x=x;PL.z=z;if(y!=null)yaw=y;cam.position.set(x,heightAt(x,z)+1.68,z);document.body.classList.add('walk');for(let k=0;k<4;k++)updatePirsch(.033);updateInteract()};TUT.on=false;paused=false`);
  await schritt('jagd',async()=>{
    await q(`(()=>{for(let i=animals.length;i--;){scene.remove(animals[i].g);animals.splice(i,1)}tdSet(600,true);let X=null,Z=null;for(let x=-320;x<0&&X==null;x+=4)for(let z=-380;z<-100&&X==null;z+=4)if([0,10,20,30,40,50,60,70,80,90].every(d=>[-30,0,30].every(e=>REVIER.eigen(x+e,z-d)))){X=x;Z=z}window.__ort=[X,Z];__setz(X,Z,0);const a=makeAnimal('rehbock');a.g.position.set(X,heightAt(X,Z-45),Z-45);a.g.rotation.y=Math.PI/2;if(!a.g.parent)scene.add(a.g);if(!animals.includes(a))animals.push(a);a.state='stand';a.pauseT=99;a.g.userData.animal=a;a.target=a.g.position.clone();a.target.x+=30;window.__a=a;window.__n0=reviews.length})()`);await W(1500);
    for(let i=0;i<4;i++){await q('(()=>{if(document.body.classList.contains("rev"))return;const n=shots.length;fire();if(shots.length>n)shots.pop()})()');await W(4000)}
    await q('cool=0;boltT=1;relT=-1;__a.state="stand";__a.pauseT=99;__a.aware=0');
    await q(`(()=>{const a=__a;a.state='stand';a.g.rotation.y=Math.PI/2;a.g.updateMatrixWorld(true);const f=bodyFrame(a),t=new THREE.Vector3(0,f.yB+.42*(f.yT-f.yB),f.zf-.36*(f.zf-f.zr));a.g.localToWorld(t);yaw=Math.atan2(-(t.x-cam.position.x),-(t.z-cam.position.z));pitch=Math.atan2(t.y-cam.position.y,Math.hypot(t.x-cam.position.x,t.z-cam.position.z));cam.lookAt(t);cam.updateMatrixWorld();cool=0;boltT=1;relT=-1;if(mag<1)mag=5;Object.assign(zeroInfo('r308'),{zh:0,zv:0,ch:0,cv:0});fire();if(!shots.length)throw new Error('kein Schuss '+REVIER.SPIEL.letzter+' '+JSON.stringify(__ort));resolveShot(shots.pop())})()`);
    ok(await bis('reviews.length>__n0||__a.wounded||__a.fall>0',60),'Schuss trifft');
    if(!await bis("__a.fall>=1||__a.state==='down'",90)){await q("hpDown(__a);knockDown(__a,'fold')");await bis('__a.fall>=1',60)}
    console.log('       Anschuss:',await q('JSON.stringify({n:ANSCHUSS.length,meins:ANSCHUSS.some(s=>s.a===__a),nsu:NSU.liste.length,state:__a.state,rev:reviews.length,zone:reviews.length&&reviews[reviews.length-1].zone})'));
    ok(await q('ANSCHUSS.length>0'),'Anschuss für die Nachsuche da');
    await q("(()=>{const p=__a.g.position;__setz(p.x+.4,p.z+2.4,0);pitch=-.6;updateInteract()})()");await W(1500);
    await q("harvestA=__a;harvest()");ok(await bis("$('wkHinw').style.display==='flex'",20),'Hinweis: erst aufbrechen');await q("$('wkAufB').click()");
    ok(await bis("__a.aufgebrochen&&!AUFBRUCH.laeuft",240),'aufgebrochen');ok(await bis("getComputedStyle(document.getElementById('revOv')).display!=='none'",40),'Auswertung offen');await W(2500);await pg.shot('e_auswertung');
    await q("(()=>{SH.money=Math.max(SH.money,5000);shopSave();const b=[...document.querySelectorAll('#htBox button,#prBox button')].find(b=>/räparieren/.test(b.textContent));b&&b.click()})()");await W(1000);ok(await q('PRAEPARATE.alle().some(T=>T.kk==="rehbock")'),'Rehbock im Revier präpariert');
    await q("(()=>{const b=[...document.querySelectorAll('#revAct button')].find(b=>/Aufnehmen/.test(b.textContent));b&&b.click()})()");await W(2000);
    ok(await q('!!WK.carry'),'Stück aufgenommen');
    await q("(()=>{if(document.body.classList.contains('rev'))closeReview();window.__g=SH.money;const D=REVIER.HANDEL,T=D.metzger.welt(1,6.5);__setz(T.x,T.z,Math.PI)})()");await W(1500);
    await q(`(()=>{const K=t=>{updateInteract();const r=document.getElementById('aktReihe');if(document.body.classList.contains('aktReihe')){const b=[...r.querySelectorAll('button')].find(b=>b.textContent.includes(t));if(b){b.click();return}}if(actTarget&&actTarget.label.includes(t))doAct()};K('Wild abgeben')})()`);await W(1500);
    await q("(()=>{const b=[...document.querySelectorAll('#rvFen button')].find(b=>b.textContent.includes('Wild abgeben'));b&&b.click()})()");await W(1500);
    ok(await q('!WK.carry&&SH.money>__g'),'beim Metzger verkauft: +'+await q('SH.money-__g')+' $');await q('REVIER.HAUS.zu()')});
  await schritt('flaeche',async()=>{await q("SH.money=60000;shopSave();window.__g=SH.money;REVIER.SPIEL.kaufen('feld')");await W(1500);await q("(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Kaufen'&&b.offsetParent);b&&b.click()})()");await W(1500);
    ok(await q('REVIER.besitz.has("feld")&&SH.money<__g'),'Fläche „feld“ gekauft für '+await q('__g-SH.money')+' $');await q('if(document.getElementById("mapOv")&&getComputedStyle(document.getElementById("mapOv")).display!=="none")toggleMap(false)')});
  await schritt('hochsitz',async()=>{
    const typ=await q("Object.keys(BAU.TYP).find(t=>/^(hs|turm)/.test(t))");await q(`BAU.plaene.push('${typ}');BAU.holz=60;BAU.laden('${typ}')`);await bis(`BAU.M['${typ}']&&BAU.M['${typ}'].ready`,120);
    ok(await q(`(()=>{let P=null;for(let x=-280;x<0&&!P;x+=5)for(let z=-360;z<0&&!P;z+=5)if(!BAU.gueltig('${typ}',x,z,0))P=[x,z];if(!P)return false;__setz(P[0],P[1]+8,0);BAU.planStart('${typ}');BAU.plan.dist=8;return true})()`),'Bauplatz gefunden');
    await bis('BAU.plan&&BAU.plan.G',60);await W(800);await q('window.__n=BAU.obj.length;BAU.planBauen()');await W(1500);ok(await q('BAU.obj.length===__n+1'),'Hochsitz angelegt ('+typ+')');
    await q("(()=>{const o=BAU.obj[BAU.obj.length-1];o.holz=BAU.TYP[o.typ].holz;o.fertig=true;window.__sitz=o.id;BAU.dirty=true})()");await q("saveNow('bau',true)")});
  await schritt('lodge',async()=>{
    await q("(()=>{for(const f of REVIER.FL)REVIER.besitz.add(f.id);const L=REVIER.LODGE;L.laden({v:1,p:4,m:L.soll(4),f:4,auf:L.S.auf});L.takt(.3);const p=L.e.G.localToWorld(new THREE.Vector3(3.4,2.38,-1));__setz(p.x,p.z,0);REVIER.HAUS.stand=2.38-1.68;REVIER.HAUS.ankunft=2.38-1.68})()");
    ok(await bis('REVIER.LODGE.PR',600),'Lodge fertig, Präparate geladen');
    const namen=await q("REVIER.LODGE.stuecke().map(s=>s.wo+': '+s.name)");ok(namen.some(n=>/Keiler/.test(n)&&/Freie/.test(n))&&namen.some(n=>n.startsWith('Revier')),'Stücke aus beiden Modi in der Lodge: '+namen.join(', '));
    await q('REVIER.LODGE.PR.allesVorschlagen()');await bis('REVIER.LODGE.PR.ruhe()',600);
    ok(await q("Object.values(REVIER.LODGE.PR.AUF).flatMap(a=>a.items.map(i=>i.id)).length>=2&&Object.keys(REVIER.LODGE.S.auf).length>=1"),'Präparate aufgehängt');await W(3000);await pg.shot('e_lodge');await H.sichern(pg)});
  await schritt('neu laden',async()=>{
    const vor=await q("JSON.stringify([SH.money,[...REVIER.besitz].sort(),BAU.obj.length,Object.keys(REVIER.LODGE.S.auf).sort(),TLPROG.st().tut.fertig,PRAEPARATE.meine().length])");
    await H.oeffne(pg);await H.bisWahl(pg,mail);await H.waehle(pg,'revier');const nach=await q("JSON.stringify([SH.money,[...REVIER.besitz].sort(),BAU.obj.length,Object.keys(REVIER.LODGE.S.auf).sort(),TLPROG.st().tut.fertig,PRAEPARATE.meine().length])");
    ok(vor===nach&&!await q('STUT.on'),'nach dem Neuladen alles da: '+nach+(vor===nach?'':' vorher '+vor))});
  }catch(e){ok(false,e.message.split('\n')[0])}
  const d=H.db(mail);if(d)console.log('       Server: '+d.bytes+' Bytes, v'+d.version);
  ok(!pg.fehler().length,'keine Konsolenfehler '+pg.fehler().slice(0,6).join(' | '));await b.close()})();
