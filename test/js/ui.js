
// ===================== HUD =====================
const AMMO_MM={r93:83,r3006:84.8,m300:90,r308:71.1,w65:71.8,r222:54,kipp:84};
function renderAmmo(){const w=W(),mm=AMMO_MM[cfg.weapon];$('wName').textContent=w.name+(typeof ammoName==='function'?' · '+ammoName():'');
  $('ammoRow').innerHTML=Array.from({length:w.mag},(_,i)=>mm?'<img alt="" class="'+(i<mag?'':'e')+'" src="models/ammo_'+cfg.weapon+'.png" style="height:'+Math.round(mm*.5)+'px">':'<b class="'+(i<mag?'':'e')+'"></b>').join('')+(relT>=0?'<span>lädt…</span>':'')}
function msg(t,dur){const m=$('msg');m.textContent=t;m.classList.add('show');msgT=dur||2.6}
function renderHud(){const n=report.filter(r=>!r.bad&&!r.pend&&r.how.indexOf('abgegangen')<0).length;$('pts').textContent=score+' Punkte · Strecke '+n+(SH?' · '+fmtD(SH.money):'')}
const clockRate=()=>MP.dur>600?120:105;
function dayMax(){return hasThermal()?(9*60)/clockRate():1}
function hasThermal(){return !!SH&&(((SH.binos||[]).includes('th'))||((SH.glasses||[]).includes('th15')))}
function clockText(){const m=19*60+30+Math.floor(dayT*clockRate());return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
const DIRS=['N','NO','O','SO','S','SW','W','NW'];
// Blickrichtung wie auf der Karte: −z = Norden (yaw 0), +x = Osten (yaw −90°)
function compass(){const deg=Math.round(((-yaw*180/Math.PI)%360+360)%360)%360;return DIRS[Math.round(deg/45)%8]+' '+deg+'°'}

// ===================== Absehen =====================
let bdcMarks=[];
function buildReticle(){
  const s=$('scope'),r=cfg.ret;bdcMarks=[];
  s.innerHTML='<div class="ring"></div>'+gameReticle(r);
  if(r==='bdc'){const w=W(),base=w.zero;for(let i=1;i<=4;i++){const D=base+50*i,el=document.createElement('i');el.className='mk';el.style.background='#000';const sp=document.createElement('span');sp.textContent=(D/100).toLocaleString('de-DE');el.appendChild(sp);s.appendChild(el);bdcMarks.push({el,D})}}
}
// Absehen wie im Laden (Bild des Spielers). Gezeichnet in echten Bildpunkten: alle Kanten liegen genau auf dem Raster des Bildschirms, darum ist
// jede Linie voll schwarz (nie grau verwischt) und mindestens 2 Bildpunkte breit. 200 Einheiten = 85 % der kürzeren Seite = das ganze Sehfeld; Balken enden an dessen Rand.
function gameReticle(t){
  const dpr=window.devicePixelRatio||1,E=Math.min(innerWidth,innerHeight)*dpr*.85/200,N=2*Math.ceil(100*E),C=N/2,SW='#000',th=.6;
  const br=w=>2*Math.max(1,Math.round(w*E/2)),p=v=>Math.round((v-100)*E)+C;
  const L=(x1,y1,x2,y2,w)=>{const b=br(w),q=x1===x2,a=q?p(y1):p(x1),e=q?p(y2):p(x2),m=(q?p(x1):p(y1))-b/2;return '<rect fill="'+SW+'" '+(q?'x="'+m+'" y="'+a+'" width="'+b+'" height="'+(e-a)+'"':'x="'+a+'" y="'+m+'" width="'+(e-a)+'" height="'+b+'"')+'/>'};
  const P=d=>d.replace(/-?[\d.]+/g,v=>p(+v)),D=r=>'<circle class="rd" cx="'+C+'" cy="'+C+'" r="'+Math.max(1.5,r*E).toFixed(1)+'" fill="#ff3b1a"/>',kreuz=L(100,0,100,200,th)+L(0,100,200,100,th);
  let s='';
  if(t==='a1')s=L(0,100,82,100,7)+L(118,100,200,100,7)+'<path shape-rendering="auto" d="'+P('M96 200 L96 112 L100 100 L104 112 L104 200 Z')+'" fill="'+SW+'"/>';
  if(t==='a4'||t==='a40')s=kreuz+L(0,100,72,100,6)+L(128,100,200,100,6)+L(100,128,100,200,6)+(t==='a40'?D(1.6):'');
  if(t==='a6')s=kreuz;
  if(t==='a8')s=kreuz+L(0,100,86,100,8)+L(114,100,200,100,8)+L(100,0,100,86,8)+L(100,114,100,200,8);
  if(t==='a60')s=kreuz+L(0,100,40,100,6)+L(160,100,200,100,6)+L(100,160,100,200,6)+D(1.2);
  if(t==='a43'){s=kreuz+L(100,150,100,200,6);for(let i=1;i<=5;i++)s+=L(96,100+i*9,104,100+i*9,1);for(let i=1;i<=3;i++)s+=L(100-i*12,97,100-i*12,103,1)+L(100+i*12,97,100+i*12,103,1);s+=D(1.2)}
  if(t==='rp')s=D(2.6);
  // ältere Absehen (Einstellungen vor dem Laden)
  if(t==='duplex')s=kreuz+L(0,100,67,100,3.5)+L(133,100,200,100,3.5)+L(100,0,100,67,3.5)+L(100,133,100,200,3.5);
  if(t==='bdc')s=kreuz+L(0,100,67,100,3.5)+L(133,100,200,100,3.5);
  if(t==='punkt')s=kreuz+D(1.6);
  if(t==='open')s='<path shape-rendering="auto" d="'+P('M70 200 L70 104 L92 104 L92 112 L108 112 L108 104 L130 104 L130 200 Z')+'" fill="'+SW+'"/><path d="'+P('M98 200 L98 103 L102 103 L102 200 Z')+'" fill="'+SW+'"/><circle cx="'+C+'" cy="'+p(101)+'" r="'+(2.2*E).toFixed(1)+'" fill="#d8c48a"/>';
  const o=v=>((Math.round(v*dpr/2)-C)/dpr).toFixed(4)+'px',g=(N/dpr).toFixed(4)+'px';   // Mitte des Bildschirms auf einen ganzen Bildpunkt legen
  return '<svg class="ret" viewBox="0 0 '+N+' '+N+'" shape-rendering="crispEdges" style="margin:0;left:'+o(innerWidth)+';top:'+o(innerHeight)+';width:'+g+';height:'+g+'"><clipPath id="retRand"><circle cx="'+C+'" cy="'+C+'" r="'+C+'"/></clipPath><g clip-path="url(#retRand)">'+s+'</g></svg>';
}
addEventListener('resize',()=>{try{buildReticle()}catch(e){}});
function updateBdc(){if(!bdcMarks.length||optKind!=='scope')return;const w=W(),fr=fov*Math.PI/180;
  for(const m of bdcMarks){const th=dropAt(m.D,w)/m.D;m.el.style.top='calc(50% + '+(th/fr*innerHeight).toFixed(1)+'px)'}}

// ===================== Steuerung =====================
const drag={id:null,x:0,y:0};
const aiming=()=>optWant==='scope'||(optKind==='scope'&&optP>.05);
const gameEl=$('game');
gameEl.addEventListener('pointerdown',e=>{
  if(PL.onFoot&&started&&!aiming()&&e.clientX<innerWidth*.42&&e.clientY>innerHeight*.3&&joy.id===null){
    joy.id=e.pointerId;joy.ox=e.clientX;joy.oy=e.clientY;joy.x=joy.y=0;const j=$('joy');j.style.left=(e.clientX-60)+'px';j.style.top=(e.clientY-60)+'px';j.classList.add('on');$('knob').style.transform='translate(0,0)';
  }else if(drag.id===null){drag.id=e.pointerId;drag.x=e.clientX;drag.y=e.clientY}
  try{gameEl.setPointerCapture(e.pointerId)}catch(_){}
});
gameEl.addEventListener('pointermove',e=>{
  if(e.pointerId===joy.id){let dx=e.clientX-joy.ox,dy=e.clientY-joy.oy;const d=Math.hypot(dx,dy);if(d>60){dx*=60/d;dy*=60/d}joy.x=dx/60;joy.y=dy/60;$('knob').style.transform='translate('+dx+'px,'+dy+'px)';return}
  if(e.pointerId!==drag.id)return;
  const k=.0042*(fov/60)*SENS[cfg.sens].v;yaw-=(e.clientX-drag.x)*k;pitch-=(e.clientY-drag.y)*k;drag.x=e.clientX;drag.y=e.clientY;
  if(MP.mode==='pirsch'||PL.onFoot||MP.mode==='stand'){pitch=clamp(pitch,-1.2,1.2)}else if(hsActive()){pitch=clamp(pitch,-.9,.5)}else{yaw=clamp(yaw,-1.5,1.5);pitch=clamp(pitch,-.55,.3)}
});
const endDrag=e=>{if(e.pointerId===drag.id)drag.id=null;if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;$('joy').classList.remove('on')}};
gameEl.addEventListener('pointerup',endDrag);gameEl.addEventListener('pointercancel',endDrag);
const press=(id,fn)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fn()});
press('zoom',()=>{if(optWant!=='scope')wantOptic('scope');else if(zl===1){zl=2;clothSound()}else{zl=1;wantOptic(null)}});
press('glass',()=>wantOptic(optWant==='glass'?null:'glass'));
press('fire',()=>fire());
press('call',()=>lure());
press('breath',()=>breathe());
press('stance',()=>{PL.crouch=!PL.crouch;$('stance').textContent=PL.crouch?'Aufstehen':'Ducken';clothSound()});
press('stick',()=>{if(PL.moving)return;PL.stick=!PL.stick;if(PL.stick){PL.crouch=false;$('stance').textContent='Ducken'}$('stick').classList.toggle('on',PL.stick);clothSound()});
press('mapBtn',()=>toggleMap());
press('harvest',()=>harvest());press('act',()=>doAct());$('ansOk').addEventListener('click',()=>{$('ansCard').style.display='none'});
$('ammo').addEventListener('pointerdown',()=>reload());
$('endBtn').addEventListener('click',()=>{if(started&&!ended)endHunt('Jagd beendet')});
$('gearBtn').addEventListener('click',()=>openSettings());$('startShop').addEventListener('click',openShop);$('shopBtn').addEventListener('click',openShop);$('revBtn').addEventListener('click',openReview);
$('revClose').addEventListener('click',closeReview);$('revPrev').addEventListener('click',()=>{if(revI>0){revI--;buildReview()}});$('revNext').addEventListener('click',()=>{if(revI<RL().length-1){revI++;buildReview()}});
$('revVIn').addEventListener('click',()=>revView('in'));$('revVOut').addEventListener('click',()=>revView('out'));$('revVTop').addEventListener('click',()=>revView('top'));$('revXray').addEventListener('click',()=>{revFur=revFur==='halb'?'aus':revFur==='aus'?'an':'halb';revXray=revFur==='halb';if(typeof revShowSave==='function')revShowSave();buildReview()});$('repShop').addEventListener('click',openShop);$('startGear').addEventListener('click',()=>openSettings());$('repGear').addEventListener('click',()=>openSettings());
$('mapOv').addEventListener('click',()=>toggleMap(false));
$('trophyOk').addEventListener('click',()=>{$('trophy').style.display='none';paused=false});
const keys={};
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true});// Tastenbelegung in desktop.js
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
let keyMove=false;
function keyJoy(){if(joy.id!==null)return;const any=keys.w||keys.a||keys.s||keys.d;if(!any){if(keyMove){joy.x=joy.y=0;keyMove=false}return}keyMove=true;const x=(keys.d?1:0)-(keys.a?1:0),y=(keys.s?1:0)-(keys.w?1:0);joy.x=x*(keys.shift?1:.7);joy.y=y*(keys.shift?1:.7)}

