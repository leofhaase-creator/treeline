// Gang-Evolution Rothirsch – Runde 1: fünf deutlich verschiedene Ansätze (Ausgang: GANG_GEN.BASIS = Gang des Spiels 12/2026)
// Bauen: node werkzeuge/gang_evolution/bauen.js 1  → test/gang-evolution/runde-01.json
module.exports={
  runde:1,datum:'2026-12-12',ausgang:'BASIS',
  regel:'Runde 1: fünf verschiedene Ansätze, große Unterschiede',
  varianten:[
    {id:'V1',name:'Nur Vorlagen',kurz:'Video-Schritt, Trab-/Galoppkurven, Takt am Tempo, ohne Fuß-IK',
      text:'Nur die vorhandenen Bewegungsvorlagen (Video-Schritt, Trab- und Galoppkurve), der Takt (timeScale) hängt genau am Tempo. Keine Fußrechnung: die Hufe rutschen sichtbar.',
      anders:'Fuß-IK aus, sonst wie das Spiel.',
      erbgut:{ik:{an:false}}},
    {id:'V2',name:'Fuß fest',kurz:'wie V1 + Fuß-IK/Foot-Lock: Hufe fest im Tritt',
      text:'Wie V1, dazu hält die Fußrechnung jeden Huf in der Stützphase fest im Tritt (kein Rutschen, kein Einsinken). Entspricht dem Gang im Spiel heute, nur mit 1,4 m/s im Schritt.',
      anders:'Gang des Spiels (Fuß-IK an).',
      erbgut:{}},
    {id:'V3',name:'Körper lebt',kurz:'wie V2 + Kopfnicken, Rumpf heben/senken, Hüfte rollt, Geweih wiegt',
      text:'Wie V2, dazu kräftige gerechnete Körperbewegung: Kopf nickt deutlich im Schritt, Rumpf hebt und senkt sich, Hüfte rollt, Gewicht pendelt über den Standlauf, Geweih wiegt mit, Rückenwelle im Galopp.',
      anders:'Zusatzbewegung von Rumpf, Hüfte, Kopf und Geweih an.',
      erbgut:{
        koerper:{heben:{ziehen:.015,trab:.03,flucht:.02},hebenPhase:{ziehen:.12,trab:.15,flucht:.55},rollen:{ziehen:.05,trab:.025,flucht:.015},
          verlagern:{ziehen:.02,trab:.01,flucht:0},welle:{ziehen:0,trab:0,flucht:.06}},
        kopf:{nicken:{ziehen:.1,trab:.03,flucht:.12},nickPhase:{ziehen:.3,trab:.1,flucht:.85},ausgleich:.3,geweih:{wiegen:.03,nach:.1}}}},
    {id:'V4',name:'Fußfolge neu',kurz:'gerechnete Schrittkurve statt Video, Phasen korrigiert, weiche Übergänge',
      text:'Schritt aus der gerechneten Kurve statt aus dem Video, Fußfolge nach Phasen korrigiert (Schritt: Hinterhuf tritt in die Fährte, Trab: Hinterhuf etwas vor dem diagonalen Vorderhuf, Galopp: Quergalopp mit längerer Schwebe). Langsameres Beschleunigen und weiches Überblenden.',
      anders:'Video-Schritt aus, Fußfolge und Übergänge neu, leichte Körperbewegung.',
      erbgut:{video:{an:false},
        fuss:{ziehen:{aufsetzen:{hl:0,vl:.27,hr:.5,vr:.77},boden:.66,schwung:.4,beugen:.8,hub:.12},
          trab:{aufsetzen:{hl:0,vr:.03,hr:.5,vl:.53},boden:.38},
          flucht:{aufsetzen:{hl:0,hr:.12,vl:.38,vr:.5},boden:.22},uebertritt:.05},
        koerper:{heben:{ziehen:.01,trab:.02,flucht:.015},hebenPhase:{ziehen:.12,trab:.15,flucht:.55}},
        kopf:{nicken:{ziehen:.06,trab:.02,flucht:.08},nickPhase:{ziehen:.3,trab:.1,flucht:.85}},
        uebergang:{beschl:{ziehen:1,trab:2,flucht:5},weich:1.6,crossFade:.6}}},
    {id:'V5',name:'Gesamtvorschlag',kurz:'Video-Schritt + Fuß-IK + maßvolle Körperbewegung, längere Schritte, gestreckt in der Flucht',
      text:'Bester Gesamtvorschlag: Video-Schritt mit Fuß-IK, Hinterhuf tritt etwas weiter vor, maßvolle Körperbewegung, Kopf nickt im Schritt, ruhig im Trab, Hals gestreckt in der Flucht. Längere Trab- und Fluchtsprünge (ruhigerer Takt), Rückenwelle im Galopp, weiche Übergänge.',
      anders:'Längere Schritte, Fußfolge im Galopp, Kopfhaltung je Gangart, maßvolle Körperbewegung.',
      erbgut:{
        schritt:{ziehen:1.36,trab:1.75,flucht:4.4},
        fuss:{flucht:{aufsetzen:{hl:0,hr:.11,vl:.38,vr:.49},boden:.22},sprung:.35,uebertritt:.03},
        video:{heben:.25},
        koerper:{heben:{ziehen:.008,trab:.02,flucht:.015},hebenPhase:{ziehen:.12,trab:.15,flucht:.55},rollen:{ziehen:.035,trab:.02,flucht:.01},
          verlagern:{ziehen:.012,trab:.006,flucht:0},welle:{ziehen:0,trab:.01,flucht:.08}},
        kopf:{haltung:{stehen:-.25,ziehen:.05,trab:-.05,flucht:.32},nicken:{ziehen:.06,trab:.015,flucht:.07},nickPhase:{ziehen:.3,trab:.1,flucht:.85},
          ausgleich:.4,geweih:{wiegen:.015,nach:.12}},
        uebergang:{beschl:{ziehen:1,trab:2.5,flucht:6},weich:2,crossFade:.45}}}
  ]};
