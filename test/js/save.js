'use strict';
// ===================== Spielstand: ein Speicherobjekt, lokal + Server =====================
// Ein Spielstand = ein Objekt mit Versionsnummer (SAVE_V). Ältere Fassungen werden über SAVE_MIGR schrittweise hochgezogen.
//   v1 = die alten Einzel-Schlüssel im Browser (bis 04.12.2026: ansitz-shop1, ansitz-cfg5, treeline-wp, treeline-zero, treeline-quad)
//   v2 = dieses Objekt (Geld, Punkte, Ausrüstung, Modus, Wegpunkte, Strecke, Schüsse, Uhrzeit, Tag, Einstellungen, Nullung)
//   v3 = + uhrzeitMin (Tageslauf)
//   v4 = nur im Testordner (+ wildkammer) bzw. Test-Kanal test-modi (+ spielmodus, story, modusAblage)
//   v5 = Release 12/2026: wildkammer + spielmodus ('frei'|'story') + story (XP, Forschung, story.tut = Jagdschein) + modusAblage
//   v6 = Release Kirrung 08.12.2026: + kirrung (Futter-Ware, Tragen, Quad-Ladung, Schale, Salz); wildkammer.items[].aufg; Einstellungen autoSch/lay/gfx/vol (fehlen sie, gilt der Standard)
//   v8 = Bauen 12.12.2026: + bauen (Pläne, Holz auf der Palette, Holz auf Fahrzeugen, Holzstapel, Baustellen, fertige Objekte); kirrung.stellen (Inhalt gebauter Futterschalen/Salzlecken)
//   v9 = Liste 3, 12.12.2026: Einstellungen knAus (ausgeblendete Knöpfe im Start-Layout), knHatte (Knöpfe, nach denen beim Kauf schon gefragt wurde), knTipp – fehlen sie, bleibt alles sichtbar wie bisher
//   v10 = Jahreszeiten 12/2026: + monat (1–12), jahr (ab 1), wild (fester Wildbestand, wildbestand.js) – alte Stände starten im September, Jahr 1, mit neuem Startbestand
//   v11 = Sterne & Marken 12/2026: + marken (Marken im Fernglas: {n: nächste Nummer, l: [[id, seed, nr, name, kk, t, m0, s0, erlegt, g], …]}, marken.js) – alte Stände starten ohne Marken
//   v12 = Benannte Stücke 12/2026 (Testordner): + benannt ([[id, code, geburt, staerke, mutter, seed, jungtiere, letzterWurf, nr, name], …]: lebende benannte Stücke mit ganzer Bestandszeile, marken.js) – alte Stände starten ohne benannte Stücke
//   v13 = Revier Haasenbrück und Wind 12/2026: + wind (Wind je Modus, wind.js), modusAblage.revier (Revier-Stand, modusstand.js), praeparate, sitznamen
//   v14 = Handy, Kleidung, Wildkameras 12/2026: + wetter (Wind/Wetter-Plan für diesen und nächsten Monat, wetter.js), kleidung (kleidung.js), wkam (aufgehängte Wildkameras: nur Ort, Richtung, Name; wildkamera.js), bestell (Bestellungen und Paletten, bestellung.js), handy (Meldungen, Anrufe, Foto-Aufgaben)
//   v7 = Fahrzeuge 09.12.2026: Carry + Truck (ausruestung.vehicles 'carry'/'truck'); Ladung gehört einem Fahrzeug: wildkammer.items[].fz und kirrung.ql[].fz ('quad'|'carry'|'truck', alte Ladung = 'quad')
// Gespeichert wird immer lokal ('treeline-save:<CODE>') und, wenn angemeldet, auf dem Server. Neuester Stand (t) gewinnt.
// Die alten Einzel-Schlüssel bleiben bestehen, weil Spiel und Waffenladen (shop.html) sie weiter lesen und schreiben.

const SAVE_V=14;
// Server: Supabase. Nur der Publishable key gehört hierher – niemals der Secret key.
// Zum Testen: ?server=http://localhost:8787 (lokaler Ersatz-Server, nur localhost) oder ?server=aus (ohne Server).
const TL_SERVER=(()=>{const d={url:'https://otevvtoyhiijadpjmzbh.supabase.co',key:'sb_publishable_KDwdheN19oVQJZgmi7DruA_5FZvm8uE'};
  if(window.TL_TESTORDNER)return {url:'',key:''};   // Testordner: nie auf den echten Server
  try{const q=new URLSearchParams(location.search).get('server');if(q==='aus')return {url:'',key:''};if(q&&/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/.test(q))return {url:q.replace(/\/$/,''),key:d.key}}catch(e){}return d})();
const SAVE_LEGACY=['ansitz-shop1','ansitz-cfg5','treeline-wp','treeline-zero','treeline-quad','ansitz-tut1'];
const SAVE={code:null,token:null,konto:false,remember:false,guest:false,gateDone:false,base:null,cur:null,lastBody:'',pending:false,uploading:false,
  lastUp:0,lastLocal:0,status:'',shots:0,tag:1,ptsAlt:0,streckeAlt:[],locKey:'',after:null,olderWarned:false,offlineWarned:false};
const ZERO_DEF={};try{for(const k in WEAPONS)ZERO_DEF[k]=WEAPONS[k].zero}catch(e){}

// ---------- Speicher im Browser (robust, falls gesperrt) ----------
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}},
  del(k){try{localStorage.removeItem(k)}catch(e){}},json(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}};
const ss={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}},del(k){try{sessionStorage.removeItem(k)}catch(e){}}};

// ---------- Server-Aufrufe (nur Funktionen, keine Tabellen) ----------
async function svCall(fn,args,bearer){
  if(!TL_SERVER.url)throw new Error('kein Server');
  const ctl=typeof AbortController!=='undefined'?new AbortController():null;const to=setTimeout(()=>{try{ctl&&ctl.abort()}catch(e){}},9000);
  try{
    const r=await fetch(TL_SERVER.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:Object.assign({'apikey':TL_SERVER.key,'Content-Type':'application/json'},bearer?{'Authorization':'Bearer '+bearer}:{}),
      body:JSON.stringify(args),signal:ctl?ctl.signal:undefined,keepalive:(fn==='treeline_speichern'||fn==='treeline_konto_speichern')&&JSON.stringify(args).length<60000});
    if(!r.ok){const t=await r.text().catch(()=>'');const e=new Error('Server '+r.status+' '+t.slice(0,120));e.http=r.status;throw e}
    return await r.json();
  }finally{clearTimeout(to)}
}
const svOffline=e=>!e||!e.http;   // Netzfehler (kein Internet, Server nicht erreichbar)

