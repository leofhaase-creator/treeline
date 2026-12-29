'use strict';
// ===================== Kreis-Knöpfe: Rucksack · Haltung · Locken =====================
// Antippen öffnet einen kleinen Kreis mit Unterknöpfen; Auswahl oder Tippen daneben schließt ihn. Solange ein Kreis offen ist,
// sind die anderen Knöpfe ausgeblendet (nichts überlappt). Die alten Einzelknöpfe (Locken, Ducken, Liegen, Lampe, Waffe wechseln)
// bleiben unsichtbar im Dokument, weil älterer Code auf sie zugreift. PC: I = Handy, U = Rucksack, Q = Locken (1–4), C/L wie bisher.
// Ein globaler Name: KREIS. Andere Systeme hängen Einträge an den Rucksack: KREIS.rucksack.push(()=>eintrag|null).
const KREIS=(()=>{
const $=id=>document.getElementById(id);
const IC={rs:'M8 8V6a4 4 0 0 1 8 0v2M6 8h12a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9a1 1 0 0 1 1-1zM8 13h8v4H8z',
  handy:'M8 2h8a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM10 19h4',
  lampe:'M8 3h8l-1 5H9zM9 8h6v11a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2zM12 12v3',
  waffe:'M4 8h13l-3-3M20 16H7l3 3',
  steh:'M12 3.2a2 2 0 1 0 .01 0M12 8v7M12 15l-3 6M12 15l3 6M8 11l4-3 4 3',
  duck:'M14 5a2 2 0 1 0 .01 0M13 9l-4 4 5 2-1 6M9 13l-2 8M13 10l5 2',
  lieg:'M19 12a2 2 0 1 0 .01 0M3 16h13l1-2M6 16l3-4h6M3 20h18',
  horn:'M3 10v4h3l7 5V5L6 10zM17 8a6 6 0 0 1 0 8M19.5 5.5a9 9 0 0 1 0 13',
  kamera:'M4 7h4l1.5-2h5L16 7h4v12H4zM12 9.5a3.5 3.5 0 1 0 .01 0'};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+IC[k]+'"/></svg>';
const rucksack=[];                       // Zusatz-Einträge (Funktionen)
const da=()=>typeof started!=='undefined'&&started&&!ended;
const drin=()=>{const c=document.body.classList;return ['drive','inLodge','wkov','rvDrin','rvDrin2'].some(k=>c.contains(k))};
const stand=()=>typeof MP!=='undefined'&&MP.mode==='stand';
const haltung=()=>PL.prone?'lieg':PL.crouch?'duck':'steh';
const HNAME={steh:'Stehen',duck:'Ducken',lieg:'Liegen'};
function halte(h){
  if(!da())return;
  if(h==='lieg'){setProne(true)}
  else{if(PL.prone)setProne(false);const c=h==='duck';if(PL.crouch!==c){PL.crouch=c;if(c){PL.stick=false;const s=$('stick');if(s)s.classList.remove('on')}clothSound()}}
  const s=$('stance');if(s)s.textContent=PL.crouch?'Aufstehen':'Ducken';anzeigen()}
// ---------- Inhalte ----------
const LISTEN={
  rsBtn(){const L=[];
    if(typeof HANDY!=='undefined')L.push({id:'handy',t:'Handy',i:'handy',fn:()=>HANDY.umschalten()});
    const hatL=lampOwned();L.push({id:'lampe',t:'Lampe',i:'lampe',an:LAMP.on,aus:!hatL,u:hatL?(LAMP.on?'an':'aus'):'nicht da',fn:()=>lampToggle()});
    const p=swpPair();L.push({id:'waffe',t:'Waffe',i:'waffe',aus:!swpCan(),u:p[1]?swpShort(SH.active===p[0]?p[1]:p[0]):'keine zweite',fn:()=>swpToggle()});
    for(const f of rucksack){const e=f();if(e)L.push(e)}
    return L},
  haltBtn(){const h=haltung();return ['steh','duck','lieg'].map(k=>({id:k,t:HNAME[k],i:k,an:h===k,fn:()=>halte(k)}))},
  lockBtn(){if(typeof LOCKEN==='undefined')return [];
    return LOCKEN.ARTEN.map(([k,n])=>{const g=LOCKEN.guete(k),w=LOCKEN.wartet();
      return {id:k,t:n,i:'horn',u:w>0?'warte '+Math.ceil(w)+' s':['jetzt nicht','schlecht','gut'][g],k:'g'+g,aus:g===0||w>0,fn:()=>LOCKEN.rufe(k)}})}};
// ---------- Kreis ----------
let ov=null,offen=null;
function zu(){if(!offen)return;offen=null;if(typeof pcZurueck==='function')pcZurueck();ov.style.display='none';ov.textContent='';document.body.classList.remove('krOffen')}
// Plätze auf einem Bogen um den Knopf, ganz im Bild, ohne sich zu berühren
function plaetze(cx,cy,n,g){
  const W=innerWidth,H=innerHeight,ab=g+8,mitte=Math.atan2(H/2-cy,W/2-cx);
  for(let r=g*1.35;r<g*3.5;r+=8){const st=2*Math.asin(Math.min(1,ab/(2*r)));
    for(let d=0;d<64;d++){const a0=mitte+(d%2?1:-1)*Math.ceil(d/2)*.1-st*(n-1)/2,L=[];
      for(let i=0;i<n;i++){const a=a0+st*i,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;if(x<g/2+6||y<g/2+6||x>W-g/2-6||y>H-g/2-6)break;L.push([x,y])}
      if(L.length===n)return L}}
  return Array.from({length:n},(_,i)=>[W/2+(i-(n-1)/2)*ab,H/2])}
function auf(id){
  if(!da()||paused)return;zu();
  const L=LISTEN[id]();if(!L.length)return;
  if(!ov){ov=document.createElement('div');ov.id='krOv';document.body.appendChild(ov);
    ov.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const b=e.target.closest('button');
      if(!b){zu();return}if(e.timeStamp-ov._ab<250)return;const x=ov._l[+b.dataset.i];if(x.aus){msg(x.grund||(x.t+': '+(x.u||'geht gerade nicht')),2);return}zu();x.fn()});
    for(const ev of ['touchstart','click','wheel'])ov.addEventListener(ev,e=>e.stopPropagation(),{passive:true})}
  const q=$(id),r=q.getBoundingClientRect(),sicht=r.width>0&&getComputedStyle(q).display!=='none'&&!document.body.classList.contains('pc');
  const cx=sicht?r.left+r.width/2:innerWidth/2,cy=sicht?r.top+r.height/2:innerHeight/2,g=innerHeight<520?66:76,P=plaetze(cx,cy,L.length,g),pc=document.body.classList.contains('pc');
  ov._l=L;ov._ab=performance.now();
  ov.innerHTML=(sicht?'<span class="krX" style="left:'+cx+'px;top:'+cy+'px;width:'+r.width+'px;height:'+r.height+'px">✕</span>':'')+
    L.map((x,i)=>'<button class="krB '+(x.k||'')+(x.an?' an':'')+(x.aus?' aus':'')+'" data-i="'+i+'" data-id="'+x.id+'" style="left:'+(P[i][0]-g/2)+'px;top:'+(P[i][1]-g/2)+'px;width:'+g+'px;height:'+g+'px">'+
      (pc?'<i>'+(i+1)+'</i>':'')+svg(x.i)+'<b>'+x.t+'</b>'+(x.u?'<small>'+x.u+'</small>':'')+'</button>').join('');
  ov.style.display='block';offen=id;document.body.classList.add('krOffen');
  if(pc&&typeof pcUnlock==='function')try{pcUnlock(true)}catch(e){}}
