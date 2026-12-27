'use strict';
// ===================== Handy-Apps: Kamera, Galerie, Foto-Aufgaben =====================
(()=>{
const H=HANDY,Q=H.quellen,I=H.zeichen,S=H.stand,E=H.esc,G=Q.G,V=(x,y,z)=>new THREE.Vector3(x,y,z);
const MAX=60;
// ---------- Fotos: nur auf dem Gerät (IndexedDB), verkleinert, höchstens 60 ----------
let DB=null,FOTOS=null,ohneDb=false;
const URLS=new Map();const url=f=>{let u=URLS.get(f.id);if(!u)URLS.set(f.id,u=URL.createObjectURL(f.blob));return u};
function db(){return DB||(DB=new Promise((ja,nein)=>{const r=indexedDB.open('handytest-fotos',1);r.onupgradeneeded=()=>r.result.createObjectStore('fotos',{keyPath:'id'});r.onsuccess=()=>ja(r.result);r.onerror=()=>nein(r.error)}))}
const tx=async(art,f)=>{const d=await db();return new Promise((ja,nein)=>{const t=d.transaction('fotos',art),o=f(t.objectStore('fotos'));t.oncomplete=()=>ja(o&&o.result);t.onerror=t.onabort=()=>nein(t.error)})};
let LADEN=null;
function fotos(){if(FOTOS)return Promise.resolve(FOTOS);return LADEN||(LADEN=tx('readonly',s=>s.getAll()).catch(e=>{ohneDb=true;return []}).then(L=>FOTOS=(L||[]).sort((a,b)=>a.id-b.id)))}
const neuLaden=()=>{if(['galerie','kamera','aufgaben'].includes(H.ui.app))H.neu()};
async function speichere(f){if(!ohneDb)await tx('readwrite',s=>s.put(f))}
const voll=()=>H.meldung('Galerie ist voll ('+MAX+' Fotos). Lösche welche, dann geht es weiter.','galerie');
function blobAus(bild,q){return new Promise(ja=>bild.toBlob(ja,'image/jpeg',q||.86))}
async function dazu(quelle,meta){const L=await fotos();if(L.length>=MAX){voll();return false}
  let c=quelle;if(typeof quelle==='string'){const im=new Image();im.src=quelle;await im.decode();c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0)}
  const blob=await blobAus(c);if(!blob)return false;const f=Object.assign({id:Date.now()*10+(S.nr++%10),blob,fav:false,abs:Q.heute(),min:Math.floor(Q.zeit.min),info:[]},meta);
  if(L.length>=MAX){voll();return false}
  try{await speichere(f)}catch(e){H.meldung('Das Foto ließ sich nicht speichern – Speicher voll?','galerie');return false}
  L.push(f);H.sichern();if(L.length===MAX)voll();return f}
async function weg(id){const L=await fotos(),i=L.findIndex(f=>f.id===id);if(i<0)return;if(!ohneDb)await tx('readwrite',s=>s.delete(id));L.splice(i,1);const u=URLS.get(id);if(u){URL.revokeObjectURL(u);URLS.delete(id)}if(S.wand===id){S.wand=null;H.sichern()}}
// ====================== Kamera ======================
const K={zoom:1,hoch:false,selbst:false,nimmt:false,letztes:'',blitz:false};H.kameraStand=K;
// Sucher-Feld in Bildschirm-Punkten (720×360, 24 Punkte Statuszeile)
const feld=()=>K.hoch?{x:248,y:24,w:224,h:336}:{x:108,y:24,w:504,h:336};
let cam=null,figur=null;
function fotoCam(aspekt){const h=H.host,w=h.camera;if(!cam)cam=new THREE.PerspectiveCamera(50,1.5,.05,900);
  cam.position.copy(w.position);cam.quaternion.copy(w.quaternion);cam.aspect=aspekt;const v=(K.hoch?64:46)*G;cam.fov=2*Math.atan(Math.tan(v/2)/K.zoom)/G;
  if(K.selbst){const d=V(0,0,0);w.getWorldDirection(d);d.y=0;d.normalize();cam.position.copy(w.position).addScaledVector(d,1.45);cam.position.y+=.05;cam.lookAt(w.position.x,w.position.y-.22,w.position.z)}
  cam.updateProjectionMatrix();cam.updateMatrixWorld(true);return cam}
function szeneBild(aspekt){const h=H.host;figur=figur||Q.welt.ich();if(figur){figur.visible=K.selbst;if(K.selbst){const w=h.camera,d=V(0,0,0);w.getWorldDirection(d);figur.position.set(w.position.x,w.position.y,w.position.z);figur.rotation.y=Math.atan2(d.x,d.z)}}
  const c=fotoCam(aspekt);const zurueck=Q.welt.belichten();h.renderer.render(h.scene,c);zurueck();if(figur)figur.visible=false;return c}
function sucher(){const u=H.ui;if(!u.offen||!u.gross||u.ansicht!=='app'||u.app!=='kamera'||u.klingelt)return;
  const L=H.lage(),f=feld(),r=H.host.renderer,x=Math.floor(L.l+f.x*L.s)-1,y=Math.floor(L.t+f.y*L.s)-1,w=Math.ceil(f.w*L.s)+2,h=Math.ceil(f.h*L.s)+2,yu=innerHeight-y-h;
  r.setScissorTest(true);r.setScissor(x,yu,w,h);r.setViewport(x,yu,w,h);r.clear();szeneBild(f.w/f.h);r.setScissorTest(false);r.setViewport(0,0,innerWidth,innerHeight)}
// ---------- Was ist wirklich drauf? ----------
function pruefe(c){const out=[],ort=c.position;
  for(const t of Q.welt.wild()){let drin=0,frei=0,y0=1e9,y1=-1e9,kern=false;const n=t.punkte.length;
    for(const p of t.punkte){const q=p.clone().project(c),vorn=p.clone().applyMatrix4(c.matrixWorldInverse).z<0;if(!vorn)continue;y0=Math.min(y0,q.y);y1=Math.max(y1,q.y);
      if(Math.abs(q.x)<=1&&Math.abs(q.y)<=1){drin++;if(Q.welt.sicht(ort,p,t)){frei++;if(p===t.kern||p===t.kopf)kern=true}}}
    if(!drin)continue;const h=Math.max(0,Math.min(1,y1)-Math.max(-1,y0))/2;
    out.push({art:t.art,name:t.name,dist:Math.round(ort.distanceTo(t.kern)),hoehe:+h.toFixed(3),drin:+(drin/n).toFixed(2),frei:+(frei/drin).toFixed(2),kern})}
  return out}
const daemmer=()=>{const so=Q.sonne(Q.zeit.monat);return Q.zeit.min>so.unter-30||Q.zeit.min<so.auf+30};
const erkannt=i=>i.drin>=.75&&i.frei>=.6&&i.kern&&i.hoehe>=.035;
async function ausloesen(){if(K.nimmt||!H.host||H.ui.klingelt)return false;const L=await fotos();if(L.length>=MAX){voll();return false}if(K.nimmt)return false;K.nimmt=true;
  try{const r=H.host.renderer,asp=K.hoch?2/3:3/2;let h=innerHeight,w=h*asp;if(w>innerWidth){w=innerWidth;h=w/asp}w=Math.floor(w);h=Math.floor(h);
    r.setViewport(0,0,w,h);r.setScissor(0,0,w,h);r.setScissorTest(true);r.clear();const c=szeneBild(asp);const info=K.selbst?[]:pruefe(c);
    const pr=r.getPixelRatio(),quelle=r.domElement,pw=Math.floor(w*pr),ph=Math.floor(h*pr),f=Math.min(1,1280/Math.max(pw,ph)),b=document.createElement('canvas');b.width=Math.round(pw*f);b.height=Math.round(ph*f);
    b.getContext('2d').drawImage(quelle,0,quelle.height-ph,pw,ph,0,0,b.width,b.height);
    r.setScissorTest(false);r.setViewport(0,0,innerWidth,innerHeight);H.host.neuZeichnen&&H.host.neuZeichnen();
    K.blitz=true;
    const names=info.filter(erkannt).map(i=>i.name),titel=K.selbst?'Selbstbild':names.length?[...new Set(names)].join(' und '):'Aufnahme';
    const foto=await dazu(b,{quelle:'kamera',titel,format:K.hoch?'hoch':'quer',zoom:K.zoom,selbst:K.selbst,info,dunkel:daemmer()});
    if(!foto)return false;K.letztes=url(foto);H.apps.aufgaben.neu(foto);return foto}
  finally{K.nimmt=false;if(H.ui.app==='kamera'){H.neu();K.blitz=false}}}
const ZOOMS=[1,2,4,6];
let finger=new Map(),abstand=0;
H.apps.kamera={ausloesen,sucher,pruefe,
  zeige(){fotos().then(L=>{if(L.length&&!K.letztes){K.letztes=url(L[L.length-1]);if(H.ui.app==='kamera')H.neu()}});const f=feld(),n=FOTOS?FOTOS.length:0;
    return {ganz:true,klasse:'hCam',html:'<div class="hFeld" style="left:'+f.x+'px;top:'+(f.y-24)+'px;width:'+f.w+'px;height:'+f.h+'px"></div>'+(K.blitz?'<div class="hBlitz"></div>':'')+
      '<div class="hSpalte links"><button class="hKnopf rund" data-h="zurueck" aria-label="Zurück">'+I('zurueck')+'</button><button class="hKnopf" data-a="format">'+(K.hoch?'Hoch':'Quer')+'</button><button class="hKnopf'+(K.selbst?' an':'')+'" data-a="selbst">'+I('drehen')+'<small>Selbstbild</small></button>'+
      '<button class="hMini" data-a="galerie" aria-label="Galerie">'+(K.letztes?'<img src="'+K.letztes+'" alt="">':I('galerie'))+'</button></div>'+
      '<div class="hSpalte rechts"><button class="hKnopf rund" data-h="start" aria-label="Startseite">'+I('start')+'</button><button class="hAusloeser" data-a="foto" aria-label="Auslösen"'+(n>=MAX?' disabled':'')+'></button><div class="hZooms">'+ZOOMS.map(z=>'<button class="hKnopf'+(Math.abs(K.zoom-z)<.05?' an':'')+'" data-a="zoom" data-z="'+z+'">'+z+'×</button>').join('')+'</div></div>'+
      (n>=MAX?'<div class="hHinweis">Galerie voll ('+MAX+')</div>':K.selbst?'<div class="hHinweis">Selbstbild: Platzhalter, die Figur kommt später</div>':Math.abs(K.zoom-Math.round(K.zoom))>.05?'<div class="hHinweis">'+K.zoom.toFixed(1).replace('.',',')+'×</div>':'')}},
  danach(el){const f=el.querySelector('.hFeld');if(!f)return;finger.clear();
    f.onpointerdown=e=>{e.stopPropagation();f.setPointerCapture(e.pointerId);finger.set(e.pointerId,[e.clientX,e.clientY]);abstand=0};
    f.onpointermove=e=>{const p=finger.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;
      if(finger.size===1)Q.welt.umsehen(dx/K.zoom,dy/K.zoom);else{const [a,b]=[...finger.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(abstand)setzeZoom(K.zoom*d/abstand,false);abstand=d}};
    f.onpointerup=f.onpointercancel=e=>{const viele=finger.size>1;finger.delete(e.pointerId);abstand=0;if(viele&&!finger.size)H.neu()};
    f.onwheel=e=>{e.preventDefault();setzeZoom(K.zoom*Math.exp(-e.deltaY*.0012),true)}},
  wisch:()=>true,
  aktion(a,d){if(a==='foto')return void ausloesen();if(a==='zoom')K.zoom=+d.z;else if(a==='format')K.hoch=!K.hoch;else if(a==='selbst'){K.selbst=!K.selbst;K.zoom=1}else if(a==='galerie')return H.zeigeApp('galerie');H.neu()},
  weg(){K.selbst=false}};
function setzeZoom(z,neu){K.zoom=Math.max(1,Math.min(6,+z.toFixed(2)));if(neu)H.neu()}
addEventListener('keydown',e=>{if(e.code==='Space'&&H.ui.offen&&H.ui.gross&&H.ui.app==='kamera'){e.preventDefault();if(!e.repeat)ausloesen()}});
// ====================== Galerie ======================
let nurFav=false,sicherWeg=false;
const sicht=()=>(FOTOS||[]).filter(f=>!nurFav||f.fav).slice().reverse();
const wann=f=>Q.datumText(f.abs)+' · '+Q.uhr(f.min);
const datei=f=>new File([f.blob],'treeline-'+f.id+'.jpg',{type:'image/jpeg'});
function laden_(f){const a=document.createElement('a');a.href=url(f);a.download='treeline-'+f.id+'.jpg';document.body.appendChild(a);a.click();a.remove();H.meldung('Foto wird heruntergeladen.','galerie')}
// Teilen direkt im Tippen aufrufen (sonst lehnt das Gerät ab)
function teilen(f){const d=datei(f);if(navigator.share&&navigator.canShare&&navigator.canShare({files:[d]})){navigator.share({files:[d],title:f.titel}).catch(e=>{if(e.name!=='AbortError')laden_(f)})}else laden_(f)}
H.apps.galerie={dazu,fotos,weg,
  zeige(u){if(!FOTOS){fotos().then(neuLaden);return {html:'<p class="hLeer">Lädt …</p>'}}
    if(u&&u.wand){const f=FOTOS.find(x=>x.id===u.wand);if(!f)return {titel:'Lodge',html:'<p class="hLeer">Foto nicht mehr da.</p>'};
      return {titel:'In der Lodge',html:'<div class="hWand"><div class="hRahmen '+(f.format==='hoch'?'hoch':'')+'"><img src="'+url(f)+'" alt=""></div><div class="hSchild">'+E(f.titel)+' · '+wann(f)+'</div></div>'}}
    if(u&&u.foto){const L=sicht();let i=L.findIndex(f=>f.id===u.foto);if(i<0)i=Math.min(u.i||0,L.length-1);const f=L[i];
      if(!f)return {titel:'Galerie',html:'<p class="hLeer">Keine Fotos mehr.</p>'};u.foto=f.id;u.i=i;
      return {titel:f.titel,kopf:'<span class="hInfo">'+(i+1)+' von '+L.length+'</span>',html:'<div class="hAnsicht galerie"><div class="hBildFeld"><img src="'+url(f)+'" alt=""></div><div class="hSeitlich"><span>'+wann(f)+(S.wand===f.id?' · hängt in der Lodge':'')+'</span>'+
        (sicherWeg?'<b>Wirklich löschen?</b><button class="hKnopf rot breit" data-a="ja">Ja, löschen</button><button class="hKnopf breit" data-a="nein">Behalten</button>':
        '<button class="hKnopf breit'+(f.fav?' an':'')+'" data-a="fav">'+I('stern')+(f.fav?'Favorit ✓':'Favorit')+'</button><button class="hKnopf breit" data-a="teilen">'+I('teilen')+'Teilen</button><button class="hKnopf breit" data-a="wand">'+I('rahmen')+'In der Lodge aufhängen</button><button class="hKnopf breit" data-a="loesch">'+I('muell')+'Löschen</button>')+
        '<div class="hReihe"><button class="hKnopf rund" data-a="blatt" data-n="-1" aria-label="Voriges"'+(i<=0?' disabled':'')+'>'+I('zurueck')+'</button><button class="hKnopf rund" data-a="blatt" data-n="1" aria-label="Nächstes"'+(i>=L.length-1?' disabled':'')+'>'+I('weiter')+'</button></div></div></div>'}}
    const L=sicht(),n=FOTOS.length;
    return {titel:'Galerie',kopf:'<span class="hInfo'+(n>=MAX?' schlecht':'')+'">'+n+' von '+MAX+(n>=MAX?' – voll!':'')+'</span><button class="hKnopf'+(nurFav?'':' an')+'" data-a="alle">Alle</button><button class="hKnopf'+(nurFav?' an':'')+'" data-a="favs">Favoriten</button>',
      html:(n>=MAX?'<div class="hVoll">Die Galerie ist voll. Lösche Fotos, um neue zu speichern.</div>':'')+(ohneDb?'<div class="hVoll">Das Gerät erlaubt keinen Speicher – Fotos bleiben nur bis zum Neuladen.</div>':'')+'<div class="hRasterF vier" data-scroll="gal">'+
        (L.length?L.map(f=>'<button class="hFotoK" data-a="auf" data-id="'+f.id+'"><img src="'+url(f)+'" alt="">'+(f.fav?'<em>'+I('stern')+'</em>':'')+'<span>'+E(f.titel)+'</span></button>').join(''):'<p class="hLeer">'+(nurFav?'Noch kein Favorit.':'Noch keine Fotos. Öffne die Kamera und drück ab.')+'</p>')+'</div>'}},
  aktion(a,d){const u=H.ui.unter,f=u&&u.foto&&FOTOS.find(x=>x.id===u.foto);
    if(a==='alle')nurFav=false;else if(a==='favs')nurFav=true;else if(a==='auf'){sicherWeg=false;return H.unter({foto:+d.id})}
    else if(!f)return;else if(a==='blatt')return void this.wisch(+d.n);
    else if(a==='fav'){f.fav=!f.fav;speichere(f).catch(()=>{})}else if(a==='teilen')return teilen(f)
    else if(a==='wand'){S.wand=f.id;H.sichern();return H.unter({wand:f.id})}
    else if(a==='loesch')sicherWeg=true;else if(a==='nein')sicherWeg=false;
    else if(a==='ja'){if(!sicherWeg)return;sicherWeg=false;const i=sicht().findIndex(x=>x.id===f.id);weg(f.id).then(()=>{const L=sicht();if(!L.length)H.zurueck();else{u.i=Math.min(i,L.length-1);u.foto=L[u.i].id;H.neu()}});return}
    H.neu()},
  wisch(n){const u=H.ui.unter;if(!u||!u.foto)return false;const L=sicht(),i=L.findIndex(f=>f.id===u.foto),j=i+n;if(j<0)return false;if(j<L.length){u.foto=L[j].id;sicherWeg=false;H.neu()}return true},
  zurueck(){if(sicherWeg){sicherWeg=false;return true}return false},weg(){sicherWeg=false}};
// ====================== Foto-Aufgaben ======================
const REH=['rehbock','ricke','kitz'],SAU=['keiler','bache','ueberl','frischling'],ROT=['hirsch','alttier'];
const pz=x=>Math.round(x*100)+' %';
// Warum zählt das beste passende Stück nicht?
function mangel(f,arten,was,o){const L=f.info.filter(i=>arten.includes(i.art));if(!L.length)return 'Kein '+was+' im Bild.';
  const i=L.slice().sort((a,b)=>(erkannt(b)-erkannt(a))||b.hoehe-a.hoehe)[0];
  if(i.drin<(o.ganz?.97:.75))return i.name+' ist nur zum Teil im Bild.';if(i.frei<.6||!i.kern)return i.name+' ist zu stark verdeckt.';
  if(i.hoehe<o.h)return i.name+' ist zu klein: '+pz(i.hoehe)+' der Bildhöhe, nötig sind '+pz(o.h)+'.';if(o.nah&&i.dist>=o.nah)return 'Zu weit weg: '+i.dist+' m, nötig unter '+o.nah+' m.';if(o.fern&&i.dist<o.fern)return 'Zu nah: '+i.dist+' m, nötig ab '+o.fern+' m.';return ''}
const AUFGABEN=[
  {id:'hirsch',titel:'Rothirsch unter 80 m',info:'Ein Hirsch mit Geweih, gut zu sehen.',lohn:150,pruef:f=>mangel(f,['hirsch'],'Rothirsch',{h:.10,nah:80})},
  {id:'zwei',titel:'Zwei Stücke auf einem Bild',info:'Zwei Tiere, beide klar zu erkennen.',lohn:120,pruef:f=>{const n=f.info.filter(i=>erkannt(i)&&i.hoehe>=.07).length;return n>=2?'':'Nur '+n+' Stück klar und groß genug im Bild, nötig sind 2.'}},
  {id:'reh',titel:'Rehwild formatfüllend',info:'Reh mindestens ein Drittel der Bildhöhe.',lohn:150,pruef:f=>mangel(f,REH,'Reh',{h:.33})},
  {id:'sau',titel:'Sauen im Dämmerlicht',info:'Schwarzwild am Abend oder in der Nacht.',lohn:200,pruef:f=>mangel(f,SAU,'Schwarzwild',{h:.08})||(f.dunkel?'':'Es ist zu hell – warte bis zum Abend.')},
  {id:'fuchs',titel:'Fuchs erwischt',info:'Der Rote, frei im Bild.',lohn:120,pruef:f=>mangel(f,['fuchs'],'Fuchs',{h:.07})},
  {id:'weit',titel:'Rotwild im Hochformat',info:'Hochformat: ganzes Stück, ab 40 m Abstand.',lohn:180,pruef:f=>(f.format!=='hoch'?'Nimm das Hochformat.':mangel(f,ROT,'Rotwild',{h:.09,fern:40,ganz:true}))}];
let letztes={};
H.apps.aufgaben={AUFGABEN,
  neu(f){letztes={};for(const a of AUFGABEN){if(S.geschafft[a.id])continue;const m=f.selbst?'Das war ein Selbstbild.':a.pruef(f);letztes[a.id]=m;
      if(!m){S.geschafft[a.id]={foto:f.id,abs:f.abs};H.gutschreiben(a.lohn);H.meldung('Geschafft: '+a.titel+' · +'+H.fmt(a.lohn),'aufgaben')}}
    S.letztesUrteil=letztes;H.sichern()},
  zeige(){const U=S.letztesUrteil||{},n=Object.keys(S.geschafft).length;
    return {titel:'Foto-Aufgaben',kopf:'<span class="hInfo">'+n+' von '+AUFGABEN.length+' · <b>'+H.fmt(S.geld)+'</b></span><button class="hKnopf gruen" data-a="kamera">'+I('kamera')+'Zur Kamera</button>',html:'<div class="hAufgaben" data-scroll="auf">'+AUFGABEN.map(a=>{const ok=S.geschafft[a.id];return '<div class="hAufgabe'+(ok?' ok':'')+'"><span class="hHaken">'+I(ok?'haken':'aufgaben')+'</span><div><b>'+a.titel+'</b><span>'+a.info+'</span><small>'+(ok?'Geschafft – '+H.fmt(a.lohn)+' erhalten':U[a.id]?'Letztes Foto: '+U[a.id]:'Belohnung '+H.fmt(a.lohn))+'</small></div></div>'}).join('')+'</div>'}},
  aktion(a){if(a==='kamera')H.zeigeApp('kamera')}};
})();