// ===================== Locken =====================
function lure(){
  if(!started||ended||paused||callCD>0)return;
  callCD=40;$('call').disabled=true;fiep();
  const goodWind=MP.mode==='pirsch'?true:Math.cos(windDir)>.2;
  if(!goodWind){msg('Fiep… – bei diesem Wind riecht dich das Wild eher');return}
  const tgt=()=>MP.mode==='pirsch'?(()=>{const a=yaw+Math.PI+R(-.6,.6);const d=R(35,60);const x=PL.x-Math.sin(yaw)*d+R(-10,10),z=PL.z-Math.cos(yaw)*d+R(-10,10);return new THREE.Vector3(x,0,z)})():new THREE.Vector3(R(-MP.wpX*.4,MP.wpX*.4),0,MP.lureZ+R(-6,6));
  let n=0;
  for(const a of animals)if(a.k.lure&&['walk','graze','leave','stand'].includes(a.state)&&a.g.position.distanceTo(cam.position)<260){a.leader=null;a.state='walk';a.wpLeft=2;a.target=tgt();a.aware=0;n++}
  if(!n&&Math.random()<.65)setTimeout(()=>{if(!ended){const L=spawnGroup([Math.random()<.65?'rehbock':'fuchs']);if(L){L.target=tgt();L.wpLeft=2}}},R(4000,9000));
  msg('Fiep… fiep… – Blatter eingesetzt');
}

