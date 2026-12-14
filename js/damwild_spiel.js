'use strict';
// ===================== Damwild im Spiel =====================
// Damhirsch (Spießer … kapitaler Schaufler), Damtier (Alttier), Damschmaltier, Damkalb – aus dem Rotwild-Modell (GLB) wie in der
// Damwild-Ansicht: kleiner, Fell mit Flecken, Spiegel und Aalstrich (DAM, damwild.js), Schaufeln aus den Scan-Stangen (DSS).
// Nur auf Karten mit echten Modellen (Insel, Revier „Mittel“). Wird nach wildgruppen.js geladen und hängt sich an bestehende Funktionen.
// Neue Wildarten (Schlüssel): damhirsch, damtier, damschmaltier, damkalb. Einziger neuer globaler Name: DAMSPIEL.
// Spielstand: keine neuen Felder im Spielstand selbst; Wildkammer-Einträge tragen optional „dam“ ({tier,seed,fell}).
const DAMSPIEL=(()=>{
const BASIS=typeof window!=='undefined'&&window.TL_TESTORDNER?'test/':'';
const ARTEN=['damhirsch','damtier','damschmaltier','damkalb'];
const istDam=kk=>ARTEN.includes(kk);
// ---------- Wildarten ----------
KINDS.damhirsch={need:5,body:'rot',name:'Damhirsch',s:.8,pts:20,kg:[60,110],free:a=>a.age!=='mittel',why:'Damhirsch der mittleren Altersklasse – geschont'};
KINDS.damtier={need:4,body:'rot',name:'Damtier',s:.69,pts:14,kg:[35,50],free:()=>true,why:'führendes Damtier – Kalb vor Alttier!'};
KINDS.damschmaltier={need:4,body:'rot',name:'Damschmaltier',s:.63,pts:11,kg:[26,36],free:()=>true,yearling:1};
KINDS.damkalb={need:2,body:'rot',name:'Damkalb',s:.5,pts:7,kg:[15,28],free:()=>true,young:1};
const ST=typeof DAM!=='undefined'?DAM.STUECKE:{};
const VAR=(S,extra)=>Object.assign({src:'deer',s:S.s*1.04,antler:0,neck:S.neck,head:S.head,tint:[1,1,1],dam:1},extra||{});
if(typeof GLB_VAR!=='undefined'&&ST.alttier){
  GLB_VAR.damhirsch=VAR(ST.schaufler3);GLB_VAR.damtier=VAR(ST.alttier);GLB_VAR.damschmaltier=VAR(ST.schmaltier);GLB_VAR.damkalb=VAR(ST.kalb)}
// Tabellen der anderen Dateien
if(typeof BOUNTY!=='undefined')Object.assign(BOUNTY,{damhirsch:620,damtier:330,damschmaltier:260,damkalb:150});
if(typeof KK_SEX!=='undefined')Object.assign(KK_SEX,{damhirsch:'männlich',damtier:'weiblich',damschmaltier:'weiblich'});
if(typeof ANA!=='undefined'){Object.assign(ANA.GROUP_OF,{damhirsch:'rot',damtier:'rot',damschmaltier:'rot',damkalb:'rot'});Object.assign(ANA.KG_TYP,{damhirsch:80,damtier:42,damschmaltier:31,damkalb:21})}
if(typeof TLPROG!=='undefined'&&TLPROG.XP_WILD)Object.assign(TLPROG.XP_WILD,{damhirsch:120,damtier:70,damschmaltier:55,damkalb:45});
if(typeof TD_WILD!=='undefined'){const z={tag:.4,morgen:1,nacht:.9};for(const [p,w] of Object.entries(z))if(TD_WILD[p]&&Object.keys(TD_WILD[p].w).length)Object.assign(TD_WILD[p].w,{damtier:w,damhirsch:w})}
// Jungtier vor Muttertier (wildgruppen.js)
if(typeof WG!=='undefined'){WG.mutterVon.damkalb='damtier';
  if(typeof WG_MUTTER!=='undefined'&&!WG_MUTTER.includes('damtier')){WG_MUTTER.push('damtier');KINDS.damtier.free=a=>!(a.fuehrend!=null?a.fuehrend:wgFuehrend(a))}}
if(typeof WEIBLICH!=='undefined')Object.assign(WEIBLICH,{damtier:1,damschmaltier:1});
// ---------- Rudel ----------
function rudel(){const n=RI(3,8),L=[];const al=Math.min(RI(1,3),Math.floor(n/2));
  for(let i=0;i<al;i++)L.push('damtier','damkalb');while(L.length<n)L.push('damschmaltier');
  if(Math.random()<.15){const i=L.lastIndexOf('damschmaltier');if(i>=0)L[i]='damhirsch';else L.push('damhirsch')}return L}
if(typeof GROUPS!=='undefined'){GROUPS.push({k:'damtier',w:1.3,m:rudel},{k:'damhirsch',w:.9,m:()=>rep('damhirsch',Math.random()<.35?RI(2,3):1)})}
// Damwild nur, wo die echten Modelle laufen (sonst hätte es keine Schaufeln/Flecken)
{const _pg=pickGroup;pickGroup=function(){let L=_pg.apply(this,arguments);
  const ok=typeof GLBA!=='undefined'&&GLBA.ready&&GLBA.useIn&&GLBA.useIn();
  for(let n=0;!ok&&n<6&&Array.isArray(L)&&L.some(istDam);n++)L=_pg.apply(this,arguments);return L}}

// ---------- Schaufeln: Stufe, Wertung (wie DTRO, hier eigenständig) ----------
const MED={b:160,s:170,g:180,d:204},MEDAL={none:{n:'keine Medaille',c:'#9a8f82',i:''},bronze:{n:'Bronze',c:'#c98a55',i:'🥉'},silber:{n:'Silber',c:'#c9cfd6',i:'🥈'},gold:{n:'Gold',c:'#e8c35a',i:'🥇'},diamant:{n:'Diamant',c:'#9fe6ff',i:'💎'}};
const TIER_A={jung:[.5,.4,.1,0,0,0,0],mittel:[0,.02,.3,.32,.24,.1,.02],alt:[0,0,.02,.08,.22,.32,.22]};
function stufe(age,kf,R){const w=(TIER_A[age]||TIER_A.mittel).map((x,i)=>x>0?x*Math.max(.15,1+1.4*(kf-.5)*(i-3)/3):0);let s=w.reduce((a,b)=>a+b,0)*R();
  for(let i=0;i<w.length;i++){if(w[i]<=0)continue;if((s-=w[i])<=0)return i}return w.findIndex(x=>x>0)}
const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100,ø=a=>(a[0]+a[1])/2;
function endsOf(m,s){if(m.tier===0)return 1;return (m.aug[s]>0?1:0)+(m.mit[s]>0?1:0)+(m.thumb[s]>.5?1:0)+m.E[s]+1}
function cic(m){if(m.tier===0)return {pts:null,rows:[],ends:2};
  const ends=endsOf(m,0)+endsOf(m,1),rand=ends<8?0:ends<12?1:ends<16?2:ends<20?3:4;
  const asym=Math.abs(m.Lp[0]-m.Lp[1])+Math.abs(m.Bp[0]-m.Bp[1])*1.5,regel=Math.max(0,Math.min(3,Math.round(m.q*3-asym/4))),abz=-(asym>6?3:asym>4.5?2:asym>3?1:0);
  const rows=[['Stangenlänge Ø',r1(ø(m.L))+' cm','× 0,5',ø(m.L)*.5],['Augsprossen Ø',r1(ø(m.aug))+' cm','× 0,25',ø(m.aug)*.25],['Schaufellänge Ø',r1(ø(m.Lp))+' cm','× 1',ø(m.Lp)],
    ['Schaufelbreite Ø',r1(ø(m.Bp))+' cm','× 1,5',ø(m.Bp)*1.5],['Rosenumfang L + R',r1(m.roseC[0])+' + '+r1(m.roseC[1])+' cm','× 1',m.roseC[0]+m.roseC[1]],
    ['Stangenumfang unten + oben',r1(m.uU)+' + '+r1(m.oU)+' cm','× 1',m.uU+m.oU],['Geweihgewicht',r2(m.kg)+' kg','× 2',m.kg*2],['Farbe · Rand/Enden · Regelmäßigkeit',m.col+' · '+rand+' · '+regel,'',m.col+rand+regel]];
  if(abz)rows.push(['Abzug ungleiche Schaufeln','','',abz]);return {pts:rows.reduce((a,r)=>a+r[3],0),rows,ends}}
function medalOf(p){return p==null?'none':p>=MED.d?'diamant':p>=MED.g?'gold':p>=MED.s?'silber':p>=MED.b?'bronze':'none'}
function trophae(tier,seed){if(typeof DSS==='undefined'||!DSS.ready)return null;const T=DSS.make(tier,seed);const c=cic(T.m);
  T.pts=c.pts==null?null:r2(c.pts);T.rows=c.rows;T.ends=c.ends;T.endsLR=[endsOf(T.m,0),endsOf(T.m,1)];T.medal=medalOf(T.pts);const M=MEDAL[T.medal];T.medalName=M.n;T.medalCol=M.c;T.medalIcon=M.i;return T}
const STUFE_STUECK=['spiesser','knieper','schaufler1','schaufler2','schaufler3','schaufler3','schaufler4'];

// ---------- Aussehen am Modell: Fell, schlanke Läufe, langer Wedel, Schaufeln ----------
let NEXT=null;   // Wildkammer: gleiches Stück wieder aufbauen
const WARTE=[];
function schaufelnAuf(a){if(!a||a.damAnt||!a.dam||a.dam.tier==null||!a.glb)return;if(typeof DSS==='undefined'||!DSS.ready){WARTE.push(a);return}
  try{const T=a.damT||(a.damT=trophae(a.dam.tier,a.dam.seed));if(!T)return;const A={root:a.glb.root,head:a.glb.head};const P=DAM.pedicles(A);T.bh=P.bh;
    const g=DSS.build(T,{farbe:0,ansatz:false});g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;o.raycast=()=>{}}});a.damAnt=DAM.mountAntler(A,g,.18)}catch(e){console.warn('Schaufeln:',e)}}
{const _mk=makeGLBAnimal;makeGLBAnimal=function(kk){const a=_mk.apply(this,arguments);
  if(!a||!istDam(kk)||!a.glb||typeof DAM==='undefined')return a;
  const nx=NEXT,seed=nx&&nx.seed!=null?nx.seed:(Math.random()*4294967295)>>>0,R=DAM.rng(seed^0x5bd1e995),fell=nx&&nx.fell||(R()<.72?'normal':R()<.6?'dunkler':'schwarz');
  const K=a.k.kg,kf=Math.max(0,Math.min(1,(a.kg-K[0])/(K[1]-K[0])));
  let sk='alttier';if(kk==='damkalb')sk='kalb';else if(kk==='damschmaltier')sk='schmaltier';
  const dam={seed,fell,tier:null};
  if(kk==='damhirsch'){dam.tier=nx&&nx.tier!=null?nx.tier:stufe(a.age,kf,R);sk=STUFE_STUECK[dam.tier]}
  const S=DAM.STUECKE[sk];a.dam=dam;a.damS=S;
  // Größe je Stufe/Stück
  if(!nx){a.s=S.s*1.04*(.97+.06*R());a.g.scale.setScalar(a.s)}
  // Fell (wie in der Ansicht) statt Rotwild-Farbe
  const B=n=>{let f=null;a.glb.root.traverse(o=>{if(!f&&o.isBone&&o.name.startsWith(n))f=o});return f};
  a.glb.root.traverse(o=>{if(o.isSkinnedMesh){const bs=o.skeleton.bones,ti=bs.findIndex(b=>/^Tail1/.test(b.name)),te=bs.findIndex(b=>/^Tail4/.test(b.name));
    o.material.color.setRGB(1,1,1);DAM.furShader(o.material,DAM.variation(fell,seed),[ti,te]);o.material.needsUpdate=true}});
  for(const sd of ['FR','FL','BR','BL']){const b=B('Leg'+sd+'2');if(b)b.scale.set(S.leg,1,S.leg)}
  const tl=B('Tail1');if(tl)tl.scale.set(1,S.tail,1);
  // Hals/Kopf-Proportionen (glbPose setzt sie aus GLB_VAR; hier je Stück)
  a.glb.V=Object.assign({},a.glb.V,{neck:S.neck,head:S.head});
  if(kk==='damhirsch'){a.damName=DSS&&DSS.TIERS?DSS.TIERS[dam.tier]:'';schaufelnAuf(a)}
  return a}}
