'use strict';
// ===================== Story-Modus: Jagdschein-Tutorial (Auftrag Spielmodi, Prompt 2) =====================
// Baut auf js/tutorial.js auf: gleiche Idee (Liste von Schritten mit Text und done()-Prüfung, ein Takt prüft laufend),
// aber Pflicht (kein Überspringen), nur im Story-Modus, mit Hinweisblase am jeweiligen Knopf und gespeichertem Fortschritt.
// Abschnitte: 1 Knöpfe auf der Kanzel · 2 Jagdschein-Prüfung (Ricke + Kitz) · 3 Nachsuche · 4 Weg zur Lodge · 5 Lodge · 6 Urkunde
// Fortschritt im Spielstand: story.tut = {i: Schritt, fertig: 0|1, kitz:{x,z}, anschuss:{x,z}, dist, geborgen}
// Globale Namen: STUT, STUT_STEPS und Funktionen STUT_… (vorher gesucht: frei)

const STUT={on:false,i:0,f:{},t:0,okT:0,ex:false,kitz:null,ricke:null,allow:false,mark:null,failT:0,geld:null,punkte:null,lookOk:0,ziel:null,kanzel:1};
const STUT_TOUCH_ID={hr:'hrC',vis:'visC',wind:'wind'};

// ---------- Hilfen ----------
const stEl=id=>document.getElementById(id);
const stVis=e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'};
const stOv=id=>{const e=stEl(id);return !!e&&getComputedStyle(e).display!=='none'};
const stTut=()=>{const s=TLPROG.st();return s.tut||(s.tut={i:0,fertig:0})};
const STUT_K=()=>ISLE.kanz[STUT.kanzel];   // Kanzel Waldwiese (mittlere Entfernung)
function STUT_examSpot(){const k=STUT_K(),D=62;return {x:k.x-Math.sin(k.yaw)*D,z:k.z-Math.cos(k.yaw)*D}}
function STUT_dist(p){const me=PL.onFoot?{x:PL.x,z:PL.z}:{x:cam.position.x,z:cam.position.z};return Math.hypot(p.x-me.x,p.z-me.z)}
function STUT_ans(){if(!STUT.kitz)return null;return ANSCHUSS.find(s=>s.a===STUT.kitz)||null}
const STUT_lodgeTuer=()=>lodgeDoorWorld();

