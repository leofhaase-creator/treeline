'use strict';
// ===================== Gang-Evolution Rothirsch: das „Erbgut“ einer Gang-Variante (nur Testordner) =====================
// Ein Erbgut-Objekt beschreibt den Gang des reifen Rothirsches komplett: Ziehen (Schritt), Trab, Flucht (Galopp).
// Es baut auf dem Gang-Code des Spiels auf (test/js/gangarten.js = Tabelle GANG, test/js/gehen.js = Gehen aus dem Reh-Video):
//   - Der Teil „Spiel“ (tempo, schritt, fuss, video, ik, uebergang) wird beim Rechnen jedes Hirsches in GANG/GEHV geschrieben
//     → später als Tabelle GANG für den Rothirsch übernehmbar (GANG_GEN.zuGANG).
//   - Der Teil „Zusatz“ (koerper, kopf) ist eine neue Zusatzbewegung (Rumpf, Hüfte, Rückenwelle, Kopf, Geweih), die die
//     Prüfseite auf das Skelett legt, bevor die Fußrechnung läuft – die Hufe bleiben dabei fest am Boden.
// Das Hirsch-Modell hat nur eine eigene Animation (Deer_Idle, Stehen/Atmen). „Clip“ heißt hier die Bewegungsvorlage:
//   Ziehen = Video-Schritt (gehen.js) oder gerechnete Schrittkurve, Trab/Flucht = gerechnete Beinkurven (legPose).
//   timeScale = Takt ÷ Nenntakt (1 = die Vorlage läuft genau so schnell, wie es das Tempo verlangt).
// Einziger neuer globaler Name: GANG_GEN (vorher gesucht: nicht vorhanden).
const GANG_GEN=(()=>{
const fr=x=>x-Math.floor(x);
const kopie=o=>JSON.parse(JSON.stringify(o));
// Ausgangs-Erbgut = Gang des Spiels heute (Stand 12/2026), nur das Tempo im Schritt auf 1,4 m/s
const BASIS={
  id:'Basis',text:'Gang des Spiels (12/2026)',
  groesse:1.1,                                   // Modellgröße des reifen Hirsches (fest, damit alle Varianten gleich groß sind)
  tempo:{ziehen:1.4,trab:4,flucht:12},           // m/s Nenntempo je Gangart
  schritt:{ziehen:1.32,trab:1.611,flucht:4.14},  // m je Schrittfolge bei Modellgröße 1 (× groesse = echte Schrittlänge); Zyklusdauer = Schrittlänge ÷ Tempo
  fuss:{
    // aufsetzen: wann jeder Lauf aufsetzt (Anteil der Schrittfolge, hl = hinten links …); boden: Anteil am Boden (Stützphase)
    // schwung: Hüftschwung (rad), beugen: Beugen in der Schwebe, hub: Fußhub (× Hüfthöhe)
    ziehen:{aufsetzen:{hl:0,vl:.25,hr:.5,vr:.75},boden:.68,schwung:.36,beugen:.75,hub:.14},   // Viertakt lateral: HL → VL → HR → VR
    trab:  {aufsetzen:{hl:0,vr:0,hr:.5,vl:.5},  boden:.4, schwung:.38,beugen:1,  hub:.24},   // Zweitakt diagonal
    flucht:{aufsetzen:{hl:0,hr:.1,vl:.42,vr:.52},boden:.2,schwung:.5, beugen:1.25,hub:.3},   // Quergalopp, danach Schwebe
    weit:1,          // Fluchtschritte länger (×)
    sprung:.45,      // Höhe der Fluchtsprünge (0 = flach)
    uebertritt:0,    // m (Größe 1): Hinterhuf setzt so viel weiter vorn auf als die Vorlage (+ = in die Fährte des Vorderhufs)
    mittig:false     // Tritte links und rechts gleich weit vorn (Ruhelage beider Seiten gemittelt; das Modell steht im Ruhebild schief)
  },
  video:{an:true,heben:.2,nicken:.2,kopf:.2},    // Ziehen aus dem Reh-Video (gehen.js); Anteile der Rumpf-/Kopfbewegung aus dem Video
  ik:{an:true},                                  // Huf fest am Boden in der Stützphase (Zwei-Gelenk-Rechnung); aus = nur Winkel, Hufe rutschen
                                                 // ab Runde 2 auch je Gangart: ik.ziehen / ik.trab / ik.flucht (true/false, sonst gilt ik.an);
                                                 // ik.wechsel: ab diesem Anteil der Gangarten mit IK wird die Fußrechnung eingeschaltet (Standard 0,5)
                                                 // ik.weich (0…1): weiches Foot-Lock statt Umschalten – zieht den Huf in der Stützphase zu seinem Tritt,
                                                 //   Stärke × Anteil der Gangarten mit IK; ik.rampe: Anteil der Stützphase zum Ein-/Ausblenden (Standard 0,15)
  koerper:{                                      // Zusatzbewegung des Rumpfs (alle Werte je Gangart: ziehen/trab/flucht)
    tiefer:  {ziehen:0,trab:0,flucht:0},         // m (Größe 1): Rumpf beim Laufen tiefer (Läufe gebeugter, mehr Reichweite)
    heben:   {ziehen:0,trab:0,flucht:0},         // m: Rumpf heben/senken (Schritt/Trab 2× je Schrittfolge, Flucht 1×)
    hebenPhase:{ziehen:0,trab:0,flucht:0},       // Anteil der Schrittfolge, an dem der Rumpf am höchsten ist
    rollen:  {ziehen:0,trab:0,flucht:0},         // rad: Hüfte rollt mit den Hinterläufen (1× je Schrittfolge, Hüfte des schwingenden Laufs tiefer)
    verlagern:{ziehen:0,trab:0,flucht:0},        // m: Gewicht pendelt seitlich über den Standlauf (1× je Schrittfolge)
    welle:   {ziehen:0,trab:0,flucht:0},         // rad: Rückenwelle (Becken gegen Brust), vor allem im Galopp
    wellePhase:.15                               // Anteil: Rücken am stärksten gekrümmt (Hinterläufe unter dem Bauch)
  },
  kopf:{
    haltung:{stehen:-.3,ziehen:0,trab:0,flucht:.22},  // rad: Hals (+ = nach vorn gestreckt, − = hoch)
    nicken: {ziehen:.05,trab:.05,flucht:.09},         // rad: Kopfnicken (Schritt/Trab 2× je Schrittfolge, Flucht 1×)
    nickPhase:{ziehen:.077,trab:.077,flucht:.852},    // Anteil: wann der Kopf am tiefsten ist (Werte = Kopfnicken des Spiels)
    ausgleich:0,                                      // Anteil: Kopf gleicht das Halsnicken aus (bleibt waagrechter)
    geweih:{wiegen:0,nach:.1}                         // rad: Geweih (Kopf) wiegt quer mit; nach: Nachlauf (Anteil der Schrittfolge)
  },
  uebergang:{
    beschl:{ziehen:1.2,trab:3,flucht:7},         // m/s² Anfahren je Ziel-Gangart
    brems:6,                                     // m/s² Bremsen
    weich:2.4,                                   // 1/s: wie weich das Tempo dem Ziel folgt (kleiner = sanfter)
    einblend:.65,                                // s: Video-Schritt ein-/ausblenden
    crossFade:.3,                                // s: Überblenden von Kopfhaltung und Zusatzbewegung zwischen den Gangarten
    takt0:.9,                                    // kleinster Takt beim Anlaufen/Stehenbleiben (Schrittfolgen/s)
    stehen:null,                                 // m/s²: Auslaufen beim Stehenbleiben (null = wie im Spiel: 1,5 + 0,8 × Tempo, höchstens brems)
    nachtritt:null,                              // Anteil einer Schrittfolge, den der Hirsch nach dem Anhalten noch tritt (null = wie im Spiel: 1)
    ruckGrenze:null,                             // °/s: schnellste erlaubte Drehung eines Laufknochens (Ruck-Bremse), Zahl oder {ziehen,trab,flucht,anhalten} (anhalten = nur beim Stehenbleiben statt ziehen); null = aus
    stehAnim:null                                // Anteil der Steh-Animation (Deer_Idle) beim Laufen (null = wie im Spiel: im Trab/Galopp voll, beim Video-Schritt aus)
  }
};
// Tiefe Mischung: Erbgut b überschreibt a (nur die genannten Werte)
function mische(a,b){const o=kopie(a);(function m(x,y){for(const k in y){if(y[k]&&typeof y[k]==='object'&&!Array.isArray(y[k])&&x[k]&&typeof x[k]==='object')m(x[k],y[k]);else x[k]=kopie(y[k])}})(o,b||{});return o}
// aufsetzen {hl,vl,hr,vr} → off der Tabelle GANG ([vorn rechts, vorn links, hinten rechts, hinten links], Aufsetzen bei Phase −off)
const offAus=a=>[fr(-a.vr),fr(-a.vl),fr(-a.hr),fr(-a.hl)].map(x=>+x.toFixed(4));
const gAus=f=>({off:offAus(f.aufsetzen),duty:f.boden,A:f.schwung,K:f.beugen,hub:f.hub});
// Tabelle GANG (nur die Teile für den Rothirsch) aus einem Erbgut
function zuGANG(e){const T=e.tempo;
  return {art:{rot:{geh:T.ziehen,lauf:T.trab,flucht:T.flucht,ref:e.groesse,gaits:['geh','trab','galopp'],weit:e.fuss.weit,sprung:e.fuss.sprung,name:'Rotwild'}},
    g:{geh:gAus(e.fuss.ziehen),trab:gAus(e.fuss.trab),galopp:gAus(e.fuss.flucht)},
    schritt:{deer:{geh:e.schritt.ziehen,trab:e.schritt.trab,galopp:e.schritt.flucht}},
    beschl:{geh:e.uebergang.beschl.ziehen,flucht:e.uebergang.beschl.flucht,brems:e.uebergang.brems},einblend:e.uebergang.einblend,takt0:e.uebergang.takt0,
    far:e.ik.an?110:0,ik:{ziehen:e.ik.ziehen!=null?!!e.ik.ziehen:!!e.ik.an,trab:e.ik.trab!=null?!!e.ik.trab:!!e.ik.an,flucht:e.ik.flucht!=null?!!e.ik.flucht:!!e.ik.an}}}
// Abgeleitete Werte (zur Anzeige): Schrittlänge und Zyklusdauer je Gangart beim reifen Hirsch
function abgeleitet(e){const o={};for(const k of ['ziehen','trab','flucht']){const S=e.schritt[k]*e.groesse*(k==='flucht'?e.fuss.weit:1);o[k]={schrittlaenge:+S.toFixed(2),zyklus:+(S/e.tempo[k]).toFixed(3),takt:+(e.tempo[k]/S).toFixed(3)}}return o}
// Vor dem Rechnen eines Hirsches: seine Werte in die Spiel-Tabellen schreiben (alle Hirsche teilen sich GANG/GEHV)
function anwenden(e){const z=zuGANG(e);
  Object.assign(GANG.art.rot,z.art.rot);GANG.art.rot.ik=true;   // Fußrechnung schaltet hier GANG.far je Variante (im Spiel ab 12/2026: rot ik:false)
 for(const k in z.g)Object.assign(GANG.g[k],z.g[k]);Object.assign(GANG.schritt.deer,z.schritt.deer);
  Object.assign(GANG.beschl,z.beschl);GANG.einblend=z.einblend;GANG.takt0=z.takt0;GANG.far=z.far;
  if(typeof GEHV!=='undefined'){GEHV.RUHE.heb=e.video.heben;GEHV.RUHE.nick=e.video.nicken;GEHV.RUHE.kopf=e.video.kopf}}
return {BASIS,mische,zuGANG,abgeleitet,anwenden,offAus,kopie}})();
