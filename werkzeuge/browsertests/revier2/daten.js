const fs=require('fs'),J=__dirname+'/../../../';const w=fs.readFileSync(J+'js/world.js','utf8').split('\n');
const v=require('vm'),src='const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));\n'+w.slice(6,14).filter(l=>/^(const smooth|function hsh|function vnoise|  const a=hsh|function fbm)/.test(l)).join('\n')+'\nlet ISL=0,forestD;const ISLE={kanz:[],lodge:null};const isleClEll=(c,x,z)=>Math.hypot((x-c.x)/c.rx,(z-c.z)/c.rz);\n'+(P=>fs.existsSync(P)?fs.readFileSync(P,'utf8'):'')(J+'werkzeuge/testordner/revier/revier_preise.js')+'\n'+fs.readFileSync(J+'werkzeuge/testordner/revier/revier_daten.js','utf8')+'\nglobalThis.R=REVIER;';
v.runInThisContext(src);let t=Date.now();R.raster();console.log('Raster ms',Date.now()-t);
console.log(R.FL.map(f=>f.name+' '+f.ha.toFixed(1)+' ha nb '+f.nb).join('\n'),'\nSumme',R.FL.reduce((s,f)=>s+f.ha,0).toFixed(1));
console.log(R.FELDER.map(f=>f.id+' '+(f.m2/1e4).toFixed(2)).join(', '),'Summe',R.FELDER.reduce((s,f)=>s+f.m2,0)/1e4);
module.exports=R;
module.exports=R;
