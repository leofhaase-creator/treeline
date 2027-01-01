// Erzeugt leopold-os/daten/beispiel.json: nur erfundene Beispieldaten, fester Startwert.
// Aufruf: node werkzeuge/leopold-os/daten_erzeugen.mjs
import { writeFileSync } from 'node:fs';

let s = 20270101;
const zufall = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const wahl = a => a[Math.floor(zufall() * a.length)];

const INSELN = [
  { id: 'treeline', name: 'Treeline', wichtig: true, anzahl: 432,
    themen: ['Waldboden', 'Hochsitz', 'Rehbock', 'Wind', 'Fährte', 'Nachsuche', 'Lodge', 'Revierkarte', 'Wildkammer', 'Nebel', 'Quad', 'Geweih', 'Kirrung', 'Schilf', 'Speicherstand', 'Fernglas'],
    arten: ['Fehler', 'Entwurf', 'Test', 'Notiz zu', 'Idee für', 'Messung', 'Umbau', 'Feinschliff'] },
  { id: 'schule', name: 'Schule', anzahl: 318,
    themen: ['Analysis', 'Gedichtanalyse', 'Weimarer Republik', 'Genetik', 'Wahrscheinlichkeit', 'Elektrik', 'Erörterung', 'Klimazonen', 'Vektoren', 'Zellatmung', 'Kurzgeschichte', 'Marktwirtschaft'],
    arten: ['Zusammenfassung', 'Aufgabenblatt', 'Lernplan', 'Referat', 'Merkblatt', 'Mitschrift', 'Übung'] },
  { id: 'junior', name: 'Juniorstudium', wichtig: true, anzahl: 214,
    themen: ['Algorithmen', 'Lineare Algebra', 'Statistik', 'Logik', 'Datenbanken', 'Graphen', 'Rekursion', 'Beweise', 'Sortieren', 'Automaten'],
    arten: ['Vorlesung', 'Übungszettel', 'Skript', 'Frage zu', 'Lösung', 'Klausurthema'] },
  { id: 'instagram', name: 'Instagram', anzahl: 196,
    themen: ['Morgennebel', 'Werkstatt', 'Lieblingsbuch', 'Sonnenuntergang', 'Spielszene', 'Lerntisch', 'Wanderweg', 'Zeitraffer', 'Skizze'],
    arten: ['Beitrag', 'Kurzvideo', 'Bildserie', 'Text zu', 'Planung', 'Auswertung'] },
  { id: 'ideen', name: 'Ideen', anzahl: 158,
    themen: ['Lernkartei', 'Wetterstation', 'Brettspiel', 'Vogelhaus', 'Kurzfilm', 'Stadtführer', 'Rezeptbuch', 'Sternkarte', 'Fahrradlicht', 'Hörspiel'],
    arten: ['Idee', 'Gedanke zu', 'Skizze', 'Versuch', 'Irgendwann'] },
  { id: 'notizen', name: 'Notizen', anzahl: 286,
    themen: ['Einkauf', 'Wochenplan', 'Buchtipp', 'Training', 'Geburtstag', 'Reise', 'Zimmer', 'Film', 'Garten', 'Taschengeld', 'Musik'],
    arten: ['Notiz', 'Liste', 'Merken', 'Zettel', 'Plan'] },
  { id: 'dateien', name: 'Dateien', anzahl: 246,
    themen: ['referat', 'skizze', 'karte', 'modell', 'tonspur', 'foto', 'tabelle', 'entwurf', 'protokoll', 'plakat'],
    arten: ['pdf', 'png', 'txt', 'json', 'mp3', 'md'] },
  { id: 'gespraeche', name: 'Gespräche', anzahl: 176,
    themen: ['Gruppenarbeit', 'Spieltest', 'Studienberatung', 'Ferienplan', 'Bildideen', 'Klassenfahrt', 'Projektwoche', 'Technikfrage'],
    arten: ['Gespräch über', 'Absprache', 'Rückfrage', 'Ergebnis', 'Nachtrag'] },
];
const SAETZE = [
  'Erster Stand ist festgehalten, der Rest folgt.', 'Kurz geprüft und für gut befunden.', 'Hier fehlt noch ein Beispiel.',
  'Beim nächsten Mal zuerst damit anfangen.', 'Zwei Wege ausprobiert, der einfachere bleibt.', 'Noch einmal in Ruhe ansehen.',
  'Passt gut zu den verbundenen Einträgen.', 'Die wichtigsten Punkte stehen oben.', 'Rückmeldung eingeholt und eingearbeitet.',
  'Offen ist nur die Reihenfolge.', 'Als Vorlage für später gespeichert.', 'Zahlen sind gerundet und erfunden.',
];

const eintraege = [];
const jeInsel = {};
for (const insel of INSELN) {
  jeInsel[insel.id] = [];
  const schon = {};
  for (let i = 0; i < insel.anzahl; i++) {
    const thema = wahl(insel.themen), art = wahl(insel.arten);
    let titel = insel.id === 'dateien' ? `${thema}.${art}` : /(zu|für|über)$/.test(art) ? `${art} ${thema}` : `${thema}: ${art}`;
    schon[titel] = (schon[titel] || 0) + 1;
    if (schon[titel] > 1) titel = insel.id === 'dateien' ? `${thema}-${schon[titel]}.${art}` : `${titel} ${schon[titel]}`;
    const tag = new Date(Date.UTC(2026, 0, 1) + Math.floor(zufall() * 365) * 864e5).toISOString().slice(0, 10);
    const id = eintraege.length;
    eintraege.push({ id, insel: insel.id, titel, text: `${wahl(SAETZE)} Bereich ${insel.name}, Thema ${thema}.`, datum: tag });
    jeInsel[insel.id].push(id);
  }
}

