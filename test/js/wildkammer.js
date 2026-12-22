'use strict';
// ===================== Treeline: Bergen wie in echt, Quad-Ladung, Wildkammer, Zerwirken =====================
// Ein erlegtes Stück wird beim Bergen nicht mehr verkauft. Kleine Stücke (Reh, Fuchs, Frischling) trägst oder ziehst du,
// große (Rotwild, Sauen ab Überläufer) gehen nur aufs Quad (ohne Quad: Wildhändler holt ab, −25 %).
// Wildkammer = Anbau östlich der Lodge mit 4 Haken und Kühlung. Ungekühlt verliert das Wildbret je nach Uhrzeit (Wärme) an Wert.
// Zerwirken am Haken: aus der Decke schlagen, Teilstücke abnehmen (zerschossene → Abfall), im Kühlhaus lagern, verkaufen.
const WK={X:0,Z:0,in:false,ext:null,int:null,built:false,hooks:[null,null,null,null],items:[],lager:[],abfallKg:0,carry:null,ql:[],
  ov:false,sel:-1,save:null,restored:false,qlG:null,next:1};
const WK_SMALL={rehbock:1,ricke:1,kitz:1,fuchs:1,frischling:1};
const WK_HOOK_X=[-3.8,-2.45,-1.1,.25],WK_HOOK_Y=2.52,WK_HOOK_Z=-2.3;
// Schlachthaus-Hütte (Kirrung-Update): Modell models/kirrung/schlachthaus.glb östlich der Lodge. Modell-Ursprung bei Lodge-Koordinaten (WK_HAUS.x, WK_HAUS.z).
// Hauptraum innen: Modell-x −9.67…−0.1, z ±3.16, Boden y 0.39, Decke 3.26. Tür vorn (+z) bei Modell-x −2.3. Anbau hinten (Modell-x 0.27…2.84, z −2.88…0.56) ohne Boden, offen nach +x.
const WK_HAUS={x:19,z:0,mx:-4.87,fy:.39,doorMX:-2.3};
// gesperrte Flächen (Lodge-Koordinaten): Hauptraum, Anbau-Wände (Anbau selbst begehbar), Aggregat, Kram an der Rückseite
const WK_FOOT={rects:[[8.95,19.35,-3.55,3.55],[19.2,22.65,-3.45,-2.85],[19.2,22.65,.5,1.05],[21.8,22.65,-3.45,-2.05],[21.8,22.65,-.7,1.05],[19,21,1.85,3.15],[8.1,9,.5,3.1]],doorX:19-2.3,z1:3.55};
const WK_ABHOL=.25;                                           // Wildhändler ohne Quad: Abzug
const wkSmall=kk=>!!WK_SMALL[kk];
const wkSlots=it=>wkSmall(it.kk)?1:2;
// ---------- Zeit, Temperatur, Frische ----------
function wkNow(){const tag=typeof tdTag==='function'?tdTag():1,m=typeof TD!=='undefined'&&TD?TD.min:1170;return (tag-1)*1440+m}
function wkTemp(m){return 9+8*Math.sin(2*Math.PI*(((m%1440)+1440)%1440/1440-.375))} // 03:00 ≈ 1 °C, 15:00 ≈ 17 °C
// Verlust je Stunde ungekühlt: 0,5 % je Grad über 4 °C
function wkLoss(t0,t1){if(!(t1>t0))return 0;if(t1-t0>4320)return 1;let L=0;for(let m=t0;m<t1;m+=10){const d=Math.min(10,t1-m);L+=Math.max(0,wkTemp(m+d/2)-4)*.005*d/60}return Math.min(1,L)}
function wkFresh(it){const end=it.kuehl!=null?it.kuehl:wkNow();return clamp(1-wkLoss(it.erlegt,end)*(it.aufg?.6:1),0,1)}   // aufgebrochen kühlt es schneller aus
const WK_VERDORBEN=.35;
function wkClock(m){m=((Math.round(m)%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function wkDur(min){min=Math.max(0,Math.round(min));const h=Math.floor(min/60),mm=min%60;return h?h+' h '+String(mm).padStart(2,'0')+' min':mm+' min'}
// ---------- Wert ----------
function wkRows(it){return ANA.musValue(it.kk,it.kg,it.musLoss,it.balgLoss).rows}
function wkCutVal(it,r){const q=wkFresh(it);if(r.nv||q<WK_VERDORBEN)return 0;return r.val*r.usable*q*(1-(it.abzug||0))}
function wkItemVal(it){let s=0;for(const r of wkRows(it))if((it.cuts[r.k]||'dran')==='dran')s+=wkCutVal(it,r);return s}
// ---------- Stück anlegen (beim Bergen) ----------
function wkMakeItem(a){
  return {id:'s'+Date.now().toString(36)+(WK.next++),kk:a.kk,name:a.k.name,age:a.ageLabel,kg:a.kg,s:+a.s.toFixed(3),musLoss:a.musLoss?JSON.parse(JSON.stringify(a.musLoss)):{},balgLoss:a.balgLoss||0,
    erlegt:a.wkErlegt!=null?a.wkErlegt:wkNow(),kuehl:null,abzug:0,skinned:false,cuts:{},ort:'feld',haken:-1,aufg:!!a.aufgebrochen,x:a.g.position.x,z:a.g.position.z,ry:a.haltung?a.haltung.ry:a.g.rotation.y}}
// Erlegt-Zeit merken
{const _b=bagIt;bagIt=function(a){if(a&&a.wkErlegt==null)a.wkErlegt=wkNow();let r=_b.apply(this,arguments);
  if(typeof r==='string'&&isIsle()&&a&&a.musVal&&a.musVal.grp==='fuchs'&&/beim Bergen/.test(r))r=r.replace(/ und [^·]*? beim Bergen/,' beim Bergen · Fuchs: Geld nur abgezogen im Schlachthaus (bis ca. '+fmtD(Math.round(a.musVal.got/10)*10)+')');
  else if(typeof r==='string'&&isIsle()&&a&&a.musVal&&/beim Bergen/.test(r))r=r.replace(/ und [^·]*? beim Bergen/,' beim Bergen · Wert ganz ca. '+fmtD(Math.round(a.musVal.got*(a.musVal.grp==='fuchs'?1:ANA.WHOLE)/10)*10)+(a.musVal.grp==='fuchs'?'':', zerwirkt bis '+fmtD(Math.round(a.musVal.got/10)*10)));return r}}
// Bergen auf der Insel: Punkte, Strecke, Trophäe, Röntgen wie bisher – Geld erst beim Verkauf (Strafen sofort)
{const _c=collectAnimal;collectAnimal=function(a){
  if(typeof isIsle!=='function'||!isIsle()||!a||a.harvested||typeof ANA==='undefined')return _c.apply(this,arguments);
  const r=a.rep;let fine=0;if(r&&r.pend){const V=a.musVal,val=V&&V.grp!=='fuchs'?Math.round(V.got*ANA.WHOLE/10)*10:0;fine=Math.min(0,r.usd-val);r.usdWert=r.usd-fine;r.usd=fine}
  const res=_c.apply(this,arguments);
  if(r){r.wk=1;const t=WK.soldNote||'Wildbret-Erlös erst beim Verkauf (Revier, Schlachthaus oder zerwirkt)';if(a.rec)a.rec.result=(a.rec.result||'').replace(/ · \+0[\s ]*\$/,'')+'\n'+t}
  return res}}
// Nach dem Ansehen nicht noch einmal die Auswertung öffnen
{const _o=openReview;openReview=function(){if(WK.noRev)return;return _o.apply(this,arguments)}}
// ---------- Quad: hinten 1 großes oder 2 kleine, vorne 1 Stück jeder Größe ----------
// Fahrzeuge (12/2026): Quad wie bisher; Carry/Truck haben eine Ladefläche mit Plätzen (fzPlatz, js/vehicle.js). Das nächste gekaufte Fahrzeug zählt (fzCur).
function wkQuadNear(x,z,d){if(typeof FZ==='undefined')return false;const f=fzCur();return f.ready&&f.owned&&!FZ.driving&&fzDist(f,x,z)<=d}
const wkFz=()=>typeof fzCur==='function'?fzCur():{id:'quad',t:{auf:'aufs Quad',der:'Das Quad',name:'Quad',vom:'vom Quad'}};
const wkAuf=()=>{const a=wkFz().t.auf;return a[0].toUpperCase()+a.slice(1)};
const wkSeite=q=>wkFz().id==='quad'?(q==='v'?'vorne':'hinten'):'auf der Ladefläche';
const wkAufQ=id=>{id=id||wkFz().id;return WK.ql.filter(it=>(it.fz||'quad')===id)};
// Am Schlachthaus: das nächste Fahrzeug, auf dem Wild liegt (auch wenn ein leeres näher steht)
function wkUnloadFz(x,z,d){if(typeof FZ==='undefined'||FZ.driving)return null;let b=null,bd=d;for(const f of FZ.list){if(!f.ready||!f.owned||!wkAufQ(f.id).length)continue;const e=fzDist(f,x,z);if(e<=bd){bd=e;b=f}}return b}
// Quad: zwei Ladeflächen. Liegt Futter (Kirrung) auf einer Seite, bleibt für Wild nur die andere.
function wkQuadFit(kk){const f=wkFz();if(f.id!=='quad')return fzPlatz(f,'wild')?'h':null;
  const fs=typeof KIRRUNG!=='undefined'&&KIRRUNG.ql.some(i=>(i.fz||'quad')==='quad')?(KIRRUNG.qs||'h'):null;let h=0,v=0;for(const it of WK.ql){if((it.fz||'quad')!=='quad')continue;if(it.qpos==='v')v++;else h+=wkSlots(it)}
  if(fs!=='h'&&h+(wkSmall(kk)?1:2)<=2)return 'h';if(fs!=='v'&&!v)return 'v';return null}
function wkHookFree(){return WK.hooks.findIndex(h=>!h)}
// Preise je Stufe (Anteil vom Wert zerwirkt): Revier an den Wildhändler, ganz in der Decke, abgezogen, Teilstücke
const WK_F={revier:.5,decke:.5,abgezogen:.65};
function wkStageVal(it,f){let s=0;for(const r of wkRows(it))if((it.cuts[r.k]||'dran')==='dran')s+=wkCutVal(it,r);return s*f}
// ---------- Ansehen nach dem Schuss: Knöpfe in der Auswertung ----------
function wkAnimalRecs(a){return reviews.filter(r=>r.animal===a||(a.wkItem&&r.animal&&r.animal.wkItemRef===a.wkItem))}
function wkFieldItem(a){return a.wkItem||{kk:a.kk,kg:a.kg,name:a.k.name,musLoss:a.musLoss||{},balgLoss:a.balgLoss||0,erlegt:a.wkErlegt!=null?a.wkErlegt:wkNow(),kuehl:null,abzug:0,cuts:{}}}
window.revActions=function(r){const a=WK.revA;if(!a||!revOpen||typeof ANA==='undefined'||!isIsle())return [];if(r.animal!==a&&!(a.wkItem&&r.animal&&r.animal.wkItemRef===a.wkItem))return [];
  return wkOptionen(a,f=>()=>{closeReview();WK.revA=null;f()})};
// Möglichkeiten für ein liegendes Stück (Auswertung und Auswahlfenster)
function wkOptionen(a,go){
  const it=wkFieldItem(a),kk=it.kk,small=wkSmall(kk),x=a.g.position.x,z=a.g.position.z,L=[],q=wkQuadFit(kk);
  if(kk!=='fuchs'&&!a.aufgebrochen&&!it.aufg)L.push({label:'Aufbrechen',sub:'Organe herausnehmen · hält länger frisch',fn:go(()=>wkAufbrechen(a))});
  if(small){if(wkQuadNear(x,z,6)&&q)L.push({label:wkAuf()+' laden',cls:'prim',sub:wkSeite(q),fn:go(()=>wkPickup(a,'quad'))});
    else if(WK.carry)L.push({label:'Aufnehmen',sub:'du trägst schon ein Stück',off:1});
    else L.push({label:it.kg<=13?'Aufnehmen (tragen)':'Aufnehmen (ziehen)',cls:'prim',sub:it.kg+' kg',fn:go(()=>wkPickup(a,'trag'))});
    if(!(wkQuadNear(x,z,6)&&q))L.push({label:'Wildhändler bringt es',sub:'ins Schlachthaus · −25 %',fn:go(()=>wkPickup(a,'haendler'))})}
  else if(wkQuadNear(x,z,8))L.push(q?{label:wkAuf()+' laden',cls:'prim',sub:wkSeite(q),fn:go(()=>wkPickup(a,'quad'))}:{label:'Aufladen',sub:wkFz().t.name+' ist voll',off:1});
  else if(typeof VEHG!=='undefined'&&VEHG.owned)L.push({label:'Aufladen',sub:'Fahrzeug fehlt – bis 8 m heranfahren',off:1});
  else L.push({label:'Wildhändler bringt es',cls:'prim',sub:'ins Schlachthaus · −25 %',fn:go(()=>wkPickup(a,'haendler'))});
  if(kk==='fuchs'){L.push({label:'An Wildhändler verkaufen',sub:'Fuchs: 0 $ – Geld nur abgezogen im Schlachthaus',off:1});return L}
  const sv=Math.round(wkStageVal(it,WK_F.revier));L.push({label:'An Wildhändler verkaufen',cls:'sell',sub:sv+' $ sofort',fn:go(()=>wkSellField(a))});
  return L}
// Auswahlfenster, wenn es zum Stück keine Schuss-Auswertung gibt (z. B. nach der Nachsuche gefunden)
function wkWahl(a){let w=$('wkWahl');
  if(!w){w=document.createElement('div');w.id='wkWahl';w.className='panel';
    w.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;min-width:280px;max-width:90vw;padding:16px 18px;border-radius:16px;background:rgba(18,22,18,.78);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#eee;display:none;flex-direction:column;gap:8px';
    document.body.appendChild(w);w.addEventListener('pointerdown',e=>e.stopPropagation());w.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true})}
  const zu=()=>{w.style.display='none';WK.wahlA=null};WK.wahlA=a;
  const it=wkFieldItem(a);w.innerHTML='<b style="font-size:17px">'+it.name+' · '+it.kg+' kg</b>';
  for(const o of wkOptionen(a,f=>()=>{zu();f()})){const b=document.createElement('button');b.className='btn';
    b.style.cssText='position:static;transform:none;width:100%;height:auto;min-height:46px;border-radius:12px;padding:8px 14px;display:flex;flex-direction:column;align-items:flex-start;gap:2px;font-size:16px;text-align:left;'+(o.cls==='prim'?'background:rgba(70,110,45,.75);':o.cls==='sell'?'background:rgba(150,110,30,.7);':'background:rgba(255,255,255,.1);')+(o.off?'opacity:.45;':'');
    b.innerHTML='<span>'+o.label+'</span>'+(o.sub?'<small style="opacity:.8;font-size:12px">'+o.sub+'</small>':'');if(!o.off&&o.fn)b.addEventListener('click',e=>{e.stopPropagation();o.fn()});w.appendChild(b)}
  try{if(typeof pcUnlock==='function')pcUnlock(true)}catch(e){}
  const c=document.createElement('button');c.className='btn';c.textContent='Schließen';c.style.cssText='position:static;transform:none;width:100%;height:40px;border-radius:12px;background:rgba(255,255,255,.08);font-size:15px';
  c.addEventListener('click',e=>{e.stopPropagation();zu()});w.appendChild(c);w.style.display='flex'}
// ---------- Aufbrechen: Organe als einfache Formen, nacheinander herausnehmen und neben das Stück legen ----------
const WK_ORG=(()=>{const S=new THREE.SphereGeometry(1,12,9),T=new THREE.TorusGeometry(.05,.021,6,14),m=c=>new THREE.MeshStandardMaterial({color:c,roughness:.5,metalness:0});
  const kugel=(mt,sx,sy,sz,x=0,y=0,z=0)=>{const o=new THREE.Mesh(S,mt);o.scale.set(sx,sy,sz);o.position.set(x,y,z);o.castShadow=true;return o};
  const M={pans:m(0x7d8463),magen:m(0xb98f80),darm:m(0xcfa491),leber:m(0x4e1712),herz:m(0x8a1c1c),lunge:m(0xd79a92),niere:m(0x5a2320),fett:m(0xeadcc0)};
  return [
   {n:'Gescheide/Pansen',mk:sau=>{const g=new THREE.Group();g.add(kugel(sau?M.magen:M.pans,.17,.11,.14));g.add(kugel(M.fett,.08,.03,.07,.05,.09,0));return g}},
   {n:'Gedärme',mk:()=>{const g=new THREE.Group();for(let i=0;i<6;i++){const t=new THREE.Mesh(T,M.darm);t.position.set(((i%3)-1)*.075,.02+Math.floor(i/3)*.035,(i%2?.04:-.04));t.rotation.set(1.3+i*.3,i*.9,i*.5);t.castShadow=true;g.add(t)}return g}},
   {n:'Leber',mk:()=>kugel(M.leber,.13,.035,.09)},
   {n:'Herz',mk:()=>{const g=new THREE.Group();g.add(kugel(M.herz,.05,.065,.045,0,.04,0));g.add(kugel(M.fett,.035,.018,.03,0,.1,0));return g}},
   {n:'Lunge',mk:()=>{const g=new THREE.Group();g.add(kugel(M.lunge,.065,.04,.1,-.06,.03,0));g.add(kugel(M.lunge,.065,.04,.1,.06,.03,0));return g}},
   {n:'Nieren',mk:()=>{const g=new THREE.Group();g.add(kugel(M.niere,.025,.02,.04,-.045,.02,0));g.add(kugel(M.niere,.025,.02,.04,.045,.02,0));return g}}]})();
WK.aufbr=[];   // die letzten Aufbrüche im Revier (Organe bleiben liegen)
function wkAufbrechen(a,dann){if(!a||a.aufgebrochen||WK.aufbrLauf)return;if(a.kk==='fuchs'){msg('Den Fuchs bricht man nicht auf',2);return}
  WK.aufbrLauf=true;WK.aufbrA=a;a.aufgebrochen=true;if(a.wkItem)a.wkItem.aufg=true;
  // Mitte des liegenden Körpers (Pose mit Skelett), Organe auf die Seite zum Jäger hin
  let p=a.g.position.clone();try{const bb=wkBox(a.g);if(isFinite(bb.min.x)){bb.getCenter(p)}}catch(e){}
  const ry=a.haltung?a.haltung.ry:a.g.rotation.y,f={x:Math.sin(ry),z:Math.cos(ry)},l={x:Math.cos(ry),z:-Math.sin(ry)},sz=clamp(Math.cbrt((a.kg||20)/20),.7,1.9),sau=!!(a.k&&a.k.body==='sau');
  const G=new THREE.Group();G.position.set(p.x,0,p.z);(typeof isleG!=='undefined'?isleG:scene).add(G);WK.aufbr.push(G);
  while(WK.aufbr.length>4){const o=WK.aufbr.shift();if(o.parent)o.parent.remove(o)}
  // wenig Schweiß: eine kleine Lache unter dem Aufbruch
  const side=((PL.x-p.x)*l.x+(PL.z-p.z)*l.z)<0?-1:1,ab=.2*sz+.12,y0=heightAt(p.x,p.z);
  const la=new THREE.Mesh(new THREE.CircleGeometry(.22*sz,14),new THREE.MeshBasicMaterial({color:0x4a0a0a,transparent:true,opacity:.75,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
  la.rotation.x=-Math.PI/2;la.position.set(l.x*side*(ab-.1),y0-p.y+.015+p.y,l.z*side*(ab-.1));la.position.y=y0+.015;la.scale.setScalar(.2);G.add(la);
  const start={x:-l.x*side*.05*sz,y:y0+.28*sz,z:-l.z*side*.05*sz},teile=WK_ORG.map((o,i)=>{const m=new THREE.Group();m.add(o.mk(sau));m.scale.setScalar(sz);m.visible=false;G.add(m);
    const k=(i-2.5)*.19*sz,ex=l.x*side*ab+f.x*k,ez=l.z*side*ab+f.z*k;return {m,n:o.n,ende:{x:ex,y:heightAt(p.x+ex,p.z+ez)+.01,z:ez},rot:R(-1,1)}});
  msg('Aufbrechen …',1.5);const t0=performance.now(),D=520,P=110;
  (function an(){const t=performance.now()-t0;
    teile.forEach((o,i)=>{const u=clamp((t-i*(D+P))/D,0,1);if(u<=0)return;o.m.visible=true;const e=u*u*(3-2*u);
      o.m.position.set(start.x+(o.ende.x-start.x)*e,start.y+(o.ende.y-start.y)*e+Math.sin(e*Math.PI)*.32*sz,start.z+(o.ende.z-start.z)*e);o.m.rotation.y=ry+o.rot*e;
      if(u>=1&&!o.da){o.da=true;msg(o.n+' heraus',.9)}});
    la.scale.setScalar(.2+.8*clamp(t/(WK_ORG.length*(D+P)),0,1));
    if(t<WK_ORG.length*(D+P)+60)requestAnimationFrame(an);else{WK.aufbrLauf=false;msg((a.k&&a.k.name||'Stück')+' ist aufgebrochen – hält jetzt länger frisch',2.6);saveSoon('aufbrechen');if(dann)try{dann()}catch(e){console.warn('Aufbrechen:',e)}}})()}
// ---------- Aufbrechen ist Pflicht (12/2026): vor „Stück ansehen“, Aufnehmen und Verkaufen ----------
// Ausnahmen: Fuchs (wird nicht aufgebrochen) und jedes Stück, das schon einmal aufgenommen wurde (a.wkItem – das sind auch alle Stücke aus alten Spielständen,
// die in der Wildkammer, auf dem Fahrzeug oder abgelegt im Revier liegen). Dafür gibt es kein neues Spielstand-Feld: ein frisch erlegtes Stück wird nie gespeichert.
WK.mussAuf=a=>!!a&&a.kk!=='fuchs'&&!a.aufgebrochen&&!a.wkItem&&!a.wkItemRef;
// Hinweis im Milchglas-Stil: erst aufbrechen, dann geht es weiter (Auswertung bzw. Auswahlfenster)
function wkHinweis(a){let w=$('wkHinw');
  if(!w){w=document.createElement('div');w.id='wkHinw';w.className='panel';
    w.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:70;width:min(360px,90vw);padding:16px 18px;border-radius:16px;background:rgba(18,22,18,.78);border:1px solid rgba(255,255,255,.18);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#eee;display:none;flex-direction:column;gap:10px;text-align:left';
    w.innerHTML='<b style="font-size:19px">Erst aufbrechen</b><span id="wkHinwT" style="font-size:16px;line-height:1.3;opacity:.92"></span>'
      +'<button class="btn" id="wkAufB" style="position:static;transform:none;width:100%;height:auto;min-height:48px;border-radius:12px;padding:8px 14px;font-size:18px;font-weight:600;background:#5a3a1c;border:1px solid #e0a060;color:#fff6ea">Aufbrechen</button>'
      +'<button class="btn" id="wkHinwZu" style="position:static;transform:none;width:100%;height:40px;border-radius:12px;background:rgba(255,255,255,.08);font-size:15px">Später</button>';
    document.body.appendChild(w);w.addEventListener('pointerdown',e=>e.stopPropagation());w.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
    $('wkHinwZu').addEventListener('click',e=>{e.stopPropagation();w.style.display='none';WK.hinwA=null});
    $('wkAufB').addEventListener('click',e=>{e.stopPropagation();const b=WK.hinwA;w.style.display='none';WK.hinwA=null;if(b)wkAufbrechen(b,()=>wkWeiter(b))})}
  WK.hinwA=a;const n=a.k&&a.k.name||'Stück';
  $('wkHinwT').textContent='Das Stück ('+n+') ist noch nicht aufgebrochen. Erst aufbrechen – dann kannst du es ansehen, aufnehmen oder verkaufen. Aufgebrochenes Wildbret hält länger frisch.';
  // Im Jagdschein-Tutorial steht die Hinweisblase rechts neben dem Knopf: das Fenster rückt nach links, damit nichts verdeckt wird
  const tut=typeof STUT!=='undefined'&&STUT.on;w.style.left=tut?'max(12px,3vw)':'50%';w.style.transform=tut?'translateY(-50%)':'translate(-50%,-50%)';
  try{if(typeof pcUnlock==='function')pcUnlock(true)}catch(e){}       // Laptop: Maus freigeben, sonst trifft der Klick den Schuss statt den Knopf
  const pc=document.body.classList.contains('pc');$('wkAufB').textContent=pc?'Enter · Aufbrechen':'Aufbrechen';$('wkHinwZu').textContent=pc?'Esc · Später':'Später';
  w.style.display='flex'}
addEventListener('keydown',e=>{const w=$('wkHinw');if(!w||w.style.display!=='flex')return;
  if(e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();$('wkAufB').click()}else if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();$('wkHinwZu').click()}},true);
// nach dem Aufbrechen geht es dort weiter, wo der Spieler angefangen hat: Auswertung (wenn es Schüsse gibt) oder Auswahlfenster
function wkWeiter(a){if(!a||a.removed)return;if(wkView(a))return;wkWahl(a)}
// Prüfung: false = darf weiter; true = blockiert (Hinweis ist da)
function wkPflicht(a){if(WK.aufbrLauf&&WK.aufbrA===a){msg('Einen Moment – das Stück wird gerade aufgebrochen',1.8);return true}
  if(!WK.mussAuf(a))return false;
  if(WK.aufbrLauf){msg('Einen Moment – ein Stück wird gerade aufgebrochen',1.8);return true}
  wkHinweis(a);return true}
// getragenes Stück gleich an den Wildhändler verkaufen
function wkSellCarry(){const it=WK.carry;if(!it)return;if(it.kk==='fuchs'){msg('Den Fuchs nimmt der Wildhändler nicht – im Schlachthaus abziehen bringt Geld',3);return}const v=Math.round(wkStageVal(it,WK_F.revier));WK.carry=null;
  const j=WK.items.indexOf(it);if(j>=0)WK.items.splice(j,1);earn(v);wkHud();msg(it.name+' an den Wildhändler verkauft · +'+fmtD(v),3);saveSoon('verkauf')}
// Bergen-Knopf öffnet immer zuerst die Ansicht (auch ohne Quad in der Nähe)
function wkView(a){const mine=wkAnimalRecs(a);if(!mine.length)return false;WK.revA=a;openReview(mine[mine.length-1],mine);return true}
{const _cr=closeReview;closeReview=function(){WK.revA=null;return _cr.apply(this,arguments)}}
{const _u=updatePirsch;updatePirsch=function(dt){
  const px=PL.x,pz=PL.z;const r=_u.apply(this,arguments);
  if(!isIsle()||typeof ANA==='undefined')return r;
  // Tragen/Ziehen: langsamer, Puls steigt
  if(WK.carry&&PL.onFoot&&!(typeof VEHG!=='undefined'&&VEHG.driving)&&!LODGE.in){const f=WK.carry.kg<=13?.72:.55;
    PL.x=px+(PL.x-px)*f;PL.z=pz+(PL.z-pz)*f;cam.position.x=PL.x;cam.position.z=PL.z;if(PL.moving)PL.hr=Math.min(1,PL.hr+dt*(WK.carry.kg<=13?.035:.06))}
  // Anbau: nicht hineinlaufen
  if(!LODGE.in&&wkFootW(PL.x,PL.z,.35)){if(!wkFootW(PL.x,pz,.35))PL.z=pz;else if(!wkFootW(px,PL.z,.35))PL.x=px;else{PL.x=px;PL.z=pz}cam.position.x=PL.x;cam.position.z=PL.z}
  // Fenster offen: Spieler bleibt vor dem Haken stehen
  if(WK.ov&&WK.in&&WK.view){PL.x=WK.view.x;PL.z=WK.view.z;cam.position.x=PL.x;cam.position.z=PL.z}
  // Bergen-Knopf: auch abgelegte Stücke, Beschriftung je nach Lage
  if(!harvestA&&PL.onFoot&&!LODGE.in&&!WK.carry){for(const a of animals)if(a.wkDropped&&a.g.visible&&Math.hypot(a.g.position.x-PL.x,a.g.position.z-PL.z)<4.5){harvestA=a;break}}
  const b=$('harvest');let lab=null;WK.hb=null;
  if(WK.carry&&PL.onFoot&&!LODGE.in&&!(typeof VEHG!=='undefined'&&VEHG.driving)){harvestA=null;if(wkQuadNear(PL.x,PL.z,3.6)&&wkQuadFit(WK.carry.kk)){lab=wkAuf()+' legen';WK.hb='quad'}}
  else if(harvestA)lab=wkAnimalRecs(harvestA).length?'Stück ansehen':'Aufnehmen';
  if(lab){if(b.textContent!==lab)b.textContent=lab;b.style.display='grid'}else if(WK.carry||harvestA===null)b.style.display='none';
  // Anschuss-Knopf und Bergen-Knopf gleichzeitig: Anschuss-Knopf darüber setzen
  document.body.classList.toggle('hvAn',b.style.display==='grid');
  return r}}
function wkPickup(a,how){
  if(wkPflicht(a))return;
  const it0=a.wkItem,kk=it0?it0.kk:a.kk;how=how||(wkSmall(kk)?'trag':'quad');
  if(how==='quad'){const q=wkQuadFit(kk);if(!q||!wkQuadNear(a.g.position.x,a.g.position.z,wkSmall(kk)?6:8)){msg(q?'Fahr mit dem Fahrzeug bis an das Stück heran (unter 8 m)':wkFz().t.der+' ist voll – erst am Schlachthaus abladen',2.8);return}
    const it=wkTake(a);wkToQuad(it);msg(it.name+' '+wkSeite(it.qpos)+' '+wkFz().t.auf+' geladen ('+it.kg+' kg)',2.8);return}
  if(how==='trag'){if(!wkSmall(kk)){msg('Zu schwer zum Tragen – nur mit einem Fahrzeug',2.6);return}if(WK.carry){msg('Du trägst schon ein Stück',2);return}
    const it=wkTake(a);it.ort='trag';WK.carry=it;wkHud();msg(it.name+(it.kg<=13?' aufgenommen – du trägst ':' – du ziehst ')+it.kg+' kg. Bring es zum Schlachthaus östlich der Lodge.',3.6);saveSoon('bergen');return}
  if(how==='haendler'){const h=wkHookFree();if(h<0){msg('Alle Haken im Schlachthaus sind belegt – erst zerwirken oder verkaufen',3);return}
    const it=wkTake(a);it.abzug=WK_ABHOL;wkToHook(it,h,true);msg('Der Wildhändler bringt '+it.name+' in dein Schlachthaus (−25 % für die Abholung)',3.6)}}
// Stück aus dem Revier nehmen: beim ersten Mal bergen (Punkte, Strafen), danach nur wieder aufnehmen
function wkTake(a,noItem){let it=a.wkItem;
  if(!it){WK.noRev=true;try{collectAnimal(a)}finally{WK.noRev=false}it=wkMakeItem(a);Object.defineProperty(a,'wkItemRef',{value:it,configurable:true,writable:true});if(!noItem)WK.items.push(it)}
  a.wkItem=null;a.wkDropped=false;a.g.visible=false;a.harvested=true;if(!a.removed){scene.remove(a.g);a.removed=true}
  const i=animals.indexOf(a);if(i>=0)animals.splice(i,1);
  harvestA=null;$('harvest').style.display='none';return it}
// Gleich im Revier an den Wildhändler verkaufen
function wkSellField(a){if(wkPflicht(a))return;const it0=wkFieldItem(a),v=Math.round(wkStageVal(it0,WK_F.revier));WK.soldNote='An den Wildhändler verkauft: +'+fmtD(v);
  const it=wkTake(a,true);WK.soldNote=null;const j=WK.items.indexOf(it);if(j>=0)WK.items.splice(j,1);earn(v);msg(it.name+' an den Wildhändler verkauft · +'+fmtD(v),3);saveSoon('verkauf')}
{const _h=harvest;harvest=function(){
  if(typeof isIsle!=='function'||!isIsle()||typeof ANA==='undefined')return _h.apply(this,arguments);
  if(WK.carry&&WK.hb==='quad'){const it=WK.carry;WK.carry=null;wkToQuad(it);wkHud();msg(it.name+' '+wkSeite(it.qpos)+' '+wkFz().t.auf+' gelegt',2);return}
  const a=harvestA;if(!a)return;if(wkPflicht(a))return;if(wkView(a))return;wkWahl(a)}}
// Ablegen (getragenes Stück): liegt dann im Revier, kann wieder aufgenommen werden
function wkDrop(){const it=WK.carry;if(!it)return;WK.carry=null;
  const x=PL.x-Math.sin(yaw)*1.3,z=PL.z-Math.cos(yaw)*1.3;it.ort='feld';it.x=x;it.z=z;it.ry=yaw;wkSpawnField(it);wkHud();msg(it.name+' abgelegt',1.6);saveSoon('ablegen')}
function wkSpawnField(it){if(typeof makeAnimal!=='function')return null;let a=null;try{a=makeAnimal(it.kk)}catch(e){return null}
  a.g.scale.setScalar(it.s||a.s);a.s=it.s||a.s;a.kg=it.kg;a.g.position.set(it.x,heightAt(it.x,it.z),it.z);a.g.rotation.y=it.ry||0;a.g.userData.animal=a;
  scene.add(a.g);animals.push(a);knockDown(a,'fold');a.fall=1;a.harvested=true;a.wkItem=it;a.wkDropped=true;a.v=0;return a}
// ---------- Quad-Ladung ----------
function wkToQuad(it){it.ort='quad';it.fz=wkFz().id;it.qpos=wkQuadFit(it.kk)||'h';WK.ql.push(it);wkQuadLook();saveSoon('quad laden')}
function wkQuadLook(){
  if(typeof FZ==='undefined')return;wkFzLook();const Q=FZQ;
  if(!Q.g)return;
  if(!WK.qlG){WK.qlG=new THREE.Group();Q.g.add(WK.qlG);
    // Gepäckträger hinten und vorn: Gitter aus Rohren (vorn = −z)
    const m=new THREE.MeshStandardMaterial({color:0x22262a,roughness:.6,metalness:.4}),bx=(w,h,d,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);WK.qlG.add(b)};
    bx(.96,.03,.03,0,.93,.42);bx(.96,.03,.03,0,.93,1.0);bx(.03,.03,.6,-.47,.93,.71);bx(.03,.03,.6,.47,.93,.71);for(const x of [-.24,0,.24])bx(.02,.02,.58,x,.925,.71);
    bx(.03,.12,.03,-.47,.98,1.0);bx(.03,.12,.03,.47,.98,1.0);bx(.96,.03,.03,0,1.04,1.0);
    bx(.86,.03,.03,0,.86,-.58);bx(.86,.03,.03,0,.86,-.98);bx(.03,.03,.42,-.42,.86,-.78);bx(.03,.03,.42,.42,.86,-.78);for(const x of [-.2,0,.2])bx(.02,.02,.4,x,.855,-.78);
    bx(.03,.1,.03,-.42,.9,-.98);bx(.03,.1,.03,.42,.9,-.98);bx(.86,.03,.03,0,.95,-.98);
    WK.cargo=new THREE.Group();WK.qlG.add(WK.cargo)}
  if(WK.qlG.parent!==Q.g)Q.g.add(WK.qlG);
  while(WK.cargo.children.length)WK.cargo.remove(WK.cargo.children[0]);
  const QL=WK.ql.filter(x=>(x.fz||'quad')==='quad'),hin=QL.filter(x=>x.qpos!=='v');let zc=hin.length>1?.5:.71;
  for(const it of QL){const m=wkModel(it,'quer');if(!m)continue;WK.cargo.add(m.g);const bb=wkBox(m.g);
    if(it.qpos==='v')m.g.position.set(-(bb.min.x+bb.max.x)/2,.88-bb.min.y,-.8-(bb.min.z+bb.max.z)/2);
    else{m.g.position.set(-(bb.min.x+bb.max.x)/2,.95-bb.min.y,zc-(bb.min.z+bb.max.z)/2);zc+=.42}}
  Q.g.updateMatrixWorld(true)}
// Carry/Truck: Wild liegt quer auf der Ladefläche, je Stück ein Platz (Reihenfolge aus fzBelegung)
function wkFzLook(){for(const f of FZ.list){if(f.id==='quad'||!f.g)continue;const g=fzLadeGruppe(f,'wild');while(g.children.length)g.remove(g.children[0]);
  const B=fzBelegung(f);f.g.updateMatrixWorld(true);
  for(const [it,p] of B.pos){if(!WK.ql.includes(it))continue;const m=wkModel(it,'quer');if(!m)continue;g.add(m.g);const bb=wkBox(m.g),sp=fzSlotPos(f,p.slot);
    m.g.position.set(sp.x-(bb.min.x+bb.max.x)/2,sp.y+.01-bb.min.y,sp.z-(bb.min.z+bb.max.z)/2)}
  f.g.updateMatrixWorld(true)}}
// Fahren: Ladung fährt mit; getragenes Stück beim Aufsitzen aufs Quad
{const _m=vehMount;vehMount=function(){if(WK.carry){if(wkQuadFit(WK.carry.kk)){const it=WK.carry;WK.carry=null;wkToQuad(it);wkHud();msg(it.name+' '+wkFz().t.auf+' gelegt',1.8)}else{msg('Erst das Stück ablegen – '+wkFz().t.auf.replace(/^auf(s| den)/,m=>m==='aufs'?'auf dem':'auf dem')+' ist kein Platz mehr',2.6);return}}
  return _m.apply(this,arguments)}}
// ---------- Statisches Modell (Haken, Quad) ----------
function wkModel(it,how){if(typeof GLBA==='undefined'||!GLBA.ready||typeof makeGLBAnimal!=='function'||!GLB_VAR[it.kk]||!GLBA[GLB_VAR[it.kk].src])return null;let a;
  const keep=GLBA.useIn;GLBA.useIn=()=>true;try{a=makeGLBAnimal(it.kk)}catch(e){console.warn('Wildkammer-Modell',e);return null}finally{GLBA.useIn=keep}
  a.s=it.s||a.s;a.g.scale.setScalar(a.s);const G=a.glb;
  // Haltung wie bei der Vermessung: Reh-/Rotwild erstes Bild der Steh-Animation, Sauen und Fuchs Grundhaltung
  if(G.mixer){G.mixer.stopAllAction();if(G.src==='deer'){const c=G.acts.Deer_Idle||Object.values(G.acts)[0];if(c){c.reset();c.play();c.time=0;G.mixer.update(0)}}}
  const n1=G.neck[0],V=G.V;if(n1)n1.scale.set(V.neck,1,V.neck);if(G.head)G.head.scale.set(V.head/V.neck,V.head,V.head/V.neck);
  a.g.rotation.order='YXZ';if(how==='haken')a.g.rotation.set(Math.PI/2,-Math.PI/2,0);else a.g.rotation.set(0,Math.PI/2,Math.PI/2);
  a.g.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.userData.wkVis=o.visible&&!(o.material&&o.material.visible===false)}});a.g.updateMatrixWorld(true);return a}
