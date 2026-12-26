'use strict';
// ===================== Test-Menü: „Ruckler aufzeichnen“ =====================
// NUR im Testordner. Merkt sich beim normalen Spielen jedes Bild über 50 ms (Uhrzeit, Ort, Grafikstufe, was gerade lief) und die Bilder je Sekunde pro Minute.
// Das letzte Ergebnis (R.alt) bleibt beim Aus- und Einschalten erhalten, bis die neue Aufzeichnung mindestens eine Minute hat. Der Knopf zeigt, wie lange sie schon läuft.
// Bremst selbst nichts: je Bild nur ein paar Vergleiche, geschrieben wird höchstens alle 20 Sekunden.
if(!window.TL_TESTORDNER)throw new Error('ruckler.js gehört nur in den Testordner');
const RUCKLER=(()=>{
const KEY='treeline-ruckler',R={an:false,lang:[],min:[],ms:0,alt:null};
try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v){R.an=!!v.an;R.lang=v.lang||[];R.min=v.min||[];R.ms=+v.ms||R.min.length*6e4;R.alt=v.alt||null}}catch(e){}
const sichern=()=>{try{localStorage.setItem(KEY,JSON.stringify({an:R.an,lang:R.lang,min:R.min,ms:Math.round(R.ms),alt:R.alt||undefined}))}catch(e){}};
// ---------- Was lief gerade? Wichtige Funktionen melden sich ----------
const lief=new Set(),merk=(n)=>{if(R.an)lief.add(n)};
const um=(name,text,bei)=>{const f=window[name];if(typeof f!=='function')return;window[name]=function(){if(!bei||bei.apply(this,arguments))merk(text);return f.apply(this,arguments)}};
um('saveNow','Speichern');um('saveCollect','Speichern');um('spawnGroup','Wild erscheint');um('makeGLBAnimal','Wild wird gebaut');um('fire','Schuss');um('mapRender','Karte');um('resolveShot','Treffer rechnen');um('openSettings','Einstellungen');um('buildWorld','Welt bauen');
function zustand(){const L=[...lief];try{
  if(typeof aiming==='function'&&aiming())L.push('Zielfernrohr');else if(typeof optKind!=='undefined'&&optKind&&optP>.05)L.push('Fernglas');
  if(typeof THERM!=='undefined'&&typeof thermalNow==='function'&&thermalNow())L.push('Wärmebild');
  if(typeof FZ!=='undefined'&&FZ.driving)L.push('Fahren');
  if(typeof REVIER!=='undefined'&&REVIER.WELTB&&REVIER.WELTB.arbeitet&&REVIER.WELTB.arbeitet())L.push('Landschaft laden');
  if(typeof document!=='undefined'){const m=document.getElementById('mapOv');if(m&&m.style.display==='flex')L.push('Karte offen')}}catch(e){}
  return L.join(', ')||'normales Spielen'}
function ort(){try{if(typeof LODGE!=='undefined'&&LODGE.in)return 'in der Jagdhütte/Lodge';const x=Math.round(cam.position.x),z=Math.round(cam.position.z);let n='';
  if(typeof REVIER!=='undefined'&&REVIER.flaeche){const f=REVIER.flaeche(x,z);n=f&&f.name||''}else if(typeof ISLE!=='undefined'&&ISLE.kanz){let b=1e9;for(const k of ISLE.kanz){const d=Math.hypot(k.x-x,k.z-z);if(d<b){b=d;n='bei '+k.name}}}
  return (n?n+' ':'')+'('+x+' / '+z+')'}catch(e){return '?'}}
