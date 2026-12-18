'use strict';
// ===================== Hege-Test – NUR im Testordner test/ =====================
// Diese Datei liegt bewusst NICHT in js/. werkzeuge/testordner.sh kopiert sie nach test/js/ und lädt sie nur in test/index.html.
// Frage des Tests: Kommt ein Stück, das nicht erlegt wurde, später wieder – mit derselben Nummer (id), demselben Geweih (seed), nur älter und meist stärker?
// Das leistet js/wildbestand.js (WB) schon: jedes Stück hat eine id und bleibt im Bestand, bis es erlegt wird. Hier kommt nur das Werkzeug zum Prüfen dazu:
//   • Im Fernglas/Zielfernrohr ein angesprochenes Stück mit dem Knopf „Markieren“ (Laptop: Taste H) versehen (Nummer + Name) – gelbe Ohrmarke über dem Stück, Eintrag in der Karte.
//   • Knopf „Hege“ (unten links): nächster Monat · Gebiet leeren (alles Wild weg, es kommt neu) · markiertes Stück herbeirufen · Marken ansehen/löschen.
//   • Taucht ein markiertes Stück wieder auf, meldet das Spiel: „Wiedererkannt: Nr. 3 …“ mit Alter und Geweih von damals und jetzt.
// Marken: eigener Schlüssel „hegemarken“ (im Testordner automatisch mit tltest: vorn) – nicht im Spielstand, nur Test. Passt id UND seed nicht mehr
// (z. B. nach „Spielstand zurücksetzen“), gilt die Marke als verwaist und wird nicht angezeigt.
// Einziger neuer globaler Name: HEGE.
if(!window.TL_TESTORDNER)throw new Error('hegetest.js gehört nur in den Testordner');

const HEGE=(()=>{
const KEY='hegemarken';
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const NAME={hirsch:'Rothirsch',alttier:'Alttier',schmaltier:'Schmaltier',kalb:'Rotwildkalb',damhirsch:'Damhirsch',damtier:'Damtier',damschmaltier:'Damschmaltier',damkalb:'Damwildkalb',
  rehbock:'Rehbock',ricke:'Ricke',schmalreh:'Schmalreh',kitz:'Rehkitz',keiler:'Keiler',bache:'Bache',ueberl:'Überläufer',frischling:'Frischling',fuchs:'Fuchs'};
let M=(()=>{try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&Array.isArray(o.l))return o}catch(e){}return {n:1,l:[]}})();
const speichern=()=>{try{localStorage.setItem(KEY,JSON.stringify(M))}catch(e){}};
const marke=x=>x?M.l.find(m=>m.id===x.id&&m.seed===x.seed)||null:null;
const jetzt=()=>typeof JL!=='undefined'?JL.abs():0;
// Beschreibung eines Stücks aus dem Bestand: Alter, Geweih-Stufe, Gewichtsanteil
function stand(x,t){const k=WB.kk(x,t);return {kk:k,alter:WB.alterM(x,t),text:alt(WB.alterM(x,t)),stufe:WB.stufe(x,t),kg:+WB.kgAnteil(x,t).toFixed(2)}}
const mon=n=>n===1?'1 Monat':n+' Monaten';
// Alter genau: „3 Jahre 2 Monate“ (alterText des Bestands zählt nur volle Jahre)
const alt=m=>m<12?m+(m===1?' Monat':' Monate'):Math.floor(m/12)+(m<24?' Jahr':' Jahre')+(m%12?' '+(m%12)+(m%12===1?' Monat':' Monate'):'');
function stufeText(kk,s){return kk==='hirsch'||kk==='damhirsch'||kk==='rehbock'?'Geweih-Stufe '+s:''}

