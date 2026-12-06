'use strict';
// ===================== Spielmodi (Auftrag „Spielmodi“, 06.12.2026) =====================
// Freie Jagd: alles offen wie bisher, kein Tutorial.
// Story-Modus: Start mit 3.000 $, .308 und einfachem Glas. XP für geborgenes Wild → Level (1–20) → Forschungspunkte (FP)
//   → Forschungsbaum schaltet Ausrüstung und kleine Vorteile frei. Gesperrtes zeigt im Laden ein Schloss.
// Jeder Modus hat seinen eigenen Spielstand: der gerade nicht gespielte liegt im Feld modusAblage des aktiven Spielstands.
// Spielstand-Felder (SAVE_V 4): spielmodus ('frei'|'story'), story ({xp,fpExtra,erforscht,zeit,einstieg}), modusAblage ({frei?,story?}).
// Gäste (ohne Code) speichern diese drei Felder zusätzlich im Browser unter 'treeline-modi'.
// Für spätere Teile (Schlachterei, Tarnung, Hund …): TLPROG.frei('schlachterei'), TLPROG.knotenNeu({...}), TLPROG.vorteil('hand').
// Globale Namen dieser Datei: TLMODUS, TLPROG (alles andere steckt darin).

const TLMODUS={modus:null,story:null,ablage:{},neu:false,wahlOffen:false,wechselt:false,gastKey:'treeline-modi',letzterGast:''};