// Schaufeln nachrüsten, sobald die Daten geladen sind
function laden(){if(typeof DSS==='undefined')return Promise.resolve(false);
  return DSS.load(BASIS+'models/trophaeen/damhirsch_schaufeln.bin').then(()=>{for(const a of WARTE.splice(0))schaufelnAuf(a);return true}).catch(e=>{console.warn('Damhirsch-Schaufeln:',e&&e.message);return false})}
setTimeout(laden,0);   // gleich mitladen (unabhängig vom Laden der Modelle)

// ---------- Ansprechen: Stufe beim Damhirsch zeigen ----------
{const _mk2=makeGLBAnimal;makeGLBAnimal=function(kk){const a=_mk2.apply(this,arguments);if(a&&kk==='damhirsch'&&a.damName)a.ageLabel=a.ageLabel+' · '+a.damName;return a}}

// ---------- Wertung ----------
{const _tr=trophy;trophy=function(a){if(!a||!istDam(a.kk))return _tr.apply(this,arguments);
  if(a.kk!=='damhirsch')return {name:'keine Wertung',col:'#9a8f82',keine:a.kk==='damkalb'?'Jungtier – keine Wertung':'weibliches Stück – ohne Geweih'};
  const T=a.damT||(a.dam&&a.dam.tier!=null?(a.damT=trophae(a.dam.tier,a.dam.seed)):null);if(!T)return {name:'Damhirsch',col:'#9a8f82'};
  if(T.pts==null)return {name:T.name+' · keine Wertung',col:'#9a8f82',keine:'Spießer werden nicht gewertet'};
  return {name:T.name+' · '+T.pts.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' CIC'+(T.medal!=='none'?' · '+T.medalName:''),col:T.medalCol}}}

// ---------- Wildkammer: Stück behält Fell und Schaufeln ----------
if(typeof wkMakeItem==='function'){const _wi=wkMakeItem;wkMakeItem=function(a){const it=_wi.apply(this,arguments);if(it&&a&&a.dam)it.dam={tier:a.dam.tier,seed:a.dam.seed,fell:a.dam.fell};return it}}
if(typeof wkModel==='function'){const _wm=wkModel;wkModel=function(it){NEXT=it&&it.dam||null;try{return _wm.apply(this,arguments)}finally{NEXT=null}}}
if(typeof WK_SMALL!=='undefined')Object.assign(WK_SMALL,{damkalb:1});

return {ARTEN,istDam,trophae,stufe,cic,laden,STUFE_STUECK,setNext(n){NEXT=n},get warten(){return WARTE.length}};   // setNext: Wildbestand gibt Seed und Stufe vor (wildbestand.js)
})();