// ---------- Oberfläche (Milchglas) ----------
(()=>{const css=document.createElement('style');css.textContent=`
#hgBtn{position:fixed;left:calc(max(12px,env(safe-area-inset-left)) + 134px);bottom:12px;z-index:8;display:block;padding:6px 12px;border-radius:10px;background:rgba(160,130,30,.6);border:1px solid rgba(255,255,255,.3);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff6ea;font:600 15px 'Barlow Condensed',sans-serif;cursor:pointer}
#hgPanel{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:54px;z-index:61;display:none;flex-direction:column;gap:8px;width:310px;max-height:calc(100vh - 80px);overflow-y:auto;padding:12px;border-radius:14px;background:rgba(12,14,12,.66);border:1px solid rgba(255,255,255,.22);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#fff6ea;font:500 15px 'Barlow Condensed',sans-serif}
#hgPanel h3{margin:0;font-size:18px;font-weight:600}#hgPanel .st{opacity:.8;font-size:14px}
#hgPanel .r{display:flex;gap:6px}
#hgPanel button,#hgIn button{flex:1;min-height:38px;border-radius:9px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.08);color:#fff6ea;font:600 15px 'Barlow Condensed',sans-serif;cursor:pointer;display:block}
#hgPanel button.warn{background:rgba(200,70,31,.45)}
#hgPanel .m{display:flex;gap:6px;align-items:center;padding:5px 7px;border-radius:8px;background:rgba(255,255,255,.06);font-size:14px;line-height:1.15}
#hgPanel .m span{flex:1}#hgPanel .m button{flex:0 0 auto;min-height:32px;padding:0 9px;font-size:14px}
#hgMark{position:fixed;left:0;top:150px;z-index:7;display:none;min-height:40px;padding:0 16px;border-radius:10px;background:rgba(220,180,40,.55);border:1px solid rgba(255,255,255,.4);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff6ea;font:600 16px 'Barlow Condensed',sans-serif;cursor:pointer}
#hgIn{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:70;display:none;flex-direction:column;gap:10px;width:300px;padding:14px;border-radius:14px;background:rgba(12,14,12,.8);border:1px solid rgba(255,255,255,.28);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#fff6ea;font:500 16px 'Barlow Condensed',sans-serif}
#hgIn h3{margin:0;font-size:19px;font-weight:600}#hgIn .r{display:flex;gap:6px}
#hgIn input{flex:1;width:0;min-height:42px;border-radius:9px;border:1px solid rgba(255,255,255,.28);background:rgba(0,0,0,.35);color:#fff6ea;font:600 17px 'Barlow Condensed',sans-serif;padding:0 10px}
#hgOk{background:rgba(60,150,70,.55)!important}
`;document.head.appendChild(css);
const b=document.createElement('button');b.id='hgBtn';b.textContent='Hege';document.body.appendChild(b);
const p=document.createElement('div');p.id='hgPanel';
p.innerHTML='<h3>Hege-Test (nur Testordner)</h3><div class="st" id="hgSt"></div>'+
  '<div class="r"><button data-h="monat">Nächster Monat</button><button data-h="leer">Gebiet leeren</button></div>'+
  '<div class="st">Markieren: im Fernglas oder Zielfernrohr ein Stück ansprechen, dann erscheint der Knopf „Markieren“.</div>'+
  '<div id="hgListe"></div><div class="r"><button data-h="alle" class="warn">Alle Marken löschen</button></div>';
document.body.appendChild(p);
const m=document.createElement('button');m.id='hgMark';m.textContent='Markieren';document.body.appendChild(m);
const dlg=document.createElement('div');dlg.id='hgIn';
dlg.innerHTML='<h3 id="hgT">Stück markieren</h3><div class="st" id="hgInfo"></div><div class="r"><input id="hgName" type="text" maxlength="24" placeholder="Name (zum Beispiel „Der Alte“)"></div><div class="r"><button id="hgOk">Markieren</button><button id="hgDel">Marke entfernen</button><button id="hgNo">Abbrechen</button></div>';
document.body.appendChild(dlg);
['pointerdown','touchstart','click','keydown','keyup'].forEach(ev=>{[b,p,m,dlg].forEach(e=>e.addEventListener(ev,x=>x.stopPropagation()))});
b.addEventListener('click',()=>{const o=p.style.display!=='flex';p.style.display=o?'flex':'none';if(o)liste()});
p.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const h=t.dataset.h;
  if(h==='monat')naechsterMonat();else if(h==='leer')leeren();else if(h==='alle'){M={n:1,l:[]};speichern();liste();tags()}
  else if(h==='ruf')rufen(+t.dataset.id);else if(h==='weg'){M.l=M.l.filter(q=>q.id!==+t.dataset.id);speichern();liste();tags()}});
m.addEventListener('click',()=>dialog(lookA));
$('hgNo').onclick=()=>{dlg.style.display='none'};
})();

