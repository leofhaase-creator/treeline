'use strict';
// ===================== Hochsitze: Namen und Karte – NUR im Testordner (Insel und Revier, alle Modi) =====================
// Gilt für die Kanzeln (ISLE.kanz), die festen Hochsitze im Revier (BAU.fest) und jeden fertigen eigenen Hochsitz (BAU.obj).
// Beim ersten Betreten fragt ein kleines Fenster nach dem Namen („Später“ = Vorschlag), umbenennen geht über die große Karte. Aussehen wie „Stück benennen“ (js/marken.js).
// Spielstand: Feld sitznamen = {Kennung: Name} (darf fehlen). Kennung: 'k_'+Kanzel, 'f_'+Fläche, sonst die id des eigenen Baus. Steht im ganzen Stand, also je Modus getrennt.
// Namen werden immer als Text eingesetzt (textContent oder Leinwand), nie als HTML.
const SITZNAME=(()=>{
const $=id=>document.getElementById(id),MAX=24,S={},N=new Map();
const revier=typeof REVIER!=='undefined'?REVIER:null;
const sauber=t=>Array.from(String(t==null?'':t).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g,' ').replace(/\s+/g,' ').trim()).slice(0,MAX).join('').trim();
for(const k of ISLE.kanz)k.name0=k.name;
const art=o=>BAU.TYP[o.typ]&&BAU.TYP[o.typ].art==='hochsitz',flaeche=(x,z)=>{const f=revier&&revier.flaeche(x,z);return f?f.name:''};
// ---------- alle Sitze ----------
S.name=o=>N.get(o.id)||o.name||BAU.TYP[o.typ].name;
S.liste=()=>{const L=ISLE.kanz.map((k,i)=>({id:'k_'+k.id,name:k.name,x:k.x,z:k.z,typ:k.typ,nr:i+1,k}));
  for(const o of BAU.fest)L.push({id:o.id,name:S.name(o),x:o.x,z:o.z,typ:o.typ,o,fremd:revier&&!revier.besitz.has(o.f)});
  for(const o of BAU.obj)if(o.fertig&&art(o))L.push({id:o.id,name:S.name(o),x:o.x,z:o.z,typ:o.typ,o});return L};
S.von=id=>S.liste().find(e=>e.id===id)||null;
S.bauart=e=>BAU.TYP[e.typ]?BAU.TYP[e.typ].name:'Hochsitz';
// Vorschlag: Kanzeln und feste Sitze behalten ihren Namen, eigene heißen im Revier nach der Fläche, auf der Insel nach der Bauart (doppelte bekommen eine Nummer)
S.vorschlag=e=>{if(e.k)return e.k.name0;if(e.o.fest)return e.o.name;const f=flaeche(e.x,e.z),b=f?'Hochsitz '+f:S.bauart(e),da=new Set(S.liste().filter(q=>q.id!==e.id).map(q=>q.name));let n=b;for(let i=2;da.has(n)&&i<99;i++)n=b+' '+i;return sauber(n)};
// ---------- Spielstand ----------
const kanzNamen=()=>{for(const k of ISLE.kanz)k.name=N.get('k_'+k.id)||k.name0};
S.packen=()=>{for(const id of [...N.keys()])if(!/^[kf]_/.test(id)&&!BAU.obj.some(o=>o.id===id))N.delete(id);return N.size?Object.fromEntries(N):undefined};   // eigener Sitz abgebaut: Name weg
S.laden=d=>{N.clear();if(d&&typeof d==='object'&&!Array.isArray(d))for(const id of Object.keys(d)){const n=typeof d[id]==='string'?sauber(d[id]):'';if(n)N.set(id,n)}kanzNamen()};
{const _c=saveCollect;saveCollect=function(){const s=_c.apply(this,arguments);try{const p=S.packen();if(p)s.sitznamen=p;else delete s.sitznamen}catch(e){console.warn('Sitznamen speichern',e)}return s}}
{const _a=saveApply;saveApply=function(){const r=_a.apply(this,arguments);try{S.laden(SAVE.base&&SAVE.base.sitznamen)}catch(e){console.warn('Sitznamen laden',e)}return r}}
{const _b=saveBegin;saveBegin=function(save){const r=_b.apply(this,arguments);if(!save)S.laden(null);return r}}
S.setzen=(id,name)=>{const e=S.von(id);if(!e||!name)return false;const alt=e.name;N.set(id,name);kanzNamen();
  // gespeicherte Orte in den Marken („zuletzt gesehen …“) ziehen mit
  try{for(const m of MARKE._M.l)if(m[9]&&typeof m[9][2]==='string')m[9][2]=m[9][2].split('„'+alt+'“').join('„'+name+'“').split('der Nähe der '+alt).join('der Nähe von „'+name+'“').split('bei der '+alt).join('bei „'+name+'“')}catch(x){}
  if(e.k&&typeof KIRRUNG!=='undefined')KIRRUNG.dirty=true;try{saveSoon('sitzname')}catch(x){}return true};
// ---------- Namen in Meldungen ----------
BAU.nameVon=S.name;
S.ort=(x,z)=>{let b=null,bd=130;for(const e of S.liste()){const d=Math.hypot(e.x-x,e.z-z);if(d<bd){bd=d;b=e}}return b?(bd<45?'bei „':'in der Nähe von „')+b.name+'“':''};
S.sitzt=()=>{if(!started||ended||!isIsle()||PL.onFoot||LODGE.in||typeof FZ!=='undefined'&&FZ.driving||typeof RANGE_FREE!=='undefined'&&RANGE_FREE.on)return null;const o=BAU.sitzObj();if(o)return o.id;
  const k=ISLE.cur!=null&&ISLE.kanz[ISLE.cur];return k&&Math.hypot(cam.position.x-k.x,cam.position.z-k.z)<4?'k_'+k.id:null};
// Anschuss auf der Karte: von welchem Sitz geschossen wurde
{const _a=addAnschuss;addAnschuss=function(){const r=_a.apply(this,arguments),s=ANSCHUSS[ANSCHUSS.length-1];if(s)s.sitz=S.sitzt();return r}}
{const _i=isleShots;isleShots=function(){const L=_i.apply(this,arguments);for(const q of L)if(q.kind==='ans'&&!q.sub){const s=ANSCHUSS.find(s=>s.x===q.x&&s.z===q.z),e=s&&s.sitz&&S.von(s.sitz);if(e)q.sub='Schuss von „'+e.name+'“'}return L}}
// ---------- Fenster ----------
let D=null;S.offen=()=>!!D;
const pc=()=>typeof PC!=='undefined'&&PC.on;
{const c=document.createElement('style');c.textContent=`
#snDlg{position:fixed;inset:0;z-index:96;display:none;align-items:flex-start;justify-content:center;padding:max(10px,env(safe-area-inset-top)) 12px 12px;background:rgba(8,8,6,.45);color:#fff6ea;font-family:'Barlow Condensed',sans-serif;text-align:left}
#snDlg .snBox{margin-top:min(7vh,56px);width:min(400px,94vw);box-sizing:border-box;display:grid;grid-template-columns:1fr 1fr;gap:9px;padding:14px;border-radius:14px;background:rgba(14,15,13,.82);border:1px solid rgba(255,255,255,.24);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
#snDlg h3{grid-column:1/-1;margin:0;font-size:21px;font-weight:600}#snDlg .info{grid-column:1/-1;font-size:15px;opacity:.78}
#snDlg input{grid-column:1/-1;width:100%;box-sizing:border-box;min-height:46px;border-radius:9px;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.4);color:#fff6ea;font:600 19px 'Barlow Condensed',sans-serif;padding:0 11px;-webkit-user-select:text;user-select:text}
#snDlg button{min-height:44px;margin:0;padding:0 14px;border-radius:10px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.09);color:#fff6ea;font:600 17px 'Barlow Condensed',sans-serif;cursor:pointer}
#snDlg button.ok{background:rgba(200,70,31,.78);border-color:rgba(255,160,110,.6)}
@media (max-height:520px){#snDlg{padding-top:max(6px,env(safe-area-inset-top))}#snDlg .snBox{margin-top:0;width:min(620px,94vw);grid-template-columns:1fr auto auto;gap:6px 8px;padding:8px 12px 10px}#snDlg h3{font-size:18px;grid-column:1}#snDlg .info{grid-column:2/-1;align-self:center;text-align:right;font-size:14px}#snDlg input{grid-column:1;min-height:44px;font-size:17px}}
body.snAuf #pcHint{display:none!important}
#mapPop.snP{max-width:min(420px,calc(100% - 16px));width:max-content;box-sizing:border-box}#mapPop.snP button{white-space:nowrap;flex:1 1 auto;min-width:0;padding-left:12px;padding-right:12px}#mapPop b{overflow-wrap:anywhere}`;document.head.appendChild(c)}
function bauen(){let d=$('snDlg');if(d)return d;d=document.createElement('div');d.id='snDlg';
  d.innerHTML='<div class="snBox" role="dialog" aria-labelledby="snT"><h3 id="snT"></h3><div class="info" id="snI"></div><input id="snN" type="text" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Name"><button id="snOk" class="ok" type="button">Speichern</button><button id="snNo" type="button"></button></div>';
  document.body.appendChild(d);d.style.setProperty('visibility','visible','important');   // auch über der Karte (body.menu blendet sonst alles aus)
  for(const ev of ['pointerdown','pointerup','pointermove','touchstart','touchmove','mousedown','mouseup','click','wheel','keyup','keypress'])d.addEventListener(ev,e=>e.stopPropagation(),{passive:true});
  // Der Cursor bleibt im Textfeld, auch nach einem Klick daneben: dann sind Buchstaben nie Spieltasten
  for(const ev of ['pointerdown','mousedown'])d.addEventListener(ev,e=>{if(e.target!==$('snN')&&e.pointerType!=='touch')e.preventDefault()});
  d.addEventListener('keydown',e=>{e.stopPropagation();if(e.isComposing)return;
    // Eine Taste, die beim Öffnen schon gedrückt war (z. B. W), schreibt nicht ins Feld
    if(e.repeat&&D&&!D.neu.has(e.code)){e.preventDefault();return}if(D)D.neu.add(e.code);if(e.key==='Enter'){e.preventDefault();if(e.target===$('snNo'))zu(false);else zu(true)}else if(e.key==='Escape'){e.preventDefault();zu(false)}else if(e.key==='Tab'){e.preventDefault();$('snN').focus()}});
  $('snN').addEventListener('input',e=>{const i=e.target,a=Array.from(i.value);if(a.length>MAX&&!e.isComposing)i.value=a.slice(0,MAX).join('')});
  $('snOk').addEventListener('click',()=>zu(true));$('snNo').addEventListener('click',()=>zu(false));return d}
function tastenLos(){try{for(const k in keys)keys[k]=false}catch(e){}}
S.dialog=function(id,erst){const e=S.von(id);if(D||!e)return;const d=bauen(),f=flaeche(e.x,e.z);D={id,erst,pause:paused,neu:new Set()};
  $('snT').textContent=erst?'Wie soll dieser Hochsitz heißen?':'Hochsitz umbenennen';$('snI').textContent=S.bauart(e)+(f?' · '+f:'');$('snNo').textContent=erst?'Später':'Abbrechen';
  const i=$('snN');i.value=N.has(id)?e.name:S.vorschlag(e);paused=true;tastenLos();if(erst){optWant=null;zl=1;try{if(document.pointerLockElement)pcUnlock(true)}catch(x){}}
  d.style.display='flex';document.body.classList.add('snAuf');const rein=()=>{if(D){try{i.focus({preventScroll:true});i.select()}catch(x){}}};rein();setTimeout(rein,60)};
function zu(ja){if(!D)return;const z=D,e=S.von(z.id),name=ja?sauber($('snN').value):'';D=null;$('snDlg').style.display='none';document.body.classList.remove('snAuf');try{$('snN').blur()}catch(x){}tastenLos();paused=z.pause;
  if(e){if(name)S.setzen(z.id,name);else if(z.erst)S.setzen(z.id,S.vorschlag(e));   // „Später“, leer oder nur Leerzeichen: der Vorschlag gilt
    if(z.erst)msg(e.o?BAU.gruss(e.o):S.von(z.id).name+' – Waidmannsheil!',3.4);else if(name)msg('Hochsitz heißt jetzt „'+name+'“',2.4)}
  if(z.erst){try{if(pc())pcLock()}catch(x){}}else if($('mapOv').style.display==='flex'){const p=MAPV.sel;mapRender();if(p&&p.sitz===z.id){const q=MAPV.pins.find(q=>q.sitz===z.id);if(q)mapPopShow(q,true)}}}
S.zu=zu;
// Esc: nur das Fenster schließen, nicht das Pause-Menü oder die Karte dahinter
addEventListener('keydown',e=>{if(D&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();zu(false)}else if(D&&e.target!==$('snN')&&!(e.target.closest&&e.target.closest('#snDlg'))){e.stopImmediatePropagation();if(e.key.length===1||e.key==='Enter'||e.key==='Tab'){e.preventDefault();$('snN').focus()}}},true);
// ---------- Erstes Betreten ----------
// Gefragt wird, wenn man auf den Sitz steigt (oder hinreist), nicht schon beim Laden eines Stands, in dem man oben sitzt. Im Tutorial nie, sondern erst beim nächsten Betreten.
let letzt,frage=null,seit=0;
function takt(dt){const s=S.sitzt(),tut=typeof STUT!=='undefined'&&STUT.on||typeof TUT!=='undefined'&&TUT.on;
  if(s!==letzt){const start=letzt===undefined;letzt=s;frage=s&&!start&&!tut&&!N.has(s)?s:null;seit=0;
    if(frage){msgT=0;$('msg').classList.remove('show')}}   // Begrüßung (oder „Fremdes Revier …“) kommt einmal, nach dem Fenster
  if(!frage)return;if(tut){frage=null;return}
  if((seit+=dt)<.45||paused||$('fade').classList.contains('on')||typeof STEU!=='undefined'&&STEU.frageOffen&&STEU.frageOffen())return;const f=frage;frage=null;S.dialog(f,true)}
{const _u=updateAnimals;updateAnimals=function(dt){const r=_u.apply(this,arguments);if(started&&SAVE.gateDone)try{takt(dt)}catch(e){if(!S.fehler)console.error('Sitznamen',S.fehler=e)}return r}}
// ---------- Karten ----------
// Zeichen wie die Kanzel; feste Sitze auf nicht gekauften Flächen blasser. Namen erst ab Zoom .45 und nur dort, wo sie nichts überdecken.
const FERN=.45,SCH='600 14px "Barlow Condensed",sans-serif';let andere=[];
const trifft=(a,L)=>L.some(b=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3]);
function schreiben(x,e,px,py,gr,abst,L,rand){x.font=gr;const h=parseInt(gr.match(/(\d+)px/)[1]),w=x.measureText(e.name).width/2+3,kand=[[px,py+abst+h*.45],[px,py-abst],[px+w+abst*.8,py+h*.3],[px-w-abst*.8,py+h*.3]];
  for(const [a,b] of kand){const r=[a-w,b-h*.85,a+w,b+h*.25];if(rand&&(r[0]<2||r[1]<2||r[2]>rand-2||r[3]>rand-2)||trifft(r,L))continue;L.push(r);x.textAlign='center';x.textBaseline='alphabetic';x.lineWidth=h*.22;x.lineJoin='round';x.strokeStyle='rgba(0,0,0,.8)';x.strokeText(e.name,a,b);x.fillStyle='#ffe6b0';x.fillText(e.name,a,b);return true}return false}