// ---------- Code-Regel ----------
const CODE_RE=/^[A-ZÄÖÜ]{2}(0[1-9]|[12][0-9]|3[01])[A-ZÄÖÜ]([2-9]|[1-9][0-9])?$/;
const codeClean=c=>String(c||'').toUpperCase().replace(/\s+/g,'');
function codeProblem(c){
  c=codeClean(c);if(!c)return 'Bitte den Code eingeben';
  if(c.length<5)return 'Der Code hat 5 Zeichen: 2 Buchstaben, 2 Ziffern, 1 Buchstabe';
  if(!/^[A-ZÄÖÜ]{2}/.test(c))return 'Am Anfang stehen 2 Buchstaben (Vorname der Mutter)';
  if(!/^..\d\d/.test(c))return 'Dann kommen 2 Ziffern (Tag des Geburtstags, z. B. 07)';
  const d=+c.slice(2,4);if(d<1||d>31)return 'Den Tag gibt es nicht – 01 bis 31';
  if(!/^....[A-ZÄÖÜ]/.test(c))return 'Am Ende steht 1 Buchstabe (letzter Buchstabe deines Vornamens)';
  if(!CODE_RE.test(c))return c.length>5?'Hinten darf nur eine Zahl stehen, z. B. '+c.slice(0,5)+'2':'Code passt nicht zur Regel';
  return '';
}

// ---------- Spielstand bauen (aus dem laufenden Spiel) ----------
function saveRepEntry(r){return {name:r.name,alter:r.age,kg:r.kg,wie:r.how,dist:r.dist||null,punkte:r.p||0,usd:r.usd==null?null:r.usd,fehl:r.bad?1:0,trophae:r.trophy||null,tag:SAVE.tag}}
function saveCollect(){
  if(typeof SH==='undefined'||!SH)shopLoad();
  const aus={};for(const k in SH)if(k!=='money')aus[k]=JSON.parse(JSON.stringify(SH[k]));
  const heute=(typeof report!=='undefined'?report:[]).filter(r=>!r.pend).map(saveRepEntry);
  const s={v:Math.max(SAVE_V,(SAVE.base&&SAVE.base.v)||0),
    geld:SH.money,
    punkte:typeof score!=='undefined'?score:0,
    punkteGesamt:SAVE.ptsAlt+(typeof score!=='undefined'?score:0),
    ausruestung:aus,
    modus:cfg.map,
    wegpunkte:{n:typeof wpN!=='undefined'?wpN:1,list:typeof WP!=='undefined'?WP.map(w=>({id:w.id,n:w.n,x:w.x,z:w.z})):[]},
    strecke:SAVE.streckeAlt.concat(heute).slice(-300),
    schuesse:{gesamt:SAVE.shots,liste:(typeof reviews!=='undefined'?reviews:[]).map(r=>({name:r.name,zone:r.zone||null,dist:r.dist,waffe:r.weapon,munition:r.ammo,zeit:r.time,ergebnis:r.result||''})).slice(-20)},
    uhrzeit:typeof dayT!=='undefined'?+dayT.toFixed(5):0,
    uhrzeitMin:typeof TD!=='undefined'?Math.round(TD.min*10)/10:1170,
    tag:SAVE.tag,
    einstellungen:Object.assign({},cfg),
    nullung:Object.assign({},typeof ZERO_BY!=='undefined'?ZERO_BY:{}),
    quad:ls.json('treeline-quad'),
    tutorial:ls.get(typeof TUT_KEY!=='undefined'?TUT_KEY:'ansitz-tut1')?1:0};
  // Felder, die eine neuere Spielfassung angelegt hat, bleiben erhalten
  return Object.assign({},SAVE.base||{},s);
}

