// Atlas 12/2026: Prüft, dass die Werte aus JZW (jahreszeit_werte.js) genau den bisherigen Werten entsprechen.
// Aufruf: node werkzeuge/browsertests/atlas/vergleich_jzw.js <alte jahreslauf.js> <alte geweihfell.js>
// (alte Dateien z. B. mit  git show <commit>:js/jahreslauf.js > /tmp/jl_alt.js)
const fs=require('fs'),vm=require('vm');
function ctx(){const c={console,Math,JSON,Object,Array,Number,String,Map,Set,
  tdHud(){},tdNewDay(){},tdTick(){},tdLoad(){},saveCollect(){return {}},saveApply(){},saveBegin(){},TD:{min:720},makeAnimal(){},trophy(){}};vm.createContext(c);return c}
const run=(c,f,extra)=>vm.runInContext(fs.readFileSync(f,'utf8')+(extra||''),c);
let bad=0;const ok=(n,f)=>{if(!f)bad++;console.log((f?'OK  ':'FEHLER ')+n)};
// ---- Pflanzen/Boden: alter SW-Wert gegen neuen Wert je Gruppe, für alle Monate und 5 Tageszeiten ----
const A=ctx();run(A,process.argv[2],';this.JL=JL;');
const N=ctx();run(N,'js/jahreszeit_werte.js',';this.JZW=JZW;');run(N,'js/jahreslauf.js',';this.JL=JL;');
const KEYS=['jlSchnee','jlKahl','jlHerbst','jlFrueh','jlDuerr'];let maxd=0;
for(const kind of ['g','r','l','b','e'])for(let m=1;m<=12;m++)for(const t of [0,300,720,1000,1439]){
  A.TD.min=t;N.TD.min=t;A.JL.setzen(m,1,true);N.JL.setzen(m,1,true);A.JL.saison();const E=N.JL.satz(null,kind);N.JL.saison();
  for(const k of KEYS){if(E.U[k].value==null)continue;
    // Werte, die die Gruppe nicht nutzt, fehlen in JZW (Shader liest sie nicht): nur vorhandene vergleichen
    const p={jlSchnee:'schnee',jlKahl:'kahl',jlHerbst:'herbst',jlFrueh:'frueh',jlDuerr:'duerr'}[k];if(!N.JZW.hat(E.keys,p))continue;
    maxd=Math.max(maxd,Math.abs(A.JL.U[k].value-E.U[k].value))}
  if(N.JL.satz(null,kind).U.jlHell.value!==1||N.JL.satz(null,kind).U.jlSaett.value!==1)bad++}
ok('Pflanzen/Boden: alle Monate × Tageszeiten gleich (größte Abweichung '+maxd+')',maxd<1e-9);
// ---- Geweih: Zustand und Wachstum je Art und Monat ----
const GA=ctx();GA.JL={monat:1,tick(){}};run(GA,process.argv[3],';this.GWF=GWF;');
const GN=ctx();GN.JL={monat:1,tick(){}};run(GN,'js/jahreszeit_werte.js',';this.JZW=JZW;');run(GN,'js/geweihfell.js',';this.GWF=GWF;');
let gg=true;for(const kk of ['hirsch','damhirsch','rehbock','alttier','keiler'])for(let m=1;m<=12;m++){const a=GA.GWF.zustand(kk,m),b=GN.GWF.zustand(kk,m);
  if(!a||!b){if(!!a!==!!b){gg=false;console.log(kk,m,a,b)}continue}if(a.z!==b.z||a.g!==b.g){gg=false;console.log(kk,m,a,b)}}
ok('Geweih: Zustand/Wachstum je Monat gleich',gg);
// ---- Fell: Winteranteil, Damwild-Flecken, Kitz/Frischling ----
const W={rot:[1,1,1,1,.5,0,0,0,0,.5,1,1],reh:[1,1,1,.6,.2,0,0,0,.3,.7,1,1],dam:[1,1,1,.8,.4,0,0,0,.2,.6,1,1]};let ff=true;
for(let m=1;m<=12;m++){if(GN.JZW.fell('hirsch',m).winter!==W.rot[m-1]||GN.JZW.fell('kitz',m).winter!==W.reh[m-1]||GN.JZW.fell('damtier',m).winter!==W.dam[m-1])ff=false;
  if(Math.abs(GN.JZW.fell('damhirsch',m).flecken-(1.1-.75*W.dam[m-1]))>1e-9)ff=false;
  if(GN.JZW.jung('kitz',null,m)!==(m>=5&&m<=9?1:0))ff=false}
for(let al=0;al<30;al++){if(GN.JZW.jung('kitz',al,1)!==(al<=4?1:0))ff=false;if(Math.abs(GN.JZW.jung('frischling',al,1)-Math.max(0,Math.min(1,(5-al)/1.5)))>1e-3)ff=false}
if(GN.JZW.jung('frischling',null,7)!==1)ff=false;
ok('Fell: Winterfell, Flecken, Kitz-Flecken, Frischling-Streifen gleich',ff);
console.log(bad?bad+' FEHLER':'alles gleich');process.exit(bad?1:0);