function wkBox(g){const b=new THREE.Box3(),v=new THREE.Vector3(),par=g.parent;const inv=par?new THREE.Matrix4().copy(par.matrixWorld).invert():new THREE.Matrix4();
  g.updateMatrixWorld(true);g.traverse(o=>{if(!o.isSkinnedMesh||!o.userData||!o.userData.wkVis||!o.geometry)return;/* nur der Körper, Geweih/Waffen zählen nicht */const p=o.geometry.attributes.position;if(!p)return;const st=Math.max(1,Math.floor(p.count/400));
    for(let i=0;i<p.count;i+=st){v.fromBufferAttribute(p,i);if(o.isSkinnedMesh)o.boneTransform(i,v);v.applyMatrix4(o.matrixWorld).applyMatrix4(inv);b.expandByPoint(v)}});return b}
// Aussehen am Haken: Decke an / aus der Decke geschlagen (Muskeln je Teilstück, Knochen), zerschossene Teile dunkelrot
function wkLook(m,it){if(typeof ANA==='undefined')return;try{ANA.attach(m)}catch(e){}
  const rows={};for(const r of wkRows(it))rows[r.k]=r;const dark=new THREE.Color(0x3b0608),bad=wkFresh(it)<WK_VERDORBEN;
  m.g.traverse(o=>{if(!o.isMesh)return;const u=o.userData||{};
    if(u.mus){o.layers.enable(0);const st=it.cuts[u.cut]||'dran';o.visible=it.skinned&&st==='dran'&&it.kk!=='fuchs';if(!o.visible)return;
      const r=rows[u.cut],mt=new THREE.MeshStandardMaterial({color:ANA.cutColor(u.cut),roughness:.6,metalness:0,side:THREE.DoubleSide});
      if(bad)mt.color.lerp(new THREE.Color(0x5a5040),.6);else if(r&&(r.nv||r.usable<.999))mt.color.lerp(dark,r.nv?.85:(1-r.usable)*.85);o.material=mt;o.renderOrder=0}
    else if(u.ana){o.layers.enable(0);o.visible=it.skinned&&ANA.PART[u.part]&&ANA.PART[u.part].g==='bone'&&u.part!=='schaedel'}
    else if(u.zone){}
    else o.visible=!!u.wkVis&&!it.skinned});
}
// ---------- Anbau außen ----------
function wkFootW(x,z,m){if(typeof ISLE==='undefined'||!ISLE.lodge)return false;const lx=x-ISLE.lodge.x,lz=z-ISLE.lodge.z;m=m||0;return WK_FOOT.rects.some(q=>lx>q[0]-m&&lx<q[1]+m&&lz>q[2]-m&&lz<q[3]+m)}
const wkDoorW=()=>({x:ISLE.lodge.x+WK_FOOT.doorX,z:ISLE.lodge.z+WK_FOOT.z1+.9});   // vor der Tür der Hütte
{const _vb=vehBlocked;vehBlocked=function(x,z){return wkFootW(x,z,.6)?'Schlachthaus':_vb.apply(this,arguments)}}
// Modelle der Hütte laden (Testordner: eigene Kopie unter test/models/)
const WK_BASIS=typeof window!=='undefined'&&window.TL_TESTORDNER?'test/':'';
const WK_GLB={};
function wkGlb(n){if(!WK_GLB[n])WK_GLB[n]=new Promise(res=>{try{new THREE.GLTFLoader().load(WK_BASIS+'models/kirrung/'+n+'.glb',g=>{
    g.scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;const m=o.material;if(m&&m.map&&THREE.sRGBEncoding)m.map.encoding=THREE.sRGBEncoding;if(m&&m.name==='Glass'){m.depthWrite=false}if(m&&n!=='schlachthaus'){m.metalness=0;m.metalnessMap=null;m.needsUpdate=true}}});res(g.scene)},undefined,e=>{console.warn('Modell fehlt',n,e);res(null)})}catch(e){res(null)}});
  return WK_GLB[n]}
