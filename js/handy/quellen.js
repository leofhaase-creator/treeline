'use strict';
// ===================== Handy: EINZIGE Datenquelle – alles echte Spielwerte =====================
// Es gibt keine Tage, nur Monate (und die Uhrzeit). Ein Zeitpunkt ist {mon: JL.abs, min: Uhrzeit in Minuten}.
HANDY.quellen=(()=>{
const G=Math.PI/180;
const revier=()=>typeof TL_REVIER!=='undefined'&&!!TL_REVIER&&typeof REVIER!=='undefined';
const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const monatVon=abs=>(((abs%12)+12)%12)+1;
const uhr=m=>{m=Math.floor(((m%1440)+1440)%1440);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const zeit={get mon(){return JL.abs()},get monat(){return JL.monat},get jahr(){return JL.jahr},get min(){return Math.floor(TD.min)}};
const monatText=(abs,kurz)=>MON[monatVon(abs)-1]+(kurz?'':' · Jahr '+(Math.floor(abs/12)));
// Zeitpunkt einer Meldung: im laufenden Monat nur die Uhrzeit, sonst der Monat
const wann=t=>t.mon===JL.abs()?uhr(t.min):MON[monatVon(t.mon)-1];
const jetzt=()=>({mon:JL.abs(),min:zeit.min});
const sonne=m=>({auf:JL.SONNE[m][0],unter:JL.SONNE[m][1]});
// ---------- Hochsitze ----------
function sitze(){const L=typeof SITZNAME!=='undefined'?SITZNAME.liste():ISLE.kanz.map(k=>({name:k.name,x:k.x,z:k.z,k}));
  return L.map(e=>{const yaw=e.k?e.k.yaw:e.o&&(e.o.yaw!=null)?e.o.yaw:0;return {name:e.name,x:e.x,z:e.z,fremd:!!e.fremd,fx:-Math.sin(yaw),fz:-Math.cos(yaw)}})}
// ---------- Wind: Richtung = wohin er weht (wie im Spiel) ----------
const NAMEN=['Nord','Nordost','Ost','Südost','Süd','Südwest','West','Nordwest'];
const windAus=d=>{const g=((180-d/G)%360+360)%360;return NAMEN[Math.round(g/45)%8]};
function wind(wahl){if(wahl==='jetzt')return {d:windDir,v:windSpd};const p=WETTER.plan(wahl==='naechster'?1:0);return {d:p.h,v:p.v}}
const sitzGut=(s,d)=>!WIND.schlechtFuer(s,d);
// ---------- Wetter (aus js/wetter.js) ----------
function wetter(i){const p=WETTER.plan(i),abs=JL.abs()+(i?1:0),m=monatVon(abs),so=sonne(m);
  return {abs,monat:m,tag:p.t,nacht:p.n,nebel:p.nebel<.3?'kaum':p.nebel<.55?'manchmal früh':'oft morgens',schnee:p.schnee?'ja':'keiner',auf:so.auf,unter:so.unter}}
const temperatur=()=>WETTER.temp();
// ---------- Fotos und Kamerabilder gehören zu Konto und Modus ----------
const besitzer=()=>((typeof SAVE!=='undefined'&&SAVE.code)||'lokal')+'|'+(revier()?'revier':(typeof TLMODUS!=='undefined'&&TLMODUS.modus)||'frei');
// ---------- Die Welt ----------
let figur=null;
const welt={
  wild(){const out=[],cp=cam.position;
    for(const a of animals){if(a.removed||a.state==='down'||!a.g.visible)continue;const g=a.g,s=a.s||1,t=a.t;if(g.position.distanceTo(cp)>350)continue;
      const h=(t.leg+t.h)*s,l=t.len*.55*s,fx=Math.sin(g.rotation.y),fz=Math.cos(g.rotation.y),P=(vor,hoch)=>new THREE.Vector3(g.position.x+fx*vor,g.position.y+hoch,g.position.z+fz*vor);
      const kern=P(0,h*.78),kopf=P(l*1.35,h*1.15);
      out.push({a,art:artVon(a.kk),name:(KINDS[a.kk]&&KINDS[a.kk].name)||'Wild',kern,kopf,punkte:[kern,kopf,P(l,h*.8),P(-l,h*.8),P(l*.7,h*.15),P(-l*.7,h*.15),P(0,h*1.05)],r:l})}
    return out},
  // freie Sicht wie beim Wild selbst (Gelände, Stämme, Büsche, Walddichte), je Stück nur einmal gerechnet
  sicht(von,p,t){if(t.frei==null)t.frei=typeof wildLOS==='function'?wildLOS(t.a,{x:von.x,y:von.y,z:von.z,seat:false}):true;return t.frei},
  empfang(){const f=typeof forestD==='function'?forestD(PL.x,PL.z):0;if(typeof REVIER!=='undefined'&&REVIER.imMoor&&REVIER.imMoor(PL.x,PL.z))return 1;return f>.75?2:f>.45?3:4},
  ort:()=>({x:PL.x,z:PL.z,aufSitz:!PL.onFoot}),
  // Sucher ziehen dreht den Blick genau wie sonst im Spiel (js/ui.js)
  umsehen(dx,dy){const k=.0042*(cam.fov/60)*SENS[cfg.sens].v;yaw-=dx*k;pitch-=dy*k;
    if(MP.mode==='pirsch'||PL.onFoot||MP.mode==='stand')pitch=clamp(pitch,-1.2,1.2);else if(hsActive())pitch=clamp(pitch,-.9,.5);else{yaw=clamp(yaw,-1.5,1.5);pitch=clamp(pitch,-.55,.3)}},
  licht(){const d=typeof dayT==='number'?dayT:0;return {hell:clamp((1-d)/1.2,.05,1),farbe:d>.6?0x9fb6e8:d>-.3?0xffdcb0:0xffffff}},
  // Selbstbild: die Figur mit deiner Kleidung (js/kleidung.js); fehlt sie, gibt es kein Selbstbild
  ich:()=>figur,
  async ichLaden(){if(figur||typeof KLEIDUNG==='undefined')return figur;figur=await KLEIDUNG.selbstFigur();if(figur){figur.visible=false;scene.add(figur)}return figur},
  belichten:()=>()=>{}};
const artVon=kk=>({damtier:'alttier',damschmaltier:'alttier',damkalb:'kalb'})[kk]||kk;
return {G,MON,monatVon,zeit,uhr,monatText,wann,jetzt,sonne,sitze,windAus,wind,sitzGut,wetter,temperatur,besitzer,welt,revier,jagdzeiten:()=>JZ,
  laden:()=>HANDY.daten||null,speichern:()=>HANDY.sichern&&HANDY.sichern()};
})();
