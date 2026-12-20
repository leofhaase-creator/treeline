'use strict';
// ===================== Trophäenraum – NUR im Testordner test/ =====================
// Diese Datei liegt bewusst NICHT in js/. werkzeuge/testordner.sh kopiert sie nach test/js/ und lädt sie nur in test/index.html.
// Das echte Spiel behält die Trophäenwand in der Lodge (js/hirschtrophaeen.js, htWall).
// Hier: ein eigener Raum, in dem ALLE präparierten Trophäen (SH.trophaeen, nach Wertung sortiert) ordentlich an den vier Wänden hängen.
// Wischen = umsehen, zwei Finger / Mausrad = zoomen, Tippen auf eine Trophäe = große Ansicht wie an der Lodge-Wand (HT.open).
// „Beispiele einfügen“ legt 12 Beispiel-Trophäen an (nur im Testspeicher tltest:, mit Kennung demo…), „Beispiele entfernen“ nimmt sie wieder weg.
// Benutzt nur HT (hirschtrophaeen.js): HT.sorted, HT.full, HT.trophyGroup, HT.haengen, HT.open. Einziger neuer globaler Name: TRR.
if(!window.TL_TESTORDNER)throw new Error('trophaeenraum.js gehört nur in den Testordner');

const TRR=(()=>{
const R={open:false,sc:null,cam:null,root:null,hits:[],yaw:0,pitch:-.04,fov:62,was:false,key:'',n:0,W:8,ray:null};
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;');

// ---------- Oberfläche (Milchglas) ----------
(()=>{const css=document.createElement('style');css.textContent=`
#trrBtn{position:fixed;left:calc(max(12px,env(safe-area-inset-left)) + 196px);bottom:12px;z-index:8;display:block;padding:6px 12px;border-radius:10px;background:rgba(120,80,30,.6);border:1px solid rgba(255,255,255,.3);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff6ea;font:600 15px 'Barlow Condensed',sans-serif;cursor:pointer}
body.trRaum>*:not(#game):not(#trrOv):not(#htOv):not(#rotate):not(#fade):not(script){visibility:hidden!important}
#trrOv{position:fixed;inset:0;z-index:58;display:none;touch-action:none}
#trrDrag{position:absolute;inset:0}
#trrOv .trrP{position:absolute;padding:8px 14px;border-radius:12px;background:rgba(12,14,12,.58);border:1px solid rgba(255,255,255,.22);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#fff6ea;font:600 16px 'Barlow Condensed',sans-serif}
#trrTitel{left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);pointer-events:none;white-space:nowrap}
#trrTitel small{opacity:.7;font-weight:500;margin-left:8px}
#trrBar{left:50%;bottom:12px;transform:translateX(-50%);display:flex;gap:8px;padding:6px}
#trrBar button{white-space:nowrap;min-height:42px;padding:0 16px;border-radius:9px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.08);color:#fff6ea;font:600 16px 'Barlow Condensed',sans-serif;cursor:pointer;display:block}
#trrBar button.main{background:rgba(200,70,31,.55)}
#trrLeer{left:50%;top:44%;transform:translate(-50%,-50%);text-align:center;display:none;pointer-events:none;max-width:70vw}
`;document.head.appendChild(css);
const b=document.createElement('button');b.id='trrBtn';b.textContent='Trophäenraum';document.body.appendChild(b);b.addEventListener('click',e=>{e.stopPropagation();oeffnen()});
['pointerdown','touchstart'].forEach(ev=>b.addEventListener(ev,e=>e.stopPropagation()));
const ov=document.createElement('div');ov.id='trrOv';
ov.innerHTML='<div id="trrDrag"></div><div id="trrTitel" class="trrP"></div><div id="trrLeer" class="trrP">Noch keine präparierten Trophäen.<br>Mit „Beispiele einfügen“ bekommst du 12 zum Ansehen.</div>'+
  '<div id="trrBar" class="trrP"><button id="trrBsp">Beispiele einfügen</button><button id="trrOhne">Beispiele entfernen</button><button id="trrX" class="main">Zurück ins Spiel</button></div>';
document.body.appendChild(ov);
$('trrX').onclick=schliessen;$('trrBsp').onclick=beispiele;$('trrOhne').onclick=ohneBeispiele;
const pts=new Map(),d=$('trrDrag');let down=null;
d.addEventListener('pointerdown',e=>{pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===1)down={x:e.clientX,y:e.clientY,t:performance.now(),moved:0};else if(down)down.moved=99;try{d.setPointerCapture(e.pointerId)}catch(_){}});
d.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;
  if(pts.size===1){const dx=e.clientX-p.x,dy=e.clientY-p.y;R.yaw-=dx*.0052*R.fov/62;R.pitch=Math.max(-.6,Math.min(.6,R.pitch-dy*.0042*R.fov/62));if(down)down.moved+=Math.abs(dx)+Math.abs(dy);p.x=e.clientX;p.y=e.clientY}
  else{const o=[...pts.values()],d0=Math.hypot(o[0].x-o[1].x,o[0].y-o[1].y);p.x=e.clientX;p.y=e.clientY;const o2=[...pts.values()],d1=Math.hypot(o2[0].x-o2[1].x,o2[0].y-o2[1].y);if(d0>0)R.fov=Math.max(22,Math.min(85,R.fov*d0/d1))}});
const up=e=>{const had=pts.has(e.pointerId);pts.delete(e.pointerId);
  if(had&&e.type==='pointerup'&&down&&pts.size===0&&down.moved<9&&performance.now()-down.t<600)tippen(e.clientX,e.clientY);if(pts.size===0)down=null};
d.addEventListener('pointerup',up);d.addEventListener('pointercancel',up);
d.addEventListener('wheel',e=>{R.fov=Math.max(22,Math.min(85,R.fov*(1+e.deltaY*.0012)));e.preventDefault()},{passive:false});
})();