// ---------- Migration ----------
// v1 → v2: alte Einzel-Schlüssel in das neue Objekt übertragen
const SAVE_MIGR={
  1:o=>{const k=o.keys||{},p=x=>{try{return typeof x==='string'?JSON.parse(x):x}catch(e){return null}};
    const sh=p(k['ansitz-shop1'])||shopFresh(),aus={};for(const kk in sh)if(kk!=='money')aus[kk]=sh[kk];
    const wp=p(k['treeline-wp']);
    return {v:2,t:o.t||0,geld:isFinite(sh.money)?sh.money:3000,punkte:0,punkteGesamt:0,ausruestung:aus,modus:'insel',
      wegpunkte:wp&&Array.isArray(wp.list)?{n:wp.n||wp.list.length+1,list:wp.list}:{n:1,list:[]},
      strecke:[],schuesse:{gesamt:0,liste:[]},uhrzeit:0,tag:1,einstellungen:p(k['ansitz-cfg5'])||null,
      nullung:p(k['treeline-zero'])||{},quad:p(k['treeline-quad']),tutorial:k['ansitz-tut1']?1:0}},
  // v3 (05.12.): Uhrzeit rund um die Uhr in Minuten seit Mitternacht (Tageslauf)
  2:o=>Object.assign({},o,{v:3,uhrzeitMin:Math.round((1170+Math.min(+o.uhrzeit||0,4.5)*120)%1440)}),
  // v4 hatte zwei Fassungen: Testordner (06.12.: Wildkammer, Quad-Ladung, getragenes Stück – wildkammer.js)
  //   und Test-Kanal test-modi (06.12.: spielmodus, story, modusAblage – modi.js). Beide werden hier zu einer.
  3:o=>Object.assign({},o,{v:4,wildkammer:o.wildkammer||null,spielmodus:'frei',story:null,modusAblage:{}}),
  // v5 (Release 12/2026): alles zusammen. Wer schon spielt, ist in der Freien Jagd (wie bisher).
  //   Story-Stände aus test-modi ohne story.tut haben den Jagdschein schon hinter sich.
  4:o=>{const n=Object.assign({},o,{v:5});
    if(!('wildkammer' in n))n.wildkammer=null;
    if(n.spielmodus!=='story'&&n.spielmodus!=='frei')n.spielmodus='frei';
    if(!n.modusAblage||typeof n.modusAblage!=='object')n.modusAblage={};
    const f=x=>x&&typeof x==='object'?Object.assign({},x,{tut:x.tut||{i:0,fertig:1}}):x;n.story=f(n.story||null);
    if(n.modusAblage.story&&n.modusAblage.story.story)n.modusAblage=Object.assign({},n.modusAblage,{story:Object.assign({},n.modusAblage.story,{story:f(n.modusAblage.story.story)})});
    return n},
  // v6 (Release Kirrung 08.12.2026): Kirrung neu (leer = nichts gekauft). Wildkammer, Einstellungen und alles andere bleiben, wie sie sind.
  5:o=>{const n=Object.assign({},o,{v:6});if(!n.kirrung||typeof n.kirrung!=='object'||Array.isArray(n.kirrung))n.kirrung=null;return n},
  // v7 (Fahrzeuge 09.12.2026): jede Ladung bekommt ihr Fahrzeug (fz). Bis jetzt gab es nur das Quad → alte Ladung liegt auf dem Quad. Gilt auch für die abgelegten Stände des anderen Spielmodus.
  6:o=>{const n=Object.assign({},o,{v:7});n.modusAblage=n.modusAblage&&typeof n.modusAblage==='object'&&!Array.isArray(n.modusAblage)?Object.assign({},n.modusAblage):n.modusAblage;
    const fz=s=>{if(!s||typeof s!=='object')return s;const r=Object.assign({},s);
      if(r.wildkammer&&typeof r.wildkammer==='object'&&Array.isArray(r.wildkammer.items))r.wildkammer=Object.assign({},r.wildkammer,{items:r.wildkammer.items.map(it=>it&&typeof it==='object'&&it.ort==='quad'&&!it.fz?Object.assign({},it,{fz:'quad'}):it)});
      if(r.kirrung&&typeof r.kirrung==='object'&&Array.isArray(r.kirrung.ql))r.kirrung=Object.assign({},r.kirrung,{ql:r.kirrung.ql.map(it=>it&&typeof it==='object'&&!it.fz?Object.assign({},it,{fz:'quad'}):it)});return r};
    const m=fz(n);if(m.modusAblage&&typeof m.modusAblage==='object')for(const k of Object.keys(m.modusAblage))m.modusAblage[k]=fz(m.modusAblage[k]);return m},
  // v8 (Bauen 12.12.2026): neues Feld bauen (leer = nichts gekauft, nichts gebaut). Alles andere bleibt, wie es ist.
  7:o=>{const n=Object.assign({},o,{v:8});if(!n.bauen||typeof n.bauen!=='object'||Array.isArray(n.bauen))n.bauen=null;return n},
  // v9 (Liste 3, 12.12.2026): nur neue Einstellungen (knAus/knHatte/knTipp). Alte Stände bekommen sie nicht: bei ihnen bleiben alle Knöpfe wie bisher sichtbar.
  8:o=>Object.assign({},o,{v:9}),
  // v10 (Jahreszeiten 12/2026): Monat und Jahr, fester Wildbestand. Alte Stände (auch der abgelegte Stand des anderen Spielmodus) beginnen im September, Jahr 1;
  //   wild = null → beim Laden wird ein neuer Startbestand angelegt. Strecke, Trophäen und alles andere bleiben.
  9:o=>{const n=Object.assign({},o,{v:10,monat:9,jahr:1,wild:null});
    if(n.modusAblage&&typeof n.modusAblage==='object'&&!Array.isArray(n.modusAblage)){n.modusAblage=Object.assign({},n.modusAblage);
      for(const k of Object.keys(n.modusAblage)){const x=n.modusAblage[k];if(x&&typeof x==='object'&&!Array.isArray(x)&&!('monat' in x))n.modusAblage[k]=Object.assign({},x,{monat:9,jahr:1,wild:null})}}
    return n},
  // v11 (Sterne & Marken 12/2026): neues Feld marken (null = keine Marken). Alles andere bleibt, wie es ist (auch der abgelegte Stand des anderen Spielmodus).
  10:o=>{const n=Object.assign({},o,{v:11});if(!('marken' in n))n.marken=null;
    if(n.modusAblage&&typeof n.modusAblage==='object'&&!Array.isArray(n.modusAblage)){n.modusAblage=Object.assign({},n.modusAblage);
      for(const k of Object.keys(n.modusAblage)){const x=n.modusAblage[k];if(x&&typeof x==='object'&&!Array.isArray(x)&&!('marken' in x))n.modusAblage[k]=Object.assign({},x,{marken:null})}}
    return n},
  // v12 (Benannte Stücke 12/2026): neues Feld benannt (null = keine). Alles andere bleibt, wie es ist (auch der abgelegte Stand des anderen Spielmodus).
  11:o=>{const n=Object.assign({},o,{v:12});if(!('benannt' in n))n.benannt=null;
    if(n.modusAblage&&typeof n.modusAblage==='object'&&!Array.isArray(n.modusAblage)){n.modusAblage=Object.assign({},n.modusAblage);
      for(const k of Object.keys(n.modusAblage)){const x=n.modusAblage[k];if(x&&typeof x==='object'&&!Array.isArray(x)&&!('benannt' in x))n.modusAblage[k]=Object.assign({},x,{benannt:null})}}
    return n},
  // v13 (Revier und Wind 12/2026): neues Feld wind (null = neuer Wind beim Start). Nur dazu, nichts wird verändert; mehrfaches Ausführen ist harmlos.
  12:o=>{const n=Object.assign({},o,{v:13});if(!('wind' in n))n.wind=null;
    if(n.modusAblage&&typeof n.modusAblage==='object'&&!Array.isArray(n.modusAblage)){n.modusAblage=Object.assign({},n.modusAblage);
      for(const k of Object.keys(n.modusAblage)){const x=n.modusAblage[k];if(x&&typeof x==='object'&&!Array.isArray(x)&&!('wind' in x))n.modusAblage[k]=Object.assign({},x,{wind:null})}}
    return n},
  // v14 (Handy, Kleidung, Wildkameras 12/2026): neue Felder, alle leer (= Standard). Nur dazu, nichts wird verändert.
  13:o=>{const n=Object.assign({},o,{v:14}),dazu=x=>{const r=Object.assign({},x);for(const f of SAVE_F14)if(!(f in r))r[f]=null;return r},m=dazu(n);
    if(m.modusAblage&&typeof m.modusAblage==='object'&&!Array.isArray(m.modusAblage)){m.modusAblage=Object.assign({},m.modusAblage);
      for(const k of Object.keys(m.modusAblage)){const x=m.modusAblage[k];if(x&&typeof x==='object'&&!Array.isArray(x))m.modusAblage[k]=dazu(x)}}
    return m}
};
const SAVE_F14=['wetter','kleidung','wkam','bestell','handy'];
// v14-Felder prüfen: nur Kaputtes wegwerfen, Zahlen und Texte begrenzen
function save14(s){
  const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),zahl=x=>typeof x==='number'&&isFinite(x),txt=(x,n)=>typeof x==='string'?x.slice(0,n):'';
  const w=s.wetter;s.wetter=obj(w)&&zahl(w.m)&&Array.isArray(w.p)&&w.p.length===2&&w.p.every(p=>obj(p)&&['h','v','t','n','nebel','schnee'].every(k=>zahl(p[k])))?w:null;
  s.kleidung=obj(s.kleidung)?s.kleidung:null;
  s.wkam=Array.isArray(s.wkam)?s.wkam.filter(k=>obj(k)&&zahl(k.id)&&['x','z','r'].every(f=>zahl(k[f]))).slice(0,6).map(k=>Object.assign({},k,{name:txt(k.name,24)})):null;
  const b=s.bestell;s.bestell=obj(b)&&Array.isArray(b.l)?Object.assign({},b,{n:zahl(b.n)?b.n:1,l:b.l.filter(e=>obj(e)&&zahl(e.id)&&zahl(e.due)&&zahl(e.x)&&zahl(e.z)&&obj(e.w)).slice(-20)}):null;
  s.handy=obj(s.handy)?s.handy:null}
