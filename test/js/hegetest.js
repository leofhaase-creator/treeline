'use strict';
// ===================== Hege-Test – NUR im Testordner test/ =====================
// Diese Datei liegt bewusst NICHT in js/. werkzeuge/testordner.sh kopiert sie nach test/js/ und lädt sie nur in test/index.html.
// Seit dem Sterne-Update gibt es das Markieren im echten Spiel (js/marken.js, MARKE: Knopf im Fernglas, „Meine Marken“ in den Einstellungen).
// Hier bleiben nur die Abkürzungen zum Prüfen – sie arbeiten mit den echten Marken:
//   • Knopf „Hege“ (unten links): Nächster Monat · Gebiet leeren (alles Wild weg, es kommt neu aus dem Bestand) · eine echte Marke herbeirufen.
//   • „Herbeirufen“ holt das markierte Stück aus dem Bestand (id und seed) in die Nähe – es sei denn, es ist erlegt oder gestorben. Das verrät das echte Spiel nicht; hier im Test schon.
// Kein eigenes Markieren mehr (kein Knopf, kein Dialog, keine eigenen Marken, keine Ohrmarken, kein Taste-H-Test).
// Einziger globaler Name: HEGE.
if(!window.TL_TESTORDNER)throw new Error('hegetest.js gehört nur in den Testordner');

const HEGE=(()=>{
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const jetzt=()=>typeof JL!=='undefined'?JL.abs():0;
const alt=m=>m<12?m+(m===1?' Monat':' Monate'):Math.floor(m/12)+(m<24?' Jahr':' Jahre')+(m%12?' '+(m%12)+(m%12===1?' Monat':' Monate'):'');
const NAME=k=>(typeof KINDS!=='undefined'&&KINDS[k]&&KINDS[k].name)||k;

// ---------- Oberfläche (Milchglas) ----------
(()=>{const css=document.createElement('style');css.textContent=`
#hgBtn{position:fixed;left:calc(max(12px,env(safe-area-inset-left)) + 134px);bottom:12px;z-index:8;display:block;padding:6px 12px;border-radius:10px;background:rgba(160,130,30,.6);border:1px solid rgba(255,255,255,.3);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff6ea;font:600 15px 'Barlow Condensed',sans-serif;cursor:pointer}
#hgPanel{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:54px;z-index:61;display:none;flex-direction:column;gap:8px;width:310px;max-height:calc(100vh - 80px);overflow-y:auto;padding:12px;border-radius:14px;background:rgba(12,14,12,.66);border:1px solid rgba(255,255,255,.22);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#fff6ea;font:500 15px 'Barlow Condensed',sans-serif}
#hgPanel h3{margin:0;font-size:18px;font-weight:600}#hgPanel .st{opacity:.8;font-size:14px}
#hgPanel .r{display:flex;gap:6px}
#hgPanel button{flex:1;min-height:38px;border-radius:9px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.08);color:#fff6ea;font:600 15px 'Barlow Condensed',sans-serif;cursor:pointer;display:block}
#hgPanel .m{display:flex;gap:6px;align-items:center;padding:5px 7px;border-radius:8px;background:rgba(255,255,255,.06);font-size:14px;line-height:1.15}
#hgPanel .m span{flex:1}#hgPanel .m button{flex:0 0 auto;min-height:32px;padding:0 9px;font-size:14px}
`;document.head.appendChild(css);
const b=document.createElement('button');b.id='hgBtn';b.textContent='Hege';document.body.appendChild(b);
const p=document.createElement('div');p.id='hgPanel';
p.innerHTML='<h3>Hege-Test (nur Testordner)</h3><div class="st" id="hgSt"></div>'+
  '<div class="r"><button data-h="monat">Nächster Monat</button><button data-h="leer">Gebiet leeren</button></div>'+
  '<div class="r"><button data-h="jahr">+ 1 Jahr</button><button data-h="neu">Bestand neu füllen</button></div>'+
  '<div class="st">Stücke benennst du im Fernglas (Knopf „Benennen“, am Laptop Taste H). Benannte Stücke sind vor dem Sterben geschützt (nur Schuss oder sehr hohes Alter). Hier kannst du sie herbeirufen.</div>'+
  '<div id="hgListe"></div>';
document.body.appendChild(p);
['pointerdown','touchstart','click','keydown','keyup'].forEach(ev=>{[b,p].forEach(e=>e.addEventListener(ev,x=>x.stopPropagation()))});
b.addEventListener('click',()=>{const o=p.style.display!=='flex';p.style.display=o?'flex':'none';if(o)liste()});
p.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const h=t.dataset.h;
  if(h==='monat')naechsterMonat();else if(h==='jahr')jahr();else if(h==='neu')neuFuellen();else if(h==='leer')leeren();else if(h==='ruf')rufen(+t.dataset.id,+t.dataset.seed)});
})();