// ---------- Schritte ----------
// sec: Abschnitt · t: Titel · d: Text (iPad) · pc: Text (Laptop) · el: worauf die Blase zeigt · done: geschafft?
// btn: Knopf in der Blase (Schritt endet mit Antippen) · enter: beim Betreten
const STUT_STEPS=[
 // ----- 1) Knöpfe auf der Kanzel -----
 {id:'start',sec:1,t:'Dein Jagdschein',d:'Du sitzt auf der Kanzel Waldwiese. Bevor du frei jagen darfst, machst du hier deinen Jagdschein. Zuerst probierst du jeden Knopf einmal selbst aus.',btn:'Los geht’s'},
 {id:'glas',sec:1,t:'Fernglas',d:'Tippe auf das Fernglas. Damit schaust du weit und sprichst Wild an.',pc:'Drücke F für das Fernglas. Damit schaust du weit und sprichst Wild an.',el:'glass',done:()=>glassOn()},
 {id:'messen',sec:1,t:'Entfernung messen',d:'Im Fernglas misst du die Entfernung: Die gelbe Zahl zeigt, wie weit der Punkt in der Mitte weg ist. Schau auf einen Baum am Waldrand.',el:'rfD',
  done:()=>{if(!glassOn())return false;const m=parseFloat((stEl('rfD').textContent||'').replace(',','.'));if(m>25&&m<900){STUT.t2=(STUT.t2||0)+1}else STUT.t2=0;return STUT.t2>=5}},
 {id:'wegpunkt',sec:1,t:'Wegpunkt setzen',d:'Tippe auf die Stecknadel: Das Spiel merkt sich den Punkt, auf den das Fernglas zeigt. Er erscheint im Bild und auf der Karte.',pc:'Drücke G: Das Spiel merkt sich den Punkt, auf den das Fernglas zeigt. Er erscheint im Bild und auf der Karte.',el:'wpBtn',done:()=>STUT.f.wp},
 {id:'anschlag',sec:1,t:'Waffe in Anschlag',d:'Lege das Glas weg (Fernglas-Knopf) und tippe auf „ZF“. Jetzt schaust du durchs Zielfernrohr.',pc:'Lege das Glas mit F weg und halte die rechte Maustaste. Jetzt schaust du durchs Zielfernrohr.',
  el:()=>glassOn()?'glass':'zoom',done:()=>optWant==='scope'&&optKind==='scope'&&optP>.8},
 {id:'zoom',sec:1,t:'Zoom',d:'Tippe nochmal auf den Zoom-Knopf: Das Zielfernrohr vergrößert stärker. Ein weiteres Tippen nimmt die Waffe wieder ab.',pc:'Drehe am Mausrad: Das Zielfernrohr vergrößert stärker.',el:'zoom',done:()=>optWant==='scope'&&zl>=2},
 {id:'fleck',sec:1,t:'Fleck-Entfernung',d:'Auf diese Entfernung sitzt die Kugel genau im Fadenkreuz. Tippe einmal darauf, um sie zu ändern (50 bis 350 m).',pc:'Auf diese Entfernung sitzt die Kugel genau im Fadenkreuz. Drücke Z, um sie zu ändern (50 bis 350 m).',el:'zeroC',done:()=>STUT.f.zero},
 {id:'laden',sec:1,t:'Nachladen',d:'Tippe auf die Patronen-Zahl: So lädst du nach. Ist das Magazin voll, passiert nichts – nach einem Schuss brauchst du das.',pc:'Drücke R: So lädst du nach. Ist das Magazin voll, passiert nichts – nach einem Schuss brauchst du das.',el:'amN',done:()=>STUT.f.reload},
 {id:'herz',sec:1,t:'Herzschlag',d:'Nach Laufen oder einem Schuss schlägt dein Herz schneller – dann wackelt die Waffe mehr. Ruhig sitzen senkt ihn. Tippe darauf.',pc:'Nach Laufen oder einem Schuss schlägt dein Herz schneller – dann wackelt die Waffe mehr. Ruhig sitzen senkt ihn. Weiter mit Enter.',el:'hrC',done:()=>STUT.f.hr},
 {id:'sicht',sec:1,t:'Sichtbarkeit',d:'Zeigt, wie gut dich das Wild gerade sieht. Bewegung, Licht und Aufstehen machen dich auffällig. Tippe darauf.',pc:'Zeigt, wie gut dich das Wild gerade sieht. Bewegung, Licht und Aufstehen machen dich auffällig. Weiter mit Enter.',el:'visC',done:()=>STUT.f.vis},
 {id:'wind',sec:1,t:'Wind',d:'Der Pfeil zeigt, wohin der Wind weht. Steht das Wild „unter Wind“ (der Wind weht von dir zum Wild), riecht es dich. Tippe darauf.',pc:'Der Pfeil zeigt, wohin der Wind weht. Steht das Wild „unter Wind“ (der Wind weht von dir zum Wild), riecht es dich. Weiter mit Enter.',el:'wind',done:()=>STUT.f.wind},
 {id:'karte',sec:1,t:'Kleine Karte',d:'Hier siehst du dich als weißen Pfeil, die Kanzeln und die Lodge. Tippe auf die Karte – die große Karte geht auf.',pc:'Hier siehst du dich als weißen Pfeil, die Kanzeln und die Lodge. Drücke M – die große Karte geht auf.',el:'mmCv',done:()=>stOv('mapOv')},
 {id:'karteZu',sec:1,t:'Große Karte',d:'Auf der großen Karte kannst du wischen und zoomen. Schließe sie jetzt mit ✕.',pc:'Auf der großen Karte kannst du ziehen und zoomen. Schließe sie mit ✕ oder M.',el:'mapX',done:()=>!stOv('mapOv')},
 // ----- 2) Jagdschein-Prüfung -----
 {id:'pruefung',sec:2,t:'Jagdschein-Prüfung',d:'Gleich tritt Wild auf die Wiese vor dir. Nimm das Fernglas und such die Wiese ab.',pc:'Gleich tritt Wild auf die Wiese vor dir. Nimm das Fernglas (F) und such die Wiese ab.',el:()=>glassOn()?null:'glass',
  enter:()=>{STUT_examNeu(2500)},done:()=>STUT.ex&&glassOn()&&!!lookA&&lookA.tutEx},
 {id:'ansprechen',sec:2,oben:true,t:'Ansprechen',d:'Richte das Fernglas auf jedes Stück und wähle unten, was du siehst: Ricke, Kitz oder Bock. Sprich beide Stücke an.',pc:'Richte das Fernglas auf jedes Stück und wähle mit den Tasten 1, 2 oder 3, was du siehst. Sprich beide Stücke an.',
  el:()=>stVis(stEl('stAns'))?'stAns':null,enter:()=>{STUT.f.r=false;STUT.f.k=false;if(!STUT.ex)STUT_examNeu(800)},done:()=>STUT.f.r&&STUT.f.k},
 {id:'erlegen',sec:2,t:'Kitz erlegen',d:'Kitz vor Ricke! Erlege das Kitz. Der orange Kreis zeigt die Kammer (Herz und Lunge) – dort soll die Kugel sitzen. Glas weg, „ZF“, ruhig zielen, Schuss.',pc:'Kitz vor Ricke! Erlege das Kitz. Der orange Kreis zeigt die Kammer (Herz und Lunge). Glas weg (F), rechte Maustaste, ruhig zielen, linke Maustaste.',
  el:()=>optWant==='scope'?'fire':glassOn()?'glass':'zoom',side:()=>optWant==='scope',enter:()=>{if(!STUT.ex)STUT_examNeu(800);STUT_markAn()},done:()=>STUT.f.kitzLiegt},
 // ----- 3) Nachsuche -----
 {id:'abbaumen',sec:3,t:'Bestanden – jetzt abbaumen',d:'Waidmannsheil! Warte kurz, bis sich alles beruhigt hat. Dann schau nach unten (oder dreh dich nach hinten zur Leiter) und tippe auf „Abbaumen“.',pc:'Waidmannsheil! Warte kurz. Dann schau nach unten (oder nach hinten zur Leiter) und drücke E für „Abbaumen“.',
  el:()=>actTarget&&actTarget.k==='door'?'act':null,enter:()=>STUT_markAus(),done:()=>PL.onFoot},
 {id:'zumAnschuss',sec:3,t:'Zum Anschuss',d:'Geh zum Anschuss – dort stand das Kitz beim Schuss. Links ziehen zum Gehen. Die Markierung zeigt dir den Weg.',pc:'Geh zum Anschuss – dort stand das Kitz beim Schuss. Gehen mit WASD. Die Markierung zeigt dir den Weg.',
  ziel:()=>{const s=STUT_ans();return s?{x:s.x,z:s.z,t:'Anschuss'}:null},done:()=>{const s=STUT_ans();return !s||STUT_dist(s)<4}},
 {id:'anschuss',sec:3,t:'Anschuss kontrollieren',d:'Schau auf den Boden und tippe auf „Anschuss untersuchen“. Du erfährst Schweiß, Haare, die Trefferlage und die Fluchtrichtung.',pc:'Schau auf den Boden und drücke E für „Anschuss untersuchen“. Du erfährst Schweiß, Haare, die Trefferlage und die Fluchtrichtung.',
  el:()=>stVis(stEl('ansCard'))?'ansOk':actTarget&&actTarget.k==='ans'?'act':null,oben:()=>stVis(stEl('ansCard')),ziel:()=>{const s=STUT_ans();return s?{x:s.x,z:s.z,t:'Anschuss'}:null},
  done:()=>{const s=STUT_ans();return (!s||s.done)&&!stVis(stEl('ansCard'))}},
 {id:'schweiss',sec:3,t:'Schweiß folgen',d:'Folge dem Schweiß – den roten Tropfen – in Fluchtrichtung bis zum Stück.',
  ziel:()=>STUT.kitz&&(STUT.t>40||STUT_dist(STUT.kitz.g.position)<25)?{x:STUT.kitz.g.position.x,z:STUT.kitz.g.position.z,t:'Kitz'}:null,
  done:()=>!STUT.kitz||STUT.kitz.harvested||STUT_dist(STUT.kitz.g.position)<4.2},
 {id:'bergen',sec:3,t:'Stück bergen',d:'Tippe auf „Stück ansehen“. Das Kitz muss erst aufgebrochen werden – das Spiel zeigt dir einen Hinweis. Tippe dort auf „Aufbrechen“. Danach siehst du die Schuss-Auswertung und entscheidest, was mit dem Kitz passiert.',pc:'Schau auf das Stück und drücke E für „Stück ansehen“. Das Kitz muss erst aufgebrochen werden – das Spiel zeigt dir einen Hinweis. Klicke dort auf „Aufbrechen“. Danach siehst du die Schuss-Auswertung und entscheidest, was mit dem Kitz passiert.',
  el:()=>stVis(stEl('wkAufB'))?'wkAufB':stVis(stEl('harvest'))?'harvest':null,side:()=>stVis(stEl('wkAufB')),done:()=>stOv('revOv')||!STUT.kitz||STUT.kitz.harvested},
 // Seit der Wildkammer: „Stück ansehen“ öffnet die Auswertung, unten rechts wählt man Aufnehmen oder Verkaufen – erst dann ist das Stück geborgen
 {id:'auswertung',sec:3,t:'Schuss-Auswertung',d:'So ging die Kugel durch das Kitz: „Einschuss“, „Ausschuss“ und „Von oben“ drehen die Ansicht, „Röntgen“ zeigt die Organe. Dann wähle unten rechts: „Aufnehmen“ (du trägst es und bringst es später in die Wildkammer östlich der Lodge) oder „An Wildhändler verkaufen“. Erst jetzt bekommst du Geld, Punkte und Erfahrung (XP).',
  el:()=>stOv('revOv')?'revAct':stVis(stEl('harvest'))?'harvest':null,done:()=>!STUT.kitz||STUT.kitz.harvested},
 // ----- 4) Weg zur Lodge -----
 {id:'karte2',sec:4,t:'Weg zur Lodge',d:'Jetzt geht es zur Lodge. Öffne die große Karte: Tippe auf die kleine Karte.',pc:'Jetzt geht es zur Lodge. Öffne die große Karte mit M.',el:'mmCv',done:()=>stOv('mapOv')},
 {id:'lodgeWp',sec:4,t:'Wegpunkt zur Lodge',d:'Tippe auf die Lodge (das Haus) und dann auf „Wegpunkt hierher“.',el:()=>stEl('mpWp')&&stVis(stEl('mpWp'))?'mpWp':STUT_lodgePin(),
  done:()=>WP.some(w=>Math.hypot(w.x-ISLE.lodge.x,w.z-ISLE.lodge.z)<20)},
 {id:'karteZu2',sec:4,t:'Karte schließen',d:'Schließe die Karte mit ✕.',el:'mapX',done:()=>!stOv('mapOv')},
 {id:'richtung',sec:4,t:'Richtung und Entfernung',d:'Der blaue Wegpunkt im Bild zeigt die Richtung zur Lodge, die Zahl die Entfernung. Dreh dich, bis er genau vor dir ist.',
  el:()=>STUT_wpEl(),done:()=>{const w=STUT_lodgeWp();if(!w)return false;const d=lookDir(),vx=w.x-cam.position.x,vz=w.z-cam.position.z,L=Math.hypot(vx,vz)||1,hl=Math.hypot(d.x,d.z)||1;
    if((vx*d.x+vz*d.z)/(L*hl)>Math.cos(.22))STUT.lookOk++;else STUT.lookOk=0;return STUT.lookOk>=4}},
 {id:'laufen',sec:4,t:'Zur Lodge laufen',d:'Lauf zur Lodge. Die Zahl am Wegpunkt wird kleiner, je näher du kommst. Ganz nach vorn ziehen = rennen.',pc:'Lauf zur Lodge (WASD, Shift rennt). Die Zahl am Wegpunkt wird kleiner, je näher du kommst.',
  el:()=>STUT_wpEl(),done:()=>STUT_dist(STUT_lodgeTuer())<7||LODGE.in},
 {id:'betreten',sec:4,t:'Lodge betreten',d:'Geh zur Tür und tippe auf „Lodge betreten“.',pc:'Geh zur Tür und drücke E für „Lodge betreten“.',el:()=>actTarget&&actTarget.k==='isle_in'?'act':null,
  ziel:()=>{const d=STUT_lodgeTuer();return LODGE.in?null:{x:d.x,z:d.z,t:'Tür'}},done:()=>LODGE.in},
 // ----- 5) In der Lodge -----
 {id:'schrank',sec:5,t:'Waffenschrank',d:'Am Waffenschrank kaufst du Waffen, Gläser und Munition. Geh hin und tippe auf „Waffenschrank öffnen“.',pc:'Am Waffenschrank kaufst du Waffen, Gläser und Munition. Geh hin und drücke E.',
  el:()=>actTarget&&actTarget.k==='isle_shop'?'act':null,done:()=>STUT.f.shop},
 {id:'schrankZu',sec:5,t:'Laden',d:'Was du noch nicht erforscht hast, zeigt ein Schloss. Schließe den Laden mit „Zurück zur Jagd“.',el:()=>STUT_inFrame('shopFr','back'),done:()=>!stOv('shopOv')},
 {id:'bett',sec:5,t:'Bett',d:'Im Bett schläfst du einen Monat (100 $) oder ein Jahr (1000 $) – bei einem Monat wählst du die Uhrzeit zum Aufwachen. Geh hin und tippe auf „Schlafen“.',pc:'Im Bett schläfst du einen Monat (100 $) oder ein Jahr (1000 $) – bei einem Monat wählst du die Uhrzeit zum Aufwachen. Geh hin und drücke E.',
  el:()=>actTarget&&actTarget.k==='isle_bed'?'act':null,done:()=>STUT.f.bett},
 {id:'bettZu',sec:5,t:'Noch nicht schlafen',d:'Hier wählst du, wie lange du schläfst. Heute noch nicht – tippe auf „Doch nicht“.',el:'sleepNo',done:()=>!stOv('sleepOv')},
 {id:'tv',sec:5,t:'Fernseher',d:'Am Fernseher siehst du alle deine Schüsse noch einmal. Geh hin und schalte ihn ein.',pc:'Am Fernseher siehst du alle deine Schüsse noch einmal. Geh hin und drücke E.',
  el:()=>actTarget&&actTarget.k==='isle_tv'?'act':null,done:()=>STUT.f.tv||(!reviews.length&&STUT.t>6)},
 {id:'tvZu',sec:5,t:'Fernseher aus',d:'Mit den Pfeilen blätterst du durch die Schüsse. Schließe mit „Zurück zur Jagd“.',el:()=>stOv('revOv')?'revClose':null,done:()=>!stOv('revOv')},
 {id:'tuer',sec:5,t:'Tür zum Schießstand',d:'Durch diese Tür geht es zum Schießstand. Dort schießt du die Waffe ein und probierst alles kostenlos aus. Geh zur Tür.',
  el:()=>actTarget&&actTarget.k==='isle_stand'?'act':null,done:()=>STUT.f.tuer||(actTarget&&actTarget.k==='isle_stand')},
 {id:'level',sec:5,t:'Dein Level',d:'Für jedes geborgene Stück bekommst du Erfahrung (XP). Tippe auf dein Level an der kleinen Karte.',el:'tlmLv',
  enter:()=>{if(TLPROG.level()<2)TLPROG.jagdscheinXp('level2')},done:()=>stOv('tlmTree')},
 {id:'forschen',sec:5,t:'Forschungsbaum',d:'Mit jedem Level bekommst du Forschungspunkte. Damit schaltest du Ausrüstung frei. Tippe auf „Taschenlampe“ und dann auf „Erforschen“.',
  el:()=>stVis(stEl('tlmDo'))&&!stEl('tlmDo').disabled?'tlmDo':document.querySelector('#tlmInner .tlmK[data-k="lampe"]'),side:()=>stVis(stEl('tlmDo')),done:()=>TLPROG.st().erforscht.length>0},
 {id:'baumZu',sec:5,t:'Gut gemacht',d:'Erforschtes kannst du jetzt im Waffenschrank kaufen. Schließe den Baum mit ✕.',el:'tlmClose',done:()=>!stOv('tlmTree')},
 // Liste 3: Knöpfe selbst einstellen (vor der Urkunde, damit gespeicherte Schritt-Nummern davor gleich bleiben)
 {id:'knoepfe',sec:5,t:'Knöpfe einstellen',d:'Du kannst die Knöpfe selbst einstellen: Zahnrad oben rechts → Einstellungen → Steuerung → „Steuerung anpassen“. Dort verschiebst du jeden Knopf, machst ihn größer oder kleiner und blendest ihn ein oder aus. Am Anfang siehst du nur Schuss, ZF, Glas, Atem, Haltung, Locken und Rucksack – Stock und Schultern kannst du dort einblenden.',
  pc:'Am Laptop steuerst du alles mit Tasten. Spielst du am iPad, stellst du die Knöpfe unter Zahnrad → Einstellungen → Steuerung selbst ein: verschieben, größer oder kleiner machen, ein- oder ausblenden.',el:'gearBtn',btn:'Verstanden'},
 // ----- 6) Urkunde -----
 {id:'urkunde',sec:6,t:'Jagdschein',d:'',enter:()=>STUT_urkunde(),done:()=>false},
];