const TLPROG=(()=>{
  // ---------- XP je Wildart (Grundwert beim Bergen) ----------
  const XP_WILD={kitz:30,frischling:30,fuchs:40,ricke:50,rehbock:60,ueberl:60,kalb:60,alttier:90,bache:90,keiler:120,hirsch:150};
  // ---------- Level: XP, die man für jeden Aufstieg braucht (wächst um 17 % je Level) ----------
  const LV_MAX=20,FP_JE_LEVEL=3,FP_BONUS_LV=[5,10,15,20];
  const XP_AB=[0,0];   // XP_AB[L] = gesamte XP, ab der man Level L hat
  for(let L=2;L<=LV_MAX;L++)XP_AB[L]=XP_AB[L-1]+Math.round(120*Math.pow(1.17,L-2)/10)*10;
  const levelVon=xp=>{let L=1;while(L<LV_MAX&&xp>=XP_AB[L+1])L++;return L};
  const fpBis=L=>(L-1)*FP_JE_LEVEL+FP_BONUS_LV.filter(x=>x<=L).length;

  // ---------- Forschungsbaum ----------
  // ast: Spalten-Gruppe · col: Spalte · lv: Mindest-Level · fp: Kosten · req: worauf es aufbaut · dinge: was im Laden frei wird
  const AESTE=[
    {id:'waffen',name:'Waffen & Kaliber',cols:[0,3]},{id:'optik',name:'Optik',cols:[4,6]},{id:'ausr',name:'Ausrüstung',cols:[7,7]},
    {id:'fahrz',name:'Fahrzeuge',cols:[8,8]},{id:'verw',name:'Wildverwertung',cols:[9,9]},{id:'koennen',name:'Können',cols:[10,12]}];
  const K=[
    // Waffen & Kaliber
    {id:'w_r222',ast:'waffen',col:0,lv:2,fp:1,name:'.222 Remington',text:'Leichte Büchse für Reh und Fuchs.',dinge:{weapons:['r222']}},
    {id:'w_w65',ast:'waffen',col:0,lv:4,fp:2,req:['w_r222'],name:'6,5 Creedmoor',text:'Flache Flugbahn für weite Schüsse.',dinge:{weapons:['w65']}},
    {id:'w_kipp',ast:'waffen',col:1,lv:3,fp:1,name:'Kipplauf 7×65 R',text:'Ein Schuss, leise und führig.',dinge:{weapons:['kipp']}},
    {id:'w_r3006',ast:'waffen',col:1,lv:6,fp:2,req:['w_kipp'],name:'.30-06 Springfield',text:'Robuster Allrounder.',dinge:{weapons:['r3006']}},
    {id:'w_r93',ast:'waffen',col:1,lv:9,fp:3,req:['w_r3006'],name:'9,3×62 Rigby',text:'Schweres Geschoss, ideal für Sauen.',dinge:{weapons:['r93']}},
    {id:'w_m300',ast:'waffen',col:1,lv:13,fp:3,req:['w_r93','w_w65'],name:'.300 Win Mag',text:'Viel Energie auf große Entfernung.',dinge:{weapons:['m300']}},
    {id:'m_bf',ast:'waffen',col:2,lv:3,fp:1,name:'Bleifreie Munition',text:'Geschoss „Bleifrei Deformation“ für alle Kaliber.',dinge:{ammo:['bf']}},
    {id:'m_kz',ast:'waffen',col:2,lv:7,fp:2,req:['m_bf'],name:'Kupfer-Zerlegung',text:'Stärkere Wirkung, das Stück liegt eher.',dinge:{ammo:['kz']}},
    {id:'s_k45',ast:'waffen',col:3,lv:5,fp:1,name:'Schalldämpfer K-45',text:'Leiser Schuss, Wild flüchtet weniger weit.',dinge:{supps:['k45']}},
    {id:'s_ob60',ast:'waffen',col:3,lv:8,fp:2,req:['s_k45'],name:'Dämpfer OB-60',text:'Überlaufdämpfer: leise und kurz.',dinge:{supps:['ob60']}},
    {id:'s_hl93',ast:'waffen',col:2,lv:10,fp:2,req:['s_k45','w_r93'],name:'Dämpfer HL-93',text:'Für große Kaliber wie die 9,3×62.',dinge:{supps:['hl93']}},
    {id:'s_hl200',ast:'waffen',col:3,lv:11,fp:2,req:['s_ob60'],name:'Dämpfer HL-200',text:'Sehr leise, aber lang.',dinge:{supps:['hl200']}},
    // Optik
    {id:'o_z624',ast:'optik',col:4,lv:2,fp:1,name:'Glas 1–6×24',text:'Drückjagdglas mit großem Sehfeld.',dinge:{glasses:['z624']}},
    {id:'o_rd1',ast:'optik',col:4,lv:3,fp:1,req:['o_z624'],name:'Rotpunkt 1×',text:'Sehr schnell im Ziel, nur für nahe Schüsse.',dinge:{glasses:['rd1']}},
    {id:'o_g12',ast:'optik',col:4,lv:5,fp:1,name:'Fernglas 12×50',text:'Stärkeres Fernglas zum genauen Ansprechen.',dinge:{binos:['g12']}},
    {id:'waermebild',ast:'optik',col:4,lv:15,fp:3,req:['o_g12'],name:'Wärmebild-Fernglas',text:'Wild leuchtet als Wärmequelle – auch nachts.',dinge:{binos:['th']}},
    {id:'waermebild_zf',ast:'optik',col:4,lv:16,fp:3,req:['waermebild'],name:'Wärmebild-Zielfernrohr',text:'Nachtauge TH-15. Nur auf Schwarzwild erlaubt.',dinge:{glasses:['th15']}},
    {id:'o_z312',ast:'optik',col:5,lv:4,fp:1,name:'Glas 3–12×56',text:'Klassisches Absehen 1, viel Licht.',dinge:{glasses:['z312']}},
    {id:'o_z416',ast:'optik',col:5,lv:6,fp:2,req:['o_z312'],name:'Glas 4–16×44',text:'Feines Fadenkreuz für weite Schüsse.',dinge:{glasses:['z416']}},
    {id:'o_z318',ast:'optik',col:5,lv:12,fp:3,req:['o_z416'],name:'Glas 3–18×50',text:'Ballistisches Absehen mit Haltepunkten.',dinge:{glasses:['z318']}},
    {id:'o_z212',ast:'optik',col:6,lv:8,fp:2,req:['o_z312'],name:'Glas 2–12×50',text:'Leuchtpunkt, ein Allroundglas.',dinge:{glasses:['z212']}},
    {id:'o_z2515',ast:'optik',col:6,lv:10,fp:2,req:['o_z212'],name:'Glas 2,5–15×56',text:'Großes Objektiv für den Abendansitz.',dinge:{glasses:['z2515']}},
    // Ausrüstung
    {id:'lampe',ast:'ausr',col:7,lv:2,fp:1,name:'Taschenlampe',text:'Für die Nachsuche im Dunkeln.',dinge:{extras:['lampe']}},
    {id:'zweitwaffe',ast:'ausr',col:7,lv:7,fp:2,name:'Zweitwaffe',text:'Eine zweite Büchse mitnehmen und im Spiel wechseln.'},
    // Fahrzeuge
    {id:'quad',ast:'fahrz',col:8,lv:15,fp:4,name:'Quad',text:'Schnell zwischen Lodge und Kanzeln – aber laut.',dinge:{vehicles:['quad']}},
    // Wildverwertung
    {id:'schlachterei',ast:'verw',col:9,lv:8,fp:2,name:'Schlachterei',text:'Wildbret verarbeiten und verkaufen.',bald:true},
    // Können (kleine Vorteile)
    {id:'k_hand1',ast:'koennen',col:10,lv:3,fp:1,name:'Ruhigere Hand I',text:'Die Waffe wackelt 15 % weniger.',vorteil:['hand',.85]},
    {id:'k_hand2',ast:'koennen',col:10,lv:9,fp:2,req:['k_hand1'],name:'Ruhigere Hand II',text:'Die Waffe wackelt 30 % weniger.',vorteil:['hand',.7]},
    {id:'k_puls1',ast:'koennen',col:11,lv:4,fp:1,name:'Ruhiger Puls I',text:'Der Puls sinkt 30 % schneller.',vorteil:['puls',1.3]},
    {id:'k_puls2',ast:'koennen',col:11,lv:11,fp:2,req:['k_puls1'],name:'Ruhiger Puls II',text:'Der Puls sinkt 70 % schneller.',vorteil:['puls',1.7]},
    {id:'k_leise1',ast:'koennen',col:12,lv:2,fp:1,name:'Leiser gehen I',text:'Deine Schritte sind 15 % leiser.',vorteil:['leise',.85]},
    {id:'k_leise2',ast:'koennen',col:12,lv:8,fp:2,req:['k_leise1'],name:'Leiser gehen II',text:'Deine Schritte sind 30 % leiser.',vorteil:['leise',.7]},
  ];
  const byId=id=>K.find(k=>k.id===id);

  const st=()=>TLMODUS.story||(TLMODUS.story={xp:0,fpExtra:0,erforscht:[],zeit:0,einstieg:0,tut:{i:0,fertig:0}});
  const story=()=>TLMODUS.modus==='story';
  const xp=()=>story()?st().xp:0;
  const level=()=>levelVon(xp());
  const fpAusgegeben=()=>st().erforscht.reduce((s,id)=>{const k=byId(id);return s+(k?k.fp:0)},0);
  const fp=()=>Math.max(0,fpBis(level())+(st().fpExtra||0)-fpAusgegeben());
  const hat=id=>st().erforscht.includes(id);
  // frei: im Story-Modus nur, wenn erforscht. In der Freien Jagd ist alles frei. Unbekannte Namen gelten als frei.
  function frei(id){if(!story())return true;const k=byId(id);if(!k)return true;return hat(id)}
  // Warum kann man den Knoten (noch) nicht erforschen? '' = man kann
  function warumNicht(k){
    if(hat(k.id))return 'erforscht';
    if(k.bald)return 'kommt bald';
    if(level()<k.lv)return 'ab Level '+k.lv;
    const fehlt=(k.req||[]).filter(r=>!hat(r)).map(r=>(byId(r)||{name:r}).name);
    if(fehlt.length)return 'zuerst: '+fehlt.join(', ');
    if(fp()<k.fp)return 'zu wenig Forschungspunkte';
    return '';
  }
  function erforschen(id){const k=byId(id);if(!k||warumNicht(k))return false;st().erforscht.push(id);speichern('forschung');anzeige();return true}
  // Sperre für ein Ding im Laden: null = kaufbar, sonst {lv,name,id,bald}
  function sperre(art,ding){
    if(!story())return null;
    if(art==='ammo'){const t=String(ding).split('_').pop();for(const k of K)if(k.dinge&&k.dinge.ammo&&k.dinge.ammo.includes(t)&&!hat(k.id))return {lv:k.lv,name:k.name,id:k.id,bald:!!k.bald};return null}
    for(const k of K)if(k.dinge&&k.dinge[art]&&k.dinge[art].includes(ding)&&!hat(k.id))return {lv:k.lv,name:k.name,id:k.id,bald:!!k.bald};
    return null;
  }
  // kleiner Vorteil: Faktor (1 = keiner). Der stärkste erforschte Knoten zählt.
  function vorteil(art){if(!story())return 1;let f=1;for(const k of K)if(k.vorteil&&k.vorteil[0]===art&&hat(k.id)){const v=k.vorteil[1];f=art==='puls'?Math.max(f,v):Math.min(f,v)}return f}
  // ---------- XP vergeben ----------
  function xpFuerStueck(a){
    const kind=Object.keys(KINDS).find(k=>KINDS[k]===a.k)||'';
    const grund=XP_WILD[kind]||50,teile=[];let mul=1;
    if(a.rep&&a.rep.bad)return {xp:grund,teile:['Fehlabschuss: nur Grund-XP']};
    const zone=a.rec&&a.rec.zone;
    if(!a.wounded&&['herz','lunge','vital'].includes(zone)){mul+=.5;teile.push('Kammer')}
    else if(!a.wounded&&['head','neck','wirbel'].includes(zone)){mul+=.25;teile.push('sauber')}
    const d=parseInt(a.shotDist||(a.rep&&a.rep.dist)||0,10)||0;
    if(d>=300){mul+=.6;teile.push(d+' m')}else if(d>=200){mul+=.4;teile.push(d+' m')}else if(d>=100){mul+=.2;teile.push(d+' m')}
    return {xp:Math.round(grund*mul),teile};
  }
  function xpGeben(n,grund){
    if(!story()||!(n>0))return;
    const L0=level();st().xp=Math.round(st().xp+n);const L1=level();
    zeigeXp('+'+n+' XP'+(grund?' · '+grund:''));
    if(L1>L0){const neu=fpBis(L1)-fpBis(L0);setTimeout(()=>zeigeXp('Level '+L1+' erreicht! +'+neu+' Forschungspunkte',true),900)}
    speichern('xp');anzeige();
  }
  function levelSetzen(L){L=Math.max(1,Math.min(LV_MAX,L|0));st().xp=XP_AB[L];speichern('test');anzeige()}
  function knotenNeu(k){if(!k||!k.id||byId(k.id))return false;K.push(Object.assign({ast:'verw',col:9,lv:1,fp:1},k));anzeige();return true}
  const tabelle=()=>{const t=[];for(let L=1;L<=LV_MAX;L++)t.push({level:L,xpAb:XP_AB[L],schritt:L>1?XP_AB[L]-XP_AB[L-1]:0,fp:fpBis(L)});return t};
  // ---------- Hilfen ----------
  function speichern(why){try{if(typeof saveSoon==='function')saveSoon(why)}catch(e){}TLMODUS_gast()}
  function anzeige(){try{TLMODUS_anzeige()}catch(e){}}
  function zeigeXp(t,gross){try{TLMODUS_toast(t,gross)}catch(e){}}
  return {story,frei,sperre,vorteil,level,xp,fp,fpBis,hat,erforschen,warumNicht,xpGeben,xpFuerStueck,levelSetzen,knotenNeu,tabelle,
    knoten:K,aeste:AESTE,XP_AB,LV_MAX,XP_WILD,st,byId,oeffnen:()=>TLMODUS_baum(true)};
})();

