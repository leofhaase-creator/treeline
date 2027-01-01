// Aufgaben mit gespeichertem Stand der Tafel (nur Status und Reihenfolge, auf diesem Gerät).
import { lies, merke, vergiss } from './speicher.js';

export function baueZustand(d) {
  const hoerer = [];
  const ausDaten = () => d.aufgaben.map(a => ({ ...a }));
  const z = {
    aufgaben: ausDaten(),
    beiAenderung: f => hoerer.push(f),
    verschiebe(id, status, vorId) {
      const k = z.aufgaben.findIndex(a => a.id === id);
      if (k < 0) return;
      const [a] = z.aufgaben.splice(k, 1);
      a.status = status;
      const v = z.aufgaben.findIndex(x => x.id === vorId);
      z.aufgaben.splice(v < 0 ? z.aufgaben.length : v, 0, a);
      merke('tafel', z.aufgaben.map(x => [x.id, x.status]));
      hoerer.forEach(f => f());
    },
    zuruecksetzen() { vergiss('tafel'); z.aufgaben = ausDaten(); hoerer.forEach(f => f()); },
  };
  const alt = lies('tafel', null);
  if (Array.isArray(alt)) {
    const rest = new Map(z.aufgaben.map(a => [a.id, a]));
    const neu = [];
    for (const [id, status] of alt) {
      const a = rest.get(id);
      if (a && ['offen', 'laeuft', 'fertig'].includes(status)) { a.status = status; neu.push(a); rest.delete(id); }
    }
    z.aufgaben = [...neu, ...rest.values()];
  }
  return z;
}
