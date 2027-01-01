'use strict';
// ===================== Handy: EINZIGE Datenquelle =====================
// Alles, was das Handy wissen will, kommt von hier. Beim Einbau ins Spiel wird nur diese Datei auf echte Spielwerte umgestellt.
// Aus dem Spiel gelesen: Jagdzeiten (JZ), Windregeln (WIND), Sonnenauf-/-untergang (JL.SONNE), Preise (revier_preise.js, kirrung.js, shop.html).
// BEISPIELDATEN (im Spiel noch nicht vorhanden): Wetter, Mond, Windvorhersage je Kalendertag, Wildkameras, Ersatzteile, Lieferzeiten, Kontakte, Gespräche.
window.HANDY=window.HANDY||{};
HANDY.quellen=(()=>{
const G=Math.PI/180,SPEICHER='handytest-v1',MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const TAGE=[31,28,31,30,31,30,31,31,30,31,30,31],WT=['Mo','Di','Mi','Do','Fr','Sa','So'];
let Z={jahr:1,monat:9,tag:8,min:7*60+40};
const horcher=[];
// fortlaufende Tagesnummer: 0 = 1. Januar Jahr 1 (kein Schaltjahr)
const vorMonat=m=>TAGE.slice(0,m-1).reduce((a,b)=>a+b,0);
const abs=(j,m,t)=>(j-1)*365+vorMonat(m)+t-1;
function datum(a){let j=Math.floor(a/365)+1,r=((a%365)+365)%365,m=1;while(r>=TAGE[m-1]){r-=TAGE[m-1];m++}return {jahr:j,monat:m,tag:r+1}}
const heute=()=>abs(Z.jahr,Z.monat,Z.tag),absMin=()=>heute()*1440+Z.min;
const wochentag=a=>WT[((a%7)+7)%7];
const uhr=m=>{m=Math.floor(((m%1440)+1440)%1440);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const datumText=(a,lang)=>{const d=datum(a);return wochentag(a)+' '+d.tag+'. '+(lang?MON[d.monat-1]:MON[d.monat-1].slice(0,3))};
function setzeZeit(n){Object.assign(Z,n);melde()}
// Minuten weiter (auch über Mitternacht und Monatsende)
function weiter(min){let m=absMin()+min;const a=Math.floor(m/1440);Z=Object.assign(datum(a),{min:m-a*1440});melde()}
function melde(){for(const f of horcher)f()}
// ---------- fester Zufall: gleiche Eingabe, gleiches Ergebnis ----------
function zufall(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}
  return ()=>{h^=h<<13;h>>>=0;h^=h>>>17;h^=h<<5;h>>>=0;return h/4294967296}}
const r1=s=>zufall(s)();
// ---------- Sonne (aus js/jahreslauf.js), Mond (Beispiel: 29,5-Tage-Lauf) ----------
const sonne=m=>({auf:JL.SONNE[m][0],unter:JL.SONNE[m][1]});
const MONDNAMEN=['Neumond','Zunehmende Sichel','Erstes Viertel','Zunehmender Mond','Vollmond','Abnehmender Mond','Letztes Viertel','Abnehmende Sichel'];
function mond(a){const p=(((a+11)%29.53)+29.53)%29.53/29.53;return {p,name:MONDNAMEN[Math.round(p*8)%8],hell:Math.round((1-Math.cos(p*2*Math.PI))*50)}}
// ---------- Hochsitze (Namen und Blickrichtung wie im Revier) ----------
const SITZE=[['Kanzel Waldlichtung',Math.PI/2],['Gutsfelder',1.5],['Stadtrand',-2.45],['Rotwild-Wald',1.3],['Moorfelder',3.25],['Feldflur',-1.65],['Moor',0]]
  .map(([name,yaw])=>({name,fx:-Math.sin(yaw),fz:-Math.cos(yaw)}));
const sitze=()=>SITZE;
// ---------- Wind ----------
const NAMEN=['Nord','Nordost','Ost','Südost','Süd','Südwest','West','Nordwest'];
const windName=g=>NAMEN[Math.round((((g%360)+360)%360)/45)%8];
let VERT=null;
// Wahrer Wind eines Tages: Richtung nach der Verteilung aus js/wind.js (kein Sitz zu oft schlecht), Grad = „aus“ ab Norden
function windWahr(a){const p=VERT||(VERT=WIND.verteilung(SITZE)),r=zufall('wind'+a);let x=r(),i=0;while(i<p.length-1&&(x-=p[i])>0)i++;
  const d=i*2*Math.PI/p.length+(r()-.5)*4.8*G;return {grad:((-d/G)%360+360)%360,staerke:.6+r()*2.9}}
// Vorhersage: fester Fehler je Zieltag, mal Faktor, der mit dem Abstand wächst. Heute genau. Nichts würfelt neu.
function windVorhersage(a){const w=windWahr(a),n=a-heute();
  if(n<=0)return {grad:w.grad,staerke:w.staerke,spanne:0,sicher:100,abstand:n};
  const r=zufall('fehler'+a),e=r()*2-1,e2=r()*2-1,spanne=Math.min(130,8+n*3.2);
  return {grad:(w.grad+e*spanne*.85+360)%360,staerke:Math.max(.6,w.staerke+e2*Math.min(1.4,n*.12)),spanne,sicher:Math.max(15,Math.round(94-n*1.9)),abstand:n}}
// Urteil für einen Sitz: schlecht wie in js/wind.js (höchstens 36° ins Blickfeld), „geht“ bis 75°
function sitzUrteil(s,grad){const d=-grad*G,c=Math.sin(d)*s.fx+Math.cos(d)*s.fz;return WIND.schlechtFuer(s,d)?'schlecht':c>Math.cos(75*G)?'geht':'gut'}
// ---------- Wetter (BEISPIELDATEN, fest je Tag) ----------
const TEMP=[[-1,3],[0,4],[2,8],[5,13],[9,18],[12,21],[14,23],[14,23],[11,19],[7,13],[3,8],[0,4]];
function wetter(a){const d=datum(a),r=zufall('wetter'+a),[lo,hi]=TEMP[d.monat-1],versatz=(r()-.5)*5,winter=[12,1,2].includes(d.monat);
  const tmin=Math.round(lo+versatz),tmax=Math.max(tmin+2,Math.round(hi+versatz+(r()-.5)*3));
  const x=r(),art=x<.3?'sonne':x<.62?'wolken':x<.82?(winter&&tmax<=3?'schnee':'regen'):x<.9&&winter?'schnee':x<.9?'wolken':'nebel';
  const regen=art==='regen'||art==='schnee'?55+Math.round(r()*40):art==='wolken'?15+Math.round(r()*25):Math.round(r()*12);
  const so=sonne(d.monat),stunden=[];
  for(let h=0;h<24;h++){const warm=.5-.5*Math.cos((h-3)/24*2*Math.PI),q=zufall('std'+a+'-'+h)();
    const nass=(art==='regen'||art==='schnee')&&q<regen/100,neb=art==='nebel'&&(h<10||h>20);
    stunden.push({h,t:Math.round(tmin+(tmax-tmin)*warm),regen:Math.max(0,Math.min(100,Math.round(regen+(q-.5)*30))),
      art:neb?'nebel':nass?art:art==='regen'||art==='schnee'||art==='nebel'?'wolken':art,dunkel:h*60<so.auf-30||h*60>so.unter+30})}
  const nebel=art==='nebel'?'bis 10 Uhr und ab 21 Uhr':'keiner';
  return {art,tmin,tmax,regen,nebel,schnee:art==='schnee'?'1 bis '+(2+Math.round(r()*6))+' cm':'keiner',auf:so.auf,unter:so.unter,mond:mond(a),stunden}}
const temperatur=(a,min)=>wetter(a).stunden[Math.floor(min/60)%24].t;
// ---------- Preise aus dem Spiel ----------
let PREISE=null;
async function artikel(){if(PREISE)return PREISE;
  const text=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(u);return r.text()};
  const [kir,shop]=await Promise.all([text('js/kirrung.js'),text('shop.html')]);
  const L=[];
  for(const m of kir.matchAll(/^\s*(mais|rueben|trester|heu|salz):\{name:'([^']+)',[^\n]*?preis:(\d+)/gm))L.push({id:'f_'+m[1],kat:'Futter',name:m[2],preis:+m[3],einheit:m[1]==='salz'?'Stein':'Sack',std:4});
  const PR=REVIER_PREISE;
  L.push({id:'holz',kat:'Holz',name:'Bauholz',preis:PR.holz,einheit:'Stück',std:6},{id:'balken',kat:'Holz',name:'Paket Balken',preis:PR.balken,einheit:'Paket',std:8},
    {id:'ziegel',kat:'Holz',name:'Paket Dachziegel',preis:PR.ziegel,einheit:'Paket',std:8},{id:'steine',kat:'Holz',name:'Paket Steine',preis:PR.steine,einheit:'Paket',std:8});
  const basis=Function('return '+shop.match(/const AMMO_BASE=(\{[^}]*\})/)[1])();
  const KAL={r222:'.222 Rem',w65:'6,5 Creedmoor',r308:'.308 Win',kipp:'7×65 R',r93:'9,3×62',m300:'.300 Win Mag',r3006:'.30-06'};
  for(const k in basis)L.push({id:'m_'+k,kat:'Munition',name:(KAL[k]||k)+' Teilmantel',preis:basis[k],einheit:'20 Schuss',std:24});
  // Ersatzteile gibt es im Spiel noch nicht (BEISPIELDATEN)
  for(const [id,name,preis] of [['reifen','Geländereifen',220],['batterie','Fahrzeugbatterie',140],['seil','Windenseil 20 m',95],['kameraakku','Akku für Wildkamera',35],['lampe','Ersatzbirnen Scheinwerfer',25]])
    L.push({id:'e_'+id,kat:'Ersatzteile',name,preis,einheit:'Stück',std:36,beispiel:true});
  return PREISE=L}
// ---------- Speicher (eigene Schlüssel, nie die des Spiels) ----------
function laden(){try{return JSON.parse(localStorage.getItem(SPEICHER))}catch(e){return null}}
function speichern(o){try{o.zeit=Z;localStorage.setItem(SPEICHER,JSON.stringify(o));return true}catch(e){return false}}
{const s=laden();if(s&&s.zeit&&s.zeit.monat)Z=Object.assign({},s.zeit)}
// ---------- Umgebung: trägt die Testseite (später das Spiel) ein ----------
// wild(): [{art,name,punkte:[THREE.Vector3],kern:THREE.Vector3,r}], sicht(von,nach,ausser): true = freie Sicht,
// empfang(): 0…4 Balken, ort(): {x,z,aufSitz}, umsehen(dx,dy), licht(): {hell 0…1, farbe}, ich(): Object3D (Platzhalter fürs Selbstbild)
const welt={wild:()=>[],sicht:()=>true,empfang:()=>4,ort:()=>({x:0,z:0,aufSitz:false}),umsehen:()=>{},licht:()=>({hell:1,farbe:0xffffff}),ich:()=>null,belichten:()=>()=>{}};
return {G,MON,TAGE,get zeit(){return Z},setzeZeit,weiter,onZeit:f=>horcher.push(f),abs,datum,heute,absMin,wochentag,datumText,uhr,zufall,r1,
  sonne,mond,sitze,windName,windWahr,windVorhersage,sitzUrteil,wetter,temperatur,artikel,laden,speichern,welt,jagdzeiten:()=>JZ};
})();
