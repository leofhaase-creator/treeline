'use strict';
// ===================== Revier (Test): Einstellung „Sichtweite und Gras“, Bildraten-Wächter, „Leistung messen“ =====================
// NUR im Testordner bei test/?revier=1. Die Darstellung selbst steckt in revier_ferne.js. Eigener Schlüssel: treeline-ferne (mit Präfix tlrevier:).
REVIER.GRAFIK=(()=>{
const FE=REVIER.FERNE,W=REVIER.WELTB,KEY='treeline-ferne',NAMEN=['Niedrig','Mittel','Hoch'],S={wache:true,misst:false,NAMEN};const $=i=>document.getElementById(i),now=()=>performance.now();
try{const v=localStorage.getItem(KEY);if(v!=null&&NAMEN[+v])FE.stufe=+v}catch(e){}
S.stufe=(n,still)=>{n=Math.max(0,Math.min(2,n|0));FE.stufe=n;try{localStorage.setItem(KEY,n)}catch(e){}FE.frisch();zeigen();ruhe=now()+8000;if(!still)msg('Sichtweite und Gras: '+NAMEN[n],2)};
// ---------- Einstellungen → Grafik ----------
function zeigen(){const o=$('stFerneO');if(!o)return;o.textContent='';[['weniger Gras, am flüssigsten'],['Standard'],['am schönsten']].forEach(([t],i)=>{const b=document.createElement('button');b.className='opt'+(FE.stufe===i?' sel':'');b.innerHTML='<b>'+NAMEN[i]+'</b>'+t;b.addEventListener('click',e=>{e.stopPropagation();S.stufe(i,true)});o.appendChild(b)})}
STEU.TAB_ID.stFerne='grafik';
{const _o=openSettings;openSettings=function(){if(!$('stFerne')){const sp=document.querySelector('#settings .sp'),d=document.createElement('div');d.id='stFerne';d.className='stBox';d.innerHTML='<h3>Sichtweite und Gras</h3><div class="opts" id="stFerneO"></div><div class="note">Wild ist auf allen Stufen gleich gut zu sehen. Läuft das Spiel länger zu langsam, schaltet es von selbst eine Stufe herunter.</div>';if(sp)sp.insertBefore(d,$('sFoot'))}const r=_o.apply(this,arguments);zeigen();return r}}
// ---------- Wächter: länger als 5 Sekunden unter 28 Bildern je Sekunde → eine Stufe herunter ----------
let ruhe=0,letzt=0,n=0,sek=0,zeit=0;const GRENZE=28;
S.pruefe=dt=>{// dt in ms; Rückgabe true = heruntergeschaltet
  if(!S.wache||S.misst||FE.alt||!started||paused||document.hidden||dt>400||now()<ruhe){n=0;sek=0;zeit=0;return false}
  n++;sek+=dt;if(sek<1000)return false;const fps=n*1000/sek;zeit=fps<GRENZE?zeit+sek:0;n=0;sek=0;if(zeit<=5500)return false;zeit=0;if(FE.stufe<1)return false;S.stufe(FE.stufe-1,true);msg('Das Spiel lief zu langsam – Sichtweite und Gras jetzt „'+NAMEN[FE.stufe]+'“',4);return true};
(function takt(){const t=now();if(letzt)S.pruefe(t-letzt);letzt=t;requestAnimationFrame(takt)})();
// ---------- Leistung messen ----------
// Sechs Stellen, je 5 Sekunden Kamerafahrt, erst alte, dann neue Darstellung (zusammen 60 Sekunden). Das Spiel steht so lange, der Spieler bleibt, wo er ist.
const mw=REVIER.WEGE.find(w=>w.moor).l,mi=mw.length>>1,MB=Math.atan2(-(mw[mi+6][0]-mw[mi][0]),-(mw[mi+6][1]-mw[mi][1]));
const STRECKE=[['Feldflur',300,95,0,8],['Gutsfelder',-245,-300,1.2,8],['Moor',mw[mi][0],mw[mi][1],MB,5],['Wald',-300,-150,.6,5],['Stadt',430,-430,-.9,5],['Lodge',-34,-470,2.9,6]];S.STRECKE=STRECKE;
let blick=null;{const _b=updateBdc;updateBdc=function(){const r=_b.apply(this,arguments);if(blick){cam.position.set(blick[0],heightAt(blick[0],blick[1])+1.7,blick[1]);cam.rotation.set(-.04,blick[2],0,'YXZ');if(cam.fov!==60){cam.fov=60;cam.updateProjectionMatrix()}cam.updateMatrixWorld();rifle.visible=false}return r}}
const bild=()=>new Promise(r=>requestAnimationFrame(r));
S.auswerten=L=>{const a=L.map(q=>q[1]).sort((x,y)=>x-y);if(!a.length)return null;let tief=1e9,stelle='';for(let i=0;i<L.length;i++){let t=0,k=i;while(k<L.length&&L[k][0]===L[i][0]&&t<1000)t+=L[k++][1];if(t>=900||L.length<20){const f=(k-i)*1000/t;if(f<tief){tief=f;stelle=L[i][0]}}}return {mitte:1000/a[a.length>>1],tief:tief>1e8?1000/a[a.length-1]:tief,stelle,ruckler:a.filter(t=>t>50).length,laengstes:a[a.length-1]}};
S.messen=async function(o){o=Object.assign({sek:5,stellen:STRECKE},o);if(S.misst||!W.fertig||LODGE.in)return null;S.misst=true;S.halt=false;const alt0=FE.alt,p0=paused,y0=yaw,rv=rifle.visible;paused=true;const deko=[],erg={};
  const D=document.createElement('div');D.id='rvMess';D.innerHTML='<div class="kopf"><span></span><button type="button">Abbrechen</button></div>';document.body.appendChild(D);const T=D.querySelector('span');for(const e of ['pointerdown','touchstart','mousedown','click','wheel'])D.addEventListener(e,x=>x.stopPropagation(),{passive:true});D.querySelector('button').onclick=()=>{S.halt=true};
  const weg=()=>{for(const a of deko)scene.remove(a.g)};for(let k=0;k<12;k++)deko.push(makeAnimal(['ricke','rehbock','bache','damtier','hirsch','frischling'][k%6]));
  try{for(const art of ['alt','neu']){FE.alt=art==='alt';FE.frisch();const L=[];
      for(const [i,[name,x,z,g,v]] of o.stellen.entries()){if(S.halt)break;blick=[x,z,g];yaw=g;T.textContent=(art==='alt'?'Alte':'Neue')+' Darstellung · '+name+' ('+(i+1)+'/'+o.stellen.length+')';placeSun(x,z);
        for(let k=0;k<12;k++){const a=deko[k],w=g+(k%6-2.5)*.16,d=40+(k%4)*22,X=x-Math.sin(w)*d,Z=z-Math.cos(w)*d;a.g.position.set(X,heightAt(X,Z),Z);a.g.rotation.y=k;scene.add(a.g)}
        const e0=now();do await bild();while(!S.halt&&(W.arbeitet()||now()-e0<500)&&now()-e0<6000);for(let k=0;k<4;k++)await bild();
        let t0=now(),t=t0;while(!S.halt&&t-t0<o.sek*1000){await bild();const q=now();L.push([name,q-t]);t=q;const s=(t-t0)/1000,b=g+Math.sin(s/o.sek*6.283)*.5;blick=[x-Math.sin(g)*v*s,z-Math.cos(g)*v*s,b];yaw=b}}
      erg[art]=S.auswerten(L)}}
  finally{weg();blick=null;FE.alt=alt0;FE.frisch();paused=p0;yaw=y0;rifle.visible=rv;placeSun(cam.position.x,cam.position.z);D.remove();S.misst=false;ruhe=now()+8000}
  if(S.halt)return null;erg.stufe=NAMEN[FE.stufe];S.ergebnis=erg;return erg};
const z1=v=>v.toFixed(0);
S.text=e=>'Treeline Revier – Leistung messen\nStufe: '+e.stufe+', Bildschärfe: '+(cfg.gfx||'normal')+', Fenster '+innerWidth+'×'+innerHeight+' (Schärfe '+renderer.getPixelRatio()+')\n'+JL.name()+'\n'+[['alt','Alt'],['neu','Neu']].map(([k,n])=>n+': Mitte '+z1(e[k].mitte)+' Bilder/s, schlechteste Stelle '+z1(e[k].tief)+' ('+e[k].stelle+'), Ruckler '+e[k].ruckler+', längstes Bild '+z1(e[k].laengstes)+' ms').join('\n');
S.fenster=e=>{let d=$('rvMessE');if(d)d.remove();d=document.createElement('div');d.id='rvMessE';const zl=(n,f)=>'<tr><td>'+n+'</td><td>'+f(e.alt)+'</td><td>'+f(e.neu)+'</td></tr>';
  d.innerHTML='<div class="box"><h3>Leistung</h3><table><tr><th></th><th>Alt</th><th>Neu ('+e.stufe+')</th></tr>'+zl('Bilder je Sekunde, Mitte',q=>z1(q.mitte))+zl('Bilder je Sekunde, schlechteste Stelle',q=>z1(q.tief)+' <small>'+q.stelle+'</small>')+zl('Ruckler (über 50 ms)',q=>q.ruckler)+zl('Längstes Bild',q=>z1(q.laengstes)+' ms')+'</table><div class="kn"><button type="button" data-k="kop">Ergebnis kopieren</button><button type="button" data-k="zu">Schließen</button></div></div>';
  for(const v of ['pointerdown','touchstart','mousedown','click'])d.addEventListener(v,x=>x.stopPropagation(),{passive:true});document.body.appendChild(d);
  d.querySelector('[data-k=zu]').onclick=()=>d.remove();d.querySelector('[data-k=kop]').onclick=async ev=>{const t=S.text(e);let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(x){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';d.appendChild(a);a.select();try{ok=document.execCommand('copy')}catch(y){}a.remove()}ev.target.textContent=ok?'Kopiert':'Kopieren ging nicht'}};
{const c=document.createElement('style');c.textContent=`#rvMess{position:fixed;inset:0;z-index:70;touch-action:none}#rvMess .kopf{position:absolute;top:max(10px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;gap:14px;align-items:center;padding:6px 8px 6px 18px;white-space:nowrap}
#rvMess .kopf,#rvMessE .box{border-radius:16px;background:rgba(12,14,12,.7);border:1px solid rgba(255,255,255,.2);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:#fff6ea;font:500 17px 'Barlow Condensed',sans-serif}
#rvMess button,#rvMessE button{min-height:44px;padding:0 16px;border-radius:11px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.09);color:#fff6ea;font:600 17px 'Barlow Condensed',sans-serif}
#rvMessE{position:fixed;inset:0;z-index:71;display:flex;align-items:center;justify-content:center}#rvMessE .box{padding:14px 18px;max-width:92vw}#rvMessE h3{margin:0 0 6px;font-size:21px}#rvMessE td,#rvMessE th{padding:5px 12px 5px 0;text-align:left}#rvMessE small{opacity:.75}#rvMessE .kn{display:flex;gap:10px;margin-top:10px}#rvMessE .kn button{flex:1}`;document.head.appendChild(c);
  const m=$('tlmTest'),v=m&&m.querySelector('[data-t=monat]');if(v){const kn=(id,t,f)=>{const b=document.createElement('button');b.type='button';b.id=id;b.textContent=t;b.addEventListener('click',e=>{e.stopPropagation();f(b)});m.insertBefore(b,v);return b};
    const txt=()=>'Darstellung: '+(FE.alt?'alt':'neu');kn('rvAltNeu',txt(),b=>{FE.alt=!FE.alt;FE.frisch();b.textContent=txt()});
    kn('rvMessen','Leistung messen',async()=>{m.style.display='none';if(LODGE.in||!started){msg('Bitte draußen im Revier starten',3);return}const e=await S.messen();if(e)S.fenster(e)})}}
return S})();
