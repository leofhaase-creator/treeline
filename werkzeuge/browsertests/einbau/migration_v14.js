// Release Haasenbrück (v13, Feld wind): Nachfolger von migration_v12.js.
// Benannte Stücke 12/2026: dieselben künstlichen Stände v1–v11 wie migration_v11.js, jetzt bis zur aktuellen Version (v12).
// Zusätzlich: benannt null bei allen alten Ständen (auch im abgelegten Stand), v12 mit benannten Stücken bleibt vollständig, kaputte Zeilen werden bereinigt, nichts wird gelöscht.
// Aufruf: node werkzeuge/browsertests/jahreszeiten/migration_v13.js js/save.js
const fs=require('fs'),vm=require('vm');const store={};
const ctx={console,JSON,Math,Date,Object,Array,Number,String,isFinite,setTimeout,clearTimeout,setInterval:()=>0,Promise,
  window:{},location:{search:''},URLSearchParams,addEventListener:()=>{},navigator:{onLine:true},document:{getElementById:()=>null},
  localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}},
  sessionStorage:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}},WEAPONS:{r308:{zero:100}},collectAnimal(){},closeShop(){},setClock(){},wpSave(){},zeroStep(){},fire(){},restart(){},
  shopFresh:()=>({money:3000,weapons:['r308'],glasses:['z28'],supps:[],ammo:{r308_tm:20},fit:{},active:'r308'})};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(process.argv[2],'utf8')+';this.saveMigrate=saveMigrate;this.SAVE_V=SAVE_V;',ctx);
