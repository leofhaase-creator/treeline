// Simulation des Wildbestands (js/wildbestand.js, ohne Browser): Altersverteilung der Hirsche (Rot-/Damwild männlich, Jahre ≥ 1) über mehrere Spieljahre.
// Aufruf: node wb_sim.js [Jahre] [Läufe]      → Altersverteilung (wie bisher)
//         node wb_sim.js hege [Läufe]         → Hege-Wirkung: schwache gegen starke Männchen erlegen (Sterne-Update 12/2026)
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../../../js/wildbestand.js'),'utf8');
const i=src.indexOf('const WB=(()=>{'),j=src.indexOf('// ===================== Einbau ins Spiel');
const HEGE=process.argv[2]==='hege';
const Jahre=HEGE?10:+process.argv[2]||10,Laeufe=HEGE?+process.argv[3]||20:+process.argv[3]||20;
function lauf(){let t=20;global.JL={abs:()=>t,monat:((t%12)+12)%12+1};
  const WB=new Function(src.slice(i,j).replace('const WB=','return '))();
  WB.start();const out=[];
  const stat=()=>{const o={};for(const a of ['r','d','s']){o[a]={n:0,m:0,alt:{},m_alt9:0,m_1_4:0,mj:0}}
    for(const x of WB.S.l){if(x.a!=='r'&&x.a!=='d'&&x.a!=='s')continue;const j=WB.jg(x,t),O=o[x.a];O.n++;if(x.w)continue;if(j<1)continue;O.mj++;if(j>=1&&j<=4)O.m_1_4++;if(j>8)O.m_alt9++}
    return o};
  out.push(stat());
  for(let y=1;y<=Jahre;y++){for(let m=0;m<12;m++){t++;global.JL={abs:()=>t,monat:((t%12)+12)%12+1};WB.monat()}if(y===5||y===Jahre)out.push(stat())}
  return out}
if(!HEGE){const R=[];for(let k=0;k<Laeufe;k++)R.push(lauf());
const mw=(f)=>R.reduce((a,r)=>a+f(r),0)/R.length;
for(const [nm,idx] of [['Start',0],['nach 5 Jahren',1],['nach '+Jahre+' Jahren',2]]){
  console.log('== '+nm);
  for(const a of ['r','d','s'])console.log(' ',a,'Stücke',mw(r=>r[idx][a].n).toFixed(0),'· männl. ≥1 Jahr:',mw(r=>r[idx][a].mj).toFixed(1),'· davon 1–4 J.',(100*mw(r=>r[idx][a].m_1_4)/mw(r=>r[idx][a].mj)).toFixed(0)+' %','· über 8 J.',(100*mw(r=>r[idx][a].m_alt9)/mw(r=>r[idx][a].mj)).toFixed(1)+' %')}}

