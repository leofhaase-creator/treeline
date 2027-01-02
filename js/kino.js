'use strict';
// ===================== Kino-Modus für Videoaufnahmen (kino.html) =====================
// Kein Menü und kein Link im Spiel führt hierher. Eine Datei, zwei Rollen:
//   Hülle (kino.html): Startseite, Countdown, schwarzer Rand, Markenbild, „Fertig“. Das 9:16-Feld ist ein iframe.
//   Bild (iframe): das ganze Spiel (index.html wird zur Laufzeit geholt, so passt es zum Stand daneben) plus die Szenen.
// Nichts wird gespeichert: Der Speicher im Bild ist nur ein Arbeitsspeicher; Server und Wildkamera-Datenbank sind gesperrt.
(()=>{
// ---------- Vorspann im Bild: läuft vor allen Spieldateien ----------
function kinoVorspann(){
  const M=new Map(),S=Storage.prototype,k=x=>String(x);
  S.getItem=function(x){return M.has(k(x))?M.get(k(x)):null};S.setItem=function(x,v){M.set(k(x),String(v))};
  S.removeItem=function(x){M.delete(k(x))};S.clear=function(){M.clear()};S.key=function(i){return [...M.keys()][i]??null};
  Object.defineProperty(S,'length',{configurable:true,get(){return M.size}});
  const nein=()=>Promise.reject(new Error('Kino: kein Server'));
  const fremd=u=>{try{const a=new URL(String(u&&u.url||u),document.baseURI);return /supabase|\/rest\/v1|\/auth\/v1|\/functions\/v1/.test(a.href)||(a.protocol.startsWith('http')&&a.origin!==parent.location.origin)}catch(e){return true}};
  const f=window.fetch;window.fetch=function(u,o){return fremd(u)||(o&&o.method&&o.method!=='GET')?nein():f.apply(this,arguments)};
  const xo=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u){if(m!=='GET'||fremd(u))throw new Error('Kino: kein Server');return xo.apply(this,arguments)};
  navigator.sendBeacon=()=>false;window.WebSocket=function(){throw new Error('Kino: kein Server')};window.BroadcastChannel=undefined;
  try{Object.defineProperty(window,'indexedDB',{configurable:true,value:undefined})}catch(e){}
  // alles, was zu den Lautsprechern geht, zusätzlich mitschneiden können (für „Szene als Datei sichern“)
  if(window.AudioNode){const c=AudioNode.prototype.connect;AudioNode.prototype.connect=function(z){const r=c.apply(this,arguments);
    try{if(z&&z===this.context.destination&&this.context.createMediaStreamDestination){const x=this.context;x.kinoTon=x.kinoTon||x.createMediaStreamDestination();c.call(this,x.kinoTon);window.KINO_TON=x.kinoTon}}catch(e){}return r}}
}
// ---------- Rolle „Bild“ bauen ----------
async function bildHtml(cfg){
  let s=await (await fetch('index.html',{cache:'no-cache'})).text();
  // Test-Zusätze des Testordners weglassen
  s=s.replace(/<script>window\.TL_TESTORDNER=true;[\s\S]*?<\/script>/,'');
  s=s.replace(/<script src="test\/js\/(testhilfen|ruckler|trophaeenraum|hegetest|testende)\.js"><\/script>\s*/g,'');
  const test=/src="test\/js\//.test(s),js=test?'test/js/':'js/';
  const vor='<script>('+kinoVorspann.toString()+')();window.TL_TESTORDNER=true;'+(test?'window.TL_BASIS="test/";':'')+
    'window.TL_KINO='+JSON.stringify(cfg)+';window.TL_REVIER=true;window.TL_PRAEFIX="";</script>';
  // Basis absolut setzen: Im srcdoc-Bild lädt Safari/Chrome sonst vorab falsche Pfade
  const basis=new URL(test?'../':'.',location.href).href;
  s=s.replace('<base href="../">','');
  s=s.replace('<head>',()=>'<head><base href="'+basis+'">'+vor);
  const i=s.lastIndexOf('</body>');
  return s.slice(0,i)+'<script src="'+js+'kino.js"></script>\n'+s.slice(i);
}
if(window.TL_KINO){bild();return}
huelle();

// ===================== Hülle =====================
// Startseite, Countdown, Markenbild und „Fertig“ liegen über dem Bild-iframe. Alles, was aufgenommen wird, liegt im 9:16-Feld.
function huelle(){
  const REIHE=[3,1,2,7,12,6,9,14,4,10,13,5,15,11];   // Reihenfolge beim Abspielen: starke Bilder zuerst
  const OHNE_DATEI=[2,7,15];                          // Optik und Infrarot liegen als HTML über dem Bild und wären nicht in der Datei
  const css=document.createElement('style');css.textContent=`
  #kFeld{position:fixed;overflow:hidden;font-family:-apple-system,system-ui,sans-serif;color:#fff6ea}
  #kStart,#kZahl,#kEnde{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:rgba(10,8,6,.94);text-align:center;padding:16px;box-sizing:border-box}
  #kStart{justify-content:flex-start;overflow-y:auto;-webkit-overflow-scrolling:touch}
  #kFeld button{font:600 17px -apple-system,system-ui,sans-serif;color:#fff6ea;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.22);border-radius:12px;padding:12px 10px;cursor:pointer}
  #kFeld button.gross{font-size:22px;padding:18px 10px;background:#a83d18;border-color:#d4672f;width:100%}
  #kFeld button:disabled{opacity:.35}
  #kFeld .reihe{display:flex;gap:8px;width:100%}
  #kListe{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}
  #kListe div{display:flex;flex-direction:column;gap:4px}#kListe button{font-size:15px}#kListe button.datei{font-size:12px;padding:6px;opacity:.75}
  #kZahl{background:#000;font-size:26vh;font-weight:700}#kZahl small{font-size:18px;font-weight:400;opacity:.7}
  #kEnde h1{font-size:40px;margin:0;line-height:1.15}
  #kMarke{position:absolute;inset:0;width:100%;height:100%;display:none}
  #kTipp{position:fixed;inset:0;display:none;z-index:20;touch-action:none}`;
  document.head.appendChild(css);
  const el=(t,id,h,p)=>{const e=document.createElement(t);if(id)e.id=id;if(h!=null)e.innerHTML=h;(p||document.body).appendChild(e);return e};
  const f=el('iframe','kBild');f.style.cssText='position:fixed;border:0;background:#000';f.setAttribute('allow','autoplay');
  const feld=el('div','kFeld'),marke=el('canvas','kMarke',null,feld),start=el('div','kStart',null,feld),zahlEl=el('div','kZahl',null,feld),ende=el('div','kEnde',null,feld),tipp=el('div','kTipp');
  let B=null,lauf=null,zahl=0,roentgen=true,wach=null;
  const q=new URLSearchParams(location.search);zahl=(+q.get('zahl')|0)||0;const fest=zahl>0;
  const neueZahl=()=>{if(!fest){let z;do{z=1+Math.floor(Math.random()*255)}while(z===zahl);zahl=z}else zahl=1+((zahl-1)%255)};
  neueZahl();
  const legen=()=>{const W=innerWidth,H=innerHeight,w=Math.floor(Math.min(W,H*9/16)),h=Math.floor(Math.min(H,w*16/9));
    for(const e of [f,feld]){e.style.width=w+'px';e.style.height=h+'px';e.style.left=Math.floor((W-w)/2)+'px';e.style.top=Math.floor((H-h)/2)+'px'}};
  addEventListener('resize',legen);legen();
  const warte=ms=>new Promise(r=>setTimeout(r,ms)),gemalt=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const zeige=e=>{for(const x of [start,zahlEl,ende])x.style.display=x===e?'flex':'none'};

  // ---------- Markenbild: weißer Rahmen, 16 große Felder (4 Szene, 8 Startzahl, 4 Prüfzahl), dazu Klartext ----------
  function markeMalen(n,z){const w=feld.clientWidth,h=feld.clientHeight,d=Math.min(2,devicePixelRatio||1);marke.width=Math.round(w*d);marke.height=Math.round(h*d);
    const g=marke.getContext('2d'),W=marke.width,H=marke.height,r=Math.round(W*.035);
    g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#000';g.fillRect(r,r,W-2*r,H-2*r);
    const pruef=(n+(z>>4)+(z&15)+5)&15,bits=(n<<12)|(z<<4)|pruef;
    for(let i=0;i<16;i++){const x=W*(.12+(i%4)*.195),y=H*.22+Math.floor(i/4)*W*.195,s=W*.175;const an=(bits>>(15-i))&1;g.fillStyle=an?'#fff':'#000';g.fillRect(x,y,s,s);if(!an){g.strokeStyle='#444';g.lineWidth=2;g.strokeRect(x+1,y+1,s-2,s-2)}}
    g.fillStyle='#fff';g.textAlign='center';g.font='700 '+Math.round(W*.085)+'px sans-serif';g.fillText(n?'Szene '+n:'Ende',W/2,H*.78);g.font=Math.round(W*.06)+'px sans-serif';g.fillText('Startzahl '+z,W/2,H*.84);
    marke.style.display='block'}
  KINO_MARKE=markeMalen;

  // ---------- Bildschirm wach halten ----------
  async function wachAn(){try{if(navigator.wakeLock&&!wach){wach=await navigator.wakeLock.request('screen');wach.addEventListener('release',()=>{wach=null})}}catch(e){}}
  function wachAus(){try{wach&&wach.release()}catch(e){}wach=null}
  document.addEventListener('visibilitychange',()=>{if(lauf&&document.visibilityState==='visible')wachAn()});

  // ---------- Zweimal tippen bricht ab ----------
  let letzterTipp=0;tipp.addEventListener('pointerdown',e=>{e.preventDefault();const t=performance.now();if(t-letzterTipp<600&&lauf){lauf.abbruch=true;B.ende();lauf.weiter&&lauf.weiter()}letzterTipp=t});

  function liste(dauerMin){const L=[],namen=B.liste;let sum=0,runde=0;
    while(sum<dauerMin*60){for(const n of REIHE){if(n===9&&!roentgen)continue;const s=namen.find(x=>x.n===n);if(!s)continue;L.push({n,z:1+((zahl-1+runde)%255)});sum+=s.dur;if(sum>=dauerMin*60)break}runde++}
    return L}
  async function spiele(L,datei){
    if(lauf)return;const R=lauf={abbruch:false,fehler:[]};letzterTipp=0;
    B.ton();wachAn();   // beides direkt im Tipp, sonst bleibt Safari stumm
    tipp.style.display='block';zeige(zahlEl);
    for(let i=5;i>0&&!R.abbruch;i--){zahlEl.innerHTML=i+'<small>Jetzt die Bildschirmaufnahme starten<br>Zweimal tippen bricht ab</small>';await warte(1000)}
    let rec=null;
    for(const s of L){if(R.abbruch)break;
      markeMalen(s.n,s.z);zeige(null);const t0=performance.now();await gemalt();
      try{await B.laden(s.n,s.z)}catch(e){console.warn('Kino Szene '+s.n,e);R.fehler.push(s.n);continue}
      await warte(Math.max(0,700-(performance.now()-t0)));if(R.abbruch)break;
      if(datei){rec=aufnehmen()}
      marke.style.display='none';
      await Promise.race([B.los(),new Promise(r=>R.weiter=r)]);
    }
    const abbruch=R.abbruch;markeMalen(0,zahl);await gemalt();await warte(1200);
    const blob=rec?await rec.stop():null;B.ende();marke.style.display='none';tipp.style.display='none';wachAus();lauf=null;
    fertig(abbruch,R.fehler,blob,L[0])}
  function fertig(abbruch,fehler,blob,erste){
    ende.innerHTML='';zeige(ende);
    el('h1',null,abbruch?'Abgebrochen':'Fertig,<br>Aufnahme stoppen',ende);
    el('div',null,'Startzahl '+zahl+(fehler.length?'<br>Nicht geladen: Szene '+fehler.join(', '):''),ende);
    if(blob){const b=el('button',null,'Datei speichern',ende);b.className='gross';const datei=new File([blob],'treeline-szene'+erste.n+'-'+erste.z+'.mp4',{type:'video/mp4'});
      b.onclick=async()=>{try{if(navigator.canShare&&navigator.canShare({files:[datei]})){await navigator.share({files:[datei]});return}}catch(e){if(e&&e.name==='AbortError')return}
        const a=document.createElement('a');a.href=URL.createObjectURL(datei);a.download=datei.name;document.body.appendChild(a);a.click();a.remove()}}
    const z=el('button',null,'Zurück',ende);z.onclick=()=>{neueZahl();startseite()}}

  // ---------- Szene als Datei: Spielbild + Ton direkt als MP4 (nur wenn der Browser das kann) ----------
  const kannDatei=()=>{try{return !!(window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream&&MediaRecorder.isTypeSupported('video/mp4'))}catch(e){return false}};
  function aufnehmen(){try{
    const c=document.createElement('canvas');c.width=1080;c.height=1920;const g=c.getContext('2d'),spiel=B.leinwand(),oben=B.oben();
    const str=c.captureStream(60),ton=f.contentWindow.KINO_TON;if(ton)for(const t of ton.stream.getAudioTracks())str.addTrack(t.clone());
    const m=new MediaRecorder(str,{mimeType:'video/mp4',videoBitsPerSecond:12e6}),teile=[];m.ondataavailable=e=>{if(e.data&&e.data.size)teile.push(e.data)};
    B.K.nachBild=()=>{g.drawImage(spiel,0,0,1080,1920);if(oben.width>1&&oben.height>1)g.drawImage(oben,0,0,1080,1920)};
    m.start();
    return {stop:()=>new Promise(ja=>{B.K.nachBild=null;m.onstop=()=>{for(const t of str.getTracks())t.stop();ja(teile.length?new Blob(teile,{type:'video/mp4'}):null)};m.stop()})}
  }catch(e){console.warn('Aufnahme',e);return null}}

  function startseite(){
    zeige(start);start.innerHTML='';
    el('h2',null,'Treeline Kino',start).style.margin='4px 0';
    const info=el('div',null,B?'Startzahl '+zahl:'Das Spiel lädt …',start);info.id='kInfo';
    const knopf=(t,p,tun,kl)=>{const b=el('button',null,t,p);if(kl)b.className=kl;b.disabled=!B;b.onclick=tun;return b};
    el('div',null,'Alles abspielen',start);
    const r=el('div',null,null,start);r.className='reihe';for(const m of [1,3,10])knopf(m+' Min',r,()=>spiele(liste(m)),'gross');
    const o=el('div',null,null,start);o.className='reihe';
    knopf('Andere Startzahl',o,()=>{zahl=fest?1+(zahl%255):zahl;neueZahl();startseite()}).style.flex='1';
    const rb=knopf('Röntgen: '+(roentgen?'an':'aus'),o,()=>{roentgen=!roentgen;startseite()});rb.style.flex='1';
    if(!B)return;
    el('div',null,'Einzelne Szene',start);
    const L=el('div','kListe',null,start);
    for(const s of B.liste){const d=el('div',null,null,L);knopf(s.n+'. '+s.name,d,()=>spiele([{n:s.n,z:zahl}]));
      if(kannDatei()&&!OHNE_DATEI.includes(s.n))knopf('Szene als Datei sichern',d,()=>spiele([{n:s.n,z:zahl}],true),'datei')}
  }
  startseite();
  (async()=>{try{
    f.srcdoc=await bildHtml({});
    for(let i=0;i<600&&!(f.contentWindow&&f.contentWindow.KINO);i++)await warte(100);
    const K=f.contentWindow.KINO;if(!K)throw new Error('Das Bild startet nicht');
    await K.bereit;B=K;window.KINO_B=K;startseite()
  }catch(e){console.error(e);const i=document.getElementById('kInfo');if(i)i.textContent='Fehler beim Laden: '+e.message+' – Seite neu laden'}})();
}
var KINO_MARKE;

// ===================== Bild =====================
function bild(){
const K={szene:null,t:0,dt:0,halt:null,fertig:null,log:[]};
const V=(x,y,z)=>new THREE.Vector3(x,y,z),cl=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,
  ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const hoehe=(x,z)=>heightAt(x,z),vor=y=>({x:-Math.sin(y),z:-Math.cos(y)});
const yawZu=(ax,az,bx,bz)=>Math.atan2(-(bx-ax),-(bz-az)),richtung=(ax,az,bx,bz)=>Math.atan2(bx-ax,bz-az);   // Blick der Kamera bzw. Drehung eines Stücks
// Zufall aus Startzahl und Szene: dieselbe Zahl ergibt dieselbe Szene
function zufall(a){let t=a>>>0;return()=>{t=(t+0x6D2B79F5)|0;let r=Math.imul(t^(t>>>15),1|t);r=(r+Math.imul(r^(r>>>7),61|r))^r;return((r^(r>>>14))>>>0)/4294967296}}
let Z=Math.random;
const waehl=L=>L[Math.floor(Z()*L.length)],zw=(a,b)=>a+Z()*(b-a),misch=L=>{L=L.slice();for(let i=L.length-1;i>0;i--){const j=Math.floor(Z()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L};
const warte=ms=>new Promise(r=>setTimeout(r,ms));
const bilder=n=>new Promise(r=>{let k=0;const f=()=>{if(++k>=n)r();else requestAnimationFrame(f)};requestAnimationFrame(f)});
async function bis(f,ms){const ende=performance.now()+ms;while(performance.now()<ende){let x=null;try{x=f()}catch(e){}if(x)return x;await warte(100)}return null}

// ---------- Anzeigen ausblenden ----------
const CSS=document.createElement('style');CSS.textContent=
  'body.kino>*:not(#game):not(#kOben){visibility:hidden!important;pointer-events:none!important}'+
  'body.kino #rotate,body.kino #tlGate,body.kino #lgLadt,body.kino #lgHilfe,body.kino #snDlg{display:none!important}'+
  'html body.kino.kGlas #glassOv#glassOv,html body.kino.kZf #scope#scope{visibility:visible!important}'+
  'body.kino.kBuehne #htOv,body.kino.kBuehne #revOv{display:block;visibility:hidden!important}'+
  'body.kino.kNacht #game{filter:grayscale(1) brightness(var(--kh,2.4)) contrast(1.15)}'+
  '#kOben{position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:50}';
document.head.appendChild(CSS);
const OBEN=document.createElement('canvas');OBEN.id='kOben';document.body.appendChild(OBEN);
const ob=OBEN.getContext('2d');
const obenLeer=()=>{ob.setTransform(1,0,0,1,0,0);ob.clearRect(0,0,OBEN.width,OBEN.height)};

// ---------- Welt einrichten ----------
let grundNebel=null;
async function start(){
  await bis(()=>document.readyState==='complete',120000);
  saveNow=function(){};saveSoon=function(){};tlNewsOpen=function(){};
  SH=shopFresh();Object.assign(SH,{money:100000,weapons:['r308'],glasses:['z28','z312'],binos:['g8'],bino:'g8',ammo:{r308_tm:200},vehicles:['quad','truck'],trophaeen:[]});
  shopSave();
  cfg.gfx2='normal';cfg.glass='g8';
  SAVE.guest=true;SAVE.gateDone=true;
  for(const f of REVIER.FL)REVIER.besitz.add(f.id);
  document.body.classList.add('kino');
  startHunt('insel');
  await bis(()=>started&&BAU&&REVIER.SITZE.liste().length,120000);
  SH.vehicles=['quad','truck'];shopSave();try{vehSync()}catch(e){console.warn(e)}
  try{STUT.on=false}catch(e){}
  try{SITZNAME.dialog=function(){}}catch(e){}
  spawnGroup=function(){return null};   // Wild stellt hier nur die Szene auf
  paused=false;ruheWelt();
  await bis(()=>HT.ready,60000);
  await bilder(20);
}
function ruheWelt(){spawnT=1e9;shots.length=0;for(const a of animals){a.removed=true;scene.remove(a.g)}animals.length=0}

// ---------- Spielschleife: das Spiel läuft weiter, davor stellt die Szene ihre Werte, beim Zeichnen ihre Kamera ----------
const spiel=loop;let zuletzt=0;
loop=function(){
  const jetzt=performance.now();let dt=cl((jetzt-zuletzt)/1000,0,.05);zuletzt=jetzt;
  const S=K.szene;
  if(S){
    if(!S.laeuft)dt=S.vorlauf?.05:0;
    if(K.halt!=null&&isFinite(K.halt)){dt=Math.min(.1,Math.max(0,K.halt-K.t))}   // Prüfung: bis zu einer Stelle laufen und dort stehen
    if(S.laeuft){K.t+=dt}
    K.dt=dt;clock.getDelta=()=>dt;
    try{vorBild(S,dt)}catch(e){K.log.push('vor '+S.id+' '+(e.stack||e))}
  }
  try{spiel.apply(this,arguments)}catch(e){K.log.push('Spiel '+(e.stack||e));requestAnimationFrame(loop)}   // ein Fehler darf das Bild nicht einfrieren
  if(S&&S===K.szene){try{nachBild(S,dt)}catch(e){K.log.push('nach '+S.id+' '+(e.stack||e))}
    if(S.laeuft&&K.halt==null&&K.t>=S.dauer){S.laeuft=false;K.fertig&&K.fertig()}}
};
function vorBild(S,dt){
  msgT=0;spawnT=1e9;
  if(S.upd)S.upd(K.t,dt);
  for(const a of animals){a.aware=0;if(a.state==='alert'||a.state==='flee'||a.state==='leave'){a.state=a.kZiel?'walk':'graze';a.wait=1e9}
    if(a.kZiel){const d=Math.hypot(a.g.position.x-a.kZiel.x,a.g.position.z-a.kZiel.z);if(d<1.2){a.kZiel=null;a.state=a.kDann||'graze';a.wait=1e9}else{a.state='walk';a.target=V(a.kZiel.x,0,a.kZiel.z);a.wpLeft=99}}
    else if(a.state!=='down'){if(a.state==='walk')a.state=a.kDann||'graze';a.wait=1e9}}
  if(S.cam){const c=S.cam(K.t);K.kam=c;   // Welt dorthin laden, wohin die Kamera sieht
    if(!S.echt&&!S.buehne){PL.onFoot=true;PL.crouch=false;PL.x=c.o?c.o.x:c.p.x;PL.z=c.o?c.o.z:c.p.z;PL.noise=0;yaw=yawZu(c.p.x,c.p.z,c.t.x,c.t.z);pitch=0}}
  else K.kam=null;
}
function nachBild(S,dt){if(S.oben)S.oben(K.t,dt);else obenLeer();if(S.laeuft&&K.nachBild)K.nachBild()}
{const zeichne=renderer.render.bind(renderer);renderer.render=function(s,c){
  const S=K.szene,k=K.kam;
  if(S&&k){
    if(S.buehne){if(s!==scene){c.clearViewOffset&&c.clearViewOffset();kamera(c,k)}}
    else if(!S.echt){if(s!==scene)return;                                     // Waffe und Arme nicht zeichnen
      kamera(c,k);rifle.visible=false;sky.position.copy(c.position);stars.position.copy(c.position)}
    if(s===scene&&S.licht)S.licht(K.t);
  }
  return zeichne(s,c)}}
function kamera(c,k){if(k.fov)c.fov=k.fov;c.position.copy(k.p);c.up.set(0,1,0);c.lookAt(k.t);if(k.roll)c.rotateZ(k.roll);c.near=k.near||.08;c.updateProjectionMatrix();c.updateMatrixWorld(true)}

// ---------- Wetter, Zeit, Licht ----------
function zeit(monat,min,wetter){
  if(JL.monat!==monat)JL.setzen(monat,1,true);
  tdSet(min,true);
  WETTER.test=Object.assign({nebel:0,schnee:0,v:1},wetter||{});
}
const abend=m=>JL.SONNE[m][1],morgen=m=>JL.SONNE[m][0];
function dunst(nah,fern){scene.fog.near=nah;scene.fog.far=fern}

// ---------- Hindernisse: stehen Bäume oder Büsche zwischen Kamera und Ziel? ----------
const M4=new THREE.Matrix4(),P3=new THREE.Vector3(),Q4=new THREE.Quaternion(),S3=new THREE.Vector3();
function hindernisse(x,z,r){const L=[];scene.updateMatrixWorld();
  scene.traverse(o=>{if(!o.isInstancedMesh||!o.visible||!o.count)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox,h=b.max.y-b.min.y,w=Math.max(b.max.x-b.min.x,b.max.z-b.min.z)/2;
    if(h<.9)return;
    for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);M4.premultiply(o.matrixWorld);M4.decompose(P3,Q4,S3);if(Math.abs(P3.x-x)>r||Math.abs(P3.z-z)>r)continue;
      const H=h*S3.y;if(H<1)continue;L.push([P3.x,P3.z,H>4?Math.min(1.1,w*S3.x*.28):w*S3.x*.75,P3.y+H,H>4?w*S3.x*.6:0,P3.y+H*.18])}});
  return L}
function sicht(L,a,b,ende){const dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1,e=ende==null?1.2:ende,tmax=1-e/Math.sqrt(l2);
  for(const h of L){const t=cl(((h[0]-a.x)*dx+(h[1]-a.z)*dz)/l2,0,1);if(t>tmax)continue;const y=a.y+(b.y-a.y)*t,rad=h[4]&&y>h[5]?h[4]:h[2];if(Math.hypot(a.x+dx*t-h[0],a.z+dz*t-h[1])<rad+.15&&y<h[3])return false}
  for(let i=1;i<12;i++){const t=i/12;if(a.y+(b.y-a.y)*t<hoehe(a.x+dx*t,a.z+dz*t)+.12)return false}
  return true}
const frei=(L,p,r)=>L.every(h=>Math.hypot(h[0]-p.x,h[1]-p.z)>(h[4]||h[2])+r||p.y>h[3]);   // Kamera: auch nicht unter einer Krone

// ---------- Orte ----------
const sitze=()=>REVIER.SITZE.liste();
function wiesen(){const L=[];for(const s of sitze()){const f=vor(s.yaw);L.push({x:s.x+f.x*30,z:s.z+f.z*30,sitz:s})}
  const k=ISLE.kanz[0];L.push({x:k.cl.x,z:k.cl.z});for(const q of [[-40,-85],[146,-4],[-424,-188]])L.push({x:q[0],z:q[1]});return L.filter(o=>o.sitz||!REVIER.ackerAn(o.x,o.z))}
// Für Fernglas und Zielfernrohr: ein Sitz mit offener Wiese davor, sonst verschwindet das Wild in der Feldfrucht
function platzVorSitz(d0,d1,quer,breite){const L=[];
  for(const s of sitze()){const f=vor(s.yaw),q={x:-f.z,z:f.x};for(let i=0;i<14;i++){const d=zw(d0,d1),a=zw(-quer,quer);
    let frei=true;for(let t=d*.6;t<=d+2&&frei;t+=3)for(const k of [-breite,0,breite]){const m=a*t/d+k;if(REVIER.ackerAn(s.x+f.x*t+q.x*m,s.z+f.z*t+q.z*m))frei=false}
    if(frei){L.push({s,d,a});break}}}
  if(!L.length){const s=waehl(sitze());K.log.push('keine offene Wiese vor einem Sitz');return {s,d:(d0+d1)/2,a:0}}
  return waehl(L)}
// Welt um einen Ort laden und warten, bis sie steht
async function lade(x,z,blick){PL.onFoot=true;PL.x=x;PL.z=z;yaw=blick||0;placeSun(x,z);scatterGrass(x,z,50,grassFilter);
  let alt=-1,gleich=0;for(let i=0;i<150&&gleich<8;i++){await bilder(3);let n=0;scene.traverse(o=>{if(o.isInstancedMesh)n+=o.count+1;else if(o.isMesh)n++});gleich=Math.abs(n-alt)<3?gleich+1:0;alt=n}}
// Aus mehreren Vorschlägen den ersten mit freier Sicht nehmen
async function lage(orte,vorschlag,versuche){let not=null;
  for(const o of misch(orte).slice(0,4)){await lade(o.x,o.z,o.sitz?o.sitz.yaw:0);
    const L=hindernisse(o.x,o.z,45);
    for(let i=0;i<(versuche||24);i++){const v=vorschlag(o,L);if(!v)continue;const pr=v.paare.filter(([a,b])=>sicht(L,a,b)).length/v.paare.length;
      if(pr===1&&v.paare.every(([a])=>frei(L,a,.5)))return v;if(!not||pr>not.pr)not={v,pr,o}}}
  K.log.push('Lage nur '+Math.round(not.pr*100)+'% frei');await lade(not.o.x,not.o.z,0);return not.v}
const punkt=(x,z,h)=>V(x,hoehe(x,z)+h,z);

// ---------- Wild ----------
function wild(kk,x,z,ry,st){const alt=Math.random;Math.random=Z;let a;try{a=makeAnimal(kk)}finally{Math.random=alt}
  a.g.position.set(x,hoehe(x,z),z);a.g.rotation.y=ry||0;a.g.userData.animal=a;scene.add(a.g);animals.push(a);
  a.state=st||'graze';a.kDann=a.state;a.wait=1e9;a.wpLeft=99;a.aware=0;a.home=a.g.position.clone();return a}
function geh(a,x,z,dann){a.kZiel={x,z};a.kDann=dann||'graze';a.state='walk';a.target=V(x,0,z);a.wpLeft=99}
const mitte=(a,h)=>V(a.g.position.x,a.g.position.y+(h==null?1:h)*a.s,a.g.position.z);
function hirsch(x,z,ry,st,stufe){HT.next={st:stufe||Math.floor(zw(4,7)),seed:Math.floor(zw(1,99)),kg:zw(.7,1)};let a;try{a=wild('hirsch',x,z,ry,st)}finally{HT.next=null}return a}
const weich=(alt,neu,dt,k)=>alt.lerp(neu,1-Math.exp(-dt*(k||4)));

// ===================== Szenen =====================
// n = Nummer aus dem Auftrag (bleibt auch, wenn eine fehlt: 8 „Kugelflug“ gibt es im Spiel nicht). init() baut die Lage, danach laufen cam(t)/upd(t,dt).
const SZENEN=[
{n:1,id:'flug',name:'Flug über die Wipfel',dur:6,async init(){
  const s=waehl(sitze()),f=vor(s.yaw),q={x:-f.z,z:f.x},seite=zw(-14,14),m=waehl([6,9,10]);zeit(m,abend(m)-zw(55,80),{nebel:.1});
  await lade(s.x+f.x*45,s.z+f.z*45,s.yaw+Math.PI);
  const h0=hoehe(s.x,s.z),P=(d,a,h)=>V(s.x+f.x*d+q.x*a,h0+h,s.z+f.z*d+q.z*a);
  const weg=new THREE.CatmullRomCurve3([P(88,seite,27),P(55,seite*.6,22),P(30,seite*.2,13),P(15,seite*.12+2,7.5)]);
  const r=wiesen().filter(w=>w.sitz===s)[0];for(let i=0;i<3;i++){const a=wild(i?'alttier':'schmaltier',r.x+zw(-6,6),r.z+zw(-6,6),zw(0,6));geh(a,a.g.position.x+q.x*zw(6,10),a.g.position.z+q.z*zw(6,10))}
  this.cam=t=>{const u=Math.min(1,t/this.dur),e=1-Math.pow(1-u,1.6);return {p:weg.getPoint(e),t:P(mix(20,0,e),0,mix(1,4.6,e)),fov:52,roll:mix(-.07,0,e),o:{x:s.x+f.x*25,z:s.z+f.z*25}}};
}},
{n:2,id:'fernglas',name:'Aus der Kanzel: Fernglas',dur:9,echt:true,async init(){
  const m=waehl([5,8,9,10]),o=platzVorSitz(36,44,6,6),s=o.s,f=vor(s.yaw),q={x:-f.z,z:f.x};zeit(m,abend(m)-zw(60,90),{nebel:0});
  await sitzen(s);
  const seite=Z()<.5?-1:1,d=o.d,P=(dd,a)=>({x:s.x+f.x*dd+q.x*a,z:s.z+f.z*dd+q.z*a});
  const start=P(d,o.a+seite*9),ziel=P(d-3,o.a+seite*1),art=waehl([['hirsch','alttier'],['ricke','kitz'],['rehbock','ricke'],['alttier','kalb']]);
  const a=art[0]==='hirsch'?hirsch(start.x,start.z,0,'walk'):wild(art[0],start.x,start.z,0,'walk'),b=wild(art[1],start.x+q.x*seite*4,start.z+q.z*seite*4,0,'walk');
  a.g.rotation.y=b.g.rotation.y=richtung(start.x,start.z,ziel.x,ziel.z);geh(a,ziel.x,ziel.z,'graze');geh(b,ziel.x+q.x*seite*4,ziel.z+q.z*seite*4,'graze');
  const eye=cam.position.clone();let y0=s.yaw+seite*.16,blick=null;yaw=y0;pitch=-.1;
  this.upd=(t,dt)=>{const z=mitte(a,1.05).add(V(Math.sin(a.g.rotation.y)*.35*a.s,0,Math.cos(a.g.rotation.y)*.35*a.s));blick=blick?weich(blick,z,dt,3):z.clone();const k=ss(.5,2,t),d0=blick.clone().sub(eye);
    yaw=mix(y0,Math.atan2(-d0.x,-d0.z),k)+Math.sin(t*.9)*.004;pitch=mix(-.1,Math.atan2(d0.y,Math.hypot(d0.x,d0.z)),k)+Math.sin(t*1.3)*.002;
    if(t>.7&&optWant!=='glass'){optWant='glass'}PL.hr=.2;swayMul=.6};
}},
{n:3,id:'nebelhirsch',name:'Rothirsch im Nebel',dur:8,async init(){
  const m=waehl([9,10,10,11]);zeit(m,morgen(m)+zw(20,45),{nebel:.9});
  const v=await lage(wiesen(),(o,L)=>{const w=zw(0,6.28),r={x:Math.sin(w),z:Math.cos(w)},q={x:-r.z,z:r.x},s=Z()<.5?-1:1;
    const c=punkt(o.x,o.z,.75),A={x:o.x+r.x*19+q.x*s*3.5,z:o.z+r.z*19+q.z*s*3.5},B={x:o.x+r.x*9.5-q.x*s*.8,z:o.z+r.z*9.5-q.z*s*.8};
    return {o,c,A,B,paare:[[c,punkt(A.x,A.z,1.3)],[c,punkt(B.x,B.z,1.3)],[c,punkt((A.x+B.x)/2,(A.z+B.z)/2,1.3)]]}});
  const a=hirsch(v.A.x,v.A.z,richtung(v.A.x,v.A.z,v.B.x,v.B.z),'walk',Math.floor(zw(5,7)));geh(a,v.B.x,v.B.z,'stand');
  let blick=null;const z=zw(-.6,.6);
  this.cam=t=>{const g=mitte(a,1.15);blick=blick?weich(blick,g,K.dt,3):g;return {p:v.c.clone().add(V(Math.sin(t*.2+z)*.25,t*.015,0)),t:blick,fov:mix(29,25,t/this.dur)}};
  this.licht=()=>{dunst(5,48);hemi.intensity=Math.max(hemi.intensity,.75)};
}},
{n:4,id:'sauen',name:'Sauen an der Kirrung',dur:8,async init(){
  const m=waehl([10,11,1,2]);zeit(m,abend(m)+zw(200,260),{nebel:.05,schnee:m<3&&Z()<.5?1:0});
  const v=await lage(wiesen(),(o,L)=>{const w=zw(0,6.28),c=punkt(o.x+Math.sin(w)*10,o.z+Math.cos(w)*10,.9),p=punkt(o.x,o.z,.4);return {o,c,w,paare:[[c,p],[c,punkt(o.x+Math.cos(w)*2,o.z-Math.sin(w)*2,.4)],[c,punkt(o.x-Math.cos(w)*2,o.z+Math.sin(w)*2,.4)]]}});
  const o=v.o;kirrung(o.x,o.z,v.w);
  const R=[['bache',-1.5,.5],['bache',1.6,-.6],['ueberl',.1,-1.8],['frischling',-.7,1.4],['frischling',.5,1.6],['frischling',1.3,.9],['keiler',-2.6,-1.6]];
  const q={x:Math.cos(v.w),z:-Math.sin(v.w)},r={x:Math.sin(v.w),z:Math.cos(v.w)},L=R.map(([kk,a,b])=>{const x=o.x+q.x*a+r.x*b,z=o.z+q.z*a+r.z*b;return wild(kk,x,z,richtung(x,z,o.x,o.z)+zw(-.5,.5),'graze')});
  let naechst=1.2,i=0;this.upd=t=>{if(t>naechst){naechst+=zw(.5,1.1);const a=L[3+(i++%3)];geh(a,o.x+zw(-2,2),o.z+zw(-2,2))}};
  this.cam=t=>{const w=v.w+mix(-.16,.16,t/this.dur),d=mix(9.5,7.5,t/this.dur);return {p:punkt(o.x+Math.sin(w)*d,o.z+Math.cos(w)*d,mix(3,2.3,t/this.dur)),t:punkt(o.x,o.z,.5),fov:36,o}};
  this.licht=()=>{hemi.color.setRGB(.6,.7,.98);hemi.intensity=1.15;sun.color.setRGB(.65,.75,1);sun.intensity=.7;placeSun(o.x,o.z);dunst(18,90)};
}},
{n:5,id:'damhirsch',name:'Damhirsch zieht',dur:8,async init(){
  const m=waehl([9,10,11]);zeit(m,abend(m)-zw(70,110),{nebel:.15});
  const v=await lage(wiesen(),(o,L)=>{const w=zw(0,6.28),q={x:Math.cos(w),z:-Math.sin(w)},r={x:Math.sin(w),z:Math.cos(w)},P=(a,b,h)=>punkt(o.x+q.x*a+r.x*b,o.z+q.z*a+r.z*b,h);
    return {o,q,r,paare:[[P(-6,10,1.4),P(-6,0,1.1)],[P(0,10,1.4),P(0,0,1.1)],[P(6,10,1.4),P(6,0,1.1)]]}});
  const {o,q,r}=v,A={x:o.x-q.x*7,z:o.z-q.z*7};let a=null;
  for(let i=0;i<25;i++){(a=wild('damhirsch',A.x,A.z,richtung(0,0,q.x,q.z),'walk'));if(!a.dam||a.dam.tier>=4||i===24)break;scene.remove(a.g);animals.splice(animals.indexOf(a),1)}
  geh(a,o.x+q.x*40,o.z+q.z*40);
  let blick=null,ab=null;this.cam=t=>{const g=mitte(a,1.05);if(!ab)ab={x:g.x,z:g.z};blick=blick?weich(blick,g,K.dt,5):g.clone();const d=mix(11,9,t/this.dur);
    const p=V(blick.x+r.x*d+q.x*(2.5-t*.5),0,blick.z+r.z*d+q.z*(2.5-t*.5));p.y=hoehe(p.x,p.z)+1.25;return {p,t:blick,fov:27}};
}},
{n:6,id:'rehbock',name:'Rehbock auf der Wiese',dur:8,async init(){
  const m=waehl([5,6,7,8]);zeit(m,Z()<.5?abend(m)-zw(90,140):morgen(m)+zw(80,140),{nebel:0});
  const w0=zw(0,6.28),dreh=Z()<.5?-1:1;
  const v=await lage(wiesen(),(o,L)=>{const w=zw(0,6.28),z=punkt(o.x,o.z,.65),P=a=>punkt(o.x+Math.sin(a)*6,o.z+Math.cos(a)*6,1.15);return {o,w,paare:[[P(w),z],[P(w+dreh*.6),z],[P(w+dreh*1.2),z]]}},40);
  const a=wild('rehbock',v.o.x,v.o.z,v.w+1.3*dreh,'graze');let auf=false;
  this.upd=t=>{if(t>3&&!auf){auf=true;a.state=a.kDann='stand'}};
  this.cam=t=>{const w=v.w+dreh*1.2*t/this.dur,d=mix(6.4,5,t/this.dur);return {p:punkt(v.o.x+Math.sin(w)*d,v.o.z+Math.cos(w)*d,1.15),t:mitte(a,.62),fov:32,o:v.o}};
}},
{n:7,id:'zielfernrohr',name:'Zielfernrohr und Schuss',dur:8,echt:true,async init(){
  const m=waehl([9,10,11]),o=platzVorSitz(42,56,5,2),s=o.s,f=vor(s.yaw),q={x:-f.z,z:f.x};zeit(m,abend(m)-zw(60,85),{nebel:0});
  await sitzen(s);
  const d=o.d,a0=o.a,x=s.x+f.x*d+q.x*a0,z=s.z+f.z*d+q.z*a0,seite=Z()<.5?1:-1,ry=richtung(0,0,q.x*seite,q.z*seite);
  const a=Z()<.6?hirsch(x,z,ry,'stand'):wild('rehbock',x,z,ry,'stand');
  const eye=cam.position.clone(),ziel=mitte(a,a.kk==='rehbock'?.62:1.05).add(V(q.x*seite*.35*a.s,0,q.z*seite*.35*a.s));
  SH.fit[SH.active].glass='z312';SH.fit[SH.active].ammo='r308_tm';SH.ammo.r308_tm=200;shopSave();try{loadFit&&loadFit()}catch(e){}
  zl=Math.min(2,W().zf.length);mag=3;bState='ready';boltT=1;cool=0;let weg=false;
  const blick=(t)=>{const e=ziel.clone().sub(eye),k=1-ss(0,2.6,t);yaw=Math.atan2(-e.x,-e.z)+.03*k*Math.cos(t*2.3);pitch=Math.atan2(e.y,Math.hypot(e.x,e.z))+.018*k*Math.sin(t*3.1)};
  blick(0);optKind='scope';optWant='scope';optP=.75;zl=1;
  this.upd=(t,dt)=>{blick(t);if(optWant!=='scope'){optKind='scope';optWant='scope'}PL.hr=mix(.9,.3,ss(0,4,t));swayMul=mix(1.8,.12,ss(.5,4,t));PL.breathMax=1;
    if(t>4&&bState==='ready'){bState='hold';bT=8}};
  this.schussBei=6.9;this.dauer=7.02;
  this.nach=()=>{shots.length=0};
  this.fire=()=>{if(weg)return;weg=true;cool=0;relT=-1;boltT=1;mag=Math.max(1,mag);fire();shots.length=0};
}},
{n:9,id:'roentgen',name:'Röntgen-Auswertung',dur:9,buehne:true,async init(){
  const m=waehl([5,9]);zeit(m,720,{nebel:0});const o=waehl(wiesen());await lade(o.x,o.z,0);
  const a=Z()<.5?hirsch(o.x,o.z,0,'stand'):wild(waehl(['rehbock','keiler']),o.x,o.z,0,'stand');a.g.updateMatrixWorld(true);await bilder(5);
  const ziel=mitte(a,a.kk==='hirsch'?1.05:.62).add(V(0,0,.3*a.s)),von=ziel.clone().add(V(12,1,zw(-2.5,2.5))),d=ziel.clone().sub(von).normalize();
  let h=null;for(const [dz,dy] of [[0,0],[-.15,0],[.1,.05],[0,-.08],[-.3,.05],[0,.12]]){d.copy(ziel).add(V(0,dy,dz)).sub(von).normalize();h=animalHit(von,d);if(h&&rootAnimal(h.object)===a)break;h=null}
  if(!h)throw new Error('kein Treffer für die Auswertung');
  const alt=Math.random;Math.random=Z;try{hitAnimal(a,h,W(),d)}finally{Math.random=alt}
  const rec=reviews[reviews.length-1];revFur='halb';revOrg=true;revBone=true;openReview(rec,[rec]);if(!revOpen)throw new Error('Auswertung geht nicht auf');
  document.body.classList.add('kBuehne');await bilder(8);
  const B=new THREE.Box3().setFromObject(rec.g),M=B.getCenter(new THREE.Vector3()),G=B.getSize(new THREE.Vector3()),gr=Math.max(G.x,G.y,G.z);
  const yaw0=zw(.3,.7)*(Z()<.5?1:-1)+(von.x>o.x?Math.PI/2:-Math.PI/2);
  this.cam=t=>{const w=yaw0+mix(-.9,.9,t/this.dur),asp=innerWidth/innerHeight,dist=gr*.54/(Math.tan(17*Math.PI/180)*Math.max(.62,asp))*mix(1,.72,ss(2,7,t));
    return {p:V(M.x+Math.sin(w)*dist,M.y+dist*.18,M.z+Math.cos(w)*dist),t:V(M.x,M.y-G.y*.04,M.z),fov:34}};
  this.weg=()=>{closeReview();document.body.classList.remove('kBuehne')};
}},
{n:10,id:'trophaee',name:'Trophäe im warmen Licht',dur:7,buehne:true,async init(){
  const art=waehl(['hirsch','hirsch','damhirsch','rehbock']),T=trophaeeEintrag(art);
  HT.ansicht({liste:[T],start:0});document.body.classList.add('kBuehne');
  if(!await bis(()=>reviewHat(),60000))throw new Error('Trophäe lädt nicht');await bilder(10);
  const w0=zw(-.75,-.45)*(Z()<.5?1:-1);
  this.cam=t=>{const u=t/this.dur,w=w0*(1-2*u*.9),asp=innerWidth/innerHeight,dist=mix(3.2,2.55,ss(0,1,u))*Math.max(1,.56/asp),p=.06+.1*u;
    return {p:V(Math.sin(w)*Math.cos(p)*dist,.16+Math.sin(p)*dist,Math.cos(w)*Math.cos(p)*dist),t:V(0,.1,0),fov:35}};
  this.weg=()=>{document.getElementById('htX').click();document.body.classList.remove('kBuehne')};
}},
{n:11,id:'lodge',name:'Rundgang durch die Lodge',dur:11,async init(){
  const m=waehl([10,12,1]);zeit(m,abend(m)+zw(20,60),{nebel:0,schnee:m===1?1:0});
  const e=await lodgeBereit();
  const y=e.welt(0,0),boden=hoehe(y.x,y.z);
  const hoch=.7+1.6,base=e.G.position.y,P=(x,z,h)=>{const w=e.welt(x,z);return V(w.x,base+(h==null?hoch:h),w.z)};
  const seite=Z()<.5?1:-1;
  const weg=new THREE.CatmullRomCurve3([P(seite*2.2,4.7),P(seite*1.4,2.2),P(-seite*.5,.6),P(-seite*2.6,-.8),P(-seite*4.2,-.4)]);
  const blick=new THREE.CatmullRomCurve3([P(-seite*1,-4,2.6),P(seite*3.5,-4.5,2.9),P(-seite*2,-5,3),P(-seite*7,-2,2.5),P(-seite*7,1.5,2.3)]);
  this.cam=t=>{const u=t/this.dur;return {p:weg.getPoint(u),t:blick.getPoint(u),fov:62,o:{x:e.welt(0,0).x,z:e.welt(0,0).z}}};
  this.upd=()=>{PL.onFoot=true};
}},
{n:12,id:'fahrt',name:'Fahrt durch das Revier',dur:9,async init(){
  const m=waehl([4,6,9,10]);zeit(m,abend(m)-zw(70,150),{nebel:.05});
  const id=waehl(['quad','truck']),f=FZ.by[id];if(!await bis(()=>f.ready,90000))throw new Error('Fahrzeug lädt nicht');
  const S=await strecke();
  await lade(S.p[0].x,S.p[0].z,0);
  for(const o of FZ.list)if(o.g)o.g.visible=o===f;
  let i=1;f.x=S.p[0].x;f.z=S.p[0].z;f.h=yawZu(f.x,f.z,S.p[1].x,S.p[1].z);f.v=id==='quad'?5:6;f.pitch=f.roll=0;f.y=hoehe(f.x,f.z);vehPose(1,f);
  PL.x=f.x;PL.z=f.z;PL.onFoot=true;f.owned=true;vehMount(f);await bis(()=>FZ.driving===f,8000);FZ.kamera='aussen';
  const lenk=()=>{while(i<S.p.length-1&&Math.hypot(S.p[i].x-f.x,S.p[i].z-f.z)<7)i++;const z=S.p[i];let d=yawZu(f.x,f.z,z.x,z.z)-f.h;d=Math.atan2(Math.sin(d),Math.cos(d));QIN.wheel=cl(-d*5,-2.4,2.4);QIN.gas=f.v<(id==='quad'?8:10)?1:0;QIN.brake=0};
  lenk();let p=null,z=null;const seite=Z()<.5?1:-1,art=Math.floor(Z()*2);
  this.upd=()=>lenk();
  this.cam=t=>{const v=vor(f.h),q={x:-v.z,z:v.x},dist=art?mix(5,9,t/this.dur):mix(8.5,5.5,t/this.dur),quer=seite*(art?mix(1.5,5,t/this.dur):mix(4,1.2,t/this.dur));
    const c=V(f.x-v.x*dist+q.x*quer,0,f.z-v.z*dist+q.z*quer);c.y=Math.max(hoehe(c.x,c.z)+1.4,f.y+1.9);const b=V(f.x+v.x*1.5,f.y+1,f.z+v.z*1.5);
    p=p?weich(p,c,K.dt,4):c;z=z?weich(z,b,K.dt,9):b;return {p,t:z,fov:52,o:{x:f.x,z:f.z}}};
    this.weg=()=>{QIN.gas=0;QIN.wheel=0;f.v=0;if(FZ.driving)vehDismount();for(const o of FZ.list)if(o.g)o.g.visible=true};
}},
{n:13,id:'bau',name:'Hochsitz im Zeitraffer',dur:8,async init(){
  const m=waehl([4,6,9]);zeit(m,abend(m)-300,{nebel:0});const typ=waehl(['hs_spitzdach','hs_wellblech','turm']);
  const v=await lage(wiesen(),(o,L)=>{const w=zw(0,6.28),c=punkt(o.x+Math.sin(w)*13,o.z+Math.cos(w)*13,2.5);return {o,w,paare:[[c,punkt(o.x,o.z,2)],[c,punkt(o.x,o.z,5)],[punkt(o.x+Math.sin(w+.8)*13,o.z+Math.cos(w+.8)*13,2.5),punkt(o.x,o.z,3)]]}});
  BAU.laden(typ);await bis(()=>BAU.M[typ]&&BAU.M[typ].ready,60000);
  const o={id:'kino_bau',typ,x:v.o.x,z:v.o.z,yaw:v.w+.6,holz:0};BAU.obj.push(o);
  const ganz=BAU.TYP[typ].holz;await bauSync();
  const t0=TD.min,dreh=Z()<.5?1:-1;let letzt=-1;
  this.upd=t=>{const h=Math.round((.08+.92*ss(0,this.dur-1.8,t))*ganz*8)/8;if(h!==letzt&&!o.fertig){letzt=h;o.holz=h;o.pv=h/ganz+1e-4;BAU.dirty=true}const mm=t0+ss(0,this.dur,t)*240;TD.min=mm;dayT=tdDark(mm);applyDay(Math.min(1,dayT))};
  this.cam=t=>{const w=v.w+dreh*.8*t/this.dur,d=mix(11,14,t/this.dur);return {p:punkt(o.x+Math.sin(w)*d,o.z+Math.cos(w)*d,2.2),t:punkt(o.x,o.z,mix(1.8,3.2,t/this.dur)),fov:46,o:v.o}};
  this.weg=()=>{BAU.obj.splice(BAU.obj.indexOf(o),1);BAU.dirty=true};
}},
{n:14,id:'monate',name:'Ein Ort, vier Jahreszeiten',dur:10,async init(){
  const s=waehl(sitze()),f=vor(s.yaw),q={x:-f.z,z:f.x},a0=zw(-9,9);
  const M=[[4,{}],[7,{}],[10,{nebel:.35}],[1,{schnee:1}]],setz=i=>{const [m,w]=M[i];zeit(m,Math.round((morgen(m)+abend(m))/2+120),w)};
  setz(3);await lade(s.x+f.x*20,s.z+f.z*20,s.yaw);
  for(let i=0;i<3;i++){setz(i);await bilder(4)}setz(0);await bilder(6);
  let cur=0;this.upd=t=>{const i=Math.min(3,Math.floor(t/2.5));if(i!==cur){cur=i;setz(i)}};
  const h0=hoehe(s.x,s.z);
  this.cam=t=>{const u=t/this.dur,p=V(s.x+f.x*mix(30,19,u)+q.x*a0,h0+mix(9,7,u),s.z+f.z*mix(30,19,u)+q.z*a0);return {p,t:V(s.x,h0+3.2,s.z),fov:50,o:{x:s.x+f.x*20,z:s.z+f.z*20}}};
}},
{n:15,id:'wildkamera',name:'Wildkamera bei Nacht',dur:7,async init(){
  const m=waehl([10,11,12,3]);const min=abend(m)+zw(240,380);zeit(m,min,{nebel:0});
  const v=await lage(wiesen(),(o,L)=>{const w=zw(0,6.28),q={x:Math.cos(w),z:-Math.sin(w)},c=punkt(o.x+Math.sin(w)*6.5,o.z+Math.cos(w)*6.5,1.2),P=a=>punkt(o.x+q.x*a,o.z+q.z*a,.7);return {o,w,q,c,paare:[[c,P(-2)],[c,P(0)],[c,P(1.5)]]}},40);
  const {o,q}=v,s=Z()<.5?1:-1,kk=waehl(['keiler','rehbock','bache','hirsch','ricke']),A={x:o.x-q.x*s*1.5,z:o.z-q.z*s*1.5};
  const a=kk==='hirsch'?hirsch(A.x,A.z,0,'walk'):wild(kk,A.x,A.z,0,'walk');a.g.rotation.y=richtung(0,0,q.x*s,q.z*s);geh(a,o.x+q.x*s*.4,o.z+q.z*s*.4,'stand');
  const ziel=punkt(o.x,o.z,.4),temp=WETTER.temp(Math.floor(min%1440)),uhr=Math.floor(min%1440);
  this.cam=()=>({p:v.c,t:ziel,fov:48,o});
  this.licht=()=>{hemi.intensity=.95;sun.intensity=.2;dunst(7,30)};
  this.upd=t=>{document.body.classList.toggle('kNacht',true);document.body.style.setProperty('--kh',t<.25?'.05':t<.4?'3.5':'1.7')};
  this.oben=t=>kameraBild(t,m,uhr,temp);
  this.weg=()=>{document.body.classList.remove('kNacht');obenLeer()};
}},
];

// ---------- Helfer für einzelne Szenen ----------
async function sitzen(s){await lade(s.x,s.z,s.yaw);const o=BAU.fest.find(x=>Math.hypot(x.x-s.x,x.z-s.z)<1);if(!o)throw new Error('Sitz fehlt: '+s.name);
  await bis(()=>BAU.M[o.typ]&&BAU.M[o.typ].ready,60000);BAU.aufbaumen(o);if(!await bis(()=>BAU.sitz===o.id,8000))throw new Error('Aufbaumen ging nicht');await bilder(25);pitch=-.08}
function kirrung(x,z,w){const L=[{id:'kino_schale',typ:'schale',x,z,yaw:w,holz:4},{id:'kino_lecke',typ:'salzlecke',x:x+Math.cos(w)*2.6,z:z-Math.sin(w)*2.6,yaw:w,holz:2}];
  for(const o of L)BAU.obj.push(o);BAU.dirty=true;K.aufraeumen.push(()=>{for(const o of L){const i=BAU.obj.indexOf(o);if(i>=0)BAU.obj.splice(i,1)}BAU.dirty=true})}
async function bauSync(){BAU.dirty=true;await bilder(12)}
const reviewHat=()=>document.getElementById('htOv').style.display==='block'&&!!document.querySelector('#htR .htT');
function trophaeeEintrag(kk){const seed=Math.floor(zw(1,999));let F,E;
  if(kk==='hirsch'){F=HT.full({kk,st:Math.floor(zw(4,7)),seed,kg:zw(.8,1)});E={kk,st:F.st!=null?F.st:5,seed,kg:zw(.8,1)}}
  else if(kk==='damhirsch'){E={kk,tier:Math.floor(zw(5,7)),seed}}
  else{E={kk,st:Math.floor(zw(3,5)),seed,jahre:Math.floor(zw(4,7)),staerke:zw(.75,1)}}
  F=HT.full(E);return Object.assign({id:'kino'+seed,n:F&&F.name||KINDS[kk]&&KINDS[kk].name||'Trophäe',p:F&&F.pts||100,m:F&&F.medal||'none',e:F&&(F.e||F.endsLR)||[5,5],en:F&&F.ends,alter:'reif',gew:150,tag:1,t:1},E)}
async function lodgeBereit(){const L=REVIER.LODGE;L.S.p=4;L.S.f=4;
  const T=[];for(let i=0;i<36;i++){const E=trophaeeEintrag(['hirsch','rehbock','damhirsch'][i%3]);E.id='kino'+i;E.t=i+1;T.push(E)}SH.trophaeen=T;shopSave();
  const e=L.e;await lade(e.welt(0,3).x,e.welt(0,3).z,0);PL.onFoot=true;
  if(!await bis(()=>L.fertig()&&L.PR&&L.PR.J,120000))throw new Error('Lodge lädt nicht');
  L.PR.neuLesen&&L.PR.neuLesen();L.PR.allesVorschlagen();await bis(()=>L.PR.ruhe(),90000);await bilder(20);return e}
// Wege: ein zusammenhängendes Stück Straße mit wenig scharfen Kurven
async function strecke(){const alle=[];for(const w of REVIER.WEGE){if(w.pfad||w.b<1)continue;const p=w.p.map(q=>({x:q[0],z:q[1]}));if(p.length<2)continue;
    const fein=[p[0]];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d/6);for(let k=1;k<=n;k++)fein.push({x:mix(a.x,b.x,k/n),z:mix(a.z,b.z,k/n)})}
    const N=18;for(let i=0;i+N<fein.length;i+=4){const s=fein.slice(i,i+N);let kurve=0;for(let k=2;k<s.length;k++){let d=yawZu(s[k-1].x,s[k-1].z,s[k].x,s[k].z)-yawZu(s[k-2].x,s[k-2].z,s[k-1].x,s[k-1].z);kurve+=Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))}
      if(kurve<1.4){alle.push({p:s});alle.push({p:s.slice().reverse()})}}}
  if(!alle.length)throw new Error('keine Strecke');return waehl(alle)}
