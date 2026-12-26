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
// ---------- Leistung messen ----------
// Sechs Stellen, je 5 Sekunden Kamerafahrt, erst alte, dann neue Darstellung (zusammen 60 Sekunden). Das Spiel steht so lange, der Spieler bleibt, wo er ist.
const mw=REVIER.WEGE.find(w=>w.moor).l,mi=mw.length>>1,MB=Math.atan2(-(mw[mi+6][0]-mw[mi][0]),-(mw[mi+6][1]-mw[mi][1]));
const STRECKE=[['Feldflur',300,95,0,8],['Gutsfelder',-245,-300,1.2,8],['Moor',mw[mi][0],mw[mi][1],MB,5],['Wald',-300,-150,.6,5],['Stadt',430,-430,-.9,5],['Lodge',-34,-470,2.9,6]];S.STRECKE=STRECKE;
let blick=null;{const _b=updateBdc;updateBdc=function(){const r=_b.apply(this,arguments);if(blick){cam.position.set(blick[0],heightAt(blick[0],blick[1])+1.7,blick[1]);cam.rotation.set(-.04,blick[2],0,'YXZ');if(cam.fov!==60){cam.fov=60;cam.updateProjectionMatrix()}cam.updateMatrixWorld();rifle.visible=false}return r}}
const roh=()=>new Promise(r=>requestAnimationFrame(r));
// wartet auf das nächste wirklich gezeichnete Spielbild (bei 30er-Begrenzung zählt nicht jedes Bildschirm-Bild)
const bild=()=>new Promise(r=>{const n=GAUTO.nr;let k=0;(function f(){requestAnimationFrame(()=>GAUTO.nr!==n||++k>12?r():f())})()});
// Überall dieselbe Rechnung: gezeichnete Bilder geteilt durch die Zeit. Mitte = über alle Stellen zusammen, je Stelle = nur dort. Die schlechteste Stelle kann so nie besser sein als die Mitte.
S.auswerten=L=>{if(!L.length)return null;const G=new Map();let sum=0,lang=0,ruck=0;for(const [n,t] of L){const g=G.get(n)||{n:0,t:0};g.n++;g.t+=t;G.set(n,g);sum+=t;lang=Math.max(lang,t);if(t>50)ruck++}
  const stellen=[...G].map(([name,g])=>({name,fps:g.n*1000/g.t})),tief=stellen.reduce((a,b)=>b.fps<a.fps?b:a);return {mitte:L.length*1000/sum,tief:tief.fps,stelle:tief.name,stellen,ruckler:ruck,laengstes:lang}};
S.messen=async function(o){o=Object.assign({sek:5,stellen:STRECKE},o);if(S.misst||!W.fertig||LODGE.in)return null;S.misst=true;S.halt=false;const alt0=FE.alt,p0=paused,y0=yaw,rv=rifle.visible;paused=true;const deko=[],erg={};
  const D=document.createElement('div');D.id='rvMess';D.innerHTML='<div class="kopf"><span></span><button type="button">Abbrechen</button></div>';document.body.appendChild(D);const T=D.querySelector('span');for(const e of ['pointerdown','touchstart','mousedown','click','wheel'])D.addEventListener(e,x=>x.stopPropagation(),{passive:true});D.querySelector('button').onclick=()=>{S.halt=true};
  const weg=()=>{for(const a of deko)scene.remove(a.g)};for(let k=0;k<12;k++)deko.push(makeAnimal(['ricke','rehbock','bache','damtier','hirsch','frischling'][k%6]));
  const wahl0=GAUTO.wahl(),arten=o.arten||['alt','neu','auto'],NA={alt:'Alte Darstellung',neu:'Neue Darstellung',auto:'Automatisch'};
  try{T.textContent='Takt des Geräts wird geprüft';await S.probe();for(const art of arten){S.autoLauf=art==='auto';cfg.gfx2=S.autoLauf?'auto':'normal';GAUTO.zurueck();GAUTO.anwenden();   // Alt und Neu immer mit derselben festen GrafikFE.alt=art==='alt';FE.frisch();const L=[],ST=[];
      for(const [i,[name,x,z,g,v]] of o.stellen.entries()){if(S.halt)break;blick=[x,z,g];yaw=g;T.textContent=NA[art]+' · '+name+' ('+(i+1)+'/'+o.stellen.length+')';placeSun(x,z);
        for(let k=0;k<12;k++){const a=deko[k],w=g+(k%6-2.5)*.16,d=40+(k%4)*22,X=x-Math.sin(w)*d,Z=z-Math.cos(w)*d;a.g.position.set(X,heightAt(X,Z),Z);a.g.rotation.y=k;scene.add(a.g)}
        const e0=now();do await bild();while(!S.halt&&(W.arbeitet()||now()-e0<500)&&now()-e0<6000);for(let k=0;k<4;k++)await bild();
        let t0=now(),t=t0;while(!S.halt&&t-t0<o.sek*1000){await bild();const q=now();L.push([name,q-t]);t=q;const s=(t-t0)/1000,b=g+Math.sin(s/o.sek*6.283)*.5;blick=[x-Math.sin(g)*v*s,z-Math.cos(g)*v*s,b];yaw=b}ST.push(GAUTO.stufe+(GAUTO.kappe?' (30)':''))}
      erg[art]=S.auswerten(L);if(erg[art])erg[art].stufen=ST}}
  finally{S.autoLauf=false;cfg.gfx2=wahl0;GAUTO.zurueck();GAUTO.anwenden();weg();blick=null;FE.alt=alt0;FE.frisch();paused=p0;yaw=y0;rifle.visible=rv;placeSun(cam.position.x,cam.position.z);D.remove();S.misst=false;ruhe=now()+8000}
  if(S.halt)return null;erg.stufe=NAMEN[FE.stufe]||'Sparsam';erg.wahl=wahl0;erg.takt30=S.takt30;S.ergebnis=erg;return erg};
