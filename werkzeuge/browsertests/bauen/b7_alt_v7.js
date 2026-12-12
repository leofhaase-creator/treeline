// Alter Spielstand v7 (vor Bauen) im Testordner laden → v8, nichts geht verloren, Bauen leer, Spiel läuft (Rauchtest)
const {W,spiel,lodge}=require('./b.js');const {sim}=require('../update/u.js');
const VP=JSON.parse(process.env.VP||'{"touch":true}');
(async()=>{const {b,pg}=await spiel(VP);try{
 // v7-Stand bauen: Geld, Quad gekauft, Futtersack auf dem Quad, Mais in der Kirrung
 await pg.q(`(()=>{const s=saveCollect();s.v=7;delete s.bauen;s.geld=4321;s.ausruestung.vehicles=['quad'];s.kirrung={v:1,ware:[],carry:null,ql:[{art:'heu',menge:1,kauf:0,bis:9e9,fz:'quad'}],trog:[{art:'mais',menge:2,bis:9e9,ein:null}],salz:true,last:null,qs:'h'};s.t=Date.now()+5000;
   localStorage.setItem('treeline-gast',JSON.stringify(s));saveNow=function(){};saveSoon=function(){};return 1})()`);
 await pg.reload();await pg.until('document.getElementById("tlmFrei")||(typeof started!=="undefined"&&started)',400);await W(800);
 await pg.q('(()=>{const f=document.getElementById("tlmFrei");f&&f.click();setTimeout(()=>{const d=document.getElementById("tlmDo");d&&d.click()},300)})()');
 await pg.until('started&&SAVE.gateDone&&HS.ready&&GLBA.ready',400);await W(2500);
 await lodge(pg,[]);
 console.log('nach dem Laden:',await pg.q(`(()=>{shopLoad();return 'Stand v'+(SAVE.cur&&SAVE.cur.v)+' · Geld '+SH.money+' · Fahrzeuge '+SH.vehicles.join(',')+' · Quad-Ladung '+KIRRUNG.ql.map(i=>i.art+'@'+i.fz).join(',')+' · Kirrung '+KIRRUNG.trog.map(p=>p.art+' '+p.menge).join(',')+' Salz '+KIRRUNG.salz+' · Bauen: Pläne '+BAU.plaene.length+', Holz '+BAU.holz+', Objekte '+BAU.obj.length+' · Knopf Planen '+getComputedStyle(document.getElementById('bauBtn')).display})()`));
 await pg.q('saveNow("t")');await W(800);console.log('gespeichert:',await pg.q(`(()=>{const g=JSON.parse(localStorage.getItem('treeline-gast'));return 'v'+g.v+' · bauen '+JSON.stringify(g.bauen).slice(0,80)+' · stellen '+JSON.stringify(g.kirrung.stellen)})()`));
 // Rauchtest: 150 s Spielschleife vom gebauten Hochsitz
 await pg.q(`(()=>{BAU.apply({plaene:['turm'],obj:[${JSON.stringify(process.env.ORT||'')}==='wiese'?{id:'r1',typ:'turm',x:-140,z:20,yaw:2.034,holz:24}:{id:'r1',typ:'turm',x:ISLE.lodge.x+60,z:ISLE.lodge.z,yaw:0,holz:24}]})})()`);await pg.until('BAU.S.obj.size',120);
 if(process.env.ORT==='kanzel'){await pg.q('ISLE.cur=1;ISLE.arrive=null;isleSetup();hsSeat()');await W(2000)}else{await pg.q('BAU.aufbaumen(BAU.obj[0])');await pg.until('BAU.sitz',30)}console.log('vor sim:',await pg.q('BAU.sitz+" "+JSON.stringify(isleSeatZone())'));await sim(pg,150);
 console.log('Rauchtest: Wild '+await pg.q(`animals.filter(a=>a.state!=='down').length+' Stück, davon in der Zone vor dem Turm '+animals.filter(a=>{const z=isleSeatZone();return z&&Math.hypot(a.g.position.x-z.x,a.g.position.z-z.z)<z.rx*1.6}).length`));
}catch(e){console.log('FEHLER',e.message);await pg.shot('b7_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