function wkBuildExt(){if(WK.ext||typeof isleG==='undefined'||!ISLE.lodge)return;const L=ISLE.lodge,H=WK_HAUS;
  let y0=1e9;for(const q of WK_FOOT.rects.slice(0,2))for(const [x,z] of [[q[0],q[2]],[q[1],q[2]],[q[0],q[3]],[q[1],q[3]]])y0=Math.min(y0,heightAt(L.x+x,L.z+z));
  const G=new THREE.Group();G.position.set(L.x+H.x,y0-.04,L.z+H.z);isleG.add(G);WK.ext=G;
  wkGlb('schlachthaus').then(m=>{if(!m){// Platzhalter, falls das Modell fehlt
      const b=new THREE.Mesh(new THREE.BoxGeometry(10.2,3.3,7),new THREE.MeshStandardMaterial({color:0xb0a898,roughness:.9}));b.position.set(-4.87,1.65,0);G.add(b);return}
    G.add(m);WK.extM=m});
  // Schilder: über der Tür und am Anbau (Futter-Bestellung)
  {const s=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.42),new THREE.MeshBasicMaterial({map:signTex(['SCHLACHTHAUS','Wildkammer · Haken · Kühlung'],512,136,'#2a1d12','#e8c98a')}));s.position.set(H.doorMX,2.95,3.5);G.add(s)}
  {const s=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.42),new THREE.MeshBasicMaterial({map:signTex(['FUTTER','Bestellung · Palette'],512,160,'#2a1d12','#e8c98a')}));s.position.set(3.63,2.45,-1.4);s.rotation.y=Math.PI/2;G.add(s)}
}
// ---------- Raum innen ----------
function wkTileTex(base,line,n){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext&&c.getContext('2d');if(x){x.fillStyle=base;x.fillRect(0,0,256,256);x.strokeStyle=line;x.lineWidth=3;const s=256/n;for(let i=0;i<=n;i++){x.beginPath();x.moveTo(i*s,0);x.lineTo(i*s,256);x.stroke();x.beginPath();x.moveTo(0,i*s);x.lineTo(256,i*s);x.stroke()}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
// Innenraum = Hauptraum der Hütte (gleiches Modell), eingerichtet als Wildkammer. Ursprung = Raummitte auf dem Boden.
// Raum innen x −4.8…4.77, z −3.16…3.16, Decke 2.87. Fenster: vorn (+z) x −2.78…−1.3, hinten (−z) x −2.78…−1.3 und 1.54…3.13 (ab 0.73 m Höhe). Tür vorn x 2.06…3.08.
function wkBuildInt(){if(WK.int)return;WK.X=LODGE.IX+40;WK.Z=LODGE.IZ;
  const G=new THREE.Group();G.position.set(WK.X,LODGE.FY,WK.Z);G.visible=false;isleG.add(G);WK.int=G;
  const H=2.87,XW=4.77,ZW=3.16;
  wkGlb('schlachthaus').then(m=>{if(m){const c=m.clone(true);c.position.set(-WK_HAUS.mx,-WK_HAUS.fy,0);G.add(c)}
    else{// Platzhalter-Raum
      const wm=new THREE.MeshStandardMaterial({color:0xd8dad6,roughness:.8,side:THREE.BackSide}),b=new THREE.Mesh(new THREE.BoxGeometry(XW*2,H,ZW*2),wm);b.position.y=H/2;G.add(b)}});
  const floorT=wkTileTex('#d9dcd8','#b6bab6',8);floorT.repeat.set(5,3);const wallT=wkTileTex('#eef0ee','#c9cdca',6);wallT.repeat.set(1,1);
  const floorM=new THREE.MeshStandardMaterial({map:floorT,roughness:.35,metalness:.05}),tileM=new THREE.MeshStandardMaterial({map:wallT,roughness:.3});
  const steel=new THREE.MeshStandardMaterial({color:0xd3d8dc,roughness:.32,metalness:.28}),dark=new THREE.MeshStandardMaterial({color:0x2f3236,roughness:.6,metalness:.3}),
    white=new THREE.MeshStandardMaterial({color:0xf1f3f2,roughness:.4}),red=new THREE.MeshStandardMaterial({color:0x7a1c18,roughness:.55});
  const bx=(w,h,d,x,y,z,m)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.receiveShadow=true;G.add(b);return b};
  const cyl=(r,h,x,y,z,m,rx,rz)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,10),m);c.position.set(x,y,z);if(rx)c.rotation.x=rx;if(rz)c.rotation.z=rz;G.add(c);return c};
  const sign=(lines,w,h,x,y,z,ry,bg,fg)=>{const s=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:signTex(lines,512,Math.round(512*h/w),bg||'#1f2326',fg||'#e8c98a')}));s.position.set(x,y,z);s.rotation.y=ry||0;G.add(s);return s};
  // heller Fliesenboden
  {const f=new THREE.Mesh(new THREE.PlaneGeometry(XW*2-.02,ZW*2-.02),floorM);f.rotation.x=-Math.PI/2;f.position.y=.012;G.add(f)}
  // Fliesenspiegel an den Wänden (1,5 m hoch, unter den Fenstern nur bis 0,7 m, Tür frei)
  const tiles=(x0,x1,h,along,pos,ry)=>{if(x1-x0<.05)return;const t=wallT.clone();t.needsUpdate=true;t.repeat.set((x1-x0)/.25/6,h/.25/6);const m=new THREE.MeshStandardMaterial({map:t,roughness:.3});
    const p=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,h),m);p.rotation.y=ry;if(along==='x')p.position.set((x0+x1)/2,h/2,pos);else p.position.set(pos,h/2,(x0+x1)/2);G.add(p)};
  const T=1.5,W0=.7,o=.012;
  // hinten (−z): Fenster −2.78…−1.3 und 1.54…3.13
  tiles(-XW,-2.85,T,'x',-ZW+o,0);tiles(-2.85,-1.23,W0,'x',-ZW+o,0);tiles(-1.23,1.47,T,'x',-ZW+o,0);tiles(1.47,3.2,W0,'x',-ZW+o,0);tiles(3.2,XW,T,'x',-ZW+o,0);
  // vorn (+z): Fenster −2.78…−1.3, Tür 2.06…3.08
  tiles(-XW,-2.85,T,'x',ZW-o,Math.PI);tiles(-2.85,-1.23,W0,'x',ZW-o,Math.PI);tiles(-1.23,2.0,T,'x',ZW-o,Math.PI);tiles(3.14,XW,T,'x',ZW-o,Math.PI);
  // Stirnwände
  tiles(-ZW,ZW,T,'z',-XW+o,Math.PI/2);tiles(-ZW,ZW,T,'z',XW-o,-Math.PI/2);
  // Ausgang über der Tür
  sign(['AUSGANG','Tür antippen'],1.0,.3,2.57,2.45,ZW-.03,Math.PI,'#2a1d12');
  // Rohrbahn mit 4 Aufbrechhaken (an zwei Abhängern unter der Decke) und Wanne darunter
  bx(6.5,.06,.06,-1.3,WK_HOOK_Y+.14,WK_HOOK_Z,steel);for(const x of [-4.4,.6,1.8])bx(.05,H-WK_HOOK_Y-.14,.05,x,(H+WK_HOOK_Y+.14)/2,WK_HOOK_Z,steel);
  WK_HOOK_X.forEach((x,i)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(.07,.012,6,14,Math.PI*1.4),steel);t.position.set(x,WK_HOOK_Y,WK_HOOK_Z);t.rotation.z=Math.PI*.8;G.add(t);bx(.02,.1,.02,x,WK_HOOK_Y+.07,WK_HOOK_Z,steel);
    sign(['HAKEN '+(i+1)],.42,.21,x,WK_HOOK_Y+.32,-ZW+.03,0)});
  bx(5.4,.12,.86,-1.75,.06,WK_HOOK_Z,steel);bx(5.4,.02,.7,-1.75,.125,WK_HOOK_Z,dark);
  // Aufbrechhaken (Spreizhaken) mit hängendem Stück (Reh aus der Decke, schlicht) am Ende der Bahn
  {const sx=1.25;bx(.5,.03,.03,sx,WK_HOOK_Y-.02,WK_HOOK_Z,steel);bx(.02,.14,.02,sx,WK_HOOK_Y+.06,WK_HOOK_Z,steel);
    const body=new THREE.Mesh(new THREE.CylinderGeometry(.17,.12,1.0,10),red);body.position.set(sx,WK_HOOK_Y-.75,WK_HOOK_Z);G.add(body);
    for(const d of [-.13,.13]){const l=cyl(.045,.55,sx+d,WK_HOOK_Y-.27,WK_HOOK_Z,red);l.rotation.z=d>0?-.25:.25}
    const n=cyl(.08,.3,sx,WK_HOOK_Y-1.3,WK_HOOK_Z,red);n.scale.set(1,1,.9);
    bx(.36,.07,.5,sx,.035,WK_HOOK_Z,steel)}
  // Kühlzelle in der Ecke links vorn, Tür nach rechts
  {const x0=-XW,x1=-3.2,z0=.62,z1=ZW,cw=x1-x0,cd=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,ch=2.45;
    bx(cw,ch,cd,cx,ch/2,cz,white);bx(.05,1.95,1.0,x1+.03,1.0,1.8,steel);bx(.06,.4,.06,x1+.08,1.1,1.42,dark);
    sign(['KÜHLZELLE  2 °C','Lager & Verkauf'],1.0,.38,x1+.065,2.2,1.8,Math.PI/2,'#13212a','#8fe0ff');
    bx(.6,.35,.5,cx,ch+.18,cz,white);for(const z of [cz-.12,cz+.12]){const f=new THREE.Mesh(new THREE.CircleGeometry(.1,14),dark);f.position.set(cx+.31,ch+.18,z);f.rotation.y=Math.PI/2;G.add(f)}}
  // Edelstahl-Zerlegetisch rechts (längs), mit Ablage
  {const x0=2.4,x1=3.4,z0=-1.4,z1=.6,cx=(x0+x1)/2,cz=(z0+z1)/2;bx(x1-x0,.05,z1-z0,cx,.9,cz,steel);bx(x1-x0-.1,.03,z1-z0-.1,cx,.25,cz,steel);
    for(const [dx,dz] of [[-.44,-.94],[.44,-.94],[-.44,.94],[.44,.94]])bx(.05,.9,.05,cx+dx,.45,cz+dz,steel);
    bx(.36,.03,.26,cx-.15,.94,cz+.3,new THREE.MeshStandardMaterial({color:0xe9e3d2,roughness:.6}));   // Schneidbrett
    sign(['ZERLEGETISCH'],.9,.22,cx,1.65,-ZW+.03,0)}
  // Wasserbecken (Edelstahl) an der rechten Stirnwand, darüber Magnetleiste mit Messern
  {const x=XW-.3,z=1.55;bx(.56,.85,1.0,x,.425,z,steel);bx(.42,.04,.8,x,.86,z,dark);cyl(.02,.32,XW-.08,1.05,z,steel);const h=cyl(.018,.18,XW-.16,1.2,z,steel);h.rotation.z=Math.PI/2;
    bx(.03,.05,.8,XW-.02,1.6,z,dark);[-.3,-.15,0,.15,.3].forEach((dz,i)=>{bx(.012,.13,.03,XW-.04,1.68,z+dz,dark);bx(.006,i%2?.2:.26,.035,XW-.04,1.52-(i%2?.02:.05),z+dz,steel)})}
  // Waage: Bank an der rechten Stirnwand mit Plattformwaage und Anzeige
  {const x=XW-.3,z=-2.0;bx(.56,.06,1.1,x,.85,z,steel);for(const dz of [-.5,.5])bx(.05,.85,.05,x,.425,z+dz,steel);
    bx(.4,.06,.4,x,.91,z-.15,steel);bx(.06,.32,.06,x+.12,1.1,z+.25,dark);
    const s=sign(['12,4 kg'],.26,.12,x+.08,1.28,z+.25,-Math.PI/2,'#0c1a12','#7dff9a');s.position.x=x+.08;
    sign(['WAAGE'],.5,.14,XW-.015,1.55,z,-Math.PI/2)}
  // Licht: drei kalt-weiße Leuchten unter der Decke
  for(const x of [-2.8,0,2.6]){const l=new THREE.PointLight(0xeaf4ff,.5,10,1.4);if(l.position)l.position.set(x,H-.35,0);G.add(l);bx(1.1,.05,.2,x,H-.06,0,new THREE.MeshBasicMaterial({color:0xf2f8ff}))}
  G.add(new THREE.AmbientLight(0xe8f0ff,.22));
  WK.hookG=new THREE.Group();G.add(WK.hookG);
  WK.rects=[[-4.45,4.45,-2.85,2.85]];
  WK.obst=[[-4.8,-3.15,.55,3.2],[2.4,3.4,-1.4,.6],[XW-.6,XW,1.0,2.1],[XW-.6,XW,-2.6,-1.4],[-4.45,.95,-2.85,-1.95],[1.0,1.5,-2.85,-1.95]];
  WK.spots=[{k:'wkout',x:2.57,z:2.4,r:1.3,label:'Schlachthaus verlassen'},...WK_HOOK_X.map((x,i)=>({k:'wkh'+i,x,z:-1.4,r:.75,label:'Haken '+(i+1)})),
    {k:'wkkuehl',x:-2.55,z:1.8,r:1.2,label:'Kühlzelle: Lager und Verkauf'},{k:'wktisch',x:1.75,z:-.4,r:1.2,label:'Zerlegetisch'}];
}
function wkSpotLabels(){if(!WK.spots)return;for(const s of WK.spots){const m=/^wkh(\d)$/.exec(s.k);if(!m)continue;const i=+m[1],it=WK.hooks[i];s.label=it?'Haken '+(i+1)+': '+it.name+' zerwirken':'Haken '+(i+1)+' (frei)'}}
// Stücke an den Haken (Modelle)
function wkHooksBuild(){if(!WK.int)return;const G=WK.hookG;while(G.children.length)G.remove(G.children[0]);WK.models=[];
  WK.hooks.forEach((it,i)=>{if(!it)return;const m=wkModel(it,'haken');if(!m)return;G.add(m.g);wkLook(m,it);m.g.updateMatrixWorld(true);const bb=wkBox(m.g);
    m.g.position.set(WK_HOOK_X[i]-(bb.min.x+bb.max.x)/2,WK_HOOK_Y-.06-bb.max.y,WK_HOOK_Z-(bb.min.z+bb.max.z)/2);m.g.updateMatrixWorld(true);WK.models[i]={m,it,bb:wkBox(m.g)}});
  wkSpotLabels()}
