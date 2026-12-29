'use strict';
// ===================== Revier 6/6: Spielregeln – nur im Revier =====================
// Kaufen (Reviertafel, große Karte) · Grenzen · Hütte · fester Wildbestand, der auch weit weg weiterlebt · Schuss- und Bauregeln · Speicher.
// Wird nach allen Spiel-Skripten geladen und hängt sich wie diese an vorhandene Funktionen ({const _f=fn;fn=function(){…}}).
// Spielstand: ein eigenes Feld „revier“ im Spielstand → {v:2, b:[gekaufte Flächen], g:[[x,z,heimX,heimZ,Stück-Nummern…],…], f:Flurschaden (revier_flur.js), m:Fahrzeuge im Moor (revier_moor.js, darf fehlen), s:Orte der festen Hochsitze (revier_sitze.js, darf fehlen), z:1 = Wild für Gutsfelder und Moorfelder ist schon dazugekommen (fehlt in Ständen vor Revier 3), z:2 = dazu auch das zusätzliche Wild im Waldstück (Weihnachts-Update)}. Ein Stand mit v:1 (alte Karte) beginnt neu. SAVE_V/SAVE_MIGR bleiben unverändert.
REVIER.SPIEL=(()=>{
const R0=REVIER,B=R0.WELTB,BC=R0.BC,FLUR=R0.FLUR,$=id=>document.getElementById(id),S={g:[],stat:{}};
const frei=()=>started&&!ended&&!paused&&isIsle();
R0.SITZE.anschluss();
// ---------- Namen, Grundeinstellungen ----------
MAPS.insel.name='Revier Haasenbrück';MAPS.insel.sub='Hütte · Kanzel · Flächen kaufen';MAPS.insel.desc='Ein Revier auf dem Festland. Du startest mit einem Waldstück und kaufst Flächen dazu.';
TRAVEL[0]=['insel','Zurück zur Hütte','Revier Haasenbrück'];scene.fog.near=140;scene.fog.far=800;MAPS.insel.fog=[140,800];
// Immer Freie Jagd (keine Moduswahl): der Story-Modus hängt an der Insel
{const _w=TLMODUS_wahl;TLMODUS_wahl=function(fertig){TLMODUS.wahlOffen=false;fertig('frei')}}
// ---------- Speicher ----------
{const _c=saveCollect;saveCollect=function(){const s=_c.apply(this,arguments);try{s.revier={v:2,z:2,b:[...R0.besitz],g:gruppenPacken(),f:FLUR.packen(),m:R0.MOOR?R0.MOOR.packen():undefined,s:R0.SITZE.packen()}}catch(e){console.warn('Revier speichern',e)}return s}}
// Alter Stand (v:1, Karte aus Version 1): gekaufte Flächen, Wild, Hochsitze, Holzstapel und Futter lagen auf der alten Karte → neu beginnen. Geld, Waffen, Trophäen, Baupläne und was an der Hütte liegt bleiben.
const anHuette=o=>o&&Math.hypot(o.x-ISLE.lodge.x,o.z-ISLE.lodge.z)<45;
function altWeg(b){if(!b||!b.revier||b.revier.v===2)return false;b.revier=null;b.wild=null;if(!anHuette(b.quad))b.quad=null;b.wegpunkte={n:1,list:[]};if(b.bauen&&typeof b.bauen==='object')b.bauen=Object.assign({},b.bauen,{obj:[],stapel:(Array.isArray(b.bauen.stapel)?b.bauen.stapel:[]).filter(anHuette)});if(b.kirrung&&typeof b.kirrung==='object')b.kirrung=Object.assign({},b.kirrung,{stellen:[],trog:[],salz:false,ware:(Array.isArray(b.kirrung.ware)?b.kirrung.ware:[]).filter(anHuette)});return true}
function laden(o){if(o&&o.v!==2)o=null;R0.besitz.clear();R0.besitz.add('wald');if(o&&Array.isArray(o.b))for(const id of o.b)if(R0.BY[id])R0.besitz.add(id);S.g=[];S.umT=S.moorT=S.schT=S.zugTag=null;const da=new Set();S.boT=S.waldNeu=null;S.vorn.clear();S.sah.clear();S.vornN=S.sahN=0;if(!o)WB.start();   // neues Revier: Bestand mit den Mengen von oben
  else{if(!o.z)for(const a in ZUWACHS)WB.startArt(a,ZUWACHS[a],JL.abs());   // Stand vor Revier 3: das Wild der neuen Flächen kommt einmal dazu
    if(!(o.z>=2))waldWild()}                                                 // Stand vor dem Weihnachts-Update: das zusätzliche Wild im Waldstück kommt einmal dazu
  if(o&&Array.isArray(o.g))for(const r of o.g){if(!Array.isArray(r)||r.length<5||!r.slice(0,4).every(Number.isFinite))continue;const ids=r.slice(4).filter(i=>WB.stueck(i)&&!da.has(i));ids.forEach(i=>da.add(i));if(ids.length)S.g.push(neueGruppe(ids,r[0],r[1],r[2],r[3]))}
  FLUR.laden(o&&o.f);if(R0.MOOR)R0.MOOR.laden(o&&o.m);abgleich();if(B.fertig)B.grenzen();tafelMalen()}
{const _a=saveApply;saveApply=function(s){let neu=false;try{neu=altWeg(SAVE.base);if(s&&s!==SAVE.base)neu=altWeg(s)||neu}catch(e){console.warn('Alter Revier-Stand',e)}FLUR.laedt=true;let r;try{r=_a.apply(this,arguments)}finally{FLUR.laedt=false}try{laden(SAVE.base&&SAVE.base.revier)}catch(e){console.error('Revier laden',e)}
  if(neu){let ab=0;const w=setInterval(()=>{if(!frei()||!SAVE.gateDone||!B.erst)return;if(!ab){ab=performance.now();saveSoon('revier')}if(performance.now()-ab<6000)return;clearInterval(w);msg('Neue Karte – dein Revier beginnt neu',7)},500)}return r}}
{const _b=saveBegin;saveBegin=function(save){const r=_b.apply(this,arguments);if(!save)laden(null);return r}}
// ---------- Wildbestand: Arten und Mengen für dieses Revier ----------
// Rotwild lebt im Rotwild-Wald, zur Brunft (September/Oktober) zieht viel davon auf die Waldwiese
const ZUWACHS={d:20,h:15,s:7,f:4};                                          // Revier 3: so viel Wild kam mit Gutsfeldern und Moorfeldern dazu (228 → 274, +20 %)
// Weihnachts-Update: so viele Stücke kamen im Waldstück (Startfläche) dazu: Rehwild 17 → 30, Sauen 4 → 9, Füchse 4 → 8. Startmengen, Obergrenzen K und HEIM.wald unten enthalten sie schon.
const WALD_PLUS={h:13,s:5,f:4};
// Alter Stand: die neuen Stücke bekommen ihre Heimat fest im Waldstück (S.waldNeu, siehe abgleich), andere Flächen geben nichts ab. Ist der Bestand über den Start hinaus gewachsen, kommen entsprechend mehr dazu, damit die Anteile stimmen.
function waldWild(){S.waldNeu=new Set();const t=JL.abs();for(const a in WALD_PLUS){const alt=new Set(WB.S.l.map(x=>x.id));let n=0;for(const x of WB.S.l)if(x.a===a)n++;WB.startArt(a,Math.max(WALD_PLUS[a],Math.round(n*WALD_PLUS[a]/(WB.ART[a].start-WALD_PLUS[a]))),t);for(const x of WB.S.l)if(!alt.has(x.id))S.waldNeu.add(x.id)}}
Object.assign(WB.ART.r,{start:38,K:56});Object.assign(WB.ART.d,{start:46,K:70});Object.assign(WB.ART.h,{start:116,K:165});Object.assign(WB.ART.s,{start:70,K:105});Object.assign(WB.ART.f,{start:26,K:40});
// Gewicht je Art und Gebiet: so verteilen sich die Stücke ('' = fremdes Land ringsum). Im Sommer stehen Sauen im hohen Mais der Feldflur und am Mais der Moorfelder.
const HEIM={h:{stadt:32,feld:20,wald:30,rotwild:4,moor:2,guts:7,moorfeld:8,'':11},s:{moor:47,wald:9,feld:3,rotwild:3,guts:4,moorfeld:1,'':3},d:{feld:20,rotwild:6,guts:20},f:{stadt:8,wald:8,feld:2,moor:2,guts:1,moorfeld:3,'':2},r:{rotwild:100}};
const MAISSAUEN=9,FELDSAUEN=4,SOMMERREHE=5;                                // Juli bis September: Sauen zusätzlich in Feldflur und Moorfeldern (dann weniger im Moor); Mai bis September mehr Rehwild in den Moorfeldern
const anteil=a=>{const h=Object.assign({},HEIM[a]||HEIM.h);if(a==='s'&&B.maisHoch&&B.maisHoch()){h.feld+=MAISSAUEN;h.moorfeld+=FELDSAUEN;h.moor-=MAISSAUEN+FELDSAUEN}if(a==='h'&&JL.monat>=5&&JL.monat<=9){h.moorfeld+=SOMMERREHE;h['']-=SOMMERREHE}return h};
const brunft=()=>JL.monat===9||JL.monat===10,WW=R0.WALDWIESE,brunftD=()=>JL.monat===10||JL.monat===11,BW=R0.BRUNFTWIESE,inBW=(x,z)=>Math.hypot((x-BW.x)/BW.rx,(z-BW.z)/BW.rz);
const rnd=Math.random,ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const gesperrt=(x,z,m)=>!!R0.lotAn(x,z,m==null?3:m)||!R0.drin(x,z)||R0.belag(x,z)===BC.WASSER||R0.strasseAn(x,z,1)||Math.hypot(x-ISLE.lodge.x-5,z-ISLE.lodge.z)<34;
const phase=()=>typeof TD!=='undefined'?tdPhaseOf(TD.min):'abend';
const gebiet=(x,z)=>{const f=R0.flaeche(x,z);return f?f.id:''};
// Stücke je Gebiet zählen (nach der Heimat ihrer Gruppe)
function zaehlen(a){const n={wald:0,feld:0,stadt:0,moor:0,rotwild:0,guts:0,moorfeld:0,'':0};for(const g of S.g)if(!a||g.a===a)n[gebiet(g.hx,g.hz)]+=g.ids.length;return n}
// Platz für eine neue Heimat: das Gebiet, dem nach der Tabelle am meisten fehlt
function heimIn(id){const f=R0.BY[id],K=R0.KARTE,b=f?f.b:{x0:Math.min(...K.map(q=>q[0])),x1:Math.max(...K.map(q=>q[0])),z0:Math.min(...K.map(q=>q[1])),z1:Math.max(...K.map(q=>q[1]))};let w=null;
  for(let n=0;n<160;n++){const x=b.x0+rnd()*(b.x1-b.x0),z=b.z0+rnd()*(b.z1-b.z0);if(gebiet(x,z)!==id||gesperrt(x,z,10)||Math.hypot(x-ISLE.lodge.x,z-ISLE.lodge.z)<75)continue;w=[x,z];if(!f||[[32,0],[-32,0],[0,32],[0,-32]].every(([p,q])=>gebiet(x+p,z+q)===id))break}
  return w||[f?f.mx:0,f?f.mz:0]}
function fehlt(a,n){n=n||zaehlen(a);const h=anteil(a);let s=0,N=0,b=null,bd=-1e9;for(const k in h)s+=h[k];for(const k in n)N+=n[k];for(const k in h){const d=h[k]/s*(N+1)-n[k]+rnd()*.5;if(d>bd){bd=d;b=k}}return b}
function heim(a){return heimIn(fehlt(a))}
const benannt=g=>g.ids.some(i=>{try{return !!(WB.S.schutz&&WB.S.schutz(WB.stueck(i)))}catch(e){return false}});
// Gruppen umziehen lassen, wenn ein Gebiet deutlich zu viel hat (alte Stände, neue Jahreszeit). Es verschwindet kein Stück; Gruppen mit benannten Stücken bleiben, wo sie sind.
function umziehen(){for(const a of WB.ARTEN){const h=anteil(a);let s=0;for(const k in h)s+=h[k];for(let n=0;n<60;n++){const z=zaehlen(a);let N=0;for(const k in z)N+=z[k];let von=null,md=0;for(const k in z){const d=z[k]-(h[k]||0)/s*N,tol=h[k]?1.5:0;if(d>tol&&d>md){md=d;von=k}}if(von==null)break;const nach=fehlt(a,z),luecke=(h[nach]||0)/s*N-z[nach];if(nach===von)break;   // nur umziehen, wenn die Verteilung dadurch besser wird (sonst Hin und Her)
    const st=g=>{const x=WB.stueck(g.ids[0]);return a==='s'&&x&&WB.kk(x,JL.abs())==='keiler'?x.s||0:0},L=S.g.filter(g=>g.a===a&&!g.fest&&gebiet(g.hx,g.hz)===von&&g.ids.length<md+luecke&&!benannt(g)).sort((p,q)=>st(p)-st(q)||p.ids.length-q.ids.length);
    const g=L[0];if(!g)break;const [x,y]=heimIn(nach);g.hx=x;g.hz=y;if(g.da)g.t=0;else{const q=platz(g);g.x=g.zx=q[0];g.z=g.zz=q[1]}}}}
// Guter Platz zur Tageszeit: tags Einstand (Wald, Gehölz, hoher Mais), sonst Äsung
function platz(g){if(g.a==='r'&&brunft()&&Math.hypot(g.hx-WW.x,g.hz-WW.z)<330&&rnd()<(phase()==='tag'?.3:.82))for(let n=0;n<30;n++){const x=WW.x+(rnd()-.5)*2*WW.rx,z=WW.z+(rnd()-.5)*2*WW.rz;if(R0.wieseR(x,z)<.9&&landOK(x,z)&&R0.waldAn(x,z)<.5)return [x,z]}
  // Damwild-Brunft: Oktober und November sammelt sich das Damwild der Gutsfelder auf der Brunftwiese
  if(g.a==='d'&&brunftD()&&gebiet(g.hx,g.hz)==='guts'&&rnd()<(phase()==='tag'?.4:.85))for(let n=0;n<40;n++){const x=BW.x+(rnd()-.5)*2*BW.rx,z=BW.z+(rnd()-.5)*2*BW.rz;if(inBW(x,z)<1&&landOK(x,z)&&!gesperrt(x,z,5)&&R0.waldAn(x,z)<.5&&R0.wegAbst(x,z)>8)return [x,z]}
  // Rotwild wechselt abends und nachts manchmal aus dem Rotwild-Wald auf die Gutsfelder
  if(g.a==='r'&&!brunft()&&phase()!=='tag'&&phase()!=='morgen'&&rnd()<.2)for(let n=0;n<40;n++){const x=g.hx+(rnd()-.5)*560,z=-290-rnd()*150;if(gebiet(x,z)==='guts'&&Math.hypot(x-g.hx,z-g.hz)<340&&landOK(x,z)&&R0.waldAn(x,z)<.45&&R0.wegAbst(x,z)>12)return [x,z]}
  const tag=phase()==='tag',a=g.a,mais=B.maisHoch&&B.maisHoch(),hg=gebiet(g.hx,g.hz);let best=null,bw=-1e9;
  if(a==='h'&&hg==='wald'||a==='r'&&hg==='rotwild'&&!brunft()){const q=austritt(g,hg);if(q)return q}
  for(let n=0;n<26;n++){const an=rnd()*6.28,d=20+rnd()*(a==='f'?230:190),x=g.hx+Math.cos(an)*d,z=g.hz+Math.sin(an)*d;if(gesperrt(x,z,a==='f'||a==='h'?5:14)||!landOK(x,z))continue;const f=R0.waldAn(x,z),b=R0.belag(x,z),F=R0.ackerAn(x,z),ar=F?F.art:null;if(R0.wegAbst(x,z)<3)continue;let w=rnd()*.5;const gb=gebiet(x,z);if(gb!==hg)w-=a==='r'?(gb==='stadt'?9:.9):.75;if(hg==='stadt'&&tag&&f<.55&&b!==BC.HECKE)w-=1.2;if(hg==='stadt'&&!tag&&(b===BC.GARTEN||R0.lotAn(x,z,45)))w+=a==='f'?.6:.25;
    if(F&&!B.fruchtStand(F,JL.monat).voll)w-=tag?.9:.55;   // abgeerntet: keine Deckung mehr
    if(tag){w+=f>.6?1.2:F&&F.art==='mais'&&mais?(a==='s'?2.2:.9):b===BC.HECKE?.7:0;if(tag&&a==='r'&&R0.dickung(x,z)>.6)w+=.5;if(R0.SCHILF.an(x,z))w+=a==='s'?1.9:a==='h'?.5:0;   // Schilf ist die beste Deckung im Moor
    }else{w+=f<.45?1:0;if(b>=BC.WIESE&&b<80)w+=a==='s'?.3:.7;if(ar==='mais')w+=a==='s'?.9:mais?.1:.3;else if(ar)w+=a==='f'?.4:.45;if(a==='r'&&R0.wieseR(x,z)<.9)w+=.6;if(ISLE.kanz.some(k=>isleClEll(k.cl,x,z)<.9))w+=.5}
    w-=d/600;if(w>bw){bw=w;best=[x,z]}}return best||[g.hx,g.hz]}
// Im Blick der Kanzel Waldlichtung (alte Lichtung, Eichenlichtung, Schneise dazwischen und hinten die Birkenlichtung) stehen höchstens VORN_MAX Stücke zugleich, der Rest verteilt sich im Waldstück. So sieht man beim Ansitz meist zwei bis fünf Stück und kein Gedränge.
// VORN_ZIEL: Waren bei diesem Ansitz schon so viele Stücke vor der Kanzel, zieht vorerst nichts Neues dorthin (S.vorn = Gruppen, S.vornN = Stücke; neu gezählt mit jeder Tageszeit und jedem neuen Ansitz).
S.vorn=new Set();S.vornN=0;S.sah=new Set();S.sahN=0;   // sah: Gruppen, die wirklich offen vor der Kanzel standen
const VORN_MAX=2,VORN_ZIEL=4,vorn=(x,z)=>x>-130&&x<120&&z>-122&&z<-40||x>100&&x<192&&z>-70&&z<62;
{const _p=platz;platz=function(g){let q=_p(g);if(!vorn(q[0],q[1]))return q;let k=g.ids.length;for(const e of S.g)if(e!==g&&(vorn(e.zx,e.zz)||e.da&&vorn(e.x,e.z)))k+=e.ids.length;if(S.vorn.has(g)||S.vornN<VORN_ZIEL&&(k<=VORN_MAX||k===g.ids.length))return q;
  g.aus=null;for(let n=0;n<14;n++){q=_p(g);if(!vorn(q[0],q[1]))return q;g.aus=null}
  for(let n=0;n<60;n++){const an=rnd()*6.28,d=60+rnd()*160,x=g.hx+Math.cos(an)*d,z=g.hz+Math.sin(an)*d;if(!vorn(x,z)&&gebiet(x,z)===gebiet(g.hx,g.hz)&&landOK(x,z)&&!gesperrt(x,z,14)&&R0.wegAbst(x,z)>5)return [x,z]}return q}}
function neueGruppe(ids,x,z,hx,hz){const s=WB.stueck(ids[0]);return {ids,a:s?s.a:'h',x,z,hx,hz,zx:x,zz:z,t:rnd()*90,da:false,l:null}}
const gruppenPacken=()=>{lageLesen();const da=new Set();return S.g.map(g=>[g.x,g.z,g.hx,g.hz].map(v=>Math.round(v)).concat(g.ids.filter(i=>WB.stueck(i)&&!da.has(i)&&da.add(i)))).filter(r=>r.length>4)};
// Bestand und Gruppen abgleichen: Tote raus, Junge zur Mutter, Neue in passende Gruppen
function abgleich(){const wo=new Map();for(const g of S.g){g.ids=g.ids.filter(i=>WB.stueck(i)&&!wo.has(i));for(const i of g.ids)wo.set(i,g)}S.g=S.g.filter(g=>g.ids.length);
  const los=WB.S.l.filter(x=>!wo.has(x.id)),t=typeof JL!=='undefined'?JL.abs():20;const rest=[];
  for(const x of los){const g=x.m&&wo.get(x.m);if(g&&WB.jg(x,t)===0){g.ids.push(x.id);wo.set(x.id,g)}else rest.push(x)}
  const neu=(L)=>{const [hx,hz]=S.waldNeu&&S.waldNeu.has(L[0].id)?heimIn('wald'):heim(L[0].a),g=neueGruppe(L.map(x=>x.id),hx,hz,hx,hz),p=platz(g);g.x=g.zx=p[0];g.z=g.zz=p[1];S.g.push(g);for(const x of L)wo.set(x.id,g)};
  for(const a of WB.ARTEN){let L=rest.filter(x=>x.a===a);if(!L.length)continue;const kk=x=>WB.kk(x,t),nimm=(f,n)=>{const o=[];L=L.filter(x=>o.length<n&&f(x)?(o.push(x),false):true);return o};
    const mutter={h:'ricke',d:'damtier',s:'bache',r:'alttier'}[a],allein={h:['rehbock'],d:[],s:['keiler'],f:['fuchs'],r:[]}[a]||[];
    let M;while(mutter&&(M=nimm(x=>kk(x)===mutter,a==='h'?1:a==='s'?ri(1,2):ri(2,3))).length){const G=M.slice();for(const m of M)G.push(...nimm(x=>x.m===m.id&&WB.jg(x,t)<=1&&kk(x)!=='rehbock',8));if(a==='s')G.push(...nimm(x=>kk(x)==='ueberl',ri(0,3)));if(a==='d')G.push(...nimm(x=>kk(x)==='damschmaltier',ri(1,2)));if(a==='r')G.push(...nimm(x=>kk(x)==='schmaltier',ri(0,2)),...(brunft()?nimm(x=>kk(x)==='hirsch',1):[]));neu(G)}
    let n=0;while(L.length&&n++<200){const x=L[0];if(allein.includes(kk(x))||a==='f'){neu(nimm(q=>q===x,1))}else if(kk(x)==='damhirsch'||kk(x)==='hirsch')neu(nimm(q=>kk(q)===kk(x),brunft()&&kk(x)==='hirsch'?1:ri(1,3)));else neu(nimm(q=>kk(q)===kk(x),a==='s'?ri(2,5):ri(1,2)))}}
  if(S.umT!==t){S.umT=t;umziehen()}moorSauen(t);teilen(t);starkeSchaufler(t);reifeBoecke(t);S.waldNeu=null}
// Im Moor stehen die starken Sauen: die stärksten Keiler und ihre Gruppen bekommen dort ihre Heimat
function moorSauen(t){if(S.moorT===t)return;S.moorT=t;const st=g=>{const x=WB.stueck(g.ids[0]);return x&&WB.kk(x,t)==='keiler'?x.s||0:-1},K=S.g.filter(g=>g.a==='s'&&st(g)>=0).sort((a,b)=>st(b)-st(a));K.forEach((g,i)=>{const im=R0.imMoor(g.hx,g.hz),soll=i<K.length*.6;if(soll&&!im&&!benannt(g))for(let n=0;n<40;n++){const x=-60+rnd()*470,z=380+rnd()*350;if(R0.imMoor(x,z)&&!gesperrt(x,z,10)){g.hx=x;g.hz=z;if(!g.da){const p=platz(g);g.x=g.zx=p[0];g.z=g.zz=p[1]}break}}})}
// Auf den Gutsfeldern stehen die starken Schaufler: sie tauschen die Heimat mit schwächeren Damhirschen, sonst mit kleinen Kahlwild-Gruppen (die Verteilung bleibt gleich)
function starkeSchaufler(t){if(S.schT===t)return;S.schT=t;const st=g=>Math.max(...g.ids.map(i=>{const x=WB.stueck(i);return x&&WB.kk(x,t)==='damhirsch'?WB.stufe(x,t)+x.s/200:-1})),K=S.g.filter(g=>g.a==='d'&&st(g)>=0&&!benannt(g)).sort((a,b)=>st(b)-st(a)),G=g=>gebiet(g.hx,g.hz)==='guts',n=Math.ceil(K.length*.5),oben=K.slice(0,n).filter(g=>!G(g)),unten=K.slice(n).filter(G).reverse().concat(S.g.filter(g=>g.a==='d'&&st(g)<0&&!benannt(g)&&G(g)).sort((a,b)=>a.ids.length-b.ids.length).slice(0,-3));
  for(const g of oben){const q=unten.shift();if(!q)break;[g.hx,g.hz,q.hx,q.hz]=[q.hx,q.hz,g.hx,g.hz];for(const e of [g,q])if(e.da)e.t=0;else{const p=platz(e);e.x=e.zx=p[0];e.z=e.zz=p[1]}}}
// Im Waldstück stehen immer ein paar reife Böcke (ab 5 Jahren): fehlen sie, tauscht ein reifer Bock von anderswo die Heimat mit einem jüngeren. Die Zahl je Fläche bleibt gleich.
function reifeBoecke(t){if(S.boT===t)return;S.boT=t;const al=g=>{const x=g.ids.length===1&&WB.stueck(g.ids[0]);return x&&WB.kk(x,t)==='rehbock'?(t-x.b)/12:0},W=g=>gebiet(g.hx,g.hz)==='wald',B0=S.g.filter(g=>g.a==='h'&&al(g)>0),jung=B0.filter(g=>W(g)&&al(g)<5&&!benannt(g)).sort((a,b)=>al(a)-al(b)),reif=B0.filter(g=>!W(g)&&al(g)>=5&&!g.da&&!benannt(g));
  for(let n=B0.filter(g=>W(g)&&al(g)>=5).length;n<3;n++){const g=reif.shift(),q=jung.shift();if(!g||!q)break;[g.hx,g.hz,q.hx,q.hz]=[q.hx,q.hz,g.hx,g.hz];for(const e of [g,q])if(e.da)e.t=0;else{const p=platz(e);e.x=e.zx=p[0];e.z=e.zz=p[1]}}}
// Rehwild im Waldstück tritt morgens und abends auf Lichtungen und Schneisen aus (nachts seltener), Rotwild im Rotwild-Wald manchmal
const FREI={wald:[...ISLE.kanz.map(k=>k.cl),...R0.LICHTUNGEN.filter(l=>l.f==='wald')],rotwild:R0.LICHTUNGEN.filter(l=>l.f==='rotwild')};
function austritt(g,ge){const p=phase();if(p!=='tag'&&g.aus===p&&gebiet(g.zx,g.zz)===ge&&R0.waldAn(g.zx,g.zz)<.45)for(let n=0;n<12;n++){const x=g.zx+(rnd()-.5)*30,z=g.zz+(rnd()-.5)*30;if(gebiet(x,z)===ge&&R0.waldAn(x,z)<.45&&landOK(x,z)&&!gesperrt(x,z,5)&&R0.wegAbst(x,z)>5)return [x,z]}   // steht schon draußen: äst dort weiter, statt durchs Revier zu ziehen
  g.aus=p;if(p==='tag'||rnd()>(g.a==='h'?(p==='nacht'?.35:.8):.4))return null;const near=(x,z)=>Math.hypot(x-g.hx,z-g.hz)<260,L=FREI[ge].filter(l=>near(l.x,l.z)),W=R0.SCHNEISEN.filter(s=>s.f===ge&&!s.hals);
  for(let n=0;n<40;n++){let x,z;if(L.length&&rnd()<.68){const l=L[Math.floor(rnd()*L.length)],an=rnd()*6.28,r=.25+rnd()*.7;x=l.x+Math.cos(an)*l.rx*r;z=l.z+Math.sin(an)*l.rz*r}else{const l=W[Math.floor(rnd()*W.length)].l,q=l[Math.floor(rnd()*l.length)];x=q[0]+(rnd()-.5)*8;z=q[1]+(rnd()-.5)*8;if(!near(x,z))continue}
    if(gebiet(x,z)===ge&&R0.waldAn(x,z)<.45&&landOK(x,z)&&!gesperrt(x,z,5)&&R0.wegAbst(x,z)>5)return [x,z]}return null}
// ---------- Zug der Sauen: abends auf festen Wechseln (R0.WECHSEL) aus dem Moor in Mais und Weizen, vor dem Morgen zurück ----------
// g.zug={w,l:Wegpunkte,i,ab:Startminute seit 18 Uhr,frisst,heim}. Steht nicht im Spielstand: nach dem Laden wird neu geplant und passend zur Uhrzeit eingesetzt.
const ZUG_AB=1080,ZUG_HEIM=1610,zugMin=()=>TD.min<ZUG_AB?TD.min+1440:TD.min;   // gerechnet in Minuten ab 18 Uhr (1080); 1610 = 2:50 Uhr
const wechselAn=w=>{const F=R0.FELDER.find(f=>f.id===w.feld),m=JL.monat;return F.art==='mais'?m>=7&&m<=9:m>=5&&m<=7&&B.fruchtStand(F,m).voll};
const feldPunkt=w=>{const e=w.l[w.l.length-1],F=w.F||(w.F=R0.FELDER.find(f=>f.id===w.feld));for(let n=0;n<40;n++){const an=rnd()*6.28,d=6+rnd()*64,x=e[0]+Math.cos(an)*d,z=e[1]+Math.sin(an)*d;if(R0.ackerAn(x,z)===F)return [x,z]}return e};
function zugPlanen(){const m=zugMin(),nachts=TD.min>=ZUG_AB||TD.min<ZUG_HEIM-1440,tag=TD.min>=ZUG_AB?TD.tag:TD.tag-1;if(!nachts||S.zugTag===tag)return;S.zugTag=tag;const W=R0.WECHSEL.filter(wechselAn),voll=W.length>0,L=S.g.filter(g=>g.a==='s'&&!g.zug&&!g.bau&&['moor','moorfeld'].includes(gebiet(g.hx,g.hz))).sort(()=>rnd()-.5);let n=0;const max=voll?20:4;   // Stücke, die in dieser Nacht ziehen
  for(const g of L){if(n+g.ids.length>max+2)continue;const Q=voll?W:R0.WECHSEL,w=Q[Math.floor(rnd()*Q.length)];if(Math.hypot(g.hx-w.l[0][0],g.hz-w.l[0][1])>420)continue;n+=g.ids.length;g.zug={w,l:w.l,i:0,ab:ZUG_AB+rnd()*75};g.weg=g.futter=false;g.eil=g.ruf=0;
    if(m>g.zug.ab+90&&!g.da){const q=feldPunkt(w);g.x=g.zx=q[0];g.z=g.zz=q[1];g.zug.frisst=true;g.zug.i=1e9;g.t=60+rnd()*80}if(n>=max)break}}
const zugZiel=(g,x,z,r)=>{g.zx=x;g.zz=z;if(g.da)for(const a of animals)if(a.rvG===g&&lebt(a)&&!a.wounded&&(a.state==='graze'||a.state==='walk')){const v=nahe(g,r);a.home=v.clone();a.target=v;a.state='walk'}};
function zugTakt(g,dt){const Z=g.zug,m=zugMin(),flucht=g.da&&animals.some(a=>a.rvG===g&&lebt(a)&&a.state==='flee');
  if(flucht||m>=1440+480&&!Z.heim){g.zug=null;g.t=flucht?90:0;g.zx=g.hx;g.zz=g.hz;if(!g.da){g.x=g.hx;g.z=g.hz}return}                        // gestört: zurück ins Moor
  if(!Z.heim&&m>=ZUG_HEIM){Z.heim=true;Z.frisst=false;Z.l=Z.w.l.slice().reverse();Z.i=0;Z.neu=true}
  if(Z.frisst){if((g.t-=dt)<=0){g.t=60+rnd()*90;const q=feldPunkt(Z.w);zugZiel(g,q[0],q[1],14)}return}
  if(!Z.heim&&m<Z.ab)return void(Z.wart||(Z.wart=1,g.zx=g.x,g.zz=g.z));
  if(Z.heim&&!g.da&&m>1440+300){g.x=g.hx;g.z=g.hz;g.zug=null;g.t=0;return}                                       // Uhr wurde vorgestellt: alle sind längst zurück
  const n=Z.l.length;if(Z.i<n&&!Z.neu&&Z.los){const p=Z.l[Z.i];if(Math.hypot(g.x-p[0],g.z-p[1])<(g.da?8:4)){Z.i++;Z.neu=true}}
  if(!Z.los){Z.los=Z.neu=true;if(!Z.heim){let b=0,bd=1e9;Z.l.slice(0,3).forEach((p,i)=>{const d=Math.hypot(g.x-p[0],g.z-p[1]);if(d<bd){bd=d;b=i}});Z.i=b}}
  if(Z.i>=n){if(Z.heim){g.zug=null;g.t=0}else{Z.frisst=true;g.t=0}return}
  if(Z.neu||(Z.t=(Z.t||0)+dt)>12){Z.neu=false;Z.t=0;zugZiel(g,Z.l[Z.i][0],Z.l[Z.i][1],3)}}
// Zu große Gruppen teilen (sonst passen sie nie ins sichtbare Wild): jedes Muttertier behält seine Jungen dieses Jahres, der Rest zieht als neue Gruppe los
const GMAX={h:4,d:7,s:9,f:3,r:6};
function teilen(t){for(const g of S.g.slice()){if(g.bau)continue;let q=g;while(q&&q.ids.length>(GMAX[q.a]||6)){const M=q.ids.map(i=>WB.stueck(i)),jung=x=>WB.jg(x,t)===0&&M.some(m=>m.id===x.m)&&!M.some(j=>j.m===x.id),E=M.filter(x=>!jung(x)).map(x=>[x,...M.filter(j=>j.m===x.id&&jung(j))]);
    const A=[],R=[];for(const e of E)(A.length&&A.length+e.length>(GMAX[q.a]||6)?R:A).push(...e);if(!R.length)break;
    q.ids=A.map(x=>x.id);const [hx,hz]=heim(q.a),n=neueGruppe(R.map(x=>x.id),q.x,q.z,hx,hz);n.t=0;S.g.push(n);q=n}}}
WB.nach(()=>{if(S.an)abgleich()});
// Neuer Monat: Rotwild zieht um (Brunft); steht ein Feld nicht mehr, verlässt das Wild es sofort
JL.onMonat(()=>{abgleich();for(const g of S.g){if(g.a==='r')g.t=Math.min(g.t,rnd()*20);const F=R0.ackerAn(g.x,g.z)||R0.ackerAn(g.zx,g.zz);if(F&&!B.fruchtStand(F,JL.monat).voll){g.t=0;if(!g.da){const q=platz(g);g.x=g.zx=q[0];g.z=g.zz=q[1]}}}});
// Damhirsch-Schaufeln: Die Vorbereitung fürs Fegen/Bast (geweihwuchs.js, ca. 60 ms je Stück) hängt nur an der Schaufelform → einmal rechnen und merken.
if(typeof GWW!=='undefined'){const _p=GWW.WG.prep,MERK=new Map();GWW.WG.prep=function(P,I,sd,ax,opt){if(!opt||!opt.schaufel)return _p.apply(this,arguments);let k=P.length+'|'+I.length;for(let i=0;i<12;i++)k+='|'+P[Math.floor(P.length*i/12)].toFixed(4);let W=MERK.get(k);if(!W)MERK.set(k,W=_p.apply(this,arguments));return W}}
// alle Schaufelformen vorab rechnen, solange das Ladebild steht (gleiche Startregel wie damTeile() in geweihfell.js)
{let L=null;const w=setInterval(()=>{if(typeof DSS==='undefined'||!DSS.ready||typeof GWW==='undefined')return;if(!L){L=[];const d=DSS.data;for(const t of Object.values(d.byT))for(const H of t)if(H&&H.geo&&H.ansatz)L.push(H)}
  const t0=performance.now();while(L.length&&performance.now()-t0<40){const H=L.pop(),P=H.geo.attributes.position.array,ap=H.ansatz.pos,ad=new THREE.Vector3(...H.ansatz.dir).normalize(),h=(x,y,z)=>-((x-ap[0])*ad.x+(y-ap[1])*ad.y+(z-ap[2])*ad.z);let m=1e9;for(let i=0;i<P.length;i+=3)m=Math.min(m,h(P[i],P[i+1],P[i+2]));
    try{GWW.WG.prep(P,H.geo.index.array,(i,x,y,z)=>{const v=h(x,y,z)-m;return v<.6?v:-1},()=>[-ad.x,-ad.y,-ad.z],Object.assign({},GWW.PREP_O.damhirsch))}catch(e){console.warn('Schaufeln vorbereiten',e)}}
  if(!L.length){clearInterval(w);S.vorgebaut=Math.round(performance.now());
    // je ein Damhirsch und Rothirsch zur Probe bauen, solange das Ladebild steht: das erste Stück kostet sonst mitten in der Fahrt ein Mehrfaches
    let n=0;const p=setInterval(()=>{if(!(GLBA.ready&&started&&SAVE.gateDone&&WB.S.l.length))return;const kk=n%4===3?'hirsch':'damhirsch',x=WB.S.l.find(x=>WB.kk(x,JL.abs())===kk);if(x&&!bau){WB.S.q={[kk]:[x]};try{makeAnimal(kk)}catch(e){}finally{WB.S.q=null}}if(++n>=8)clearInterval(p)},60)}},30)}
// ---------- Wild in 3D holen und wieder wegpacken ----------
const lebt=a=>a&&!a.removed&&a.state!=='down';let wunsch=null;
{const _s=spawnPoint0;spawnPoint0=function(){if(wunsch)return new THREE.Vector3(wunsch[0],0,wunsch[1]);return isIsle()?null:_s.apply(this,arguments)}}
// das alte zufällige Erscheinen aus: Wild kommt nur noch aus den Gruppen
{const _p=pickGroup;pickGroup=function(){if(!isIsle())return _p.apply(this,arguments);const e=[];e.wbLeer=1;return e}}
WLICHT.weit=385;
// Hege-Knopf „Herbeirufen“: die Gruppe des Stücks kommt in die Nähe des Spielers (außer Sicht, im eigenen Revier)
{const _s=spawnGroup;spawnGroup=function(L){if(!isIsle()||wunsch||!L||!L.wbI||!L.wbI[0])return _s.apply(this,arguments);if(bau)return null;const id=L.wbI[0].id,g=S.g.find(g=>g.ids.includes(id)),p=PL.onFoot?PL:cam.position;if(!g)return null;
  let frei=WG.max;for(const a of animals)if(lebt(a))frei--;if(frei<1)return null;   // so viel Wild wie erlaubt ist schon da
  for(let n=0;n<90;n++){const an=rnd()*6.28,d=70+rnd()*110,x=p.x+Math.cos(an)*d,z=p.z+Math.sin(an)*d;if(!R0.eigen(x,z)||!landOK(x,z)||gesperrt(x,z,5)||n<60&&wgImBlick(x,z))continue;
    if(!g.da){g.x=g.zx=x;g.z=g.zz=z}g.t=150;g.eil=g.ruf=0;g.zug=null;g.futter=g.weg=false;if(erscheinen(g,x,z)&&bau.L.some(q=>q.id===id)){if(bau.L.length>frei)bau.L=bau.L.filter(q=>q.id===id);return true}bau=null;g.bau=false;return null}return null}}
// Wirkung des Futters an der nächsten Kirrung, vor der man gerade sitzt (je Wildart 0…1; null = kein Futter)
const KART={h:'reh',s:'sau',d:'dam',f:'fuchs',r:'rot'};
function futter(){if(typeof KIRRUNG==='undefined')return null;const z=isleSeatZone();let e=null,bd=1e9;if(!z)return null;
  for(const st of [null,...(KIRRUNG.stellen||[]).filter(s=>s.S&&s.S.kir)])KIRRUNG.mit(st,()=>{if(!KIRRUNG.amSitz())return;const q=KIRRUNG.stelle(),d=Math.hypot((z.kx||0)-q.x,(z.kz||0)-q.z);if(d<bd){bd=d;e=KIRRUNG.trog.length||KIRRUNG.salz?{w:KIRRUNG.wirkung(),reste:KIRRUNG.resteMenge()}:null}});return e}
// Auslosen wie in kirrung.js: bei Schlachtresten zuerst Füchse (nach Menge und Tageszeit, höchstens 5), sonst nach Wirkung des Futters; null = ohne Futter
function lockArt(ph){const F=futter();if(!F)return null;if(F.reste>.1&&animals.filter(a=>a.kk==='fuchs'&&lebt(a)).length<5&&rnd()<({nacht:.5,abend:.45,morgen:.4,tag:.12}[ph]||.35)*Math.min(1,.45+F.reste/2.5))return {fuchs:1};
  const b=Math.max(...Object.values(F.w));return b>.08&&rnd()<Math.min(.85,.15+.75*b)?F.w:null}
// Wild, das wieder verschwindet, gibt seine Skelett-Textur frei (sonst wächst der Grafikspeicher beim Hin- und Herlaufen); wird es doch noch gezeigt, legt three.js sie neu an
const KNOWN=new Set();
function aufraeumen(){for(const a of animals)KNOWN.add(a);for(const a of KNOWN){if(!a.removed&&animals.includes(a))continue;KNOWN.delete(a);if(a.g)a.g.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton&&o.skeleton.dispose)o.skeleton.dispose()})}}
function lageLesen(){const wo=new Map();for(const g of S.g){g.n=0;g.sx=g.sz=0;for(const i of g.ids)wo.set(i,g)}
  for(const a of animals){if(!lebt(a)||!a.wbI)continue;const g=wo.get(a.wbI.id);if(!g)continue;g.n++;g.sx+=a.g.position.x;g.sz+=a.g.position.z;a.rvG=g}
  for(const g of S.g){if(g.n){g.x=g.sx/g.n;g.z=g.sz/g.n;g.da=true}else g.da=false}}