// Wildkamera: Infrarot-Aussehen und Leiste wie auf den Bildern im Spiel (Name, Monat, Uhrzeit, Temperatur)
let korn=null;
function kameraBild(t,m,uhr,temp){const W=OBEN.clientWidth,H=OBEN.clientHeight;if(OBEN.width!==W||OBEN.height!==H){OBEN.width=W;OBEN.height=H}ob.clearRect(0,0,W,H);
  if(!korn){korn=document.createElement('canvas');korn.width=korn.height=128;const g=korn.getContext('2d'),d=g.createImageData(128,128);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=22}g.putImageData(d,0,0)}
  ob.save();ob.translate(-Math.random()*128,-Math.random()*128);ob.fillStyle=ob.createPattern(korn,'repeat');ob.fillRect(0,0,W+128,H+128);ob.restore();
  const v=ob.createRadialGradient(W/2,H*.55,W*.25,W/2,H*.55,H*.62);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.88)');ob.fillStyle=v;ob.fillRect(0,0,W,H);
  const y=H*.7,h=Math.max(22,W*.055);ob.fillStyle='rgba(0,0,0,.72)';ob.fillRect(0,y,W,h);ob.fillStyle='#eee';ob.font=Math.round(h*.55)+'px monospace';ob.textBaseline='middle';
  ob.textAlign='left';ob.fillText('Wildkamera 1',10,y+h/2);ob.textAlign='right';
  ob.fillText(['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'][m-1]+'  '+String(Math.floor(uhr/60)).padStart(2,'0')+':'+String(uhr%60).padStart(2,'0')+'  '+temp+' °C',W-10,y+h/2)}