const um=id=>offen===id?zu():auf(id);
// ---------- Knöpfe ----------
function knopf(id,name,icon){const b=document.createElement('button');b.className='btn kr';b.id=id;b.setAttribute('aria-label',name);b.innerHTML=svg(icon)+'<b>'+name+'</b>';document.body.appendChild(b);
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();auf(id)});return b}
const rs=knopf('rsBtn','Rucksack','rs'),ha=knopf('haltBtn','Stehen','steh'),lo=knopf('lockBtn','Locken','horn');
let hAlt='';
function anzeigen(){
  const an=da(),d=drin(),pc=document.body.classList.contains('pc');
  const set=(e,v)=>{const w=v?'grid':'none';if(e.style.display!==w)e.style.display=w};
  set(rs,an&&!d&&!pc);set(ha,an&&!d&&!pc&&!stand()&&(PL.onFoot));set(lo,an&&!d&&!pc&&!stand());
  const h=an?haltung():'steh';if(h!==hAlt){hAlt=h;ha.innerHTML=svg(h)+'<b>'+HNAME[h]+'</b>';ha.setAttribute('aria-label','Haltung: '+HNAME[h])}
  if(offen&&(!an||d||paused))zu()}
setInterval(anzeigen,200);
addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||/input|textarea|select/i.test((e.target&&e.target.tagName)||''))return;
  if(offen){const i=['1','2','3','4','5','6'].indexOf(e.key);
    if(i>=0){e.preventDefault();e.stopImmediatePropagation();const x=ov._l[i];if(x&&!x.aus){zu();x.fn()}return}
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();zu();return}}
  if(!da()||(typeof PC!=='undefined'&&PC.menu)||(typeof HANDY!=='undefined'&&HANDY.gross_&&HANDY.gross_()))return;const k=(e.key||'').toLowerCase();
  if(k==='u'){e.preventDefault();um('rsBtn')}
  else if(k==='i'&&typeof HANDY!=='undefined'){e.preventDefault();e.stopImmediatePropagation();HANDY.umschalten()}},true);