const art=g=>{const t=JL.abs(),M=g.ids.map(i=>WB.stueck(i)).filter(Boolean),da=WB.imSpiel(),L=M.filter(x=>!da.has(x.id)&&!(x.a==='f'&&WB.alterM(x,t)<4)),rang={hirsch:2,ricke:0,damtier:0,bache:0,alttier:0,damhirsch:2,keiler:1,rehbock:2};
  // Reihenfolge: Muttertier, dann seine Jungtiere (so ordnet wildgruppen.js zu)
  const o=[],m=L.filter(x=>rang[WB.kk(x,t)]===0);for(const x of m){o.push(x);o.push(...L.filter(j=>j.m===x.id&&WB.jg(j,t)===0))}for(const x of L)if(!o.includes(x))o.push(x);return o};
// Erscheinen: eine Gruppe wird Stück für Stück gebaut (ein Stück je Bild), damit kein Bild lange rechnet
let bau=null;
function erscheinen(g,x,z){const L=art(g);if(!L.length)return false;bau={g,L,x,z,k:0,A:[]};g.bau=true;return true}
// Geweih-Zustand (Bast, Fegen) wird je Stange in einem eigenen Bild gerechnet: beim Damhirsch im Sommer kostet er mehr als das ganze übrige Stück
function bauSchritt(){const b=bau;if(b.N&&b.N.length){try{b.N.shift()()}catch(e){console.warn('Geweih',e)}return}
  if(b.k<b.L.length){const x=b.L[b.k++],t=JL.abs(),kk=WB.kk(x,t),G=typeof GWW!=='undefined'?GWW:null,z=G&&G.zeigen;if(G){b.N=b.N||[];G.zeigen=(T,...r)=>{for(const q of T)b.N.push(()=>z([q],...r))}}WB.S.q={[kk]:[x]};let a=null;try{a=makeAnimal(kk)}finally{WB.S.q=null;if(G)G.zeigen=z}if(a)b.A.push(a);return}
  // alle fertig: über das normale spawnGroup einsetzen (makeAnimal gibt die fertigen Stücke zurück)
  bau=null;b.g.bau=false;for(const a of b.A)a.rvG=b.g;if(!isIsle()||!b.A.length)return;const vor=b.A.slice(),_mk=makeAnimal;makeAnimal=function(kk){const i=vor.findIndex(a=>a.kk===kk);return i>=0?vor.splice(i,1)[0]:_mk.apply(this,arguments)};
  const list=b.A.map(a=>a.kk);wunsch=[b.x,b.z];let L=null;try{L=spawnGroup(list)}catch(e){console.warn('Revier Wild',e)}finally{wunsch=null;makeAnimal=_mk}
  for(const a of b.A)KNOWN.add(a);if(L){b.g.da=true;L.home=new THREE.Vector3(b.g.zx,0,b.g.zz);S.stat.erschienen=(S.stat.erschienen||0)+1;
    if(!isleSeatZone()||b.g.zug||!vornDarf(b.g)){const v=new THREE.Vector3(b.g.zx,0,b.g.zz);L.target=v;L.wgAus=v.clone();L.state='walk'}}}
