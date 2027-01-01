'use strict';
// ===================== Testseite: Steuerung, Testleiste, Schleife =====================
const SEITE=(()=>{
const H=HANDY,Q=H.quellen,$=s=>document.querySelector(s),W=WELT;
const cv=W.renderer.domElement;$('#game').appendChild(cv);
let leisteAn=true;
// ---------- Umsehen (Ziehen auf der Welt), Joystick, Tasten ----------
let zeiger=null;
cv.addEventListener('pointerdown',e=>{zeiger={id:e.pointerId,x:e.clientX,y:e.clientY,weit:0};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!zeiger||e.pointerId!==zeiger.id)return;const dx=e.clientX-zeiger.x,dy=e.clientY-zeiger.y;zeiger.x=e.clientX;zeiger.y=e.clientY;zeiger.weit+=Math.abs(dx)+Math.abs(dy);if(!(H.ui.offen&&H.ui.gross))W.umsehen(dx,dy)});
cv.addEventListener('pointerup',e=>{if(zeiger&&zeiger.weit<8)H.tippe(e.clientX,e.clientY);zeiger=null});cv.addEventListener('pointercancel',()=>zeiger=null);
const stick=$('#stick'),knauf=stick.firstElementChild;let sid=null;
const stickZu=e=>{if(e&&e.pointerId!==sid)return;sid=null;W.G.x=W.G.y=0;knauf.style.transform=''};
stick.addEventListener('pointerdown',e=>{sid=e.pointerId;stick.setPointerCapture(sid);zieh(e)});
function zieh(e){if(e.pointerId!==sid)return;const r=stick.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/40,y=(e.clientY-r.top-r.height/2)/40;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}W.G.x=x;W.G.y=y;knauf.style.transform='translate('+x*32+'px,'+y*32+'px)'}
stick.addEventListener('pointermove',zieh);stick.addEventListener('pointerup',stickZu);stick.addEventListener('pointercancel',stickZu);
addEventListener('keydown',e=>{W.taste[e.code]=true});addEventListener('keyup',e=>{W.taste[e.code]=false});addEventListener('blur',()=>{for(const k in W.taste)W.taste[k]=false;stickZu()});
document.addEventListener('gesturestart',e=>e.preventDefault());
addEventListener('resize',()=>{W.renderer.setSize(innerWidth,innerHeight);W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix()});
// ---------- Testleiste ----------
const s=()=>Q.sonne(Q.zeit.monat);
const uhrAuf=min=>{Q.setzeZeit({min})};
function monat(n){let {jahr,monat,tag}=Q.zeit;monat+=n;if(monat>12){monat=1;jahr++}if(monat<1){monat=12;jahr=Math.max(1,jahr-1)}Q.setzeZeit({jahr,monat,tag:Math.min(tag,Q.TAGE[monat-1])})}
const TEST={
  tag:()=>uhrAuf(11*60+20),abend:()=>uhrAuf(s().unter-5),nacht:()=>uhrAuf(23*60+10),
  mm:()=>monat(-1),mp:()=>monat(1),tagw:()=>Q.weiter(1440),
  anruf:()=>H.apps.telefon.eingehend(),sms:()=>H.apps.telefon.testNachricht(),
  bild:()=>{H.apps.kameras.neuesBild()},
  lief:()=>{if(!H.apps.bestellen.kommtAn())H.meldung('Es ist gerade nichts bestellt.','bestellen')},
  neu:()=>{if(!confirm('Testseite zurücksetzen? Guthaben, Fotos und Meldungen werden gelöscht.'))return;H.zuruecksetzen();localStorage.removeItem('handytest-v1');indexedDB.deleteDatabase('handytest-fotos');removeEventListener('pagehide',H.sichern);location.reload()},
  aus:()=>{leisteAn=false;anzeigen()},ein:()=>{leisteAn=true;anzeigen()},
  panel:()=>{$('#leiste').classList.toggle('auf')}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-test]');if(!b)return;const k=b.dataset.test;TEST[k]();if(k!=='panel'&&H.ui.gross)$('#leiste').classList.remove('auf');anzeigen();b.blur()});
function anzeigen(){const gross=H.ui.offen&&H.ui.gross;document.body.classList.toggle('gross',gross);document.body.classList.toggle('ohneLeiste',!leisteAn);
  const m=Q.datum(Q.heute());$('#wann').textContent=Q.datumText(Q.heute())+' · '+Q.uhr(Q.zeit.min);
  $('#sitzBtn').style.display=(W.nahSitz()||W.PL.sitz)&&!gross?'flex':'none';$('#sitzBtn').textContent=W.PL.sitz?'Abbaumen':'Aufbaumen'}
$('#handyBtn').onclick=e=>{H.umschalten();e.currentTarget.blur()};$('#sitzBtn').onclick=()=>{W.aufbaumen();anzeigen()};
H.onWechsel=()=>{if(!H.ui.gross)$('#leiste').classList.remove('auf');anzeigen()};
Q.onZeit(anzeigen);
// Spielzeit: eine Spielminute alle 2,5 Sekunden
let n=0;setInterval(()=>{if(document.hidden)return;Q.weiter(1);if(++n%6===0)H.sichern()},2500);
setInterval(()=>{if(!document.hidden)anzeigen()},400);
// ---------- Schleife ----------
let last=0;const R=W.renderer;
function bild(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;const gross=H.ui.offen&&H.ui.gross;
  W.takt(dt,!gross);H.takt(dt);R.setViewport(0,0,innerWidth,innerHeight);R.setScissorTest(false);R.clear();R.render(W.scene,W.camera);H.zeichnen()}
function lauf(t){if(!SEITE.halt)requestAnimationFrame(lauf);bild(t)}
(async()=>{try{await H.init({renderer:R,scene:W.scene,camera:W.camera,neuZeichnen:()=>bild(last)});await W.wildHolen();$('#lade').style.display='none';SEITE.bereit=true}
  catch(e){console.error(e);$('#lade').textContent='Laden hat nicht geklappt. Bitte die Seite neu laden.'}})();
anzeigen();requestAnimationFrame(lauf);
return {TEST,bild:()=>bild(last),bereit:false,halt:false};
})();