const st=document.createElement('style');st.textContent=`
#stance,#prone,#call,#lampBtn,#swBtn{display:none!important}
.btn.kr{display:none;width:68px;height:68px;font-size:13px;place-content:center;justify-items:center;gap:2px;padding:0}
.btn.kr svg{width:24px;height:24px}.btn.kr b{font-weight:600;line-height:1}
#rsBtn{right:max(136px,calc(env(safe-area-inset-right) + 116px));bottom:184px}
#haltBtn{right:max(220px,calc(env(safe-area-inset-right) + 200px));bottom:104px}
#lockBtn{right:max(220px,calc(env(safe-area-inset-right) + 200px));bottom:26px}
@media (max-height:520px){#rsBtn{right:max(220px,calc(env(safe-area-inset-right) + 200px));bottom:182px}}
@media (max-height:520px){.btn.kr{width:60px;height:60px;font-size:12px}.btn.kr svg{width:21px;height:21px}}
body.drive .btn.kr,body.inLodge .btn.kr,body.wkov .btn.kr,body.rvDrin .btn.kr,body.rvDrin2 .btn.kr,body.rev .btn.kr,body.pc .btn.kr,body.menu .btn.kr{display:none!important}
#krOv{display:none;position:fixed;inset:0;z-index:40;background:rgba(8,9,7,.34);touch-action:none;font-family:'Barlow Condensed',sans-serif}
#krOv .krB{position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:0;border-radius:50%;border:1px solid rgba(255,236,210,.34);
  background:rgba(20,21,18,.94);color:#fff6ea;font:600 14px 'Barlow Condensed',sans-serif;line-height:1.05}
#krOv .krB svg{width:22px;height:22px}#krOv .krB small{font-size:11.5px;font-weight:600;opacity:.85;max-width:92%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#krOv .krB i{position:absolute;top:3px;left:50%;transform:translateX(-50%);font-style:normal;font-size:10px;opacity:.6}
#krOv .krB.an{background:rgba(122,98,50,.96);border-color:#e8c27a}
#krOv .krB.g2{border-color:#9fd07a}#krOv .krB.g2 small{color:#b9e597}#krOv .krB.g1 small{color:#ffcf7a}
#krOv .krB.aus{opacity:.55}
#krOv .krX{position:absolute;transform:translate(-50%,-50%);display:grid;place-items:center;border-radius:50%;border:1px solid rgba(255,236,210,.5);color:#fff6ea;font-size:24px;background:rgba(20,21,18,.8)}
body.krOffen .btn,body.krOffen #wpn,body.krOffen #mapBtn,body.krOffen #joyHint{visibility:hidden!important}`;
document.head.appendChild(st);
return {auf,zu,um,halte,haltung,rucksack,svg,IC,plaetze,get offen(){return offen}}})();