// ---------- Holz-Bilder ----------
function holz(c1,c2,streifen,w,h){const c=document.createElement('canvas');c.width=256;c.height=256;const x=c.getContext('2d');x.fillStyle=c1;x.fillRect(0,0,256,256);
  for(let i=0;i<streifen;i++){x.fillStyle=i%2?c2:c1;const bw=256/streifen;x.globalAlpha=.55;x.fillRect(i*bw,0,bw,256);x.globalAlpha=1;x.fillStyle='rgba(0,0,0,.45)';x.fillRect(i*bw,0,2,256)}
  for(let i=0;i<260;i++){x.fillStyle='rgba(0,0,0,'+(Math.random()*.06)+')';x.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*2,10+Math.random()*60)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w,h);if(THREE.sRGBEncoding)t.encoding=THREE.sRGBEncoding;return t}
function schild(zeilen,w,h){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const x=c.getContext('2d');
  x.fillStyle='rgba(20,14,8,.9)';x.fillRect(0,0,c.width,c.height);x.strokeStyle='rgba(232,195,90,.7)';x.lineWidth=4;x.strokeRect(6,6,c.width-12,c.height-12);
  x.textAlign='center';x.textBaseline='middle';zeilen.forEach((z,i)=>{x.fillStyle=z.c||'#fff6ea';x.font=(i?'500 ':'700 ')+Math.round(c.height*(i?.27:.34))+'px "Barlow Condensed",sans-serif';x.fillText(z.t,c.width/2,c.height*(zeilen.length===1?.5:i?.72:.3),c.width-24)});
  const t=new THREE.CanvasTexture(c);if(THREE.sRGBEncoding)t.encoding=THREE.sRGBEncoding;return t}