// ---------- Ablauf ----------
function STUT_start(){
  if(TLMODUS.modus!=='story')return;const T=stTut();if(T.fertig)return;
  if(!started||!isIsle()){setTimeout(STUT_start,800);return}
  STUT.on=true;document.body.classList.add('stOn');
  T.uhr=1;try{tdSet(17*60,true)}catch(e){}   // immer heller Abend; die Uhr steht während des Tutorials
  STUT_wildWeg();
  STUT_go(STUT_resume(T.i||0),{setup:true});
}
// Wo geht es nach dem Neuladen weiter? Mitten in Prüfung, Nachsuche oder Weg: am Anfang des Abschnitts
function STUT_resume(i){
  i=Math.max(0,Math.min(STUT_STEPS.length-1,i|0));const s=STUT_STEPS[i],T=stTut();
  if(s.sec===3&&T.geborgen)return STUT_STEPS.findIndex(x=>x.sec===4);
  if(s.sec===2||s.sec===3||s.sec===4){const f=STUT_STEPS.findIndex(x=>x.sec===s.sec);return f}
  if(s.id==='schrankZu'||s.id==='bettZu'||s.id==='tvZu')return i-1;
  return i;
}
function STUT_go(i,opt){
  i=Math.max(0,Math.min(STUT_STEPS.length-1,i|0));const s=STUT_STEPS[i];
  STUT.i=i;STUT.f={};STUT.t=0;STUT.t2=0;STUT.okT=0;STUT.lookOk=0;
  if(opt&&opt.setup)STUT_setup(s.sec,i);
  if(s.sec!==2)STUT_markAus();
  document.body.classList.toggle('stAnspr',s.id==='ansprechen');document.body.classList.toggle('stBergen',s.id==='bergen');document.body.classList.toggle('stLv',s.id==='level'||s.id==='forschen'||s.id==='baumZu');
  try{if(s.enter)s.enter()}catch(e){console.warn('Tutorial:',e&&e.message)}
  const T=stTut();T.i=i;try{saveSoon('tutorial')}catch(e){}TLMODUS_gast();
  STUT_render(true);
}
function STUT_next(){if(STUT.i<STUT_STEPS.length-1)STUT_go(STUT.i+1)}
// Welt passend zum Abschnitt herrichten (nach Neuladen oder Test-Sprung)
function STUT_setup(sec){
  const T=stTut();
  if(sec<=2){STUT_aufKanzel();if(STUT.kitz&&STUT.kitz.state==='down'){scene.remove(STUT.kitz.g);STUT.kitz.removed=true;const j=animals.indexOf(STUT.kitz);if(j>=0)animals.splice(j,1);STUT.kitz=null;ANSCHUSS.length=0;try{clearBlood()}catch(e){}T.geborgen=0}if(sec===2&&!STUT.ex)STUT_examNeu(1500)}
  if(sec===3){STUT_aufKanzel();STUT_examWeg();STUT_kitzLiegt()}
  if(sec===4){if(LODGE.in)lodgeLeave(true);const p=T.kitz||STUT_examSpot();STUT_zuFuss(p.x+3,p.z+3)}
  if(sec===5||sec===6){STUT_inLodge()}
}
function STUT_aufKanzel(){
  if(!HS.ready){setTimeout(STUT_aufKanzel,700);return}
  if(LODGE.in)lodgeLeave(true);
  if(!PL.onFoot&&ISLE.cur===STUT.kanzel&&Math.hypot(cam.position.x-STUT_K().x,cam.position.z-STUT_K().z)<3)return;
  ISLE.cur=STUT.kanzel;ISLE.arrive=null;isleSetup();if(typeof hsSeat==='function')try{hsSeat()}catch(e){}
}
function STUT_zuFuss(x,z){
  PL.onFoot=true;PL.x=x;PL.z=z;PL.moving=false;yaw=Math.atan2(-(ISLE.lodge.x-x),-(ISLE.lodge.z-z))+1.2;pitch=-.05;optWant=null;
  document.body.classList.add('walk');cam.position.set(x,heightAt(x,z)+1.68,z);try{scatterGrass(x,z,52,grassFilter);placeSun(x,z)}catch(e){}
}
function STUT_inLodge(){
  if(LODGE.in)return;if(!LODGE.ready){setTimeout(STUT_inLodge,800);return}
  STUT_zuFuss(STUT_lodgeTuer().x,STUT_lodgeTuer().z+1);lodgeEnter(true);
}

