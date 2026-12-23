'use strict';
// ===================== Revier (Test): Gebäude im Spiel – NUR im Testordner bei test/?revier=1 =====================
// Laden, Laufen, Licht, Fenster und die Jagdhütte selbst stehen in ../haus_basis.js (gemeinsam mit der Insel). Hier: Holzschuppen, überdachte Futter-Palette, Parkplätze, Texte und Dächer auf der Karte.
// Metzger, Werkstoffhof und eigenes Schlachthaus: revier_handel.js. Kein eigener globaler Name: REVIER.HAUS.
REVIER.HAUS=(()=>{
const R0=REVIER,B=R0.WELTB,L=ISLE.lodge,H=HAUSBASIS({bereit:()=>B.fertig}),{neu,FL,KLEIN,huette}=H;
// ===================== Schuppen, Futterplatz, Parkplatz =====================
const schuppen=neu({id:'schuppen',typ:'schuppen',name:'Schuppen',x:L.x+4.6,z:L.z-4.2});H.schuppen=schuppen;
const K=KIRRUNG,ALT={plaetze:K.plaetze.map(p=>p.slice()),lager:Object.assign({},K.lager)},LG=[9.0,-4.1];
// Futter gibt es nur noch im Werkstoffhof (dort liegt auch die Palette mit der Ware, siehe revier_kasse.js). An der Hütte bleibt das Dach mit einer Palette: hier liegt das Futter aus früheren Ständen.
const HUETTE_PL=ALT.plaetze.map(([x,z])=>[x-ALT.lager.x+LG[0],z-ALT.lager.z+LG[1]]);K.palette=[1e5,0];K.orderTabs=null;K.orderExtra=null;K.orderKlick=null;
KLEIN.push([L.x+LG[0],L.z+LG[1],1.75,1.45]);
Object.assign(FZ_PARK,{quad:[18.4,-4.9],carry:[21.6,-4.4],truck:[25.2,-3.8]});
for(const p of Object.values(FZ_PARK))for(let n=0;n<4&&R0.ALTBAU.some(o=>Math.hypot(o[0]-L.x-p[0],o[1]-L.z-p[1])<5);n++)p[0]+=10.5;   // alter Hochsitz auf dem Parkplatz: daneben parken
// kleines Schleppdach über der Futter-Palette (einfache Formen, passt zum Holzschuppen)
function futterDach(){const b=R0.M.kasten(),y0=heightAt(L.x+LG[0],L.z+LG[1]),h=2.35,n=2.0,w=1.75,d=1.45;for(const [x,z,q] of [[-w,-d,n],[w,-d,n],[-w,d,h],[w,d,h]])b.box('holz',.12,q,.12,x,q/2-.05,z,0x7a5a3c);
  b.box('holz',2*w+.3,.12,.12,0,h,d,0x6d4f34);b.box('holz',2*w+.3,.12,.12,0,n,-d,0x6d4f34);const a=Math.atan2(h-n,2*d);b.box('schindel',2*w+.7,.06,2*d+.9,0,(h+n)/2+.12,0,0x6a5a4a,0,-a);
  for(let i=0;i<9;i++)b.box('holz',2*w,.17,.03,0,.18+i*.2,-d-.03,i%2?0x76573a:0x806042);const G=b.gruppe(true);G.position.set(L.x+LG[0],y0,L.z+LG[1]);G.add(K.paletteMesh(ALT.lager.w,ALT.lager.d));G.name='rv_futterdach';return G}
// Futter, das auf der alten Palette (oder auf den Plätzen davor) lag, zieht auf die neue um; was sonst im neuen Bau läge, kommt davor
function wareUmziehen(){let n=0;for(const w of K.ware){const lx=w.x-L.x,lz=w.z-L.z;const i=ALT.plaetze.findIndex(([a,b])=>Math.hypot(a-lx,b-lz)<.45);if(i>=0){w.x=L.x+HUETTE_PL[i][0];w.z=L.z+HUETTE_PL[i][1];w.h=ALT.lager.h;w.ry=Math.PI/2;n++}
    else if((H.grundAn(w.x,w.z,.2)||{typ:'handel'}).typ!=='handel'&&!HUETTE_PL.some(([a,b])=>Math.hypot(a-lx,b-lz)<.45)){w.x=L.x+9+n%4*.7;w.z=L.z-1.6+Math.floor(n/4)*.7;w.h=0;n++}}if(n)K.dirty=true}
{const _a=saveApply;saveApply=function(){const r=_a.apply(this,arguments);try{wareUmziehen()}catch(e){console.error('Futter umziehen',e)}return r}}
wareUmziehen();
// Alte Holz-Palette: bleibt, bis das Holz abgeholt ist
const PALX=BAU.PAL.x;
// Das alte Schlachthaus gibt es im Revier nicht: kein Haus, keine Sperrflächen, keine Tür. WK.ext/int bleiben als leere Gruppen (andere Dateien fragen danach).
WK_FOOT.rects=[];WK_FOOT.doorX=1e6;
WK.ext=new THREE.Group();WK.ext.name='rv_ohneSchlachthaus';WK.int=new THREE.Group();WK.hookG=new THREE.Group();WK.int.add(WK.hookG);isleG.add(WK.ext);isleG.add(WK.int);
let langT=0;function langsam(){if(BAU.S.pal)BAU.S.pal.visible=BAU.holz>0;BAU.PAL.x=BAU.holz>0?PALX:1e5;
  if(!H.dach&&B.fertig){H.dach=futterDach();isleG.add(H.dach)}
  H.trophaeenTakt()}
{const _ua=updateAnimals;updateAnimals=function(dt){const r=_ua.apply(this,arguments);if((langT-=dt)<0&&started&&isIsle()){langT=.5;langsam()}return r}}
// Texte: was früher „hinter der Hütte“ oder „am Schuppen“ lag
const TEXTE=[[/Hof und Wege an der Lodge/g,'Hof und Wege an der Jagdhütte'],[/gleich im Revier 50 %/g,'Metzger 75 % · Wildhändler 50 %'],[/hat Holz geladen( \(0\))?/g,m=>H.material&&H.material()?'hat Baumaterial geladen':m],
  [/liegt auf der Palette hinter der Hütte/g,'steht auf dem Hof bereit'],[/Die Palette hinter der Hütte ist voll/g,'Der Futter-Platz auf dem Hof ist voll'],[/Ware liegt hinter der Hütte beim Anbau/g,'Ware steht auf dem Hof'],[/Futter bestellst du an der Palette hinter dem Schlachthaus/g,'Futter kaufst du im Werkstoffhof Haasenbrück'],[/Futter-Bestellung am Schuppen/g,'Werkstoffhof Haasenbrück'],[/Salzleckstein bestellen und aufsetzen/g,'Salzleckstein kaufen und aufsetzen'],
  [/Bring es zum Schlachthaus östlich der (Lodge|Jagdhütte)\./g,'Verkauf es dem Wildhändler, bring es zum Metzger nach Haasenbrück oder in dein eigenes Schlachthaus.'],[/ – erst am Schlachthaus abladen/g,' – erst abladen (Metzger oder eigenes Schlachthaus)'],[/erst an der Wildkammer abladen/g,'erst beim Metzger oder am eigenen Schlachthaus abladen'],
  [/Erst einen Bauplan am Schuppen kaufen/g,'Erst einen Bauplan im Werkstoffhof Haasenbrück kaufen'],[/Holz und weitere Pläne gibt es am Schuppen \(„Bestellen“\)\. Holz auf der Palette: \d+\./g,'Holz, Baumaterial und weitere Pläne gibt es im Werkstoffhof Haasenbrück.'],[/von der Palette vor dem Schuppen/g,'vom Werkstoffhof in Haasenbrück'],[/Wildbret-Erlös erst beim Verkauf \(Revier, Schlachthaus oder zerwirkt\)/g,'Geld gibt es beim Verkauf (Wildhändler, Metzger oder eigenes Schlachthaus)'],
  [/nicht gekühlt im Schlachthaus hängt/g,'nicht gekühlt in deinem Schlachthaus hängt'],[/im Schlachthaus abziehen bringt Geld/g,'der Metzger zahlt für den Balg'],[/Geld nur abgezogen im Schlachthaus/g,'Geld beim Metzger oder im eigenen Schlachthaus']];
const text=t=>{for(const [a,b] of TEXTE)t=t.replace(a,b);return t};H.text=text;
{const _m=msg;msg=function(t,d){return _m(isIsle()&&typeof t==='string'?text(t):t,d)}}
{const nur=n=>{if(n.nodeType===3){const t=text(n.data);if(t!==n.data)n.data=t}else if(n.nodeType===1&&!/^(SCRIPT|STYLE)$/.test(n.tagName))for(const k of n.childNodes)nur(k)};
  const mo=new MutationObserver(L=>{for(const m of L){const o=m.target.nodeType===1?m.target:m.target.parentElement;if(!o||!o.closest('#krgOv,#bauOv,#bauBar,#sleepOv,#wkHinw,#wkWahl,#wkOv,#revOv,#review,#revWrap,#revSub'))continue;for(const n of m.addedNodes)nur(n);if(m.type==='characterData')nur(m.target)}});mo.observe(document.body,{childList:true,characterData:true,subtree:true})}
// ---------- Karte: Dächer ----------
const DACH={huette:[112,82,58,6.4],schuppen:[120,92,66,2.7],schlachthaus:[176,82,58,5.2],handel:[128,132,136,5],eigenes:[176,82,58,3.9],lodge:[104,78,54,9]},DFL={huette:[-4.9,4.9,-4,6.2],handel:[-12.2,7,-8.6,-1.2],lodge:[-15.6,15.2,-6.2,8.8]};
H.daecher=()=>H.liste.filter(e=>!e.fort||e.fort()[2]>=1).map(e=>{const f=DFL[e.typ]||FL[e.typ],p=e.welt((f[0]+f[1])/2,(f[2]+f[3])/2),D=DACH[e.typ];return {x:p.x,z:p.z,w:f[1]-f[0]-.7,d:f[3]-f[2]-.8,h:D[3],far:D.slice(0,3),rot:-e.ry}});
H.wareUmziehen=wareUmziehen;
return H})();