// Wind (v13): nur ein vollständiger Zahlen-Satz bleibt, sonst null (wind.js würfelt dann neu)
function saveWind(w){return w&&typeof w==='object'&&['t','h','c','z','r','v','vz'].every(k=>typeof w[k]==='number'&&isFinite(w[k]))?w:null}
function saveFromLegacy(){const keys={};for(const k of SAVE_LEGACY){const v=ls.get(k);if(v!=null)keys[k]=v}return {v:1,t:0,keys}}
function saveHasLegacy(){const sh=ls.json('ansitz-shop1');return !!(sh&&(sh.money!==3000||(sh.weapons||[]).length>1||(sh.glasses||[]).length>1))||!!(ls.json('treeline-wp')||{list:[]}).list.length}
function saveMigrate(o){
  // Text statt Objekt (z. B. doppelt verpackt)? Erst lesen.
  if(typeof o==='string'){try{o=JSON.parse(o)}catch(e){}}
  if(o==null)o={v:1,keys:{}};
  // Unlesbarer Stand: nie wegwerfen, sondern sichern und mit einem frischen Stand weiter (die Sicherung reist im Spielstand mit)
  if(typeof o!=='object'||Array.isArray(o))return saveKaputt(o,'kein Spielstand-Objekt');
  const roh=o;
  if('unlesbar' in o&&Object.keys(o).length<=3)return saveKaputt(o.unlesbar,'Server-Stand unlesbar');
  try{
    o.v=Math.floor(+o.v)||0;
    // ohne Versionsnummer: an den Feldern erkennen, aus welcher Fassung der Stand kommt
    if(!o.v)o.v=o.keys?1:('bauen' in o)?7:('kirrung' in o)?5:('spielmodus' in o||'wildkammer' in o)?4:('uhrzeitMin' in o)?3:('geld' in o||'ausruestung' in o)?2:1;
    let guard=0;while(o.v<SAVE_V&&SAVE_MIGR[o.v]&&guard++<20)o=SAVE_MIGR[o.v](o);
    return saveNormalize(o);
  }catch(e){console.warn('Spielstand-Migration:',e&&e.message);return saveKaputt(roh,'Migration: '+(e&&e.message||e))}
}
// Sicherung eines unlesbaren Stands: im Browser (eigener Schlüssel) und im neuen Spielstand (Feld sicherung, geht mit auf den Server)
function saveKaputt(roh,grund){
  let txt='';try{txt=typeof roh==='string'?roh:JSON.stringify(roh)}catch(e){txt=String(roh)}
  const e={t:Date.now(),grund:String(grund).slice(0,200),roh:txt};
  try{SAVE.gesichert=SAVE.gesichert||{};if(!SAVE.gesichert[txt]){SAVE.gesichert[txt]=1;ls.set('treeline-sicherung:'+(SAVE.code||'gast')+':'+e.t,JSON.stringify(e))}}catch(x){}
  const s=saveMigrate({v:1,keys:{}});s.sicherung=[e];
  // Zeitstempel des alten Stands übernehmen, damit die Reihenfolge (neuester gewinnt) stimmt
  try{if(roh&&typeof roh==='object'&&isFinite(roh.t))s.t=+roh.t}catch(x){}
  return s;
}
// Marken (v11): kaputte Einträge weglassen, Namen auf 24 Zeichen, Zahlen begrenzen; nichts anderes wird verändert
// Eintrag: [id, seed, nr, name, kk, t, m0, s0, erlegt, g] – kk = Wildart-Schlüssel beim Markieren, t = Monat (JL.abs), m0 = Alter in Monaten, s0 = Sterne (0 = keine), erlegt = 0 oder Monat des eigenen Schusses,
//   g = null oder zuletzt gesehen [t, spieltag, ort, alter in Monaten, sterne, kk]
function saveMarken(m){
  if(!m||typeof m!=='object'||Array.isArray(m)||!Array.isArray(m.l))return null;
  const z=(x,d)=>typeof x==='number'&&isFinite(x)?Math.floor(x):d,txt=(x,n)=>typeof x==='string'?x.slice(0,n):'',seen=new Set(),l=[];
  for(const e of m.l){if(!Array.isArray(e)||e.length<9)continue;const id=z(e[0],-1),seed=z(e[1],0),nr=z(e[2],0);if(id<0||seed<1||nr<1||seen.has(id+':'+seed))continue;seen.add(id+':'+seed);
    const g=Array.isArray(e[9])&&e[9].length>=5?[z(e[9][0],0),Math.max(0,z(e[9][1],0)),txt(e[9][2],60),Math.max(0,z(e[9][3],0)),Math.min(5,Math.max(0,z(e[9][4],0))),txt(e[9][5],20)]:null;
    l.push([id,seed,nr,txt(e[3],24),txt(e[4],20),z(e[5],0),Math.max(0,z(e[6],0)),Math.min(5,Math.max(0,z(e[7],0))),Math.max(0,z(e[8],0)),g])}
  return {n:Math.max(1,z(m.n,1),1+l.reduce((q,e)=>Math.max(q,e[2]),0)),l}}
