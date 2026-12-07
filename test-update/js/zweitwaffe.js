// ===================== Zwei Waffen (Teil 6, 05.12.) =====================
// SH.pair=[Hauptwaffe, Zweitwaffe|null] (im Waffenschrank unter „Ausrüsten“ gewählt), SH.active = Waffe in der Hand.
// Wechsel per Knopf neben der Patronen-Anzeige (Laptop: 1 = Haupt-, 2 = Zweitwaffe) mit kurzer Armbewegung.
// Munition (je Waffe eigene Sorten), Glas, Absehen, Fleck-Entfernung (treeline-zero) und Einschießung bleiben je Waffe erhalten.
// Geladene Patronen im Magazin merkt sich das Spiel je Waffe (SWP.mags).
const SWP={t:-1,to:null,mags:{}};
function swpPair(){
  if(!SH)return [cfg.weapon,null];
  let p=Array.isArray(SH.pair)?SH.pair.slice(0,2):[SH.active,null];
  const own=k=>k&&(SH.weapons||[]).includes(k)&&WEAPONS[k];
  if(!own(p[0]))p[0]=own(SH.active)?SH.active:(SH.weapons||[]).find(k=>WEAPONS[k])||'r308';
  if(!own(p[1])||p[1]===p[0])p[1]=null;
  return p;
}
{const _l=shopLoad;shopLoad=function(){const r=_l.apply(this,arguments);
  if(!(typeof RANGE_FREE!=='undefined'&&RANGE_FREE.on)&&SH){const p=swpPair();SH.pair=p;if(SH.active!==p[0]&&SH.active!==p[1])SH.active=p[0]}
  return r}}
function swpCan(){return started&&!ended&&!(typeof RANGE_FREE!=='undefined'&&RANGE_FREE.on)&&!(typeof VEHG!=='undefined'&&VEHG.driving)&&!!swpPair()[1]}
function swpTo(id,quiet){
  if(!swpCan()){if(!quiet&&!swpPair()[1])msg('Keine Zweitwaffe – im Waffenschrank unter „Ausrüsten“ wählen',3);return}
  if(SWP.t>=0||id===SH.active||!swpPair().includes(id))return;
  if(relT>=0)return;
  optWant=null;SWP.to=id;SWP.t=0;try{clothSound()}catch(e){}
}
function swpToggle(){const p=swpPair();swpTo(SH.active===p[0]?p[1]:p[0])}
function swpDo(){
  SWP.mags[SH.active]=mag;
  SH.active=SWP.to;shopSave();
  applyShop();
  const w=W(),m=SWP.mags[SH.active];mag=Math.min(w.mag,shopRounds(),m==null?w.mag:m);
  buildRifle();buildReticle();renderAmmo();renderHud();try{click(2600,.4)}catch(e){}
  if(typeof saveSoon==='function')saveSoon('waffe');
}
// Armbewegung: Waffe runter (0–0,5), wechseln, wieder hoch (0,5–1)
{const _vm=updateViewmodel;updateViewmodel=function(dt,sm){
  const r=_vm.apply(this,arguments);
  if(SWP.t>=0){const pv=SWP.t;SWP.t=Math.min(1,SWP.t+dt/.75);if(pv<.5&&SWP.t>=.5)swpDo();
    const k=SWP.t<.5?smooth(0,.5,SWP.t):1-smooth(.5,1,SWP.t);
    rifle.position.y-=.34*k;rifle.position.x+=.06*k;rifle.position.z+=.05*k;rifle.rotation.z+=.75*k;rifle.rotation.x-=.4*k;
    if(SWP.t>=1){SWP.t=-1;SWP.to=null;msg(W().name+' · '+mag+' | '+Math.max(0,shopRounds()-mag),2)}}
  return r}}
// Nicht schießen, solange gewechselt wird
{const _f=fire;fire=function(){if(SWP.t>=0)return;return _f.apply(this,arguments)}}
// Spielstand-Laden setzt die Ausrüstung neu → Magazin-Merker leeren
{const _ap=applyShop;applyShop=function(){const r=_ap.apply(this,arguments);try{swpHud()}catch(e){}return r}}

// ---------- Knopf neben der Patronen-Anzeige, Tasten 1/2 ----------
function swpShort(k){const n=(WEAPONS[k]&&WEAPONS[k].name)||k;return n.split(' · ')[1]||n}
function swpHud(){
  const b=document.getElementById('swBtn');if(!b)return;const p=swpPair(),on=swpCan();
  b.style.display=on?'flex':'none';if(!on)return;
  const other=SH.active===p[0]?p[1]:p[0];b.querySelector('small').textContent=swpShort(other);
  b.querySelector('i').textContent=SH.active===p[0]?'2':'1';
}
(()=>{
  const add=()=>{const wt=document.getElementById('wTop');if(!wt){setTimeout(add,300);return}
    const b=document.createElement('button');b.id='swBtn';b.type='button';try{b.setAttribute('aria-label','Waffe wechseln')}catch(e){}
    b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg><small></small><i></i>';
    b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();swpToggle()});wt.appendChild(b);swpHud()};
  add();
  const st=document.createElement('style');st.textContent=
    '#swBtn{display:none;align-items:center;gap:5px;margin-left:10px;padding:5px 9px 5px 7px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.1);color:#f3e6d2;font:500 12px inherit;font-family:inherit;pointer-events:auto;cursor:pointer;position:relative}'+
    '#swBtn svg{width:18px;height:18px}#swBtn small{max-width:92px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#swBtn i{font-style:normal;font-size:10px;opacity:.6;border:1px solid rgba(255,255,255,.35);border-radius:4px;padding:0 3px}'+
    'body:not(.pc) #swBtn i{display:none}#wTop{display:flex;align-items:center}';
  document.head.appendChild(st);
  setInterval(swpHud,500);
  addEventListener('keydown',e=>{try{if(typeof isTyping==='function'&&isTyping(e))return}catch(x){}
    if(e.repeat||!started||ended||(typeof PC!=='undefined'&&PC.menu))return;
    if(typeof isStand==='function'&&isStand())return;          // am Stand sind 1–5 die Entfernungen
    const p=swpPair();if(e.key==='1')swpTo(p[0]);else if(e.key==='2'){if(p[1])swpTo(p[1]);else swpTo(null)}});
})();