function wkRefreshHook(i){const x=WK.models&&WK.models[i];if(!x){wkHooksBuild();return}wkLook(x.m,x.it)}
function wkToHook(it,i,keepOut){it.ort='haken';it.haken=i;WK.hooks[i]=it;if(it.kuehl==null)it.kuehl=wkNow();if(WK.int)wkHooksBuild();if(!keepOut)saveSoon('wildkammer');else saveSoon('wildhaendler')}
// ---------- Betreten / Verlassen ----------
function wkEnter(){if(!WK.int)wkBuildInt();
  fadeDo(()=>{WK.keep={IX:LODGE.IX,IZ:LODGE.IZ,rects:LODGE.rects,obst:LODGE.obst,spots:LODGE.spots};
    LODGE.IX=WK.X;LODGE.IZ=WK.Z;LODGE.rects=WK.rects;LODGE.obst=WK.obst;LODGE.spots=WK.spots;LODGE.in=true;WK.in=true;WK.int.visible=true;if(LODGE.int)LODGE.int.visible=false;
    optWant=null;if(typeof setProne==='function'&&PL.prone)setProne(false);PL.crouch=false;PL.onFoot=true;PL.x=WK.X+2.57;PL.z=WK.Z+2.3;yaw=.35;pitch=-.06;
    cam.position.set(PL.x,LODGE.FY+1.68,PL.z);document.body.classList.add('inLodge','walk','inWK');scene.fog.near=200;scene.fog.far=1200;
    for(const a of animals)if(a.state!=='down'&&!a.wounded){scene.remove(a.g);a.removed=true}for(let i=animals.length-1;i>=0;i--)if(animals[i].removed)animals.splice(i,1);
    // getragenes Stück an den nächsten freien Haken
    if(WK.carry){const h=wkHookFree();if(h>=0){const it=WK.carry;WK.carry=null;wkToHook(it,h);wkHud();msg(it.name+' hängt an Haken '+(h+1)+' – ab jetzt gekühlt',3)}else msg('Alle Haken belegt – erst zerwirken',2.6)}
    wkHooksBuild();try{lodgeLight()}catch(e){}if(!WK.carry)msg('Schlachthaus · Wildkammer 2 °C',1.8)})}
