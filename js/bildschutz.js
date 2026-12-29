'use strict';
// ===================== Bildschutz: die 3D-Welt darf nie schwarz bleiben (29.12.2026) =====================
// Ein globaler Name: BILDSCHUTZ. Lädt vor grafikauto.js.
// 1. Grafik verloren (iPad: wenig Speicher, andere App): anhalten, Stand sichern, Hinweis; kommt sie zurück, alles neu aufbauen
//    (auch die selbst gezeichneten Bilder); kommt sie nach 3 s nicht, lädt die Seite einmal selbst neu und setzt am selben Ort fort.
// 2. Vor jedem Bild: Renderziel und Kamera prüfen (ein Fehler irgendwo darf nicht alle weiteren Bilder umlenken).
// 3. Fehlerbericht: die letzten Verluste und Fehler mit Uhrzeit, Ort und Auslöser (nur bis zum Schließen der Seite, sessionStorage).
const BILDSCHUTZ=(()=>{
const WARTE=3000,SPERRE=120000,JE=25,LOG='treeline-bildlog',ORT='treeline-bildort',NEU='treeline-bildneu';
const ses={get:k=>{try{return JSON.parse(sessionStorage.getItem(k))}catch(e){return null}},set:(k,v)=>{try{sessionStorage.setItem(k,JSON.stringify(v))}catch(e){}},weg:k=>{try{sessionStorage.removeItem(k)}catch(e){}}};
let L=ses.get(LOG)||[],verloren=false,wartet=0,vorPause=false,hinweis=null,versteckt=0,zurueck=-1e9,gut=null;
const uhr=()=>new Date().toLocaleTimeString('de-DE');
const ort=()=>{try{return (window.TL_REVIER?'Revier':'Insel')+' x '+Math.round(PL.x)+' z '+Math.round(PL.z)+(typeof JL!=='undefined'?', '+JL.name()+', '+clockText():'')}catch(e){return '?'}};
// Womit war man gerade beschäftigt?
function lage(){const t=[];try{
  if(document.hidden)t.push('Spiel im Hintergrund');else if(performance.now()-zurueck<8000)t.push('gerade aus anderer App zurück');
  if(typeof FZ!=='undefined'&&FZ.driving)t.push('am Fahren ('+FZ.driving.t.name+')');
  if(typeof HANDY!=='undefined'&&HANDY.ui&&HANDY.ui.offen)t.push('Handy offen');
  if(typeof KLEIDUNG!=='undefined'&&KLEIDUNG.offen)t.push('Kleiderschrank offen');
  if(document.getElementById('shopOv')&&document.getElementById('shopOv').style.display==='block')t.push('Laden offen');
  }catch(e){}return t.join(', ')||'beim Spielen'}
function notiere(art,text){const e={t:uhr(),art,text:String(text).slice(0,300),ort:ort(),lage:lage()},l=L[L.length-1];
  if(l&&l.art===art&&l.text===e.text){l.mal=(l.mal||1)+1;l.t=e.t}else L.push(e);if(L.length>JE)L=L.slice(-JE);ses.set(LOG,L)}
addEventListener('error',e=>{if(e.message)notiere('Fehler',e.message+(e.filename?' ('+e.filename.split('/').pop()+':'+e.lineno+')':''))});
addEventListener('unhandledrejection',e=>notiere('Fehler',(e.reason&&e.reason.message)||e.reason));
{const _e=console.error.bind(console);console.error=function(){try{notiere('Fehler',[].map.call(arguments,a=>a&&a.message?a.message:String(a)).join(' '))}catch(e){}return _e.apply(null,arguments)}}
const bericht=()=>'Treeline Fehlerbericht '+new Date().toLocaleString('de-DE')+'\n'+navigator.userAgent+'\n'+
  (L.length?L.slice().reverse().map(e=>e.t+'  '+e.art+(e.mal?' ('+e.mal+'×)':'')+': '+e.text+'\n    Ort: '+e.ort+' · '+e.lage).join('\n'):'Keine Grafik-Verluste und keine Fehler seit dem Öffnen.');
// ---------- Hinweis ----------
function zeige(text,knopf){if(!hinweis){hinweis=document.createElement('div');hinweis.id='bsHinweis';
    hinweis.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:99998;display:none;flex-direction:column;gap:12px;align-items:center;max-width:80vw;padding:18px 24px;border-radius:16px;background:rgba(12,14,12,.82);border:1px solid rgba(255,255,255,.22);color:#fff6ea;font:600 19px "Barlow Condensed",system-ui,sans-serif;text-align:center';
    document.body.appendChild(hinweis)}
  hinweis.textContent=text;
  if(knopf){const b=document.createElement('button');b.type='button';b.textContent='Neu laden';b.style.cssText='min-height:44px;padding:0 22px;border-radius:12px;border:1px solid rgba(255,255,255,.35);background:rgba(200,70,31,.75);color:#fff;font:700 18px "Barlow Condensed",system-ui,sans-serif';b.onclick=()=>neuLaden(true);hinweis.appendChild(b)}
  hinweis.style.display='flex'}
const hinweisWeg=()=>{if(hinweis)hinweis.style.display='none'};
// ---------- Verloren und wieder da ----------
function weg(wie){if(verloren)return;verloren=true;wartet=0;vorPause=paused;paused=true;notiere('Grafik verloren',wie);
  try{if(typeof saveNow==='function'&&typeof started!=='undefined'&&started&&SAVE.gateDone)saveNow('grafik',true)}catch(e){console.warn('Sichern',e)}
  zeige('Bild wird wiederhergestellt')}
// Alles neu, was nur in der Grafikkarte lag
function aufbauen(){
  const tu=(was,f)=>{try{f()}catch(e){notiere('Fehler','Wiederaufbau '+was+': '+e.message)}};
  tu('Ziel',()=>renderer.setRenderTarget(null));
  tu('Schatten',()=>{if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}renderer.shadowMap.needsUpdate=true});
  tu('Wärmebild',()=>{if(typeof THERM!=='undefined'&&THERM.rt){THERM.rt.dispose();THERM.rt=null}});
  tu('Revier-Bilder',()=>{if(typeof REVIER!=='undefined'&&REVIER.WELTB&&REVIER.WELTB.neuBacken)REVIER.WELTB.neuBacken()});
  tu('Schweiß',()=>{if(typeof SCHWARM!=='undefined')SCHWARM.sig=''});
  tu('Grafikstufe',()=>{if(typeof GAUTO!=='undefined')GAUTO.anwenden()});
  tu('Größe',()=>resize())}
function wieder(){if(!verloren)return;verloren=false;aufbauen();paused=vorPause;hinweisWeg();notiere('Grafik zurück','alles neu aufgebaut')}
const cv=renderer.domElement;
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();weg('vom Gerät weggenommen')});
cv.addEventListener('webglcontextrestored',()=>setTimeout(wieder,0));   // erst nach three.js, das seinen Zustand selbst neu anlegt
// ---------- Notfall: Seite neu laden und am selben Ort weiterspielen (höchstens einmal in 2 Minuten) ----------
function merkeOrt(){try{if(typeof started==='undefined'||!started)return;const f=typeof FZ!=='undefined'&&FZ.driving;
  ses.set(ORT,{t:Date.now(),x:PL.x,z:PL.z,yaw,pitch,fuss:PL.onFoot,cur:typeof ISLE!=='undefined'?ISLE.cur:null,fz:f?{id:f.id,x:f.x,z:f.z,h:f.h}:null})}catch(e){}}
