// e) „Automatisch“ mit künstlich langsamen Bildern, ohne Browser: node auto_test.js
const vm=require('vm'),fs=require('fs'),path=require('path');
function neu(){const L={};const ctx={window:{devicePixelRatio:2},localStorage:{getItem:k=>L[k]||null,setItem:(k,v)=>{L[k]=String(v)}},document:{getElementById:()=>null,hidden:false},cfg:{},
  renderer:{pr:1.5,getPixelRatio(){return this.pr},setPixelRatio(v){this.pr=v},shadowMap:{},render(){},clear(){},clearDepth(){}},sun:{shadow:{mapSize:{width:1024,set(a){this.width=a}},map:null}},scene:{},
  started:true,paused:false,ended:false,yaw:0,aiming:()=>false,loop:()=>{},requestAnimationFrame:()=>{},performance:{now:()=>0},console};
  vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../../../js/grafikauto.js'),'utf8')+';this.G=GAUTO',ctx);return {G:ctx.G,ctx,L}}
// geraet(stufe, sekunde) → {ms Rechenzeit+Grafik je Bild}; hz = Takt des Geräts
function lauf(name,sek,hz,last,o){o=o||{};const {G,ctx}=neu();let t=1000,wechsel=[],s0=G.stufe,k0=G.kappe,prot=[];G.anwenden();
  const takt=1000/hz;while(t<sek*1000){const L=last(G.stufe,t/1000),soll=G.kappe?Math.max(33.34,takt):takt,dt=Math.max(soll,Math.ceil(L.ms/takt-.02)*takt);t+=dt;G.messe(dt,L.cpu,t);G.umschalten(t,true);
    if(G.stufe!==s0||G.kappe!==k0){wechsel.push([Math.round(t/1000),G.stufe,G.kappe?30:'frei']);s0=G.stufe;k0=G.kappe}}
  console.log('\n'+name+': '+wechsel.length+' Wechsel, am Ende Stufe '+G.stufe+(G.kappe?' (30)':'')+'\n  '+wechsel.slice(0,24).map(w=>w[0]+'s→'+w[1]+'/'+w[2]).join('  ')+(wechsel.length>24?' …':''));return {G,wechsel}}
const kosten=[7,8,9,10,12,15,19,28];   // ms Grafik je Stufe auf einem starken Gerät
let fehler=0;const pruef=(ok,was)=>{console.log((ok?'ok    ':'FEHLT ')+was);if(!ok)fehler++};
{const r=lauf('Starkes Gerät 60 Hz',600,60,s=>({ms:kosten[s]*.6,cpu:3}));pruef(r.G.stufe===7&&!r.G.kappe,'steigt bis Stufe 7, 60 Bilder');pruef(r.wechsel.length===4,'ohne Hin und Her (4 Schritte hinauf)');pruef(r.wechsel[0][0]>=30,'erster Schritt hinauf erst nach 30 s')}
{const r=lauf('Mittleres Gerät (Stufe 6 zu teuer)',1200,60,s=>({ms:kosten[s],cpu:6}));pruef(r.G.stufe>=4&&r.G.stufe<=5,'bleibt unter der zu teuren Stufe');pruef(r.wechsel.length<=12,'pendelt nicht (Sperre nach Fehlversuch wird länger)')}
{let ab=null;const r=lauf('Plötzlich langsam (ab 200 s doppelt so teuer, ab 500 s wieder normal)',1500,60,(s,t)=>({ms:kosten[s]*(t>200&&t<500?2.6:.6),cpu:6}));const ru=r.wechsel.find(w=>w[0]>=200);pruef(ru&&ru[0]<=203,'schaltet nach etwa 1 s herunter ('+(ru?ru[0]-200:'–')+' s)');pruef(r.G.stufe>=6,'kommt danach wieder hoch')}
{const r=lauf('Stromsparmodus (30 Hz, genug Leistung)',600,30,s=>({ms:kosten[s]*1.4,cpu:9}));pruef(r.G.kappe&&r.G.stufe>=4,'bleibt bei ruhigen 30 ohne Absturz der Stufe')}
{const r=lauf('Stromsparmodus, schwach (30 Hz, Rechenzeit 3×)',900,30,s=>({ms:kosten[s]*3.2,cpu:8+s*2.5}));pruef(r.G.kappe&&r.G.stufe<=4&&r.wechsel.length<=14,'sucht sich eine Stufe mit Reserve und bleibt dort')}
{const r=lauf('Altes Handy (60 Hz, alles 4×)',900,60,s=>({ms:kosten[s]*4,cpu:14}));pruef(r.G.kappe&&r.G.stufe<=2,'fest auf 30, unten')}
// Zielen: in der Zeit wird nichts entschieden; danach höchstens ein Schritt je Messung. Vorgemerktes Hinauf wird bei Ruckeln gestrichen.
{const {G,ctx}=neu();G.anwenden();G.stufe=7;let z=true;ctx.aiming=()=>z;let t=1000;for(;t<7000;t+=22){G.messe(22,6,t);G.umschalten(t,true)}pruef(G.stufe===7,'beim Zielen wird nicht umgeschaltet');z=false;for(const e=t+1100;t<e;t+=22){G.messe(22,6,t);G.umschalten(t,true)}pruef(G.stufe===6,'nach dem Absetzen ein Schritt (Stufe '+G.stufe+')')}
{const {G}=neu();G.anwenden();G.stufe=5;let t=1000;for(;t<33000;t+=16.7){G.messe(16.7,3,t)}for(const e=t+2500;t<e;t+=22)G.messe(22,6,t);G.umschalten(t+9000,false);pruef(G.stufe<5,'vorgemerktes Hinauf verfällt bei Ruckeln (Stufe '+G.stufe+')')}
// Ein einzelner Hänger beim Laden schaltet nichts um; dauernd sehr langsame Bilder schon.
for(const h of[300,800]){const {G}=neu();G.anwenden();G.stufe=7;let t=1000;for(let i=0;i<300;i++){const d=i===150?h:16.7;t+=d;G.messe(d,3,t);G.umschalten(t,true)}pruef(G.stufe===7&&!G.kappe,'ein Hänger von '+h+' ms ändert nichts (Stufe '+G.stufe+')')}
{const {G}=neu();G.anwenden();G.stufe=7;let t=1000;for(let i=0;i<30;i++){t+=500;G.messe(500,300,t);G.umschalten(t,true)}pruef(G.stufe<5,'dauernd 500 ms: schaltet herunter (Stufe '+G.stufe+')')}
// Die 30er-Begrenzung selbst (mit leicht schwankender Bildschirm-Uhr ±1 ms): welche Bilder laufen wirklich?
for(const [hz,soll] of [[30,1],[60,2],[120,4]]){const {G,ctx}=neu();let lief=0,abst=[],vor=0;ctx.document.timeline={currentTime:0};ctx.started=false;
  vm.runInContext('__n=0',ctx);G.kappe=true;const N=600;let t=1000;for(let i=0;i<N;i++){t+=1000/hz;ctx.document.timeline.currentTime=t+(Math.sin(i*7.3))*1;const a=G.nr;ctx.loop();if(G.nr!==a){lief++;if(vor)abst.push(ctx.document.timeline.currentTime-vor);vor=ctx.document.timeline.currentTime}}
  pruef(Math.abs(lief-N/soll)<=2&&Math.max(...abst)<37,hz+' Hz: jedes '+soll+'. Bild läuft, längster Abstand '+Math.max(...abst).toFixed(1)+' ms')}
process.exit(fehler?1:0);