function wkRestoreLodge(){if(!WK.in)return;const k=WK.keep;if(k){LODGE.IX=k.IX;LODGE.IZ=k.IZ;LODGE.rects=k.rects;LODGE.obst=k.obst;LODGE.spots=k.spots}WK.in=false;if(WK.int)WK.int.visible=false;document.body.classList.remove('inWK');wkOvClose(true)}
function wkLeave(){fadeDo(()=>{wkRestoreLodge();LODGE.in=false;document.body.classList.remove('inLodge');scene.fog.near=MP.fog[0];scene.fog.far=MP.fog[1];
  const d=wkDoorW();PL.x=d.x;PL.z=d.z+.4;yaw=Math.PI;pitch=-.05;cam.position.set(PL.x,heightAt(PL.x,PL.z)+1.68,PL.z);scatterGrass(PL.x,PL.z,52,grassFilter);placeSun(PL.x,PL.z);try{lodgeLight()}catch(e){}})}
{const _l=lodgeLeave;lodgeLeave=function(quick){if(WK.in){wkRestoreLodge();LODGE.in=false;document.body.classList.remove('inLodge');return}return _l.apply(this,arguments)}}
// Quad an der Wildkammer abladen
function wkUnloadQuad(id){let n=0;const fz=id&&FZ.by[id]||wkFz();for(const it of wkAufQ(fz.id)){const h=wkHookFree();if(h<0)break;WK.ql.splice(WK.ql.indexOf(it),1);wkToHook(it,h);n++}
  wkQuadLook();if(n)msg(n+(n>1?' Stücke':' Stück')+' im Schlachthaus an die Haken gehängt – ab jetzt gekühlt',3);if(WK.ql.some(it=>(it.fz||'quad')===fz.id))msg('Alle Haken belegt – Rest bleibt '+fz.t.auf.replace(/^auf(s| den)/,'auf dem'),3);saveSoon('abladen')}