// Der Waffenladen (shop.html, eigenes Fenster im iframe) fragt über window.parent.TLPROG nach – const hängt nicht von selbst an window
window.TLPROG=TLPROG;window.TLMODUS=TLMODUS;

// ===================== Spielstand: Felder sammeln und übernehmen =====================
{const _c=saveCollect;saveCollect=function(){const s=_c.apply(this,arguments);
  s.spielmodus=TLMODUS.modus||'frei';s.story=TLMODUS.story?JSON.parse(JSON.stringify(TLMODUS.story)):null;s.modusAblage=TLMODUS.ablage||{};return s}}
{const _a=saveApply;saveApply=function(){const r=_a.apply(this,arguments);const b=SAVE.base||{};
  TLMODUS.modus=b.spielmodus==='story'?'story':'frei';TLMODUS.story=b.story||null;TLMODUS.ablage=b.modusAblage||{};return r}}
// Neuer Spielstand (neuer Code, leeres Konto) → Moduswahl
{const _b=saveBegin;saveBegin=function(save,from){const r=_b.apply(this,arguments);if(!save||from==='neu'){TLMODUS.neu=true;TLMODUS.modus=null}return r}}
// Gäste: die drei Felder zusätzlich im Browser
function TLMODUS_gast(){
  if(!SAVE.guest||SAVE.code||!TLMODUS.modus||TLMODUS.wechselt)return;
  const v=JSON.stringify({spielmodus:TLMODUS.modus,story:TLMODUS.story,modusAblage:TLMODUS.ablage});
  if(v!==TLMODUS.letzterGast){TLMODUS.letzterGast=v;ls.set(TLMODUS.gastKey,v)}
}
{const _n=saveNow;saveNow=function(){const r=_n.apply(this,arguments);try{TLMODUS_gast()}catch(e){}return r}}

// ===================== Tor: nach der Anmeldung den Modus klären =====================
{const _f=tlFinish;tlFinish=function(note){
  const args=arguments;
  if(SAVE.guest&&!SAVE.code&&!TLMODUS.modus){
    const g=ls.json(TLMODUS.gastKey);
    if(g&&(g.spielmodus==='frei'||g.spielmodus==='story')){TLMODUS.modus=g.spielmodus;TLMODUS.story=g.story||null;TLMODUS.ablage=g.modusAblage||{};TLMODUS.letzterGast=JSON.stringify(g)}
    else if(window.TL_KNEW||saveHasLegacy())TLMODUS.modus='frei';   // kannte das Spiel schon → Freie Jagd wie bisher
    else TLMODUS.neu=true;
  }
  if(TLMODUS.neu&&!TLMODUS.modus){TLMODUS_wahl(m=>{TLMODUS.neu=false;TLMODUS_start(m);_f.apply(this,args);TLMODUS_nachStart()});return}
  if(!TLMODUS.modus)TLMODUS.modus='frei';
  const r=_f.apply(this,args);TLMODUS_nachStart();return r}}

// Startwerte für einen frisch gewählten Modus (neuer Spielstand)
function TLMODUS_start(m){
  TLMODUS.modus=m;
  if(m==='story'){
    TLMODUS.story={xp:0,fpExtra:0,erforscht:[],zeit:0,einstieg:0,tut:{i:0,fertig:0}};
    // 3.000 $, .308 und einfaches Glas (2–8×42)
    SH=Object.assign(shopFresh(),{money:3000,pair:['r308',null],vehicles:[],extras:[]});shopSave();
    try{applyShop();buildRifle();buildReticle();renderAmmo();renderHud()}catch(e){}
  }else{try{ls.set(typeof TUT_KEY!=='undefined'?TUT_KEY:'ansitz-tut1','1')}catch(e){}}
  TLMODUS_gast();setTimeout(()=>{try{saveNow('modus',true)}catch(e){}},200);
}
function TLMODUS_nachStart(){
  TLMODUS_gast();TLMODUS_anzeige();
  if(TLMODUS.modus==='frei'){try{ls.set(typeof TUT_KEY!=='undefined'?TUT_KEY:'ansitz-tut1','1')}catch(e){}}   // Freie Jagd: kein Tutorial
  if(TLMODUS.modus==='story'&&!(TLPROG.st().tut&&TLPROG.st().tut.fertig)&&typeof STUT_start==='function')setTimeout(STUT_start,1500);   // Jagdschein-Tutorial (js/storytut.js)
}
// ===================== Fenster: Moduswahl =====================
function TLMODUS_wahl(fertig,abbrechen){
  TLMODUS.wahlOffen=true;
  tlShow('<img class="tlLogo" src="img/logo.png" alt="Treeline"><h2>Wie willst du jagen?</h2><p>Jeder Modus hat seinen eigenen Spielstand. Wechseln kannst du später in den Einstellungen – nichts geht verloren.</p>'+
    '<div class="tlmPick"><button id="tlmFrei"><b>Freie Jagd</b><span>Alles ist offen: Waffen, Gläser, Wärmebild und Quad kannst du sofort kaufen. Kein Tutorial – einfach los.</span></button>'+
    '<button id="tlmStory" class="pri"><b>Story-Modus</b><span>Du beginnst mit dem Jagdschein (geführte Einführung). Start mit 3.000 $, der .308 und einem einfachen Glas. Für jedes Stück bekommst du Erfahrung, steigst im Level auf und erforschst neue Ausrüstung.</span></button></div>'+
    (abbrechen?'<button class="tlLink" id="tlmZurueck">Zurück zum Spiel</button>':''));
  const wahl=m=>{TLMODUS.wahlOffen=false;tlHide();fertig(m)};
  tl$('tlmFrei').onclick=()=>wahl('frei');tl$('tlmStory').onclick=()=>wahl('story');
  if(abbrechen)tl$('tlmZurueck').onclick=()=>{TLMODUS.wahlOffen=false;tlHide();paused=false;abbrechen()};
}

