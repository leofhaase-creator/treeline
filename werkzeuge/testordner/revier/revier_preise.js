// ===================== Revier: ALLE PREISE AN EINER STELLE – nur im Testordner =====================
// Hier ändern, danach werkzeuge/testordner.sh laufen lassen. Karte, Reviertafel, Laden und Meldungen lesen die Werte von hier.
// Schon gekaufte Dinge bleiben gekauft. Nicht hier, weil auch für die Insel: Fahrzeuge (shop.html, VEHICLES), Wildhändler-Anteil (js/wildkammer.js, WK_F.revier).
const REVIER_PREISE={
  // Flächen
  wald:0,                 // Waldstück (gehört von Anfang an dir)
  feld:25000,             // Feldflur
  stadt:28000,            // Stadtrand
  moorfeld:28000,         // Moorfelder
  moor:32000,             // Moor
  guts:35000,             // Gutsfelder
  rotwild:42000,          // Rotwild-Wald
  // Moor
  winde:2500,             // Seilwinde je Fahrzeug
  bauer:500,              // Bauer zieht ein Fahrzeug heraus
  // Flurschaden: bis „frei“ Prozent platter Fläche kostenlos, danach je Stufe [bis Prozent, $ je m²]
  flurFrei:2,
  flurStaffel:[[5,1],[10,2],[100,4]]
};