// ---------- Wild für die Prüfung ----------
function STUT_wildWeg(){for(let i=animals.length-1;i>=0;i--){const a=animals[i];if(a===STUT.kitz&&a.state==='down')continue;scene.remove(a.g);a.removed=true;animals.splice(i,1)}}
function STUT_examWeg(){for(const a of [STUT.ricke,STUT.kitz]){if(!a||a.state==='down')continue;scene.remove(a.g);a.removed=true;const j=animals.indexOf(a);if(j>=0)animals.splice(j,1)}
  if(STUT.ricke&&STUT.ricke.removed)STUT.ricke=null;if(STUT.kitz&&STUT.kitz.removed)STUT.kitz=null;STUT.ex=false;STUT_markAus()}
function STUT_examNeu(ms){
  clearTimeout(STUT.exT);STUT.exT=setTimeout(()=>{
    if(!STUT.on||STUT_STEPS[STUT.i].sec!==2)return;
    STUT_examWeg();
    const p=STUT_examSpot(),k=STUT_K(),side=[Math.cos(k.yaw),-Math.sin(k.yaw)];
    // eigene Platzierung statt spawnGroup (dessen Suche nach einem freien Platz kann scheitern, wenn man auf die Wiese schaut)
    const grp=[];STUT.allow=true;try{for(const kk of ['ricke','kitz']){const a=makeAnimal(kk);if(grp.length){a.leader=grp[0];a.off=new THREE.Vector3(1.5,0,-1.5)}else a.wpLeft=999;a.g.userData.animal=a;scene.add(a.g);animals.push(a);grp.push(a)}}catch(e){console.warn('Prüfungswild:',e&&e.message)}STUT.allow=false;
    if(grp.length<2){for(const a of grp){scene.remove(a.g);a.removed=true;const j=animals.indexOf(a);if(j>=0)animals.splice(j,1)}STUT_examNeu(1500);return}
    grp.forEach((a,j)=>{const off=j?3.4:-1.4,x=p.x+side[0]*off,z=p.z+side[1]*off;a.g.position.set(x,heightAt(x,z),z);a.g.rotation.y=Math.atan2(side[0],side[1]);
      a.state='graze';a.wait=1e9;a.wpLeft=999;a.v=0;a.aware=0;a.tutEx=true;a.target=a.g.position.clone();a.home=a.g.position.clone()});
    STUT.ricke=grp.find(a=>a.k===KINDS.ricke)||null;STUT.kitz=grp.find(a=>a.k===KINDS.kitz)||null;STUT.ex=!!(STUT.ricke&&STUT.kitz);
    STUT.geld=SH?SH.money:null;STUT.punkte=score;
    if(STUT_STEPS[STUT.i].id==='erlegen')STUT_markAn();
  },ms||0);
}
// Nach dem Neuladen in der Nachsuche: das Kitz liegt dort, wo es lag
function STUT_kitzLiegt(){
  const T=stTut();if(STUT.kitz&&STUT.kitz.state==='down'&&!STUT.kitz.removed)return;
  const p=T.kitz||STUT_examSpot(),an=T.anschuss||p;
  let a=null;STUT.allow=true;try{a=makeAnimal('kitz')}catch(e){}STUT.allow=false;if(!a)return;
  a.g.position.set(p.x,heightAt(p.x,p.z),p.z);a.g.userData.animal=a;scene.add(a.g);animals.push(a);
  knockDown(a,'fold');a.fall=.97;a.tutEx=true;a.rec={zone:'lunge'};a.shotDist=(T.dist||60)+' m';STUT.kitz=a;
  try{addAnschuss(a,an.x,an.z,'lunge');const s=STUT_ans();if(s){s.dirDone=true}}catch(e){}
}
// Kammer-Markierung am Kitz (oranger Kreis, durch das Stück hindurch sichtbar)
function STUT_markAn(){
  const a=STUT.kitz;if(!a||a.state==='down'){return}
  if(STUT.mark&&STUT.mark.parent===a.g)return;STUT_markAus();
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
  x.strokeStyle='#ff9a2e';x.lineWidth=12;x.beginPath();x.arc(64,64,48,0,Math.PI*2);x.stroke();x.fillStyle='rgba(255,154,46,.35)';x.beginPath();x.arc(64,64,42,0,Math.PI*2);x.fill();
  x.fillStyle='#fff';x.beginPath();x.arc(64,64,7,0,Math.PI*2);x.fill();
  const m=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,depthWrite:false,transparent:true,sizeAttenuation:false}));m.renderOrder=999;m.raycast=()=>{};
  const f=bodyFrame(a),u=.22,v=.42;m.position.set(0,f.yB+v*(f.yT-f.yB),f.zf-u*(f.zf-f.zr));
  m.scale.setScalar(.045);   // feste Größe auf dem Bildschirm, auch auf 60 m gut zu sehen
  a.g.add(m);STUT.mark=m;
}
function STUT_markAus(){if(STUT.mark){try{STUT.mark.parent&&STUT.mark.parent.remove(STUT.mark)}catch(e){}STUT.mark=null}}

