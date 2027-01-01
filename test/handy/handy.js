'use strict';
// ===================== Handy: Betriebssystem (Sperrbild, Startseite, Apps, Meldungen) =====================
// Ein globaler Name: HANDY. Öffentlich: HANDY.auf(), HANDY.zu(), HANDY.meldung(text,app), HANDY.foto().
(()=>{
const H=HANDY,Q=H.quellen,I=H.zeichen;
const B=720,HOCH=360;            // logische Bildschirmgröße (wird als Ganzes vergrößert)
const APPS=[['wind','Wind','#3f6f86'],['wetter','Wetter','#4a6a9a'],['jagd','Jagdzeiten','#5b7d3c'],['kameras','Wildkameras','#6b5a43','kamera_wild'],['telefon','Telefon','#3e7a5c'],
  ['bestellen','Bestellen','#9a6a2c'],['kamera','Kamera','#55585a'],['galerie','Galerie','#7a4f6a'],['aufgaben','Foto-Aufgaben','#8a4a37']];
H.apps=H.apps||{};
// ---------- Stand ----------
const neuerStand=()=>({geld:5000,meldungen:[],nacht:'auto',akku:87,nr:1,bestellungen:[],korb:{},termine:[],nachrichten:[],kameras:null,geschafft:{},anrufe:[]});
const S=Object.assign(neuerStand(),Q.laden()||{});H.stand=S;
const sichern=()=>Q.speichern(S);H.sichern=sichern;
H.zahlen=b=>{if(b>S.geld)return false;S.geld-=b;sichern();return true};
H.gutschreiben=b=>{S.geld+=b;sichern()};
H.fmt=n=>Math.round(n).toLocaleString('de-DE')+' $';
H.esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// ---------- Oberfläche ----------
let root,schirm,flaeche,rahmen,toastEl;
const O={offen:false,ansicht:'sperre',app:null,unter:null,stapel:[],gross:false};H.ui=O;
function bau(){if(root)return;
  root=document.createElement('div');root.id='handyUi';root.innerHTML=
   '<div class="hSchirm" hidden><div class="hStatus"><span class="hUhr"></span><span class="hDatum"></span><span class="hFrei"></span><span class="hEmpfang" title="Empfang"></span><span class="hAkku"></span></div><div class="hFlaeche"></div></div>'+
   '<div class="hRand" hidden><button class="hAussen" data-h="senken">'+I('senken')+'<span>In der Hand halten</span></button><button class="hAussen" data-h="zu">'+I('zu')+'<span>Wegstecken</span></button></div>';
  document.body.appendChild(root);schirm=root.querySelector('.hSchirm');flaeche=root.querySelector('.hFlaeche');rahmen=root.querySelector('.hRand');
  root.addEventListener('click',klick);
  schirm.addEventListener('wheel',e=>{for(let el=e.target;el&&el!==schirm;el=el.parentElement)if(el.scrollWidth>el.clientWidth+4&&el.scrollHeight<=el.clientHeight+4){el.scrollLeft+=e.deltaY||e.deltaX;e.preventDefault();break}},{passive:false});wischen(schirm);
  for(const t of ['pointerdown','wheel','touchstart'])root.addEventListener(t,e=>e.stopPropagation(),{passive:true})}
// Größe und Lage: exakt über dem Bildschirm des 3D-Geräts
function lage(){const vw=innerWidth,vh=innerHeight,s=Math.min((vw-40)/B,(vh-70)/HOCH,1.7),sk=Math.max(Math.min(s,1.7),Math.min((vw-24)/B,(vh-16)/HOCH,1));
  const oben=Math.round((vh-HOCH*sk)/2+(vh-HOCH*sk>110?0:-Math.max(0,(vh-HOCH*sk)/2-6)));
  return {s:sk,w:B*sk,h:HOCH*sk,l:Math.round((vw-B*sk)/2),t:oben}}
H.lage=lage;
function setzeLage(){if(!schirm)return;const L=lage();schirm.style.transform='translate('+L.l+'px,'+L.t+'px) scale('+L.s+')';H.geraet&&H.geraet.neuLage()}
// ---------- Seiten ----------
const uhrText=()=>Q.uhr(Q.zeit.min);
function empfang(){const n=Q.welt.empfang();return '<span class="hBalken">'+[1,2,3,4].map(i=>'<i class="'+(i<=n?'an':'')+'" style="height:'+(4+i*3)+'px"></i>').join('')+'</span>'+(n<=1?'<small>schwach</small>':'')}
function status(){if(!schirm)return;
  const t=(sel,h)=>{const e=schirm.querySelector(sel);if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}};
  t('.hUhr',uhrText());t('.hDatum',Q.datumText(Q.heute()));t('.hFrei','');t('.hEmpfang',empfang());
  t('.hAkku','<span class="hBat"><i style="width:'+S.akku+'%"></i></span>'+S.akku+' %')}
const nachtAn=()=>S.nacht==='an'||(S.nacht==='auto'&&Q.welt.licht().hell<.35);H.nachtAn=nachtAn;
function meldungsListe(max){const L=S.meldungen.slice(-max).reverse();
  return L.length?L.map(m=>'<button class="hMeld'+(m.neu?' neu':'')+'" data-h="meld" data-id="'+m.id+'">'+I(appZeichen(m.app))+'<span><b>'+H.esc(appName(m.app))+'</b> '+H.esc(m.text)+'</span><small>'+Q.uhr(m.absMin)+'</small></button>').join(''):'<p class="hLeer">Keine Meldungen</p>'}
const appName=k=>(APPS.find(a=>a[0]===k)||[0,'Treeline'])[1];
const appZeichen=k=>{const a=APPS.find(a=>a[0]===k);return a?(a[3]||a[0]):'start'};
function sperrbild(){const a=Q.heute(),d=Q.datum(a);
  return '<div class="hSperre"><div class="hGross"><div class="hZeit">'+uhrText()+'</div><div class="hTag">'+Q.wochentag(a)+', '+d.tag+'. '+Q.MON[d.monat-1]+' · Jahr '+d.jahr+'</div>'+
    '<button class="hKnopf breit" data-h="entsperren">Entsperren</button><small>oder nach oben wischen</small></div><div class="hListe">'+meldungsListe(4)+'</div></div>'}
function startseite(){const neu=k=>S.meldungen.filter(m=>m.neu&&m.app===k).length;
  return '<div class="hStart"><div class="hRaster">'+APPS.map(([k,n,f,z])=>'<button class="hApp" data-h="app" data-k="'+k+'"><span class="hIcon" style="--f:'+f+'">'+I(z||k)+(neu(k)?'<em>'+neu(k)+'</em>':'')+'</span><span>'+n+'</span></button>').join('')+
    '<button class="hApp" data-h="nacht"><span class="hIcon" style="--f:#2e2f3a">'+I('mond')+'</span><span>Nacht: '+({auto:'auto',an:'an',aus:'aus'})[S.nacht]+'</span></button></div>'+
    '<div class="hFuss"><span>Guthaben <b>'+H.fmt(S.geld)+'</b></span><button class="hKnopf" data-h="sperren">Sperren</button></div></div>'}
function appSeite(){const a=H.apps[O.app],r=a.zeige(O.unter)||{};
  if(r.ganz)return '<div class="hAppSeite ganz '+(r.klasse||'')+'">'+r.html+'</div>';
  return '<div class="hAppSeite '+(r.klasse||'')+'"><header><button class="hKnopf rund" data-h="zurueck" aria-label="Zurück">'+I('zurueck')+'</button><h2>'+H.esc(r.titel||appName(O.app))+'</h2><div class="hKopf">'+(r.kopf||'')+'</div><button class="hKnopf rund" data-h="start" aria-label="Startseite">'+I('start')+'</button></header><main>'+r.html+'</main></div>'}
let anim='';
function zeichne(){if(!schirm||!O.offen)return;
  const alt=flaeche.querySelector('main'),sc=alt?[...flaeche.querySelectorAll('[data-scroll]')].map(e=>[e.dataset.scroll,e.scrollTop,e.scrollLeft]):[];
  schirm.classList.toggle('nacht',nachtAn());schirm.classList.toggle('sucher',!O.klingelt&&O.ansicht==='app'&&O.app==='kamera');
  let h=O.klingelt?anrufSeite():O.ansicht==='sperre'?sperrbild():O.ansicht==='start'?startseite():appSeite();
  flaeche.innerHTML='<div class="hSeite '+anim+'">'+h+'</div>';anim='';
  for(const [k,v,l] of sc){const e=flaeche.querySelector('[data-scroll="'+k+'"]');if(e){e.scrollTop=v;e.scrollLeft=l}}
  status();
  if(O.ansicht==='app'&&!O.klingelt){const a=H.apps[O.app];a.danach&&a.danach(flaeche,O.unter)}
  H.geraet&&H.geraet.schirmNeu()}
H.neu=zeichne;
function geh(ansicht,app,unter,art){if(O.app&&H.apps[O.app]&&H.apps[O.app].weg&&(app!==O.app||ansicht!=='app'))H.apps[O.app].weg();
  O.ansicht=ansicht;O.app=app||null;O.unter=unter==null?null:unter;anim=art||'vor';zeichne()}
H.zeigeApp=(k,unter)=>{O.stapel=[];geh('app',k,unter,'vor');for(const m of S.meldungen)if(m.app===k)m.neu=false;sichern();zeichne()};
H.unter=u=>{O.stapel.push(O.unter);geh('app',O.app,u,'vor')};
function zurueck(){if(O.klingelt)return;if(O.ansicht==='app'){const a=H.apps[O.app];if(a.zurueck&&a.zurueck())return zeichne();
    if(O.stapel.length)return geh('app',O.app,O.stapel.pop(),'rueck');return geh('start',null,null,'rueck')}
  if(O.ansicht==='start')return geh('sperre',null,null,'rueck')}
H.zurueck=zurueck;
function klick(e){const t=e.target.closest('[data-h],[data-a]');if(!t||t.disabled)return;const h=t.dataset.h;
  if(t.dataset.a!=null&&O.ansicht==='app'){const a=H.apps[O.app];a.aktion&&a.aktion(t.dataset.a,t.dataset,t);return}
  if(h==='entsperren')geh('start');else if(h==='sperren')geh('sperre',null,null,'rueck');else if(h==='zurueck')zurueck();else if(h==='start'){O.stapel=[];geh('start',null,null,'rueck')}
  else if(h==='app')H.zeigeApp(t.dataset.k);
  else if(h==='meld'){const m=S.meldungen.find(m=>m.id==t.dataset.id);if(m){m.neu=false;sichern();if(APPS.some(a=>a[0]===m.app)){H.zeigeApp(m.app);if(m.ziel)H.unter(typeof m.ziel==='object'?Object.assign({},m.ziel):m.ziel)}else geh('start')}}
  else if(h==='nacht'){S.nacht={auto:'an',an:'aus',aus:'auto'}[S.nacht];sichern();zeichne()}
  else if(h==='zu')H.zu();else if(h==='senken')H.senken();
  else if(h==='annehmen'){const a=O.klingelt;O.klingelt=null;klingelAus();H.apps.telefon.annehmen(a)}
  else if(h==='ablehnen'){const a=O.klingelt;O.klingelt=null;klingelAus();H.apps.telefon.verpasst(a);zeichne()}}
function wischen(el){let p=null;
  el.addEventListener('pointerdown',e=>{p=e.target.closest('input,.hKeinWisch')?null:{x:e.clientX,y:e.clientY,t:performance.now()}});
  el.addEventListener('pointerup',e=>{if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y,dt=performance.now()-p.t;p=null;if(dt>700)return;
    const s=lage().s,weit=60*s,ax=Math.abs(dx),ay=Math.abs(dy);
    if(O.ansicht==='sperre'&&dy<-weit&&ay>ax){schluck();geh('start')}
    else if(O.ansicht==='app'&&ax>weit&&ax>ay*1.5){const a=H.apps[O.app];schluck();if(!(a.wisch&&a.wisch(dx>0?-1:1,O.unter)))if(dx>0)zurueck()}});
  // nach einem Wisch darf kein Klick auslösen
  let bis=0;const schluck=()=>{bis=performance.now()+120};el.addEventListener('click',e=>{if(performance.now()<bis){e.stopPropagation();e.preventDefault()}},true)}
// ---------- Meldungen ----------
function toast(text,wichtig){if(!toastEl){toastEl=document.createElement('button');toastEl.id='handyToast';toastEl.onclick=()=>H.auf();document.body.appendChild(toastEl)}
  toastEl.innerHTML=I('telefon')+'<span>'+H.esc(text)+'</span><b>Handy öffnen (H)</b>';toastEl.classList.add('an');clearTimeout(toastEl.t);if(!wichtig)toastEl.t=setTimeout(()=>toastEl.classList.remove('an'),4200)}
const toastWeg=()=>toastEl&&toastEl.classList.remove('an');
H.meldung=function(text,app,ziel){const m={id:S.nr++,ziel:ziel||null,text:String(text),app:app||'',absMin:Q.absMin(),neu:true};S.meldungen.push(m);if(S.meldungen.length>30)S.meldungen.shift();sichern();
  if(!O.offen||!O.gross)toast(appName(m.app)+': '+m.text);
  if(O.offen){if(O.ansicht==='app'&&O.app===m.app){m.neu=false;zeichne()}else if(O.ansicht!=='app')zeichne();else banner(m)}
  H.geraet&&H.geraet.schirmNeu();return m.id};
function banner(m){const b=document.createElement('div');b.className='hBanner';b.innerHTML=I(appZeichen(m.app))+'<span><b>'+H.esc(appName(m.app))+'</b> '+H.esc(m.text)+'</span>';
  schirm.querySelector('.hBanner')?.remove();schirm.appendChild(b);setTimeout(()=>b.remove(),3500)}
// ---------- Anruf ----------
let ton=null;
function klingelAn(){klingelAus();const AC=window.AudioContext||window.webkitAudioContext;if(!AC||!navigator.userActivation||!navigator.userActivation.hasBeenActive)return;
  try{const c=new AC(),piep=()=>{for(const [v,f] of [[0,660],[.22,880]]){const o=c.createOscillator(),g=c.createGain();o.frequency.value=f;g.gain.value=.05;o.connect(g).connect(c.destination);o.start(c.currentTime+v);o.stop(c.currentTime+v+.16)}};piep();ton={c,i:setInterval(piep,1400)}}catch(e){}}
function klingelAus(){if(S.klingelt&&!O.klingelt){S.klingelt=null;sichern()}if(ton){clearInterval(ton.i);ton.c.close().catch(()=>{});ton=null}clearTimeout(klingelZeit)}
let klingelZeit=0;
H.klingeln=function(a){if(O.klingelt)return;if(H.apps.telefon.imGespraech())return H.apps.telefon.verpasst(a);O.klingelt=a;S.klingelt={von:a.von,name:a.name};sichern();klingelAn();
  klingelZeit=setTimeout(()=>{if(O.klingelt===a){O.klingelt=null;klingelAus();toastWeg();H.apps.telefon.verpasst(a);zeichne()}},20000);
  if(O.offen){if(!O.gross)H.gross();zeichne()}else toast(a.name+' ruft an …',true)};
const anrufSeite=()=>'<div class="hAnruf"><div class="hKreis">'+I('telefon')+'</div><h2>'+H.esc(O.klingelt.name)+'</h2><p>ruft an …</p><div class="hReihe"><button class="hKnopf rot" data-h="ablehnen">Ablehnen</button><button class="hKnopf gruen" data-h="annehmen">Annehmen</button></div></div>';
// ---------- Auf, zu, halten ----------
H.auf=function(){bau();toastWeg();if(O.offen){if(!O.gross)H.gross();return}
  O.offen=true;O.gross=false;O.stapel=[];if(O.ansicht!=='sperre'){O.ansicht='sperre';O.app=null;O.unter=null}
  H.geraet.holen(()=>{if(O.offen)H.gross()});H.onWechsel&&H.onWechsel()};
H.gross=function(){if(!O.offen)return;O.gross=true;toastWeg();H.geraet.nah(()=>{if(!O.offen||!O.gross)return;schirm.hidden=false;rahmen.hidden=false;setzeLage();anim='auf';zeichne()});H.onWechsel&&H.onWechsel()};
H.senken=function(){if(!O.offen)return;if(O.app&&H.apps[O.app].weg)H.apps[O.app].weg();if(O.ansicht==='app'&&O.app==='kamera'){O.ansicht='start';O.app=null}
  O.gross=false;schirm.hidden=true;rahmen.hidden=true;H.geraet.fern();if(O.klingelt)toast(O.klingelt.name+' ruft an …',true);H.onWechsel&&H.onWechsel()};
H.zu=function(){if(!O.offen)return;if(O.app&&H.apps[O.app].weg)H.apps[O.app].weg();O.offen=false;O.gross=false;O.ansicht='sperre';O.app=null;O.stapel=[];
  if(O.klingelt){const a=O.klingelt;O.klingelt=null;klingelAus();H.apps.telefon.verpasst(a)}
  H.apps.telefon&&H.apps.telefon.auflegen();schirm.hidden=true;rahmen.hidden=true;H.geraet.weg();H.onWechsel&&H.onWechsel()};
H.umschalten=()=>{if(O.offen&&!O.gross&&(O.klingelt||H.geraet.lage==='haelt'))H.gross();else if(O.offen)H.zu();else H.auf()};
H.foto=opt=>H.apps.kamera.ausloesen(opt);
// jedes Bild, nachdem die Welt gezeichnet ist (nur solange das Handy draußen ist)
Object.defineProperty(H,'aktiv',{get:()=>!!(H.geraet&&H.geraet.aktiv)});
H.takt=dt=>{if(H.aktiv)H.geraet.takt(dt)};
H.zeichnen=()=>{if(!H.aktiv)return;H.geraet.zeichnen();H.apps.kamera&&H.apps.kamera.sucher()};
H.init=o=>{bau();H.host=o;if(S.klingelt){const a=S.klingelt;S.klingelt=null;H.apps.telefon.verpasst(a)}return H.geraet.init(o)};
H.tippe=(x,y)=>{if(O.offen&&!O.gross&&H.geraet.trifft(x,y)){H.gross();return true}return false};
// ---------- Zeit: Termine, Lieferungen, Anzeige (nur bei Änderung neu) ----------
let zuletzt='',stundeAlt=-1;
Q.onZeit(()=>{const jetzt=Q.absMin();
  for(const n in H.apps)H.apps[n].zeit&&H.apps[n].zeit(jetzt);
  const k=Math.floor(jetzt)+'|'+Q.welt.empfang()+'|'+nachtAn();if(k===zuletzt)return;const neuerModus=zuletzt.split('|')[2]!==String(nachtAn());zuletzt=k;
  S.akku=Math.max(8,87-Math.floor((jetzt%1440)/40));
  if(!O.offen)return;
  const st=Math.floor(jetzt/60),neueStunde=st!==stundeAlt;stundeAlt=st;
  if(neuerModus||(neueStunde&&!O.klingelt&&(O.ansicht!=='app'||['wind','wetter','jagd'].includes(O.app))))zeichne();else{status();const z=flaeche.querySelector('.hZeit');if(z)z.textContent=uhrText()}H.geraet&&H.geraet.schirmNeu()});
addEventListener('resize',()=>{if(O.offen&&O.gross)setzeLage();else H.geraet&&H.geraet.neuLage()});
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||/input|textarea|select/i.test(e.target.tagName||''))return;
  if(e.code==='KeyH'){e.preventDefault();H.umschalten()}else if(e.key==='Escape'&&O.offen){e.preventDefault();if(O.gross&&O.ansicht!=='sperre')zurueck();else H.zu()}});
addEventListener('pagehide',sichern);
// Daten fürs gezeichnete Sperrbild in der Hand
H.sperrDaten=()=>({anruf:O.klingelt?O.klingelt.name:null,uhr:uhrText(),datum:Q.datumText(Q.heute(),true)+' · Jahr '+Q.zeit.jahr,meld:S.meldungen.slice(-4).reverse().map(m=>appName(m.app)+': '+m.text),nacht:nachtAn(),akku:S.akku,empfang:Q.welt.empfang()});
H.zuruecksetzen=()=>{Object.assign(S,neuerStand());sichern()};
})();
