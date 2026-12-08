// Release Kirrung: Migration bis v6 ohne Browser (künstliche Stände v1–v6). Aufruf: node werkzeuge/browsertests/kirrung3/migration_v6.js js/save.js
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
c('SAVE_V ist 6',ctx.SAVE_V===6);
let r=M({v:1,t:0,keys:{'ansitz-shop1':JSON.stringify(Object.assign({money:7777},aus))}});c('v1 → v6: Geld, Waffen, Kirrung leer',r.v===6&&r.geld===7777&&r.ausruestung.weapons.length===2&&r.kirrung===null);
r=M(v2);c('v2 → v6: Geld, Strecke, Wegpunkte, Einstellungen, Nullung',r.v===6&&r.geld===5000&&r.strecke.length===1&&r.wegpunkte.list.length===1&&r.einstellungen.sens==='mittel'&&r.nullung.r308===150&&r.kirrung===null);
r=M(Object.assign({},v2,{v:3,uhrzeitMin:800}));c('v3 → v6: Uhrzeit bleibt',r.v===6&&r.uhrzeitMin===800);
r=M(Object.assign({},v2,{v:4,wildkammer:{haken:[{name:'Rehbock'}]}}));c('v4 → v6: Wildkammer bleibt',r.v===6&&r.wildkammer.haken[0].name==='Rehbock'&&r.spielmodus==='frei');
r=M(v5);c('v5 (echtes Spiel bisher) → v6: Story, XP, Forschung, Wildkammer, Ablage bleiben',r.v===6&&r.spielmodus==='story'&&r.story.xp===800&&r.story.erforscht[0]==='lampe'&&r.wildkammer.haken[0].name==='Bache'&&r.modusAblage.frei.geld===5000&&r.kirrung===null&&r.geld===5000);
const kir={v:1,ware:[{art:'mais',menge:1,kauf:0,bis:9000,x:1,z:2,h:.145,ry:0}],carry:null,ql:[],trog:[{art:'heu',menge:2,bis:5000,ein:10}],salz:true,last:5,qs:'h'};
r=M(Object.assign({},v5,{kirrung:kir,einstellungen:{map:'insel',autoSch:true,lay:{gross:{fire:{x:.9,y:.8,w:90,h:90,s:1.2,v:true}}},gfx:'scharf',vol:.4}}));
c('v5 mit Kirrung (Testordner) → v6: Kirrung und neue Einstellungen bleiben',r.v===6&&r.kirrung.ware.length===1&&r.kirrung.salz===true&&r.einstellungen.autoSch===true&&r.einstellungen.lay.gross.fire.s===1.2&&r.einstellungen.vol===.4);
r=M(Object.assign({},v5,{v:6,kirrung:'kaputt'}));c('v6 mit kaputter Kirrung: Kirrung leer, Rest bleibt',r.v===6&&r.kirrung===null&&r.geld===5000);
r=M({geld:55,kirrung:kir,ausruestung:aus});c('ohne Versionsnummer, mit Kirrung: erkannt, Kirrung bleibt',r.v===6&&r.geld===55&&r.kirrung.trog.length===1);
r=M([1,2,3]);c('Unlesbar: gesichert, nicht gelöscht',r.sicherung&&r.sicherung[0].roh==='[1,2,3]');
console.log(bad?bad+' FEHLER':'alle OK');process.exit(bad?1:0);