let bad=0;const c=(n,f)=>{if(!f)bad++;console.log((f?'OK  ':'FEHLER ')+n)};const M=o=>ctx.saveMigrate(JSON.parse(JSON.stringify(o)));
const aus={weapons:['r308','r93'],glasses:['z28'],binos:['g8'],supps:[],ammo:{r308_tm:20},fit:{},active:'r308'};
const v2={v:2,t:10,geld:5000,punkte:7,punkteGesamt:9,ausruestung:aus,modus:'insel',wegpunkte:{n:2,list:[{x:1,z:2}]},strecke:[{name:'Rehbock'}],schuesse:{gesamt:3,liste:[]},uhrzeit:1,tag:4,einstellungen:{map:'insel',sens:'mittel'},nullung:{r308:150}};
const v5=Object.assign({},v2,{v:5,uhrzeitMin:700,wildkammer:{haken:[{name:'Bache'}]},spielmodus:'story',story:{xp:800,fpExtra:0,erforscht:['lampe'],zeit:20,tut:{i:3,fertig:1}},modusAblage:{frei:Object.assign({},v2,{v:5})}});
c('SAVE_V ist 14',ctx.SAVE_V===14);
let r=M({v:1,t:0,keys:{'ansitz-shop1':JSON.stringify(Object.assign({money:7777},aus))}});c('v1 → aktuell: Geld, Waffen, Kirrung leer',r.v===ctx.SAVE_V&&r.monat===9&&r.jahr===1&&r.wild===null&&r.marken===null&&r.geld===7777&&r.ausruestung.weapons.length===2&&r.kirrung===null);
r=M(v2);c('v2 → aktuell: Geld, Strecke, Wegpunkte, Einstellungen, Nullung',r.v===ctx.SAVE_V&&r.monat===9&&r.jahr===1&&r.wild===null&&r.marken===null&&r.geld===5000&&r.strecke.length===1&&r.wegpunkte.list.length===1&&r.einstellungen.sens==='mittel'&&r.nullung.r308===150&&r.kirrung===null);
r=M(Object.assign({},v2,{v:3,uhrzeitMin:800}));c('v3 → aktuell: Uhrzeit bleibt',r.v===ctx.SAVE_V&&r.monat===9&&r.jahr===1&&r.wild===null&&r.marken===null&&r.uhrzeitMin===800);
r=M(Object.assign({},v2,{v:4,wildkammer:{haken:[{name:'Rehbock'}]}}));c('v4 → aktuell: Wildkammer bleibt',r.v===ctx.SAVE_V&&r.monat===9&&r.jahr===1&&r.wild===null&&r.marken===null&&r.wildkammer.haken[0].name==='Rehbock'&&r.spielmodus==='frei');
r=M(v5);c('v5 (echtes Spiel bisher) → aktuell: Story, XP, Forschung, Wildkammer, Ablage bleiben',r.v===ctx.SAVE_V&&r.monat===9&&r.jahr===1&&r.wild===null&&r.marken===null&&r.spielmodus==='story'&&r.story.xp===800&&r.story.erforscht[0]==='lampe'&&r.wildkammer.haken[0].name==='Bache'&&r.modusAblage.frei.geld===5000&&r.kirrung===null&&r.geld===5000);
const kir={v:1,ware:[{art:'mais',menge:1,kauf:0,bis:9000,x:1,z:2,h:.145,ry:0}],carry:null,ql:[],trog:[{art:'heu',menge:2,bis:5000,ein:10}],salz:true,last:5,qs:'h'};
r=M(Object.assign({},v5,{kirrung:kir,einstellungen:{map:'insel',autoSch:true,lay:{gross:{fire:{x:.9,y:.8,w:90,h:90,s:1.2,v:true}}},gfx:'scharf',vol:.4}}));
c('v5 mit Kirrung (Testordner) → aktuell: Kirrung und neue Einstellungen bleiben',r.v===ctx.SAVE_V&&r.monat===9&&r.jahr===1&&r.wild===null&&r.marken===null&&r.kirrung.ware.length===1&&r.kirrung.salz===true&&r.einstellungen.autoSch===true&&r.einstellungen.lay.gross.fire.s===1.2&&r.einstellungen.vol===.4);
r=M(Object.assign({},v5,{v:6,kirrung:'kaputt'}));c('v6 mit kaputter Kirrung: Kirrung leer, Rest bleibt',r.v===ctx.SAVE_V&&r.monat===9&&r.jahr===1&&r.wild===null&&r.marken===null&&r.kirrung===null&&r.geld===5000);
r=M({geld:55,kirrung:kir,ausruestung:aus});c('ohne Versionsnummer, mit Kirrung: erkannt, Kirrung bleibt',r.v===ctx.SAVE_V&&r.monat===9&&r.jahr===1&&r.wild===null&&r.marken===null&&r.geld===55&&r.kirrung.trog.length===1);
// v7: Ladung bekommt ihr Fahrzeug (fz)
const wk6={haken:[{name:'Bache'}],items:[{id:'a',kk:'rehbock',ort:'quad',qpos:'h'},{id:'b',kk:'keiler',ort:'haken'}]};
const kir6={v:1,ware:[],carry:null,ql:[{art:'mais',menge:1,kauf:0}],trog:[],salz:false,last:5,qs:'v'};
const v6=Object.assign({},v5,{v:6,wildkammer:wk6,kirrung:kir6,modusAblage:{frei:Object.assign({},v5,{v:6,wildkammer:wk6,kirrung:kir6,modusAblage:undefined})}});
r=M(v6);c('v6 → aktuell: Wild und Futter auf dem Quad bleiben auf dem Quad (fz quad), Haken-Wild ohne fz',r.v===ctx.SAVE_V&&r.monat===9&&r.jahr===1&&r.wild===null&&r.marken===null&&r.wildkammer.items[0].fz==='quad'&&r.wildkammer.items[0].qpos==='h'&&!r.wildkammer.items[1].fz&&r.kirrung.ql[0].fz==='quad'&&r.kirrung.qs==='v'&&r.geld===5000&&r.story.xp===800);
c('v6 → aktuell: abgelegter Stand (anderer Modus) ebenso',r.modusAblage.frei.wildkammer.items[0].fz==='quad'&&r.modusAblage.frei.kirrung.ql[0].fz==='quad');
c('v6 → aktuell: Original-Stand unverändert (keine Seiteneffekte)',!v6.wildkammer.items[0].fz&&!kir6.ql[0].fz);
const v7=Object.assign({},v6,{v:7,ausruestung:Object.assign({},aus,{vehicles:['quad','carry','truck']}),wildkammer:{haken:[],items:[{id:'c',kk:'hirsch',ort:'quad',fz:'truck'}]},kirrung:Object.assign({},kir6,{ql:[{art:'reste',menge:1,fz:'carry'}]})});
r=M(v7);c('v7 bleibt: Fahrzeuge gekauft, Ladung auf Carry und Truck',r.v===ctx.SAVE_V&&r.monat===9&&r.jahr===1&&r.wild===null&&r.marken===null&&r.ausruestung.vehicles.join()==='quad,carry,truck'&&r.wildkammer.items[0].fz==='truck'&&r.kirrung.ql[0].fz==='carry');
r=M([1,2,3]);c('Unlesbar: gesichert, nicht gelöscht',r.sicherung&&r.sicherung[0].roh==='[1,2,3]');
// ---------- Jahreszeiten (v9 → aktuell) ----------
{const v9={v:9,t:50,geld:1234,punkte:3,punkteGesamt:8,ausruestung:aus,modus:'insel',wegpunkte:{n:1,list:[]},strecke:[{name:'Keiler',tag:2}],schuesse:{gesamt:1,liste:[]},uhrzeit:0,uhrzeitMin:300,tag:5,
  einstellungen:{map:'insel',sens:'mittel',knAus:['lie']},spielmodus:'story',story:{xp:900,erforscht:['a'],tut:{i:3,fertig:1}},modusAblage:{frei:{v:9,geld:99,strecke:[{name:'Fuchs'}]}},wildkammer:{items:[]},kirrung:null,bauen:null};
 const r=M(v9);c('v9 → aktuell: Monat September, Jahr 1, neuer Bestand; Strecke, Story, Geld, Tag bleiben',r.v===ctx.SAVE_V&&r.monat===9&&r.jahr===1&&r.wild===null&&r.marken===null&&r.geld===1234&&r.strecke.length===1&&r.story.xp===900&&r.tag===5&&r.uhrzeitMin===300&&r.einstellungen.knAus[0]==='lie');
 c('v9 → aktuell: abgelegter Stand (anderer Modus) bekommt Monat/Jahr, Rest bleibt',r.modusAblage.frei.monat===9&&r.modusAblage.frei.jahr===1&&r.modusAblage.frei.geld===99&&r.modusAblage.frei.strecke[0].name==='Fuchs');
 const w={n:5,l:[[1,0,-60,70,0,12345,0,-999],[2,5,8,40,0,777,1,8],[3,4,8,40,2,778,0,-999]]};
 const r2=M(Object.assign({},v9,{v:10,monat:3,jahr:2,wild:w}));c('v10 → aktuell: Monat, Jahr und Wildbestand unverändert, Marken leer',r2.v===ctx.SAVE_V&&r2.marken===null&&r2.monat===3&&r2.jahr===2&&JSON.stringify(r2.wild)===JSON.stringify(w));
 const r3=M(Object.assign({},v9,{v:10,monat:44,jahr:-3,wild:'kaputt'}));c('v10 mit kaputten Werten: Monat/Jahr begrenzt, Bestand neu',r3.monat===12&&r3.jahr===1&&r3.wild===null)}
