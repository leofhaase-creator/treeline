// Lädt die Inhalte und rechnet Nachschlagelisten aus. Die Darstellung kennt nur dieses Objekt.
export async function ladeDaten(url = 'daten/beispiel.json') {
  const r = await fetch(url);
  if (!r.ok) throw new Error('Daten fehlen: ' + url);
  const d = await r.json();
  d.nachId = new Map(d.eintraege.map(e => [e.id, e]));
  d.nachbarn = new Map(d.eintraege.map(e => [e.id, []]));
  for (const [a, b] of d.verbindungen) {
    d.nachbarn.get(a)?.push(b);
    d.nachbarn.get(b)?.push(a);
  }
  d.inselVon = new Map(d.inseln.map(i => [i.id, i]));
  for (const i of d.inseln) i.eintraege = [];
  for (const e of d.eintraege) {
    d.inselVon.get(e.insel)?.eintraege.push(e);
    e.suchtext = `${e.titel} ${e.text} ${d.inselVon.get(e.insel)?.name ?? ''}`.toLocaleLowerCase('de');
  }
  return d;
}

// Treffer, beste zuerst. Alle Wörter müssen vorkommen.
export function suche(d, frage) {
  const woerter = frage.toLocaleLowerCase('de').split(/[^\p{L}\p{N}.-]+/u).filter(Boolean);
  if (!woerter.length) return [];
  const funde = [];
  for (const e of d.eintraege) {
    if (!woerter.every(w => e.suchtext.includes(w))) continue;
    const titel = e.titel.toLocaleLowerCase('de');
    let punkte = d.nachbarn.get(e.id).length * 0.01;
    for (const w of woerter) punkte += titel === w ? 20 : titel.startsWith(w) ? 8 : titel.includes(w) ? 4 : 1;
    funde.push([punkte, e]);
  }
  return funde.sort((a, b) => b[0] - a[0]).map(f => f[1]);
}

export const datum = iso => iso.split('-').reverse().join('.');
export const sicher = t => String(t).replace(/[&<>"]/g, z => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[z]));