// Benannte Stücke (v12): Zeile = 8 Zahlen der Bestandszeile (wild.l) + Nummer der Marke + Name; kaputte Zeilen weglassen, keine doppelten ids
function saveBenannt(b){
  if(!Array.isArray(b))return null;
  const z=(x,d)=>typeof x==='number'&&isFinite(x)?Math.floor(x):d,seen=new Set(),out=[];
  for(const r of b){if(!Array.isArray(r)||r.length<10)continue;const id=z(r[0],-1),c=z(r[1],-1),seed=z(r[5],0),nr=z(r[8],0);if(id<1||c<0||c>9||seed<1||nr<1||seen.has(nr))continue;seen.add(nr);
    out.push([id,c,z(r[2],0),Math.min(99,Math.max(1,z(r[3],50))),Math.max(0,z(r[4],0)),seed,Math.max(0,z(r[6],0)),z(r[7],-999),nr,typeof r[9]==='string'?r[9].slice(0,24):''])}
  return out.length?out:null}
// fehlende oder kaputte Felder auffüllen (z. B. Spielstand einer älteren Fassung)
function saveNormalize(s){
  const num=(x,d)=>typeof x==='number'&&isFinite(x)?x:d;
  s.geld=num(s.geld,3000);s.punkte=num(s.punkte,0);s.punkteGesamt=num(s.punkteGesamt,s.punkte);
  if(!s.ausruestung||typeof s.ausruestung!=='object'){const f=shopFresh();delete f.money;s.ausruestung=f}
  s.modus=s.modus==='stand'?'stand':'insel';
  if(!s.wegpunkte||!Array.isArray(s.wegpunkte.list))s.wegpunkte={n:1,list:[]};
  s.wegpunkte.list=s.wegpunkte.list.filter(w=>w&&isFinite(w.x)&&isFinite(w.z));
  if(!Array.isArray(s.strecke))s.strecke=[];s.strecke=s.strecke.filter(r=>r&&typeof r==='object');
  if(!s.schuesse||typeof s.schuesse!=='object')s.schuesse={gesamt:0,liste:[]};s.schuesse.gesamt=num(s.schuesse.gesamt,0);if(!Array.isArray(s.schuesse.liste))s.schuesse.liste=[];
  s.uhrzeit=Math.max(-2,num(s.uhrzeit,0));if(s.uhrzeitMin!=null){let m=num(s.uhrzeitMin,1170);if(m<0||m>=1440)m=Math.round((((m%1440)+1440)%1440)*10)/10;s.uhrzeitMin=m}s.tag=Math.max(1,Math.floor(num(s.tag,1)));
  if(!s.nullung||typeof s.nullung!=='object')s.nullung={};
  s.spielmodus=s.spielmodus==='story'?'story':'frei';
  if(!s.story||typeof s.story!=='object')s.story=null;else{s.story.xp=Math.max(0,num(s.story.xp,0));s.story.fpExtra=num(s.story.fpExtra,0);if(!Array.isArray(s.story.erforscht))s.story.erforscht=[];s.story.zeit=num(s.story.zeit,0);const T=s.story.tut;s.story.tut=T&&typeof T==='object'?{i:Math.max(0,num(T.i,0)|0),fertig:T.fertig?1:0,xa:num(T.xa,0)|0,uhr:T.uhr?1:0,geborgen:T.geborgen?1:0,dist:num(T.dist,0),kitz:T.kitz&&isFinite(T.kitz.x)?{x:+T.kitz.x,z:+T.kitz.z}:null,anschuss:T.anschuss&&isFinite(T.anschuss.x)?{x:+T.anschuss.x,z:+T.anschuss.z}:null}:{i:0,fertig:0}}
  if(!s.modusAblage||typeof s.modusAblage!=='object'||Array.isArray(s.modusAblage))s.modusAblage={};
  if(!s.ausruestung.vehicles||!Array.isArray(s.ausruestung.vehicles))s.ausruestung.vehicles=[];   // fehlte in alten Ständen
  if(!('wildkammer' in s))s.wildkammer=null;
  if(!s.kirrung||typeof s.kirrung!=='object'||Array.isArray(s.kirrung))s.kirrung=null;
  if(!s.bauen||typeof s.bauen!=='object'||Array.isArray(s.bauen))s.bauen=null;
  if(s.kirrung&&s.kirrung.stellen!=null&&!Array.isArray(s.kirrung.stellen))s.kirrung.stellen=[];
  // Ladung ohne Fahrzeug (fz) liegt auf dem Quad
  if(s.kirrung&&Array.isArray(s.kirrung.ql))for(const it of s.kirrung.ql)if(it&&typeof it==='object'&&!it.fz)it.fz='quad';
  if(s.wildkammer&&typeof s.wildkammer==='object'&&Array.isArray(s.wildkammer.items))for(const it of s.wildkammer.items)if(it&&typeof it==='object'&&it.ort==='quad'&&!it.fz)it.fz='quad';
  if(s.einstellungen!=null&&(typeof s.einstellungen!=='object'||Array.isArray(s.einstellungen)))s.einstellungen=null;
  if(s.einstellungen){const e=s.einstellungen,liste=x=>Array.isArray(x)?x.filter(v=>typeof v==='string').slice(0,40):undefined;
    for(const k of ['knAus','knHatte'])if(k in e){const l=liste(e[k]);if(l)e[k]=l;else delete e[k]}if('knTipp' in e)e.knTipp=e.knTipp?1:0}
  s.monat=Math.min(12,Math.max(1,Math.floor(num(s.monat,9))));s.jahr=Math.max(1,Math.floor(num(s.jahr,1)));
  if(!s.wild||typeof s.wild!=='object'||Array.isArray(s.wild)||!Array.isArray(s.wild.l))s.wild=null;
  s.marken=saveMarken(s.marken);
  s.benannt=saveBenannt(s.benannt);
  s.wind=saveWind(s.wind);
  save14(s);
  if(s.sicherung!=null&&!Array.isArray(s.sicherung))s.sicherung=[s.sicherung];
  if('praeparate' in s){if(Array.isArray(s.praeparate))s.praeparate=s.praeparate.filter(p=>p&&typeof p==='object'&&p.id&&p.kk);else delete s.praeparate}
  if('sitznamen' in s&&(!s.sitznamen||typeof s.sitznamen!=='object'||Array.isArray(s.sitznamen)))delete s.sitznamen;
  s.t=num(s.t,0);return s;
}

