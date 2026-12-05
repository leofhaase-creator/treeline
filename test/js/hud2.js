'use strict';
// ===================== Treeline: Ladebildschirm, neue Anordnung der Anzeigen =====================
// Oben links: Karte mit Uhrzeit, Wind und Punkten. Oben rechts: Einstellungen (dort auch Reisen, Shop, Jagd beenden).
// Unten Mitte: alles zur Waffe – Patronen (geladen | Vorrat), Herzschlag, Sichtbarkeit, Fleck-Entfernung.
// Nach dem Laden sitzt man sofort auf dem Hochsitz.
const SVG={
  bino:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.5" cy="15.5" r="3.8"/><circle cx="17.5" cy="15.5" r="3.8"/><path d="M10.3 15.5h3.4M4 12l2.2-6.5h3.3l.8 6M20 12l-2.2-6.5h-3.3l-.8 6"/></svg>',
  cross:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="7.5"/><path d="M12 1.5v6M12 16.5v6M1.5 12h6M16.5 12h6"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>',
  call:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10v4h4l5 4V6L7 10z"/><path d="M15.5 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
  gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  heart:'<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.6 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" fill="currentColor"/></svg>',
  eye:'<svg viewBox="0 0 24 24"><defs><clipPath id="visClip"><rect id="visR" x="0" y="24" width="24" height="24"/></clipPath></defs><path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z" fill="currentColor" clip-path="url(#visClip)" opacity=".85"/><path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="2.6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  zero:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>'
};
const HUD2={mmBase:null,mmC:{x:1e9,z:1e9,map:''},mmT:0,last:{},visV:0,beatT:0};

// ---------- Aufbau ----------
(()=>{try{
  const $$=id=>document.getElementById(id);
  // Knöpfe: dezente Symbole statt Text
  const icon=(id,s)=>{const b=$$(id);if(b){b.innerHTML=s;b.classList.add('ico')}};
  icon('glass',SVG.bino);icon('fire',SVG.cross);icon('call',SVG.call);
  const gb=$$('gearBtn');if(gb){gb.innerHTML=SVG.gear;try{gb.setAttribute('aria-label','Einstellungen')}catch(e){}}

  // Karte oben links, Uhrzeit/Wind/Punkte darunter
  const mm=document.createElement('div');mm.id='mmBox';mm.className='panel';
  mm.innerHTML='<canvas id="mmCv" width="264" height="264"></canvas><div id="mmInfo"></div>';
  document.body.appendChild(mm);
  const info=$$('mmInfo');for(const id of ['clock','wind','pts']){const e=$$(id);if(e&&info)info.appendChild(e)}
  mm.addEventListener('pointerdown',e=>{e.stopPropagation();if(MP.mode==='pirsch'&&typeof toggleMap==='function')toggleMap()});

  // Waffe unten Mitte
  const wp=document.createElement('div');wp.id='wpn';wp.className='panel';
  wp.innerHTML='<div class="wTop" id="wTop"><div id="amN"><b id="amL">0</b><span>|</span><i id="amR">0</i></div></div>'+
    '<div class="chips"><span class="chip" id="hrC" title="Herzschlag">'+SVG.heart+'<b id="hrV">68</b><small>bpm</small></span>'+
    '<span class="chip" id="visC" title="Sichtbarkeit für das Wild">'+SVG.eye+'<small id="visT">kaum</small></span>'+
    '<span class="chip" id="zeroC" title="Fleck-Entfernung">'+SVG.zero+'<b id="zeroV">100</b><small>m</small></span></div>';
  document.body.appendChild(wp);
  const am=$$('ammo'),wt=$$('wTop');if(am&&wt&&wt.insertBefore)wt.insertBefore(am,$$('amN'));
  // Antippen der Patronen-Zahl in der Mitte: nachladen
  const an=$$('amN');if(an&&an.addEventListener){an.style.cursor='pointer';an.addEventListener('pointerdown',e=>{e.stopPropagation();if(typeof reload==='function')reload()})}
  // Antippen der Fleck-Entfernung: in 50-m-Schritten bis 350 m, dann wieder 50 m
  const zc=$$('zeroC');if(zc&&zc.addEventListener){zc.style.cursor='pointer';zc.addEventListener('pointerdown',e=>{e.stopPropagation();zeroStep()})}

  // Ladebildschirm
  const ld=document.createElement('div');ld.id='load';
  ld.innerHTML='<div id="ldFoot"><div id="ldT">Revier wird geladen…</div><div id="ldBar"><i id="ldFill"></i></div></div>';
  document.body.appendChild(ld);
  const st=$$('start');if(st)st.style.display='none';

  // Einstellungen: Logo, Reisen und Aktionen oben
  const sp=document.querySelector?document.querySelector('#settings .sp'):null;
  if(sp){
    const h2=sp.querySelector('h2');
    const lg=document.createElement('img');lg.id='sLogo';lg.src='img/logo.png';lg.alt='Treeline';sp.insertBefore(lg,sp.firstChild);
    const box=document.createElement('div');box.id='sTravel';
    box.innerHTML='<h3>Reisen</h3><div class="opts" id="oTravel"></div>'+
      '<div class="sRow"><button class="sec" id="sShop">Shop</button><button class="sec" id="sMap">Karte</button><button class="sec" id="sEnd">Jagd beenden</button><button class="sec" id="sTut">Tutorial zeigen</button></div>';
    sp.insertBefore(box,h2?h2.nextSibling:sp.firstChild);
    const om=$$('oMap');if(om){om.style.display='none';const h=om.previousElementSibling;if(h&&h.tagName==='H3')h.style.display='none'}
    const closeS=()=>{$$('settings').style.display='none';draft=null;paused=false};
    $$('sShop').addEventListener('click',()=>{closeS();openShop()});
    $$('sMap').addEventListener('click',()=>{if(MP.mode!=='pirsch'){msg('Die große Karte gibt es auf der Pirsch',2.5);return}closeS();toggleMap(true)});
    $$('sEnd').addEventListener('click',()=>{closeS();if(started&&!ended)endHunt('Jagd beendet')});
    $$('sTut').addEventListener('click',()=>{try{localStorage.removeItem(TUT_KEY)}catch(x){}$$('sTut').textContent='Kommt bei der nächsten Jagd ✓'});
  }
}catch(e){console.warn('Treeline-Anzeige:',e&&e.message)}})();

