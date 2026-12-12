// Liste 3: Migration bis v9 ohne Browser (künstliche Stände v1–v9). Aufruf: node werkzeuge/browsertests/liste3/migration_v9.js js/save.js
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
c('SAVE_V ist 9',ctx.SAVE_V===9);
let r=M({v:1,t:0,keys:{'ansitz-shop1':JSON.stringify(Object.assign({money:7777},aus))}});c('v1 → v9: Geld, Waffen, Kirrung leer',r.v===9&&r.geld===7777&&r.ausruestung.weapons.length===2&&r.kirrung===null);
r=M(v2);c('v2 → v9: Geld, Strecke, Wegpunkte, Einstellungen, Nullung',r.v===9&&r.geld===5000&&r.strecke.length===1&&r.wegpunkte.list.length===1&&r.einstellungen.sens==='mittel'&&r.nullung.r308===150&&r.kirrung===null);
r=M(Object.assign({},v2,{v:3,uhrzeitMin:800}));c('v3 → v9: Uhrzeit bleibt',r.v===9&&r.uhrzeitMin===800);
r=M(Object.assign({},v2,{v:4,wildkammer:{haken:[{name:'Rehbock'}]}}));c('v4 → v9: Wildkammer bleibt',r.v===9&&r.wildkammer.haken[0].name==='Rehbock'&&r.spielmodus==='frei');
r=M(v5);c('v5 (echtes Spiel bisher) → v9: Story, XP, Forschung, Wildkammer, Ablage bleiben',r.v===9&&r.spielmodus==='story'&&r.story.xp===800&&r.story.erforscht[0]==='lampe'&&r.wildkammer.haken[0].name==='Bache'&&r.modusAblage.frei.geld===5000&&r.kirrung===null&&r.geld===5000);
const kir={v:1,ware:[{art:'mais',menge:1,kauf:0,bis:9000,x:1,z:2,h:.145,ry:0}],carry:null,ql:[],trog:[{art:'heu',menge:2,bis:5000,ein:10}],salz:true,last:5,qs:'h'};
r=M(Object.assign({},v5,{kirrung:kir,einstellungen:{map:'insel',autoSch:true,lay:{gross:{fire:{x:.9,y:.8,w:90,h:90,s:1.2,v:true}}},gfx:'scharf',vol:.4}}));
c('v5 mit Kirrung (Testordner) → v9: Kirrung und neue Einstellungen bleiben',r.v===9&&r.kirrung.ware.length===1&&r.kirrung.salz===true&&r.einstellungen.autoSch===true&&r.einstellungen.lay.gross.fire.s===1.2&&r.einstellungen.vol===.4);
r=M(Object.assign({},v5,{v:6,kirrung:'kaputt'}));c('v6 mit kaputter Kirrung: Kirrung leer, Rest bleibt',r.v===9&&r.kirrung===null&&r.geld===5000);
r=M({geld:55,kirrung:kir,ausruestung:aus});c('ohne Versionsnummer, mit Kirrung: erkannt, Kirrung bleibt',r.v===9&&r.geld===55&&r.kirrung.trog.length===1);
// v7: Ladung bekommt ihr Fahrzeug (fz)
const wk6={haken:[{name:'Bache'}],items:[{id:'a',kk:'rehbock',ort:'quad',qpos:'h'},{id:'b',kk:'keiler',ort:'haken'}]};
const kir6={v:1,ware:[],carry:null,ql:[{art:'mais',menge:1,kauf:0}],trog:[],salz:false,last:5,qs:'v'};
const v6=Object.assign({},v5,{v:6,wildkammer:wk6,kirrung:kir6,modusAblage:{frei:Object.assign({},v5,{v:6,wildkammer:wk6,kirrung:kir6,modusAblage:undefined})}});
r=M(v6);c('v6 → v9: Wild und Futter auf dem Quad bleiben auf dem Quad (fz quad), Haken-Wild ohne fz',r.v===9&&r.wildkammer.items[0].fz==='quad'&&r.wildkammer.items[0].qpos==='h'&&!r.wildkammer.items[1].fz&&r.kirrung.ql[0].fz==='quad'&&r.kirrung.qs==='v'&&r.geld===5000&&r.story.xp===800);
c('v6 → v9: abgelegter Stand (anderer Modus) ebenso',r.modusAblage.frei.wildkammer.items[0].fz==='quad'&&r.modusAblage.frei.kirrung.ql[0].fz==='quad');
c('v6 → v9: Original-Stand unverändert (keine Seiteneffekte)',!v6.wildkammer.items[0].fz&&!kir6.ql[0].fz);
const v7=Object.assign({},v6,{v:7,ausruestung:Object.assign({},aus,{vehicles:['quad','carry','truck']}),wildkammer:{haken:[],items:[{id:'c',kk:'hirsch',ort:'quad',fz:'truck'}]},kirrung:Object.assign({},kir6,{ql:[{art:'reste',menge:1,fz:'carry'}]})});
r=M(v7);c('v7 bleibt: Fahrzeuge gekauft, Ladung auf Carry und Truck',r.v===9&&r.ausruestung.vehicles.join()==='quad,carry,truck'&&r.wildkammer.items[0].fz==='truck'&&r.kirrung.ql[0].fz==='carry');
r=M([1,2,3]);c('Unlesbar: gesichert, nicht gelöscht',r.sicherung&&r.sicherung[0].roh==='[1,2,3]');
// v8: Bauen
const v7b=Object.assign({},v6,{v:7,wildkammer:{haken:[],items:[{id:'a',kk:'rehbock',ort:'quad',qpos:'h',fz:'carry'}]},kirrung:Object.assign({},kir,{ql:[{art:'mais',menge:1,kauf:0,fz:'truck'}]}),ausruestung:Object.assign({},aus,{vehicles:['quad','carry','truck']})});
r=M(v7b);c('v7 (echtes Spiel bisher) → v9: Fahrzeuge, Ladung, Kirrung, Story bleiben, bauen leer',r.v===9&&r.bauen===null&&r.ausruestung.vehicles.length===3&&r.wildkammer.items[0].fz==='carry'&&r.kirrung.ql[0].fz==='truck'&&r.kirrung.salz===true&&r.story.xp===800&&r.geld===5000);
c('v7 → v9: Original-Stand unverändert',!('bauen' in v7b));
const bau={v:1,plaene:['hs_spitzdach','schale'],holz:17,lad:{truck:5},stapel:[{id:'h1',x:1,z:2,n:9,ry:0}],obj:[{id:'b1',typ:'hs_spitzdach',x:48,z:0,yaw:0,holz:16,fertig:true},{id:'b2',typ:'turm',x:62,z:0,yaw:.26,holz:9,fertig:false}],next:5};
r=M(Object.assign({},v7b,{v:8,bauen:bau,kirrung:Object.assign({},kir,{stellen:[{id:'s1',trog:[{art:'mais',menge:2,bis:9e9,ein:null}],salz:false,salzBis:null,last:3}]})}));
c('v8 mit Bauen: Pläne, Holz, Ladung, Stapel, Baustellen, Futterstellen bleiben',r.v===9&&r.bauen.plaene.length===2&&r.bauen.holz===17&&r.bauen.lad.truck===5&&r.bauen.stapel[0].n===9&&r.bauen.obj[1].holz===9&&r.kirrung.stellen[0].trog[0].menge===2);
r=M(Object.assign({},v7b,{v:8,bauen:'kaputt',kirrung:Object.assign({},kir,{stellen:'kaputt'})}));c('v8 mit kaputtem bauen/stellen: geleert, Rest bleibt',r.v===9&&r.bauen===null&&Array.isArray(r.kirrung.stellen)&&r.kirrung.stellen.length===0&&r.geld===5000);
r=M({geld:66,bauen:bau,ausruestung:aus});c('ohne Versionsnummer, mit bauen: erkannt, bauen bleibt',r.v===9&&r.geld===66&&r.bauen.obj.length===2);
r=M(Object.assign({},v7b,{v:10,bauen:bau}));c('neuere Fassung (v10): bleibt, nichts geht verloren',r.v===10&&r.bauen.holz===17);
// v9: Start-Layout der Knöpfe (Einstellungen knAus/knHatte/knTipp)
const bau8=Object.assign({},v7b,{v:8,bauen:bau});
r=M(bau8);c('v8 → v9: Bauen bleibt, keine Knopf-Felder (alte Spieler sehen alle Knöpfe wie bisher)',r.v===9&&r.bauen.obj.length===2&&!('knAus' in (r.einstellungen||{}))&&r.einstellungen.sens==='mittel');
r=M(Object.assign({},bau8,{v:9,einstellungen:{map:'insel',sens:'mittel',knAus:['call','prone',5],knHatte:'kaputt',knTipp:'ja'}}));
c('v9: knAus nur Texte, kaputtes knHatte entfernt, knTipp 0/1',r.v===9&&r.einstellungen.knAus.join()==='call,prone'&&!('knHatte' in r.einstellungen)&&r.einstellungen.knTipp===1&&r.einstellungen.sens==='mittel');
r=M(Object.assign({},bau8,{v:9,einstellungen:{map:'insel',knAus:[],knHatte:['lampBtn']}}));c('v9: leeres knAus und knHatte bleiben',r.einstellungen.knAus.length===0&&r.einstellungen.knHatte[0]==='lampBtn');
console.log(bad?bad+' FEHLER':'alle OK');process.exit(bad?1:0);
