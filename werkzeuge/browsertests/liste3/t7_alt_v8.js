// Alter Spielstand v8 (Bauen, vor Liste 3) im Testordner laden → v9: Bauen bleibt, alle Knöpfe wie bisher sichtbar (kein Start-Layout), neue Kanzeln, Spiel läuft
const {W,spiel,lodge,sichtbar}=require('./l.js');const {sim}=require('../update/u.js');
const VP=JSON.parse(process.env.VP||'{"touch":true}');
(async()=>{const {b,pg}=await spiel(VP);try{
 await pg.q(`(()=>{const s=saveCollect();s.v=8;s.geld=4321;s.ausruestung.vehicles=['quad','truck'];s.ausruestung.extras=['lampe'];
   s.bauen={v:1,plaene:['hs_spitzdach','salzlecke'],holz:17,lad:{truck:5},stapel:[{id:'h1',x:60,z:10,n:4,ry:0}],obj:[{id:'b1',typ:'salzlecke',x:62,z:-20,yaw:0,holz:2,fertig:true},{id:'b2',typ:'hs_spitzdach',x:48,z:0,yaw:0,holz:9,fertig:false}],next:5};
   s.kirrung=Object.assign({v:1,ware:[],carry:null,ql:[],trog:[],salz:false,last:null,qs:'h'},{stellen:[{id:'b1',trog:[],salz:true,salzBis:9e9,last:null}]});
   s.einstellungen=Object.assign({},s.einstellungen);delete s.einstellungen.knAus;delete s.einstellungen.knHatte;delete s.einstellungen.knTipp;s.einstellungen.lay={};s.t=Date.now()+5000;
   localStorage.setItem('treeline-gast',JSON.stringify(s));saveNow=function(){};saveSoon=function(){};return 1})()`);
 await pg.reload();await pg.until('document.getElementById("tlmFrei")||(typeof started!=="undefined"&&started)',400);await W(800);
 await pg.q('(()=>{const f=document.getElementById("tlmFrei");f&&f.click();setTimeout(()=>{const d=document.getElementById("tlmDo");d&&d.click()},300)})()');
 await pg.until('started&&SAVE.gateDone&&HS.ready&&GLBA.ready',400);await W(2500);
 await lodge(pg,[]);await pg.q(`document.body.classList.remove('pc')`);await W(2500);
 console.log('nach dem Laden:',await pg.q(`(()=>{shopLoad();return 'Stand v'+(SAVE.cur&&SAVE.cur.v)+' · Geld '+SH.money+' · Bauen: Pläne '+BAU.plaene.join(',')+', Holz '+BAU.holz+', Truck '+BAU.ladung('truck')+', Objekte '+BAU.obj.map(o=>o.typ+' '+o.holz+(o.fertig?' fertig':'')).join(' / ')+' · Salzlecke Stein '+(KIRRUNG.stellen.find(s=>s.id==='b1')||{}).salz+' · knAus '+JSON.stringify(cfg.knAus)})()`));
 const o={};for(const id of ['call','prone','stick','schBtn','lampBtn','bauBtn'])o[id]=await pg.q(sichtbar(id));console.log('Knöpfe (alter Spieler):',JSON.stringify(o));
 console.log('Frage erschienen:',await pg.q(`(document.getElementById('knFrage')||{style:{}}).style.display||'nein'`),'· knHatte',await pg.q('JSON.stringify(cfg.knHatte)'));
 console.log('Kanzeln:',await pg.q(`(HS.kg||[]).length+' · '+ISLE.kanz.map(k=>k.typ).join(',')`));
 await pg.q('paused=false;ISLE.cur=1;ISLE.arrive=null;isleSetup();hsSeat()');await W(2000);await sim(pg,90);
 console.log('Rauchtest Kanzel Waldwiese:',await pg.q(`(()=>{const z=isleSeatZone();return 'Wild '+animals.filter(a=>a.state!=='down').length+', in der Lichtung '+animals.filter(a=>a.state!=='down'&&Math.hypot((a.g.position.x-z.x)/z.rx,(a.g.position.z-z.z)/z.rz)<1.2).length})()`));
 console.log('Fehler:',(pg.err||[]).join(' | ')||'keine');
}catch(e){console.log('ABBRUCH',e.message)}await b.close()})();