// Prüfung ausgegangen? Nach jedem Schuss nachsehen
{const _r=resolveShot;resolveShot=function(){
  const r=_r.apply(this,arguments);
  try{if(STUT.on&&STUT_STEPS[STUT.i].sec===2&&STUT.ex)setTimeout(STUT_nachSchuss,60)}catch(e){}
  return r}}
function STUT_nachSchuss(){
  const k=STUT.kitz,ri=STUT.ricke,hit=a=>a&&(a.rep||a.wounded||a.state==='down'||a.state==='deathrun');
  const step=STUT_STEPS[STUT.i].id;
  if(hit(ri)){STUT_fehler('Die Ricke darf nicht geschossen werden – sie führt das Kitz. Kitz vor Ricke! Der Abschnitt wird wiederholt.','ansprechen');return}
  if(k&&(k.state==='down'||k.state==='deathrun')){
    if(step!=='erlegen'){STUT_fehler('Erst ansprechen, dann schießen! Der Abschnitt wird wiederholt.','ansprechen');return}
    const T=stTut(),s=STUT_ans();T.anschuss=s?{x:s.x,z:s.z}:{x:k.g.position.x,z:k.g.position.z};T.dist=parseInt(k.shotDist,10)||60;
    STUT.f.kitzLiegt=true;STUT_markAus();if(ri&&ri.state!=='down'){ri.tutEx=false;ri.aware=1;startle(ri,.4)}msg('Treffer! Das Kitz liegt – Prüfung bestanden',3);return}
  if(k&&k.wounded){STUT_fehler('Das Kitz ist nur krank geschossen. Die Kugel muss in die Kammer – nochmal.',step==='erlegen'?'erlegen':'ansprechen');return}
  // vorbei: beide flüchten und kommen nach kurzer Zeit wieder
  for(const a of [ri,k])if(a&&a.state!=='down'){a.aware=1;startle(a,.05)}
  msg('Vorbei! Beide flüchten – gleich kommen sie wieder',3);STUT_markAus();
  STUT.ex=false;STUT_examNeu(9000);
  if(step==='erlegen')setTimeout(()=>{if(STUT_STEPS[STUT.i].id==='erlegen')STUT_markAn()},9800);
}
function STUT_fehler(txt,zu){
  TLMODUS_toast(txt,true);
  // Strafe und Fehlabschuss aus der Prüfung zurücknehmen
  setTimeout(()=>{
    if(STUT.geld!=null&&SH){SH.money=STUT.geld;shopSave()}if(STUT.punkte!=null)score=STUT.punkte;
    for(let j=report.length-1;j>=0;j--)if(report[j].a===STUT.ricke||report[j].a===STUT.kitz)report.splice(j,1);
    for(let j=ANSCHUSS.length-1;j>=0;j--)if(ANSCHUSS[j].a===STUT.ricke||ANSCHUSS[j].a===STUT.kitz)ANSCHUSS.splice(j,1);
    try{clearBlood()}catch(e){}renderHud();
    for(const a of [STUT.ricke,STUT.kitz])if(a){scene.remove(a.g);a.removed=true;const j=animals.indexOf(a);if(j>=0)animals.splice(j,1)}
    STUT.ricke=STUT.kitz=null;STUT.ex=false;STUT_markAus();
    STUT_go(STUT_STEPS.findIndex(s=>s.id===zu));
  },2500);
}
// Prüfungs-Wild bleibt ruhig (es soll nicht vom Wind oder vom Sitz vertrieben werden)
{const _s=senseUpdate;senseUpdate=function(){const r=_s.apply(this,arguments);if(STUT.on)for(const a of animals)if(a.tutEx&&a.state!=='flee'&&a.state!=='alert'&&a.state!=='down'&&a.state!=='deathrun'){a.aware=0;if(a.state==='stand')a.state='graze'}return r}}
// Während des Tutorials: kein anderes Wild, die Uhr steht
{const _g=spawnGroup;spawnGroup=function(){if(STUT.on&&!STUT.allow&&STUT_STEPS[STUT.i].sec<=3)return null;return _g.apply(this,arguments)}}
{const _t=tdTick;tdTick=function(dt){return _t.call(this,STUT.on?0:dt)}}

// ---------- Ereignisse aus dem Spiel ----------
{const _w=wpMark;wpMark=function(){const n=WP.length;const r=_w.apply(this,arguments);if(WP.length>n)STUT.f.wp=true;return r}}
{const _z=zeroStep;zeroStep=function(){const r=_z.apply(this,arguments);STUT.f.zero=true;return r}}
{const _l=reload;reload=function(){const full=typeof mag!=='undefined'&&mag>=W().mag;const r=_l.apply(this,arguments);if(STUT.on){STUT.f.reload=true;if(full&&STUT_STEPS[STUT.i].id==='laden')msg('Magazin ist schon voll',1.6)}return r}}
{const _o=openShop;openShop=function(){const r=_o.apply(this,arguments);STUT.f.shop=true;return r}}
{const _o=openSleep;openSleep=function(){const r=_o.apply(this,arguments);STUT.f.bett=true;return r}}
{const _o=openReview;openReview=function(rec,list,tv){const r=_o.apply(this,arguments);if(tv)STUT.f.tv=true;return r}}
{const _c=collectAnimal;collectAnimal=function(a){const r=_c.apply(this,arguments);
  try{if(STUT.on&&a&&a===STUT.kitz&&a.harvested){const T=stTut();if(!T.geborgen){T.geborgen=1;setTimeout(()=>TLPROG.jagdscheinXp('pruefung'),2600)}}}catch(e){}return r}}