// ---------- Markieren ----------
let dlgA=null;
function dialog(a){if(!a||!a.wbI)return;dlgA=a;const x=a.wbI,mk=marke(x),t=jetzt(),s=stand(x,t);
  $('hgT').textContent=mk?'Marke ändern: Nr. '+mk.nr:'Stück markieren';
  $('hgInfo').textContent=(NAME[s.kk]||s.kk)+' · '+s.text+' · '+a.kg+' kg'+(s.stufe?' · '+stufeText(s.kk,s.stufe):'');
  $('hgName').value=mk?mk.name:'';$('hgDel').style.display=mk?'block':'none';$('hgIn').style.display='flex';
  $('hgOk').onclick=()=>{const q=marke(x),name=$('hgName').value.trim();
    if(q){q.name=name}else{const t0=jetzt(),s0=stand(x,t0);M.l.push({id:x.id,seed:x.seed,nr:M.n++,name,a:x.a,w:x.w,kk:s0.kk,t:t0,alter:s0.alter,stufe:s0.stufe,kg:s0.kg,gesehen:t0,tot:false})}
    speichern();GEMELDET.add(x.id);$('hgIn').style.display='none';tags();liste();msg('Markiert: Nr. '+marke(x).nr+(name?' «'+name+'»':''),2.4)};
  $('hgDel').onclick=()=>{M.l=M.l.filter(q=>!(q.id===x.id&&q.seed===x.seed));speichern();$('hgIn').style.display='none';tags();liste();msg('Marke entfernt',1.8)}}
{const _sc=showCard;showCard=function(a,d){_sc.apply(this,arguments);try{const mk=a&&a.known?marke(a.wbI):null;
  if(mk){const e=$('cName');e.textContent+='  ★ Nr. '+mk.nr+(mk.name?' «'+mk.name+'»':'');e.style.color='#f2d058'}else $('cName').style.color=''}catch(e){}}}
// Knopf nur, solange die Karte zu sehen ist und das Stück angesprochen und noch am Leben ist
setInterval(()=>{const k=$('hgMark');if(!k)return;
  const ok=typeof lookA!=='undefined'&&lookA&&lookA.known&&lookA.wbI&&lookA.state!=='down'&&$('card').classList.contains('show')&&!paused;
  k.style.display=ok?'block':'none';if(ok){k.textContent=marke(lookA.wbI)?'Marke ändern':'Markieren';
    // direkt unter die Karte setzen (Karte sitzt je nach Bildschirm rechts oben oder links oben)
    const r=$('card').getBoundingClientRect();k.style.right='auto';k.style.left=Math.round(r.left)+'px';k.style.top=Math.round(r.bottom+8)+'px'}},250);

// Laptop: im Fernglas/Zielfernrohr ist die Maus gefangen, der Knopf nicht erreichbar → Taste H öffnet dasselbe Fenster (Maus wird dazu freigegeben)
addEventListener('keydown',e=>{if(e.repeat||(e.key!=='h'&&e.key!=='H')||e.ctrlKey||e.metaKey||e.altKey)return;if(/input|textarea|select/i.test((e.target&&e.target.tagName)||''))return;
  const k=$('hgMark');if(!k||k.style.display!=='block'||typeof lookA==='undefined'||!lookA)return;
  e.preventDefault();e.stopPropagation();try{if(document.pointerLockElement)document.exitPointerLock()}catch(x){}dialog(lookA);setTimeout(()=>{const n=$('hgName');if(n)n.focus()},50)},true);

// ---------- Ohrmarke über dem Stück ----------
const TAGS=new Map();   // Tier → Sprite
function tagTex(nr){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#f2d058';x.strokeStyle='#3a2a05';x.lineWidth=8;x.beginPath();x.arc(64,64,52,0,7);x.fill();x.stroke();
  x.fillStyle='#2a1c02';x.font='700 '+(nr>99?44:nr>9?58:72)+'px "Barlow Condensed",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(nr,64,68);
  const t=new THREE.CanvasTexture(c);if(THREE.sRGBEncoding)t.encoding=THREE.sRGBEncoding;return t}
function tags(){if(typeof animals==='undefined')return;
  for(const [a,sp] of TAGS){const mk=a.removed||!animals.includes(a)||a.state==='down'?null:marke(a.wbI);if(!mk||sp.userData.nr!==mk.nr){scene.remove(sp);sp.material.map.dispose();sp.material.dispose();TAGS.delete(a)}}
  for(const a of animals){if(!a.wbI||a.removed||a.state==='down'||TAGS.has(a))continue;const mk=marke(a.wbI);if(!mk)continue;
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tagTex(mk.nr),depthTest:false,transparent:true}));sp.userData.nr=mk.nr;sp.renderOrder=20;sp.raycast=()=>{};
    const bb=new THREE.Box3().setFromObject(a.g);a.hgH=Math.max(.5,bb.max.y-a.g.position.y);scene.add(sp);TAGS.set(a,sp)}}
function folgen(){for(const [a,sp] of TAGS){const d=Math.hypot(a.g.position.x-cam.position.x,a.g.position.z-cam.position.z);
    sp.position.set(a.g.position.x,a.g.position.y+(a.hgH||1.6)+.35,a.g.position.z);const s=Math.max(.3,d*.011);sp.scale.set(s,s,1);sp.visible=d<400}
  requestAnimationFrame(folgen)}
requestAnimationFrame(folgen);

