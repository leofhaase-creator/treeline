'use strict';
// ===================== Revier (Test): Level, Forschung und Pflicht-Tutorial – NUR im Testordner bei test/?revier=1 =====================
// Das Revier läuft immer mit Level und Forschung wie der Story-Modus (js/modi.js). Anders sind nur Quad, Carry, Truck und der Knoten „Bauen“.
// Tutorial: die Schritte aus js/storytut.js an der Kanzel Waldlichtung und in der Jagdhütte, danach neue Schritte zum Revier.
// Spielstand: story (xp, Forschung, tut) wie im Story-Modus; Feld revier.modus = {v:1, nur:1 → Jagdschein kam aus dem Story-Modus, nur die neuen Schritte}.
// Stände ohne revier.modus sind ältere Revier-Stände: Tutorial erledigt, Level 5, alles Gekaufte gilt als erforscht. Kein globaler Name: REVIER.MODUS.
REVIER.MODUS=(()=>{
const R0=REVIER,H=R0.HAUS,P=TLPROG,M={v:1,nur:0,da:false};
// ---------- Forschung ----------
const knoten=(id,o)=>{const k=P.byId(id);if(k)Object.assign(k,o);return k},weg=id=>{const i=P.knoten.findIndex(k=>k.id===id);if(i>=0)P.knoten.splice(i,1)};
knoten('quad',{lv:5,fp:2,text:'Schnell zwischen Hütte und Kanzeln – aber laut. 5 Pakete Baumaterial je Fahrt.'});knoten('carry',{lv:9,text:'Kleinlaster: 5 Ladeplätze für Wild und Futter, 12 Pakete Baumaterial, bis 35 km/h.'});knoten('truck',{lv:12,text:'Schnell im Gelände: bis 55 km/h, 3 Ladeplätze, 9 Pakete Baumaterial.'});
weg('bau_turm');weg('schlachterei');
const BAUTEN=['hs_wellblech','hs_spitzdach','turm','turm_hoch','schlachthaus','lodge','lodge1','lodge2','lodge3','lodge4'];   // Futterschale und Salzlecke gehören zur Kirrung und sind von Anfang an frei
if(!knoten('bau_hs',{lv:5,fp:2,name:'Bauen',text:'Alle Baupläne: Hochsitze, Ansitztürme, Schlachthaus und Jagdlodge.',dinge:{bauplan:BAUTEN}}))P.knotenNeu({id:'bau_hs',ast:'ausr',col:7,lv:5,fp:2,name:'Bauen',text:'Alle Baupläne: Hochsitze, Ansitztürme, Schlachthaus und Jagdlodge.',dinge:{bauplan:BAUTEN}});
// ---------- Ältere Revier-Stände: Level 5, Gekauftes ist erforscht, die Punkte dafür kommen obendrauf ----------
function anheben(){const alt=TLMODUS.modus==='story'?TLMODUS.story:null;TLMODUS.modus='story';if(!alt)TLMODUS.story=null;const st=P.st();shopLoad();st.xp=Math.max(st.xp||0,P.XP_AB[5]);
  const hat=(art,d)=>art==='bauplan'?BAU.plaene.includes(d):art==='ammo'?Object.keys(SH.ammo||{}).some(k=>k.split('_').pop()===d):(SH[art]||[]).includes(d);
  for(const k of P.knoten){if(st.erforscht.includes(k.id))continue;const an=k.id==='zweitwaffe'?!!(SH.pair&&SH.pair[1]):!!k.dinge&&Object.keys(k.dinge).some(a=>k.dinge[a].some(d=>hat(a,d)));if(an){st.erforscht.push(k.id);st.fpExtra=(st.fpExtra||0)+k.fp}}
  st.tut=Object.assign({i:0},st.tut,{fertig:1});M.gehoben=true}
{const _c=saveCollect;saveCollect=function(){const s=_c.apply(this,arguments);if(s.revier&&M.da)s.revier.modus={v:1,nur:M.nur?1:undefined};return s}}
{const _a=saveApply;saveApply=function(){const r=_a.apply(this,arguments),b=SAVE.base;try{const m=b&&b.revier&&b.revier.modus;if(m){M.da=true;M.nur=m.nur?1:0;TLMODUS.modus='story'}else if(b&&!TLMODUS.neu){M.da=true;anheben()}}catch(e){console.error('Revier-Modus laden',e)}return r}}
// ---------- Jagdschein aus dem Story-Modus der Insel? (nur lesen, Speicher tltest:) ----------
M.scheinDa=function(){const lies=k=>{try{return JSON.parse(localStorage['tltest:'+k]||'null')}catch(e){return null}};
  for(const s of [lies('treeline-gast'),lies('treeline-modi')]){if(!s)continue;for(const st of [s.story,s.modusAblage&&s.modusAblage.story&&s.modusAblage.story.story])if(st&&st.tut&&st.tut.fertig)return true}return false};
const nr=id=>STUT_STEPS.findIndex(s=>s.id===id);
{const _s=TLMODUS_start;TLMODUS_start=function(m){const r=_s.call(this,'story');M.da=true;M.nur=M.scheinDa()?1:0;if(M.nur)Object.assign(P.st().tut,{i:nr('rStart'),geborgen:1});return r}}
{const _n=TLMODUS_nachStart;TLMODUS_nachStart=function(){if(!TLMODUS.modus||TLMODUS.modus==='frei'){TLMODUS.modus='story';if(!M.da){M.da=true;anheben()}}const r=_n.apply(this,arguments);
  if(M.gehoben){M.gehoben=false;setTimeout(()=>TLMODUS_toast('Neu im Revier: Level und Forschung. Du startest mit Level '+P.level()+' – alles Gekaufte bleibt nutzbar.',true),4000)}return r}}
// ---------- Tutorial: Kanzel, Texte, Reihenfolge ----------
STUT.kanzel=0;
{const c=document.createElement('style');c.textContent='body.stOn.stLv #mmBox{display:block!important}';document.head.appendChild(c)}   // in der Hütte ist die kleine Karte sonst weg
const satz=t=>typeof t!=='string'?t:t.replace(/Kanzel Waldwiese/g,'Kanzel Waldlichtung').replace(/die Lodge \(das Haus\)/g,'die Jagdhütte').replace(/Lodge/g,'Jagdhütte');
for(const s of STUT_STEPS)for(const k of ['t','d','pc'])if(s[k])s[k]=satz(s[k]);
{const a=STUT_STEPS.find(s=>s.id==='messen');if(a)a.d=a.d.replace(/Schau auf einen Baum am Waldrand\./,'Schau auf den Boden der Wiese vor dir.')}   // Blätter misst das Glas nicht
{const a=STUT_STEPS.find(s=>s.id==='auswertung');if(a)a.d='So ging die Kugel durch das Kitz: „Einschuss“, „Ausschuss“ und „Von oben“ drehen die Ansicht, „Röntgen“ zeigt die Organe. Dann wähle unten rechts: „Aufnehmen“ (du trägst es zum Metzger) oder „An Wildhändler verkaufen“ (sofort Geld). Erst jetzt bekommst du Geld, Punkte und Erfahrung (XP).'}
const rect=(x,y,r)=>{const c=$('mapCv').getBoundingClientRect();return {left:c.left+x-r,top:c.top+y-r,width:2*r,height:2*r,right:c.left+x+r,bottom:c.top+y+r}},pin=(f,r)=>{if(!stOv('mapOv'))return null;const p=(MAPV.pins||[]).find(f);return p&&!MAPV.sel?rect(p.px,p.py,r||22):null};
const karteAuf=(x,z)=>{if(!stOv('mapOv'))toggleMap(true);mapPopHide();if(x!=null){MAPV.cx=x;MAPV.cz=z}mapRender()};
const NEU=[
 {id:'rStart',sec:5,t:'Dein Revier',d:'Das Waldstück um die Hütte gehört dir. Ringsum liegen Felder, Wald und Moor, die du nach und nach kaufst. Ich zeige dir kurz, wie das geht.',btn:'Weiter'},
 {id:'rGeld',sec:5,t:'Wild verkaufen',d:'Nach dem Schuss hast du die Wahl: Der Wildhändler zahlt sofort 50 %. Der Metzger in Haasenbrück zahlt 75 %, dafür bringst du das Stück hin. Später baust du ein eigenes Schlachthaus: 100 %.',btn:'Verstanden'},
 {id:'rKarte',sec:5,t:'Große Karte',d:'Tippe auf die kleine Karte. Auf der großen Karte siehst du alle Flächen.',pc:'Drücke M. Auf der großen Karte siehst du alle Flächen.',el:'mmCv',enter:()=>document.body.classList.add('stLv'),done:()=>stOv('mapOv')},
 {id:'rFlaeche',sec:5,zurueck:'rKarte',t:'Fläche ansehen',d:'Tippe auf die Feldflur östlich deiner Hütte.',el:()=>{const f=R0.BY.feld,q=mapW2S(f.mx,f.mz);return stOv('mapOv')?rect(q[0],q[1],26):null},enter:()=>karteAuf((R0.BY.feld.mx+ISLE.lodge.x)/2,R0.BY.feld.mz),done:()=>!!MAPV.sel&&MAPV.sel.t==='fl'&&MAPV.sel.f.id!=='wald'},
 {id:'rLand',sec:5,zurueck:'rKarte',t:'Land kaufen',d:'Hier stehen Größe, Wild und Preis. Mit „Kaufen“ gehört die Fläche dir. Du brauchst nur Geld, kein Level. Kaufen kannst du alles, was an dein Land grenzt.',el:'mapPop',side:true,btn:'Verstanden'},
 {id:'rHof',sec:5,zurueck:'rKarte',t:'Werkstoffhof Haasenbrück',d:'Tippe auf den blauen Punkt „Werkstoffhof“ in der Stadt. Dort im Büro ist die Kasse.',el:()=>pin(p=>p.t==='haus'&&p.name==='Werkstoffhof',18),enter:()=>{const h=R0.HANDEL.handel;karteAuf(h.x-120,h.z+150)},done:()=>!!MAPV.sel&&MAPV.sel.name==='Werkstoffhof'},
 {id:'rHof2',sec:5,zurueck:'rKarte',t:'Einkaufen und bauen',d:'An der Kasse kaufst du Holz, Baumaterial, Futter, Salz und Baupläne. Die Ware steht dann auf dem Hof. Du holst sie mit einem Fahrzeug ab, einen Sack Futter auch von Hand. Hinlaufen musst du jetzt nicht.',el:'mapPop',side:true,btn:'Verstanden'},
 {id:'rKarteZu',sec:5,t:'Karte schließen',d:'Schließe die Karte mit ✕.',pc:'Schließe die Karte mit ✕ oder M.',el:'mapX',done:()=>!stOv('mapOv')},
 {id:'rKirrung',sec:5,t:'Kirrung: Futter und Salz',d:'Vor deiner Kanzel steht ein Trog. Darin liegt schon Mais, daneben sitzt ein Salzleckstein auf dem Pfahl. Futter lockt vor allem Sauen, Salz lockt Reh-, Rot- und Damwild. Ist der Trog leer, holst du neues Futter: Schlachtreste sind beim Metzger kostenlos.',btn:'Verstanden'}];
// Taschenlampe im Forschungsbaum in die Mitte holen (auf dem Handy läge sie am Rand)
{const f=STUT_STEPS.find(s=>s.id==='forschen');if(f)f.enter=()=>{const v=$('tlmView'),B=TLMODUS_B,k=P.byId('lampe');if(v&&k){B.x=v.clientWidth*.5-(B.LEFT+(k.col+.5)*B.COLW)*B.s;TLMODUS_setzen()}}}
// Reihenfolge: … Tür zum Schießstand → neue Schritte → Level, Forschung, Knöpfe → Urkunde
STUT_STEPS.splice(nr('level'),0,...NEU);
{const _r=STUT_resume;STUT_resume=function(i){i=_r.apply(this,arguments);const s=STUT_STEPS[i];if(s.zurueck)i=nr(s.zurueck);else if(s.id==='forschen'||s.id==='baumZu')i=nr('level');return M.nur?Math.max(nr('rStart'),i):i}}
{const _r=STUT_render;STUT_render=function(neu){const r=_r.apply(this,arguments);if(neu&&M.nur&&STUT.on){const a=nr('rStart');stEl('stN').textContent='Neu im Revier · Schritt '+(STUT.i-a+1)+' von '+(STUT_STEPS.length-1-a)}return r}}
// Urkunde: Texte fürs Revier; wer den Schein schon hat, bekommt nur eine kurze Bestätigung
{const _s=tlShow;tlShow=function(h){if(typeof h==='string'&&h.indexOf('stUrk')>=0){
    if(M.nur){h=h.replace(/<div class="stUrk">[\s\S]*?<div class="tlRule">/,'<h2>Willkommen im Revier Haasenbrück</h2><p>Dein Jagdschein aus dem Story-Modus gilt auch hier. Geld, Level und Forschung beginnen neu.</p><div class="tlRule">')}
    h=h.replace('Treeline · Insel-Revier','Treeline · Revier Haasenbrück').replace('Weg zur Lodge gefunden','Weg zur Jagdhütte gefunden').replace('</li></ul>','</li><li>✓ Karte, Kirrung und Werkstoffhof kennengelernt</li></ul>').replace('Jetzt jagst du frei im Story-Modus.','Jetzt jagst du frei in deinem Revier.')}
  return _s.apply(this,arguments.length>1?[h,...[].slice.call(arguments,1)]:[h])}}
// Test-Knopf „Tutorial neu starten“: das ganze Tutorial
M.neuStarten=function(){M.nur=0;Object.assign(P.st(),{tut:{i:0,fertig:0}});if(stOv('mapOv'))toggleMap(false);STUT.kitz=null;STUT.on=false;STUT_start()};
// Große Karte: Knopf „Flächen kaufen“ weg, solange ein Fenster an einem Punkt offen ist (überlappt sonst auf dem Handy)
{const f=an=>{const b=$('rvKaufB');if(b)b.style.visibility=an?'hidden':''},_s=mapPopShow,_h=mapPopHide;mapPopShow=function(){const r=_s.apply(this,arguments);f(true);return r};mapPopHide=function(){const r=_h.apply(this,arguments);f(false);return r}}
return Object.assign(M,{NEU,anheben,nr})})();