// Abbaumen erst nach der Prüfung · Schießstand erst nach dem Tutorial
{const _d=doAct;doAct=function(){const t=actTarget;
  if(STUT.on&&t){const sec=STUT_STEPS[STUT.i].sec;
    if(t.k==='door'&&sec<3){msg('Erst die Prüfung – bleib auf dem Sitz',2.4);return}
    if(t.k==='isle_stand'){STUT.f.tuer=true;msg('Den Schießstand probierst du nach dem Jagdschein aus',2.6);return}}
  return _d.apply(this,arguments)}}
// Anzeigen antippen (Herzschlag, Sichtbarkeit, Wind)
(()=>{try{for(const k in STUT_TOUCH_ID){const e=stEl(STUT_TOUCH_ID[k]);if(!e)continue;
  // auch „click“: so gilt die Anzeige als Tipp-Ziel (sonst lenkt der Browser einen Fingertipp auf ein anklickbares Nachbarfeld um)
  const hit=ev=>{if(!STUT.on)return;const id=STUT_STEPS[STUT.i].id;if((k==='hr'&&id==='herz')||(k==='vis'&&id==='sicht')||(k==='wind'&&id==='wind')){STUT.f[k]=true;ev.stopPropagation()}};
  e.addEventListener('pointerdown',hit,true);e.addEventListener('click',hit,true)}}catch(e){}})();
// Laptop: G Wegpunkt, Z Fleck-Entfernung, Enter bei Anzeigen, 1/2/3 beim Ansprechen
addEventListener('keydown',e=>{
  if(!STUT.on||e.repeat)return;const id=STUT_STEPS[STUT.i].id,k=e.key.toLowerCase();
  if(id==='ansprechen'&&['1','2','3'].includes(k)){e.preventDefault();e.stopImmediatePropagation();STUT_antwort(['ricke','kitz','bock'][+k-1]);return}
  if(e.key==='Enter'&&(id==='herz'||id==='sicht'||id==='wind')){e.preventDefault();e.stopImmediatePropagation();STUT.f[{herz:'hr',sicht:'vis',wind:'wind'}[id]]=true;return}
  if(e.key==='Enter'&&STUT_STEPS[STUT.i].btn){e.preventDefault();e.stopImmediatePropagation();STUT_next();return}
},true);
addEventListener('keydown',e=>{if(e.repeat||!started||paused)return;const k=e.key.toLowerCase();
  if(k==='g'&&typeof wpMark==='function'&&glassOn())wpMark();else if(k==='z'&&typeof zeroStep==='function'&&!(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName)))zeroStep()});

// ---------- Ansprechen ----------
function STUT_antwort(was){
  const a=lookA&&lookA.tutEx?lookA:null;if(!a){msg('Erst ein Stück ins Fernglas nehmen',2);return}
  const ist=a.k===KINDS.kitz?'kitz':a.k===KINDS.ricke?'ricke':'bock',name={ricke:'die Ricke',kitz:'das Kitz',bock:'ein Bock'};
  if(was!==ist){STUT_fehler('Falsch angesprochen – das war '+name[ist]+'. Achte auf Größe und Kopf: Das Kitz ist klein, die Ricke groß, ein Bock trägt Gehörn.','ansprechen');return}
  if(ist==='ricke'){STUT.f.r=true;TLMODUS_toast('Richtig: Ricke – sie führt das Kitz und ist tabu',false)}
  else{STUT.f.k=true;TLMODUS_toast('Richtig: Kitz – das darfst du erlegen',false)}
}

// ---------- Karte: „Wegpunkt hierher“ für Lodge und Kanzeln ----------
(()=>{try{const r=document.querySelector('#mapPop .mpR');if(!r)return;
  const b=document.createElement('button');b.id='mpWp';b.className='sec';b.style.whiteSpace="nowrap";b.textContent='Wegpunkt hierher';r.insertBefore(b,r.firstChild);
  b.addEventListener('click',()=>{const p=MAPV.sel;if(!p)return;if(WP.some(w=>Math.hypot(w.x-p.x,w.z-p.z)<15)){msg('Hier ist schon ein Wegpunkt',2);return}
    const x=p.t==='lodge'?lodgeDoorWorld().x:p.x,z=p.t==='lodge'?lodgeDoorWorld().z+2:p.z;
    const w={id:Date.now()+''+Math.floor(Math.random()*1000),n:wpN++,x:+x.toFixed(1),z:+z.toFixed(1)};WP.push(w);wpSave();msg('Wegpunkt '+w.n+' · '+p.name,2.2);mapPopHide();mapRender()});
}catch(e){console.warn('Karte Wegpunkt:',e&&e.message)}})();
{const _p=mapPopShow;mapPopShow=function(p,fresh){const r=_p.apply(this,arguments);const b=stEl('mpWp');if(b)b.style.display=p&&(p.t==='lodge'||p.t==='kanz')?'block':'none';return r}}
function STUT_lodgeWp(){return WP.find(w=>Math.hypot(w.x-ISLE.lodge.x,w.z-ISLE.lodge.z)<20)||null}
function STUT_wpEl(){const w=STUT_lodgeWp();const e=w&&typeof wpEls!=='undefined'?wpEls.get(w.id):null;return e&&e.style.display!=='none'?e:null}
function STUT_inFrame(fr,id){try{const f=stEl(fr),b=f.contentDocument.getElementById(id);if(!b)return null;const r=b.getBoundingClientRect(),o=f.getBoundingClientRect();if(!r.width)return null;return {left:o.left+r.left,top:o.top+r.top,width:r.width,height:r.height,right:o.left+r.right,bottom:o.top+r.bottom}}catch(e){return null}}
function STUT_lodgePin(){if(!stOv('mapOv'))return null;const p=(MAPV.pins||[]).find(q=>q.t==='lodge'),cv=stEl('mapCv');if(!p||!cv)return null;const r=cv.getBoundingClientRect();return {left:r.left+p.px-18,top:r.top+p.py-18,width:36,height:36,right:r.left+p.px+18,bottom:r.top+p.py+18}}