function takt(dt){// einmal je Sekunde
  aufraeumen();lageLesen();zugPlanen();const p=PL.onFoot?PL:cam.position,z=isleSeatZone(),ph=phase();S.leer=(S.leer||0)+dt;let nah=[],lebend=0;for(const a of animals)if(lebt(a))lebend++;
  for(const g of S.g){if(g.zug)zugTakt(g,dt);else g.t-=dt;if(!g.zug&&(g.t<=0||g.ph!==ph)){g.ph=ph;g.t=120+rnd()*240;g.eil=g.ruf=0;g.futter=false;let q=platz(g);const war=z&&g.da&&inZone(z,g,1.4);if(war)for(let n=0;n<12&&inZone(z,{x:q[0],z:q[1]},2.4);n++)q=platz(g);g.weg=!!war;g.zx=q[0];g.zz=q[1];
      if(g.da)for(const a of animals)if(a.rvG===g&&!a.leader&&lebt(a)&&!a.wounded&&(a.state==='graze'||a.state==='walk')){a.home=new THREE.Vector3(q[0],0,q[1]);{a.target=a.home.clone();a.state='walk'}}}
    if(g.weg&&(!g.da||!z||!inZone(z,g,2.2)))g.weg=false;if(!g.da&&!g.bau){const dx=g.zx-g.x,dz=g.zz-g.z,d=Math.hypot(dx,dz),v=(g.eil?5:1.1)*dt;if(d>v){g.x+=dx/d*v;g.z+=dz/d*v}else if(g.eil)g.eil=0;const e=Math.hypot(g.x-p.x,g.z-p.z);g.d=e;if(e<315&&e>50)nah.push(g)}}
  const vz=z&&z.x>0&&z.x<92&&z.z>-122&&z.z<-40?ph:null;if(vz!==S.vornPh){S.vornPh=vz;S.vorn.clear();S.sah.clear();S.vornN=S.sahN=0}if(vz)for(const g of S.g)if(g.da&&!S.sah.has(g)&&vorn(g.x,g.z)&&g.x<90&&R0.waldAn(g.x,g.z)<.45){S.sah.add(g);S.sahN+=g.ids.length}
  if(vz)for(const g of [...S.vorn])if(!S.sah.has(g)&&g.da&&animals.some(a=>a.rvG===g&&(a.state==='flee'||a.state==='leave'))){S.vorn.delete(g);S.vornN=Math.max(0,S.vornN-g.ids.length)}   // unterwegs geflüchtet: zählt nicht mehr
  if(vz)for(const g of S.g)if(g.da&&!S.vorn.has(g)&&vorn(g.x,g.z)&&g.x<96&&!animals.some(a=>a.rvG===g&&a.state==='flee')){S.vorn.add(g);S.vornN+=g.ids.length}
  // Auf dem Sitz und die Lichtung leer: eine Gruppe aus der Umgebung zieht heran
  if(z){const c=q=>isleClEll(z.cl||z,q.x,q.z);if(S.g.some(g=>(g.da||g.eil)&&(c(g)<2||vz&&vorn(g.x,g.z)&&g.x<96)))S.leer=Math.min(S.leer,ph==='tag'?-10:5);
    if(S.leer>(vz&&S.sahN>=3?110:vz&&S.sahN?40:ph==='tag'?45:22)){S.leer=0;let best=null,sum=0,lockt=lockArt(ph);const so=BAU.sitzObj(),fs=so&&so.fest?so.f:null;   // fester Hochsitz: vor allem Wild, das in dieser Fläche zu Hause ist
     if(vz&&!lockt&&(austreten(z,105)||lebend>=wgMax()-3&&austreten(z,260)))return;const W=[];
      for(let v=0;v<2&&!W.length;v++){if(v){if(!lockt)break;lockt=null}for(const g of S.g){const fw=lockt?lockt[KART[g.a]]||0:1;if(g.da||g.bau||g.zug||fw<=.08||!lockt&&ph==='tag'&&(g.a==='s'||g.ids.length>3))continue;const d=Math.hypot(g.x-z.x,g.z-z.z);if(d>520)continue;W.push([g,(fs?gebiet(g.hx,g.hz)===fs?2.5:.5:1)*Math.pow(fw,1.5)*(!lockt&&g.a==='s'&&ph!=='nacht'?.6:1)/(1+(d/180)*(d/180))])}}
      // auslosen: nahe Gruppen eher; häufige Arten (viele Rehe) verdrängen die seltenen nicht
      const na={};for(const [g] of W)na[g.a]=(na[g.a]||0)+1;for(const w of W)sum+=w[1]/=Math.sqrt(na[w[0].a]);let los=rnd()*sum;for(const w of W){best=w[0];if((los-=w[1])<=0)break}
      if(best){for(let n=0;n<40;n++){const an=rnd()*6.28,k=1.15+rnd()*.35,x=z.x+Math.cos(an)*z.rx*k,y=z.z+Math.sin(an)*z.rz*k;if(landOK(x,y)&&!gesperrt(x,y)&&!wgImBlick(x,y)&&R0.waldAn(x,y)>.5||n===39){best.zx=x;best.zz=y;best.eil=best.ruf=1;best.futter=!!lockt;best.weg=false;best.t=150+rnd()*120;break}}}}}else S.leer=0;
  if(!bau&&nah.length){nah.sort((a,b)=>a.d-b.d);const max=Math.min(wgMax(),WG.max);for(const g of nah){if(lebend+g.ids.length>max)continue;if(ph==='tag'&&gebiet(g.hx,g.hz)==='stadt'&&R0.waldAn(g.x,g.z)<.5&&R0.belag(g.x,g.z)!==BC.HECKE)continue;if(g.eil&&z&&Math.hypot(g.x-g.zx,g.z-g.zz)>30)continue;
      // nicht vor den Augen des Spielers auftauchen
      if(wgImBlick(g.x,g.z)&&!(g.d>200&&R0.waldAn(g.x,g.z)>.55))continue;if(gesperrt(g.x,g.z,2)||!landOK(g.x,g.z))continue;if(erscheinen(g,g.x,g.z))break}}}