// Verbindungen: wenige Knotenpunkte je Insel, dazu einige Brücken zwischen Inseln.
const paare = new Set();
const verbinde = (a, b) => { if (a !== b) paare.add(a < b ? `${a},${b}` : `${b},${a}`); };
for (const insel of INSELN) {
  const ids = jeInsel[insel.id];
  const knoten = ids.slice(0, Math.ceil(ids.length * 0.08));
  for (const id of ids) {
    if (zufall() < 0.78) verbinde(id, knoten[Math.floor(Math.pow(zufall(), 2) * knoten.length)]);
    if (zufall() < 0.4) verbinde(id, wahl(ids));
  }
}
for (let i = 0; i < 260; i++) {
  const a = wahl(INSELN), b = wahl(INSELN);
  verbinde(wahl(jeInsel[a.id].slice(0, 30)), wahl(jeInsel[b.id].slice(0, 30)));
}

// Aufgaben: status offen (auf den Karten "wartet"), laeuft, fertig.
const A = (bereich, titel, status) => ({ bereich, titel, status });
const aufgaben = [
  A('treeline', 'Nebel abstimmen', 'laeuft'), A('treeline', 'Spieltest auf dem Tablet', 'offen'), A('treeline', 'Neue Hochsitz-Namen prüfen', 'fertig'), A('treeline', 'Geräusche im Wald leiser', 'offen'), A('treeline', 'Karte beschleunigen', 'laeuft'),
  A('schule', 'Referat gliedern', 'laeuft'), A('schule', 'Übungsblatt Vektoren', 'fertig'), A('schule', 'Lernplan Klausur', 'offen'), A('schule', 'Gedichtanalyse überarbeiten', 'offen'),
  A('junior', 'Zettel 7 abgeben', 'laeuft'), A('junior', 'Skript lesen', 'offen'), A('junior', 'Anmeldung zur Klausur', 'fertig'), A('junior', 'Beweis zur Rekursion', 'offen'),
  A('instagram', 'Bildserie Nebel', 'offen'), A('instagram', 'Video schneiden', 'laeuft'), A('instagram', 'Texte für die Woche', 'fertig'), A('instagram', 'Auswertung vom Monat', 'offen'),
  A('ideen', 'Drei Ideen auswählen', 'offen'), A('ideen', 'Sternkarte skizzieren', 'laeuft'), A('ideen', 'Lernkartei testen', 'offen'), A('ideen', 'Vogelhaus vermessen', 'fertig'),
  A('organisation', 'Wochenplan schreiben', 'fertig'), A('organisation', 'Dateien aufräumen', 'offen'), A('organisation', 'Termine eintragen', 'laeuft'), A('organisation', 'Sicherung anlegen', 'offen'),
].map((a, i) => ({ id: 'a' + (i + 1), ...a }));

const daten = {
  hinweis: 'Nur erfundene Beispieldaten.',
  auslastung: [{ name: 'Woche', wert: 0.64 }, { name: 'Fokus', wert: 0.42 }, { name: 'Speicher', wert: 0.28 }],
  hintergruende: [
    { id: 'stadt', name: 'Antike Stadt', datei: 'bilder/stadt.jpg', stimmung: 'warm', ausschnitt: '30% 50%' },
    { id: 'jagd', name: 'Jagdlandschaft', datei: 'bilder/jagd.jpg', stimmung: 'kuehl', ausschnitt: '25% 50%' },
    { id: 'sturm', name: 'See im Sturm', datei: 'bilder/sturm.jpg', stimmung: 'warm', ausschnitt: '55% 50%' },
    { id: 'nacht', name: 'Nachthimmel', datei: 'bilder/nacht.jpg', stimmung: 'kuehl', ausschnitt: '50% 40%' },
  ],
  projekte: ['treeline', 'schule', 'junior', 'instagram'],
  bereiche: [
    { id: 'treeline', name: 'Treeline', farbe: '#5b8fe0', stand: 'Der Nebel wird gerade abgestimmt.' },
    { id: 'schule', name: 'Schule', farbe: '#d9606a', stand: 'Das Referat steht zur Hälfte.' },
    { id: 'junior', name: 'Juniorstudium', farbe: '#9a78d8', stand: 'Zettel 7 ist in Arbeit.' },
    { id: 'instagram', name: 'Instagram', farbe: '#c9749c', stand: 'Ein Video wartet auf Schnitt.' },
    { id: 'ideen', name: 'Ideen', farbe: '#6fb4d6', stand: 'Die Sternkarte nimmt Form an.' },
    { id: 'organisation', name: 'Organisation', farbe: '#7c7fd6', stand: 'Die Termine sind fast eingetragen.' },
  ],
  inseln: INSELN.map(({ id, name, wichtig }) => ({ id, name, wichtig: !!wichtig })),
  aufgaben,
  eintraege,
  verbindungen: [...paare].map(p => p.split(',').map(Number)),
};
const zeilen = a => '[\n' + a.map(e => JSON.stringify(e)).join(',\n') + '\n]';
const text = '{\n' + Object.entries(daten).map(([k, v]) => `${JSON.stringify(k)}: ${Array.isArray(v) ? zeilen(v) : JSON.stringify(v)}`).join(',\n') + '\n}\n';
writeFileSync(new URL('../../leopold-os/daten/beispiel.json', import.meta.url), text);
console.log(eintraege.length, 'Einträge,', daten.verbindungen.length, 'Verbindungen,', text.length, 'Zeichen');