// ---------- Test-Knöpfe ----------
function naechsterMonat(){if(typeof JL==='undefined')return;JL.weiter();msg('Nächster Monat: '+JL.MON[JL.monat-1]+(JL.monat===1?' · Jahr '+JL.jahr:'')+' · Bestand: '+WB.anzahl+' Stücke',3.2);liste()}
function leeren(){let n=0;for(let i=animals.length-1;i>=0;i--){const a=animals[i];if(a.state==='down'||a.wounded)continue;scene.remove(a.g);a.removed=true;animals.splice(i,1);n++}msg('Gebiet leer ('+n+' Stücke weg) – das Wild kommt neu aus dem Bestand',3);liste()}
// Ein Jahr vorspulen (12 Monatswechsel: Altern, Verluste, Setzen) – benannte Stücke bleiben, bis sie über dem Höchstalter + WB.BENANNT_PLUS Jahre sind
function jahr(){if(typeof JL==='undefined')return;for(let i=0;i<12;i++)JL.weiter();msg('+ 1 Jahr: '+JL.MON[JL.monat-1]+' · Jahr '+JL.jahr+' · Bestand: '+WB.anzahl+' Stücke',3.2);liste()}
// Neuer Bestand wie beim Start eines neuen Spiels (WB.start): alle Stücke werden neu gewürfelt – benannte Stücke legt marken.js danach wieder hinein
function neuFuellen(){const x=WB.anzahl;WB.start();leeren();msg('Bestand neu gefüllt ('+x+' → '+WB.anzahl+' Stücke) – benannte Stücke bleiben',3.4);liste()}
// Markiertes Stück herbeirufen: wie eine Gruppe aus dem Bestand, nur mit diesem einen Stück (geht nur, wenn es lebt und nicht schon da ist)
function rufen(id,seed){const x=WB.stueck(id);if(!x||x.seed!==seed){msg('Dieses Stück gibt es nicht mehr (erlegt oder gestorben)',3);return}
  if(WB.imSpiel().has(x.id)){msg('Das Stück ist schon im Gebiet',2.4);return}
  if(typeof isIsle==='function'&&!isIsle()){msg('Nur auf der Insel',2.4);return}
  const L=[WB.kk(x,jetzt())];L.wbI=[x];let r=null;try{r=spawnGroup(L)}catch(e){console.warn('Hege',e)}
  if(!r){msg('Kein freier Platz zum Herbeirufen gefunden – nochmal versuchen',3);return}
  msg('Stück herbeigerufen',3);liste()}
function liste(){const st=$('hgSt'),L=$('hgListe');if(!st||!L)return;
  const M=typeof MARKE!=='undefined'?MARKE.alle():[],t=jetzt();
  st.textContent=(typeof JL!=='undefined'?JL.MON[JL.monat-1]+' · Jahr '+JL.jahr+' · ':'')+'Bestand '+WB.anzahl+' Stücke · '+M.length+' Marken';
  L.innerHTML=M.length?M.map(mk=>{const x=WB.stueck(mk.id),ok=x&&x.seed===mk.seed;
    let z;if(!ok)z='nicht mehr im Bestand (erlegt, gestorben oder neuer Spielstand)';else{z=(typeof MARKE!=='undefined'&&MARKE.geschuetzt&&MARKE.geschuetzt(x)?'GESCHÜTZT bis '+WB.grenzeJahre(x)+' Jahre · ':'')+NAME(WB.kk(x,t))+' · '+alt(WB.alterM(x,t))+(WB.sterne(x,t)?' · '+MARKE.sterneText(WB.sterne(x,t)):'')+(WB.imSpiel().has(x.id)?' · im Gebiet':'')}
    return '<div class="m"><span><b style="color:#f2d058">Nr. '+mk.nr+'</b> '+esc(mk.name)+'<br><small style="opacity:.8">'+esc(z)+'</small></span>'+(ok?'<button data-h="ruf" data-id="'+mk.id+'" data-seed="'+mk.seed+'">Herbeirufen</button>':'')+'</div>'}).join(''):'<div class="st">Noch keine Marken.</div>'}

return {rufen,liste,leeren,naechsterMonat};
})();