function neuLaden(vonHand){const letzt=ses.get(NEU)||0;
  if(!vonHand&&Date.now()-letzt<SPERRE){zeige('Das Bild kommt nicht zurück.',true);return false}
  ses.set(NEU,Date.now());notiere('Neu geladen',vonHand?'Knopf gedrückt':'Grafik kam nicht zurück');merkeOrt();
  try{if(SAVE.gateDone)saveNow('grafik',true)}catch(e){}
  // im echten Spiel nicht noch einmal nach dem Modus fragen (js/moduswahl.js)
  try{const m=window.TL_REVIER?'revier':TLMODUS.modus;if(SAVE.code&&m)sessionStorage.setItem('treeline-weiter',JSON.stringify({z:m,c:SAVE.code}))}catch(e){}
  setTimeout(()=>location.reload(),150);return true}
setInterval(()=>{if(document.hidden)return;
  if(!verloren){if(renderer.getContext().isContextLost())weg('vom Gerät weggenommen');return}
  if(!renderer.getContext().isContextLost()){wieder();return}
  wartet+=250;if(wartet===WARTE)neuLaden(false)},250);
// ---------- Nach der Rückkehr aus einer anderen App: ist wirklich ein Bild da? ----------
// Ein Punkt in bekannter Farbe wird gezeichnet und im selben Takt zurückgelesen (Helligkeit taugt nicht: Nacht ist fast schwarz)
function probe(){const gl=renderer.getContext();if(gl.isContextLost())return false;
  renderer.setRenderTarget(null);const c=renderer.getClearColor(new THREE.Color()),a=renderer.getClearAlpha(),p=new Uint8Array(4);
  renderer.setScissorTest(true);renderer.setScissor(0,0,1,1);renderer.setClearColor(0xff00ff,1);renderer.clear(true,false,false);
  gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);
  renderer.setClearColor(c,a);renderer.clear(true,false,false);renderer.setScissorTest(false);
  return p[0]>200&&p[1]<60&&p[2]>200}
