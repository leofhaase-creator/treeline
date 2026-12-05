// ===================== Schießstand: Üben und Gewöhnen (Teil 4, 05.12.) =====================
// 1) Gleiche Ballistik und Nullung wie auf der Jagd: dropAt() mit w.zero (Fleck-Entfernung, treeline-zero), keine Zufalls-Montagefehler mehr.
// 2) „Eigene Einschießung“ je Waffe: Türme verstellen und festlegen → SH.fit[w].ez={on,ch,cv}, gilt dann auch auf der Jagd.
// 3) Ablage: alle Waffen, Zielfernrohre, Munitionssorten, Schalldämpfer, Ferngläser/Wärmebild und Taschenlampe kostenlos, unendlich Munition.
//    Solange man am Stand ist, steckt die Leih-Ausrüstung in SH; die eigene liegt in RANGE_FREE.keep und kommt beim Verlassen zurück.
//    Gespeichert (Gerät und Server) wird immer nur die eigene Ausrüstung.
const RANGE_FREE={on:false,keep:null};
const RF_WEAPONS=()=>Object.keys(WEAPONS).filter(k=>k!=='kipp');          // Kipplauf kommt später
const RF_AMMO=999;

// ---------- Treffpunktlage: Standard (Fleck) oder eigene Einschießung ----------
zeroInfo=function(id){
  id=id||cfg.weapon;const f=SH.fit[id]||(SH.fit[id]={glass:null,ammo:null,stock:'holz',supp:null});
  if(f.ch==null)f.ch=0;if(f.cv==null)f.cv=0;f.zh=0;f.zv=0;
  if(!f.rmode)f.rmode=f.ez&&f.ez.on?'eigen':'std';
  return f;
};
poiMrad=function(id){
  id=id||cfg.weapon;const f=SH.fit[id];if(!f)return {h:0,v:0};
  if(isStand())return f.rmode==='eigen'?{h:(f.ch||0)*.1,v:(f.cv||0)*.1}:{h:0,v:0};
  return f.ez&&f.ez.on?{h:(f.ez.ch||0)*.1,v:(f.ez.cv||0)*.1}:{h:0,v:0};
};
// Beim Speichern/Verlassen: Einschießung aus der Leih-Ausrüstung in die eigene übernehmen
function rfZeroFix(id){
  const f=zeroInfo(id),ez={on:f.rmode==='eigen',ch:f.ch|0,cv:f.cv|0};
  f.ez=ez;
  const k=RANGE_FREE.keep;if(k){k.fit=k.fit||{};const kf=k.fit[id]||(k.fit[id]={glass:null,ammo:null,stock:'holz',supp:null});kf.ez=Object.assign({},ez)}
  if(!RANGE_FREE.on)shopSave();
  if(typeof saveSoon==='function')saveSoon('einschiessen');
  msg(ez.on?'Eigene Einschießung festgelegt – gilt jetzt auch auf der Jagd ('+W().name+')':'Standard-Nullung festgelegt – Treffer sitzen auf dem Fleck',3.5);
}

// ---------- Leih-Ausrüstung ----------
function rfFreeShop(own){
  const S=JSON.parse(JSON.stringify(own));
  S.weapons=RF_WEAPONS();S.glasses=Object.keys(SHOP_GLASS);S.supps=Object.keys(SHOP_SUPP);S.binos=Object.keys(GLASSES);S.extras=['lampe'];S.ammo={};
  for(const w of S.weapons){for(const t of Object.keys(SHOP_AMMO))S.ammo[w+'_'+t]=RF_AMMO;
    const f=S.fit[w]||(S.fit[w]={glass:'z28',ammo:w+'_tm',stock:'holz',supp:null});if(f.glass===undefined)f.glass='z28';
    f.rmode=f.ez&&f.ez.on?'eigen':'std';f.ch=f.ez?f.ez.ch|0:0;f.cv=f.ez?f.ez.cv|0:0}
  return S;
}
function rfRefresh(){try{applyShop();buildRifle();buildReticle();renderAmmo();renderHud()}catch(e){console.warn('Ablage:',e)}}
function rfEnter(){
  try{const w=document.getElementById('warn');if(w)w.style.opacity='0';warnLvl=0}catch(e){}
  if(RANGE_FREE.on)return;
  shopLoad();RANGE_FREE.keep=JSON.parse(JSON.stringify(SH));SH=rfFreeShop(RANGE_FREE.keep);RANGE_FREE.on=true;rfRefresh();
}
function rfLeave(){
  if(!RANGE_FREE.on)return;
  const k=RANGE_FREE.keep;RANGE_FREE.on=false;RANGE_FREE.keep=null;SH=k;shopSave();
  if(typeof LAMP!=='undefined'&&LAMP.on&&!(SH.extras||[]).includes('lampe'))lampSet(false,true);
  rfRefresh();
}
{const _l=shopLoad;shopLoad=function(){if(RANGE_FREE.on&&SH)return SH;return _l.apply(this,arguments)}}
{const _s=shopSave;shopSave=function(){if(RANGE_FREE.on)return;return _s.apply(this,arguments)}}
{const _u=useRound;useRound=function(){if(RANGE_FREE.on)return;return _u.apply(this,arguments)}}
{const _b=buildWorld;buildWorld=function(key){const r=_b.apply(this,arguments);try{if(MP&&MP.mode==='stand')rfEnter();else rfLeave()}catch(e){console.warn(e)}return r}}
// Spielstand: immer die eigene Ausrüstung speichern
addEventListener('load',()=>{if(typeof saveCollect!=='function')return;const _c=saveCollect;saveCollect=function(){
  if(!RANGE_FREE.on)return _c.apply(this,arguments);const cur=SH;SH=RANGE_FREE.keep;try{return _c.apply(this,arguments)}finally{SH=cur}}});

