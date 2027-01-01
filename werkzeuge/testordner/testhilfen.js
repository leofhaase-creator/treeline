'use strict';
// ===================== Test-Hilfen – NUR im Testordner test/ =====================
// Diese Datei liegt bewusst NICHT in js/. werkzeuge/testordner.sh kopiert sie nach test/js/ und lädt sie nur in test/index.html.
// Im echten Spiel (Hauptordner) gibt es dadurch: keinen Gast-Start, kein Testgeld, keinen Test-Knopf.
// Enthält: Start ohne Anmeldung (eigener Speicher tltest:, kein Server), 100.000 $ Startgeld, Testgeld-Trick
// (5× schnell auf die Kontoanzeige tippen) und EIN Knopf „Test“ unten links: Geld, Erfahrung, Level, alles erforschen, Tutorial neu starten, 1 Monat / 1 Jahr springen, Spielstand zurücksetzen.
// Das Menü hat links Bereiche (Zeit und Wetter, Wild herbeiholen, Teleportieren, Bauen, Geld und Level, Leistung und Fehler). Baupläne sind hier gratis.
// Alle weiteren Abkürzungen gibt es nur noch als Funktionen für automatische Prüfungen: tXp, tLevel, tTest('fp'|'alles'|'null'|'tutV'|…), HEGE, TRR.
if(!window.TL_TESTORDNER)throw new Error('testhilfen.js gehört nur in den Testordner');

// ---------- Start ohne Anmeldung (vorher in konto.js) ----------
// Ohne Anmeldung hat das echte Spiel nur die alten Einzel-Schlüssel gespeichert (Geld, Ausrüstung, Einstellungen) – Kirrung, Futter-Ware,
// Schlachthaus und Quad-Ladung gingen beim Neuladen verloren (deshalb war gekaufte Ware „unsichtbar“). Im Testordner liegt deshalb der
// ganze Spielstand im Gerät (Schlüssel tltest:treeline-gast) und wird beim Start wie ein Konto-Stand geladen.
function tGastLaden(){try{const g=JSON.parse(localStorage.getItem('treeline-gast')||'null');if(g&&typeof g==='object')saveBegin(g,'geraet')}catch(e){console.warn('Gast-Stand',e)}}
{const _n=saveNow;saveNow=function(){const r=_n.apply(this,arguments);try{if(SAVE.guest&&!SAVE.code&&SAVE.gateDone){const s=saveCollect();s.t=Date.now();localStorage.setItem('treeline-gast',JSON.stringify(s))}}catch(e){}return r}}
{const _o=tlGateOpen;tlGateOpen=function(late){if(late){TL_LATE=false;return}TL_LATE=false;SAVE.guest=true;tGastLaden();return tlFinish('Testordner: eigener Speicher, nichts geht auf den Server')}}
{const _g=tlGateStart;tlGateStart=async function(){SAVE.guest=true;TL_LATE=false;tGastLaden();return tlFinish('Testordner: eigener Speicher, nichts geht auf den Server')}}

// ---------- 100.000 $ Startgeld (vorher in shopgame.js) ----------
{const _f=shopFresh;shopFresh=function(){const s=_f.apply(this,arguments);s.money=100000;return s}}

// ---------- Testgeld-Trick: 5× schnell auf die Kontoanzeige tippen → mindestens 100.000 $ (vorher in range.js) ----------
(()=>{let taps=[];const give=()=>{SH.money=Math.max(SH.money,100000);shopSave();try{renderHud();updateStartInfo()}catch(e){}msg('Testgeld: Konto '+fmtD(SH.money),3)};
  for(const id of ['startLoad','pts']){const e=document.getElementById(id);if(!e)continue;e.style.pointerEvents='auto';e.style.cursor='default';
    e.addEventListener('pointerdown',()=>{const t=Date.now();taps=taps.filter(x=>t-x<2500);taps.push(t);if(taps.length>=5){taps=[];give()}})}})();

// ---------- XP und Level für Tests (das echte Spiel hat dafür keine offene Funktion) ----------
function tXp(n){
  if(!TLPROG.story()||!(n>0))return;const L0=TLPROG.level();TLPROG.st().xp=Math.round(TLPROG.st().xp+n);const L1=TLPROG.level();
  TLMODUS_toast('+'+n+' XP · Test');if(L1>L0){const neu=TLPROG.fpBis(L1)-TLPROG.fpBis(L0);setTimeout(()=>TLMODUS_toast('Level '+L1+' erreicht! +'+neu+' Forschungspunkte',true),900)}
  saveSoon('test');TLMODUS_gast();TLMODUS_anzeige();
}
function tLevel(L){L=Math.max(1,Math.min(TLPROG.LV_MAX,L|0));TLPROG.st().xp=TLPROG.XP_AB[L];saveSoon('test');TLMODUS_gast();TLMODUS_anzeige()}
{const _a=TLMODUS_anzeige;TLMODUS_anzeige=function(){const r=_a.apply(this,arguments);try{TLMODUS_testRender()}catch(e){}return r}}