// Ziele der Gruppen: jede bleibt bei ihrem Platz. Vor dem Sitz nur wenige Stücke zugleich (tags höchstens 3, sonst 7), und nach einer Weile zieht eine Gruppe weiter.
// Kanzel Waldlichtung: nicht alles Wild der Umgebung läuft auf die Lichtung. Ist die Zahl erreicht, bleiben weitere Gruppen, wo sie stehen
function vornDarf(g){if(!S.vornPh||S.vorn.has(g)||g.ruf||g.futter)return true;if(S.vornN>=VORN_ZIEL)return false;S.vorn.add(g);S.vornN+=g.ids.length;return true}
// Bleibt es vor der Kanzel leer, tritt zuerst eine Gruppe aus, die schon im Wald ringsum steht (sonst wird unten eine neue herangeholt)
function austreten(z,weit){const L=S.g.filter(g=>g.da&&!g.zug&&!S.sah.has(g)&&g.ids.length<=(S.sahN?3:4)&&Math.hypot(g.x-z.x,g.z-z.z)<weit);if(!L.length)return false;while(L.length){const g=L.splice(Math.floor(rnd()*L.length),1)[0],A=animals.filter(a=>a.rvG===g&&lebt(a)&&!a.wounded&&(a.state==='graze'||a.state==='walk'));if(!A.length)continue;const p=A[0].g.position,q=wgOffen(p);if(!q)continue;
  const vx=q.x-p.x,vz=q.z-p.z,t=clamp(((z.x-p.x)*vx+(z.z-p.z)*vz)/(vx*vx+vz*vz||1),0,1);if(Math.hypot(p.x+vx*t-z.x,p.z+vz*t-z.z)<32)continue;   // nicht dicht an der Kanzel vorbei, dort bekommt es Wind
  if(!S.vorn.has(g)){S.vorn.add(g);S.vornN+=g.ids.length}g.zx=q.x;g.zz=q.z;g.weg=false;g.ruf=1;g.t=150+rnd()*120;for(const a of A){a.home=q.clone();a.target=q.clone();a.state='walk'}return true}return false}