// ---------- Reisen (später: Lodges) ----------
const TRAVEL=[['insel','Zurück zur Lodge','Treeline-Insel']];
function renderTravel(){
  const box=document.getElementById('oTravel');if(!box)return;box.textContent='';
  const tb=document.getElementById('sTravel');if(tb)tb.style.display=MP.mode==='stand'?'':'none';
  for(const [k,n,s] of TRAVEL){if(!MAPS[k])continue;const b=document.createElement('button');b.className='opt'+(cfg.map===k?' sel':'');
    const t=document.createElement('b');t.textContent=n;b.appendChild(t);b.appendChild(document.createTextNode(cfg.map===k?'Du bist hier':s));
    b.addEventListener('click',()=>travel(k));box.appendChild(b)}
  const sm=document.getElementById('sMap');if(sm)sm.style.display=MP.mode==='pirsch'?'':'none';
}
function travel(k){
  document.getElementById('settings').style.display='none';draft=null;paused=false;
  if(k===cfg.map&&started&&!ended){msg('Du bist schon hier',2);return}
  if(!started){startHunt(k);return}
  cfg.map=k;try{localStorage.setItem('ansitz-cfg5',JSON.stringify(cfg))}catch(e){}
  buildWorld(k);setupMode();restart();HUD2.mmC.map='';
}
{const _rs=renderSettings;renderSettings=function(){const r=_rs.apply(this,arguments);renderTravel();return r}}

// ---------- Laden → sofort auf den Hochsitz ----------
(()=>{
  const steps=['Rotwild','Schwarzwild','Fuchs','Rehwild','Waldboden','Bäume','Teebäume','Büsche','Gras'];
  let shown=.05,done=false;const bar=()=>document.getElementById('ldFill'),txt=()=>document.getElementById('ldT');
  const iv=setInterval(()=>{
    if(done)return;const g=document.getElementById('go');if(!g)return;const t=g.textContent||'';
    let f=.05;steps.forEach((s,i)=>{if(t.indexOf(s)===0)f=(i+1)/(steps.length+1)});
    shown=Math.max(shown,f);const b=bar();if(b)b.style.width=(shown*100).toFixed(0)+'%';
    if(t&&!g.disabled){done=true;try{clearInterval(iv)}catch(e){}if(b)b.style.width='100%';const x=txt();if(x)x.textContent='Ab auf den Hochsitz';
      setTimeout(()=>{try{startHunt('insel')}catch(e){console.error(e)}const l=document.getElementById('load');if(l){l.classList.add('out');setTimeout(()=>{l.style.display='none'},700)}},450);
      return}
    const x=txt();if(x&&g.disabled)x.textContent=t||'Revier wird geladen…';
  },200);
  // Ton erst nach der ersten Berührung (Vorgabe von iPad/Safari)
  const wake=()=>{try{if(typeof initAudio==='function')initAudio();if(ac&&ac.state==='suspended')ac.resume()}catch(e){}};
  addEventListener('pointerdown',wake,true);addEventListener('keydown',wake,true);
})();