S.karte=function(x,sc){const L=S.liste(),r=13*sc,P=L.map(e=>mapW2S(e.x,e.z)),box=(p,s)=>[p[0]-s,p[1]-s,p[0]+s,p[1]+s],B=P.map(p=>box(p,r*.85));
  for(const q of andere){const p=mapW2S(q.x,q.z);B.push(box(p,13));if(q.t==='haus'||q.t==='rvLodge'){x.font=SCH;const w=x.measureText(q.name).width/2+2,y=q.t==='haus'?p[1]-11:p[1]+24;B.push([p[0]-w,y-13,p[0]+w,y+4])}}
  if(revier&&revier.SPIEL.schrift)B.push(...revier.SPIEL.schrift);{const p=mapW2S(ISLE.lodge.x,ISLE.lodge.z);B.push([p[0]-34,p[1]-12,p[0]+34,p[1]+28])}
  L.forEach((e,i)=>{const [px,py]=P[i];x.save();x.globalAlpha=e.fremd?.55:1;drawKanzIcon(x,px,py,sc*1.2,e.nr||'');x.restore();if(!(e.fremd&&typeof STUT!=='undefined'&&STUT.on))MAPV.pins.push({t:'kanz',sitz:e.id,px,py,name:e.name,sub:'',x:e.x,z:e.z})});
  if(MAPV.z>FERN)L.map((e,i)=>[e,P[i]]).sort((a,b)=>!!a[0].fremd-!!b[0].fremd).forEach(([e,p])=>{x.save();x.globalAlpha=e.fremd?.8:1;schreiben(x,e,p[0],p[1],SCH,Math.max(17,r*.85+7),B);x.restore()})};