const inZone=(z,p,k)=>isleClEll(z.cl||z,p.x,p.z)<k;
// Locken (locken.js): die nächste passende Gruppe aus dem Bestand zieht zum Rufer; es entsteht kein neues Stück
function rufen(a,kks,x,z){if(gesperrt(x,z,3)||!landOK(x,z)){x=PL.x;z=PL.z}const t=JL.abs(),passt=g=>g.a===a&&!g.bau&&g.ids.some(i=>{const q=WB.stueck(i);return q&&kks.includes(WB.kk(q,t))});
  const L=S.g.filter(g=>passt(g)&&Math.hypot(g.x-x,g.z-z)<420).sort((p,q)=>Math.hypot(p.x-x,p.z-z)-Math.hypot(q.x-x,q.z-z));const g=L[0];if(!g)return false;
  g.zx=x;g.zz=z;g.zug=null;g.weg=g.futter=false;g.eil=g.ruf=1;g.t=150+rnd()*60;
  if(g.da)for(const q of animals)if(q.rvG===g&&lebt(q)&&!q.wounded&&(q.state==='graze'||q.state==='walk'||q.state==='stand')){const v=nahe(g,8);q.home=v.clone();q.target=v;q.state='walk';q.aware=0}
  return true}
function nahe(g,r){for(let n=0;n<14;n++){const an=rnd()*6.28,d=Math.sqrt(rnd())*r,x=g.zx+Math.cos(an)*d,z=g.zz+Math.sin(an)*d;if(landOK(x,z)&&!gesperrt(x,z,3))return new THREE.Vector3(x,0,z)}return new THREE.Vector3(g.zx,0,g.zz)}
{const _w=wpFor;wpFor=function(a){const g=a.rvG;if(!isIsle()||!g)return _w.apply(this,arguments);if(g.zug)return nahe(g,g.zug.frisst?16:3);const z=isleSeatZone();if(!z||g.weg)return nahe(g,40);
  if(!vornDarf(g))return nahe(g,40);
  const drin=inZone(z,a.g.position,1.3);if(drin&&!g.weg)return _w.apply(this,arguments);let n=0;for(const b of animals)if(b.rvG!==g&&lebt(b)&&(inZone(z,b.g.position,1.3)||b.target&&inZone(z,b.target,1.1)))n++;
  return n+g.ids.length<=(g.futter?9:phase()==='tag'?3:7)&&(g.ruf||rnd()<.35)?_w.apply(this,arguments):nahe(g,40)}}
let tT=0;
{const _u=updateAnimals;updateAnimals=function(dt){const r=_u.apply(this,arguments);if(isIsle()&&started){if(bau)bauSchritt();fremdTakt(dt);FLUR.bereit();FLUR.takt(dt);if((tT+=dt)>=1){try{takt(tT)}catch(e){if(!S.fehler)console.error('Revier-Wild',S.fehler=e)}tT=0}wildGrenzen()}return r}}
// Gärten und Häuser meidet das Wild; krankes Wild bleibt im eigenen Revier, damit die Nachsuche möglich ist
const eigenPunkt=(x,z)=>R0.eigenPunkt(x,z,7);
function wildGrenzen(){for(const a of animals){if(a.removed)continue;const p=a.g.position,krank=a.wounded||a.state==='deathrun'||(a.state==='down'&&a.fall<1);
  if(krank&&!R0.eigen(p.x,p.z)&&a.rvIn){const q=eigenPunkt(p.x,p.z);p.x+=(q[0]-p.x)*.5;p.z+=(q[1]-p.z)*.5;p.y=heightAt(p.x,p.z);if(a.state!=='down'){a.target=new THREE.Vector3(...zielEigen(a));if(a.nsZiel)a.nsZiel=a.target.clone()}}else if(R0.eigen(p.x,p.z))a.rvIn=true;
  if(a.state==='down')continue;const l=p.z<-400&&p.x>330&&p.x<640&&R0.lotAn(p.x,p.z,1.2);if(l){const zv=l.sg>0?l.z1+1.4:l.z0-1.4,dl=p.x-l.x0+1.2,dr=l.x1+1.2-p.x,dz=Math.abs(zv-p.z);if(dz<6||l.sg>0&&dz<Math.min(dl,dr))p.z+=(zv-p.z)*.4;else p.x+=dl<dr?-dl*.4:dr*.4;p.y=heightAt(p.x,p.z);if(a.target&&R0.lotAn(a.target.x,a.target.z,2)&&!a.leader)a.target=exitFor(a,a.state==='flee')}}}
const wegEigen=(p,x,z)=>{const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/2.5)||1;for(let i=1;i<=n;i++)if(!R0.eigen(p.x+(x-p.x)*i/n,p.z+(z-p.z)*i/n))return false;return true};
// Wundbett nur im eigenen Revier und auf einem Weg dorthin, der nicht über die Grenze führt (sonst rennt das Stück an der Grenze auf der Stelle)
{const _n=nsuBettPlatz;nsuBettPlatz=function(a){if(!isIsle())return _n.apply(this,arguments);for(let n=0;n<12;n++){const v=_n.apply(this,arguments);if(v&&wegEigen(a.g.position,v.x,v.z)&&!gesperrt(v.x,v.z,4))return v}
  // Ersatz nahe der Grenze: möglichst im Wald und nicht auf den Jäger zu
  const p=a.g.position,o=cam.position,l=Math.hypot(p.x-o.x,p.z-o.z)||1;let b=null,bw=-9;for(let n=0;n<70;n++){const an=rnd()*6.28,d=45+rnd()*95,sx=Math.sin(an),cz=Math.cos(an),x=p.x+sx*d,z=p.z+cz*d;if(!landOK(x,z)||gesperrt(x,z,4)||!wegEigen(p,x,z))continue;const w=(sx*(p.x-o.x)+cz*(p.z-o.z))/l+(forestD(x,z)>.6?.7:0);if(w>bw){bw=w;b=new THREE.Vector3(x,0,z)}}
  return b||new THREE.Vector3(...zielEigen(a))}}
function zielEigen(a){const p=a.g.position;for(let n=0;n<30;n++){const an=rnd()*6.28,d=60+rnd()*120,x=p.x+Math.sin(an)*d,z=p.z+Math.cos(an)*d;if(wegEigen(p,x,z)&&!gesperrt(x,z,4)&&landOK(x,z))return [x,0,z]}const q=eigenPunkt(p.x,p.z);return [q[0],0,q[1]]}
{const _e=exitFor;exitFor=function(a,flee){let v=_e.apply(this,arguments);if(!isIsle()||!v)return v;if(a.wounded&&!R0.eigen(v.x,v.z)){for(let n=0;n<10;n++){v=_e.apply(this,arguments);if(R0.eigen(v.x,v.z))return v}return new THREE.Vector3(...zielEigen(a))}return v}}
{const _l=landOK;landOK=function(x,z){if(isIsle()&&(!R0.drin(x,z)||R0.belag(x,z)===BC.WASSER||R0.lotAn(x,z,1.5)||R0.strasseAn(x,z,.5)||lodgeFootW(x,z,3)))return false;return _l.apply(this,arguments)}}

// Hütte, Schuppen und alle anderen Gebäude: revier_haus.js
{const _u=updateReview;updateReview=function(){const r=_u.apply(this,arguments),e=$('revSub');if(e&&e.textContent.startsWith('Insel Treeline'))e.textContent=e.textContent.replace('Insel Treeline','Revier Haasenbrück');return r}}
// Überall „Jagdhütte“ statt „Lodge“: Meldungen direkt, alle anderen Texte der Seite beim Einsetzen
const huette=t=>t.replace(/\bLodge\b(?!-Material)/g,'Jagdhütte');
{const nur=n=>{if(n.nodeType===3){const t=n.data;if(t.includes('Lodge')&&huette(t)!==t)n.data=huette(t)}else if(n.nodeType===1&&!/^(SCRIPT|STYLE)$/.test(n.tagName)&&n.textContent.includes('Lodge'))for(const k of n.childNodes)nur(k)};
  new MutationObserver(L=>{for(const m of L){if(m.type==='characterData')nur(m.target);else for(const n of m.addedNodes)nur(n)}}).observe(document.body,{childList:true,characterData:true,subtree:true});nur(document.body)}
