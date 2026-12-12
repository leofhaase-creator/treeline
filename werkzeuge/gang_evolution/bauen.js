// Gang-Evolution Rothirsch: Runde N bauen → test/gang-evolution/runde-NN.json (+ runden.json)
// Aufruf: node werkzeuge/gang_evolution/bauen.js N
// Die Beschreibung der Runde liegt in werkzeuge/gang_evolution/runde-NN.js:
//   ausgang:'BASIS'                → Erbgut aus test/gang-evolution/gene.js (Gang des Spiels)
//   ausgang:{runde:M,sieger:'Vx'}  → Erbgut des Siegers aus runde-MM.json; V1 = Sieger unverändert (erbgut:{})
// Jede Variante: erbgut = nur die Änderungen; gespeichert wird das vollständige Erbgut.
const fs=require('fs'),path=require('path'),vm=require('vm');
const D=path.join(__dirname,'../../test/gang-evolution'),nn=n=>String(n).padStart(2,'0');
const n=+process.argv[2];if(!n){console.error('Runde fehlt');process.exit(1)}
const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(D,'gene.js'),'utf8')+';this.GANG_GEN=GANG_GEN',ctx);
const GG=ctx.GANG_GEN,spec=require(path.join(__dirname,'runde-'+nn(n)+'.js'));
let basis=GG.BASIS,ausgang='Gang des Spiels (12/2026)';
if(spec.ausgang&&spec.ausgang.runde){const r=JSON.parse(fs.readFileSync(path.join(D,'runde-'+nn(spec.ausgang.runde)+'.json'),'utf8'));
  const v=r.varianten.find(x=>x.id===spec.ausgang.sieger);if(!v)throw new Error('Sieger fehlt');basis=v.erbgut;ausgang=`Runde ${spec.ausgang.runde}, Sieger ${v.id} (${v.name})`}
const out={runde:n,datum:spec.datum,regel:spec.regel,ausgang,anmerkung:spec.anmerkung||'',sieger:null,
  varianten:spec.varianten.map(v=>{const e=GG.mische(basis,v.erbgut);e.id=v.id;e.text=v.name;
    return {id:v.id,name:v.name,kurz:v.kurz,text:v.text,anders:v.anders,aenderung:v.erbgut,abgeleitet:GG.abgeleitet(e),erbgut:e}})};
fs.writeFileSync(path.join(D,'runde-'+nn(n)+'.json'),JSON.stringify(out,null,1)+'\n');
const lp=path.join(D,'runden.json');let L={runden:[]};try{L=JSON.parse(fs.readFileSync(lp,'utf8'))}catch(e){}
if(!L.runden.includes(n))L.runden.push(n);L.runden.sort((a,b)=>a-b);fs.writeFileSync(lp,JSON.stringify(L)+'\n');
console.log('runde-'+nn(n)+'.json:',out.varianten.map(v=>v.id+' '+v.name).join(', '));