// ---------- Spielstand ins Spiel übernehmen ----------
// Teil 1 (vor dem Start): Ausrüstung, Geld, Einstellungen, Nullung, Wegpunkte, Quad
function saveApply(s){
  s=saveMigrate(s);SAVE.base=s;
  // Geld + Ausrüstung → gemeinsamer Spielstand mit dem Waffenladen
  const sh=Object.assign({},s.ausruestung,{money:s.geld});ls.set(SHOP_KEY,JSON.stringify(sh));SH=null;shopLoad();shopSave();
  // Einstellungen (nur bekannte Werte übernehmen, wie world.js)
  const e=s.einstellungen;
  if(e&&WEAPONS[e.weapon]&&SENS[e.sens]){const c=Object.assign({},cfg,e);c.map='insel';if(!GLASSES[c.glass])c.glass='g8';if(!STOCKS[c.stock])c.stock='holz';if(!RETS[c.ret])c.ret=cfg.ret;cfg=c}
  cfg.map='insel';ls.set('ansitz-cfg5',JSON.stringify(cfg));
  // Nullung
  for(const k in ZERO_DEF)WEAPONS[k].zero=ZERO_DEF[k];ls.set('treeline-zero',JSON.stringify(s.nullung||{}));try{zeroLoad()}catch(x){}
  // Wegpunkte
  if(typeof WP!=='undefined'){WP.length=0;for(const w of s.wegpunkte.list)WP.push({id:String(w.id||Date.now()+Math.random()),n:w.n,x:w.x,z:w.z});wpN=s.wegpunkte.n||WP.length+1;wpSave()}
  // Quad-Parkplatz
  if(s.quad&&isFinite(s.quad.x))ls.set('treeline-quad',JSON.stringify(s.quad));else ls.del('treeline-quad');
  if(s.tutorial)ls.set(typeof TUT_KEY!=='undefined'?TUT_KEY:'ansitz-tut1','1');
  // Zähler
  SAVE.shots=s.schuesse.gesamt;SAVE.tag=s.tag;SAVE.ptsAlt=Math.max(0,s.punkteGesamt-s.punkte);
  SAVE.streckeAlt=s.strecke.filter(r=>r.tag!==s.tag);
  try{applyShop();buildRifle();buildReticle();renderAmmo();if(typeof vehSync==='function')vehSync()}catch(x){console.warn('Spielstand anwenden:',x&&x.message)}
  // Fahrzeuge: nach dem Laden eines Spielstands stehen alle nebeneinander vor der Lodge
  if(typeof fzParkAll==='function'){try{fzParkAll()}catch(x){}}
  SAVE.after=s;
}
// Teil 2 (nach dem Start): Punkte, Uhrzeit, heutige Strecke, Modus
function saveApplyAfterStart(){
  const s=SAVE.after;SAVE.after=null;if(!s)return;
  score=s.punkte;
  report.length=0;for(const r of s.strecke)if(r.tag===s.tag)report.push({name:r.name,age:r.alter,kg:r.kg,how:r.wie||'',dist:r.dist,p:r.punkte,usd:r.usd,bad:!!r.fehl,trophy:r.trophae});
  dayT=Math.min(s.uhrzeit,dayMax()-.01);try{applyDay(Math.min(1,dayT));$('clock').textContent=clockText()}catch(x){}
  if(typeof tdLoad==='function')try{tdLoad(s)}catch(x){console.warn(x)}
  renderHud();
  if(s.modus==='stand'&&typeof travel==='function')setTimeout(()=>{try{travel('stand')}catch(x){}},50);
  SAVE.lastBody=saveBody(saveCollect());
}

// ---------- Speichern ----------
const saveBody=s=>{const c=Object.assign({},s);delete c.t;return JSON.stringify(c)};
const saveKey=c=>'treeline-save:'+c;
function saveNow(why,force){
  if(!SAVE.gateDone||(!SAVE.code&&!SAVE.guest))return false;
  let s;try{s=saveCollect()}catch(e){console.warn('Spielstand sammeln:',e&&e.message);return false}
  const body=saveBody(s);
  if(body===SAVE.lastBody&&!force&&!SAVE.pending)return false;
  if(body!==SAVE.lastBody||!SAVE.cur){s.t=Math.max(Date.now(),((SAVE.cur&&SAVE.cur.t)||0)+1);s.mk=s.t;SAVE.cur=s;SAVE.lastBody=body}
  if(!SAVE.code)return true;   // ohne Code: die alten Einzel-Schlüssel reichen
  ls.set(saveKey(SAVE.code),JSON.stringify(SAVE.cur));SAVE.lastLocal=Date.now();
  if(body!==saveBody(SAVE.serverCopy||{}))SAVE.pending=true;
  saveUpload(why);return true;
}
// gleich nach dem Ereignis speichern (Mikroaufgabe statt Zeitgeber – Zeitgeber laufen bei schweren Szenen verzögert)
let saveSoonQ=false;
function saveSoon(why){if(saveSoonQ)return;saveSoonQ=true;Promise.resolve().then(()=>{saveSoonQ=false;saveNow(why)})}
async function saveUpload(why){
  // nach „anderes Gerät war neuer“: dieses Gerät lädt nichts mehr hoch, bis man sich neu anmeldet (sonst würde der ältere Stand den neueren überschreiben)
  if(!SAVE.code||!SAVE.token||SAVE.uploading||!SAVE.pending||!SAVE.cur||SAVE.status==='aelter')return;
  SAVE.uploading=true;const s=SAVE.cur;
  try{
    // Plan B: mit Mail-Konto ins Konto speichern (konto.js), sonst mit Code + Gerät-Schlüssel
    const r=SAVE.konto?await kontoRpc('treeline_konto_speichern',{p_spielstand:s,p_version:s.v,p_geaendert_ms:s.t})
                      :await svCall('treeline_speichern',{p_code:SAVE.code,p_token:SAVE.token,p_spielstand:s,p_version:s.v,p_geaendert_ms:s.t});
    if(r&&r.ok){SAVE.serverCopy=s;SAVE.lastUp=Date.now();if(SAVE.cur===s)SAVE.pending=false;SAVE.status='ok';if(SAVE.offlineWarned){SAVE.offlineWarned=false;try{msg('Wieder online – Spielstand hochgeladen',2.5)}catch(e){}}}
    else if(r&&r.fehler==='aelter'){SAVE.pending=false;SAVE.status='aelter';ls.set('treeline-konflikt:'+SAVE.code,'1');
      if(!SAVE.olderWarned){SAVE.olderWarned=true;try{msg('Auf einem anderen Gerät wurde später gespielt – dieser Stand wird nicht hochgeladen. Zum Holen: Einstellungen → Abmelden und neu anmelden.',6)}catch(e){}}}
    else if(r&&(r.fehler==='sitzung'||r.fehler==='nicht_angemeldet')){SAVE.status='sitzung';SAVE.token=null;try{msg('Bitte neu anmelden (Einstellungen → Spielstand)',4)}catch(e){}}
    else SAVE.status='fehler';
  }catch(e){
    SAVE.status=svOffline(e)?'offline':'fehler';
    if(svOffline(e)&&!SAVE.offlineWarned){SAVE.offlineWarned=true;try{msg('Kein Internet – es wird auf diesem Gerät gespeichert und später hochgeladen',3.5)}catch(x){}}
  }finally{SAVE.uploading=false;saveStatusRender()}
  // während des Hochladens geändert? gleich nachschieben
  if(SAVE.pending&&SAVE.cur!==s&&SAVE.status==='ok')saveUpload('nach');
}