// ===================== Hege-Wirkung =====================
// Jedes Jahr im Oktober wird ein Viertel der Männchen ab 2 Jahren je Art (Rot-, Dam-, Rehwild) erlegt:
//   „schwach“ = die schwächsten (nach Stärke x.s), „stark“ = die stärksten, „keine“ = nichts erlegt (Vergleich).
// Gemessen (Mittel aus allen Läufen und Arten, getrennt je Art in der zweiten Zeile):
//   Jungmännchen = Männchen von 1 bis 3 Jahren · Nachwuchs = Männchen, die nach dem Start geboren wurden (reiner Hege-Nachwuchs) · Stärke 1–99 · Altersverteilung über 8 Jahre
if(HEGE){
  const ARTEN3=['r','d','h'],MESS=[0,2,3,5,10];
  function hlauf(modus){let t=20;global.JL={abs:()=>t,monat:((t%12)+12)%12+1};
    const WB=new Function(src.slice(i,j).replace('const WB=','return '))();WB.start();const t0=t,E={};
    const stat=()=>{const o={};for(const a of ARTEN3){const O={jm:[],nach:[],alle:[],alt9:0,m1:0,min:99,max:1};
      for(const x of WB.S.l){if(x.a!==a||x.w)continue;const jj=WB.jg(x,t);if(x.s<O.min)O.min=x.s;if(x.s>O.max)O.max=x.s;
        if(jj>=1){O.m1++;if(jj>8)O.alt9++}if(jj>=1&&jj<=3)O.jm.push(x.s);if(x.b>t0&&jj>=1)O.nach.push(x.s);O.alle.push(x.s)}
      o[a]=O}return o};
    E[0]=stat();
    for(let y=1;y<=Jahre;y++){for(let m=0;m<12;m++){t++;global.JL={abs:()=>t,monat:((t%12)+12)%12+1};WB.monat();
        if(JL.monat===10&&modus!=='keine')for(const a of ARTEN3){const L=WB.S.l.filter(x=>x.a===a&&!x.w&&WB.jg(x,t)>=2).sort((p,q)=>p.s-q.s),k=Math.round(L.length*.25);
          for(const x of (modus==='schwach'?L.slice(0,k):L.slice(L.length-k)))WB.weg(x.id)}}
      if(MESS.includes(y))E[y]=stat()}
    return E}
  const M=['keine','schwach','stark'],R={};for(const m of M){R[m]=[];for(let k=0;k<Laeufe;k++)R[m].push(hlauf(m))}
  const avg=a=>a.length?a.reduce((p,q)=>p+q,0)/a.length:NaN;
  const mit=(m,y,f)=>{const v=[];for(const r of R[m])for(const a of ARTEN3){const x=f(r[y][a]);if(x.length)v.push(avg(x))}return avg(v)};
  console.log('Hege-Simulation: '+Laeufe+' Läufe, jedes Jahr im Oktober 25 % der Männchen ab 2 Jahren erlegt (Rot-, Dam-, Rehwild gemischt)');
  for(const [titel,f] of [['Jungmännchen 1–3 Jahre: mittlere Stärke',o=>o.jm],['Nachwuchs (nach Start geboren, ab 1 Jahr): mittlere Stärke',o=>o.nach]]){
    console.log('\n'+titel+'\n  Jahr    keine  schwach erlegt  stark erlegt   Unterschied schwach − stark');
    for(const y of MESS.slice(1)){const k=mit('keine',y,f),s=mit('schwach',y,f),st=mit('stark',y,f);console.log('  '+String(y).padStart(4)+'  '+k.toFixed(1).padStart(7)+s.toFixed(1).padStart(14)+st.toFixed(1).padStart(14)+(s-st).toFixed(1).padStart(18))}}
  console.log('\nJe Art (Jungmännchen 1–3 Jahre, nach 3 / 5 Jahren): keine · schwach erlegt · stark erlegt');
  for(const a of ARTEN3){const g=(m,y)=>{const v=[];for(const r of R[m]){const x=r[y][a].jm;if(x.length)v.push(avg(x))}return avg(v).toFixed(1)};
    console.log('  '+a+'  3 J.: '+g('keine',3)+' · '+g('schwach',3)+' · '+g('stark',3)+'   5 J.: '+g('keine',5)+' · '+g('schwach',5)+' · '+g('stark',5))}
  // Sicherheit: Altersverteilung (Männchen ab 1 Jahr, über 8 Jahre), Stärkegrenzen, Bestand
  console.log('\nSicherheit nach 10 Jahren (Mittel): Männchen ab 1 Jahr, davon über 8 Jahre · kleinste/größte Stärke · Stücke Männchen');
  for(const m of M)for(const a of ARTEN3){const tot=R[m].reduce((p,r)=>p+r[10][a].m1,0),alt=R[m].reduce((p,r)=>p+r[10][a].alt9,0),mn=Math.min(...R[m].map(r=>r[10][a].min)),mx=Math.max(...R[m].map(r=>r[10][a].max));
    console.log('  '+m.padEnd(8)+a+'  über 8 J.: '+(tot?(100*alt/tot).toFixed(1):'–')+' %  · Stärke '+mn+'–'+mx+' · Männchen ab 1 J.: '+(tot/Laeufe).toFixed(1))}
  process.exit(0)}