// ---------- Antippen ----------
{const _ui=updateInteract;updateInteract=function(){
  _ui.apply(this,arguments);
  if(WK.in){wkSpotLabels();return}
  if(actTarget||!isIsle()||!started||ended||paused||!PL.onFoot||LODGE.in||optKind==='scope'||optKind==='glass'||(typeof VEHG!=='undefined'&&VEHG.driving)||!ISLE.lodge)return;
  const d=wkDoorW();if(Math.hypot(d.x-PL.x,d.z-PL.z)>3.4)return;
  let t;const uf=wkUnloadFz(d.x,d.z,14),aq=uf?wkAufQ(uf.id):[];if(uf)t={k:'wk_unload',fz:uf.id,label:uf.t.name+' abladen ('+aq.length+(aq.length>1?' Stücke)':' Stück)')};
  else t={k:'wk_in',label:WK.carry?WK.carry.name+' ins Schlachthaus bringen':'Schlachthaus betreten'};
  actTarget=t;const b=$('act');if(b.textContent!==t.label)b.textContent=t.label;if(b.style.display!=='grid')b.style.display='grid'}}
{const _da=doAct;doAct=function(){const t=actTarget;if(!t)return _da.apply(this,arguments);
  if(t.k==='wk_in')return wkEnter();if(t.k==='wk_unload')return wkUnloadQuad(t.fz);
  if(t.k==='isle_wkout')return wkLeave();
  const m=/^isle_wkh(\d)$/.exec(t.k);if(m){const i=+m[1];if(!WK.hooks[i]){msg('Haken '+(i+1)+' ist frei – Stücke bringst du durch die Tür herein oder lädst sie vom Fahrzeug ab',3);return}return wkOvOpen(i)}
  if(t.k==='isle_wkkuehl'||t.k==='isle_wktisch'){const i=WK.hooks.findIndex(Boolean);return wkOvOpen(t.k==='isle_wktisch'&&i>=0?i:-1)}
  return _da.apply(this,arguments)}}
// ---------- Zerwirken & Verkauf (Fenster rechts) ----------
(function wkCss(){const c=document.createElement('style');c.textContent=`
#wkOv{display:none;position:fixed;right:max(12px,env(safe-area-inset-right));top:12px;bottom:12px;width:min(440px,44vw);z-index:6;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 14px;font-family:'Barlow Condensed',sans-serif;color:var(--ink,#fff6ea);font-size:16px;line-height:1.25}
#wkOv h2{margin:0;font-size:22px}#wkOv .sub{opacity:.75;font-size:15px}#wkOv .row{display:flex;gap:6px;align-items:center}
#wkOv button{font:500 16px 'Barlow Condensed',sans-serif;color:inherit;background:rgba(255,246,234,.1);border:1px solid rgba(255,236,210,.25);border-radius:10px;padding:6px 10px;min-height:36px}
#wkOv button.big{width:100%;font-size:19px;font-weight:700;background:rgba(200,70,31,.45);border-color:#ff9a6a;margin:6px 0}
#wkOv button:disabled{opacity:.35}#wkOv .x{margin-left:auto}
#wkOv table{width:100%;border-collapse:collapse;margin-top:4px}#wkOv td,#wkOv th{padding:2px 4px;text-align:right;white-space:nowrap}#wkOv td:first-child,#wkOv th:first-child{text-align:left;white-space:normal}
#wkOv th{font-weight:500;opacity:.65;font-size:14px}#wkOv tr.nv td{color:#ff8a6a}#wkOv tr.off td{opacity:.45}#wkOv td button{min-height:30px;padding:3px 8px;font-size:15px}
#wkOv i.c{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:5px;vertical-align:-1px}
#wkOv .bar{height:8px;border-radius:4px;background:rgba(255,255,255,.15);overflow:hidden;margin:4px 0}#wkOv .bar b{display:block;height:100%}
#wkOv .job{display:flex;align-items:center;gap:6px;min-width:90px}#wkOv .job .bar{flex:1;margin:0}#wkOv .job b{background:#e8a92a;transition:width .15s linear}#wkOv .job span{font-size:13px;opacity:.8;min-width:28px;text-align:right}
#wkOv button.big.sell{background:rgba(70,110,40,.6);border-color:#a8d070}
#wkOv h3{margin:12px 0 2px;font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:#ffd9a8;opacity:.85}
body.wkov #act,body.wkov #harvest,body.wkov #fire,body.wkov #joy,body.wkov #joyHint,body.wkov #stance,body.wkov #glass,body.wkov #zoom,body.wkov #wpn,body.wkov #ammo,body.wkov #prone,body.wkov #lampBtn,body.wkov #swBtn,body.wkov #call,body.wkov #stick,body.wkov #gearBtn,body.wkov #breath,body.wkov #wpBtn,body.wkov #mapCard,body.wkov #hud{display:none!important}
#wkCarry{display:none;position:fixed;left:50%;top:calc(46px + env(safe-area-inset-top));transform:translateX(-50%);z-index:4;padding:6px 8px 6px 14px;font:500 16px 'Barlow Condensed',sans-serif;color:#fff6ea;align-items:center;gap:10px;border-radius:14px}
#wkCarry button{font:600 15px 'Barlow Condensed',sans-serif;color:#fff6ea;background:rgba(255,246,234,.12);border:1px solid rgba(255,236,210,.3);border-radius:10px;padding:5px 10px}
body.hvAn #act{bottom:192px!important}
body.drive #wkCarry,body.rev #wkCarry,body.inLodge #wkCarry{display:none!important}`;document.head.appendChild(c);
  const o=document.createElement('div');o.id='wkOv';o.className='panel';document.body.appendChild(o);
  const k=document.createElement('div');k.id='wkCarry';k.className='panel';k.innerHTML='<span id="wkCarryT"></span><button id="wkDropB">Ablegen</button><button id="wkSellB">Verkaufen</button>';document.body.appendChild(k);
  $('wkDropB').addEventListener('click',e=>{e.stopPropagation();wkDrop()});$('wkSellB').addEventListener('click',e=>{e.stopPropagation();wkSellCarry()});
  o.addEventListener('pointerdown',e=>e.stopPropagation());o.addEventListener('click',wkOvClick)})();