// ===================== Bergen & Trophäe =====================
function collectAnimal(a){
  if(!a||a.harvested)return;a.harvested=true;actTarget=null;
  const tr=trophy(a);a.trophy=tr;let note='';
  if(a.rep){a.rep.trophy=tr.name;if(a.rep.pend){a.rep.pend=false;score+=a.rep.p;earn(a.rep.usd);note='Geborgen: '+(a.rep.p>=0?'+':'')+a.rep.p+' Punkte · '+(a.rep.usd>=0?'+':'')+fmtD(a.rep.usd)+(a.rep.bad?' (Fehlabschuss)':'')}else note='Geborgen'+(a.rep.bad?' (Fehlabschuss)':'')}
  renderHud();a.g.visible=false;
  if(a.rec){a.rec.result=(a.rec.result?a.rec.result+'\n':'')+note+' · Trophäe: '+tr.name}
  msg(a.k.name+' geborgen · '+note,3);
  // Anschüsse auf dieses Stück verschwinden; Auswertung zeigt nur die Schüsse auf dieses Stück
  if(typeof ANSCHUSS!=='undefined'){for(let i=ANSCHUSS.length-1;i>=0;i--)if(ANSCHUSS[i].a===a)ANSCHUSS.splice(i,1);const c=$('ansCard');if(c)c.style.display='none'}
  const mine=reviews.filter(r=>r.animal===a);
  if(mine.length)openReview(a.rec&&mine.includes(a.rec)?a.rec:mine[mine.length-1],mine);
}
function harvest(){
  if(typeof isIsle==='function'&&isIsle()){const a=harvestA;harvestA=null;$('harvest').style.display='none';return collectAnimal(a)}
  const a=harvestA;if(!a)return;a.harvested=true;harvestA=null;$('harvest').style.display='none';
  const tr=trophy(a);a.trophy=tr;if(a.rep)a.rep.trophy=tr.name;
  if(a.rep&&!a.rep.bad){score+=5;renderHud()}
  $('tName').textContent=a.k.name;$('tMedal').textContent=tr.name;$('tMedal').style.color=tr.col;$('tMedal').style.borderColor=tr.col;
  $('tInfo').textContent=a.ageLabel+' · '+a.kg+' kg · '+(a.rep?a.rep.how+' · '+(a.rep.dist||''):'');
  $('tNote').textContent=a.rep&&a.rep.bad?'Fehlabschuss – dieses Stück war nicht frei.':'Stück geborgen · +5 Punkte für die erfolgreiche Nachsuche';
  $('trophy').style.display='flex';paused=true;
  markers.push({x:a.g.position.x,z:a.g.position.z,c:'#7fc46a'});
}