// Auf fremdem Land und im Ort wird nicht gejagt: dort auch keine Meldung über Wind und Wild
const jagdMeldung=t=>/^Das Wild hat Wind/.test(t),imLand=()=>{const p=PL.onFoot?PL:cam.position;return R0.eigen(p.x,p.z)};
{const _m=msg;msg=function(t,d){if(isIsle()&&typeof t==='string'){if(jagdMeldung(t)&&!LODGE.in&&(FZ.driving||!imLand()))return;t=huette(t)}return _m(t,d)}}
{const c=document.createElement('style');c.textContent='#tagNr{display:block!important;width:max-content;white-space:nowrap;margin:2px 0 1px!important}#tagNr:empty{display:none!important}#mmInfo #clock{display:block}#mmInfo #pts{line-height:1.25;font-size:11px;text-wrap:balance}';document.head.appendChild(c)}
// Das Revier hat nur eine Kanzel: der Standardplatz der Insel (Kanzel 2) gilt hier nicht
{const _s=isleSetup;isleSetup=function(){if(isIsle()&&!ISLE.kanz[ISLE.cur])ISLE.cur=0;const r=_s.apply(this,arguments);if(isIsle()&&!LODGE.ready&&!LODGE.loading&&!LODGE.failed)setTimeout(()=>isleLoadAssets(),60);return r}}
// ---------- Grenzen: zu Fuß und mit dem Fahrzeug ----------
const HAUS_ZU='Privatgrundstück – hier jagst und gehst du nicht';
let hinwT=-9;function hinweis(t,d){if(time-hinwT<2.2)return;hinwT=time;msg(t,d||3)}
// Fremdes Land darf man betreten und durchfahren. Schluss ist nur am Rand der ganzen Karte, in Häusern/Gärten, im Wasser.
function zu(x,z,r){if(!R0.drin(x,z))return 'Hier endet die Karte';if(R0.belag(x,z)===BC.WASSER)return 'Moorloch – das Wasser ist zu tief';
  if(x>330&&x<640&&z<-400&&R0.lotAn(x,z,.2)&&!R0.strasseAn(x,z,.4))return HAUS_ZU;if(B.autos&&z<-400&&x>330)for(const a of B.autos)if(Math.abs(x-a.x)<1.2+(r||0)&&Math.abs(z-a.z)<1.2+(r||0))return ' ';
  if(B.sperre)for(const s of B.sperre)if(Math.abs(x-s[0])<1.2+(r||0)&&Math.abs(z-s[1])<3.4)return 'Hier endet die Karte';
  if(B.tafelPos&&Math.hypot(x-B.tafelPos.x,z-B.tafelPos.z)<.75+(r||0))return ' ';return null}
{const _u=updatePirsch;updatePirsch=function(dt){const x0=PL.x,z0=PL.z,r=_u.apply(this,arguments);if(!isIsle()||LODGE.in||(PL.x===x0&&PL.z===z0))return r;
  if(R0.weich(PL.x,PL.z)&&!LODGE.in){PL.x=x0+(PL.x-x0)*.6;PL.z=z0+(PL.z-z0)*.6;cam.position.x=PL.x;cam.position.z=PL.z;cam.position.y-=(heightAt(PL.x,PL.z)>0?.05:0);if(!S.moorHin){S.moorHin=true;hinweis('Weicher Moorboden – hier kommst du nur langsam voran',3.4)}}
  const w=zu(PL.x,PL.z);if(w&&!zu(x0,z0)){const x1=PL.x,z1=PL.z;if(!zu(x1,z0))PL.z=z0;else if(!zu(x0,z1))PL.x=x0;else{PL.x=x0;PL.z=z0}cam.position.x=PL.x;cam.position.z=PL.z;cam.position.y=heightAt(PL.x,PL.z)+(PL.crouch?1.05:1.68);if(w!==' ')hinweis(w,3.4)}return r}}
{const _v=vehBlocked;vehBlocked=function(x,z){const r=_v.apply(this,arguments);if(r||!isIsle())return r;const w=zu(x,z,.4);if(w)return w===' '?'Hindernis':w===HAUS_ZU?'Privatgrundstück':w[0]==='M'?'Moorloch':w;return null}}

// ---------- Fremdes Land: Waffe eingesteckt ----------
// dazu: auf einem festen Hochsitz in einer Fläche, die noch nicht gekauft ist (R0.SITZE.fremd) – auch von dort kein Schuss ins eigene Revier
const fremd=()=>started&&!ended&&isIsle()&&!LODGE.in&&!(typeof RANGE_FREE!=='undefined'&&RANGE_FREE.on)&&(PL.onFoot?!R0.eigen(PL.x,PL.z):R0.SITZE.fremd());
{const c=document.createElement('style');c.textContent='body.rvFremd #fire,body.rvFremd #zoom,body.rvFremd #stick{opacity:.35}';document.head.appendChild(c)}
const FREMD='Fremdes Revier – Waffe ist eingesteckt';let fremdAn=false,fremdWeg=0;S.fremd=()=>fremdAn;
const nein=()=>{if(!fremd())return false;hinweis(R0.SITZE.fremd()?R0.SITZE.FREMD:FREMD,2.6);return true};
function fremdTakt(dt){const f=fremd();
  if(f){fremdWeg=0;if(!FZ.driving&&!fremdAn){fremdAn=true;if(PL.onFoot)msg(FREMD,3.6);try{clothSound()}catch(e){}}if(optWant==='scope'||optKind==='scope'&&optP>.02){optWant=null;zl=1}if(relT>=0){relT=-1;try{renderHud()}catch(e){}}}
  else if(fremdAn&&(fremdWeg+=dt)>1.2)fremdAn=false;
  document.body.classList.toggle('rvFremd',!!f)}
{const _u=updateViewmodel;updateViewmodel=function(){const r=_u.apply(this,arguments);if(isIsle()&&fremd())rifle.visible=false;return r}}
{const _w=wantOptic;wantOptic=function(k){if(k==='scope'&&nein())return;return _w.apply(this,arguments)}}
{const _r=reload;reload=function(){if(nein())return;return _r.apply(this,arguments)}}
{const _s=swpTo;swpTo=function(){if(nein())return;return _s.apply(this,arguments)}}
// ---------- Schuss: Kugelfang und Häuser ----------
// Geprüft wird nur die echte Flugbahn dieses Schusses. Boden ist ein sicherer Kugelfang, wenn die Kugel steil genug einschlägt (ab ca. 3°, also vom Hochsitz oder gegen den Hang).
// Bei flachem Einschlag kann sie abprallen: dann werden noch 160 m dahinter geprüft (dichter Wald fängt sie ab). Führt die Bahn durch Haus, Garten oder über die Straße, wird nicht geschossen.
function schussPruefen(o,d,w){const hl=Math.hypot(d.x,d.z)||1e-6,ys=t=>o.y+d.y*t-(w&&w.zero?dropAt(Math.max(1,t),w):0);let ab=0;
  for(let t=1;t<1400;t+=t<120?1.5:2.5){const x=o.x+d.x*t,z=o.z+d.z*t,h=heightAt(x,z);let y=ys(t);
    if(!ab&&y<h){const st=(heightAt(x+d.x/hl*3,z+d.z/hl*3)-heightAt(x-d.x/hl*3,z-d.z/hl*3))/6;if(st-(ys(t+1)-y)/hl>.055)return null;ab=t}
    if(ab){if(t-ab>160||R0.waldAn(x,z)>.62)return null;y=h+.8}
    if(y-h>14)continue;const b=R0.belag(x,z);
    if(b===BC.GARTEN){const H=B.hausAn(x,z,.4);if(H&&y-h<H.h+.6)return 'haus';if(y-h<2.4)return 'garten'}else if((b===BC.STR||R0.strasseAn(x,z,0))&&y-h<2.6)return 'strasse'}return null}
{const _f=fire;fire=function(){if(nein()){S.letzter='fremd';return}if(started&&!ended&&!paused&&isIsle()&&!LODGE.in&&relT<0&&cool<=0&&boltT>=1&&mag>0&&!(optKind==='glass'&&optP>.3)){cam.updateMatrixWorld();const o=cam.position.clone(),d=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion),g=schussPruefen(o,d,W());
    S.letzter=g;if(g){msg(g==='strasse'?'Kein sicherer Schuss – Straße hinter dem Wild':'Kein sicherer Schuss – Häuser hinter dem Wild',3);try{click(900,.4)}catch(e){}return}
    const h=animalHit(o,d),a=h&&rootAnimal(h.object);if(a&&!a.wounded&&!R0.eigen(a.g.position.x,a.g.position.z)){S.letzter='nachbar';msg('Das Stück steht im Nachbarrevier – dort darfst du nicht schießen',3.2);try{click(900,.4)}catch(e){}return}}
  return _f.apply(this,arguments)}}
// Sicherheitsnetz: zieht ein gesundes Stück während des Schusses über die Grenze, zählt der Treffer nicht
{const _h=hitAnimal;hitAnimal=function(a){if(isIsle()&&a&&!a.wounded&&a.state!=='down'&&!R0.eigen(a.g.position.x,a.g.position.z)){shotText='Nachbarrevier – kein Treffer gewertet';msg(shotText,3);return}return _h.apply(this,arguments)}}

// ---------- Bauen: nie auf dem Feld, nicht auf Wegen, in Gärten, im fremden Revier ----------
window.REVIER_BAU=function(typ,x,z,P){for(const p of P)if(!R0.eigen(p.x,p.z))return 'Nachbarrevier – nur auf eigenen Flächen bauen';
  if(R0.platzAn(x,z,2)||P.some(p=>R0.platzAn(p.x,p.z,.5)))return 'Dieser Platz ist für ein Gebäude freigehalten';
  for(const p of P)if(R0.belag(p.x,p.z)===BC.WASSER)return 'Im Wasser kannst du nicht bauen';
  for(const p of P)if(R0.ackerAn(p.x,p.z))return 'Auf dem Feld nicht erlaubt – stell ihn an den Feldrand';
  for(const p of P){if(R0.lotAn(p.x,p.z,1))return 'Garten – hier darfst du nicht bauen';if(R0.strasseAn(p.x,p.z,1))return 'Straße – hier darfst du nicht bauen';if(R0.wegAn(p.x,p.z,.3))return 'Weg im Weg – bitte daneben bauen'}
  if(B.tafelPos&&Math.hypot(x-B.tafelPos.x,z-B.tafelPos.z)<4)return 'Reviertafel im Weg';return ''};

// ---------- Kaufen ----------
const kaufbar=f=>!R0.besitz.has(f.id)&&f.nb.some(n=>R0.besitz.has(n));
const zuerst=f=>f.nb.map(n=>'„'+R0.BY[n].name+'“').join(' oder ');
function kaufen(id,danach){const f=R0.BY[id];if(!f||R0.besitz.has(id))return;const zuT=typeof fmtD==='function'?fmtD:n=>n+' $';
  if(!kaufbar(f)){STEU.frage('Noch nicht möglich','„'+f.name+'“ grenzt nicht an dein Revier. Kauf zuerst '+zuerst(f)+'.',[['Verstanden',null]]);return}
  if(SH.money<f.preis){STEU.frage('Zu wenig Geld','„'+f.name+'“ kostet '+zuT(f.preis)+'. Du hast '+zuT(SH.money)+' – es fehlen '+zuT(f.preis-SH.money)+'.',[['Verstanden',null]]);return}
  STEU.frage('„'+f.name+'“ kaufen?','Preis '+zuT(f.preis)+' · danach hast du noch '+zuT(SH.money-f.preis)+'.',[['Doch nicht',null],['Kaufen',()=>{if(R0.besitz.has(id)||SH.money<f.preis)return;SH.money-=f.preis;shopSave();R0.besitz.add(id);
    // Pfähle, Tafel und Speichern auf mehrere Bilder verteilt
    const J=[()=>{if(danach)danach()},()=>B.grenzen(),()=>tafelMalen(),()=>{renderHud();updateStartInfo()}];saveSoon('revier');(function n(){const j=J.shift();if(j){try{j()}catch(e){console.warn('Kauf',e)}requestAnimationFrame(n)}})();
    msg('„'+f.name+'“ gehört jetzt dir!',4);try{click(1800,.5)}catch(e){}}]])}

// Rotwild im Rotwild-Wald ist sehr scheu: es bemerkt dich deutlich früher
const SCHEU=1.7;
{const _s=senseUpdate;senseUpdate=function(){if(!isIsle())return _s.apply(this,arguments);const R=[];for(const a of animals)if(a.rvG&&a.rvG.a==='r'&&lebt(a))R.push([a,a.aware||0]);
  const w=_s.apply(this,arguments);for(const [a,v] of R)if(a.aware>v&&a.aware<1)a.aware=Math.min(1.2,v+(a.aware-v)*SCHEU);return imLand()?w:0}}   // auf fremdem Land auch keine Warnzeile „Wild äugt zu dir“