// ---------- Raum bauen ----------
const heisst=t=>t.kk==='rehbock'?'Rehbock':t.kk==='damhirsch'?'Damhirsch':'Rothirsch';
function frei(){if(R.root){R.sc.remove(R.root);R.root.traverse(o=>{if(o.isMesh&&o.geometry&&!HT.geteilt(o.geometry))o.geometry.dispose();if(o.material&&o.material.map&&!o.material.map.geteilt)o.material.map.dispose()});R.root=null}R.hits=[]}
function bauen(){
  const L=HT.sorted(),key=L.map(t=>t.id).join(',');if(R.root&&key===R.key)return;R.key=key;frei();R.n=L.length;
  if(!R.sc){const s=R.sc=new THREE.Scene();s.background=new THREE.Color(0x1d150e);s.add(new THREE.HemisphereLight(0xfff1dc,0x3a2a1c,.75));
    R.cam=new THREE.PerspectiveCamera(R.fov,1,.05,60);R.ray=new THREE.Raycaster()}
  const root=R.root=new THREE.Group();R.sc.add(root);
  const per=Math.max(3,Math.ceil(L.length/4)),W=Math.max(7.2,per*1.5+1),half=W/2,HH=3.4;R.W=W;
  const wallM=new THREE.MeshStandardMaterial({map:holz('#7a5636','#6c4a2e',9,W/3,1.2),roughness:.92}),floorM=new THREE.MeshStandardMaterial({map:holz('#8a6440','#7a5836',14,W/3,W/3),roughness:.85}),deckeM=new THREE.MeshStandardMaterial({color:0x4a3322,roughness:.95});
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(W,W),floorM);fl.rotation.x=-Math.PI/2;root.add(fl);
  const dk=new THREE.Mesh(new THREE.PlaneGeometry(W,W),deckeM);dk.rotation.x=Math.PI/2;dk.position.y=HH;root.add(dk);
  // Balken an der Decke
  for(let i=-1;i<=1;i++){const bk=new THREE.Mesh(new THREE.BoxGeometry(W,.2,.22),new THREE.MeshStandardMaterial({color:0x3a2616,roughness:.9}));bk.position.set(0,HH-.1,i*W/3.2);root.add(bk)}
  const L1=new THREE.PointLight(0xffe2b8,.9,W*2.2,1.6);L1.position.set(0,HH-.35,0);root.add(L1);
  // Wände: Wand 0 vorn (Blick nach „vorn“), dann im Uhrzeigersinn. Beste Stücke zuerst an Wand 0.
  for(let w=0;w<4;w++){const a=w*Math.PI/2,wg=new THREE.Group();wg.rotation.y=a;wg.position.set(-Math.sin(a)*half,0,-Math.cos(a)*half);root.add(wg);
    const wm=new THREE.Mesh(new THREE.BoxGeometry(W+.2,HH,.12),wallM);wm.position.set(0,HH/2,-.06);wg.add(wm);
    const sockel=new THREE.Mesh(new THREE.BoxGeometry(W,.16,.05),new THREE.MeshStandardMaterial({color:0x3a2616,roughness:.9}));sockel.position.set(0,.08,.025);wg.add(sockel);
    const lw=new THREE.PointLight(0xffe2b8,.55,7,1.5);lw.position.set(0,2.9,1.6);wg.add(lw);
    const mine=L.slice(w*per,(w+1)*per);
    mine.forEach((T,j)=>{const idx=w*per+j,F=HT.full(T);if(!F)return;const x=(j-(mine.length-1)/2)*1.5;
      // Brett-Platte hinter jeder Trophäe (dunkles Holz), damit sie sich von der Wand abheben
      const bt=new THREE.Mesh(new THREE.BoxGeometry(1.34,1.62,.03),new THREE.MeshStandardMaterial({color:0x4b3320,roughness:.9}));bt.position.set(x,1.95,.015);wg.add(bt);
      const g=HT.trophyGroup(F);HT.haengen(g,x,1.98,1.22,1.46,.03,.012);wg.add(g);
      const M=HT.MEDAL[T.m||'none'],sc=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.3),new THREE.MeshBasicMaterial({map:schild([{t:heisst(T)+' · '+(T.kk==='rehbock'?(T.en||(T.e&&T.e[0])||0)+' Enden':T.e[0]+' + '+T.e[1]+' Enden')},{t:(T.p!=null?(Math.round(T.p*100)/100).toLocaleString('de-DE',{minimumFractionDigits:2})+' CIC'+(M.i?' '+M.i:''):'keine Wertung'),c:T.p!=null?M.c:'#9a8f82'}],1.2,.3)}));
      sc.position.set(x,.96,.02);wg.add(sc);
      const hit=new THREE.Mesh(new THREE.BoxGeometry(1.34,1.9,.3),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(x,1.65,.1);hit.userData.idx=idx;wg.add(hit);R.hits.push(hit)})}
  root.updateMatrixWorld(true)}

// ---------- Öffnen, Schließen, Tippen ----------
function oeffnen(){
  if(R.open)return;if(typeof started!=='undefined'&&!started)return;if(!HT.ready){msg('Trophäen werden noch geladen – gleich nochmal',2.4);return}
  try{if(typeof closeReview==='function'&&revOpen)closeReview()}catch(e){}
  R.was=paused;paused=true;R.open=true;R.yaw=0;R.pitch=-.04;R.fov=62;
  document.body.classList.add('trRaum');$('trrOv').style.display='block';ui()}