// ===================== Karte (Pirsch) =====================
function drawMapBase(){
  const c=document.createElement('canvas');c.width=c.height=400;const x=c.getContext('2d'),img=x.createImageData(400,400),S=ISL*2+80;
  for(let j=0;j<400;j++)for(let i=0;i<400;i++){const wx=(i/400-.5)*S,wz=(j/400-.5)*S,h=heightAt(wx,wz),k=(j*400+i)*4;let r,g,b;
    if(h<0){r=44;g=90;b=104}else if(h<1.6){r=205;g=185;b=138}else{const f=forestD(wx,wz)>.55;r=f?62:110;g=f?84:136;b=f?40:62;const l=1+h/120;r*=l;g*=l;b*=l;if(Math.round(h)%10===0){r*=.82;g*=.82;b*=.82}}
    img.data[k]=r;img.data[k+1]=g;img.data[k+2]=b;img.data[k+3]=255}
  x.putImageData(img,0,0);mapImg=c;
}
function toggleMap(show){
  if(MP.mode!=='pirsch')return;const ov=$('mapOv');const on=show===undefined?ov.style.display!=='flex':show;
  ov.style.display=on?'flex':'none';if(!on)return;
  if(!mapImg)drawMapBase();
  const cv=$('mapCv'),x=cv.getContext('2d'),S=ISL*2+80,toP=(wx,wz)=>[(wx/S+.5)*400,(wz/S+.5)*400];
  x.drawImage(mapImg,0,0);
  for(const m of markers){const [px,py]=toP(m.x,m.z);x.fillStyle=m.c;x.beginPath();x.arc(px,py,5,0,6.28);x.fill();x.strokeStyle='#000';x.stroke()}
  const [px,py]=toP(PL.x,PL.z);x.save();x.translate(px,py);x.rotate(-yaw+Math.PI);x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=2;
  x.beginPath();x.moveTo(0,-10);x.lineTo(7,8);x.lineTo(0,4);x.lineTo(-7,8);x.closePath();x.stroke();x.fill();x.restore();
}