// ===================== Moduswechsel (Einstellungen) =====================
// Aktuellen Stand in die Ablage legen, den anderen holen (oder neu anlegen), neu laden.
function TLMODUS_neuerStand(m){
  const s=saveMigrate({v:1,keys:{}});
  s.einstellungen=Object.assign({},cfg,{weapon:'r308',glass:'g8',stock:'holz',map:'insel'});
  s.ausruestung=Object.assign(shopFresh(),{pair:['r308',null],vehicles:[],extras:[]});delete s.ausruestung.money;s.geld=3000;
  s.spielmodus=m;s.story=m==='story'?{xp:0,fpExtra:0,erforscht:[],zeit:0,einstieg:0,tut:{i:0,fertig:0}}:null;s.tutorial=m==='frei'?1:0;
  return s;
}
async function TLMODUS_wechsel(m){
  if(m===TLMODUS.modus||TLMODUS.wechselt)return;
  const alt=TLMODUS.modus||'frei';
  const cur=saveCollect();cur.t=Date.now();
  const park=JSON.parse(JSON.stringify(cur));delete park.modusAblage;
  const ablage=Object.assign({},TLMODUS.ablage||{});ablage[alt]=park;
  const ziel=ablage[m]?JSON.parse(JSON.stringify(ablage[m])):TLMODUS_neuerStand(m);delete ablage[m];
  ziel.spielmodus=m;ziel.modusAblage=ablage;ziel.t=Math.max(Date.now(),(cur.t||0)+1);
  TLMODUS.wechselt=true;SAVE.gateDone=false;   // ab jetzt nichts mehr aus dem laufenden Spiel speichern
  saveApply(ziel);   // Ausrüstung, Geld, Einstellungen, Wegpunkte … in den Browser
  if(SAVE.code){
    ls.set(saveKey(SAVE.code),JSON.stringify(ziel));SAVE.cur=ziel;SAVE.lastBody=saveBody(ziel);SAVE.pending=true;SAVE.gateDone=true;
    try{await saveUpload('modus')}catch(e){}
    SAVE.gateDone=false;
  }else{
    ls.set(TLMODUS.gastKey,JSON.stringify({spielmodus:m,story:ziel.story||null,modusAblage:ablage}));
  }
  if(ziel.tutorial)ls.set(typeof TUT_KEY!=='undefined'?TUT_KEY:'ansitz-tut1','1');else ls.del(typeof TUT_KEY!=='undefined'?TUT_KEY:'ansitz-tut1');
  setTimeout(()=>{try{location.reload()}catch(e){}},600);
}
function TLMODUS_wechselFrage(m){
  const s=document.getElementById('settings');if(s)s.style.display='none';try{draft=null}catch(e){}
  const n={frei:'Freie Jagd',story:'Story-Modus'},hatSchon=!!(TLMODUS.ablage&&TLMODUS.ablage[m]);
  tlShow('<h2>Zu '+n[m]+' wechseln?</h2><p>Dein Spielstand in der '+(TLMODUS.modus==='story'?'Story':'Freien Jagd')+' wird gespeichert und bleibt erhalten.</p>'+
    '<p>'+(hatSchon?'Du machst in '+n[m]+' dort weiter, wo du aufgehört hast.':(m==='story'?'Der Story-Modus startet neu: 3.000 $, .308 und einfaches Glas.':'Die Freie Jagd startet neu mit 3.000 $ – alles ist kaufbar.'))+' Das Spiel lädt danach neu.</p>'+
    '<div class="tlRow"><button id="tlBack">Abbrechen</button><button class="pri" id="tlGo">Wechseln</button></div>');
  tl$('tlBack').onclick=()=>{tlHide();paused=false};
  tl$('tlGo').onclick=()=>{tlBusy(tl$('tlGo'),true,'Wechsle…');TLMODUS_wechsel(m)};
}

// ===================== XP beim Bergen, Spielzeit =====================
function TLMODUS_xpStueck(a){
  if(!a||a.tlmXp||!a.harvested||!TLPROG.story())return;a.tlmXp=1;
  const r=TLPROG.xpFuerStueck(a);TLPROG.xpGeben(r.xp,a.k.name+(r.teile.length?' · '+r.teile.join(' · '):''));
}
{const _c=collectAnimal;collectAnimal=function(a){const r=_c.apply(this,arguments);try{TLMODUS_xpStueck(a)}catch(e){console.warn('XP:',e&&e.message)}return r}}
{const _h=harvest;harvest=function(){const a=typeof harvestA!=='undefined'?harvestA:null;const r=_h.apply(this,arguments);try{TLMODUS_xpStueck(a)}catch(e){}return r}}
setInterval(()=>{try{if(TLPROG.story()&&started&&!paused&&!ended&&!document.hidden)TLPROG.st().zeit=(TLPROG.st().zeit||0)+5}catch(e){}},5000);

// ===================== Kleine Vorteile =====================
{const _s=stanceSway;stanceSway=function(){return _s.apply(this,arguments)*TLPROG.vorteil('hand')}}
{const _u=updatePirsch;updatePirsch=function(dt){
  const f=TLPROG.vorteil('leise'),fahrt=typeof VEHG!=='undefined'&&VEHG.driving;
  if(f<1&&!fahrt)PL.noise/=f;   // Glättung im Spiel läuft auf dem „echten“ Wert …
  const h0=PL.hr,r=_u.apply(this,arguments);
  if(f<1&&!fahrt)PL.noise*=f;   // … das Wild hört nur den leiseren
  const p=TLPROG.vorteil('puls');if(p>1&&PL.hr<h0)PL.hr=Math.max(0,h0-(h0-PL.hr)*p);
  return r}}
// Puls auf dem Hochsitz (dort sinkt er in hud2.js): zusätzlich etwas schneller
setInterval(()=>{try{const p=TLPROG.vorteil('puls');if(p>1&&started&&!paused&&!PL.onFoot&&PL.hr>0)PL.hr=Math.max(0,PL.hr-.04*(p-1)*.25)}catch(e){}},250);

// ===================== Zweitwaffe erst nach Forschung =====================
{const _p=swpPair;swpPair=function(){const p=_p.apply(this,arguments);if(!TLPROG.frei('zweitwaffe'))p[1]=null;return p}}