const stufe=()=>{const w=GAUTO.wahl();return w==='auto'?'Auto '+GAUTO.stufe+(GAUTO.kappe?' (30)':''):w};
const uhr=()=>new Date().toTimeString().slice(0,8);
let letzt=0,sek=0,n=0,lang=0,seit=0,nr=-1;
(function takt(t){requestAnimationFrame(takt);if(GAUTO.nr===nr)return;nr=GAUTO.nr;   // nur wirklich gezeichnete Spielbilder
  const dt=letzt?t-letzt:0;letzt=t||0;
  if(!R.an||typeof started==='undefined'||!started||document.hidden||!dt||dt>5000){lief.clear();return}
  sek+=dt;n++;R.ms+=dt;if(R.alt&&R.ms>=6e4)R.alt=null;   // die neue Aufzeichnung hat eine Minute: ab jetzt zählt sie
  if(dt>50){lang++;R.lang.push([uhr(),Math.round(dt),ort(),stufe(),zustand()]);if(R.lang.length>150)R.lang.shift()}
  lief.clear();
  if(sek>=6e4){R.min.push([uhr(),Math.round(n*10000/sek)/10,lang,stufe()]);if(R.min.length>90)R.min.shift();sek=0;n=0;lang=0}
  if(t-seit>2e4&&dt<40){seit=t;sichern()}})(0);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&R.an)sichern();letzt=0});
R.text=()=>{const A=R.alt||R,min=A.min.slice();if(A===R&&n&&sek>5000)min.push([uhr(),Math.round(n*10000/sek)/10,lang,stufe()]);
  return 'Treeline – Ruckler-Aufzeichnung\n'+(A!==R?'(letztes Ergebnis – die neue Aufzeichnung hat noch keine Minute)\n':'')+'Fenster '+innerWidth+'×'+innerHeight+', Grafik: '+GAUTO.wahl()+(typeof JL!=='undefined'?', '+JL.name():'')+', Wild: '+animals.length+
  '\n\nBilder je Sekunde pro Minute (Uhrzeit: Bilder/s, Bilder über 50 ms, Stufe):\n'+(min.map(m=>m[0]+': '+m[1]+', '+m[2]+', '+m[3]).join('\n')||'noch nichts')+
  '\n\nBilder über 50 ms ('+A.lang.length+', Uhrzeit · Dauer · Ort · Stufe · was lief):\n'+(A.lang.map(l=>l[0]+' · '+l[1]+' ms · '+l[2]+' · '+l[3]+' · '+l[4]).join('\n')||'keine')};
// Angefangene Minute festhalten, damit beim Ausschalten nichts fehlt
const halten=()=>{if(n&&sek>5000)R.min.push([uhr(),Math.round(n*10000/sek)/10,lang,stufe()]);sek=n=lang=0};
R.start=()=>{if(R.an)return;if(R.ms>=6e4||!R.alt&&(R.min.length||R.lang.length))R.alt={lang:R.lang,min:R.min};R.an=true;R.lang=[];R.min=[];R.ms=0;sek=n=lang=0;sichern()};R.stopp=()=>{if(!R.an)return;halten();R.an=false;sichern()};
R.knopf=()=>{const m=Math.floor(R.ms/6e4);return 'Ruckler aufzeichnen: '+(R.an?'an, läuft seit '+(m<1?'unter 1 min':m+' min'):'aus')};
R.kopieren=async()=>{const t=R.text();try{await navigator.clipboard.writeText(t);return true}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(x){}a.remove();return ok}};
{const m=document.getElementById('tlmTest'),v=m&&m.querySelector('[data-t=monat]');if(v){const kn=(id,t,f)=>{const b=document.createElement('button');b.type='button';b.id=id;b.textContent=t;b.addEventListener('click',e=>{e.stopPropagation();f(b)});m.insertBefore(b,v);return b};
  const an=kn('rkAn',R.knopf(),b=>{R.an?R.stopp():R.start();b.textContent=R.knopf()});setInterval(()=>{const t=R.knopf();if(an.offsetParent&&an.textContent!==t)an.textContent=t},1000);
  kn('rkKop','Ergebnis kopieren',async b=>{const ok=await R.kopieren();b.textContent=ok?'Kopiert':'Kopieren ging nicht';setTimeout(()=>{b.textContent='Ergebnis kopieren'},2000)})}}
return R})();
