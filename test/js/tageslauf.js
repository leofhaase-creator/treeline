// ===================== Tageslauf (Teil 1, 05.12.) =====================
// Auf der Insel läuft die Uhr rund um die Uhr: Abend → Nacht → Morgendämmerung → Tag → Abend …
// TD.min = Minuten seit Mitternacht (0…1440), TD.tag = Tageszähler (springt um Mitternacht).
// dayT bleibt als „Dunkelheit“ für den Rest des Codes erhalten: 0 = 19:30 (Sonnenuntergang), 1 = Nacht,
// negativ = heller Tag (−2 = Mittag). Alle anderen Stellen lesen dayT nur, die Uhr läuft hier.
const TD={min:19*60+30,tag:1,phase:'',inited:false};
const TD_TEMPO=3;                                       // Jahreszeiten 12/2026: ein Spieltag dauert ca. 1 Stunde echt (vorher ca. 3 Stunden)
const TD_RATE=()=>clockRate()/MP.dur*TD_TEMPO;          // Spielminuten pro echter Sekunde (Insel: 120/900 × 3)
// Dunkelheit über den Tag (Minute → dayT), dazwischen linear
const TD_CURVE=[[0,1],[270,1],[330,.62],[390,0],[480,-1],[750,-2],[1020,-1],[1170,0],[1290,1],[1440,1]];
function tdDark(m){m=((m%1440)+1440)%1440;for(let i=0;i<TD_CURVE.length-1;i++){const a=TD_CURVE[i],b=TD_CURVE[i+1];if(m<=b[0])return a[1]+(b[1]-a[1])*(m-a[0])/(b[0]-a[0])}return 1}
// Tageszeiten: morgen 04:30–08:00, tag 08:00–18:00, abend 18:00–21:30, nacht 21:30–04:30
function tdPhaseOf(m){m=((m%1440)+1440)%1440;return m>=270&&m<480?'morgen':m>=480&&m<1080?'tag':m>=1080&&m<1290?'abend':'nacht'}
const TD_NAME={morgen:'Morgendämmerung',tag:'Tag',abend:'Abend',nacht:'Nacht'};
function tdOn(){return typeof isIsle==='function'&&isIsle()}
function tdClock(m){m=Math.floor(((m%1440)+1440)%1440);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}

// ---------- Himmel: Tag-Farben und Sonnenstand ----------
// Vor die Abend-Tabelle (t=0…1) kommen helle Tag-Werte (t=−2 Mittag, t=−1 Vormittag/Nachmittag)
DAY.unshift([-2,[.72,.8,.9],[.3,.5,.82],.98,.8,[1,.95,.88]],[-1,[.84,.79,.72],[.34,.5,.78],1.04,.9,[1,.88,.72]]);
{const A0=Math.atan2(-.83,-.55),_ad=applyDay;applyDay=function(t){
  const r=_ad.apply(this,arguments);
  if(tdOn()){ // Sonne wandert: morgens Osten (gegenüber vom Abendhimmel), mittags Süden, abends wie bisher
    const f=clamp((TD.min-300)/(1230-300),0,1),az=A0+Math.PI*(1-f),c=Math.cos(sunEl);
    skyU.sunDir.value.set(Math.cos(az)*c,Math.sin(sunEl),Math.sin(az)*c).normalize()}
  return r}}

// ---------- Uhr und Tageszähler ----------
{const _ct=clockText;clockText=function(){return tdOn()?tdClock(TD.min):_ct.apply(this,arguments)}}
function tdTag(){return typeof SAVE!=='undefined'&&SAVE.tag?SAVE.tag:TD.tag}
function tdHud(){
  let e=document.getElementById('tagNr');const c=document.getElementById('clock');if(!c)return;
  if(!e){e=document.createElement('span');e.id='tagNr';c.insertAdjacentElement('afterend',e);
    const st=document.createElement('style');st.textContent='#mmInfo #clock{display:inline-block}#tagNr{font-size:12px;font-weight:700;margin-left:7px;padding:1px 6px;border-radius:7px;background:rgba(255,255,255,.14);vertical-align:3px}#tagNr:empty{display:none}';document.head.appendChild(st)}
  e.textContent=tdOn()?'Tag '+tdTag():'';
}

// ---------- Uhr setzen (auch von außen: Schlafen, Spielstand) ----------
function tdSet(min,quiet){
  TD.min=((min%1440)+1440)%1440;dayT=tdDark(TD.min);
  try{applyDay(Math.min(1,dayT));document.getElementById('clock').textContent=clockText()}catch(e){}
  const ph=tdPhaseOf(TD.min);if(ph!==TD.phase){const old=TD.phase;TD.phase=ph;if(old)tdRedistribute(quiet?0:1)}
  tdHud();
}
// Mitternacht: neuer Tag. Geborgene Stücke und ihre Punkte wandern ins Gesamt (wie „Nochmal“), offene Nachsuchen bleiben.
function tdNewDay(){
  TD.tag=tdTag()+1;
  if(typeof SAVE!=='undefined'){
    const done=report.filter(r=>!r.pend),pts=done.reduce((s,r)=>s+(r.p||0),0);
    if(SAVE.gateDone)SAVE.streckeAlt=SAVE.streckeAlt.concat(done.map(saveRepEntry)).slice(-300);
    SAVE.ptsAlt+=pts;score=Math.max(0,score-pts);for(let i=report.length-1;i>=0;i--)if(!report[i].pend)report.splice(i,1);
    SAVE.tag=TD.tag;try{renderHud()}catch(e){}
    if(typeof saveSoon==='function')saveSoon('neuer Tag');
  }
  tdHud();msg('Mitternacht – Tag '+TD.tag+' beginnt',3);
}