function wkHud(){const k=$('wkCarry');if(!k)return;const it=WK.carry;if(!it){k.style.display='none';return}
  $('wkCarryT').textContent=(it.kg<=13?'Du trägst: ':'Du ziehst: ')+it.name+' · '+it.kg+' kg · ungekühlt '+wkDur(wkNow()-it.erlegt);
  const sb=$('wkSellB');if(sb){sb.textContent='Verkaufen +'+Math.round(wkStageVal(it,WK_F.revier))+' $';sb.style.display=it.kk==='fuchs'?'none':''}k.style.display='flex'}
setInterval(()=>{if(WK.carry)wkHud();if(WK.ov)wkOvRender(true)},4000);
function wkOvOpen(i){WK.ov=true;WK.sel=i;document.body.classList.add('wkov');$('wkOv').style.display='block';
  // vor den Haken stellen, Stück links im Bild
  if(i>=0&&WK.models&&WK.models[i]){const bb=WK.models[i].bb,h=bb.max.y-bb.min.y,cy=(bb.max.y+bb.min.y)/2,dist=clamp(h*1.1+.5,2.0,3.9);
    WK.view={x:WK.X+WK_HOOK_X[i]+1.05,z:WK.Z+WK_HOOK_Z+dist};yaw=Math.atan2(1.05,dist)-.06;pitch=Math.atan2(cy-1.68,dist)}else WK.view={x:PL.x,z:PL.z};
  wkOvRender()}
function wkOvClose(quiet){WK.ov=false;WK.view=null;document.body.classList.remove('wkov');const o=$('wkOv');if(o)o.style.display='none'}
// ---------- Arbeitsschritte mit Zeit (wie beim Anschuss): Aus der Decke schlagen 10 s, Zerlegen zusammen 30 s ----------
const WK_T_SKIN=10000,WK_T_CUTS=30000;
WK.jobs=[];WK.job=null;
function wkCutMs(it,k){const rows=wkRows(it),tot=rows.reduce((a,r)=>a+r.kg,0)||1,r=rows.find(x=>x.k===k);return Math.max(800,WK_T_CUTS*(r?r.kg:0)/tot)}
function wkJobOf(it,k){if(WK.job&&WK.job.it===it&&WK.job.k===k)return WK.job;return WK.jobs.find(j=>j.it===it&&j.k===k)||null}
function wkQueue(it,k){if(wkJobOf(it,k))return;if(k==='__skin'){if(it.skinned)return;WK.jobs.push({it,k,dur:WK_T_SKIN})}
  else{if((it.cuts[k]||'dran')!=='dran')return;if(it.kk!=='fuchs'&&!it.skinned&&!wkJobOf(it,'__skin'))wkQueue(it,'__skin');WK.jobs.push({it,k,dur:it.kk==='fuchs'?WK_T_SKIN:wkCutMs(it,k)})}wkJobTick()}
function wkCancel(it){WK.jobs=WK.jobs.filter(j=>j.it!==it);if(WK.job&&WK.job.it===it)WK.job=null}
function wkJobTick(){const now=performance.now();
  if(WK.job&&now-WK.job.t0>=WK.job.dur){const j=WK.job;WK.job=null;
    if(WK.hooks.includes(j.it)){if(j.k==='__skin'){j.it.skinned=true;wkRefreshHook(j.it.haken);saveSoon('zerwirken')}else{wkCut(j.it,j.k);wkAfterCut(j.it,true)}}
    if(WK.ov)wkOvRender()}
  if(!WK.job&&WK.jobs.length){WK.job=WK.jobs.shift();WK.job.t0=now;if(WK.ov)wkOvRender()}
  // Fortschritt nur anzeigen (nicht neu bauen, damit Knöpfe antippbar bleiben)
  if(WK.ov&&WK.job){const p=clamp((now-WK.job.t0)/WK.job.dur,0,1),el=document.getElementById('wkp_'+WK.job.k);if(el)el.style.width=Math.round(p*100)+'%';const t=document.getElementById('wkpt_'+WK.job.k);if(t)t.textContent=Math.ceil((WK.job.dur-(now-WK.job.t0))/1000)+' s'}}
setInterval(wkJobTick,150);
function wkOvRender(soft){const o=$('wkOv');if(!o||!WK.ov)return;if(soft)return;
  const it=WK.sel>=0?WK.hooks[WK.sel]:null,hex=c=>'#'+c.getHexString(),sc=o.scrollTop;let h='';
  const nH=WK.hooks.filter(Boolean).length,bar=(k,lab)=>'<div class="job"><div class="bar"><b id="wkp_'+k+'" style="width:0%"></b></div><span id="wkpt_'+k+'">'+lab+'</span></div>';
  h+='<div class="row"><button data-a="prev"'+(nH?'':' disabled')+'>◀</button><button data-a="next"'+(nH?'':' disabled')+'>▶</button><b style="font-size:18px">'+(it?'Haken '+(WK.sel+1):'Kühlhaus')+'</b><button class="x" data-a="close">✕ Schließen</button></div>';
  if(it){const q=wkFresh(it),un=(it.kuehl!=null?it.kuehl:wkNow())-it.erlegt,bad=q<WK_VERDORBEN,fox=it.kk==='fuchs';
    h+='<h2>'+it.name+' <span class="sub">('+it.age+', '+it.kg+' kg)</span></h2>';
    h+='<div class="sub">Erlegt '+wkClock(it.erlegt)+' · ungekühlt '+wkDur(un)+(it.kuehl!=null?' · im Kühlraum seit '+wkClock(it.kuehl):'')+(it.abzug?' · Wildhändler −'+Math.round(it.abzug*100)+' %':'')+'</div>';
    const col=q>.85?'#7fc46a':q>.6?'#e2a43a':'#e2553a';
    h+='<div class="row"><span>Frische '+Math.round(q*100)+' %</span><div class="bar" style="flex:1"><b style="width:'+Math.round(q*100)+'%;background:'+col+'"></b></div></div>';
    if(bad)h+='<div style="color:#ff8a6a">Zu lange ungekühlt – das Wildbret ist verdorben und geht in den Abfall.</div>';
    const rows=wkRows(it),anyOff=rows.some(r=>(it.cuts[r.k]||'dran')!=='dran'),busy=!!(wkJobOf(it,'__skin')||rows.some(r=>wkJobOf(it,r.k)));
    // Verkaufen in jeder Stufe
    if(!anyOff&&!it.skinned&&!fox){const v=Math.round(wkStageVal(it,WK_F.decke));h+='<button class="big sell" data-a="sellw"'+(busy?' disabled':'')+'>Ganz verkaufen (in der '+(fox?'Balg':'Decke')+') · '+v+' $</button>'}
    else if(it.skinned&&!fox&&rows.some(r=>(it.cuts[r.k]||'dran')==='dran')){const v=Math.round(wkStageVal(it,WK_F.abgezogen));h+='<button class="big sell" data-a="sella"'+(busy?' disabled':'')+'>'+(anyOff?'Rest':'Abgezogen')+' verkaufen · '+v+' $</button>'}
    if(fox){const st=it.cuts.balg||'dran',j=wkJobOf(it,'balg');
      const fv=Math.round(wkCutVal(it,rows[0]));h+=st!=='dran'?'<div>Fuchs ist abgezogen.</div>':j?(WK.job===j?bar('balg','Fuchs abziehen …'):'<div class="sub">Abziehen wartet …</div>'):'<button class="big sell" data-a="cut" data-k="balg">Fuchs abziehen (10 s) · +'+fv+' $</button>';
      h+='<div class="sub">Der Balg bringt nur hier Geld – beim Auswerten und beim Wildhändler gibt es für den Fuchs 0 $.'+(it.abzug?' Gebracht vom Wildhändler: −'+Math.round(it.abzug*100)+' %.':'')+'</div>'}
    else{if(!it.skinned){const j=wkJobOf(it,'__skin');h+=j?(WK.job===j?bar('__skin','Aus der Decke schlagen …'):'<div class="sub">Aus der Decke schlagen wartet …</div>'):'<button class="big" data-a="skin">Aus der Decke schlagen (10 s)</button>';
        h+='<div class="sub">Danach siehst du die Teilstücke am Haken – zerschossene dunkelrot. Teilstücke kannst du schon jetzt einreihen.</div>'}
      h+='<table><tr><th>Teilstück</th><th>kg</th><th>verwertbar</th><th>Wert</th><th></th></tr>';let left=0,leftV=0;
      for(const r of rows){const st=it.cuts[r.k]||'dran',v=wkCutVal(it,r),nv=r.nv||bad,j=wkJobOf(it,r.k);if(st==='dran'&&!j){left++;leftV+=v}
        h+='<tr class="'+(nv?'nv ':'')+(st!=='dran'?'off':'')+'"><td><i class="c" style="background:'+hex(ANA.cutColor(r.k))+'"></i>'+r.n+'</td><td>'+(r.kg*(nv?1:r.usable)).toFixed(1)+'</td><td>'+(nv?'nicht verwertbar':Math.round(r.usable*100)+' %')+'</td><td>'+(nv?'–':Math.round(v)+' $')+'</td><td>'+
          (st==='dran'?(j?(WK.job===j?bar(r.k,'…'):'wartet'):'<button data-a="cut" data-k="'+r.k+'">'+(nv?'→ Abfall':'Abnehmen')+'</button>'):st==='abfall'?'Abfall':'Kühlhaus')+'</td></tr>'}
      h+='</table>';if(left)h+='<button class="big" data-a="all">Alle '+left+' Teilstücke abnehmen ('+Math.round(leftV)+' $ · '+Math.round(rows.filter(r=>(it.cuts[r.k]||'dran')==='dran'&&!wkJobOf(it,r.k)).reduce((a,r)=>a+wkCutMs(it,r.k),0)/1000)+' s)</button>'}}
  else h+='<div class="sub">'+(nH?nH+' Stück'+(nH>1?'e':'')+' am Haken – mit ◀ ▶ wählen':'Keine Stücke am Haken.')+'</div>';
  // Kühlhaus
  const L=WK.lager;let sum=0;for(const x of L)sum+=x.wert;
  h+='<h3>Kühlhaus · '+L.length+' Teile · '+Math.round(sum)+' $</h3>';
  if(L.length){h+='<table><tr><th>Teil</th><th>kg</th><th>Wert</th><th></th></tr>';
    for(const x of L.slice().reverse())h+='<tr><td><i class="c" style="background:'+(x.k==='balg'?'#c9a27a':hex(ANA.cutColor(x.k)))+'"></i>'+x.n+' <span class="sub">· '+x.von+'</span></td><td>'+x.kg.toFixed(1)+'</td><td>'+Math.round(x.wert)+' $</td><td><button data-a="sell" data-id="'+x.id+'">Verkaufen</button></td></tr>';
    h+='</table><button class="big sell" data-a="sellall">Alles verkaufen ('+Math.round(sum)+' $)</button>'}
  else h+='<div class="sub">Leer. Abgenommene Teilstücke liegen hier gekühlt, bis du sie verkaufst.</div>';
  if(WK.abfallKg>0)h+='<div class="sub" style="margin-top:8px">Abfall bisher: '+WK.abfallKg.toFixed(1)+' kg (wird entsorgt)</div>';
  h+='<div class="sub" style="margin-top:8px">Preise: zerwirkt 100 % · abgezogen 65 % · in der Decke 50 % · gleich im Revier 50 %</div>';
  o.innerHTML=h;o.scrollTop=sc;wkJobTick()}