// ---------- Herzschlag: hoch nach dem Laufen, nach dem Schuss; ruhiger auf dem Hochsitz ----------
{const _f=fire;fire=function(){const m=typeof mag!=='undefined'?mag:0;const r=_f.apply(this,arguments);if(typeof mag!=='undefined'&&mag<m)PL.hr=Math.min(1,PL.hr+.12);return r}}
{const _s=stanceSway;stanceSway=function(){const b=_s.apply(this,arguments);if(MP.mode!=='pirsch'||PL.prone)return b*(1+PL.hr*1.2);return b}}

// ---------- Sichtbarkeit: Haltung, Bewegung, Licht, Geräusch, und wie aufmerksam das Wild schon ist ----------
function visibility(){
  if(MP.mode==='stand')return 0;
  const lt=1-Math.max(0,Math.min(1,dayT))*.45;
  if(!PL.onFoot)return .1*lt+Math.min(.5,(typeof warnLvl!=='undefined'?warnLvl:0));
  const pose=PL.prone?.22:PL.crouch?.5:1,mov=PL.moving?(PL.speed>3?1:.72):.38;
  return clamp(Math.max(pose*mov*lt*.85+PL.noise*.25,typeof warnLvl!=='undefined'?warnLvl:0),0,1);
}

// ---------- Karte oben links ----------
// Fleck-Entfernung je Waffe (eigener Speicher 'treeline-zero', unabhängig von den übrigen Einstellungen)
let ZERO_BY={};
function zeroLoad(){try{ZERO_BY=JSON.parse(localStorage.getItem('treeline-zero')||'{}')||{}}catch(e){ZERO_BY={}}for(const k in ZERO_BY)if(WEAPONS[k]&&ZERO_BY[k]>=50&&ZERO_BY[k]<=350)WEAPONS[k].zero=ZERO_BY[k]}
function zeroStep(){const w=W();let z=(w.zero||100)+50;if(z>350)z=50;w.zero=z;ZERO_BY[cfg.weapon]=z;
  try{localStorage.setItem('treeline-zero',JSON.stringify(ZERO_BY))}catch(e){}
  if(typeof buildReticle==='function')try{buildReticle()}catch(e){}
  const v=document.getElementById('zeroV');if(v)v.textContent=String(z);if(typeof msg==='function')msg('Fleck '+z+' m',1.2)}
