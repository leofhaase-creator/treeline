'use strict';
// ===================== Wetter: eine Quelle für Spielwelt, Handy und Kleidung =====================
// Je Monat ein Plan (Wind-Hauptrichtung und -Stärke, Temperatur Tag/Nacht, Nebel, Schnee). Der Plan für diesen und den nächsten
// Monat steht vorab fest und liegt im Spielstand (Feld wetter) – nichts wird beim Öffnen neu gewürfelt. Kein Regen.
// wind.js nimmt Richtung und Stärke aus diesem Plan, jahreslauf.js den Schneefall, revier_welt.js den Moornebel.
// Spielstand-Feld: wetter = {m: Monatsnummer (JL.abs), p: [dieser, nächster]}. Ein globaler Name: WETTER.
const WETTER=(()=>{
// Norddeutschland, Mittelwerte Januar … Dezember: Temperatur am Tag / in der Nacht, Nebel-Neigung 0…1
const WARM=[3,4,8,13,18,21,23,23,19,13,7,4],KALT=[-2,-2,1,4,8,12,14,14,10,7,3,0],NEB=[.55,.45,.35,.2,.12,.08,.08,.18,.45,.75,.7,.6];
let W=null;
const zw=(a,b)=>a+Math.random()*(b-a);
const monatVon=abs=>(abs%12)+1;
function neu(abs){const m=monatVon(abs),d=zw(-3,3);
  return {h:+(typeof WIND!=='undefined'?WIND.haupt():zw(-3.14,3.14)).toFixed(4),v:+zw(.8,3.2).toFixed(2),
    t:Math.round(WARM[m-1]+d),n:Math.round(KALT[m-1]+d+zw(-1,1)),nebel:+Math.min(1,NEB[m-1]*zw(.4,1.4)).toFixed(2),
    schnee:[12,1,2].includes(m)&&Math.random()<.55?1:0}}
// Plan für den laufenden Monat bereitstellen: beim Monatswechsel rückt „nächster“ auf „dieser“
function sicher(){const a=JL.abs();
  if(W&&W.m===a)return W;
  if(W&&W.m===a-1)W={m:a,p:[W.p[1],neu(a+1)]};
  else{const erst=neu(a);if(!W&&typeof WIND!=='undefined'&&WIND.stand)erst.h=WIND.stand.h;W={m:a,p:[erst,neu(a+1)]}}
  return W}
// „test“ setzt nur das Testmenü im Testordner: andere Anzeige für diesen Monat, der Spielstand bleibt wie er ist
let test=null;
const plan=i=>{const p=sicher().p[i?1:0];return test&&!i?Object.assign({},p,test):p};
// Tagesgang: am kältesten bei Sonnenaufgang, am wärmsten um 14 Uhr
function temp(min,i){if(!i&&test&&test.t!=null)return test.t;const p=plan(i),m=monatVon(sicher().m+(i?1:0)),sr=JL.SONNE[m][0];if(min==null)min=uhr();
  min=((min%1440)+1440)%1440;const hoch=840;
  const k=min>=sr&&min<hoch?(min-sr)/(hoch-sr):1-((min-hoch+1440)%1440)/(sr+1440-hoch);
  return Math.round(p.n+(p.t-p.n)*(.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,k)))))}
const uhr=()=>typeof TD!=='undefined'?TD.min:1170;
// Nebel 0…1 gerade jetzt: morgens am dichtesten, abends etwas, mittags fast weg
function nebel(min){if(test&&test.nebel!=null)return test.nebel;const p=plan(0),sr=JL.SONNE[JL.monat][0],ss=JL.SONNE[JL.monat][1];if(min==null)min=uhr();
  const g=(x,br)=>Math.max(0,1-Math.abs(min-x)/br),zeit=Math.max(g(sr+20,200),g(ss+90,210)*.6,min<sr||min>ss+150?.35:0);
  return Math.max(0,p.nebel-.25)*zeit/.75}
const schneit=()=>!!plan(0).schnee;
const moorFaktor=()=>Math.min(1.15,.35+plan(0).nebel*1.1);
// ---------- Nebel in der Welt: Sichtweite kürzen (Insel und Revier; das Revier rechnet seinen Moornebel darauf) ----------
let grund=null,zuletzt=-1,takt=0;
function welt(){if(typeof MAPS==='undefined'||!MAPS.insel||!isIsle())return;if(!grund)grund=MAPS.insel.fog.slice();
  const k=+nebel().toFixed(2);if(k===zuletzt)return;zuletzt=k;const f=MAPS.insel.fog;
  f[0]=grund[0]*(1-.85*k);f[1]=grund[1]*(1-.5*k);
  if(scene.fog&&!(typeof LODGE!=='undefined'&&LODGE.in)&&!(typeof REVIER!=='undefined')){scene.fog.near=f[0];scene.fog.far=f[1]}}
{const _u=updateWind;updateWind=function(dt){if((takt-=dt)<=0){takt=1;try{sicher();welt()}catch(e){console.warn('Wetter',e)}}return _u.apply(this,arguments)}}
// ---------- Spielstand ----------
{const _c=saveCollect;saveCollect=function(){const s=_c.apply(this,arguments);if(W)s.wetter=JSON.parse(JSON.stringify(W));return s}}
{const _a=saveApply;saveApply=function(){const r=_a.apply(this,arguments),w=SAVE.base&&SAVE.base.wetter;W=w?JSON.parse(JSON.stringify(w)):null;zuletzt=-1;return r}}
return {plan,temp,nebel,schneit,moorFaktor,sicher,monatVon,get stand(){return W},get test(){return test},set test(t){test=t;zuletzt=-1;takt=0},set stand(w){W=w;zuletzt=-1}}})();