S.mini=function(x,toP,G){const L=S.liste().map(e=>[e,toP(e.x,e.z)]).filter(([,p])=>p[0]>-10&&p[1]>-10&&p[0]<G+10&&p[1]<G+10),B=L.map(([,p])=>[p[0]-11,p[1]-11,p[0]+11,p[1]+9]);B.push([G/2-12,0,G/2+12,28],[G*.34,G*.8,G,G],[G/2-13,G*.46,G/2+13,G*.61]);const sg=Math.round(G/12);   // Platz für das N, die Level-Anzeige und den Pfeil des Spielers
  for(const [e,p] of L){x.save();x.globalAlpha=e.fremd?.55:1;drawKanzIcon(x,p[0],p[1],1,e.nr||'');x.restore()}
  for(const [e,p] of L){x.save();x.globalAlpha=e.fremd?.75:1;schreiben(x,e,p[0],p[1],'600 '+sg+'px "Barlow Condensed",sans-serif',12+sg*.42,B,G);x.restore()}};
S.tafel=(x,P)=>{for(const e of S.liste()){const [a,b]=P(e.x,e.z);x.save();x.globalAlpha=e.fremd?.55:1;drawKanzIcon(x,a,b,1.2,e.nr||'');x.restore()}};
{const _m=mapRender;mapRender=function(){const r=_m.apply(this,arguments);if(isIsle())andere=MAPV.pins.filter(p=>['haus','rvLodge','tafel','quad','wp'].includes(p.t)).map(p=>({t:p.t,x:p.x,z:p.z,name:p.name}));return r}}
{const _p=mapPopShow;mapPopShow=function(p,fresh){const w=$('mapPop');w.classList.toggle('snP',!!p.sitz);const r=_p.apply(this,arguments);let b=$('mpName');
  if(!b){b=document.createElement('button');b.id='mpName';b.className='sec';b.type='button';b.textContent='Umbenennen';$('mpClose').parentNode.insertBefore(b,$('mpClose'));b.addEventListener('click',e=>{e.stopPropagation();if(MAPV.sel&&MAPV.sel.sitz)S.dialog(MAPV.sel.sitz,false)})}
  const e=p.sitz&&S.von(p.sitz);b.style.display=e?'block':'none';if(!e)return r;
  if(fresh){const f=flaeche(e.x,e.z);$('mpT').textContent=e.name;$('mpC').textContent=S.bauart(e)+(f?' · '+f:'')+(e.fremd?' (noch nicht gekauft)':'')}
  const {w:W,h:H}=mapSize(),[px,py]=mapW2S(p.x,p.z),a=w.offsetWidth,h=w.offsetHeight;w.style.left=Math.max(8,Math.min(W-a-8,px-a/2))+'px';w.style.top=Math.max(8,Math.min(H-h-8,py-h-22<8?py+22:py-h-22))+'px';return r}}
S.laden(SAVE&&SAVE.base&&SAVE.base.sitznamen);S.sauber=sauber;S.namen=N;return S})();