function schliessen(){R.open=false;paused=R.was;document.body.classList.remove('trRaum');$('trrOv').style.display='none'}
function ui(){bauen();const n=HT.sorted().length;$('trrTitel').innerHTML='Trophäenraum<small>'+n+' Trophäe'+(n===1?'':'n')+' · wischen zum Umsehen · Trophäe antippen</small>';$('trrLeer').style.display=n?'none':'block'}
function tippen(cx,cy){if(!R.open||!R.hits.length)return;const c=kamera();
  R.ray.setFromCamera(new THREE.Vector2(cx/innerWidth*2-1,-(cy/innerHeight)*2+1),c);const h=R.ray.intersectObjects(R.hits,false)[0];
  if(h)HT.open(h.object.userData.idx)}

// ---------- Beispiele ----------
function beispiele(){
  if(!HT.ready){msg('Trophäen werden noch geladen – gleich nochmal',2.4);return}
  const L=HT.list(),rr=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),neu=[];let k=0;const t=Date.now();
  const add=E=>{k++;neu.push(Object.assign({id:'demo'+t.toString(36)+k},E,{alter:E.alter||'mittelalt',gew:E.gew||100,tag:rr(1,40),t:t+k}))};
  for(const [st,aw] of [[1,.1],[2,.3],[3,.55],[3,.9],[4,.75],[2,.95]]){const seed=rr(1,99999),kg=.2+Math.random()*.7,alt=st>=4,T=HT.make(st,seed,kg,alt,aw);
    add({kk:'hirsch',st:T.st,seed,kg:+T.kgFrac.toFixed(3),alt:alt?1:0,aw,n:T.name,e:T.e,p:T.pts,m:T.medal,gew:rr(110,190)})}
  for(let i=0;i<3;i++){const seed=rr(1,99999),T=Object.assign(RBS.bock(seed,rr(2,7),.25+Math.random()*.7),{kk:'rehbock'});
    add({kk:'rehbock',st:T.stufe,seed,jahre:T.jahre,staerke:+T.staerke.toFixed(3),n:T.name,e:[T.ends,0],en:T.ends,p:T.pts,m:T.medal,gew:rr(16,26)})}
  if(typeof DAMSPIEL!=='undefined'&&typeof DSS!=='undefined'&&DSS.ready)for(const tier of [2,4,6]){const seed=rr(1,99999),T=DAMSPIEL.trophae(tier,seed);if(T)add({kk:'damhirsch',tier,seed,n:T.name,e:T.endsLR,p:T.pts,m:T.medal,gew:rr(70,110)})}
  for(const e of neu)L.push(e);if(typeof shopSave==='function')shopSave();try{HT.wall()}catch(e){}ui()}
function ohneBeispiele(){const L=HT.list();for(let i=L.length-1;i>=0;i--)if(String(L[i].id).startsWith('demo'))L.splice(i,1);if(typeof shopSave==='function')shopSave();try{HT.wall()}catch(e){}ui()}

// ---------- Zeichnen (wie die große Ansicht: eigene Schleife, solange der Raum offen ist) ----------
function kamera(){const c=R.cam,cp=Math.cos(R.pitch);c.fov=R.fov;c.aspect=innerWidth/innerHeight;c.position.set(0,1.62,0);
  c.lookAt(Math.sin(R.yaw)*cp,1.62+Math.sin(R.pitch),-Math.cos(R.yaw)*cp);c.updateProjectionMatrix();c.updateMatrixWorld(true);return c}
function zeichnen(){const c=kamera();renderer.clear();renderer.render(R.sc,c)}
if(typeof loop==='function'){const _lp=loop;loop=function(){
  if(R.open&&!document.body.classList.contains('htOv')){try{zeichnen()}catch(e){console.warn('Trophäenraum',e);schliessen()}requestAnimationFrame(loop);return}
  return _lp.apply(this,arguments)}}
// Beim Zurückkehren aus der großen Ansicht: Liste kann sich geändert haben
setInterval(()=>{if(R.open&&!document.body.classList.contains('htOv'))try{ui()}catch(e){}},1500);
return {open:oeffnen,close:schliessen,beispiele,ohneBeispiele,get state(){return R},build:bauen};
})();