// ---------- Steuerung durch die Hülle ----------
K.aufraeumen=[];
function ende(){const S=K.szene;K.szene=null;K.kam=null;K.halt=null;if(!S)return;
  try{S.weg&&S.weg()}catch(e){K.log.push('weg '+e.message)}
  for(const f of K.aufraeumen.splice(0))try{f()}catch(e){}
  optWant=null;optKind=null;optP=0;zl=1;swayMul=1;kick=0;
  if(BAU.sitz){BAU.sitz=null;PL.onFoot=true}
  document.body.classList.remove('kGlas','kZf','kBuehne','kNacht');obenLeer();const fl=document.getElementById('flash');if(fl)fl.style.opacity=0;ruheWelt()}
async function laden(n,seed){
  ende();const def=SZENEN.find(s=>s.n===n);if(!def)throw new Error('Szene '+n+' gibt es nicht');
  Z=zufall(seed*1009+n*7919);K.t=0;K.fertig=null;
  const S=Object.assign({},def);
  paused=false;
  S.dauer=S.dur;
  await S.init.call(S);
  if(S.id==='fernglas')document.body.classList.add('kGlas');if(S.id==='zielfernrohr')document.body.classList.add('kZf');
  S.vorlauf=false;S.laeuft=false;K.szene=S;await bilder(6);
  return {dauer:S.dauer}}
function los(){const S=K.szene;if(!S)return Promise.resolve();return new Promise(ja=>{K.fertig=ja;zuletzt=performance.now();S.laeuft=true})}
window.KINO={
  liste:SZENEN.map(s=>({n:s.n,id:s.id,name:s.name,dur:s.dur})),
  bereit:start(),laden,los,ende,
  ton(){try{initAudio();if(ac&&ac.resume)ac.resume()}catch(e){}},
  leinwand:()=>renderer.domElement,oben:()=>OBEN,log:K.log,K,
  zahlen:()=>{const i=renderer.info.render;return {calls:i.calls,tri:i.triangles,geo:renderer.info.memory.geometries,tex:renderer.info.memory.textures}},
};
// Schuss in Szene 7 zur rechten Zeit
{const _u=updateBreath;updateBreath=function(dt){const r=_u.apply(this,arguments),S=K.szene;if(S&&S.fire&&S.laeuft&&K.t>=S.schussBei)S.fire();return r}}
}
})();