// ---------- Hinweisblase, Ring, Ziel-Markierung, Ansprech-Auswahl ----------
(()=>{try{const css=document.createElement('style');css.textContent=`
#stBub{position:fixed;z-index:95;display:none;width:min(340px,40vw);padding:10px 14px 12px;border-radius:14px;background:rgba(12,14,12,.66);border:1px solid rgba(255,255,255,.24);box-shadow:0 8px 28px rgba(0,0,0,.4);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#fff6ea;font:400 15px/1.32 'Barlow Condensed',sans-serif;pointer-events:none}
#stBub .n{font-size:12px;letter-spacing:.04em;text-transform:uppercase;opacity:.65;margin-bottom:2px}
#stBub b{display:block;font-size:20px;font-weight:600;margin-bottom:3px;color:#ffd9a8}
#stBub.ok b{color:#9fdc8c}
#stBub button{pointer-events:auto;margin-top:10px;width:100%;min-height:46px;border-radius:12px;border:1px solid rgba(255,255,255,.42);background:rgba(200,70,31,.62);color:#fff6ea;font:600 18px 'Barlow Condensed',sans-serif;cursor:pointer}
#stBub i.ar{position:absolute;width:14px;height:14px;background:rgba(12,14,12,.66);border:1px solid rgba(255,255,255,.24);transform:rotate(45deg);display:none}
#stBub.up i.ar{display:block;bottom:-8px;border-top:0;border-left:0}
#stBub.dn i.ar{display:block;top:-8px;border-bottom:0;border-right:0}
#stRing{position:fixed;z-index:94;display:none;border:3px solid #ff9a2e;border-radius:16px;box-shadow:0 0 0 3px rgba(255,154,46,.25),0 0 18px rgba(255,154,46,.7);pointer-events:none;animation:stPuls 1.1s ease-in-out infinite}
@keyframes stPuls{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.55;transform:scale(1.06)}}
#stZiel{position:fixed;z-index:3;display:none;transform:translate(-50%,-100%);pointer-events:none;flex-direction:column;align-items:center;font:600 14px 'Barlow Condensed',sans-serif;color:#ffd9a8;text-shadow:0 1px 3px #000;white-space:nowrap}
#stZiel i{width:14px;height:14px;margin-top:3px;border-radius:50%;background:#ff9a2e;border:2px solid #2a1405}
#stAns{position:fixed;left:50%;bottom:122px;transform:translateX(-50%);z-index:96;display:none;flex-direction:row;align-items:center;gap:10px;padding:5px 6px 5px 14px;white-space:nowrap;border-radius:14px;background:rgba(12,14,12,.62);border:1px solid rgba(255,255,255,.24);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#fff6ea;font:600 16px 'Barlow Condensed',sans-serif}
#stAns div{display:flex;gap:6px}
#stAns button{min-width:84px;min-height:44px;padding:2px 12px;border-radius:11px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.09);color:#fff6ea;font:600 19px 'Barlow Condensed',sans-serif;cursor:pointer}
#stAns button small{display:none;font-size:12px;opacity:.6;font-weight:400;margin-left:5px}
body.pc #stAns button small{display:inline}
body.stBergen #act{display:none!important}
body.inLodge.stLv #mmBox{display:block!important}
`;document.head.appendChild(css);
  const b=document.createElement('div');b.id='stBub';b.innerHTML='<i class="ar"></i><div class="n" id="stN"></div><b id="stT"></b><div id="stD"></div><button id="stBtn" style="display:none"></button>';document.body.appendChild(b);
  stEl('stBtn').addEventListener('click',e=>{e.stopPropagation();STUT_next()});stEl('stBtn').addEventListener('pointerdown',e=>e.stopPropagation());
  const r=document.createElement('div');r.id='stRing';document.body.appendChild(r);
  const z=document.createElement('div');z.id='stZiel';z.innerHTML='<span></span><i></i>';document.body.appendChild(z);
  const a=document.createElement('div');a.id='stAns';a.innerHTML='Was siehst du?<div><button data-a="ricke">Ricke<small>Taste 1</small></button><button data-a="kitz">Kitz<small>Taste 2</small></button><button data-a="bock">Bock<small>Taste 3</small></button></div>';document.body.appendChild(a);
  a.addEventListener('pointerdown',e=>e.stopPropagation());
  a.addEventListener('click',e=>{const q=e.target.closest('button');if(q){e.stopPropagation();STUT_antwort(q.dataset.a)}});
  // über allen anderen Fenstern sichtbar (Spiel blendet bei offenen Menüs alles andere aus)
  for(const e of [b,r,z,a])e.style.setProperty('visibility','visible','important');
}catch(e){console.warn('Tutorial-Oberfläche:',e&&e.message)}})();

function STUT_target(s){
  let el=typeof s.el==='function'?s.el():s.el;if(!el)return null;
  if(typeof el==='string')el=stEl(el);
  if(el&&el.getBoundingClientRect){if(!stVis(el))return null;return el.getBoundingClientRect()}
  return el&&el.width?el:null;
}
function STUT_render(neu){
  const b=stEl('stBub'),ring=stEl('stRing'),z=stEl('stZiel'),an=stEl('stAns');if(!b)return;
  if(!STUT.on||TLMODUS.wahlOffen||stEl('tlGate').classList.contains('on')||stOv('tlNews')){b.style.display=ring.style.display=z.style.display=an.style.display='none';return}
  const s=STUT_STEPS[STUT.i];if(s.id==='urkunde'){b.style.display=ring.style.display=z.style.display=an.style.display='none';return}
  if(neu){const pc=typeof PC!=='undefined'&&PC.on;stEl('stN').textContent='Jagdschein · Schritt '+(STUT.i+1)+' von '+(STUT_STEPS.length-1);
    stEl('stT').textContent=s.t;stEl('stD').textContent=pc&&s.pc?s.pc:s.d;const bt=stEl('stBtn');bt.style.display=s.btn?'block':'none';if(s.btn)bt.textContent=s.btn+(pc?' (Enter)':'');b.classList.remove('ok')}
  b.style.display='block';
  // Ansprech-Auswahl nur, wenn ein Prüfungs-Stück im Fernglas ist
  an.style.display=s.id==='ansprechen'&&glassOn()&&lookA&&lookA.tutEx?'flex':'none';
  // Leiste unten mittig am Rand des Fernglas-Bildes, knapp über der Waffen-Anzeige (verdeckt das Stück in der Bildmitte nicht)
  if(an.style.display==='flex'){const wp=stEl('wpn'),wr=wp&&wp.offsetWidth?wp.getBoundingClientRect():null;an.style.bottom=Math.round(wr?innerHeight-wr.top+8:122)+'px'}
  // Ring + Blase am Ziel
  const r=STUT_target(s),W=innerWidth,H=innerHeight,bw=b.offsetWidth||320,bh=b.offsetHeight||100;
  if(r){ring.style.display='block';ring.style.left=(r.left-6)+'px';ring.style.top=(r.top-6)+'px';ring.style.width=(r.width+12-6)+'px';ring.style.height=(r.height+12-6)+'px';
    const side=typeof s.side==='function'?s.side():s.side,oben=typeof s.oben==='function'?s.oben():s.oben;
    if(oben){b.classList.remove('up','dn');b.style.left=Math.max(10,(W-bw)/2)+'px';b.style.top='60px'}
    else if(side){const ar=b.querySelector('i.ar');ar.style.left='';b.classList.remove('up','dn');let x=r.right+18;if(x+bw>W-10)x=Math.max(10,r.left-bw-18);b.style.left=x+'px';b.style.top=Math.max(56,Math.min(H-bh-10,r.top+r.height/2-bh/2))+'px'}
    else{const cx=r.left+r.width/2,above=r.top+r.height/2>H*.5;let x=Math.max(10,Math.min(W-bw-10,cx-bw/2)),y=above?r.top-bh-18:r.bottom+18;
    if(y<56)y=Math.min(H-bh-10,r.bottom+18);if(y+bh>H-6)y=Math.max(56,r.top-bh-18);
    b.style.left=x+'px';b.style.top=y+'px';b.classList.toggle('up',above);b.classList.toggle('dn',!above);
    const ar=b.querySelector('i.ar');ar.style.left=Math.max(14,Math.min(bw-28,cx-x-7))+'px'}}
  else{ring.style.display='none';b.classList.remove('up','dn');b.style.left=Math.max(10,(W-bw)/2)+'px';b.style.top='60px'}
  // Ziel-Markierung im Bild (Anschuss, Stück, Tür)
  const zi=s.ziel?s.ziel():null;
  if(zi&&!LODGE.in){const v=new THREE.Vector3(zi.x,heightAt(zi.x,zi.z)+1.6,zi.z).project(cam);
    if(v.z<1&&v.z>-1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05){z.style.display='flex';z.style.left=(W/2+v.x*W/2).toFixed(0)+'px';z.style.top=(H/2-v.y*H/2).toFixed(0)+'px';z.firstChild.textContent=zi.t+' · '+Math.round(STUT_dist(zi))+' m'}
    else z.style.display='none'}
  else z.style.display='none';
}