// ---------- Karte ----------
const KF={mais:{5:[126,140,78],6:[104,142,60],7:[92,132,50],8:[98,132,52],9:[132,138,66]},weizen:{1:[128,150,86],2:[128,150,86],3:[118,154,74],4:[112,156,66],5:[116,160,68],6:[168,170,88],7:[222,190,100],10:[158,144,98],11:[136,150,90],12:[128,150,86]},raps:{4:[168,184,72],5:[236,214,62],6:[128,160,76],7:[186,164,92],9:[134,148,88]},rueben:{4:[150,128,88],5:[120,134,76],10:[96,140,62]}},KST=[212,184,122],KER=[158,126,88],KSO={raps:[112,150,72],rueben:[74,134,58]};
function feldFarbe(n){const f=R0.NR[n],mo=JL.monat;if(f.art==='wiese')return [150,184,92];const e=B.fruchtStand(f,mo);if(e.st)return f.art==='rueben'?KER:KST;if(!e.h)return KER;return KF[f.art][mo]||KSO[f.art]||[110,150,66]}
// Das Luftbild selbst zeichnet revier_karte.js (REVIER.KARTENBILD) in Kacheln
const KB=()=>R0.KARTENBILD,LEER=document.createElement('canvas');LEER.width=LEER.height=1;
mapBaseImg=function(){MAPV.img=LEER;MAPV.imgS=1};
// Linien auf kleiner Karte, großer Karte und Reviertafel – überall gleich, unterscheidbar auch ohne Farbe:
// Weg = dünn, hell sandfarben · Landstraße = etwas breiter, hellgrau · eigene Grenze = fein, kräftig orange, durchgezogen, hauchdünne dunkle Kontur · kaufbar = gelb, lange Striche · noch nicht kaufbar = grau, kurze Striche · zwischen eigenen Flächen nur ein feiner Strich
const zugP=(x,P,l)=>{l.forEach((q,i)=>{const [a,b]=P(q[0],q[1]);i?x.lineTo(a,b):x.moveTo(a,b)});x.closePath()};
const LF={weg:'#f3e3bb',str:'#d9dbdc',mein:'#ff7f1e',kauf:'#ffe23d',grau:'#c3c7cb',kontur:'rgba(16,12,6,.82)'};
const KL=Object.values(R0.KANTEN).map(k=>({l:k.l,f:R0.FL.filter(f=>f.k.some(q=>q.replace('-','')===k.id))}));
function linien(x,P,k,sicht){const S1=sicht||(()=>true),zug=l=>{x.beginPath();l.forEach((q,i)=>{const [a,b]=P(q[0],q[1]);i?x.lineTo(a,b):x.moveTo(a,b)})},st=(c,w,d)=>{x.strokeStyle=c;x.lineWidth=w*k;x.setLineDash(d?d.map(v=>v*k):[]);x.stroke()};x.save();x.lineJoin='round';x.lineCap='butt';
  for(const w of R0.WEGE)if(S1(w.l)){zug(w.l);if(w.pfad)st(LF.weg,1.2,[1.2,2.8]);else{st('rgba(40,30,14,.5)',2.3);st(LF.weg,1.25)}}
  if(S1(R0.STR.l)){zug(R0.STR.l);st('rgba(24,26,28,.65)',4.6);st(LF.str,3)}
  const art=e=>{const n=e.f.filter(f=>R0.besitz.has(f.id)).length;return n===2?3:n?2:e.f.some(kaufbar)?1:0};
  for(const a of [3,0,1,2])for(const e of KL)if(art(e)===a&&S1(e.l)){zug(e.l);if(a===3)st('rgba(255,214,160,.75)',1);else if(a===2){x.lineCap='round';st(LF.kontur,2.5);st(LF.mein,1.5);x.lineCap='butt'}else{const d=a?[10,6]:[4,5];st('rgba(16,12,6,.7)',a?2.2:2,d);st(a?LF.kauf:LF.grau,a?1.3:1.2,d)}}
  x.restore()}
function wechselMalen(x,P,k){x.save();x.fillStyle='#2b1a0c';x.strokeStyle='rgba(255,240,210,.7)';x.lineWidth=.6*k;for(const w of R0.WECHSEL){let s=0;for(let i=1;i<w.l.length;i++){s+=Math.hypot(w.l[i][0]-w.l[i-1][0],w.l[i][1]-w.l[i-1][1]);if(s<7)continue;s=0;const [a,b]=P(w.l[i][0],w.l[i][1]);x.beginPath();x.arc(a,b,1.7*k,0,6.3);x.fill();x.stroke()}}x.restore()}
function flaechen(x,P,W2,H2,z){x.save();
  for(const f of R0.FL)if(!R0.besitz.has(f.id)){x.beginPath();zugP(x,P,f.poly);x.fillStyle=kaufbar(f)?'rgba(30,24,12,.1)':'rgba(34,36,40,.24)';x.fill()}
  x.beginPath();zugP(x,P,R0.KARTE);x.lineWidth=2;x.strokeStyle='rgba(12,14,10,.8)';x.setLineDash([2,5]);x.stroke();x.restore();linien(x,P,z<.38?.8:1);if(z>.75)wechselMalen(x,P,1.2)}
function beschriften(x,P,z,k){x.textAlign='center';const SF=S.schrift=[];   // Plätze der Schrift: Namen der Hochsitze weichen aus
  for(const f of R0.FL){const mein=R0.besitz.has(f.id),kb=kaufbar(f);let [px,py]=P(f.mx,mein?f.mz-(f.id==='wald'?95:20):f.mz),fs=Math.round(clamp(z*44,14,30)*(k||1)),so=R0.SITZE.liste().find(o=>o.f===f.id);if(so){const [a,b]=P(so.x,so.z),hb=mein?0:fs*(kb?1.1:1.8);if(Math.abs(a-px)<fs*3.2+14&&b>py-fs-14&&b<py+hb+16)py=b+16+fs}x.lineWidth=4;x.strokeStyle='rgba(0,0,0,.75)';const T=(t,y,s,c)=>{x.font='700 '+s+'px "Barlow Condensed",sans-serif';x.strokeText(t,px,y);x.fillStyle=c;x.fillText(t,px,y);const w=x.measureText(t).width/2+2;SF.push([px-w,y-s*.85,px+w,y+s*.2])};
    T(f.name,py,fs,mein?'#fff4d0':'#ffffff');if(!mein){T(fmtD(f.preis),py+fs*1.02,Math.round(fs*.95),kb?'#ffe98a':'#d2d2d2');if(!kb)T('erst '+f.nb.map(n=>R0.BY[n].name).join('/'),py+fs*1.75,Math.round(fs*.6),'#e6e6e6')}}
  const [ox,oy]=P(446,-560),fs=Math.round(clamp(z*34,12,24)*(k||1));x.font='600 '+fs+'px "Barlow Condensed",sans-serif';x.lineWidth=3;x.strokeStyle='rgba(0,0,0,.7)';x.strokeText(R0.ORT.name,ox,oy);x.fillStyle='#f4efe2';x.fillText(R0.ORT.name,ox,oy)}
{const _r=mapRender;mapRender=function(){if(!isIsle())return _r.apply(this,arguments);const cv=$('mapCv'),x=cv.getContext('2d'),ft=x.fillText,st=x.strokeText,di=x.drawImage,um=t=>t==='Lodge'?'Jagdhütte':t;
  // gleiche Karte wie auf der Insel; gleich nach dem Grundbild kommen Felder, Wege und Flächen darunter
  x.fillText=function(t,...a){if(t==='N')return;return ft.call(this,um(t),...a)};x.strokeText=function(t,...a){return st.call(this,um(t),...a)};
  x.drawImage=function(im){if(im===MAPV.img){const {w,h}=mapSize();KB().zeichnen(x,mapW2S,MAPV.z,w,h,'karte',di);KB().plan(x,mapW2S,MAPV.z);flaechen(x,mapW2S,w,h,MAPV.z);beschriften(x,mapW2S,MAPV.z);return}return di.apply(this,arguments)};
  try{_r.apply(this,arguments)}finally{delete x.fillText;delete x.strokeText;delete x.drawImage}
  for(const p of MAPV.pins)if(p.t==='lodge')p.name='Jagdhütte';
  for(const f of R0.FL)if(!R0.besitz.has(f.id)){const X=f.mx,Z=f.mz,[px,py]=mapW2S(X,Z);MAPV.pins.push({t:'fl',f,px,py,name:f.name,x:X,z:Z})}
  if(B.tafelPos){const [px,py]=mapW2S(B.tafelPos.x,B.tafelPos.z);MAPV.pins.push({t:'tafel',px,py,name:'Reviertafel',x:B.tafelPos.x,z:B.tafelPos.z})}
  kaufLeiste()}}
{const _p=mapPopShow;mapPopShow=function(p,fresh){const r=_p.apply(this,arguments);let b=$('mpKauf');if(!b){b=document.createElement('button');b.id='mpKauf';b.className='sec';b.textContent='Kaufen';$('mpDel').parentNode.insertBefore(b,$('mpDel'));b.addEventListener('click',()=>{const f=MAPV.sel&&MAPV.sel.f;if(f)kaufen(f.id,()=>{if($('mapOv').style.display!=='flex')return;const p=MAPV.sel;mapRender();if(p&&p.f===f)mapPopShow(p,true)})})}
  b.style.display=p.t==='fl'&&!R0.besitz.has(p.f.id)?'block':'none';if(p.t==='fl'&&fresh){const f=p.f,mein=R0.besitz.has(f.id),k=kaufbar(f);$('mpT').textContent=f.name+(mein?' · gehört dir':' · '+fmtD(f.preis));$('mpC').textContent='Größe: '+groesse(f)+' Hektar';$('mpD').textContent='Wild: viel '+f.viel+' · wenig '+f.wenig+'. '+(mein||k?'Besonders: '+f.bes+'.':'Erst kaufen: '+zuerst(f)+'.');
    b.style.opacity=k?1:.55}
  {const w=$('mapPop');if(fresh)w.classList.toggle('rvFl',p.t==='fl');const {w:W,h:H2}=mapSize(),[px,py]=mapW2S(p.x,p.z),pw=w.offsetWidth,ph=w.offsetHeight;w.style.left=clamp(px-pw/2,8,Math.max(8,W-pw-8))+'px';w.style.top=clamp(py-ph-22<8?py+22:py-ph-22,8,Math.max(8,H2-ph-8))+'px'}return r}}
const groesse=f=>Math.round(f.ha);
// Fläche auf der großen Karte antippen: überall in der Fläche, nicht nur auf dem Namen. Zeichen auf der Karte (Kanzel, Fahrzeug …) gehen vor.
{let ab=null;const cv=()=>$('mapCv');addEventListener('pointerdown',e=>{ab=e.target===cv()&&isIsle()?[e.offsetX,e.offsetY]:null},true);
  addEventListener('pointerup',e=>{if(!ab||e.target!==cv()||Math.hypot(e.offsetX-ab[0],e.offsetY-ab[1])>6||MAPV.sel&&MAPV.sel.t!=='fl')return;const [x,z]=mapS2W(e.offsetX,e.offsetY),id=R0.flaeche(x,z),f=id&&(R0.BY[id]||R0.BY[id.id]);if(f)mapPopShow({t:'fl',f,name:f.name,x,z},true)})}
