'use strict';
// ===================== Grafik „Automatisch“: passt sich beim Spielen selbst an (Insel und Revier, alle Modi) =====================
// Misst laufend die Zeit je Bild und die Rechenzeit. Zu langsam → nach etwa 1 Sekunde eine Stufe herunter; hinauf erst nach etwa 30 ruhigen
// Sekunden. Schafft das Gerät keine 50 Bilder, läuft das Spiel fest mit 30. Keine Meldungen. Schrift und Knöpfe sind HTML und bleiben scharf.
// Wahl in Einstellungen → Grafik: cfg.gfx2 = 'auto' (Standard, auch für alte Stände, weil sie das Feld nicht haben), 'sparsam', 'schonend', 'normal', 'scharf'.
const GAUTO=(()=>{
// pr: Bildschärfe (Höchstwert), schatten: nur jedes n-te Bild neu, karte: Größe der Schattenkarte, ferne: Gras/Sichtweite im Revier, boden: Bodenbewuchs der Insel
const STUFEN=[{pr:1,schatten:12,karte:512,ferne:3,boden:.55},{pr:1,schatten:6,karte:512,ferne:0,boden:.7},{pr:1,schatten:4,karte:1024,ferne:1,boden:.8},{pr:1,schatten:2,karte:1024,ferne:1,boden:.9},
  {pr:1,schatten:1,karte:1024,ferne:2,boden:1},{pr:1.25,schatten:1,karte:1024,ferne:2,boden:1},{pr:1.5,schatten:1,karte:1024,ferne:2,boden:1},{pr:2,schatten:1,karte:1024,ferne:2,boden:1}];
const FEST={sparsam:STUFEN[0],schonend:{pr:1,schatten:1,karte:1024,boden:1},normal:{pr:1.5,schatten:1,karte:1024,boden:1},scharf:{pr:2,schatten:1,karte:1024,boden:1}};
const KEY='treeline-gauto',START=3,MAX30=5,A={STUFEN,stufe:START,kappe:false,log:[],nr:0};   // MAX30: bei 30 Bildern nicht höher (Grafik-Reserve ist dort nicht messbar); nr: gezeichnete Bilder
try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v&&STUFEN[v.s]){A.stufe=Math.max(1,v.s-1);A.kappe=!!v.k;if(A.kappe)A.stufe=Math.min(A.stufe,MAX30)}}catch(e){}   // letzte gute Stufe: vorsichtig eine darunter beginnen und neu prüfen
A.wahl=()=>FEST[cfg.gfx2]?cfg.gfx2:'auto';
const auto=()=>A.wahl()==='auto',W=()=>auto()?STUFEN[A.stufe]:FEST[A.wahl()];
let fest=null,takt=1;   // zuletzt angewendet
// ---------- Stufe anwenden ----------
A.anwenden=()=>{const w=W(),pr=Math.min(window.devicePixelRatio||1,w.pr);
  if(renderer.getPixelRatio()!==pr)renderer.setPixelRatio(pr);
  takt=w.schatten;renderer.shadowMap.autoUpdate=takt<=1;renderer.shadowMap.needsUpdate=true;
  if(sun.shadow.mapSize.width!==w.karte){sun.shadow.mapSize.set(w.karte,w.karte);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
  if(typeof ISF!=='undefined'&&ISF.nah!==w.boden){ISF.nah=w.boden;ISF.last.x=1e9}
  if(typeof REVIER!=='undefined'&&REVIER.FERNE){const FE=REVIER.FERNE;let f=w.ferne;
    if(f==null){f=1;try{const v=localStorage.getItem('treeline-ferne');if(v!=null)f=Math.max(0,Math.min(2,+v|0))}catch(e){}}   // feste Stufe: eigene Wahl „Sichtweite und Gras“
    if(FE.stufe!==f){FE.stufe=f;FE.frisch()}}
  fest=A.wahl()+A.stufe};
// ---------- Messen und entscheiden ----------
let f=null,ruhig=0,probe=null,sperre=[],dauer=[],kappeSperre=0,kappeVersuch=-1e9,ziel=null,zielSeit=0,schlecht=0,stabil=0;
A.ruheBis=0;A.neu=jetzt=>{f={t:0,n:0,d:[],arbeit:0};};A.neu();
// dt = Zeit seit dem letzten Bild, arbeit = Rechenzeit dieses Bildes (ms), jetzt = Uhr (ms)
let lange=0;   // Bilder über 150 ms hintereinander: ein einzelner Hänger (Laden) zählt nicht, erst ab dem dritten ist das Gerät wirklich so langsam
A.messe=(dt,arbeit,jetzt)=>{if(dt>150){if(++lange<3){A.neu();return}}else lange=0;
  if(!auto()||jetzt<A.ruheBis||dt>5000||(typeof aiming==='function'&&aiming())){   // beim Zielen wird nichts gemessen und nichts umgestellt
  A.neu();return}
  f.t+=dt;f.n++;f.d.push(dt);f.arbeit+=arbeit;if(f.t<1000)return;
  const d=f.d.sort((a,b)=>a-b),fps=f.n*1000/f.t,mitte=d[d.length>>1],max=d[d.length-1],ueber40=d.filter(x=>x>40).length,ueber22=d.filter(x=>x>22).length,ar=f.arbeit/f.n,sek=f.t;A.neu();
  let runter=0,gut=false;
  if(!A.kappe){
    const ruhig30=mitte>29&&mitte<39&&max<46&&ar<14,versucht=jetzt-kappeVersuch<2e4;
    if(ruhig30&&(A.stufe<=4||versucht)){A.kappe=true;schlecht=0}   // ruhige 30 (Stromsparmodus): fest auf 30. Weiter oben erst eine Stufe herunter – vielleicht sind es dann 60
    else if(fps<50){schlecht++;if(ruhig30)schlecht=1;if(A.stufe>3)runter=fps<35?2:1;else if(schlecht>1){A.kappe=true;schlecht=0;if(jetzt-kappeVersuch<2e4)kappeSperre=jetzt+3e5}}
    else{schlecht=0;gut=fps>=56&&ueber22<=f.n*.03&&ar<11}
    if(A.kappe&&jetzt-kappeVersuch<2e4)kappeSperre=jetzt+3e5}
  else{if(ueber40>=3||ar>22||fps<27)runter=ueber40>=8||fps<22?2:1;else gut=ueber40===0&&ar<12}
  if(A.kappe&&A.stufe>MAX30&&!runter)runter=A.stufe-MAX30;
  if(runter){ruhig=0;stabil=0;
    if(ziel!=null&&ziel>A.stufe)ziel=null;   // vorgemerktes Hinaufschalten ist damit hinfällig
    const nach=Math.max(0,A.stufe-runter);   // immer von der laufenden Stufe aus: mehrere schlechte Sekunden summieren sich nicht, solange noch nicht umgeschaltet ist
    if(probe&&jetzt-probe.t<3e4){const s=probe.s;dauer[s]=dauer[s]?Math.min(36e5,dauer[s]*2):3e5;sperre[s]=jetzt+dauer[s];probe=null}
    if(nach!==A.stufe){if(ziel==null){ziel=nach;zielSeit=jetzt}else ziel=Math.min(ziel,nach)}}
  else if(gut){ruhig+=sek;stabil+=sek;
    if(ruhig>=3e4&&ziel==null&&A.stufe<(A.kappe?MAX30:STUFEN.length-1)&&!(sperre[A.stufe+1]>jetzt)){ziel=A.stufe+1;zielSeit=jetzt;probe={s:ziel,t:jetzt};ruhig=0}
    else if(A.kappe&&ruhig>=6e4&&A.stufe>=4&&ar<11&&jetzt>kappeSperre){A.kappe=false;kappeVersuch=jetzt;ruhig=0;schlecht=0}
    if(stabil>=6e4){stabil=0;merken()}}
  else ruhig=Math.max(0,ruhig-2000)};
const merken=()=>{try{localStorage.setItem(KEY,JSON.stringify({s:A.stufe,k:A.kappe?1:0}))}catch(e){}};
// Umschalten beim Blickwechsel (dort fällt es nicht auf), spätestens nach 1,5 s (herunter) bzw. 8 s (hinauf), nie beim Zielen
A.umschalten=(jetzt,dreht)=>{if(ziel==null||(typeof aiming==='function'&&aiming()))return false;const ab=ziel<A.stufe;
  if(!dreht&&jetzt-zielSeit<(ab?600:8000))return false;A.log.push([Math.round(jetzt/1000),A.stufe,ziel,A.kappe?30:60]);if(A.log.length>80)A.log.shift();
  A.stufe=ziel;ziel=null;A.anwenden();A.ruheBis=jetzt+1500;A.neu();merken();return true};
A.zurueck=()=>{ziel=null;ruhig=0;A.neu()};
// ---------- Menüs, Laden und Karte: die 3D-Welt dahinter nur selten zeichnen (spart Akku, das Gerät bleibt kühl) ----------
const OVS=['mapOv','settings','shopOv','rvOv','report'];let ovE=null,ovN=0,zu=false,stehen=false;
function verdeckt(){if(!started)return false;if(!ovE||ovN++>60){ovN=0;ovE=OVS.map(i=>document.getElementById(i)).filter(Boolean)}for(const e of ovE)if(e.style.display&&e.style.display!=='none')return true;return false}
for(const k of ['render','clear','clearDepth']){const _r=renderer[k];renderer[k]=function(){if(stehen)return;
  if(k==='render'&&takt>1&&(arguments[0]!==scene||A.nr%takt===0))renderer.shadowMap.needsUpdate=true;   // andere Szenen (Trophäe, Auswertung) immer mit Schatten
  return _r.apply(this,arguments)}}
// ---------- Hauptschleife: auf 30 begrenzen, messen ----------
const G=()=>typeof REVIER!=='undefined'?REVIER.GRAFIK:null;
A.takt30=()=>auto()&&A.kappe&&!(G()&&G().misst&&!G().autoLauf);   // beim Messen der festen Darstellungen ohne Begrenzung
// Uhr des Bildes (für alle Skripte im selben Bild gleich, anders als performance.now() mitten im Bild)
const bildZeit=()=>document.timeline&&document.timeline.currentTime!=null?document.timeline.currentTime:performance.now();
let letzt=0,fertig=0,yaw0=0;
{const _l=loop;loop=function(){const z=bildZeit();
  if(A.takt30()&&z-fertig<28){requestAnimationFrame(loop);return}   // 60/120 Hz: jedes zweite bzw. vierte Bild; kommen ohnehin nur 30 an, läuft jedes
  fertig=z;A.nr++;if(fest!==A.wahl()+A.stufe)A.anwenden();
  zu=verdeckt();stehen=zu&&A.nr%15!==0;const t=performance.now();
  try{_l.apply(this,arguments)}finally{stehen=false}
  const n=performance.now(),dt=letzt?z-letzt:0;letzt=z;
  const lauf=!!(G()&&G().autoLauf);   // „Leistung messen“ mit Automatisch: auch bei stehendem Spiel messen
  if(!started||(paused&&!lauf)||ended||document.hidden||zu||(G()&&G().misst&&!lauf)){A.neu();A.ruheBis=Math.max(A.ruheBis,n+2000);return}
  if(dt)A.messe(dt,n-t,n);A.umschalten(n,Math.abs(yaw-yaw0)>.006);yaw0=yaw}}
return A})();