// ---------- Takt ----------
setInterval(()=>{
  if(!STUT.on)return;
  try{
    const s=STUT_STEPS[STUT.i];STUT.t+=.2;
    // Kitz-Lage merken (für Neuladen in der Nachsuche)
    if(STUT.kitz&&STUT.kitz.state==='down'&&!STUT.kitz.harvested){const T=stTut(),p=STUT.kitz.g.position;if(!T.kitz||Math.hypot(T.kitz.x-p.x,T.kitz.z-p.z)>.5){T.kitz={x:+p.x.toFixed(1),z:+p.z.toFixed(1)};saveSoon('tutorial')}}
    STUT_render(false);
    if(STUT.okT>0){STUT.okT-=.2;if(STUT.okT<=0)STUT_next();return}
    if(s.done&&!TLMODUS.wahlOffen&&s.done()){STUT.okT=.8;const b=stEl('stBub');b.classList.add('ok');stEl('stT').textContent='✓ '+s.t}
  }catch(e){console.warn('Tutorial-Takt:',e&&e.message)}
},200);

// ---------- Abschluss: Jagdschein-Urkunde ----------
function STUT_urkunde(){
  const T=stTut();if(T.fertig)return;
  const d=new Date(),datum=d.toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'});
  TLPROG.jagdscheinXp('urkunde');
  setTimeout(()=>{
    const L=TLPROG.level(),x=TLPROG.xp(),fp=TLPROG.fp(),erf=TLPROG.st().erforscht.map(id=>(TLPROG.byId(id)||{name:id}).name);
    tlShow('<div class="stUrk"><div class="stUrkK">Treeline · Insel-Revier</div><h2>Jagdschein</h2><p class="stUrkS">Hiermit wird bestätigt: Die Jägerprüfung wurde bestanden.</p>'+
      '<ul><li>✓ Ausrüstung auf der Kanzel kennengelernt</li><li>✓ Ricke und Kitz richtig angesprochen</li><li>✓ Kitz sauber erlegt'+(T.dist?' auf '+T.dist+' m':'')+'</li><li>✓ Anschuss kontrolliert, Nachsuche, Stück geborgen</li><li>✓ Weg zur Lodge gefunden</li></ul>'+
      '<p class="stUrkD">Ausgestellt am '+tlEsc(datum)+'</p></div>'+
      '<div class="tlRule"><b>Deine ersten Erfahrungspunkte:</b> '+x.toLocaleString('de-DE')+' XP · Level '+L+'<br><b>Forschungspunkte:</b> '+fp+' frei'+(erf.length?' · erforscht: '+tlEsc(erf.join(', ')):'')+'</div>'+
      '<p>Jetzt jagst du frei im Story-Modus. Jedes geborgene Stück bringt XP – tippe auf dein Level an der kleinen Karte, um mehr zu erforschen.</p>'+
      '<div class="tlRow"><button class="pri" id="tlGo">Waidmannsheil – los geht’s</button></div>');
    tl$('tlGo').onclick=()=>{tlHide();paused=false;STUT_fertig()};
  },400);
}
function STUT_fertig(){
  const T=stTut();T.fertig=1;T.i=STUT_STEPS.length-1;STUT.on=false;document.body.classList.remove('stOn','stAnspr','stLv','stBergen');STUT_markAus();
  for(const id of ['stBub','stRing','stZiel','stAns']){const e=stEl(id);if(e)e.style.display='none'}
  try{localStorage.setItem(TUT_KEY,'1')}catch(e){}
  STUT_wildAn();
  try{saveNow('tutorial fertig',true)}catch(e){}TLMODUS_gast();TLMODUS_anzeige();
}
// Nach dem Jagdschein sofort normales Wild wie in der Freien Jagd. Das Tutorial hielt die Uhr auf 17:00 an – laut Tageslauf
// (TD_WILD) ist das „Tag“: wenig Wild, meist im Wald. Darum geht die Uhr auf 18:00 (Abend: Wild zieht auf die Lichtungen),
// und auf den Kanzel-Lichtungen in Reichweite erscheinen gleich ein paar Rudel. In der Lodge geht das nicht: Wild weiter
// als 440 m vom Spieler wird entfernt (animals.js), und der Innenraum liegt weit außerhalb der Insel – darum erst beim Hinausgehen.
// Danach läuft alles normal weiter: spawnT, Tageslauf, Höchstzahl je Tageszeit.
function STUT_wildAn(){
  STUT.allow=false;STUT.ricke=null;STUT.ex=false;
  try{if(tdPhaseOf(TD.min)==='tag')tdSet(18*60,true)}catch(e){}
  if(typeof isIsle!=='function'||!isIsle())return;
  if(LODGE.in)STUT.wildNach=true;else STUT_rudel();
}
function STUT_rudel(){
  if(!isIsle()||LODGE.in||!ISLE.kanz)return;
  const zs=isleSeatZone,foot=PL.onFoot;let n=0;
  try{PL.onFoot=false;
    ISLE.kanz.forEach((k,i)=>{if(!k.cl||Math.hypot(k.cl.x-PL.x,k.cl.z-PL.z)>380)return;
      isleSeatZone=()=>({x:k.cl.x,z:k.cl.z,rx:k.cl.rx,rz:k.cl.rz,kx:k.x,kz:k.z,cl:k.cl,min:[10,30,120][i]||30});
      for(let m=0;m<2;m++)if(animals.filter(a=>a.state!=='down').length<tdMaxWild()*.6&&spawnGroup(pickGroup()))n++});
  }catch(e){console.warn('Wild nach dem Jagdschein:',e&&e.message)}
  finally{isleSeatZone=zs;PL.onFoot=foot}
  spawnT=Math.min(spawnT,1.5);return n;
}
{const _l=lodgeLeave;lodgeLeave=function(){const r=_l.apply(this,arguments);
  if(STUT.wildNach){const t=setInterval(()=>{if(LODGE.in)return;clearInterval(t);STUT.wildNach=false;STUT_rudel()},300)}return r}}
(()=>{try{const css=document.createElement('style');css.textContent=`
.stUrk{position:relative;margin:2px 0 12px;padding:16px 18px 12px;border-radius:12px;border:3px double rgba(233,196,120,.8);background:rgba(255,236,200,.08);text-align:center}
.stUrk h2{font-size:38px!important;letter-spacing:.08em;margin:2px 0!important;color:#ffd9a8}
.stUrkK{font-size:13px;letter-spacing:.14em;text-transform:uppercase;opacity:.7}
.stUrkS{font-size:16px!important}.stUrk ul{list-style:none;padding:0;margin:8px 0;text-align:left;display:inline-block;font-size:15px;line-height:1.45}
.stUrkD{font-size:14px!important;opacity:.75!important;margin-top:8px!important;font-style:italic}
`;document.head.appendChild(css)}catch(e){}})();
