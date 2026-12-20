// Atlas 12/2026: Werte aus dem Atlas („Werte kopieren“) in die Tabelle js/jahreszeit_werte.js übernehmen.
// Aufruf:  node werkzeuge/atlas_einspielen.js '{"jzw":1,"f:rot":{"winter":{"5":0.7}}}'
//     oder node werkzeuge/atlas_einspielen.js werte.json
// Ändert nur den Block zwischen /*TABELLE*/ und /*ENDE*/ (reines JSON). Neue Einträge (z. B. p:Tree-01-1 oder f:hirsch)
// bekommen alle 12 Monate: aus ihrer Gruppe kopiert, dann die geänderten Monate. Danach: Testordner bauen, im Atlas prüfen.
const fs=require('fs'),vm=require('vm'),path=require('path');
const DATEI=path.join(__dirname,'..','js','jahreszeit_werte.js');
let arg=process.argv[2];if(!arg){console.log('Aufruf: node werkzeuge/atlas_einspielen.js \'<JSON aus dem Atlas>\' | datei.json');process.exit(1)}
if(fs.existsSync(arg))arg=fs.readFileSync(arg,'utf8');
let o;try{o=JSON.parse(arg.trim())}catch(e){console.log('Kein gültiger JSON-Block: '+e.message);process.exit(1)}
const src=fs.readFileSync(DATEI,'utf8'),a=src.indexOf('/*TABELLE*/'),b=src.indexOf('/*ENDE*/');
if(a<0||b<0){console.log('Tabelle in '+DATEI+' nicht gefunden');process.exit(1)}
const c={console,Math,JSON,Object,Array,Number,String,Map,Set};vm.createContext(c);vm.runInContext(src+';this.JZW=JZW;',c);
const vorher=JSON.stringify(c.JZW.T);
c.JZW.einspielen(o,o.erbt||null);
// Prüfen: Zahlen im Bereich
let n=0;for(const [k,e] of Object.entries(o)){if(k==='jzw'||k==='erbt')continue;for(const [p,m] of Object.entries(e))for(const [mo,v] of Object.entries(m)){
  if(!(+mo>=1&&+mo<=12))throw new Error('Monat '+mo+' bei '+k+'.'+p);n++;console.log('  '+k+' · '+p+' · '+c.JZW.MON[mo-1]+' → '+JSON.stringify(v))}}
const T=c.JZW.T,txt='{\n'+Object.keys(T).map(k=>JSON.stringify(k)+':{\n'+Object.keys(T[k]).map(p=>'  '+JSON.stringify(p)+':'+JSON.stringify(T[k][p])).join(',\n')+'}').join(',\n')+'\n}';
fs.writeFileSync(DATEI,src.slice(0,a)+'/*TABELLE*/'+txt+src.slice(b));
console.log(vorher===JSON.stringify(T)?'Keine Änderung (Werte waren schon so).':n+' Werte in js/jahreszeit_werte.js übernommen.');