function pruefen(){if(document.hidden)return;try{resize();if(!probe()){weg('nach der Rückkehr kein Bild')}}catch(e){notiere('Fehler','Bildprüfung: '+e.message)}}
const sicht=()=>{if(document.hidden){versteckt=performance.now();return}if(!versteckt)return;versteckt=0;zurueck=performance.now();setTimeout(pruefen,600)};
addEventListener('visibilitychange',sicht);addEventListener('pageshow',()=>{zurueck=performance.now();setTimeout(pruefen,600)});
// ---------- Vor jedem Bild ----------
function vorBild(){
  if(renderer.getRenderTarget()!==null){renderer.setRenderTarget(null);notiere('Renderziel','war noch umgelenkt – zurückgesetzt');if(typeof GAUTO!=='undefined')GAUTO.anwenden()}
  if(typeof started==='undefined'||!started)return;
  const P=cam.position,w=[PL.x,PL.z,yaw,pitch,fov,P.x,P.y,P.z];
  if(w.every(Number.isFinite)){gut=w;return}
  notiere('Kamera','ungültiger Wert ('+w.map(v=>Number.isFinite(v)?'ok':v).join(' ')+')');
  const g=gut||[0,0,0,0,60,0,20,0];PL.x=g[0];PL.z=g[1];yaw=g[2];pitch=g[3];fov=g[4];P.set(g[5],g[6],g[7]);cam.fov=g[4];cam.updateProjectionMatrix();
  try{if(!Number.isFinite(kick))kick=0;if(!Number.isFinite(swayBoost))swayBoost=0;if(typeof FZ!=='undefined'&&FZ.driving){const f=FZ.driving;for(const k of ['x','z','h','y','pitch','roll','v'])if(!Number.isFinite(f[k]))f[k]=k==='x'?g[0]:k==='z'?g[1]:0;vehApply(f)}}catch(e){}}
{const _l=loop;loop=function(){
  try{vorBild();return _l.apply(this,arguments)}
  catch(e){notiere('Fehler','Bild: '+e.message);if(!BILDSCHUTZ.fehler)console.warn(BILDSCHUTZ.fehler=e);requestAnimationFrame(loop)}}}   // das Spiel bleibt nie stehen
// ---------- Nach dem Neuladen: am selben Ort weiter ----------
{const o=ses.get(ORT);if(o){ses.weg(ORT);if(Date.now()-o.t<180000){const t0=Date.now();let bereit=0,mal=0;const iv=setInterval(()=>{
  try{if(Date.now()-t0>180000){clearInterval(iv);return}
    if(typeof started==='undefined'||!started){const b=document.getElementById('goP');if(b&&!b.disabled&&b.offsetParent&&SAVE.gateDone)b.click();return}
    if(!SAVE.gateDone||!HS.ready||(window.TL_REVIER&&!(REVIER.WELTB&&REVIER.WELTB.erst)))return;
    if(o.fz){const f=FZ.by[o.fz.id];if(f&&!f.ready){vehSync();return}}
    if(!bereit)bereit=Date.now();if(Date.now()-bereit<3000)return;   // erst wenn der Spielstart seinen eigenen Platz gesetzt hat
    if(o.fz){const f=FZ.by[o.fz.id];if(!f||!f.ready||!f.owned)return;f.x=o.fz.x;f.z=o.fz.z;f.h=o.fz.h;f.v=0;vehPose(1,f);PL.onFoot=true;PL.x=o.fz.x;PL.z=o.fz.z;document.body.classList.add('walk');vehMount(f)}
    else if(o.fuss){PL.onFoot=true;PL.x=o.x;PL.z=o.z;yaw=o.yaw;pitch=o.pitch;document.body.classList.add('walk');cam.position.set(o.x,heightAt(o.x,o.z)+1.68,o.z);scatterGrass(o.x,o.z,52,grassFilter);placeSun(o.x,o.z)}
    else if(o.cur!=null){ISLE.cur=o.cur;isleSetup()}
    if((o.fz||o.fuss)&&Math.hypot(PL.x-o.x,PL.z-o.z)>6&&++mal<4){bereit=Date.now();return}
    clearInterval(iv);notiere('Weiter','am selben Ort fortgesetzt')}catch(e){clearInterval(iv);notiere('Fehler','Fortsetzen: '+e.message)}},700)}}}
return {notiere,bericht,probe,get liste(){return L},get verloren(){return verloren}}})();
