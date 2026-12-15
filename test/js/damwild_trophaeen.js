'use strict';
// ===================== Damhirsch-Trophäen: Stufen, Maße, CIC (vereinfacht), Medaillen =====================
// Hängt den Damhirsch in TRO ein (TRO.KINDS.damhirsch, TRO.make/roll/build/mountOnHead), ohne trophaeen.js zu ändern.
// CIC an die Formel für Damhirsche angelehnt: Stangenlänge Ø × 0,5 · Augsprossen Ø × 0,25 · Schaufellänge Ø × 1 ·
// Schaufelbreite Ø × 1,5 · Rosenumfang L + R · Stangenumfang unten + oben · Geweihgewicht kg × 2 ·
// Zuschläge (Farbe 0–2, Schaufelrand/Enden 0–4, Regelmäßigkeit 0–3) · Abzüge (ungleiche Schaufeln, fehlende Sprossen).
// Medaillen: Bronze 160 · Silber 170 · Gold 180 · Diamant 204 (Spiel). Keine Wertung: weibliche Stücke, Kälber, Spießer.
// Benötigt: TRO (trophaeen.js), DSCH (damwild_schaufel.js). Einziger neuer globaler Name: DTRO.
const DTRO=(()=>{
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100;
const rng=TRO.rng;
const KIND={name:'Damhirsch',what:'Schaufeln',price:550,med:{b:160,s:170,g:180,d:204},tiers:[
  {n:'Spießer',a:[.50,0,0],keine:'zu jung – Spießer werden nicht gewertet'},{n:'Knieper',a:[.40,.02,0]},
  {n:'geringer Schaufler',a:[.10,.30,.02]},{n:'mittlerer Schaufler',a:[0,.32,.08]},{n:'guter Schaufler',a:[0,.24,.22]},
  {n:'starker Schaufler',a:[0,.10,.32]},{n:'kapitaler Schaufler',a:[0,.02,.22]}]};
// Maße je Stufe: [von, bis] (cm, kg)
const RANGE=[
 /*Spießer*/ {L:[12,22],aug:[0,0],mit:[0,0],Lp:[0,0],Bp:[0,0],rose:[8.5,11],uU:[6,7.5],oU:[5,6.5],kg:[.12,.3],ends:[0,0],thumb:[0,0]},
 /*Knieper*/ {L:[30,40],aug:[6,10],mit:[3,7],Lp:[10,14],Bp:[4,6],rose:[11,13],uU:[7.5,8.5],oU:[6.5,7.5],kg:[.45,.8],ends:[2,3],thumb:[0,0]},
 /*gering*/  {L:[45,52],aug:[9,12],mit:[7,10],Lp:[24,29],Bp:[8,10],rose:[14,16],uU:[9,10],oU:[8,9],kg:[1.4,1.9],ends:[3,5],thumb:[1,2]},
 /*mittel*/  {L:[52,58],aug:[11,14],mit:[9,12],Lp:[29,33],Bp:[10,12.5],rose:[16,18],uU:[10,11],oU:[9,10],kg:[1.9,2.5],ends:[4,6],thumb:[1.5,3]},
 /*gut*/     {L:[58,63],aug:[13,16],mit:[10,13],Lp:[33,37],Bp:[12.5,14.5],rose:[18,19.5],uU:[11,12],oU:[10,11],kg:[2.5,3.0],ends:[5,8],thumb:[2.5,4]},
 /*stark*/   {L:[63,68],aug:[15,18],mit:[11,14],Lp:[37,41],Bp:[14.5,16.5],rose:[19.5,21],uU:[12,13],oU:[11,12],kg:[3.0,3.6],ends:[6,9],thumb:[3,4.5]},
 /*kapital*/ {L:[68,75],aug:[17,21],mit:[12,15],Lp:[41,46],Bp:[16.5,20],rose:[21,23.5],uU:[13,14.5],oU:[12,13.5],kg:[3.6,4.6],ends:[8,12],thumb:[3.5,5.5]}];

function measure(tier,R){
  const G=RANGE[tier],q=R(),m={q,typ:'normal',tier};const pick=a=>lerp(a[0],a[1],clamp(q*.7+R()*.3,0,1));
  const side=(a,j)=>{const v=pick(a)*(1+(R()-.5)*j);return [v,v*(1+(R()-.5)*j*1.4)]};// zwei Seiten, leicht verschieden
  m.L=side(G.L,.06);m.aug=side(G.aug,.12);m.mit=side(G.mit,.16);m.Lp=side(G.Lp,.07);m.Bp=side(G.Bp,.10);m.roseC=side(G.rose,.04);m.thumb=side(G.thumb,.3);
  m.uU=pick(G.uU)*(.97+.06*R());m.oU=pick(G.oU)*(.97+.06*R());m.kg=pick(G.kg)*(.95+.1*R());
  m.E=[0,1].map(()=>Math.round(lerp(G.ends[0],G.ends[1],clamp(q*.6+R()*.5,0,1))));
  // ab und zu fehlt eine Mittelsprosse (schwächere Stufen)
  m.noMit=[false,false];if(tier>=2&&tier<=4&&R()<.18){const s=R()<.5?0:1;m.mit[s]=0;m.noMit[s]=true}
  m.col=clamp(Math.round(q*2+(R()-.5)),0,2);m.pearl=clamp(.25+.6*q+(R()-.5)*.2,0,1);
  m.seeds=[Math.floor(R()*1e9),Math.floor(R()*1e9)];
  // Lage (für das 3D-Modell): Auslage und Neigung
  m.lean=lerp(.26,.38,R());m.tilt=lerp(.08,.18,R());m.bh=lerp(3.8,4.6,R());
  return m}
// Enden je Seite: Augspross + Mittelspross + Daumen + Schaufelenden + Schaufelspitze
function endsOf(m,s){if(m.tier===0)return 1;return (m.aug[s]>0?1:0)+(m.mit[s]>0?1:0)+(m.thumb[s]>.5?1:0)+m.E[s]+1}
function cic(m){
  const ø=a=>(a[0]+a[1])/2;if(m.tier===0)return {pts:null,rows:[],ends:2,size:ø(m.L)};
  const eL=endsOf(m,0),eR=endsOf(m,1),ends=eL+eR;
  const rand=ends<8?0:ends<12?1:ends<16?2:ends<20?3:4;
  const asym=Math.abs(m.Lp[0]-m.Lp[1])+Math.abs(m.Bp[0]-m.Bp[1])*1.5;const regel=clamp(Math.round(m.q*3-asym/4),0,3);
  const abz=-(asym>6?3:asym>4.5?2:asym>3?1:0)-(m.noMit[0]||m.noMit[1]?1:0);
  const rows=[['Stangenlänge Ø',r1(ø(m.L))+' cm','× 0,5',ø(m.L)*.5],['Augsprossen Ø',r1(ø(m.aug))+' cm','× 0,25',ø(m.aug)*.25],
    ['Schaufellänge Ø',r1(ø(m.Lp))+' cm','× 1',ø(m.Lp)],['Schaufelbreite Ø',r1(ø(m.Bp))+' cm','× 1,5',ø(m.Bp)*1.5],
    ['Rosenumfang L + R',r1(m.roseC[0])+' + '+r1(m.roseC[1])+' cm','× 1',m.roseC[0]+m.roseC[1]],
    ['Stangenumfang unten + oben',r1(m.uU)+' + '+r1(m.oU)+' cm','× 1',m.uU+m.oU],['Geweihgewicht',r2(m.kg)+' kg','× 2',m.kg*2],
    ['Farbe · Schaufelrand/Enden · Regelmäßigkeit',m.col+' · '+rand+' · '+regel,'0–2 · 0–4 · 0–3',m.col+rand+regel]];
  if(abz)rows.push(['Abzug'+(asym>3?' ungleiche Schaufeln':'')+(m.noMit[0]||m.noMit[1]?' · Mittelspross fehlt':''),'','',abz]);
  return {pts:rows.reduce((a,r)=>a+r[3],0),rows,ends,size:Math.max(m.L[0],m.L[1])}}

// Stufe nach Alter (jung/mittel/alt) und Gewicht (0 = leicht … 1 = schwer)
function pickTier(age,kgFrac,R){const ai=Math.max(0,TRO.AGES.indexOf(age)),kf=kgFrac==null?.5:clamp(kgFrac,0,1);
  const ws=KIND.tiers.map((t,i)=>t.a[ai]>0?t.a[ai]*Math.max(.15,1+1.4*(kf-.5)*(i-3)/3):0);let s=ws.reduce((a,b)=>a+b,0)*R();
  for(let i=0;i<ws.length;i++){if(ws[i]<=0)continue;if((s-=ws[i])<=0)return i}return ws.findIndex(w=>w>0)}
function medalOf(pts){const md=KIND.med;if(pts==null)return 'none';return pts>=md.d?'diamant':pts>=md.g?'gold':pts>=md.s?'silber':pts>=md.b?'bronze':'none'}
function make(tier,seed,info){seed=(seed>>>0)||Math.floor(Math.random()*4294967295);const R=rng(seed),t=KIND.tiers[tier];
  const m=measure(tier,R),c=cic(m),pts=c.pts==null?null:Math.round(c.pts*100)/100,medal=medalOf(pts),M=TRO.MEDAL[medal];
  return Object.assign({kk:'damhirsch',kind:KIND.name,what:KIND.what,tier,name:t.n,sp:0,typ:'normal',typName:'',seed,m,rows:c.rows,ends:c.ends,
    endsLR:[endsOf(m,1),endsOf(m,0)],pts,keine:pts==null?t.keine:null,medal,medalName:M.n,medalCol:M.c,medalIcon:M.i,price:KIND.price},info||{})}

// Maße → Bauplan je Seite für DSCH (Index 0 = rechte Stange)
function sides(T){const m=T.m,kind=T.tier===0?'spiess':T.tier===1?'knieper':'schaufel';
  return [0,1].map(s=>({kind,L:m.L[s],r0:m.roseC[s]/(2*Math.PI*1.28),aug:m.aug[s],mit:m.mit[s],Lp:m.Lp[s],Bp:m.Bp[s],nEnds:m.E[s],thumb:m.thumb[s],
    seed:m.seeds[s],pearl:m.pearl,lean:m.lean,tilt:m.tilt,endF:lerp(.85,1.15,m.q)}))}
// 3D: mount 'kopf' = nur das Geweih (Rosenböden bei ±bh), 'schaedel' = auf dem Schädel, 'brett' = präpariert auf Brett
function shield(){const M=TRO.mats(),g=new THREE.Group(),w=15,h=23,sh=new THREE.Shape();sh.moveTo(0,-h);sh.quadraticCurveTo(w*1.05,-h*.75,w,h*.15);sh.quadraticCurveTo(w*.95,h*.75,w*.45,h);sh.quadraticCurveTo(0,h*.82,-w*.45,h);sh.quadraticCurveTo(-w*.95,h*.75,-w,h*.15);sh.quadraticCurveTo(-w*1.05,-h*.75,0,-h);
  const depth=2.4,geo=new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelThickness:depth*.35,bevelSize:depth*.35,bevelSegments:2,curveSegments:24});g.add(new THREE.Mesh(geo,[M.wood,M.woodE]));return {g,depth}}