// ===================== Einstellungen =====================
let draft=null;
function optList(id,obj,key){
  const box=$(id);box.textContent='';
  for(const k of Object.keys(obj)){
    const o=obj[k],b=document.createElement('button');b.className='opt'+(draft[key]===k?' sel':'')+(key==='glass'&&MAPS[draft.map].rec[key]===k?' rec':'');
    // Fernglas: Bild des Modells (shopobj.js)
    if(key==='glass'&&typeof SHOPOBJ!=='undefined'&&SHOPOBJ.has(k)){const p=document.createElement('div');p.className='optPic';b.appendChild(p);SHOPOBJ.picInto(p,k,360,200,o.name);b.classList.add('withPic')}
    const tt=document.createElement('b');tt.textContent=o.name;b.appendChild(tt);b.appendChild(document.createTextNode(o.sub));
    b.addEventListener('click',()=>{draft[key]=k;if(key==='glass'&&SH){SH.bino=k;shopSave()}renderSettings()});
    box.appendChild(b)}
}
function renderSettings(){
  optList('oMap',MAPS,'map');optList('oGlass',Object.fromEntries(Object.entries(GLASSES).filter(([k])=>!SH||(SH.binos||['g8']).includes(k))),'glass');optList('oSens',SENS,'sens');renderGear();
  renderRules();
  $('sNote').textContent=MAPS[draft.map].desc+(draft.map!==cfg.map&&started&&!ended?' Ein Revierwechsel startet eine neue Jagd.':'');
}
function gearText(){const g=curGlass(),sp=curSupp(),w=W();return [['Waffe',w.name+' (Kaliber '+w.kal+'/10)'],['Glas',g?g.name:'ohne'],['Dämpfer',sp?sp.name:'ohne'],['Schaft',cfg.stock==='kunst'?'Kunststoff':'Nussbaum'],['Munition',ammoName()+' · '+shopRounds()+' Schuss'],['Konto',fmtD(SH.money)]]}
function renderGear(){const box=$('sGear');box.textContent='';for(const [k,v] of gearText()){const d=document.createElement('span');d.appendChild(document.createTextNode(k+': '));d.appendChild(Object.assign(document.createElement('b'),{textContent:v}));box.appendChild(d)}
  const b=document.createElement('button');b.className='sec';b.textContent='Im Waffenladen ändern';b.addEventListener('click',openShop);box.appendChild(b)}
// Waffenladen als Fenster über dem Spiel (gleicher Spielstand im Browser)
let shopWasPaused=false;
const SHOP_DIR=window.TL_TESTORDNER?'test/':'';   // beim Laden festgelegt: Testordner nimmt seinen eigenen Laden
function openShop(){shopWasPaused=paused;paused=true;optWant=null;$('shopFr').src=SHOP_DIR+'shop.html?embed=1&t='+Date.now();$('shopOv').style.display='block'}
function closeShop(){$('shopOv').style.display='none';$('shopFr').src='about:blank';paused=shopWasPaused;
  applyShop();buildRifle();buildReticle();renderAmmo();renderHud();updateStartInfo();
  if(draft){draft.weapon=cfg.weapon;draft.ret=cfg.ret;draft.stock=cfg.stock;renderSettings()}
  if(started&&!ended)msg(W().name+' · '+(curGlass()?curGlass().name:'ohne Glas')+(curSupp()?' · '+curSupp().name:'')+' · '+shopRounds()+' Schuss',3)}
