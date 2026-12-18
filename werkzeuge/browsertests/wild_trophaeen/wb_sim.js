// Simulation des Wildbestands (js/wildbestand.js, ohne Browser): Altersverteilung der Hirsche (Rot-/Damwild männlich, Jahre ≥ 1) über mehrere Spieljahre.
// Aufruf: node wb_sim.js [Jahre] [Läufe]
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../../../js/wildbestand.js'),'utf8');
const i=src.indexOf('const WB=(()=>{'),j=src.indexOf('// ===================== Einbau ins Spiel');
const Jahre=+process.argv[2]||10,Laeufe=+process.argv[3]||20;
function lauf(){let t=20;global.JL={abs:()=>t,monat:((t%12)+12)%12+1};
  const WB=new Function(src.slice(i,j).replace('const WB=','return '))();
  WB.start();const out=[];
  const stat=()=>{const o={};for(const a of ['r','d','s']){o[a]={n:0,m:0,alt:{},m_alt9:0,m_1_4:0,mj:0}}
    for(const x of WB.S.l){if(x.a!=='r'&&x.a!=='d'&&x.a!=='s')continue;const j=WB.jg(x,t),O=o[x.a];O.n++;if(x.w)continue;if(j<1)continue;O.mj++;if(j>=1&&j<=4)O.m_1_4++;if(j>8)O.m_alt9++}
    return o};
  out.push(stat());
  for(let y=1;y<=Jahre;y++){for(let m=0;m<12;m++){t++;global.JL={abs:()=>t,monat:((t%12)+12)%12+1};WB.monat()}if(y===5||y===Jahre)out.push(stat())}
  return out}
const R=[];for(let k=0;k<Laeufe;k++)R.push(lauf());
const mw=(f)=>R.reduce((a,r)=>a+f(r),0)/R.length;
for(const [nm,idx] of [['Start',0],['nach 5 Jahren',1],['nach '+Jahre+' Jahren',2]]){
  console.log('== '+nm);
  for(const a of ['r','d','s'])console.log(' ',a,'Stücke',mw(r=>r[idx][a].n).toFixed(0),'· männl. ≥1 Jahr:',mw(r=>r[idx][a].mj).toFixed(1),'· davon 1–4 J.',(100*mw(r=>r[idx][a].m_1_4)/mw(r=>r[idx][a].mj)).toFixed(0)+' %','· über 8 J.',(100*mw(r=>r[idx][a].m_alt9)/mw(r=>r[idx][a].mj)).toFixed(1)+' %')}