// ---------- Zeit springen: wie Schlafen, aber gratis und ohne die Uhrzeit zu ändern ----------
// Jeder Monat läuft einzeln durch (Jahreszeit, Wildbestand, Ernte mit Abrechnung des Flurschadens, Kirrung). Ungekühltes Wildbret verdirbt wie beim Schlafen.
function tSpringen(n){
  if(!started||typeof tdOn!=='function'||!tdOn()){TLMODUS_toast('Springen geht erst im Revier oder auf der Insel');return false}
  if(typeof STUT!=='undefined'&&STUT.on){TLMODUS_toast('Erst den Jagdschein fertig machen');return false}
  const min=TD.min;
  try{if(typeof WK!=='undefined'&&WK.verdirbt)WK.verdirbt(true)}catch(e){console.warn('Springen: Wildbret',e)}
  try{if(typeof anschuesseLoeschen==='function')anschuesseLoeschen()}catch(e){console.warn('Springen: Anschüsse',e)}
  for(let i=0;i<n;i++)tdNewDay();
  tdSet(min,true);
  for(const a of animals)if(a.state!=='down'&&!a.removed){a.removed=true;try{scene.remove(a.g)}catch(e){}}
  for(let i=animals.length-1;i>=0;i--)if(animals[i].removed)animals.splice(i,1);
  try{tdRedistribute(0)}catch(e){}
  if(typeof spawnT!=='undefined')spawnT=Math.min(spawnT,1.5);
  saveSoon('test');TLMODUS_toast((n===12?'1 Jahr':n===1?'1 Monat':n+' Monate')+' weiter: '+JL.name());return true}

// ---------- Funktionen für automatische Prüfungen (früher Menüpunkte) ----------
function tTest(t,wert){const P=TLPROG;if(TLMODUS.modus!=='story'){TLMODUS_toast('Nur im Story-Modus');return}
  if(t==='lv')tLevel(+wert||1);
  if(t==='fp')P.st().fpExtra=(P.st().fpExtra||0)+5;
  if(t==='alles')P.st().erforscht=P.knoten.filter(k=>!k.bald).map(k=>k.id);
  if(t==='null'){P.st().erforscht=[];P.st().fpExtra=0}
  if((t==='tutZ'||t==='tutV')&&STUT.on)STUT_go(STUT.i+(t==='tutV'?1:-1),{setup:true});
  if(t==='tutNeu'){P.st().tut={i:0,fertig:0};STUT.on=false;STUT_start()}
  if(t==='tutFertig'){if(!STUT.on&&P.st().tut&&P.st().tut.fertig)return;STUT_fertig();if(!P.st().tut.geborgen&&P.level()<2)tLevel(2)}
  saveSoon('test');TLMODUS_anzeige()}
function tReset(){TLMODUS.wechselt=true;SAVE.gateDone=false;
  // nur die Schlüssel des Testordners (Präfix tltest: bzw. im Revier tlrevier:) löschen
  for(const L of [localStorage,sessionStorage])try{const raw=[];for(let i=0;i<L.length;i++){const k=L.key(i);if(k&&k.indexOf(TL_PRAEFIX)===0)raw.push(k.slice(TL_PRAEFIX.length))}for(const k of raw)L.removeItem(k)}catch(x){}
  TLMODUS_toast('Spielstand gelöscht – lädt neu',true);setTimeout(()=>location.reload(),700)}

// ---------- Einstellungen des Testmenüs (nur Testordner) ----------
const tMerk=(()=>{let m={};try{m=JSON.parse(localStorage.getItem('treeline-testmenue')||'{}')||{}}catch(e){}return m})();
const tMerken=()=>{try{localStorage.setItem('treeline-testmenue',JSON.stringify(tMerk))}catch(e){}};