// ===================== Aussehen (Milchglas) =====================
(()=>{try{const css=document.createElement('style');css.textContent=`
.tlmPick{display:flex;gap:12px;margin-top:14px}
.tlmPick button{flex:1;text-align:left;padding:14px 14px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.07);color:#fff6ea;font:400 15px/1.3 'Barlow Condensed',sans-serif;cursor:pointer}
.tlmPick button b{display:block;font-size:22px;font-weight:600;margin-bottom:6px}
.tlmPick button span{opacity:.85}
.tlmPick button.pri{background:rgba(200,70,31,.5);border-color:rgba(255,255,255,.42)}
#tlmLv{position:absolute;right:9px;top:113px;display:none;align-items:center;gap:6px;padding:3px 7px 3px 6px;border-radius:9px;background:rgba(10,12,10,.62);border:1px solid rgba(255,255,255,.22);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);cursor:pointer;pointer-events:auto;font:700 13px 'Barlow Condensed',sans-serif;color:#fff6ea;z-index:2}
#tlmLv i{display:block;width:44px;height:5px;border-radius:3px;background:rgba(255,255,255,.18);overflow:hidden}
#tlmLv i u{display:block;height:100%;width:0;background:#e9a23b;border-radius:3px}
#tlmLv.fp{border-color:rgba(233,162,59,.9);box-shadow:0 0 8px rgba(233,162,59,.55)}
#tlmToast{position:fixed;left:max(164px,calc(env(safe-area-inset-left) + 164px));top:118px;z-index:6;display:none;padding:6px 12px;border-radius:10px;background:rgba(12,14,12,.6);border:1px solid rgba(255,255,255,.2);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#ffd9a8;font:600 16px 'Barlow Condensed',sans-serif;pointer-events:none;max-width:60vw}
#tlmToast.gross{font-size:21px;color:#fff;border-color:rgba(233,162,59,.9)}
#tlmTree{position:fixed;inset:0;z-index:60;display:none;align-items:stretch;justify-content:center;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 12px max(12px,env(safe-area-inset-left));background:rgba(0,0,0,.28);font-family:'Barlow Condensed',sans-serif;color:#fff6ea}
#tlmTree .tlmWin{position:relative;flex:1;display:flex;flex-direction:column;border-radius:16px;background:rgba(12,14,12,.55);border:1px solid rgba(255,255,255,.18);box-shadow:0 10px 40px rgba(0,0,0,.45);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);overflow:hidden}
.tlmHead{display:flex;align-items:center;gap:14px;padding:10px 14px;border-bottom:1px solid rgba(255,255,255,.12)}
.tlmHead h2{margin:0;font-size:24px;font-weight:600}
.tlmHead .lv{font:700 20px 'Barlow Condensed',sans-serif}
.tlmHead .bar{flex:0 1 220px;height:8px;border-radius:4px;background:rgba(255,255,255,.15);overflow:hidden}.tlmHead .bar u{display:block;height:100%;background:#e9a23b}
.tlmHead .xpT{font-size:14px;opacity:.75;white-space:nowrap}
.tlmHead .fpT{margin-left:auto;padding:4px 10px;border-radius:9px;border:1px solid rgba(233,162,59,.7);background:rgba(233,162,59,.15);font-size:17px;font-weight:600;white-space:nowrap}
.tlmHead button,.tlmZoom button{min-width:44px;height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.07);color:#fff6ea;font:600 22px 'Barlow Condensed',sans-serif;cursor:pointer}
.tlmView{position:relative;flex:1;overflow:hidden;touch-action:none;cursor:grab}
.tlmInner{position:absolute;left:0;top:0;transform-origin:0 0}
.tlmInner svg{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
.tlmAst{position:absolute;top:8px;height:30px;line-height:30px;text-align:center;font-size:17px;font-weight:600;letter-spacing:.02em;color:#ffd9a8;border-bottom:1px solid rgba(255,217,168,.35)}
.tlmRow{position:absolute;left:0;height:1px;background:rgba(255,255,255,.07)}.tlmRow b{position:absolute;left:6px;top:-9px;font-size:13px;font-weight:600;opacity:.45}
.tlmRow.ich{background:rgba(233,162,59,.6)}.tlmRow.ich b{opacity:1;color:#e9a23b}
.tlmK{position:absolute;width:132px;height:52px;box-sizing:border-box;padding:5px 8px;border-radius:10px;border:1px solid rgba(255,255,255,.22);background:rgba(30,32,28,.82);font-size:15px;line-height:1.1;cursor:pointer;overflow:hidden}
.tlmK b{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tlmK small{display:block;font-size:12.5px;opacity:.75;margin-top:3px}
.tlmK.ok{background:rgba(70,110,45,.72);border-color:rgba(159,220,140,.75)}
.tlmK.kann{border-color:#e9a23b;box-shadow:0 0 0 1px #e9a23b,0 0 12px rgba(233,162,59,.6)}
.tlmK.zu{opacity:.55}
.tlmK.bald{border-style:dashed;opacity:.6}
.tlmK.sel{outline:2px solid #fff;outline-offset:2px}
.tlmZoom{position:absolute;right:12px;bottom:12px;display:flex;flex-direction:column;gap:8px;z-index:2}
.tlmCard{position:absolute;left:12px;bottom:12px;width:min(380px,calc(100% - 90px));display:none;padding:12px 14px;border-radius:14px;background:rgba(12,14,12,.72);border:1px solid rgba(255,255,255,.2);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);z-index:2}
.tlmCard h3{margin:0 0 4px;font-size:21px;font-weight:600}.tlmCard p{margin:4px 0;font-size:15px;line-height:1.3;opacity:.88}
.tlmCard .info{font-size:14px;color:#ffd9a8}
.tlmCard button{margin-top:8px;min-height:46px;padding:0 18px;border-radius:12px;border:1px solid rgba(255,255,255,.42);background:rgba(200,70,31,.6);color:#fff6ea;font:600 18px 'Barlow Condensed',sans-serif;cursor:pointer}
.tlmCard button:disabled{opacity:.45;background:rgba(255,255,255,.06)}
#tlmSet{margin-bottom:18px;padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,.1)}#tlmSetT{font-size:15px;opacity:.85;margin:2px 0 8px}
#tlmTestBtn{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:12px;z-index:8;display:block;padding:6px 12px;border-radius:10px;background:rgba(47,111,176,.55);border:1px solid rgba(255,255,255,.3);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;font:700 14px 'Barlow Condensed',sans-serif;cursor:pointer}
#tlmXpBtn{position:fixed;left:calc(max(12px,env(safe-area-inset-left)) + 62px);bottom:12px;z-index:8;display:block;padding:6px 14px;border-radius:10px;background:rgba(60,150,70,.6);border:1px solid rgba(255,255,255,.35);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;font:700 15px 'Barlow Condensed',sans-serif;cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation}
#tlmXpIn{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:54px;z-index:62;display:none;flex-direction:column;gap:8px;width:280px;padding:12px;border-radius:14px;background:rgba(12,14,12,.62);border:1px solid rgba(255,255,255,.2);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:#fff6ea;font:600 16px 'Barlow Condensed',sans-serif}
#tlmXpIn .r{display:flex;gap:6px}#tlmXpIn input,#tlmXpIn button{min-height:42px;border-radius:9px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.08);color:#fff6ea;font:600 16px 'Barlow Condensed',sans-serif}
#tlmXpIn input{flex:1;width:0;text-align:center;background:rgba(0,0,0,.35)}#tlmXpIn button{padding:0 12px}#tlmXpOk{background:rgba(60,150,70,.55)!important}
#tlmTest{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:54px;z-index:61;display:none;flex-direction:column;gap:8px;width:280px;padding:12px;border-radius:14px;background:rgba(12,14,12,.62);border:1px solid rgba(255,255,255,.2);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:#fff6ea;font:400 14px 'Barlow Condensed',sans-serif}
#tlmTest h3{margin:0;font-size:18px;font-weight:600}#tlmTest .st{opacity:.8;font-size:14px}
#tlmTest .r{display:flex;gap:6px}
#tlmTest button,#tlmTest input{flex:1;min-height:38px;border-radius:9px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.08);color:#fff6ea;font:600 15px 'Barlow Condensed',sans-serif;cursor:pointer}
#tlmTest input{flex:0 0 56px;text-align:center;background:rgba(0,0,0,.35)}
#tlmTest button.warn{background:rgba(200,70,31,.45)}
`;document.head.appendChild(css)}catch(e){}})();

