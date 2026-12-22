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
  // Metzger in Hollerbrück und Wildhändler (Anteil vom höchsten Ertrag = vollständig zerwirkt verkauft; Wildhändler: js/wildkammer.js, WK_F.revier = 0,5)
  metzger:.75,
  // Baustoffhandel: Holz für Hochsitze [Menge, Preis], Bauplan und Material fürs eigene Schlachthaus ($ je Paket; je Haus 20 Balken, 20 Steine, 20 Dachziegel)
  holz:[[5,120],[10,220],[20,400]],
  bauplanHaus:1000,
  balken:50,steine:100,ziegel:50,
  // Flurschaden: bis „frei“ Prozent platter Fläche kostenlos, danach je Stufe [bis Prozent, $ je m²]
  flurFrei:2,
  flurStaffel:[[5,1],[10,2],[100,4]]
};