addEventListener('message',e=>{if(e.data&&e.data.t==='shop-close')closeShop()});
function renderRules(){
  const w=WEAPONS[draft.weapon],box=$('sRules');box.textContent='';
  const p=document.createElement('p');p.style.margin='0';p.textContent='Wirkung = Kaliber '+w.kal+'/10 ('+w.name+') × Restenergie auf die Entfernung. Jedes Stück braucht eine Mindestwirkung. Liegt die Wirkung deutlich darüber, fällt das Stück bei einem guten Treffer sofort.';box.appendChild(p);
  const tb=document.createElement('table'),hr=document.createElement('tr');for(const h of ['Stück','braucht','Kammerschuss 100 m','Kammerschuss 250 m'])hr.appendChild(Object.assign(document.createElement('th'),{textContent:h}));tb.appendChild(hr);
  for(const [kk,lab] of [['fuchs','Fuchs'],['kitz','Rehkitz'],['rehbock','Rehbock / Ricke'],['frischling','Frischling'],['ueberl','Überläufer'],['kalb','Rotwildkalb'],['bache','Bache / Alttier'],['keiler','Keiler / Rothirsch']]){
    const a={k:KINDS[kk]},tr=document.createElement('tr');tr.appendChild(Object.assign(document.createElement('td'),{textContent:lab}));tr.appendChild(Object.assign(document.createElement('td'),{textContent:KINDS[kk].need}));
    for(const d of [100,250]){const v=kammerVerdict(w,a,d),td=document.createElement('td');td.textContent=v.t.replace('Kammerschuss: ','');td.style.color=v.c;tr.appendChild(td)}
    tb.appendChild(tr)}
  box.appendChild(tb);
  const ul=document.createElement('ul');
  for(const t of ['Haupt (Kopf): liegt immer sofort.','Träger (Hals): liegt sofort, wenn die Wirkung höchstens 3 unter dem Bedarf liegt.','Herz: liegt im Knall (bei schwachem Kaliber 2–4 s Flucht).','Lunge: bei 3 oder mehr über Bedarf im Knall, sonst kurze Todesflucht (2–6 s).','Leber: Todesflucht 4–7 s, Niere: bricht nach 1–2 s zusammen, Wirbelsäule: liegt im Knall – das Stück liegt immer.','Pansen/Gescheide (Weidwund) und Keule: flüchtet krank – nur bei 6 bzw. 7 über Bedarf wirft das Kaliber es um.','Krellschuss (zu hoch über der Wirbelsäule): flüchtet krank.','Lauf: flüchtet krank – nur bei 7 über Bedarf (großes Kaliber auf kleines Stück).','Kranke Stücke: Nachschuss auf Kammer, Träger oder Haupt beendet die Flucht.','Hochwild (Rot- und Schwarzwild) nur mit mindestens 6,5 mm und 2000 J auf 100 m – sonst −30 Punkte.'])ul.appendChild(Object.assign(document.createElement('li'),{textContent:t}));
  box.appendChild(ul);
}
function openSettings(){draft=Object.assign({},cfg);paused=true;optWant=null;renderSettings();$('settings').style.display='flex'}
$('sOk').addEventListener('click',()=>{
  const mapChanged=draft.map!==cfg.map,wChanged=draft.weapon!==cfg.weapon,sChanged=draft.stock!==cfg.stock;
  draft.weapon=cfg.weapon;draft.ret=cfg.ret;draft.stock=cfg.stock;cfg=draft;draft=null;try{localStorage.setItem('ansitz-cfg5',JSON.stringify(cfg))}catch(e){}
  $('settings').style.display='none';paused=false;
  if(mapChanged){buildWorld(cfg.map);setupMode();if(started)restart()}
  if(wChanged){mag=W().mag;relT=-1}if(wChanged||sChanged)buildRifle();
  buildReticle();renderAmmo();updateStartInfo();
  if(started&&!ended&&!mapChanged)msg(MAPS[cfg.map].name+' · '+GLASSES[cfg.glass].name);
});
function updateStartInfo(){const g=curGlass();$('startLoad').textContent=MAPS[cfg.map].name+' · '+W().name+(g?' · '+g.name:'')+(curSupp()?' · Schalldämpfer':'')+' · '+shopRounds()+' Schuss · Konto '+fmtD(SH.money)}
function setupMode(){
  const p=MP.mode==='pirsch';document.body.classList.toggle('pirsch',p);
  if(p){PL.onFoot=true;startPos();scatterGrass(PL.x,PL.z,52,grassFilter);pitch=-.05;cam.position.set(PL.x,heightAt(PL.x,PL.z)+1.68,PL.z);if(typeof isleSetup==='function')isleSetup()}
  else{PL.onFoot=false;document.body.classList.remove('walk');cam.position.set(0,5.2,0);yaw=0;pitch=MP.field?-.03:-.1;placeSun(0,MP.cz);if(typeof hsActive==='function'&&hsActive())hsSeat()}
}

// ===================== Ende & Bericht =====================
function endHunt(title){
  ended=true;optWant=null;
  $('rTitle').textContent=title;
  for(const r of report){if(r.pend){r.pend=false;r.how+=' · nicht geborgen';r.usd=0;r.p=0}if(r.a&&!r.trophy&&r.a.state==='down'){r.trophy=trophy(r.a).name}}
  const n=report.filter(r=>!r.bad&&!r.pend&&r.how.indexOf('abgegangen')<0).length;
  $('rSub').textContent=(n?'Waidmannsheil! '+n+' Stück zur Strecke gebracht.':'Diesmal keine Strecke – auch das gehört zur Jagd.')+' Revier: '+MAPS[cfg.map].name;
  const tb=$('rBody');tb.textContent='';
  for(const r of report){const tr=document.createElement('tr');if(r.bad)tr.className='bad';
    for(const [v,num] of [[r.name],[r.age],[r.kg,1],[r.how],[r.dist||'–',1],[r.trophy||'–'],[(r.p>0?'+':'')+r.p,1],[r.usd==null?'–':(r.usd>0?'+':'')+fmtD(r.usd),1]]){const td=document.createElement('td');td.textContent=v;if(num)td.className='n';tr.appendChild(td)}
    tb.appendChild(tr)}
  if(!report.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=8;td.textContent='Kein Schuss auf Wild abgegeben.';tr.appendChild(td);tb.appendChild(tr)}
  const usd=report.reduce((s,r)=>s+(r.usd||0),0);$('total').textContent='Gesamt: '+score+' Punkte · Erlös '+(usd>0?'+':'')+fmtD(usd)+' · Kontostand '+fmtD(SH.money);
  $('report').style.display='flex';
}
function restart(){
  for(const a of animals)scene.remove(a.g);animals.length=0;for(const d of decals)scene.remove(d);decals.length=0;markers.length=0;
  clearBlood();clearAnschuss();report.length=0;shots.length=0;score=0;mag=Math.min(W().mag,shopRounds());relT=-1;dayT=0;spawnT=3;callCD=0;$('call').disabled=false;ended=false;bState='ready';
  windDir=R(-.4,.4);windTarget=windDir;renderAmmo();renderHud();$('report').style.display='none';setupMode();
  started=true;populate();msg('Neue Jagd – '+MAPS[cfg.map].name);
}
$('again').addEventListener('click',restart);
function startHunt(mapKey){
  initAudio();
  if(mapKey&&mapKey!==cfg.map){cfg.map=mapKey;cfg.glass=MAPS[mapKey].rec.glass;try{localStorage.setItem('ansitz-cfg5',JSON.stringify(cfg))}catch(e){}buildWorld(cfg.map);setupMode()}
  $('start').style.display='none';started=true;renderAmmo();renderHud();populate();
  if(shopRounds()<=0)msg('Keine Munition für die '+W().name+' – im Waffenladen kaufen',5);else msg(MP.mode==='pirsch'&&!PL.onFoot&&typeof ISLE!=='undefined'?ISLE.kanz[ISLE.cur||0].name+' – Waidmannsheil! Zum Gehen über die Tür abbaumen.':MP.mode==='pirsch'?(typeof ISLE!=='undefined'&&isIsle()?'Waidmannsheil! Links ziehen zum Gehen – die Kanzeln findest du auf der Karte':'Pirsch: links ziehen zum Gehen, rechts wischen zum Umschauen'):'Waidmannsheil – erst ansprechen, dann schießen',4);
}
$('go').addEventListener('click',()=>startHunt('mittel'));
$('goP').addEventListener('click',()=>startHunt('insel'));