// ===================== Level-Anzeige an der kleinen Karte =====================
function TLMODUS_anzeige(){
  let b=document.getElementById('tlmLv');const mm=document.getElementById('mmBox');
  if(!b&&mm){b=document.createElement('div');b.id='tlmLv';b.innerHTML='<span id="tlmLvT">Lv 1</span><i><u id="tlmLvB"></u></i>';mm.appendChild(b);
    b.addEventListener('pointerdown',e=>{e.stopPropagation()});
    b.addEventListener('click',e=>{e.stopPropagation();TLMODUS_baum(true)})}
  const st=TLPROG.story();
  if(b){b.style.display=st?'flex':'none';
    if(st){const L=TLPROG.level(),x=TLPROG.xp(),a=TLPROG.XP_AB[L],n=TLPROG.XP_AB[L+1];
      document.getElementById('tlmLvT').textContent='Lv '+L;
      document.getElementById('tlmLvB').style.width=(n?Math.min(100,(x-a)/(n-a)*100):100).toFixed(0)+'%';
      b.classList.toggle('fp',TLPROG.knoten.some(k=>!TLPROG.warumNicht(k)))}}
  TLMODUS_setRender();
  const tr=document.getElementById('tlmTree');if(tr&&tr.style.display==='flex')TLMODUS_baumMalen();
  TLMODUS_testRender();
}
function TLMODUS_toast(t,gross){
  let e=document.getElementById('tlmToast');if(!e){e=document.createElement('div');e.id='tlmToast';document.body.appendChild(e)}
  e.textContent=t;e.className=gross?'gross':'';e.style.display='block';clearTimeout(TLMODUS.toastT);TLMODUS.toastT=setTimeout(()=>{e.style.display='none'},gross?4200:3000);
}

// ===================== Forschungsbaum (Fenster mit Wischen und Zoomen) =====================
const TLMODUS_B={x:0,y:0,s:.7,sel:null,W:0,H:0,COLW:150,ROWH:66,TOP:56,LEFT:46};
function TLMODUS_baum(auf){
  let o=document.getElementById('tlmTree');
  if(!o){
    o=document.createElement('div');o.id='tlmTree';
    o.innerHTML='<div class="tlmWin"><div class="tlmHead"><h2>Forschung</h2><span class="lv" id="tlmHLv"></span><span class="bar"><u id="tlmHBar"></u></span><span class="xpT" id="tlmHXp"></span><span class="fpT" id="tlmHFp"></span><button id="tlmClose" aria-label="Schließen">✕</button></div>'+
      '<div class="tlmView" id="tlmView"><div class="tlmInner" id="tlmInner"></div><div class="tlmZoom"><button id="tlmZin">+</button><button id="tlmZout">−</button></div><div class="tlmCard" id="tlmCard"></div></div></div>';
    document.body.appendChild(o);
    document.getElementById('tlmClose').onclick=()=>TLMODUS_baum(false);
    document.getElementById('tlmZin').onclick=()=>TLMODUS_zoom(1.25);
    document.getElementById('tlmZout').onclick=()=>TLMODUS_zoom(.8);
    TLMODUS_wisch(document.getElementById('tlmView'));
  }
  if(!auf){o.style.display='none';if(TLMODUS.baumPause===false)paused=false;return}
  TLMODUS.baumPause=paused;paused=true;o.style.display='flex';
  TLMODUS_baumMalen();
  // Anfangsansicht: aktuelles Level im Blick
  const v=document.getElementById('tlmView'),B=TLMODUS_B,vw=v.clientWidth,vh=v.clientHeight;
  B.s=Math.max(.72,Math.min(1,vw/B.W));B.x=Math.max(0,(vw-B.W*B.s)/2);   // gut lesbar am iPad, der Rest per Wischen / „−“
  const yL=B.TOP+(TLPROG.level()-1)*B.ROWH;B.y=Math.min(0,Math.max(vh-B.H*B.s-20,vh*.35-yL*B.s));
  B.sel=null;document.getElementById('tlmCard').style.display='none';TLMODUS_setzen();
}
function TLMODUS_setzen(){const B=TLMODUS_B,i=document.getElementById('tlmInner');if(i)i.style.transform='translate('+B.x.toFixed(1)+'px,'+B.y.toFixed(1)+'px) scale('+B.s.toFixed(3)+')'}
function TLMODUS_zoom(f,cx,cy){
  const B=TLMODUS_B,v=document.getElementById('tlmView');if(cx==null){cx=v.clientWidth/2;cy=v.clientHeight/2}
  const s=Math.max(.35,Math.min(2.2,B.s*f));B.x=cx-(cx-B.x)*s/B.s;B.y=cy-(cy-B.y)*s/B.s;B.s=s;TLMODUS_setzen();
}
function TLMODUS_baumMalen(){
  const B=TLMODUS_B,P=TLPROG,L=P.level(),i=document.getElementById('tlmInner');if(!i)return;
  const ncol=Math.max(...P.knoten.map(k=>k.col))+1;B.W=B.LEFT+ncol*B.COLW+10;B.H=B.TOP+P.LV_MAX*B.ROWH+10;
  const pos=k=>({x:B.LEFT+k.col*B.COLW+(B.COLW-132)/2,y:B.TOP+(k.lv-1)*B.ROWH+7});
  let h='<svg width="'+B.W+'" height="'+B.H+'">';
  for(const k of P.knoten){const b=pos(k);
    const reqs=(k.req||[]).map(P.byId).filter(Boolean);
    if(!reqs.length){const ast=P.aeste.find(a=>a.id===k.ast);h+='<line x1="'+(b.x+66)+'" y1="40" x2="'+(b.x+66)+'" y2="'+b.y+'" stroke="rgba(255,217,168,.22)" stroke-width="2" stroke-dasharray="4 5"/>'}
    for(const r of reqs){const a=pos(r),ok=P.hat(r.id),x1=a.x+66,y1=a.y+52,x2=b.x+66,y2=b.y,my=(y1+y2)/2;
      h+='<path d="M'+x1+' '+y1+' C'+x1+' '+my+' '+x2+' '+my+' '+x2+' '+y2+'" fill="none" stroke="'+(ok?'rgba(159,220,140,.85)':'rgba(255,255,255,.35)')+'" stroke-width="'+(ok?3:2)+'"/>'}}
  h+='</svg>';
  for(let l=1;l<=P.LV_MAX;l++)h+='<div class="tlmRow'+(l===L?' ich':'')+'" style="top:'+(B.TOP+(l-1)*B.ROWH)+'px;width:'+B.W+'px"><b>'+(l===L?'Lv '+l+' · du':'Lv '+l)+'</b></div>';
  for(const a of P.aeste){const x=B.LEFT+a.cols[0]*B.COLW+6,w=(a.cols[1]-a.cols[0]+1)*B.COLW-12;h+='<div class="tlmAst" style="left:'+x+'px;width:'+w+'px">'+a.name+'</div>'}
  for(const k of P.knoten){const b=pos(k),w=P.warumNicht(k);
    const cls=w==='erforscht'?'ok':w===''?'kann':k.bald?'bald':w.indexOf('ab Level')===0?'zu':'';
    const sub=w==='erforscht'?'✓ erforscht':w===''?'Erforschen · '+k.fp+' FP':k.bald?'kommt bald':w.indexOf('ab Level')===0?'🔒 ab Level '+k.lv:k.fp+' FP · Lv '+k.lv;
    h+='<div class="tlmK '+cls+(B.sel===k.id?' sel':'')+'" data-k="'+k.id+'" style="left:'+b.x+'px;top:'+b.y+'px"><b>'+tlEsc(k.name)+'</b><small>'+tlEsc(sub)+'</small></div>'}
  i.innerHTML=h;i.style.width=B.W+'px';i.style.height=B.H+'px';
  const x=P.xp(),a=P.XP_AB[L],n=P.XP_AB[L+1];
  document.getElementById('tlmHLv').textContent='Level '+L;
  document.getElementById('tlmHBar').style.width=(n?Math.min(100,(x-a)/(n-a)*100):100).toFixed(0)+'%';
  document.getElementById('tlmHXp').textContent=n?x.toLocaleString('de-DE')+' / '+n.toLocaleString('de-DE')+' XP':x.toLocaleString('de-DE')+' XP · höchstes Level';
  document.getElementById('tlmHFp').textContent=P.fp()+' Forschungspunkte';
  if(B.sel)TLMODUS_karte(B.sel);
}
function TLMODUS_karte(id){
  const P=TLPROG,k=P.byId(id),c=document.getElementById('tlmCard');if(!k){c.style.display='none';return}
  TLMODUS_B.sel=id;const w=P.warumNicht(k);
  const req=(k.req||[]).map(r=>(P.byId(r)||{name:r}).name);
  c.innerHTML='<h3>'+tlEsc(k.name)+'</h3><p>'+tlEsc(k.text||'')+'</p><p class="info">Ab Level '+k.lv+' · '+k.fp+' Forschungspunkt'+(k.fp===1?'':'e')+(req.length?' · baut auf: '+tlEsc(req.join(', ')):'')+'</p>'+
    (w==='erforscht'?'<p class="info">✓ Erforscht'+(k.dinge?' – jetzt im Laden kaufbar':'')+'</p>':'<button id="tlmDo"'+(w?' disabled':'')+'>'+(w?tlEsc(w.charAt(0).toUpperCase()+w.slice(1)):'Erforschen ('+k.fp+' FP)')+'</button>');
  c.style.display='block';
  const b=document.getElementById('tlmDo');if(b&&!w)b.onclick=()=>{if(P.erforschen(id)){TLMODUS_toast(k.name+' erforscht'+(k.dinge?' – jetzt im Laden':''),true)}};
  document.querySelectorAll('#tlmInner .tlmK').forEach(e=>e.classList.toggle('sel',e.dataset.k===id));
}
// Wischen (ein Finger / Maus), Zoomen (zwei Finger / Mausrad), Antippen eines Knotens
function TLMODUS_wisch(v){
  const pts=new Map();let start=null,moved=0,pinch=null;
  v.addEventListener('pointerdown',e=>{if(e.target.closest('.tlmZoom,.tlmCard'))return;v.setPointerCapture&&v.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===1){start={x:e.clientX,y:e.clientY,bx:TLMODUS_B.x,by:TLMODUS_B.y,t:e.target};moved=0}
    if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),s:TLMODUS_B.s};moved=99}});
  v.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const B=TLMODUS_B,r=v.getBoundingClientRect();
    if(pts.size>=2&&pinch){const [a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y);TLMODUS_zoom(pinch.s*d/pinch.d/B.s,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);return}
    if(start){const dx=e.clientX-start.x,dy=e.clientY-start.y;moved=Math.max(moved,Math.hypot(dx,dy));if(moved>6){B.x=start.bx+dx;B.y=start.by+dy;TLMODUS_setzen()}}});
  const up=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);
    if(pts.size===0){if(start&&moved<=6){const k=start.t&&start.t.closest&&start.t.closest('.tlmK');if(k)TLMODUS_karte(k.dataset.k);else{document.getElementById('tlmCard').style.display='none';TLMODUS_B.sel=null;document.querySelectorAll('#tlmInner .tlmK.sel').forEach(e=>e.classList.remove('sel'))}}start=null;pinch=null}};
  v.addEventListener('pointerup',up);v.addEventListener('pointercancel',up);
  v.addEventListener('wheel',e=>{e.preventDefault();const r=v.getBoundingClientRect();TLMODUS_zoom(e.deltaY<0?1.12:.89,e.clientX-r.left,e.clientY-r.top)},{passive:false});
}