// ---------- Anmelden / Laden ----------
function saveRememberLogin(){const v=JSON.stringify({code:SAVE.code,token:SAVE.token});if(SAVE.remember){ls.set('treeline-login',v);ss.del('treeline-login')}else{ss.set('treeline-login',v);ls.del('treeline-login')}}
function saveStoredLogin(){const a=ls.get('treeline-login');if(a){try{const o=JSON.parse(a);if(o&&o.code)return Object.assign(o,{remember:true})}catch(e){}}
  const b=ss.get('treeline-login');if(b){try{const o=JSON.parse(b);if(o&&o.code)return Object.assign(o,{remember:false})}catch(e){}}return null}
// Server-Stand und Gerät-Stand vergleichen: neuester gewinnt
function savePickNewest(server,serverT){
  let local=SAVE.code?ls.json(saveKey(SAVE.code)):null;
  // Gerät-Stand unlesbar? Nicht überschreiben lassen, sondern vorher sichern
  if(SAVE.code&&!local){const raw=ls.get(saveKey(SAVE.code));if(raw)saveKaputt(raw,'Gerät-Stand unlesbar')}
  // Server-Stand als Text? Lesen. Anderes als ein Objekt → wird in saveMigrate gesichert
  if(typeof server==='string'){try{server=JSON.parse(server)}catch(e){server={v:0,unlesbar:server}}}
  if(server!=null&&(typeof server!=='object'||Array.isArray(server)))server={v:0,unlesbar:server};
  // Dieses Gerät hatte erfahren, dass woanders später gespielt wurde → Server-Stand gilt, Gerät-Stand wird verworfen
  if(SAVE.code&&ls.get('treeline-konflikt:'+SAVE.code)){if(server&&Object.keys(server).length)local=null;ls.del('treeline-konflikt:'+SAVE.code);ls.del(saveKey(SAVE.code))}
  const st=server&&Object.keys(server).length?Math.max(serverT||0,server.t||0):0;
  if(local&&(local.t||0)>st){SAVE.pending=true;return {s:local,from:'geraet'}}
  if(st)return {s:Object.assign(server,{t:st}),from:'server'};
  return {s:local||null,from:local?'geraet':'neu'};
}
function saveBegin(save,from){
  const origV=save&&typeof save==='object'&&Math.floor(+save.v)||1;   // alte Fassung vom Server → nach der Migration einmal neu hochladen
  if(save)saveApply(save);else{SAVE.base=null;SAVE.tag=1;SAVE.shots=0;SAVE.ptsAlt=0;SAVE.streckeAlt=[]}
  SAVE.cur=save?saveMigrate(JSON.parse(JSON.stringify(save))):null;
  // Alte Fassung vom Server: der umgebaute Stand bekommt einen um 1 ms neueren Zeitstempel, sonst lehnt der Server ihn als „älter“ ab.
  // Hat ein anderes Gerät inzwischen einen neueren Stand hochgeladen, ist dessen Zeit größer – dann gewinnt weiter der neuere.
  if(from==='server'&&origV>=SAVE_V)SAVE.serverCopy=SAVE.cur;else if(from==='server'&&SAVE.cur){SAVE.cur.t=(SAVE.cur.t||0)+1;SAVE.pending=true}
  if(SAVE.code&&!SAVE.konto)ls.set('treeline-zuletzt',SAVE.code);
}
async function saveLoginWithPin(code,pin){
  const r=await svCall('treeline_anmelden',{p_code:code,p_pin:pin});
  if(!r||!r.ok)return r||{ok:false,fehler:'fehler'};
  SAVE.code=r.code;SAVE.token=r.token;SAVE.guest=false;
  const pick=savePickNewest(r.spielstand,r.geaendert_ms);saveBegin(pick.s,pick.from);return {ok:true,from:pick.from};
}
async function saveLoginWithToken(o){
  SAVE.code=o.code;SAVE.token=o.token;SAVE.remember=!!o.remember;
  try{const r=await svCall('treeline_laden',{p_code:o.code,p_token:o.token});
    if(!r||!r.ok){SAVE.code=SAVE.token=null;return {ok:false,fehler:(r&&r.fehler)||'fehler'}}
    const pick=savePickNewest(r.spielstand,r.geaendert_ms);saveBegin(pick.s,pick.from);return {ok:true,from:pick.from};
  }catch(e){
    // ohne Internet: mit dem Stand auf diesem Gerät weiterspielen, später hochladen
    const local=ls.json(saveKey(o.code));SAVE.pending=!!local;SAVE.status=ls.get('treeline-konflikt:'+o.code)?'aelter':'offline';SAVE.offlineWarned=true;
    saveBegin(local,'geraet');return {ok:true,from:'offline'};
  }
}
async function saveCreate(code,pin,takeOver){
  const start=takeOver?saveMigrate(saveFromLegacy()):null;if(start)start.t=Date.now();
  const r=await svCall('treeline_erstellen',{p_code:code,p_pin:pin,p_spielstand:start,p_version:SAVE_V,p_geaendert_ms:start?start.t:0});
  if(!r||!r.ok)return r||{ok:false,fehler:'fehler'};
  SAVE.code=r.code;SAVE.token=r.token;SAVE.guest=false;
  if(start){ls.set(saveKey(SAVE.code),JSON.stringify(start));saveBegin(start,'server')}
  else{saveBegin(saveMigrate({v:1,keys:{}}),'neu');SAVE.pending=true}
  return {ok:true};
}
// Abmelden: letzten Stand hochladen, Gerät-Schlüssel löschen, Gerät freimachen, neu laden
async function saveLogout(){
  saveNow('abmelden',true);
  for(let i=0;i<20&&SAVE.uploading;i++)await new Promise(r=>setTimeout(r,150));
  if(SAVE.pending&&SAVE.token)try{await saveUpload('abmelden')}catch(e){}
  const unsent=SAVE.pending&&SAVE.status!=='aelter';
  try{if(SAVE.konto)await kontoSignOut();else if(SAVE.token)await svCall('treeline_abmelden',{p_code:SAVE.code,p_token:SAVE.token})}catch(e){}
  ls.del('treeline-login');ss.del('treeline-login');ls.del('treeline-konto');ss.del('treeline-konto');
  // Der Stand bleibt auf diesem Gerät nur, wenn er noch nicht hochgeladen ist (wird beim nächsten Anmelden nachgeholt)
  if(!unsent&&SAVE.code)ls.del(saveKey(SAVE.code));
  for(const k of SAVE_LEGACY)if(k!=='ansitz-tut1')ls.del(k);
  SAVE.code=SAVE.token=null;SAVE.konto=false;SAVE.gateDone=false;
  return unsent;
}