// ---------- Baupläne gratis (nur Testordner) ----------
// Alle Baupläne sind da, ohne Kauf, Level oder Forschung. Beim Speichern und Laden sieht das Spiel nur die wirklich
// gekauften Pläne (tEcht > 0), deshalb landet nichts Geschenktes im Spielstand. Die Stufen der Lodge hängen an derselben
// Frage (lodge_material.js). Aufgerufen ganz zum Schluss aus testende.js.
let tEcht=0;
function tFreiAn(){return tMerk.frei!==false&&!tEcht}
function tFreiEinbau(){
  if(typeof BAU==='undefined'||BAU.tFrei)return;BAU.tFrei=true;let echt=BAU.plaene;
  Object.defineProperty(BAU,'plaene',{configurable:true,enumerable:true,get(){return tFreiAn()?Object.keys(BAU.TYP):echt},set(v){echt=v}});
  const mitEcht=f=>function(){tEcht++;try{return f.apply(this,arguments)}finally{tEcht--}};
  saveCollect=mitEcht(saveCollect);saveApply=mitEcht(saveApply);saveBegin=mitEcht(saveBegin);
  BAU.dirty=true}

// ---------- Teleport ----------
const tRevier=()=>!!window.TL_REVIER&&typeof REVIER!=='undefined';
// Ist hier Platz? Nie in Wasser, Bäumen oder Gebäuden; Fahrzeuge auch nicht in weichem Moorboden
function tPlatzFrei(x,z,r,fz){
  if(heightAt(x,z)<.9)return false;
  if(typeof lodgeFoot==='function'&&lodgeFoot(x,z))return false;
  if(typeof lodgeFootW==='function'&&lodgeFootW(x,z,r))return false;
  if(vehTree(x,z,r))return false;
  for(const k of ISLE.kanz)if(Math.hypot(x-k.x,z-k.z)<r+2.4)return false;
  if(typeof BAU!=='undefined')for(const o of BAU.obj.concat(BAU.fest))if(Math.hypot(x-o.x,z-o.z)<r+2.4)return false;
  if(tRevier()){const n=REVIER.belag(x,z),B=REVIER.WELTB,G=REVIER.KARTENBILD&&REVIER.KARTENBILD.G;
    if(n===120||n===124||B.hausAn(x,z,r)||fz&&REVIER.weich(x,z))return false;
    if(G&&(x<G.x0+45||x>G.x1-45||z<G.z0+45||z>G.z1-45))return false}
  if(fz)for(const o of FZ.list)if(o!==fz&&o.owned&&o.ready&&Math.hypot(x-o.x,z-o.z)<r+2)return false;
  return true}
function tFreierPlatz(x,z,r,fz){
  for(let d=0;d<=90;d+=1.5){const n=d?Math.ceil(d*2.2):1;for(let i=0;i<n;i++){const a=i/n*6.283,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(tPlatzFrei(px,pz,r,fz))return {x:px,z:pz}}}
  return null}
function tDraussen(){
  if(typeof WK!=='undefined'&&WK.in)wkRestoreLodge();
  if(LODGE.in){LODGE.in=false;if(LODGE.int)LODGE.int.visible=false;scene.fog.near=MP.fog[0];scene.fog.far=MP.fog[1]}
  document.body.classList.remove('inLodge')}
function tBereit(){if(!started||!isIsle()){TLMODUS_toast('Das geht erst draußen im Spiel');return false}return true}
function tTeleport(x,z){
  if(!tBereit())return false;const f=FZ.driving,q=tFreierPlatz(x,z,f?2.6:.8,f||null);if(!q){TLMODUS_toast('Dort ist kein freier Platz');return false}
  tDraussen();if(typeof BAU!=='undefined')BAU.sitz=null;if(typeof setProne==='function'&&PL.prone)setProne(false);PL.crouch=false;PL.onFoot=true;PL.moving=false;document.body.classList.add('walk');optWant=null;
  PL.x=q.x;PL.z=q.z;
  if(f){f.x=q.x;f.z=q.z;f.v=0;f.sink=0;f.gasT=0;f.stT=0;vehPose(1,f)}
  else{const dx=x-q.x,dz=z-q.z;if(Math.hypot(dx,dz)>1)yaw=Math.atan2(-dx,-dz);pitch=-.05;cam.position.set(q.x,heightAt(q.x,q.z)+1.68,q.z)}
  try{scatterGrass(q.x,q.z,52,grassFilter);placeSun(q.x,q.z)}catch(e){}
  TLMODUS_toast('Teleportiert');return true}