function populate(){const n=MP.mode==='pirsch'?6:3;for(let i=0;i<n;i++){const L=spawnGroup(pickGroup());
  if(L&&MP.mode!=='pirsch'){const tgt=wpFor(L);for(const a of animals)if(a===L||a.leader===L){a.g.position.set(tgt.x+R(-4,4),0,tgt.z+R(-4,4));a.state='graze';a.wait=L===a?R(3,9):1e9}}}spawnT=4}

// ===================== Wind =====================
function updateWind(dt){
  if((windT-=dt)<=0){windT=R(35,80);windTarget=R(-1,1)*(Math.random()<.25?1.9:.7)+(MP.mode==='pirsch'?R(-3,3):0);windSpd=R(.6,3.5)}
  windDir+=(windTarget-windDir)*Math.min(1,dt*.15);
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw),wx=Math.sin(windDir),wz=Math.cos(windDir);
  $('windA').style.transform='rotate('+(Math.atan2(wx*rx+wz*rz,wx*fx+wz*fz)*180/Math.PI)+'deg)';
  if(MP.mode==='pirsch'){$('windT').textContent=windSpd.toFixed(1)+' m/s · '+compass();$('windT').style.color=''}
  else{const good=Math.cos(windDir)>.2;$('windT').textContent=windSpd.toFixed(1)+' m/s · '+(good?'Wind gut':'Wind schlecht');$('windT').style.color=good?'var(--ok)':'var(--bad)'}
  if(windGain)windGain.gain.value=.015+windSpd*.012;
  if(typeof GRASS_U!=='undefined')GRASS_U.uW.value+=(clamp(.15+windSpd*.17,.15,.8)-GRASS_U.uW.value)*Math.min(1,dt*.5);
  if(MP.mode!=='pirsch'&&(scentT-=dt)<=0){scentT=.5;
    for(const a of animals){if(a.scented||!['walk','graze','stand'].includes(a.state))continue;
      const p=a.g.position,d=Math.hypot(p.x,p.z);if(d>MP.scent||windSpd<.7)continue;
      if((p.x*wx+p.z*wz)/d>.88){a.scented=true;startle(a,R(.5,2));msg('Das Wild hat Wind bekommen!')}}}
}

// ===================== Start =====================
if(cfg.map!=='mittel'){cfg.map='mittel';cfg.glass=MAPS.mittel.rec.glass}
applyShop();buildRifle();
buildWorld(cfg.map);
loadHochsitz();setupMode();buildReticle();renderAmmo();applyDay(0);updateStartInfo();renderHud();
loadBoarModels();
$('go').textContent='Wild und Wald werden geladen…';
loadGLBAssets(t=>{$('go').textContent=t}).then(ok=>{
  if(ok&&(MP===MAPS.mittel||MP===MAPS.insel)){buildWorld(cfg.map);if(!started)setupMode()}
  $('go').disabled=false;$('go').textContent='Ansitz beginnen';
  if(!ok)$('startLoad').textContent='Die neuen Modelle konnten nicht geladen werden – es geht mit den einfachen Modellen weiter.';
});