// ---------- Frei umdrehen am Stand ----------
// (ui.js / desktop.js: Stand begrenzt den Blick nicht mehr seitlich, siehe isStand() dort)

// ---------- Ablage (Fenster) ----------
function rfOpen(){if(typeof rgUnlock==='function')rgUnlock();optWant=null;paused=true;$('ablOv').style.display='flex';rfRender()}
function rfClose(){$('ablOv').style.display='none';paused=false}
function rfRender(){
  const box=$('ablBody');box.textContent='';const f=shopFit(),w=SH.active;
  const sec=(t,items,cur,pick,sub)=>{const h=document.createElement('h3');h.textContent=t;box.appendChild(h);if(sub){const p=document.createElement('p');p.className='ablSub';p.textContent=sub;box.appendChild(p)}
    const r=document.createElement('div');r.className='ablRow';for(const [k,lab,small] of items){const b=document.createElement('button');if(k===cur)b.className='on';b.innerHTML='<b></b><small></small>';b.firstChild.textContent=lab;b.lastChild.textContent=small||'';b.addEventListener('click',()=>{pick(k);rfRefresh();rfRender()});r.appendChild(b)}box.appendChild(r)};
  sec('Waffe',RF_WEAPONS().map(k=>[k,WEAPONS[k].name.split(' · ')[0],WEAPONS[k].name.split(' · ')[1]||'']),w,k=>{SH.active=k;zeroInfo(k)});
  sec('Zielfernrohr',[[null,'Ohne','offene Visierung']].concat(Object.keys(SHOP_GLASS).map(k=>[k,SHOP_GLASS[k].name,SHOP_GLASS[k].thermal?'Wärmebild':'']))
    ,f.glass||null,k=>{f.glass=k});
  sec('Munition',Object.keys(SHOP_AMMO).map(t=>[w+'_'+t,SHOP_AMMO[t].name,'unendlich']),shopAmmoId(),k=>{f.ammo=k});
  const big=calMm(WEAPONS[w])>8.5;
  sec('Schalldämpfer',[[null,'Ohne','']].concat(Object.keys(SHOP_SUPP).filter(k=>(k==='hl93')===big).map(k=>[k,SHOP_SUPP[k].name,'−'+SHOP_SUPP[k].db+' dB'])),f.supp||null,k=>{f.supp=k});
  sec('Fernglas',Object.keys(GLASSES).map(k=>[k,GLASSES[k].name,GLASSES[k].thermal?'Wärmebild':GLASSES[k].mag+'×']),SH.bino||'g8',k=>{SH.bino=k});
  sec('Taschenlampe',[['an','Einschalten',''],['aus','Ausschalten','']],LAMP.on?'an':'aus',k=>lampSet(k==='an'),'Kostenlos zum Ausprobieren. Am Stand auch von der Bank aus.');
  const n=$('ablNote');n.textContent='Alles hier ist geliehen und kostenlos, Munition unendlich. Beim Verlassen des Schießstands bekommst du deine eigene Ausrüstung zurück.';
}
(()=>{
  const o=document.createElement('div');o.id='ablOv';o.className='ov';o.style.display='none';
  o.innerHTML='<h1>Entdecken</h1><div id="ablBody"></div><p id="ablNote"></p><div class="rgRow"><button class="main" id="ablClose">Zurück an die Bank</button></div>';
  document.body.appendChild(o);$('ablClose').addEventListener('click',rfClose);
  const st=document.createElement('style');st.textContent=
    '#ablOv{flex-direction:column;align-items:center;justify-content:flex-start;overflow:auto;padding:22px 18px 30px;z-index:55}#ablOv h1{margin:0 0 4px}'+
    '#ablBody{width:min(920px,100%)}#ablBody h3{margin:14px 0 6px;font-size:16px;letter-spacing:.04em;opacity:.85}.ablSub{margin:-2px 0 6px;font-size:13px;opacity:.7}'+
    '.ablRow{display:flex;flex-wrap:wrap;gap:7px}.ablRow button{border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:#f3e6d2;border-radius:10px;padding:8px 11px;min-width:96px;text-align:left;font-family:inherit}'+
    '.ablRow button b{display:block;font-size:14px;font-weight:600}.ablRow button small{display:block;font-size:12px;opacity:.7;margin-top:1px}.ablRow button.on{background:#8a6a3a;border-color:#d7b072}'+
    '#ablNote{max-width:720px;text-align:center;font-size:13px;opacity:.8}'+
    '#rangeBar button.abl{background:rgba(200,70,31,.92)!important;color:#fff;font-weight:700;font-size:16px;padding:11px 20px;border:1px solid rgba(255,200,160,.6);box-shadow:0 3px 12px rgba(200,70,31,.45)}'+
    '.turMode{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.turMode button{min-width:150px!important}.turMode button.on{background:#8a6a3a!important;font-weight:600}'+
    '#turOv.std .turRow{opacity:.35;pointer-events:none}';
  document.head.appendChild(st);
})();
// Bedienfeld: Knopf „Ablage“ und Hinweis
{const _p=rgPanel;rgPanel=function(){const r=_p.apply(this,arguments);try{const p=$('rangeBar'),rows=p.querySelectorAll('.rgRow'),last=rows[rows.length-1];
  const b=document.createElement('button');b.textContent='Entdecken';b.className='abl';b.addEventListener('click',rfOpen);last.appendChild(b)}catch(e){}return r}}