try{zeroLoad()}catch(e){}
function mmCenter(){if(typeof isleMe==='function'&&typeof isIsle==='function'&&isIsle())return isleMe();return (MP.mode==='pirsch'||PL.onFoot)?{x:PL.x,z:PL.z}:{x:cam.position.x,z:cam.position.z}}
// Blickrichtung (gleiche Bedeutung wie yaw: 0 = Norden/−z, π/2 = Westen/−x), aus der echten Kamera
const _hv=new THREE.Vector3();
function hudHeading(){try{cam.getWorldDirection(_hv);if(Math.hypot(_hv.x,_hv.z)>.05)return Math.atan2(-_hv.x,-_hv.z)}catch(e){}return yaw}
function mmDrawBase(c,R){
  const N=66,cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d'),img=x.createImageData(N,N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const wx=c.x+(i/N-.5)*2*R,wz=c.z+(j/N-.5)*2*R,k=(j*N+i)*4;let h=0,f=false;
    try{h=heightAt(wx,wz);f=typeof forestD==='function'?forestD(wx,wz)>.55:false}catch(e){}
    let r,g,b;if(h<-.2){r=44;g=78;b=92}else if(MP.mode==='pirsch'&&h<1.6){r=176;g=160;b=118}else{r=f?44:92;g=f?66:118;b=f?36:58;const l=1+h/140;r*=l;g*=l;b*=l}
    img.data[k]=r;img.data[k+1]=g;img.data[k+2]=b;img.data[k+3]=255}
  x.putImageData(img,0,0);return cv;
}
function mmDraw(){
  const cv=document.getElementById('mmCv');if(!cv||!started)return;const x=cv.getContext('2d'),S=cv.width,R=MP.mode==='stand'?120:200,c=mmCenter();
  if(!HUD2.mmBase||HUD2.mmC.map!==cfg.map||Math.hypot(c.x-HUD2.mmC.x,c.z-HUD2.mmC.z)>12){HUD2.mmBase=mmDrawBase(c,R*1.25);HUD2.mmC={x:c.x,z:c.z,map:cfg.map}}
  const sc=S/(2*R),B=HUD2.mmC;x.save();x.clearRect(0,0,S,S);x.imageSmoothingEnabled=true;
  const bw=2*R*1.25*sc;x.drawImage(HUD2.mmBase,S/2+(B.x-c.x)*sc-bw/2,S/2+(B.z-c.z)*sc-bw/2,bw,bw);
  x.fillStyle='rgba(0,0,0,.12)';x.fillRect(0,0,S,S);
  const toP=(wx,wz)=>[S/2+(wx-c.x)*sc,S/2+(wz-c.z)*sc];
  const isl=typeof isIsle==='function'&&isIsle();
  if(!isl&&typeof markers!=='undefined')for(const m of markers){const [px,py]=toP(m.x,m.z);if(px<0||py<0||px>S||py>S)continue;x.fillStyle=m.c;x.beginPath();x.arc(px,py,6,0,6.283);x.fill();x.strokeStyle='rgba(0,0,0,.6)';x.lineWidth=2;x.stroke()}
  if(typeof isleMiniPins==='function')isleMiniPins(x,toP,S);
  // Blickrichtung
  const hd=hudHeading(),a=Math.atan2(-Math.cos(hd),-Math.sin(hd));x.translate(S/2,S/2);
  const g=x.createRadialGradient(0,0,4,0,0,S*.42);g.addColorStop(0,'rgba(255,246,234,.42)');g.addColorStop(1,'rgba(255,246,234,0)');
  x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.arc(0,0,S*.42,a-.42,a+.42);x.closePath();x.fill();
  x.rotate(a+Math.PI/2);x.fillStyle='#fff6ea';x.strokeStyle='rgba(0,0,0,.7)';x.lineWidth=2.5;
  x.beginPath();x.moveTo(0,-12);x.lineTo(8,9);x.lineTo(0,4);x.lineTo(-8,9);x.closePath();x.stroke();x.fill();x.restore();
  x.fillStyle='rgba(255,246,234,.85)';x.font='600 22px "Barlow Condensed",sans-serif';x.textAlign='center';x.fillText('N',S/2,24);
}

// ---------- Laufende Anzeige ----------
function hud2Tick(){
  const now=performance.now()/1000,dt=Math.min(.1,now-(HUD2.t||now));HUD2.t=now;
  try{
    if(started&&!ended&&!paused&&!PL.onFoot)PL.hr=Math.max(0,PL.hr-dt*.04);
    const set=(id,v)=>{if(HUD2.last[id]!==v){HUD2.last[id]=v;const e=document.getElementById(id);if(e)e.textContent=v}};
    // Patronen: geladen | Vorrat
    const tot=typeof shopRounds==='function'?shopRounds():0,l=typeof mag!=='undefined'?mag:0;
    set('amL',String(l));set('amR',String(Math.max(0,tot-l)));
    // Herzschlag
    const bpm=Math.round(64+PL.hr*92+Math.sin(now*.37)*2);set('hrV',String(bpm));
    const hc=document.getElementById('hrC');
    if(hc){HUD2.beatT+=dt*bpm/60;if(HUD2.beatT>=1){HUD2.beatT-=1;hc.classList.remove('beat');void hc.offsetWidth;hc.classList.add('beat')}
      hc.style.color=PL.hr>.6?'#ff8a6a':PL.hr>.3?'#f0c674':''}
    set('zeroV',String(W().zero||100));
    // Sichtbarkeit (Auge füllt sich)
    HUD2.visV+=(visibility()-HUD2.visV)*Math.min(1,dt*3);const v=HUD2.visV;
    const r=document.getElementById('visR');if(r)r.setAttribute('y',(24-v*24*.82-2).toFixed(1));
    const vc=document.getElementById('visC');if(vc)vc.style.color=v>.65?'#ff7a5c':v>.35?'#f0c674':'';
    set('visT',v>.65?'gesehen':v>.35?'auffällig':'kaum');
    // Karte
    if((HUD2.mmT-=dt)<=0){HUD2.mmT=.25;mmDraw()}
  }catch(e){}
  requestAnimationFrame(hud2Tick);
}
requestAnimationFrame(hud2Tick);
document.title='Treeline';