// ---------- Auslöser: Bergen, Kauf, Schlafen, Ortswechsel, alle 60 s ----------
{const _c=collectAnimal;collectAnimal=function(){const r=_c.apply(this,arguments);saveSoon('bergen');return r}}
{const _c=closeShop;closeShop=function(){const r=_c.apply(this,arguments);saveSoon('kauf');return r}}
{const _c=setClock;setClock=function(){const r=_c.apply(this,arguments);saveSoon('schlafen');return r}}
{const _c=wpSave;wpSave=function(){const r=_c.apply(this,arguments);saveSoon('wegpunkt');return r}}
{const _c=zeroStep;zeroStep=function(){const r=_c.apply(this,arguments);saveSoon('nullung');return r}}
{const _f=fire;fire=function(){const m=typeof mag!=='undefined'?mag:0;const r=_f.apply(this,arguments);if(typeof mag!=='undefined'&&mag<m)SAVE.shots++;return r}}
// Neue Jagd (restart): Strecke und Punkte wandern ins Gesamt, damit nichts verloren geht.
// Release 12/2026: KEIN neuer Tag mehr – der Tag wechselt nur um Mitternacht (tageslauf.js, tdNewDay).
// Vorher zählte jeder Wechsel Insel ↔ Schießstand als neuer Tag und die heutigen Punkte doppelt (Punkte blieben beim Wechsel stehen).
{const _r=restart;restart=function(){
  if(SAVE.gateDone&&!SAVE.reise&&typeof report!=='undefined'){SAVE.streckeAlt=SAVE.streckeAlt.concat(report.filter(r=>!r.pend).map(saveRepEntry)).slice(-300);SAVE.ptsAlt+=score||0}
  const r=_r.apply(this,arguments);saveSoon('neue Jagd');return r}
  // Knopf „Nochmal“ (Jagdbericht) war direkt an die ursprüngliche Funktion gebunden → Strecke und Punkte gingen dort verloren
  try{const ag=document.getElementById('again');if(ag){ag.removeEventListener('click',_r);ag.addEventListener('click',()=>restart())}}catch(e){}}
// Ortswechsel Insel ↔ Schießstand: Punkte (island.js) und heutige Strecke bleiben einfach stehen
if(typeof travel==='function'){const _t=travel;travel=function(){
  const keep=SAVE.gateDone&&typeof report!=='undefined'?report.filter(r=>!r.pend):null;SAVE.reise=true;let r;
  try{r=_t.apply(this,arguments)}finally{SAVE.reise=false}
  if(keep&&keep.length&&!report.length){for(const x of keep)report.push(x);try{renderHud()}catch(e){}}
  return r}}
function saveLocKey(){try{return [cfg.map,typeof LODGE!=='undefined'&&LODGE.in?1:0,PL.onFoot?1:0,typeof ISLE!=='undefined'?ISLE.cur:'',typeof VEHG!=='undefined'&&VEHG.driving?1:0].join('|')}catch(e){return ''}}
setInterval(()=>{
  if(!SAVE.gateDone||!started)return;
  const k=saveLocKey();if(SAVE.locKey&&k!==SAVE.locKey)saveSoon('ort');SAVE.locKey=k;
},1000);
setInterval(()=>{if(SAVE.gateDone)saveNow('60s')},60000);
addEventListener('online',()=>{if(SAVE.pending)saveUpload('online')});
// iPad: beim Wegwischen/Wechseln der App sofort sichern
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveNow('verlassen')});
addEventListener('pagehide',()=>saveNow('verlassen'));

// ---------- Anzeige in den Einstellungen ----------
function saveStatusRender(){
  const e=document.getElementById('svState');if(!e)return;
  const tm=t=>t?new Date(t).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}):'';
  let t;const who=SAVE.konto?'Konto '+((typeof KONTO!=='undefined'&&KONTO.email)||''):'Code '+SAVE.code;
  if(SAVE.guest||!SAVE.code)t='Ohne Code – der Spielstand liegt nur auf diesem Gerät.';
  else if(SAVE.status==='offline'||(SAVE.pending&&!navigator.onLine))t=who+' · auf diesem Gerät gespeichert'+(SAVE.lastLocal?' ('+tm(SAVE.lastLocal)+')':'')+' · wird hochgeladen, sobald Internet da ist';
  else if(SAVE.status==='aelter')t=who+' · auf einem anderen Gerät wurde später gespielt – abmelden und neu anmelden, um den Stand zu holen';
  else if(SAVE.status==='sitzung')t=who+' · bitte abmelden und neu anmelden';
  else if(SAVE.pending)t=who+' · wird gespeichert…';
  else t=who+' · gespeichert'+(SAVE.lastUp?' um '+tm(SAVE.lastUp):'')+' ✓';
  e.textContent=t;
  const lo=document.getElementById('svOut'),li=document.getElementById('svIn'),now=document.getElementById('svNow');
  if(lo)lo.style.display=SAVE.code?'':'none';if(li)li.style.display=SAVE.code?'none':'';if(now)now.style.display=SAVE.code?'':'none';
}
