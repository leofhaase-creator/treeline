// Lodge-Alltag: Schlafen (1 Monat 100 $ mit Aufwachzeit, 1 Jahr 1000 $). Prüft Fenster, Kosten, Monatswechsel, Wildbestand, Verderben, Geld knapp.
// Vorher: bash werkzeuge/browsertests/wild_trophaeen/prep.sh && (cd /tmp/play && python3 -m http.server 8000 &)
// Aufruf: BILDER=berichte/bilder_lodge_alltag/ VP='{"w":844,"h":390}' TAG=_844 node werkzeuge/browsertests/lodge_alltag/schlafen.js
const {W,spiel,lodge}=require('../fahrzeuge/f.js');const {sim}=require('../update/u.js');
const fs=require('fs');process.env.BILDER=process.env.BILDER||'berichte/bilder_lodge_alltag/';fs.mkdirSync(process.env.BILDER,{recursive:true});
let bad=0;const c=(n,f)=>{if(!f)bad++;console.log((f?'OK    ':'FEHLER ')+n)};
(async()=>{const {b,pg}=await spiel(JSON.parse(process.env.VP||'{}'));const T=process.env.TAG||'';
 try{await lodge(pg,['quad']);
 await pg.q('shopLoad();SH.money=5000;shopSave();renderHud()');
 // Zähler: wie oft läuft der Wildbestand-Monatswechsel?
 await pg.q('window.__wb=0;{const _m=WB.monat;WB.monat=function(){window.__wb++;return _m.apply(this,arguments)}}');
 const s0=await pg.q('({mon:JL.monat,jahr:JL.jahr,tag:SAVE.tag,geld:(shopLoad(),SH.money),n:WB.S.l.length})');console.log('Start',JSON.stringify(s0));
 await pg.q('openSleep()');await W(900);await pg.shot('schlafen_fenster'+T);
 const d=await pg.q(`({vis:getComputedStyle(document.getElementById('sleepOv')).display,regler:!!document.getElementById('slRange'),
   btn:[...document.querySelectorAll('#slQuick button')].map(b=>b.textContent),jahr:document.getElementById('slJahr').textContent,
   t1:document.getElementById('slMonatT').textContent,t2:document.getElementById('slJahrT').textContent,warn:document.getElementById('slWarn').style.display})`);
 console.log(JSON.stringify(d));
 c('Fenster offen (display flex), kein Regler',d.vis==='flex'&&!d.regler);
 c('Titel 100 $ und 1000 $',/1 Monat schlafen · 100 \$/.test(d.t1)&&/1 Jahr schlafen · 1000 \$/.test(d.t2));
 c('vier Aufwachzeiten mit Uhrzeit',d.btn.length===4&&d.btn.every(t=>/\d\d:\d\d Uhr/.test(t)));
 c('keine Warnung ohne Wild',d.warn==='none');
 // Aufwachzeiten stimmen mit der Tageszeit im Zielmonat (alle 12 Monate)
 const ph=await pg.q(`(()=>{const out=[];const keep=JL.S.monat;for(let mo=1;mo<=12;mo++){const Z=sleepZeiten(mo);JL.S.monat=mo;out.push([mo,tdPhaseOf(Z.morgen),tdPhaseOf(Z.tag),tdPhaseOf(Z.abend),tdPhaseOf(Z.nacht),Z.nacht<1440])}JL.S.monat=keep;return out})()`);
 c('Morgen/Mittag/Abend/Nacht liegen in jedem Monat in der richtigen Tageszeit',ph.every(r=>r[1]==='morgen'&&r[2]==='tag'&&r[3]==='abend'&&r[4]==='nacht'&&r[5]));
 // 1 Monat, Aufwachen am Mittag
 await pg.q("document.querySelector('#slQuick button[data-p=tag]').click()");await W(3500);
 const s1=await pg.q('({mon:JL.monat,jahr:JL.jahr,tag:SAVE.tag,geld:SH.money,min:TD.min,ph:TD.phase,wb:window.__wb,paused,n:WB.S.l.length,fade:document.getElementById("fade").className,sl:getComputedStyle(document.getElementById("sleepOv")).display})');
 console.log('Nach 1 Monat',JSON.stringify(s1));
 c('1 Monat: Monat +1',s1.mon===(s0.mon%12)+1&&s1.jahr===s0.jahr+(s0.mon===12?1:0));
 c('1 Monat: genau ein Wildbestand-Monatswechsel',s1.wb===1);
 c('1 Monat: Tageszähler +1',s1.tag===s0.tag+1);
 c('1 Monat: 100 $ abgebucht',s1.geld===5000-100);
 c('1 Monat: Uhr = Mittag im Zielmonat, Tageszeit „tag“',s1.ph==='tag'&&Math.abs(s1.min-(await pg.q(`sleepZeiten(JL.monat).tag`)))<2);
 c('1 Monat: Spiel läuft weiter, Fenster zu',!s1.paused&&s1.sl==='none');
 await pg.shot('schlafen_nach_monat'+T);
 // Wild: nach dem Aufwachen ist alles Lebende neu; in der Spielschleife kommen neue Gruppen aus dem fortgeschriebenen Wildbestand
 const w0=await pg.q("animals.filter(a=>a.state!=='down').length");await sim(pg,60);
 const w1=await pg.q("(()=>{const L=animals.filter(a=>a.state!=='down'&&!a.removed);return {n:L.length,imBestand:L.filter(a=>a.wbI&&WB.S.byId.has(a.wbI.id)).length,ohne:L.filter(a=>!a.wbI).length}})()");console.log('Wild direkt nach dem Aufwachen',w0,'nach 60 s Spielzeit',JSON.stringify(w1));
 c('Wild wird neu verteilt: neue Gruppen kommen aus dem Wildbestand (Tiere mit Bestands-Nummer, die es noch gibt)',w1.n>0&&w1.imBestand+w1.ohne===w1.n);
 // 1 Jahr
 await pg.q('openSleep()');await W(600);await pg.q("document.getElementById('slJahr').click()");await W(4500);
 const s2=await pg.q('({mon:JL.monat,jahr:JL.jahr,tag:SAVE.tag,geld:SH.money,min:TD.min,ph:TD.phase,wb:window.__wb,paused})');console.log('Nach 1 Jahr',JSON.stringify(s2));
 c('1 Jahr: gleicher Monat, Jahr +1',s2.mon===s1.mon&&s2.jahr===s1.jahr+1);
 c('1 Jahr: zwölf Wildbestand-Monatswechsel mehr',s2.wb-s1.wb===12);
 c('1 Jahr: Tageszähler +12',s2.tag===s1.tag+12);
 c('1 Jahr: 1000 $ abgebucht',s2.geld===s1.geld-1000);
 c('1 Jahr: Aufwachen am Morgen',s2.ph==='morgen');
 await pg.shot('schlafen_nach_jahr'+T);
 // Geld knapp
 await pg.q('shopLoad();SH.money=300;shopSave();openSleep()');await W(700);
 const k=await pg.q(`({jahrOff:document.getElementById('slJahr').classList.contains('off'),monatOff:document.querySelector('#slQuick button').classList.contains('off'),kurz:document.getElementById('slKurz').textContent})`);
 console.log(JSON.stringify(k));c('300 $: Jahr grau, Monat nicht grau',k.jahrOff&&!k.monatOff);
 await pg.shot('schlafen_geld_knapp'+T);
 const m0=await pg.q('({mon:JL.monat,jahr:JL.jahr,g:SH.money})');
 await pg.q("document.getElementById('slJahr').click()");await W(500);
 const msgT=await pg.q("document.getElementById('msg')?document.getElementById('msg').textContent:''");console.log('Meldung:',msgT);
 const m1=await pg.q('({mon:JL.monat,jahr:JL.jahr,g:SH.money})');
 c('300 $: 1 Jahr geht nicht (nichts passiert, Meldung)',m1.mon===m0.mon&&m1.jahr===m0.jahr&&m1.g===300&&/Zu wenig Geld/.test(msgT));
 await pg.q('shopLoad();SH.money=50;shopSave();sleepRender()');await W(300);
 const k2=await pg.q(`[...document.querySelectorAll('#slQuick button')].every(b=>b.classList.contains('off'))`);
 await pg.q("document.querySelector('#slQuick button[data-p=tag]').click()");await W(400);
 const m2=await pg.q('({mon:JL.monat,g:SH.money})');c('50 $: alle Monats-Knöpfe grau, kein Schlafen',k2&&m2.mon===m1.mon&&m2.g===50);
 await pg.shot('schlafen_geld_50'+T);
 }catch(e){console.log('FEHLER',e.stack||e.message);bad++;await pg.shot('schlafen_fehler'+T)}
 console.log('Konsole:',pg.fehler().slice(0,8).join(' | ')||'keine Fehler');if(pg.fehler().length)bad++;
 console.log(bad?bad+' FEHLER':'alle OK');await b.close();process.exit(bad?1:0)})();