// ---------- Wiedererkennen ----------
const GEMELDET=new Set();
function wiedererkannt(a,mk){const x=a.wbI,t=jetzt(),s=stand(x,t),dm=t-mk.t;
  const gl=s.stufe>mk.stufe?' · Geweih stärker (Stufe '+mk.stufe+' → '+s.stufe+')':s.stufe<mk.stufe?' · Geweih schwächer (Stufe '+mk.stufe+' → '+s.stufe+')':s.kk==='hirsch'||s.kk==='damhirsch'||s.kk==='rehbock'?' · Geweih gleich stark (Stufe '+s.stufe+')':'';
  msg('Wiedererkannt: Nr. '+mk.nr+(mk.name?' «'+mk.name+'»':'')+' · markiert '+(dm>0?'vor '+mon(dm):'im selben Monat')+' · damals '+alt(mk.alter)+', jetzt '+alt(s.alter)+gl,7);
  mk.gesehen=t;speichern()}
setInterval(()=>{if(typeof animals==='undefined'||typeof WB==='undefined')return;
  tags();
  const da=new Set();
  for(const a of animals){if(!a.wbI||a.removed||a.state==='down')continue;const mk=marke(a.wbI);if(!mk)continue;da.add(mk.id);
    const d=Math.hypot(a.g.position.x-cam.position.x,a.g.position.z-cam.position.z);
    if(d<220&&!GEMELDET.has(mk.id)){GEMELDET.add(mk.id);wiedererkannt(a,mk)}}
  for(const id of [...GEMELDET])if(!da.has(id))GEMELDET.delete(id)},1000);

// ---------- Test-Knöpfe ----------
function naechsterMonat(){if(typeof JL==='undefined')return;JL.weiter();msg('Nächster Monat: '+JL.MON[JL.monat-1]+(JL.monat===1?' · Jahr '+JL.jahr:'')+' · Bestand: '+WB.anzahl+' Stücke',3.2);liste()}
function leeren(){let n=0;for(let i=animals.length-1;i>=0;i--){const a=animals[i];if(a.state==='down'||a.wounded)continue;scene.remove(a.g);a.removed=true;animals.splice(i,1);n++}GEMELDET.clear();tags();msg('Gebiet leer ('+n+' Stücke weg) – das Wild kommt neu aus dem Bestand',3);liste()}
// Markiertes Stück herbeirufen: wie eine Gruppe aus dem Bestand, nur mit diesem einen Stück (geht nur, wenn es lebt und nicht schon da ist)
function rufen(id){const mk=M.l.find(q=>q.id===id),x=mk&&WB.stueck(mk.id);if(!x||x.seed!==mk.seed){msg('Dieses Stück gibt es nicht mehr (erlegt oder gestorben)',3);return}
  if(WB.imSpiel().has(x.id)){msg('Nr. '+mk.nr+' ist schon im Gebiet',2.4);return}
  if(typeof isIsle==='function'&&!isIsle()){msg('Nur auf der Insel',2.4);return}
  const L=[WB.kk(x,jetzt())];L.wbI=[x];let r=null;try{r=spawnGroup(L)}catch(e){console.warn('Hege',e)}
  if(!r){msg('Kein freier Platz zum Herbeirufen gefunden – nochmal versuchen',3);return}
  tags();msg('Nr. '+mk.nr+(mk.name?' «'+mk.name+'»':'')+' wurde herbeigerufen',3);liste()}
function liste(){const st=$('hgSt'),L=$('hgListe');if(!st||!L)return;
  const t=jetzt();st.textContent=(typeof JL!=='undefined'?JL.MON[JL.monat-1]+' · Jahr '+JL.jahr+' · ':'')+'Bestand '+WB.anzahl+' Stücke · '+M.l.length+' Marken';
  L.innerHTML=M.l.length?M.l.map(mk=>{const x=WB.stueck(mk.id),ok=x&&x.seed===mk.seed;
    let z;if(!ok)z='nicht mehr im Bestand (erlegt, gestorben oder neuer Spielstand)';else{const s=stand(x,t);z=(NAME[s.kk]||s.kk)+' · '+s.text+(s.stufe?' · Stufe '+s.stufe:'')+(mk.stufe!==s.stufe&&s.stufe?' (damals '+mk.stufe+')':'')+(WB.imSpiel().has(x.id)?' · im Gebiet':'')}
    return '<div class="m"><span><b style="color:#f2d058">Nr. '+mk.nr+'</b> '+esc(mk.name)+'<br><small style="opacity:.8">'+esc(z)+'</small></span>'+(ok?'<button data-h="ruf" data-id="'+mk.id+'">Herbeirufen</button>':'')+'<button data-h="weg" data-id="'+mk.id+'">✕</button></div>'}).join(''):'<div class="st">Noch keine Marken.</div>'}

return {markieren:dialog,rufen,liste,leeren,naechsterMonat,tags,get marken(){return M},marke,stand};
})();