// Ein geparktes Fahrzeug samt Ladung vor mich stellen
function tHol(f){
  if(!tBereit())return false;if(!f.ready||!f.owned||FZ.driving===f){TLMODUS_toast('Dieses Fahrzeug geht gerade nicht');return false}
  const q=tFreierPlatz(PL.x-Math.sin(yaw)*6,PL.z-Math.cos(yaw)*6,2.6,f);if(!q){TLMODUS_toast('Hier ist kein Platz dafür');return false}
  f.x=q.x;f.z=q.z;f.h=yaw+Math.PI/2;f.v=0;f.sink=0;vehPose(1,f);if(f.id==='quad')vehSavePark();saveSoon('test');TLMODUS_toast(f.t.name+' steht vor dir');return true}
function tZiele(){
  const L=[],zu=(g,n,x,z)=>{if(!L.some(q=>q.g===g&&Math.hypot(q.x-x,q.z-z)<3))L.push({g,n,x,z})},d=lodgeDoorWorld();zu('Gebäude','Jagdhütte',d.x,d.z+2);
  if(tRevier())for(const [id,n,dz] of [['lodge','Jagdlodge',-24],['handel','Werkstoffhof',-14],['schlachthaus','Schlachthaus',-18]]){const p=REVIER.PLAETZE.find(p=>p.id===id);if(p)zu('Gebäude',n,p.x,p.z+dz)}
  ISLE.kanz.forEach((k,i)=>zu('Hochsitze',k.name||'Kanzel '+(i+1),k.x+3,k.z+3));
  if(typeof BAU!=='undefined')for(const o of BAU.fest.concat(BAU.obj)){const T=BAU.TYP[o.typ],n=o.fest&&BAU.nameVon?BAU.nameVon(o):T.name;
    if(!o.fest&&!o.fertig)zu('Baustellen',T.name,o.x+3.5,o.z+3.5);else if(T.art==='hochsitz')zu('Hochsitze',n,o.x+3.5,o.z+3.5)}
  if(typeof WKAM!=='undefined')WKAM.kameras.forEach((k,i)=>zu('Wildkameras',k.name||'Kamera '+(i+1),k.x,k.z+2));
  return L}

// ---------- Wild herbeiholen ----------
const T_WILD={reh:['Reh',{m:['rehbock'],w:['ricke','schmalreh'],j:['kitz']}],rot:['Rotwild',{m:['hirsch'],w:['alttier','schmaltier'],j:['kalb']}],
  dam:['Damwild',{m:['damhirsch'],w:['damtier','damschmaltier'],j:['damkalb']}],sau:['Schwarzwild',{m:['keiler'],w:['bache','ueberl'],j:['frischling']}],fuchs:['Fuchs',{m:['fuchs'],w:['fuchs'],j:['fuchs']}]};
function tWild(art,g,weite){
  if(!tBereit())return false;tDraussen();const kks=T_WILD[art][1][g],schluessel=a=>Object.keys(KINDS).find(k=>KINDS[k]===a.k);
  // 1. ein Stück, das schon draußen ist · 2. eines aus dem Bestand · 3. erst dann ein neues
  let a=animals.find(a=>kks.includes(schluessel(a))&&a.state!=='down'&&a.state!=='deathrun'&&!a.wounded&&!a.removed),woher='aus dem Revier';
  if(!a){let x=null;if(typeof WB!=='undefined'){const da=WB.imSpiel();x=WB.S.l.find(x=>kks.includes(WB.kk(x))&&!da.has(x.id))}
    const kk=x?WB.kk(x):kks[0];woher=x?'aus dem Bestand':'neu';
    try{if(x)WB.S.q={[kk]:[x]};a=makeAnimal(kk)}catch(e){console.warn('Wild',e)}finally{if(x)WB.S.q=null}
    if(!a){TLMODUS_toast('Diese Art ist noch nicht geladen');return false}a.g.userData.animal=a;scene.add(a.g);animals.push(a)}
  // Blickrichtung: unter den freien Stellen die mit den wenigsten Stämmen davor
  let best=null;for(const grad of [0,-3,3,-7,7,-12,12,-18,18]){const w=yaw+grad*Math.PI/180;for(const f of [1,.95,1.05]){const d=weite*f,x=PL.x-Math.sin(w)*d,z=PL.z-Math.cos(w)*d;
      if(!tPlatzFrei(x,z,.8,null))continue;let n=Math.abs(grad)/12;for(let s=6;s<d-2;s+=2.5)if(vehTree(PL.x-Math.sin(w)*s,PL.z-Math.cos(w)*s,.5))n++;if(!best||n<best.n)best={x,z,n}}}
  if(!best){const q=tFreierPlatz(PL.x-Math.sin(yaw)*weite,PL.z-Math.cos(yaw)*weite,.8,null);if(!q){TLMODUS_toast('Dort ist kein freier Platz');return false}best=q}
  a.g.position.set(best.x,heightAt(best.x,best.z),best.z);a.g.rotation.y=yaw+Math.PI/2;a.home=a.g.position.clone();a.target=a.g.position.clone();
  a.leader=null;a.rvG=null;a.state='graze';a.after='walk';a.wait=60;a.aware=0;a.startleIn=0;a.v=0;a.wpLeft=4;
  TLMODUS_toast(a.k.name+' '+Math.round(Math.hypot(best.x-PL.x,best.z-PL.z))+' m vor dir ('+woher+')');return a}