// ---------- Wild je Tageszeit ----------
// Tagsüber steht Wild im Einstand (dichter Wald), wenig Stücke; in der Dämmerung und nachts zieht es auf Wiesen und Felder.
// Rehwild: morgens/abends; Rotwild: Dämmerung + Nacht; Sauen: vor allem nachts; Fuchs: Dämmerung + Nacht.
const TD_WILD={
  tag:   {max:12,lich:.3, wald:.75,w:{rehbock:1,ricke:1,hirsch:.35,alttier:.35,bache:.12,ueberl:.12,keiler:.1,fuchs:.3}},
  morgen:{max:24,lich:.85,wald:.3, w:{rehbock:1.3,ricke:1.3,hirsch:1,alttier:1,bache:.6,ueberl:.6,keiler:.5,fuchs:.8}},
  abend: {max:29,lich:.85,wald:.3, w:{}},
  nacht: {max:22,lich:.75,wald:.2, w:{rehbock:.45,ricke:.45,hirsch:1,alttier:1,bache:1.9,ueberl:1.8,keiler:1.7,fuchs:1.3}}};
function tdWild(){return TD_WILD[tdOn()?(TD.phase||tdPhaseOf(TD.min)):'abend']}
function tdMaxWild(){return tdOn()?tdWild().max:29}
{const _pg=pickGroup;pickGroup=function(){
  if(!tdOn())return _pg.apply(this,arguments);
  const o=MP.weights,w=tdWild().w,adj=Object.assign({},o);for(const g of GROUPS){const base=o[g.k]!==undefined?o[g.k]:g.w;adj[g.k]=base*(w[g.k]!==undefined?w[g.k]:1)}
  MP.weights=adj;try{return _pg.apply(this,arguments)}finally{MP.weights=o}}}
// Auf der Kanzel: tagsüber kommt seltener Wild auf die Lichtung
{const _wf=wpFor;wpFor=function(a){
  if(tdOn()&&MP.mode==='pirsch'&&Math.random()>tdWild().lich/.85){const s=isleSeatZone;isleSeatZone=()=>null;try{return _wf.apply(this,arguments)}finally{isleSeatZone=s}}
  return _wf.apply(this,arguments)}}
// Zu Fuß: tagsüber eher im Wald auftauchen, nachts eher im Offenen
{const _sp=spawnPoint0;spawnPoint0=function(isSau){
  if(!tdOn()||MP.mode!=='pirsch'||typeof forestD!=='function')return _sp.apply(this,arguments);
  const want=tdWild().wald;let best=null,bs=-1;
  for(let n=0;n<6;n++){const p=_sp.apply(this,arguments);if(!p)continue;const f=forestD(p.x,p.z),s=want>.5?f:1-f;if(s>bs){bs=s;best=p}if(Math.random()<.25)break}
  return best}}
// Wechsel der Tageszeit: Wild außer Sicht verteilt sich neu (ein Teil verschwindet, der Rest zieht zu neuen Plätzen)
function tdRedistribute(say){
  if(!tdOn())return;
  const keep=tdWild().max,busy=a=>a.state==='down'||a.wounded||a.state==='flee'||a.state==='deathrun'||a.state==='alert';
  let alive=animals.filter(a=>a.state!=='down').length;
  for(const L of animals.filter(a=>!a.leader&&!a.removed)){
    const grp=animals.filter(a=>a===L||a.leader===L);
    if(grp.some(busy))continue;
    if(grp.some(a=>Math.hypot(a.g.position.x-PL.x,a.g.position.z-PL.z)<110))continue;   // was man sehen kann, bleibt
    if(alive>keep*.6||Math.random()<.4){for(const a of grp){a.removed=true;scene.remove(a.g)}alive-=grp.length;continue}
    try{if(L.state!=='leave'){L.target=wpFor(L);L.state='walk'}}catch(e){}
  }
  for(let i=animals.length-1;i>=0;i--)if(animals[i].removed)animals.splice(i,1);
  spawnT=Math.min(spawnT,1.5);
  if(say)msg(TD_NAME[TD.phase],2.5);
}

// ---------- Takt (aus der Hauptschleife in ui.js) ----------
// gibt true zurück, wenn die Insel-Uhr gelaufen ist (dann entfällt die alte Abend-Uhr und das Jagdende am Morgen)
function tdTick(dt){
  if(!tdOn())return false;
  if(!TD.inited){TD.inited=true;if(TD.min===1170&&dayT>0)TD.min=1170+Math.min(dayT,4.5)*clockRate()}
  const pv=TD.min;let m=pv+dt*TD_RATE();
  if(m>=1440){m-=1440;tdNewDay()}
  const wasDark=tdDark(pv)>=1;tdSet(m);
  if(!wasDark&&dayT>=1&&pv>1000)msg(hasThermal()?'Büchsenlicht vorbei – mit Wärmebild jagst du weiter':'Büchsenlicht vorbei – nachts jagst du nur mit Wärmebild',4);
  return true;
}
// Spielstand: Uhrzeit in Minuten (uhrzeitMin) und Tag
function tdLoad(s){
  TD.inited=true;TD.phase='';
  if(s&&isFinite(s.tag))TD.tag=Math.max(1,Math.floor(s.tag));
  const m=s&&isFinite(s.uhrzeitMin)?s.uhrzeitMin:1170+Math.min(s&&s.uhrzeit||0,4.5)*clockRate();
  tdSet(m,true);
}
