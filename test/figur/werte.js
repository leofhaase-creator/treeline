'use strict';
// Alle Werte der Kleidung an einer Stelle. 0–100; 50 = wie bisher im Spiel.
// tarn: [Frühling, Sommer, Herbst, Schnee], leise: ein Wert.
const FIGUR_WERTE = {
  // Anteil eines Platzes am Gesamtwert
  anteil: { tarn: { kopf: .14, jacke: .44, hose: .30, hand: .06, schuh: .03, rucksack: .03 }, leise: { kopf: .03, jacke: .42, hose: .32, hand: .03, schuh: .17, rucksack: .03 } },
  jahreszeiten: ['fruehling', 'sommer', 'herbst', 'schnee'],
  teile: {
    kopf: {
      ohne: { name: 'ohne', tarn: [40, 40, 40, 30], leise: 50 },
      filzhut: { name: 'Filzhut', tarn: [58, 55, 64, 35], leise: 70 },
      schirm: { name: 'Schirmmütze', tarn: [50, 50, 50, 30], leise: 55 },
      wollm: { name: 'Wollmütze', tarn: [50, 45, 55, 30], leise: 80 },
      tarnm: { name: 'Tarnmütze mit Netz', tarn: [88, 90, 80, 25], leise: 60 }
    },
    jacke: {
      wolle: { name: 'Wollpullover', tarn: [52, 48, 60, 25], leise: 82 },
      loden: { name: 'Lodenjacke', tarn: [66, 62, 72, 30], leise: 90 },
      regen: { name: 'Regenjacke', tarn: [45, 48, 40, 20], leise: 18 },
      tarn: { name: 'Waldtarn', tarn: [86, 90, 80, 12], leise: 60 },
      schnee: { name: 'Schneetarn', tarn: [18, 10, 15, 95], leise: 52 },
      warn: { name: 'Warnjacke', tarn: [12, 12, 18, 8], leise: 40 }
    },
    hose: {
      jeans: { name: 'Jeans', tarn: [45, 42, 42, 30], leise: 45 },
      loden: { name: 'Lodenhose', tarn: [66, 62, 72, 30], leise: 88 },
      regen: { name: 'Regenhose', tarn: [48, 46, 46, 22], leise: 15 },
      tarn: { name: 'Waldtarn', tarn: [86, 90, 80, 12], leise: 60 },
      schnee: { name: 'Schneetarn', tarn: [18, 10, 15, 95], leise: 52 }
    },
    hand: {
      ohne: { name: 'ohne', tarn: [40, 40, 40, 35], leise: 60 },
      leder: { name: 'Lederhandschuhe', tarn: [58, 56, 62, 35], leise: 58 },
      winter: { name: 'Winterhandschuhe', tarn: [52, 48, 54, 40], leise: 45 }
    },
    schuh: {
      leder: { name: 'Lederstiefel', tarn: [55, 55, 58, 35], leise: 60 },
      gummi: { name: 'Gummistiefel', tarn: [55, 55, 50, 30], leise: 35 },
      winter: { name: 'Winterstiefel', tarn: [48, 45, 50, 45], leise: 55 }
    },
    rucksack: { false: { name: 'ohne Rucksack', tarn: [50, 50, 50, 50], leise: 60 }, true: { name: 'Rucksack', tarn: [55, 55, 55, 35], leise: 42 } },
    fernglas: { false: { name: 'ohne Fernglas' }, true: { name: 'Fernglas am Gurt' } }
  },
  saetze: {
    ansitz: { name: 'Ansitz', kopf: 'filzhut', jacke: 'loden', hose: 'loden', hand: 'ohne', schuh: 'leder', rucksack: false, fernglas: true },
    pirsch: { name: 'Pirsch', kopf: 'tarnm', jacke: 'tarn', hose: 'tarn', hand: 'leder', schuh: 'leder', rucksack: true, fernglas: true },
    winter: { name: 'Schneejagd', kopf: 'wollm', jacke: 'schnee', hose: 'schnee', hand: 'winter', schuh: 'winter', rucksack: true, fernglas: true },
    regen: { name: 'Regentag', kopf: 'schirm', jacke: 'regen', hose: 'regen', hand: 'ohne', schuh: 'gummi', rucksack: false, fernglas: false },
    drueck: { name: 'Drückjagd', kopf: 'schirm', jacke: 'warn', hose: 'jeans', hand: 'leder', schuh: 'leder', rucksack: false, fernglas: false }
  },
  personen: {
    haut: ['#d6a283', '#b87f5b', '#80502f'], lippe: ['#ab5e56', '#8f4a42', '#633229'],
    haarfarbe: [['dunkelbraun', '#2c1a0f'], ['blond', '#a8814a'], ['rotbraun', '#5e2a14'], ['grau', '#77726c']],
    iris: ['#4a2c16', '#3d5a6e', '#3f5030'],
    haar: { m: ['kurz', 'Scheitel', 'sehr kurz'], f: ['Zopf', 'halblang', 'lang'] },
    bart: ['ohne', 'Stoppeln', 'Vollbart', 'Schnauzer']
  }
};