function wkOvClick(e){const b=e.target.closest('button');if(!b||b.disabled)return;e.stopPropagation();const a=b.dataset.a;
  if(a==='close'){wkOvClose();return}
  if(a==='prev'||a==='next'){const L=WK.hooks.map((x,i)=>x?i:-1).filter(i=>i>=0);if(!L.length)return;let j=L.indexOf(WK.sel);j=j<0?0:(j+(a==='next'?1:-1)+L.length)%L.length;wkOvOpen(L[j]);return}
  const it=WK.hooks[WK.sel];
  if(a==='skin'&&it){wkQueue(it,'__skin');wkOvRender();return}
  if(a==='cut'&&it){wkQueue(it,b.dataset.k);wkOvRender();return}
  if(a==='all'&&it){for(const r of wkRows(it))wkQueue(it,r.k);wkOvRender();return}
  if((a==='sellw'||a==='sella')&&it){const v=Math.round(wkStageVal(it,a==='sellw'?WK_F.decke:WK_F.abgezogen));wkCancel(it);for(const r of wkRows(it))if((it.cuts[r.k]||'dran')==='dran')it.cuts[r.k]='verkauft';
    earn(v);msg(it.name+(a==='sellw'?' ganz':' abgezogen')+' verkauft · +'+fmtD(v),2.6);wkAfterCut(it);return}
  if(a==='sell'){const i=WK.lager.findIndex(x=>x.id===b.dataset.id);if(i<0)return;const x=WK.lager.splice(i,1)[0];wkSell([x]);return}
  if(a==='sellall'){const L=WK.lager.splice(0);wkSell(L);return}}
function wkCut(it,k){const r=wkRows(it).find(x=>x.k===k);if(!r)return;const v=wkCutVal(it,r);
  if(it.kk==='fuchs'&&k==='balg'){it.cuts[k]=v>0?'verkauft':'abfall';if(v>0){earn(Math.round(v));msg('Fuchs abgezogen – Balg verkauft · +'+fmtD(Math.round(v)),3);saveSoon('verkauf')}else msg('Der Balg ist zu stark beschädigt – kein Erlös',3);return}
  if(v<=0){it.cuts[k]='abfall';WK.abfallKg+=r.kg}else{it.cuts[k]='ab';WK.lager.push({id:'l'+Date.now().toString(36)+(WK.next++),k,n:r.n,von:it.name,kg:r.kg*r.usable,wert:v});WK.abfallKg+=r.kg*(1-r.usable)}}
function wkAfterCut(it,quiet){const rows=wkRows(it),done=rows.every(r=>(it.cuts[r.k]||'dran')!=='dran');
  if(done){const i=WK.hooks.indexOf(it);if(i<0)return;WK.hooks[i]=null;wkCancel(it);const j=WK.items.indexOf(it);if(j>=0)WK.items.splice(j,1);wkHooksBuild();msg(it.name+' ist fertig – Haken '+(i+1)+' ist frei',2.6);
    if(WK.ov&&WK.sel===i){WK.sel=WK.hooks.findIndex(Boolean);if(WK.sel>=0)wkOvOpen(WK.sel);else{WK.view={x:PL.x,z:PL.z};wkOvRender()}}else if(WK.ov)wkOvRender()}
  else{wkRefreshHook(it.haken);if(WK.ov&&!quiet)wkOvRender()}saveSoon('zerwirken')}
function wkSell(L){if(!L.length)return;const s=Math.round(L.reduce((a,x)=>a+x.wert,0));earn(s);msg((L.length>1?L.length+' Teile':L[0].n)+' verkauft · +'+fmtD(s),2.6);wkOvRender();saveSoon('verkauf')}
// ---------- Schlafen: was verdirbt? (Warnung im Schlaf-Fenster und Aufräumen beim Aufwachen, siehe island.js) ----------
// Verdirbt: alles Erlegte, das nicht gekühlt und nicht abgegeben ist – getragen, auf dem Fahrzeug, im Revier abgelegt oder noch gar nicht aufgenommen.
// Bleibt: Stücke an den Haken (gekühlt), Teilstücke im Kühlhaus (WK.lager), präparierte Trophäen (SH.trophaeen). tun=true räumt auf, sonst nur die Liste.
WK.verdirbt=function(tun){
  const L=[],teil=(n,kg,wo)=>L.push({name:n,kg:Math.round(kg||0),wo});
  if(WK.carry)teil(WK.carry.name,WK.carry.kg,'du trägst es');
  for(const it of WK.ql){const t=typeof FZT!=='undefined'&&FZT[it.fz||'quad'];teil(it.name,it.kg,t?t.auf:'auf dem Fahrzeug')}
  const liegt=[];
  for(const a of animals){if(a.removed)continue;
    if(a.wkDropped&&a.wkItem){teil(a.wkItem.name,a.wkItem.kg,'liegt im Revier');liegt.push(a)}
    else if(a.state==='down'&&!a.harvested){teil(a.k&&a.k.name||'Stück',a.kg,'liegt im Revier');liegt.push(a)}}
  if(!tun)return L;
  const weg=it=>{const j=WK.items.indexOf(it);if(j>=0)WK.items.splice(j,1)};
  if(WK.carry){weg(WK.carry);WK.carry=null}
  for(const it of WK.ql)weg(it);WK.ql.length=0;
  for(const a of liegt){if(a.wkItem)weg(a.wkItem);a.removed=true;a.harvested=true;scene.remove(a.g);const i=animals.indexOf(a);if(i>=0)animals.splice(i,1)}
  try{if(typeof harvestA!=='undefined'){harvestA=null;const b=$('harvest');if(b)b.style.display='none'}}catch(e){}
  try{wkHud();wkQuadLook()}catch(e){console.warn('Verderben:',e)}
  saveSoon('verdorben');return L};
// ---------- Spielstand ----------
function wkCollect(){const pick=it=>({id:it.id,kk:it.kk,name:it.name,age:it.age,kg:it.kg,s:it.s,musLoss:it.musLoss,balgLoss:it.balgLoss,erlegt:it.erlegt,kuehl:it.kuehl,abzug:it.abzug,skinned:it.skinned,cuts:it.cuts,ort:it.ort,haken:it.haken,qpos:it.qpos||null,fz:it.ort==='quad'?(it.fz||'quad'):undefined,aufg:!!it.aufg,x:+(+it.x||0).toFixed(2),z:+(+it.z||0).toFixed(2),ry:+(+it.ry||0).toFixed(3)});
  const items=[];for(const it of WK.hooks)if(it)items.push(pick(it));for(const it of WK.ql)items.push(pick(it));if(WK.carry)items.push(pick(WK.carry));
  for(const a of animals)if(a.wkDropped&&a.wkItem){const it=a.wkItem,o=a.haltung&&a.haltung.ort||a.g.position;it.x=o.x;it.z=o.z;items.push(pick(it))}
  return {v:1,items,lager:WK.lager.map(x=>({k:x.k,n:x.n,von:x.von,kg:+x.kg.toFixed(3),wert:+x.wert.toFixed(2)})),abfallKg:+WK.abfallKg.toFixed(2)}}
{const _c=saveCollect;saveCollect=function(){const s=_c.apply(this,arguments);try{s.wildkammer=WK.restored||!WK.save?wkCollect():WK.save}catch(e){}return s}}
{const _a=saveApply;saveApply=function(s){const r=_a.apply(this,arguments);try{WK.save=(SAVE.base&&SAVE.base.wildkammer)||null;WK.restored=false;wkTryRestore()}catch(e){console.warn('Wildkammer laden',e)}return r}}
function wkTryRestore(){if(WK.restored)return;
  if(typeof started==='undefined'||!started||!isIsle()||typeof GLBA==='undefined'||!GLBA.ready||typeof ANA==='undefined'||!ISLE.lodge){setTimeout(wkTryRestore,1500);return}
  const d=WK.save;WK.restored=true;
  for(const a of animals)if(a.wkDropped){scene.remove(a.g);a.removed=true}for(let i=animals.length-1;i>=0;i--)if(animals[i].wkDropped)animals.splice(i,1);
  WK.hooks=[null,null,null,null];WK.items=[];WK.ql=[];WK.carry=null;WK.lager=[];WK.abfallKg=0;
  if(d&&Array.isArray(d.items))for(const x of d.items){if(!x||!GLB_VAR[x.kk]||!ANA.GROUP_OF[x.kk])continue;const it=Object.assign({cuts:{},musLoss:{}},x);WK.items.push(it);
    if(it.ort==='haken'&&it.haken>=0&&it.haken<4&&!WK.hooks[it.haken])WK.hooks[it.haken]=it;
    else if(it.ort==='quad'&&it.fz&&it.fz!=='quad'&&typeof FZT!=='undefined'&&FZT[it.fz]){it.qpos='h';WK.ql.push(it)}
    else if(it.ort==='quad'&&(it.qpos||wkQuadFit(it.kk))){it.fz='quad';it.qpos=it.qpos||wkQuadFit(it.kk);WK.ql.push(it)}
    else if(it.ort==='trag'&&!WK.carry)WK.carry=it;
    else{it.ort='feld';wkSpawnField(it)}}
  if(d&&Array.isArray(d.lager))WK.lager=d.lager.map(x=>Object.assign({id:'l'+(WK.next++)},x));WK.abfallKg=d&&+d.abfallKg||0;
  wkQuadLook();wkHud();if(WK.int)wkHooksBuild()}
setTimeout(function wkStart(){if(typeof started!=='undefined'&&started&&typeof isIsle==='function'&&isIsle()&&ISLE.lodge){wkBuildExt();if(!WK.save)WK.restored=true;wkTryRestore();if(typeof FZ!=='undefined'&&FZ.list.some(f=>f.ready))wkQuadLook()}else setTimeout(wkStart,1500)},1500);
// Quad wird später geladen → Ladung nachziehen
{const _s=vehSync;vehSync=function(){const r=_s.apply(this,arguments);try{if(WK.ql.length&&FZ.list.some(f=>f.ready&&WK.ql.some(it=>(it.fz||'quad')===f.id)&&(f.id==='quad'?(!WK.qlG||WK.qlG.parent!==f.g):!(f.lg&&f.lg.wild&&f.lg.wild.children.length))))wkQuadLook()}catch(e){}return r}}
// Neuer Bau der Welt (Reisen): Anbau wieder in die Szene
{const _b=buildWorld;buildWorld=function(){const r=_b.apply(this,arguments);try{if(WK.ext&&WK.ext.parent!==isleG)isleG.add(WK.ext);if(WK.int&&WK.int.parent!==isleG)isleG.add(WK.int)}catch(e){}return r}}

// Zielfernrohr/Fernglas offen: Körperklasse „optic“ (Bergen-/Antipp-Knopf ausblenden, damit nichts den Zieltext verdeckt)
(function wkOptic(){try{document.body.classList.toggle('optic',typeof optP!=='undefined'&&optP>.5)}catch(e){}requestAnimationFrame(wkOptic)})();