// ===================== Hauptschleife =====================
const clock=new THREE.Clock();
const swayV={x:0,y:0};
function loop(){
  const dt=Math.min(clock.getDelta(),.05);
  time+=dt;windU.value=time;skyU.time.value=time;
  if(started&&!ended&&!paused){
    if(!(typeof tdTick==='function'&&tdTick(dt))){const pv=dayT;dayT=Math.min(dayMax(),dayT+dt/MP.dur);if(pv<1&&dayT>=1&&hasThermal())msg('Büchsenlicht vorbei – mit Wärmebild jagst du weiter',4)}applyDay(Math.min(1,dayT));$('clock').textContent=clockText();
    spawnT-=dt;const alive=animals.filter(a=>a.state!=='down').length;
    if(spawnT<=0){const isl=typeof isIsle==='function'&&isIsle();if(alive<(isl?(typeof tdMaxWild==='function'?tdMaxWild():29):MP.mode==='pirsch'?18:11))spawnGroup(pickGroup());spawnT=(isl?R(2.6,5.2):MP.mode==='pirsch'?R(4,8):R(6,11))*(1-Math.min(1,dayT)*.3)}
    if(cool>0)cool-=dt;if(schreckT>0)schreckT-=dt;
    if(callCD>0&&(callCD-=dt)<=0)$('call').disabled=false;
    if(msgT>0&&(msgT-=dt)<=0)$('msg').classList.remove('show');
    for(let i=shots.length-1;i>=0;i--){if((shots[i].t-=dt)<=0){resolveShot(shots[i]);shots.splice(i,1)}}
    if((birdT-=dt)<=0){birdT=R(2,7)/Math.max(.2,1.2-dayT);if(dayT<.6)bird()}
    if(dayT>.6&&(owlT-=dt)<=0){owlT=R(18,40);owl()}
    if(!hintShown&&time>45&&!report.length){hintShown=true;msg('Tipp: Mit dem Glas ansprechen, bevor du schießt',4)}
    updateWind(dt);
    if(PL.onFoot&&MP.mode!=='pirsch'){keyJoy();updatePirsch(dt)}
    if(MP.mode==='pirsch'){keyJoy();if(PL.onFoot)updatePirsch(dt);if((senseT-=dt)<=0){senseT=.25;warnLvl=senseUpdate(.25)}
      $('warn').style.opacity=warnLvl>.3?Math.min(1,warnLvl).toFixed(2):'0'}
    if(aiming()&&joy.id!==null){joy.id=null;joy.x=joy.y=0;$('joy').classList.remove('on')}
    updateAnimals(dt);glbUpdateAll(dt);updateHealth(dt);updateSearch(dt);
    if(typeof tdOn==='function'&&tdOn()){}else if(dayT>=1&&!hasThermal())endHunt('Büchsenlicht vorbei');else if(dayT>=dayMax())endHunt('Morgengrauen – die Nacht ist vorbei');
  }
  fov=updateOptic(dt);
  updateLook(dt);updateBreath(dt);
  updateBlood(dt);hsUpdateFlaps(dt);updateInteract();updateHpTag(dt);
  for(let i=puffs.length-1;i>=0;i--){const p=puffs[i];p.t+=dt;p.m.scale.setScalar(1+p.t*4);p.m.material.opacity=.8*(1-p.t/1.2);if(p.t>1.2){scene.remove(p.m);p.m.geometry.dispose();p.m.material.dispose();puffs.splice(i,1)}}
  swayBoost*=Math.pow(.15,dt);
  const sc=optKind==='scope'?ease(optP):0;
  const sm=(.35+.65*sc)*(swayMul+swayBoost*2.5)*stanceSway()*(optKind==='glass'?.6:1);
  cam.fov=fov;cam.updateProjectionMatrix();
  kick*=Math.pow(.004,dt);
  const k8=clamp(fov/7.5,.6,1.6);
  swayV.y=sm*k8*(Math.sin(time*1.1)*.0022+Math.sin(time*2.7)*.0009+Math.sin(time*7.3)*.0003+PL.hr*.002*Math.sin(time*8));
  swayV.x=sm*k8*(Math.sin(time*.8)*.0026+Math.cos(time*2.1)*.001);
  cam.rotation.set(pitch+kick+swayV.y,yaw+swayV.x,0);
  updateViewmodel(dt,swayV);boarLOD();
  updateBdc();
  if(MP.mode==='pirsch'&&$('mapOv').style.display==='flex'&&Math.floor(time*4)%2===0)toggleMap(true);
  if(revOpen){updateReview(dt);renderer.clear();renderer.render(revScene,revCam);requestAnimationFrame(loop);return}
  sky.position.copy(cam.position);stars.position.copy(cam.position); // Himmel wandert mit – kein schwarzer Fleck mehr
  renderer.clear();renderer.render(scene,cam);
  if(typeof LODGE!=='undefined'&&LODGE.in)rifle.visible=false;
  if(rifle.visible){renderer.clearDepth();renderer.render(vmScene,vmCam)}
  requestAnimationFrame(loop);
}
loop();