// ---------- Sterne & Marken (v10 → aktuell) ----------
{const w={n:5,l:[[1,0,-60,70,0,12345,0,-999]]};
 const v10={v:10,t:90,geld:4321,punkte:3,punkteGesamt:8,ausruestung:aus,modus:'insel',wegpunkte:{n:1,list:[]},strecke:[{name:'Keiler',tag:2}],schuesse:{gesamt:1,liste:[]},uhrzeit:0,uhrzeitMin:300,tag:6,
  einstellungen:{map:'insel',sens:'mittel'},spielmodus:'story',story:{xp:900,erforscht:['a'],tut:{i:3,fertig:1}},monat:4,jahr:3,wild:w,
  modusAblage:{frei:{v:10,geld:99,monat:5,jahr:2,wild:w,strecke:[{name:'Fuchs'}]}},wildkammer:{items:[]},kirrung:null,bauen:null};
 let r=M(v10);c('v10 → aktuell: marken leer (null), Monat, Jahr, Wildbestand, Strecke, Story, Geld bleiben',r.v===ctx.SAVE_V&&r.marken===null&&r.monat===4&&r.jahr===3&&JSON.stringify(r.wild)===JSON.stringify(w)&&r.geld===4321&&r.strecke.length===1&&r.story.xp===900&&r.tag===6&&r.uhrzeitMin===300);
 c('v10 → aktuell: abgelegter Stand (anderer Modus) bekommt marken null, Rest bleibt',r.modusAblage.frei.marken===null&&r.modusAblage.frei.geld===99&&r.modusAblage.frei.monat===5&&r.modusAblage.frei.strecke[0].name==='Fuchs');
 c('v10 → aktuell: Original-Stand unverändert (keine Seiteneffekte)',!('marken' in v10)&&!('marken' in v10.modusAblage.frei)&&v10.v===10);
 // v11 mit Marken: alles bleibt, auch Nummern, Namen, „zuletzt gesehen“, erlegt
 const mk={n:4,l:[[7,111,1,'Der Alte','hirsch',130,60,3,0,[140,12,'bei der Kanzel Waldwiese',70,4,'hirsch']],[8,222,3,'Fuchs Fritz','fuchs',131,20,0,150,[131,10,'',20,0,'fuchs']],[9,333,2,'Kitz','kitz',132,2,0,0,null]]};
 r=M(Object.assign({},v10,{v:11,marken:mk}));
 c('v11 mit Marken bleibt vollständig (3 Marken, Nummern, Namen, zuletzt gesehen, erlegt)',r.v===ctx.SAVE_V&&JSON.stringify(r.marken)===JSON.stringify(mk));
 c('v11: Name wird auf 24 Zeichen gekürzt, Nummer-Zähler nie kleiner als höchste Nummer + 1',(()=>{const q=M(Object.assign({},v10,{v:11,marken:{n:1,l:[[1,5,9,'x'.repeat(40),'hirsch',1,1,1,0,null]]}}));return q.marken.l[0][3].length===24&&q.marken.n===10})());
 c('v11: kaputte Marken (kein Array, ohne id/seed/Nummer, doppelt, Zahlen als Text) werden weggelassen, gute bleiben',(()=>{const q=M(Object.assign({},v10,{v:11,marken:{n:3,l:[null,'x',[1,2],[1,0,1,'a','hirsch',1,1,1,0,null],[2,5,0,'b','hirsch',1,1,1,0,null],[3,6,1,'gut','rehbock',1,1,9,0,[5,1,'ort',3,99,'rehbock']],[3,6,2,'doppelt','rehbock',1,1,1,0,null],['4',7,1,'text','hirsch',1,1,1,0,null]]}}));return q.marken.l.length===1&&q.marken.l[0][3]==='gut'&&q.marken.l[0][7]===5&&q.marken.l[0][9][4]===5})());
 c('v11: marken kein Objekt (Text, Zahl, Liste) → null, Rest bleibt',['kaputt',5,[1,2],{l:'x'}].every(m=>{const q=M(Object.assign({},v10,{v:11,marken:m}));return q.marken===null&&q.geld===4321}));
 c('v11 ohne Marken-Feld (z. B. neuer Stand): marken null',M(Object.assign({},v10,{v:11})).marken===null);
 // Spielstand eines älteren Spielfassung auf dem Server (v11) wird von einem Gerät mit älterem Spiel nicht verkleinert: unbekannte Felder bleiben erhalten
 c('Stand mit höherer Version (v99) und fremdem Feld: bleibt unverändert lesbar, Marken bleiben',(()=>{const q=M(Object.assign({},v10,{v:99,marken:mk,neuesFeld:{a:1}}));return q.v===99&&q.neuesFeld&&q.neuesFeld.a===1&&q.marken.l.length===3})());
 // v1 → aktuell zählt über alle Stufen
 r=M({v:1,t:0,keys:{'ansitz-shop1':JSON.stringify(Object.assign({money:7777},aus))}});c('v1 → aktuell: marken null, Geld bleibt',r.v===ctx.SAVE_V&&r.marken===null&&r.geld===7777);
 // unlesbar bleibt gesichert
 r=M('{"kaputt');c('Text, der kein JSON ist: gesichert (sicherung), nicht gelöscht',r.sicherung&&r.sicherung[0].roh==='{"kaputt'&&r.marken===null);
}
// ---------- Benannte Stücke (v11 → aktuell) ----------
{const mk={n:3,l:[[7,111,1,'Rothirsch 1','hirsch',130,60,3,0,null],[8,222,2,'Der Alte','hirsch',131,70,4,0,null]]};
 const v11={v:11,t:95,geld:4321,punkte:3,punkteGesamt:8,ausruestung:aus,modus:'insel',wegpunkte:{n:1,list:[]},strecke:[{name:'Keiler',tag:2}],schuesse:{gesamt:1,liste:[]},uhrzeit:0,uhrzeitMin:300,tag:6,
  einstellungen:{map:'insel',sens:'mittel'},spielmodus:'story',story:{xp:900,erforscht:['a'],tut:{i:3,fertig:1}},monat:4,jahr:3,wild:{n:9,l:[[7,0,-60,70,0,111,0,-999],[8,0,-70,60,0,222,0,-999]]},marken:mk,
  modusAblage:{frei:{v:11,geld:99,monat:5,jahr:2,wild:null,marken:null,strecke:[{name:'Fuchs'}]}},wildkammer:{items:[]},kirrung:null,bauen:null};
 let r=M(v11);c('v11 → aktuell: benannt leer (null), Marken, Wildbestand, Strecke, Story, Geld bleiben',r.v===ctx.SAVE_V&&r.benannt===null&&JSON.stringify(r.marken)===JSON.stringify(mk)&&JSON.stringify(r.wild)===JSON.stringify(v11.wild)&&r.geld===4321&&r.strecke.length===1&&r.story.xp===900&&r.tag===6);
 c('v11 → aktuell: abgelegter Stand (anderer Modus) bekommt benannt null, Rest bleibt',r.modusAblage.frei.benannt===null&&r.modusAblage.frei.geld===99&&r.modusAblage.frei.strecke[0].name==='Fuchs');
 c('v11 → aktuell: Original-Stand unverändert (keine Seiteneffekte)',!('benannt' in v11)&&!('benannt' in v11.modusAblage.frei)&&v11.v===11);
 const ben=[[7,0,-60,70,0,111,0,-999,1,'Rothirsch 1'],[8,0,-70,60,0,222,2,-20,2,'Der Alte']];
 r=M(Object.assign({},v11,{v:12,benannt:ben}));
 c('v12 mit benannten Stücken bleibt vollständig (2 Zeilen: id, Bestandszahlen, Nummer, Name)',r.v===ctx.SAVE_V&&JSON.stringify(r.benannt)===JSON.stringify(ben));
 c('v12: Name wird auf 24 Zeichen gekürzt',M(Object.assign({},v11,{v:12,benannt:[[7,0,-60,70,0,111,0,-999,1,'x'.repeat(40)]]})).benannt[0][9].length===24);
 c('v12: kaputte Zeilen (kein Array, zu kurz, ohne id/seed/Nummer, doppelte Nummer, Zahlen als Text) werden weggelassen, gute bleiben',(()=>{const q=M(Object.assign({},v11,{v:12,benannt:[null,'x',[1,2],[0,0,0,50,0,5,0,0,1,'a'],[3,0,0,50,0,0,0,0,1,'b'],[4,0,0,50,0,6,0,0,0,'c'],['5',0,0,50,0,7,0,0,1,'d'],ben[0],[9,0,0,50,0,8,0,0,1,'doppelt']]}));return q.benannt&&q.benannt.length===1&&q.benannt[0][0]===7})());
 c('v12: benannt kein Array (Text, Zahl, Objekt) → null, Rest bleibt',['kaputt',5,{a:1}].every(m=>{const q=M(Object.assign({},v11,{v:12,benannt:m}));return q.benannt===null&&q.geld===4321&&q.marken.l.length===2}));
 c('v12: Stärke wird auf 1–99 begrenzt, Zahlen werden ganzzahlig',(()=>{const q=M(Object.assign({},v11,{v:12,benannt:[[7,0,-60.7,500,0,111,0.4,-999,1,'a']]})).benannt[0];return q[3]===99&&q[2]===-61&&q[6]===0})());
 c('Stand mit höherer Version (v99) und fremdem Feld: benannt und Fremdfeld bleiben',(()=>{const q=M(Object.assign({},v11,{v:99,benannt:ben,neuesFeld:{a:1}}));return q.v===99&&q.neuesFeld.a===1&&q.benannt.length===2})());
 r=M({v:1,t:0,keys:{'ansitz-shop1':JSON.stringify(Object.assign({money:7777},aus))}});c('v1 → aktuell: benannt null, Geld bleibt',r.v===ctx.SAVE_V&&r.benannt===null&&r.geld===7777);
 r=M('{"kaputt');c('Text, der kein JSON ist: gesichert, nicht gelöscht',r.sicherung&&r.sicherung[0].roh==='{"kaputt'&&r.benannt===null);
}
// ---------- Release Haasenbrück: volle v12-Stände, vorher/nachher Feld für Feld ----------
{const voll=m=>({v:12,t:500,geld:m==='story'?3333:2222,punkte:41,punkteGesamt:90,ausruestung:Object.assign({},aus,{vehicles:['quad','truck'],extras:['lampe'],pair:['r308','r93']}),modus:'insel',
   wegpunkte:{n:3,list:[{id:'a',n:1,x:1,z:2},{id:'b',n:2,x:-5,z:9}]},strecke:[{name:'Keiler',tag:7,kg:80,usd:300}],schuesse:{gesamt:12,liste:[{name:'Reh',zone:'Kammer',dist:88}]},uhrzeit:.4,uhrzeitMin:512,tag:8,
   einstellungen:{map:'insel',sens:'mittel',vol:.6,gfx2:'auto'},nullung:{r308:200},quad:{x:3,z:4,h:1},tutorial:1,monat:11,jahr:4,wild:{n:9,l:[[1,0,-60,70,0,12345,0,-999]]},
   marken:{n:4,l:[[7,111,1,'Der Alte','hirsch',130,60,3,0,null]]},benannt:[[7,0,-60,70,0,111,0,-999,1,'Der Alte']],wildkammer:{haken:[{name:'Bache'}],items:[{id:'c',kk:'hirsch',ort:'quad',fz:'truck'}]},kirrung:{v:1,ware:[],carry:null,ql:[],trog:[],salz:true,last:5},
   bauen:{v:1,holz:7,obj:[{typ:'hochsitz',x:1,z:2,ry:0,name:'Alte Eiche'}]},spielmodus:m,story:m==='story'?{xp:640,fpExtra:2,erforscht:['lampe','quad'],zeit:9,einstieg:1,tut:{i:4,fertig:1,xa:0,uhr:0,geborgen:0,dist:0,kitz:null,anschuss:null}}:null});
 for(const oben of ['frei','story']){const ander=oben==='frei'?'story':'frei';const v=voll(oben);const abl=voll(ander);delete abl.modusAblage;v.modusAblage={[ander]:abl};
  const vor=JSON.stringify(v),r=M(v);
  const gleich=(a,b)=>Object.keys(a).filter(k=>k!=='v'&&k!=='modusAblage'&&JSON.stringify(a[k])!==JSON.stringify(b[k]));
  const d1=gleich(v,r),d2=gleich(v.modusAblage[ander],r.modusAblage[ander]);
  c('v12 voll ('+oben+' oben): alle Felder gleich'+(d1.length?' – anders: '+d1:''),!d1.length&&r.v===14&&r.wind===null);
  c('v12 voll: abgelegter Stand ('+ander+') Feld für Feld gleich'+(d2.length?' – anders: '+d2:''),!d2.length&&r.modusAblage[ander].wind===null);
  const r2=M(r);c('v13 noch einmal: unverändert',JSON.stringify(r2)===JSON.stringify(r));c('Original nicht verändert',JSON.stringify(v)===vor)}
 const w={t:5,h:1,c:1,z:1,r:1,v:3,vz:3};const r3=M(Object.assign(voll('frei'),{v:13,wind:w,praeparate:[{id:'p1',kk:'reh'},{kaputt:1}],sitznamen:{a:'Eiche'}}));
 c('v13: wind, praeparate (kaputte Zeile raus), sitznamen bleiben',!!r3.wind&&r3.praeparate.length===1&&r3.sitznamen.a==='Eiche')}