// ===================== Einstellungen: Abschnitt „Spielmodus“ =====================
(()=>{try{
  const sp=document.querySelector('#settings .sp');if(!sp)return;
  const box=document.createElement('div');box.id='tlmSet';
  box.innerHTML='<h3>Spielmodus</h3><div id="tlmSetT"></div><div class="sRow"><button class="sec" id="tlmSetW"></button><button class="sec" id="tlmSetB">Forschungsbaum</button></div>';
  const sv=document.getElementById('svBox');sp.insertBefore(box,sv?sv.nextSibling:sp.firstChild);
  document.getElementById('tlmSetW').addEventListener('click',()=>TLMODUS_wechselFrage(TLMODUS.modus==='story'?'frei':'story'));
  document.getElementById('tlmSetB').addEventListener('click',()=>{const s=document.getElementById('settings');if(s)s.style.display='none';try{draft=null}catch(e){}paused=false;TLMODUS_baum(true)});
}catch(e){console.warn('Spielmodus-Einstellungen:',e&&e.message)}})();
function TLMODUS_setRender(){
  const t=document.getElementById('tlmSetT');if(!t)return;const st=TLMODUS.modus==='story';
  t.textContent=st?'Story-Modus · Level '+TLPROG.level()+' · '+TLPROG.xp().toLocaleString('de-DE')+' XP · '+TLPROG.fp()+' Forschungspunkte':'Freie Jagd · alles offen';
  const w=document.getElementById('tlmSetW');if(w)w.textContent=st?'Zur Freien Jagd wechseln':'Zum Story-Modus wechseln';
  const b=document.getElementById('tlmSetB');if(b)b.style.display=st?'inline-block':'none';
}
{const _rs=renderSettings;renderSettings=function(){const r=_rs.apply(this,arguments);try{TLMODUS_setRender()}catch(e){}return r}}

