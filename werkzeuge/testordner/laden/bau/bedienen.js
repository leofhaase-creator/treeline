// Bedienprüfung: kaufen mit zwei Tipps in jedem Design, Ausrüsten, Tasten. Aufruf wie pruefen.js
const {chromium}=require('playwright');const URL_=process.argv[2],O=process.argv[3];
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1180,height:820},hasTouch:true})).newPage(),F=[];
p.on('pageerror',e=>F.push(e.message));p.on('console',m=>{if(m.type()==='error')F.push(m.text())});
await p.goto(URL_);await p.evaluate(()=>localStorage.setItem('ansitz-shop1','ECHT'));
const zeig=(d,l,g)=>p.evaluate(([d,l,g])=>TESTSEITE.zeig(d,l,g||'viel'),[d,l,g]),st=()=>p.evaluate(()=>TESTSEITE.stand()),tipp=async s=>{await p.locator(s).first().click({timeout:4000})};
const ok=(t,w)=>{console.log((w?'ok   ':'FEHLT ')+t);if(!w)F.push(t)};
const W={theke:['[data-ware=r222]','.platte .kaufknopf'],katalog:['[data-ware=r222]','.seite .kaufknopf'],kacheln:['[data-ware=r222] .haupt','.zahlen'],werkbank:['[data-ware=r222]','.werteS .kaufknopf']};
const DETAIL={theke:['[data-ware=r222]','.platte'],katalog:['[data-ware=r222]','.abb'],kacheln:['[data-ware=r222] .kinfo','.blende'],werkbank:null};
for(const [vw,vh] of [[1180,820],[844,390]]){await p.setViewportSize({width:vw,height:vh});console.log('— '+vw+'×'+vh);
for(const d in W){await zeig(d,'waffen');await tipp(W[d][0]);await p.waitForTimeout(300);await tipp(W[d][1]);await p.waitForTimeout(350);let s=await st();ok(d+': Waffe mit 2 Tipps gekauft, Geld −950',s.hat.r222&&s.geld===149050&&await p.locator('.ld-ok').count()===1);
 if(O)await p.screenshot({path:O+'/ok_'+d+'.jpg',type:'jpeg',quality:75});
 await zeig(d,'metzger');const m=d==='kacheln'?['[data-ware=alle_wild] .haupt','.zahlen']:d==='werkbank'?['[data-ware=alle_wild]','.werteS .kaufknopf']:d==='theke'?['[data-ware=alle_wild]','.platte .kaufknopf']:['[data-ware=alle_wild]','.seite .kaufknopf'];
 await tipp(m[0]);await p.waitForTimeout(300);await tipp(m[1]);s=await st();ok(d+': alles Wild mit 2 Tipps abgegeben',Object.keys(s.weg).length===6&&s.geld>150000);
 await zeig(d,'hof');await tipp(m[0].replace('alle_wild','alles'));await p.waitForTimeout(300);await tipp(m[1]);s=await st();ok(d+': Alles Fehlende gekauft',s.hof.steine===6&&s.hof.holz===9&&s.geld<150000);
 await zeig(d,'land');await tipp(m[0].replace('alle_wild','flaeche_feld'));await p.waitForTimeout(300);await tipp(m[1]);s=await st();ok(d+': Fläche gekauft',s.hat.flaeche_feld&&s.geld===125000);
 await zeig(d,'waffen');if(DETAIL[d]){await tipp(DETAIL[d][0]);await p.waitForTimeout(350);const offen=await p.locator(DETAIL[d][1]).count();await p.keyboard.press('Escape');await p.waitForTimeout(150);ok(d+': Esc schließt nur die Einzelansicht',offen===1&&await p.locator(DETAIL[d][1]).count()===0&&await p.locator('.zu-hinweis').count()===0)}
 await p.keyboard.press('Escape');await p.waitForTimeout(150);ok(d+': Esc schließt den Laden',await p.locator('.zu-hinweis').count()===1);
 // Ausrüsten: Glas wechseln, Zweitwaffe
 await zeig(d,'waffen');await p.locator('button',{hasText:'Ausrüsten'}).first().click();await p.locator('.rslot .ropt',{hasText:'Ohne Glas'}).click();s=await st();ok(d+': Ausrüsten wirkt',s.fit.r308.glass===null);}}
await p.setViewportSize({width:1180,height:820});
await zeig('kacheln','hof');await p.locator('nav button',{hasText:/Baumaterial/}).click();for(let i=0;i<8;i++)await p.locator('[data-ware=steine_10] .haupt').click({force:true});await tipp('.zahlen');ok('Kacheln: Hof nimmt nicht mehr als 60 Pakete',(await st()).hof.steine===60);
// Tasten: Katalog blättern, Werkbank Liste
await zeig('katalog','waffen');await tipp('[data-ware=r222]');await p.keyboard.press('ArrowRight');ok('Katalog: Pfeil blättert',(await p.locator('.nr').textContent()).includes('Seite 2'));await p.keyboard.press('Escape');ok('Katalog: Esc zum Inhalt',await p.locator('.inhalt').count()===1);
await zeig('werkbank','waffen');const a=await p.locator('.z.an').textContent();await p.keyboard.press('ArrowDown');ok('Werkbank: Pfeil wählt',a!==await p.locator('.z.an').textContent());
await p.locator('.ld-zu').click();ok('Schließen und wieder öffnen',await p.locator('.zu-hinweis').count()===1);await p.locator('.zu-hinweis button').first().click();
await p.locator('#leiste button',{hasText:'Jetzt im Spiel'}).click();await p.waitForTimeout(500);ok('Jetzt im Spiel zeigt Bild',await p.evaluate(()=>document.querySelector('#alt img').naturalWidth>0));if(O)await p.screenshot({path:O+'/alt.jpg',type:'jpeg',quality:75});await p.keyboard.press('Escape');
await p.setViewportSize({width:844,height:390});await zeig('theke','waffen');await tipp('.testknopf');ok('Handy: Test-Menü öffnet',await p.locator('#menue').count()===1);if(O)await p.screenshot({path:O+'/menue.jpg',type:'jpeg',quality:75});
ok('echte Spielstände unberührt',await p.evaluate(()=>localStorage.getItem('ansitz-shop1')==='ECHT'&&localStorage.length===1));
console.log(F.length,'Fehler',F.slice(0,8));await b.close()})();