// ---------- v13 → v14: neue Felder leer, alles andere bleibt ----------
{const F=['wetter','kleidung','wkam','bestell','handy'];const a={v:13,t:9,geld:55,ausruestung:aus,wind:{t:5,h:1,c:1,z:1,r:1,v:3,vz:3},monat:2,jahr:2,spielmodus:'story',modusAblage:{frei:{v:13,geld:1},revier:{v:13,geld:2,revier:{v:2}}}};
 const r=M(a);c('v13 → 14: fünf neue Felder leer, Wind und Geld bleiben',r.v===14&&F.every(f=>r[f]===null)&&r.geld===55&&r.wind.h===1);
 c('v13 → 14: beide abgelegten Modi bekommen die Felder, Rest bleibt',F.every(f=>r.modusAblage.frei[f]===null&&r.modusAblage.revier[f]===null)&&r.modusAblage.revier.revier.v===2&&r.modusAblage.frei.geld===1);
 c('v13 → 14: Original unverändert',!('wkam' in a)&&!('wkam' in a.modusAblage.revier));
 const p={h:1,v:2,t:5,n:1,nebel:.2,schnee:0};const full={wetter:{m:30,p:[p,p]},kleidung:{kopf:'x'},wkam:[{id:1,x:2,z:3,r:0,name:'Am Bach'}],bestell:{n:2,l:[{id:1,due:31,x:1,z:2,w:{mais:2}}]},handy:{nr:3}};
 const r2=M(Object.assign({},a,{v:14},full));c('v14 bleibt vollständig',F.every(f=>JSON.stringify(r2[f])===JSON.stringify(full[f])));
 c('v14 kaputt → leer',(()=>{const q=M(Object.assign({},a,{v:14,wetter:{m:1,p:[]},kleidung:5,wkam:'x',bestell:[1],handy:'a'}));return F.every(f=>q[f]===null)&&q.geld===55})())}
console.log(bad?bad+' FEHLER':'alle OK');process.exit(bad?1:0);