// Knopf auf der großen Karte
function kaufLeiste(){let b=$('rvKaufB');if(!b){b=document.createElement('button');b.id='rvKaufB';$('mapWrap').appendChild(b);b.addEventListener('click',()=>tafelAuf());}const n=R0.FL.filter(f=>!R0.besitz.has(f.id)).length;b.textContent=n?'Flächen kaufen ('+n+')':'Mein Revier';b.style.display='block'}
// beim Öffnen: alle Flächen mit Preisen im Blick
{const _t=toggleMap;toggleMap=function(){const o=$('mapOv'),vor=o&&o.style.display==='flex',r=_t.apply(this,arguments);if(isIsle()&&!vor&&o&&o.style.display==='flex'){const {w,h}=mapSize();MAPV.cx=-15;MAPV.cz=70;MAPV.z=Math.min(w/1750,h/1420);mapClampZ();mapRender()}return r}}
// ---------- Reviertafel (Fenster) ----------
function bild(cv,W1,H1){const x=cv.getContext('2d');
  const z=Math.min(W1/1860,H1/1760),ox=W1/2+15*z,oz=H1/2-48*z,P=(X,Z)=>[ox+X*z,oz+Z*z];if(cv.id==='rvCv')tafelP=(a,b)=>R0.flaeche((a-ox)/z,(b-oz)/z);x.clearRect(0,0,W1,H1);x.fillStyle='#6f7d55';x.fillRect(0,0,W1,H1);KB().zeichnen(x,P,z,W1,H1,'tafel');KB().plan(x,P,z);flaechen(x,P,W1,H1,z);beschriften(x,P,z,1.15);
  const [hx,hy]=P(ISLE.lodge.x,ISLE.lodge.z);drawLodgeIcon(x,hx,hy,1.3);SITZNAME.tafel(x,P);return P}
function tafelMalen(){if(!B.tafel||!KB()||!KB().bereit)return;const {c,t}=B.tafel.userData;bild(c,c.width,c.height);const x=c.getContext('2d');x.globalCompositeOperation='screen';x.fillStyle='rgb(64,62,52)';x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='source-over';   // die Tafel hängt im Schatten des Dachs
  x.fillStyle='rgba(40,30,18,.85)';x.fillRect(0,0,c.width,46);x.fillStyle='#f3e6c8';x.font='700 32px "Barlow Condensed",sans-serif';x.textAlign='center';x.fillText('REVIERTAFEL',c.width/2,34);t.needsUpdate=true}
let warPause=false;const tafelOrt=(a,b)=>tafelP&&tafelP(a,b);
function tafelAuf(){let o=$('rvOv');if(!o){o=document.createElement('div');o.id='rvOv';o.innerHTML='<div id="rvBox"><div id="rvKopf"><b>Reviertafel</b><span id="rvGeld"></span><button id="rvZu" aria-label="Schließen">✕</button></div><div id="rvInh"><canvas id="rvCv" width="900" height="900"></canvas><div id="rvL"></div></div></div>';document.body.appendChild(o);
    $('rvZu').addEventListener('click',tafelZu);o.addEventListener('click',e=>{if(e.target===o)tafelZu();const b=e.target.closest('button[data-f]'),w=e.target.closest('.rvF[data-w]');if(e.target.id==='rvCv'){const q=e.target.getBoundingClientRect(),f=tafelOrt((e.clientX-q.left)/q.width*900,(e.clientY-q.top)/q.height*900);if(f)waehle1(f.id)}else if(w&&!b)waehle1(w.dataset.w);if(b)kaufen(b.dataset.f,()=>{if($('rvOv').style.display==='flex')tafelNeu();if($('mapOv').style.display==='flex')mapRender()})});for(const ev of ['pointerdown','mousedown','touchstart','wheel'])o.addEventListener(ev,e=>e.stopPropagation(),{passive:true})}
  if(o.style.display!=='flex'){warPause=paused;paused=true}o.style.display='flex';try{if(document.body.classList.contains('pc')&&typeof pcUnlock==='function')pcUnlock(true)}catch(e){}tafelNeu()}
function tafelZu(){const o=$('rvOv');if(o&&o.style.display==='flex'){o.style.display='none';paused=warPause}}
// Liste: je Fläche eine Zeile mit Preis und Knopf, die gewählte ist aufgeklappt (Text, Viel/Wenig/Besonders). Reihenfolge: kaufbar, noch nicht kaufbar, eigene. Antippen in Liste oder Karte wählt.
let wahlF=null,tafelP=null;
function tafelNeu(){$('rvGeld').textContent='Konto '+fmtD(SH.money);const c=$('rvCv'),L=$('rvL'),y=L.scrollTop;bild(c,c.width,c.height);const rang=f=>R0.besitz.has(f.id)?2:kaufbar(f)?0:1,F=R0.FL.slice().sort((a,b)=>rang(a)-rang(b)||a.preis-b.preis);if(!wahlF||!R0.BY[wahlF])wahlF=F[0].id;
  L.innerHTML=F.map(f=>{const m=R0.besitz.has(f.id),k=kaufbar(f),auf=f.id===wahlF;return '<div class="rvF'+(m?' mein':'')+(auf?' auf':'')+'" data-w="'+f.id+'"><div class="t"><b>'+f.name+'</b>'+(m?'<i>gehört dir</i>':k?'<button data-f="'+f.id+'">Kaufen · '+fmtD(f.preis)+'</button>':'<button data-f="'+f.id+'" class="aus">'+fmtD(f.preis)+'</button>')+'</div>'+(auf?'<div class="s">'+f.text+'<div class="w"><b>Viel:</b> '+f.viel+'<br><b>Wenig:</b> '+f.wenig+'<br><b>Besonders:</b> '+f.bes+(m||k?'':'<br><b>Erst kaufen:</b> '+zuerst(f))+'</div></div>':'')+'</div>'}).join('');L.scrollTop=y}
function waehle1(id){if(!R0.BY[id])return;wahlF=id;tafelNeu();const e=$('rvL').querySelector('.auf');if(e&&e.scrollIntoView)e.scrollIntoView({block:'nearest'})}
if(typeof pcEscape==='function'){const _e=pcEscape;pcEscape=function(){const o=$('rvOv');if(o&&o.style.display==='flex'){if(!STEU.frageOffen())tafelZu();return}return _e.apply(this,arguments)}}
{const _u=updateInteract;updateInteract=function(){const r=_u.apply(this,arguments);if(!actTarget&&frei()&&PL.onFoot&&!LODGE.in&&optKind!=='scope'&&optKind!=='glass'&&!FZ.driving&&B.tafelPos&&Math.hypot(PL.x-B.tafelPos.x,PL.z-B.tafelPos.z)<3.4){actTarget={k:'rv_tafel',label:'Reviertafel ansehen'};const b=$('act');b.textContent=actTarget.label;b.style.display='grid'}return r}}
{const _d=doAct;doAct=function(){if(actTarget&&actTarget.k==='rv_tafel'){tafelAuf();return}return _d.apply(this,arguments)}}
{const css=document.createElement('style');css.textContent=`
#mapLeg{left:12px!important;top:auto!important;bottom:52px;flex-direction:column;align-items:flex-start;gap:8px!important;padding:0!important;background:none!important;border:0!important}
#mapLegL{display:none;order:-1;flex-direction:column;gap:7px;padding:10px 14px;border-radius:12px;background:rgba(12,14,12,.72);border:1px solid rgba(255,255,255,.2);font-size:15px}#mapLeg.auf #mapLegL{display:flex}
#mapLegB{min-height:44px;padding:0 16px;border-radius:12px;background:rgba(12,14,12,.6);border:1px solid rgba(255,255,255,.28);color:#fff6ea;font:600 16px 'Barlow Condensed',sans-serif;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);cursor:pointer}
#rvKaufB{position:absolute;right:12px;bottom:12px;min-height:46px;padding:0 20px;border-radius:12px;background:rgba(200,120,40,.78);border:1px solid rgba(255,214,150,.65);color:#fff6ea;font:700 19px 'Barlow Condensed',sans-serif;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);cursor:pointer}
#rvOv{position:fixed;inset:0;z-index:70;display:none;align-items:center;justify-content:center;background:rgba(8,10,8,.55);color:#fff6ea;font-family:'Barlow Condensed',sans-serif}
#knFrage{z-index:97!important}
#rvBox{width:min(1040px,94vw);max-height:94vh;display:flex;flex-direction:column;gap:10px;padding:14px 16px;border-radius:18px;background:rgba(14,16,13,.78);border:1px solid rgba(255,255,255,.22);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-sizing:border-box}
#rvKopf{display:flex;align-items:center;gap:16px;font-size:18px}#rvKopf b{font-size:26px;font-weight:600}#rvGeld{flex:1;opacity:.85}#rvZu{width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.3);color:#fff6ea;font-size:18px}
#rvInh{display:flex;gap:14px;min-height:0}#rvCv{width:min(52%,calc(94vh - 100px));align-self:flex-start;aspect-ratio:1;border-radius:12px;border:1px solid rgba(255,255,255,.2)}
#rvL{flex:1;display:flex;flex-direction:column;gap:7px;overflow-y:auto;min-width:0;-webkit-overflow-scrolling:touch}.rvF{flex:none;cursor:pointer;padding:6px 6px 6px 13px;border-radius:13px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.17)}.rvF.mein{border-color:rgba(255,233,168,.6);background:rgba(255,233,168,.1)}
.rvF .t{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:46px}.rvF.auf{background:rgba(255,255,255,.13);border-color:rgba(255,255,255,.4)}.rvF.mein i{padding-right:12px}.rvF b{font-size:21px;font-weight:600}.rvF i{font-style:normal;font-size:18px;font-weight:600;color:#ffc27a}.rvF.mein i{color:#c8e0a0}.rvF .s{font-size:16px;line-height:1.25;opacity:.92;margin:3px 6px 6px 0}.rvF .w{margin-top:5px}.rvF .w b{font-size:inherit;font-weight:700;color:#f0d9a4}
.rvF button{flex:none;min-width:168px;padding:0 12px;min-height:46px;border-radius:11px;background:rgba(200,120,40,.78);border:1px solid rgba(255,214,150,.6);color:#fff6ea;font:700 18px 'Barlow Condensed',sans-serif;cursor:pointer}.rvF button.aus{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.2);opacity:.75}
@media(max-height:480px){#rvBox{padding:8px 12px;gap:6px}#rvKopf b{font-size:20px}#rvZu{width:36px;height:36px}.rvF{padding:3px 3px 3px 10px}.rvF .t{min-height:44px}.rvF b{font-size:18px}.rvF .s{font-size:14px;margin-top:0}.rvF button{min-height:44px;min-width:142px;font-size:16px}#rvL{gap:5px}#rvCv{width:min(40%,calc(94vh - 70px))}}`;document.head.appendChild(css);
 const LB={mein:['#ff7f1e',1.5,'',2.5],kauf:['#ffe23d',1.3,'10 6',2.2],grau:['#c3c7cb',1.2,'4 5',2],weg:['#f3e3bb',1.25,'',2.3],str:['#d9dbdc',3,'',4.6],wechsel:['#2b1a0c',3.4,'.1 7',5]},LEG=(k,t)=>{const [c,w,d,v]=LB[k],ln=(f,b)=>'<path d="M3 7H39" stroke="'+f+'" stroke-width="'+b+'"'+(d?' stroke-dasharray="'+d+'"':'')+(k==='wechsel'?' stroke-linecap="round"':'')+'/>';return '<span><svg width="42" height="14" viewBox="0 0 42 14">'+ln(k==='wechsel'?'#ffe9c4':'#100c06',v)+ln(c,w)+'</svg>'+t+'</span>'};
 const l=$('mapLeg');if(l){const p=l.innerHTML.replace('Lodge','Hütte')+LEG('mein','deine Grenze')+LEG('kauf','zu kaufen')+LEG('grau','noch nicht zu kaufen')+LEG('weg','Weg')+LEG('str','Landstraße')+LEG('wechsel','Wechsel der Sauen (nah)')+'<span><i class="lg" style="background:#a59a55"></i>Schilf</span><span><i class="lg" style="background:#5c3418"></i>Reifenspur im Feld</span>';l.innerHTML='<button id="mapLegB">Legende</button><div id="mapLegL">'+p+'</div>';$('mapLegB').addEventListener('click',()=>l.classList.toggle('auf'))}}
S.an=true;laden(SAVE&&SAVE.base&&SAVE.base.revier);
{const w=setInterval(()=>{if(B.tafel&&KB()&&KB().bereit){clearInterval(w);tafelMalen()}},300)}
Object.assign(S,{rufen,linien,wechselMalen,zugPlanen,zugTakt,ZUWACHS,WALD_PLUS,austritt,brunftD,feldFarbe,tafelMalen,tafelNeu,flaechen,altWeg,fremdJetzt:fremd,HEIM,heim,anteil,gebiet,zaehlen,umziehen,laden,abgleich,takt,lageLesen,platz,erscheinen,schussPruefen,kaufen,kaufbar,tafelAuf,tafelZu,zu,gruppenPacken,get bau(){return bau}});return S;
})();