const z1=v=>v.toFixed(0),T30='Dein Gerät ist auf 30 Bilder je Sekunde begrenzt (Stromsparmodus). Mehr kann das Spiel dann nicht zeigen.';
const SPAR='Zum Vergleichen mit dem Alltag: Stromsparmodus am Gerät einschalten und noch einmal messen.';
const spalten=e=>[['alt','Alt'],['neu','Neu'],['auto','Automatisch']].filter(([k])=>e[k]);
S.text=e=>'Treeline Revier – Leistung messen\nSichtweite: '+e.stufe+', Grafik: '+e.wahl+', Fenster '+innerWidth+'×'+innerHeight+' (Schärfe '+renderer.getPixelRatio()+')\n'+JL.name()+'\n'+spalten(e).map(([k,n])=>n+': Mitte '+z1(e[k].mitte)+' Bilder/s, schlechteste Stelle '+z1(e[k].tief)+' ('+e[k].stelle+'), Ruckler '+e[k].ruckler+', längstes Bild '+z1(e[k].laengstes)+' ms\n  '+e[k].stellen.map((q,i)=>q.name+' '+z1(q.fps)+(k==='auto'?' [Stufe '+e[k].stufen[i]+']':'')).join(', ')).join('\n')+'\n'+(e.takt30?T30:SPAR);
S.fenster=e=>{let d=$('rvMessE');if(d)d.remove();d=document.createElement('div');d.id='rvMessE';const K=spalten(e),zl=(n,f)=>'<tr><td>'+n+'</td>'+K.map(([k])=>'<td>'+f(e[k],k)+'</td>').join('')+'</tr>';
  d.innerHTML='<div class="box"><h3>Leistung</h3><table><tr><th></th>'+K.map(([k,n])=>'<th>'+n+'</th>').join('')+'</tr>'+zl('Bilder je Sekunde, Mitte',q=>z1(q.mitte))+e[K[0][0]].stellen.map((q,i)=>'<tr class="st"><td>'+q.name+'</td>'+K.map(([k])=>'<td>'+z1(e[k].stellen[i].fps)+(k==='auto'?' <small>Stufe '+e[k].stufen[i]+'</small>':'')+'</td>').join('')+'</tr>').join('')+zl('Schlechteste Stelle',q=>z1(q.tief)+' <small>'+q.stelle+'</small>')+zl('Ruckler (über 50 ms)',q=>q.ruckler)+zl('Längstes Bild',q=>z1(q.laengstes)+' ms')+'</table><p>'+(e.takt30?T30:SPAR)+'</p>'+'<div class="kn"><button type="button" data-k="kop">Ergebnis kopieren</button><button type="button" data-k="zu">Schließen</button></div></div>';
  for(const v of ['pointerdown','touchstart','mousedown','click'])d.addEventListener(v,x=>x.stopPropagation(),{passive:true});document.body.appendChild(d);
  d.querySelector('[data-k=zu]').onclick=()=>d.remove();d.querySelector('[data-k=kop]').onclick=async ev=>{const t=S.text(e);let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(x){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';d.appendChild(a);a.select();try{ok=document.execCommand('copy')}catch(y){}a.remove()}ev.target.textContent=ok?'Kopiert':'Kopieren ging nicht'}};
{const c=document.createElement('style');c.textContent=`#rvMess{position:fixed;inset:0;z-index:70;touch-action:none}#rvMess .kopf{position:absolute;top:max(10px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;gap:14px;align-items:center;padding:6px 8px 6px 18px;white-space:nowrap}
#rvMess .kopf,#rvMessE .box{border-radius:16px;background:rgba(12,14,12,.7);border:1px solid rgba(255,255,255,.2);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:#fff6ea;font:500 17px 'Barlow Condensed',sans-serif}
#rvMess button,#rvMessE button{min-height:44px;padding:0 16px;border-radius:11px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.09);color:#fff6ea;font:600 17px 'Barlow Condensed',sans-serif}
#rvMessE{position:fixed;inset:0;z-index:71;display:flex;align-items:center;justify-content:center}#rvMessE .box{padding:14px 18px;max-width:92vw}#rvMessE h3{margin:0 0 6px;font-size:21px}#rvMessE td,#rvMessE th{padding:5px 12px 5px 0;text-align:left}#rvMessE small{opacity:.75}#rvMessE .st td{padding:1px 12px 1px 14px;font-size:16px;opacity:.85}#rvMessE p{margin:6px 0 0;max-width:460px;color:#ffdf9e}#rvMessE .box{max-height:92vh;overflow-y:auto}@media(max-height:480px){#rvMessE td,#rvMessE th{padding-top:1px;padding-bottom:1px;font-size:15px}#rvMessE h3{display:none}}#rvMessE .kn{display:flex;gap:10px;margin-top:10px}#rvMessE .kn button{flex:1}`;document.head.appendChild(c);
  const m=$('tlmTest'),v=m&&m.querySelector('[data-t=monat]');if(v){const kn=(id,t,f)=>{const b=document.createElement('button');b.type='button';b.id=id;b.textContent=t;b.addEventListener('click',e=>{e.stopPropagation();f(b)});m.insertBefore(b,v);return b};
    const txt=()=>'Darstellung: '+(FE.alt?'alt':'neu');kn('rvAltNeu',txt(),b=>{FE.alt=!FE.alt;FE.frisch();b.textContent=txt()});
    kn('rvMessen','Leistung messen',async()=>{m.style.display='none';if(LODGE.in||!started){msg('Bitte draußen im Revier starten',3);return}const e=await S.messen();if(e)S.fenster(e)})}}
return S})();
