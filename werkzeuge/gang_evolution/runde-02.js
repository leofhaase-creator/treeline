// Gang-Evolution Rothirsch – Runde 2: Sieger V1 aus Runde 1
// Anmerkung: Gehen passt so. Im Trab und Galopp rutscht das Stück noch, beim Übergang gehend → stehend bewegen sich die Läufe zu ruckartig.
// Umsetzung: Ziehen bleibt wie V1 (Video-Schritt ohne Fuß-IK). Neu (in V1 aus): Fuß-IK nur für Trab/Flucht, Ruck-Bremse für die Laufknochen,
// sanftes Auslaufen und kürzerer Nachtritt beim Stehenbleiben. V3–V5 wandeln V2 um ca. ±20 % an 2–4 Werten ab.
// Bauen: node werkzeuge/gang_evolution/bauen.js 2
const V2={ik:{trab:true,flucht:true},koerper:{tiefer:{trab:.04,flucht:.06}},
  uebergang:{ruckGrenze:{anhalten:700,trab:1400},stehen:.8,nachtritt:.4}};
const mit=(o,p)=>{const c=JSON.parse(JSON.stringify(o));(function m(x,y){for(const k in y){if(y[k]&&typeof y[k]==='object'&&!Array.isArray(y[k])){x[k]=x[k]||{};m(x[k],y[k])}else x[k]=y[k]}})(c,p);return c};
module.exports={
  runde:2,datum:'2026-12-12',ausgang:{runde:1,sieger:'V1'},
  anmerkung:'Gehen passt so. Im Trab und Galopp rutscht das Stück noch, beim Übergang gehend → stehend bewegen sich die Läufe zu ruckartig.',
  regel:'Runde 2: V1 = Sieger, V2–V5 setzen die Anmerkung um (±15–20 % an 2–4 Werten)',
  varianten:[
    {id:'V1',name:'Sieger R1',kurz:'Sieger aus Runde 1, unverändert',
      text:'Sieger aus Runde 1 (Nur Vorlagen), unverändert zum Vergleich: Video-Schritt ohne Fuß-IK, Trab und Galopp rutschen, Stehenbleiben mit Trippeln.',
      anders:'Nichts – der Sieger aus Runde 1.',erbgut:{}},
    {id:'V2',name:'Fest + sanft',kurz:'Trab/Flucht mit Fuß-IK, Ruck-Bremse, sanftes Auslaufen',
      text:'Ziehen wie der Sieger. Trab und Flucht mit Fuß-IK (Hufe fest, Rumpf dort 4–7 cm tiefer). Ruck-Bremse: beim Stehenbleiben dreht kein Laufknochen schneller als 700 °/s, im Trab höchstens 1400 °/s (das Gehen selbst bleibt frei). Beim Anhalten sanft auslaufen (0,8 m/s²) und nur noch 0,4 Schrittfolgen nachtreten.',
      anders:'Fuß-IK in Trab/Flucht, Ruck-Bremse, Auslaufen 0,8 m/s², Nachtritt 0,4 statt 1.',
      erbgut:V2},
    {id:'V3',name:'Noch weicher',kurz:'wie V2, langsamer auslaufen, strengere Ruck-Bremse',
      text:'Wie V2, aber noch weicher beim Anhalten: Auslaufen 0,65 m/s², Nachtritt 0,32, Überblenden in den Stand 0,78 s, Ruck-Bremse beim Stehenbleiben 560 °/s.',
      anders:'Wie V2, Auslaufen −20 %, Nachtritt −20 %, Überblenden in den Stand +20 %, Ruck-Bremse −20 %.',
      erbgut:mit(V2,{uebergang:{stehen:.65,nachtritt:.32,einblend:.78,ruckGrenze:{anhalten:560}}})},
    {id:'V4',name:'Ruhiger Takt',kurz:'wie V2, ruhigerer Takt beim Anhalten, Steh-Animation im Lauf aus',
      text:'Wie V2, dazu tritt der Hirsch beim Anhalten langsamer (kleinster Takt 0,72 statt 0,9), Kopf und Körper blenden langsamer über, und die Steh-Animation des Modells läuft beim Laufen nicht mehr unter den Beinen mit.',
      anders:'Wie V2, kleinster Takt −20 %, Überblenden +20 %, Steh-Animation im Lauf aus.',
      erbgut:mit(V2,{uebergang:{takt0:.72,crossFade:.36,stehAnim:0}})},
    {id:'V5',name:'Fester Tritt',kurz:'wie V2, Rumpf im Trab/Flucht tiefer, etwas mehr Freiheit für die Läufe',
      text:'Wie V2, aber Rumpf in Trab und Flucht 20 % tiefer (Hufe noch fester), Ruck-Bremse 20 % lockerer (lebendigere Läufe), Auslaufen etwas zügiger (0,95 m/s²), Überblenden in den Stand 0,78 s.',
      anders:'Wie V2, Rumpf tiefer +20 %, Ruck-Bremse +20 %, Auslaufen +19 %, Überblenden in den Stand +20 %.',
      erbgut:mit(V2,{koerper:{tiefer:{trab:.048,flucht:.072}},uebergang:{ruckGrenze:{anhalten:840,trab:1680},stehen:.95,einblend:.78}})}
  ]};
