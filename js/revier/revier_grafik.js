'use strict';
// ===================== Revier (Test): Einstellung „Sichtweite und Gras“, Bildraten-Wächter, „Leistung messen“ =====================
// NUR im Testordner bei test/?revier=1. Die Darstellung selbst steckt in revier_ferne.js. Eigener Schlüssel: treeline-ferne (mit Präfix tlrevier:).
REVIER.GRAFIK=(()=>{
const FE=REVIER.FERNE,W=REVIER.WELTB,KEY='treeline-ferne',NAMEN=['Niedrig','Mittel','Hoch'],S={wache:true,misst:false,NAMEN};const $=i=>document.getElementById(i),now=()=>performance.now();
try{const v=localStorage.getItem(KEY);if(v!=null&&NAMEN[+v])FE.stufe=+v}catch(e){}
S.stufe=(n,still)=>{n=Math.max(0,Math.min(2,n|0));FE.stufe=n;try{localStorage.setItem(KEY,n)}catch(e){}if(GAUTO.wahl()==='auto'){cfgSet('gfx2','normal');GAUTO.anwenden()}FE.frisch();zeigen();if(!still)msg('Sichtweite und Gras: '+NAMEN[n],2)};
// ---------- Einstellungen → Grafik ----------
function zeigen(){const o=$('stFerneO');if(!o)return;o.textContent='';[['weniger Gras, am flüssigsten'],['Standard'],['am schönsten']].forEach(([t],i)=>{const b=document.createElement('button');b.className='opt'+(GAUTO.wahl()!=='auto'&&FE.stufe===i?' sel':'');b.innerHTML='<b>'+NAMEN[i]+'</b>'+t;b.addEventListener('click',e=>{e.stopPropagation();S.stufe(i,true)});o.appendChild(b)})}
STEU.TAB_ID.stFerne='grafik';
{const _o=openSettings;openSettings=function(){if(!$('stFerne')){const sp=document.querySelector('#settings .sp'),d=document.createElement('div');d.id='stFerne';d.className='stBox';d.innerHTML='<h3>Sichtweite und Gras</h3><div class="opts" id="stFerneO"></div><div class="note">Wild ist auf allen Stufen gleich gut zu sehen. Bei „Grafik: Automatisch“ stellt das Spiel das selbst ein; wählst du hier etwas, steht die Grafik auf fest.</div>';if(sp)sp.insertBefore(d,$('sFoot'))}const r=_o.apply(this,arguments);zeigen();return r}}
// ---------- Begrenzt das Gerät selbst auf 30 Bilder (Stromsparmodus)? ----------
// Probe: 14 Bilder lang wird nichts gezeichnet. Kommen die Bilder auch dann nur alle 33 ms, bremst das Gerät und nicht das Spiel.
let leer=false;S.taktIst30=L=>{const a=L.slice().sort((x,y)=>x-y);return a.length>5&&a[a.length>>1]>29&&a[a.length>>1]<39&&a[1]>25};
for(const k of ['render','clear','clearDepth']){const _r=renderer[k];renderer[k]=function(){if(leer)return;return _r.apply(this,arguments)}}   // auch nicht löschen: das letzte Bild bleibt stehen
S.probe=async()=>{if(leer)return S.takt30;const L=[];leer=true;try{await roh();let t=now();for(let k=0;k<14;k++){await roh();const q=now();L.push(q-t);t=q}}finally{leer=false}S.probeZeit=now();return S.takt30=S.taktIst30(L)};
// Der frühere Bildraten-Wächter ist in „Grafik: Automatisch“ aufgegangen (js/grafikauto.js).
let ruhe=0;S.takt30=false;
// (Test-Einschub „Leistung messen“)
return S})();