// Türme: Standard / Eigene Einschießung, Festlegen
{const _t=rgTurDraw;rgTurDraw=function(){
  const r=_t.apply(this,arguments);const tv=$('turOv'),f=zeroInfo();
  let m=$('turMode');if(!m){m=document.createElement('div');m.id='turMode';m.className='turMode rgRow';
    m.innerHTML='<button data-m="std">Standard-Nullung<br><small>Treffer auf dem Fleck</small></button><button data-m="eigen">Eigene Einschießung<br><small>mit den Türmen</small></button><button id="turFix" class="main">Festlegen</button>';
    const sc=tv.querySelector('.turScope');tv.insertBefore(m,sc?sc.nextSibling:tv.firstChild.nextSibling);
    for(const b of m.querySelectorAll('button[data-m]'))b.addEventListener('click',()=>{const ff=zeroInfo();ff.rmode=b.dataset.m;rgTurDraw()});
    $('turFix').addEventListener('click',()=>{rfZeroFix(cfg.weapon);rgTurDraw()})}
  for(const b of m.querySelectorAll('button[data-m]'))b.classList.toggle('on',b.dataset.m===f.rmode);
  tv.classList.toggle('std',f.rmode!=='eigen');
  const fixed=f.ez&&((f.ez.on?'eigen':'std')===f.rmode)&&(!f.ez.on||(f.ez.ch===f.ch&&f.ez.cv===f.cv));
  $('turFix').textContent=fixed?'✓ Festgelegt':'Festlegen';
  const i=$('turInfo');if(i)i.textContent=(f.rmode==='eigen'?'Eigene Einschießung · ':'Standard-Nullung: Treffpunkt sitzt auf dem Fleck ('+(W().zero||100)+' m). ')+i.textContent;
  return r}}

