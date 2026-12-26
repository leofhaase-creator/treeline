// ===================== Revier: ALLE PREISE AN EINER STELLE – nur im Testordner =====================
// Hier ändern, danach werkzeuge/testordner.sh laufen lassen. Karte, Reviertafel, Laden und Meldungen lesen die Werte von hier.
// Schon gekaufte Dinge bleiben gekauft. Nicht hier, weil auch für die Insel: Fahrzeuge (shop.html, VEHICLES), Wildhändler-Anteil (js/wildkammer.js, WK_F.revier).
const REVIER_PREISE={
  // Flächen
  wald:0,                 // Waldstück (gehört von Anfang an dir)
  feld:15000,             // Feldflur
  stadt:18000,            // Stadtrand
  moorfeld:20000,         // Moorfelder
  moor:23000,             // Moor
  guts:26000,             // Gutsfelder
  rotwild:30000,          // Rotwild-Wald
  // Moor
  winde:2500,             // Seilwinde je Fahrzeug
  bauer:500,              // Bauer zieht ein Fahrzeug heraus
  // Metzger in Haasenbrück und Wildhändler (Anteil vom höchsten Ertrag = vollständig zerwirkt verkauft; Wildhändler: js/wildkammer.js, WK_F.revier = 0,5)
  metzger:.75,
  // Werkstoffhof Haasenbrück: Holz je Stück, Bauplan und Material fürs eigene Schlachthaus ($ je Paket; je Haus 10 Steine, 10 Balken, 10 Dachziegel = 4.000 $)
  holz:25,
  bauplanHaus:1000,
  steine:200,balken:100,ziegel:100,
  lodgePlan:4250,         // Jagdlodge: Bauplan je Stufe (4 Stufen = 17.000 $, dazu 60 Pakete Material = 8.000 $, zusammen 25.000 $)
  // Flurschaden: bis „frei“ Prozent platter Fläche kostenlos, danach je Stufe [bis Prozent, $ je m²]
  flurFrei:2,
  flurStaffel:[[5,1],[10,2],[100,4]]
};
