// Aufruf: node werkzeuge/browsertests/release/migration_test.js js/save.js <testmaterial.json>  (Testmaterial liegt nicht im Repository)
// Migration ohne Browser prüfen: save.js in einer Sandbox mit Attrappen laden
const fs=require('fs'),vm=require('vm');
const store={};
const ctx={console,JSON,Math,Date,Object,Array,Number,String,isFinite,setTimeout,clearTimeout,setInterval:()=>0,Promise,
  window:{},location:{search:''},URLSearchParams,addEventListener:()=>{},navigator:{onLine:true},document:{getElementById:()=>null},
  localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}},
  sessionStorage:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}},
  WEAPONS:{r308:{zero:100},r93:{zero:100}},collectAnimal(){},closeShop(){},setClock(){},wpSave(){},zeroStep(){},fire(){},restart(){},
  shopFresh:()=>({money:3000,weapons:['r308'],glasses:['z28'],supps:[],ammo:{r308_tm:20},fit:{r308:{glass:'z28',ammo:'r308_tm',stock:'holz',supp:null}},active:'r308'})};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(process.argv[2],'utf8')+';this.saveMigrate=saveMigrate;this.SAVE_V=SAVE_V;this.savePickNewest=savePickNewest;this.SAVE=SAVE;',ctx);
const T=JSON.parse(fs.readFileSync(process.argv[3],'utf8')).staende;
const keep=['geld','punkte','punkteGesamt','tag','uhrzeit','uhrzeitMin','nullung','quad','wegpunkte','strecke','schuesse','modus','einstellungen','tutorial','t'];
let bad=0;
for(const x of T){
  const alt=JSON.parse(JSON.stringify(x.spielstand)),n=ctx.saveMigrate(JSON.parse(JSON.stringify(x.spielstand)));
  const diffs=[];
  for(const k of keep){if(k==='uhrzeitMin'&&alt.v<3)continue;if(JSON.stringify(alt[k])!==JSON.stringify(n[k]))diffs.push(k)}
  // Ausrüstung: alles Alte muss gleich geblieben sein (vehicles darf dazukommen)
  for(const k in alt.ausruestung)if(JSON.stringify(alt.ausruestung[k])!==JSON.stringify(n.ausruestung[k]))diffs.push('ausruestung.'+k);
  const ok=n.v===ctx.SAVE_V&&n.spielmodus==='frei'&&n.story===null&&!diffs.length&&Array.isArray(n.ausruestung.vehicles)&&n.wildkammer===null;
  if(!ok)bad++;
  console.log((ok?'OK  ':'FEHLER ')+x.spieler.padEnd(11),'v'+alt.v+'→v'+n.v,n.spielmodus,'Geld',n.geld,'Strecke',n.strecke.length,'Uhr',n.uhrzeit,n.uhrzeitMin,'Gläser',n.ausruestung.binos.join('+'),diffs.length?'ABWEICHUNG: '+diffs:'');
}
// v4 Testordner, v4 test-modi, v5 test-modi, v1, kaputte Stände
const v4t=Object.assign(JSON.parse(JSON.stringify(T[1].spielstand)),{v:4,wildkammer:{haken:[{name:'Rehbock'}],ql:[]}});
const v4m=Object.assign(JSON.parse(JSON.stringify(T[3].spielstand)),{v:4,spielmodus:'story',story:{xp:900,fpExtra:0,erforscht:['lampe'],zeit:300},modusAblage:{frei:Object.assign({},T[0].spielstand,{v:4,spielmodus:'frei'})}});
const v5m=Object.assign(JSON.parse(JSON.stringify(T[3].spielstand)),{v:5,spielmodus:'story',story:{xp:100,fpExtra:0,erforscht:[],zeit:30,tut:{i:7,fertig:0}},modusAblage:{}});
const c=(n,f)=>{const ok=!!f;if(!ok)bad++;console.log((ok?'OK  ':'FEHLER ')+n)};
let r=ctx.saveMigrate(JSON.parse(JSON.stringify(v4t)));c('v4 Testordner: Wildkammer bleibt, Freie Jagd',r.v===ctx.SAVE_V&&r.wildkammer.haken[0].name==='Rehbock'&&r.spielmodus==='frei'&&r.geld===9674);
r=ctx.saveMigrate(JSON.parse(JSON.stringify(v4m)));c('v4 test-modi: Story bleibt, Jagdschein gilt als fertig, Ablage frei bleibt',r.v===ctx.SAVE_V&&r.spielmodus==='story'&&r.story.xp===900&&r.story.tut.fertig===1&&r.modusAblage.frei.geld===1500&&r.wildkammer===null);
r=ctx.saveMigrate(JSON.parse(JSON.stringify(v5m)));c('v5 test-modi: Tutorial-Schritt bleibt',r.v===ctx.SAVE_V&&r.story.tut.i===7&&r.story.tut.fertig===0&&r.wildkammer===null);
store['ansitz-shop1']=JSON.stringify({money:7777,weapons:['r308','r93'],glasses:['z28'],binos:['g8','th'],bino:'th',fit:{}});
r=ctx.saveMigrate({v:1,t:0,keys:{'ansitz-shop1':store['ansitz-shop1'],'treeline-zero':'{"r308":150}','treeline-wp':'{"n":2,"list":[{"id":"a","n":1,"x":5,"z":6}]}'}});
c('v1 (alte Einzel-Schlüssel): Geld, Waffen, Wärmebild, Nullung, Wegpunkt',r.v===ctx.SAVE_V&&r.geld===7777&&r.ausruestung.weapons.length===2&&r.ausruestung.binos.includes('th')&&r.nullung.r308===150&&r.wegpunkte.list.length===1&&r.spielmodus==='frei');
r=ctx.saveMigrate('{"v":3,"geld":42}');c('Stand als Text: wird gelesen',r.geld===42&&r.v===ctx.SAVE_V);
r=ctx.saveMigrate([1,2,3]);c('Unlesbar (Liste): gesichert, nicht gelöscht',r.sicherung&&r.sicherung[0].roh==='[1,2,3]'&&Object.keys(store).some(k=>k.indexOf('treeline-sicherung:')===0));
r=ctx.saveMigrate({v:3,t:5,geld:10,ausruestung:{weapons:'kaputt'},strecke:[null,{name:'X',tag:1}]});c('kaputte Felder: Stand bleibt, null-Einträge raus',r.geld===10&&r.strecke.length===1);
r=ctx.saveMigrate({geld:55,uhrzeitMin:600,ausruestung:{weapons:['r308']}});c('ohne Versionsnummer: als v3 erkannt',r.v===ctx.SAVE_V&&r.uhrzeitMin===600&&r.geld===55);
ctx.SAVE.code='@x';store['treeline-save:@x']='{kaputt';const p=ctx.savePickNewest({v:3,t:9,geld:1},9);c('Gerät-Stand unlesbar: gesichert, Server-Stand gilt',p.from==='server'&&Object.values(store).some(v=>v.indexOf('{kaputt')>=0&&v.indexOf('Gerät-Stand')>=0));
const p2=ctx.savePickNewest('kein json',9);r=ctx.saveMigrate(p2.s);c('Server-Stand unlesbar: gesichert',r.sicherung&&r.sicherung[0].roh==='kein json');
console.log(bad?bad+' FEHLER':'ALLES OK');