// ---------- Fehlerbericht ----------
async function tKopieren(t){try{await navigator.clipboard.writeText(t);return true}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(x){}a.remove();return ok}}

// ---------- Der eine Knopf „Test“ und sein Menü ----------
(()=>{try{const css=document.createElement('style');css.textContent=`
#tlmTestBtn{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));z-index:8;display:block;min-height:44px;padding:0 16px;border-radius:12px;background:rgba(16,18,15,.55);border:1px solid rgba(255,255,255,.28);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff6ea;font:600 16px 'Barlow Condensed',sans-serif;cursor:pointer}
#tlmTest{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:96;display:none;flex-direction:column;width:min(900px,calc(100vw - 24px));height:min(620px,calc(100vh - 24px));height:min(620px,calc(100dvh - 24px));box-sizing:border-box;padding:12px;gap:10px;border-radius:18px;background:rgba(12,14,12,.82);border:1px solid rgba(255,255,255,.2);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);color:#fff6ea;font:500 17px 'Barlow Condensed',sans-serif;-webkit-user-select:none;user-select:none}
#tlmTest .tmKopf{display:flex;align-items:center;gap:12px}#tlmTest .tmKopf b{font-size:22px}#tlmTestSt{flex:1;opacity:.75;font-size:15px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#tlmTest .tmRumpf{flex:1;min-height:0;display:flex;gap:12px}
#tlmTest nav{flex:none;width:176px;display:flex;flex-direction:column;gap:6px;overflow:auto}
#tlmTest .tmInhalt{flex:1;min-width:0;overflow:auto;-webkit-overflow-scrolling:touch}
#tlmTest section{display:none;flex-direction:column;gap:9px;min-height:100%}#tlmTest section.an{display:flex}
#tlmTest button{flex:none;min-height:46px;min-width:46px;padding:4px 14px;border-radius:11px;border:1px solid rgba(255,255,255,.24);background:rgba(255,255,255,.08);color:#fff6ea;font:600 17px 'Barlow Condensed',sans-serif;cursor:pointer}
#tlmTest button small{display:block;font-size:13px;font-weight:500;opacity:.8}
#tlmTest button.an,#tlmTest nav button.an{background:rgba(190,110,40,.6);border-color:rgba(255,205,150,.7)}
#tlmTest nav button{text-align:left;min-height:46px}
#tlmTest button.aus{opacity:.45;cursor:default}
#tlmTest h4{margin:6px 0 0;font-size:16px;font-weight:600;opacity:.75}
#tlmTest .tmReihe{display:flex;flex-wrap:wrap;gap:8px}#tlmTest .tmReihe>button{flex:1 1 90px}
#tlmTest .tmMonate{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}#tlmTest .tmMonate button{padding:2px}
#tlmTest input[type=range]{width:100%;height:44px;margin:0;accent-color:#d0883c}
#tlmTest .tmTele{flex:1;min-height:0;display:flex;gap:10px}
#tlmTest .tmKarte{position:relative;flex:1;min-width:0;min-height:200px;border-radius:12px;overflow:hidden;border:1px solid rgba(255,255,255,.2)}#tlmTest .tmKarte canvas{display:block;width:100%;height:100%;position:absolute;inset:0}
#tlmTest .tmZoom{position:absolute;right:6px;bottom:6px;display:flex;gap:6px}#tlmTest .tmZoom button{background:rgba(12,14,12,.75)}
#tlmTest .tmZiele{width:210px;flex:none;display:flex;flex-direction:column;gap:6px;overflow:auto}
#tlmTest p{margin:0;opacity:.8;font-size:15px;line-height:1.3}
#tlmTest button.reset{margin-top:auto;background:none;border-color:rgba(255,255,255,.2);font-weight:500}
#tlmTest button.reset.frage{background:rgba(200,70,31,.6);border-color:rgba(255,180,150,.6);font-weight:600}
body.walk #joyHint,body.pirsch #joyHint{left:calc(max(12px,env(safe-area-inset-left)) + 84px);bottom:22px}
@media(max-height:480px){#tlmTest{height:calc(100vh - 8px);height:calc(100dvh - 8px);padding:8px;gap:6px}#tlmTest nav{width:142px;gap:4px}#tlmTest nav button{min-height:44px;font-size:15px;padding:2px 10px}#tlmTest .tmKopf b{font-size:19px}#tlmTest .tmZiele{width:160px}}
`;document.head.appendChild(css);
  const btn=document.createElement('button');btn.id='tlmTestBtn';btn.type='button';btn.textContent='Test';document.body.appendChild(btn);setInterval(()=>{const d=typeof isStand==='function'&&isStand()?'none':'block';if(btn.style.display!==d)btn.style.display=d},500);   // am Schießstand läge er auf den Scheiben-Knöpfen
  const B=(t,text,x)=>'<button type="button" data-t="'+t+'"'+(x||'')+'>'+text+'</button>';
  const REITER=[['zeit','Zeit und Wetter'],['wild','Wild herbeiholen'],['tele','Teleportieren'],['bau','Bauen'],['spiel','Geld und Level'],['leistung','Leistung und Fehler']];
  const MON=['Jan','Feb','März','Apr','Mai','Juni','Juli','Aug','Sep','Okt','Nov','Dez'];
  const p=document.createElement('div');p.id='tlmTest';
  p.innerHTML='<div class="tmKopf"><b>Testmenü</b><span id="tlmTestSt"></span>'+B('zu','✕',' aria-label="Schließen"')+'</div><div class="tmRumpf"><nav>'+REITER.map(([k,n])=>B('tab',n,' data-k="'+k+'"')).join('')+'</nav><div class="tmInhalt">'+
    '<section data-s="zeit"><h4>Uhrzeit <b id="tmUhr"></b></h4><input type="range" id="tmRegler" min="0" max="1435" step="5" aria-label="Uhrzeit"><div class="tmReihe">'+[['morgen','Morgen'],['mittag','Mittag'],['abend','Abend'],['nacht','Nacht']].map(([k,n])=>B('tz',n,' data-k="'+k+'"')).join('')+'</div>'+
      '<h4>Monat</h4><div class="tmMonate">'+MON.map((n,i)=>B('mon',n,' data-k="'+(i+1)+'"')).join('')+'</div><div class="tmReihe">'+B('monat','1 Monat springen')+B('jahr','1 Jahr springen')+'</div>'+
      '<h4>Nebel</h4><div class="tmReihe">'+[['0','Kein Nebel'],['0.45','Leicht'],['1','Dicht']].map(([k,n])=>B('nebel',n,' data-k="'+k+'"')).join('')+'</div>'+
      '<h4>Schnee</h4><div class="tmReihe">'+B('schnee','Kein Schnee',' data-k="0"')+B('schnee','Schnee fällt',' data-k="1"')+'</div>'+
      '<h4>Temperatur <b id="tmGrad"></b></h4><div class="tmReihe">'+B('grad','−5 °',' data-k="-5"')+B('grad','+5 °',' data-k="5"')+'</div><div class="tmReihe">'+B('wie','Wetter wie im Spiel')+'</div></section>'+
    '<section data-s="wild"><h4>Wildart</h4><div class="tmReihe">'+Object.keys(T_WILD).map(k=>B('art',T_WILD[k][0],' data-k="'+k+'"')).join('')+'</div><h4>Geschlecht</h4><div class="tmReihe">'+[['m','Männlich'],['w','Weiblich'],['j','Jungtier']].map(([k,n])=>B('ges',n,' data-k="'+k+'"')).join('')+'</div>'+
      '<h4>Entfernung</h4><div class="tmReihe">'+[50,100,200].map(n=>B('weite',n+' m',' data-k="'+n+'"')).join('')+'</div><div class="tmReihe">'+B('holen','Herbeiholen')+'</div><p>Das Stück steht danach in deiner Blickrichtung. Zuerst wird eines aus dem Bestand geholt.</p></section>'+
    '<section data-s="tele"><div class="tmTele"><div class="tmKarte"><canvas></canvas><div class="tmZoom">'+B('zumir','Zu mir')+B('rein','+')+B('raus','−')+'</div></div><div class="tmZiele"></div></div></section>'+
    '<section data-s="bau"><div class="tmReihe">'+B('frei','')+'</div><p>„Gratis“: alle Baupläne sind da – Hochsitze, Futterschale, Salzleckstein, Gebäude und die Stufen der Jagdlodge. Nichts davon kommt als gekauft in den Spielstand. Das Material holst du ganz normal. Die Jagdlodge steht auf den Gutsfeldern, die musst du besitzen.</p>'+
      '<p>„Wie im echten Spiel“: Pläne kaufen, mit Level und Forschung.</p></section>'+
    '<section data-s="spiel">'+B('geld','+10.000 $')+B('xp','+ Erfahrung<small id="tlmTestXp"></small>')+'<div class="tmReihe">'+B('lvm','Level −1')+B('lvp','Level +1')+'</div>'+B('alles','Alles erforschen')+B('tutNeu','Tutorial neu starten')+(window.TL_REVIER?B('lodge','Lodge-Material bringen'):'')+'</section>'+
    '<section data-s="leistung"><div id="tlmLeistung" class="tmReihe"></div><div class="tmReihe">'+B('fehler','Fehlerbericht kopieren<small>Grafik-Verluste und Fehler mit Uhrzeit und Ort</small>')+'</div>'+B('reset','Spielstand zurücksetzen',' class="reset"')+'</section>'+
    '</div></div>';
  document.body.appendChild(p);const $p=q=>p.querySelector(q),rs=$p('[data-t=reset]');let rT=0,karte=null;
  const wahl={art:'reh',ges:'m',weite:100};
  const ruhe=()=>{clearTimeout(rT);rs.classList.remove('frage');rs.textContent='Spielstand zurücksetzen'};
  for(const ev of ['pointerdown','pointerup','touchstart','touchmove','touchend','mousedown','wheel','dblclick'])for(const e of [btn,p])e.addEventListener(ev,x=>x.stopPropagation(),{passive:true});
  const zu=()=>{ruhe();p.style.display='none'};
  const ziele=()=>{const L=tZiele(),box=$p('.tmZiele');let h='';
    for(const g of ['Gebäude','Hochsitze','Wildkameras','Baustellen']){const M=L.filter(q=>q.g===g);h+='<h4>'+g+'</h4>'+(M.length?M.map(q=>B('ziel','',' data-k="'+L.indexOf(q)+'"')).join(''):'<p>keine</p>')}
    const fz=FZ.list.filter(f=>f.ready&&f.owned&&!f.driving);h+='<h4>Fahrzeug zu mir holen</h4>'+(fz.length?fz.map(f=>B('hol',f.t.name,' data-k="'+f.id+'"')).join(''):'<p>keines geparkt</p>');
    box.innerHTML=h;box.querySelectorAll('[data-t=ziel]').forEach(b=>{b.textContent=L[+b.dataset.k].n});box.ziele=L};
  const reiter=k=>{if(!REITER.some(r=>r[0]===k))k='zeit';tMerk.tab=k;tMerken();
    p.querySelectorAll('nav button').forEach(b=>b.classList.toggle('an',b.dataset.k===k));p.querySelectorAll('section').forEach(s=>s.classList.toggle('an',s.dataset.s===k));$p('.tmInhalt').scrollTop=0;
    if(k==='tele'){if(!started||!isIsle()){$p('.tmZiele').innerHTML='<p>Teleportieren geht erst draußen im Spiel.</p>';return}ziele();
      if(!karte)karte=FARBKARTE($p('.tmKarte canvas'),{sicht:{},zoom:.45,tipp(x,z){if(tTeleport(x,z))zu()}});else karte.zuMir()}};
  const zeigen=()=>{
    if(typeof TD!=='undefined'){$p('#tmUhr').textContent=tdClock(TD.min);const r=$p('#tmRegler');if(document.activeElement!==r)r.value=TD.min}
    const w=typeof WETTER!=='undefined'?WETTER.test:null,an=(t,f)=>p.querySelectorAll('[data-t='+t+']').forEach(b=>b.classList.toggle('an',!!f(b.dataset.k)));
    an('mon',k=>+k===JL.monat);an('nebel',k=>w&&w.nebel===+k);an('schnee',k=>w&&w.schnee===+k);an('wie',()=>!w);
    if(typeof WETTER!=='undefined')$p('#tmGrad').textContent=WETTER.temp()+' °C';
    an('art',k=>k===wahl.art);an('ges',k=>k===wahl.ges);an('weite',k=>+k===wahl.weite);
    const f=$p('[data-t=frei]');f.textContent='Baupläne: '+(tMerk.frei!==false?'gratis (Test)':'wie im echten Spiel');f.classList.toggle('an',tMerk.frei!==false);TLMODUS_testRender()};
  const wetter=o=>{if(o===null)WETTER.test=null;else WETTER.test=Object.assign({},WETTER.test,o)};
  btn.addEventListener('click',e=>{e.stopPropagation();if(p.style.display==='flex'){zu();return}ruhe();p.style.display='flex';reiter(tMerk.tab);zeigen()});
  $p('#tmRegler').addEventListener('input',e=>{if(tdOn()){tdSet(+e.target.value,true);zeigen()}});
  p.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;const t=b.dataset.t,k=b.dataset.k;if(t!=='reset')ruhe();
    if(t==='zu'){zu();return}
    if(t==='tab')reiter(k);
    if(t==='tz'||t==='mon'){if(!tdOn()){TLMODUS_toast('Das geht erst draußen im Spiel');return}}
    if(t==='tz'){const [sr,ss]=JL.SONNE[JL.monat];tdSet({morgen:sr+20,mittag:720,abend:ss-30,nacht:0}[k],true)}
    if(t==='mon'){const n=(+k-JL.monat+12)%12;if(n)tSpringen(n);else TLMODUS_toast('Es ist schon '+JL.name())}
    if(t==='nebel')wetter({nebel:+k});
    if(t==='schnee')wetter({schnee:+k});
    if(t==='grad')wetter({t:WETTER.temp()+ +k});
    if(t==='wie')wetter(null);
    if(t==='art'||t==='ges')wahl[t]=k;if(t==='weite')wahl.weite=+k;
    if(t==='holen'&&tWild(wahl.art,wahl.ges,wahl.weite))zu();
    if(t==='zumir'&&karte)karte.zuMir();if((t==='rein'||t==='raus')&&karte)karte.zoomen(t==='rein'?1.5:1/1.5);
    if(t==='ziel'){const q=$p('.tmZiele').ziele[+k];if(tTeleport(q.x,q.z))zu()}
    if(t==='hol'&&tHol(FZ.by[k]))zu();
    if(t==='frei'){tMerk.frei=tMerk.frei===false;tMerken();if(typeof BAU!=='undefined')BAU.dirty=true}
    if(t==='geld'){earn(10000);saveSoon('test');TLMODUS_toast('+10.000 $')}
    if(t==='xp'){if(TLMODUS.modus!=='story')TLMODUS_toast('Erfahrung gibt es nur im Revier und im Story-Modus');else tXp(1000)}
    if((t==='lvm'||t==='lvp'||t==='alles'||t==='tutNeu')&&TLMODUS.modus!=='story')TLMODUS_toast('Nur im Revier und im Story-Modus');
    else if(t==='lvm'||t==='lvp'){tLevel(TLPROG.level()+(t==='lvp'?1:-1));TLMODUS_toast('Level '+TLPROG.level()+' · '+TLPROG.fp()+' Forschungspunkte')}
    else if(t==='alles'){tTest('alles');TLMODUS_toast('Alles erforscht')}
    else if(t==='tutNeu'){zu();if(window.TL_REVIER)REVIER.MODUS.neuStarten();else tTest('tutNeu')}
    if(t==='lodge')TLMODUS_toast(REVIER.LODGE.testMaterial());
    if(t==='monat')tSpringen(1);
    if(t==='jahr')tSpringen(12);
    if(t==='fehler'){if(typeof BILDSCHUTZ!=='undefined')tKopieren(BILDSCHUTZ.bericht()).then(ok=>TLMODUS_toast(ok?'Fehlerbericht kopiert':'Kopieren ging nicht'))}
    if(t==='reset'){if(!rs.classList.contains('frage')){rs.classList.add('frage');rs.textContent='Wirklich alles löschen? Nochmal tippen';rT=setTimeout(ruhe,5000);return}ruhe();tReset()}
    zeigen()});
}catch(e){console.warn('Test-Menü:',e&&e.message)}})();
function TLMODUS_testRender(){const s=document.getElementById('tlmTestSt');if(!s)return;const st=TLMODUS.modus==='story';
  s.textContent=(st?(window.TL_REVIER?'Revier':'Story')+' · Level '+TLPROG.level():'Freie Jagd')+(typeof SH!=='undefined'&&SH?' · '+fmtD(SH.money):'')+(typeof JL!=='undefined'?' · '+JL.name():'');
  document.getElementById('tlmTestXp').textContent=st?'+1000 XP':'nur im Story-Modus';document.querySelector('#tlmTest [data-t=xp]').classList.toggle('aus',!st)}