function build(T,mount,opt){opt=opt||{};mount=mount||'brett';const out=new THREE.Group(),bh=opt.bh||T.m.bh;
  const ant=DSCH.pair(sides(T),bh,{voxel:opt.voxel});out.add(ant);let tris=ant.userData.tris;
  if(mount!=='kopf'){const R=rng(T.seed^0x51ed);const sk=new THREE.Mesh(TRO.skullLoft(bh,.86,R,undefined,(T.m.roseC[0]+T.m.roseC[1])/(4*Math.PI)),TRO.mats().bone);sk.castShadow=true;out.add(sk)}
  if(mount==='brett'){const g=new THREE.Group(),S=shield();out.rotation.x=.85;out.position.set(0,10,S.depth*1.35+6);g.add(S.g);S.g.position.set(0,-6,0);
    const pl=new THREE.Mesh(new THREE.BoxGeometry(7,1.7,.25),TRO.mats().plate);pl.position.set(0,-25,S.depth*.4+.2);g.add(pl);g.add(out);g.userData={tris};return g}
  out.userData={tris};return out}

// In TRO einhängen
TRO.KINDS.damhirsch=KIND;
const _make=TRO.make,_roll=TRO.roll,_build=TRO.build,_mount=TRO.mountOnHead,_medal=TRO.medalOf;
TRO.make=(kk,tier,seed,info)=>kk==='damhirsch'?make(tier,seed,info):_make(kk,tier,seed,info);
TRO.roll=(kk,age,kgFrac,seed)=>{if(kk!=='damhirsch')return _roll(kk,age,kgFrac,seed);seed=(seed>>>0)||Math.floor(Math.random()*4294967295);
  return make(pickTier(age,kgFrac,rng(seed^0x5bd1e995)),seed,{age})};
TRO.build=(T,mount)=>T&&T.kk==='damhirsch'?build(T,mount==='kopf'?'kopf':'brett'):_build(T,mount);
TRO.medalOf=(kk,pts,sp)=>kk==='damhirsch'?medalOf(pts):_medal(kk,pts,sp);
TRO.mountOnHead=(T,headBone,s)=>{if(!T||T.kk!=='damhirsch')return _mount(T,headBone,s);
  // fürs Spiel später: Kopf-Raum wie Rotwild (Rosenstöcke bei (±4,2; 9; Schädeldecke)); bis dahin DAM.mountAntler benutzen
  return null};
return {KIND,RANGE,pickTier,make,measure,cic,sides,build,medalOf,endsOf,shield};
})();