// ===================== Wärmebild-Test: Fuchs am Stand (Teil 5, 05.12.) =====================
// Ein Fuchs (GLB-Modell mit überarbeiteter Gangart BODY.foxG) auf 25–400 m, stehend oder ziehend (quer über die Bahn).
// Tag/Nacht-Schalter, um die Wärmebildgeräte zu vergleichen. Der Fuchs ist nur zum Ansehen da (Schüsse gehen auf die Scheibenebene).
const RFOX={on:false,a:null,dist:100,mode:'steht',night:false,dir:1};
function rfoxMake(){
  if(RFOX.a)return;
  const u=GLBA.useIn;GLBA.useIn=()=>true;let a;try{a=makeAnimal('fuchs')}finally{GLBA.useIn=u}
  a.home=new THREE.Vector3(0,0,-RFOX.dist);a.g.userData.animal=a;a.rangeFox=true;a.wpLeft=1e9;scene.add(a.g);animals.push(a);RFOX.a=a;rfoxPlace(true);
}
function rfoxKill(){const a=RFOX.a;if(!a)return;scene.remove(a.g);const i=animals.indexOf(a);if(i>=0)animals.splice(i,1);RFOX.a=null}
// Seitlich neben der Scheibe, damit sie den Fuchs nicht verdeckt
function rfoxPlace(reset){
  const a=RFOX.a;if(!a)return;const z=-RFOX.dist,x0=3.4;
  if(RFOX.mode==='steht'){a.state='stand';a.wait=1e9;a.after='stand';a.v=0;if(reset||Math.abs(a.g.position.z-z)>.5){a.g.position.set(x0,0,z);a.g.rotation.y=Math.PI/2}}
  else{if(reset||Math.abs(a.g.position.z-z)>.5)a.g.position.set(-7,0,z);a.state='walk';a.target=new THREE.Vector3(RFOX.dir>0?7.5:-7.5,0,z)}
  a.g.position.y=0;a.aware=0;
}
{const _ua=updateAnimals;updateAnimals=function(dt){
  const a=RFOX.a;
  if(a&&isStand()){const z=-RFOX.dist;
    if(RFOX.mode==='zieht'){if(Math.abs(a.g.position.x-a.target.x)<1.2){RFOX.dir*=-1}a.state='walk';a.target=new THREE.Vector3(RFOX.dir>0?7.5:-7.5,0,z);a.wpLeft=1e9}
    else{a.state='stand';a.wait=1e9}
    a.aware=0;a.startleIn=0}
  return _ua.apply(this,arguments)}}
function rfoxDay(night){
  RFOX.night=!!night;dayT=night?1.2:-1.4;applyDay(Math.min(1,dayT));
  msg(night?'Nacht am Schießstand – Wärmebild ansetzen':'Tag am Schießstand',2.2);
}
function rfoxSet(k,v){
  if(k==='on'){RFOX.on=v;if(v)rfoxMake();else{rfoxKill();if(RFOX.night)rfoxDay(false)}}
  if(k==='dist'){RFOX.dist=v;rfoxPlace(true)}
  if(k==='mode'){RFOX.mode=v;rfoxPlace(true)}
  if(k==='night')rfoxDay(v);
  rgPanel();
}
// Auf dem Stand gibt es kein Jagdende durch Dunkelheit
{const _e=endHunt;endHunt=function(t){if(isStand()&&/Büchsenlicht|Morgengrauen/.test(t||''))return;return _e.apply(this,arguments)}}
// Verlassen des Stands: Fuchs weg, Licht wieder normal (Insel-Uhr übernimmt)
{const _b=buildWorld;buildWorld=function(key){if(RFOX.a&&!(MAPS[key]&&MAPS[key].mode==='stand')){RFOX.a=null;RFOX.on=false;RFOX.night=false}return _b.apply(this,arguments)}}
// Bedienfeld: Zeile „Wärmebild-Test“
{const _p=rgPanel;rgPanel=function(){const r=_p.apply(this,arguments);try{
  const p=$('rangeBar'),row=document.createElement('div');row.className='rgRow rfoxRow';
  const btn=(t,on,f)=>{const b=document.createElement('button');b.textContent=t;if(on)b.className='on';b.addEventListener('click',f);row.appendChild(b);return b};
  btn(RFOX.on?'Fuchs ✓':'Fuchs (Wärmebild-Test)',RFOX.on,()=>rfoxSet('on',!RFOX.on));
  if(RFOX.on){
    btn('steht',RFOX.mode==='steht',()=>rfoxSet('mode','steht'));btn('zieht',RFOX.mode==='zieht',()=>rfoxSet('mode','zieht'));
    btn('Tag',!RFOX.night,()=>rfoxSet('night',false));btn('Nacht',RFOX.night,()=>rfoxSet('night',true));
    const sl=document.createElement('div');sl.className='rgRow rfoxSl';sl.innerHTML='<input type="range" min="25" max="400" step="5" id="rfoxR"><b id="rfoxV"></b>';
    p.insertBefore(sl,p.firstChild);p.insertBefore(row,p.firstChild);
    const rg=$('rfoxR'),vv=$('rfoxV');rg.value=String(RFOX.dist);vv.textContent=RFOX.dist+' m';
    rg.addEventListener('input',()=>{vv.textContent=rg.value+' m';RFOX.dist=+rg.value;rfoxPlace(true)});
  }else{const rows=p.querySelectorAll('.rgRow');p.insertBefore(row,rows[rows.length-1]);}
  }catch(e){console.warn('Fuchs-Test:',e)}return r}}
(()=>{const st=document.createElement('style');st.textContent='.rfoxSl{gap:10px}.rfoxSl input{flex:1;min-width:200px;height:30px;accent-color:#c8461f}.rfoxSl b{min-width:58px;text-align:right;font-variant-numeric:tabular-nums;color:#f3e6d2}.rfoxRow button{min-width:0!important}';document.head.appendChild(st)})();
