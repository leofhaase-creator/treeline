'use strict';
// ===================== Tutorial beim ersten Ansitz =====================
// Läuft einmal pro Browser (localStorage 'ansitz-tut1'); im Startbildschirm lässt es sich neu starten.
const TUT_KEY='ansitz-tut1';
const TUT={on:false,i:0,base:null,flags:{shot:false,collected:false,searched:false,wasFoot:false}};
const TUT_STEPS=[
 {t:'Willkommen auf dem Hochsitz',d:'Du sitzt am Abend an. Wild tritt nach und nach aus dem Wald. Dieses Tutorial zeigt dir die Grundlagen – du kannst jeden Schritt auch mit „Weiter“ überspringen.'},
 {t:'Umschauen',pc:'Bewege die Maus, um dich umzusehen. Falls sie nicht reagiert: einmal ins Bild klicken.',d:'Wische über den Bildschirm, um dich umzusehen.',done:()=>Math.abs(yaw-TUT.base.yaw)>.6||Math.abs(pitch-TUT.base.pitch)>.25},
 {t:'Fenster öffnen',pc:'Geschossen wird nur durch offene Fenster – das vordere ist schon offen. Richte den Punkt in der Mitte auf ein anderes Fenster und drücke E.',d:'Geschossen wird nur durch offene Fenster – das vordere ist schon offen. Richte den Punkt in der Mitte auf ein anderes Fenster und tippe auf den Knopf, der erscheint.',done:()=>HS.open.some((o,k)=>o!==TUT.base.open[k])},
 {t:'Wild ansprechen',pc:'Drücke F für das Fernglas. Zeigt der Punkt auf ein Stück, siehst du Art, Alter, Entfernung und seine Gesundheit. Nicht jedes Stück darf geschossen werden: Kitz vor Ricke, Kalb vor Alttier, führende Bachen nie.',d:'Tippe auf „Glas“, um durchs Fernglas zu schauen. Zeigt der Punkt auf ein Stück, siehst du Art, Alter, Entfernung und seine Gesundheit. Nicht jedes Stück darf geschossen werden: Kitz vor Ricke, Kalb vor Alttier, führende Bachen nie.',done:()=>optKind==='glass'&&optP>.9},
 {t:'Zielen und schießen',pc:'Lege das Glas mit F weg. Halte die rechte Maustaste zum Zielen, mit dem Mausrad vergrößerst du. Shift hält 5 Sekunden den Atem an. Ziele aufs Blatt hinter dem Vorderlauf und schieße mit der linken Maustaste. R lädt nach.',d:'Lege das Glas weg und tippe auf „ZF“, um anzuschlagen; nochmal tippen vergrößert. „Atem“ hält die Waffe 5 Sekunden ruhig. Ziele aufs Blatt hinter dem Vorderlauf – dort sitzen Herz und Lunge – und drücke den Schuss-Knopf.',done:()=>TUT.flags.shot},
 {t:'Abbaumen',pc:'Dreh dich zur Tür des Hochsitzes, richte den Punkt darauf und drücke E. Unten gehst du mit WASD, Shift sprintet, Leertaste springt.',d:'Liegt das Stück oder ist es angeschossen weggelaufen? Dreh dich zur Tür des Hochsitzes, richte den Punkt darauf und tippe auf den Knopf, um hinunterzusteigen. Links ziehen zum Gehen.',done:()=>PL.onFoot},
 {t:'Anschuss suchen',pc:'Geh zu der Stelle, an der das Stück stand, als du geschossen hast. Richte den Punkt darauf und drücke E. Du erfährst Schweiß, Pirschzeichen, vermutete Trefferlage, Fluchtrichtung und Gesundheit.',d:'Geh zu der Stelle, an der das Stück stand, als du geschossen hast. Richte den Punkt darauf und tippe „Anschuss untersuchen“. Du erfährst Schweiß, Pirschzeichen, vermutete Trefferlage, Fluchtrichtung und Gesundheit.',done:()=>TUT.flags.searched||TUT.flags.collected},
 {t:'Wild bergen',pc:'Folge der Schweißspur zum Stück, richte den Punkt darauf und drücke E. Erst jetzt bekommst du Geld und Punkte. Im Shot Review drehst du das Stück mit gedrückter Maustaste; Esc schließt es.',d:'Folge der Schweißspur zum Stück, richte den Punkt darauf und tippe „Bergen“. Erst jetzt bekommst du Geld und Punkte – danach siehst du im Shot Review, wie die Kugel durch den Körper ging.',done:()=>TUT.flags.collected},
 {t:'Zurück auf den Sitz',pc:'Geh zurück zur Leiter des Hochsitzes, richte den Punkt darauf und drücke E. Nur vom Sitz aus geht die Jagd weiter.',d:'Geh zurück zur Leiter des Hochsitzes, richte den Punkt darauf und tippe auf den Knopf. Nur vom Sitz aus geht die Jagd weiter.',done:()=>TUT.flags.wasFoot&&!PL.onFoot},
 {t:'Geld, Shop und Revier',pc:'Du startest mit 3000 $, der .308 und einem einfachen 2–8× Glas. Mit Esc öffnest du das Menü: dort findest du Shop, Jagdrevier und Shot Review. Achte auf deine Patronen unten in der Mitte. Waidmannsheil!',d:'Du startest mit 3000 $, der .308 und einem einfachen 2–8× Glas. Mit dem Geld vom Wild kaufst du oben im „Shop“ Munition, bessere Gläser, Schalldämpfer und neue Waffen. Unter „Jagdrevier“ wählst du das Revier. Achte auf deine Patronen unten in der Mitte. Waidmannsheil!',last:true}
];
function tutEl(){
  let e=document.getElementById('tut');if(e)return e;
  e=document.createElement('div');e.id='tut';e.className='panel';
  e.innerHTML='<div id="tutN"></div><b id="tutT"></b><div id="tutD"></div><div id="tutB"><button id="tutSkip">Tutorial beenden</button><button id="tutNext">Weiter</button></div>';
  document.body.appendChild(e);
  document.getElementById('tutNext').addEventListener('click',()=>tutGo(TUT.i+1));
  document.getElementById('tutSkip').addEventListener('click',tutEnd);
  return e;
}
function tutShow(){
  const s=TUT_STEPS[TUT.i],e=tutEl();e.style.display='block';e.classList.remove('ok');
  document.getElementById('tutN').textContent='Tutorial · Schritt '+(TUT.i+1)+' von '+TUT_STEPS.length;
  document.getElementById('tutT').textContent=s.t;document.getElementById('tutD').textContent=(typeof PC!=='undefined'&&PC.on&&s.pc)?s.pc:s.d;
  document.getElementById('tutNext').textContent=(s.last?'Los geht’s':(s.done?'Überspringen':'Weiter'))+((typeof PC!=='undefined'&&PC.on)?' (Enter)':'');
  TUT.base={yaw,pitch,open:HS.open.slice()};
}
function tutGo(i){if(!TUT.on)return;if(i>=TUT_STEPS.length){tutEnd();return}TUT.i=i;tutShow()}
function tutEnd(){TUT.on=false;const e=document.getElementById('tut');if(e)e.style.display='none';try{localStorage.setItem(TUT_KEY,'1')}catch(x){}}
function tutStart(force){
  if(!force){try{if(localStorage.getItem(TUT_KEY))return}catch(x){}}
  if(MP.mode!=='ansitz'||cfg.map!=='mittel')return;
  if(!HS.ready){TUT.wait=(TUT.wait||0)+1;if(TUT.wait<60)tutLater(()=>tutStart(force),500);return}
  TUT.on=true;TUT.flags={shot:false,collected:false,searched:false,wasFoot:false};tutGo(0);
}
// Ereignisse aus dem Spiel mitschneiden
{const _rs=resolveShot;resolveShot=function(){TUT.flags.shot=true;return _rs.apply(this,arguments)}}
{const _ca=collectAnimal;collectAnimal=function(){TUT.flags.collected=true;return _ca.apply(this,arguments)}}
{const _sa=searchAnschuss;searchAnschuss=function(){TUT.flags.searched=true;return _sa.apply(this,arguments)}}
{const _sh=startHunt;startHunt=function(){const r=_sh.apply(this,arguments);tutLater(()=>tutStart(false),900);return r}}
function tutTick(){
  if(!TUT.on)return;
  if(PL.onFoot)TUT.flags.wasFoot=true;
  const s=TUT_STEPS[TUT.i],e=document.getElementById('tut');
  if(s&&s.done&&!e.classList.contains('ok')&&s.done()){e.classList.add('ok');document.getElementById('tutT').textContent='✓ '+s.t;tutLater(()=>{if(TUT.on&&TUT_STEPS[TUT.i]===s)tutGo(TUT.i+1)},1100)}
}
function tutLater(f,ms){if(typeof setTimeout!=='undefined')setTimeout(f,ms);else f()}
if(typeof setInterval!=='undefined')setInterval(tutTick,250);
// Startbildschirm: Hinweis und Knopf zum Wiederholen
(()=>{const st=document.getElementById('start');if(!st)return;
  const b=document.createElement('button');b.className='sec';b.id='startTut';b.textContent='Tutorial beim nächsten Ansitz zeigen';
  b.addEventListener('click',()=>{try{localStorage.removeItem(TUT_KEY)}catch(x){}b.textContent='Tutorial startet mit dem Ansitz ✓'});
  try{const lab=document.getElementById('startLab');st.insertBefore(b,lab||null)}catch(x){}
})();
