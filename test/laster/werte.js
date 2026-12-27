'use strict';
// ===================== Geländelaster (Testseite test/laster/): ALLE WERTE AN EINER STELLE =====================
// Längen in Metern, Tempo in km/h, Zeiten in Sekunden, Gewichte in kg. Vorne = −z (wie alle Fahrzeuge). Einziger globaler Name: LASTER.
const LASTER={W:{
  name:'Laster',lang:'Geländelaster mit Kran',
  // ---------- Tempo je Untergrund ----------
  tempo:{strasse:60,hof:40,weg:40,wiese:25,moor:15},
  vollTempo:.88,                 // voll beladen: Faktor aufs Höchsttempo
  rueckwaerts:9,
  // ---------- Träge und schwer ----------
  gas:1.95,bremse:5.4,           // m/s² leer
  vollGas:.62,vollBremse:.72,    // Faktor voll beladen
  abbremsen:2.6,                 // so stark bremst weicher Boden, wenn man zu schnell hineinfährt (m/s²)
  rollen:.32,hang:.42,           // Rollwiderstand, Wirkung von Steigungen
  lenkung:.602,lenkTempo:3.2,    // größter Einschlag (rad; zum längeren Radstand passend, Wendekreis wie in Runde 1), wie schnell die Räder folgen
  leer:5200,nutzlast:1800,
  // ---------- Federung ----------
  feder:{hz:1.35,daempfung:.36,wankHz:1.05,wankDaempfung:.27,seite:.021,nick:.012,weg:.085,einfedern:.085},   // seite/nick = Neigung je m/s² Quer-/Längsbeschleunigung
  // ---------- Moor ----------
  moor:{warnung:45,stand:60,dauer:150,tiefe:.42,heraus:.1},   // nur VOLL beladen und im STAND: ab 45 s Warnung, ab 60 s sinkt er, nach weiteren 150 s steckt er fest
  // Truck zum Vergleich: Abschrift aus werkzeuge/testordner/revier/revier_moor.js (pruefung/pruefen.js vergleicht die Zahlen)
  truckMoor:{sink:.0188,steht:.93,geparkt:.27,tiefe:.32,tempo:2.8,last:1.2,vollgas:1.9},
  // ---------- Maße ----------
  mass:{l:5.95,b:2.34,h:2.76,rad:.55,reifen:.37,spur:1.86,vorn:-2.15,hinten:1.7,hw:1.17,hl:2.975},
  auge:[-.47,2.16,-1.17],blick:-.17,aussen:[8.6,3.3],
  // Ladefläche innen (3,01 × 2,10 m)
  bett:{x0:-1.05,x1:1.05,y:1.3,z0:-.08,z1:2.93,wand:.45,hoch:1.45},   // hoch = höchste Ladung über dem Boden der Pritsche
  // ---------- Ladung ----------
  plaetze:8,quad:5,holzJePlatz:3,saeckeJePlatz:2,
  kg:{holz:45,sack:25,quad:300,ricke:20,rehbock:22,bache:70,ueberl:45,alttier:80,hirsch:120},
  // ---------- Kran ----------
  kran:{x:-.72,z:-.3,hoehe:2.34,arm1:1.66,knick:.19,arm2:1.1,ausschub:2.0,kette:.5,seil:.3,
    alpha:[0,105],beta:[14,180],schwenk:[-100,100],       // Grad: Hubarm, Knickarm, Drehung (0 = nach hinten, 90 = rechts)
    auf:[6.2,8.8],                                       // Dauer, bis eine Last von selbst liegt
    drehen:32,heben:.75,ausfahren:.9,                    // „Selbst steuern“: Grad/s, m/s, m/s
    pendel:.34,pendelMax:7,schraeg:6}                    // Dämpfung, größter Ausschlag (Grad), Fahrzeug darf höchstens so schräg stehen (Grad)
}};