// ===================== Test-Menü (nur im Test-Kanal test-modi/) =====================
function TLMODUS_testRender(){
  const s=document.getElementById('tlmTestSt');if(!s)return;
  s.textContent=(TLMODUS.modus==='story'?'Story · Lv '+TLPROG.level()+' · '+TLPROG.xp()+' XP · '+TLPROG.fp()+' FP':'Freie Jagd')+' · '+(typeof SH!=='undefined'&&SH?fmtD(SH.money):'');
  const t=document.getElementById('tlmTestTut');if(t&&typeof STUT!=='undefined'){const T=TLMODUS.story&&TLMODUS.story.tut;t.textContent=T&&T.fertig?'· fertig':STUT.on?'· Schritt '+(STUT.i+1)+' ('+STUT_STEPS[STUT.i].id+')':'· aus'}
}
if(window.TL_TESTKANAL==='modi')(()=>{try{
  const btn=document.createElement('button');btn.id='tlmTestBtn';btn.textContent='Test';document.body.appendChild(btn);
  const p=document.createElement('div');p.id='tlmTest';
  p.innerHTML='<h3>Test-Menü (nur Test-Kanal)</h3><div class="st" id="tlmTestSt"></div>'+
    '<div class="r"><button data-t="xp100">XP +100</button><button data-t="xp1000">XP +1000</button></div>'+
    '<div class="r"><input id="tlmTestLv" type="number" min="1" max="20" value="15"><button data-t="lv">Level setzen</button></div>'+
    '<div class="r"><button data-t="fp">Forschungspunkte +5</button></div>'+
    '<div class="r"><button data-t="alles">Alles erforschen</button><button data-t="null">Forschung zurücksetzen</button></div>'+
    '<div class="r"><button data-t="geld">Geld +10.000 $</button></div>'+
    '<div class="st">Jagdschein-Tutorial <span id="tlmTestTut"></span></div>'+
    '<div class="r"><button data-t="tutZ">◀ Schritt</button><button data-t="tutV">Schritt ▶</button></div>'+
    '<div class="r"><button data-t="tutNeu">Tutorial neu</button><button data-t="tutFertig">Tutorial fertig</button></div>'+
    '<div class="r"><button data-t="wahl">Moduswahl neu</button></div>'+
    '<div class="r"><button data-t="reset" class="warn">Spielstand zurücksetzen</button></div>';
  document.body.appendChild(p);
  // +XP: Tippen = +500 XP, lange drücken = Zahl eingeben
  const xb=document.createElement('button');xb.id='tlmXpBtn';xb.textContent='+XP';document.body.appendChild(xb);
  const xi=document.createElement('div');xi.id='tlmXpIn';xi.innerHTML='<b>XP eingeben</b><div class="r"><input id="tlmXpN" type="number" min="1" step="50" value="1000"><button id="tlmXpOk">Geben</button><button id="tlmXpX">✕</button></div>';document.body.appendChild(xi);
  ['pointerdown','touchstart','click'].forEach(ev=>xi.addEventListener(ev,e=>e.stopPropagation()));
  let xT=0,xLang=false;
  xb.addEventListener('pointerdown',e=>{e.stopPropagation();xLang=false;clearTimeout(xT);xT=setTimeout(()=>{xLang=true;xi.style.display='flex';const n=document.getElementById('tlmXpN');n.focus();n.select()},600)});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>xb.addEventListener(ev,()=>clearTimeout(xT)));
  xb.addEventListener('click',e=>{e.stopPropagation();if(xLang){xLang=false;return}if(TLMODUS.modus!=='story'){TLMODUS_toast('Nur im Story-Modus');return}TLPROG.xpGeben(500,'Test');TLMODUS_anzeige()});
  xb.addEventListener('contextmenu',e=>e.preventDefault());
  const xGo=()=>{const n=Math.round(+document.getElementById('tlmXpN').value||0);xi.style.display='none';if(TLMODUS.modus!=='story'){TLMODUS_toast('Nur im Story-Modus');return}if(n>0){TLPROG.xpGeben(n,'Test');TLMODUS_anzeige()}};
  document.getElementById('tlmXpOk').addEventListener('click',xGo);document.getElementById('tlmXpX').addEventListener('click',()=>{xi.style.display='none'});
  document.getElementById('tlmXpN').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')xGo();if(e.key==='Escape')xi.style.display='none'});
  ['pointerdown','touchstart'].forEach(ev=>{btn.addEventListener(ev,e=>e.stopPropagation());p.addEventListener(ev,e=>e.stopPropagation())});
  btn.addEventListener('click',e=>{e.stopPropagation();p.style.display=p.style.display==='flex'?'none':'flex';TLMODUS_testRender()});
  const nurStory=()=>{if(TLMODUS.modus!=='story'){TLMODUS_toast('Nur im Story-Modus');return false}return true};
  p.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const t=b.dataset.t,P=TLPROG;
    if(t==='xp100'&&nurStory())P.xpGeben(100,'Test');
    if(t==='xp1000'&&nurStory())P.xpGeben(1000,'Test');
    if(t==='lv'&&nurStory()){P.levelSetzen(+document.getElementById('tlmTestLv').value||1);TLMODUS_toast('Level '+P.level()+' gesetzt')}
    if(t==='fp'&&nurStory()){P.st().fpExtra=(P.st().fpExtra||0)+5;saveSoon('test');TLMODUS_toast('+5 Forschungspunkte')}
    if(t==='alles'&&nurStory()){P.st().erforscht=P.knoten.filter(k=>!k.bald).map(k=>k.id);saveSoon('test');TLMODUS_toast('Alles erforscht')}
    if(t==='null'&&nurStory()){P.st().erforscht=[];P.st().fpExtra=0;saveSoon('test');TLMODUS_toast('Forschung zurückgesetzt')}
    if(t==='tutZ'||t==='tutV'){if(nurStory()){if(!STUT.on){TLMODUS_toast('Tutorial läuft nicht – „Tutorial neu“');return}STUT_go(STUT.i+(t==='tutV'?1:-1),{setup:true})}}
    if(t==='tutNeu'&&nurStory()){p.style.display='none';P.st().tut={i:0,fertig:0};STUT.on=false;STUT_start();TLMODUS_toast('Tutorial beginnt neu')}
    if(t==='tutFertig'&&nurStory()){p.style.display='none';if(!STUT.on&&P.st().tut&&P.st().tut.fertig){TLMODUS_toast('Tutorial ist schon fertig');return}STUT_fertig();if(!P.st().tut.geborgen&&P.level()<2)P.levelSetzen(2);TLMODUS_toast('Tutorial übersprungen (nur Test)')}
    if(t==='geld'){earn(10000);saveSoon('test');TLMODUS_toast('+10.000 $')}
    if(t==='wahl'){p.style.display='none';TLMODUS_wahl(m=>{if(m===TLMODUS.modus){paused=false;TLMODUS_toast('Modus bleibt: '+(m==='story'?'Story':'Freie Jagd'));return}TLMODUS_wechsel(m)},()=>{})}
    if(t==='reset'){if(!b.dataset.c){b.dataset.c=1;b.textContent='Wirklich? Nochmal tippen';return}
      TLMODUS.wechselt=true;SAVE.gateDone=false;
      // nur die Schlüssel des Test-Kanals (Präfix tlmodi:) löschen
      const raw=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf('tlmodi:')===0)raw.push(k.slice(7))}
      for(const k of raw)localStorage.removeItem(k);
      try{const rs=[];for(let i=0;i<sessionStorage.length;i++){const k=sessionStorage.key(i);if(k&&k.indexOf('tlmodi:')===0)rs.push(k.slice(7))}for(const k of rs)sessionStorage.removeItem(k)}catch(x){}
      TLMODUS_toast('Spielstand gelöscht – lädt neu',true);setTimeout(()=>location.reload(),700)}
    TLMODUS_anzeige()});
}catch(e){console.warn('Test-Menü:',e&&e.message)}})();
