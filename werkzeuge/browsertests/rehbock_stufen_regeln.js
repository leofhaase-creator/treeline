// Prüft die Stufen-Regeln von werkzeuge/testordner/seiten/rehbock-stufen.js (ohne Browser): node werkzeuge/browsertests/rehbock_stufen_regeln.js
const R=require('../testordner/seiten/rehbock-stufen.js');
const N=40000,seeds=[];for(let i=0;i<N;i++)seeds.push((Math.imul(i+1,2654435761)^0x5bd1e995)>>>0);
let ok=true;const chk=(c,t)=>{if(!c){ok=false;console.log('FEHLER:',t)}};
// 1. nie zurück zwischen Jahr 1 und 7, ab 7 bleibt Sechser (Achter ab 8 → Sechser)
let rueck=0,nS=0,nA=0;
for(const s of seeds){let prev=-1;for(let a=1;a<=12;a++){const t=R.stufe(s,a).stufe;if(a<=7&&t<prev){rueck++}prev=t}}
chk(rueck===0,'Stufe fällt zwischen Jahr 1 und 7: '+rueck);
for(const s of seeds){const t6=R.stufe(s,6).stufe;for(let a=7;a<=12;a++){const t=R.stufe(s,a).stufe;if(t6===2&&t!==2&&t!==3)chk(false,'alter Sechser verliert Stufe '+s);if(a>=8&&t===3)chk(false,'Achter ab 8 nicht zurückgesetzt')}}
// 2. Verteilung je Alter und Stärke
const klassen=[['schwach',0,.33],['mittel',.33,.66],['stark',.66,1.01]],tab={};
for(const s of seeds){const g=R.erbe(s);for(const a of [1,2,3,4,6,9]){const st=g.staerke,k=klassen.find(k=>st>=k[1]&&st<k[2])[0],key=a+'|'+k;const t=R.stufe(s,a);(tab[key]=tab[key]||[0,0,0,0,0])[t.stufe]++;tab[key][4]++}}
console.log('Alter | Stärke  | Spießer  Gabler  Sechser  Achter  (Anteile in %)');
for(const a of [1,2,3,4,6,9])for(const k of klassen){const v=tab[a+'|'+k[0]];console.log(String(a).padStart(5),'|',k[0].padEnd(7),'|',v.slice(0,4).map(x=>(100*x/v[4]).toFixed(1).padStart(7)).join(' '))}
const alle={};for(const s of seeds)for(const a of [1,2,3,4,5,6,9]){const t=R.stufe(s,a);(alle[a]=alle[a]||[0,0,0,0,0])[t.stufe]++;alle[a][4]++}
console.log('\nAlter | alle Böcke: Spießer Gabler Sechser Achter');for(const a in alle)console.log(String(a).padStart(5),'|',alle[a].slice(0,4).map(x=>(100*x/alle[a][4]).toFixed(1).padStart(7)).join(' '));
// 3. Achter ≈ 1/60 der Sechser (Jahr 4); Vordergabler ≈ 80 % der Gabler (Jahr 2)
let sech=0,ach=0,gab=0,vor=0;for(const s of seeds){const t=R.stufe(s,4);if(t.stufe>=2){sech++;if(t.stufe===3)ach++}const u=R.stufe(s,2);if(u.stufe===1){gab++;if(u.typ==='vorder')vor++}}
console.log('\nAchter unter Sechsern (Jahr 4): '+ach+' von '+sech+' = 1 von '+(sech/ach).toFixed(1));console.log('Vordergabler unter Gablern (Jahr 2): '+(100*vor/gab).toFixed(1)+' %');
chk(Math.abs(sech/ach-60)<8,'Achter nicht ca. 1 von 60');chk(Math.abs(vor/gab-.8)<.02,'Vordergabler nicht ca. 80 %');
// 4. gleicher Seed = gleicher Bock: Gablertyp und Achter-Anlage ändern sich nie mit dem Alter
for(const s of seeds.slice(0,5000)){const a=R.stufe(s,2),b=R.stufe(s,6);chk(a.achterAnlage===b.achterAnlage,'Achter-Anlage wechselt');if(a.typ&&b.typ)chk(a.typ===b.typ,'Gablertyp wechselt')}
// 5. Rückgang Alter
for(const a of [5,6,7,8,9,10,12]){const t=R.stufe(5,a);console.log('Alter',a,': Rückgang Masse',Math.round(t.rueck*100)+' %, Länge ×'+t.lenF.toFixed(3)+', Dicke ×'+t.dickF.toFixed(3))}
console.log(ok?'\nALLES OK':'\nFEHLER');process.exit(ok?0:1);
